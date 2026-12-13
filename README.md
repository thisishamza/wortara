# Wortara

A German vocabulary trainer for A1/A2 learners. Words come from real coursebooks
(*Netzwerk neu* A1/A2, *Mensch* A1), learners practise them in short daily
sessions backed by the FSRS spaced-repetition algorithm, in free-form **study
sessions** over any scope, and in ten-question **quizzes** — and their progress
is tracked per account.

Built with **Next.js 15 (App Router)** + **Supabase** + **ts-fsrs**.

---

## Contents

- [What it does](#what-it-does)
- [Quick start](#quick-start)
- [Routes](#routes)
- [Data model & RLS](#data-model--rls)
- [Content pipeline](#content-pipeline)
- [Tests](#tests)
- [Project structure](#project-structure)
- [Design tokens](#design-tokens)

---

## What it does

| Area | Behaviour |
| --- | --- |
| **Daily session** | `GET /session` starts (or resumes) today's session, picks a balanced mix of new / due / forgotten words, and renders exercises one at a time. |
| **Exercises** | Flashcard, multiple choice, fill-in-the-blank, article picker, sentence typing — assigned automatically from the data each word actually has (a word with no example sentence never gets a sentence exercise). |
| **Study session** | `/study` — pick a scope (level → book → chapter) and a word count, then flip through full vocabulary cards and rate each one **Easy / Know it / Hard to recall / Needs review**. Ratings map straight onto FSRS grades, so a study run feeds the same schedule as the daily session. A "hard to recall only" mode replays just the flagged words. |
| **Quiz** | `/quiz` — a separate tab: pick the same scope, a length (5/10/15/20) and a type (**German → English**, **English → German**, **fill-the-article**), then answer 10 questions scored server-side. Attempts are stored in `quiz_attempts`; the quiz measures recall and never touches FSRS scheduling. |
| **Scheduling** | Every answer is fed through FSRS (`ts-fsrs`) and persisted to `fsrs_states` + append-only `review_history`. |
| **Dashboard** | Streak, daily goal, queue counts ("5 reviews due · 3 recovering · 4 new words available"), next session CTA. |
| **Vocabulary browser** | Search + level/POS filters over the shared word list; every row links to a detail page with mastery dimensions. |
| **Progress** | Metrics, CEFR level distribution, activity log. |
| **Auth** | Email/password sign-up, login, password reset. Session is refreshed in middleware; everything except `/login`, `/register` and `/forgot-password` requires a session. |

### Shared content vs. per-user state

This is the single most important thing to understand about the schema:

| Global — every signed-in user sees the same rows | Per user |
| --- | --- |
| `books`, `chapters`, `vocabulary_entries` | `profiles`, `study_preferences` |
| | `learning_sessions`, `learning_session_items` |
| | `user_vocabulary_progress`, `fsrs_states`, `review_history` |
| | `learning_dimensions`, `daily_study_plans`, `daily_study_activity` |
| | `quiz_attempts` |

The content layer **has no `user_id`** and **no client write policies**. The app
reads it; only the server-side scripts below ever write to it (via the service
role key, which bypasses RLS). There is deliberately no "add word", "edit word",
"create book" or "import CSV" UI.

---

## Quick start

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase values
npm run dev
```

`.env` / `.env.local`:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Anon/publishable key — used by the app and the read-only tests |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (auth redirects) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-side content writes only** — seeding and enrichment. Never expose to the browser, never commit. |

Supabase schema is applied from `supabase/migrations/` in filename order:

```bash
npx supabase db push
```

The project is already linked to the Supabase project **Wortara**
(`xcdmjohlgfufbrzudmzm`).

---

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | public | Redirects to `/dashboard` when signed in, `/login` otherwise |
| `/login`, `/register`, `/forgot-password` | public | Auth forms |
| `/dashboard` | protected | Streak, goal, queue, today's due words |
| `/session` | protected | Starts today's session → redirects to `/session/[sessionId]` |
| `/session/[sessionId]` | protected | The interactive session player |
| `/study` | protected | Study setup — scope (level/book/chapter), word count, hard-words mode |
| `/study/run` | protected | Study card player — reveal, four recall ratings, summary |
| `/quiz` | protected | Quiz setup + recent attempt history |
| `/quiz/run` | protected | Quiz player — one question at a time, scored on submit |
| `/vocabulary` | protected | Searchable shared word list |
| `/vocabulary/[entryId]` | protected | Word detail + mastery panel |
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

RLS policy shape for the content layer:

```sql
create policy "vocabulary_entries_select_all" on public.vocabulary_entries
  for select to authenticated using (true);
-- no insert / update / delete policies on purpose
```

Row types are hand-maintained in `src/types/database.ts` — regenerate with
`supabase gen types typescript` after future schema changes.

---

## Content pipeline

Content is seeded and enriched offline, then pushed with the service role key.

```bash
# Seed books/chapters/words from a Wortara JSON vocabulary export
SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-netzwerk.mjs export.json

# Dry run: look up example sentences, articles, plurals, audio; write a patch
node scripts/enrich-vocabulary.mjs --limit 50

# Apply the patch
SUPABASE_SERVICE_ROLE_KEY=... node scripts/enrich-vocabulary.mjs --limit 50 --apply

# Build the local Tatoeba index used for fast full-book enrichment
node scripts/build-tatoeba-index.mjs /tmp/deu_sentences.tsv /tmp/eng_sentences.tsv /tmp/links.csv
```

Full enrichment documentation, scoring rules and known limitations:
**[`scripts/ENRICHMENT.md`](scripts/ENRICHMENT.md)**.

JSON → rows parsing lives in `src/lib/json/parse.ts`, and book/chapter planning
in `src/lib/import/plan.ts`. Both are pure modules shared by the scripts and
their unit tests.

---

## Tests

```bash
npm test          # unit tests — node:test over src/lib/**/*.test.ts (83 tests)
npm run lint      # next lint (eslint-config-next)
npm run build     # production build + type check

npm run test:e2e  # Playwright — see below
```

| Suite | Runner | Needs |
| --- | --- | --- |
| `src/lib/**/*.test.ts` | `node --test` | nothing — pure functions |
| `tests/e2e/smoke.spec.ts` | Playwright | a dev server on `:3001` |
| `tests/e2e/practice-live.spec.ts` | Playwright | dev server **+** `.env` with real credentials; logs in as its own test user and drives a full study run (rating → FSRS → history) and a full quiz (start → answer → score → `quiz_attempts`) |
| `tests/e2e/m51-live.spec.ts` | Playwright | dev server **+** `.env` with real Supabase credentials; creates and cleans up its own test user and shared content |
| `tests/integration/*.mjs` | `node` (run manually) | `.env` with real credentials |

Playwright runs against an already-running dev server:

```bash
npm run dev                 # terminal 1
npm run test:e2e            # terminal 2
```

---

## Project structure

```
src/
├── middleware.ts              Session refresh + protected-route redirect
├── app/                       App Router pages (routes listed above)
│   ├── layout.tsx             Header, nav, logout
│   ├── globals.css            All styling + design tokens
│   └── …                      one folder per route
├── components/
│   ├── auth/                  Auth aside panel, logout button
│   ├── learning/session-player.tsx   The interactive session UI
│   ├── quiz/                  Quiz setup + player
│   ├── study/                 Study setup + card player
│   ├── ui/filter-select.tsx   Accessible custom dropdown
│   └── vocabulary/            Word list + mastery panel
├── lib/
│   ├── auth/                  Sign-up / sign-in / sign-out / reset
│   ├── supabase/server.ts     Cookie-based server client
│   ├── vocabulary/actions.ts  Read-only vocabulary queries
│   ├── learning/              Session planning, answer checking, mastery,
│   │                          streaks, FSRS row mapping  (+ engine.test.ts)
│   ├── practice/actions.ts    Level/book/chapter catalog shared by both setups
│   ├── study/                 Word selection + rating action  (+ ratings.ts)
│   ├── quiz/                  Question generator + attempt actions
│   │                          (+ generator.test.ts)
│   ├── srs/fsrs.service.ts    ts-fsrs scheduler wrapper
│   └── csv/ json/ import/     Pure parsing/planning modules used by scripts
└── types/database.ts          Hand-written Supabase row types

supabase/migrations/           Ordered SQL migrations (source of truth)
scripts/                       Seed + enrichment tooling, ENRICHMENT.md
tests/e2e/  tests/integration/ Browser and live-database tests
```

---

## Design tokens

Everything visual is driven by CSS custom properties declared in the `:root`
block at the top of `src/app/globals.css` — palette, semantic roles, radii,
shadows, motion and typography. Components consume the semantic roles
(`--background`, `--foreground`, `--primary-text`, `--muted`, `--border`, …)
rather than raw colours, so a retheme is a token change.

Typography is Geist for both headings and body, injected as `--font-sans` by
`next/font` in `src/app/layout.tsx` and referenced by `--font-heading` /
`--font-body`.

Dark mode is supported through `color-scheme: light dark` and a `prefers-color-scheme`
block; `prefers-reduced-motion` disables transitions.
