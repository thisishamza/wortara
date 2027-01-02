-- ============================================================================
-- Wortara — add missing A1 words and move A1-level A2 words into A1
-- ----------------------------------------------------------------------------
-- Adds A1 Zusatzwortschatz / A1 Grundwortschatz with:
--   * 48 A2 rows moved in place (same ids, progress and details kept)
--   * 45 new A1 rows with published vocabulary_details
-- Idempotent: fixed ids, guarded updates and on-conflict-do-nothing inserts.
-- ============================================================================

begin;

insert into public.books (id, title, edition, volume, level, source, license_note)
values ('48092816-0855-5f84-892e-40abe78971c5', 'A1 Zusatzwortschatz', null, null, 'A1', 'a1-gap-fill + moved-from-a2', null)
on conflict (id) do nothing;

insert into public.chapters (id, book_id, level, number, title)
values ('7696e054-bca6-51ef-800b-f2fb2f363ea4', '48092816-0855-5f84-892e-40abe78971c5', 'A1', '1', 'A1 Grundwortschatz')
on conflict (id) do nothing;

-- Move existing A2 rows in place (ids, progress and details stay linked).
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '67fd625f-cd4b-46ae-af2d-6c3c9f1bd65e' and lemma = 'heute' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '43e34476-eea5-45db-b62d-0306cfe29e91' and lemma = 'kommen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '8921ee29-c97e-4bf7-a691-0b9c256480bf' and lemma = 'gehen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '0dda2f04-29fe-4065-8ecf-331c5028a2e7' and lemma = 'können' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'eae96428-be1b-4a90-b2ff-bd8581833071' and lemma = 'sagen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '687c189e-dcca-4207-aeb8-3d8312c00e73' and lemma = 'Kaffee' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '09b52147-38a4-4171-8bea-d0b73e443cc5' and lemma = 'Apfel' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'b85a385a-c8ea-4a4c-8b29-09b6ef289e77' and lemma = 'Bier' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '557baefb-0f5b-4d6a-96b9-596949faa0cc' and lemma = 'Wein' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '0a207f1c-d93e-4c81-b4b8-86de674c0bda' and lemma = 'Handy' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'fe50c903-9a79-4e02-8a90-ec727530f67d' and lemma = 'Laptop' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '320e2c9e-4fff-4e62-ae3b-c4e625428bcd' and lemma = 'Klasse' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '51b906bc-8625-41be-a77d-8cadad921399' and lemma = 'Note' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '1d18ee44-1487-446d-9fa5-a07c0c5d93e4' and lemma = 'bezahlen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '42307d63-97ef-4805-9c05-8f0a4f7fd24a' and lemma = 'besuchen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'cb488229-83f0-4498-93c5-f7c137dd69b6' and lemma = 'treffen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '3a7adfb2-5a14-4256-8f5b-f646ae27814c' and lemma = 'aufstehen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'e97fbdee-1f2a-4244-b8a6-664137b4b1c1' and lemma = 'anziehen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '0236d825-8add-40bd-8f0a-c25838b7091c' and lemma = 'anfangen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'a7628d3a-0943-43ae-b98c-09d61dbb35f4' and lemma = 'anrufen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '046766d4-26e6-49ea-9ff7-9fbfbfa28ead' and lemma = 'abholen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '986b1367-8f46-4b6a-a866-08e28f67e5f4' and lemma = 'einkaufen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '7fe1ee7e-acd5-4b2b-950d-f920e80e5290' and lemma = 'Bahn' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '7caafd2a-901d-4704-a429-01f5eca30be4' and lemma = 'ankommen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '33561d3c-055d-480c-ba43-3d55e07312e0' and lemma = 'abfahren' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '5ebd9773-7cdc-4624-bea0-abf6d2c7fa69' and lemma = 'einsteigen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '9747580f-8100-448d-b3f0-95221aae4bba' and lemma = 'aussteigen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'cff437fc-4440-4a87-a57a-19b6748c3fa0' and lemma = 'umsteigen' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'b09bc785-5e9d-4418-899f-d345d58e1242' and lemma = 'Cousin' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'c17eb781-1079-4b31-8e77-645c742cbd1a' and lemma = 'Cousine' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '8822d92b-f983-4b65-9d3d-0fb687f7ff81' and lemma = 'Hand' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '046705d4-161f-459f-b7ca-f79455588407' and lemma = 'Mund' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '817cb4ee-a005-48a8-b756-608ec0c49351' and lemma = 'Herz' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '1d26da3b-aca2-4990-97ee-a3645fe98691' and lemma = 'Erkältung' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'f95327b6-4c9a-4ff5-8a99-3ea41eb2496a' and lemma = 'wehtun' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '47195b3f-c0f1-49a5-8aa8-5bba301a69f3' and lemma = 'traurig' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'df71f5df-6701-48b4-bd7e-ef4e4e286292' and lemma = 'stark' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '1dc9d862-8653-4693-b59d-05089b519699' and lemma = 'schwach' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'b29eaadc-abdb-4030-b14f-fc224ae72da9' and lemma = 'billig' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '2d8a8d87-9a9f-4209-8e2c-a14e22ac8e80' and lemma = 'dick' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '2753b02d-4336-4757-a54c-7368bd82097f' and lemma = 'dünn' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '63fdffe2-b405-46ae-9d2b-51cb75433d50' and lemma = 'nervös' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'f0bf4bc7-2af9-4cc4-88e6-60497d45916c' and lemma = 'sympathisch' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '3c8f31d2-c1de-433f-9e2d-a872e61c7dec' and lemma = 'wieso' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '59ea3295-9ae8-4b7d-9bf4-fddd7da57bd8' and lemma = 'Brille' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '346e8a1f-30a2-435d-9573-8576be4022ad' and lemma = 'Ring' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = 'a1a0da63-5512-42ca-a1c0-20bc4358f736' and lemma = 'Torte' and level = 'A2';
update public.vocabulary_entries
set book_id = '48092816-0855-5f84-892e-40abe78971c5', chapter_id = '7696e054-bca6-51ef-800b-f2fb2f363ea4', level = 'A1', updated_at = now()
where id = '2476f3ad-ba2e-4b60-b3f0-903d4a041b2c' and lemma = 'Gesundheit' and level = 'A2';

