-- ============================================================================
-- Wortara — vocabulary content corrections (Part B of IMPROVEMENTS.md)
-- ----------------------------------------------------------------------------
-- Generated from a read-only snapshot of public.vocabulary_entries
-- (2,521 rows, 2026-12-17). Each update is keyed by the row id and guarded by
-- the current lemma, so a re-run is safe and unrelated rows are never touched.
--
-- Apply after 20261217170000_backup_vocabulary_entries.sql. The backup table
-- keeps the pre-fix values for every row changed here.
--
-- Not included in this migration: B-8 near-duplicates. Those need an editorial
-- decision per pair (merge vs. keep both as separate senses) and deleting a
-- row also cascades user progress rows.
-- ============================================================================

begin;

-- ============================================================================
-- B-1. Corrupted noun lemmas and plurals
-- --------------------------------------------------------------------------
-- Each statement is keyed by the row id and guarded by the current lemma.
-- Example sentences that referred to a different word were replaced too.
-- ============================================================================

update public.vocabulary_entries
set
  lemma = 'Unterstrich',
  plural = 'Unterstriche',
  updated_at = now()
where id = '67a12863-5457-4bbb-94b9-ec67d6ff42b7' and lemma = 'Anterstrich';

update public.vocabulary_entries
set
  lemma = 'Glas',
  plural = 'Gläser',
  example_translation = 'Where is your glass?',
  updated_at = now()
where id = 'b6ca4e03-48c3-47e6-bbf1-85c56dc095a0' and lemma = 'Glasr';

update public.vocabulary_entries
set
  lemma = 'Club',
  plural = 'Clubs',
  updated_at = now()
where id = '8ddc4c49-99a7-42f7-8f10-b0004020e968' and lemma = 'Clob';

update public.vocabulary_entries
set
  lemma = 'Sportclub',
  plural = 'Sportclubs',
  updated_at = now()
where id = 'c8802b82-1757-447a-bce5-606e860fea79' and lemma = 'Spurtclub';

update public.vocabulary_entries
set
  lemma = 'Konzerthaus',
  plural = 'Konzerthäuser',
  updated_at = now()
where id = '40d7e165-d503-4cf7-b483-70274b328583' and lemma = 'Konzerthausr';

update public.vocabulary_entries
set
  lemma = 'Stadttour',
  plural = 'Stadttouren',
  updated_at = now()
where id = '6f68053c-7fad-4fc8-a53d-6305e42b7742' and lemma = 'Stedttour';

update public.vocabulary_entries
set
  lemma = 'Konsonant',
  plural = 'Konsonanten',
  updated_at = now()
where id = 'af09fc1c-9a86-47e9-980f-242374768e72' and lemma = 'Konsonent';

update public.vocabulary_entries
set
  lemma = 'Start',
  plural = 'Starts',
  example_sentence = 'Die Läufer stehen am Start.',
  example_translation = 'The runners are at the starting line.',
  updated_at = now()
where id = 'ae6b592c-6533-4ddd-99eb-3f5c831d4dac' and lemma = 'Stert';

update public.vocabulary_entries
set
  lemma = 'November',
  example_sentence = 'Im November wird es früh dunkel.',
  example_translation = 'In November it gets dark early.',
  updated_at = now()
where id = 'b2307285-a085-407c-924e-680d1e350529' and lemma = 'Novumber';

update public.vocabulary_entries
set
  lemma = 'Getränk',
  plural = 'Getränke',
  example_sentence = 'Das Getränk ist kalt.',
  example_translation = 'The drink is cold.',
  updated_at = now()
where id = 'b2966e6c-66dd-4286-93d5-ec01c9e84aa2' and lemma = 'Getrank';

update public.vocabulary_entries
set
  lemma = 'Verpackung',
  plural = 'Verpackungen',
  updated_at = now()
where id = 'e9c1849f-a37e-4d75-8a4e-caa760115e9f' and lemma = 'Verpeckung';

update public.vocabulary_entries
set
  lemma = 'Kassenzettel',
  updated_at = now()
where id = '8c6510ad-c8bb-41f4-b480-29fccda06bfc' and lemma = 'Kessenzettel';

update public.vocabulary_entries
set
  lemma = 'Cent',
  plural = 'Cents',
  updated_at = now()
where id = '133c16da-fd25-4ea9-9f62-8730a006a054' and lemma = 'Cant';

update public.vocabulary_entries
set
  lemma = 'Umlaut',
  plural = 'Umlaute',
  updated_at = now()
where id = 'c946e376-138f-40cc-8b9a-4dccfdc3cc85' and lemma = 'Amlaut';

update public.vocabulary_entries
set
  lemma = 'Wortende',
  plural = 'Wortenden',
  updated_at = now()
where id = 'f2d7b6f5-940d-48f5-9e2d-77a5352c2132' and lemma = 'Wurtende';

update public.vocabulary_entries
set
  lemma = 'Saxofon',
  plural = 'Saxofone',
  updated_at = now()
where id = '20b8c744-049b-414d-b451-0e2427bed1cd' and lemma = 'Sexofon';

update public.vocabulary_entries
set
  lemma = 'Rollenkarte',
  plural = 'Rollenkarten',
  updated_at = now()
where id = '908f1425-5848-4b22-bf2d-afc47e8feb0b' and lemma = 'Rullenkarte';

update public.vocabulary_entries
set
  lemma = 'Kunde',
  plural = 'Kunden',
  example_sentence = 'Der Kunde bezahlt an der Kasse.',
  example_translation = 'The customer pays at the checkout.',
  updated_at = now()
where id = '5fa6223c-4fb9-4af6-b468-7da7e3bc0a3d' and lemma = 'Konde';

update public.vocabulary_entries
set
  lemma = 'Kundin',
  plural = 'Kundinnen',
  example_sentence = 'Die Kundin fragt nach dem Preis.',
  example_translation = 'The customer asks about the price.',
  updated_at = now()
where id = 'ae0cd607-8504-4b26-a1b5-c4f399d6a2cb' and lemma = 'Kondin';

update public.vocabulary_entries
set
  lemma = 'Überraschungstag',
  plural = 'Überraschungstage',
  updated_at = now()
where id = 'c5cda790-c1fd-4b03-8db0-aea6400e625d' and lemma = 'Überreschungstag';

update public.vocabulary_entries
set
  lemma = 'Packung',
  plural = 'Packungen',
  updated_at = now()
where id = 'fcc9dd2c-90e8-4ac2-b44c-da2756551d08' and lemma = 'Peckung';

update public.vocabulary_entries
set
  lemma = 'Durst',
  updated_at = now()
where id = '7c8bd172-e8ef-4c60-810d-cf4ef4dd2761' and lemma = 'Dorst';

update public.vocabulary_entries
set
  lemma = 'Teller',
  plural = 'Teller',
  example_sentence = 'Der Teller steht auf dem Tisch.',
  example_translation = 'The plate is on the table.',
  updated_at = now()
where id = 'b81f5780-8858-4743-b845-85198a761abe' and lemma = 'Taller';

update public.vocabulary_entries
set
  lemma = 'Wortanfang',
  plural = 'Wortanfänge',
  updated_at = now()
where id = 'f71031ad-bf5d-435f-aa59-36241f5ce5dd' and lemma = 'Wurtanfang';

update public.vocabulary_entries
set
  lemma = 'Wortinnere',
  updated_at = now()
where id = '262d95b2-32fd-4101-8f50-569aae67ccd6' and lemma = 'Wurtinnere';

update public.vocabulary_entries
set
  lemma = 'Passwort',
  plural = 'Passwörter',
  updated_at = now()
where id = '808a145f-b455-457f-94f2-f9188c57792d' and lemma = 'Passwortr';

update public.vocabulary_entries
set
  lemma = 'Ortsangabe',
  plural = 'Ortsangaben',
  updated_at = now()
where id = '2a9da94f-56d7-48a7-b71a-93961ee5f08a' and lemma = 'Artsangabe';

update public.vocabulary_entries
set
  lemma = 'Kontonummer',
  plural = 'Kontonummern',
  updated_at = now()
where id = '4daabe40-b518-4664-9c83-32ec1ef9a531' and lemma = 'Kuntonummer';

update public.vocabulary_entries
set
  lemma = 'Empfängerin',
  plural = 'Empfängerinnen',
  updated_at = now()
where id = 'fc90f399-355e-480e-96da-34217267ccad' and lemma = 'Empfangerin';

update public.vocabulary_entries
set
  lemma = 'Bett',
  plural = 'Betten',
  example_sentence = 'Das Bett ist sehr bequem.',
  example_translation = 'The bed is very comfortable.',
  updated_at = now()
where id = '8e3aef44-5c60-4ece-b2d8-07c965019e22' and lemma = 'Batt';

update public.vocabulary_entries
set
  lemma = 'Verband',
  plural = 'Verbände',
  updated_at = now()
where id = '9bc4b075-ff2a-4cb1-b21f-1d39518ecbcc' and lemma = 'Verbend';

update public.vocabulary_entries
set
  lemma = 'Körperteil',
  plural = 'Körperteile',
  updated_at = now()
