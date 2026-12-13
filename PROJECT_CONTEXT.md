# Wortara — project context

> **Where the project stands, and why.** Last updated 2026-12-13.
> New to the codebase? Read [`README.md`](README.md) first — this file is the
> "what changed recently and what's left" record.

---

## 1. Current state in one paragraph

Wortara is a working A1/A2 German vocabulary trainer: sign up, start a daily
session, answer mixed exercise types, and FSRS schedules your next reviews.
Alongside it there are now two scoped practice surfaces — a **study session**
(full vocabulary cards, four recall ratings that map onto FSRS grades) and a
**quiz** (ten questions, three formats, scored and stored server-side) — see §8.
The **content layer is now global** — books, chapters and vocabulary are shared by
every signed-in account and are read-only in the browser — while all learning
progress stays per user. The app builds cleanly, lints cleanly, all 83 unit tests
pass, both migrations are **applied against the live Supabase project** (see §4),
and the study + quiz flows are covered by a live Playwright test.

---

## 2. The big change: shared content layer

### What changed

Previously every vocabulary row, book and chapter carried a `user_id` — words
belonged to one account, so a fresh account saw an empty library. Content is now
global:

| Before | After |
| --- | --- |
| `vocabulary_entries.user_id`, `books.user_id` | column dropped — rows belong to nobody |
| RLS `using (auth.uid() = user_id)` for select/insert/update/delete | `for select to authenticated using (true)` — **read only** |
| Client-side add / edit / delete word, add / edit / delete book, CSV + JSON import UI | removed — the flows would have failed against the new policies |
| `vocabulary_import_batches`, `vocabulary_import_errors` | dropped — the import pipeline is gone |
| uniqueness per `(user_id, book_id, chapter_id, lemma)` | `vocabulary_entries_book_chapter_lemma_idx (book_id, chapter_id, lemma) nulls not distinct` |

### Why no client writes at all

A read-only content layer was a deliberate choice: it keeps the library
consistent (no user deleting a word another user is studying), removes a large
surface of forms and server actions, and means the vocabulary browser can be
shown to every account without any per-user query filtering.

Content is therefore created and maintained **only** by the server-side scripts
in `scripts/`, which authenticate with `SUPABASE_SERVICE_ROLE_KEY` (RLS-bypassing).

### What this touched in the app

- `src/lib/vocabulary/actions.ts` → now `listVocabularyEntries` +
  `getVocabularyEntry` only; no `userId` parameters anywhere.
- `src/types/database.ts` → `user_id` removed from `Book` / `VocabularyEntry`;
  the two import-row types deleted.
- `src/lib/learning/actions.ts` → the session-start candidate query no longer
  filters `vocabulary_entries` by `user_id` (progress and FSRS queries still do).
- Deleted routes: `/books`, `/books/new`, `/books/[bookId]`, `/import`,
  `/vocabulary/new`, `/vocabulary/[entryId]/edit`.
- Deleted alongside them: `src/lib/books/`, `src/lib/chapters/`,
  `src/lib/import/actions.ts`, `src/lib/import/import.service.ts`,
  `src/components/vocabulary/import-workflow.tsx`.
- Nav links for `/books` and `/import` removed from `src/app/layout.tsx`.

---

## 3. Cleanup performed (2026-12-11 → 2026-12-12)

### Dead code and commented-out features removed

The four "TEMPORARILY DISABLED" route stubs each contained their entire original
implementation as a comment (275 lines total). Those files are deleted rather
than uncommented — the features they wrapped are gone by design now.

Also removed:

- `src/lib/supabase/client.ts` — browser Supabase client with zero importers
  (all client data flows through server actions).
- `requireUser()` in `src/lib/auth/server.ts` — never called.
- `IMPORT_STATUS_REVIEWED` / `IMPORT_STATUS_PUBLISHED` /
  `DEFAULT_ENRICHMENT_STATUS` in `src/lib/csv/validate.ts` — never used.
- Commented `B1` / `B2` / `C1` level options and the hidden "Import CSV" button
  in `vocabulary-list.tsx`; the "Add vocabulary" buttons.
- Commented nav entries and the `Edit` button on the word detail page.

### Artifacts deleted

