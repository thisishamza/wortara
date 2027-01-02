// ============================================================================
// Wortara — vocabulary quiz generator (pure)
// ----------------------------------------------------------------------------
// Builds a fixed-length quiz from a scoped slice of the shared vocabulary.
// Four question formats exist today:
//
//   de_en    German → English multiple choice (4 options, unmarked)
//   en_de    English → German typed recall
//   article  choose der / die / das for a noun (blank before the lemma)
//   context  complete the word in its example sentence (typed recall)
//
// Everything here is pure and deterministic given `random`, so the unit tests
// can assert on it. Grammar quizzes will be a separate generator later —
// they never share these vocabulary formats.
//
// The returned questions carry their ground truth (`answer` / `accepted`);
// only a sanitized copy (prompt + options) ever reaches the browser, and the
// server re-validates every submission against this data.
// ============================================================================

import {
  checkArticle,
  checkChoice,
  checkSpelling,
  isNoun,
  maskWordInSentence,
  sentenceAnswerForms,
} from "../learning/answer-check.ts";

export type QuizQuestionType = "de_en" | "en_de" | "article" | "context";

export const QUIZ_TYPES: QuizQuestionType[] = ["de_en", "en_de", "article", "context"];

export const QUIZ_TYPE_LABELS: Record<QuizQuestionType, string> = {
  de_en: "German → English",
  en_de: "English → German",
  article: "Choose the article",
  context: "Complete the sentence",
};

export const QUIZ_TYPE_HINTS: Record<QuizQuestionType, string> = {
  de_en: "Pick the right meaning",
  en_de: "Type the German word",
  article: "Choose der, die or das",
  context: "Fill the blank in an example sentence",
};

/** Default quiz length; the learner can pick another from this list. */
export const QUIZ_COUNT_DEFAULT = 10;
export const QUIZ_COUNT_OPTIONS = [5, 10, 15, 20];

export const QUIZ_MAX_QUESTIONS = 50;

export interface QuizEntry {
  id: string;
  lemma: string;
  article: string | null;
  plural: string | null;
  meaning: string;
  translation: string | null;
  pos: string | null;
  exampleSentence?: string | null;
  exampleTranslation?: string | null;
}

export interface QuizQuestion {
  /** Stable within a quiz — "q1", "q2", … Used as the answer key. */
  id: string;
  type: QuizQuestionType;
  entryId: string;
  /** Text shown to the learner. Never contains the answer. */
  prompt: string;
  /** Multiple-choice options (correct one included, never marked). */
  options: string[] | null;
  /** Canonical answer — server-side truth, never sent to the client. */
  answer: string;
  /** Every spelling accepted for this question — server-side truth. */
  accepted: string[];
  /** Supporting line (example sentence, meaning, …) or null. */
  context: string | null;
  /** English translation of the context, when one exists. */
  contextTranslation: string | null;
}

export interface BuildQuizInput {
  entries: QuizEntry[];
  /** Words from outside the scope that may share a meaning with a scoped
   *  entry (used only to accept answers, never to add questions). */
  library?: QuizEntry[];
  count?: number;
  /** Formats the learner wants; defaults to all three, round-robined. */
  types?: QuizQuestionType[];
  /** Injected for deterministic tests. */
  random?: () => number;
}

