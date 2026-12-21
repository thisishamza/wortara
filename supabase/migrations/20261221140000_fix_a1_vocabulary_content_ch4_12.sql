-- ============================================================================
-- Wortara — fix A1 vocabulary content (Netzwerk Neu A1, chapters 4-12)
-- ----------------------------------------------------------------------------
-- Fixes issues found in the review of the A1 chapters 4-12 entries: wrong or
-- mismatched examples and translations, meaning/translation conflicts, pos
-- and article hygiene, comma lemmas, spelling mistakes, verb forms, and
-- plural hygiene. Each update is keyed by the row id and guarded by the
-- current lemma, so a re-run is safe and unrelated rows are never touched.
-- ============================================================================

begin;

update public.vocabulary_entries
set
  translation = 'dinner',
  updated_at = now()
where id = 'b6ff8e1b-af43-4a87-8bfb-dc10941ea009' and lemma = 'Abendessen';

update public.vocabulary_entries
set
  pos = 'pronoun',
  example_translation = 'Everything included.',
  updated_at = now()
where id = 'fe2fe937-d69e-4f3c-8828-e64bd9613d11' and lemma = 'alles';

update public.vocabulary_entries
set
  meaning = 'old town',
  updated_at = now()
where id = 'd0fc5680-6654-42d5-a8d4-b86af16a8ac7' and lemma = 'Altstadt';

update public.vocabulary_entries
set
  translation = 'to answer',
  updated_at = now()
where id = '65f99ed4-17e8-426c-b5d7-bfbdd74b4aea' and lemma = 'beantworten';

update public.vocabulary_entries
set
  translation = 'to prepare',
  example_sentence = 'Sie bereitet das Essen.',
  example_translation = 'She is preparing the meal.',
  updated_at = now()
where id = '41a7c67d-d466-453e-b204-bb4917a68f83' and lemma = 'bereiten';

update public.vocabulary_entries
set
  example_translation = 'The bread rolls are sold out.',
  updated_at = now()
where id = 'ad776e9c-f1fc-43c5-bacb-2433eece8124' and lemma = 'Brötchen';

update public.vocabulary_entries
set
  meaning = 'can, tin',
  updated_at = now()
where id = '16e2de40-f68b-46fd-a39c-d600d81b2ef5' and lemma = 'Dose';

update public.vocabulary_entries
set
  translation = 'egg',
  updated_at = now()
where id = 'e1160f50-1194-4d31-bb3f-bdff9c6ed83d' and lemma = 'Ei';

update public.vocabulary_entries
set
  translation = 'to think of',
  updated_at = now()
where id = '73f189f7-b3f6-4f18-8fe7-80337a453b77' and lemma = 'einfallen';

update public.vocabulary_entries
set
  example_sentence = 'Wer will den Einkaufswagen fahren?',
  example_translation = 'Who wants to push the shopping cart?',
  updated_at = now()
where id = '2b41f1ea-4866-44d8-9cfc-937cd821502d' and lemma = 'Einkaufswagen';

update public.vocabulary_entries
set
  translation = 'Emmentaler cheese',
  example_translation = 'Emmentaler cheese has holes.',
  updated_at = now()
where id = 'b89b67de-fe3a-4193-a647-7828308d0805' and lemma = 'Emmentaler';

update public.vocabulary_entries
set
  translation = 'to tell',
  updated_at = now()
where id = 'c71c4acf-8983-4bf3-9a1f-75a54f707524' and lemma = 'erzählen';

update public.vocabulary_entries
set
  translation = 'something; anything',
  example_translation = 'Anything else?',
  updated_at = now()
where id = 'e5ca522b-939b-474d-9d94-fbbbc7f35dc5' and lemma = 'etwas';

update public.vocabulary_entries
set
  example_sentence = 'Das Fleisch hat viel Fett.',
  example_translation = 'The meat has a lot of fat.',
  updated_at = now()
where id = '5b8bb0ee-1e9c-46d1-8cfc-199f9ad6cb40' and lemma = 'Fett';

update public.vocabulary_entries
set
  example_translation = 'I''m cooking a fish dish.',
  updated_at = now()
where id = '26e4ab56-73be-412d-89d2-8f30b6a3a284' and lemma = 'Fischgericht';

update public.vocabulary_entries
set
  translation = 'meat',
  updated_at = now()
where id = '53af2e92-bdaf-4e2c-a24c-e38a6cad7ebd' and lemma = 'Fleisch';

update public.vocabulary_entries
set
  translation = 'free',
  updated_at = now()
where id = 'c1225fc4-a910-4857-a5fc-5c458ee64c70' and lemma = 'frei';

update public.vocabulary_entries
set
  translation = 'to eat breakfast',
  updated_at = now()
where id = '53be154d-8d5f-45f0-aa3e-1fefac16d68d' and lemma = 'frühstücken';

update public.vocabulary_entries
set
  meaning = 'to lead; to conduct (a conversation)',
  translation = 'to lead; to conduct',
  example_sentence = 'Wir führen ein Gespräch.',
  example_translation = 'We are having a conversation.',
  verb_forms = '[{"form":"führen","meaning":"to lead; to conduct"},{"form":"führe","meaning":"present: ich"},{"form":"führst","meaning":"present: du"},{"form":"führt","meaning":"present: er/sie/es"},{"form":"führte","meaning":"past: ich"},{"form":"geführt","meaning":"past participle"},{"form":"führe","meaning":"imperative singular"},{"form":"führt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'fd90cdf9-c5c0-45b7-95b6-208c884857b4' and lemma = 'führen';

update public.vocabulary_entries
set
  meaning = 'dish, meal',
  example_translation = 'Which dish do you recommend?',
  updated_at = now()
where id = '012c7b4b-bdb1-43df-bea0-980e9ae1833e' and lemma = 'Gericht';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '3bc9476a-6825-4aeb-ab01-778079a1d3aa' and lemma = 'gerne';

update public.vocabulary_entries
set
  translation = 'healthy',
  updated_at = now()
where id = '90b41707-6394-4147-8491-e941628deaea' and lemma = 'gesund';

update public.vocabulary_entries
set
  pos = 'adverb',
  meaning = 'soon; in a moment',
  translation = 'soon; in a moment',
  example_translation = 'The food will be ready in a moment.',
  updated_at = now()
where id = '74f5aa1b-87f2-47b9-83d2-2d4d7f564ec7' and lemma = 'gleich';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '151130d1-3cd6-4b65-9d95-b77f910978a6' and lemma = 'gleichfalls';

update public.vocabulary_entries
set
  meaning = 'enjoy your meal',
  example_sentence = 'Guten Appetit!',
  example_translation = 'Enjoy your meal!',
  updated_at = now()
where id = '7ab67bc1-c023-4f09-a90b-0b54de5c0c8c' and lemma = 'guten Appetit';

update public.vocabulary_entries
set
  meaning = 'half',
  example_translation = 'I have breakfast at half past seven.',
  updated_at = now()
where id = '60436d08-7352-4e3c-8b22-7c2364b9fe8a' and lemma = 'halb';

update public.vocabulary_entries
set
  plural = 'Kassenzettel',
  updated_at = now()
where id = '8c6510ad-c8bb-41f4-b480-29fccda06bfc' and lemma = 'Kassenzettel';

update public.vocabulary_entries
set
  meaning = 'to buy; to shop',
  translation = 'to buy; to shop',
  example_sentence = 'Ich kaufe jeden Tag etwas.',
  verb_forms = '[{"form":"kaufen","meaning":"to buy; to shop"},{"form":"kaufe","meaning":"present: ich"},{"form":"kaufst","meaning":"present: du"},{"form":"kauft","meaning":"present: er/sie/es"},{"form":"kaufte","meaning":"past: ich"},{"form":"gekauft","meaning":"past participle"},{"form":"kauf","meaning":"imperative singular"},{"form":"kauft","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '2adbc925-15a7-427d-b9b0-9605db4943c7' and lemma = 'kaufen';

update public.vocabulary_entries
set
  meaning = 'food; groceries',
  translation = 'food; groceries',
  updated_at = now()
where id = 'ab9ba04f-fcc4-4f32-8c30-faf715cb01dd' and lemma = 'Lebensmittel';

update public.vocabulary_entries
set
  translation = 'lemonade',
  updated_at = now()
where id = 'b6ff35b2-5cb5-45b8-bd09-4adc90fd80e5' and lemma = 'Limonade';

update public.vocabulary_entries
set
  meaning = 'meal; enjoy your meal',
  translation = 'meal; enjoy your meal',
  example_sentence = 'Mahlzeit! Guten Appetit!',
  example_translation = 'Enjoy your meal!',
  updated_at = now()
where id = '3312542b-9849-4155-9842-be0f4ea53046' and lemma = 'Mahlzeit';

update public.vocabulary_entries
set
  meaning = 'jam',
  updated_at = now()
where id = '256541cc-a359-4ad1-809e-9d52ae1c548b' and lemma = 'Marmelade';

update public.vocabulary_entries
set
  example_sentence = 'Wir brauchen das richtige Maß.',
  example_translation = 'We need the right measure.',
  updated_at = now()
where id = 'd7ff0278-6037-4b8c-86fe-c046e5aa49ee' and lemma = 'Maß';

update public.vocabulary_entries
set
  meaning = 'more; anymore',
  translation = 'more; anymore',
  updated_at = now()
where id = '2fcf7ae8-e692-4b61-9cb8-7605008703cb' and lemma = 'mehr';

update public.vocabulary_entries
set
  meaning = 'butcher''s shop',
  updated_at = now()
where id = '242436be-901e-41e2-8078-3f5394b7dea0' and lemma = 'Metzgerei';

update public.vocabulary_entries
set
  example_sentence = 'Es ist Mittag.',
  example_translation = 'It is noon.',
  updated_at = now()
where id = '7f7d5d7f-161e-44ce-8c58-90e807ed54f7' and lemma = 'Mittag';

update public.vocabulary_entries
set
  translation = 'to like',
  example_sentence = 'Ich mag Kaffee.',
  example_translation = 'I like coffee.',
  updated_at = now()
where id = '58b9fa4d-9b3d-494e-a0de-1b039899ae57' and lemma = 'mögen';

update public.vocabulary_entries
set
  meaning = 'in the afternoon',
  updated_at = now()
where id = '45814440-60fb-439f-a1e4-15c5d80962bc' and lemma = 'nachmittags';

update public.vocabulary_entries
set
  translation = 'message',
  updated_at = now()
where id = 'd3721829-dcbe-4eaa-a4a1-f6b1f5a10af9' and lemma = 'Nachricht';

update public.vocabulary_entries
set
  translation = 'of course',
  example_translation = 'Of course, that''s not so nice.',
  updated_at = now()
where id = '56cf3597-d73f-4ffd-ad2e-3102ab78f5b3' and lemma = 'natürlich';

update public.vocabulary_entries
set
  pos = 'adverb',
  example_translation = 'He usually travels.',
  updated_at = now()
where id = '8682d736-df4e-42b2-b4ff-910a4511844d' and lemma = 'normalerweise';

update public.vocabulary_entries
set
  pos = 'adverb',
  example_translation = 'Staff only.',
  updated_at = now()
where id = 'a845dad0-bd9d-4a19-ab2e-963ce17a8cf6' and lemma = 'nur';

update public.vocabulary_entries
set
  example_translation = 'She likes fruit.',
  updated_at = now()
where id = 'a61b918e-b3a4-42de-a335-94776a4cb90c' and lemma = 'Obst';

update public.vocabulary_entries
set
  meaning = 'pair; couple',
  translation = 'pair; couple',
  updated_at = now()
where id = 'acc57155-83e5-43d8-b07d-6ce1d266b7ff' and lemma = 'Paar';

update public.vocabulary_entries
set
  translation = 'to plan',
  example_sentence = 'Wir planen eine Party.',
  example_translation = 'We are planning a party.',
  updated_at = now()
where id = '55fc478b-14be-4acb-abf8-7ad7a7c0ce32' and lemma = 'planen';

update public.vocabulary_entries
set
  example_sentence = 'Der Preis ist hoch.',
  example_translation = 'The price is high.',
  updated_at = now()
where id = '6114f378-7373-45a7-a5b3-90243e4df727' and lemma = 'Preis';

update public.vocabulary_entries
set
  translation = 'to try',
  updated_at = now()
where id = 'db4a7e9f-ab9b-4fc1-b7b6-6263128406f3' and lemma = 'probieren';

update public.vocabulary_entries
set
  pos = 'other',
  updated_at = now()
where id = '3e971a45-e391-4148-97c9-a887064d894a' and lemma = 'prost';

update public.vocabulary_entries
set
  translation = 'to research',
  updated_at = now()
where id = '62c5630a-1e62-41bc-9933-b4784173dbd4' and lemma = 'recherchieren';

update public.vocabulary_entries
set
  plural = null,
  updated_at = now()
where id = 'cfb98149-60b5-4810-836f-278c49503955' and lemma = 'Reis';

update public.vocabulary_entries
set
  example_sentence = 'Es geht rund um das Essen.',
  example_translation = 'It''s all about food.',
  updated_at = now()
where id = '5a59d132-32ed-4e44-8b8d-1a5b5bdf4c4a' and lemma = 'rund um';

update public.vocabulary_entries
set
  example_translation = 'I like drinking juice.',
  updated_at = now()
where id = 'ced288ce-8802-4268-a0f6-d127ce5c680d' and lemma = 'Saft';

update public.vocabulary_entries
set
  example_sentence = 'Ich mag Sahne.',
  example_translation = 'I like cream.',
  updated_at = now()
