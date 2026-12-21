-- ============================================================================
-- Wortara — fix A1 vocabulary content (Netzwerk Neu A1, chapters 1-3)
-- ----------------------------------------------------------------------------
-- Fixes the issues found in the read-only review of the 557 A1 chapter 1-3
-- entries: wrong or mismatched examples and translations, meaning/translation
-- conflicts, pos and article hygiene, comma lemmas, and gloss-only translations.
-- Each update is keyed by the row id and guarded by the current lemma, so a
-- re-run is safe and unrelated rows are never touched.
-- ============================================================================

begin;

update public.vocabulary_entries
set
  example_sentence = 'Das Kind ist acht Jahre alt.',
  example_translation = 'The child is eight years old.',
  updated_at = now()
where id = 'af2dd91e-1b32-438e-ad70-972a0d64b365' and lemma = 'acht';

update public.vocabulary_entries
set
  example_sentence = 'Sein Befinden ist gut.',
  example_translation = 'His condition is good.',
  updated_at = now()
where id = '48a38663-4518-459f-82ec-2c0fd026b9eb' and lemma = 'Befinden';

update public.vocabulary_entries
set
  meaning = 'apology; excuse me',
  example_translation = 'Excuse me, what''s your name?',
  updated_at = now()
where id = 'fb75922a-7234-4ab1-8cb8-9d60b3873f27' and lemma = 'Entschuldigung';

update public.vocabulary_entries
set
  example_translation = 'I am asking for directions.',
  updated_at = now()
where id = '88da3040-f709-43ba-a2ad-607b4897aca1' and lemma = 'fragen';

update public.vocabulary_entries
set
  example_translation = 'She is not coming.',
  updated_at = now()
where id = '9cdba30e-9d51-4071-ada4-c65b94ca2d1c' and lemma = 'nicht';

update public.vocabulary_entries
set
  example_sentence = 'Ich komme aus Polen.',
  example_translation = 'I come from Poland.',
  updated_at = now()
where id = '1163773c-3aed-4a12-af6c-e3e73a4f2c7d' and lemma = 'Polen';

update public.vocabulary_entries
set
  example_translation = 'I work as a tour guide.',
  updated_at = now()
where id = '69f85c69-4d21-403b-bf2b-5071ec5ae729' and lemma = 'Reiseführer';

update public.vocabulary_entries
set
  plural = null,
  example_translation = 'She comes from Switzerland.',
  updated_at = now()
where id = '6bb069af-0b78-4843-965a-fd98b4a1b473' and lemma = 'Schweiz';

update public.vocabulary_entries
set
  translation = 'very',
  example_translation = 'How are you? - Thanks, very well.',
  updated_at = now()
where id = 'ccc07462-ed59-4076-ae94-f37afcd70d83' and lemma = 'sehr';

update public.vocabulary_entries
set
  example_translation = 'Hello, I am Julia.',
  updated_at = now()
where id = 'f0416bfd-b9ae-4a43-9d01-875fed941a96' and lemma = 'sein';

update public.vocabulary_entries
set
  example_translation = 'Olivia comes from the USA.',
  updated_at = now()
where id = 'c79eabc8-ec0f-4b45-add3-d5540dc55ba3' and lemma = 'USA';

update public.vocabulary_entries
set
  example_translation = 'Where do you live?',
  updated_at = now()
where id = '8891354b-b1e8-44e0-afe8-01596a02b7cc' and lemma = 'wo';

update public.vocabulary_entries
set
  example_sentence = 'Die Zahl ist groß.',
  example_translation = 'The number is large.',
  updated_at = now()
where id = 'dc0dcaf5-0e09-47d1-8a6d-7cdfa6210f9c' and lemma = 'Zahl';

update public.vocabulary_entries
set
  meaning = 'to',
  translation = 'to',
  example_sentence = 'Ich gehe zu meiner Freundin.',
  example_translation = 'I am going to my friend''s place.',
  updated_at = now()
where id = 'cecf8d61-b745-4a14-9e22-c4c96085c319' and lemma = 'zu';

update public.vocabulary_entries
set
  lemma = 'zu zweit',
  pos = 'phrase',
  meaning = 'in pairs; two together',
  translation = 'in pairs; two together',
  example_translation = 'Work in pairs.',
  updated_at = now()
where id = '097c7716-504f-41e6-a9da-5a052e90350d' and lemma = 'zweit';

update public.vocabulary_entries
set
  meaning = 'on',
  updated_at = now()
