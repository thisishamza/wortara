# Wortara — project context

> **Where the project stands, and why.** Last updated 2026-12-31.
> New to the codebase? Read [`README.md`](README.md) first — this file is the
> "what changed recently and what's left" record.

---

## 1. Current state in one paragraph

Wortara is a working A1/A2 German vocabulary trainer: sign up, start a daily
session, answer mixed exercise types, and FSRS schedules your next reviews.
Alongside it there are two scoped practice surfaces — a **study session**
(full vocabulary cards, four recall ratings that map onto FSRS grades) and a
**quiz** (multiple choice / typed recall / article questions, scored and
stored server-side) — see §8. The **content layer is global** — books,
chapters and vocabulary are shared by every signed-in account and are
read-only in the browser — while all learning progress stays per user.
Recent work also tightened the quiz generator (type selection is strict,
English → German prompts never show the plural or an example sentence,
German → English prompts show the example sentence where present) and made
flashcard ratings advance immediately in the daily session player. The app
builds, lints and passes all unit tests; the live Playwright suites are green.
A refactor pass (2026-12-17) moved shared helpers and session UI pieces into
shared modules, made the day charts timezone-aware, and fixed header nav
wrap and the study topbar layout at narrow widths — see §9. A performance
pass (2026-12-22) cut database round trips and cached auth per request, with
measured page times 34-74% lower and no change in behaviour — see §10. Most
recently, the vocabulary-details feature added an optional published word
guide (IPA, full forms, usage notes, pairings, relations and more) to the
word detail page and revealed study/flashcard cards, backed by the additive
`vocabulary_details` table; all 1,723 A1 entries and all 1,236 A2 entries are
published (2,959 total) — see §11.

---

## 2. The big change: shared content layer

### What changed

Previously every vocabulary row, book and chapter carried a `user_id` — words
belonged to one account, so a fresh account saw an empty library. Content is
now global:

| Before | After |
| --- | --- |
| `vocabulary_entries.user_id`, `books.user_id` | column dropped — rows belong to nobody |
| RLS `using (auth.uid() = user_id)` for select/insert/update/delete | `for select to authenticated using (true)` — **read only** |
| Client-side add / edit / delete word, add / edit / create book, CSV / JSON import UI | removed — the flows would have failed against the new policies |
| uniqueness per `(user_id, book_id, chapter_id, lemma)` | `vocabulary_entries_book_chapter_lemma_idx (book_id, chapter_id, lemma) nulls not distinct` |

### Why no client writes at all

A read-only content layer is a deliberate choice: it keeps the library
consistent (no user deleting a word another user is studying), removes a
large surface of forms and server actions, and means the vocabulary browser
can be shown to every account without per-user query filtering.

Content is therefore provisioned directly in the Supabase project with the
service role: the migrations plus service-role import scripts when needed
(vocabulary details are now fully published; the batch importer is in `scripts/`, gitignored).
The legacy seed/CSV/JSON import tooling is gone.

### What this touched in the app

- `src/lib/vocabulary/actions.ts` → now `listVocabularyEntries` +
  `getVocabularyEntry` only; no `userId` parameters anywhere.
- `src/types/database.ts` → `user_id` removed from `Book` / `VocabularyEntry`.
- `src/lib/learning/actions.ts` → the session-start candidate query no longer
  filters `vocabulary_entries` by `user_id` (progress and FSRS queries still
  do).
- Deleted routes: `/books`, `/books/new`, `/books/[bookId]`, `/import`,
  `/vocabulary/new`, `/vocabulary/[entryId]/edit`.
- Deleted alongside them: `src/lib/books/`, `src/lib/chapters/`,
  `src/lib/import/actions.ts`, `src/lib/import/import.service.ts`,
  `src/components/vocabulary/import-workflow.tsx`.
- Nav links for `/books` and `/import` removed from `src/app/layout.tsx`.

---

## 3. Cleanup performed (2026-12-11 → 2026-12-15)

### Dead code and commented-out features removed

The four "TEMPORARILY DISABLED" route stubs each contained their entire original
implementation as a comment (275 lines total). Those files were deleted rather
than uncommented — the features they wrapped are gone by design now.