where id = '5d61d336-78eb-433a-a48b-f19c3418a556' and lemma = 'Kurperteil';

update public.vocabulary_entries
set
  lemma = 'Pflaster',
  plural = 'Pflaster',
  updated_at = now()
where id = '7f10a2cd-644a-43cc-8aa3-1ea9718a9ddf' and lemma = 'Pflester';

update public.vocabulary_entries
set
  lemma = 'Kopfschmerzen',
  plural = 'Kopfschmerzen',
  example_sentence = 'Ich habe Kopfschmerzen.',
  example_translation = 'I have a headache.',
  updated_at = now()
where id = '9b62e76e-e1b5-47aa-9a4d-41bd6935b31d' and lemma = 'Kupfschmerzen';

update public.vocabulary_entries
set
  lemma = 'Rückenschmerzen',
  plural = 'Rückenschmerzen',
  example_sentence = 'Er hat Rückenschmerzen.',
  example_translation = 'He has back pain.',
  updated_at = now()
where id = 'bd6c3304-d6e0-46e7-9aee-74cccf5a2efd' and lemma = 'Ruckenschmerzen';

update public.vocabulary_entries
set
  lemma = 'Laborantin',
  plural = 'Laborantinnen',
  updated_at = now()
where id = '50a9207b-f6f9-425b-8aa9-6088ff4bbce3' and lemma = 'Laborentin';

update public.vocabulary_entries
set
  lemma = 'Sportlerin',
  plural = 'Sportlerinnen',
  updated_at = now()
where id = 'fd375d4d-e683-4345-bfa5-22a24f11cca1' and lemma = 'Spurtlerin';

update public.vocabulary_entries
set
  lemma = 'Waschmaschine',
  plural = 'Waschmaschinen',
  updated_at = now()
where id = 'b3aa3507-e076-4082-86e7-0addedbe04cc' and lemma = 'Weschmaschine';

update public.vocabulary_entries
set
  lemma = 'Samstagabend',
  plural = 'Samstagabende',
  updated_at = now()
where id = '29b992fa-1c82-4c26-a428-6f1652f50ad6' and lemma = 'Semstagabend';

update public.vocabulary_entries
set
  lemma = 'Anzug',
  plural = 'Anzüge',
  updated_at = now()
where id = 'e3772b42-0f93-4cc2-8ab0-3a9b6e4ee0b3' and lemma = 'Amzug';

update public.vocabulary_entries
set
  lemma = 'Werkstatt',
  plural = 'Werkstätten',
  updated_at = now()
where id = '865c16a5-2bb8-4912-8100-bcdcc383bb52' and lemma = 'Warkstattn';

update public.vocabulary_entries
set
  lemma = 'Orangensaft',
  plural = 'Orangensäfte',
  updated_at = now()
where id = 'a4fa1615-bbab-4b88-aec9-09b8e98c7dfe' and lemma = 'Orengensaft';

update public.vocabulary_entries
set
  lemma = 'Wurst',
  plural = 'Würste',
  example_sentence = 'Die Wurst schmeckt gut.',
  example_translation = 'The sausage tastes good.',
  updated_at = now()
where id = 'f930091a-63b9-4a1e-ae89-b86937c961d9' and lemma = 'Worst';

update public.vocabulary_entries
set
  lemma = 'Unicafé',
  plural = 'Unicafés',
  updated_at = now()
where id = '8a348107-d0d9-4d0e-9faa-20b1851d4c6f' and lemma = 'Anicafé';

update public.vocabulary_entries
set
  lemma = 'Händlerin',
  plural = 'Händlerinnen',
  updated_at = now()
where id = 'b330fe23-6482-4cc7-bdec-789005d47eb4' and lemma = 'Hendlerin';

update public.vocabulary_entries
set
  lemma = 'Klamotten',
  plural = 'Klamotten',
  example_sentence = 'Meine Klamotten sind nass.',
  example_translation = 'My clothes are wet.',
  updated_at = now()
where id = '91948a74-9604-4e43-89ec-6fa6cd4e22a3' and lemma = 'Klamutten';

update public.vocabulary_entries
set
  lemma = 'Untergeschoss',
  plural = 'Untergeschosse',
  updated_at = now()
where id = '7121d900-089b-42b4-a4c3-832d303f03c1' and lemma = 'Antergeschoss';

update public.vocabulary_entries
set
  lemma = 'Shop',
  plural = 'Shops',
  updated_at = now()
where id = '4a3a2678-362a-48af-b701-5014ed5d87da' and lemma = 'Shup';

update public.vocabulary_entries
set
  lemma = 'Flagship-Store',
  plural = 'Flagship-Stores',
  updated_at = now()
where id = '76e45299-1337-4939-a5db-74ea6a2b4145' and lemma = 'Flegship-Store';

update public.vocabulary_entries
set
  lemma = 'Zelt',
  plural = 'Zelte',
  updated_at = now()
where id = '82524488-f97f-491f-9910-3a12e74ed3a7' and lemma = 'Zalt';

update public.vocabulary_entries
set
  lemma = 'Öffnungszeiten',
  plural = 'Öffnungszeiten',
  example_sentence = 'Die Öffnungszeiten stehen an der Tür.',
  example_translation = 'The opening hours are on the door.',
  updated_at = now()
where id = 'bfe2c7f8-b764-4d18-acde-428d085d294b' and lemma = 'Affnungszeiten';

update public.vocabulary_entries
set
  lemma = 'Gepäck',
  example_translation = 'I have already packed my luggage.',
  updated_at = now()
where id = 'cfd7da08-afc9-47a3-81b2-b3795b7e4a28' and lemma = 'Gepack';

update public.vocabulary_entries
set
  lemma = 'Kunst',
  plural = 'Künste',
  example_sentence = 'Die Kunst inspiriert viele Menschen.',
  example_translation = 'Art inspires many people.',
  updated_at = now()
where id = '7d91f7d8-608d-444f-a382-f85060653077' and lemma = 'Konst';

update public.vocabulary_entries
set
  lemma = 'Wortliste',
  plural = 'Wortlisten',
  updated_at = now()
where id = 'd13e0977-1ab4-4948-8192-f0aa4d7216d2' and lemma = 'Wurtliste';

update public.vocabulary_entries
set
  lemma = 'Westen',
  example_sentence = 'Im Westen geht die Sonne unter.',
  example_translation = 'The sun sets in the west.',
  updated_at = now()
where id = '954d5a71-64cf-48b4-a236-b548b9cbef32' and lemma = 'Wusten';

update public.vocabulary_entries
set
  lemma = 'Osten',
  example_sentence = 'Im Osten geht die Sonne auf.',
  example_translation = 'The sun rises in the east.',
  updated_at = now()
where id = 'bfc766fa-c425-4522-8131-0f69e459d51c' and lemma = 'Asten';

update public.vocabulary_entries
set
  lemma = 'Stunde',
  plural = 'Stunden',
  updated_at = now()
where id = '86726df0-3261-47cc-b150-d7294e3770f2' and lemma = 'Stonde';

update public.vocabulary_entries
set
  lemma = 'Dezember',
  example_sentence = 'Im Dezember schneit es oft.',
  example_translation = 'It often snows in December.',
  updated_at = now()
where id = '881fd215-3f0a-4ed8-88b2-df0414ea9370' and lemma = 'Dezamber';

update public.vocabulary_entries
set
  lemma = 'Junge',
  plural = 'Jungen',
  example_sentence = 'Der Junge spielt Fußball.',
  example_translation = 'The boy plays football.',
  updated_at = now()
where id = '8d8c94c8-6374-4f6e-b3d1-45dec59de864' and lemma = 'Jonge';

update public.vocabulary_entries
set
  lemma = 'Strandbar',
  plural = 'Strandbars',
  updated_at = now()
where id = '92d38ec6-d626-4860-85ec-429a941ec4df' and lemma = 'Strendbar';

update public.vocabulary_entries
set
  lemma = 'Tablette',
  plural = 'Tabletten',
  updated_at = now()
where id = '964cc52e-036c-4d6f-83e9-e9af30fa9881' and lemma = 'Tablatte';

update public.vocabulary_entries
set
  lemma = 'Kofferpacken',
  meaning = 'packing a suitcase',
  example_sentence = 'Das Kofferpacken dauert lange.',
  example_translation = 'Packing the suitcase takes a long time.',
  updated_at = now()
where id = 'd7ed8be0-1bfb-4444-a036-7df1e7a084b8' and lemma = 'Kufferpacken';

update public.vocabulary_entries
set
  lemma = 'Krankenhaus',
  plural = 'Krankenhäuser',
  updated_at = now()
where id = '8989d384-505f-4414-84f7-ff6e67955765' and lemma = 'Krankenhausr';

update public.vocabulary_entries
set
  lemma = 'Ortsveränderung',
  plural = 'Ortsveränderungen',
  updated_at = now()
where id = 'b3b7440f-c876-400f-83d7-770c0b0fe3e2' and lemma = 'Artsveränderung';

update public.vocabulary_entries
set
  lemma = 'Sommerfest',
  plural = 'Sommerfeste',
  updated_at = now()
