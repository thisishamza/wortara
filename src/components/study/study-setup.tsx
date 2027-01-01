"use client";

// ============================================================================
// Wortara — Study session setup
// ----------------------------------------------------------------------------

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FilterSelect, type FilterOption } from "../ui/filter-select";
import type { PracticeCatalog } from "../../lib/practice/actions";
import {
  getChapterOptions,
  getSelectedBook,
  getVisibleBooks,
  getWordsInScope,
} from "../../lib/practice/scope";
import { getStudyHardCount, type StudyMode } from "../../lib/study/actions";

const WORD_COUNT_OPTIONS = [5, 10, 20, 30, 50];
const nf = new Intl.NumberFormat("en-GB");

interface StudySetupProps {
  catalog: PracticeCatalog;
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

  const visibleBooks = getVisibleBooks(catalog, level);
  const selectedBook = getSelectedBook(visibleBooks, bookId);

  const levelOptions: FilterOption[] = [
    { value: "", label: "All levels" },
    ...catalog.levels.map((l) => ({
      value: l.value,
      label: `${l.label} (${nf.format(l.wordCount)})`,
    })),
  ];

  const bookOptions: FilterOption[] = [
    { value: "", label: visibleBooks.length === catalog.books.length ? "All books" : "All matching books" },
    ...visibleBooks.map((book) => ({
      value: book.id,
      label: `${book.title}${book.level ? ` · ${book.level}` : ""} (${book.wordCount})`,
    })),
  ];

  const chapterOptions = getChapterOptions(selectedBook);
  const wordsInScope = getWordsInScope(catalog, { level, bookId, chapterId });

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
    <div className="wrap rd-study">
      <div className="page-head">
        <div>
          <h1>Study session</h1>
          <p>Choose a scope and a short practice session.</p>
        </div>
      </div>

      <div className="rd-study-stack">
        <section className="rd-card rd-study-card rd-study-card--scope" aria-labelledby="scope-heading">
          <div className="rd-study-card-head">
            <div>
              <span className="rd-card-kicker">01 · Scope</span>
              <h2 id="scope-heading">What do you want to study?</h2>
            </div>
            <span className="rd-count-pill">
              {nf.format(wordsInScope)} {wordsInScope === 1 ? "word" : "words"} in scope
            </span>
          </div>

          <div className="rd-study-filters">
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
          <p className="rd-study-hint">
            {!bookId
              ? "Choose a book to narrow the selection to a single chapter."
              : "Choose a chapter to narrow the selection further."}
          </p>
        </section>

        <section className="rd-card rd-study-card" aria-labelledby="length-heading">
          <span className="rd-card-kicker">02 · Session length</span>
          <h2 id="length-heading">How many words?</h2>
          <div className="rd-study-pills" role="group" aria-label="Number of words">
            {WORD_COUNT_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className="rd-pick-pill"
                aria-pressed={limit === option}
                onClick={() => setLimit(option)}
              >
                {option}
                {limit === option ? <span className="check" aria-hidden="true">✓</span> : null}
              </button>
            ))}
          </div>
          <p className="rd-study-hint">
            {mode === "hard"
              ? `Up to ${hardLimit} hard-to-recall ${hardLimit === 1 ? "card" : "cards"} · shuffled.`
              : `Up to ${limit} cards · new words first, then due reviews, then learned words.`}
          </p>
        </section>

        <section className="rd-card rd-study-card" aria-labelledby="mode-heading">
          <span className="rd-card-kicker">03 · Practice mode</span>
          <h2 id="mode-heading">Which words?</h2>
          <div className="rd-mode-grid">
            <button
              type="button"
              className="rd-mode-card"
              aria-pressed={mode === "all"}
              onClick={() => setMode("all")}
            >
              <span className="rd-mode-title">Full scope</span>
              <span className="rd-mode-desc">
                New words first, then due reviews and learned words.
              </span>
            </button>
            <button
              type="button"
              className="rd-mode-card"
              aria-pressed={mode === "hard"}
              disabled={hardCount === 0 || hardCount === null}
              onClick={() => setMode("hard")}
            >
              <span className="rd-mode-title">Hard to recall only</span>
              <span className="rd-mode-desc">
                Words you flagged as weak or answered incorrectly.
              </span>
            </button>
          </div>
          {hardCount === 0 ? (
            <p className="rd-study-hint rd-study-hint--warn">
              No weak words in this scope yet. Study a few cards and mark the tricky ones
              “Needs review” or “Hard to recall”.
            </p>
          ) : null}
        </section>
      </div>

      <div className="rd-study-foot">
        <span className="rd-study-ready">
          Your session is ready · {level || "All levels"} · {startCount}{" "}
          {startCount === 1 ? "word" : "words"}
        </span>
        <button
          type="button"
          className="rd-btn-teal rd-study-start"
          onClick={start}
          disabled={mode === "hard" && (hardCount === null || hardCount === 0)}
        >
          {`Start studying ${startCount} ${startCount === 1 ? "word" : "words"} →`}
        </button>
      </div>
    </div>
  );
}