Also removed:

- `src/lib/supabase/client.ts` — browser Supabase client with zero importers
  (all client data flows through server actions).
- `requireUser()` in `src/lib/auth/server.ts` — never called.
- `IMPORT_STATUS_REVIEWED` / `IMPORT_STATUS_PUBLISHED` /
  `DEFAULT_ENRICATION_STATUS` in `src/lib/csv/validate.ts` — never used.
- Commented `B1` / `B2` / `C1` level options and the hidden "Import CSV" button
  in `vocabulary-list.tsx`; the "Add vocabulary" buttons.
- Commented nav entries and the `Edit` button on the word detail page.
- `src/lib/csv/`, `src/lib/json/`, `src/lib/import/plan.ts` and their unit
  tests — the CSV/JSON import and seed tooling that used them was removed.
- `tests/integration/m51-auth.mjs`, `tests/integration/m51-fsrs.mjs` —
  redundant with the Playwright live suites.
- `tests/e2e/study-dashboard.spec.ts` — a scratch test with hardcoded
  credentials that wrote duplicate per-user progress on every run.

Artifacts deleted: `scripts/.enrich-cache/`, `scripts/.tatoeba-index.json`,
`scripts/enrichment-pilot*.{json,sql}`, `scripts/enrichment-websearch.json`,
`scripts/lemma-corrections.json`, `scripts/apply-lemma-corrections.mjs`,
`scripts/apply-enrichment-patch.mjs`, `scripts/reset-database.sql`,
root `netzwerk-neu-a1.json` / `netzwerk-neu-a2.json`, `.playwright-mcp/`,
`test-results/`, `tsconfig.tsbuildinfo`, `dev.log`.

`package.json` lost the `seed:netzwerk` and `enrich:vocabulary` entries
(pointing at the removed scripts).

### CSS

`src/app/globals.css` went from **2,288 → 1,842 lines** (later work trimmed
more dead rule clusters). Removed: ~60 dead rule clusters (legacy
`stats*` / `stat*`, `flashcard*`, `mastery-grid`/`mastery-col*`, `day-list`,
`fact-grid`, `detail-meaning`, `dimension-list`, the entire `/import`
dropzone + preview-table block, `.badge-forgotten`, `.badge-review`,
`.page-header`, `.grid-3`, `.hero-card`, `.error-text`, …), the duplicate
`.session-complete`, and the second `:root` block at EOF (font tokens moved
into the main token block). One real bug fixed along the way: `.detail-meaning
p.detail-translation` could never match because no `.detail-meaning` wrapper
exists in the markup — it is now `.detail-translation`.

Every selector was cross-checked against every `className` in `src/**`,
including dynamically-built classes (`rating-${…}`, `article-${…}`,
`is-selected`, `feedback-correct`, …).

---

## 4. Data state (live project `Wortara`, ref `xcdmjohlgfufbrzudmzm`)

| | |
| --- | --- |
| Books | 2 — *Netzwerk Neu A1*, *Netzwerk Neu A2* |
| Chapters | 27 |
| Vocabulary entries | 2,521 — unique on `(book_id, chapter_id, lemma)` with `nulls not distinct` |
| Published vocabulary details | 2,959 — all 1,723 A1 entries (100%) + all 1,236 A2 entries (100%) |
| Orphan entries (no book) | 0 — leftover test rows were deleted |
| Leftover test book *M51 Live E2E* | removed (its rows and chapter were deleted) |
| Test account `test@example.com` | deleted (it had accumulated per-run progress rows) |

Note: a lemma may legitimately appear in more than one chapter of a book;
the unique index is per `(book, chapter, lemma)`.

### Migrations applied

- `20261207100000_initial_schema.sql`
- `20261207140000_m5_learning_engine.sql`
- `20261207160000_m51_allow_cascade_delete.sql`
- `20261208150000_daily_activity_update_policy.sql`
- `20261211120000_shared_content_layer.sql` (shared-content layer)
- `20261212150000_quiz_attempts.sql` (quiz attempts)
- `20261215120000_fix_corrupt_question_text.sql` (corrupt `noll` row repair)
  — applied by hand to the live row as well (`lemma = 'null'`,
  `example_sentence = 'Drei minus drei ist null.'`).