where id = 'b4cc9ca2-965f-4f7c-b374-452c1dfe368e' and lemma = 'Summerfest';

update public.vocabulary_entries
set
  lemma = 'Deutschbuch',
  plural = 'Deutschbücher',
  updated_at = now()
where id = '94816041-ce87-4f9c-8976-71bd37f41319' and lemma = 'Deutschbuchr';

update public.vocabulary_entries
set
  lemma = 'Mann',
  plural = 'Männer',
  example_translation = 'The man would like a bread roll.',
  updated_at = now()
where id = '9ee3e3cf-be7a-4f49-a6d6-e411ea8aa34f' and lemma = 'Mannr';

update public.vocabulary_entries
set
  lemma = 'Schwimmbad',
  plural = 'Schwimmbäder',
  updated_at = now()
where id = 'd26506a3-bd12-4279-ae0d-5444d16806b6' and lemma = 'Schwimmbadr';

update public.vocabulary_entries
set
  lemma = 'Haus',
  plural = 'Häuser',
  updated_at = now()
where id = '55ebd744-8cc4-4cda-885b-3ce6565500e4' and lemma = 'Hausr';

update public.vocabulary_entries
set
  lemma = 'Bad',
  plural = 'Bäder',
  updated_at = now()
where id = '5bddd64a-6d84-4e91-be06-f7de376080e5' and lemma = 'Badr';

update public.vocabulary_entries
set
  lemma = 'W-Wort',
  plural = 'W-Wörter',
  updated_at = now()
where id = '63ecdc7b-2c40-4e88-a2e9-029d1d12eaaf' and lemma = 'W-Wortr';

update public.vocabulary_entries
set
  lemma = 'Taxifahrt',
  plural = 'Taxifahrten',
  updated_at = now()
where id = '21511b9d-b48a-4505-bde1-57d323a3c017' and lemma = 'Texifahrt';

update public.vocabulary_entries
set
  lemma = 'Händler',
  plural = 'Händler',
  updated_at = now()
where id = '24568bd5-5cd0-4474-a54c-1a1d1001ba83' and lemma = 'Hendler';

update public.vocabulary_entries
set
  lemma = 'Rolle',
  plural = 'Rollen',
  example_translation = 'Swap roles.',
  updated_at = now()
where id = 'd33b45df-dce5-4ad8-bf64-de2219fa652b' and lemma = 'Rulle';

update public.vocabulary_entries
set
  lemma = 'Laborant',
  plural = 'Laboranten',
  updated_at = now()
where id = '3cab0ab0-daa6-40f9-b1ab-7dbb047635e9' and lemma = 'Laborent';

update public.vocabulary_entries
set
  lemma = 'Urlaubsnachricht',
  plural = 'Urlaubsnachrichten',
  updated_at = now()
where id = '3ea4a422-bc61-4362-9d91-9d96ecd24adb' and lemma = 'Arlaubsnachricht';

update public.vocabulary_entries
set
  lemma = 'Urlaubsort',
  plural = 'Urlaubsorte',
  updated_at = now()
where id = '4a069982-bac8-40fe-bf09-59cf4f02f1a0' and lemma = 'Arlaubsort';

update public.vocabulary_entries
set
  lemma = 'Brücke',
  plural = 'Brücken',
  example_sentence = 'Die Brücke führt über den Fluss.',
  example_translation = 'The bridge crosses the river.',
  updated_at = now()
where id = 'c0450ec3-3399-443d-b5c7-bfe38204455a' and lemma = 'Brocke';

-- ============================================================================
-- B-2. Corrupted plural forms and B-9 lemma hygiene
-- --------------------------------------------------------------------------
-- Flughafen, "- and Präteritum, Präterita move dictionary notation out of the lemma.
-- Parfüm, Saison and Beisl get one plain plural instead of raw slash notation.
-- ============================================================================

update public.vocabulary_entries
set
  plural = 'Grammatiken',
  updated_at = now()
where id = 'b9ee9e74-4fd0-4288-8b02-77e49161b3ba' and lemma = 'Grammatik';

update public.vocabulary_entries
set
  plural = 'Geburtsdaten',
  updated_at = now()
where id = 'a0c3eb47-f78f-42f2-93ee-67ec79072d61' and lemma = 'Geburtsdatum';

update public.vocabulary_entries
set
  plural = 'Studentinnen',
  updated_at = now()
where id = 'f430548f-aeef-43e2-9ff0-5da0c9bbabdb' and lemma = 'Studentin';

update public.vocabulary_entries
set
  plural = 'Kontrollen',
  updated_at = now()
where id = '4f7fa0c5-694d-46b4-80d7-c2538b7b79af' and lemma = 'Kontrolle';

update public.vocabulary_entries
set
  plural = 'Kontexte',
  updated_at = now()
where id = 'f2b056ad-64f6-4f6a-8ece-4b093c55b250' and lemma = 'Kontext';

update public.vocabulary_entries
set
  plural = 'Toiletten',
  updated_at = now()
where id = '3e5ac687-ceaa-47db-ac08-788b23ea4acb' and lemma = 'Toilette';

update public.vocabulary_entries
set
  plural = 'Handtaschen',
  updated_at = now()
where id = '3cf6601e-3f88-46ea-a7dc-32ea2c4d1d35' and lemma = 'Handtasche';

update public.vocabulary_entries
set
  plural = 'Handschuhe',
  updated_at = now()
where id = 'e2a94453-3f7d-4f83-8b17-3460b893439b' and lemma = 'Handschuh';

update public.vocabulary_entries
set
  plural = 'Technikerinnen',
  updated_at = now()
where id = '369efe76-5010-420f-b868-ad3e0289c6cf' and lemma = 'Technikerin';

update public.vocabulary_entries
set
  plural = 'Krawatten',
  updated_at = now()
where id = '3e165fdf-e524-4cd2-937d-e109287d399c' and lemma = 'Krawatte';

update public.vocabulary_entries
set
  plural = 'Sonntagnachmittage',
  updated_at = now()
where id = '5f6926fb-fb3d-40f3-889a-47c96662c47b' and lemma = 'Sonntagnachmittag';

update public.vocabulary_entries
set
  plural = 'Kellnerinnen',
  updated_at = now()
where id = 'faf21bba-633b-4153-ad11-e39a6d4ca7c1' and lemma = 'Kellnerin';

update public.vocabulary_entries
set
  plural = 'Verabredungen',
  updated_at = now()
where id = '4000c515-dd19-4bf1-b109-a2e91a8d8613' and lemma = 'Verabredung';

update public.vocabulary_entries
set
  plural = 'Studenten',
  updated_at = now()
where id = '46f1975d-9132-477e-885a-64cdb4ac7474' and lemma = 'Student';

update public.vocabulary_entries
set
  plural = 'Computerfirmen',
  updated_at = now()
where id = '483c5533-55b5-4dc4-8976-8cf4e55f95ac' and lemma = 'Computerfirma';

update public.vocabulary_entries
set
  plural = 'Sekunden',
  updated_at = now()
where id = 'e0d4bb0f-1fdc-473f-93b4-61e627cea486' and lemma = 'Sekunde';

update public.vocabulary_entries
set
  plural = 'Wortteile',
  updated_at = now()
where id = 'e53a99d1-9386-4c9e-9b24-dd58c0dc5542' and lemma = 'Wortteil';

update public.vocabulary_entries
set
  plural = 'Köchinnen',
  updated_at = now()
where id = 'e949c809-f42e-49d9-aab7-9dc4ca774758' and lemma = 'Köchin';

update public.vocabulary_entries
set
  plural = 'Ärztinnen',
  updated_at = now()
where id = 'e240982c-e237-4afc-9d89-4f5aad6f86ab' and lemma = 'Ärztin';

update public.vocabulary_entries
set
  plural = 'Parfüme',
  updated_at = now()
where id = 'c42adc8f-60ba-4d7d-8769-2a94f46b1961' and lemma = 'Parfüm';

update public.vocabulary_entries
set
  plural = 'Saisons',
  updated_at = now()
where id = '834d0344-5bbd-44c8-9e41-18eaca73c3af' and lemma = 'Saison';

update public.vocabulary_entries
set
  lemma = 'Flughafen',
  plural = 'Flughäfen',
  updated_at = now()
where id = '6074d446-c8d4-4f48-a4e3-b0906d5f2a81' and lemma = 'Flughafen, "-';

update public.vocabulary_entries
set
  plural = 'Beisln',
  updated_at = now()
where id = '90e28815-390e-4d4b-8249-3c7d32977e6e' and lemma = 'Beisl';

update public.vocabulary_entries
set
  lemma = 'Präteritum',
  plural = 'Präterita',
  updated_at = now()
where id = '47c8944b-b963-43e3-a0cd-dcf094f0161b' and lemma = 'Präteritum, Präterita';

-- ============================================================================
-- B-3 + B-5. Corrupted adjective, adverb and verb lemmas; placeholder examples
-- --------------------------------------------------------------------------
-- Every placeholder example ("Das Wort heißt …") is replaced by a real sentence.
-- 'tup' becomes 'gut' and 'plos' becomes 'plus' (the originals were not words).
-- ============================================================================

