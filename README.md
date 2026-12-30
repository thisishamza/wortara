# Wortara

A German vocabulary trainer for A1/A2 learners. Words come from real coursebooks
(*Netzwerk neu* A1/A2), learners practise them in short daily sessions backed by
the FSRS spaced-repetition algorithm, in free-form **study sessions** over any
scope, and in **quizzes** — and their progress is tracked per account.

Built with **Next.js 15 (App Router)** + **Supabase** + **ts-fsrs**.

---

## Contents

- [What it does](#what-it-does)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Performance and timing logs](#performance-and-timing-logs)
- [Routes](#routes)
- [Data model & RLS](#data-model--rls)
- [Features in detail](#features-in-detail)
- [Flows](#flows)
- [Tests](#tests)
- [Project structure](#project-structure)
- [Design tokens](#design-tokens)

---

## What it does

| Area | Behaviour |
| --- | --- |
| **Daily session** | `GET /session` starts (or resumes) today's session, picks a balanced mix of new / due / forgotten words, and renders exercises one at a time. |
| **Exercises** | Flashcard (self-rated), multiple choice, fill-in-the-blank, article picker, sentence completion, audio — assigned from what each word actually has (a word with no example sentence never gets a sentence exercise). |
| **Study session** | `/study` — pick a scope (level → book → chapter) and a word count, then flip through full vocabulary cards and rate each one **Easy / Know it / Hard to recall / Needs review**. Ratings map straight onto FSRS grades, so a study run feeds the same schedule as the daily session. A "hard to recall only" mode replays just the flagged words. A rating advances to the next card immediately. |
| **Quiz** | `/quiz` — pick the same scope, a length (5/10/15/20) and the types (**German → English**, **English → German**, **fill-the-article**), then answer the questions one at a time; choice questions advance on the first pick. Attempts are stored in `quiz_attempts`; the quiz measures recall and never touches FSRS scheduling. |
| **Scheduling** | Every answer is fed through FSRS (`ts-fsrs`) and persisted to `fsrs_states` + append-only `review_history`. |
| **Dashboard** | Streak, daily goal, queue counts, today's activity. |
| **Vocabulary browser** | Search + level/POS filters over the shared word list; every row links to its detail page. |
| **Word details** | `/vocabulary/[entryId]` shows the word card plus an optional **Word guide** when published enrichment exists: IPA, full verb/noun/adjective forms, example, usage note, breakdown, pairings, memory trick and related words. Reference links stay stored for editorial use and are not rendered. A1 enrichment is complete (1,723 words); A2 is in progress (100 of 1,236 words). |
| **Progress** | Metrics, CEFR level distribution, per-day activity log. |
| **Auth** | Email/password sign-up, login, password reset. Session is refreshed in middleware; everything except `/login`, `/register` and `/forgot-password` requires a session. |

### Shared content vs. per-user state

This is the single most important thing to understand about the schema:

| Global — every signed-in user sees the same rows | Per user |
| --- | --- |
| `books`, `chapters`, `vocabulary_entries`, `vocabulary_details` | `profiles`, `study_preferences` |
| | `learning_sessions`, `learning_session_items` |
| | `user_vocabulary_progress`, `fsrs_states`, `review_history` |
| | `learning_dimensions`, `daily_study_plans`, `daily_study_activity` |
| | `quiz_attempts` |

The content layer **has no `user_id`** and no client write policies. The app
reads it; the service-role key bypasses RLS. There is deliberately no "add
word", "edit word", "create book" or "import CSV" UI. To provision schema
changes, apply the SQL in `supabase/migrations/` with the service role (for
example `npx supabase db push`); vocabulary enrichment can be loaded with the
service-role importer described below.

---

## Quick start

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase values
npm run dev
```

The dev server also reads `.env` if present, so a single `.env` with the
Supabase values is enough for local development.

Open `http://localhost:3000`, sign up (or log in), and start from the dashboard.

---

## Configuration

`.env.local`:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Anon/publishable key — used by the app and the tests |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (auth redirects) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-side content writes only** — never expose to the browser, never commit. |

Supabase schema is applied from `supabase/migrations/` in filename order:

```bash
npx supabase db push
```

---

## Performance and timing logs

The app keeps queries small and parallel:

- One auth check per request. `src/lib/auth/server.ts` uses `getClaims()` with
  React `cache()`. Middleware also uses `getClaims()`.
- One server Supabase client per request (cached in
  `src/lib/supabase/server.ts`).
- Independent reads and writes run with `Promise.all` (reviews, session
  answer, study rating, quiz submit, daily activity, dashboard, progress).
- Session and item data come from nested queries where possible, and the
  progress calendar reuses already loaded activity data.

Dev-only timing logs are on by default outside production. To turn them on in
any environment, set `SUPABASE_TIMING=1`:

```bash
SUPABASE_TIMING=1 npm run dev
```

`src/lib/supabase/timing.ts` (`withSupabaseTiming`) wraps the Supabase client
and middleware. It logs the time of each auth call and each query. Logs are
off in production unless `SUPABASE_TIMING=1` is set.

---

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | public | Redirects to `/dashboard` when signed in, `/login` otherwise |
| `/login`, `/register`, `/forgot-password` | public | Auth forms |
| `/dashboard` | protected | Streak, goal, queue counts, today's due words |
| `/session` | protected | Starts today's session → redirects to `/session/[sessionId]` |
| `/session/[sessionId]` | protected | The interactive session player |
| `/study` | protected | Study setup — scope (level/book/chapter), word count, hard-words mode |
| `/study/run` | protected | Study card player — reveal, four recall ratings, summary |
| `/quiz` | protected | Quiz setup + recent attempt history |
| `/quiz/run` | protected | Quiz player — one question at a time, scored on submit |
| `/vocabulary` | protected | Searchable shared word list |
| `/vocabulary/[entryId]` | protected | Word details + optional word guide + mastery panel |
| `/progress` | protected | Metrics, distribution, activity log |

---

## Data model & RLS

Migrations live in `supabase/migrations/`:

| Migration | What it does |
| --- | --- |
| `20261207100000_initial_schema.sql` | Tables, indexes, triggers, base RLS |
| `20261207140000_m5_learning_engine.sql` | Session/item tables + learning RLS |
| `20261207160000_m51_allow_cascade_delete.sql` | Cascade deletes for session teardown |
| `20261208150000_daily_activity_update_policy.sql` | Allows updating today's activity row |
| `20261211120000_shared_content_layer.sql` | **Drops `user_id` from `books` / `vocabulary_entries`, adds the global unique index, replaces ownership policies with read-for-everyone policies, drops the import bookkeeping tables** |
| `20261212150000_quiz_attempts.sql` | `quiz_attempts` table (questions + answers stored server-side on the row), partial unique index for one active attempt per user, RLS: read own, insert own, update own, delete own while `status = 'active'` |
| `20261215120000_fix_corrupt_question_text.sql` | Repairs a row that stored a Swedish example sentence for the German word `null` |
| `20261217170000_backup_vocabulary_entries.sql` | Copies `vocabulary_entries` to `vocabulary_entries_backup_20261217` before Part B content fixes |
| `20261217180000_fix_vocabulary_content.sql` | Part B content corrections: corrupted lemmas, plurals, verb forms, placeholder/mismatched examples and `pos` values |
| `20261217190000_fix_remaining_examples.sql` | Replaces the old typo in 39 example sentences after the B-1/B-2/B-3 lemma renames |
| `20261221120000_learning_fixes.sql` | Adds `user_vocabulary_progress.weak` (stored weak flag, backfilled) and `last_success_date` (one successful session per day in every mode) |
| `20261221130000_fix_a1_vocabulary_content.sql` | A1 chapters 1-3 content fixes: examples, translations, `pos`, article and lemma hygiene (id-keyed, lemma-guarded) |
| `20261221140000_fix_a1_vocabulary_content_ch4_12.sql` | Same content fixes for A1 chapters 4-12 |
| `20261221150000_fix_a2_vocabulary_content.sql` | Same content fixes for A2 vocabulary entries |
| `20261222120000_query_performance_indexes.sql` | Additive indexes for the filters and orders the app uses, plus drops of 4 indexes that repeat a primary key prefix. **Not applied to the live project yet.** |
| `20261228120000_vocabulary_details.sql` | Optional one-to-one enrichment table `vocabulary_details` (where you see it, breakdown, memory trick, pairings, full verb/noun/adjective forms, IPA, usage notes, relations, sources). RLS: signed-in users read published rows only; no client writes. Applied to the live project; all 1,723 A1 entries and 100 A2 entries have published details (1,823 total). |

RLS policy shape for the content layer:

```sql
create policy "vocabulary_entries_select_all" on public.vocabulary_entries
  for select to authenticated using (true);
-- no insert / update / delete policies on purpose
```

### Vocabulary details import

`vocabulary_details` is optional one-to-one enrichment kept off
`vocabulary_entries` so list queries (which select `*`) stay small. Content is
validated and written with the service-role key by an idempotent importer
keyed by `vocabulary_entry_id`. Only rows with `review_status = 'published'`
are visible to learners. The app treats details as optional and hides missing
or malformed blocks, so the core vocabulary flows never depend on them.

```bash
# Validate one batch without writing
npm run import:vocabulary-details -- content/vocabulary-details/batch-a2-2-2026-12-28.json --status published --dry-run

# Write / refresh rows
npm run import:vocabulary-details -- content/vocabulary-details/batch-a2-2-2026-12-28.json --status published
```

Import file keys match the table columns (`where_you_see`, `breakdown`,
`memory_trick`, `common_pairings`, `verb_forms`, `noun_forms`,
`adjective_forms`, `ipa`, `usage_note`, `relations`, `sources`, `content_key`).
Each item needs `entryId` or `lemma` (+ optional `level`); a file is a JSON
array or `{ "items": [...] }`. Unknown keys and incomplete structures fail
validation before any write. The 42 files in `content/vocabulary-details/`
cover all 1,723 A1 entries and the first 100 A2 entries (Miteinander leben and
the first 50 in Und was machst du?); A2 rollout continues in 50-word batches
(1,136 open). `sources` are stored for
editorial traceability and are never rendered. See
`content/vocabulary-details/pilot-a1-2026-12-28.json` for examples of every
field.

Row types are hand-maintained in `src/types/database.ts`; vocabulary-details
content and import shapes live in
`src/lib/vocabulary/details-schema.ts`. Regenerate core types with
`supabase gen types typescript` after future schema changes.

The Part B content corrections live in the three migrations dated 2026-12-17:
`20261217170000_backup_vocabulary_entries.sql` saves
`vocabulary_entries_backup_20261217` (RLS on, no policies), and
`20261217180000_fix_vocabulary_content.sql` plus
`20261217190000_fix_remaining_examples.sql` apply id-keyed, lemma-guarded
updates for corrupted lemmas, plurals, verb forms, examples and `pos` values.
B-8 near-duplicates are left for a manual editorial pass.

---

## Features in detail

### Daily session

`GET /session` plans today's session from your progress: new words due for
introduction, reviews that came due, and forgotten (recovering) words. Workload
balancing trims the new-word target when there are too many reviews due.
Exercises are chosen from what each entry actually has:

- **flashcard** — recall the meaning of a word; four self-ratings (Again /
  Hard / Good / Easy) map onto FSRS grades.
- **recognition** — pick the right meaning from distractors.
- **active_recall** — type the German word for a meaning.
- **article** — pick `der` / `die` / `das` for a noun that has an article.
- **sentence** — complete the stored example sentence with the lemma masked
  out; if the lemma does not occur in the sentence, it degrades to a
  recognition question in context.
- **audio** — listen (when the entry has audio) and answer; degrades to
  recognition or active recall when audio is missing.

An entry that cannot support its planned exercise degrades to a supported
type, and the persisted exercise type is the effective one.

Flashcard ratings advance straight to the next item; graded exercises show
feedback and a "Next" action.

### Study session

`/study` lets you pick a scope (level, book, chapter), a word count and a mode
(`all` or `hard to recall only`). `/study/run` shows one full vocabulary card
at a time: reveal shows the meaning, optional translation, example sentence
and optional vocabulary-details guide, then you rate recall with **Easy /
Know it / Hard to recall / Needs review**. Each rating is written through
FSRS before the next card is
shown, and the run ends on a summary with per-rating counts.

### Quiz

`/quiz` lets you pick a scope, a question count (5/10/15/20) and which types to
include. Three formats exist:

- **German → English** (multiple choice of meanings; the correct option is
  unmarked)
- **English → German** (typed recall; a noun is accepted with or without its
  article)
- **fill-the-article** (choose `der` / `die` / `das` for a noun that has an
  article)

Type selection is strict:

- choosing only "fill-the-article" produces only article questions;
- entries that cannot express a requested format are skipped, not re-typed;
- English → German prompts never show the plural or any example sentence;
- German → English questions show the stored example sentence (when present)
  as a supporting line; article questions show the meaning.

Choice questions advance as soon as an option is picked; typed questions need
a "Next question" action. The last question shows "Submit quiz", which sends
all answers; correctness is re-validated server-side against the persisted
question set.

Quiz attempts are stored in `quiz_attempts` (questions + answers on the row)
and can be reviewed after submission.

### Vocabulary browser and word details

`/vocabulary` lists the shared entries with search and filters (level, book,
chapter, pos). `/vocabulary/[entryId]` shows the word card plus mastery
dimensions. When published enrichment exists it also renders a **Word guide**
with verb/noun/adjective form tables, example, usage note, where you'll see
the word, breakdown, common pairings, memory trick, IPA and related words.
Source links are stored in the database but not shown. The revealed study and
flashcard views reuse the compact version of the guide. A missing or
malformed detail row simply hides that block; mastery stays usable either way.
All 1,723 A1 entries and 100 A2 entries are enriched; A2 rollout is in
progress (1,136 open).

### Progress

`/progress` shows totals (mastered / learning / weak / not started), the
distribution bar, and the per-day activity log for the last days. The
dashboard adds the streak, the daily goal (new words target), and the queue
counts (reviews due, forgotten, new words available). The dashboard 7-day grid
and the progress 30-day chart use the learner's timezone from
`study_preferences`, so they match the daily activity rows.

### Auth

Email/password sign-up, login, password reset. A middleware refreshes the
session; protected routes redirect to `/login` when signed out. Auth checks
use `getClaims()` (local JWT check) instead of calling the Auth server on
every request.

---

## Flows

### Daily session item planning

Entries are partitioned into forgotten (recovering), due reviews and new;
workload balancing trims the new-word target when there are too many due
reviews. Each planned item then gets its exercise type from
`assignExerciseType` in `src/lib/learning/session.ts`:

- `new` → flashcard
- `forgotten` → active_recall, or article when the entry is a noun and the
  item's index satisfies `index % 3 === 2`
- `review` → rotation by index over the eligible formats: recognition,
  active_recall, article (nouns only), sentence (when an example sentence
  exists), audio (when audio exists), flashcard (fallback)

An entry that cannot support its planned exercise degrades to a supported
type, and the persisted exercise type is the effective one.

### Study rating → FSRS

A study rating (`easy` → Easy, `known` → Good, `hard` → Hard, `review` →
Again) is submitted through `rateStudyWord`, which writes the FSRS state,
progress counters and the daily activity (a card that had no progress row or
was still `new` counts as a new word, otherwise as a review), then the player
moves to the next card immediately.

### Quiz build and scoring

`buildQuiz` shuffles the scoped entries, walks them in order, and gives each
question its preferred format from the requested type list (round-robin),
falling back to another *requested* format only when the preferred one
cannot express the entry. Entries that cannot express any requested format
are skipped. Distractors for choice questions are drawn from the whole
usable scope, so consecutive questions do not reuse the previous options.
Answers are validated server-side (`isQuizAnswerCorrect`); the review list
shows the given answer, the correct answer and the options for missed
multiple-choice questions.

---

## Tests

```bash
npm test          # unit tests — node:test over src/lib/**/*.test.ts
npm run lint      # next lint (eslint-config-next)
npm run build     # production build + type check

npm run test:e2e  # Playwright — see below
```

| Suite | Runner | Needs |
| --- | --- | --- |
| `src/lib/**/*.test.ts` | `node --test` | nothing — pure functions |
| `tests/e2e/smoke.spec.ts` | Playwright | a dev server on `:3000` |
| `tests/e2e/practice-live.spec.ts` | Playwright | dev server **and** `.env` with real credentials; logs in as its own test user and drives a full study run (rating → FSRS → history) and a full quiz (start → answer → score → `quiz_attempts`) |
| `tests/e2e/complete-flows.spec.ts` | Playwright | dev server **and** `.env` with a fixed test account; drives daily session, study run, quiz, vocabulary search, word detail, progress and a mastery drive from start to finish |

Playwright runs against an already-running dev server:

```bash
npm run dev                 # terminal 1
npm run test:e2e            # terminal 2
```

---

## Project structure

Shared code lives in small modules, so server actions and session runners do
not duplicate it:

- `src/lib/supabase/paging.ts` — `fetchAllRows` pages through queries that
exceed the 1,000-row PostgREST cap. All calls use a stable order.
- `src/lib/supabase/timing.ts` — dev-only `withSupabaseTiming` wrapper for
  auth and query timing logs.
- `src/lib/shuffle.ts` — one array shuffle helper.
- `src/lib/auth/server.ts` — `requireUserId` for server actions plus one
  cached `getUser()` per request that uses `getClaims()` and returns
  `AuthUser` (id and email).
- `src/lib/learning/review-store.ts` — shared FSRS state load and review save
  (FSRS state → review history → progress → mastery dimensions).
- `src/components/ui/session-topbar.tsx`, `complete-metrics.tsx` and
  `src/components/learning/word-card.tsx` — shared session UI.
- `src/lib/vocabulary/details-schema.ts` — vocabulary-details types, strict
  import validation, snake_case row serialization and lenient read conversion.
- `src/lib/vocabulary/details-query.ts` — published-only detail reads used by
  the detail page, study cards and daily flashcards.
- `src/lib/vocabulary/details-display.ts` — shared case/relation labels and
  IPA formatting for the guide components.

```
src/
├── middleware.ts              Session refresh + protected-route redirect
├── app/                       App Router pages (routes listed above)
│   └── layout.tsx             Root layout (nav, fonts, design tokens)
├── components/
│   ├── auth/                  auth-aside.tsx, logout-button.tsx
│   ├── learning/              session-player.tsx (session UI),
│   │                          word-card.tsx (shared flip card),
│   │                          vocabulary-details.tsx (compact guide)
│   ├── navigation/nav-links.tsx       Nav links
│   ├── quiz/                  quiz-setup.tsx, quiz-runner.tsx
│   ├── study/                 study-setup.tsx, study-runner.tsx
│   ├── theme/theme-toggle.tsx Theme toggle
│   ├── ui/                    audio-play-button.tsx, filter-select.tsx,
│   │                          session-topbar.tsx, complete-metrics.tsx
│   └── vocabulary/           mastery-panel.tsx, vocabulary-list.tsx,
│                              vocabulary-detail-view.tsx
├── lib/
│   ├── auth/                 Sign-up / sign-in / sign-out / reset,
│   │                        server.ts (requireUserId)
│   ├── dates/                dates.ts (timezone-aware day windows)
│   ├── learning/             Session planning, answer checking, mastery,
│   │                        streaks, FSRS row mapping, review-store.ts
│   │                        (shared review save) (+ engine.test.ts)
│   ├── practice/             actions.ts (level/book/chapter catalog)
│   ├── quiz/                 Question generator + attempt actions
│   │                        (+ generator.test.ts)
│   ├── srs/                  fsrs.service.ts (ts-fsrs wrapper)
│   ├── study/                Word selection + rating action (+ ratings.ts)
│   ├── supabase/             server.ts (cached server client + timing),
│   │                        paging.ts (fetchAllRows), timing.ts
│   ├── shuffle.ts            Shared array shuffle
│   └── vocabulary/           Read-only vocabulary queries, details schema,
│                             query and display helpers
└── types/database.ts         Hand-written Supabase row types

supabase/migrations/           Ordered SQL migrations (source of truth)
content/vocabulary-details/    Published enrichment batches (40 A1 + 2 A2 JSON files)
scripts/import-vocabulary-details.ts  Service-role validated upsert importer
tests/e2e/                     Browser tests (smoke, practice-live, complete-flows)
```

---

## Design tokens

Everything visual is driven by CSS custom properties declared in the `:root`
block at the top of `src/app/globals.css` — palette, semantic roles,
radii, shadows, motion and typography. Components consume the semantic roles
(`--background`, `--foreground`, `--primary-text`, `--muted`, `--border`, …)
rather than raw colours, so a retheme is a token change.

Typography is Geist for both headings and body, injected in
`src/app/layout.tsx` and referenced via `--font-sans`, `--font-heading`,
`--font-body`.

Dark mode is supported through `color-scheme: light dark` and a
`prefers-color-scheme` block.