- `20261217170000_backup_vocabulary_entries.sql` — copies
  `vocabulary_entries` to `vocabulary_entries_backup_20261217`.
- `20261217180000_fix_vocabulary_content.sql` — Part B content corrections
  (B-1/B-2/B-3/B-4/B-5/B-6/B-7/B-9). B-8 near-duplicates are left for an
  editorial pass. Update statements are id-keyed and lemma-guarded.
- `20261217190000_fix_remaining_examples.sql` — replaces the old typo in 39
  example sentences after the B-1/B-2/B-3 lemma renames.
- `20261221120000_learning_fixes.sql` — adds
  `user_vocabulary_progress.weak` (stored weak flag, backfilled from the old
  rule) and `last_success_date` (one successful session per calendar day).
- `20261221130000_fix_a1_vocabulary_content.sql` — A1 chapters 1-3 content
  fixes (examples, translations, `pos`, article and lemma hygiene).
- `20261221140000_fix_a1_vocabulary_content_ch4_12.sql` — same fixes for A1
  chapters 4-12.
- `20261221150000_fix_a2_vocabulary_content.sql` — same fixes for A2.
- `20261228120000_vocabulary_details.sql` — optional one-to-one
  `vocabulary_details` table, `updated_at` trigger and published-only RLS
  select policy. All 1,723 A1 rows and all 1,236 A2 rows are published (2,959 total);
  A2 rollout continues.

**Not yet applied:** `20261222120000_query_performance_indexes.sql` —
additive indexes (`level`, `(created_at, id)`, `review_history (user_id,
vocabulary_entry_id)`, partial unanswered session item indexes) and drops of
4 redundant primary-key-prefix indexes. The app works without it. Apply with
`npx supabase db push` or the SQL editor to get the extra read speed.

**Content correction scripts:** the Part B fixes are stored as migrations
`20261217170000..20261217190000` (backup table, content corrections, remaining
examples). All are applied to the live project. The backup copy is
`public.vocabulary_entries_backup_20261217`.

`src/lib/csv`, `src/lib/json` and `src/lib/import/plan.ts` are **gone**;
the legacy import tooling that used them no longer exists. Vocabulary details
were published through the service-role importer in `scripts/`
(gitignored, local-only).

---

## 5. Decisions worth remembering

1. **Content is global, progress is per-user.** Never reintroduce `user_id` on
   `books` / `chapters` / `vocabulary_entries`.
2. **No client write policies on the content layer.** Content is provisioned
   through the service role / migrations, not a form.
3. **Migrations are the schema source of truth**; `src/types/database.ts` is
   hand-maintained and must be updated to match.
4. **Quiz type selection is strict.** Selecting "fill-the-article" only ever
   produces article questions; entries that cannot express a requested
   format are skipped, never re-typed.
5. **Playwright's live suite creates and removes its own shared content**, so
   it must keep using the service role key for book/chapter/vocabulary rows.
6. **Auth uses `getClaims()` with React `cache()` per request.** Do not call
   `getUser()` on every page or action; it adds an Auth server round trip.
7. **No Redis for now.** Parallel queries and fewer reads gave the speed gain
   without new infrastructure. A shared content cache can come later.
8. **No new Postgres RPC for review saving.** Independent writes use
   `Promise.all` instead. Keep the same pattern for new multi-write actions.
9. **Timing logs are dev-only.** They log when `NODE_ENV !== "production"` or
   `SUPABASE_TIMING=1`. Keep them off in production by default.
10. **Vocabulary details are optional published enrichment.** Keep them in
    the separate `vocabulary_details` table, read only published rows (RLS),
    store JSONB keys in snake_case, validate imports strictly and read rows
    leniently, and never render source links in the UI.

---

## 6. Outstanding

- [x] ~~Apply all migrations~~ — applied (see §4).
- [ ] Apply `20261222120000_query_performance_indexes.sql` to the live
  Supabase project (written, not applied).
