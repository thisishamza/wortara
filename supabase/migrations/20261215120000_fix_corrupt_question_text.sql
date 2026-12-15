-- ============================================================================
-- Repair corrupt vocabulary question text
-- ----------------------------------------------------------------------------
-- One seeded A1 row stored a Swedish lemma/sentence for German "null":
--
--   lemma:            noll
--   example_sentence: Tre minus tre är noll.
--
-- The sentence exercise masks the lemma and showed the learner
-- "Tre minus tre är _____", which is not German. The row is corrected to the
-- German form. The condition matches the known row by content as well as id,
-- so the repair is idempotent and also works if the row was re-created.
--
-- Audit of the live vocabulary table (2,526 rows, 2026-12-15) found no other
-- Swedish/Norwegian/Danish sentences; this was the only corrupt example.
-- ============================================================================

update public.vocabulary_entries
set
  lemma = 'null',
  meaning = 'zero',
  translation = 'zero',
  example_sentence = 'Drei minus drei ist null.',
  example_translation = 'Three minus three is zero.',
  updated_at = now()
where
  id = 'b1ff2e5f-f49d-4ef5-b68d-c0014bf2582c'
  or (
    lemma = 'noll'
    and example_sentence ilike 'Tre minus tre är%'
  );
