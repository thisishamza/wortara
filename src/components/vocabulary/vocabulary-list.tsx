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
import { VOCAB_LIST_URL_KEY } from "./vocabulary-back-link";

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
  initialStatus?: string;
  initialBookId?: string;
  initialChapterId?: string;
  initialSearch?: string;
  initialOffset?: number;
}

interface ListState {
  entries: VocabularyEntry[];
  count?: number;
  states?: Record<string, VocabularyUserState>;
  error?: string;
}

const PAGE_SIZE = 10;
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
  initialStatus,
  initialBookId,
  initialChapterId,
  initialSearch,
  initialOffset,
}: VocabularyListProps) {
  const [level, setLevel] = useState(initialLevel ?? "");
  const [pos, setPos] = useState(initialPos ?? "");
  const [bookId, setBookId] = useState(initialBookId ?? "");
  const [chapterId, setChapterId] = useState(initialChapterId ?? "");
  const [search, setSearch] = useState(initialSearch ?? "");
  const [status, setStatus] = useState<VocabularyUserState | "">(
    (initialStatus as VocabularyUserState | "") ?? "",
  );
  const [state, setState] = useState<ListState>({ entries: [] });
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(Math.max(0, initialOffset ?? 0));
  const limit = PAGE_SIZE;

  // Keep the filters in the URL so they survive opening a word and coming back.
  useEffect(() => {
    const params = new URLSearchParams();
    if (level) params.set("level", level);
    if (pos) params.set("pos", pos);
    if (status) params.set("status", status);
    if (bookId) params.set("bookId", bookId);
    if (chapterId) params.set("chapterId", chapterId);
    if (search) params.set("search", search);
    if (offset > 0) params.set("offset", String(offset));
    const query = params.toString();
    const url = query ? `/vocabulary?${query}` : "/vocabulary";
    window.history.replaceState(null, "", url);
    try {
      window.sessionStorage.setItem(VOCAB_LIST_URL_KEY, url);
    } catch {
      // Storage can be unavailable (private mode); the Back link then uses the plain list.
    }
  }, [level, pos, status, bookId, chapterId, search, offset]);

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
    <div className="rd-vocab-body">
      <section className="rd-vocab-filter" aria-label="Vocabulary filters">
        <div className="rd-vocab-filter-head">
          <div className="rd-vocab-filter-title">
            <h2>Vocabulary</h2>
            <span className="rd-vocab-count" aria-live="polite">
              {countLine}
            </span>
          </div>
          <div className="rd-vocab-filter-tools">
            {hasFilters ? (
              <button
                type="button"
                className="rd-vocab-clear"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            ) : null}
            <span className="rd-vocab-filter-note">
              Filters update the list instantly
            </span>
          </div>
        </div>

        <div className="rd-vocab-fields">
          <div className="field filter-field rd-vocab-field rd-vocab-field--search">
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
              placeholder="Search word or meaning..."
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
      </section>

      <div className="rd-vocab-list-card">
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
            className={`entry-list rd-entry-list ${loading ? "is-loading" : ""}`}
            aria-busy={loading}
          >
            {state.entries.map((entry) => (
              <li key={entry.id}>
                {/* Whole row is the link: one target, no separate "Open" button. */}
                <a className="entry-row rd-entry-row" href={`/vocabulary/${entry.id}`}>
                  <span className="entry-body rd-entry-body">
                    <span className="entry-word rd-entry-word" lang="de">
                      {entry.article ? (
                        <span className={getArticleClass(entry.article)}>
                          {entry.article}
                        </span>
                      ) : null}
                      {entry.lemma}
                      {entry.plural ? (
                        <span className="entry-plural rd-entry-plural">· {entry.plural}</span>
                      ) : null}
                    </span>
                    <span className="entry-meaning rd-entry-meaning">{entry.meaning}</span>
                  </span>
                  <span className="entry-side rd-entry-side">
                    {entry.pos ? (
                      <span className="entry-pos rd-entry-pos">{formatPos(entry.pos)}</span>
                    ) : null}
                    {state.states?.[entry.id] ? (
                      <span
                        className={`entry-state rd-entry-badge rd-entry-badge--${state.states[entry.id]} badge-${state.states[entry.id]}`}
                      >
                        {STATUS_LABELS[state.states[entry.id]]}
                      </span>
                    ) : null}
                    {entry.level ? (
                      <span className="entry-level rd-entry-badge rd-entry-level badge badge-goal">
                        {entry.level}
                      </span>
                    ) : null}
                    <span className="entry-chevron rd-entry-chevron" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {totalPages > 1 ? (
        <nav className="row pagination rd-vocab-pagination" aria-label="Vocabulary pages">
          <button
            type="button"
            className="btn btn-secondary rd-vocab-page-btn"
            disabled={loading || offset === 0}
            onClick={() => setOffset(Math.max(0, offset - limit))}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            Previous
          </button>
          <span className="pagination-status rd-vocab-page-status" aria-live="polite">
            Page {page} of {totalPages} · {numberFormat.format(total)} words
          </span>
          <button
            type="button"
            className="btn btn-secondary rd-vocab-page-btn"
            disabled={loading || offset + limit >= total}
            onClick={() => setOffset(offset + limit)}
          >
            Next
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </nav>
      ) : null}
    </div>
  );
}
