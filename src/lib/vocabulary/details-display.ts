// ============================================================================
// Wortara — vocabulary details display helpers
// ----------------------------------------------------------------------------
// Shared labels/formatting for the detail page and the study-card panels.
// ============================================================================

import type { NounCase, RelationType } from "./details-schema";

export const NOUN_CASE_LABELS: Record<NounCase, string> = {
  nominative: "Nominative",
  accusative: "Accusative",
  dative: "Dative",
  genitive: "Genitive",
};

export const RELATION_LABELS: Record<RelationType, string> = {
  synonym: "Synonym",
  antonym: "Antonym",
  word_family: "Word family",
  confusable: "Easy to confuse",
  related: "Related",
};

// ----------------------------------------------------------------------------
// IPA → English-friendly respelling
// ----------------------------------------------------------------------------
// Turns German IPA into letter patterns an English speaker can read, with the
// stressed syllable in capitals: "ˈanˌmɛldʊŋ" → "AN-meld-oong".
// The map is fixed and does not change per word.

const VOWEL_TEXT: Record<string, string> = {
  a: "ah",
  "aː": "ah",
  ɑ: "ah",
  "ɑː": "ah",
  e: "ay",
  "eː": "ay",
  ɛ: "e",
  "ɛː": "e",
  i: "ee",
  "iː": "ee",
  ɪ: "i",
  o: "oh",
  "oː": "oh",
  ɔ: "o",
  u: "oo",
  "uː": "oo",
  ʊ: "u",
  y: "ew",
  "yː": "ew",
  ʏ: "ew",
  ø: "ur",
  "øː": "ur",
  œ: "er",
  ə: "uh",
  ɐ: "er",
  aɪ: "eye",
  aʊ: "ow",
  ɔɪ: "oy",
  ɔʏ: "oy",
};

const CONSONANT_TEXT: Record<string, string> = {
  p: "p",
  b: "b",
  t: "t",
  d: "d",
  k: "k",
  ɡ: "g",
  g: "g",
  f: "f",
  v: "v",
  s: "s",
  z: "z",
  ʃ: "sh",
  ʒ: "zh",
  ç: "kh",
  x: "kh",
  χ: "kh",
  θ: "th",
  h: "h",
  j: "y",
  l: "l",
  m: "m",
  n: "n",
  ŋ: "ng",
  r: "r",
  ʁ: "r",
  ʔ: "",
  ts: "ts",
  tʃ: "ch",
  dʒ: "j",
  pf: "pf",
};

// Multi-character IPA sounds, checked before single characters.
const AFFRICATES: [string, string][] = [
  ["t\u0361s", "ts"],
  ["t\u0361ʃ", "tʃ"],
  ["d\u0361ʒ", "dʒ"],
  ["p\u0361f", "pf"],
];

const DIPHTHONGS = ["aɪ", "aʊ", "ɔɪ", "ɔʏ"];

// A consonant with the syllabic mark (n̩, l̩) carries its own syllable.
const SYLLABIC_CONSONANT_TEXT: Record<string, string> = {
  n: "en",
  l: "el",
  m: "em",
  ŋ: "eng",
  r: "er",
  ʁ: "er",
};

// Consonant clusters that can start a German syllable. Used to hyphenate.
const ONSETS = new Set([
  "ʃt", "ʃp", "ʃl", "ʃn", "ʃm", "ʃv", "ʃʁ",
  "ʃtʁ", "ʃpʁ", "ʃpl", "ʃpr",
  "ts", "tʃ", "dʒ", "pf", "pfl", "tsv",
  "pl", "bl", "kl", "ɡl", "fl", "vl",
  "pʁ", "bʁ", "tʁ", "dʁ", "kʁ", "ɡʁ", "fʁ", "vʁ",
  "kn", "ɡn", "kv", "ps", "ks", "st", "stʁ",
]);

type Stress = "primary" | "secondary";

type VowelToken = {
  kind: "vowel";
  ipa: string;
  text: string;
  stress: Stress | null;
};

type ConsonantToken = {
  kind: "consonant";
  ipa: string;
  text: string;
};

type Token = VowelToken | ConsonantToken;
type Item = Token | { kind: "space" };