`scripts/.enrich-cache/` (~4,300 files, 61 MiB), `scripts/.tatoeba-index.json`
(48 MiB, regenerable), `scripts/enrichment-pilot*.{json,sql}`,
`scripts/enrichment-websearch.json`, `scripts/lemma-corrections.json`,
`scripts/apply-lemma-corrections.mjs`, `scripts/apply-enrichment-patch.mjs`,
`scripts/reset-database.sql`, root `netzwerk-neu-a1.json` /
`netzwerk-neu-a2.json`, `.playwright-mcp/`, `test-results/`,
`tsconfig.tsbuildinfo`, `tests/e2e/import-kapitel.spec.ts` (tested the deleted
`/import` route and referenced a CSV that never existed),
`tests/integration/m51-crud.mjs` (exercised book CRUD that no longer exists).

`.gitignore` now also covers `*.tsbuildinfo`, `/.playwright-mcp` and
`/supabase/.temp`.

### CSS

`src/app/globals.css` went from **2,288 → 1,842 lines**. Removed: ~60 dead rule
clusters (legacy `stats*` / `stat*`, `flashcard*`, `mastery-grid`/`mastery-col*`,
`day-list`, `fact-grid`, `detail-meaning`, `dimension-list`, the entire
`/import` dropzone + preview-table block, `.badge-forgotten`, `.badge-review`,
`.page-header`, `.grid-3`, `.hero-card`, `.error-text`, …), the duplicate
`.session-complete`, and the second `:root` block at EOF (font tokens moved into
the main token block). One real bug fixed along the way: `.detail-meaning
p.detail-translation` could never match because no `.detail-meaning` wrapper
exists in the markup — it is now `.detail-translation`.

Every selector was cross-checked against every `className` in `src/**`,
including dynamically-built classes (`rating-${…}`, `article-${…}`,
`is-selected`, `feedback-correct`, …).

### Tooling

- `package.json`: dropped `enrich:apply` (pointed at a deleted script), added
  `test:e2e`.
- **ESLint was never configured** — `npm run lint` opened an interactive setup
  prompt. Added `.eslintrc.json` (`next/core-web-vitals`); lint now passes.
  Fixing it surfaced 4 pre-existing `<a>`-vs-`<Link>` errors and one
  `exhaustive-deps` warning, all now fixed.
- `scripts/ENRICHMENT.md` rewritten: references to the deleted pilot files,
  `--user-id` and the owner account removed; the applied results are kept as a
  history section.
- `scripts/seed-netzwerk.mjs` now requires `SUPABASE_SERVICE_ROLE_KEY` and takes
  its JSON files as arguments instead of defaulting to the deleted root files.
- `scripts/enrich-vocabulary.mjs`: `--user-id` and all `user_id` filters
  removed; `--apply` dies unless the service role key is present.
- `tests/integration/m51-fsrs.mjs` and `tests/e2e/m51-live.spec.ts`: shared
  content is now seeded and cleaned up with a service-role client (the
  user-scoped client can no longer insert it), while everything else still runs
  as the test user.

### Verification

```
npx tsc --noEmit     → clean
npm run lint         → ✔ No ESLint warnings or errors
npm test             → 66 pass, 0 fail
npm run build        → ✓ Compiled successfully, 11 routes, no type errors
```

---

## 4. Data state (live project `Wortara`, ref `xcdmjohlgfufbrzudmzm`)

| | |
| --- | --- |
| Books | 3 — *Netzwerk Neu A1*, *Netzwerk Neu A2*, *Mensch A1 Kursbuch* |
| Chapters | 28 |
| Vocabulary entries | 2,851 — all unique on `(book_id, chapter_id, lemma)` even with `nulls not distinct` (45 rows have no book) |
| Import batches / errors | tables dropped by the migration |

### Migration applied — 2026-12-12

`20261211120000_shared_content_layer.sql` ran successfully in the Supabase SQL
Editor. The first attempt failed with `2BP01` because the RLS policies read the
columns being dropped — the file was reordered to **drop all 12 ownership
policies first** (including the four `chapters_*` policies, which reach
`books.user_id` through a subquery) and only then drop the columns.

Verified against the live project afterwards, 18/18 checks:

- `user_id` gone from the `vocabulary_entries` and `books` row shapes
- counts unchanged: 2,851 entries / 3 books / 28 chapters
- both import tables return `PGRST205` (no longer in the schema)
- a freshly created signed-in user **reads** all three content tables
- the same user **cannot** insert vocabulary (row-level security violation),
  update books (0 rows) or delete vocabulary (0 rows)
- `study_preferences` still resolves for its own owner
- the temporary verification user was deleted afterwards

Enrichment status: both Netzwerk books have had a full `--all` pass; 102
OCR-garbled lemmas were corrected and re-enriched (92 A1 + 14 A2 sentences
recovered). Remaining empty fields are mostly lemmas with no Wiktionary page —
see [`scripts/ENRICHMENT.md`](scripts/ENRICHMENT.md).