export interface BuiltQuiz {
  questions: QuizQuestion[];
  /** Entries in scope that did not become a question (unusable, beyond the
   *  requested length, or inexpressible in the chosen formats). */
  skipped: number;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function dedupeTypes(types: QuizQuestionType[] | undefined): QuizQuestionType[] {
  const valid = (types ?? []).filter((t) => QUIZ_TYPES.includes(t));
  const unique = Array.from(new Set(valid));
  return unique.length > 0 ? unique : [...QUIZ_TYPES];
}

/** An article question needs a noun that actually has an article. */
function supportsArticle(entry: QuizEntry): boolean {
  return isNoun(entry.pos) && Boolean(entry.article?.trim());
}

/** Whether a selected format can express this entry at all. */
function supportsType(type: QuizQuestionType, entry: QuizEntry): boolean {
  switch (type) {
    case "de_en":
    case "en_de":
      return Boolean(entry.lemma?.trim()) && Boolean(entry.meaning?.trim());
    case "article":
      return supportsArticle(entry);
    case "context":
      return Boolean(
        entry.exampleSentence &&
          entry.lemma &&
          maskWordInSentence(entry.exampleSentence, entry.lemma),
      );
    default:
      return false;
  }
}

function displayLemma(entry: QuizEntry): string {
  return entry.article ? `${entry.article} ${entry.lemma}` : entry.lemma;
}

/** Unique, non-empty meanings from the rest of the quiz — the distractor pool. */
function meaningPool(entries: QuizEntry[], correct: string): string[] {
  const seen = new Set<string>();
  for (const entry of entries) {
    const meaning = entry.meaning?.trim();
    if (!meaning || meaning === correct) continue;
    seen.add(meaning);
  }
  return Array.from(seen);
}

function buildDeEn(entry: QuizEntry, pool: QuizEntry[], random: () => number): QuizQuestion | null {
  const meaning = entry.meaning?.trim();
  if (!meaning) return null;

  const distractors = shuffle(meaningPool(pool, meaning), random).slice(0, 3);
  // With no distractor available (single-word scope) a choice question would
  // be trivially correct. Return null so the caller can try another *requested*
  // format; never silently ignoring the learner's type selection.
  if (distractors.length === 0) return null;

  return {
    id: "",
    type: "de_en",
    entryId: entry.id,
    prompt: `What does “${displayLemma(entry)}” mean?`,
    options: shuffle([meaning, ...distractors], random),
    answer: meaning,
    accepted: [meaning],
    context: entry.exampleSentence ?? null,
    contextTranslation: null,
  };
}

function buildEnDe(entry: QuizEntry, pool: QuizEntry[]): QuizQuestion | null {
  const lemma = entry.lemma?.trim();
  const meaning = entry.meaning?.trim();
  if (!lemma || !meaning) return null;

  // Nouns are accepted with or without the article so "der Hund" and "Hund"
  // both pass — the article has its own question format.
  // An English meaning can map to more than one German word ("to use" →
  // benutzen / verwenden / nutzen), so every known entry with the same
  // meaning is also a correct answer — inside or outside the quiz scope.
  const accepted = new Set<string>();
  const add = (form: string | null | undefined, article: string | null | undefined) => {
    const clean = form?.trim();
    if (!clean) return;
    accepted.add(clean);
    if (article?.trim()) accepted.add(`${article.trim()} ${clean}`);
  };
  const wanted = meaning.toLowerCase();
  for (const other of pool) {
    if ((other.meaning ?? "").trim().toLowerCase() === wanted) {
      add(other.lemma, other.article);
    }
  }
  add(lemma, entry.article);

  return {
    id: "",
    type: "en_de",
    entryId: entry.id,
    prompt: `Type the German word for “${meaning}”`,
    options: null,
    answer: lemma,
    accepted: Array.from(accepted),
    // English → German must not reveal the plural: it is extra grammar the
    // learner did not ask for and it visually crowds the answer field.
    context: null,
    contextTranslation: null,
  };
}

function buildArticle(entry: QuizEntry): QuizQuestion | null {
  if (!supportsArticle(entry) || !entry.article) return null;

  // Article questions are about the noun itself, never a sentence with the
  // noun removed: "Ich bin _____." has no noun to attach der/die/das to, so
  // the blank sits where the article belongs, right before the lemma.
  const meaning = entry.meaning?.trim();

  return {
    id: "",
    type: "article",
    entryId: entry.id,
    prompt: `_____ ${entry.lemma}`,
    options: ["der", "die", "das"],
    answer: entry.article,
    accepted: [entry.article],
    context: meaning || null,
    contextTranslation: null,
  };
}

function buildContext(entry: QuizEntry): QuizQuestion | null {
  const sentence = entry.exampleSentence;
  if (!sentence || !entry.lemma) return null;
  const masked = maskWordInSentence(sentence, entry.lemma);
  if (!masked) return null;
  const { answer, forms } = sentenceAnswerForms(sentence, entry.lemma, entry.article);
  return {
    id: "",
    type: "context",
    entryId: entry.id,
    prompt: "Complete the sentence:",
    options: null,
    answer,
    accepted: forms,
    context: masked,
    contextTranslation: entry.exampleTranslation?.trim() || null,
  };
}

function buildByType(
  type: QuizQuestionType,
  entry: QuizEntry,
  pool: QuizEntry[],
  random: () => number,
  answerPool: QuizEntry[] = pool,
): QuizQuestion | null {
  switch (type) {
    case "de_en":
      return buildDeEn(entry, pool, random);
    case "en_de":
      return buildEnDe(entry, answerPool);
    case "article":
      return buildArticle(entry);
    case "context":
      return buildContext(entry);
    default:
      return null;
  }
}

/**
 * Build a quiz of at most `count` questions.
 *
 * Entries are shuffled, then walked in order; each takes its format from the
 * learner's preference list round-robin. Entries that cannot express any of
 * the selected formats are skipped — selecting "choose the article" only ever
 * produces article questions, never a vocabulary question as a fallback.
 * Within the selection, an entry may use another requested format when the
 * preferred one cannot express it.
 *
 * Distractors are drawn from the whole usable scope, not just the entries that
 * became questions, so consecutive questions get fresh option sets instead of
 * recycling the previous question's answers.
 */
export function buildQuiz(input: BuildQuizInput): BuiltQuiz {
  const random = input.random ?? Math.random;
  const count = Math.max(1, Math.min(QUIZ_MAX_QUESTIONS, Math.round(input.count ?? QUIZ_COUNT_DEFAULT)));
  const types = dedupeTypes(input.types);

  const usable = input.entries.filter(
    (entry) => Boolean(entry.lemma?.trim()) && Boolean(entry.meaning?.trim()),
  );
  const eligible = usable.filter((entry) => types.some((type) => supportsType(type, entry)));
  if (eligible.length === 0) {
    return { questions: [], skipped: input.entries.length };
  }

  const picked = shuffle(eligible, random).slice(0, count);
  const questions: QuizQuestion[] = [];
  // English → German answers may use any German word with the same meaning,
  // even when that word sits outside the selected scope.
  const answerPool = input.library?.length ? [...usable, ...input.library] : usable;

  picked.forEach((entry, index) => {
    const preferred = types[index % types.length];
    const fallbackOrder = [preferred, ...types.filter((type) => type !== preferred)];

    let question: QuizQuestion | null = null;
    for (const type of fallbackOrder) {
      question = buildByType(type, entry, usable, random, answerPool);
      if (question) break;
    }

    if (!question) return;
    questions.push({ ...question, id: `q${questions.length + 1}` });
  });

  // Everything in scope that did not become a question: entries without a
  // usable meaning/lemma, entries beyond the requested length, and entries no
  // requested format could express.
  return { questions, skipped: input.entries.length - questions.length };
}

/**
 * Validate a submitted answer against the stored question.
 * This is the only place correctness is decided — never the client.
 */
export function isQuizAnswerCorrect(question: QuizQuestion, given: string): boolean {
  const value = (given ?? "").trim();
  if (value.length === 0) return false;

  switch (question.type) {
    case "de_en":
      return checkChoice(value, question.answer);
    case "en_de":
      return question.accepted.some((candidate) => checkSpelling(value, candidate));
    case "article":
      return checkArticle(value, question.answer);
    case "context":
      return question.accepted.some((candidate) => checkSpelling(value, candidate));
    default:
      return false;
  }
}

/** The copy shown for a question's answer in the results review. */
export function quizAnswerDisplay(question: QuizQuestion): string {
  if (question.type === "article") return question.answer;
  if (question.type === "en_de") {
    const withArticle = question.accepted.find((a) => a.includes(" "));
    return withArticle ?? question.answer;
  }
  return question.answer;
}