update public.vocabulary_entries
set
  lemma = 'zuerst',
  pos = 'adverb',
  updated_at = now()
where id = '06501111-e70c-47a5-b168-ab17a029c197' and lemma = 'zuarst';

update public.vocabulary_entries
set
  lemma = 'hundert',
  pos = 'numeral',
  example_sentence = 'Das Buch hat hundert Seiten.',
  example_translation = 'The book has a hundred pages.',
  updated_at = now()
where id = '9fb12127-15ed-4cf1-994a-bbd1152fa227' and lemma = 'hondert';

update public.vocabulary_entries
set
  lemma = 'männlich',
  example_sentence = 'Die Katze ist männlich.',
  example_translation = 'The cat is male.',
  updated_at = now()
where id = '7b561963-185f-4809-801a-8f847d091ce3' and lemma = 'mannlich';

update public.vocabulary_entries
set
  lemma = 'rechts',
  example_sentence = 'Der Bahnhof liegt rechts.',
  example_translation = 'The station is on the right.',
  updated_at = now()
where id = '9d8b396f-9ca0-426c-a820-431917c0a3f7' and lemma = 'rachts';

update public.vocabulary_entries
set
  lemma = 'satt',
  example_sentence = 'Ich bin satt.',
  example_translation = 'I am full.',
  updated_at = now()
where id = 'aac920f5-ba44-4467-88da-bd6ae9ee9e7b' and lemma = 'sett';

update public.vocabulary_entries
set
  lemma = 'geöffnet',
  example_sentence = 'Das Geschäft ist geöffnet.',
  example_translation = 'The shop is open.',
  updated_at = now()
where id = '6c710d53-af2c-42de-a74f-5f89aab0eef3' and lemma = 'geoffnet';

update public.vocabulary_entries
set
  lemma = 'besetzt',
  example_sentence = 'Der Tisch ist besetzt.',
  example_translation = 'The table is taken.',
  updated_at = now()
where id = '7d5ecf5a-3d30-4556-9eb0-5facfefa323a' and lemma = 'besatzt';

update public.vocabulary_entries
set
  lemma = 'maskulin',
  example_sentence = 'Das Wort ist maskulin.',
  example_translation = 'The word is masculine.',
  updated_at = now()
where id = '828f3dcd-0e50-45be-b1a1-4b5711f0f0f6' and lemma = 'meskulin';

update public.vocabulary_entries
set
  lemma = 'da vorne',
  pos = 'adverb',
  example_sentence = 'Das Café ist da vorne.',
  example_translation = 'The café is over there.',
  updated_at = now()
where id = 'b89b39bd-1602-48b6-94ae-9997b4f0dde7' and lemma = 'da vurne';

update public.vocabulary_entries
set
  lemma = 'erst',
  pos = 'adverb',
  example_sentence = 'Es ist erst acht Uhr.',
  example_translation = 'It is only eight o''clock.',
  updated_at = now()
where id = 'bf5339e1-6f4e-47b0-9982-c6f4d72af560' and lemma = 'arst';

update public.vocabulary_entries
set
  lemma = 'sechzig',
  pos = 'numeral',
  example_sentence = 'Eine Stunde hat sechzig Minuten.',
  example_translation = 'An hour has sixty minutes.',
  updated_at = now()
where id = '85043ce4-db3f-48d1-9afe-25497566b2db' and lemma = 'sachzig';

update public.vocabulary_entries
set
  lemma = 'herzlich',
  example_sentence = 'Herzliche Grüße aus Berlin!',
  example_translation = 'Warm regards from Berlin!',
  updated_at = now()
where id = 'dee94c27-3b81-4fbb-addf-116e76d46472' and lemma = 'harzlich';

update public.vocabulary_entries
set
  lemma = 'selbst',
  pos = 'adverb',
  updated_at = now()
where id = '2750967e-bb01-4750-a249-06634546b13c' and lemma = 'salbst';

update public.vocabulary_entries
set
  lemma = 'bewölkt',
  updated_at = now()
where id = '1cfbe893-7c40-460a-afa2-075b63fde9ec' and lemma = 'bewolkt';

update public.vocabulary_entries
set
  lemma = 'jung',
  example_sentence = 'Der Junge ist noch jung.',
  example_translation = 'The boy is still young.',
  updated_at = now()
where id = 'a23389e3-6a10-4774-98d2-afea1031086c' and lemma = 'jong';

update public.vocabulary_entries
set
  lemma = 'unten',
  pos = 'adverb',
  updated_at = now()
where id = '1bd2b8c9-230a-4583-a32c-a9b67dbc57f6' and lemma = 'onten';

update public.vocabulary_entries
set
  lemma = 'gut',
  meaning = 'good',
  example_sentence = 'Das Essen ist gut.',
  example_translation = 'The food is good.',
  updated_at = now()
where id = 'b9931c22-60a3-4d7e-97b5-4fef3c4f021f' and lemma = 'tup';

update public.vocabulary_entries
set
  lemma = 'plus',
  pos = 'other',
  meaning = 'plus',
  example_sentence = 'Zwei plus drei ist fünf.',
  example_translation = 'Two plus three is five.',
  updated_at = now()
where id = 'd9953798-00b2-485d-9242-030b3023bd00' and lemma = 'plos';

update public.vocabulary_entries
set
  lemma = 'fit',
  example_sentence = 'Ich bin fit.',
  example_translation = 'I am fit.',
  updated_at = now()
where id = '47d5d564-c52f-4664-b6e2-ac484b302c94' and lemma = 'fft';

update public.vocabulary_entries
set
  lemma = 'verabschieden',
  example_sentence = 'Wir verabschieden uns heute.',
  example_translation = 'We are saying goodbye today.',
  updated_at = now()
where id = '6b62b752-837c-430b-9cfd-38c5c74413dc' and lemma = 'verebschieden';

update public.vocabulary_entries
set
  lemma = 'verabreden',
  example_sentence = 'Wir verabreden uns heute.',
  example_translation = 'We are making plans today.',
  updated_at = now()
where id = 'bca1096c-a6dd-4e04-a2bd-41c86dee9ec7' and lemma = 'verebreden';

update public.vocabulary_entries
set
  lemma = 'schmecken',
  example_sentence = 'Das Essen schmeckt gut.',
  example_translation = 'The food tastes good.',
  updated_at = now()
where id = '72118722-a021-4af2-8af6-65c853d054af' and lemma = 'schmacken';

update public.vocabulary_entries
set
  lemma = 'schenken',
  example_sentence = 'Ich schenke dir ein Buch.',
  example_translation = 'I am giving you a book.',
  updated_at = now()
where id = 'eabd50c3-7d45-4762-8745-dc60b9c908df' and lemma = 'schanken';

update public.vocabulary_entries
set
  lemma = 'merken',
  example_sentence = 'Ich merke mir die neue Vokabel.',
  example_translation = 'I remember the new word.',
  updated_at = now()
where id = '74db2d37-ca44-40e3-a36e-b262d5d37a27' and lemma = 'marken';

update public.vocabulary_entries
set
  lemma = 'enden',
  example_sentence = 'Der Film endet um zehn Uhr.',
  example_translation = 'The film ends at ten o''clock.',
  updated_at = now()
where id = '4b6e123d-edfe-47b7-925b-65f780d2b580' and lemma = 'anden';

update public.vocabulary_entries
set
  lemma = 'vergessen',
  updated_at = now()
where id = '14f6c35f-b1b9-4db3-b2dd-0b1b84df9e65' and lemma = 'vergassen';

update public.vocabulary_entries
set
  lemma = 'wackeln',
  meaning = 'to wobble',
  example_sentence = 'Dieser Tisch wackelt.',
  example_translation = 'This table wobbles.',
  updated_at = now()
where id = '146a4c34-048b-4fe3-a4fe-31b8c98f3b0d' and lemma = 'wacken';

update public.vocabulary_entries
set
  lemma = 'schütten',
  example_translation = 'It is pouring, what rain!',
  updated_at = now()
where id = '454eef18-6662-422d-82b6-a7d52df6f9a0' and lemma = 'schutten';

update public.vocabulary_entries
set
  lemma = 'bestellen',
  updated_at = now()
where id = '19747543-f16c-4e17-808d-bef85e50e1ab' and lemma = 'bestallen';

update public.vocabulary_entries
set
  lemma = 'erkältet',
  pos = 'adjective',
  meaning = 'to have a cold',
  example_sentence = 'Ich bin erkältet.',
  example_translation = 'I have a cold.',
  verb_forms = null,
  updated_at = now()
where id = '33c62dc4-c485-44c9-ad28-197c01104f65' and lemma = 'erkaltet';

update public.vocabulary_entries
set
  lemma = 'hochfahren',
  updated_at = now()
where id = '6376643a-7517-48de-86c2-f069bf50be17' and lemma = 'hochgefahren';

update public.vocabulary_entries
set
  pos = 'adverb',
  verb_forms = null,
  updated_at = now()