where id = 'd85acd46-3e4b-45b0-917d-d30f762da519' and lemma = 'auf';

update public.vocabulary_entries
set
  translation = 'formal',
  updated_at = now()
where id = '4239bde3-3485-4823-bf5f-c966822e8527' and lemma = 'formell';

update public.vocabulary_entries
set
  translation = 'to; after',
  updated_at = now()
where id = '7f8ed106-3809-44d3-b2ad-6f554c3b07d5' and lemma = 'nach';

update public.vocabulary_entries
set
  translation = 'point; period',
  updated_at = now()
where id = 'a9fc1544-585c-41a8-a035-2cb22c31504a' and lemma = 'Punkt';

update public.vocabulary_entries
set
  meaning = 'Romansh',
  translation = 'Romansh',
  updated_at = now()
where id = 'b23e0860-000c-4c16-ba25-07d5a9d7bf10' and lemma = 'Rätoromanisch';

update public.vocabulary_entries
set
  translation = 'about; over',
  updated_at = now()
where id = '8410bcbe-e303-4f99-91c6-a080892c560a' and lemma = 'über';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '42fb25ab-4c2b-4fcd-b7b7-741bbe365c46' and lemma = 'dreizehn';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '126cbd8c-6616-435b-aaf8-7103ca0a56c0' and lemma = 'vierzehn';

update public.vocabulary_entries
set
  pos = 'other',
  updated_at = now()
where id = '093d39ea-5f96-409a-aa83-1806e3ce633c' and lemma = 'minus';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '2ed19079-8df1-4507-9ffa-aeda57cee0c5' and lemma = 'ein bisschen';

update public.vocabulary_entries
set
  article = 'das',
  updated_at = now()
where id = '7ebe8072-a40b-435d-944d-6136ec1124b6' and lemma = 'Türkisch';

update public.vocabulary_entries
set
  example_translation = 'I see the eagle.',
  updated_at = now()
where id = '75eabd7b-ee4a-43b2-99fd-7f9373e46396' and lemma = 'den';

update public.vocabulary_entries
set
  example_translation = 'Match the items.',
  updated_at = now()
where id = 'dcf8efca-75cc-4fbd-9634-4df726f241d4' and lemma = 'Sie';

update public.vocabulary_entries
set
  example_translation = 'What are the words called in your language?',
  updated_at = now()
where id = '65833df2-35da-4592-8e54-35d6a380392e' and lemma = 'wie';

update public.vocabulary_entries
set
  lemma = 'andere',
  updated_at = now()
where id = '31f89063-25d4-4b7e-9dca-908ffd4ede8a' and lemma = 'andere, anderer';

update public.vocabulary_entries
set
  lemma = 'dein',
  updated_at = now()
where id = '2ffe7b64-3ae5-4901-8cb6-3dd0292b63ae' and lemma = 'dein, deine';

update public.vocabulary_entries
set
  lemma = 'ein',
  updated_at = now()
where id = '106814ef-ed0d-4d68-ac76-6eb8494da110' and lemma = 'ein, eine';

update public.vocabulary_entries
set
  lemma = 'mein',
  updated_at = now()
where id = '3e361ad7-29f9-4252-b8d7-554ea0e7c7f6' and lemma = 'mein, meine';

update public.vocabulary_entries
set
  lemma = 'welche',
  updated_at = now()
where id = '506b698c-5edc-43b8-8be6-8a3d3d8b588a' and lemma = 'welche, welcher';

update public.vocabulary_entries
set
  example_translation = 'Name the numbers from 20.',
  updated_at = now()
where id = 'ea9c233b-0f38-4f6c-a9c8-077c30871f42' and lemma = 'ab';

update public.vocabulary_entries
set
  example_sentence = 'Achten Sie auf die Schilder.',
  example_translation = 'Pay attention to the signs.',
  updated_at = now()
where id = '9adcd225-803d-476e-b392-bc5b5311006d' and lemma = 'achten';

update public.vocabulary_entries
set
  translation = 'all',
  example_translation = 'Write down all the numbers.',
  updated_at = now()
where id = '7b211a44-2deb-4614-bd7c-d91f326a7899' and lemma = 'alle';

update public.vocabulary_entries
set
  example_translation = 'I am 22 years old.',
  updated_at = now()
where id = 'fb5bab42-dc4e-4705-868a-5b4ade6b87dd' and lemma = 'alt';

