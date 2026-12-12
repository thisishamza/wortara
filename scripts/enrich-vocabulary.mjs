#!/usr/bin/env node
// ============================================================================
// Wortara — vocabulary enrichment
//
// Reads vocabulary entries (from Supabase, or from the local Netzwerk JSON),
// looks up each lemma on German Wiktionary + Tatoeba, selects a short,
// level-appropriate example sentence, and fills every empty field it can:
//
//   example_sentence, example_translation, article, plural, verb_forms,
//   audio_url, image_url, translation, pos
//
// No existing non-empty value is ever overwritten unless --force is passed.
//
// USAGE
// -----
//   # 1) Offline patch: read the JSON export, write a reviewable SQL file
//   node scripts/enrich-vocabulary.mjs \
//     --from-json vocabulary-export.json --limit 50 \
//     --out scripts/enrichment.sql
//
//   # 2) Dry run against the live database (prints a JSON patch, writes nothing)
//   node scripts/enrich-vocabulary.mjs --limit 50
//
//   # 3) Apply to the live database
//   node scripts/enrich-vocabulary.mjs --limit 50 --apply
//
// DB auth (choose one):
//   SUPABASE_SERVICE_ROLE_KEY  service key — bypasses RLS, best for bulk work
//   NETZWERK_EMAIL + NETZWERK_PASSWORD — signs in as any user (reads only)
//
// Optional:
//   --offset N          start at row N (default 0)
//   --only-missing      only entries with no example_sentence (default on)
//   --all               include entries that already have an example
//   --force             overwrite values that are already present
//   --overrides FILE    JSON map of hand-checked values that win over anything
//                       found automatically (keyed "lemma|level" or "lemma")
//   --delay-ms N        politeness delay between network calls (default 200)
//   --out FILE          write the SQL patch here (default scripts/enrichment.sql)
//   --json-out FILE     also write the raw patch JSON here
//   --refresh           ignore the on-disk HTTP cache
//
// Network sources:
//   * de.wiktionary.org API — raw wikitext: plural, verb forms, audio, image,
//     English translation, "Beispiele" sentences, part of speech
//   * tatoeba.org API v0 — short learner-friendly German sentences with
//     human English translations and (often) sentence audio
//   * --overrides file — sentences found by hand / web search
//
// All HTTP responses are cached in scripts/.enrich-cache/ (gitignored) so
// re-runs are fast and kind to the services.
// ============================================================================

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { parseVocabularyJson } from "../src/lib/json/parse.ts";
import { planImport } from "../src/lib/import/plan.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_DIR = resolve(ROOT, "scripts/.enrich-cache");
const DEFAULT_OUT = resolve(ROOT, "scripts/enrichment.sql");

const WIKTIONARY_API = "https://de.wiktionary.org/w/api.php";
const TATOeba_API = "https://tatoeba.org/eng/api_v0/search";
const USER_AGENT = "WortaraVocabularyEnrichment/1.0 (educational vocabulary data)";

// ----------------------------------------------------------------------------
// CLI
// ----------------------------------------------------------------------------

function parseArgs(argv) {
  const args = {
    fromJson: [],
    limit: null,
    offset: 0,
    onlyMissing: true,
    force: false,
    apply: false,
    refresh: false,
    overrides: null,
    delayMs: 200,
    out: DEFAULT_OUT,
    jsonOut: null,
    bookTitle: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    const value = () => argv[++i];
    switch (token) {
      case "--from-json": args.fromJson.push(value()); break;
      case "--limit": args.limit = Number(value()); break;
      case "--offset": args.offset = Number(value()); break;
      case "--only-missing": args.onlyMissing = true; break;
      case "--all": args.onlyMissing = false; break;
      case "--force": args.force = true; break;
      case "--apply": args.apply = true; break;
      case "--refresh": args.refresh = true; break;
      case "--overrides": args.overrides = value(); break;
      case "--delay-ms": args.delayMs = Number(value()); break;
      case "--out": args.out = value(); break;
      case "--json-out": args.jsonOut = value(); break;
      case "--book-title": args.bookTitle = value(); break;
      case "--help": args.help = true; break;
      default:
        if (token.startsWith("--")) throw new Error(`unknown option: ${token}`);
    }
  }
  return args;
}