where id = '38dd85b4-0b1c-444c-bbc7-5057636773ec' and lemma = 'dazu';

update public.vocabulary_entries
set
  pos = 'phrase',
  verb_forms = null,
  updated_at = now()
where id = 'b489f652-a4a3-4c73-bd70-d7a3f6a711ac' and lemma = 'Miete sparen';

update public.vocabulary_entries
set
  lemma = 'Neutrum',
  article = 'das',
  plural = 'Neutra',
  pos = 'noun',
  example_sentence = 'Das Wort ist ein Neutrum.',
  example_translation = 'The word is a neuter noun.',
  updated_at = now()
where id = '5e1ae391-c895-43e4-bb2a-28e475bae2ad' and lemma = 'neutrum';

update public.vocabulary_entries
set
  example_sentence = 'Die beiden Wörter sind ähnlich.',
  example_translation = 'The two words are similar.',
  updated_at = now()
where id = '7d5fbeec-00df-40e7-905b-ce54aa95deba' and lemma = 'ähnlich';

update public.vocabulary_entries
set
  example_sentence = 'Meine Nachbarn sind supernett.',
  example_translation = 'My neighbours are super nice.',
  updated_at = now()
where id = '83ad066a-2ae8-40b1-9942-8c26e49f5517' and lemma = 'supernett';

update public.vocabulary_entries
set
  pos = 'preposition',
  example_sentence = 'Wir wohnen außerhalb der Stadt.',
  example_translation = 'We live outside the city.',
  updated_at = now()
where id = 'db3379f8-ee4b-4764-8547-48944282ca61' and lemma = 'außerhalb';

update public.vocabulary_entries
set
  pos = 'adverb',
  example_sentence = 'Die Kinder spielen draußen.',
  example_translation = 'The children are playing outside.',
  updated_at = now()
where id = 'db78acad-37e8-4ee9-9690-957d3c0e78ff' and lemma = 'draußen';

update public.vocabulary_entries
set
  example_sentence = 'Der Schnee ist weiß.',
  example_translation = 'The snow is white.',
  updated_at = now()
where id = 'a1dd079e-949f-4702-a1f9-56af3828c768' and lemma = 'weiß';

update public.vocabulary_entries
set
  example_sentence = 'Das Haus ist groß.',
  example_translation = 'The house is large.',
  updated_at = now()
where id = '7b6511a8-f859-47b1-983b-06e70ac5ff4b' and lemma = 'groß';

update public.vocabulary_entries
set
  pos = 'numeral',
  example_sentence = 'Das Zimmer ist dreißig Quadratmeter groß.',
  example_translation = 'The room is thirty square metres.',
  updated_at = now()
where id = 'cc16e6e8-6519-4862-91df-424c94df9a43' and lemma = 'dreißig';

update public.vocabulary_entries
set
  example_sentence = 'Nach dem Lauf war er k.o.',
  example_translation = 'After the run he was exhausted.',
  updated_at = now()
where id = '472e8f97-4c43-498b-904b-f0202c58faff' and lemma = 'k.o.';

-- ============================================================================
-- B-4. Corrupted verb forms
-- --------------------------------------------------------------------------
-- Full form arrays use the same {form, meaning} shape as the rest of the table.
-- The six capitalized single-form verbs are normalized to lowercase and given their main forms.
-- ============================================================================