function stripWrapping(ipa: string): string {
  let s = ipa.trim();
  if (
    (s.startsWith("/") && s.endsWith("/")) ||
    (s.startsWith("[") && s.endsWith("]"))
  ) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function tokenize(ipa: string): Item[] {
  const items: Item[] = [];
  const s = stripWrapping(ipa);
  let pendingStress: Stress | null = null;
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    if (ch === "ˈ") {
      pendingStress = "primary";
      i += 1;
      continue;
    }
    if (ch === "ˌ") {
      pendingStress = "secondary";
      i += 1;
      continue;
    }
    // Length mark and modifiers that do not change the respelling letters.
    if (ch === "ː" || ch === "\u032F" || ch === "\u0329" || ch === "\u0303") {
      i += 1;
      continue;
    }
    if (/\s/.test(ch)) {
      items.push({ kind: "space" });
      i += 1;
      continue;
    }

    const affricate = AFFRICATES.find(([pattern]) =>
      s.startsWith(pattern, i),
    );
    if (affricate) {
      const [pattern, ipaKey] = affricate;
      const text = CONSONANT_TEXT[ipaKey] ?? "";
      if (text) items.push({ kind: "consonant", ipa: ipaKey, text });
      i += pattern.length;
      continue;
    }

    const diphthong = DIPHTHONGS.find((pattern) => s.startsWith(pattern, i));
    if (diphthong) {
      const text = VOWEL_TEXT[diphthong] ?? "";
      if (text) {
        items.push({ kind: "vowel", ipa: diphthong, text, stress: pendingStress });
      }
      pendingStress = null;
      i += diphthong.length;
      continue;
    }

    if (
      ch in SYLLABIC_CONSONANT_TEXT &&
      s[i + 1] === "\u0329"
    ) {
      items.push({
        kind: "vowel",
        ipa: ch,
        text: SYLLABIC_CONSONANT_TEXT[ch],
        stress: pendingStress,
      });
      pendingStress = null;
      i += 2;
      continue;
    }

    if (ch in VOWEL_TEXT) {
      let key = ch;
      if (s[i + 1] === "ː" && ch + "ː" in VOWEL_TEXT) {
        key = ch + "ː";
        i += 1;
      }
      items.push({
        kind: "vowel",
        ipa: key,
        text: VOWEL_TEXT[key],
        stress: pendingStress,
      });
      pendingStress = null;
      i += 1;
      continue;
    }

    if (ch in CONSONANT_TEXT) {
      const text = CONSONANT_TEXT[ch];
      if (text) items.push({ kind: "consonant", ipa: ch, text });
      i += 1;
      continue;
    }

    // Unknown symbol: skip it.
    i += 1;
  }

  return items;
}

function hasPrimaryStress(items: Item[]): boolean {
  return items.some(
    (item) => item.kind === "vowel" && item.stress === "primary",
  );
}

// How many tokens at the end of a consonant cluster stay in the coda.
function codaCount(cluster: Token[]): number {
  if (cluster.length === 0) return 0;
  for (let onsetLen = Math.min(cluster.length, 3); onsetLen >= 1; onsetLen--) {
    const onset = cluster
      .slice(cluster.length - onsetLen)
      .map((token) => token.ipa)
      .join("");
    if (onsetLen === 1 || ONSETS.has(onset)) {
      return cluster.length - onsetLen;
    }
  }
  return cluster.length - 1;
}

function renderSyllable(tokens: Token[], stressed: boolean): string {
  const text = tokens.map((token) => token.text).join("");
  return stressed ? text.toUpperCase() : text;
}

function renderWord(tokens: Token[], stressUnmarked: boolean): string {
  if (tokens.length === 0) return "";

  const vowelIndexes = tokens
    .map((token, index) => (token.kind === "vowel" ? index : -1))
    .filter((index) => index >= 0);

  if (vowelIndexes.length === 0) {
    return tokens.map((token) => token.text).join("");
  }

  const syllables: Token[][] = [];
  let start = 0;
  for (let k = 1; k < vowelIndexes.length; k++) {
    const prevVowel = vowelIndexes[k - 1];
    const nextVowel = vowelIndexes[k];
    const cluster = tokens.slice(prevVowel + 1, nextVowel);
    const boundary = prevVowel + 1 + codaCount(cluster);
    syllables.push(tokens.slice(start, boundary));
    start = boundary;
  }
  syllables.push(tokens.slice(start));

  const hasPrimary = syllables.some((syllable) =>
    syllable.some(
      (token) => token.kind === "vowel" && token.stress === "primary",
    ),
  );

  return syllables
    .map((syllable, index) => {
      if (hasPrimary) {
        const stressed = syllable.some(
          (token) => token.kind === "vowel" && token.stress === "primary",
        );
        return renderSyllable(syllable, stressed);
      }
      // No stress marks in the whole transcription: stress first syllable.
      return renderSyllable(syllable, stressUnmarked && index === 0);
    })
    .join("-");
}

export function toRespelling(ipa: string): string {
  const items = tokenize(ipa);
  const stressUnmarked = !hasPrimaryStress(items);
  const words: Token[][] = [];
  let current: Token[] = [];

  for (const item of items) {
    if (item.kind === "space") {
      if (current.length > 0) {
        words.push(current);
        current = [];
      }
    } else {
      current.push(item);
    }
  }
  if (current.length > 0) words.push(current);

  const result = words
    .map((word) => renderWord(word, stressUnmarked))
    .filter((word) => word.length > 0)
    .join(" ");

  return result || ipa.trim();
}