where id = '6a305456-5240-4920-a6aa-3ec6b68148aa' and lemma = 'Sahne';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"schmecken","meaning":"to taste"},{"form":"schmecke","meaning":"present: ich"},{"form":"schmeckst","meaning":"present: du"},{"form":"schmeckt","meaning":"present: er/sie/es"},{"form":"schmeckte","meaning":"past: ich"},{"form":"geschmeckt","meaning":"past participle"},{"form":"schmeck","meaning":"imperative singular"},{"form":"schmeckt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '72118722-a021-4af2-8af6-65c853d054af' and lemma = 'schmecken';

update public.vocabulary_entries
set
  translation = 'since; for',
  updated_at = now()
where id = 'c0937a35-2f92-43c5-aef9-469ad51ea0d0' and lemma = 'seit';

update public.vocabulary_entries
set
  translation = 'fun',
  example_translation = 'Cooking is fun.',
  updated_at = now()
where id = '6efd2096-935a-4659-afc2-b7620718b153' and lemma = 'Spaß';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"stimmen","meaning":"to be correct; to be right"},{"form":"stimme","meaning":"present: ich"},{"form":"stimmst","meaning":"present: du"},{"form":"stimmt","meaning":"present: er/sie/es"},{"form":"stimmte","meaning":"past: ich"},{"form":"gestimmt","meaning":"past participle"},{"form":"stimm","meaning":"imperative singular"},{"form":"stimmt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'f157bad1-32b4-4245-b6e6-fe048e7c9e31' and lemma = 'stimmen';

update public.vocabulary_entries
set
  example_sentence = 'Ich habe keine Lust auf Sushi.',
  updated_at = now()
where id = '250b110f-26e7-4329-8789-40484a0d47c5' and lemma = 'Sushi';

update public.vocabulary_entries
set
  example_translation = 'Chocolate tastes sweet.',
  updated_at = now()
where id = '6ce4b0aa-d387-41cf-9cb9-68bf68fba24f' and lemma = 'süß';

update public.vocabulary_entries
set
  translation = 'topic',
  updated_at = now()
where id = 'b6d4849f-bb6b-4a3b-9a14-adc856d8a45b' and lemma = 'Thema';

update public.vocabulary_entries
set
  translation = 'to drink',
  updated_at = now()
where id = '6ecc9c5b-4055-4919-9a59-9a182df654b7' and lemma = 'trinken';

update public.vocabulary_entries
set
  translation = 'bag',
  updated_at = now()
where id = 'c778f5f1-f81f-4afa-b4e1-f5c2f5d6a5a1' and lemma = 'Tüte';

update public.vocabulary_entries
set
  meaning = 'clock, watch; o''clock',
  translation = 'clock, watch; o''clock',
  updated_at = now()
where id = '14f27f65-4263-40cf-8dad-efd8f80e55fb' and lemma = 'Uhr';

update public.vocabulary_entries
set
  translation = 'to connect',
  example_translation = 'Connect nouns and articles.',
  updated_at = now()
where id = 'f575a338-609d-42c4-bfbb-2845e0c5f26d' and lemma = 'verbinden';

update public.vocabulary_entries
set
  meaning = 'morning, before noon',
  updated_at = now()
where id = '27c23280-5293-4c6b-b238-9c793164da57' and lemma = 'Vormittag';

update public.vocabulary_entries
set
  meaning = 'in the morning, before noon',
  translation = 'in the morning, before noon',
  updated_at = now()
where id = '8cfe8c4d-5f68-4986-9071-c19e6054c801' and lemma = 'vormittags';

update public.vocabulary_entries
set
  example_translation = 'Is he awake?',
  updated_at = now()
where id = '885a421e-6e4c-4c2b-b06e-ec6d2e522259' and lemma = 'wach';

update public.vocabulary_entries
set
  translation = 'to wash',
  updated_at = now()
where id = 'aa92361d-ccc8-41bf-a218-5bb714c91a49' and lemma = 'waschen';

update public.vocabulary_entries
set
  translation = 'to change',
  updated_at = now()
where id = '87612650-05ca-428c-b0c8-fcd265784bd0' and lemma = 'wechseln';

update public.vocabulary_entries
set
  meaning = 'little; a bit',
  translation = 'little; a bit',
  updated_at = now()
where id = '89f297a4-46f6-40d5-81a0-190b5ba3c305' and lemma = 'wenig';

update public.vocabulary_entries
set
  lemma = 'wie viel',
  updated_at = now()
where id = '4eb4e867-0d82-4fcd-b22e-5ed63a14ef16' and lemma = 'wie viel, wie viele';

update public.vocabulary_entries
set
  example_sentence = 'Zum Wohl!',
  example_translation = 'Cheers!',
  updated_at = now()
where id = '195112c3-337e-4c41-bdc0-3e97b81979f3' and lemma = 'zum Wohl';

update public.vocabulary_entries
set
  example_sentence = 'Die Bar ist geöffnet.',
  example_translation = 'The bar is open.',
  updated_at = now()
where id = '97ced0bc-eed3-4e13-b336-4bd92d3a715f' and lemma = 'Bar';

update public.vocabulary_entries
set
  translation = 'to describe',
  updated_at = now()
where id = 'd4b7cf23-748b-41fa-bfd5-51d78ba662e6' and lemma = 'beschreiben';

update public.vocabulary_entries
set
  translation = 'to stay',
  updated_at = now()
where id = '8b5ec372-477a-421c-9d36-b6c58a15da76' and lemma = 'bleiben';

update public.vocabulary_entries
set
  example_sentence = 'Wir sind heute da.',
  example_translation = 'We are there today.',
  updated_at = now()
where id = 'ff84d47c-85eb-48f1-b8e5-1843489e140a' and lemma = 'da sein';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '355764b5-9019-4d79-aca8-98881e53f1be' and lemma = 'dreimal';

update public.vocabulary_entries
set
  translation = 'to shower',
  example_sentence = 'Ich dusche jeden Morgen.',
  example_translation = 'I shower every morning.',
  updated_at = now()
where id = 'a75da661-20af-4cee-ae42-60c5ce0ba29c' and lemma = 'duschen';

update public.vocabulary_entries
set
  example_sentence = 'Machen Sie einen Eintrag ins Gästebuch.',
  example_translation = 'Make an entry in the guestbook.',
  updated_at = now()
where id = '58732045-b229-4fa2-98bb-54ed891be654' and lemma = 'Eintrag';

update public.vocabulary_entries
set
  translation = 'to excuse',
  example_translation = 'Please excuse me.',
  updated_at = now()
where id = '7e4c1fe4-bef7-46fc-b556-ec996752f5f3' and lemma = 'entschuldigen';

update public.vocabulary_entries
set
  lemma = 'euer',
  example_translation = 'Your fence is broken.',
  updated_at = now()
where id = '76b5a9a6-99f3-4fc1-a404-ac108d66e632' and lemma = 'euer, eure';

update public.vocabulary_entries
set
  meaning = 'imagination, fantasy',
  translation = 'imagination, fantasy',
  updated_at = now()
where id = '417e6d23-694c-475e-9f1f-5faddc128d60' and lemma = 'Fantasie';

update public.vocabulary_entries
set
  example_sentence = 'Ich habe Geigenunterricht.',
  example_translation = 'I have violin lessons.',
  updated_at = now()
where id = '6b12d32f-477e-48cb-8da3-b5dbd1b149fe' and lemma = 'Geigenunterricht';

update public.vocabulary_entries
set
  translation = 'greeting',
  updated_at = now()
where id = '706af4d7-5fde-4321-8704-af08a1e03a39' and lemma = 'Gruß';

update public.vocabulary_entries
set
  translation = 'half an hour',
  updated_at = now()
where id = '9a5984cb-dc9a-4e3a-be64-a613cf9d03a7' and lemma = 'halbe Stunde';

update public.vocabulary_entries
set
  plural = 'Hamster',
  updated_at = now()
where id = 'df138472-608a-4d57-8e9b-0a3453d025ad' and lemma = 'Hamster';

update public.vocabulary_entries
set
  example_translation = 'I like the design of this homepage very much.',
  updated_at = now()
where id = 'b9f1d007-e9a7-4cd6-9dd6-884a5f90a18c' and lemma = 'Homepage';

update public.vocabulary_entries
set
  example_translation = 'Write five cards with nouns.',
  updated_at = now()
where id = '555b5796-31ce-4fd1-ad93-2cfa05a1d1bf' and lemma = 'Karte';

update public.vocabulary_entries
set
  example_sentence = 'Wie lange dauert es?',
  example_translation = 'How long does it take?',
  updated_at = now()
where id = 'c7ef4045-1d18-4691-a758-edc3000f2afa' and lemma = 'lange';

update public.vocabulary_entries
set
  meaning = 'nice, kind',
  translation = 'nice, kind',
  example_sentence = 'Das ist lieb von dir.',
  example_translation = 'That''s nice of you.',
  updated_at = now()
where id = '5fb2d734-eefa-42b9-bb00-791fbd581037' and lemma = 'lieb';

update public.vocabulary_entries
set
  plural = 'Mädchen',
  updated_at = now()
where id = '39067263-b601-40ca-a2a6-41fb2fc437de' and lemma = 'Mädchen';

update public.vocabulary_entries
set
  lemma = 'Mathe-Test',
  plural = 'Mathe-Tests',
  example_sentence = 'Das ist der Mathe-Test.',
  updated_at = now()
where id = 'b7bd8d00-c609-480f-a66e-8b06b5cb96d9' and lemma = 'Methe-Test';

update public.vocabulary_entries
set
  translation = 'to have to',
  updated_at = now()
where id = '67494e9c-19f8-4138-8261-56b6f579619b' and lemma = 'müssen';

update public.vocabulary_entries
set
  lemma = 'nächste',
  updated_at = now()
where id = '68a100fa-d845-4b71-9abf-059864de2426' and lemma = 'nächste, nächster';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '2523e032-d65f-45d7-a174-89f01bc1cfc8' and lemma = 'noch mal';

update public.vocabulary_entries
set
  translation = 'to number',
  updated_at = now()
where id = 'bc6dba25-f3d8-4e56-afab-3e804a052161' and lemma = 'nummerieren';

update public.vocabulary_entries
set
  meaning = 'practice; doctor''s office',
  translation = 'practice; doctor''s office',
  example_sentence = 'Die Praxis ist heute geschlossen.',
  example_translation = 'The doctor''s office is closed today.',
  updated_at = now()
where id = 'e6bde49a-b82c-4636-8497-f7f2ee0881ad' and lemma = 'Praxis';

update public.vocabulary_entries
set
  lemma = 'Pünktlichkeit',
  example_sentence = 'Das ist die Pünktlichkeit.',
  updated_at = now()
where id = 'd74c86db-6f1e-460c-b9b1-51184ade7f71' and lemma = 'Punktlichkeit';

update public.vocabulary_entries
set
  meaning = 'end of the sentence',
  translation = 'end of the sentence',
  updated_at = now()
where id = 'dad42ae7-5bcd-4a04-bd69-367ce55b2304' and lemma = 'Satzende';

update public.vocabulary_entries
set
  lemma = 'Satzklammer',
  plural = 'Satzklammern',
  example_sentence = 'Das ist die Satzklammer.',
  updated_at = now()
where id = '5c81f995-8cf5-427f-93af-0cfe878d82c1' and lemma = 'Setzklammer';

update public.vocabulary_entries
set
  meaning = 'to sit; to fit (clothing)',
  translation = 'to sit; to fit (clothing)',
  updated_at = now()
where id = '58414d5a-7807-439e-9abe-30e2f3fc0bbd' and lemma = 'sitzen';

update public.vocabulary_entries
set
  example_sentence = 'Es ist schon spät.',
  example_translation = 'It is already late.',
  updated_at = now()
where id = 'b9a8d9f5-93df-4049-8a9a-49ea1b902457' and lemma = 'spät';

update public.vocabulary_entries
set
  example_translation = 'Florian has a game on Sunday.',
  updated_at = now()
where id = '9c069c86-a931-4a0f-807f-897cf7c4a4cf' and lemma = 'Spiel';

update public.vocabulary_entries
set
  meaning = 'stack; pile',
  translation = 'stack; pile',
  updated_at = now()
where id = 'e70b62a9-65bd-4203-bde0-90f60b48ce2f' and lemma = 'Stapel';

update public.vocabulary_entries
set
  translation = 'telephone call',
  updated_at = now()
where id = 'dda10c27-8d5f-423a-86b3-fe549e2e98a5' and lemma = 'Telefongespräch';

update public.vocabulary_entries
set
  translation = 'to telephone',
  updated_at = now()
where id = '87d6fa56-d2e7-4ac2-adab-5a23dcd9359a' and lemma = 'telefonieren';

update public.vocabulary_entries
set
  meaning = 'training',
  updated_at = now()
where id = 'f18af85d-dde3-4e7b-b4e9-ac20c9ef1740' and lemma = 'Training';

update public.vocabulary_entries
set
  plural = null,
  updated_at = now()
where id = '00a1d795-c3da-4b34-8764-8e9d7332c883' and lemma = 'Trompetenunterricht';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"tun","meaning":"to do"},{"form":"tue","meaning":"present: ich"},{"form":"tust","meaning":"present: du"},{"form":"tut","meaning":"present: er/sie/es"},{"form":"tat","meaning":"past: ich"},{"form":"getan","meaning":"past participle"},{"form":"tue","meaning":"imperative singular"},{"form":"tut","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '0195e39c-4cc1-4a94-b1bf-95a8a0a5122f' and lemma = 'tun';

update public.vocabulary_entries
set
  translation = 'to think about',
  example_sentence = 'Wir überlegen noch.',
  example_translation = 'We are still thinking about it.',
  updated_at = now()
where id = 'fff9150f-b6a1-470e-9647-165c496cb751' and lemma = 'überlegen';

update public.vocabulary_entries
set
  meaning = 'time',
  updated_at = now()
where id = 'b955fd55-0f4c-4e4c-b9ea-50a4a6a75d64' and lemma = 'Uhrzeit';

update public.vocabulary_entries
set
  translation = 'impolite',
  example_translation = 'He is rude.',
  updated_at = now()
where id = '3ee0d16e-56e3-4c46-8785-3d0ea36f562d' and lemma = 'unhöflich';

update public.vocabulary_entries
set
  lemma = 'unser',
  example_sentence = 'Unser Haus ist klein.',
  example_translation = 'Our house is small.',
  updated_at = now()
where id = '8c3073ee-3529-4155-b150-43c7ef6b36f8' and lemma = 'unser, unsere';

update public.vocabulary_entries
set
  meaning = 'to arrange',
  translation = 'to arrange',
  example_translation = 'Let''s arrange an appointment.',
  verb_forms = '[{"form":"vereinbaren","meaning":"to arrange"},{"form":"vereinbare","meaning":"present: ich"},{"form":"vereinbarst","meaning":"present: du"},{"form":"vereinbart","meaning":"present: er/sie/es"},{"form":"vereinbarte","meaning":"past: ich"},{"form":"vereinbart","meaning":"past participle"},{"form":"vereinbar","meaning":"imperative singular"},{"form":"vereinbart","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '7127ee27-e361-4ed0-a91a-57ec1c7250a5' and lemma = 'vereinbaren';

update public.vocabulary_entries
set
  example_translation = 'Do you have relatives?',
  updated_at = now()
where id = 'ab5ee57c-c143-4aa0-b7c4-d8893094f8ed' and lemma = 'Verwandte';

update public.vocabulary_entries
set
  example_translation = 'It is a quarter past six.',
  updated_at = now()
where id = '9ae5e220-5d8a-4405-963b-09a0c389d0c4' and lemma = 'Viertel';

update public.vocabulary_entries
set
  translation = 'to want',
  updated_at = now()
where id = '4f8b5289-ed97-44d2-bb4c-4ff6b82996a4' and lemma = 'wollen';

update public.vocabulary_entries
set
  example_translation = 'Can''t you give a more precise time?',
  updated_at = now()
where id = 'd802bae5-02c4-4239-9773-4a077998ace6' and lemma = 'Zeitangabe';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"ziehen","meaning":"to draw, to pull"},{"form":"ziehe","meaning":"present: ich"},{"form":"ziehst","meaning":"present: du"},{"form":"zieht","meaning":"present: er/sie/es"},{"form":"zog","meaning":"past: ich"},{"form":"gezogen","meaning":"past participle"},{"form":"ziehe","meaning":"imperative singular"},{"form":"zieht","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '11f197a2-5c7e-4643-98d3-d67248aa2ef2' and lemma = 'ziehen';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'ce418e90-4678-4c9d-b743-3b08b6bba02e' and lemma = 'zu Hause';

update public.vocabulary_entries
set
  translation = 'to have lunch',
  updated_at = now()
where id = '937997e5-8a38-4057-abbe-f90b4a7b7d28' and lemma = 'zu Mittag essen';

update public.vocabulary_entries
set
  meaning = 'attention; watch out',
  translation = 'attention; watch out',
  example_sentence = 'Achtung, ein Hund!',
  updated_at = now()
where id = 'ee94a900-6d7e-47a7-af99-edc9faac8163' and lemma = 'Achtung';

update public.vocabulary_entries
set
  meaning = 'registration',
  updated_at = now()
where id = 'ffbc04c7-e58a-4200-9908-d89292cb233b' and lemma = 'Anmeldung';

update public.vocabulary_entries
set
  translation = 'salutation',
  example_sentence = 'Die Anrede fehlt in der E-Mail.',
  example_translation = 'The salutation is missing in the email.',
  updated_at = now()
where id = 'ec88ebf2-ff2a-4a01-bf9f-1eacdf3e866e' and lemma = 'Anrede';

update public.vocabulary_entries
set
  translation = 'advertisement',
  example_translation = 'This ad annoys me.',
  updated_at = now()
where id = '4d8d7f72-c9d6-47ba-ab13-0fde22cfdc48' and lemma = 'Anzeige';

update public.vocabulary_entries
set
  translation = 'special',
  example_sentence = 'Das ist eine besondere Gelegenheit.',
  example_translation = 'That is a special occasion.',
  updated_at = now()
where id = '32062277-a00a-4111-bd46-19e6b39f2d45' and lemma = 'besondere';

update public.vocabulary_entries
set
  pos = 'adverb',
  meaning = 'especially, particularly',
  updated_at = now()
where id = '12f568fb-9266-42f4-a646-ad85ff7649be' and lemma = 'besonders';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"bestellen","meaning":"to order"},{"form":"bestelle","meaning":"present: ich"},{"form":"bestellst","meaning":"present: du"},{"form":"bestellt","meaning":"present: er/sie/es"},{"form":"bestellte","meaning":"past: ich"},{"form":"bestellt","meaning":"past participle"},{"form":"bestell","meaning":"imperative singular"},{"form":"bestellt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '19747543-f16c-4e17-808d-bef85e50e1ab' and lemma = 'bestellen';

update public.vocabulary_entries
set
  example_sentence = 'Der Besuch war schön.',
  example_translation = 'The visit was nice.',
  updated_at = now()
where id = '8dc4bc52-f1db-4e04-928e-3591517212d4' and lemma = 'Besuch';

update public.vocabulary_entries
set
  example_translation = 'Tom was alone last night at the beer garden.',
  updated_at = now()
where id = 'b1b8217d-3c8f-473b-9b75-b6d14595fe59' and lemma = 'Biergarten';

update public.vocabulary_entries
set
  translation = 'to bring',
  updated_at = now()
where id = 'a7289f6e-271c-4ef3-9a69-29b988d29c21' and lemma = 'bringen';

update public.vocabulary_entries
set
  meaning = 'thank you very much',
  updated_at = now()
where id = '68974f28-8b33-43d1-bae1-9d11a71a5a94' and lemma = 'danke schön';

update public.vocabulary_entries
set
  example_sentence = 'Ich habe Durst.',
  example_translation = 'I am thirsty.',
  updated_at = now()
where id = '7c8bd172-e8ef-4c60-810d-cf4ef4dd2761' and lemma = 'Durst';

update public.vocabulary_entries
set
  example_translation = 'I''m inviting you for a meal.',
  verb_forms = '[{"form":"einladen","meaning":"to invite"},{"form":"lade ein","meaning":"present: ich"},{"form":"lädst ein","meaning":"present: du"},{"form":"lädt ein","meaning":"present: er/sie/es"},{"form":"lud ein","meaning":"past: ich"},{"form":"eingeladen","meaning":"past participle"},{"form":"lade ein","meaning":"imperative singular"},{"form":"ladet ein","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '13a33732-f884-482c-b972-36a0a8b6ee8d' and lemma = 'einladen';

update public.vocabulary_entries
set
  meaning = 'admission, entrance',
  translation = 'admission, entrance',
  example_translation = 'Admission is free!',
  updated_at = now()
where id = '3e161031-93be-47db-98d4-6164892fb8f0' and lemma = 'Eintritt';

update public.vocabulary_entries
set
  translation = 'ice cream',
  example_sentence = 'Sie isst Eis.',
  updated_at = now()
where id = 'aeb3934d-6e0d-4b71-9846-94b80e44a591' and lemma = 'Eis';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"enden","meaning":"to end"},{"form":"ende","meaning":"present: ich"},{"form":"endest","meaning":"present: du"},{"form":"endet","meaning":"present: er/sie/es"},{"form":"endete","meaning":"past: ich"},{"form":"geendet","meaning":"past participle"},{"form":"ende","meaning":"imperative singular"},{"form":"endet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '4b6e123d-edfe-47b7-925b-65f780d2b580' and lemma = 'enden';

update public.vocabulary_entries
set
  meaning = 'event',
  updated_at = now()
where id = '5259153b-d158-4413-addb-7c2f0512269e' and lemma = 'Ereignis';

update public.vocabulary_entries
set
  meaning = 'to catch',
  translation = 'to catch',
  example_translation = 'Catch them!',
  verb_forms = '[{"form":"fangen","meaning":"to catch"},{"form":"fange","meaning":"present: ich"},{"form":"fängst","meaning":"present: du"},{"form":"fängt","meaning":"present: er/sie/es"},{"form":"fing","meaning":"past: ich"},{"form":"gefangen","meaning":"past participle"},{"form":"fang","meaning":"imperative singular"},{"form":"fangt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd950477c-e0a4-448d-97c6-5fe497ced471' and lemma = 'fangen';

update public.vocabulary_entries
set
  translation = 'to miss',
  example_translation = 'I miss you.',
  updated_at = now()
where id = '33c35dc9-427c-4229-af14-7f9fa75ca428' and lemma = 'fehlen';

update public.vocabulary_entries
set
  translation = 'to celebrate',
  updated_at = now()
where id = '33d255d1-ab7b-45de-a717-49c1429b3827' and lemma = 'feiern';

update public.vocabulary_entries
set
  meaning = 'leisure activity',
  updated_at = now()
where id = '1358a5a2-ab7e-4ef9-9859-5e9085321c6b' and lemma = 'Freizeitaktivität';

update public.vocabulary_entries
set
  meaning = 'early',
  updated_at = now()
where id = '8c89a138-bde8-4634-83a1-660c2bae6759' and lemma = 'früh';

update public.vocabulary_entries
set
  translation = 'to give',
  example_translation = 'She gives the waiter a tip.',
  updated_at = now()
where id = 'a57dfb60-3539-4f4f-9414-357a95697723' and lemma = 'geben';

update public.vocabulary_entries
set
  meaning = 'to enjoy',
  translation = 'to enjoy',
  example_sentence = 'Wir genießen das Essen.',
  example_translation = 'We enjoy the meal.',
  verb_forms = '[{"form":"genießen","meaning":"to enjoy"},{"form":"genieße","meaning":"present: ich"},{"form":"genießt","meaning":"present: du"},{"form":"genießt","meaning":"present: er/sie/es"},{"form":"genoss","meaning":"past: ich"},{"form":"genossen","meaning":"past participle"},{"form":"genieß","meaning":"imperative singular"},{"form":"genießt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '45fd7e6c-e03a-4eb7-a13d-e3c8bab8cda1' and lemma = 'genießen';

update public.vocabulary_entries
set
  meaning = 'open',
  translation = 'open',
  updated_at = now()
where id = '6c710d53-af2c-42de-a74f-5f89aab0eef3' and lemma = 'geöffnet';

update public.vocabulary_entries
set
  lemma = 'Halbmarathon',
  plural = 'Halbmarathons',
  example_sentence = 'Das ist der Halbmarathon.',
  updated_at = now()
where id = '8f7dff3c-a9ce-4d23-8c3f-0159ea18dc1a' and lemma = 'Helbmarathon';

update public.vocabulary_entries
set
  meaning = 'to get; to pick up',
  translation = 'to get; to pick up',
  updated_at = now()
where id = 'ba4bc1e3-db2f-403d-b73f-28089291928e' and lemma = 'holen';

update public.vocabulary_entries
set
  example_translation = 'I see him.',
  updated_at = now()
where id = '3c628277-734e-48ea-bdc7-e205e0cb53a7' and lemma = 'ihn';

update public.vocabulary_entries
set
  meaning = 'clear; of course',
  translation = 'clear; of course',
  example_translation = 'Are you coming today? - Of course.',
  updated_at = now()
where id = 'a5725d2b-94a4-4741-b18e-f9a0ed513c64' and lemma = 'klar';

update public.vocabulary_entries
set
  meaning = 'to sound',
  verb_forms = '[{"form":"klingen","meaning":"to sound"},{"form":"klinge","meaning":"present: ich"},{"form":"klingst","meaning":"present: du"},{"form":"klingt","meaning":"present: er/sie/es"},{"form":"klang","meaning":"past: ich"},{"form":"geklungen","meaning":"past participle"},{"form":"klinge","meaning":"imperative singular"},{"form":"klingt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '0e56fc0c-6730-481b-bd8b-b24da978cac3' and lemma = 'klingen';

update public.vocabulary_entries
set
  translation = 'to run',
  example_translation = 'The child will soon start to walk.',
  updated_at = now()
where id = '81b0aa02-236b-48e3-a865-494252124bd1' and lemma = 'laufen';

update public.vocabulary_entries
set
  translation = 'restaurant',
  example_translation = 'The restaurant is closing soon.',
  updated_at = now()
where id = '27dc7d64-9873-4b01-b424-f7857383ef8b' and lemma = 'Lokal';

update public.vocabulary_entries
set
  meaning = 'to be up; to happen',
  translation = 'to be up; to happen',
  example_translation = 'What''s up?',
  updated_at = now()
where id = '9a45fc94-44ab-4de1-9c31-ac9ecedcd23e' and lemma = 'los sein';

update public.vocabulary_entries
set
  meaning = 'desire; mood',
  translation = 'desire; mood',
  example_translation = 'Are you coming? - No, I don''t feel like it.',
  updated_at = now()
where id = 'a0cadb16-0b28-4ce9-acda-795dc166899f' and lemma = 'Lust';

update public.vocabulary_entries
set
  example_translation = 'Did you get my email?',
  updated_at = now()
where id = '3610218d-75e0-4168-9a83-4817c2520520' and lemma = 'Mail';

update public.vocabulary_entries
set
  example_sentence = 'Das ist für mich.',
  example_translation = 'That is for me.',
  updated_at = now()
where id = '547a25b5-49a4-4f1b-99d1-252c280b101e' and lemma = 'mich';

update public.vocabulary_entries
set
  meaning = 'open-air cinema',
  updated_at = now()
where id = '2c69ee4d-23b1-47e2-aa31-8a4c23b73df0' and lemma = 'Open-Air-Kino';

update public.vocabulary_entries
set
  translation = 'simple past',
  example_translation = '"Ich spielte" is in the simple past.',
  updated_at = now()
where id = '47c8944b-b963-43e3-a0cd-dcf094f0161b' and lemma = 'Präteritum';

update public.vocabulary_entries
set
  translation = 'program',
  updated_at = now()
where id = 'd0b39907-c9a1-4fbe-ae6e-2bf2124b32bc' and lemma = 'Programm';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"schenken","meaning":"to give"},{"form":"schenke","meaning":"present: ich"},{"form":"schenkst","meaning":"present: du"},{"form":"schenkt","meaning":"present: er/sie/es"},{"form":"schenkte","meaning":"past: ich"},{"form":"geschenkt","meaning":"past participle"},{"form":"schenk","meaning":"imperative singular"},{"form":"schenkt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'eabd50c3-7d45-4762-8745-dc60b9c908df' and lemma = 'schenken';

update public.vocabulary_entries
set
  translation = 'to send',
  updated_at = now()
where id = '4e4ae436-ff17-45c4-af2b-39b9f690018e' and lemma = 'schicken';

update public.vocabulary_entries
set
  translation = 'schnitzel',
  updated_at = now()
where id = '81c5f3ad-729c-4a09-bd7a-db5f08cb5d3c' and lemma = 'Schnitzel';

update public.vocabulary_entries
set
  translation = 'napkin',
  updated_at = now()
where id = '4a8ed78e-b5e1-473c-bd2f-5acebbae5187' and lemma = 'Serviette';

update public.vocabulary_entries
set
  plural = 'Ski',
  updated_at = now()
where id = 'aa96bab0-3b48-4269-b98c-4e3156adef17' and lemma = 'Ski';

update public.vocabulary_entries
set
  translation = 'part',
  example_sentence = 'Das ist der beste Teil.',
  example_translation = 'That is the best part.',
  updated_at = now()
where id = 'a64ead3f-ecda-4a04-a443-4c80504ad223' and lemma = 'Teil';

update public.vocabulary_entries
set
  example_translation = 'Where is the meeting point?',
  updated_at = now()
where id = 'aa8d66fe-d1e3-4f78-9835-547a5ce9b467' and lemma = 'Treffpunkt';

update public.vocabulary_entries
set
  example_translation = 'separable verbs',
  updated_at = now()
where id = 'fade0c9b-a47e-4cf0-a07d-0f6d4462b793' and lemma = 'trennbar';

update public.vocabulary_entries
set
  translation = 'to hike',
  updated_at = now()
where id = '35fda41a-7cb3-4628-a7d0-1a32a592cb1e' and lemma = 'wandern';

update public.vocabulary_entries
set
  example_sentence = 'Der Tee ist warm.',
  example_translation = 'The tea is warm.',
  updated_at = now()
where id = '1ee7d218-44c4-40f6-a1d2-05e9ee8675bd' and lemma = 'warm';

update public.vocabulary_entries
set
  example_translation = 'Why are you still awake at this time?',
  updated_at = now()
where id = 'dbc7ef3b-f3b7-4ef3-a23b-248c100d1305' and lemma = 'warum';

update public.vocabulary_entries
set
  example_translation = 'Who should I meet?',
  updated_at = now()
where id = '9a5cdf2a-ad75-43cf-9ec9-0e64b0313971' and lemma = 'wen';

update public.vocabulary_entries
set
  translation = 'to become, to turn',
  verb_forms = '[{"form":"werden","meaning":"to become, to turn"},{"form":"werde","meaning":"present: ich"},{"form":"wirst","meaning":"present: du"},{"form":"wird","meaning":"present: er/sie/es"},{"form":"wurde","meaning":"past: ich"},{"form":"geworden","meaning":"past participle"},{"form":"werde","meaning":"imperative singular"},{"form":"werdet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '0964efbf-ac14-4175-bb46-71f9c85aee3d' and lemma = 'werden';

update public.vocabulary_entries
set
  translation = 'to know',
  example_translation = 'Careful: Sofia knows nothing!',
  updated_at = now()
where id = '7a01980f-d3ba-4bbe-acf1-f7927b8cbea1' and lemma = 'wissen';

update public.vocabulary_entries
set
  translation = 'battery',
  updated_at = now()
where id = 'b1cd1499-cf21-4339-bdcb-1ec37455fda2' and lemma = 'Akku';

update public.vocabulary_entries
set
  translation = 'apple juice spritzer',
  updated_at = now()
where id = 'f997dbc9-b386-451d-80b3-92e85b12aa2b' and lemma = 'Apfelschorle';

update public.vocabulary_entries
set
  meaning = 'everyday working life',
  translation = 'everyday working life',
  example_translation = 'That is everyday working life.',
  updated_at = now()
where id = 'f7c7f119-da63-427a-99b9-9e7aa2495bca' and lemma = 'Arbeitsalltag';

update public.vocabulary_entries
set
  translation = 'Argentinian',
  example_translation = 'He is an Argentinian boy.',
  updated_at = now()
where id = 'c0c343ba-6111-4c4a-be14-96aff8fcb696' and lemma = 'argentinisch';

update public.vocabulary_entries
set
  pos = 'adverb',
  meaning = 'by heart',
  example_translation = 'Learn the words by heart.',
  updated_at = now()
where id = '4358af4f-76ff-462b-9530-3ca9bf85352b' and lemma = 'auswendig';

update public.vocabulary_entries
set
  translation = 'vending machine',
  updated_at = now()
where id = '924883cd-3a60-49bd-91ba-cd7ab551b2b1' and lemma = 'Automat';

update public.vocabulary_entries
set
  translation = 'to mean',
  example_translation = 'What does that mean?',
  updated_at = now()
where id = '5cd710a2-7f5f-4826-b480-d2bf2038c9c5' and lemma = 'bedeuten';

update public.vocabulary_entries
set
  meaning = 'see you; until then',
  translation = 'see you; until then',
  updated_at = now()
where id = '9b3cde0e-0f6b-4de2-98cb-4f6324732630' and lemma = 'bis dann';

update public.vocabulary_entries
set
  meaning = 'lady; madam',
  translation = 'lady; madam',
  example_translation = 'Dear Sir or Madam, ...',
  updated_at = now()
where id = '5d580b99-c94b-46b1-a7f5-683ac68d9109' and lemma = 'Dame';

update public.vocabulary_entries
set
  translation = 'to think',
  example_translation = 'They all think badly of him.',
  updated_at = now()
where id = 'd4ab48a3-4f75-4a50-a5da-a01d60ffbcf5' and lemma = 'denken';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '67c7b184-07bb-42d8-9a6c-2af50f35acc8' and lemma = 'endlich';

update public.vocabulary_entries
set
  translation = 'to explain',
  updated_at = now()
where id = '53b2f527-ac85-4685-96d5-54e4ddec8afa' and lemma = 'erklären';

update public.vocabulary_entries
set
  meaning = 'mistake, error',
  translation = 'mistake, error',
  example_sentence = 'Das ist ein Fehler.',
  example_translation = 'That is a mistake.',
  updated_at = now()
where id = 'cbb51400-a53c-43b4-9a82-f13a8003577e' and lemma = 'Fehler';

update public.vocabulary_entries
set
  example_translation = 'There was a football match on television yesterday.',
  updated_at = now()
where id = '94962559-3124-47e6-ab1c-9c950556ab60' and lemma = 'Fernsehen';

update public.vocabulary_entries
set
  translation = 'to phrase',
  example_translation = 'I would phrase it differently.',
  updated_at = now()
where id = 'a3f1dac8-0481-478b-b51a-236b397deb71' and lemma = 'formulieren';

update public.vocabulary_entries
set
  meaning = 'friendly',
  updated_at = now()
where id = '5850caa0-2326-45b0-85f2-effd9571abc2' and lemma = 'freundlich';

update public.vocabulary_entries
set
  pos = 'adverb',
  meaning = 'at all; really',
  translation = 'at all; really',
  updated_at = now()
where id = 'aa3e9ed0-60ed-400c-9d57-7c550eeccb8a' and lemma = 'gar';

update public.vocabulary_entries
set
  lemma = 'gestern',
  article = null,
  pos = 'adverb',
  updated_at = now()
where id = 'c34cca51-1471-4e8c-a363-2cab7d50e2d2' and lemma = 'Gestern';

update public.vocabulary_entries
set
  example_sentence = 'Der Tee ist heiß.',
  example_translation = 'The tea is hot.',
  updated_at = now()
where id = 'c2908cb3-8e4f-428a-a92a-ea23c0a40062' and lemma = 'heiß';

update public.vocabulary_entries
set
  meaning = 'to start up',
  translation = 'to start up',
  example_translation = 'He starts up the computer.',
  updated_at = now()
where id = '6376643a-7517-48de-86c2-f069bf50be17' and lemma = 'hochfahren';

update public.vocabulary_entries
set
  translation = 'to interest',
  updated_at = now()
where id = '89decb75-5202-4a61-aadc-e8e42c30b297' and lemma = 'interessieren';

update public.vocabulary_entries
set
  meaning = 'customer visit',
  translation = 'customer visit',
  example_translation = 'That is the customer visit.',
  updated_at = now()
where id = 'c9ae47d0-f9d5-4af7-8f50-7ac419b76aff' and lemma = 'Kundenbesuch';

update public.vocabulary_entries
set
  meaning = 'damn; rubbish',
  translation = 'damn; rubbish',
  updated_at = now()
where id = 'ad06812c-9d63-483a-9a16-90834dc652b6' and lemma = 'Mist';

update public.vocabulary_entries
set
  meaning = 'employee; colleague',
  translation = 'employee; colleague',
  updated_at = now()
where id = '45f71b42-efa5-4260-804d-645442ff636f' and lemma = 'Mitarbeiterin';

update public.vocabulary_entries
set
  translation = 'home; toward home',
  updated_at = now()
where id = '979c6874-9376-43fe-b1d4-efc0631dca81' and lemma = 'nach Hause';

update public.vocabulary_entries
set
  translation = 'neighbour',
  updated_at = now()
where id = '1b992707-138a-4753-83bd-87a0533fe9f2' and lemma = 'Nachbarin';

update public.vocabulary_entries
set
  meaning = 'reception; network',
  translation = 'reception; network',
  example_translation = 'I have no signal.',
  updated_at = now()
where id = 'd91d4156-f6ec-4c65-8904-1288e4c88fb2' and lemma = 'Netz';

update public.vocabulary_entries
set
  example_translation = 'The server is offline.',
  updated_at = now()
where id = 'edde1882-4f0f-4093-bc93-fab6ef0a7399' and lemma = 'offline';

update public.vocabulary_entries
set
  translation = 'to open',
  example_sentence = 'Ich öffne eine Datei.',
  example_translation = 'I am opening a file.',
  updated_at = now()
where id = 'ce84d708-8fdd-426a-9b59-2fa5b5ab76c4' and lemma = 'öffnen';

update public.vocabulary_entries
set
  meaning = 'location; place',
  translation = 'location; place',
  example_translation = 'Please add a location to it.',
  updated_at = now()
where id = '2a9da94f-56d7-48a7-b71a-93961ee5f08a' and lemma = 'Ortsangabe';

update public.vocabulary_entries
set
  translation = 'package',
  updated_at = now()
where id = 'f77f27a6-ce19-4dce-9a13-8b2ef56b96d1' and lemma = 'Paket';

update public.vocabulary_entries
set
  plural = null,
  updated_at = now()
where id = '7fc5e3fa-db50-497e-860c-c772c94a253c' and lemma = 'Politik';

update public.vocabulary_entries
set
  meaning = 'mail; post office',
  translation = 'mail; post office',
  updated_at = now()
where id = 'c303e88f-7eb0-42bb-8db6-6b31aa38049b' and lemma = 'Post';

update public.vocabulary_entries
set
  translation = 'to talk',
  example_translation = 'She likes talking about politics.',
  updated_at = now()
where id = 'e7a752ec-3ae9-4456-b312-52f929856c12' and lemma = 'reden';

update public.vocabulary_entries
set
  translation = 'to rain',
  updated_at = now()
where id = '5a742785-80b4-49d6-8be6-75909633ce44' and lemma = 'regnen';

update public.vocabulary_entries
set
  meaning = 'order; sequence',
  translation = 'order; sequence',
  updated_at = now()
where id = '93d2ee6f-86ee-4688-a71f-0d256ca9b6d7' and lemma = 'Reihenfolge';

update public.vocabulary_entries
set
  meaning = 'on Saturdays',
  updated_at = now()
where id = 'e964afa4-dd30-4b62-bb36-d7b5ac22e912' and lemma = 'samstags';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '743e9d1a-0f4e-49f9-8c58-065b328bf4e3' and lemma = 'schon wieder';

update public.vocabulary_entries
set
  meaning = 'difficult; heavy',
  translation = 'difficult; heavy',
  example_translation = 'The task isn''t that difficult.',
  updated_at = now()
where id = '9c7afb06-07b6-4dc8-b024-6c7b74d3998f' and lemma = 'schwer';

update public.vocabulary_entries
set
  example_translation = 'The series is about to start.',
  updated_at = now()
where id = '4d906f8d-c2e7-4c79-a297-06bfc797135a' and lemma = 'Serie';

update public.vocabulary_entries
set
  meaning = 'language institute',
  updated_at = now()
where id = '797d675a-15d3-4534-bd63-21a9ce019495' and lemma = 'Sprachinstitut';

update public.vocabulary_entries
set
  translation = 'to transfer',
  updated_at = now()
where id = 'e73647f9-a30b-4efa-b66a-318f8d8d1fe0' and lemma = 'überweisen';

update public.vocabulary_entries
set
  translation = 'to use',
  updated_at = now()
where id = 'e2ba9d61-1235-4c48-8817-e0404aa77984' and lemma = 'verwenden';

update public.vocabulary_entries
set
  example_translation = 'Who should I help?',
  updated_at = now()
where id = 'f9f456f1-9e50-4572-abc2-dea3a0041f62' and lemma = 'wem';

update public.vocabulary_entries
set
  translation = 'age',
  example_sentence = 'Das Alter ist nur eine Zahl.',
  example_translation = 'Age is just a number.',
  updated_at = now()
where id = 'c0571010-736e-4489-bc1c-2b2730e3b0da' and lemma = 'Alter';

update public.vocabulary_entries
set
  translation = 'pharmacy',
  updated_at = now()
where id = '5e090ee6-2a96-495d-9716-9b810bd29155' and lemma = 'Apotheke';

update public.vocabulary_entries
set
  meaning = 'app',
  updated_at = now()
where id = 'f7370288-6964-49e2-a847-3535ad32a4a4' and lemma = 'App';

update public.vocabulary_entries
set
  example_translation = 'Admission only on request.',
  updated_at = now()
where id = 'd721011a-4ac1-44af-86e5-1356de426cb6' and lemma = 'Aufforderung';

update public.vocabulary_entries
set
  meaning = 'to bathe',
  translation = 'to bathe',
  example_translation = 'I should bathe the wound.',
  verb_forms = '[{"form":"baden","meaning":"to bathe"},{"form":"bade","meaning":"present: ich"},{"form":"badest","meaning":"present: du"},{"form":"badet","meaning":"present: er/sie/es"},{"form":"badete","meaning":"past: ich"},{"form":"gebadet","meaning":"past participle"},{"form":"bade","meaning":"imperative singular"},{"form":"badet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '586aeb30-4f55-4c7d-a4e2-1e0df02ac29d' and lemma = 'baden';

update public.vocabulary_entries
set
  translation = 'stomach, belly',
  updated_at = now()
where id = '7a065fa3-92a6-48b3-87cd-917cbf817695' and lemma = 'Bauch';

update public.vocabulary_entries
set
  article = 'die',
  plural = 'Deutschen',
  updated_at = now()
where id = 'e742a39a-a628-4cee-b923-d840de6824c0' and lemma = 'Deutsche';

update public.vocabulary_entries
set
  translation = 'to be allowed to',
  updated_at = now()
where id = '5f7ace42-593a-4a77-8a5e-52dcb037cdd7' and lemma = 'dürfen';

update public.vocabulary_entries
set
  meaning = 'whatever; all the same',
  translation = 'whatever; all the same',
  updated_at = now()
where id = '6cb70d32-bde2-4248-8254-1ab7f27b46d3' and lemma = 'egal';

update public.vocabulary_entries
set
  translation = 'permission',
  example_translation = 'That wasn''t allowed.',
  updated_at = now()
where id = 'fd434539-cadd-4e48-8d46-dd0650f2d74a' and lemma = 'Erlaubnis';

update public.vocabulary_entries
set
  lemma = 'erste',
  updated_at = now()
where id = '36c54541-a173-4286-af3e-c173d4402286' and lemma = 'erste, erster';

update public.vocabulary_entries
set
  translation = 'lazy',
  updated_at = now()
where id = '74d80895-f18b-41dc-8f28-e7430f552bef' and lemma = 'faul';

update public.vocabulary_entries
set
  example_translation = 'Do you have a fever?',
  updated_at = now()
where id = 'cf1b65e5-31bd-465a-969d-7992fabf54a1' and lemma = 'Fieber';

update public.vocabulary_entries
set
  plural = 'Forumsbeiträge',
  updated_at = now()
where id = 'd80ef249-be9e-474d-b8a2-6ed4b4d229b5' and lemma = 'Forumsbeitrag';

update public.vocabulary_entries
set
  example_sentence = 'Mein Fuß tut weh.',
  example_translation = 'My foot hurts.',
  updated_at = now()
where id = 'db3f62a3-405f-4f07-b639-1e303c377811' and lemma = 'Fuß';

update public.vocabulary_entries
set
  example_sentence = 'Die zehn Gebote sind wichtig.',
  example_translation = 'The Ten Commandments are important.',
  updated_at = now()
where id = 'c2a915e1-0996-475e-8559-808de44a0e7a' and lemma = 'Gebot';

update public.vocabulary_entries
set
  translation = 'at the moment',
  updated_at = now()
where id = '640d8616-6404-43c4-be1c-188e9a5141e1' and lemma = 'gerade';

update public.vocabulary_entries
set
  translation = 'happy',
  updated_at = now()
where id = '509799f6-e43d-42c8-8cd0-4b3a868aebc6' and lemma = 'glücklich';

update public.vocabulary_entries
set
  example_sentence = 'Ihre Haare sind lang.',
  example_translation = 'Her hair is long.',
  updated_at = now()
where id = 'e9985330-66b5-40f6-a911-67fec743fb6f' and lemma = 'Haar';

update public.vocabulary_entries
set
  translation = 'home remedy',
  updated_at = now()
where id = '7e3437b8-4d7b-40d4-88cf-0e423a327063' and lemma = 'Hausmittel';

update public.vocabulary_entries
set
  example_translation = 'Thank you for your help.',
  updated_at = now()
where id = 'be172a4c-da4c-4581-bbc6-726bd9105234' and lemma = 'Hilfe';

update public.vocabulary_entries
set
  plural = null,
  updated_at = now()
where id = 'f4396316-b772-4921-a5bd-039ddd9fbb82' and lemma = 'Honig';

update public.vocabulary_entries
set
  example_sentence = 'Ich habe einen Hund.',
  example_translation = 'I have a dog.',
  updated_at = now()
where id = 'abc0f216-7af2-4382-b119-436c1f1f5583' and lemma = 'Hund';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"husten","meaning":"to cough"},{"form":"huste","meaning":"present: ich"},{"form":"hustest","meaning":"present: du"},{"form":"hustet","meaning":"present: er/sie/es"},{"form":"hustete","meaning":"past: ich"},{"form":"gehustet","meaning":"past participle"},{"form":"huste","meaning":"imperative singular"},{"form":"hustet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '5e5d65ad-35d7-4eec-8690-0c5f12979be7' and lemma = 'husten';

update public.vocabulary_entries
set
  translation = 'to inhale',
  updated_at = now()
where id = '3ce871ac-fe24-44cc-b4c8-78ed134facdb' and lemma = 'inhalieren';

update public.vocabulary_entries
set
  pos = 'pronoun',
  updated_at = now()
where id = 'f2ee11fe-51b7-4349-8b87-af1fff18ba53' and lemma = 'jemand';

update public.vocabulary_entries
set
  example_sentence = 'Mein Knie tut weh.',
  example_translation = 'My knee hurts.',
  updated_at = now()
where id = '1a825816-32c9-47e8-8738-6945048084d5' and lemma = 'Knie';

update public.vocabulary_entries
set
  example_sentence = 'Die Kontrolle dauert lange.',
  example_translation = 'The check takes a long time.',
  updated_at = now()
where id = '4f7fa0c5-694d-46b4-80d7-c2538b7b79af' and lemma = 'Kontrolle';

update public.vocabulary_entries
set
  translation = 'to check',
  updated_at = now()
where id = 'a6738cbf-87a6-4df1-8c73-1a39b985ffa1' and lemma = 'kontrollieren';

update public.vocabulary_entries
set
  example_sentence = 'Mein Kopf tut weh.',
  example_translation = 'My head hurts.',
  updated_at = now()
where id = '2eda268f-3c58-4d30-8878-dd3f5e2eca9c' and lemma = 'Kopf';

update public.vocabulary_entries
set
  meaning = 'laboratory',
  updated_at = now()
where id = 'be898bdc-f9a6-49ac-b949-14e9e6232796' and lemma = 'Labor';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '70518025-ce68-41b5-9c40-6ed87e121469' and lemma = 'mindestens';

update public.vocabulary_entries
set
  example_translation = 'Her nose bled.',
  updated_at = now()
where id = '11747177-ad5c-4f3d-ba38-703b798fbf55' and lemma = 'Nase';

update public.vocabulary_entries
set
  translation = 'emergency doctor',
  updated_at = now()
where id = 'a3051661-b5c7-42b1-ac45-8cb1f330709c' and lemma = 'Notarzt';

update public.vocabulary_entries
set
  translation = 'ear',
  updated_at = now()
where id = 'c6671010-e7ea-42e9-bd55-1649fd2f31b3' and lemma = 'Ohr';

update public.vocabulary_entries
set
  lemma = 'perfekt',
  article = null,
  pos = 'adjective',
  updated_at = now()
where id = 'eb8f667e-f602-43a5-a245-cc7c258fecd3' and lemma = 'Perfekt';

update public.vocabulary_entries
set
  translation = 'to smoke',
  example_translation = 'He is smoking a cigarette.',
  updated_at = now()
where id = 'd84da222-7a39-417e-9256-d4e23374b9cd' and lemma = 'rauchen';

update public.vocabulary_entries
set
  meaning = 'to clear; to put away',
  translation = 'to clear; to put away',
  updated_at = now()
where id = 'adcf7ed4-230b-489b-a349-4c1f65074f24' and lemma = 'räumen';

update public.vocabulary_entries
set
  meaning = 'prescription',
  translation = 'prescription',
  example_translation = 'Can you give me the prescription?',
  updated_at = now()
where id = 'd43aee4b-1e94-4c62-b729-7fa2a1983b11' and lemma = 'Rezept';

update public.vocabulary_entries
set
  translation = 'to smell',
  example_translation = 'She smells bad.',
  updated_at = now()
where id = '9bf6e705-a630-44d2-bffa-cb40a0829755' and lemma = 'riechen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"schaffen","meaning":"to manage"},{"form":"schaffe","meaning":"present: ich"},{"form":"schaffst","meaning":"present: du"},{"form":"schafft","meaning":"present: er/sie/es"},{"form":"schaffte","meaning":"past: ich"},{"form":"geschafft","meaning":"past participle"},{"form":"schaff","meaning":"imperative singular"},{"form":"schafft","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '0e24d3d3-22e6-4070-85c8-96c412acb6a7' and lemma = 'schaffen';

update public.vocabulary_entries
set
  lemma = 'selbe',
  article = null,
  pos = 'adjective',
  meaning = 'same',
  translation = 'same',
  updated_at = now()
where id = '58e9b3f0-dfa8-407d-b573-fe8b45f3a5f0' and lemma = 'Selbe';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"sollen","meaning":"should; to be supposed to"},{"form":"soll","meaning":"present: ich"},{"form":"sollst","meaning":"present: du"},{"form":"soll","meaning":"present: er/sie/es"},{"form":"sollte","meaning":"past: ich"},{"form":"gesollt","meaning":"past participle"},{"form":"—","meaning":"imperative singular"},{"form":"—","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '216f3bc5-d052-48d8-9889-a6ade50b318f' and lemma = 'sollen';

update public.vocabulary_entries
set
  example_sentence = 'Er ist ein guter Sportler.',
  example_translation = 'He is a good athlete.',
  updated_at = now()
where id = 'ddab3cec-9460-4d36-87f0-acc7733475cf' and lemma = 'Sportler';

update public.vocabulary_entries
set
  translation = 'blackboard',
  updated_at = now()
where id = '3e226a51-f53f-44b1-b39b-351637f340e3' and lemma = 'Tafel';

update public.vocabulary_entries
set
  meaning = 'tip; hint',
  translation = 'tip; hint',
  updated_at = now()
where id = 'a13ed4ec-9df7-4f15-8a28-85249574259c' and lemma = 'Tipp';

update public.vocabulary_entries
set
  meaning = 'totally; total',
  translation = 'totally; total',
  example_translation = 'I''m totally tired.',
  updated_at = now()
where id = '7431aafb-ba42-48aa-8a5c-ae91e060b95d' and lemma = 'total';

update public.vocabulary_entries
set
  translation = 'exercise',
  updated_at = now()
where id = '8dcc0a9c-04c0-42d9-ba32-40083d940518' and lemma = 'Übung';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"umziehen","meaning":"to move house"},{"form":"ziehe um","meaning":"present: ich"},{"form":"ziehst um","meaning":"present: du"},{"form":"zieht um","meaning":"present: er/sie/es"},{"form":"zog um","meaning":"past: ich"},{"form":"umgezogen","meaning":"past participle"},{"form":"zieh um","meaning":"imperative singular"},{"form":"zieht um","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '96efd632-0d89-42c4-901c-9a5a1bf4f20a' and lemma = 'umziehen';

update public.vocabulary_entries
set
  translation = 'to examine',
  updated_at = now()
where id = '3ca761a0-4d4c-4e82-b5de-2fe4cf01d74f' and lemma = 'untersuchen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"vergessen","meaning":"to forget"},{"form":"vergesse","meaning":"present: ich"},{"form":"vergisst","meaning":"present: du"},{"form":"vergisst","meaning":"present: er/sie/es"},{"form":"vergaß","meaning":"past: ich"},{"form":"vergessen","meaning":"past participle"},{"form":"vergiss","meaning":"imperative singular"},{"form":"vergesst","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '14f6c35f-b1b9-4db3-b2dd-0b1b84df9e65' and lemma = 'vergessen';

update public.vocabulary_entries
set
  translation = 'injured',
  updated_at = now()
where id = '62fd7bff-2085-47a6-9d0b-c393b9197d4b' and lemma = 'verletzt';

update public.vocabulary_entries
set
  meaning = 'injured person',
  translation = 'injured person',
  example_sentence = 'Der Verletzte kommt ins Krankenhaus.',
  example_translation = 'The injured person is going to hospital.',
  updated_at = now()
where id = '033e89d9-cdaf-4889-b324-4a1b6a7a1be5' and lemma = 'Verletzte';

update public.vocabulary_entries
set
  translation = 'to miss',
  updated_at = now()
where id = '96d59ac9-3c86-4434-9215-1469dca1851b' and lemma = 'vermissen';

update public.vocabulary_entries
set
  translation = 'to suspect',
  updated_at = now()
where id = '37342246-7d95-45c2-8511-ba03f752f00f' and lemma = 'vermuten';

update public.vocabulary_entries
set
  meaning = 'to try; to attempt',
  translation = 'to try; to attempt',
  updated_at = now()
where id = '4c803de8-e06f-4af0-bdee-f670676524a7' and lemma = 'versuchen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"weglegen","meaning":"to put away"},{"form":"lege weg","meaning":"present: ich"},{"form":"legst weg","meaning":"present: du"},{"form":"legt weg","meaning":"present: er/sie/es"},{"form":"legte weg","meaning":"past: ich"},{"form":"weggelegt","meaning":"past participle"},{"form":"leg weg","meaning":"imperative singular"},{"form":"legt weg","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '4c49a267-aa5f-42be-ab08-1085e1eb24ab' and lemma = 'weglegen';

update public.vocabulary_entries
set
  translation = 'to repeat',
  updated_at = now()
where id = '36b5b829-ee8f-4b25-93e6-49169e4d7a16' and lemma = 'wiederholen';

update public.vocabulary_entries
set
  translation = 'to weigh',
  updated_at = now()
where id = '6b0449dc-b379-401b-bf6b-22c39eacaae7' and lemma = 'wiegen';

update public.vocabulary_entries
set
  translation = 'to disassemble',
  updated_at = now()
where id = '5016d974-f566-43b4-9253-5626f9f52af2' and lemma = 'zerlegen';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '5ea23b73-93e6-4105-a656-fdbec43b522b' and lemma = 'zweimal';

update public.vocabulary_entries
set
  meaning = 'old apartment',
  updated_at = now()
where id = '41775fa5-8dac-4faf-a432-36405a7dc400' and lemma = 'Altbauwohnung';

update public.vocabulary_entries
set
  meaning = 'suit',
  translation = 'suit',
  example_translation = 'That is the suit.',
  updated_at = now()
where id = 'e3772b42-0f93-4cc2-8ab0-3a9b6e4ee0b3' and lemma = 'Anzug';

update public.vocabulary_entries
set
  translation = 'remark',
  example_translation = 'That is the remark.',
  updated_at = now()
where id = '500593c6-fbad-4417-aec6-d9de699de12e' and lemma = 'Äußerung';

update public.vocabulary_entries
set
  meaning = 'bathroom; bath',
  translation = 'bathroom; bath',
  example_translation = 'The bathroom is free.',
  updated_at = now()
where id = '5bddd64a-6d84-4e91-be06-f7de376080e5' and lemma = 'Bad';

update public.vocabulary_entries
set
  meaning = 'to view; to visit',
  translation = 'to view; to visit',
  updated_at = now()
where id = '3d5f912b-1dd8-49f5-bf22-5f3ffa665dfd' and lemma = 'besichtigen';

update public.vocabulary_entries
set
  meaning = 'directly; right',
  translation = 'directly; right',
  updated_at = now()
where id = '295021ea-b8fa-4cee-8faf-f2d60bdb3886' and lemma = 'direkt';

update public.vocabulary_entries
set
  example_sentence = 'Die Dusche ist sauber.',
  example_translation = 'The shower is clean.',
  updated_at = now()
where id = 'a4bb0018-bce0-4008-85b6-02bbd1048838' and lemma = 'Dusche';

update public.vocabulary_entries
set
  pos = 'other',
  meaning = 'a few',
  translation = 'a few',
  example_sentence = 'Ich habe ein paar Äpfel.',
  example_translation = 'I have a few apples.',
  updated_at = now()
where id = '9c196304-1766-427e-bcb8-36bfb3dc84b8' and lemma = 'ein paar';

update public.vocabulary_entries
set
  meaning = 'housewarming party',
  translation = 'housewarming party',
  updated_at = now()
where id = '2cf5d808-d938-44be-9297-508174f51649' and lemma = 'Einweihungsfeier';

update public.vocabulary_entries
set
  meaning = 'ground floor',
  updated_at = now()
where id = '2b9295d2-9658-4ec8-800c-7958b6ad9041' and lemma = 'Erdgeschoss';

update public.vocabulary_entries
set
  meaning = 'celebration; party',
  translation = 'celebration; party',
  example_sentence = 'Die Feier ist heute.',
  example_translation = 'The party is today.',
  updated_at = now()
where id = 'a13c6f81-fb67-4da0-a856-40a953dd6135' and lemma = 'Feier';

update public.vocabulary_entries
set
  meaning = 'to fill',
  verb_forms = '[{"form":"füllen","meaning":"to fill"},{"form":"fülle","meaning":"present: ich"},{"form":"füllst","meaning":"present: du"},{"form":"füllt","meaning":"present: er/sie/es"},{"form":"füllte","meaning":"past: ich"},{"form":"gefüllt","meaning":"past participle"},{"form":"fülle","meaning":"imperative singular"},{"form":"füllt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '07d162a8-cd02-474b-b69a-a0f90f733629' and lemma = 'füllen';

update public.vocabulary_entries
set
  meaning = 'favour',
  updated_at = now()
where id = 'ed511aff-0d7b-4af4-9930-83aef15dba68' and lemma = 'Gefallen';

update public.vocabulary_entries
set
  example_translation = 'Does the device work?',
  updated_at = now()
where id = '85a4ef37-b52e-4227-b8b3-93c6da83fa3f' and lemma = 'Gerät';

update public.vocabulary_entries
set
  meaning = 'grey',
  updated_at = now()
where id = 'df28b7d9-a451-4b44-a852-cae5bc938b5b' and lemma = 'grau';

update public.vocabulary_entries
set
  translation = 'good',
  updated_at = now()
where id = 'b9931c22-60a3-4d7e-97b5-4fef3c4f021f' and lemma = 'gut';

update public.vocabulary_entries
set
  lemma = 'Herd',
  plural = 'Herde',
  example_sentence = 'Der Herd ist neu.',
  example_translation = 'The stove is new.',
  updated_at = now()
where id = '9d427121-ea01-4bc2-89ad-71ace84df156' and lemma = 'Hard';

update public.vocabulary_entries
set
  meaning = 'children''s room',
  updated_at = now()
where id = 'fdb09372-32e0-4fd3-9933-90054388513c' and lemma = 'Kinderzimmer';

update public.vocabulary_entries
set
  translation = 'purple',
  updated_at = now()
where id = '77450d3c-c601-4144-b331-c874a4a1e039' and lemma = 'lila';

update public.vocabulary_entries
set
  plural = null,
  updated_at = now()
where id = 'c07831c2-2fbc-4445-b950-e1d259e98651' and lemma = 'Luft';

update public.vocabulary_entries
set
  meaning = 'maximum; at most',
  translation = 'maximum; at most',
  example_translation = 'We will do as much as possible.',
  updated_at = now()
where id = 'af5f3df8-3a95-48b9-b160-de3b52664ffb' and lemma = 'maximal';

update public.vocabulary_entries
set
  example_sentence = 'Sein Missfallen ist groß.',
  example_translation = 'His disapproval is great.',
  updated_at = now()
where id = '5cb0859d-756d-49cc-b708-2d95de9103d1' and lemma = 'Missfallen';

update public.vocabulary_entries
set
  pos = 'other',
  example_sentence = 'Die Wohnung hat 60 qm.',
  example_translation = 'The flat has 60 square metres.',
  updated_at = now()
where id = '50011069-6555-4cff-82fe-4f84046a2d8f' and lemma = 'qm';

update public.vocabulary_entries
set
  meaning = 'room; space',
  translation = 'room; space',
  updated_at = now()
where id = '3eb95386-24b7-4bae-9bdf-0009f80ec2df' and lemma = 'Raum';

update public.vocabulary_entries
set
  translation = 'shelf',
  updated_at = now()
where id = '6c3ab60e-28aa-4c76-b68a-6f2fd57275eb' and lemma = 'Regal';

update public.vocabulary_entries
set
  meaning = 'terraced house, townhouse',
  updated_at = now()
where id = '0bb969ba-a18f-4214-a081-838bf3fef6fe' and lemma = 'Reihenhaus';

update public.vocabulary_entries
set
  meaning = 'renovated; refurbished',
  translation = 'renovated; refurbished',
  updated_at = now()
where id = '434a30f4-425c-4a66-b907-23c06a25a40f' and lemma = 'renoviert';

update public.vocabulary_entries
set
  meaning = 'Saturday evening',
  updated_at = now()
where id = '29b992fa-1c82-4c26-a428-6f1652f50ad6' and lemma = 'Samstagabend';

update public.vocabulary_entries
set
  meaning = 'to seem; to shine',
  translation = 'to seem; to shine',
  verb_forms = '[{"form":"scheinen","meaning":"to seem; to shine"},{"form":"scheine","meaning":"present: ich"},{"form":"scheinst","meaning":"present: du"},{"form":"scheint","meaning":"present: er/sie/es"},{"form":"schien","meaning":"past: ich"},{"form":"geschienen","meaning":"past participle"},{"form":"scheine","meaning":"imperative singular"},{"form":"scheint","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'e9a1efd2-1192-4b8a-917d-b45b1532606c' and lemma = 'scheinen';

update public.vocabulary_entries
set
  translation = 'to close',
  example_translation = 'Please close the door.',
  updated_at = now()
where id = 'bb433402-0bc5-4ce7-ac7e-4e303d17d71b' and lemma = 'schließen';

update public.vocabulary_entries
set
  meaning = 'terrace, patio',
  updated_at = now()
where id = 'd6749afa-493c-4b79-8d45-7df9e910438e' and lemma = 'Terrasse';

update public.vocabulary_entries
set
  example_translation = 'Where is the toilet?',
  updated_at = now()
where id = '3e5ac687-ceaa-47db-ac08-788b23ea4acb' and lemma = 'Toilette';

update public.vocabulary_entries
set
  translation = 'heading',
  updated_at = now()
where id = '54265562-5bce-4263-938c-ccb3232e4306' and lemma = 'Überschrift';

update public.vocabulary_entries
set
  translation = 'approximately',
  updated_at = now()
where id = 'ebde355e-3299-4fe3-8312-edbe254abf48' and lemma = 'ungefähr';

update public.vocabulary_entries
set
  translation = 'under',
  updated_at = now()
where id = 'dadfff75-2aba-4b04-a53c-0f06a01a352f' and lemma = 'unter';

update public.vocabulary_entries
set
  translation = 'to sign',
  example_translation = 'Please sign it!',
  updated_at = now()
where id = 'dc4d028f-d602-4841-a6f9-ad79f4008b52' and lemma = 'unterschreiben';

update public.vocabulary_entries
set
  meaning = 'to rent out; to let',
  translation = 'to rent out; to let',
  verb_forms = '[{"form":"vermieten","meaning":"to rent out; to let"},{"form":"vermiete","meaning":"present: ich"},{"form":"vermietest","meaning":"present: du"},{"form":"vermietet","meaning":"present: er/sie/es"},{"form":"vermietete","meaning":"past: ich"},{"form":"vermietet","meaning":"past participle"},{"form":"vermiete","meaning":"imperative singular"},{"form":"vermietet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'b0d6d170-5ded-43e6-a16c-8dec597ba15d' and lemma = 'vermieten';

update public.vocabulary_entries
set
  example_translation = 'Are you a landlady?',
  updated_at = now()
where id = 'fdae5aea-c1b6-4ff5-a0ee-93fa4c2637e4' and lemma = 'Vermieterin';

update public.vocabulary_entries
set
  translation = 'contract, agreement',
  updated_at = now()
where id = 'eb9a3355-d21c-4177-aeac-1948237538bc' and lemma = 'Vertrag';

update public.vocabulary_entries
set
  translation = 'wish',
  updated_at = now()
where id = '3e4b5f7d-7ce8-43b2-9af5-c98ed584da00' and lemma = 'Wunsch';

update public.vocabulary_entries
set
  example_sentence = 'Wir wohnen im Zentrum.',
  example_translation = 'We live in the centre.',
  updated_at = now()
where id = 'ffd08a9d-0c55-4ee7-ac5a-8c0e393a1f19' and lemma = 'Zentrum';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"ziehen","meaning":"to move (into a home)"},{"form":"ziehe","meaning":"present: ich"},{"form":"ziehst","meaning":"present: du"},{"form":"zieht","meaning":"present: er/sie/es"},{"form":"zog","meaning":"past: ich"},{"form":"gezogen","meaning":"past participle"},{"form":"ziehe","meaning":"imperative singular"},{"form":"zieht","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'f257361c-2b6a-42b5-b363-f81ff430e66b' and lemma = 'ziehen';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'c089ca97-9b24-465e-af1a-694bab3646b1' and lemma = 'zurzeit';

update public.vocabulary_entries
set
  example_sentence = 'Das Kino ist zwischen der Bank und der Post.',
  example_translation = 'The cinema is between the bank and the post office.',
  updated_at = now()
where id = 'db8ec0c9-e79d-40b4-a70a-e149fa6d6a2c' and lemma = 'zwischen';

update public.vocabulary_entries
set
  meaning = 'attachment; appendix',
  translation = 'attachment; appendix',
  updated_at = now()
where id = 'd3c88f4f-fd8e-4c3a-acce-d144ed66da33' and lemma = 'Anhang';

update public.vocabulary_entries
set
  example_sentence = 'Die Stadt hat viele Attraktionen.',
  example_translation = 'The city has many attractions.',
  updated_at = now()
where id = 'ac9c2a95-5d80-4834-98cc-f64f89185ff4' and lemma = 'Attraktion';

update public.vocabulary_entries
set
  meaning = 'task; assignment',
  translation = 'task; assignment',
  example_translation = 'He did his task.',
  updated_at = now()
where id = 'fbfd1c2a-0df2-46f0-8990-599d3a60ffe3' and lemma = 'Aufgabe';

update public.vocabulary_entries
set
  meaning = 'abroad; foreign country',
  translation = 'abroad; foreign country',
  updated_at = now()
where id = '7545a381-fdbb-4f40-b4e4-fc95674e4402' and lemma = 'Ausland';

update public.vocabulary_entries
set
  translation = 'construction site',
  updated_at = now()
where id = 'd5905705-bc89-4159-bfb9-3856c2181863' and lemma = 'Baustelle';

update public.vocabulary_entries
set
  meaning = 'to look after; to supervise',
  translation = 'to look after; to supervise',
  updated_at = now()
where id = 'b13fdb17-1d98-4fca-a6ef-0a92de41eb84' and lemma = 'betreuen';

update public.vocabulary_entries
set
  meaning = 'equally; just as',
  translation = 'equally; just as',
  example_translation = 'That is equally right.',
  updated_at = now()
where id = 'd5a8f3a8-232a-49da-b693-394e19aa9126' and lemma = 'ebenso';

update public.vocabulary_entries
set
  meaning = 'in a hurry; urgent',
  translation = 'in a hurry; urgent',
  updated_at = now()
where id = '2e3c77fd-3401-4a76-a2d1-f4f54ebc6c33' and lemma = 'eilig';

update public.vocabulary_entries
set
  meaning = 'festival',
  translation = 'festival',
  updated_at = now()
where id = '20c96c9d-11c4-479f-9188-9b7455d01692' and lemma = 'Festspiel';

update public.vocabulary_entries
set
  translation = 'to fly',
  updated_at = now()
where id = '5a2e8366-001b-4697-b9a7-a81fa8e73d76' and lemma = 'fliegen';

update public.vocabulary_entries
set
  translation = 'formerly, in the past',
  example_sentence = 'Früher wohnte ich in Berlin.',
  example_translation = 'In the past I lived in Berlin.',
  updated_at = now()
where id = '564e2c08-6adb-4a2d-897d-a0a2c11386de' and lemma = 'früher';

update public.vocabulary_entries
set
  example_translation = 'He had a successful career.',
  updated_at = now()
where id = '0deaa939-2df7-48b0-8da5-20e3d0d8546f' and lemma = 'Karriere';

update public.vocabulary_entries
set
  meaning = 'carousel',
  updated_at = now()
where id = 'c11f4fa6-1827-4551-971e-d651049e11ea' and lemma = 'Karussell';

update public.vocabulary_entries
set
  meaning = 'hardly; barely',
  translation = 'hardly; barely',
  updated_at = now()
where id = '805b38c6-3c45-460b-910c-020666202f31' and lemma = 'kaum';

update public.vocabulary_entries
set
  lemma = 'letzte',
  updated_at = now()
where id = '6a4f34f1-5ceb-4f6a-bacf-3d924b2c8df3' and lemma = 'letzte, letzter';

update public.vocabulary_entries
set
  meaning = 'to report; to get in touch',
  translation = 'to report; to get in touch',
  example_translation = 'Get in touch!',
  verb_forms = '[{"form":"melden","meaning":"to report; to get in touch"},{"form":"melde","meaning":"present: ich"},{"form":"meldest","meaning":"present: du"},{"form":"meldet","meaning":"present: er/sie/es"},{"form":"meldete","meaning":"past: ich"},{"form":"gemeldet","meaning":"past participle"},{"form":"meld","meaning":"imperative singular"},{"form":"meldet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '452170cd-d5a5-4a18-97d3-72fc2deb60da' and lemma = 'melden';

update public.vocabulary_entries
set
  translation = 'to mix',
  updated_at = now()
where id = 'b17ba404-e151-4018-8aea-a27dc4e55b56' and lemma = 'mischen';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = 'd325c0d2-77bb-4fae-84f5-a270d13611eb' and lemma = 'nur noch';

update public.vocabulary_entries
set
  example_translation = 'The form "gespielt" is a past participle.',
  updated_at = now()
where id = 'ec6f4132-0318-4f75-a584-a693d4004897' and lemma = 'Partizip';

update public.vocabulary_entries
set
  example_translation = 'Our project fell through.',
  updated_at = now()
where id = '2914d50f-6ac6-4572-9347-0d9cdb423188' and lemma = 'Projekt';

update public.vocabulary_entries
set
  translation = 'to sail',
  updated_at = now()
where id = 'c7e5046d-f8ae-48fa-af8d-b3f073f6a057' and lemma = 'segeln';

update public.vocabulary_entries
set
  example_sentence = 'Die Statistin steht auf der Bühne.',
  example_translation = 'The female extra is on the stage.',
  updated_at = now()
where id = '62b5675d-d6f9-48de-b3b2-0c6f667a5283' and lemma = 'Statistin';

update public.vocabulary_entries
set
  plural = null,
  updated_at = now()
where id = 'd6079811-a615-4f0e-9abc-4a438db8557f' and lemma = 'Unterricht';

update public.vocabulary_entries
set
  translation = 'event',
  example_translation = 'When does the event start?',
  updated_at = now()
where id = 'e085951b-7d5e-447d-aff1-fccb1e3969a4' and lemma = 'Veranstaltung';

update public.vocabulary_entries
set
  translation = 'to earn',
  updated_at = now()
where id = 'dfb0a8f9-c368-4ab9-b55b-f5f39074a99e' and lemma = 'verdienen';

update public.vocabulary_entries
set
  translation = 'goods, merchandise',
  example_sentence = 'Die Ware ist neu.',
  example_translation = 'The goods are new.',
  updated_at = now()
where id = 'aba9001a-35f0-4c23-a1e5-744c166d5ed2' and lemma = 'Ware';

update public.vocabulary_entries
set
  translation = 'Christmas market',
  updated_at = now()
where id = 'ec2e431a-78fd-4a17-a6cc-4e6b45933f1d' and lemma = 'Weihnachtsmarkt';

update public.vocabulary_entries
set
  example_sentence = 'Das ist die Werkstatt.',
  updated_at = now()
where id = '865c16a5-2bb8-4912-8100-bcdcc383bb52' and lemma = 'Werkstatt';

update public.vocabulary_entries
set
  translation = 'evening wear',
  updated_at = now()
where id = 'bc9567fb-c414-46af-88a5-f001a909cbe6' and lemma = 'Abendkleidung';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = 'af50d3eb-d2ed-4eca-9d49-45b651005f5d' and lemma = 'abends ausgehen';

update public.vocabulary_entries
set
  meaning = 'on Friday',
  translation = 'on Friday',
  example_translation = 'Our shop closes on Friday at 3 p.m.',
  updated_at = now()
where id = 'e39a59e9-61b9-46f5-8fb7-4f1d7d80d938' and lemma = 'am Freitag';

update public.vocabulary_entries
set
  example_sentence = 'Das Geschäft ist auf.',
  example_translation = 'The shop is open.',
  updated_at = now()
where id = 'bf509956-87c7-4972-a73f-f2c4605c81f1' and lemma = 'auf sein';

update public.vocabulary_entries
set
  example_translation = 'It was comfortable.',
  updated_at = now()
where id = '5179b9a2-27d0-4001-ba38-dc8d7e8ada99' and lemma = 'bequem';

update public.vocabulary_entries
set
  meaning = 'stressed; emphasized',
  translation = 'stressed; emphasized',
  updated_at = now()
where id = 'c6ebd9f2-d5fb-4cf3-938d-b6e48eabb639' and lemma = 'betont';

update public.vocabulary_entries
set
  meaning = 'next to it; beside',
  translation = 'next to it; beside',
  example_sentence = 'Die Bank ist daneben.',
  example_translation = 'The bank is next to it.',
  updated_at = now()
where id = 'a4174a6b-046a-46ae-b8ff-53e1b21eee08' and lemma = 'daneben';

update public.vocabulary_entries
set
  plural = 'Demonstrativartikel',
  updated_at = now()
where id = '906e70a9-a63a-463f-a5ce-3eec595e1165' and lemma = 'Demonstrativartikel';

update public.vocabulary_entries
set
  translation = 'stupid',
  updated_at = now()
where id = '9088c06b-815d-4bb8-9992-971e07fdd177' and lemma = 'doof';

update public.vocabulary_entries
set
  meaning = 'electrical appliance',
  updated_at = now()
where id = 'b4863c6e-83c3-4b24-895c-551a5eebcd25' and lemma = 'Elektrogerät';

update public.vocabulary_entries
set
  meaning = 'to discover; to explore',
  translation = 'to discover; to explore',
  verb_forms = '[{"form":"entdecken","meaning":"to discover; to explore"},{"form":"entdecke","meaning":"present: ich"},{"form":"entdeckst","meaning":"present: du"},{"form":"entdeckt","meaning":"present: er/sie/es"},{"form":"entdeckte","meaning":"past: ich"},{"form":"entdeckt","meaning":"past participle"},{"form":"entdecke","meaning":"imperative singular"},{"form":"entdeckt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '3855299c-43ad-4368-a273-b651dbcc612c' and lemma = 'entdecken';

update public.vocabulary_entries
set
  example_translation = 'Your decision is right.',
  updated_at = now()
where id = '2b23d2ad-c1f1-4046-8e3a-0e4e6e04683b' and lemma = 'Entscheidung';

update public.vocabulary_entries
set
  example_translation = 'She is a photographer.',
  updated_at = now()
where id = '97b0b70d-c294-4e1a-a888-42ae231948a6' and lemma = 'Fotografin';

update public.vocabulary_entries
set
  example_translation = 'Those are the photographic accessories.',
  updated_at = now()
where id = 'ccdc796d-537c-4c2a-a4c1-1c7a50ae79ec' and lemma = 'Fotozubehör';

update public.vocabulary_entries
set
  lemma = 'Gadget',
  plural = 'Gadgets',
  example_sentence = 'Das ist das Gadget.',
  updated_at = now()
where id = '71df29b8-605c-4fa0-83f5-048827c3ab35' and lemma = 'Gedget';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"gefallen","meaning":"to be pleasing to; to appeal to"},{"form":"gefalle","meaning":"present: ich"},{"form":"gefällst","meaning":"present: du"},{"form":"gefällt","meaning":"present: er/sie/es"},{"form":"gefiel","meaning":"past: ich"},{"form":"gefallen","meaning":"past participle"},{"form":"gefalle","meaning":"imperative singular"},{"form":"gefallt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'e262252d-f4ca-48d3-8dba-5934182068d2' and lemma = 'gefallen';

update public.vocabulary_entries
set
  translation = 'household',
  updated_at = now()
where id = '6b7dc854-158e-4241-9291-a2b2de73e597' and lemma = 'Haushalt';

update public.vocabulary_entries
set
  example_translation = 'The shirt is too big for me.',
  updated_at = now()
where id = '1a8a6dd6-d449-48b6-be7f-25799e669c69' and lemma = 'Hemd';

update public.vocabulary_entries
set
  translation = 'trousers',
  updated_at = now()
where id = '6f4f38ba-74a9-4003-957e-a8f8b6cf70aa' and lemma = 'Hose';

update public.vocabulary_entries
set
  example_sentence = 'Er ist ein Individualist.',
  example_translation = 'He is an individualist.',
  updated_at = now()
where id = '7e24d353-76fd-4ad7-88fe-019608f45351' and lemma = 'Individualist';

update public.vocabulary_entries
set
  example_translation = 'You are individual.',
  updated_at = now()
where id = '94b8d1ca-83f1-4962-b265-666650534b32' and lemma = 'individuell';

update public.vocabulary_entries
set
  example_translation = 'Is that your jacket?',
  updated_at = now()
where id = '68ad9c8c-4c53-428f-9050-59ed3f48f51c' and lemma = 'Jacke';

update public.vocabulary_entries
set
  meaning = 'cashier; checkout',
  translation = 'cashier; checkout',
  updated_at = now()
where id = 'a7d5ec74-15c9-430b-87d2-375bc9b897c8' and lemma = 'Kasse';

update public.vocabulary_entries
set
  meaning = 'clothing; clothes',
  translation = 'clothing; clothes',
  updated_at = now()
where id = '424350a7-64b7-4772-905a-09ea09ddf28b' and lemma = 'Kleidung';

update public.vocabulary_entries
set
  translation = 'cosmetics',
  updated_at = now()
where id = '9462f669-54ec-41bf-bcd4-c552ce9f5ff7' and lemma = 'Kosmetik';

update public.vocabulary_entries
set
  translation = 'to get',
  updated_at = now()
where id = 'f6bcbd8d-5f13-4a30-9471-83eace2126e8' and lemma = 'kriegen';

update public.vocabulary_entries
set
  meaning = 'ballpoint pen',
  updated_at = now()
where id = '7e3f7f8a-53b5-489d-a04b-96e0d46d929d' and lemma = 'Kugelschreiber';

update public.vocabulary_entries
set
  meaning = 'label; brand',
  translation = 'label; brand',
  updated_at = now()
where id = 'beb6049e-1a8e-44a0-b630-9baeae07ca0b' and lemma = 'Label';

update public.vocabulary_entries
set
  meaning = 'alive; lively',
  translation = 'alive; lively',
  example_translation = 'This language is alive.',
  updated_at = now()
where id = '65b12f3d-4aed-4982-b745-0f6de63569b7' and lemma = 'lebendig';

update public.vocabulary_entries
set
  meaning = 'to mean; to think',
  translation = 'to mean; to think',
  verb_forms = '[{"form":"meinen","meaning":"to mean; to think"},{"form":"meine","meaning":"present: ich"},{"form":"meinst","meaning":"present: du"},{"form":"meint","meaning":"present: er/sie/es"},{"form":"meinte","meaning":"past: ich"},{"form":"gemeint","meaning":"past participle"},{"form":"meine","meaning":"imperative singular"},{"form":"meint","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd7103079-5105-49b2-9518-fe585b02af13' and lemma = 'meinen';

update public.vocabulary_entries
set
  meaning = 'cap; hat',
  translation = 'cap; hat',
  updated_at = now()
where id = '550078be-c0c2-4cb4-a48f-c49a0a303bb8' and lemma = 'Mütze';

update public.vocabulary_entries
set
  translation = 'to annoy',
  updated_at = now()
where id = '36dca0f1-2dc1-4bbc-8b53-895e5f3df8dd' and lemma = 'nerven';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '431cf308-51ec-40fa-89a8-5949b05e723c' and lemma = 'nicht nur';

update public.vocabulary_entries
set
  meaning = 'to orientate oneself',
  translation = 'to orientate oneself',
  verb_forms = '[{"form":"orientieren","meaning":"to orientate oneself"},{"form":"orientiere","meaning":"present: ich"},{"form":"orientierst","meaning":"present: du"},{"form":"orientiert","meaning":"present: er/sie/es"},{"form":"orientierte","meaning":"past: ich"},{"form":"orientiert","meaning":"past participle"},{"form":"orientiere","meaning":"imperative singular"},{"form":"orientiert","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'd4a2cf89-3c9a-4d45-b65b-d57396f60be5' and lemma = 'orientieren';

update public.vocabulary_entries
set
  translation = 'original',
  updated_at = now()
where id = '8e3833bc-6f82-4c21-80d7-02ecf2fccdd0' and lemma = 'originell';

update public.vocabulary_entries
set
  lemma = 'Quatsch',
  example_sentence = 'Das ist Quatsch.',
  example_translation = 'That is nonsense.',
  updated_at = now()
where id = '739f0f31-23ca-4c82-bf25-271ef679ccdc' and lemma = 'Quetsch';

update public.vocabulary_entries
set
  example_sentence = 'Der Rock ist kurz.',
  example_translation = 'The skirt is short.',
  updated_at = now()
where id = 'ac2729c6-fc8f-40c6-9bb8-8a7c83e823d7' and lemma = 'Rock';

update public.vocabulary_entries
set
  meaning = 'around; round',
  translation = 'around; round',
  example_translation = 'There are around 1,000 students at the university.',
  updated_at = now()
where id = '4fb4e2e6-2524-4841-bd46-86e194b57dc1' and lemma = 'rund';

update public.vocabulary_entries
set
  translation = 'to look',
  example_sentence = 'Schau auf die Straße.',
  example_translation = 'Look at the street.',
  updated_at = now()
where id = 'c7e92523-da80-485d-9277-874a44cb7435' and lemma = 'schauen';

update public.vocabulary_entries
set
  translation = 'sign',
  updated_at = now()
where id = '4f0f04ba-1c27-47b9-847e-09cfa2a972e2' and lemma = 'Schild';

update public.vocabulary_entries
set
  plural = null,
  updated_at = now()
where id = '4ebb6045-debe-45d0-a529-e8d4587b354c' and lemma = 'Schmuck';

update public.vocabulary_entries
set
  meaning = 'stationery',
  translation = 'stationery',
  updated_at = now()
where id = '84346123-b516-4bc7-a9c8-9695fe60bf3a' and lemma = 'Schreibwaren';

update public.vocabulary_entries
set
  meaning = 'shoe shop',
  translation = 'shoe shop',
  updated_at = now()
where id = 'c0caa56d-fc95-46ee-988f-0b7650173922' and lemma = 'Schuhladen';

update public.vocabulary_entries
set
  meaning = 'to shop; to go shopping',
  translation = 'to shop; to go shopping',
  updated_at = now()
where id = '0e0d081c-0d34-45dd-b4d1-7fe9054175ef' and lemma = 'shoppen';

update public.vocabulary_entries
set
  example_translation = 'I love wearing sportswear.',
  updated_at = now()
where id = '3146d2b3-af17-48a4-b772-bec17902e87d' and lemma = 'Sportkleidung';

update public.vocabulary_entries
set
  meaning = 'key point; bullet point',
  translation = 'key point; bullet point',
  example_translation = 'I remembered all the key points.',
  updated_at = now()
where id = 'beda8092-a6d2-495a-8fc2-d28626c4bced' and lemma = 'Stichpunkt';

update public.vocabulary_entries
set
  example_translation = 'This sweatshirt is warm.',
  updated_at = now()
where id = '4c5fc2ef-5af4-43db-bf94-c55b7f455025' and lemma = 'Sweatshirt';

update public.vocabulary_entries
set
  translation = 'bag; pocket',
  example_translation = 'I have a bag.',
  updated_at = now()
where id = 'c5c3102f-33b0-47e1-9acc-08920f9f5859' and lemma = 'Tasche';

update public.vocabulary_entries
set
  meaning = 'technology; technique',
  translation = 'technology; technique',
  updated_at = now()
where id = 'ea079439-3d1b-4244-96a3-bda295362ee6' and lemma = 'Technik';

update public.vocabulary_entries
set
  meaning = 'cloth; scarf; towel',
  translation = 'cloth; scarf; towel',
  example_translation = 'This cloth smells bad.',
  updated_at = now()
where id = 'ee07df2b-405f-4189-b260-395b76027de8' and lemma = 'Tuch';

update public.vocabulary_entries
set
  translation = 'on the way',
  updated_at = now()
where id = 'ec3f3eb3-275a-40a8-8172-b7f897f3251c' and lemma = 'unterwegs';

update public.vocabulary_entries
set
  pos = 'adverb',
  example_translation = 'The T-shirt is much too tight.',
  updated_at = now()
where id = '68b52786-a4dd-46b8-9409-7ebf4a770f2c' and lemma = 'viel zu';

update public.vocabulary_entries
set
  translation = 'section, paragraph',
  example_translation = 'The first section is finished.',
  updated_at = now()
where id = '76d6f99b-e755-45c0-88fc-4ce10581178d' and lemma = 'Abschnitt';

update public.vocabulary_entries
set
  example_sentence = 'Können Sie mir Auskunft geben?',
  example_translation = 'Can you give me information?',
  updated_at = now()
where id = 'd1947d1a-84b2-4bf4-8ecb-ac369d0b1bdc' and lemma = 'Auskunft';

update public.vocabulary_entries
set
  meaning = 'ID card, identity card',
  translation = 'ID card, identity card',
  updated_at = now()
where id = '9b8a5965-59e0-42aa-bc41-b519814b4618' and lemma = 'Ausweis';

update public.vocabulary_entries
set
  example_translation = 'Will you pick me up from the platform?',
  updated_at = now()
where id = '2c6ac8ce-016b-42ca-bc41-6b0773099035' and lemma = 'Bahnsteig';

update public.vocabulary_entries
set
  lemma = 'Bargeld',
  article = 'das',
  plural = null,
  meaning = 'cash',
  translation = 'cash',
  example_sentence = 'Ich habe kein Bargeld.',
  updated_at = now()
where id = '7cd6075e-fc9c-47e1-bc22-6eee72be6662' and lemma = 'Barg';

update public.vocabulary_entries
set
  meaning = 'mountain hike',
  updated_at = now()
where id = '8622c71e-f9dd-4d00-adb2-32ca41802b60' and lemma = 'Bergtour';

update public.vocabulary_entries
set
  translation = 'to chill',
  updated_at = now()
where id = 'd9dffb6c-a192-48b5-8ad9-3da6c9f84f7f' and lemma = 'chillen';

update public.vocabulary_entries
set
  meaning = 'afterwards; then',
  translation = 'afterwards; then',
  updated_at = now()
where id = 'aeb22a41-f699-4afe-9597-b4e6e778bf89' and lemma = 'danach';

update public.vocabulary_entries
set
  meaning = 'double room',
  updated_at = now()
where id = '62a813dc-7c7e-430f-8361-8994108c5985' and lemma = 'Doppelzimmer';

update public.vocabulary_entries
set
  pos = 'adverb',
  updated_at = now()
where id = '8a38a73b-ee96-4132-ba9d-7064b416b1bc' and lemma = 'einmal';

update public.vocabulary_entries
set
  meaning = 'question word',
  updated_at = now()
where id = '7a08224c-d04b-48ac-9181-806637032d89' and lemma = 'Fragewort';

update public.vocabulary_entries
set
  example_translation = 'Do you live opposite?',
  updated_at = now()
where id = '74c65b61-bf54-4e13-9b46-3cd03c8e53ed' and lemma = 'gegenüber';

update public.vocabulary_entries
set
  example_sentence = 'Es sind zwanzig Grad.',
  example_translation = 'It is twenty degrees.',
  updated_at = now()
where id = 'e220b565-ab4d-45b6-a059-75ba7a3d5e58' and lemma = 'Grad';

update public.vocabulary_entries
set
  meaning = 'stop',
  updated_at = now()
where id = '55678d51-ef26-4c32-8e65-3dd9f70d507f' and lemma = 'Haltestelle';

update public.vocabulary_entries
set
  plural = null,
  updated_at = now()
where id = 'dcbe915a-9dee-4118-a9ba-480f0f9d201c' and lemma = 'Hitze';

update public.vocabulary_entries
set
  translation = 'packing a suitcase',
  updated_at = now()
where id = 'd7ed8be0-1bfb-4444-a036-7df1e7a084b8' and lemma = 'Kofferpacken';

update public.vocabulary_entries
set
  example_translation = 'Look at the landscape.',
  updated_at = now()
where id = '38f8fe0b-9efd-4ed5-b07d-85cca316541c' and lemma = 'Landschaft';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"liegen","meaning":"to lie; to be located"},{"form":"liege","meaning":"present: ich"},{"form":"liegst","meaning":"present: du"},{"form":"liegt","meaning":"present: er/sie/es"},{"form":"lag","meaning":"past: ich"},{"form":"gelegen","meaning":"past participle"},{"form":"lieg","meaning":"imperative singular"},{"form":"liegt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = 'eca2c7a0-16fa-4254-91c1-e3d8ac60c06e' and lemma = 'liegen';

update public.vocabulary_entries
set
  example_translation = 'The weather today is bad.',
  updated_at = now()
where id = 'c906262a-b7b3-4de3-83fd-016510e9b0fa' and lemma = 'Mistwetter';

update public.vocabulary_entries
set
  example_sentence = 'Kann ich Ihren Pass sehen?',
  example_translation = 'Can I see your passport?',
  updated_at = now()
where id = '8536b69f-67aa-4b76-acbb-fbff57cd0b32' and lemma = 'Pass';

update public.vocabulary_entries
set
  translation = 'bad luck',
  example_translation = 'They were unlucky.',
  updated_at = now()
where id = '976493d6-9bf7-4083-9265-fb96d390ca61' and lemma = 'Pech';

update public.vocabulary_entries
set
  meaning = 'raincoat',
  updated_at = now()
where id = '1dfdd42b-9fe8-4fc5-942d-830d26d69f84' and lemma = 'Regenjacke';

update public.vocabulary_entries
set
  example_sentence = 'Die Reise war schön.',
  example_translation = 'The trip was nice.',
  updated_at = now()
where id = '303ce0f7-5e37-48b7-b5e2-e50e12247674' and lemma = 'Reise';

update public.vocabulary_entries
set
  meaning = 'travel bag; holdall',
  translation = 'travel bag; holdall',
  updated_at = now()
where id = '4980d4a6-828d-4d69-b893-79dee1fc3054' and lemma = 'Reisetasche';

update public.vocabulary_entries
set
  meaning = 'to reserve; to book',
  translation = 'to reserve; to book',
  updated_at = now()
where id = 'ee09c111-8463-4be9-b7b4-6b1f53a9c4a7' and lemma = 'reservieren';

update public.vocabulary_entries
set
  translation = 'route',
  updated_at = now()
where id = 'cc4531f0-cd2c-4be2-8960-5c3ca1c596e9' and lemma = 'Route';

update public.vocabulary_entries
set
  translation = 'to snow',
  updated_at = now()
where id = '69447443-0a3f-423c-be46-0800d3d7482e' and lemma = 'schneien';

update public.vocabulary_entries
set
  example_translation = 'It is pouring with rain!',
  verb_forms = '[{"form":"schütten","meaning":"to pour"},{"form":"schütte","meaning":"present: ich"},{"form":"schüttest","meaning":"present: du"},{"form":"schüttet","meaning":"present: er/sie/es"},{"form":"schüttete","meaning":"past: ich"},{"form":"geschüttet","meaning":"past participle"},{"form":"schütte","meaning":"imperative singular"},{"form":"schüttet","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '454eef18-6662-422d-82b6-a7d52df6f9a0' and lemma = 'schütten';

update public.vocabulary_entries
set
  meaning = 'sight; tourist attraction',
  translation = 'sight; tourist attraction',
  example_translation = 'Those are the sights.',
  updated_at = now()
where id = 'cfaa031a-57d7-43fe-b390-2c8788c361a0' and lemma = 'Sehenswürdigkeit';

update public.vocabulary_entries
set
  meaning = 'rare; rarely',
  translation = 'rare; rarely',
  updated_at = now()
where id = '55f7068d-a642-474c-b31c-dcaed9cb863e' and lemma = 'selten';

update public.vocabulary_entries
set
  meaning = 'skiing',
  updated_at = now()
where id = '28cef33a-f43d-4c5a-bef1-b2194bcaabff' and lemma = 'Skifahren';

update public.vocabulary_entries
set
  lemma = 'Snowboard-Urlaub',
  plural = 'Snowboard-Urlaube',
  example_sentence = 'Das ist der Snowboard-Urlaub.',
  updated_at = now()
where id = '76b59a54-8eb1-4d23-9f65-bf71d8a70623' and lemma = 'Snuwboard-Urlaub';

update public.vocabulary_entries
set
  translation = 'sunglasses',
  updated_at = now()
where id = '5c16bd47-de41-4bbd-94be-7afcab0a0308' and lemma = 'Sonnenbrille';

update public.vocabulary_entries
set
  translation = 'to go for a walk',
  updated_at = now()
where id = '9a9b67b7-74fa-4816-b4a2-5244a019de6d' and lemma = 'spazieren gehen';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"steigen","meaning":"to rise; to rear up"},{"form":"steige","meaning":"present: ich"},{"form":"steigst","meaning":"present: du"},{"form":"steigt","meaning":"present: er/sie/es"},{"form":"stieg","meaning":"past: ich"},{"form":"gestiegen","meaning":"past participle"},{"form":"steig","meaning":"imperative singular"},{"form":"steigt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '9b45fcbe-bb79-482c-8689-0dc15ff4dcb1' and lemma = 'steigen';

update public.vocabulary_entries
set
  example_translation = 'I had a beautiful dream yesterday.',
  updated_at = now()
where id = '9884d296-2de6-4df0-b23e-399a7473b942' and lemma = 'Traum';

update public.vocabulary_entries
set
  translation = 'to sleep over; to stay at',
  updated_at = now()
where id = '3478e215-1b9e-417d-9f1d-45dc9bb650ba' and lemma = 'übernachten';

update public.vocabulary_entries
set
  meaning = 'at the front; in front',
  translation = 'at the front; in front',
  updated_at = now()
where id = '3be35786-3c83-4900-9a31-2a13988453cb' and lemma = 'vorne';

update public.vocabulary_entries
set
  translation = 'suggestion, recommendation',
  updated_at = now()
where id = 'c1db1731-3896-453a-87df-2edead72cf3b' and lemma = 'Vorschlag';

update public.vocabulary_entries
set
  verb_forms = '[{"form":"wackeln","meaning":"to wobble"},{"form":"wackle","meaning":"present: ich"},{"form":"wackelst","meaning":"present: du"},{"form":"wackelt","meaning":"present: er/sie/es"},{"form":"wackelte","meaning":"past: ich"},{"form":"gewackelt","meaning":"past participle"},{"form":"wackle","meaning":"imperative singular"},{"form":"wackelt","meaning":"imperative plural"}]'::jsonb,
  updated_at = now()
where id = '146a4c34-048b-4fe3-a4fe-31b8c98f3b0d' and lemma = 'wackeln';

update public.vocabulary_entries
set
  meaning = 'way; manner',
  translation = 'way; manner',
  example_sentence = 'Auf welche Weise?',
  example_translation = 'In what way?',
  updated_at = now()
where id = '46fe0777-ef3e-4d96-ac16-5a63a2cf7f9d' and lemma = 'Weise';

update public.vocabulary_entries
set
  translation = 'wonderful',
  example_translation = 'This forum is wonderful.',
  updated_at = now()
where id = 'ea876000-3804-40c6-8659-90d4b6cb4432' and lemma = 'wunderbar';

update public.vocabulary_entries
set
  translation = 'beautiful',
  updated_at = now()
where id = '37a29b5e-df1b-4ecf-8c84-5c895d428d85' and lemma = 'wunderschön';

update public.vocabulary_entries
set
  translation = 'to wish',
  updated_at = now()
where id = '9ee28c17-e209-4898-826b-1c1685a18379' and lemma = 'wünschen';

update public.vocabulary_entries
set
  pos = 'phrase',
  updated_at = now()
where id = '0a2e9df3-8122-4b39-a4e1-5ef1c1b85c00' and lemma = 'zum Glück';
commit;