function env(name) {
  if (process.env[name]) return process.env[name].trim();
  const path = resolve(ROOT, ".env");
  if (!existsSync(path)) return "";
  const match = readFileSync(path, "utf8").match(new RegExp(`^${name}=(.*)$`, "m"));
  return match ? match[1].trim() : "";
}

function die(message) {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

// ----------------------------------------------------------------------------
// HTTP + cache
// ----------------------------------------------------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function httpJson(url, args, attempt = 0) {
  const key = createHash("sha1").update(url).digest("hex") + ".json";
  const file = resolve(CACHE_DIR, key);
  if (!args.refresh && existsSync(file)) {
    return JSON.parse(readFileSync(file, "utf8"));
  }
  mkdirSync(CACHE_DIR, { recursive: true });
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  if (response.status === 429 && attempt < 5) {
    const wait = 2000 * (attempt + 1);
    console.warn(`  ! rate limited, retrying in ${wait / 1000}s: ${url.slice(0, 80)}...`);
    await sleep(wait);
    return httpJson(url, args, attempt + 1);
  }
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  const json = await response.json();
  writeFileSync(file, JSON.stringify(json));
  if (args.delayMs > 0) await sleep(args.delayMs);
  return json;
}

const prefetchedWiki = new Map();
const WIKI_MAP_FILE = resolve(CACHE_DIR, "wiki-map.json");

const wiktionaryUrl = (titles) =>
  `${WIKTIONARY_API}?action=query&prop=revisions&rvprop=content` +
  `&rvslots=main&titles=${encodeURIComponent(titles)}` +
  `&format=json&formatversion=2&redirects=1`;

async function fetchWiktionary(lemma, args) {
  if (prefetchedWiki.has(lemma)) return prefetchedWiki.get(lemma);
  try {
    const json = await httpJson(wiktionaryUrl(lemma), args);
    const text = json.query?.pages?.[0]?.revisions?.[0]?.slots?.main?.content ?? "";
    prefetchedWiki.set(lemma, text);
    return text;
  } catch (error) {
    console.warn(`  ! wiktionary ${lemma}: ${error.message}`);
    return "";
  }
}

/** Fetch up to 20 page bodies per API call, concurrently, into a local map. */
async function prefetchWiktionary(lemmas, args) {
  let map = {};
  if (!args.refresh && existsSync(WIKI_MAP_FILE)) {
    map = JSON.parse(readFileSync(WIKI_MAP_FILE, "utf8"));
  }
  // Empty strings are cached "failures" (e.g. a 429 batch) — retry those.
  const missing = [...new Set(lemmas.filter((l) => l && !map[l]))];
  if (missing.length === 0) {
    Object.assign(prefetchedWiki, map);
    return;
  }
  mkdirSync(CACHE_DIR, { recursive: true });
  console.log(`  prefetching ${missing.length} Wiktionary pages in batches of 20...`);
  const BATCH = 20;
  const CONCURRENCY = 2;
  for (let i = 0; i < missing.length; i += BATCH * CONCURRENCY) {
    const batches = [];
    for (let j = i; j < Math.min(i + BATCH * CONCURRENCY, missing.length); j += BATCH) {
      batches.push(missing.slice(j, j + BATCH));
    }
    await Promise.all(
      batches.map(async (batch) => {
        try {
          const json = await httpJson(wiktionaryUrl(batch.join("|")), args);
          const pages = json.query?.pages ?? [];
          const byTitle = new Map(
            pages.map((p) => [p.title, p.revisions?.[0]?.slots?.main?.content ?? ""]),
          );
          for (const redirect of json.query?.redirects ?? []) {
            if (byTitle.has(redirect.to)) byTitle.set(redirect.from, byTitle.get(redirect.to));
          }
          for (const lemma of batch) {
            const content = byTitle.get(lemma) ?? "";
            if (content || !map[lemma]) map[lemma] = content;
          }
        } catch (error) {
          console.warn(`  ! wiktionary batch: ${error.message}`);
          for (const lemma of batch) if (!map[lemma]) map[lemma] = "";
        }
      }),
    );
    await sleep(Math.max(400, args.delayMs));
  }
  writeFileSync(WIKI_MAP_FILE, JSON.stringify(map));
  Object.assign(prefetchedWiki, map);
}

/** Local Tatoeba index (built by scripts/build-tatoeba-index.mjs). */
let tatoebaIndex = null;
function loadTatoebaIndex() {
  const path = resolve(ROOT, "scripts/.tatoeba-index.json");
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8"));
}