update public.vocabulary_entries
set
  example_translation = 'Provide your personal information.',
  updated_at = now()
where id = '407f8a36-8f3c-41a7-8884-0966f07e78e3' and lemma = 'Angabe';

update public.vocabulary_entries
set
  meaning = 'to drive; to go',
  translation = 'to drive; to go',
  example_translation = 'I am going to Paris tomorrow.',
  updated_at = now()
where id = 'fe433a2b-d978-4a14-87b8-abe96d9ffa5f' and lemma = 'fahren';

update public.vocabulary_entries
set
  example_translation = 'I asked her a question.',
  updated_at = now()
where id = 'b17f1130-0a09-42b6-a056-65eddc9317b6' and lemma = 'Frage';

update public.vocabulary_entries
set
  example_translation = 'He likes playing football.',
  updated_at = now()
where id = '3bf940e8-1f88-412a-b72a-60521a08abbe' and lemma = 'Fußball';

update public.vocabulary_entries
set
  example_sentence = 'Mein Vater ist Koch.',
  example_translation = 'My father is a cook.',
  updated_at = now()
where id = '818000cd-f5a0-47f1-96a3-58747cd4a48d' and lemma = 'Koch';

update public.vocabulary_entries
set
  example_sentence = 'Meine Mutter kocht gut.',
  updated_at = now()
where id = '891f860e-8489-4109-aecd-b93f1289d66c' and lemma = 'kochen';

update public.vocabulary_entries
set
  example_translation = 'I love you.',
  updated_at = now()
where id = 'c7f842a0-02a3-4ac3-993e-8715b528e5dd' and lemma = 'lieben';

update public.vocabulary_entries
set
  example_translation = 'We are going to the cinema tomorrow.',
  updated_at = now()
where id = '9c0417a9-4039-4078-aff6-83c4fab5fc50' and lemma = 'morgen';

update public.vocabulary_entries
set
  example_translation = 'We have nothing to lose.',
  updated_at = now()
where id = '7f078125-4a59-4643-af31-8efea6639a6c' and lemma = 'nichts';

update public.vocabulary_entries
set
  translation = 'to match; to fit',
  example_translation = 'Which photo matches the text?',
  updated_at = now()
where id = 'bf932a96-64aa-4d8d-8167-6e1e2ee05929' and lemma = 'passen';

update public.vocabulary_entries
set
  example_translation = 'Oil floats on water.',
  updated_at = now()
where id = 'e5aaa0d8-7e0c-47ca-924f-f6f8c562941a' and lemma = 'schwimmen';

update public.vocabulary_entries
set
  example_translation = 'She dances beautifully.',
  updated_at = now()
where id = '59bd3d66-1d43-48f5-b62b-8a95451e2f19' and lemma = 'tanzen';

update public.vocabulary_entries
set
  example_translation = 'He waited a long time.',
  updated_at = now()
where id = 'bc3ee7b8-4f9d-4236-bf37-b0c204a7ed9e' and lemma = 'warten';

update public.vocabulary_entries
set
  example_sentence = 'Wir lernen Deutsch.',
  example_translation = 'We are learning German.',
  updated_at = now()
where id = 'b6a4ee4f-087a-4d3c-a9d3-ae59f320d4b6' and lemma = 'wir';

update public.vocabulary_entries
set
  translation = 'article',
  updated_at = now()
where id = 'c98f6ebd-50fe-42e4-8587-f4d8d852fc2d' and lemma = 'Artikel';

update public.vocabulary_entries
set
  plural = 'Nomen',
  translation = 'noun',
  updated_at = now()
where id = 'e849ab68-755a-48a3-8fb6-4549049699eb' and lemma = 'Nomen';

update public.vocabulary_entries
set
  meaning = 'personal',
  updated_at = now()
where id = 'd1dcbee5-e0e4-4a6f-bca4-5e28583b0450' and lemma = 'persönlich';

update public.vocabulary_entries
set
  meaning = 'side; page',
  translation = 'side; page',
  updated_at = now()
where id = 'eaf1528e-f535-4468-848e-a0bcabb4be9e' and lemma = 'Seite';

update public.vocabulary_entries
set
  translation = 'pencil; pen',
  example_translation = 'Here is a pen.',
  updated_at = now()
where id = '699bee3b-a768-4a49-bd39-cac7ce05ee07' and lemma = 'Stift';

update public.vocabulary_entries
set
  translation = 'great',
  updated_at = now()
