-- Fix "Type the German word for …" prompts whose English meaning is shared by
-- several German words, so the learner could not know which form is expected:
--   this  → diese (feminine/plural) vs das/dieser/dieses
--   the   → dem (dative) vs den (accusative) vs der/die/das
--   that  → dass (conjunction) vs das (pronoun)
-- The meaning now names the form, and the example for "diese" uses the lemma.
begin;

update public.vocabulary_entries
set
  meaning = 'this (feminine or plural)',
  translation = 'this (feminine or plural)',
  example_sentence = 'Diese gehört ihnen.',
  updated_at = now()
where id = '17ea801a-faf2-4f12-bceb-b8975e468da6' and lemma = 'diese';

update public.vocabulary_entries
set
  meaning = 'the (dative)',
  translation = 'the (dative)',
  updated_at = now()
where id = 'cb9918c4-271c-44d6-b07e-5503201cbbda' and lemma = 'dem';

update public.vocabulary_entries
set
  meaning = 'the (accusative)',
  translation = 'the (accusative)',
  updated_at = now()
where id = '75eabd7b-ee4a-43b2-99fd-7f9373e46396' and lemma = 'den';

update public.vocabulary_entries
set
  meaning = 'that (conjunction)',
  translation = 'that (conjunction)',
  updated_at = now()
where id = 'c0e06cc0-ad58-4f11-b0a7-cae38cc510dd' and lemma = 'dass';

update public.vocabulary_entries
set
  meaning = 'that (pronoun)',
  translation = 'that (pronoun)',
  updated_at = now()
where id = '2081858a-3e4b-44c7-970b-2bd23681ba18' and lemma = 'das';

commit;
