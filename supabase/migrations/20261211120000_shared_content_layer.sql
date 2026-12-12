-- ============================================================================
-- Wortara — M6 Shared Content Layer
-- books / chapters / vocabulary_entries become global content that every user
-- reads; ownership (user_id) is removed. Learning progress (user progress,
-- FSRS states, review history, dimensions, plans, activity) stays per user.
--
-- Client writes to the content layer are intentionally NOT granted: content is
-- created and maintained through server-side seed/enrichment scripts that use
-- the service-role key (which bypasses RLS).
--
-- ORDER MATTERS: every RLS policy whose expression reads a dropped column must
-- be dropped first, or Postgres refuses the ALTER (2BP01). Note that the
-- chapters_* policies reach books.user_id through a subquery, so they have to
-- go before books.user_id is dropped too.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1) Drop the ownership policies (they read the columns being dropped)
-- ----------------------------------------------------------------------------
-- Books
drop policy if exists "books_select_own" on public.books;
drop policy if exists "books_insert_own" on public.books;
drop policy if exists "books_update_own" on public.books;
drop policy if exists "books_delete_own" on public.books;

-- Chapters — these reference public.books.user_id in a subquery
drop policy if exists "chapters_select_own" on public.chapters;
drop policy if exists "chapters_insert_own" on public.chapters;
drop policy if exists "chapters_update_own" on public.chapters;
drop policy if exists "chapters_delete_own" on public.chapters;

-- Vocabulary entries
drop policy if exists "vocabulary_entries_select_own" on public.vocabulary_entries;
drop policy if exists "vocabulary_entries_insert_own" on public.vocabulary_entries;
drop policy if exists "vocabulary_entries_update_own" on public.vocabulary_entries;
drop policy if exists "vocabulary_entries_delete_own" on public.vocabulary_entries;

-- ----------------------------------------------------------------------------
-- 2) Drop per-user ownership from the content layer
-- ----------------------------------------------------------------------------
-- Indexes that include a dropped column are dropped automatically:
--   vocabulary_entries_user_id_idx
--   vocabulary_entries_user_chapter_lemma_idx
--   books_user_id_idx
alter table public.vocabulary_entries drop column user_id;
alter table public.books drop column user_id;

-- Global uniqueness: a lemma belongs to at most one chapter of a book.
create unique index if not exists vocabulary_entries_book_chapter_lemma_idx
  on public.vocabulary_entries (book_id, chapter_id, lemma) nulls not distinct;

-- ----------------------------------------------------------------------------
-- 3) The CSV/JSON import pipeline is gone (content is seeded server-side),
--    so its bookkeeping tables go with it.
-- ----------------------------------------------------------------------------
drop table if exists public.vocabulary_import_errors;
drop table if exists public.vocabulary_import_batches;

-- ----------------------------------------------------------------------------
-- 4) Row Level Security: read for every signed-in user, no client writes
-- ----------------------------------------------------------------------------
create policy "books_select_all" on public.books
  for select to authenticated using (true);

create policy "chapters_select_all" on public.chapters
  for select to authenticated using (true);

create policy "vocabulary_entries_select_all" on public.vocabulary_entries
  for select to authenticated using (true);