update public.vocabulary_entries
set
  verb_forms = '[{"form":"wünschen","meaning":"to wish"},{"form":"wünsche","meaning":"present: ich"},{"form":"wünschst","meaning":"present: du"},{"form":"wünscht","meaning":"present: er/sie/es"},{"form":"wünschte","meaning":"past: ich"},{"form":"gewünscht","meaning":"past participle"},{"form":"wünsche","meaning":"imperative singular"},{"form":"wünscht","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '9ee28c17-e209-4898-826b-1c1685a18379' and lemma = 'wünschen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"klopfen","meaning":"to knock"},{"form":"klopfe","meaning":"present: ich"},{"form":"klopfst","meaning":"present: du"},{"form":"klopft","meaning":"present: er/sie/es"},{"form":"klopfte","meaning":"past: ich"},{"form":"geklopft","meaning":"past participle"},{"form":"klopf","meaning":"imperative singular"},{"form":"klopft","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'ccd40c88-cc04-4f54-96d4-3496a711f62f' and lemma = 'klopfen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"benutzen","meaning":"to use"},{"form":"benutze","meaning":"present: ich"},{"form":"benutzt","meaning":"present: du"},{"form":"benutzt","meaning":"present: er/sie/es"},{"form":"benutzte","meaning":"past: ich"},{"form":"benutzt","meaning":"past participle"},{"form":"benutze","meaning":"imperative singular"},{"form":"benutzt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '223e7866-5662-45c3-b973-054cb61d0437' and lemma = 'benutzen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"überlegen","meaning":"to think about"},{"form":"überlege","meaning":"present: ich"},{"form":"überlegst","meaning":"present: du"},{"form":"überlegt","meaning":"present: er/sie/es"},{"form":"überlegte","meaning":"past: ich"},{"form":"überlegt","meaning":"past participle"},{"form":"überlege","meaning":"imperative singular"},{"form":"überlegt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'fff9150f-b6a1-470e-9647-165c496cb751' and lemma = 'überlegen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"verabschieden","meaning":"to say goodbye"},{"form":"verabschiede","meaning":"present: ich"},{"form":"verabschiedest","meaning":"present: du"},{"form":"verabschiedet","meaning":"present: er/sie/es"},{"form":"verabschiedete","meaning":"past: ich"},{"form":"verabschiedet","meaning":"past participle"},{"form":"verabschiede","meaning":"imperative singular"},{"form":"verabschiedet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '6b62b752-837c-430b-9cfd-38c5c74413dc' and lemma = 'verebschieden';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"verabreden","meaning":"to make plans"},{"form":"verabrede","meaning":"present: ich"},{"form":"verabredest","meaning":"present: du"},{"form":"verabredet","meaning":"present: er/sie/es"},{"form":"verabredete","meaning":"past: ich"},{"form":"verabredet","meaning":"past participle"},{"form":"verabrede","meaning":"imperative singular"},{"form":"verabredet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'bca1096c-a6dd-4e04-a2bd-41c86dee9ec7' and lemma = 'verebreden';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"schmecken","meaning":"to taste"},{"form":"schmecke","meaning":"present: ich"},{"form":"schmeckst","meaning":"present: du"},{"form":"schmeckt","meaning":"present: er/sie/es"},{"form":"schmeckte","meaning":"past: ich"},{"form":"geschmeckt","meaning":"past participle"},{"form":"schmecke","meaning":"imperative singular"},{"form":"schmeckt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '72118722-a021-4af2-8af6-65c853d054af' and lemma = 'schmacken';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"schenken","meaning":"to give"},{"form":"schenke","meaning":"present: ich"},{"form":"schenkst","meaning":"present: du"},{"form":"schenkt","meaning":"present: er/sie/es"},{"form":"schenkte","meaning":"past: ich"},{"form":"geschenkt","meaning":"past participle"},{"form":"schenke","meaning":"imperative singular"},{"form":"schenkt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'eabd50c3-7d45-4762-8745-dc60b9c908df' and lemma = 'schanken';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"vergessen","meaning":"to forget"},{"form":"vergesse","meaning":"present: ich"},{"form":"vergisst","meaning":"present: du"},{"form":"vergisst","meaning":"present: er/sie/es"},{"form":"vergaß","meaning":"past: ich"},{"form":"vergessen","meaning":"past participle"},{"form":"vergiss","meaning":"imperative singular"},{"form":"vergesst","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '14f6c35f-b1b9-4db3-b2dd-0b1b84df9e65' and lemma = 'vergassen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"wackeln","meaning":"to wobble"},{"form":"wackele","meaning":"present: ich"},{"form":"wackelst","meaning":"present: du"},{"form":"wackelt","meaning":"present: er/sie/es"},{"form":"wackelte","meaning":"past: ich"},{"form":"gewackelt","meaning":"past participle"},{"form":"wackele","meaning":"imperative singular"},{"form":"wackelt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '146a4c34-048b-4fe3-a4fe-31b8c98f3b0d' and lemma = 'wacken';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"bestellen","meaning":"to order"},{"form":"bestelle","meaning":"present: ich"},{"form":"bestellst","meaning":"present: du"},{"form":"bestellt","meaning":"present: er/sie/es"},{"form":"bestellte","meaning":"past: ich"},{"form":"bestellt","meaning":"past participle"},{"form":"bestelle","meaning":"imperative singular"},{"form":"bestellt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '19747543-f16c-4e17-808d-bef85e50e1ab' and lemma = 'bestallen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"schütten","meaning":"to pour"},{"form":"schütte","meaning":"present: ich"},{"form":"schüttest","meaning":"present: du"},{"form":"schüttet","meaning":"present: er/sie/es"},{"form":"schüttete","meaning":"past: ich"},{"form":"geschüttet","meaning":"past participle"},{"form":"schütte","meaning":"imperative singular"},{"form":"schüttet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '454eef18-6662-422d-82b6-a7d52df6f9a0' and lemma = 'schutten';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"hochfahren","meaning":"to start up"},{"form":"fahre hoch","meaning":"present: ich"},{"form":"fährst hoch","meaning":"present: du"},{"form":"fährt hoch","meaning":"present: er/sie/es"},{"form":"fuhr hoch","meaning":"past: ich"},{"form":"hochgefahren","meaning":"past participle"},{"form":"fahr hoch","meaning":"imperative singular"},{"form":"fahrt hoch","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '6376643a-7517-48de-86c2-f069bf50be17' and lemma = 'hochgefahren';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"arbeiten","meaning":"to work"},{"form":"arbeite","meaning":"present: ich"},{"form":"arbeitest","meaning":"present: du"},{"form":"arbeitet","meaning":"present: er/sie/es"},{"form":"arbeitete","meaning":"past: ich"},{"form":"gearbeitet","meaning":"past participle"},{"form":"arbeite","meaning":"imperative singular"},{"form":"arbeitet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '0b367ad4-6ce6-4b8e-8d69-8cdb71bc1fa0' and lemma = 'arbeiten';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"bilden","meaning":"to form"},{"form":"bilde","meaning":"present: ich"},{"form":"bildest","meaning":"present: du"},{"form":"bildet","meaning":"present: er/sie/es"},{"form":"bildete","meaning":"past: ich"},{"form":"gebildet","meaning":"past participle"},{"form":"bilde","meaning":"imperative singular"},{"form":"bildet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '6d368af8-197b-4b4b-b7fc-aa7cfd7e8008' and lemma = 'bilden';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"kochen","meaning":"to cook"},{"form":"koche","meaning":"present: ich"},{"form":"kochst","meaning":"present: du"},{"form":"kocht","meaning":"present: er/sie/es"},{"form":"kochte","meaning":"past: ich"},{"form":"gekocht","meaning":"past participle"},{"form":"koche","meaning":"imperative singular"},{"form":"kocht","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '891f860e-8489-4109-aecd-b93f1289d66c' and lemma = 'kochen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"würfeln","meaning":"to roll"},{"form":"würfele","meaning":"present: ich"},{"form":"würfelst","meaning":"present: du"},{"form":"würfelt","meaning":"present: er/sie/es"},{"form":"würfelte","meaning":"past: ich"},{"form":"gewürfelt","meaning":"past participle"},{"form":"würfele","meaning":"imperative singular"},{"form":"würfelt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'f6468b1f-d4be-45c4-908c-58125daee1ff' and lemma = 'würfeln';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"ergänzen","meaning":"to complete"},{"form":"ergänze","meaning":"present: ich"},{"form":"ergänzt","meaning":"present: du"},{"form":"ergänzt","meaning":"present: er/sie/es"},{"form":"ergänzte","meaning":"past: ich"},{"form":"ergänzt","meaning":"past participle"},{"form":"ergänze","meaning":"imperative singular"},{"form":"ergänzt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '830dcb60-c234-4b90-9765-1e1ed62c5169' and lemma = 'ergänzen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"achten","meaning":"to pay attention to sth"},{"form":"achte","meaning":"present: ich"},{"form":"achtest","meaning":"present: du"},{"form":"achtet","meaning":"present: er/sie/es"},{"form":"achtete","meaning":"past: ich"},{"form":"geachtet","meaning":"past participle"},{"form":"achte","meaning":"imperative singular"},{"form":"achtet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '9adcd225-803d-476e-b392-bc5b5311006d' and lemma = 'achten';

-- ============================================================================
-- B-6. Wrong, missing or mismatched examples
-- --------------------------------------------------------------------------
-- Each item follows the fix list in IMPROVEMENTS.md B-6.
-- ============================================================================

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Schwester.',
  updated_at = now()
where id = '82d90b43-23da-4491-9e0d-3c4351710935' and lemma = 'Schwester';

update public.vocabulary_entries
set
  example_sentence = 'Das sind meine Großeltern.',
  example_translation = 'These are my grandparents.',
  updated_at = now()
where id = '35fb335e-536f-4958-9151-a548ac25b660' and lemma = 'Großeltern';

update public.vocabulary_entries
set
  example_sentence = 'Ich kriege heute Besuch.',
  example_translation = 'I''m getting visitors today.',
  updated_at = now()
where id = 'f6bcbd8d-5f13-4a30-9471-83eace2126e8' and lemma = 'kriegen';

update public.vocabulary_entries
set
  example_sentence = 'Ich schlage vor, wir gehen.',
  example_translation = 'I suggest we go.',
  updated_at = now()
where id = '3008a272-a4d8-4b20-b9da-4f68d56cfd3f' and lemma = 'schlagen';

update public.vocabulary_entries
set
  lemma = 'einfallen',
  meaning = 'to think of',
  example_sentence = 'Mir fällt gerade etwas ein.',
  example_translation = 'I just thought of something.',
  verb_forms = '[{"form":"einfallen","meaning":"to think of"},{"form":"falle ein","meaning":"present: ich"},{"form":"fällst ein","meaning":"present: du"},{"form":"fällt ein","meaning":"present: er/sie/es"},{"form":"fiel ein","meaning":"past: ich"},{"form":"eingefallen","meaning":"past participle"},{"form":"fall ein","meaning":"imperative singular"},{"form":"fallt ein","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '73f189f7-b3f6-4f18-8fe7-80337a453b77' and lemma = 'fallen';

update public.vocabulary_entries
set
  meaning = 'to seem',
  updated_at = now()
where id = 'e9a1efd2-1192-4b8a-917d-b45b1532606c' and lemma = 'scheinen';

update public.vocabulary_entries
set
  meaning = 'to have',
  example_translation = 'I have a house.',
  updated_at = now()
where id = 'bc179f88-a103-4a1b-8f1d-de6fbd65d74d' and lemma = 'haben';

update public.vocabulary_entries
set
  meaning = 'to belong to',
  updated_at = now()
where id = 'b8d64ccb-3a46-4707-96fa-edddd60e7143' and lemma = 'gehören';

update public.vocabulary_entries
set
  example_sentence = 'Die Fans feuern ihre Mannschaft an.',
  example_translation = 'The fans cheer on their team.',
  updated_at = now()
where id = '1627fdf0-485b-4288-aa33-44b76736a57d' and lemma = 'feuern';

update public.vocabulary_entries
set
  example_sentence = 'Kreuzen Sie die richtige Antwort an.',
  example_translation = 'Mark the correct answer.',
  updated_at = now()
where id = 'bab479ce-5df5-4129-98bb-b97da3844cdd' and lemma = 'kreuzen';

update public.vocabulary_entries
set
  example_sentence = 'Die Vögel kreisen über dem See.',
  example_translation = 'The birds circle over the lake.',
  updated_at = now()
where id = 'ea40f2cb-09c2-4e60-a701-cfd4317064e1' and lemma = 'kreisen';

update public.vocabulary_entries
set
  example_sentence = 'Er berichtet von der Reise.',
  example_translation = 'He reports on the trip.',
  updated_at = now()
where id = 'ccd791d5-022d-4c42-8182-284ec18809cf' and lemma = 'berichten';

update public.vocabulary_entries
set
  meaning = 'gladly; with pleasure',
  updated_at = now()
where id = '7aee0933-d11e-4a86-9356-1446c7ac00b6' and lemma = 'gern';

update public.vocabulary_entries
set
  meaning = 'us',
  example_translation = 'We are having a barbecue at our place tonight.',
  updated_at = now()
where id = '7d2ed74d-686f-4397-baf0-ac8eedc0ca4c' and lemma = 'uns';

update public.vocabulary_entries
set
  example_translation = 'Damn, my battery is almost empty.',
  updated_at = now()
where id = 'ad06812c-9d63-483a-9a16-90834dc652b6' and lemma = 'Mist';

update public.vocabulary_entries
set
  example_sentence = 'Viele Grüße aus dem Urlaub!',
  example_translation = 'Best wishes from holiday!',
  updated_at = now()
where id = '706af4d7-5fde-4321-8704-af08a1e03a39' and lemma = 'Gruß';

update public.vocabulary_entries
set
  example_sentence = 'Bitte geben Sie Ihre persönlichen Daten an.',
  example_translation = 'Please enter your personal data.',
  updated_at = now()
where id = '30f62e87-b80c-4039-a78e-8769439d6afd' and lemma = 'Daten';

update public.vocabulary_entries
set
  example_sentence = 'Die Anmeldung zum Marathon ist online.',
  example_translation = 'The registration for the marathon is online.',
  updated_at = now()
where id = 'ffbc04c7-e58a-4200-9908-d89292cb233b' and lemma = 'Anmeldung';

update public.vocabulary_entries
set
  example_sentence = 'Der Punkt steht am Satzende.',
  example_translation = 'The period is at the end of the sentence.',
  updated_at = now()
where id = 'a9fc1544-585c-41a8-a035-2cb22c31504a' and lemma = 'Punkt';

update public.vocabulary_entries
set
  example_sentence = 'Wir müssen ein Angebot schreiben.',
  example_translation = 'We have to write an offer.',
  updated_at = now()
where id = '0cd7f3ea-64f2-412c-9b81-ec47fe7d1c4c' and lemma = 'Angebot';

update public.vocabulary_entries
set
  meaning = 'carnation',
  updated_at = now()
where id = '07795b4e-39cb-42a7-a6ad-310d29f1a2c2' and lemma = 'Nelke';

update public.vocabulary_entries
set
  example_sentence = 'Wir sprechen über andere.',
  example_translation = 'We talk about others.',
  updated_at = now()
where id = '8410bcbe-e303-4f99-91c6-a080892c560a' and lemma = 'über';

update public.vocabulary_entries
set
  example_translation = 'The article comes before the noun.',
  updated_at = now()
where id = 'cb84fa99-56ea-4dc6-bd7e-1845e7a47259' and lemma = 'vor';

update public.vocabulary_entries
set
  example_sentence = 'Wie viel Zeit hast du?',
  example_translation = 'How much time do you have?',
  updated_at = now()
where id = '4eb4e867-0d82-4fcd-b22e-5ed63a14ef16' and lemma = 'wie viel, wie viele';

update public.vocabulary_entries
set
  example_translation = 'Collect free associations.',
  updated_at = now()
where id = 'c1225fc4-a910-4857-a5fc-5c458ee64c70' and lemma = 'frei';

update public.vocabulary_entries
set
  example_translation = 'Kind regards',
  updated_at = now()
where id = '5850caa0-2326-45b0-85f2-effd9571abc2' and lemma = 'freundlich';

update public.vocabulary_entries
set
  example_sentence = 'Ich trinke zum Beispiel gern Kaffee.',
  example_translation = 'For example, I like drinking coffee.',
  updated_at = now()
where id = 'f12719ea-9388-4a2c-813a-07cd67f9426e' and lemma = 'Beispiel';

update public.vocabulary_entries
set
  example_translation = 'She''s studying.',
  updated_at = now()
where id = '95165909-939e-4ccd-9f41-c7f37203f9ce' and lemma = 'studieren';

update public.vocabulary_entries
set
  example_translation = 'She''s studying right now.',
  updated_at = now()
where id = '640d8616-6404-43c4-be1c-188e9a5141e1' and lemma = 'gerade';

update public.vocabulary_entries
set
  example_translation = 'What luck!',
  updated_at = now()
where id = '8729864f-a621-4aa4-896d-1738cc67003b' and lemma = 'Glück';

update public.vocabulary_entries
set
  example_sentence = 'Nehmen Sie die Medizin dreimal täglich.',
  example_translation = 'Take the medicine three times a day.',
  updated_at = now()
where id = '2e9e3fb7-4a45-4ef1-9f35-03bd5bbb37cb' and lemma = 'Medizin';

update public.vocabulary_entries
set
  example_sentence = 'Ich kaufe zwei Kilo Fleisch.',
  example_translation = 'I buy two kilos of meat.',
  updated_at = now()
where id = '502289d4-f582-4e9f-bc17-2ef64dd9dd32' and lemma = 'Kilo';

update public.vocabulary_entries
set
  example_sentence = 'Ich wiege siebzig Kilogramm.',
  example_translation = 'I weigh seventy kilograms.',
  updated_at = now()
where id = '5d181266-b547-4ae1-bc95-71c8bc9262b8' and lemma = 'Kilogramm';

update public.vocabulary_entries
set
  example_sentence = 'Würfel mit dem Würfel!',
  example_translation = 'Roll the dice!',
  updated_at = now()
where id = 'f6468b1f-d4be-45c4-908c-58125daee1ff' and lemma = 'würfeln';

update public.vocabulary_entries
set
  example_sentence = 'Wir wollen ins Kino gehen.',
  example_translation = 'We want to go to the cinema.',
  updated_at = now()
where id = '4f8b5289-ed97-44d2-bb4c-4ff6b82996a4' and lemma = 'wollen';

update public.vocabulary_entries
set
  meaning = 'toward home / home',
  example_sentence = 'Wir gehen jetzt nach Hause.',
  example_translation = 'We are going home now.',
  updated_at = now()
where id = '979c6874-9376-43fe-b1d4-efc0631dca81' and lemma = 'nach Hause';

update public.vocabulary_entries
set
  meaning = 'to understand',
  updated_at = now()
where id = 'b775e7e3-4274-460c-8a45-240e286731c5' and lemma = 'verstehen';

update public.vocabulary_entries
set
  example_sentence = 'Sie brauchen ihre Heimat.',
  example_translation = 'They need their homeland.',
  updated_at = now()
where id = '6acf6a91-1cb3-46d8-a32a-02fa8398d33a' and lemma = 'Heimat';

update public.vocabulary_entries
set
  example_sentence = 'Wir treffen uns in der Beiz.',
  example_translation = 'We are meeting at the pub.',
  updated_at = now()
where id = 'f3cbb82b-ed01-4ea5-8bf6-44be8a998904' and lemma = 'Beiz';

update public.vocabulary_entries
set
  example_sentence = 'Wir treffen uns im Kursraum.',
  example_translation = 'We meet in the course room.',
  updated_at = now()
where id = '7d86ad5a-33c1-4d4b-a5d2-f896c73e7cfc' and lemma = 'Kursraum';

update public.vocabulary_entries
set
  example_sentence = 'Ich trinke Kaffee mit Milch.',
  example_translation = 'I drink coffee with milk.',
  updated_at = now()
where id = '3bd9a302-1043-4f79-9724-0eeabd3bb6f7' and lemma = 'mit';

update public.vocabulary_entries
set
  example_sentence = 'Wir gehen durch den Park.',
  example_translation = 'We walk through the park.',
  updated_at = now()
where id = 'b9fcf0ab-a33e-4d7d-9ba8-1370946d886a' and lemma = 'durch';

update public.vocabulary_entries
set
  example_sentence = 'Ich trinke Kaffee ohne Zucker.',
  example_translation = 'I drink coffee without sugar.',
  updated_at = now()
where id = 'c0fea773-4bdd-47ba-b768-077300def212' and lemma = 'ohne';

update public.vocabulary_entries
set
  example_sentence = 'Ich lerne seit zwei Jahren Deutsch.',
  example_translation = 'I have been learning German for two years.',
  updated_at = now()
where id = 'c0937a35-2f92-43c5-aef9-469ad51ea0d0' and lemma = 'seit';

update public.vocabulary_entries
set
  example_sentence = 'Die Katze sitzt unter dem Tisch.',
  example_translation = 'The cat sits under the table.',
  updated_at = now()
where id = 'dadfff75-2aba-4b04-a53c-0f06a01a352f' and lemma = 'unter';

update public.vocabulary_entries
set
  example_sentence = 'Das Geschenk ist für dich.',
  example_translation = 'The present is for you.',
  updated_at = now()
where id = '4804b148-8297-4276-99e7-585d7c67289d' and lemma = 'für';

-- ============================================================================
-- B-7. Part-of-speech corrections
-- --------------------------------------------------------------------------
-- Numbers, adverbs, pronouns/articles, prepositions and phrases stored as
-- 'adjective' (or 'other') are moved to the shared pos vocabulary:
-- noun, verb, adjective, adverb, pronoun, article, preposition, conjunction, numeral, phrase, other.
-- ============================================================================

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'b1ff2e5f-f49d-4ef5-b68d-c0014bf2582c' and lemma = 'null';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '5da65999-f8a7-4066-a721-83e51c338cb3' and lemma = 'eins';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'cb742a2f-a3b1-4dea-b702-acead40a578c' and lemma = 'zwei';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '6b33697c-ee9b-43ec-b32a-745a2b2ac145' and lemma = 'drei';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'a32642aa-3930-455e-aca6-07a08093e6ec' and lemma = 'vier';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '2dbc550d-6f45-4a8b-bbb7-a9f8f019cca8' and lemma = 'fünf';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '903a0836-d52c-436b-8006-8c0dfd217288' and lemma = 'sechs';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'f2bd063e-c6de-410f-9719-10f92b6110db' and lemma = 'sieben';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'af2dd91e-1b32-438e-ad70-972a0d64b365' and lemma = 'acht';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '23ac62fd-8bb8-4663-8c4d-def11e5f2d9a' and lemma = 'neun';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '95cdcf8a-bc67-4feb-a8f8-e208d42ec670' and lemma = 'zehn';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '44ee1721-759c-43ed-a62b-2e447ee0b3fe' and lemma = 'elf';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'fd097ae6-09bd-46de-8a90-50f866c324b4' and lemma = 'zwölf';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '6b66f262-c97e-4f3a-9982-17b478714bce' and lemma = 'fünfzehn';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '5f1af27a-f696-448c-ba39-8c8437c3bc4f' and lemma = 'sechzehn';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '63c4121e-bfa8-4c0f-8b20-7b0d30cfe07f' and lemma = 'siebzehn';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '790572b0-a8d8-4605-bb91-b6b253e3cd75' and lemma = 'achtzehn';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '51229483-89a0-4993-b80f-0d5392540001' and lemma = 'neunzehn';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '2a857934-ef97-4ffd-a4dc-dbd178c7268a' and lemma = 'zwanzig';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'cc16e6e8-6519-4862-91df-424c94df9a43' and lemma = 'dreißig';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '03894b29-dc60-4532-b24b-67c0e92012ef' and lemma = 'vierzig';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = '496d9c57-367c-4bcc-9cce-9cab913e00bd' and lemma = 'fünfzig';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'f19b603b-3b1f-40d0-8418-2ec17255d650' and lemma = 'siebzig';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'ada99cf3-6191-4160-ae96-aae6b6681426' and lemma = 'achtzig';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'd69b7a44-055e-43ca-b5d4-edc65b34c1a9' and lemma = 'neunzig';

update public.vocabulary_entries
set
  pos = 'numeral',
  updated_at = now()
where id = 'e999fe42-d2c9-47d7-b2a8-c952979cf313' and lemma = 'tausend';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '9cdba30e-9d51-4071-ada4-c65b94ca2d1c' and lemma = 'nicht';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '896323c9-6c09-4718-9177-bcbf6c92592d' and lemma = 'nein';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '143ec555-616a-45c2-8fdc-9a690eef7878' and lemma = 'ja';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '965eb9af-08eb-4384-96d9-d4c58b90efcf' and lemma = 'immer';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'eeb628bd-117b-4047-bc4d-547ae3ef435e' and lemma = 'manchmal';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'bc49b85a-88f1-4ea3-bfa7-3064f17791eb' and lemma = 'bald';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '786d1a0b-3148-4108-a062-6e070d7bc20b' and lemma = 'nie';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'd2b0cac4-e8e5-4702-8d47-2188454c18d1' and lemma = 'noch einmal';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '77757595-377a-4746-ad4e-1997ef21b196' and lemma = 'mittags';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '7a17d076-b9f4-4a35-8808-9782e1ae9fea' and lemma = 'abends';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '8cfe8c4d-5f68-4986-9071-c19e6054c801' and lemma = 'vormittags';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '45814440-60fb-439f-a1e4-15c5d80962bc' and lemma = 'nachmittags';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'e964afa4-dd30-4b62-bb36-d7b5ac22e912' and lemma = 'samstags';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '9091ac28-fcba-4f8b-b99b-2ef500504085' and lemma = 'vorgestern';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '1fd4a725-9e19-48c1-840c-b6c363a18887' and lemma = 'überall';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'db78acad-37e8-4ee9-9690-957d3c0e78ff' and lemma = 'draußen';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '3be35786-3c83-4900-9a31-2a13988453cb' and lemma = 'vorne';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '229b7c27-7aa5-4f75-abcd-690610663ffa' and lemma = 'zurück';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'ec3f3eb3-275a-40a8-8172-b7f897f3251c' and lemma = 'unterwegs';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '566bcfa4-18fa-43de-a514-7fa3bec5cf76' and lemma = 'allein';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '841e6b2b-1e11-40f2-8618-0e93d7c1f7c1' and lemma = 'hoffentlich';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '0e5b4463-9ec8-4a73-bff3-7509c2064a15' and lemma = 'wahrscheinlich';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '56cf3597-d73f-4ffd-ad2e-3102ab78f5b3' and lemma = 'natürlich';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '9881470b-5350-4753-8350-96e5a7a260d1' and lemma = 'leider';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '8891354b-b1e8-44e0-afe8-01596a02b7cc' and lemma = 'wo';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '2a800091-79a2-4fcc-bbc7-7a10082b521e' and lemma = 'woher';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'e071b061-2ebd-4638-871b-ebfb0a20862a' and lemma = 'wann';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'dbc7ef3b-f3b7-4ef3-a23b-248c100d1305' and lemma = 'warum';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '863dad69-8db7-41d6-bca6-eb0cd41ef2d6' and lemma = 'wie lange';

update public.vocabulary_entries
set
  pos = 'other',
  updated_at = now()
where id = '818bce68-7a2f-40a9-a14f-e2ddd5bce6b5' and lemma = 'moin';

update public.vocabulary_entries
set
  pos = 'other',
  updated_at = now()
where id = '0bbdfd13-8a1e-454b-8b9b-756a595ded2c' and lemma = 'hi';

update public.vocabulary_entries
set
  pos = 'other',
  updated_at = now()
where id = '1b743919-a0b3-479d-adc9-99f9a979c743' and lemma = 'hey';

update public.vocabulary_entries
set
  pos = 'article',
  updated_at = now()
where id = '75eabd7b-ee4a-43b2-99fd-7f9373e46396' and lemma = 'den';

update public.vocabulary_entries
set
  pos = 'article',
  updated_at = now()
where id = 'cb9918c4-271c-44d6-b07e-5503201cbbda' and lemma = 'dem';

update public.vocabulary_entries
set
  pos = 'pronoun',
  updated_at = now()
where id = '7ff59daf-90c1-405e-a79e-96e56b500463' and lemma = 'dir';

update public.vocabulary_entries
set
  pos = 'pronoun',
  updated_at = now()
where id = '3c628277-734e-48ea-bdc7-e205e0cb53a7' and lemma = 'ihn';

update public.vocabulary_entries
set
  pos = 'pronoun',
  updated_at = now()
where id = 'f9f456f1-9e50-4572-abc2-dea3a0041f62' and lemma = 'wem';

update public.vocabulary_entries
set
  pos = 'pronoun',
  updated_at = now()
where id = '183e7877-7a51-4216-8165-c93534080a92' and lemma = 'sich';

update public.vocabulary_entries
set
  pos = 'pronoun',
  updated_at = now()
where id = '4eb4e867-0d82-4fcd-b22e-5ed63a14ef16' and lemma = 'wie viel, wie viele';

update public.vocabulary_entries
set
  pos = 'preposition',
  updated_at = now()
where id = 'db8ec0c9-e79d-40b4-a70a-e149fa6d6a2c' and lemma = 'zwischen';

update public.vocabulary_entries
set
  pos = 'preposition',
  updated_at = now()
where id = '74c65b61-bf54-4e13-9b46-3cd03c8e53ed' and lemma = 'gegenüber';

update public.vocabulary_entries
set
  pos = 'preposition',
  updated_at = now()
where id = 'db3379f8-ee4b-4764-8547-48944282ca61' and lemma = 'außerhalb';

update public.vocabulary_entries
set
  pos = 'preposition',
  updated_at = now()
where id = '901fae50-834a-4fc9-b6da-46dfcd022bbc' and lemma = 'bis zu';

update public.vocabulary_entries
set
  pos = 'preposition',
  updated_at = now()
where id = '5a59d132-32ed-4e44-8b8d-1a5b5bdf4c4a' and lemma = 'rund um';

update public.vocabulary_entries
set
  pos = 'preposition',
  updated_at = now()
where id = 'c0937a35-2f92-43c5-aef9-469ad51ea0d0' and lemma = 'seit';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '67c74ecf-be34-4f76-b656-c5fcfd37d79f' and lemma = 'bis bald';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '540816c2-fccd-4744-9188-350f57b38732' and lemma = 'auf jeden Fall';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = 'f804e574-425d-46bc-a5c1-e0641ffa484e' and lemma = 'zum Schluss';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '6c2e7883-6fc8-412c-947a-a2f480458432' and lemma = 'guten Tag';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = 'b3afff36-78a8-4cb1-a3b5-3cb8592a6701' and lemma = 'guten Morgen';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '4faaa801-2511-48fb-ae7d-39659c37a85b' and lemma = 'guten Abend';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '7ab67bc1-c023-4f09-a90b-0b54de5c0c8c' and lemma = 'guten Appetit';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = 'c130d37b-cdbf-4f93-ab2b-1d09d4c3efd1' and lemma = 'gute Besserung';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '85ec9aae-5c90-4147-b5b5-4ab12274e32b' and lemma = 'gute Nacht';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = 'f94c9ee1-8684-45b0-96c6-f4af73a83642' and lemma = 'auf Wiedersehen';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '6e5b3b83-28d6-444e-a892-d516d1ab7253' and lemma = 'bis später';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '9b3cde0e-0f6b-4de2-98cb-4f6324732630' and lemma = 'bis dann';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '136efa4a-1c6b-44e5-8a8e-d545fb83d825' and lemma = 'grüß Gott';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '1760adda-9591-4e85-9b3c-0aea01737597' and lemma = 'grüezi';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '195112c3-337e-4c41-bdc0-3e97b81979f3' and lemma = 'zum Wohl';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '68974f28-8b33-43d1-bae1-9d11a71a5a94' and lemma = 'danke schön';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '7ffc80c6-0fb8-4af4-bde2-086965ed2482' and lemma = 'wie bitte';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = 'ecc95fbe-f1f6-494b-ab40-ab03f51f3351' and lemma = 'zu Fuß';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '979c6874-9376-43fe-b1d4-efc0631dca81' and lemma = 'nach Hause';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = 'e39a59e9-61b9-46f5-8fb7-4f1d7d80d938' and lemma = 'am Freitag';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = 'b489f652-a4a3-4c73-bd70-d7a3f6a711ac' and lemma = 'Miete sparen';

commit;
