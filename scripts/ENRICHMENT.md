# Vocabulary enrichment — usage

`scripts/enrich-vocabulary.mjs` fills empty fields on `public.vocabulary_entries`
using German Wiktionary, Tatoeba and an optional hand-checked override file. It
never overwrites a value that is already present (unless `--force`).

Vocabulary is **shared content** with no client write policies, so `--apply`
requires `SUPABASE_SERVICE_ROLE_KEY`. Without it the script is read-only and
prints a patch instead.

## What it fills

| Field | Source | Notes |
| --- | --- | --- |
| `example_sentence` | Tatoeba + Wiktionary `{{Beispiele}}` + overrides | Short A1/A2 sentences; must contain the lemma or an inflected stem so the learning engine's fill-in-the-blank exercise works |
| `example_translation` | Tatoeba human translations / overrides | Left empty when no reliable translation exists |
| `article` | Wiktionary `Genus` | Nouns only — prevents `der Ich`-type errors |
| `plural` | Wiktionary `Nominativ Plural` | Nouns only |
| `verb_forms` | Wiktionary `Deutsch Verb Übersicht` | Merged with the existing principal part, so no data is lost |
| `audio_url` | Wiktionary `{{Audio\|...}}` | Direct Commons upload URL |
| `image_url` | Wiktionary `Bild` | Commons redirect URL |
| `translation` | Wiktionary English gloss | Only when `meaning` is empty |
| `pos` | Wiktionary `Wortart` | Only when `pos` is empty |
| `enrichment_status` | — | Set to `reviewed` when anything was added; no auto-`published` |

## Run it

```bash
# Dry run against the live DB: prints a JSON patch, writes nothing
node scripts/enrich-vocabulary.mjs --limit 50

# Apply those 50 updates (service role key required)
SUPABASE_SERVICE_ROLE_KEY=... node scripts/enrich-vocabulary.mjs --limit 50 --apply

# Offline patch from a local Wortara JSON export, for manual review
node scripts/enrich-vocabulary.mjs \
  --from-json vocabulary-export.json \
  --overrides my-overrides.json \
  --out scripts/enrichment.sql

# Whole book already in the DB
SUPABASE_SERVICE_ROLE_KEY=... node scripts/enrich-vocabulary.mjs \
  --all --book-title "Netzwerk Neu A1" --apply
```

Credentials come from `.env` or the shell:

- `SUPABASE_SERVICE_ROLE_KEY` — bypasses RLS; required for `--apply`, and the
  only supported way to write content now that vocabulary is global.
- `NETZWERK_EMAIL` + `NETZWERK_PASSWORD` with the public key — an optional
  read-only sign-in for dry runs.

SQL patches produced by `--from-json` match rows by
`lemma + level + book title + chapter title`. Patches from live-DB mode use the
row's `id` instead.

## Fast full-book runs

The Tatoeba API takes ~10 s per request, too slow for ~2,800 words. Full runs
use a local index instead:

```bash
# One-time setup (download from https://tatoeba.org/eng/downloads)
curl -L -o /tmp/deu_sentences.tsv.bz2 https://downloads.tatoeba.org/exports/per_language/deu/deu_sentences.tsv.bz2
curl -L -o /tmp/eng_sentences.tsv.bz2 https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences.tsv.bz2
curl -L -o /tmp/links.tar.bz2 https://downloads.tatoeba.org/exports/links.tar.bz2
bzip2 -d /tmp/deu_sentences.tsv.bz2 /tmp/eng_sentences.tsv.bz2
tar -xjf /tmp/links.tar.bz2 -C /tmp
node scripts/build-tatoeba-index.mjs /tmp/deu_sentences.tsv /tmp/eng_sentences.tsv /tmp/links.csv
```

The index is written to `scripts/.tatoeba-index.json` (gitignored). Wiktionary
pages are fetched 20 titles per API call with limited concurrency and cached in
`scripts/.enrich-cache/wiki-map.json`, so re-runs are fast. If the local
Tatoeba index is absent, the script falls back to the slow API.

## Override files

`--overrides FILE` accepts a JSON map of hand-checked values that win over
anything found automatically, keyed `"Lemma|LEVEL"` or `"Lemma"`. Each value may
carry a `_note` (rendered as a SQL comment) recording where it came from.

Useful sources for building one:

- Goethe-Institut A1/A2 and DTZ word lists (with example sentences per word)
- Netzwerk neu A1/A2 glossaries and workbooks (Klett)
- Simple constructed A1/A2 sentences where no published example was available

Add entries as you review each batch and re-run with `--overrides` to activate.

## Quality controls

- Sentences are scored for word count, character length, punctuation,
  lemma presence, and share of words outside the A1/A2 textbook vocabulary.
  A1 aims for 3–8 words / ≤ 45 chars, A2 for 4–11 words / ≤ 65 chars.
- Dictionary meta-commentary, insults and heavy colloquialisms are blocked.
- Textbook `pos`, `meaning` and existing values take precedence over Wiktionary.
- HTTP responses are cached under `scripts/.enrich-cache/` (gitignored), so
  review re-runs do not hammer Wiktionary or Tatoeba. Use `--refresh` to bypass.

## Work completed to date

- **2026-12-10** — Pilot patches applied to the live database (50 A1 + 20 A2
  rows verified, 0 errors, row count unchanged at 2,851). The patch artifacts
  have since been removed; the applied values remain in the database.
- **2026-12-11** — 102 OCR-garbled lemmas corrected in place (e.g. `fonfzehn` →
  `fünfzehn`, `Frenkreich` → `Frankreich`, `Grammetik` → `Grammatik`), then
  re-enriched, recovering 92 A1 and 14 A2 example sentences. Also fixed a parser
  bug where Wiktionary's `<!--füge hier dein Bild ein-->` placeholder was stored
  as an `image_url`; affected rows were cleared.
- **2026-12-11** — Both books processed end-to-end with `--all` using the local
  Tatoeba index and batched Wiktionary lookups.

## Known limitations / next steps

- Remaining empty fields are almost entirely words with no Wiktionary page —
  mostly OCR-garbled source lemmas — plus genuinely uncountable/no-plural nouns
  and sentences with no published translation. Those stay `draft` and can be
  filled via overrides.
- Some textbook lemmas contain trailing plural hints (`Wort, "-er`) and are
  stored verbatim in the DB. The lookup strips the hint for research, but the
  app's fill-in-the-blank masking still uses the raw lemma; consider cleaning
  those lemma values separately.
- Coverage is not 100%: very rare or Austrian-only lemmas may lack Wiktionary
  examples, and Tatoeba has no sentence using some of them.
- Before a full run, spot-check a few `_note`-marked and untranslated rows, then
  scale up in chunks of 100–200 with `--offset`.
