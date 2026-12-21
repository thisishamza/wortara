"use client";

// ============================================================================
// Wortara — Study session setup
// ----------------------------------------------------------------------------
// The learner scopes a study run: CEFR level → book → chapter, how many
// cards, and whether to run through the scope or only the words they keep
// forgetting. Everything is submitted as query params so /study/run can
// render the cards server-side with no client loading flash.
// ============================================================================

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FilterSelect, type FilterOption } from "../ui/filter-select";
import type { PracticeCatalog } from "../../lib/practice/actions";
import { getStudyHardCount, type StudyMode } from "../../lib/study/actions";

const WORD_COUNT_OPTIONS = [5, 10, 20, 30, 50];

interface StudySetupProps {
  catalog: PracticeCatalog;
  /** Learner's saved CEFR level (P0-1 onboarding/settings). */
  defaultLevel?: string;
}

export function StudySetup({ catalog, defaultLevel = "" }: StudySetupProps) {
  const router = useRouter();

  const [level, setLevel] = useState(() =>
    catalog.levels.some((l) => l.value === defaultLevel) ? defaultLevel : "",
  );
  const [bookId, setBookId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [limit, setLimit] = useState(5);
  const [mode, setMode] = useState<StudyMode>("all");
  const [hardCount, setHardCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setHardCount(null);
    void getStudyHardCount({
      level: level || undefined,
      bookId: bookId || undefined,
      chapterId: chapterId || undefined,
    }).then((result) => {
      if (cancelled) return;
      const count = result.ok ? (result.hardCount ?? 0) : 0;
      setHardCount(count);
      if (count === 0) setMode("all");
    });
    return () => {
      cancelled = true;
    };
  }, [level, bookId, chapterId]);

  const visibleBooks = useMemo(
    () => catalog.books.filter((book) => !level || book.level === level),
    [catalog.books, level],
  );

  const selectedBook = visibleBooks.find((book) => book.id === bookId) ?? null;

  const levelOptions: FilterOption[] = [
    { value: "", label: "All levels" },
    ...catalog.levels.map((l) => ({
      value: l.value,
      label: `${l.label} (${l.wordCount})`,
    })),
  ];

  const bookOptions: FilterOption[] = [
    { value: "", label: visibleBooks.length === catalog.books.length ? "All books" : "All matching books" },
    ...visibleBooks.map((book) => ({
      value: book.id,
      label: `${book.title}${book.level ? ` · ${book.level}` : ""} (${book.wordCount})`,
    })),
  ];

  const chapterOptions: FilterOption[] = [
    { value: "", label: "All chapters" },
    ...(selectedBook?.chapters ?? []).map((chapter) => ({
      value: chapter.id,
      label: `${chapter.number ? `${chapter.number}. ` : ""}${chapter.title} (${chapter.wordCount})`,
    })),
  ];

  // Words in the current scope — the chapter count is exact, the wider scopes
  // are the sum of their chapters.
  const wordsInScope = selectedBook
    ? chapterId
      ? (selectedBook.chapters.find((c) => c.id === chapterId)?.wordCount ?? 0)
      : selectedBook.wordCount
    : level
      ? (catalog.levels.find((l) => l.value === level)?.wordCount ?? catalog.totalWords)
      : catalog.totalWords;

  const hardWordsLabel = `${hardCount ?? 0} ${hardCount === 1 ? "word" : "words"}`;
  const hardLimit = Math.min(limit, hardCount ?? 0);
  const startCount = mode === "hard" ? hardLimit : limit;

  const start = () => {
    const params = new URLSearchParams();
    if (level) params.set("level", level);
    if (bookId) params.set("bookId", bookId);
    if (chapterId) params.set("chapterId", chapterId);
    params.set("limit", String(limit));
    params.set("mode", mode);
    router.push(`/study/run?${params.toString()}`);
  };

  return (
    <div className="stack practice-setup">
      <header className="editorial-header">
        <h1>Study session</h1>
        <p className="muted">
          Flip through German vocabulary cards at your own pace and rate how well you recall each one.
        </p>
      </header>

      <section className="surface stack" aria-labelledby="scope-heading">
        <div className="row">
          <h2 id="scope-heading">What do you want to study?</h2>
          <span className="muted scope-count">
            {wordsInScope} {wordsInScope === 1 ? "word" : "words"} in scope
          </span>
        </div>

        <div className="filter-grid">
          <FilterSelect
            label="Level"
            value={level}
            options={levelOptions}
            onChange={(next) => {
              setLevel(next);
              setBookId("");
              setChapterId("");
            }}
          />
          <FilterSelect
            label="Book"
            value={bookId}
            options={bookOptions}
            onChange={(next) => {
              setBookId(next);
              setChapterId("");
            }}
          />
          <FilterSelect
            label="Chapter"
            value={chapterId}
            options={chapterOptions}
            onChange={setChapterId}
          />
        </div>

        {!bookId ? (
          <p className="hint">Pick a book to choose a single chapter.</p>
        ) : null}
      </section>

      <section className="surface stack" aria-labelledby="length-heading">
        <h2 id="length-heading">How many words?</h2>
        <div className="chip-row" role="group" aria-label="Number of words">
          {WORD_COUNT_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={`chip ${limit === option ? "is-selected" : ""}`}
              aria-pressed={limit === option}
              onClick={() => setLimit(option)}
            >
              {option}
            </button>
          ))}
        </div>
        <p className="hint">
          {mode === "hard"
            ? `You will see up to ${hardLimit} hard-to-recall ${hardLimit === 1 ? "card" : "cards"} (shuffled).`
            : `You will see up to ${limit} cards: new words first, then due reviews, then learned words that are not due yet (shuffled in each group).`}
        </p>
      </section>

      <section className="surface stack" aria-labelledby="mode-heading">
        <h2 id="mode-heading">Which words?</h2>
        <div className="mode-grid">
          <button
            type="button"
            className={`mode-card ${mode === "all" ? "is-selected" : ""}`}
            aria-pressed={mode === "all"}
            onClick={() => setMode("all")}
          >
            <span className="mode-title">Full scope</span>
            <span className="muted mode-desc">
              New words first, then what is due, then words that are not due yet.
            </span>
          </button>
          <button
            type="button"
            className={`mode-card ${mode === "hard" ? "is-selected" : ""}`}
            aria-pressed={mode === "hard"}
            disabled={hardCount === 0 || hardCount === null}
            onClick={() => setMode("hard")}
          >
            <span className="mode-title">
              Hard to recall only
              {hardCount !== null ? ` (${hardWordsLabel})` : ""}
            </span>
            <span className="muted mode-desc">
              Just the words flagged weak (answered wrong or rated “Hard to recall”).
            </span>
          </button>
        </div>
        {hardCount === 0 ? (
          <p className="hint">
            No weak words in this scope yet. Study a few cards and mark the tricky ones
            “Needs review” or “Hard to recall”.
          </p>
        ) : null}
      </section>

      <div className="setup-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={start}
          disabled={mode === "hard" && (hardCount === null || hardCount === 0)}
        >
          Start studying {startCount} {startCount === 1 ? "word" : "words"}
        </button>
      </div>
    </div>
  );
}
