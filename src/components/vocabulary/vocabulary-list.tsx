"use client";

// ============================================================================
// Wortara — Vocabulary List UI
// Search, filters, pagination, empty state; approved design tokens.
// Every row links straight to its detail page; the header always shows the
// total word count so the list never feels bottomless.
// Vocabulary is shared, read-only content — the list has no create/edit UI.
// ============================================================================

import { useCallback, useEffect, useState } from "react";
import {
  listVocabularyEntries,
  type VocabularyUserState,
} from "../../lib/vocabulary/actions";
import type { VocabularyEntry } from "../../types/database";
import { FilterSelect, type FilterOption } from "../ui/filter-select";

const LEVEL_OPTIONS: FilterOption[] = [
  { value: "", label: "All levels" },
  { value: "A1", label: "A1" },
  { value: "A2", label: "A2" },
];

const POS_OPTIONS: FilterOption[] = [
  { value: "", label: "All types" },
  { value: "noun", label: "Noun" },
  { value: "verb", label: "Verb" },
  { value: "adjective", label: "Adjective" },
  { value: "adverb", label: "Adverb" },
  { value: "preposition", label: "Preposition" },
  { value: "pronoun", label: "Pronoun" },
  { value: "conjunction", label: "Conjunction" },
  { value: "numeral", label: "Numeral" },
  { value: "phrase", label: "Phrase" },
  { value: "other", label: "Other" },
];

const STATUS_OPTIONS: FilterOption[] = [
  { value: "", label: "All words" },
  { value: "weak", label: "Weak" },
  { value: "learning", label: "Learning" },
  { value: "mastered", label: "Mastered" },
];

const STATUS_LABELS: Record<VocabularyUserState, string> = {
  weak: "Weak",
  learning: "Learning",
  mastered: "Mastered",
};

interface VocabularyListProps {
  initialLevel?: string;
  initialPos?: string;
  initialBookId?: string;
  initialChapterId?: string;
  initialSearch?: string;
}

interface ListState {
  entries: VocabularyEntry[];
  count?: number;
  states?: Record<string, VocabularyUserState>;
  error?: string;
}

const PAGE_SIZE = 20;
// Fixed locale keeps SSR and client render identical (no hydration mismatch).
const numberFormat = new Intl.NumberFormat("en-GB");

function formatPos(pos: string | null): string | null {
  if (!pos) return null;
  return pos.charAt(0).toUpperCase() + pos.slice(1);
}

function getArticleClass(article: string | null): string {
  switch (article?.trim().toLowerCase()) {
    case "der":
      return "entry-article article-der";
    case "die":
      return "entry-article article-die";
    case "das":
      return "entry-article article-das";
    default:
      return "entry-article";
  }
}

