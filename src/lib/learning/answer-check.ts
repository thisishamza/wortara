// ============================================================================
// Wortara — M5 answer validation (Phase 3)
// Pure functions. German-aware: umlauts/eszett, Unicode NFC normalisation,
// tolerant of minor capitalisation differences for active recall.
// ============================================================================

/** Normalise for comparison: NFC, trim, collapse whitespace. */
export function normalizeInput(value: string): string {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

/** Case-insensitive comparison base (German umlauts preserved exactly). */
function foldCase(value: string): string {
  return normalizeInput(value).toLocaleLowerCase("de-DE");
}

/** Common German transliterations accepted as equivalent spellings. */
function transliterate(value: string): string {
  return foldCase(value)
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

/** Lazy-typing variant: ue/oe/ae collapsed back to u/o/a. */
function collapseTransliteration(value: string): string {
  return transliterate(value).replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
}

/**
 * Active-recall / fill-in validation.
 * - Exact match (after normalisation) is correct.
 * - Minor capitalisation differences alone never fail the answer.
 * - Common transliterations (ae/oe/ue/ss) are accepted.
 * - Extra surrounding whitespace is tolerated.
 */
export function checkSpelling(userInput: string, expected: string): boolean {
  const user = foldCase(userInput);
  const target = foldCase(expected);
  if (user.length === 0) return false;
  if (user === target) return true;
  if (transliterate(user) === transliterate(target)) return true;
  if (collapseTransliteration(user) === collapseTransliteration(target)) return true;
  return false;
}

/** Article validation (der/die/das), case-insensitive. */
export function checkArticle(userInput: string, expected: string): boolean {
  return foldCase(userInput) === foldCase(expected.trim());
}

/** Multiple-choice selection validation (exact after normalisation). */
export function checkChoice(userInput: string, expected: string): boolean {
  return normalizeInput(userInput) === normalizeInput(expected);
}

/**
 * Mask the target word inside an example sentence for fill-in exercises.
 * Matches the exact lemma first, then a stem form (lemma minus a common
 * verb/noun ending) with a flexible suffix, so "entscheiden" masks the
 * inflected "entscheide". Returns null when no form occurs (caller falls
 * back to another exercise format).
 */
export function maskWordInSentence(sentence: string, lemma: string): string | null {
  const cleanLemma = normalizeInput(lemma);
  if (cleanLemma.length === 0) return null;

  const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stem = cleanLemma.replace(/(en|n|e)$/, "");

  const patterns = [escape(cleanLemma)];
  if (stem.length >= 3 && stem !== cleanLemma) {
    patterns.push(escape(stem));
  }

  for (const pattern of patterns) {
    const regex = new RegExp(`\\b${pattern}[a-zäöüß]*\\b`, "i");
    if (regex.test(sentence)) {
      return sentence.replace(regex, "_____");
    }
  }
  return null;
}

/**
 * Extract the actual inflected word occurrence from a sentence for a given
 * lemma (same matching rules as maskWordInSentence). Returns null when the
 * lemma does not occur.
 */
export function extractWordInSentence(sentence: string, lemma: string): string | null {
  const cleanLemma = normalizeInput(lemma);
  if (cleanLemma.length === 0) return null;

  const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stem = cleanLemma.replace(/(en|n|e)$/, "");

  const patterns = [escape(cleanLemma)];
  if (stem.length >= 3 && stem !== cleanLemma) {
    patterns.push(escape(stem));
  }

  for (const pattern of patterns) {
    const regex = new RegExp(`\\b(${pattern}[a-zäöüß]*)\\b`, "i");
    const match = sentence.match(regex);
    if (match) return match[0];
  }
  return null;
}

/**
 * Accepted answers for a fill-in sentence exercise. The blank replaces just
 * the word, but learners naturally type the whole noun phrase ("der Apfel"),
 * so both forms are accepted. Also returns the word to display as the answer.
 */
export function sentenceAnswerForms(
  sentence: string | null,
  lemma: string,
  article: string | null,
): { answer: string; forms: string[] } {
  const extracted = sentence ? extractWordInSentence(sentence, lemma) : null;
  const answer = extracted ?? lemma;
  const forms = new Set<string>([lemma, answer]);
  if (article) {
    for (const form of Array.from(forms)) forms.add(`${article} ${form}`);
  }
  return { answer, forms: Array.from(forms) };
}

/** Exercise types that only apply to nouns. */
export function isNoun(pos: string | null | undefined): boolean {
  if (!pos) return false;
  const p = pos.trim().toLowerCase();
  return p === "noun" || p === "substantiv" || p === "n";
}