function localTatoeba(lemma, index) {
  const clean = fold(lemma);
  if (!clean || !index) return [];
  const stem = clean.replace(/(en|e|n|er|em|es)$/, "");
  const tokens = new Set();
  for (const token of index.prefix[stem.slice(0, 4)] ?? []) {
    if (token.startsWith(stem) || token.startsWith(clean)) tokens.add(token);
  }
  const ids = new Set();
  for (const token of tokens) {
    for (const id of index.index[token] ?? []) {
      if (ids.size >= 500) break;
      ids.add(id);
    }
  }
  const out = [];
  for (const id of ids) {
    const pair = index.sentences[id];
    if (!pair) continue;
    const [text, translation] = pair;
    if (!lemmaOccurs(text, lemma)) continue;
    out.push({ text, translation, source: "tatoeba" });
  }
  return out.slice(0, 50);
}

// ----------------------------------------------------------------------------
// Wikitext helpers
// ----------------------------------------------------------------------------

/** Return the first {{Template...}} block, with balanced braces. */
function findTemplate(text, name) {
  const start = text.indexOf("{{" + name);
  if (start === -1) return "";
  let depth = 0;
  for (let i = start; i < text.length - 1; i++) {
    if (text[i] === "{" && text[i + 1] === "{") {
      depth++;
      i++;
    } else if (text[i] === "}" && text[i + 1] === "}") {
      depth--;
      i++;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return "";
}

/** Parse `|Key = value` lines out of a template body. */
function templateParams(template) {
  const params = {};
  for (const line of template.split("\n")) {
    const match = line.match(/^\s*\|([^=]+?)\s*=\s*(.*?)\s*$/);
    if (match) params[match[1].trim()] = match[2].trim();
  }
  return params;
}

/** Extract the body of a named section (up to the next section marker). */
function findSection(text, header) {
  const start = text.indexOf(header);
  if (start === -1) return "";
  const rest = text.slice(start + header.length);
  const next = rest.search(/\n\s*(?:\{\{[A-ZÄÖÜ][^{}]*\}\}\s*\n|={2,}[^=]+={2,})/);
  return next === -1 ? rest : rest.slice(0, next);
}

/** Strip wiki markup, references and citation noise from a sentence. */
// Sentences that should never reach a learner's flashcard: meta-commentary
// about the dictionary itself, insults, or heavy colloquialisms.
const BLOCKED_SENTENCE = /wiktionary|wikipedia|tatoeba|dieser artikel|bescheuert|idiot|dummkopf|scheiße|verdammt|arsch|hurensohn|depp|vollkommen|höchst|gottverdammt/i;

function cleanSentence(raw) {
  return raw
    .replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/'{2,5}/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[:\-–]\s*/, "")
    .trim();
}

/** Collect example sentences from the first {{Beispiele}} section. */
function wiktionaryExamples(text) {
  const section = findSection(text, "{{Beispiele}}");
  const lines = section
    .split("\n")
    .filter((l) => /^\s*:\s*\[/.test(l))
    .map((l) => l.replace(/^\s*:\s*\[[^\]]*\]\s*/, ""))
    .map(cleanSentence)
    .filter((s) => s.length >= 8 && /[a-zäöüß]/i.test(s) && /[.!?]$/.test(s));
  return [...new Set(lines)];
}

/** First English translation from the {{Übersetzungen}} section. */
function wiktionaryEnglish(text) {
  const section = findSection(text, "{{Übersetzungen}}");
  const all = [...section.matchAll(/\{\{Ü(?:t)?\|en\|([^|}]+)/g)].map((m) => m[1].trim());
  return [...new Set(all)][0] ?? "";
}

function commonsFileUrl(filename, redirect = false) {
  const file = filename.replace(/\s+/g, "_");
  if (redirect) {
    return `https://commons.wikimedia.org/wiki/Special:Redirect/file/${encodeURIComponent(file)}`;
  }
  const hash = createHash("md5").update(file).digest("hex");
  return (
    `https://upload.wikimedia.org/wikipedia/commons/${hash[0]}/${hash.slice(0, 2)}/` +
    encodeURIComponent(file)
  );
}

/** Structured fields Wiktionary can supply for an empty DB field. */
function parseWiktionary(text) {
  const out = { examples: [] };
  if (!text) return out;

  const noun = findTemplate(text, "Deutsch Substantiv Übersicht");
  if (noun) {
    const p = templateParams(noun);
    const genus = { m: "der", f: "die", n: "das" }[p.Genus];
    if (genus) out.article = genus;
    // Templates such as `Deutsch Substantiv Übersicht -sch` often omit Genus;
    // the `{{Wortart|Substantiv|Deutsch}}, {{n}}` line carries it instead.
    const marker = text.match(
      /\{\{Wortart\|Substantiv\|Deutsch\}\}\s*,\s*\{\{(m|f|n)\}\}/,
    )?.[1];
    if (!out.article && marker) out.article = { m: "der", f: "die", n: "das" }[marker];
    const plural = p["Nominativ Plural"] || p["Nominativ Plural*"];
    if (plural && plural !== "-" && !/^\{\{/.test(plural)) out.plural = plural;
    const image = (p.Bild || p["Bild 1"] || "").split("|")[0].trim();
    // Wiktionary sometimes leaves HTML comments / truncated placeholders in
    // the Bild parameter — those are not real Commons filenames.
    if (image && !/^(<!--|<!--\s)|<|f[üu]ge hier|\.\.\.|placeholder/i.test(image)) {
      out.image_url = commonsFileUrl(image, true);
    }
  }

  const verb = findTemplate(text, "Deutsch Verb Übersicht");
  if (verb) {
    const p = templateParams(verb);
    const labels = [
      ["Präsens_ich", "present: ich"],
      ["Präsens_du", "present: du"],
      ["Präsens_er, sie, es", "present: er/sie/es"],
      ["Präteritum_ich", "past: ich"],
      ["Partizip II", "past participle"],
      ["Imperativ Singular", "imperative singular"],
      ["Imperativ Plural", "imperative plural"],
    ];
    out.verb_forms = labels
      .map(([key, meaning]) => (p[key] ? { form: p[key], meaning } : null))
      .filter(Boolean);
  }

  const audio = [...text.matchAll(/\{\{Audio\|([^|}]+)/g)].map((m) => m[1].trim());
  if (audio.length) out.audio_url = commonsFileUrl(audio[0]);

  const en = wiktionaryEnglish(text);
  if (en) out.translation = en;

  const wordType = text.match(/\{\{Wortart\|([^|}]+)/)?.[1]?.trim().toLowerCase();
  if (wordType) {
    out.pos = {
      substantiv: "noun",
      verb: "verb",
      adjektiv: "adjective",
      adverb: "adverb",
      pronomen: "pronoun",
      präposition: "preposition",
      konjunktion: "conjunction",
      interjektion: "other",
      wortverbindung: "other",
      numeral: "other",
      partikel: "other",
    }[wordType] ?? wordType;
  }

  out.examples = wiktionaryExamples(text);
  return out;
}

// ----------------------------------------------------------------------------
// Sentence selection (A1 / A2)
// ----------------------------------------------------------------------------

const COMMON_WORDS = new Set(`ich du er sie es wir ihr sie mein meine dein deine sein seine ihr ihre
unser unsere euer eure ein eine ein einiger einer eine einen einem einer eines den dem der die das
und oder aber weil dass wenn wie wo wann warum was wer wen wem welche welcher welches diesem diese
dieser dieses diese jene jener zu zum zur mit von vom von der bei an auf in im ins für vor hinter
neben über unter durch als auch noch nur schon sehr nicht kein keine keinen nicht immer wieder
bin bist ist sind war waren wird werden wurde wurden habe haben hat hast hatte hatten sein
gehen gehe geht ging komme kommen kommt kam machen mache macht machte sagen sage sagt sagte
sehen sehe sieht sah geben gebe gibt gab nehmen nehme nimmt nahm wissen weiß wissen wusste
kann können muss müssen soll sollen will wollen darf dürfen mag möchten möchte hätte würde
hier dort da ja nein bitte danke entschuldigung guten tag morgen abend nacht hallo tschüs
ich mich mir mir uns euch sich selbst jemand niemand etwas alles nichts viel viele wenig
heute morgen nachmittag abend gestern morgen jahr monat woche tag stunde minute jetzt dann
hause haus schule arbeit stadion restaurant bahnhof bus zug auto boot flugzeug strasse straße
mann frau kind kinder freund freunde familie mutter vater bruder schwester lehrer student
wasser brot milch kaffee tee biertisch stuhl fenster tür buch heft bleistift feder hand tasche
koffer flasche handtuch gross groß klein neu alt gut schlecht schön hübsch einfach schwer
deutsch englisch spanisch französisch italienisch chinesisch japanisch bulgarisch russisch
türkisch international`.trim().split(/\s+/));

function fold(word) {
  return word
    .toLowerCase()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
    .replace(/ß/g, "ss");
}

function tokens(sentence) {
  return sentence.match(/[\p{L}\p{N}ÄÖÜäöüß]+/gu)?.map(fold).filter(Boolean) ?? [];
}

function lemmaOccurs(sentence, lemma) {
  const clean = fold(lemma);
  if (!clean) return false;
  const stem = clean.replace(/(en|n|e|er|em|es)$/, "");
  const patterns = [clean, ...(stem.length >= 3 ? [stem] : [])];
  return patterns.some((p) => {
    const re = new RegExp(`\\b${p}[a-zäöß]*\\b`, "iu");
    return re.test(sentence.toLocaleLowerCase("de"));
  });
}

/**
 * Higher = more likely to be a short, level-appropriate, usable sentence.
 * A1: 3-8 words, <= 45 chars.  A2: 4-11 words, <= 65 chars.
 */
function scoreSentence(sentence, lemma, level, known, translated) {
  const words = tokens(sentence);
  const n = words.length;
  const a1 = String(level).toUpperCase() === "A1";
  let score = 0;

  if (n >= (a1 ? 3 : 4) && n <= (a1 ? 8 : 11)) score += 6;
  else score -= Math.min(6, Math.abs(n - (a1 ? 5 : 7)) * 2);

  if (sentence.length <= (a1 ? 45 : 65)) score += 3;
  else score -= 3;

  if (!/[,;:„“"«»()]/.test(sentence)) score += 2;
  if (/^[A-ZÄÖÜ]/.test(sentence) && /[.!?]$/.test(sentence)) score += 2;
  else score -= 2;

  score += lemmaOccurs(sentence, lemma) ? 8 : -12;

  const unknown = words.filter((w) => !known.has(w) && !COMMON_WORDS.has(w));
  score -= unknown.length * 2;
  if (/\d/.test(sentence)) score -= 3;
  if (translated) score += 4;
  if (words.some((w) => w.length > 12)) score -= 1;

  return score;
}

function bestSentence(candidates, lemma, level, known) {
  return candidates
    .filter((c) => !BLOCKED_SENTENCE.test(c.text))
    .map((candidate) => ({
      ...candidate,
      score: scoreSentence(
        candidate.text,
        lemma,
        level,
        known,
        Boolean(candidate.translation),
      ),
    }))
    .filter((c) => c.score >= 10)
    .sort((a, b) => b.score - a.score)[0] ?? null;
}

function tatoebaCandidates(results, lemma) {
  const out = [];
  for (const item of results) {
    const text = (item.text ?? "").trim();
    if (!lemmaOccurs(text, lemma)) continue;
    const translation =
      (item.translations ?? [])
        .flat()
        .find((t) => t?.lang === "eng" && t.text)
        ?.text?.trim() ?? "";
    out.push({ text, translation, source: "tatoeba" });
  }
  return out;
}

// ----------------------------------------------------------------------------
// Patch construction
// ----------------------------------------------------------------------------

const ASSIGNABLE = [
  "example_sentence",
  "example_translation",
  "article",
  "plural",
  "verb_forms",
  "audio_url",
  "image_url",
  "translation",
  "pos",
  "enrichment_status",
  "_note",
];

function isEmpty(value) {
  return (
    value === null ||
    value === undefined ||
    value === "" ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === "string" && /^\s*$/.test(value))
  );
}

function buildPatch(entry, found, override, force) {
  const patch = {};
  const put = (field, value) => {
    if (isEmpty(value)) return;
    if (!force && !isEmpty(entry[field])) return;
    patch[field] = value;
  };

  put("example_sentence", found.sentence?.text);
  put("example_translation", found.sentence?.translation);

  // Articles and plurals are noun-only. Wiktionary also lists e.g. "der Ich"
  // on pronoun pages, so guard by the textbook part of speech.
  const isNoun = /^(noun|substantiv|n)$/i.test(String(entry.pos ?? ""));
  if (isNoun) {
    put("article", found.article);
    put("plural", found.plural);
  }
  if (found.verb_forms?.length) {
    const existing = Array.isArray(entry.verb_forms) ? entry.verb_forms : [];
    const seen = new Set(existing.map((f) => f?.form));
    const extra = found.verb_forms.filter((f) => !seen.has(f.form));
    // Merge into the existing principal-part list even though it is non-empty.
    if (extra.length) patch.verb_forms = [...existing, ...extra];
  }
  put("audio_url", found.audio_url);
  put("image_url", found.image_url);
  // `meaning` is the textbook gloss; `translation` is a separate column and
  // starts empty on every imported row. Fill it from Wiktionary when it adds
  // something (i.e. is not just a restatement of `meaning`). `pos` is already
  // present on all textbook rows, so only fill it when actually missing.
  if (found.translation) {
    const sameAsMeaning =
      String(entry.meaning ?? "").trim().toLowerCase() === found.translation.toLowerCase();
    if (!sameAsMeaning) put("translation", found.translation);
  }
  if (isEmpty(entry.pos)) put("pos", found.pos);

  if (override) {
    for (const [field, value] of Object.entries(override)) {
      if (ASSIGNABLE.includes(field) && value !== null && value !== "") {
        patch[field] = value;
      }
    }
  }

  if (Object.keys(patch).length > 0) patch.enrichment_status = "reviewed";
  return patch;
}

/** Textbook lemmas can carry trailing plural hints: `Wort, "-er` → `Wort`. */
function lookupLemma(lemma) {
  return String(lemma)
    .split(",")[0]
    .replace(/^(der|die|das)\s+/i, "")
    .trim();
}

async function enrichEntry(entry, known, args, overrides) {
  const lemma = String(entry.lemma ?? "").trim();
  if (!lemma) return { patch: {}, found: {} };
  const lookup = lookupLemma(lemma);

  const wikiText = await fetchWiktionary(lookup, args);
  const wiki = parseWiktionary(wikiText);

  const candidates = [
    ...localTatoeba(lookup, tatoebaIndex),
    ...wiki.examples.map((text) => ({ text, translation: "", source: "wiktionary" })),
  ];
  const sentence = bestSentence(candidates, lookup, entry.level, known);
  if (process.env.DEBUG_ENRICH && candidates.length) {
    console.error(
      `\nDEBUG ${lemma}: candidates=${candidates.length} best=${JSON.stringify(sentence)}`,
    );
  }

  const found = {
    ...wiki,
    sentence,
    candidateCount: candidates.length,
  };
  delete found.examples;

  const level = String(entry.level ?? "").toUpperCase();
  const override =
    overrides?.[`${lemma}|${level}`] ??
    overrides?.[`${lookup}|${level}`] ??
    overrides?.[lemma] ??
    overrides?.[lookup] ??
    null;
  const patch = buildPatch(entry, found, override, args.force);
  return { patch, found };
}

// ----------------------------------------------------------------------------
// SQL rendering
// ----------------------------------------------------------------------------

function sqlString(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "'" + String(value).replace(/'/g, "''").replace(/\\/g, "\\\\") + "'";
}

function sqlValue(field, value) {
  if (field === "verb_forms") return sqlString(JSON.stringify(value));
  return sqlString(value);
}

function renderSql(patches, withIds) {
  const lines = [
    "-- Wortara vocabulary enrichment — generated by scripts/enrich-vocabulary.mjs",
    "-- Review before running. Only fields that were empty are assigned.",
    "-- Safe to re-run: rows whose fields are already filled are skipped again.",
    "",
    "begin;",
    "",
  ];
  for (const { entry, patch } of patches) {
    const fields = ASSIGNABLE.filter(
      (f) => f in patch && f !== "enrichment_status" && f !== "_note",
    );
    if (!fields.length) continue;
    const sets = fields.map((f) => `  ${f} = ${sqlValue(f, patch[f])}`);
    sets.push("  enrichment_status = 'reviewed'");
    const where = withIds
      ? `ve.id = ${sqlString(entry.id)}`
      :
        `ve.lemma = ${sqlString(entry.lemma)}` +
        (entry.level ? ` and ve.level = ${sqlString(entry.level)}` : "") +
        (entry.book_title
          ? ` and (select b.title from public.books b where b.id = ve.book_id) = ${sqlString(entry.book_title)}`
          : "") +
        (entry.chapter_title
          ? ` and (select c.title from public.chapters c where c.id = ve.chapter_id) = ${sqlString(entry.chapter_title)}`
          : "");
    lines.push(
      `-- ${entry.lemma} (${entry.level ?? "?"})${patch.example_sentence ? ` — "${patch.example_sentence}"` : ""}` +
        (patch._note ? ` [${patch._note}]` : ""),
    );
    lines.push(`update public.vocabulary_entries ve`);
    lines.push(`set ${sets.join(",\n    ")}`);
    lines.push(`where ${where};`);
    lines.push("");
  }
  lines.push("commit;");
  lines.push("");
  return lines.join("\n");
}

// ----------------------------------------------------------------------------
// Data sources
// ----------------------------------------------------------------------------

function loadJsonEntries(files) {
  const entries = [];
  for (const file of files) {
    const name = basename(file);
    const path = resolve(ROOT, file);
    if (!existsSync(path)) die(`${file} not found`);
    const { rows, error } = parseVocabularyJson(readFileSync(path, "utf8"));
    if (error) die(`${name}: ${error}`);
    const plan = planImport(rows, name);
    const chapters = new Map(plan.chapters.map((c) => [c.label, c]));
    rows.forEach((row, index) => {
      const chapter = row.chapter ? chapters.get(row.chapter.trim()) : null;
      entries.push({
        id: `json:${name}:${index}`,
        lemma: row.lemma,
        meaning: row.meaning,
        translation: row.translation || null,
        example_sentence: row.exampleSentence || null,
        example_translation: row.exampleTranslation || null,
        pos: row.pos || null,
        level: row.level || null,
        article: row.article || null,
        plural: row.plural || null,
        verb_forms: row.verbForms?.length ? row.verbForms : null,
        audio_url: null,
        image_url: null,
        enrichment_status: "draft",
        book_title: plan.bookTitle,
        chapter_title: chapter?.title ?? null,
        source_kind: "json",
      });
    });
  }
  return entries;
}

async function loadDbEntries(args) {
  const url = env("NEXT_PUBLIC_SUPABASE_URL");
  const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");
  const publishableKey = env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (!url || (!serviceKey && !publishableKey)) {
    die("NEXT_PUBLIC_SUPABASE_URL and a Supabase key are required (see --help).");
  }

  let supabase;
  if (serviceKey) {
    supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
    console.log("Using Supabase service role key (RLS bypass).");
  } else {
    supabase = createClient(url, publishableKey, { auth: { persistSession: false } });
    const email = env("NETZWERK_EMAIL");
    const password = env("NETZWERK_PASSWORD");
    if (!email || !password) die("set SUPABASE_SERVICE_ROLE_KEY or NETZWERK_EMAIL/NETZWERK_PASSWORD.");
    const signIn = await supabase.auth.signInWithPassword({ email, password });
    if (signIn.error) die(`sign-in failed: ${signIn.error.message}`);
    console.log(`Signed in as ${email} (read-only: content writes need the service role)`);
  }

  const columns =
    "id, lemma, meaning, translation, example_sentence, example_translation, pos, level, " +
    "article, plural, verb_forms, audio_url, image_url, enrichment_status, " +
    "book_id, chapter_id";
  let bookFilter = null;
  if (args.bookTitle) {
    const book = await supabase
      .from("books")
      .select("id")
      .eq("title", args.bookTitle)
      .limit(1);
    if (book.error || !book.data?.length) die(`book not found: ${args.bookTitle}`);
    bookFilter = book.data[0].id;
  }

  const makeQuery = () => {
    let query = supabase.from("vocabulary_entries").select(columns);
    if (bookFilter) query = query.eq("book_id", bookFilter);
    if (args.onlyMissing) query = query.is("example_sentence", null);
    // Stable ordering so --offset chunking never skips or repeats a row.
    return query.order("id", { ascending: true });
  };

  // PostgREST returns at most 1000 rows per request — page through everything.
  const data = [];
  const limit = args.limit === null ? Number.POSITIVE_INFINITY : args.offset + args.limit;
  for (let from = args.offset; from < limit; from += 1000) {
    const to = Math.min(from + 999, limit - 1);
    const page = await makeQuery().range(from, to);
    if (page.error) die(`could not read vocabulary_entries: ${page.error.message}`);
    data.push(...(page.data ?? []));
    if ((page.data ?? []).length < 1000) break;
  }

  const bookIds = [...new Set((data ?? []).map((r) => r.book_id).filter(Boolean))];
  const chapterIds = [...new Set((data ?? []).map((r) => r.chapter_id).filter(Boolean))];
  const [books, chapters] = await Promise.all([
    bookIds.length ? supabase.from("books").select("id, title").in("id", bookIds) : { data: [] },
    chapterIds.length ? supabase.from("chapters").select("id, title").in("id", chapterIds) : { data: [] },
  ]);
  const bookTitles = new Map((books.data ?? []).map((b) => [b.id, b.title]));
  const chapterTitles = new Map((chapters.data ?? []).map((c) => [c.id, c.title]));

  return (data ?? []).map((row) => ({
    ...row,
    book_title: bookTitles.get(row.book_id) ?? null,
    chapter_title: chapterTitles.get(row.chapter_id) ?? null,
    source_kind: "db",
  }));
}

async function applyPatches(supabase, patches) {
  let ok = 0;
  for (const { entry, patch } of patches) {
    if (entry.source_kind !== "db") continue;
    const payload = { ...patch, updated_at: new Date().toISOString() };
    delete payload._note; // annotation for SQL comments only — not a DB column
    const { error } = await supabase.from("vocabulary_entries").update(payload).eq("id", entry.id);
    if (error) console.warn(`  ! update ${entry.lemma}: ${error.message}`);
    else ok++;
  }
  return ok;
}

function loadOverrides(path) {
  if (!path) return null;
  const full = resolve(ROOT, path);
  if (!existsSync(full)) die(`overrides file not found: ${path}`);
  return JSON.parse(readFileSync(full, "utf8"));
}

function buildKnownWords(entries) {
  const known = new Set();
  for (const e of entries) {
    for (const word of String(e.lemma ?? "").split(/\s+/)) {
      const folded = fold(word);
      if (folded) known.add(folded);
    }
  }
  return known;
}

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(readFileSync(fileURLToPath(import.meta.url), "utf8"));
    return;
  }

  const fromJson = args.fromJson.length > 0;
  const overrides = loadOverrides(args.overrides);

  let entries = fromJson ? loadJsonEntries(args.fromJson) : await loadDbEntries(args);
  if (args.onlyMissing) entries = entries.filter((e) => isEmpty(e.example_sentence));
  entries = entries.slice(args.offset, args.limit === null ? undefined : args.offset + args.limit);

  const known = buildKnownWords(entries);

  tatoebaIndex = loadTatoebaIndex();
  console.log(
    `Enriching ${entries.length} entr${entries.length === 1 ? "y" : "ies"} ` +
      `(${fromJson ? "offline JSON" : "live database"}), ` +
      `Tatoeba ${tatoebaIndex ? "local index" : "API"}...`,
  );
  await prefetchWiktionary(entries.map((e) => lookupLemma(e.lemma)), args);

  const patches = [];
  let withSentence = 0;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const { patch, found } = await enrichEntry(entry, known, args, overrides);
    if (patch.example_sentence) withSentence++;
    if (Object.keys(patch).length) patches.push({ entry, patch, found });
    process.stdout.write(
      `\r  ${i + 1}/${entries.length}  ${entry.lemma.slice(0, 34).padEnd(34)} ` +
        `${withSentence} sentences found   `,
    );
  }
  process.stdout.write("\n");

  const out = resolve(ROOT, args.out);
  writeFileSync(out, renderSql(patches, !fromJson));
  console.log(`\nSQL patch: ${out}  (${patches.length} entries, ${withSentence} example sentences)`);

  if (args.jsonOut) {
    const jsonOut = resolve(ROOT, args.jsonOut);
    writeFileSync(jsonOut, JSON.stringify(patches, null, 2));
    console.log(`JSON patch: ${jsonOut}`);
  }

  if (args.apply) {
    if (fromJson) die("--apply cannot be combined with --from-json (no database rows to target).");
    const url = env("NEXT_PUBLIC_SUPABASE_URL");
    const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");
    if (!serviceKey) {
      die("--apply writes shared content: set SUPABASE_SERVICE_ROLE_KEY (client writes are blocked by RLS).");
    }
    const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
    const ok = await applyPatches(supabase, patches);
    console.log(`Applied ${ok}/${patches.length} updates.`);
  } else if (!fromJson) {
    console.log("Dry run — no database writes. Re-run with --apply to write changes.");
  }
}

main().catch((error) => {
  if (process.env.DEBUG_ENRICH) console.error(error);
  die(error instanceof Error ? error.message : String(error));
});
