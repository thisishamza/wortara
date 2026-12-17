-- ============================================================================
-- Wortara — fix remaining example sentences after the B-1/B-2/B-3 lemma renames
-- ----------------------------------------------------------------------------
-- The 20261217180000 migration fixed corrupted lemmas but 39 simple example
-- sentences still contained the old typo ("Das ist der Anterstrich." etc.).
-- This migration replaces the old word with the corrected lemma in each one.
-- Keyed by row id and guarded by the corrected lemma, so it is safe to re-run.
-- ============================================================================

begin;

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Unterstrich.',
  updated_at = now()
where id = '67a12863-5457-4bbb-94b9-ec67d6ff42b7' and lemma = 'Unterstrich';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Club.',
  updated_at = now()
where id = '8ddc4c49-99a7-42f7-8f10-b0004020e968' and lemma = 'Club';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Sportclub.',
  updated_at = now()
where id = 'c8802b82-1757-447a-bce5-606e860fea79' and lemma = 'Sportclub';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Stadttour.',
  updated_at = now()
where id = '6f68053c-7fad-4fc8-a53d-6305e42b7742' and lemma = 'Stadttour';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Konsonant.',
  updated_at = now()
where id = 'af09fc1c-9a86-47e9-980f-242374768e72' and lemma = 'Konsonant';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Verpackung.',
  updated_at = now()
where id = 'e9c1849f-a37e-4d75-8a4e-caa760115e9f' and lemma = 'Verpackung';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Kassenzettel.',
  updated_at = now()
where id = '8c6510ad-c8bb-41f4-b480-29fccda06bfc' and lemma = 'Kassenzettel';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Umlaut.',
  updated_at = now()
where id = 'c946e376-138f-40cc-8b9a-4dccfdc3cc85' and lemma = 'Umlaut';

update public.vocabulary_entries
set
  example_sentence = 'Das ist das Wortende.',
  updated_at = now()
where id = 'f2d7b6f5-940d-48f5-9e2d-77a5352c2132' and lemma = 'Wortende';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Rollenkarte.',
  updated_at = now()
where id = '908f1425-5848-4b22-bf2d-afc47e8feb0b' and lemma = 'Rollenkarte';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Überraschungstag.',
  updated_at = now()
where id = 'c5cda790-c1fd-4b03-8db0-aea6400e625d' and lemma = 'Überraschungstag';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Packung.',
  updated_at = now()
where id = 'fcc9dd2c-90e8-4ac2-b44c-da2756551d08' and lemma = 'Packung';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Durst.',
  updated_at = now()
where id = '7c8bd172-e8ef-4c60-810d-cf4ef4dd2761' and lemma = 'Durst';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Wortanfang.',
  updated_at = now()
where id = 'f71031ad-bf5d-435f-aa59-36241f5ce5dd' and lemma = 'Wortanfang';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Kontonummer.',
  updated_at = now()
where id = '4daabe40-b518-4664-9c83-32ec1ef9a531' and lemma = 'Kontonummer';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Empfängerin.',
  updated_at = now()
where id = 'fc90f399-355e-480e-96da-34217267ccad' and lemma = 'Empfängerin';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Verband.',
  updated_at = now()
where id = '9bc4b075-ff2a-4cb1-b21f-1d39518ecbcc' and lemma = 'Verband';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Körperteil.',
  updated_at = now()
where id = '5d61d336-78eb-433a-a48b-f19c3418a556' and lemma = 'Körperteil';

update public.vocabulary_entries
set
  example_sentence = 'Das ist das Pflaster.',
  updated_at = now()
where id = '7f10a2cd-644a-43cc-8aa3-1ea9718a9ddf' and lemma = 'Pflaster';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Laborantin.',
  updated_at = now()
where id = '50a9207b-f6f9-425b-8aa9-6088ff4bbce3' and lemma = 'Laborantin';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Sportlerin.',
  updated_at = now()
where id = 'fd375d4d-e683-4345-bfa5-22a24f11cca1' and lemma = 'Sportlerin';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Waschmaschine.',
  updated_at = now()
where id = 'b3aa3507-e076-4082-86e7-0addedbe04cc' and lemma = 'Waschmaschine';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Anzug.',
  updated_at = now()
where id = 'e3772b42-0f93-4cc2-8ab0-3a9b6e4ee0b3' and lemma = 'Anzug';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Orangensaft.',
  updated_at = now()
where id = 'a4fa1615-bbab-4b88-aec9-09b8e98c7dfe' and lemma = 'Orangensaft';

update public.vocabulary_entries
set
  example_sentence = 'Das ist das Unicafé.',
  updated_at = now()
where id = '8a348107-d0d9-4d0e-9faa-20b1851d4c6f' and lemma = 'Unicafé';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Händlerin.',
  updated_at = now()
where id = 'b330fe23-6482-4cc7-bdec-789005d47eb4' and lemma = 'Händlerin';

update public.vocabulary_entries
set
  example_sentence = 'Das ist das Untergeschoss.',
  updated_at = now()
where id = '7121d900-089b-42b4-a4c3-832d303f03c1' and lemma = 'Untergeschoss';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Shop.',
  updated_at = now()
where id = '4a3a2678-362a-48af-b701-5014ed5d87da' and lemma = 'Shop';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Flagship-Store.',
  updated_at = now()
where id = '76e45299-1337-4939-a5db-74ea6a2b4145' and lemma = 'Flagship-Store';

update public.vocabulary_entries
set
  example_sentence = 'Das ist das Zelt.',
  updated_at = now()
where id = '82524488-f97f-491f-9910-3a12e74ed3a7' and lemma = 'Zelt';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Wortliste.',
  updated_at = now()
where id = 'd13e0977-1ab4-4948-8192-f0aa4d7216d2' and lemma = 'Wortliste';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Stunde.',
  updated_at = now()
where id = '86726df0-3261-47cc-b150-d7294e3770f2' and lemma = 'Stunde';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Strandbar.',
  updated_at = now()
where id = '92d38ec6-d626-4860-85ec-429a941ec4df' and lemma = 'Strandbar';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Tablette.',
  updated_at = now()
where id = '964cc52e-036c-4d6f-83e9-e9af30fa9881' and lemma = 'Tablette';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Ortsveränderung.',
  updated_at = now()
where id = 'b3b7440f-c876-400f-83d7-770c0b0fe3e2' and lemma = 'Ortsveränderung';

update public.vocabulary_entries
set
  example_sentence = 'Das ist das Sommerfest.',
  updated_at = now()
where id = 'b4cc9ca2-965f-4f7c-b374-452c1dfe368e' and lemma = 'Sommerfest';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Laborant.',
  updated_at = now()
where id = '3cab0ab0-daa6-40f9-b1ab-7dbb047635e9' and lemma = 'Laborant';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Urlaubsnachricht.',
  updated_at = now()
where id = '3ea4a422-bc61-4362-9d91-9d96ecd24adb' and lemma = 'Urlaubsnachricht';

update public.vocabulary_entries
set
  example_sentence = 'Das ist der Urlaubsort.',
  updated_at = now()
where id = '4a069982-bac8-40fe-bf09-59cf4f02f1a0' and lemma = 'Urlaubsort';

commit;
