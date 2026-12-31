-- ============================================================================
-- Wortara — vocabulary details enrichment layer (2026-12-28)
-- ----------------------------------------------------------------------------
-- Additive only: one optional detail row per shared vocabulary entry. Large
-- enrichment fields live here instead of on vocabulary_entries so list queries
-- (select "*") stay small.
--
-- Content is authored and imported with the service-role key (RLS bypass).
-- Signed-in learners may read ONLY published rows. No client writes.
-- ============================================================================

create table if not exists public.vocabulary_details (
  vocabulary_entry_id uuid primary key
    references public.vocabulary_entries (id) on delete cascade,
  -- Short context: where the learner will meet the word in daily life.
  where_you_see text,
  -- [{ "part": "…", "meaning": "…", "note": "…" }]
  breakdown jsonb,
  memory_trick text,
  -- [{ "phrase": "…", "translation": "…", "example": "…" }]
  common_pairings jsonb,
  -- Full verified conjugation table: participle, auxiliary, present /
  -- simple_past / present_perfect (six persons each), imperative, government.
  verb_forms jsonb,
  -- Gender, plural and the four case forms.
  noun_forms jsonb,
  -- Comparative, superlative and an optional note.
  adjective_forms jsonb,
  ipa text,
  usage_note text,
  -- [{ "type": "synonym" | "antonym" | "word_family" | "confusable" | "related",
  --    "lemma": "…", "note": "…" }]
  relations jsonb,
  -- [{ "label": "…", "url": "…", "note": "…" }]
  sources jsonb,
  -- Identifies the source snapshot or authoring batch of this row.
  content_key text,
  review_status text not null default 'draft'
    check (review_status in ('draft', 'reviewed', 'published')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep updated_at honest on import re-runs.
drop trigger if exists vocabulary_details_set_updated_at on public.vocabulary_details;
create trigger vocabulary_details_set_updated_at
  before update on public.vocabulary_details
  for each row execute procedure public.set_updated_at();

-- Row Level Security: published rows are readable by signed-in users only.
alter table public.vocabulary_details enable row level security;

drop policy if exists "vocabulary_details_select_published" on public.vocabulary_details;
create policy "vocabulary_details_select_published" on public.vocabulary_details
  for select to authenticated using (review_status = 'published');