- [x] Vocabulary details: A1 and A2 enrichment complete (2,959 / 2,959 published).
- [ ] Optional: update the live e2e test setup for fresh accounts. A fresh
  user redirects to `/onboarding` before `/dashboard`, so
  `tests/e2e/practice-live.spec.ts` fails at login on any code version.
- [ ] Optional: the app ships no favicon (`/favicon.ico` requests are
  filtered out in the live e2e test) and no `robots.txt` / `sitemap.xml`.
- [ ] Optional: `ACCESSIBILITY_AUDIT.md` is a one-off 2026-12-10 WCAG report;
  treat its import-related findings as obsolete.

---

## 7. Recent timeline

| Date | Event |
| --- | --- |
| 2026-12-07 | Initial schema, learning engine, cascade deletes |
| 2026-12-08 | Daily-activity update policy; project linked to Supabase CLI |
| 2026-12-09/10 | Playwright/MCP exploration passes; accessibility audit |
| 2026-12-10 | First enrichment pilots applied (50 A1 + 20 A2 rows) |
| 2026-12-11 | Lemma corrections + full-book enrichment; **shared-content migration written** |
| 2026-12-12 | Content layer de-linked in app code; dead routes/code/CSS/artifacts removed; **migration applied to the live project and verified (18/18 checks)** |
| 2026-12-13 | **Study sessions + quizzes built and verified**; `quiz_attempts` migration applied; live e2e for both flows green |
| 2026-12-15 | Cleanup: removed seed/import scripts and their parsing libs, removed scratch tests, cleaned leftover DB data (M51 book, orphan entries, test account); quiz generator strictness + study auto-advance fixes; corrupted `null` row repaired via migration; README + this file rewritten |
| 2026-12-17 | Refactor pass: shared action helpers + session UI components, timezone-aware day charts, header and study topbar UI fixes; `complete-flows` e2e spec added; shipped on branch `refactor/shared-helpers-and-ui-fixes` (PR #1) |
| 2026-12-17 | Onboarding/settings (P0-1), study new-word counting (P0-2), dashboard/nav/study setup fixes (P1-3/P1-4/P1-5), detail badge/quiz/dashboard polish (P1-6/P1-7/P2-8); Part B content-fix migrations written, applied to the live project and spot-checked in the browser (B-8 left for editorial review) |
| 2026-12-21 | Learning calculation fixes (audit I-1..I-16): stored weak flag + one rule everywhere, unified quiz/study/daily activity + goal + sessions counter, quiz-only words scheduled in daily sessions, wrong-only quiz words not introduced, quiz context question type, mastery hysteresis, completed-session progress, vocabulary weak badge/filter, study "not due yet" label; migration applied; progress page gets a 12-week streak calendar |
| 2026-12-22 | Query performance pass (branch `perf/query-performance-improvements`): cached `getClaims()` auth, parallel independent queries and writes, nested reads, single snapshot for dashboard/progress, dev-only timing logs, planned index migration (not applied) |
| 2026-12-28 → 30 | Vocabulary details feature (`feat/vocabulary-details`): additive `vocabulary_details` migration applied, 40 content batches / 1,723 A1 words published, then A2 batch 1 / 50 A2 words (Miteinander leben), batch 2 / 50 A2 words (Und was machst du?), batch 3 / 50 A2 words (finishes Und was machst du?, starts Nach der Schulzeit), batch 4 / 50 A2 words (Nach der Schulzeit), batch 5 / 50 A2 words (finishes Nach der Schulzeit, starts Immer online?) on 2026-12-30, batch 6 / 50 A2 words (Immer online?) on 2026-12-31 and batch 7 / 70 A2 words (finishes Immer online?, starts Auf die Plätze, fertig, los!; 70-word batch size from batch 7) batch 8 / 70 A2 words (Auf die Plätze, fertig, los!) on 2026-12-31 and batch 9 / 70 A2 words (finishes Auf die Plätze, fertig, los!, starts Alles neu!) on 2026-12-31 and batch 10 / 100 A2 words (finishes Alles neu!, completes Gute Reise! and Ganz schön mobil, starts Rund ums Wohnen; 100-word batch size from batch 10; 2,333 total) on 2026-12-31 and batch 11 / 100 A2 words (completes Rund ums Wohnen, Gelernt ist gelernt! and Unter Kollegen, starts Virtuelle Welten) and batch 12 / 100 A2 words (completes Virtuelle Welten, Alles Arbeit? and Kultur und Kunst, starts Goethe A2 Wortliste – Ergänzung) and batch 13 / 100 A2 words (Goethe A2 Wortliste – Ergänzung; 2,633 total) and batch 14 / 100 A2 words (Goethe A2 Wortliste – Ergänzung; 2,733 total) on 2026-12-31 and batch 15 / 100 A2 words, batch 16 / 100 A2 words and batch 17 / 26 A2 words (completes Häufiger Alltagswortschatz A2; 2,959 total) on 2026-12-31; detail-page word guide + study/flashcard guide, service-role importer; rollback file removed after live verification |

---

## 8. Study sessions and quizzes (2026-12-13, updated 2026-12-15)

Two practice surfaces sit *alongside* the daily session — nothing was removed,
and `/session` behaves exactly as before.

### Study session (`/study` → `/study/run`)

- Scope picker reuses one shared catalog (`src/lib/practice/actions.ts`):
  level → book → chapter, plus a word count (5/10/20/30/50) and a
  **"hard to recall only"** mode that replays flagged words.
- The runner shows the full vocabulary card (lemma, meaning, article, plural,
  example, audio/image when present) and asks for one of four ratings:
  **Easy / Know it / Hard to recall / Needs review**.
- Ratings map onto FSRS grades (`Easy→Easy`, `Know it→Good`, `Hard→Hard`,
  `Needs review→Again`) and go through the same `fsrs_states` +
  `review_history` + `daily_study_activity` writes as the daily session, with
  `exercise_type = 'study_card'`. A card that had no progress row or was still
  `new` counts as a new word in daily activity; other cards count as reviews.
  A study run therefore changes tomorrow's queue — that is intentional; the
  quiz does not.
- **A flashcard rating advances immediately** to the next card (or the
  summary on the last card); there is no "Next word" step. Graded exercises
  still show feedback and a "Next" action.

### Quiz (`/quiz` → `/quiz/run`)

- Same scope picker, plus length (5/10/15/20) and type: **German → English**,
  **English → German**, **fill-the-article**. `quiz_type` stays extensible so
  grammar quizzes can be added later.
- Type selection is strict (see §5): selecting only "fill-the-article"
  produces only article questions; entries that cannot express a requested
  format are skipped.
- `src/lib/quiz/generator.ts` builds the questions:
  - German → English: four unmarked meaning options; the stored example
    sentence (when present) is shown as a supporting line; distractors come
    from the whole usable scope.
  - English → German: typed recall only; the plural and any example sentence
    are never shown.
  - fill-the-article: options `der` / `die` / `das` for a noun that has an
    article; the meaning is shown as a supporting line.
- The attempt row stores the ground truth **server-side** at start, the
  browser only gets a sanitized copy, and submission is re-validated
  server-side. Choice questions advance on the first pick; typed questions
  need a "Next question" action.
- One active attempt per user (partial unique index); starting a new quiz
  deletes the stale active one. Attempts never touch FSRS.

### Decisions

1. **Study maps onto FSRS, quiz does not.** Study sessions are recall
   practice and belong to the schedule; quizzes measure and store a score.
2. **Quiz attempts are stored** (`quiz_attempts`, migration
   `20261212150000`) so `/quiz` can show history and the score survives a
   refresh.
3. **Nav is Dashboard · Study · Quiz · Vocabulary · Progress.**
4. `"use server"` files may only export async functions, so shared constants
   live in plain modules (e.g. `src/lib/study/ratings.ts`).

---

## 9. Refactor and UI fixes (2026-12-17, PR #1)

Branch `refactor/shared-helpers-and-ui-fixes`, base `main`.

### Shared code

- `src/lib/supabase/paging.ts` — `fetchAllRows` (pages past the 1,000-row
  PostgREST cap). Every action file now imports it instead of keeping a copy.
- `src/lib/shuffle.ts` — one `shuffle` helper.
- `src/lib/auth/server.ts` — `requireUserId` for server actions.
- `src/lib/learning/review-store.ts` — `loadReviewState` and `saveReview`
  (one `now` per review; write order: `fsrs_states` → `review_history` →
  `user_vocabulary_progress` → `learning_dimensions`). Used by the daily
  session, study and quiz actions.
- `src/lib/learning/fsrs-store.ts` — added `RATING_NUMBER` and
  `ratingToNumber`.
- `src/lib/learning/actions.ts` — dashboard and progress share one
  `loadLearnerSnapshot`; both return `timezone`.
- `src/lib/dates/dates.ts` — `lastNDays(n, timeZone, now)` uses the learner's
  timezone, so the dashboard 7-day grid and the progress 30-day chart match
  the daily activity rows.

### Shared UI

- `src/components/ui/session-topbar.tsx` — label + progress bar for the
  session, study and quiz runners.
- `src/components/ui/complete-metrics.tsx` — summary metric row on completion
  screens.
- `src/components/learning/word-card.tsx` — the flip/reveal card used by the
  daily flashcard and the study runner.
- `session-player.tsx`, `study-runner.tsx`, `quiz-runner.tsx` now use these
  components.

### UI fixes

- `src/app/globals.css`: tighter header spacing; `.header-email` hidden at
  ≤1000px; two-row header (brand + auth, then nav) at 769–830px; new
  `.session-topbar-left` wrapper keeps the topbar label group on the left.
- Checked in Chrome at widths 1440 → 390 and in dark mode. No horizontal
  overflow; no nav wrap on desktop; mobile bottom tab bar at ≤768px.

### Tests added

- `tests/e2e/complete-flows.spec.ts` — full playthrough with the fixed test
  account (`test.local@example.com`): daily session, study run, quiz,
  vocabulary search, word detail, progress and a mastery drive.

### Checks

`npx tsc --noEmit`, `npm run lint`, and `npm test` (59 pass) were green after
the changes. The e2e suite was not re-run as part of the commit.

---

## 10. Query performance (2026-12-22, branch `perf/query-performance-improvements`)

Goal: make every screen and action faster with no change in behaviour. No
Redis and no new RPC. The detailed write-up (with the full timing table) is
local only in `docs/QUERY_PERFORMANCE_IMPROVEMENTS.md` (`docs/` is gitignored).

### What changed

- **Auth**: `src/lib/auth/server.ts` and `src/middleware.ts` use `getClaims()`
  (local JWT check). `getUser()` and `createClient()` are wrapped in React
  `cache()` so one request shares one auth check and one client. Auth time is
  now about 0.1-10 ms per request.
- **Parallel calls**: `saveReview` writes its 4 rows with `Promise.all`.
  `submitAnswer`, `rateStudyWord`, `submitQuiz`, `applyQuizMastery`,
  `refreshDailyGoal` / `recordDailyActivity` run independent reads and writes
  in parallel.
- **Nested reads**: session answer loads item + session + entry in one
  embedded query; `refreshDailyGoal` loads today's session with its items in
  one nested query; `submitQuiz` loads the timezone in parallel.
- **Single snapshot**: `loadLearnerSnapshot` loads activity once (returns
  `allActivity`) and serves both recent activity and streak/calendar. Progress
  no longer runs a 371-day query. Dashboard uses one snapshot plus the latest
  session in parallel and no longer calls `getProgressViewData`.
- **Lighter reads**: `getStudyHardCount` counts weak non-new rows with
  head-only counts; vocabulary status filter runs server-side and drops the
  unused warm-up query; `getEntryMastery` counts with `head: true`.
- **Stable ordering**: every `fetchAllRows` call and paged read has a stable
  order (vocabulary also breaks ties by `id`).
- **Timing logs**: new `src/lib/supabase/timing.ts` (`withSupabaseTiming`)
  wired into the server client and middleware. Logs are on when
  `NODE_ENV !== "production"` or `SUPABASE_TIMING=1`.
- **Index migration**: `supabase/migrations/20261222120000_query_performance_indexes.sql`
  is additive and not yet applied to the live project.

### Measured result (production builds, live Supabase, same browser flows)

| Flow | Before (ms) | After (ms) | Change |
| --- | ---: | ---: | ---: |
| Login submit | 1,897 | 1,250 | -34% |
| Dashboard page | 1,075 | 281 | -74% |
| Progress page | 889 | 342 | -62% |
| Study setup | 999 | 306 | -69% |
| Quiz setup | 919 | 312 | -66% |
| Vocabulary page | 2,256 | 825 | -63% |
| Daily answer (server action avg) | 4,414 | 1,693 | -62% |
| Study rating (server action avg) | 3,548 | 1,382 | -61% |
| Submit quiz (server action) | 3,630 | 1,996 | -45% |

Data written to Supabase was identical on old and new code: quiz 10/10,
3 session answers, 16 activity answers, 6 review_history rows, 6 FSRS rows,
16 progress rows, 16 learning dimension rows, 1 completed quiz attempt.

### Checks

`npx tsc --noEmit` passed, `npm test` passed (64 tests), timing wrapper smoke
test passed, old-vs-new Playwright measurement passed. The browser MCP tool
was not available, so the check used Playwright with Chrome.

### Limit

`tests/e2e/practice-live.spec.ts` fails at login on a fresh user because the
app sends fresh users to `/onboarding` before `/dashboard`. This is existing
behaviour, not caused by this pass.

---

## 11. Vocabulary details (2026-12-28 → 2026-12-31)

Branch `feat/vocabulary-details`. Adds an optional vocabulary guide without
changing `vocabulary_entries` or the shared-content model.

### Schema and data

- Migration `supabase/migrations/20261228120000_vocabulary_details.sql` adds
  the additive one-to-one `public.vocabulary_details` table keyed by
  `vocabulary_entry_id` (cascade delete), with typed JSONB content fields,
  `content_key`, `review_status` (`draft` / `reviewed` / `published`),
  `reviewed_at`, `updated_at` trigger and published-only RLS select policy.
  It is applied to the live project.
- All **1,723 A1 entries** and **all 1,236 A2 entries** have published details
  (2,959 total). The A2 rollout is complete (batches 1–17).
  Netzwerk Neu A2 chapters through Kultur und Kunst are complete; Goethe A2
  Wortliste – Ergänzung is 213/244 (31 open) and Häufiger Alltagswortschatz
  A2 is 0/195 (195 open).
  Batch 40 (35 words) was the final A1 batch; A2 batch 1 (50 words) started A2
  on 2026-12-30, batch 2 (50 words) continued Und was machst du?, batch 3 (50
  words) finished Und was machst du? (69/69) and started Nach der Schulzeit,
  batch 4 (50 words) moved Nach der Schulzeit to 81/128, batch 5 (50 words)
  finished Nach der Schulzeit (128/128) and started Immer online? (3/115, 112
  open), batch 6 (50 words, 2026-12-31) moved Immer online? to 53/115 (62
  open), batch 7 (70 words, 2026-12-31; batch size increased from 50 to 70)
  finished Immer online? (115/115) and started Auf die Plätze, fertig, los!
  (8/81, 73 open), batch 8 (70 words, 2026-12-31) moved Auf die Plätze,
  fertig, los! to 78/81 (3 open), batch 9 (70 words, 2026-12-31) finished Auf
  die Plätze, fertig, los! (81/81) and started Alles neu! (67/74, 7 open),
  batch 10 (100 words, 2026-12-31; batch size increased from 70 to 100 from
  batch 10) finished Alles neu! (74/74), completed Gute Reise! (77/77) and
  Ganz schön mobil (3/3), and started Rund ums Wohnen (13/44, 31 open),
  batch 11 (100 words) completed Rund ums Wohnen (44/44), Gelernt ist gelernt!
  (5/5) and Unter Kollegen (41/41) and moved Virtuelle Welten to 23/33,
  batch 12 (100 words) completed Virtuelle Welten (33/33), Alles Arbeit?
  (35/35) and Kultur und Kunst (42/42) and started Goethe A2 Wortliste –
  Ergänzung (13/244), and batch 13 (100 words) moved Goethe A2 Wortliste –
  Ergänzung to 113/244, and batch 14 (100 words) moved Goethe A2 Wortliste –
  Ergänzung to 213/244; 226 A2 words remain open. 3 planned batches remain
  (15–17; the last has 26 words), with every word, entryId, POS, article and
  chapter listed in the rollout plan. The rollout detail lives in
  the local `docs/VOCABULARY_DETAILS_PLAN.md` (`docs/` is ignored).
- Data rules verified in the live DB: `review_status = 'published'`, exact
  lemma source URLs, snake_case JSONB keys, noun gender aligned with the
  stored article, no self-relations. `sources` are stored for editorial use
  and never rendered.

### Code and UI

- `src/lib/vocabulary/details-schema.ts` — content/import model, strict
  validation (unknown keys and incomplete structures fail), snake_case row
  serializers (`verbFormsToRow`, `nounFormsToRow`), lenient `detailFromRow`
  and `isDetailEmpty`. `src/types/database.ts` holds the `VocabularyDetail`
  row type.
- `src/lib/vocabulary/details-query.ts` — published-only `loadPublishedDetail`
  and `loadPublishedDetails` helpers using the caller's Supabase client.
- `src/lib/vocabulary/details-display.ts` — shared noun-case/relation labels
  and IPA formatting.
- `src/components/vocabulary/vocabulary-detail-view.tsx` — word-detail hero
  (article, plural, IPA, meaning, audio), **Word guide** (forms, example,
  usage, breakdown, pairings, memory trick, related words) and mastery panel.
- `src/components/learning/vocabulary-details.tsx` — compact guide used on
  revealed `word-card` study/flashcard views; sources are not rendered.
- `src/lib/learning/actions.ts` attaches the published detail to the exercise
  payload (flashcards); `src/lib/study/actions.ts` batch-loads details for the
  selected study words; `src/lib/vocabulary/actions.ts` loads the detail with
  `getVocabularyEntry`.
  Writes are idempotent upserts chunked by 50 rows.
- `scripts/import-vocabulary-details.ts` — service-role validated importer
  (`--dry-run`, `--status`); the script and `content/vocabulary-details/`
  are gitignored (local-only), with no npm script.
- `src/components/vocabulary/mastery-panel.tsx` simplified to the dimension
  tiles used on the detail page; `getEntryMastery` no longer reads FSRS due
  dates or returns unused summary chips.
- The unused rollback SQL was removed after live verification; the migration
  remains applied and its data is unchanged.

### Checks

After cleanup: `npm test` passed (72 tests, including 8 for
`details-schema.test.ts`), `npm run lint` passed, `npx tsc --noEmit` passed,
`npm run build` passed. After A2 batches 1–14: the importer `--dry-run`
validated each batch (batches 1–6: 50 items; batches 7–9: 70 items; batches
10–14: 100 items) and live database verification after batch 14 (with batch
11) shows 2,959 / 2,959 published rows (A1 1,723 / 1,723; A2 1,236 / 1,236),
Miteinander leben 50 / 50, Und was machst du? 69 / 69, Nach der Schulzeit
128 / 128, Immer online? 115 / 115, Auf die Plätze, fertig, los! 81 / 81,
Alles neu! 74 / 74, Gute Reise! 77 / 77, Ganz schön mobil 3 / 3, Rund ums
Wohnen 44 / 44, Gelernt ist gelernt! 5 / 5, Unter Kollegen 41 / 41, Virtuelle
Welten 33 / 33, Alles Arbeit? 35 / 35, Kultur und Kunst 42 / 42, Goethe A2
Wortliste – Ergänzung 213 / 244 (31 open) and Häufiger Alltagswortschatz A2
0 / 195 (195 open), with 0 article mismatches, 0 bad source URLs,
0 self-relations and 0 camelCase JSONB keys. UI was checked with Playwright
screenshots on detail pages and study cards after the feature work; batch
3–14 content was not re-checked in the UI.
