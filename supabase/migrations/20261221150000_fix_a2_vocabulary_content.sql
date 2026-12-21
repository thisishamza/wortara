-- ============================================================================
-- Wortara — fix A2 vocabulary content (Netzwerk Neu A2, chapters 1-12)
-- ----------------------------------------------------------------------------
-- Fixes issues found in the review of the A2 entries: wrong or mismatched
-- examples and translations, meaning/translation conflicts, pos and article
-- hygiene, spelling mistakes, verb forms, plural hygiene, and missing
-- translations. Each update is keyed by the row id and guarded by the current
-- lemma, so a re-run is safe and unrelated rows are never touched.
-- ============================================================================

begin;

update public.vocabulary_entries
set
  example_sentence = 'Das Unternehmen hat 100 Mitarbeiter.',
  example_translation = 'The company has 100 employees.',
  updated_at = now()
where id = '00952b0c-a0de-47a6-9071-31e30d31ad6f' and lemma = 'Unternehmen';

update public.vocabulary_entries
set
  example_sentence = 'Sie bauen ein neues Haus.',
  example_translation = 'They are building a new house.',
  updated_at = now()
where id = '00e72dda-f353-4288-a0f0-abe036d1f3e6' and lemma = 'bauen';

update public.vocabulary_entries
set
  translation = 'childhood',
  updated_at = now()
where id = '01301d9d-8b5c-498e-a4c1-68d444e11a15' and lemma = 'Kindheit';

update public.vocabulary_entries
set
  translation = 'sense',
  updated_at = now()
where id = '0151570f-7349-47ef-b1e6-9fce606d5258' and lemma = 'Sinn';

update public.vocabulary_entries
set
  translation = 'from...to',
  updated_at = now()
where id = '01feecbd-cd84-428a-b815-185a82357c51' and lemma = 'von ... zu';

update public.vocabulary_entries
set
  translation = 'monthly ticket',
  updated_at = now()
where id = '02e647c0-0c3b-47b1-aa0e-c03d17fe3a8c' and lemma = 'Monatskarte';

update public.vocabulary_entries
set
  translation = 'direction',
  updated_at = now()
where id = '038b07f9-b24c-41ba-990e-4025cf36a7d9' and lemma = 'Richtung';

update public.vocabulary_entries
set
  translation = 'referee',
  updated_at = now()
where id = '03b81a3b-73da-4414-ae2e-1646234167c9' and lemma = 'Schiedsrichterin';

update public.vocabulary_entries
set
  translation = 'motivation',
  updated_at = now()
where id = '03e1163d-ab81-4a9e-a36e-0f1db1212cc2' and lemma = 'Motivation';

update public.vocabulary_entries
set
  translation = 'on each other; one another',
  updated_at = now()
where id = '042be8f7-b3e6-4154-ba6e-c1b2deb914e0' and lemma = 'aufeinander';

update public.vocabulary_entries
set
  translation = 'to be surprised',
  updated_at = now()
where id = '0444c028-e935-42c6-a537-bde9791c7e17' and lemma = 'überrascht sein';

update public.vocabulary_entries
set
  translation = 'England',
  updated_at = now()
where id = '05e974ea-7d03-4265-8435-526408e81284' and lemma = 'England';

update public.vocabulary_entries
set
  translation = 'advice',
  updated_at = now()
where id = '06600581-2011-4785-b41e-94687c5e88e9' and lemma = 'Rat';

update public.vocabulary_entries
set
  translation = 'web address',
  updated_at = now()
where id = '0661339f-547a-4cea-b62a-796ecfdbefe5' and lemma = 'Web-Adresse';

update public.vocabulary_entries
set
  translation = 'some',
  example_sentence = 'Manche Leute mögen keinen Kaffee.',
  example_translation = 'Some people don''t like coffee.',
  updated_at = now()
where id = '07a5cbeb-762c-4812-9c26-88f53e19f01b' and lemma = 'manche';

update public.vocabulary_entries
set
  translation = 'smartwatch',
  updated_at = now()
where id = '07ea9bc9-5319-4687-9aac-1ab122033351' and lemma = 'Smartwatch';

update public.vocabulary_entries
set
  translation = 'society',
  updated_at = now()
where id = '0953f0a9-a012-44eb-a275-b5aa3984a857' and lemma = 'Gesellschaft';

update public.vocabulary_entries
set
  translation = 'optician',
  updated_at = now()
where id = '0a6f2235-191f-49ab-8dd0-a363cafd7f02' and lemma = 'Augenoptikerin';

update public.vocabulary_entries
set
  translation = 'flexitime',
  updated_at = now()
where id = '0ad0e07a-a7b6-441d-ab8f-4a55953b6c73' and lemma = 'Gleitzeit';

update public.vocabulary_entries
set
  example_sentence = 'Sie arbeitet in Vollzeit.',
  example_translation = 'She works full-time.',
  updated_at = now()
where id = '0ad5e32a-5448-4b98-8f62-c859d319f77e' and lemma = 'Vollzeit';

update public.vocabulary_entries
set
  translation = 'comedy',
  updated_at = now()
where id = '0af56b18-d5fb-43b2-a91e-a06603e4c7f7' and lemma = 'Komödie';

update public.vocabulary_entries
set
  translation = 'useful',
  updated_at = now()
where id = '0b8b20f0-57ff-4184-b077-cc2a88402e06' and lemma = 'nützlich';

update public.vocabulary_entries
set
  translation = 'spicy',
  updated_at = now()
where id = '0bc828b5-2c8e-4c7e-a125-bbf99c20e31d' and lemma = 'scharf';

update public.vocabulary_entries
set
  translation = 'school platform',
  updated_at = now()
where id = '0c3017ee-1549-41cc-ab3e-3ff1698a9726' and lemma = 'Schulplattform';

update public.vocabulary_entries
set
  translation = 'coast',
  updated_at = now()
where id = '0c6b9599-1afc-4a41-9ae0-8cb5a367327d' and lemma = 'Küste';

update public.vocabulary_entries
set
  translation = 'subject',
  updated_at = now()
where id = '0cc22a76-6bd4-4449-9319-85231c100e45' and lemma = 'Schulfach';

update public.vocabulary_entries
set
  translation = 'photocopier',
  example_sentence = 'Der Kopierer ist kaputt.',
  example_translation = 'The photocopier is broken.',
  updated_at = now()
where id = '0d9eb8c9-673c-431d-867d-e6319cef924d' and lemma = 'Kopierer';

update public.vocabulary_entries
set
  translation = 'children''s compartment',
  example_sentence = 'Das Kinderabteil ist am Ende des Zuges.',
  example_translation = 'The children''s compartment is at the end of the train.',
  updated_at = now()
where id = '0dd1a044-c726-4d4b-b69d-6b3f8a9b82d8' and lemma = 'Kinderabteil';

update public.vocabulary_entries
set
  meaning = 'can; to be able to',
  translation = 'can; to be able to',
  example_sentence = 'Kannst du mir bitte helfen?',
  example_translation = 'Can you please help me?',
  verb_forms = '[{"form":"können","meaning":"can; to be able to"},{"form":"kann","meaning":"present: ich"},{"form":"kannst","meaning":"present: du"},{"form":"kann","meaning":"present: er/sie/es"},{"form":"konnte","meaning":"past: ich"},{"form":"gekonnt","meaning":"past participle"},{"form":"—","meaning":"imperative singular"},{"form":"—","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '0dda2f04-29fe-4065-8ecf-331c5028a2e7' and lemma = 'können';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"abschließen","meaning":"to complete; to finish"},{"form":"schließe ab","meaning":"present: ich"},{"form":"schließt ab","meaning":"present: du"},{"form":"schließt ab","meaning":"present: er/sie/es"},{"form":"schloss ab","meaning":"past: ich"},{"form":"abgeschlossen","meaning":"past participle"},{"form":"schließ ab","meaning":"imperative singular"},{"form":"schließt ab","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '0ec9c753-f19a-435e-9c2f-7e089f17c5fd' and lemma = 'abschließen';

update public.vocabulary_entries
set
  translation = 'farm holiday',
  updated_at = now()
where id = '0f292625-26e4-4969-9e9f-26f6e0458243' and lemma = 'Bauernhofurlaub';

update public.vocabulary_entries
set
  translation = 'meeting',
  updated_at = now()
where id = '0f4d5e0f-0377-4164-9400-945314f71f16' and lemma = 'Meeting';

update public.vocabulary_entries
set
  translation = 'vocabulary test',
  updated_at = now()
where id = '0fb95b65-9da8-4809-9423-99531724b262' and lemma = 'Vokabeltest';

update public.vocabulary_entries
set
  translation = 'responsibility',
  updated_at = now()
where id = '1034e847-df66-4a95-8b3f-7fcefb10d76a' and lemma = 'Verantwortung';

update public.vocabulary_entries
set
  translation = 'from...to',
  updated_at = now()
where id = '103f7f44-8dc8-4941-89e4-7486e7b10175' and lemma = 'von ... nach';

update public.vocabulary_entries
set
  meaning = 'granddaughter',
  translation = 'granddaughter',
  updated_at = now()
where id = '1193661c-95aa-4765-9bc3-3e7414526860' and lemma = 'Enkelin';

update public.vocabulary_entries
set
  translation = 'career advancement opportunity',
  updated_at = now()
where id = '122cb97e-90ac-4bf1-b6a8-6ab9b12d257b' and lemma = 'Aufstiegschance';

update public.vocabulary_entries
set
  meaning = 'to breathe',
  translation = 'to breathe',
  verb_forms = '[{"form":"atmen","meaning":"to breathe"},{"form":"atme","meaning":"present: ich"},{"form":"atmest","meaning":"present: du"},{"form":"atmet","meaning":"present: er/sie/es"},{"form":"atmete","meaning":"past: ich"},{"form":"geatmet","meaning":"past participle"},{"form":"atme","meaning":"imperative singular"},{"form":"atmet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '124301b4-2a50-441e-9d4b-9b94023bd635' and lemma = 'atmen';

update public.vocabulary_entries
set
  example_sentence = 'Im Rückblick war es eine gute Zeit.',
  example_translation = 'In retrospect, it was a good time.',
  updated_at = now()
where id = '12743b8f-f4f5-49c2-8c36-dc7eb0885eac' and lemma = 'Rückblick';

update public.vocabulary_entries
set
  translation = 'so',
  updated_at = now()
where id = '12b822a3-13bb-4875-bf14-0334654ea3eb' and lemma = 'also';

update public.vocabulary_entries
set
  translation = 'ice hockey',
  updated_at = now()
where id = '13031926-836e-4375-bed2-9b8b3e412406' and lemma = 'Eishockey';

update public.vocabulary_entries
set
  meaning = 'final; finale',
  translation = 'final; finale',
  example_sentence = 'Wer gewinnt das Finale?',
  example_translation = 'Who will win the final?',
  updated_at = now()
where id = '133d1146-36f1-4308-b9a1-65fb7b98b963' and lemma = 'Finale';

update public.vocabulary_entries
set
  translation = 'disappointment',
  updated_at = now()
where id = '13e5bc16-0b9e-4454-9694-4ebcf91a0380' and lemma = 'Enttäuschung';

update public.vocabulary_entries
set
  translation = 'digital',
  updated_at = now()
where id = '14055708-a10b-42f4-a91a-8966528e4c72' and lemma = 'digital';

update public.vocabulary_entries
set
  translation = 'against it',
  updated_at = now()
where id = '140f9601-e949-4327-a21e-354354fa7f5c' and lemma = 'dagegen';

update public.vocabulary_entries
set
  plural = null,
  updated_at = now()
where id = '147b5499-be29-472b-9b57-dc6fcfd4096b' and lemma = 'Homeoffice';

update public.vocabulary_entries
set
  translation = 'subjunctive II',
  updated_at = now()
where id = '147c8b5b-d17c-4d8e-9a89-236b4a3da3ef' and lemma = 'Konjunktiv II';

update public.vocabulary_entries
set
  translation = 'referee',
  updated_at = now()
where id = '14e47ba5-8e70-4cc5-a827-200f284936f2' and lemma = 'Schiedsrichter';

update public.vocabulary_entries
set
  translation = 'pensioner',
  updated_at = now()
where id = '150bbbf6-6c0d-4f17-a90a-86fe44420c4e' and lemma = 'Rentnerin';

update public.vocabulary_entries
set
  meaning = 'to cheer on; to fire',
  translation = 'to cheer on; to fire',
  updated_at = now()
where id = '1627fdf0-485b-4288-aa33-44b76736a57d' and lemma = 'feuern';

update public.vocabulary_entries
set
  translation = 'management assistant in hotel and hospitality',
  updated_at = now()