where id = '6e9418f2-571e-4426-80ea-9818819b3e68' and lemma = 'toll';

update public.vocabulary_entries
set
  translation = 'from; by',
  updated_at = now()
where id = 'dc0dca3c-8ca4-4b48-90e0-ba81ef057ea2' and lemma = 'von';

update public.vocabulary_entries
set
  pos = 'adverb',
  translation = 'really',
  updated_at = now()
where id = 'cfee6dc9-a924-4ad1-8bba-81764cb079cb' and lemma = 'wirklich';

update public.vocabulary_entries
set
  translation = 'billion',
  updated_at = now()
where id = '384c0f28-d98c-4b98-8eb8-e76a0a333c45' and lemma = 'Milliarde';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '88590e56-2e9a-4a59-91e7-d386a49cf6e6' and lemma = 'einhundert';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'ae5b0c04-213d-48d8-957f-cd15f3d0619c' and lemma = 'eintausend';

update public.vocabulary_entries
set
  pos = 'preposition',
  updated_at = now()
where id = '2383faaa-1ce5-4b5d-9bcb-4436c6e0174a' and lemma = 'am';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'c166f025-840e-4b38-abd1-58f9793f4e0f' and lemma = 'meistens';

update public.vocabulary_entries
set
  lemma = 'kein',
  example_translation = 'We have no apples left.',
  updated_at = now()
where id = '93db0631-d56a-41ca-ac4d-d244be2f96ca' and lemma = 'kein, keine';

update public.vocabulary_entries
set
  example_translation = 'I work from 6 a.m. to 3 p.m.',
  updated_at = now()
where id = '84bbbdf4-ca49-4efa-acf2-73869c87af3e' and lemma = 'von … bis';

update public.vocabulary_entries
set
  lemma = 'zu dritt',
  pos = 'phrase',
  meaning = 'in groups of three',
  translation = 'in groups of three',
  updated_at = now()
where id = 'd4a11b17-8fa5-4130-b525-61a27fdea31f' and lemma = 'dritt';

update public.vocabulary_entries
set
  lemma = 'eigene',
  updated_at = now()
where id = '6a3eaf11-d8b9-425b-b7c1-c1704147a867' and lemma = 'eigene, eigener';

update public.vocabulary_entries
set
  lemma = 'jede',
  updated_at = now()
where id = '3776546f-d075-4852-9588-2f8aec3c08ec' and lemma = 'jede, jeder';

update public.vocabulary_entries
set
  lemma = 'viel',
  updated_at = now()
where id = '8c19cbdc-9796-496c-a106-b876ad5e0027' and lemma = 'viel, viele';

update public.vocabulary_entries
set
  lemma = 'weitere',
  example_sentence = 'Haben Sie weitere Fragen?',
  example_translation = 'Do you have further questions?',
  updated_at = now()
where id = '0dcc302b-0cb9-4704-be70-da0219b99be3' and lemma = 'weitere, weiterer';

update public.vocabulary_entries
set
  example_sentence = 'Mein Arm tut weh.',
  example_translation = 'My arm hurts.',
  updated_at = now()
where id = 'f0db125f-e09b-4f29-b0e1-6351de41d97c' and lemma = 'Arm';

update public.vocabulary_entries
set
  example_translation = 'Form three groups.',
  updated_at = now()
where id = '6d368af8-197b-4b4b-b7fc-aa7cfd7e8008' and lemma = 'bilden';

update public.vocabulary_entries
set
  example_sentence = 'Der Laden ist bis 20 Uhr offen.',
  example_translation = 'The shop is open until 8 p.m.',
  updated_at = now()
where id = '4c0d4cfa-ee13-470e-8f95-449cd7c82f3a' and lemma = 'bis';

update public.vocabulary_entries
set
  example_sentence = 'Der Fluss ist sehr breit.',
  example_translation = 'The river is very wide.',
  updated_at = now()
where id = '9ceb1cc3-4a1c-4ae2-a215-beed04bfc1ed' and lemma = 'breit';

update public.vocabulary_entries
set
  pos = 'adverb',
  example_sentence = 'Der Weg dauert circa zehn Minuten.',
  example_translation = 'The walk takes about ten minutes.',
  updated_at = now()
where id = 'cf05aae9-af67-4988-8403-98e7e8b1dbc3' and lemma = 'circa';

update public.vocabulary_entries
set
  example_sentence = 'Der Dirigent dirigiert das Orchester.',
  example_translation = 'The conductor conducts the orchestra.',
  updated_at = now()