export function VocabularyList({
  initialLevel,
  initialPos,
  initialBookId,
  initialChapterId,
  initialSearch,
}: VocabularyListProps) {
  const [level, setLevel] = useState(initialLevel ?? "");
  const [pos, setPos] = useState(initialPos ?? "");
  const [bookId, setBookId] = useState(initialBookId ?? "");
  const [chapterId, setChapterId] = useState(initialChapterId ?? "");
  const [search, setSearch] = useState(initialSearch ?? "");
  const [status, setStatus] = useState<VocabularyUserState | "">("");
  const [state, setState] = useState<ListState>({ entries: [] });
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const limit = PAGE_SIZE;

  const load = useCallback(async () => {
    setLoading(true);
    const result = await listVocabularyEntries({
      level: level || undefined,
      pos: pos || undefined,
      bookId: bookId || undefined,
      chapterId: chapterId || undefined,
      search: search || undefined,
      status: status || undefined,
      limit,
      offset,
    });
    setState({
      entries: result.entries ?? [],
      count: result.count,
      states: result.states,
      error: result.error,
    });
    setLoading(false);
  }, [level, pos, bookId, chapterId, search, status, offset, limit]);

  useEffect(() => {
    void load();
  }, [load]);

  const total = state.count ?? 0;
  const page = Math.floor(offset / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const hasFilters = Boolean(level || pos || bookId || chapterId || search || status);

  if (state.error) {
    return (
      <div className="alert-error" role="alert">
        Could not load vocabulary: {state.error}
      </div>
    );
  }

  const clearFilters = () => {
    setSearch("");
    setLevel("");
    setPos("");
    setStatus("");
    setBookId("");
    setChapterId("");
    setOffset(0);
  };

  const countLine =
    total === 0
      ? hasFilters
        ? "No words match your filters"
        : "No words yet"
      : `${numberFormat.format(total)} ${total === 1 ? "word" : "words"}` +
        (hasFilters ? ` · ${state.entries.length} shown` : "");

  return (
    <div className="stack">
      <div className="card stack">
        <div className="row vocab-head">
          <div>
            <h2>Vocabulary</h2>
            <p className="vocab-count" aria-live="polite">
              {countLine}
            </p>
          </div>
          <div className="btn-group">
            {hasFilters ? (
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear filters
              </button>
            ) : null}
          </div>
        </div>

        <div className="filter-bar">
          <div className="filter-grid">
            <div className="field filter-field">
              <label className="label" htmlFor="vocab-search">
                Search
              </label>
              <input
                id="vocab-search"
                className="input"
                type="search"
                autoComplete="off"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setOffset(0);
                }}
                placeholder="Search word or meaning…"
              />
            </div>

            <FilterSelect
              id="vocab-level"
              label="Level"
              value={level}
              options={LEVEL_OPTIONS}
              onChange={(nextLevel) => {
                setLevel(nextLevel);
                setOffset(0);
              }}
            />

            <FilterSelect
              id="vocab-pos"
              label="Part of speech"
              value={pos}
              options={POS_OPTIONS}
              onChange={(nextPos) => {
                setPos(nextPos);
                setOffset(0);
              }}
            />

            <FilterSelect
              id="vocab-status"
              label="My status"
              value={status}
              options={STATUS_OPTIONS}
              onChange={(nextStatus) => {
                setStatus(nextStatus as VocabularyUserState | "");
                setOffset(0);
              }}
            />
          </div>
        </div>
        {state.entries.length === 0 ? (
          <div className="stack empty-state">
            <p className="muted">
              {hasFilters
                ? "No words match your search or filters."
                : "No vocabulary yet. Words appear here once the shared library is seeded."}
            </p>
            {hasFilters ? (
              <div className="action-bar" style={{ justifyContent: "center" }}>
                <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <ul
            className={`entry-list ${loading ? "is-loading" : ""}`}
            aria-busy={loading}
          >
            {state.entries.map((entry) => (
              <li key={entry.id}>
                {/* Whole row is the link: one target, no separate "Open" button. */}
                <a className="entry-row" href={`/vocabulary/${entry.id}`}>
                  <span className="entry-body">
                    <span className="entry-word" lang="de">
                      {entry.article ? (
                        <span className={getArticleClass(entry.article)}>
                          {entry.article}
                        </span>
                      ) : null}
                      {entry.lemma}
                      {entry.plural ? (
                        <span className="entry-plural">· {entry.plural}</span>
                      ) : null}
                    </span>
                    <span className="entry-meaning">{entry.meaning}</span>
                  </span>
                  <span className="entry-side">
                    {entry.pos ? (
                      <span className="entry-pos">{formatPos(entry.pos)}</span>
                    ) : null}
                    {state.states?.[entry.id] ? (
                      <span
                        className={`badge entry-state badge-${state.states[entry.id]}`}
                      >
                        {STATUS_LABELS[state.states[entry.id]]}
                      </span>
                    ) : null}
                    {entry.level ? (
                      <span className="badge badge-goal entry-level">{entry.level}</span>
                    ) : null}
                    <span className="entry-chevron" aria-hidden="true">
                      ›
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 ? (
          <nav className="row pagination" aria-label="Vocabulary pages">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={loading || offset === 0}
              onClick={() => setOffset(Math.max(0, offset - limit))}
            >
              Previous
            </button>
            <span className="pagination-status" aria-live="polite">
              Page {page} of {totalPages} · {numberFormat.format(total)} words
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={loading || offset + limit >= total}
              onClick={() => setOffset(offset + limit)}
            >
              Next
            </button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}