where id = '176f9477-3e2c-42af-95e2-e60b56339b65' and lemma = 'Hotelkauffrau';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"packen","meaning":"to pack"},{"form":"packe","meaning":"present: ich"},{"form":"packst","meaning":"present: du"},{"form":"packt","meaning":"present: er/sie/es"},{"form":"packte","meaning":"past: ich"},{"form":"gepackt","meaning":"past participle"},{"form":"pack","meaning":"imperative singular"},{"form":"packt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '1816a7e4-8c21-4c87-ad53-30a366d40fe1' and lemma = 'packen';

update public.vocabulary_entries
set
  meaning = 'fluent',
  translation = 'fluent',
  updated_at = now()
where id = '1827c4b3-c12d-43b1-8c19-0a14d12f12ea' and lemma = 'fließend';

update public.vocabulary_entries
set
  translation = 'unemployed person',
  example_sentence = 'Der Arbeitslose sucht eine neue Stelle.',
  example_translation = 'The unemployed man is looking for a new job.',
  updated_at = now()
where id = '18eba30a-57e5-41f4-aadd-636e6480499c' and lemma = 'Arbeitslose';

update public.vocabulary_entries
set
  translation = 'vocational school',
  updated_at = now()
where id = '18f7b5d2-72e9-457b-a4a0-8a9918e653fd' and lemma = 'Berufsschule';

update public.vocabulary_entries
set
  translation = 'e-book',
  updated_at = now()
where id = '190c74ab-240b-4f07-92b5-1fd8c492f101' and lemma = 'E-Book';

update public.vocabulary_entries
set
  translation = 'higher secondary vocational school',
  updated_at = now()
where id = '1a9e99df-66e4-4358-b7b5-072b0618018e' and lemma = 'Fachoberschule';

update public.vocabulary_entries
set
  translation = 'secondary modern school graduation',
  updated_at = now()
where id = '1afa93c9-7dc7-4803-8f90-f378b16354d5' and lemma = 'Realschulabschluss';

update public.vocabulary_entries
set
  translation = 'joke',
  updated_at = now()
where id = '1afca5df-2209-4105-b384-6758300b433f' and lemma = 'Witz';

update public.vocabulary_entries
set
  translation = 'intern',
  updated_at = now()
where id = '1b8da747-5d30-4572-a4e9-cb2b344533aa' and lemma = 'Praktikantin';

update public.vocabulary_entries
set
  translation = 'terrible',
  updated_at = now()
where id = '1c44edd7-c9b2-4dd0-aec1-1cd966eea47f' and lemma = 'furchtbar';

update public.vocabulary_entries
set
  translation = 'energy',
  updated_at = now()
where id = '1caeb869-8f4a-4605-b632-4c0d095e3101' and lemma = 'Energie';

update public.vocabulary_entries
set
  translation = 'gardener',
  updated_at = now()
where id = '1cca53f3-2ea7-47c9-b0ec-e4114a7034c5' and lemma = 'Gärtnerin';

update public.vocabulary_entries
set
  example_translation = 'I am very good at maths.',
  updated_at = now()
where id = '1d5e2ebb-eb0d-44cb-9c0e-50642ffa779c' and lemma = 'Mathe';

update public.vocabulary_entries
set
  translation = 'proud',
  updated_at = now()
where id = '1db9a5d5-810f-47b2-b90d-77b82e50610c' and lemma = 'stolz';

update public.vocabulary_entries
set
  translation = 'tablet',
  updated_at = now()
where id = '1ed2c60d-1820-45da-ae7a-c5b86890436b' and lemma = 'Tablet';

update public.vocabulary_entries
set
  translation = 'unemployment',
  updated_at = now()
where id = '1eded6c7-89db-449f-a3c8-22990ca33ced' and lemma = 'Arbeitslosigkeit';

update public.vocabulary_entries
set
  translation = 'comparison',
  updated_at = now()
where id = '1fe0a558-9d00-464b-bf47-4c73ab785016' and lemma = 'Vergleich';

update public.vocabulary_entries
set
  translation = 'goalkeeper',
  updated_at = now()
where id = '1fe8750f-4c0c-49e5-980e-21bd6ad9cdc6' and lemma = 'Torwartin';

update public.vocabulary_entries
set
  translation = 'difference',
  updated_at = now()
where id = '20417421-321f-4ce8-a752-ba2d6c4324c7' and lemma = 'Unterschied';

update public.vocabulary_entries
set
  translation = 'endurance sport',
  updated_at = now()
where id = '20966a7f-64f3-4e66-8874-d7f760516094' and lemma = 'Ausdauer-Sport';

update public.vocabulary_entries
set
  example_sentence = 'Ich mag klassische Musik.',
  example_translation = 'I like classical music.',
  updated_at = now()
where id = '20a0f3f1-bf6b-4444-8c40-1395917a242e' and lemma = 'klassisch';

update public.vocabulary_entries
set
  translation = 'gardener',
  updated_at = now()
where id = '22d3bc6c-0cb0-48c2-8721-879f6d94cb76' and lemma = 'Gärtner';

update public.vocabulary_entries
set
  plural = null,
  translation = 'stress',
  example_sentence = 'Ich habe viel Stress.',
  example_translation = 'I have a lot of stress.',
  updated_at = now()
where id = '23054053-2375-421e-b67c-1cd181373490' and lemma = 'Stress';

update public.vocabulary_entries
set
  translation = 'because',
  updated_at = now()
where id = '23464642-2aac-43c3-b22e-88ccd6c3385e' and lemma = 'weil';

update public.vocabulary_entries
set
  translation = 'wall',
  updated_at = now()
where id = '236894ce-b319-41c6-836b-988cd6576d9d' and lemma = 'Wand';

update public.vocabulary_entries
set
  translation = 'grammar exercise',
  updated_at = now()
where id = '23a5807f-ba14-4df1-9844-82953dd10309' and lemma = 'Grammatikaufgabe';

update public.vocabulary_entries
set
  translation = 'working conditions',
  updated_at = now()
where id = '23ad17a4-0df3-4e5c-8703-387a4e3075df' and lemma = 'Arbeitsbedingungen';

update public.vocabulary_entries
set
  translation = 'drawer',
  updated_at = now()
where id = '23ef960d-3351-4670-a541-12c2ce5cb6b8' and lemma = 'Schublade';

update public.vocabulary_entries
set
  translation = 'diesel',
  updated_at = now()
where id = '24157c52-f3f9-494a-8602-724994405cbb' and lemma = 'Diesel';

update public.vocabulary_entries
set
  translation = 'recommendation',
  updated_at = now()
where id = '24bf494e-5eb6-41e9-8e8b-467b46c6a371' and lemma = 'Empfehlung';

update public.vocabulary_entries
set
  example_translation = 'I don''t want to waste any time.',
  updated_at = now()
where id = '25ad4d8b-bf09-4bfe-b559-e40f41d42f6c' and lemma = 'verlieren';

update public.vocabulary_entries
set
  translation = 'silence',
  updated_at = now()
where id = '25cf44f9-f1d1-4deb-8c78-37ac7db841a0' and lemma = 'Ruhe';

update public.vocabulary_entries
set
  translation = 'near',
  updated_at = now()
where id = '268ce823-065b-4e01-b5b1-8458c8324b8a' and lemma = 'nah';

update public.vocabulary_entries
set
  translation = 'as',
  updated_at = now()
where id = '26c5837f-a736-4788-ae97-a82d24e60c17' and lemma = 'wie';

update public.vocabulary_entries
set
  translation = 'interrogative clause',
  updated_at = now()
where id = '27076520-fcaf-4d8b-bfa6-fd32049e55ca' and lemma = 'Fragesatz';

update public.vocabulary_entries
set
  translation = 'angry',
  updated_at = now()
where id = '2743f0e1-a570-48e4-a16b-15f3747f99ec' and lemma = 'wütend';

update public.vocabulary_entries
set
  meaning = 'toilet; WC',
  translation = 'toilet; WC',
  updated_at = now()
where id = '27c04012-fa72-42d1-95d5-7381e63386ce' and lemma = 'WC';

update public.vocabulary_entries
set
  meaning = 'to do a casual job',
  translation = 'to do a casual job',
  verb_forms = '[{"form":"jobben","meaning":"to do a casual job"},{"form":"jobbe","meaning":"present: ich"},{"form":"jobbst","meaning":"present: du"},{"form":"jobbt","meaning":"present: er/sie/es"},{"form":"jobbte","meaning":"past: ich"},{"form":"gejobbt","meaning":"past participle"},{"form":"jobb","meaning":"imperative singular"},{"form":"jobbt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '27d73702-f876-4890-a2e8-3518d19f0310' and lemma = 'jobben';

update public.vocabulary_entries
set
  translation = 'job advertisement',
  updated_at = now()
where id = '27f281a7-1896-4b7b-af59-de84ea667ea9' and lemma = 'Stellenanzeige';

update public.vocabulary_entries
set
  translation = 'housing project',
  updated_at = now()
where id = '28203fc7-366b-4aaa-98ee-e1e70c48a1a2' and lemma = 'Wohnprojekt';

update public.vocabulary_entries
set
  translation = 'link',
  updated_at = now()
where id = '282133da-162b-4c03-9123-8435e5ea0ce2' and lemma = 'Link';

update public.vocabulary_entries
set
  translation = 'password',
  updated_at = now()
where id = '2852a731-4f5f-4ee1-8d2b-4b130d4d6f27' and lemma = 'Passwort';

update public.vocabulary_entries
set
  meaning = 'voluntary',
  translation = 'voluntary',
  updated_at = now()
where id = '286eed23-9741-4f37-9ff5-1f211efab9d6' and lemma = 'freiwillig';

update public.vocabulary_entries
set
  translation = 'satnav',
  updated_at = now()
where id = '28a7ddc8-e623-46d1-b4f4-ca69be05a32a' and lemma = 'Navi';

update public.vocabulary_entries
set
  translation = 'kindly',
  updated_at = now()
where id = '28e1a6f6-212f-442c-a7c3-f02be2b21aff' and lemma = 'netterweise';

update public.vocabulary_entries
set
  translation = 'below',
  example_sentence = 'Unten ist die Küche.',
  example_translation = 'The kitchen is downstairs.',
  updated_at = now()
where id = '29839129-a7f8-458a-9d9f-7776352b82cc' and lemma = 'unten';

update public.vocabulary_entries
set
  translation = 'holiday destination',
  updated_at = now()
where id = '29c1baa2-5335-4e0b-b0ae-a11baa4d2f23' and lemma = 'Urlaubsziel';

update public.vocabulary_entries
set
  example_translation = 'What''s going on there?',
  updated_at = now()
where id = '2ab6a0e2-8f7f-41c6-a362-aaf2f351c3a8' and lemma = 'los';

update public.vocabulary_entries
set
  translation = 'basket',
  updated_at = now()
where id = '2ac4a030-b6ba-440d-a453-584294037cb1' and lemma = 'Korb';

update public.vocabulary_entries
set
  translation = 'autobiography',
  updated_at = now()
where id = '2b11252b-b87f-4533-a31c-eb96a91fcd50' and lemma = 'Autobiografie';

update public.vocabulary_entries
set
  translation = 'sport',
  updated_at = now()
where id = '2b778650-46f9-4576-a36f-878a0722b352' and lemma = 'Sportart';

update public.vocabulary_entries
set
  translation = 'real',
  updated_at = now()
where id = '2bfbe399-cbc2-4199-be8f-6876dfc6c0df' and lemma = 'real';

update public.vocabulary_entries
set
  translation = 'management assistant in hotel and hospitality',
  updated_at = now()
where id = '2c2f27a1-f1c9-4608-929f-7496c70349e6' and lemma = 'Hotelkaufmann';

update public.vocabulary_entries
set
  plural = null,
  translation = 'environment',
  updated_at = now()
where id = '2c5ee3d7-905b-492f-ba69-e04cfe0ea806' and lemma = 'Umwelt';

update public.vocabulary_entries
set
  meaning = 'to subscribe',
  translation = 'to subscribe',
  updated_at = now()
where id = '2d6d2141-d646-43fd-8e0b-49736452fb2c' and lemma = 'abonnieren';

update public.vocabulary_entries
set
  translation = 'insurance',
  updated_at = now()
where id = '2e27a6b0-3408-466d-942d-16df4419f0fa' and lemma = 'Versicherung';

update public.vocabulary_entries
set
  example_sentence = 'Ich blogge über meine Reisen.',
  example_translation = 'I blog about my travels.',
  updated_at = now()
where id = '2e6f1835-7b82-42c5-bdfe-6a28007ed809' and lemma = 'bloggen';

update public.vocabulary_entries
set
  translation = 'bestseller',
  updated_at = now()
where id = '2e6fba1f-2f9b-4d88-876b-4911c5b4f531' and lemma = 'Bestseller';

update public.vocabulary_entries
set
  plural = null,
  translation = 'medicine',
  updated_at = now()
where id = '2e9e3fb7-4a45-4ef1-9f35-03bd5bbb37cb' and lemma = 'Medizin';

update public.vocabulary_entries
set
  translation = 'in the middle',
  updated_at = now()
where id = '2ed6fa31-3a81-4ed3-a918-02972f8c7d62' and lemma = 'mitten';

update public.vocabulary_entries
set
  translation = 'curtain',
  updated_at = now()
where id = '2f805aaf-0834-4cd3-b471-7d254ed76069' and lemma = 'Vorhang';

update public.vocabulary_entries
set
  meaning = 'to beat; to hit',
  translation = 'to beat; to hit',
  example_sentence = 'Der Junge schlägt den Ball.',
  example_translation = 'The boy hits the ball.',
  verb_forms = '[{"form":"schlagen","meaning":"to beat; to hit"},{"form":"schlage","meaning":"present: ich"},{"form":"schlägst","meaning":"present: du"},{"form":"schlägt","meaning":"present: er/sie/es"},{"form":"schlug","meaning":"past: ich"},{"form":"geschlagen","meaning":"past participle"},{"form":"schlag","meaning":"imperative singular"},{"form":"schlagt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '3008a272-a4d8-4b20-b9da-4f68d56cfd3f' and lemma = 'schlagen';

update public.vocabulary_entries
set
  translation = 'phone call',
  updated_at = now()
where id = '307030c4-b683-4712-8c33-3425ad513293' and lemma = 'Anruf';

update public.vocabulary_entries
set
  meaning = 'furnishing; furnishings',
  translation = 'furnishing; furnishings',
  example_sentence = 'Die Küche hat eine moderne Einrichtung.',
  example_translation = 'The kitchen has modern furnishings.',
  updated_at = now()
where id = '30a5b855-46fb-47a7-9417-09112ece9fcd' and lemma = 'Einrichtung';

update public.vocabulary_entries
set
  translation = 'foreign language',
  updated_at = now()
where id = '30b2a79e-c8ab-4fec-9e8c-1ce969416b76' and lemma = 'Fremdsprache';

update public.vocabulary_entries
set
  translation = 'apprentice',
  updated_at = now()
where id = '30dafc3b-319f-4e0c-ab3a-0288c46e08af' and lemma = 'Auszubildende';

update public.vocabulary_entries
set
  translation = 'data',
  updated_at = now()
where id = '30f62e87-b80c-4039-a78e-8769439d6afd' and lemma = 'Daten';

update public.vocabulary_entries
set
  translation = 'crime novel',
  updated_at = now()
where id = '310a740a-8af6-4c3e-be86-162487d917fe' and lemma = 'Krimi';

update public.vocabulary_entries
set
  translation = 'animal',
  updated_at = now()
where id = '315acf11-2b8d-4f5c-87ea-dd38bd33509a' and lemma = 'Tier';

update public.vocabulary_entries
set
  translation = 'plant',
  updated_at = now()
where id = '31b783af-1097-4c71-ae0d-ac38011a90f7' and lemma = 'Pflanze';

update public.vocabulary_entries
set
  translation = 'class',
  updated_at = now()
where id = '320e2c9e-4fff-4e62-ae3b-c4e625428bcd' and lemma = 'Klasse';

update public.vocabulary_entries
set
  translation = 'New Year''s Day',
  updated_at = now()
where id = '32756b6b-ee78-4fed-adcf-e0ccc1f8cdf6' and lemma = 'Neujahr';

update public.vocabulary_entries
set
  translation = 'talent',
  updated_at = now()
where id = '32916a49-7b40-482c-b494-456d7a512cd1' and lemma = 'Talent';

update public.vocabulary_entries
set
  translation = 'craftswoman',
  updated_at = now()
where id = '33a12c31-744e-46a7-a147-4c257a22f071' and lemma = 'Handwerkerin';

update public.vocabulary_entries
set
  translation = 'secondary school',
  example_translation = 'Maria went to a secondary modern school, Tom to a grammar school.',
  updated_at = now()
where id = '33baa277-6b9e-495b-bd6d-d763ac93b779' and lemma = 'Hauptschule';

update public.vocabulary_entries
set
  translation = 'than',
  updated_at = now()
where id = '33c0a5d1-fa2a-4406-9fbc-24f53f9ee90e' and lemma = 'als';

update public.vocabulary_entries
set
  translation = 'joy',
  updated_at = now()
where id = '33c3ac0d-93fe-4ad0-aca8-c47fb792aaa2' and lemma = 'Freude';

update public.vocabulary_entries
set
  meaning = 'to receive; to welcome',
  translation = 'to receive; to welcome',
  verb_forms = '[{"form":"empfangen","meaning":"to receive; to welcome"},{"form":"empfange","meaning":"present: ich"},{"form":"empfängst","meaning":"present: du"},{"form":"empfängt","meaning":"present: er/sie/es"},{"form":"empfing","meaning":"past: ich"},{"form":"empfangen","meaning":"past participle"},{"form":"empfange","meaning":"imperative singular"},{"form":"empfangt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '33c70e06-505b-464c-a569-3c0c3d23cd97' and lemma = 'empfangen';

update public.vocabulary_entries
set
  translation = 'history',
  updated_at = now()
where id = '33cbf339-c41c-4f78-b9fb-575f6df4ad93' and lemma = 'Geschichte';

update public.vocabulary_entries
set
  translation = 'apartment door',
  updated_at = now()
where id = '34f9a355-9fc1-42a5-84b2-40d3ee30cedf' and lemma = 'Wohnungstür';

update public.vocabulary_entries
set
  translation = 'gone',
  updated_at = now()
where id = '35dc1de1-7d17-4436-a761-c84bc9e2877e' and lemma = 'weg';

update public.vocabulary_entries
set
  translation = 'robot',
  updated_at = now()
where id = '3679a3f8-d52e-45b3-8f4a-49ce2c10ae34' and lemma = 'Roboter';

update public.vocabulary_entries
set
  translation = 'impatient',
  updated_at = now()
where id = '37be9e4e-88a2-41d2-8939-e8c41fcec68b' and lemma = 'ungeduldig';

update public.vocabulary_entries
set
  translation = 'wheelchair',
  updated_at = now()
where id = '3806400e-c8ac-442c-928c-cab31b4a0dfd' and lemma = 'Rollstuhl';

update public.vocabulary_entries
set
  translation = 'grandchild',
  updated_at = now()
where id = '394fa6a6-e619-4100-95df-001470f1105b' and lemma = 'Enkel';

update public.vocabulary_entries
set
  translation = 'environmental protection',
  updated_at = now()
where id = '399a02f8-cb87-4b82-b283-291ac445093e' and lemma = 'Umweltschutz';

update public.vocabulary_entries
set
  translation = 'visit to the cinema',
  updated_at = now()
where id = '3b163433-9fe2-4552-b95f-c708b496ae1f' and lemma = 'Kinobesuch';

update public.vocabulary_entries
set
  translation = 'class time',
  example_translation = 'Our class time starts at eight o''clock.',
  updated_at = now()
where id = '3b47b06c-1e97-4a90-aa6f-78ab8ae5cece' and lemma = 'Unterrichtszeit';

update public.vocabulary_entries
set
  translation = 'delivery',
  updated_at = now()
where id = '3c3f16ee-2649-4c51-aeaa-35feee97556e' and lemma = 'Lieferung';

update public.vocabulary_entries
set
  lemma = 'Süden',
  article = 'der',
  meaning = 'south',
  translation = 'south',
  example_sentence = 'Wir fahren in den Süden.',
  example_translation = 'We are going to the south.',
  updated_at = now()
where id = '3c4364d7-5928-407b-aa58-13d53f190c50' and lemma = 'Süd';

update public.vocabulary_entries
set
  translation = 'self-employed person',
  example_sentence = 'Der Selbstständige arbeitet von zu Hause.',
  example_translation = 'The self-employed man works from home.',
  updated_at = now()
where id = '3ca4d752-554a-459f-81a9-39f475a2bc2f' and lemma = 'Selbstständige';

update public.vocabulary_entries
set
  translation = 'bitter',
  updated_at = now()
where id = '3d5fe270-36c6-4746-868a-093f1242dc3c' and lemma = 'bitter';

update public.vocabulary_entries
set
  verb_forms = null,
  updated_at = now()
where id = '3dc9138f-3042-4251-aca4-fe64ab002b83' and lemma = 'Lernen';

update public.vocabulary_entries
set
  translation = 'state',
  updated_at = now()
where id = '3e58135a-ac6c-4919-85ee-4ea8de4d8d8e' and lemma = 'Bundesland';

update public.vocabulary_entries
set
  meaning = 'reported speech; rendition',
  translation = 'reported speech; rendition',
  updated_at = now()
where id = '3e716b83-22ae-4c43-82ca-22c765bae922' and lemma = 'Redewiedergabe';

update public.vocabulary_entries
set
  translation = 'to practise',
  verb_forms = '[{"form":"üben","meaning":"to practise"},{"form":"übe","meaning":"present: ich"},{"form":"übst","meaning":"present: du"},{"form":"übt","meaning":"present: er/sie/es"},{"form":"übte","meaning":"past: ich"},{"form":"geübt","meaning":"past participle"},{"form":"üb","meaning":"imperative singular"},{"form":"übt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '3f091672-41e0-4009-873a-54bf2c188bc4' and lemma = 'üben';

update public.vocabulary_entries
set
  meaning = 'contribution; post',
  translation = 'contribution; post',
  example_sentence = 'Danke für deinen Beitrag.',
  example_translation = 'Thank you for your contribution.',
  updated_at = now()
where id = '3f6bab52-36e3-466a-b373-407c1d835e89' and lemma = 'Beitrag';

update public.vocabulary_entries
set
  meaning = 'learning experience',
  translation = 'learning experience',
  updated_at = now()
where id = '3fabf89d-53a8-4377-b3b2-4f5569a3ff08' and lemma = 'Lernerfahrung';

update public.vocabulary_entries
set
  plural = null,
  translation = 'geography',
  updated_at = now()
where id = '413caf53-03dc-4a83-b5c7-07897932eec7' and lemma = 'Geografie';

update public.vocabulary_entries
set
  translation = 'degree; graduation',
  updated_at = now()
where id = '41489ba4-cb83-4f8e-b55c-aa2a83fab568' and lemma = 'Abschluss';

update public.vocabulary_entries
set
  translation = 'novel',
  updated_at = now()
where id = '4185d45f-a2c7-4ed3-85e3-3769bc031740' and lemma = 'Roman';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"besuchen","meaning":"to attend; to visit"},{"form":"besuche","meaning":"present: ich"},{"form":"besuchst","meaning":"present: du"},{"form":"besucht","meaning":"present: er/sie/es"},{"form":"besuchte","meaning":"past: ich"},{"form":"besucht","meaning":"past participle"},{"form":"besuch","meaning":"imperative singular"},{"form":"besucht","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '42307d63-97ef-4805-9c05-8f0a4f7fd24a' and lemma = 'besuchen';

update public.vocabulary_entries
set
  translation = 'relaxation',
  updated_at = now()
where id = '4273b502-3b52-417b-a213-f7c8b63d2e35' and lemma = 'Entspannung';

update public.vocabulary_entries
set
  translation = 'mirror',
  updated_at = now()
where id = '42bc88f0-b833-4de6-b1b0-db5061957b1b' and lemma = 'Spiegel';

update public.vocabulary_entries
set
  translation = 'detail',
  updated_at = now()
where id = '433cb620-3e8d-4118-9ae3-3bd11dc8353c' and lemma = 'Detail';

update public.vocabulary_entries
set
  translation = 'subjunctive',
  updated_at = now()
where id = '4364898a-c3b1-448a-a0e8-b5c8ec53e003' and lemma = 'Konjunktiv';

update public.vocabulary_entries
set
  translation = 'traditional',
  updated_at = now()
where id = '43b306af-5622-4e5b-9888-5ef51f267a3a' and lemma = 'traditionell';

update public.vocabulary_entries
set
  translation = 'holiday job',
  updated_at = now()
where id = '441eda58-cdd2-4ff8-8b2e-b0bc3bc7c07b' and lemma = 'Ferienjob';

update public.vocabulary_entries
set
  meaning = 'to edit; to handle',
  translation = 'to edit; to handle',
  updated_at = now()
where id = '4442e2ce-cfef-4fa3-89c2-c23d8d19734e' and lemma = 'bearbeiten';

update public.vocabulary_entries
set
  translation = 'English teacher',
  updated_at = now()
where id = '44838bdd-b6fa-46ab-8eb3-2de0893c6aef' and lemma = 'Englischlehrer';

update public.vocabulary_entries
set
  meaning = 'ever; each',
  translation = 'ever; each',
  updated_at = now()
where id = '44c8d862-9976-4be1-9d92-6a1362757f6b' and lemma = 'je';

update public.vocabulary_entries
set
  translation = 'headmaster; director',
  updated_at = now()
where id = '454b9df8-8e2c-4ed4-9ab1-6202b91ae5dd' and lemma = 'Direktor';

update public.vocabulary_entries
set
  translation = 'to feel',
  verb_forms = '[{"form":"fühlen","meaning":"to feel"},{"form":"fühle","meaning":"present: ich"},{"form":"fühlst","meaning":"present: du"},{"form":"fühlt","meaning":"present: er/sie/es"},{"form":"fühlte","meaning":"past: ich"},{"form":"gefühlt","meaning":"past participle"},{"form":"fühl","meaning":"imperative singular"},{"form":"fühlt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '476b0923-1891-4e63-a748-fd079b64f6fc' and lemma = 'fühlen';

update public.vocabulary_entries
set
  translation = 'student',
  updated_at = now()
where id = '47ec559e-4356-4d78-b3d6-9d8666e4e5b8' and lemma = 'Studierende';

update public.vocabulary_entries
set
  meaning = 'trade fair; exhibition',
  translation = 'trade fair; exhibition',
  updated_at = now()
where id = '483784cc-7532-462e-9dfd-cc430c4b6137' and lemma = 'Messe';

update public.vocabulary_entries
set
  translation = 'concert hall',
  updated_at = now()
where id = '487393b0-1cc8-428c-b3e7-27e8a50515df' and lemma = 'Konzertsaal';

update public.vocabulary_entries
set
  meaning = 'to delete; to turn off',
  translation = 'to delete; to turn off',
  example_sentence = 'Bitte löschen Sie die Datei.',
  example_translation = 'Please delete the file.',
  updated_at = now()
where id = '48ab641e-fb3d-41ca-a2f0-d267d2ae221a' and lemma = 'löschen';

update public.vocabulary_entries
set
  translation = 'department',
  updated_at = now()
where id = '48b98e5b-9f70-463e-9ac9-6a020beb59ae' and lemma = 'Abteilung';

update public.vocabulary_entries
set
  translation = 'employee',
  updated_at = now()
where id = '48ceb899-e15f-488f-b5ea-1fe7945e53e2' and lemma = 'Arbeitnehmerin';

update public.vocabulary_entries
set
  translation = 'donation',
  example_sentence = 'Sie macht eine Spende an die Schule.',
  example_translation = 'She makes a donation to the school.',
  updated_at = now()
where id = '4963aa4c-edde-49e0-9eb3-1adca8b6c041' and lemma = 'Spende';

update public.vocabulary_entries
set
  translation = 'culture',
  updated_at = now()
where id = '4a183f88-d14e-4948-beac-d942c0cc0620' and lemma = 'Kultur';

update public.vocabulary_entries
set
  translation = 'dirty',
  example_translation = 'The trousers are dirty.',
  updated_at = now()
where id = '4a5fdc86-88f7-4d65-bc69-1f652a8bb492' and lemma = 'schmutzig';

update public.vocabulary_entries
set
  translation = 'table tennis',
  updated_at = now()
where id = '4b1460e4-dadc-4281-b52d-5503e2ce6fc5' and lemma = 'Tischtennis';

update public.vocabulary_entries
set
  translation = 'flatmate',
  updated_at = now()
where id = '4b1d9b69-7c4c-47a3-b14e-0d1a9c62588f' and lemma = 'Mitbewohnerin';

update public.vocabulary_entries
set
  example_translation = 'What school-leaving qualification do you have?',
  updated_at = now()
where id = '4bbe61f8-16fe-4593-940c-e0061f16d742' and lemma = 'Schulabschluss';

update public.vocabulary_entries
set
  translation = 'sunburn',
  updated_at = now()
where id = '4c4ce471-6852-4565-b746-829c4b057146' and lemma = 'Sonnenbrand';

update public.vocabulary_entries
set
  translation = 'player',
  example_translation = 'I''m not a player.',
  updated_at = now()
where id = '4c616946-f920-4bbc-801f-146b1466a3fe' and lemma = 'Spielerin';

update public.vocabulary_entries
set
  translation = 'school clothing',
  updated_at = now()
where id = '4d38869a-b24c-4697-a807-be2a9a7b4ac6' and lemma = 'Schulkleidung';

update public.vocabulary_entries
set
  plural = null,
  translation = 'petrol',
  updated_at = now()
where id = '4e57c0b9-b927-4f07-b774-90dcf8b88726' and lemma = 'Benzin';

update public.vocabulary_entries
set
  meaning = 'to share; to divide',
  translation = 'to share; to divide',
  example_sentence = 'Ich teile das Zimmer mit meinem Bruder.',
  example_translation = 'I share the room with my brother.',
  updated_at = now()
where id = '4e924897-94a5-4431-bb3c-b3136525ccec' and lemma = 'teilen';

update public.vocabulary_entries
set
  translation = 'duration',
  updated_at = now()
where id = '4eb1f0a5-bdf3-499e-88ca-cc085125c737' and lemma = 'Dauer';

update public.vocabulary_entries
set
  example_translation = 'The principal''s office is on the ground floor.',
  updated_at = now()
where id = '4eb3614a-eb76-4979-9956-139b06979a51' and lemma = 'Direktorin';

update public.vocabulary_entries
set
  translation = 'to agree',
  updated_at = now()
where id = '4f815023-e859-4e6a-b35a-426aa8e46c9a' and lemma = 'einverstanden sein';

update public.vocabulary_entries
set
  translation = 'subordinate clause',
  updated_at = now()
where id = '4fb861a4-95ee-4f17-a6a9-9943811747a3' and lemma = 'Nebensatz';

update public.vocabulary_entries
set
  translation = 'flowerpot',
  updated_at = now()
where id = '4fc0a5ea-199b-4d9d-9d09-c6d4178dccca' and lemma = 'Blumentopf';

update public.vocabulary_entries
set
  translation = 'forum',
  updated_at = now()
where id = '50e97d14-5e15-4d79-b522-626015e4eea5' and lemma = 'Forum';

update public.vocabulary_entries
set
  translation = 'grade',
  updated_at = now()
where id = '51b906bc-8625-41be-a77d-8cadad921399' and lemma = 'Note';

update public.vocabulary_entries
set
  meaning = 'for that; for it',
  translation = 'for that; for it',
  updated_at = now()
where id = '524bb2ab-1e34-4fef-9456-9ae82f173390' and lemma = 'dafür';

update public.vocabulary_entries
set
  translation = 'city tour',
  updated_at = now()
where id = '53bcfe54-1a5b-43d3-9522-efc9ba600d55' and lemma = 'Stadtrundfahrt';

update public.vocabulary_entries
set
  translation = 'basement',
  updated_at = now()
where id = '541c0521-b15b-4f1e-96b3-6688b9149253' and lemma = 'Keller';

update public.vocabulary_entries
set
  translation = 'Easter',
  updated_at = now()
where id = '5472b87c-5460-4ed2-9ce0-c4b74495f6cc' and lemma = 'Ostern';

update public.vocabulary_entries
set
  example_sentence = 'Ich drucke das Dokument aus.',
  example_translation = 'I print out the document.',
  updated_at = now()
where id = '547edc48-c72f-4cca-9963-3e1d807f0ae2' and lemma = 'drucken';

update public.vocabulary_entries
set
  example_translation = 'My mother-in-law doesn''t want to live in an old people''s home.',
  updated_at = now()
where id = '5493f597-b936-4241-9a0b-4fbd4a55886d' and lemma = 'Altersheim';

update public.vocabulary_entries
set
  translation = 'employee',
  example_sentence = 'Die Firma hat viele Arbeitnehmer.',
  example_translation = 'The company has many employees.',
  updated_at = now()
where id = '556ecdba-d756-450e-876d-81cead6f6d02' and lemma = 'Arbeitnehmer';

update public.vocabulary_entries
set
  translation = 'passive voice',
  updated_at = now()
where id = '55db2fe4-b266-4b15-b5eb-ae79951850da' and lemma = 'Passiv';

update public.vocabulary_entries
set
  translation = 'to borrow; to lend',
  updated_at = now()
where id = '56e205d4-6e00-438f-b59f-320a44e78977' and lemma = 'leihen';

update public.vocabulary_entries
set
  translation = 'film description',
  updated_at = now()
where id = '5717586e-6f00-4199-ad6d-5f799931e3d5' and lemma = 'Filmbeschreibung';

update public.vocabulary_entries
set
  translation = 'employer',
  updated_at = now()
where id = '57a0e110-e737-454b-9b03-da1163119c78' and lemma = 'Arbeitgeber';

update public.vocabulary_entries
set
  meaning = 'subject',
  translation = 'subject',
  example_sentence = 'Mathe ist mein bestes Fach.',
  example_translation = 'Maths is my best subject.',
  updated_at = now()
where id = '59525717-c610-41f8-9a45-44e815d9c1d0' and lemma = 'Fach';

update public.vocabulary_entries
set
  translation = 'way to school',
  updated_at = now()
where id = '59c57132-6e74-418b-9565-ee7a5611cb11' and lemma = 'Schulweg';

update public.vocabulary_entries
set
  translation = 'qualification',
  updated_at = now()
where id = '59c8d886-65e0-4755-b748-4b5c22f4838c' and lemma = 'Qualifikation';

update public.vocabulary_entries
set
  translation = 'discipline',
  updated_at = now()
where id = '5b0e6c38-94f0-42e4-925f-a49d7559daf0' and lemma = 'Disziplin';

update public.vocabulary_entries
set
  translation = 'quite / very',
  updated_at = now()
where id = '5b4b927c-95b4-4b5f-9aec-d3df75ad9d9a' and lemma = 'ganz schön';

update public.vocabulary_entries
set
  translation = 'independent',
  updated_at = now()
where id = '5b6c09af-6e3f-4b5f-85c4-11ee820d9889' and lemma = 'selbstständig';

update public.vocabulary_entries
set
  translation = 'commitment / involvement',
  updated_at = now()
where id = '5c1893f3-2262-4d8b-8d50-701ee75617df' and lemma = 'Engagement';

update public.vocabulary_entries
set
  pos = 'adverb',
  meaning = 'forever',
  translation = 'forever',
  updated_at = now()
where id = '5cff85f3-e2e7-4e69-9579-ae00c7962748' and lemma = 'ewig';

update public.vocabulary_entries
set
  translation = 'part-time',
  example_sentence = 'Sie arbeitet in Teilzeit.',
  example_translation = 'She works part-time.',
  updated_at = now()
where id = '5d04a7b4-e524-46a2-b1e1-ce8dc94cb197' and lemma = 'Teilzeit';

update public.vocabulary_entries
set
  translation = 'doctor''s assistant',
  updated_at = now()
where id = '5d8556cf-2ff9-41a4-8e6e-2e406236ec3c' and lemma = 'Arzthelferin';

update public.vocabulary_entries
set
  translation = 'floor lamp',
  updated_at = now()
where id = '5dce47e8-d834-4d38-8ccb-23dbfca25d48' and lemma = 'Stehlampe';

update public.vocabulary_entries
set
  translation = 'screen',
  updated_at = now()
where id = '5de89983-692c-4548-b5e7-b09bfcf0e0b4' and lemma = 'Bildschirm';

update public.vocabulary_entries
set
  translation = 'motorcar',
  updated_at = now()
where id = '5e145688-391d-40f4-b809-46dc824cb2a4' and lemma = 'Pkw';

update public.vocabulary_entries
set
  translation = 'at the latest',
  updated_at = now()
where id = '5e4ba887-7b13-4798-b252-185d32b5c751' and lemma = 'spätestens';

update public.vocabulary_entries
set
  translation = 'petrol station',
  updated_at = now()
where id = '5e8b7a8c-b5b5-46eb-ba8e-0041bee8e4e4' and lemma = 'Tankstelle';

update public.vocabulary_entries
set
  translation = 'guided tour',
  updated_at = now()
where id = '5eace426-44ed-4714-a2d7-9b4b5aec3c2a' and lemma = 'Führung';

update public.vocabulary_entries
set
  translation = 'romantic film',
  updated_at = now()
where id = '5f82ff6c-597d-4317-9995-f6d410741547' and lemma = 'Liebesfilm';

update public.vocabulary_entries
set
  translation = 'arrival',
  updated_at = now()
where id = '6001671c-03a0-4a07-b670-ec700f94e5f5' and lemma = 'Ankunft';

update public.vocabulary_entries
set
  translation = 'old-fashioned',
  updated_at = now()
where id = '603bf054-b584-43d8-a499-56b58af9cc86' and lemma = 'altmodisch';

update public.vocabulary_entries
set
  translation = 'start-up',
  updated_at = now()
where id = '609973c4-c24f-4142-8c26-36de3d45c94b' and lemma = 'Start-Up';

update public.vocabulary_entries
set
  translation = 'comparative',
  updated_at = now()
where id = '616ca09d-276a-4a4d-bcb0-57b81fe0e449' and lemma = 'Komparativ';

update public.vocabulary_entries
set
  translation = 'city trip',
  updated_at = now()
where id = '61b9bacd-e53f-44a2-aa5f-f1729e862dc8' and lemma = 'Städtereise';

update public.vocabulary_entries
set
  translation = 'computer science',
  updated_at = now()
where id = '622cae29-4f6b-46ba-9d84-027a30259eec' and lemma = 'Informatik';

update public.vocabulary_entries
set
  meaning = 'to type; to tap',
  translation = 'to type; to tap',
  updated_at = now()
where id = '628e3e27-0e2c-4e36-bef5-8e8804e06e4a' and lemma = 'tippen';

update public.vocabulary_entries
set
  translation = 'title',
  updated_at = now()
where id = '63dbe786-7a24-400e-9ad0-f78912cc0dd3' and lemma = 'Titel';

update public.vocabulary_entries
set
  translation = 'should',
  updated_at = now()
where id = '66243906-a374-465c-b1c8-0c85699860fc' and lemma = 'sollten';

update public.vocabulary_entries
set
  plural = null,
  translation = 'climate',
  updated_at = now()
where id = '662ab7d5-aa84-4a96-b1d5-ac5ee50df51f' and lemma = 'Klima';

update public.vocabulary_entries
set
  translation = 'ballet',
  example_sentence = 'Ich habe mich im Ballett versucht.',
  example_translation = 'I tried my hand at ballet.',
  updated_at = now()
where id = '66332f91-9ddd-4215-ba30-495ab7e5b242' and lemma = 'Ballett';

update public.vocabulary_entries
set
  translation = 'sold out',
  updated_at = now()
where id = '664bc4b8-d5b4-4eed-b0e6-5207d6452e3f' and lemma = 'ausverkauft';

update public.vocabulary_entries
set
  translation = 'wage',
  example_sentence = 'Der Lohn ist zu niedrig.',
  example_translation = 'The wage is too low.',
  updated_at = now()
where id = '66f318be-ebc9-4fde-9774-8948ac094729' and lemma = 'Lohn';

update public.vocabulary_entries
set
  translation = 'actually',
  example_translation = 'Where are you actually from?',
  updated_at = now()
where id = '67129980-85e5-4321-846f-5f5b30a27597' and lemma = 'eigentlich';

update public.vocabulary_entries
set
  translation = 'secret',
  updated_at = now()
where id = '672ba0ff-0232-4ce4-84e6-364b08e95f77' and lemma = 'geheim';

update public.vocabulary_entries
set
  translation = 'author',
  updated_at = now()
where id = '676fdcec-f5e5-4a99-894d-3c0f6058965b' and lemma = 'Autorin';

update public.vocabulary_entries
set
  translation = 'doctor''s assistant',
  example_translation = 'The doctor''s assistant makes an appointment for me.',
  updated_at = now()
where id = '67ca691c-cec8-4469-b8ec-6306267b2fce' and lemma = 'Arzthelfer';

update public.vocabulary_entries
set
  translation = 'today',
  updated_at = now()
where id = '67fd625f-cd4b-46ae-af2d-6c3c9f1bd65e' and lemma = 'heute';

update public.vocabulary_entries
set
  translation = 'employed',
  updated_at = now()
where id = '686ead49-8d38-4a2b-a662-54dddd2d04b0' and lemma = 'angestellt';

update public.vocabulary_entries
set
  translation = 'boat',
  updated_at = now()
where id = '688a9a49-7109-4aae-b1c0-17fa24412f08' and lemma = 'Boot';

update public.vocabulary_entries
set
  translation = 'armchair',
  updated_at = now()
where id = '691ab5fc-8678-4cb2-aaf8-0571712a6745' and lemma = 'Sessel';

update public.vocabulary_entries
set
  translation = 'generation',
  updated_at = now()
where id = '699a446d-c62a-466d-bf1f-cecaeed2d7d6' and lemma = 'Generation';

update public.vocabulary_entries
set
  translation = 'holiday resort',
  updated_at = now()
where id = '6a0e7866-8aa5-4e36-84ed-57c2f3942e5b' and lemma = 'Urlaubsort';

update public.vocabulary_entries
set
  translation = 'for example',
  updated_at = now()
where id = '6a1254c5-2358-416a-8a53-bac101c0dd6b' and lemma = 'zum Beispiel';

update public.vocabulary_entries
set
  translation = 'player',
  updated_at = now()
where id = '6a35d70e-ac57-47c7-9b25-49be77f7eab6' and lemma = 'Spieler';

update public.vocabulary_entries
set
  translation = 'cheese bread',
  updated_at = now()
where id = '6af5c99c-974e-4e09-8388-e0934e82be1a' and lemma = 'Käsebrot';

update public.vocabulary_entries
set
  translation = 'argument',
  updated_at = now()
where id = '6b960167-bd00-4f19-acd8-6da5fc9b4b4f' and lemma = 'Argument';

update public.vocabulary_entries
set
  translation = 'entertainer',
  updated_at = now()
where id = '6c65872e-bd4b-4f4c-84e1-e95fd7ebcd8e' and lemma = 'Entertainerin';

update public.vocabulary_entries
set
  translation = 'apprenticeship',
  updated_at = now()
where id = '6d6fb771-57d4-4ea4-8094-a8f451349ca0' and lemma = 'Lehre';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"reiten","meaning":"to ride (a horse)"},{"form":"reite","meaning":"present: ich"},{"form":"reitest","meaning":"present: du"},{"form":"reitet","meaning":"present: er/sie/es"},{"form":"ritt","meaning":"past: ich"},{"form":"geritten","meaning":"past participle"},{"form":"reit","meaning":"imperative singular"},{"form":"reitet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '6f4eb18f-d0b5-41a7-ae43-3bba5c04a37c' and lemma = 'reiten';

update public.vocabulary_entries
set
  translation = 'success',
  updated_at = now()
where id = '6ffc9609-b02f-493d-b145-d972811b7396' and lemma = 'Erfolg';

update public.vocabulary_entries
set
  meaning = 'singing; chant',
  translation = 'singing; chant',
  updated_at = now()
where id = '701fd93d-87e0-4dec-84c9-4cb87f34bf76' and lemma = 'Gesang';

update public.vocabulary_entries
set
  translation = 'intern',
  updated_at = now()
where id = '709d1805-5bcb-4881-9fed-db599e63b2f4' and lemma = 'Praktikant';

update public.vocabulary_entries
set
  translation = 'video game console',
  updated_at = now()
where id = '72166eaf-e76b-409e-8fe4-fceb550fad63' and lemma = 'Spielekonsole';

update public.vocabulary_entries
set
  translation = 'entertainer',
  updated_at = now()
where id = '72382fac-fe45-4c54-b638-c8c6d47b552c' and lemma = 'Entertainer';

update public.vocabulary_entries
set
  translation = 'trainee',
  example_sentence = 'Wie heißt der neue Azubi?',
  example_translation = 'What''s the new trainee called?',
  updated_at = now()
where id = '72a9615e-6d9d-4bea-84f6-00f11d49e5d1' and lemma = 'Azubi';

update public.vocabulary_entries
set
  translation = 'poster',
  updated_at = now()
where id = '73b7ca1c-3018-47fe-b6cd-6525bdfee6fe' and lemma = 'Poster';

update public.vocabulary_entries
set
  translation = 'considerate',
  updated_at = now()
where id = '741030a8-1803-404d-8cb1-047997341c3a' and lemma = 'rücksichtsvoll';

update public.vocabulary_entries
set
  translation = 'trailer',
  updated_at = now()
where id = '741dcfde-b0a1-4896-92be-2084d46e041f' and lemma = 'Trailer';

update public.vocabulary_entries
set
  translation = 'salty',
  updated_at = now()
where id = '74fad63e-d697-47ce-a671-daebed38ea4d' and lemma = 'salzig';

update public.vocabulary_entries
set
  translation = 'parking garage',
  updated_at = now()
where id = '7537bcad-05de-410a-aa14-e08aa3cb8b8b' and lemma = 'Parkhaus';

update public.vocabulary_entries
set
  translation = 'skiing holiday',
  updated_at = now()
where id = '75e81e45-972a-4c03-8f57-9880bd182a7d' and lemma = 'Skiurlaub';

update public.vocabulary_entries
set
  translation = 'tolerance',
  updated_at = now()
where id = '761f1584-ca96-4b3a-9741-3b6fcc787b56' and lemma = 'Toleranz';

update public.vocabulary_entries
set
  translation = 'film music',
  updated_at = now()
where id = '762cd0d1-bd4b-4814-8a18-d79d69e6d529' and lemma = 'Filmmusik';

update public.vocabulary_entries
set
  translation = 'grammar school',
  updated_at = now()
where id = '76e353c4-b32f-4420-ae69-c05c0076f6f6' and lemma = 'Gymnasium';

update public.vocabulary_entries
set
  translation = 'New Year''s Eve',
  updated_at = now()
where id = '7740efba-f823-4207-b1b4-b77ee9253742' and lemma = 'Silvester';

update public.vocabulary_entries
set
  translation = 'integration',
  updated_at = now()
where id = '77da8654-e631-4b7c-8e44-796d75c70b49' and lemma = 'Integration';

update public.vocabulary_entries
set
  translation = 'careful',
  updated_at = now()
where id = '781a815e-ee1d-4f12-8199-ceae07ad4daf' and lemma = 'vorsichtig';

update public.vocabulary_entries
set
  translation = 'tradition',
  updated_at = now()
where id = '790d1cbe-4e5e-49ab-b689-2ab7b5df62f7' and lemma = 'Tradition';

update public.vocabulary_entries
set
  meaning = 'to be annoyed; to annoy',
  translation = 'to be annoyed; to annoy',
  updated_at = now()
where id = '790e91ef-d0b9-4c14-97c4-72b3816b9860' and lemma = 'ärgern';

update public.vocabulary_entries
set
  translation = 'safe',
  updated_at = now()
where id = '793e0754-1cac-477f-960e-da88eb6dba71' and lemma = 'Safe';

update public.vocabulary_entries
set
  translation = 'car trouble',
  updated_at = now()
where id = '79af7c94-505d-4920-9cc6-20418e061000' and lemma = 'Panne';

update public.vocabulary_entries
set
  translation = 'flea market',
  updated_at = now()
where id = '79d77e4b-aa5e-49cd-88b5-5386c27dc0ad' and lemma = 'Flohmarkt';

update public.vocabulary_entries
set
  translation = 'ribbon',
  updated_at = now()
where id = '79f64c34-4cae-4d99-8eeb-de7029f4d785' and lemma = 'Band';

update public.vocabulary_entries
set
  translation = 'field',
  updated_at = now()
where id = '7a03056c-ed11-4e7a-956b-1f936410d38a' and lemma = 'Feld';

update public.vocabulary_entries
set
  translation = 'thriller',
  updated_at = now()
where id = '7a20ef0b-d9ce-45b0-9ca5-b6141672b9c2' and lemma = 'Thriller';

update public.vocabulary_entries
set
  translation = 'per',
  updated_at = now()
where id = '7b4f9392-fc0f-4781-ac6e-8e5a725ce4e6' and lemma = 'pro';

update public.vocabulary_entries
set
  translation = 'online shop',
  updated_at = now()
where id = '7b9dea1a-211c-4cee-8f49-aa1f68045bfb' and lemma = 'Onlineshop';

update public.vocabulary_entries
set
  translation = 'blog entry',
  updated_at = now()
where id = '7c37c0fd-6cb1-4a81-abe1-d3a131e9281f' and lemma = 'Blogbeitrag';

update public.vocabulary_entries
set
  plural = 'Cafeterias',
  translation = 'cafeteria',
  updated_at = now()
where id = '7cb1d2f3-da9b-4f2f-8f1a-b7099173b45a' and lemma = 'Cafeteria';

update public.vocabulary_entries
set
  plural = null,
  translation = 'applause',
  updated_at = now()
where id = '7cc5b9d4-9a4c-4d9a-b75b-54e6ef2f9b14' and lemma = 'Applaus';

update public.vocabulary_entries
set
  pos = 'adverb',
  meaning = 'absolutely; definitely',
  translation = 'absolutely; definitely',
  example_translation = 'He really wants the camera.',
  updated_at = now()
where id = '7d219339-ebda-44ed-a807-0e6ff546e3ea' and lemma = 'unbedingt';

update public.vocabulary_entries
set
  translation = 'goalkeeper',
  updated_at = now()
where id = '7d37507c-e1d8-4cd3-9fdc-5d573bd3b097' and lemma = 'Torwart';

update public.vocabulary_entries
set
  translation = 'critical',
  updated_at = now()
where id = '7d67a7c3-991b-4741-b5fe-985da4d158be' and lemma = 'kritisch';

update public.vocabulary_entries
set
  translation = 'luggage',
  updated_at = now()
where id = '7dbd3a12-1c11-4847-bfc8-6b0f3aef2d2d' and lemma = 'Gepäck';

update public.vocabulary_entries
set
  translation = 'stay',
  updated_at = now()
where id = '7de6db36-c08a-4bda-b833-1ca6db8b6410' and lemma = 'Aufenthalt';

update public.vocabulary_entries
set
  translation = 'secondary school graduation',
  updated_at = now()
where id = '7e3fa207-5671-4337-831b-9ab20de9b6be' and lemma = 'Hauptschulabschluss';

update public.vocabulary_entries
set
  example_sentence = 'Seine Antwort war entschieden.',
  example_translation = 'His answer was decisive.',
  updated_at = now()
where id = '7fbbf7b9-32bf-48df-bec5-5556da98172f' and lemma = 'entschieden';

update public.vocabulary_entries
set
  translation = 'gallery',
  example_translation = 'The visitors to the gallery made a lot of noise.',
  updated_at = now()
where id = '80b6e9d6-a029-48c6-bcc4-5c432e513b69' and lemma = 'Galerie';

update public.vocabulary_entries
set
  translation = 'school time',
  updated_at = now()
where id = '815e7d61-43b0-45a6-b41c-e320b67e32d7' and lemma = 'Schulzeit';

update public.vocabulary_entries
set
  translation = 'scanner',
  updated_at = now()
where id = '81c0340b-b036-43cc-83ff-9a9be0632f43' and lemma = 'Scanner';

update public.vocabulary_entries
set
  translation = 'sculpture',
  updated_at = now()
where id = '81fd9d71-d0a3-424a-853d-2dcb4335cb80' and lemma = 'Skulptur';

update public.vocabulary_entries
set
  translation = 'departure',
  updated_at = now()
where id = '820c2694-15de-4280-a5fb-9c950342c751' and lemma = 'Abreise';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"herunterladen","meaning":"to download"},{"form":"lade herunter","meaning":"present: ich"},{"form":"lädst herunter","meaning":"present: du"},{"form":"lädt herunter","meaning":"present: er/sie/es"},{"form":"lud herunter","meaning":"past: ich"},{"form":"heruntergeladen","meaning":"past participle"},{"form":"lade herunter","meaning":"imperative singular"},{"form":"ladet herunter","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '8216100f-6297-4340-a173-b9fa19d15e81' and lemma = 'herunterladen';

update public.vocabulary_entries
set
  translation = 'artificial intelligence',
  updated_at = now()
where id = '833804e8-80b8-463f-a5d2-0a57fe44f1b4' and lemma = 'Künstliche Intelligenz';

update public.vocabulary_entries
set
  translation = 'reflexive',
  updated_at = now()
where id = '835e20a0-2432-4b53-8465-79deb46bf729' and lemma = 'reflexiv';

update public.vocabulary_entries
set
  translation = 'entrance',
  updated_at = now()
where id = '83b5b131-aebc-4449-b0d8-32aa9274e18f' and lemma = 'Eingang';

update public.vocabulary_entries
set
  lemma = 'ablehnen',
  meaning = 'to refuse; to reject',
  translation = 'to refuse; to reject',
  verb_forms = '[{"form":"ablehnen","meaning":"to refuse; to reject"},{"form":"lehne ab","meaning":"present: ich"},{"form":"lehnst ab","meaning":"present: du"},{"form":"lehnt ab","meaning":"present: er/sie/es"},{"form":"lehnte ab","meaning":"past: ich"},{"form":"abgelehnt","meaning":"past participle"},{"form":"lehn ab","meaning":"imperative singular"},{"form":"lehnt ab","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '83c7a002-d15f-457b-b8c6-a4f03b040e74' and lemma = 'lehnen';

update public.vocabulary_entries
set
  translation = 'experience; adventure',
  example_translation = 'That was a lovely experience.',
  updated_at = now()
where id = '848b7049-caed-4c1f-82a7-02f3355ab131' and lemma = 'Erlebnis';

update public.vocabulary_entries
set
  translation = 'square metre',
  example_translation = 'How many square metres is this house?',
  updated_at = now()
where id = '84d16c8c-8077-4f15-a262-be144d7a0aa4' and lemma = 'Quadratmeter';

update public.vocabulary_entries
set
  meaning = 'knowledge',
  translation = 'knowledge',
  example_sentence = 'Ich habe gute Kenntnisse in Englisch.',
  example_translation = 'I have good knowledge of English.',
  updated_at = now()
where id = '856c10ce-b141-4563-8284-eed46f5023fa' and lemma = 'Kenntnis';

update public.vocabulary_entries
set
  translation = 'hiking holiday',
  updated_at = now()
where id = '858bd484-475f-4b16-8bb5-c63444d010e2' and lemma = 'Wanderurlaub';

update public.vocabulary_entries
set
  translation = 'poem',
  updated_at = now()
where id = '85f38c3e-f32a-46ee-813c-72c3360896c1' and lemma = 'Gedicht';

update public.vocabulary_entries
set
  translation = 'au pair',
  updated_at = now()
where id = '870b86c1-3f15-45b4-b39d-9f0b83dbb772' and lemma = 'Au-pair';

update public.vocabulary_entries
set
  translation = 'respect',
  updated_at = now()
where id = '87be6bab-b18b-4f24-9f52-906c425a3640' and lemma = 'Respekt';

update public.vocabulary_entries
set
  translation = 'logical',
  updated_at = now()
where id = '8883b6cf-14f8-4bf6-813a-15c375990905' and lemma = 'logisch';

update public.vocabulary_entries
set
  translation = 'almost',
  updated_at = now()
where id = '8893a88c-4436-4e5b-840c-8a99e7cc5ed2' and lemma = 'fast';

update public.vocabulary_entries
set
  translation = 'to go; to be about',
  verb_forms = '[{"form":"gehen","meaning":"to go; to be about"},{"form":"gehe","meaning":"present: ich"},{"form":"gehst","meaning":"present: du"},{"form":"geht","meaning":"present: er/sie/es"},{"form":"ging","meaning":"past: ich"},{"form":"gegangen","meaning":"past participle"},{"form":"geh","meaning":"imperative singular"},{"form":"geht","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '8921ee29-c97e-4bf7-a691-0b9c256480bf' and lemma = 'gehen';

update public.vocabulary_entries
set
  translation = 'automation',
  updated_at = now()
where id = '89b2e2f6-cbd0-4c35-8824-42f2e36fae9e' and lemma = 'Automatisierung';

update public.vocabulary_entries
set
  translation = 'Oktoberfest',
  updated_at = now()
where id = '89d72500-0931-4627-945d-4a82655ff4ec' and lemma = 'Oktoberfest';

update public.vocabulary_entries
set
  translation = 'art',
  updated_at = now()
where id = '8b36cd06-e5cd-4153-b728-6a62ac3f1495' and lemma = 'Kunsterziehung';

update public.vocabulary_entries
set
  example_translation = 'You don''t need any extra time.',
  updated_at = now()
where id = '8c7870a4-1cbc-4951-8177-7c0e98881187' and lemma = 'extra';

update public.vocabulary_entries
set
  translation = 'on-board bistro',
  updated_at = now()
where id = '8cf917c2-54b1-4af4-8db9-c62687e5d824' and lemma = 'Bordbistro';

update public.vocabulary_entries
set
  translation = 'artist',
  updated_at = now()
where id = '8d482535-6837-482a-9069-f7a04eb202c7' and lemma = 'Künstlerin';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"leben","meaning":"to live"},{"form":"lebe","meaning":"present: ich"},{"form":"lebst","meaning":"present: du"},{"form":"lebt","meaning":"present: er/sie/es"},{"form":"lebte","meaning":"past: ich"},{"form":"gelebt","meaning":"past participle"},{"form":"lebe","meaning":"imperative singular"},{"form":"lebt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '8d5c13f0-a615-4aa8-8741-7647065fdd5c' and lemma = 'leben';

update public.vocabulary_entries
set
  translation = 'estate agent',
  updated_at = now()
where id = '8d8cc7ec-7cce-496b-8f06-9e43471b55d1' and lemma = 'Maklerin';

update public.vocabulary_entries
set
  translation = 'custom',
  example_sentence = 'Das ist ein alter Brauch.',
  example_translation = 'That is an old custom.',
  updated_at = now()
where id = '8db67cf1-2dc5-4d2f-ac8c-2d66faa17beb' and lemma = 'Brauch';

update public.vocabulary_entries
set
  plural = null,
  translation = 'working atmosphere',
  updated_at = now()
where id = '8eacbbf4-d971-4536-8dce-e585ae10ede0' and lemma = 'Arbeitsklima';

update public.vocabulary_entries
set
  translation = 'meadow',
  updated_at = now()
where id = '908919ed-94b1-4e2b-8800-3d44a7ede4b0' and lemma = 'Wiese';

update public.vocabulary_entries
set
  translation = 'complaint',
  updated_at = now()
where id = '9142f800-a438-4dcf-84f5-b55f92d11ebb' and lemma = 'Beschwerde';

update public.vocabulary_entries
set
  translation = 'accommodation',
  updated_at = now()
where id = '914c8ec8-65b9-4ca2-b54a-2055be1dd518' and lemma = 'Unterkunft';

update public.vocabulary_entries
set
  translation = 'round',
  updated_at = now()
where id = '916e1ebf-a02e-4cae-b571-2edc00cd25df' and lemma = 'Runde';

update public.vocabulary_entries
set
  translation = 'possible',
  updated_at = now()
where id = '91d0d764-b49f-45b2-8ee4-295fa8b17368' and lemma = 'möglich';

update public.vocabulary_entries
set
  translation = 'dream job',
  updated_at = now()
where id = '9303f3a1-560f-431b-a043-444604fdaeb7' and lemma = 'Traumberuf';

update public.vocabulary_entries
set
  translation = 'noise',
  updated_at = now()
where id = '930aa93b-3a81-4e7f-a442-3a627382f4d1' and lemma = 'Lärm';

update public.vocabulary_entries
set
  meaning = 'to promise',
  translation = 'to promise',
  updated_at = now()
where id = '9423073a-7f4e-4f1f-9a66-fa3dfc57f064' and lemma = 'versprechen';

update public.vocabulary_entries
set
  translation = 'friendship',
  updated_at = now()
where id = '9497c8f6-1ee8-4f61-b5a1-4c2a97a8613e' and lemma = 'Freundschaft';

update public.vocabulary_entries
set
  example_translation = 'The religion reached its peak in this period.',
  updated_at = now()
where id = '94c11e25-4cbe-4e71-8df0-2bffb3a8d229' and lemma = 'Höhepunkt';

update public.vocabulary_entries
set
  plural = null,
  translation = 'nature',
  updated_at = now()
where id = '95216f35-73df-4869-8eb8-c47893541505' and lemma = 'Natur';

update public.vocabulary_entries
set
  translation = 'comprehensive school',
  updated_at = now()
where id = '9550a534-8826-4d8a-8913-87c56eda5d33' and lemma = 'Gesamtschule';

update public.vocabulary_entries
set
  translation = 'team sport',
  updated_at = now()
where id = '955ed1d4-a9ce-4eb5-b865-2cc9d549a563' and lemma = 'Mannschafts-Sport';

update public.vocabulary_entries
set
  translation = 'emotion',
  example_sentence = 'Sie zeigt keine Emotionen.',
  example_translation = 'She shows no emotions.',
  updated_at = now()
where id = '960dfb39-f599-4ac7-86c7-17d43938740a' and lemma = 'Emotion';

update public.vocabulary_entries
set
  translation = 'untidy',
  updated_at = now()
where id = '965b7f19-9592-4e5d-9901-d9d91e34b843' and lemma = 'unordentlich';

update public.vocabulary_entries
set
  translation = 'thing',
  updated_at = now()
where id = '96787f59-b8ef-41cb-a6cb-089591e22803' and lemma = 'Dings';

update public.vocabulary_entries
set
  translation = 'singer',
  updated_at = now()
where id = '96e4a8cd-b545-424f-86a7-6273de4e190d' and lemma = 'Sängerin';

update public.vocabulary_entries
set
  translation = 'cultural offer',
  updated_at = now()
where id = '97a08e52-5b28-4afe-ace4-b1aec662a9a3' and lemma = 'Kulturangebot';

update public.vocabulary_entries
set
  example_translation = 'The viewing appointment is on Tuesday at ten o''clock.',
  updated_at = now()
where id = '987db23b-ff7d-431d-ad08-9a14e1de78eb' and lemma = 'Besichtigungstermin';

update public.vocabulary_entries
set
  translation = 'abstract',
  updated_at = now()
where id = '9a0c2dd3-9e44-48a6-b7ba-d522107eb54b' and lemma = 'abstrakt';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"schlafen","meaning":"to sleep"},{"form":"schlafe","meaning":"present: ich"},{"form":"schläfst","meaning":"present: du"},{"form":"schläft","meaning":"present: er/sie/es"},{"form":"schlief","meaning":"past: ich"},{"form":"geschlafen","meaning":"past participle"},{"form":"schlaf","meaning":"imperative singular"},{"form":"schlaft","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '9aefedff-5653-416c-8009-72d9166e0c4e' and lemma = 'schlafen';

update public.vocabulary_entries
set
  translation = 'shipping',
  example_sentence = 'Der Versand dauert drei Tage.',
  example_translation = 'Shipping takes three days.',
  updated_at = now()
where id = '9af24568-7702-4b79-a059-423947bd9c8e' and lemma = 'Versand';

update public.vocabulary_entries
set
  translation = 'worry',
  updated_at = now()
where id = '9b0f0956-49d3-40a3-812b-4d25231c2ce6' and lemma = 'Sorge';

update public.vocabulary_entries
set
  translation = 'school system',
  updated_at = now()
where id = '9b40798c-7d4f-4af2-ba94-0cb9aa0dc666' and lemma = 'Schulsystem';

update public.vocabulary_entries
set
  plural = null,
  translation = 'future',
  updated_at = now()
where id = '9d2f880b-250e-4653-94ae-0e6aa33a179e' and lemma = 'Zukunft';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"drücken","meaning":"to press; to push"},{"form":"drücke","meaning":"present: ich"},{"form":"drückst","meaning":"present: du"},{"form":"drückt","meaning":"present: er/sie/es"},{"form":"drückte","meaning":"past: ich"},{"form":"gedrückt","meaning":"past participle"},{"form":"drück","meaning":"imperative singular"},{"form":"drückt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '9e0bc679-8fc6-431d-8bb4-a3d5254ff43a' and lemma = 'drücken';

update public.vocabulary_entries
set
  translation = 'jersey',
  updated_at = now()
where id = '9f25d398-10bd-4197-9f5e-81f5da073dbe' and lemma = 'Trikot';

update public.vocabulary_entries
set
  translation = 'could',
  updated_at = now()
where id = '9fe6a98e-db99-41f0-99ca-7cfb1c358146' and lemma = 'könnten';

update public.vocabulary_entries
set
  translation = 'flexible',
  updated_at = now()
where id = 'a03b447d-0366-428b-8e5e-27f92d41b6bf' and lemma = 'flexibel';

update public.vocabulary_entries
set
  translation = 'voluntary / honorary',
  updated_at = now()
where id = 'a03d8f97-b274-422f-b5e6-09b67f803446' and lemma = 'ehrenamtlich';

update public.vocabulary_entries
set
  translation = 'reservation',
  updated_at = now()
where id = 'a04ab751-e4c9-4e46-8432-b4f3ad545c7a' and lemma = 'Reservierung';

update public.vocabulary_entries
set
  translation = 'to paint',
  verb_forms = '[{"form":"streichen","meaning":"to paint"},{"form":"streiche","meaning":"present: ich"},{"form":"streichst","meaning":"present: du"},{"form":"streicht","meaning":"present: er/sie/es"},{"form":"strich","meaning":"past: ich"},{"form":"gestrichen","meaning":"past participle"},{"form":"streich","meaning":"imperative singular"},{"form":"streicht","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'a0d43664-15e5-4917-ae78-44dba11e2801' and lemma = 'streichen';

update public.vocabulary_entries
set
  translation = 'work experience',
  updated_at = now()
where id = 'a0ec90b7-7857-4232-8113-3f11089cfe3c' and lemma = 'Berufserfahrung';

update public.vocabulary_entries
set
  translation = 'favourite',
  updated_at = now()
where id = 'a1aa3db6-1765-430a-b8ac-c78e55362931' and lemma = 'Lieblings-';

update public.vocabulary_entries
set
  translation = 'cushion',
  updated_at = now()
where id = 'a2103bf7-6f89-46a2-9a1c-59216a937b10' and lemma = 'Kissen';

update public.vocabulary_entries
set
  translation = 'dream',
  updated_at = now()
where id = 'a2211381-4ec1-45b1-947a-ea9838fe8240' and lemma = 'Traum';

update public.vocabulary_entries
set
  translation = 'Czech Republic',
  updated_at = now()
where id = 'a222d970-afcc-44d1-bfcc-75cb95f851d6' and lemma = 'Tschechien';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"sich ausziehen","meaning":"to get undressed; to take off clothes"},{"form":"ziehe mich aus","meaning":"present: ich"},{"form":"ziehst dich aus","meaning":"present: du"},{"form":"zieht sich aus","meaning":"present: er/sie/es"},{"form":"zog mich aus","meaning":"past: ich"},{"form":"ausgezogen","meaning":"past participle"},{"form":"zieh dich aus","meaning":"imperative singular"},{"form":"zieht euch aus","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'a2e0f951-05ef-4fd2-8875-a1f00e14e91d' and lemma = 'sich ausziehen';

update public.vocabulary_entries
set
  translation = 'package holiday',
  updated_at = now()
where id = 'a336fab6-c4ca-4afc-ac73-9dd8029d2bce' and lemma = 'Pauschalreise';

update public.vocabulary_entries
set
  translation = 'memory',
  updated_at = now()
where id = 'a3f4f8d9-0780-4afa-ad95-2ee3d64d68d8' and lemma = 'Erinnerung';

update public.vocabulary_entries
set
  translation = 'overtime',
  updated_at = now()
where id = 'a45ed622-f514-4ae2-8245-dee7be970f33' and lemma = 'Überstunde';

update public.vocabulary_entries
set
  meaning = 'to email',
  translation = 'to email',
  example_sentence = 'Ich maile dir das Dokument.',
  example_translation = 'I''ll email you the document.',
  verb_forms = '[{"form":"mailen","meaning":"to email"},{"form":"maile","meaning":"present: ich"},{"form":"mailst","meaning":"present: du"},{"form":"mailt","meaning":"present: er/sie/es"},{"form":"mailte","meaning":"past: ich"},{"form":"gemailt","meaning":"past participle"},{"form":"maile","meaning":"imperative singular"},{"form":"mailt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'a49183d7-6bd1-484b-ac83-a3749de8b4ab' and lemma = 'mailen';

update public.vocabulary_entries
set
  translation = 'cigarette',
  updated_at = now()
where id = 'a4ae8865-c329-4355-beee-d2412fef1c14' and lemma = 'Zigarette';

update public.vocabulary_entries
set
  translation = 'backpack',
  updated_at = now()
where id = 'a517f0a6-464b-4e1a-bef8-900f7e5fa440' and lemma = 'Rucksack';

update public.vocabulary_entries
set
  translation = 'colourful',
  example_sentence = 'Der Pullover ist sehr bunt.',
  example_translation = 'The jumper is very colourful.',
  updated_at = now()
where id = 'a5390a5f-54ee-42ae-9191-12bc072db977' and lemma = 'bunt';

update public.vocabulary_entries
set
  translation = 'social studies',
  updated_at = now()
where id = 'a6494fa1-55df-40f4-a15e-759b3df28a6d' and lemma = 'Sozialkunde';

update public.vocabulary_entries
set
  translation = 'small town',
  updated_at = now()
where id = 'a6d5b668-aa76-4d7a-aad8-226194d775d6' and lemma = 'Kleinstadt';

update public.vocabulary_entries
set
  translation = 'main clause',
  updated_at = now()
where id = 'a713a4d8-7e12-4863-89db-cf0eecf5834d' and lemma = 'Hauptsatz';

update public.vocabulary_entries
set
  translation = 'relative pronoun',
  updated_at = now()
where id = 'a77451dd-917e-4b9d-b8ac-a50b76303ca1' and lemma = 'Relativpronomen';

update public.vocabulary_entries
set
  translation = 'garage',
  updated_at = now()
where id = 'a88f256e-3af7-4a3e-97f4-20bb714a42bc' and lemma = 'Garage';

update public.vocabulary_entries
set
  translation = 'to justify',
  example_translation = 'Would you justify that?',
  updated_at = now()
where id = 'a8972b82-4cde-419d-b472-b5cd6828e1c6' and lemma = 'begründen';

update public.vocabulary_entries
set
  translation = 'at all',
  updated_at = now()
where id = 'a8a5a171-8875-40e2-bce9-1ca246e9f7ad' and lemma = 'überhaupt';

update public.vocabulary_entries
set
  translation = 'fitness tracker',
  updated_at = now()
where id = 'a8cfeacb-9f7d-4cad-bc86-210a0c05d5f7' and lemma = 'Fitness-Tracker';

update public.vocabulary_entries
set
  translation = 'farm',
  updated_at = now()
where id = 'a8e2cd09-1a1d-4011-be99-48d9db71de25' and lemma = 'Bauernhof';

update public.vocabulary_entries
set
  translation = 'protagonist',
  example_translation = 'The main character is a young person.',
  updated_at = now()
where id = 'a91839c7-8855-451b-a95d-436b5af82c48' and lemma = 'Hauptperson';

update public.vocabulary_entries
set
  translation = 'houseboat',
  updated_at = now()
where id = 'a9cf3c6d-34a1-473f-b7fe-d43278dc77c0' and lemma = 'Hausboot';

update public.vocabulary_entries
set
  meaning = 'school club; working group',
  translation = 'school club; working group',
  updated_at = now()
where id = 'a9d077a3-4cba-497d-9a14-15a2d022587f' and lemma = 'AG';

update public.vocabulary_entries
set
  translation = 'to decide',
  example_sentence = 'Ich muss mich entscheiden.',
  example_translation = 'I have to decide.',
  verb_forms = '[{"form":"entscheiden","meaning":"to decide"},{"form":"entscheide","meaning":"present: ich"},{"form":"entscheidest","meaning":"present: du"},{"form":"entscheidet","meaning":"present: er/sie/es"},{"form":"entschied","meaning":"past: ich"},{"form":"entschieden","meaning":"past participle"},{"form":"entscheide","meaning":"imperative singular"},{"form":"entscheidet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'a9ed3990-7709-4c3b-b95a-0f3d9d2a1ab9' and lemma = 'entscheiden';

update public.vocabulary_entries
set
  translation = 'to advise',
  verb_forms = '[{"form":"beraten","meaning":"to advise"},{"form":"berate","meaning":"present: ich"},{"form":"berätst","meaning":"present: du"},{"form":"berät","meaning":"present: er/sie/es"},{"form":"beriet","meaning":"past: ich"},{"form":"beraten","meaning":"past participle"},{"form":"berate","meaning":"imperative singular"},{"form":"beratet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'aa47de30-13e2-43dd-bbbb-0c600f3207ff' and lemma = 'beraten';

update public.vocabulary_entries
set
  translation = 'lifelong',
  example_sentence = 'Lebenslanges Lernen ist wichtig.',
  example_translation = 'Lifelong learning is important.',
  updated_at = now()
where id = 'aa6c61ad-a0d2-4a59-af1f-34366ac971bc' and lemma = 'lebenslang';

update public.vocabulary_entries
set
  translation = 'fear',
  updated_at = now()
where id = 'aa8c94ab-7119-47aa-9a13-d0a06accba6a' and lemma = 'Angst';

update public.vocabulary_entries
set
  translation = 'classroom',
  updated_at = now()
where id = 'aa93d6ee-44a6-459d-bdd7-ef05e7f6d7c1' and lemma = 'Klassenzimmer';

update public.vocabulary_entries
set
  translation = 'bank clerk',
  updated_at = now()
where id = 'aae663f7-5223-4a7b-8ba0-9b5ceeccedb3' and lemma = 'Bankkaufmann';

update public.vocabulary_entries
set
  translation = 'following',
  updated_at = now()
where id = 'ab111ab9-de42-4f94-897c-61e74c617d39' and lemma = 'folgend';

update public.vocabulary_entries
set
  translation = 'destiny',
  updated_at = now()
where id = 'abc90529-309c-42ae-b8a2-80244ff43f9e' and lemma = 'Schicksal';

update public.vocabulary_entries
set
  translation = 'play',
  updated_at = now()
where id = 'abddde16-70c9-4841-9ca9-16e2a53ed40e' and lemma = 'Theaterstück';

update public.vocabulary_entries
set
  translation = 'unfurnished',
  example_translation = 'The room was unfurnished.',
  updated_at = now()
where id = 'ac085067-2718-49db-9a47-f13f4bccfff5' and lemma = 'unmöbliert';

update public.vocabulary_entries
set
  translation = 'geriatric nurse',
  updated_at = now()
where id = 'ac10511c-df80-4bf7-bc50-f53a8c4e86b3' and lemma = 'Altenpflegerin';

update public.vocabulary_entries
set
  translation = 'conjugated',
  example_sentence = 'Das Verb ist konjugiert.',
  example_translation = 'The verb is conjugated.',
  updated_at = now()
where id = 'ac12220d-be7b-4236-bfae-96924df537c0' and lemma = 'konjugiert';

update public.vocabulary_entries
set
  meaning = 'broadcast; programme; shipment',
  translation = 'broadcast; shipment',
  updated_at = now()
where id = 'ac2cd7ea-969b-425f-bb14-faea25710d0a' and lemma = 'Sendung';

update public.vocabulary_entries
set
  translation = 'opinion',
  updated_at = now()
where id = 'ac4ba005-a135-4e39-bff3-de4bd4a2493f' and lemma = 'Meinung';

update public.vocabulary_entries
set
  translation = 'bank clerk',
  updated_at = now()
where id = 'ac79b17a-21a8-4211-a343-107e17f91042' and lemma = 'Bankkauffrau';

update public.vocabulary_entries
set
  translation = 'consequence',
  updated_at = now()
where id = 'ac84d1fd-5805-4d26-86b8-7db6cd388639' and lemma = 'Folge';

update public.vocabulary_entries
set
  translation = 'cruise',
  updated_at = now()
where id = 'acbb9d9e-0308-488b-9dec-94be4289d3a0' and lemma = 'Kreuzfahrt';

update public.vocabulary_entries
set
  translation = 'to talk',
  verb_forms = '[{"form":"unterhalten","meaning":"to talk"},{"form":"unterhalte","meaning":"present: ich"},{"form":"unterhältst","meaning":"present: du"},{"form":"unterhält","meaning":"present: er/sie/es"},{"form":"unterhielt","meaning":"past: ich"},{"form":"unterhalten","meaning":"past participle"},{"form":"unterhalte","meaning":"imperative singular"},{"form":"unterhaltet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'ad25f396-d23f-4b9f-9b17-1e39fd18065d' and lemma = 'unterhalten';

update public.vocabulary_entries
set
  translation = 'tree house',
  updated_at = now()
where id = 'ad2da78a-b8a5-4dda-b627-59f80b987a87' and lemma = 'Baumhaus';

update public.vocabulary_entries
set
  translation = 'art',
  updated_at = now()
where id = 'ad965b1d-1140-47f0-9b7d-b8ca5da764b9' and lemma = 'Kunst';

update public.vocabulary_entries
set
  translation = 'music',
  updated_at = now()
where id = 'af8e28b4-6239-4ef9-a600-653600a7894b' and lemma = 'Musik';

update public.vocabulary_entries
set
  translation = 'divorced',
  updated_at = now()
where id = 'afc518e1-d633-4f24-b356-5116f6d62bb3' and lemma = 'geschieden';

update public.vocabulary_entries
set
  example_sentence = 'Ich habe heute Blut gespendet.',
  example_translation = 'I donated blood today.',
  updated_at = now()
where id = 'afd04005-a055-4628-a1a4-9524b37bc79d' and lemma = 'spenden';

update public.vocabulary_entries
set
  translation = 'relative clause',
  updated_at = now()
where id = 'b00946f3-c4ad-44ab-8a26-5b0810cbc585' and lemma = 'Relativsatz';

update public.vocabulary_entries
set
  translation = 'forest',
  updated_at = now()
where id = 'b03388be-dbc7-453e-a396-f2a449aa03dd' and lemma = 'Wald';

update public.vocabulary_entries
set
  translation = 'about what',
  updated_at = now()
where id = 'b13fe480-f910-4efc-9ff5-98843f844fee' and lemma = 'worum';

update public.vocabulary_entries
set
  meaning = 'after that; on it',
  translation = 'after that; on it',
  updated_at = now()
where id = 'b14841fa-0924-4dde-a57c-ada849c50ccb' and lemma = 'darauf';

update public.vocabulary_entries
set
  translation = 'fascinating',
  updated_at = now()
where id = 'b1c9eb13-0b1f-47cb-95df-ff36bcf51483' and lemma = 'faszinierend';

update public.vocabulary_entries
set
  translation = 'such a',
  updated_at = now()
where id = 'b25fd061-1667-4ba4-91b5-cfb0981f293d' and lemma = 'so ein';

update public.vocabulary_entries
set
  translation = 'company / business',
  updated_at = now()
where id = 'b298cd8c-0e6d-4f2a-9040-99405999a503' and lemma = 'Betrieb';

update public.vocabulary_entries
set
  translation = 'school uniform',
  updated_at = now()
where id = 'b2d588aa-b93e-411e-8573-24d7f76dcd0a' and lemma = 'Schuluniform';

update public.vocabulary_entries
set
  translation = 'climate change',
  updated_at = now()
where id = 'b3a137d3-7b18-42fb-86cf-7747f2043f95' and lemma = 'Klimawandel';

update public.vocabulary_entries
set
  translation = 'to post',
  verb_forms = '[{"form":"posten","meaning":"to post"},{"form":"poste","meaning":"present: ich"},{"form":"postest","meaning":"present: du"},{"form":"postet","meaning":"present: er/sie/es"},{"form":"postete","meaning":"past: ich"},{"form":"gepostet","meaning":"past participle"},{"form":"poste","meaning":"imperative singular"},{"form":"postet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'b421fb95-e674-413c-9fee-6c2bc06ada7b' and lemma = 'posten';

update public.vocabulary_entries
set
  example_translation = 'We have to save on rent.',
  updated_at = now()
where id = 'b489f652-a4a3-4c73-bd70-d7a3f6a711ac' and lemma = 'Miete sparen';

update public.vocabulary_entries
set
  translation = 'employer',
  updated_at = now()
where id = 'b50402c7-508d-4379-a11a-d2f4f2027cd1' and lemma = 'Arbeitgeberin';

update public.vocabulary_entries
set
  translation = 'musician',
  updated_at = now()
where id = 'b648315c-dde6-4889-a639-9de377c81f5d' and lemma = 'Musikerin';

update public.vocabulary_entries
set
  translation = 'chemistry',
  updated_at = now()
where id = 'b69d0b94-82bb-4ff7-be71-bad33d7a94d8' and lemma = 'Chemie';

update public.vocabulary_entries
set
  translation = 'question form',
  updated_at = now()
where id = 'b6dee20d-dfc6-4dc4-8f61-8136d973fdca' and lemma = 'Frageform';

update public.vocabulary_entries
set
  translation = 'to be right',
  updated_at = now()
where id = 'b965e148-23f5-46bf-896b-2d50976e7307' and lemma = 'recht haben';

update public.vocabulary_entries
set
  translation = 'reduced',
  updated_at = now()
where id = 'b97bebd3-8763-456e-b014-9de98797799b' and lemma = 'ermäßigt';

update public.vocabulary_entries
set
  translation = 'survey',
  updated_at = now()
where id = 'b98c5e01-7056-4f8d-b84b-f59feae79f8b' and lemma = 'Umfrage';

update public.vocabulary_entries
set
  translation = 'city map',
  updated_at = now()
where id = 'b996c768-4a3c-4501-9a48-26ed86f591f2' and lemma = 'Stadtplan';

update public.vocabulary_entries
set
  meaning = 'honest; really',
  translation = 'honest; really',
  updated_at = now()
where id = 'ba425bef-c0e4-4fd3-822a-7b3790e2ab5c' and lemma = 'ehrlich';

update public.vocabulary_entries
set
  translation = 'comfort',
  example_sentence = 'Das Hotel bietet viel Komfort.',
  example_translation = 'The hotel offers a lot of comfort.',
  updated_at = now()
where id = 'ba695391-5267-4044-aab6-bf1405d36cd0' and lemma = 'Komfort';

update public.vocabulary_entries
set
  translation = 'able to work in a team',
  updated_at = now()
where id = 'bac28c51-6d15-4438-a87a-3b5963acd515' and lemma = 'teamfähig';

update public.vocabulary_entries
set
  translation = 'preparation',
  updated_at = now()
where id = 'badcc96c-c24c-4014-add5-f1921568db35' and lemma = 'Vorbereitung';

update public.vocabulary_entries
set
  translation = 'impressive',
  updated_at = now()
where id = 'bafada60-8264-480e-8487-a6c6ac0f75fd' and lemma = 'beeindruckend';

update public.vocabulary_entries
set
  translation = 'dissatisfied',
  updated_at = now()
where id = 'bb4651d8-de0a-4f47-b0ba-2f521fc1ffd6' and lemma = 'unzufrieden';

update public.vocabulary_entries
set
  translation = 'parking lot',
  updated_at = now()
where id = 'bb9bdcd5-5f18-4917-808f-73daeb74c001' and lemma = 'Parkplatz';

update public.vocabulary_entries
set
  translation = 'taste',
  updated_at = now()
where id = 'bbba66e0-47f8-4c85-8da1-95e8396e0bb7' and lemma = 'Geschmack';

update public.vocabulary_entries
set
  translation = 'holidays',
  updated_at = now()
where id = 'bbe05a8e-00cc-41e4-8ab9-5c7fcb19ee16' and lemma = 'Ferien';

update public.vocabulary_entries
set
  translation = 'rent',
  updated_at = now()
where id = 'bc84459c-0442-4851-ac6b-52b0deb34100' and lemma = 'Miete';

update public.vocabulary_entries
set
  translation = 'to change',
  updated_at = now()
where id = 'bcd3593c-58b8-4fba-a68a-6ef43fa7043d' and lemma = 'ändern';

update public.vocabulary_entries
set
  translation = 'lots of fun',
  updated_at = now()
where id = 'bdb0878e-642a-4279-8082-cf19b2e51177' and lemma = 'Riesenspaß';

update public.vocabulary_entries
set
  translation = 'attic',
  updated_at = now()
where id = 'bdff0b59-c4a4-42af-9df2-232174d6ef02' and lemma = 'Dachboden';

update public.vocabulary_entries
set
  meaning = 'short description',
  translation = 'short description',
  updated_at = now()
where id = 'be3314b2-44cb-4407-9242-e2b2a3f80c0e' and lemma = 'Kurzbeschreibung';

update public.vocabulary_entries
set
  translation = 'nurse',
  updated_at = now()
where id = 'bec053c0-e6db-419c-95c1-4c10d9a3a25a' and lemma = 'Krankenschwester';

update public.vocabulary_entries
set
  translation = 'secondary modern school',
  updated_at = now()
where id = 'bf16ada1-f0a0-4024-9111-608697fe0a26' and lemma = 'Realschule';

update public.vocabulary_entries
set
  translation = 'refugee',
  updated_at = now()
where id = 'bf658903-e7f0-46c6-aa6a-afb7f3365ffa' and lemma = 'Flüchtling';

update public.vocabulary_entries
set
  lemma = 'einrichten',
  meaning = 'to furnish; to set up',
  translation = 'to furnish; to set up',
  verb_forms = '[{"form":"einrichten","meaning":"to furnish; to set up"},{"form":"richte ein","meaning":"present: ich"},{"form":"richtest ein","meaning":"present: du"},{"form":"richtet ein","meaning":"present: er/sie/es"},{"form":"richtete ein","meaning":"past: ich"},{"form":"eingerichtet","meaning":"past participle"},{"form":"richte ein","meaning":"imperative singular"},{"form":"richtet ein","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'c00e0b5d-e0ad-45e0-99fd-d5f02a5840ae' and lemma = 'richten';

update public.vocabulary_entries
set
  translation = 'difficult',
  example_sentence = 'Die Aufgabe ist schwierig.',
  example_translation = 'The task is difficult.',
  updated_at = now()
where id = 'c0196d18-3dc6-477c-8796-a062343b886d' and lemma = 'schwierig';

update public.vocabulary_entries
set
  translation = 'mountain',
  updated_at = now()
where id = 'c031fb68-502e-4935-bd6c-a6d461dc8a82' and lemma = 'Berg';

update public.vocabulary_entries
set
  translation = 'elementary school',
  updated_at = now()
where id = 'c0734a80-fd13-433f-9c71-a472dac1b493' and lemma = 'Grundschule';

update public.vocabulary_entries
set
  translation = 'to forward',
  verb_forms = '[{"form":"leiten","meaning":"to forward"},{"form":"leite","meaning":"present: ich"},{"form":"leitest","meaning":"present: du"},{"form":"leitet","meaning":"present: er/sie/es"},{"form":"leitete","meaning":"past: ich"},{"form":"geleitet","meaning":"past participle"},{"form":"leite","meaning":"imperative singular"},{"form":"leitet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'c07d4ae8-d3e6-4334-aa53-cc219dae9c5e' and lemma = 'leiten';

update public.vocabulary_entries
set
  translation = 'firefighter',
  updated_at = now()
where id = 'c080af88-619c-4723-b977-3772894877cf' and lemma = 'Feuerwehrmann';

update public.vocabulary_entries
set
  translation = 'that',
  updated_at = now()
where id = 'c0e06cc0-ad58-4f11-b0a7-cae38cc510dd' and lemma = 'dass';

update public.vocabulary_entries
set
  translation = 'to argue',
  verb_forms = '[{"form":"streiten","meaning":"to argue"},{"form":"streite","meaning":"present: ich"},{"form":"streitest","meaning":"present: du"},{"form":"streitet","meaning":"present: er/sie/es"},{"form":"stritt","meaning":"past: ich"},{"form":"gestritten","meaning":"past participle"},{"form":"streite","meaning":"imperative singular"},{"form":"streitet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'c131c991-ec9e-4a63-8c3f-8aeef8b8f30d' and lemma = 'streiten';

update public.vocabulary_entries
set
  translation = 'smartphone',
  updated_at = now()
where id = 'c154a556-124c-4f39-ac8a-1c6331d90d38' and lemma = 'Smartphone';

update public.vocabulary_entries
set
  translation = 'strict',
  updated_at = now()
where id = 'c17992de-a2e8-4fd1-b5c5-03ade55499d2' and lemma = 'streng';

update public.vocabulary_entries
set
  translation = 'to complain',
  verb_forms = '[{"form":"beschweren","meaning":"to complain"},{"form":"beschwere","meaning":"present: ich"},{"form":"beschwerst","meaning":"present: du"},{"form":"beschwert","meaning":"present: er/sie/es"},{"form":"beschwerte","meaning":"past: ich"},{"form":"beschwert","meaning":"past participle"},{"form":"beschwere","meaning":"imperative singular"},{"form":"beschwert","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'c192242a-7230-4d67-9c11-56a895baa530' and lemma = 'beschweren';

update public.vocabulary_entries
set
  translation = 'discussion',
  updated_at = now()
where id = 'c21d7d32-f1b0-478d-adbd-f935186e8116' and lemma = 'Diskussion';

update public.vocabulary_entries
set
  translation = 'Latin',
  updated_at = now()
where id = 'c21f8c18-4c56-4e44-b1ce-eff2b711eeba' and lemma = 'Latein';

update public.vocabulary_entries
set
  translation = 'airport',
  updated_at = now()
where id = 'c25d09c2-c50a-44ef-aa4c-03ad6d8bfcb1' and lemma = 'Flughafen';

update public.vocabulary_entries
set
  translation = 'effective immediately',
  updated_at = now()
where id = 'c27d7318-04e7-442f-bac7-b7a0e8aee29e' and lemma = 'ab sofort';

update public.vocabulary_entries
set
  translation = 'sea view',
  updated_at = now()
where id = 'c4939527-d788-4350-ae5f-3446d4c34680' and lemma = 'Meerblick';

update public.vocabulary_entries
set
  translation = 'to download',
  verb_forms = '[{"form":"downloaden","meaning":"to download"},{"form":"downloade","meaning":"present: ich"},{"form":"downloadest","meaning":"present: du"},{"form":"downloadet","meaning":"present: er/sie/es"},{"form":"downloadete","meaning":"past: ich"},{"form":"downgeloadet","meaning":"past participle"},{"form":"downloade","meaning":"imperative singular"},{"form":"downloadet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'c4bcd557-e7f2-43af-b6ee-620e7e00ef89' and lemma = 'downloaden';

update public.vocabulary_entries
set
  translation = 'deposit',
  updated_at = now()
where id = 'c4df4e3e-5d50-44c0-b01a-55ad71b806b4' and lemma = 'Kaution';

update public.vocabulary_entries
set
  translation = 'security / safety',
  updated_at = now()
where id = 'c526e20c-fd39-47b9-ab58-db7308c70f10' and lemma = 'Sicherheit';

update public.vocabulary_entries
set
  translation = 'forward',
  updated_at = now()
where id = 'c547997b-364d-462e-9dff-5e02360aa271' and lemma = 'vorwärts';

update public.vocabulary_entries
set
  translation = 'lecture',
  updated_at = now()
where id = 'c5e11fdb-cc79-4098-932e-77709bc6a539' and lemma = 'Vorlesung';

update public.vocabulary_entries
set
  translation = 'run',
  updated_at = now()
where id = 'c67e7418-0c8c-4abd-a775-126d3f12cf50' and lemma = 'Lauf';

update public.vocabulary_entries
set
  translation = 'member state',
  updated_at = now()
where id = 'c71fe877-5476-44cc-a98a-91f74973367c' and lemma = 'Mitgliedsland';

update public.vocabulary_entries
set
  translation = 'biology',
  updated_at = now()
where id = 'c78c6f59-0c1d-4ecd-a19f-181790750e81' and lemma = 'Biologie';

update public.vocabulary_entries
set
  translation = 'mathematics',
  updated_at = now()
where id = 'c7a5410c-d184-4045-9b32-a297ebd19ef5' and lemma = 'Mathematik';

update public.vocabulary_entries
set
  translation = 'working / employed',
  updated_at = now()
where id = 'c81116d6-088a-471b-b9b1-c36e1569c103' and lemma = 'berufstätig';

update public.vocabulary_entries
set
  translation = 'pensioner',
  updated_at = now()
where id = 'c97af1c8-7a01-4e88-9e85-4771d304932c' and lemma = 'Rentner';

update public.vocabulary_entries
set
  translation = 'travel agency',
  updated_at = now()
where id = 'c9e5cafd-6ed3-4c74-87fd-82078ef9d580' and lemma = 'Reisebüro';

update public.vocabulary_entries
set
  translation = 'wedding',
  updated_at = now()
where id = 'ca4cf009-27ac-40e6-940c-7480b72ce6eb' and lemma = 'Hochzeit';

update public.vocabulary_entries
set
  translation = 'engaged / busy',
  updated_at = now()
where id = 'cb216359-ef4c-4e89-bad8-1365cd99f36e' and lemma = 'besetzt';

update public.vocabulary_entries
set
  translation = 'hostel',
  updated_at = now()
where id = 'cb283c96-58e4-4b48-a130-c04f16391540' and lemma = 'Hostel';

update public.vocabulary_entries
set
  translation = 'Christmas',
  updated_at = now()
where id = 'cb5f2beb-e486-42d0-ab13-6aa931f1f5be' and lemma = 'Weihnachten';

update public.vocabulary_entries
set
  translation = 'graphic designer',
  updated_at = now()
where id = 'cb863ca7-9a12-467d-b645-465305224975' and lemma = 'Grafikerin';

update public.vocabulary_entries
set
  translation = 'really',
  updated_at = now()
where id = 'cb873914-1acd-48c8-b9b9-22bb20423985' and lemma = 'echt';

update public.vocabulary_entries
set
  translation = 'floor',
  updated_at = now()
where id = 'cc022c66-82cd-4074-ab81-fb10ae892167' and lemma = 'Stock';

update public.vocabulary_entries
set
  translation = 'to laugh',
  verb_forms = '[{"form":"lachen","meaning":"to laugh"},{"form":"lache","meaning":"present: ich"},{"form":"lachst","meaning":"present: du"},{"form":"lacht","meaning":"present: er/sie/es"},{"form":"lachte","meaning":"past: ich"},{"form":"gelacht","meaning":"past participle"},{"form":"lach","meaning":"imperative singular"},{"form":"lacht","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'cc2b9409-8cc3-4aec-afc7-3f516b32b8bd' and lemma = 'lachen';

update public.vocabulary_entries
set
  translation = 'humour',
  updated_at = now()
where id = 'cc33f7d7-92e2-48da-b080-d2e208f22ccc' and lemma = 'Humor';

update public.vocabulary_entries
set
  translation = 'tolerant',
  updated_at = now()
where id = 'cc7ea1ef-96d4-4a29-a979-b9025e61aeb0' and lemma = 'tolerant';

update public.vocabulary_entries
set
  translation = 'to win',
  verb_forms = '[{"form":"gewinnen","meaning":"to win"},{"form":"gewinne","meaning":"present: ich"},{"form":"gewinnst","meaning":"present: du"},{"form":"gewinnt","meaning":"present: er/sie/es"},{"form":"gewann","meaning":"past: ich"},{"form":"gewonnen","meaning":"past participle"},{"form":"gewinn","meaning":"imperative singular"},{"form":"gewinnt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'cc9d15c9-6610-4b31-8390-86bb0571f241' and lemma = 'gewinnen';

update public.vocabulary_entries
set
  translation = 'beach volleyball',
  updated_at = now()
where id = 'ccd10c5b-eb09-4a52-9e51-8449073706f3' and lemma = 'Beachvolleyball';

update public.vocabulary_entries
set
  translation = 'awesome / crazy',
  updated_at = now()
where id = 'cd52f1c5-c102-4059-8fbe-902b84ec760b' and lemma = 'irre';

update public.vocabulary_entries
set
  lemma = 'letzte',
  article = null,
  plural = null,
  pos = 'adjective',
  meaning = 'last',
  translation = 'last',
  example_translation = 'I saw my grandfather last week.',
  updated_at = now()
where id = 'cd66a9b7-b45d-40af-b4bd-d08f268646bc' and lemma = 'Letzte';

update public.vocabulary_entries
set
  translation = 'to be on',
  updated_at = now()
where id = 'cd86cb11-4186-400d-9e4e-db01b35ce872' and lemma = 'an sein';

update public.vocabulary_entries
set
  translation = 'plot',
  updated_at = now()
where id = 'cdd1c800-a8d1-4fcf-9a1a-c56cd7be9567' and lemma = 'Handlung';

update public.vocabulary_entries
set
  translation = 'pilot',
  updated_at = now()
where id = 'cdd900bf-fd4e-42a0-9356-c218dacc69d5' and lemma = 'Pilot';

update public.vocabulary_entries
set
  translation = 'furnished',
  updated_at = now()
where id = 'ce482f08-458f-480e-bd5a-731bdffdb0f5' and lemma = 'möbliert';

update public.vocabulary_entries
set
  translation = 'public',
  updated_at = now()
where id = 'cf3ec352-aad1-4faa-bde4-53af6516dddc' and lemma = 'öffentlich';

update public.vocabulary_entries
set
  translation = 'motor vehicle',
  updated_at = now()
where id = 'cfc97cf4-80c5-4349-811c-40502d1b8e9f' and lemma = 'Kraftfahrzeug';

update public.vocabulary_entries
set
  translation = 'keyboard',
  updated_at = now()
where id = 'd02af639-f070-40b0-aeb4-41d1a6f8623f' and lemma = 'Tastatur';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"steigen","meaning":"to rise; to increase"},{"form":"steige","meaning":"present: ich"},{"form":"steigst","meaning":"present: du"},{"form":"steigt","meaning":"present: er/sie/es"},{"form":"stieg","meaning":"past: ich"},{"form":"gestiegen","meaning":"past participle"},{"form":"steig","meaning":"imperative singular"},{"form":"steigt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd08fa2ed-c6c3-45bc-86d3-5e73aa08763c' and lemma = 'steigen';

update public.vocabulary_entries
set
  meaning = 'so; like that',
  translation = 'so; like that',
  updated_at = now()
where id = 'd0b880a7-d752-4d92-870e-1eaa8f936fb1' and lemma = 'so';

update public.vocabulary_entries
set
  translation = 'similarity',
  updated_at = now()
where id = 'd0bfe38f-fb02-4ff4-9469-34ea0d5246e1' and lemma = 'Gemeinsamkeit';

update public.vocabulary_entries
set
  translation = 'to take care of / complete',
  verb_forms = '[{"form":"erledigen","meaning":"to take care of / complete"},{"form":"erledige","meaning":"present: ich"},{"form":"erledigst","meaning":"present: du"},{"form":"erledigt","meaning":"present: er/sie/es"},{"form":"erledigte","meaning":"past: ich"},{"form":"erledigt","meaning":"past participle"},{"form":"erledige","meaning":"imperative singular"},{"form":"erledigt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd175e96d-3b6c-4fe3-877e-7c36239ef2eb' and lemma = 'erledigen';

update public.vocabulary_entries
set
  translation = 'holiday apartment',
  updated_at = now()
where id = 'd1ba80e5-de09-4ba5-aad4-d53b3deded81' and lemma = 'Ferienwohnung';

update public.vocabulary_entries
set
  translation = 'tidy',
  updated_at = now()
where id = 'd20fde7f-4d23-4fac-8af4-c4979692bcee' and lemma = 'ordentlich';

update public.vocabulary_entries
set
  translation = 'pupil',
  updated_at = now()
where id = 'd27c31ee-ad49-4412-a032-50ff72edfcc2' and lemma = 'Schüler';

update public.vocabulary_entries
set
  translation = 'with each other',
  updated_at = now()
where id = 'd34178ea-0b8e-40d4-b4b2-055e314ea0c3' and lemma = 'miteinander';

update public.vocabulary_entries
set
  translation = 'stupid',
  updated_at = now()
where id = 'd344b7a0-f766-4b98-9610-44232ad273b8' and lemma = 'dumm';

update public.vocabulary_entries
set
  translation = 'optician',
  updated_at = now()
where id = 'd38ad894-4761-4638-a647-2d7859e38b24' and lemma = 'Augenoptiker';

update public.vocabulary_entries
set
  translation = 'bookshelf',
  updated_at = now()
where id = 'd4239ed8-75c6-40e1-a0e8-a9b67fd20337' and lemma = 'Bücherregal';

update public.vocabulary_entries
set
  translation = 'together',
  updated_at = now()
where id = 'd4345c69-a3b4-4b05-98e7-ead8399fa277' and lemma = 'gemeinsam';

update public.vocabulary_entries
set
  translation = 'traffic light',
  updated_at = now()
where id = 'd4925369-38f7-449c-bf58-3c1641f95fc5' and lemma = 'Ampel';

update public.vocabulary_entries
set
  translation = 'pilot',
  updated_at = now()
where id = 'd54e0c19-cba2-42f6-a2ee-715f301f9796' and lemma = 'Pilotin';

update public.vocabulary_entries
set
  translation = 'VR goggles',
  updated_at = now()
where id = 'd62778a2-430e-4638-8a96-6e07957ef7f6' and lemma = 'VR-Brille';

update public.vocabulary_entries
set
  translation = 'radio',
  updated_at = now()
where id = 'd6de83a6-44f8-44e2-a4f3-3e729e2ac15f' and lemma = 'Radio';

update public.vocabulary_entries
set
  translation = 'best',
  updated_at = now()
where id = 'd7297de4-a363-4769-9e1b-f293035f5440' and lemma = 'am besten';

update public.vocabulary_entries
set
  translation = 'fit',
  updated_at = now()
where id = 'd731e636-8d67-4ef4-affd-c2698bb9c1bb' and lemma = 'fit';

update public.vocabulary_entries
set
  translation = 'cable',
  updated_at = now()
where id = 'd739fa60-f85f-4fdb-9fe5-847e410ccfd7' and lemma = 'Kabel';

update public.vocabulary_entries
set
  translation = 'first',
  updated_at = now()
where id = 'd74f036a-b93c-4c8f-8252-2df41303b6f0' and lemma = 'erst mal';

update public.vocabulary_entries
set
  meaning = 'to travel',
  translation = 'to travel',
  verb_forms = '[{"form":"reisen","meaning":"to travel"},{"form":"reise","meaning":"present: ich"},{"form":"reist","meaning":"present: du"},{"form":"reist","meaning":"present: er/sie/es"},{"form":"reiste","meaning":"past: ich"},{"form":"gereist","meaning":"past participle"},{"form":"reise","meaning":"imperative singular"},{"form":"reist","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd7544844-abb8-4f12-aae0-1fc60d7f57dc' and lemma = 'reisen';

update public.vocabulary_entries
set
  translation = 'to die',
  verb_forms = '[{"form":"sterben","meaning":"to die"},{"form":"sterbe","meaning":"present: ich"},{"form":"stirbst","meaning":"present: du"},{"form":"stirbt","meaning":"present: er/sie/es"},{"form":"starb","meaning":"past: ich"},{"form":"gestorben","meaning":"past participle"},{"form":"stirb","meaning":"imperative singular"},{"form":"sterbt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd7dd61c0-7780-464a-a504-ad7e372b3e68' and lemma = 'sterben';

update public.vocabulary_entries
set
  translation = 'class outing',
  updated_at = now()
where id = 'd811dac0-a824-4d49-8a7f-ca0b780a6c64' and lemma = 'Klassenfahrt';

update public.vocabulary_entries
set
  translation = 'superlative',
  updated_at = now()
where id = 'd821420f-d007-4536-ba55-17ff6480686f' and lemma = 'Superlativ';

update public.vocabulary_entries
set
  translation = 'geriatric nurse',
  example_translation = 'The geriatric nurse helps in the home.',
  updated_at = now()
where id = 'd85a79e9-a474-4e82-b154-c042099a94b7' and lemma = 'Altenpfleger';

update public.vocabulary_entries
set
  translation = 'dead',
  updated_at = now()
where id = 'd8d7ab57-7fb2-410c-81ff-0097f0a322fe' and lemma = 'tot';

update public.vocabulary_entries
set
  translation = 'to remember',
  verb_forms = '[{"form":"erinnern","meaning":"to remember"},{"form":"erinnere","meaning":"present: ich"},{"form":"erinnerst","meaning":"present: du"},{"form":"erinnert","meaning":"present: er/sie/es"},{"form":"erinnerte","meaning":"past: ich"},{"form":"erinnert","meaning":"past participle"},{"form":"erinnere","meaning":"imperative singular"},{"form":"erinnert","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd8d8ef2c-1498-4c9f-8c5a-a43311497c33' and lemma = 'erinnern';

update public.vocabulary_entries
set
  translation = 'although',
  example_sentence = 'Obwohl es regnet, gehe ich spazieren.',
  example_translation = 'Although it is raining, I am going for a walk.',
  updated_at = now()
where id = 'd8f5a124-f72d-4deb-95ac-489d265ab0c4' and lemma = 'obwohl';

update public.vocabulary_entries
set
  translation = 'to surf',
  example_sentence = 'Ich surfe gern im Internet.',
  example_translation = 'I like surfing the internet.',
  verb_forms = '[{"form":"surfen","meaning":"to surf"},{"form":"surfe","meaning":"present: ich"},{"form":"surfst","meaning":"present: du"},{"form":"surft","meaning":"present: er/sie/es"},{"form":"surfte","meaning":"past: ich"},{"form":"gesurft","meaning":"past participle"},{"form":"surf","meaning":"imperative singular"},{"form":"surft","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd98d77ff-c0ae-40b8-8123-39ff28c0bcfe' and lemma = 'surfen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"spielen","meaning":"to play; to be set in"},{"form":"spiele","meaning":"present: ich"},{"form":"spielst","meaning":"present: du"},{"form":"spielt","meaning":"present: er/sie/es"},{"form":"spielte","meaning":"past: ich"},{"form":"gespielt","meaning":"past participle"},{"form":"spiel","meaning":"imperative singular"},{"form":"spielt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd9ebbd18-56fb-4102-99eb-e52751af2923' and lemma = 'spielen';

update public.vocabulary_entries
set
  translation = 'Chinese (language)',
  updated_at = now()
where id = 'd9f990c0-5881-46a7-8f43-19fb08089b99' and lemma = 'Chinesisch';

update public.vocabulary_entries
set
  translation = 'move in',
  updated_at = now()
where id = 'da7e4eac-a95e-417f-afbf-ae2452256629' and lemma = 'Einzug';

update public.vocabulary_entries
set
  translation = 'fan',
  updated_at = now()
where id = 'daa05ec4-f5d6-4ae4-892a-eabde3e3fd38' and lemma = 'Fan';

update public.vocabulary_entries
set
  translation = 'advertising agency',
  updated_at = now()
where id = 'db4ef1a9-2ee1-420a-80b8-25be85d35a51' and lemma = 'Werbeagentur';

update public.vocabulary_entries
set
  translation = 'further training',
  updated_at = now()
where id = 'db7982dd-bb59-484a-915e-4744963352ee' and lemma = 'Weiterbildung';

update public.vocabulary_entries
set
  translation = 'to scan',
  verb_forms = '[{"form":"scannen","meaning":"to scan"},{"form":"scanne","meaning":"present: ich"},{"form":"scannst","meaning":"present: du"},{"form":"scannt","meaning":"present: er/sie/es"},{"form":"scannte","meaning":"past: ich"},{"form":"gescannt","meaning":"past participle"},{"form":"scanne","meaning":"imperative singular"},{"form":"scannt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'dbb8ad9b-aa44-4c48-a116-4fef6900a771' and lemma = 'scannen';

update public.vocabulary_entries
set
  translation = 'first letter',
  updated_at = now()
where id = 'dbe89ce8-439d-4d9e-99d5-d663e1825b62' and lemma = 'Anfangsbuchstabe';

update public.vocabulary_entries
set
  translation = 'bridge',
  example_translation = 'This bridge isn''t long.',
  updated_at = now()
where id = 'dc0285fc-7a79-414d-9f1c-65da385e9ee7' and lemma = 'Brücke';

update public.vocabulary_entries
set
  translation = 'step',
  updated_at = now()
where id = 'dc24fb38-7a8c-4f47-a521-5d4be6803b8e' and lemma = 'Schritt';

update public.vocabulary_entries
set
  translation = 'English teacher',
  updated_at = now()
where id = 'ddb4e592-9a57-4f51-b76e-fd3f82d873a5' and lemma = 'Englischlehrerin';

update public.vocabulary_entries
set
  translation = 'to change',
  verb_forms = '[{"form":"verändern","meaning":"to change"},{"form":"verändere","meaning":"present: ich"},{"form":"veränderst","meaning":"present: du"},{"form":"verändert","meaning":"present: er/sie/es"},{"form":"veränderte","meaning":"past: ich"},{"form":"verändert","meaning":"past participle"},{"form":"verändere","meaning":"imperative singular"},{"form":"verändert","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'ddef3e6a-ee7e-4553-9c92-b1d79d39da98' and lemma = 'verändern';

update public.vocabulary_entries
set
  translation = 'writer',
  updated_at = now()
where id = 'de1a09f3-536a-438b-8780-76342e481802' and lemma = 'Schriftstellerin';

update public.vocabulary_entries
set
  translation = 'carnival',
  updated_at = now()
where id = 'df125ce8-99e2-4993-926f-370395a93124' and lemma = 'Karneval';

update public.vocabulary_entries
set
  translation = 'indirect',
  example_sentence = 'Das ist ein indirekter Fragesatz.',
  example_translation = 'That is an indirect question.',
  updated_at = now()
where id = 'df12e472-ed57-4c15-9638-db6b5a3706b0' and lemma = 'indirekt';

update public.vocabulary_entries
set
  translation = 'private',
  updated_at = now()
where id = 'df4fda65-3c62-400a-a6fc-f4685d2c99d3' and lemma = 'privat';

update public.vocabulary_entries
set
  translation = 'discount / concession',
  updated_at = now()
where id = 'e085748a-030a-475e-baea-69baf1fd2bdf' and lemma = 'Ermäßigung';

update public.vocabulary_entries
set
  translation = 'handwriting / writing',
  updated_at = now()
where id = 'e0902225-65c0-4dd4-b2ed-72f8a6cfb85a' and lemma = 'Schrift';

update public.vocabulary_entries
set
  translation = 'singer',
  updated_at = now()
where id = 'e0fab6be-b2ae-4a89-b95d-56aeba9d81a8' and lemma = 'Sänger';

update public.vocabulary_entries
set
  translation = 'customer service',
  updated_at = now()
where id = 'e104862d-5446-4135-82fe-6a5dd7c70039' and lemma = 'Kundenservice';

update public.vocabulary_entries
set
  translation = 'just as',
  updated_at = now()
where id = 'e1292766-d436-46f8-a511-191eac7a7bea' and lemma = 'genauso';

update public.vocabulary_entries
set
  translation = 'guest room',
  updated_at = now()
where id = 'e143bb0a-be45-4132-9ef4-18be59ffd28a' and lemma = 'Gästezimmer';

update public.vocabulary_entries
set
  translation = 'fitness tip',
  updated_at = now()
where id = 'e22fd1cf-0f8a-47c9-8a19-85e6924628e4' and lemma = 'Fitness-Tipp';

update public.vocabulary_entries
set
  translation = 'world association',
  updated_at = now()
where id = 'e39da6a8-f6ef-4f75-99ef-244c9b32c5eb' and lemma = 'Weltverband';

update public.vocabulary_entries
set
  translation = 'football world champion',
  updated_at = now()
where id = 'e3b5c7b6-f3f9-4782-ac1e-ffa80c081e92' and lemma = 'Fußballweltmeister';

update public.vocabulary_entries
set
  translation = 'professional life',
  updated_at = now()
where id = 'e4071862-2a42-414e-86e4-c99793aa7b57' and lemma = 'Berufsleben';

update public.vocabulary_entries
set
  verb_forms = null,
  updated_at = now()
where id = 'e44f7a8c-3d4c-426d-a79f-79121dd0ff71' and lemma = 'Verbindung';

update public.vocabulary_entries
set
  translation = 'at least',
  updated_at = now()
where id = 'e45c6a81-2692-4fe1-bac4-770aeea5a2e8' and lemma = 'wenigstens';

update public.vocabulary_entries
set
  translation = 'true',
  updated_at = now()
where id = 'e5444628-03e1-418d-9e1c-4b88b0710ad5' and lemma = 'wahr';

update public.vocabulary_entries
set
  pos = 'adverb',
  translation = 'further',
  updated_at = now()
where id = 'e545345f-e917-42da-b94d-9f318646261a' and lemma = 'weiter';

update public.vocabulary_entries
set
  translation = 'voluntary work / honorary post',
  example_sentence = 'Er hat ein Ehrenamt in der Gemeinde.',
  example_translation = 'He has an honorary post in the community.',
  updated_at = now()
where id = 'e5470e75-b1cd-40ba-9164-2fbcab92bde2' and lemma = 'Ehrenamt';

update public.vocabulary_entries
set
  translation = 'football world champion',
  updated_at = now()
where id = 'e6befa9f-a587-4dce-a018-b58019e51316' and lemma = 'Fußballweltmeisterin';

update public.vocabulary_entries
set
  translation = 'additional costs / utilities',
  updated_at = now()
where id = 'e70cc43f-860a-45a0-9b74-c5c11a15a249' and lemma = 'Nebenkosten';

update public.vocabulary_entries
set
  translation = 'romantic',
  updated_at = now()
where id = 'e75fc5dc-2be9-46b7-b6dc-6380a43863fc' and lemma = 'romantisch';

update public.vocabulary_entries
set
  translation = 'heating',
  updated_at = now()
where id = 'e79f8233-8c13-424f-9866-90aff6b3ab4c' and lemma = 'Heizung';

update public.vocabulary_entries
set
  translation = 'document',
  updated_at = now()
where id = 'e8394948-2f59-428a-ad63-66bc80e3cf33' and lemma = 'Dokument';

update public.vocabulary_entries
set
  translation = 'musician',
  updated_at = now()
where id = 'e84df63d-98b7-4f92-9e13-d054f1513878' and lemma = 'Musiker';

update public.vocabulary_entries
set
  translation = 'silent',
  updated_at = now()
where id = 'e864bc98-b377-4bd9-8425-ae9fb5b816e1' and lemma = 'still';

update public.vocabulary_entries
set
  translation = 'fantasy film',
  updated_at = now()
where id = 'e872ebde-5db5-43b0-886b-ef62a82ccb5f' and lemma = 'Fantasy-Film';

update public.vocabulary_entries
set
  translation = 'successful',
  updated_at = now()
where id = 'e9108ac2-7d95-44e7-9e7b-bf1aa7b6b1ee' and lemma = 'erfolgreich';

update public.vocabulary_entries
set
  translation = 'speaker',
  example_sentence = 'Der Lautsprecher ist sehr laut.',
  example_translation = 'The speaker is very loud.',
  updated_at = now()
where id = 'ea308607-1218-4cd1-8ea0-189808e0f002' and lemma = 'Lautsprecher';

update public.vocabulary_entries
set
  translation = 'like',
  updated_at = now()
where id = 'ea92d406-f43b-43b4-a14d-364de0f6e3c3' and lemma = 'Like';

update public.vocabulary_entries
set
  pos = 'adverb',
  translation = 'suddenly',
  updated_at = now()
where id = 'eae90386-5b64-46b6-9a75-b3cfcdb8395d' and lemma = 'plötzlich';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"sagen","meaning":"to say; to tell"},{"form":"sage","meaning":"present: ich"},{"form":"sagst","meaning":"present: du"},{"form":"sagt","meaning":"present: er/sie/es"},{"form":"sagte","meaning":"past: ich"},{"form":"gesagt","meaning":"past participle"},{"form":"sag","meaning":"imperative singular"},{"form":"sagt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'eae96428-be1b-4a90-b2ff-bd8581833071' and lemma = 'sagen';

update public.vocabulary_entries
set
  translation = 'quite',
  updated_at = now()
where id = 'eafd8f17-28e1-4914-a8f8-ae3d11b048af' and lemma = 'ziemlich';

update public.vocabulary_entries
set
  translation = 'social',
  example_sentence = 'Sie leisten soziale Arbeit.',
  example_translation = 'They do social work.',
  updated_at = now()
where id = 'eb67ce4c-a09b-46f3-9de4-729490021702' and lemma = 'sozial';

update public.vocabulary_entries
set
  translation = 'detached house',
  example_translation = 'They have a detached house.',
  updated_at = now()
where id = 'ec25adbc-2e45-4c7f-9dc0-c798c16e3ec3' and lemma = 'Einfamilienhaus';

update public.vocabulary_entries
set
  translation = 'experience',
  updated_at = now()
where id = 'ec847b1e-f478-4160-bd0d-2c8cfc51923e' and lemma = 'Erfahrung';

update public.vocabulary_entries
set
  translation = 'to use',
  example_sentence = 'Ich nutze das Internet jeden Tag.',
  example_translation = 'I use the internet every day.',
  verb_forms = '[{"form":"nutzen","meaning":"to use"},{"form":"nutze","meaning":"present: ich"},{"form":"nutzt","meaning":"present: du"},{"form":"nutzt","meaning":"present: er/sie/es"},{"form":"nutzte","meaning":"past: ich"},{"form":"genutzt","meaning":"past participle"},{"form":"nutze","meaning":"imperative singular"},{"form":"nutzt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'ec9b7e37-8c6d-4e9c-b2da-b24083d43600' and lemma = 'nutzen';

update public.vocabulary_entries
set
  translation = 'painter',
  updated_at = now()
where id = 'ed05cd5a-b6aa-42d6-a925-1d1429db782a' and lemma = 'Maler';

update public.vocabulary_entries
set
  translation = 'to order',
  verb_forms = '[{"form":"bestellen","meaning":"to order"},{"form":"bestelle","meaning":"present: ich"},{"form":"bestellst","meaning":"present: du"},{"form":"bestellt","meaning":"present: er/sie/es"},{"form":"bestellte","meaning":"past: ich"},{"form":"bestellt","meaning":"past participle"},{"form":"bestell","meaning":"imperative singular"},{"form":"bestellt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'ed3fcb67-4377-461b-9df7-f74bd16654b6' and lemma = 'bestellen';

update public.vocabulary_entries
set
  translation = 'would',
  updated_at = now()
where id = 'ee9c689a-f228-4976-8bed-58ebc47ec1ed' and lemma = 'würden';

update public.vocabulary_entries
set
  translation = 'to arrange to meet',
  verb_forms = '[{"form":"verabreden","meaning":"to arrange to meet"},{"form":"verabrede","meaning":"present: ich"},{"form":"verabredest","meaning":"present: du"},{"form":"verabredet","meaning":"present: er/sie/es"},{"form":"verabredete","meaning":"past: ich"},{"form":"verabredet","meaning":"past participle"},{"form":"verabrede","meaning":"imperative singular"},{"form":"verabredet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'eea306d3-281a-44c5-a2f1-517b870092ed' and lemma = 'verabreden';

update public.vocabulary_entries
set
  translation = 'to thank',
  verb_forms = '[{"form":"bedanken","meaning":"to thank"},{"form":"bedanke","meaning":"present: ich"},{"form":"bedankst","meaning":"present: du"},{"form":"bedankt","meaning":"present: er/sie/es"},{"form":"bedankte","meaning":"past: ich"},{"form":"bedankt","meaning":"past participle"},{"form":"bedanke","meaning":"imperative singular"},{"form":"bedankt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'eebf8b42-f408-460f-9d42-c642c3861f48' and lemma = 'bedanken';

update public.vocabulary_entries
set
  translation = 'employee',
  example_sentence = 'Die Angestellte arbeitet im Büro.',
  example_translation = 'The employee works in the office.',
  updated_at = now()
where id = 'f09b2393-9738-4b38-9c5c-88c08d276d75' and lemma = 'Angestellte';

update public.vocabulary_entries
set
  meaning = 'line; pipe',
  translation = 'line; pipe',
  updated_at = now()
where id = 'f13e3516-8f30-461f-875e-67ed9d263018' and lemma = 'Leitung';

update public.vocabulary_entries
set
  translation = 'advantage',
  updated_at = now()
where id = 'f14785c0-89de-4caa-a8dd-c7fc08c5a9ae' and lemma = 'Vorteil';

update public.vocabulary_entries
set
  translation = 'school type',
  updated_at = now()
where id = 'f21ee0ec-fbfc-4641-8fbd-338ad78db226' and lemma = 'Schultyp';

update public.vocabulary_entries
set
  translation = 'funny',
  updated_at = now()
where id = 'f224a556-44b4-4f80-a642-f90c49b7416a' and lemma = 'witzig';

update public.vocabulary_entries
set
  translation = 'processual passive',
  updated_at = now()
where id = 'f26e27d7-6dad-4a1c-8420-36a7bf6468df' and lemma = 'Vorgangspassiv';

update public.vocabulary_entries
set
  translation = 'narrow',
  updated_at = now()
where id = 'f34cbf0f-2e88-4d55-af2c-1181e52d1724' and lemma = 'schmal';

update public.vocabulary_entries
set
  translation = 'horse',
  updated_at = now()
where id = 'f36fb8d3-38a3-48ee-84e0-596787c7ce55' and lemma = 'Pferd';

update public.vocabulary_entries
set
  translation = 'chest of drawers',
  example_translation = 'There are two chests of drawers in this room.',
  updated_at = now()
where id = 'f3cdb85b-cc4b-486d-a0a1-b0f0455e96c4' and lemma = 'Kommode';

update public.vocabulary_entries
set
  translation = 'exciting',
  updated_at = now()
where id = 'f43dbbb1-333d-49fa-9c2f-4d493074bd1a' and lemma = 'spannend';

update public.vocabulary_entries
set
  translation = 'cover letter',
  updated_at = now()
where id = 'f4b2c700-9295-43c4-8a40-f89c35804111' and lemma = 'Anschreiben';

update public.vocabulary_entries
set
  translation = 'enthusiastic',
  updated_at = now()
where id = 'f4d0d706-8f09-4238-b4c0-dcf3b9e631eb' and lemma = 'begeistert';

update public.vocabulary_entries
set
  translation = 'daft',
  updated_at = now()
where id = 'f4dacb1e-334f-4aa4-bcf9-3e858b744aee' and lemma = 'blöd';

update public.vocabulary_entries
set
  translation = 'e-book reader',
  updated_at = now()
where id = 'f547e3c2-aa0d-4eca-9df8-e33ef2fa61c8' and lemma = 'E-Book-Reader';

update public.vocabulary_entries
set
  translation = 'to be about',
  verb_forms = '[{"form":"handeln","meaning":"to be about"},{"form":"handle","meaning":"present: ich"},{"form":"handelst","meaning":"present: du"},{"form":"handelt","meaning":"present: er/sie/es"},{"form":"handelte","meaning":"past: ich"},{"form":"gehandelt","meaning":"past participle"},{"form":"handle","meaning":"imperative singular"},{"form":"handelt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'f62309de-c6ab-487c-b98e-bf14c3805479' and lemma = 'handeln';

update public.vocabulary_entries
set
  translation = 'schedule',
  updated_at = now()
where id = 'f67dc112-b71e-44da-bb2b-804afdaa1dac' and lemma = 'Stundenplan';

update public.vocabulary_entries
set
  translation = 'action film',
  updated_at = now()
where id = 'f732e7b7-e7f4-4225-8954-d19c93ccd967' and lemma = 'Actionfilm';

update public.vocabulary_entries
set
  translation = 'physics',
  updated_at = now()
where id = 'f7c7d367-7ed6-49fb-8de6-3595af2880fb' and lemma = 'Physik';

update public.vocabulary_entries
set
  translation = 'vase',
  updated_at = now()
where id = 'f7d61c0a-68d0-4ebb-bdef-895adef2df6c' and lemma = 'Vase';

update public.vocabulary_entries
set
  meaning = 'to vote; to choose',
  translation = 'to vote; to choose',
  verb_forms = '[{"form":"wählen","meaning":"to vote; to choose"},{"form":"wähle","meaning":"present: ich"},{"form":"wählst","meaning":"present: du"},{"form":"wählt","meaning":"present: er/sie/es"},{"form":"wählte","meaning":"past: ich"},{"form":"gewählt","meaning":"past participle"},{"form":"wähle","meaning":"imperative singular"},{"form":"wählt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'f80ba144-94c0-44d6-8060-7fee48e73ab3' and lemma = 'wählen';

update public.vocabulary_entries
set
  translation = 'to programme',
  verb_forms = '[{"form":"programmieren","meaning":"to programme"},{"form":"programmiere","meaning":"present: ich"},{"form":"programmierst","meaning":"present: du"},{"form":"programmiert","meaning":"present: er/sie/es"},{"form":"programmierte","meaning":"past: ich"},{"form":"programmiert","meaning":"past participle"},{"form":"programmiere","meaning":"imperative singular"},{"form":"programmiert","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'f89d493b-435f-4e4f-ba48-352fab5f1902' and lemma = 'programmieren';

update public.vocabulary_entries
set
  translation = 'connection',
  updated_at = now()
where id = 'f8a059de-ccfc-4284-9a1c-3dde5ef85cb3' and lemma = 'Verbindung';

update public.vocabulary_entries
set
  meaning = 'last; lastly',
  translation = 'last; lastly',
  updated_at = now()
where id = 'f9516d23-97ad-4bba-a9f9-d3a6ab3bb8ec' and lemma = 'zuletzt';

update public.vocabulary_entries
set
  translation = 'to comment on sth',
  verb_forms = '[{"form":"kommentieren","meaning":"to comment on sth"},{"form":"kommentiere","meaning":"present: ich"},{"form":"kommentierst","meaning":"present: du"},{"form":"kommentiert","meaning":"present: er/sie/es"},{"form":"kommentierte","meaning":"past: ich"},{"form":"kommentiert","meaning":"past participle"},{"form":"kommentiere","meaning":"imperative singular"},{"form":"kommentiert","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'f960c764-2718-4db1-9822-af970aaadebb' and lemma = 'kommentieren';

update public.vocabulary_entries
set
  translation = 'tent',
  updated_at = now()
where id = 'f9a6d740-e63a-436a-9813-d5d6c6ef4512' and lemma = 'Zelt';

update public.vocabulary_entries
set
  translation = 'location',
  updated_at = now()
where id = 'f9bd91d0-b49a-4bcf-9885-ab272c57a3ed' and lemma = 'Lage';

update public.vocabulary_entries
set
  translation = 'shooting',
  updated_at = now()
where id = 'f9c16a81-54bd-4427-9ea3-95cc87b94223' and lemma = 'Shooting';

update public.vocabulary_entries
set
  example_sentence = 'Die Bewohnerin ist sehr freundlich.',
  example_translation = 'The resident is very friendly.',
  updated_at = now()
where id = 'f9e61d43-bb18-4e18-ba4e-11979aad0421' and lemma = 'Bewohnerin';

update public.vocabulary_entries
set
  translation = 'chat',
  updated_at = now()
where id = 'fa21002b-ae83-4976-b06a-f2ad714a75ab' and lemma = 'Chat';

update public.vocabulary_entries
set
  translation = 'half board',
  updated_at = now()
where id = 'fa48aaf1-c306-4eed-a3a4-6fbfbdf8c966' and lemma = 'Halbpension';

update public.vocabulary_entries
set
  translation = 'profile',
  updated_at = now()
where id = 'fab8424f-c8cc-4e22-a66d-d4f0444b7687' and lemma = 'Steckbrief';

update public.vocabulary_entries
set
  translation = 'work environment',
  updated_at = now()
where id = 'fb3d97eb-23b2-4ca7-82dc-065f18f9e1e5' and lemma = 'Arbeitswelt';

update public.vocabulary_entries
set
  translation = 'author',
  updated_at = now()
where id = 'fb6b00d8-0e44-4089-bf19-e7b0649ae670' and lemma = 'Autor';

update public.vocabulary_entries
set
  translation = 'nevertheless',
  updated_at = now()
where id = 'fb9b1b14-139e-4ba1-bbb5-a307c7505825' and lemma = 'trotzdem';

update public.vocabulary_entries
set
  translation = 'part-time / side job',
  updated_at = now()
where id = 'fb9b27ed-7725-4094-829d-e3203a0ed97b' and lemma = 'Nebenjob';

update public.vocabulary_entries
set
  translation = 'economy',
  updated_at = now()
where id = 'fbac280e-5848-4828-b694-0d7808eb9adb' and lemma = 'Wirtschaft';

update public.vocabulary_entries
set
  translation = 'to land',
  verb_forms = '[{"form":"landen","meaning":"to land"},{"form":"lande","meaning":"present: ich"},{"form":"landest","meaning":"present: du"},{"form":"landet","meaning":"present: er/sie/es"},{"form":"landete","meaning":"past: ich"},{"form":"gelandet","meaning":"past participle"},{"form":"lande","meaning":"imperative singular"},{"form":"landet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'fc5779b4-2bce-42a6-ac01-6a8d53a95ba5' and lemma = 'landen';

update public.vocabulary_entries
set
  translation = 'to inform',
  updated_at = now()
where id = 'fc6f2312-4585-48a3-88a7-7e8762e02acf' and lemma = 'informieren';

update public.vocabulary_entries
set
  translation = 'writer',
  updated_at = now()
where id = 'fd0e5300-ede2-41fd-a214-df7f84d58241' and lemma = 'Schriftsteller';

update public.vocabulary_entries
set
  translation = 'full board',
  updated_at = now()
where id = 'fd109256-3ae3-4da9-a036-ac791f81eb56' and lemma = 'Vollpension';

update public.vocabulary_entries
set
  translation = 'laptop',
  updated_at = now()
where id = 'fe50c903-9a79-4e02-8a90-ec727530f67d' and lemma = 'Laptop';

update public.vocabulary_entries
set
  translation = 'passport',
  updated_at = now()
where id = 'ff9fd8f0-e35d-47ce-b57b-654292eb880e' and lemma = 'Reisepass';

update public.vocabulary_entries
set
  translation = 'industry',
  example_sentence = 'Die Industrie ist wichtig für das Land.',
  example_translation = 'Industry is important for the country.',
  updated_at = now()
where id = 'ffb16255-ca5c-4a96-b5e6-69b87b30aaa1' and lemma = 'Industrie';

commit;