where id = 'd28395f6-5e30-4426-82fd-74cf5ec1c7eb' and lemma = 'dirigieren';

update public.vocabulary_entries
set
  example_translation = 'Do you find sport interesting?',
  updated_at = now()
where id = 'bf77d621-4ee9-433f-9f18-e93e15ad51aa' and lemma = 'finden';

update public.vocabulary_entries
set
  example_translation = 'Roll the dice three times.',
  updated_at = now()
where id = 'ed632741-ed82-4978-b039-c5a4772b4f11' and lemma = 'Mal';

update public.vocabulary_entries
set
  example_translation = 'Is the sentence right or wrong?',
  updated_at = now()
where id = 'c12c3612-a4a4-4af3-97c7-590c6e85f0c4' and lemma = 'richtig';

update public.vocabulary_entries
set
  example_translation = 'And there is the hotel already.',
  updated_at = now()
where id = 'fe75c9de-2a47-4fbb-bcad-8d2888dc7e64' and lemma = 'schon';

update public.vocabulary_entries
set
  example_translation = 'Sille is beautiful.',
  updated_at = now()
where id = 'c4da7565-2700-4e6d-a52e-cc698ce66fd5' and lemma = 'schön';

update public.vocabulary_entries
set
  example_sentence = 'Er ist Solist.',
  example_translation = 'He is a soloist.',
  updated_at = now()
where id = 'd94a1ff8-442a-4709-90ca-ccd08c51f269' and lemma = 'Solist';

update public.vocabulary_entries
set
  translation = 'way; path',
  example_translation = 'Do you know the way to the airport?',
  updated_at = now()
where id = '621d9dc5-ab23-4678-b9ed-f3baca6d84c1' and lemma = 'Weg';

update public.vocabulary_entries
set
  meaning = 'to show; to point',
  translation = 'to show; to point',
  example_translation = 'Point to the picture.',
  updated_at = now()
where id = 'a9a7bc2c-9efc-4b5a-b9cb-1ca3a95dc71d' and lemma = 'zeigen';

update public.vocabulary_entries
set
  meaning = 'picture story; comic strip',
  translation = 'comic strip',
  example_translation = 'I found the comic strip very interesting.',
  updated_at = now()
where id = 'e79876c5-0244-4fd9-93d1-401a50903fd6' and lemma = 'Bildgeschichte';

update public.vocabulary_entries
set
  translation = 'audience',
  updated_at = now()
where id = '46f5ebc8-0596-40dd-8cd8-17a086b47a46' and lemma = 'Publikum';

update public.vocabulary_entries
set
  translation = 'world',
  updated_at = now()
where id = '4eea5b38-2354-4179-ab37-c3c4e5f3b4d6' and lemma = 'Welt';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'd249ded8-94a1-44ab-a599-839d4001d158' and lemma = 'da';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '0e65b73d-b310-482e-913c-99626cd59bb4' and lemma = 'geradeaus';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '94bd7650-16a6-41ad-b577-5ac5265efb40' and lemma = 'links';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '9d8b396f-9ca0-426c-a820-431917c0a3f7' and lemma = 'rechts';

update public.vocabulary_entries
set
  lemma = 'jetzt',
  article = null,
  pos = 'adverb',
  updated_at = now()
where id = 'c22cd6b5-95bf-4706-a525-560412249109' and lemma = 'Jetzt';

update public.vocabulary_entries
set
  pos = 'adjective',
  updated_at = now()
where id = 'ce394e53-70d7-4f39-9279-74bc2bf8018c' and lemma = 'lang';

update public.vocabulary_entries
set
  example_translation = 'The ships sail on the river.',
  updated_at = now()
where id = 'cb9918c4-271c-44d6-b07e-5503201cbbda' and lemma = 'dem';

update public.vocabulary_entries
set
  example_translation = 'Pia goes on foot.',
  updated_at = now()
where id = 'ecc95fbe-f1f6-494b-ab40-ab03f51f3351' and lemma = 'zu Fuß';

update public.vocabulary_entries
set
  lemma = 'diese',
  updated_at = now()
where id = '17ea801a-faf2-4f12-bceb-b8975e468da6' and lemma = 'diese, dieser';

update public.vocabulary_entries
set
  lemma = 'sein',
  updated_at = now()
where id = '33f55a4c-3131-4140-82bd-8951bbff2bc8' and lemma = 'sein, seine';
commit;