### Migration applied — 2026-12-13

`20261212150000_quiz_attempts.sql` (the `quiz_attempts` table for §8) was
applied by hand in the SQL Editor. Verified from the app afterwards: a live
Playwright run started a quiz, scored it 10/10, and read the completed row back
with `status = 'completed'`.

---

## 5. Decisions worth remembering

1. **Content is global, progress is per-user.** Never reintroduce `user_id` on
   `books` / `chapters` / `vocabulary_entries`.
2. **No client write policies on the content layer.** If a feature needs new
   words, it goes through `scripts/` + the service role key, not a form.
3. **`src/lib/csv`, `src/lib/json`, `src/lib/import/plan.ts` are kept** even
   though no route imports them — they are the parsing/planning core used by
   `seed-netzwerk.mjs` and `enrich-vocabulary.mjs`, and are covered by unit
   tests. They are "dead for the app, alive for tooling".
4. **Migrations are the schema source of truth**; `src/types/database.ts` is
   hand-maintained and must be updated to match.
5. **Playwright's live suite creates and removes its own shared content**, so it
   must keep using the service role key for book/chapter/vocabulary rows.

---

## 6. Outstanding

- [x] ~~Apply `supabase/migrations/20261211120000_shared_content_layer.sql`~~
  — applied 2026-12-12, see §4.
- [x] ~~Apply `supabase/migrations/20261212150000_quiz_attempts.sql`~~
  — applied 2026-12-13, see §4.
- [ ] Re-run `npm run test:e2e` against the new schema (the live suite seeds
  content with the service role and exercises the read-only path end to end).
  `smoke.spec.ts` and `practice-live.spec.ts` are green as of 2026-12-13;
  `m51-live.spec.ts` still asserts pre-redesign UI text and needs updating.
- [ ] Optional: the app ships no favicon (`/favicon.ico` requests are filtered
  out in the live e2e test) and no `robots.txt` / `sitemap.xml`.
- [ ] Optional: `ACCESSIBILITY_AUDIT.md` is a one-off 2026-12-10 WCAG report; it
  still describes the removed `/import` feature in places, so treat its
  import-related findings as obsolete.

---

## 7. Recent timeline

| Date | Event |
| --- | --- |
| 2026-12-07 | Initial schema, learning engine, cascade deletes |
| 2026-12-08 | Daily-activity update policy; project linked to Supabase CLI |
| 2026-12-09/10 | Playwright/MCP exploration passes; accessibility audit |
| 2026-12-10 | First enrichment pilots applied (50 A1 + 20 A2 rows) |
| 2026-12-11 | Lemma corrections + full-book enrichment; **shared-content migration written** |
| 2026-12-12 | Content layer de-linked in app code; dead routes/code/CSS/artifacts removed; README + this file; lint configured; **migration applied to the live project and verified (18/18 checks)**; all checks green |
| 2026-12-13 | **Study sessions + quizzes built and verified**; `quiz_attempts` migration applied; live e2e for both flows green; README + this file updated |

---

## 8. Study sessions and quizzes (2026-12-13)

Two practice surfaces were added *alongside* the daily session — nothing was
removed, and `/session` behaves exactly as before.

### Study session (`/study` → `/study/run`)

- Scope picker reuses one shared catalog (`src/lib/practice/actions.ts`):
  level → book → chapter, plus a word count (5/10/20/50) and a
  **"hard to recall only"** mode that replays flagged words.
- The runner shows the full vocabulary card (lemma, meaning, article, plural,
  example, audio/image when present) and asks for one of four ratings:
  **Easy / Know it / Hard to recall / Needs review**.
- Ratings map onto FSRS grades (`Easy→Easy`, `Know it→Good`, `Hard→Hard`,
  `Needs review→Again`) and go through the same `fsrs_states` +
  `review_history` + `daily_study_activity` writes as the daily session, with
  `exercise_type = 'study_card'`. A study run therefore changes tomorrow's
  queue — that is intentional; the quiz does not.

### Quiz (`/quiz` → `/quiz/run`)

- Same scope picker, plus length (5/10/15/20) and type: **German → English**,
  **English → German**, **fill-the-article**. `quiz_type` stays extensible so
  grammar quizzes can be added later.
- The generator (`src/lib/quiz/generator.ts`) builds the questions; the
  attempt row stores the ground truth **server-side** at start, the browser
  only gets a sanitized copy, and submission is re-validated server-side.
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
   live in plain modules (`src/lib/study/ratings.ts`).