-- New A1 entries.
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('48a1ee01-a09a-5d06-817b-9ca5a8dcc4ab', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Badezimmer', 'das', 'Badezimmer', null, 'bathroom', 'bathroom', 'Das Badezimmer ist neben dem Schlafzimmer.', 'The bathroom is next to the bedroom.', 'noun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('df8a6b13-7b4b-5056-bcbc-cf5b0dde11c5', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Waschbecken', 'das', 'Waschbecken', null, 'washbasin; sink', 'washbasin; sink', 'Das Waschbecken ist im Badezimmer.', 'The washbasin is in the bathroom.', 'noun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('96a1699f-e399-569a-bbc7-fafb95388464', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Badewanne', 'die', 'Badewannen', null, 'bathtub', 'bathtub', 'Die Kinder spielen in der Badewanne.', 'The children are playing in the bathtub.', 'noun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('32e01303-fa88-532f-b658-bfb9d5a92e4b', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Ofen', 'der', 'Öfen', null, 'oven; stove', 'oven; stove', 'Der Kuchen ist im Ofen.', 'The cake is in the oven.', 'noun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('3d7bf762-ff50-5117-81ea-7b1659254873', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Mikrowelle', 'die', 'Mikrowellen', null, 'microwave', 'microwave', 'Die Suppe ist in der Mikrowelle.', 'The soup is in the microwave.', 'noun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('1b2d3336-2ade-50a6-a0d5-c6bd3235f035', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Spüle', 'die', 'Spülen', null, 'sink', 'sink', 'Das Geschirr steht in der Spüle.', 'The dishes are in the sink.', 'noun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('1a430779-9486-59fe-bc8f-250081157de5', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Socke', 'die', 'Socken', null, 'sock', 'sock', 'Meine Socken sind nass.', 'My socks are wet.', 'noun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('bdb3bdd9-61ad-5943-b83d-960bc357251b', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'rosa', null, null, null, 'pink', 'pink', 'Sie trägt ein rosa Kleid.', 'She is wearing a pink dress.', 'adjective', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('08d774db-ba0f-5df3-b474-7faf70471f5e', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Nudeln', 'die', null, null, 'pasta; noodles', 'pasta; noodles', 'Ich koche heute Nudeln.', 'I am cooking pasta today.', 'noun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('24706188-0ca5-534d-a724-b1fb93c7ce68', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Kuli', 'der', 'Kulis', null, 'ballpoint pen', 'ballpoint pen', 'Kann ich deinen Kuli haben?', 'Can I have your ballpoint pen?', 'noun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('2483731b-57d4-530c-9a0e-0152482f5710', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'aufwachen', null, null, '[{"form":"aufwachen","meaning":"to wake up"},{"form":"wache auf","meaning":"present: ich"},{"form":"wachst auf","meaning":"present: du"},{"form":"wacht auf","meaning":"present: er/sie/es"},{"form":"wachte auf","meaning":"past: ich"},{"form":"aufgewacht","meaning":"past participle"},{"form":"wach auf","meaning":"imperative singular"},{"form":"wacht auf","meaning":"imperative plural"}]'::jsonb, 'to wake up', 'to wake up', 'Ich wache jeden Morgen um sieben Uhr auf.', 'I wake up at seven o''clock every morning.', 'verb', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('323b2e1e-81a0-5fcd-bb6d-a72c82df87a9', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'ausziehen', null, null, '[{"form":"ausziehen","meaning":"to take off"},{"form":"ziehe aus","meaning":"present: ich"},{"form":"ziehst aus","meaning":"present: du"},{"form":"zieht aus","meaning":"present: er/sie/es"},{"form":"zog aus","meaning":"past: ich"},{"form":"ausgezogen","meaning":"past participle"},{"form":"zieh aus","meaning":"imperative singular"},{"form":"zieht aus","meaning":"imperative plural"}]'::jsonb, 'to take off (clothes)', 'to take off (clothes)', 'Bitte zieh deine Schuhe aus.', 'Please take off your shoes.', 'verb', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('8bbd25ea-bcad-5d5e-8c64-1b64393481f0', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'bügeln', null, null, '[{"form":"bügeln","meaning":"to iron"},{"form":"bügle","meaning":"present: ich"},{"form":"bügelst","meaning":"present: du"},{"form":"bügelt","meaning":"present: er/sie/es"},{"form":"bügelte","meaning":"past: ich"},{"form":"gebügelt","meaning":"past participle"},{"form":"bügle","meaning":"imperative singular"},{"form":"bügelt","meaning":"imperative plural"}]'::jsonb, 'to iron', 'to iron', 'Meine Mutter bügelt mein Hemd.', 'My mother irons my shirt.', 'verb', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('a83c63b2-6d09-5042-b445-7ed4b8e9b2d0', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'durstig', null, null, null, 'thirsty', 'thirsty', 'Nach dem Sport bin ich sehr durstig.', 'After sport I am very thirsty.', 'adjective', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('f96ef6bc-9916-5dd0-9ab6-e025bee407f5', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'einundzwanzig', null, null, null, 'twenty-one', 'twenty-one', 'Meine Schwester ist einundzwanzig Jahre alt.', 'My sister is twenty-one years old.', 'numeral', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('3495edba-ff26-5108-ac2b-1c0d1bef6477', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'zweite', null, null, null, 'second', 'second', 'Das ist die zweite Seite.', 'This is the second page.', 'adjective', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('f02b1159-7948-59f1-9dd4-4cf3f3b988d8', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'dritte', null, null, null, 'third', 'third', 'Er wohnt im dritten Stock.', 'He lives on the third floor.', 'adjective', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('9be0d9b4-76f2-5541-bd28-849b7679b0f0', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'vierte', null, null, null, 'fourth', 'fourth', 'Die vierte Aufgabe ist schwer.', 'The fourth exercise is difficult.', 'adjective', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('f97f0659-2fac-5391-8ffb-806fb6b947db', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'fünfte', null, null, null, 'fifth', 'fifth', 'Das ist die fünfte Frage.', 'That is the fifth question.', 'adjective', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('f4a5a83a-27fd-565d-b475-75fc2baee4f3', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'wie geht es dir', null, null, null, 'how are you?', 'how are you?', 'Hallo Anna, wie geht es dir?', 'Hello Anna, how are you?', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('1a07977f-07dc-5b8f-9635-93cfda94a01e', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'mir geht es gut', null, null, null, 'I''m fine', 'I''m fine', 'Danke, mir geht es gut.', 'Thanks, I''m fine.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('f95a5047-aca9-51d6-a8ce-e129d8456e50', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'bitte schön', null, null, null, 'you''re welcome', 'you''re welcome', 'Danke! – Bitte schön!', 'Thank you! – You''re welcome!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('0e346f17-7ff6-5d77-a613-e559a388f510', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'kein Problem', null, null, null, 'no problem', 'no problem', 'Kein Problem, ich helfe dir.', 'No problem, I''ll help you.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('f96264ba-7bd9-51c6-bedc-e969e3abfe30', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'viel Glück', null, null, null, 'good luck', 'good luck', 'Viel Glück bei der Prüfung!', 'Good luck on the exam!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('8e1796f0-1ad8-5a4a-bc45-b8157463f16e', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'alles Gute', null, null, null, 'all the best', 'all the best', 'Alles Gute zum Geburtstag!', 'All the best for your birthday!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('1244d3d0-ca52-5c0f-96e5-3cbb552098ac', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'herzlichen Glückwunsch', null, null, null, 'congratulations', 'congratulations', 'Herzlichen Glückwunsch!', 'Congratulations!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('2cba3ebe-e1e6-56ac-b0e8-f625ed25d182', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'schönes Wochenende', null, null, null, 'have a nice weekend', 'have a nice weekend', 'Schönes Wochenende!', 'Have a nice weekend!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('e5186783-e85c-5962-a565-6e38207a2d7d', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'schönen Tag', null, null, null, 'have a nice day', 'have a nice day', 'Schönen Tag noch!', 'Have a nice day!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('b5422f04-a2c5-5826-b4b5-a4c6681dd94d', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'gute Reise', null, null, null, 'have a good trip', 'have a good trip', 'Gute Reise!', 'Have a good trip!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('2e317bae-80d3-54b9-9aee-aeb094b2c2e3', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'bis morgen', null, null, null, 'see you tomorrow', 'see you tomorrow', 'Bis morgen!', 'See you tomorrow!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('5331eef2-e737-5f42-9786-476d9e60995c', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'ich verstehe nicht', null, null, null, 'I don''t understand', 'I don''t understand', 'Entschuldigung, ich verstehe nicht.', 'Sorry, I don''t understand.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('a771236e-4ad3-51ce-828f-034a5128199e', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'noch einmal bitte', null, null, null, 'once more, please', 'once more, please', 'Noch einmal bitte!', 'Once more, please!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('d76ec7c8-9154-5162-b0ae-cc33faab7a05', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'langsam bitte', null, null, null, 'slowly, please', 'slowly, please', 'Sprechen Sie langsam bitte.', 'Please speak slowly.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('161633db-5939-5a31-befd-cf03e645f0e1', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'was bedeutet das', null, null, null, 'what does that mean?', 'what does that mean?', 'Was bedeutet das?', 'What does that mean?', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('71b10370-1f81-59fc-9129-5b748c58a686', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'ich möchte', null, null, null, 'I would like', 'I would like', 'Ich möchte einen Kaffee.', 'I would like a coffee.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('b2459597-b55a-5de7-b83b-9ce163fa3158', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'ich hätte gern', null, null, null, 'I would like (polite)', 'I would like (polite)', 'Ich hätte gern ein Glas Wasser.', 'I would like a glass of water.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('63f0a530-d5d9-5e5c-89c3-952ea1ea69c4', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'ich heiße', null, null, null, 'my name is', 'my name is', 'Ich heiße Maria.', 'My name is Maria.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('b952c59c-1fc2-503b-af9c-f91147d2a511', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'ich komme aus', null, null, null, 'I come from', 'I come from', 'Ich komme aus Spanien.', 'I come from Spain.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('536b59cc-a601-540d-b6df-994adfba96b7', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'ich wohne in', null, null, null, 'I live in', 'I live in', 'Ich wohne in Berlin.', 'I live in Berlin.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('3377f605-a792-564c-9742-3ff918d99677', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'ich spreche', null, null, null, 'I speak', 'I speak', 'Ich spreche ein bisschen Deutsch.', 'I speak a little German.', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('bc15385a-f3f3-5db6-99b7-d15b42ddb4e5', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'Gesundheit!', null, null, null, 'bless you', 'bless you', 'Hatschi! – Gesundheit!', 'Achoo! – Bless you!', 'phrase', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('19a38fe3-d3d1-5542-b9b1-4d517b92866a', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'wie viele', null, null, null, 'how many', 'how many', 'Wie viele Bücher hast du?', 'How many books do you have?', 'pronoun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('5c036bd4-c8dc-50d9-bfc0-f9fe2e5c6dd8', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'wie oft', null, null, null, 'how often', 'how often', 'Wie oft gehst du einkaufen?', 'How often do you go shopping?', 'adverb', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('99e77fe1-5efb-533c-aab7-ecef05276822', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'welcher', null, null, null, 'which (masculine)', 'which (masculine)', 'Welcher Bus fährt zum Bahnhof?', 'Which bus goes to the station?', 'pronoun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;
insert into public.vocabulary_entries
  (id, book_id, chapter_id, lemma, article, plural, verb_forms, meaning, translation, example_sentence, example_translation, pos, level, audio_url, image_url, source, enrichment_status)
values ('40b9c03f-2874-5e6a-96cf-53a037c612e0', '48092816-0855-5f84-892e-40abe78971c5', '7696e054-bca6-51ef-800b-f2fb2f363ea4', 'welches', null, null, null, 'which (neuter)', 'which (neuter)', 'Welches Buch ist das?', 'Which book is that?', 'pronoun', 'A1', null, null, 'a1-supplement-2027-01', 'reviewed')
on conflict (id) do nothing;

-- Published word guides for the new entries. Existing moved rows keep their details.
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('48a1ee01-a09a-5d06-817b-9ca5a8dcc4ab', 'When talking about rooms in a home or hotel: das Badezimmer putzen, ein Badezimmer mit Dusche.', null, null, null, null, '{"gender":"das","plural":"die Badezimmer","cases":{"nominative":"das Badezimmer","accusative":"das Badezimmer","dative":"dem Badezimmer","genitive":"des Badezimmers"}}'::jsonb, null, null, 'das Badezimmer is a neuter noun. The plural is die Badezimmer.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('df8a6b13-7b4b-5056-bcbc-cf5b0dde11c5', 'When talking about things in a bathroom: das Waschbecken putzen, am Waschbecken stehen.', null, null, null, null, '{"gender":"das","plural":"die Waschbecken","cases":{"nominative":"das Waschbecken","accusative":"das Waschbecken","dative":"dem Waschbecken","genitive":"des Waschbeckens"}}'::jsonb, null, null, 'das Waschbecken is a neuter noun. The plural is die Waschbecken.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('96a1699f-e399-569a-bbc7-fafb95388464', 'When talking about a bathroom: in der Badewanne baden, die Badewanne putzen.', null, null, null, null, '{"gender":"die","plural":"die Badewannen","cases":{"nominative":"die Badewanne","accusative":"die Badewanne","dative":"der Badewanne","genitive":"der Badewanne"}}'::jsonb, null, null, 'die Badewanne is a feminine noun. The plural is die Badewannen.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('32e01303-fa88-532f-b658-bfb9d5a92e4b', 'When cooking or baking: den Ofen einschalten, etwas in den Ofen schieben, aus dem Ofen nehmen.', null, null, null, null, '{"gender":"der","plural":"die Öfen","cases":{"nominative":"der Ofen","accusative":"den Ofen","dative":"dem Ofen","genitive":"des Ofens"}}'::jsonb, null, null, 'der Ofen is a masculine noun. The plural is die Öfen.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('3d7bf762-ff50-5117-81ea-7b1659254873', 'When talking about a kitchen: etwas in der Mikrowelle warm machen.', null, null, null, null, '{"gender":"die","plural":"die Mikrowellen","cases":{"nominative":"die Mikrowelle","accusative":"die Mikrowelle","dative":"der Mikrowelle","genitive":"der Mikrowelle"}}'::jsonb, null, null, 'die Mikrowelle is a feminine noun. The plural is die Mikrowellen.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('1b2d3336-2ade-50a6-a0d5-c6bd3235f035', 'When talking about a kitchen: das Geschirr in die Spüle stellen, die Spüle putzen.', null, null, null, null, '{"gender":"die","plural":"die Spülen","cases":{"nominative":"die Spüle","accusative":"die Spüle","dative":"der Spüle","genitive":"der Spüle"}}'::jsonb, null, null, 'die Spüle is a feminine noun. The plural is die Spülen.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('1a430779-9486-59fe-bc8f-250081157de5', 'When talking about clothes: Socken anziehen, ein Paar Socken, bunte Socken.', null, null, null, null, '{"gender":"die","plural":"die Socken","cases":{"nominative":"die Socke","accusative":"die Socke","dative":"der Socke","genitive":"der Socke"}}'::jsonb, null, null, 'die Socke is a feminine noun. The plural is die Socken.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('bdb3bdd9-61ad-5943-b83d-960bc357251b', 'When talking about colours: ein rosa Kleid, rosa Blumen, hellrosa, dunkelrosa.', null, null, null, null, null, '{"comparative":null,"superlative":null,"note":"rosa has no comparative or superlative."}'::jsonb, null, 'rosa means pink. The adjective does not change its ending before a noun: ein rosa Kleid.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('08d774db-ba0f-5df3-b474-7faf70471f5e', 'When talking about food: Nudeln kochen, Nudeln mit Tomatensoße, ein Teller Nudeln.', null, null, null, null, '{"gender":"die","plural":"die Nudeln","cases":{"nominative":"die Nudeln","accusative":"die Nudeln","dative":"den Nudeln","genitive":"der Nudeln"}}'::jsonb, null, null, 'die Nudeln is used in the plural for pasta or noodles. The singular die Nudel means one noodle.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('24706188-0ca5-534d-a724-b1fb93c7ce68', 'When talking about school or office things: mit einem Kuli schreiben, einen Kuli kaufen.', null, null, null, null, '{"gender":"der","plural":"die Kulis","cases":{"nominative":"der Kuli","accusative":"den Kuli","dative":"dem Kuli","genitive":"des Kulis"}}'::jsonb, null, null, 'der Kuli is a masculine noun and a short, informal word for der Kugelschreiber. The plural is die Kulis.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('2483731b-57d4-530c-9a0e-0152482f5710', 'When talking about the morning: früh aufwachen, um sieben Uhr aufwachen, nachts aufwachen.', null, null, null, '{"participle":"aufgewacht","auxiliary":"sein","present":{"ich":"wache auf","du":"wachst auf","er/sie/es":"wacht auf","wir":"wachen auf","ihr":"wacht auf","sie/Sie":"wachen auf"},"simple_past":{"ich":"wachte auf","du":"wachtest auf","er/sie/es":"wachte auf","wir":"wachten auf","ihr":"wachtet auf","sie/Sie":"wachten auf"},"present_perfect":{"ich":"bin aufgewacht","du":"bist aufgewacht","er/sie/es":"ist aufgewacht","wir":"sind aufgewacht","ihr":"seid aufgewacht","sie/Sie":"sind aufgewacht"},"imperative":{"singular":"wach auf!","plural":"wacht auf!","polite":"wachen Sie auf!"},"separable_prefix":"auf-"}'::jsonb, null, null, null, 'aufwachen is a strong separable verb with sein: ich wache auf, du wachst auf, er wacht auf; past ich wachte auf; perfect ich bin aufgewacht.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('323b2e1e-81a0-5fcd-bb6d-a72c82df87a9', 'When talking about clothes or leaving a home: die Jacke ausziehen, die Schuhe ausziehen; also aus einer Wohnung ausziehen (to move out).', null, null, null, '{"participle":"ausgezogen","auxiliary":"haben","present":{"ich":"ziehe aus","du":"ziehst aus","er/sie/es":"zieht aus","wir":"ziehen aus","ihr":"zieht aus","sie/Sie":"ziehen aus"},"simple_past":{"ich":"zog aus","du":"zogst aus","er/sie/es":"zog aus","wir":"zogen aus","ihr":"zogt aus","sie/Sie":"zogen aus"},"present_perfect":{"ich":"habe ausgezogen","du":"hast ausgezogen","er/sie/es":"hat ausgezogen","wir":"haben ausgezogen","ihr":"habt ausgezogen","sie/Sie":"haben ausgezogen"},"imperative":{"singular":"zieh aus! / ziehe aus!","plural":"zieht aus!","polite":"ziehen Sie aus!"},"separable_prefix":"aus-"}'::jsonb, null, null, null, 'ausziehen is a strong separable verb. For clothes it takes haben: ich ziehe die Jacke aus, past ich zog sie aus, perfect ich habe sie ausgezogen. For leaving a home it takes sein: ich bin aus der Wohnung ausgezogen.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('8bbd25ea-bcad-5d5e-8c64-1b64393481f0', 'When talking about housework: Hemden bügeln, die Wäsche bügeln, frisch gebügelt.', null, null, null, '{"participle":"gebügelt","auxiliary":"haben","present":{"ich":"bügle","du":"bügelst","er/sie/es":"bügelt","wir":"bügeln","ihr":"bügelt","sie/Sie":"bügeln"},"simple_past":{"ich":"bügelte","du":"bügeltest","er/sie/es":"bügelte","wir":"bügelten","ihr":"bügeltet","sie/Sie":"bügelten"},"present_perfect":{"ich":"habe gebügelt","du":"hast gebügelt","er/sie/es":"hat gebügelt","wir":"haben gebügelt","ihr":"habt gebügelt","sie/Sie":"haben gebügelt"},"imperative":{"singular":"bügle!","plural":"bügelt!","polite":"bügeln Sie!"}}'::jsonb, null, null, null, 'bügeln is a regular verb with haben: ich bügle, du bügelst, er bügelt; past ich bügelte; perfect ich habe gebügelt.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('a83c63b2-6d09-5042-b445-7ed4b8e9b2d0', 'When talking about drinks and the weather: durstig sein, sehr durstig nach dem Sport, etwas Kaltes trinken.', null, null, null, null, null, '{"comparative":"dürstiger","superlative":"am durstigsten"}'::jsonb, null, 'durstig means thirsty. Comparative: dürstiger; superlative: am durstigsten. The opposite is satt (full).', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('f96ef6bc-9916-5dd0-9ab6-e025bee407f5', 'When saying numbers, ages or prices: einundzwanzig Jahre, Seite einundzwanzig, einundzwanzig Grad.', null, null, null, null, null, null, null, 'einundzwanzig is the number 21. German says the smaller number first: einundzwanzig = one-and-twenty.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('3495edba-ff26-5108-ac2b-1c0d1bef6477', 'When ordering things or talking about dates: der zweite Tag, die zweite Seite, am zweiten Mai.', null, null, null, null, null, null, null, 'zweite is the ordinal number for second. It is used like an adjective before a noun.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('f02b1159-7948-59f1-9dd4-4cf3f3b988d8', 'When ordering things or talking about floors and dates: der dritte Stock, die dritte Frage, am dritten Mai.', null, null, null, null, null, null, null, 'dritte is the ordinal number for third. It is used like an adjective before a noun.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('9be0d9b4-76f2-5541-bd28-849b7679b0f0', 'When ordering things or talking about dates: die vierte Aufgabe, der vierte Platz, am vierten Mai.', null, null, null, null, null, null, null, 'vierte is the ordinal number for fourth. It is used like an adjective before a noun.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('f97f0659-2fac-5391-8ffb-806fb6b947db', 'When ordering things or talking about dates: die fünfte Frage, der fünfte Tag, am fünften Mai.', null, null, null, null, null, null, null, 'fünfte is the ordinal number for fifth. It is used like an adjective before a noun.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('f4a5a83a-27fd-565d-b475-75fc2baee4f3', 'When greeting a friend or someone you know well.', null, null, null, null, null, null, null, 'Informal question. Use Wie geht es Ihnen? for formal situations.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('1a07977f-07dc-5b8f-9635-93cfda94a01e', 'When someone asks Wie geht es dir? or Wie geht es Ihnen?', null, null, null, null, null, null, null, 'A natural answer to Wie geht es dir?.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('f95a5047-aca9-51d6-a8ce-e129d8456e50', 'When replying to danke, or when handing something to someone.', null, null, null, null, null, null, null, 'A polite answer to danke. Bitte alone is also common.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('0e346f17-7ff6-5d77-a613-e559a388f510', 'When saying that something is easy or that you are happy to help.', null, null, null, null, null, null, null, 'kein Problem literally means no problem and is used in everyday conversation.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('f96264ba-7bd9-51c6-bedc-e969e3abfe30', 'Before an exam, a match or a new start.', null, null, null, null, null, null, null, 'viel Glück means good luck. It is a common wish.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('8e1796f0-1ad8-5a4a-bc45-b8157463f16e', 'For birthdays, a new job, a move or other good wishes.', null, null, null, null, null, null, null, 'alles Gute means all the best. Alles Gute zum Geburtstag! is a birthday wish.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('1244d3d0-ca52-5c0f-96e5-3cbb552098ac', 'For good news, a birthday, a wedding or an exam result.', null, null, null, null, null, null, null, 'herzlichen Glückwunsch means congratulations. The noun der Glückwunsch is related.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('2cba3ebe-e1e6-56ac-b0e8-f625ed25d182', 'On Friday or at the end of the week.', null, null, null, null, null, null, null, 'A friendly wish for the weekend.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('e5186783-e85c-5962-a565-6e38207a2d7d', 'When leaving a shop, café or office.', null, null, null, null, null, null, null, 'schönen Tag or schönen Tag noch is a common polite goodbye.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('b5422f04-a2c5-5826-b4b5-a4c6681dd94d', 'When someone is going on a trip or holiday.', null, null, null, null, null, null, null, 'gute Reise means have a good trip.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('2e317bae-80d3-54b9-9aee-aeb094b2c2e3', 'When saying goodbye to someone you will see the next day.', null, null, null, null, null, null, null, 'bis morgen means see you tomorrow. It is a common short goodbye.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('5331eef2-e737-5f42-9786-476d9e60995c', 'In class, in a shop or in any conversation when something is unclear.', null, null, null, null, null, null, null, 'Use this sentence when you do not understand something.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('a771236e-4ad3-51ce-828f-034a5128199e', 'When you want someone to repeat what they said.', null, null, null, null, null, null, null, 'noch einmal bitte asks for a repeat politely.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('d76ec7c8-9154-5162-b0ae-cc33faab7a05', 'When someone speaks too fast for you.', null, null, null, null, null, null, null, 'langsam bitte asks someone to speak slowly.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('161633db-5939-5a31-befd-cf03e645f0e1', 'When you read or hear a new word or phrase.', null, null, null, null, null, null, null, 'Literally: what means that? Use it to ask for a meaning.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('71b10370-1f81-59fc-9129-5b748c58a686', 'When ordering food or a drink, or saying what you want.', null, null, null, null, null, null, null, 'ich möchte is a polite way to say I would like.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('b2459597-b55a-5de7-b83b-9ce163fa3158', 'When ordering in a café, restaurant or shop.', null, null, null, null, null, null, null, 'ich hätte gern is a very polite way to say I would like.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('63f0a530-d5d9-5e5c-89c3-952ea1ea69c4', 'When introducing yourself.', null, null, null, null, null, null, null, 'ich heiße means my name is. It comes from the verb heißen.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('b952c59c-1fc2-503b-af9c-f91147d2a511', 'When saying which country or city you are from.', null, null, null, null, null, null, null, 'ich komme aus + country or city means I come from ...', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('536b59cc-a601-540d-b6df-994adfba96b7', 'When saying where you live.', null, null, null, null, null, null, null, 'ich wohne in + city or country means I live in ...', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('3377f605-a792-564c-9742-3ff918d99677', 'When talking about languages.', null, null, null, null, null, null, null, 'ich spreche means I speak. It comes from the verb sprechen.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('bc15385a-f3f3-5db6-99b7-d15b42ddb4e5', 'When someone sneezes.', null, null, null, null, null, null, null, 'Gesundheit! is the common German response when someone sneezes.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('19a38fe3-d3d1-5542-b9b1-4d517b92866a', 'When asking about a number or amount of countable things: Wie viele Kinder?, Wie viele Stunden?', null, null, null, null, null, null, null, 'wie viele means how many and is used with plural nouns.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('5c036bd4-c8dc-50d9-bfc0-f9fe2e5c6dd8', 'When asking about frequency: Wie oft?, jeden Tag, zweimal pro Woche.', null, null, null, null, null, null, null, 'wie oft means how often. Common answers are immer, oft, manchmal, selten and nie.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('99e77fe1-5efb-533c-aab7-ecef05276822', 'When asking which one of several masculine nouns: Welcher Bus?, Welcher Tag?', null, null, null, null, null, null, null, 'welcher is the masculine form of which. The forms are welcher, welche, welches.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;
insert into public.vocabulary_details
  (vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources, content_key, review_status, reviewed_at)
values ('40b9c03f-2874-5e6a-96cf-53a037c612e0', 'When asking which one of several neuter nouns: Welches Buch?, Welches Zimmer?', null, null, null, null, null, null, null, 'welches is the neuter form of which. The forms are welcher, welche, welches.', null, '[{"label":"Wortara A1 coverage review","note":"Added to fill A1 gaps"}]'::jsonb, 'a1-supplement-2027-01', 'published', now())
on conflict (vocabulary_entry_id) do nothing;

commit;
