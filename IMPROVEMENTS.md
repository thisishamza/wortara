# Wortara — Improvement Plan and Content Error List

Created: 2026-12-17

This file lists everything to fix: product flow, UI, and vocabulary content errors.
Items are grouped and numbered so each one can be tracked and checked off.

How the findings were found:

- Flow and UI findings: from reading the code and from a live walkthrough of the app with a fresh account and the existing test account (earlier review). No source files were changed for that review.
- Content findings: from reading all 2,521 rows of `vocabulary_entries` in Supabase (read-only) and checking them with scripts (structure checks, duplicate checks, cross-field checks, and a German Hunspell dictionary). This is not a full human proofread. Typos in translations and subtle grammar issues can still be missed.

Priority key:

- **P0** — blocks new users or makes the product give wrong feedback.
- **P1** — clear confusion or wrong data shown to many users.
- **P2** — polish.

---

## Part A — Product flow and UI

### P0-1. Onboarding and settings do not exist

**Problem**
No screen lets a user pick their CEFR level, daily new-word goal, or timezone.
`study_preferences` is only created by the database defaults:

- `current_cefr_level = 'A2'`
- `daily_new_words_target = 10`
- `timezone = 'UTC'`

No code in `src/` writes to `study_preferences` (it is only read).
Effects seen live:

- Fresh user gets A2 words by default, even if they are a complete beginner.
- Study and Quiz setup show "All levels" and "2521 words in scope".
- "Today" is calculated in UTC, so the day and streak change at 00:00 UTC for everyone.
- Registration (`src/app/register/page.tsx` → `src/lib/auth/actions.ts`) asks only for name, email, password.

**Fix**
1. Add a small onboarding step after first login (or after sign-up): "What is your level?" (A1/A2), "How many new words per day?" (5/10/15/20), "Your timezone" (prefill from the browser).
2. Write to `study_preferences` from a server action.
3. Add a Settings page (or a settings block on Dashboard/Progress) to change all three later.
4. Use the saved level, goal, and timezone in `planSession`, dashboard, and Study/Quiz setup.

**Files**
- `src/app/register/page.tsx`
- `src/lib/auth/actions.ts`
- `src/app/settings/` (new) or dashboard section
- `src/lib/learning/actions.ts` (read/update preferences)
- `src/lib/learning/session.ts` (use saved level)

**Accept**
- A new user picks level, goal, and timezone once.
- The Dashboard hero and Study/Quiz defaults match those choices.
- The values can be changed later.

---

### P0-2. Study ratings do not count as new words

**Problem**
`rateStudyWord` always calls `bump_daily_activity` with `p_new_words: 0, p_reviews: 1` (`src/lib/study/actions.ts:334-342`).
Live check: after rating 2 new cards in a study run:

- Dashboard: "New words: 0 / 10" (goal bar stays at 0%)
- Dashboard activity: "2 answered · 2 correct"
- Progress: "New words learned 0", "0 new · 2 reviews"
- Study summary: "2 Words introduced"

So the card is introduced (FSRS state is saved), but the daily goal and progress stats ignore it.
The daily session does it correctly: `p_new_words: item.item_kind === "new" ? 1 : 0` (`src/lib/learning/actions.ts:835-836`).

**Fix**
Before calling `saveReview`, check if the word was new: no `user_vocabulary_progress` row, or `status === "new"`.
Pass `p_new_words: 1` for such words, `0` for reviews. Keep `p_reviews: 1` (or set it to `0` for new words if the goal is to keep "new" and "reviews" separate — pick one rule and use it in both Study and daily session).
Also update the docs that say this already works (`README.md:247-251`, `PROJECT_CONTEXT.md`).

**Accept**
- Rating 2 new cards in Study shows "New words: 2 / 10" on the Dashboard.
- Progress shows 2 new words learned, same as after the daily session.
- The same rule applies in Study and daily session.

---

### P1-3. Two different "answered" counts on the Dashboard, and the goal can show "80 / 10"

**Problem**
- Session panel shows `answeredItems of totalItems answered` for the active session (e.g. "0 of 10 answered").
- Goal panel shows `today.correct + today.incorrect` ("2 answered").
- Both use the word "answered" but count different things (current session vs whole day).
- The existing test account shows "New words: 80 / 10" (`src/app/dashboard/page.tsx:182`). The count is not capped and there is no "done" label.

**Fix**
- Rename by scope: "Session progress: 0 of 10" and "Today: 2 answers".
- When `newToday >= dailyNewTarget`, show "Goal reached (80 of 10)" or cap the visual bar at 100% and show the extra count as "80 done · goal 10".

**Files**
- `src/app/dashboard/page.tsx:140-190`

**Accept**
- The two counts use different labels.
- A user over the goal sees a clear "done" state, not "80 / 10".

---

### P1-4. Daily session is missing from navigation; day 1 gives no clear first step

**Problem**
- `src/components/navigation/nav-links.tsx:6-12` lists Dashboard, Study, Quiz, Vocabulary, Progress. `/session` is not in the list.
- On `/session` (and `/session/[id]`) no nav link has `aria-current="page"`.
- On day 1, the Dashboard offers "Start session", "Start a study run", and the nav has "Study" and "Quiz" — three actions with almost equal weight. The daily session is the core loop; it should be the obvious first action.

**Fix**
1. Add a "Session" entry to the nav (or make the active state cover `/session` under Dashboard).
2. On a new account, make "Start today's session" the primary button. Move Study and Quiz to secondary links ("Or study freely" / "Test yourself").
3. Keep "Start a study run" as a secondary action.

**Files**
- `src/components/navigation/nav-links.tsx`
- `src/app/dashboard/page.tsx:150-175`

**Accept**
- `/session` is reachable from the nav and shows an active state.
- A new user sees one primary action on the Dashboard.

---

### P1-5. Study and Quiz scope defaults, "hard only" failure, and wrong copy

**Problem**
- Level picker defaults to `""` = "All levels" in both `src/components/study/study-setup.tsx:27,40-42` and `src/components/quiz/quiz-setup.tsx`.
- `getStudyWords` returns `hardCount` (`src/lib/study/actions.ts:188,201,217`) but the setup screen never shows it.
- With "Hard to recall only" on a scope with no hard words, the button still says "Start studying 5 words" (`study-setup.tsx:185`), then the run page returns an error.
- "Full scope" copy says "starting with the newest words in this scope" (`study-setup.tsx:151`), but the order is fresh → due → learned, shuffled within each bucket (`study/actions.ts:205-212`). It is not "newest".
- Quiz setup also defaults to all levels and all words.

**Fix**
1. Default the level picker to the user's saved level (from P0-1).
2. Show hard count in the mode card: "Hard to recall only (N words)".
3. If `hardCount === 0`, disable the hard mode with a short explanation, or redirect to an empty state instead of an error after start. Button text must match.
4. Change the copy to match the real order: "New words first, then due reviews, then learned words (shuffled in each group)".
5. In Quiz setup, default to the saved level and show the scope count.

**Files**
- `src/components/study/study-setup.tsx`
- `src/lib/study/actions.ts`
- `src/components/quiz/quiz-setup.tsx`

**Accept**
- "Hard only" never fails after pressing Start.
- The description of the order matches the code.
- Study/Quiz scope defaults to the user's level, not "All levels".

---

### P1-6. Vocabulary detail calls untouched words "Learning"

**Problem**
`src/components/vocabulary/mastery-panel.tsx:105` shows "Mastered" or "Learning" based only on `state.mastered`.
An untouched word (0% in all dimensions, 0 reviews) also gets the "Learning" badge.
Seen live on "das Argument".

**Fix**
Add a third state: if the word has no progress (status new / 0 reviews), show "Not started" with a neutral badge color.

**Accept**
- An untouched word shows "Not started", not "Learning".

---

### P1-7. Quiz screen has duplicate Next controls and a premature warning

**Problem** (`src/components/quiz/quiz-runner.tsx`)
- Typed-answer questions show "Next question" inside the form (`:419-421`) and "Next" in the footer (`:462-466`) at the same time.
- Choice questions show "Skip" and "Next" as two buttons for the same action (`:440-446`, `:462-466`), while picking an option already auto-advances.
- The footer warns "10 questions still unanswered — they will count as incorrect" from question 1 (`:468-471`).

**Fix**
- Keep one Next control per screen. On typed questions, keep the form submit as the only Next, or remove the footer Next.
- On choice questions, remove "Skip" or rename the footer button to "Skip" (not both) and keep auto-advance.
- Show the unanswered warning only on the last question or in a submit confirmation, not from the start.

**Accept**
- Only one Next control is visible at a time.
- No "10 questions unanswered" warning on question 1.

---

### P2-8. Small Dashboard and Vocabulary issues

1. "Browse 2,519 more words" (`src/app/dashboard/page.tsx:288`) opens the full Vocabulary list with default filter and page 1. Either label it "Browse vocabulary" or link to a useful filtered view.
2. First-run Dashboard shows "0 of 0 words mastered (0%)" (`:321`) and "Longest streak: 0 days" (`:246`). Hide these until the user has at least one studied word, or replace them with a "Start your first session" hint.

**Accept**
- The link label matches where it goes.
- A fresh Dashboard shows no 0-of-0 progress block.

---

## Part B — Content errors in `vocabulary_entries`

All items below are in the shared content table in Supabase (not in the repo).
Content has no client write access, so fixes must be applied with the service-role key: an idempotent SQL script or a one-off Node script, with a dry-run before and after counts.

How to apply safely:

1. Write a fix script keyed by `id` (or by the current wrong lemma + level), not by array index.
2. Run `select` checks first and save the list.
3. Apply in a transaction, then re-run the checks.
4. Store the script under `supabase/` (for example `supabase/scripts/fix_content_2026_12.sql`) with a review note.

### B-1. Corrupted noun lemmas (wrong letters inside the word)

These are real words with letters changed (mostly a→e, o→u, missing letters). Some also have wrong plurals and a placeholder example ("Das ist der …"). Correct value is given in the last column.

| # | Current (article + lemma) | Current plural | Current meaning | Correct lemma / plural |
|---|---|---|---|---|
| 1 | der Anterstrich | Anterstriche | underscore | der Unterstrich / Unterstriche |
| 2 | das Glasr | Gläser | glass | das Glas / Gläser |
| 3 | der Clob | Clobs | club | der Club / Clubs |
| 4 | der Spurtclub | Spurtclubs | sports club | der Sportclub / Sportclubs |
| 5 | das Konzerthausr | Konzerthäuser | concert hall | das Konzerthaus / Konzerthäuser |
| 6 | die Stedttour | Stedttouren | city tour | die Stadttour / Stadttouren |
| 7 | der Konsonent | Konsonenten | consonant | der Konsonant / Konsonanten |
| 8 | der Stert | Sterts | starting line | der Start / Starts |
| 9 | der Novumber | — | November | der November / — |
| 10 | das Getrank | Getranke | drink | das Getränk / Getränke |
| 11 | die Verpeckung | Verpeckungen | packaging | die Verpackung / Verpackungen |
| 12 | der Kessenzettel | — | receipt | der Kassenzettel / Kassenzettel |
| 13 | der Cant | Cents | cent | der Cent / Cents |
| 14 | der Amlaut | Amlaute | umlaut | der Umlaut / Umlaute |
| 15 | das Wurtende | Wurtenden | ending of the word | das Wortende / Wortenden |
| 16 | das Sexofon | Sexofone | saxophone | das Saxofon / Saxofone |
| 17 | die Rullenkarte | Rullenkarten | role card | die Rollenkarte / Rollenkarten |
| 18 | der Konde | Konden | customer | der Kunde / Kunden |
| 19 | die Kondin | Kondinnen | customer | die Kundin / Kundinnen |
| 20 | der Überreschungstag | Überreschungstage | surprise day | der Überraschungstag / Überraschungstage |
| 21 | die Peckung | Peckungen | packet | die Packung / Packungen |
| 22 | der Dorst | — | thirst | der Durst / — |
| 23 | der Taller | — | plate | der Teller / Teller |
| 24 | der Wurtanfang | — | beginning of the word | der Wortanfang / Wortanfänge |
| 25 | das Wurtinnere | — | inside of the word | das Wortinnere / — |
| 26 | das Passwortr | Passwörter | password | das Passwort / Passwörter |
| 27 | die Artsangabe | Ortsangaben | location | die Ortsangabe / Ortsangaben |
| 28 | die Kuntonummer | Kuntonummern | account number | die Kontonummer / Kontonummern |
| 29 | die Empfangerin | Empfangerinnen | recipient | die Empfängerin / Empfängerinnen |
| 30 | das Batt | Batten | bed | das Bett / Betten |
| 31 | der Verbend | — | bandage | der Verband / Verbände |
| 32 | der Kurperteil | Kurperteile | body part | der Körperteil / Körperteile |
| 33 | das Pflester | — | band-aid | das Pflaster / Pflaster |
| 34 | die Kupfschmerzen | — | headache | die Kopfschmerzen (plural only) |
| 35 | die Ruckenschmerzen | — | back pain | die Rückenschmerzen (plural only) |
| 36 | die Laborentin | Laborentinnen | lab assistant | die Laborantin / Laborantinnen |
| 37 | die Spurtlerin | Spurtlerinnen | athlete | die Sportlerin / Sportlerinnen |
| 38 | die Weschmaschine | Weschmaschinen | washing machine | die Waschmaschine / Waschmaschinen |
| 39 | der Semstagabend | Samstagabende | Saturday night | der Samstagabend / Samstagabende |
| 40 | der Amzug | — | move | der Anzug / Anzüge |
| 41 | die Warkstattn | — | workshop | die Werkstatt / Werkstätten |
| 42 | der Orengensaft | — | orange juice | der Orangensaft / Orangensäfte |
| 43 | die Worst | — | sausage | die Wurst / Würste |
| 44 | das Anicafé | Anicafés | uni café | das Unicafé / Unicafés |
| 45 | die Hendlerin | Hendlerinnen | merchant | die Händlerin / Händlerinnen |
| 46 | die Klamutten | — | clothes | die Klamotten (plural only) |
| 47 | das Antergeschoss | Antergeschosse | basement | das Untergeschoss / Untergeschosse |
| 48 | der Shup | Shups | shop | der Shop / Shops |
| 49 | der Flegship-Store | Flegship-Stores | flagship store | der Flagship-Store / Flagship-Stores |
| 50 | das Zalt | Zalte | tent | das Zelt / Zelte |
| 51 | die Affnungszeiten | — | opening hours | die Öffnungszeiten (plural only) |
| 52 | das Gepack | — | luggage | das Gepäck / — |
| 53 | die Konst | — | art | die Kunst / Künste |
| 54 | die Wurtliste | Wurtlisten | word list | die Wortliste / Wortlisten |
| 55 | der Wusten | — | West | der Westen / — |
| 56 | der Asten | — | East | der Osten / — |
| 57 | die Stonde | Stonden | hour | die Stunde / Stunden |
| 58 | der Dezamber | — | December | der Dezember / — |
| 59 | der Jonge | Jongen | boy | der Junge / Jungen |
| 60 | die Strendbar | Strendbars | beach bar | die Strandbar / Strandbars |
| 61 | die Tablatte | Tablatten | pill | die Tablette / Tabletten |
| 62 | das Kufferpacken | — | to pack one's suitcase | das Kofferpacken / — |
| 63 | das Krankenhausr | Krankenhäuser | hospital | das Krankenhaus / Krankenhäuser |
| 64 | die Artsveränderung | Artsveränderungen | change of location | die Ortsveränderung / Ortsveränderungen |
| 65 | das Summerfest | Summerfeste | summer festival | das Sommerfest / Sommerfeste |
| 66 | das Deutschbuchr | Deutschbücher | German book | das Deutschbuch / Deutschbücher |
| 67 | der Mannr | — | man | der Mann / Männer |
| 68 | das Schwimmbadr | Schwimmbäder | swimming pool | das Schwimmbad / Schwimmbäder |
| 69 | das Hausr | Häuser | house | das Haus / Häuser |
| 70 | das Badr | Bäder | bath | das Bad / Bäder |
| 71 | das W-Wortr | W-Wörter | w-word | das W-Wort / W-Wörter |
| 72 | die Texifahrt | Taxifahrten | taxi ride | die Taxifahrt / Taxifahrten |
| 73 | der Hendler | Händler | merchant | der Händler / Händler |
| 74 | die Rulle | Rullen | role | die Rolle / Rollen |
| 75 | der Laborent | Laborenten | lab assistant | der Laborant / Laboranten |
| 76 | die Arlaubsnachricht | Arlaubsnachrichten | holiday message | die Urlaubsnachricht / Urlaubsnachrichten |
| 77 | der Arlaubsort | Arlaubsorte | holiday resort | der Urlaubsort / Urlaubsorte |
| 78 | die Brocke | Brocken | bridge | die Brücke / Brücken (the example is for "Brocken" and must change too) |
| 79 | der Badr / W-Wortr examples | — | — | see B-5 for examples |

> Notes on items with unclear target: "der Stert" is probably "der Start" (matching "starting line"); "das Batt" is "das Bett" (matching "bed", but its example is about "Batterien"); "das Anicafé" is "das Unicafé". Check each against the example before applying.

### B-2. Corrupted plural forms (lemma is correct, plural is wrong)

| # | Article + lemma | Current plural | Correct plural |
|---|---|---|---|
| 1 | die Grammatik | Grammetiken | Grammatiken |
| 2 | das Geburtsdatum | Geburtsdatumdaten | Geburtsdaten |
| 3 | die Studentin | Studantinnen | Studentinnen |
| 4 | die Kontrolle | Kontrullen | Kontrollen |
| 5 | der Kontext | Kuntexte | Kontexte |
| 6 | die Toilette | Toilatten | Toiletten |
| 7 | die Handtasche | Hendtaschen | Handtaschen |
| 8 | der Handschuh | Hendschuhe | Handschuhe |
| 9 | die Technikerin | Tachnikerinnen | Technikerinnen |
| 10 | die Krawatte | Krawetten | Krawatten |
| 11 | der Sonntagnachmittag | Sunntagnachmittage | Sonntagnachmittage |
| 12 | die Kellnerin | Kallnerinnen | Kellnerinnen |
| 13 | die Verabredung | Verebredungen | Verabredungen |
| 14 | der Student | Studanten | Studenten |
| 15 | die Computerfirma | Computerfirmafirmen | Computerfirmen |
| 16 | die Sekunde | Sekonden | Sekunden |
| 17 | der Wortteil | Wurtteile | Wortteile |
| 18 | die Köchin | Kochinnen | Köchinnen |
| 19 | die Ärztin | Arztinnen | Ärztinnen |
| 20 | der Mann (see B-1 #67) | — | Männer |
| 21 | der Techniker? | (check) | Techniker |

Also clean up slash notation in plurals so the card does not show raw "…/-s":

- `das Parfüm` → "Parfüme/-s"
- `die Saison` → "Saisonen/-s"
- `der Flughafen, "-` → lemma contains dictionary notation; set lemma to "Flughafen" and plural to "Flughäfen"
- `das Beisl` → "Beisl/-n"

### B-3. Corrupted adjective / adverb / verb lemmas

These are single words with changed letters. Their examples are often the only remaining clue. Some are shown in Study and Quiz as the answer text, so they teach wrong spelling.

| # | Current lemma | Pos | Meaning | Example | Correct lemma |
|---|---|---|---|---|---|
| 1 | zuarst | adjective | at first | Zuerst machen wir die Hausaufgaben. | zuerst |
| 2 | hondert | adjective | hundred | Das Wort heißt „hondert“. | hundert |
| 3 | mannlich | adjective | male | Das Wort heißt „mannlich“. | männlich |
| 4 | rachts | adjective | right | Das Wort heißt „rachts“. | rechts |
| 5 | sett | adjective | full | Das Wort heißt „sett“. | satt |
| 6 | geoffnet | adjective | opened | Das Wort heißt „geoffnet“. | geöffnet |
| 7 | besatzt | adjective | busy | Das Wort heißt „besatzt“. | besetzt |
| 8 | meskulin | adjective | masculine | Das Wort heißt „meskulin“. | maskulin |
| 9 | da vurne | adjective | over there | Das Wort heißt „da vurne“. | da vorne |
| 10 | arst | adjective | here: only | Das Wort heißt „arst“. | erst |
| 11 | sachzig | adjective | sixty | Das Wort heißt „sachzig“. | sechzig |
| 12 | harzlich | adjective | warm | Herzliche Grüße | herzlich |
| 13 | salbst | adjective | oneself | Ich mache das selbst. | selbst |
| 14 | bewolkt | adjective | cloudy | Heute ist es bewölkt. | bewölkt |
| 15 | jong | adjective | young | Kim Jong-un ist ein Diktator. | jung |
| 16 | onten | adjective | below | Das Büro ist unten. | unten |
| 17 | tup | adjective | well | Das Wort heißt „tup“. | unclear — replace with a real word (for example "gut") or remove |
| 18 | plos | adjective | plus | Niederländisch hat fünf Plosive. | unclear — replace or remove |
| 19 | fft | adjective | fit | Das Wort heißt „fft“. | fit |
| 20 | verebschieden | verb | to say goodbye | Wir verebschieden heute. | verabschieden |
| 21 | verebreden | verb | to make plans | Wir verebreden heute. | verabreden |
| 22 | schmacken | verb | to taste | Das ist sehr schmackhaft. | schmecken |
| 23 | schanken | verb | to give | as a gift | schenken |
| 24 | marken | verb | to remember | Mark hatte nichts vor. | merken |
| 25 | anden | verb | to end | Ich rieche Fish and chips. | enden |
| 26 | vergassen | verb | to forget | Ich habe den Termin vergessen. | vergessen |
| 27 | wacken | verb | to wake up | Dieser Tisch wackelt. | wackeln (meaning "to wobble") — or replace with "wecken" (to wake up) |
| 28 | schutten | verb | to pour | Es schüttet, so ein Regen! | schütten |
| 29 | bestallen | verb | to order | Ich möchte einen Kaffee bestellen. | bestellen |
| 30 | erkaltet | verb | to have a cold | Seine Liebe ist erkaltet. | erkältet (or "kalt") |
| 31 | hochgefahren | verb | start up | Er fährt den Computer hoch. | hochfahren |
| 32 | dazu | verb | to that | Kommt noch was dazu? | not a verb — adverb "dazu" |
| 33 | Miete sparen | verb | to save on rent | Wir müssen Miete sparen. | phrase, not a single verb; consider moving to a phrase type |
| 34 | Klamutten (noun, see B-1) | — | — | — | Klamotten |

Also fix the capitalization of noun-only entries: `neutrum` (should be "Neutrum" as noun, A1/A2), and check `ähnlich`, `supernett`, `außerhalb`, `draußen`, `weiß`, `groß`, `dreißig`, `k.o.` — their examples are the placeholder "Das Wort heißt …" (see B-5).

### B-4. Corrupted verb forms

`verb_forms` is shown on the card. Wrong forms teach wrong German.

| # | Verb | Current form | Correct |
|---|---|---|---|
| 1 | wünschen | wonschen | wünsche / wünschst / wünscht / wünschte / gewünscht |
| 2 | klopfen | klupfen | klopfe / klopfst / klopft / klopfte / geklopft |
| 3 | benutzen | benotzen | benutze / benutzt / benutzte / benutzt |
| 4 | überlegen | übergelegt | überlege / überlegst / überlegt / überlegte / überlegt |
| 5 | verebschieden | verebschieden | verabschiede / verabschiedet / verabschiedete / verabschiedet |
| 6 | verebreden | verebreden | verabrede / verabredet / verabredete / verabredet |
| 7 | schmacken | schmacken | schmecke / schmeckst / schmeckt / schmeckte / geschmeckt |
| 8 | schanken | schanken | schenke / schenkst / schenkt / schenkte / geschenkt |
| 9 | vergassen | vergassen | vergesse / vergisst / vergaß / vergessen |
| 10 | wacken | wacken | wack(e)le / wackelt / wackelte / gewackelt (if "wackeln") |
| 11 | bestallen | bestalle, bestallst, … | bestelle / bestellst / bestellt / bestellte / bestellt |
| 12 | schutten | schutten | schütte / schüttet / schüttete / geschüttet |

Also many verbs have only one form in `verb_forms` (67 of 356), and some have capitalized forms ("Arbeiten", "Bilden", "Kochen", "Würfeln", "Ergänzen", "Achten"). Normalize to lowercase and fill the main forms (infinitive, 3rd person singular present, simple past, participle) or hide the section when only one form exists.

### B-5. Placeholder examples ("Das Wort heißt „…“") — 21 entries

These examples do not show real usage. They show the word itself in quotes. Some words are also misspelled.

Entries:

`neutrum`, `hondert`, `mannlich`, `dreißig`, `rachts`, `sett`, `groß`, `ähnlich`, `geoffnet`, `draußen`, `supernett`, `weiß`, `besatzt`, `meskulin`, `da vurne`, `k.o.`, `arst`, `sachzig`, `tup`, `außerhalb`, `fft`

**Fix**
Replace each example with a short real sentence that uses the word, plus an English translation.
Example: "Das Zimmer ist dreißig Quadratmeter groß." / "The room is thirty square metres."

### B-6. Wrong, missing, or mismatched examples

These are displayed on the card and in the vocabulary detail.

| # | Entry | Problem | Fix |
|---|---|---|---|
| 1 | die Schwester | Example: "Das ist die Schwaster." | "Das ist die Schwester." |
| 2 | die Großeltern | Example: "Das ist die Großeltern." | "Das sind meine Großeltern." |
| 3 | kriegen (to get) | Example: "Niemand will Krieg." (about war) | "Ich kriege heute Besuch." / "I'm getting visitors today." |
| 4 | schlagen (to suggest) | Meaning is wrong for the example: "Er wird mich nicht schlagen." (to hit) | Either meaning "to hit" or example "Ich schlage vor, wir gehen." |
| 5 | fallen (to think of) | Example: "Die Aktienkurse fallen immer weiter." (to fall) | Meaning "to fall" or example "Mir fällt gerade etwas ein." — note: this entry is really "einfallen" |
| 6 | scheinen (to shine) | Example: "Es scheint einfach." (to seem) | Change meaning to "to seem" or example "Die Sonne scheint." |
| 7 | haben (to have a holiday) | Example: "Ich habe ein Haus." | Meaning "to have" |
| 8 | gehören (to fit together) | Example: "Gehört das Fahrrad dir? Nein, das ist nicht meins." (belong to) | Meaning "to belong to" |
| 9 | feuern (to cheer on) | Example: "Nur der Mensch weiß das Feuer zu nutzen." (fire) | Example: "Die Fans feuern ihre Mannschaft an." |
| 10 | kreuzen (to mark) | Example: "Sein Kreuz ist schwer." (cross) | Example: "Kreuzen Sie die richtige Antwort an." |
| 11 | kreisen (to circle) | Example: "Der Kreis ist rot." | Example: "Die Vögel kreisen über dem See." |
| 12 | berichten (to report) | Example: "Hier ist mein Bericht." (noun) | Example: "Er berichtet von der Reise." |
| 13 | gern (adverb) | Meaning "glad" | Meaning "gladly; with pleasure" |
| 14 | uns (pronoun) | Meaning "ours" | Meaning "us" |
| 15 | der Mist | Example: "Mist, mein Akku ist gleich leer." / exT "This stinks." | exT: "Damn, my battery is almost empty." |
| 16 | der Gruß | Example fragment "Liebe Grüße" / exT "salutation" | Full sentence and translation |
| 17 | die Daten | Example fragment "persönliche Daten" | Full sentence: "Bitte geben Sie Ihre persönlichen Daten an." |
| 18 | die Anmeldung | exT "Where's the hotel reception?" does not match "die Anmeldung zum Marathon" | Correct translation for the sentence |
| 19 | der Punkt | exT "Let's get to the point!" does not match "der Punkt am Satzende" | "the period at the end of the sentence" |
| 20 | das Angebot | exT "Did you offer to help?" does not match "ein Angebot schreiben" | "to write an offer" |
| 21 | die Nelke | Meaning "clove" | "carnation" (clove = die Gewürznelke) |
| 22 | über (preposition) | exT "above" for "über andere sprechen" | "about others" |
| 23 | vor (preposition) | exT "Before eating?" for "Vor dem Nomen steht der Artikel." | "The article comes before the noun." |
| 24 | wie viel, wie viele | exT "How long?" for "Wie viel Zeit?" | "How much time?" |
| 25 | frei (adjective) | exT "We're free." for "Sammeln Sie freie Assoziationen." | "Collect free associations." |
| 26 | freundlich | exT "Ask nicely." for "Mit freundlichen Grüßen" | "Kind regards" |
| 27 | das Beispiel | exT "Let's take an example." for "zum Beispiel" | "for example" |
| 28 | studieren / gerade | exT "He's studying." for "Sie studiert gerade." | "She's studying." |
| 29 | das Glück | exT "He's lucky." for "So ein Glück!" | "What luck!" |
| 30 | die Rulle | exT "role" (not a sentence) | Full sentence translation: "Swap roles." |
| 31 | die Medizin | Example "Sg. ohne Artikel" (note, not a sentence) | Real sentence; translation must match |
| 32 | das Kilo | Example "= kg"; exT "Buy two kilos of meat." | Real sentence and matching translation |
| 33 | das Kilogramm | Example "= kg"; exT "I weighed forty pounds." | Real sentence and matching translation |
| 34 | schanken | Example "as a gift" (English in the German field); exT "Mary is a barmaid." | Real German sentence and matching translation |
| 35 | würfeln | Example "the dice" (English in the German field) | "Würfel mit dem Würfel!" / "Roll the dice!" |
| 36 | wollen | Example "something" | "Wir wollen ins Kino gehen." / "We want to go to the cinema." |
| 37 | nach Hause | Meaning is "nach Hause", example "toward" — fields swapped | Set meaning "toward home / home" and a real sentence |
| 38 | hören (check) | ExT "I do not understand" is in the meaning of "verstehen" line | Check and fix |
| 39 | die Heimat | Example "Sie brauchen deine Heimat." (person mismatch) | "Sie brauchen ihre Heimat." or similar |
| 40 | die Beiz | Example "Ich bin hier, um dir Manieren beizubringen!" (different word) | Real sentence for "Beiz" (Swiss pub) or remove the entry |
| 41 | der Kursraum | Example "Das ist der Kursraum." (placeholder style) | Real sentence: "Wir treffen uns im Kursraum." |
| 42 | der Mann (via Mannr) | exT "Say something, man." does not match "Der Mann möchte ein Brötchen." | "The man would like a bread roll." |
| 43 | der Professor | Example "Wir sind Professoren." / exT "We're professors." | OK, leave |
| 44 | capitals/abbreviation examples | `mit`, `durch`, `ohne`, `seit`, `unter`, `für` show only "+ D." / "+ A." | Replace with full example sentences |

Check the whole table for this "fragment / mismatched translation" pattern after the fixes: about 40 entries have example translations that are fragments (no full sentence).

### B-7. Part-of-speech misclassification (pos is used by the Vocabulary filter)

Many words are grouped under "adjective" that are not adjectives. Examples found:

- Numbers: `null`, `eins`, `zwei`, `drei`, `vier`, `fünf`, `sechs`, `sieben`, `acht`, `neun`, `zehn`, `elf`, `zwölf`, `fünfzehn`, `sechzehn`, `siebzehn`, `achtzehn`, `neunzehn`, `zwanzig`, `dreißig`, `vierzig`, `fünfzig`, `sechzig`, `siebzig`, `achtzig`, `neunzig`, `hundert`, `tausend` → "numeral" (or "other").
- Adverbs/particles: `nicht`, `nein`, `ja`, `auch`, `immer`, `manchmal`, `oft`, `bald`, `nie`, `schon`, `noch einmal`, `wieder`, `morgen`, `mittags`, `morgens`, `abends`, `vormittags`, `nachmittags`, `samstags`, `heute`, `gestern`, `vorgestern`, `überall`, `draußen`, `vorne`, `zurück`, `unterwegs`, `zusammen`, `allein`, `überhaupt`, `hoffentlich`, `wahrscheinlich`, `vielleicht`, `natürlich`, `leider`, `bitte`, `danke`, `moin`, `hi`, `hey` → "adverb" / "particle" / "other".
- Pronouns/articles: `den`, `dem`, `dir`, `ihn`, `wem`, `sich`, `was`, `wer`, `wo`, `woher`, `wohin`, `wann`, `warum`, `wie lange`, `wie viel`, `welche`, `man` → "pronoun" / "article" / "adverb".
- Prepositions: `zwischen`, `gegenüber`, `außerhalb`, `bis zu`, `rund um`, `bis bald`, `auf jeden Fall`, `zum Schluss` etc. Some are phrases, not prepositions.
- Phrases stored as adjectives: `guten Tag`, `guten Morgen`, `guten Abend`, `guten Appetit`, `gute Besserung`, `gute Nacht`, `auf Wiedersehen`, `bis später`, `bis dann`, `bis bald`, `grüß Gott`, `grüezi`, `zum Wohl`, `danke schön`, `wie bitte`, `zu Fuß`, `nach Hause`, `am Freitag` → "phrase" / "other", and `das`/`ein, eine` as "article" is fine.
- `sieben` is stored as "other" but behaves like a numeral.

**Fix**
Recalculate `pos` for these classes and add a consistent vocabulary of pos values (noun, verb, adjective, adverb, pronoun, article, preposition, conjunction, numeral, phrase, other). If a filter count depends on pos, recheck the filter after the change.

### B-8. Duplicate entries

These pairs are near-duplicates (same word and meaning, often different level). Some pairs are real homonyms and should stay (for example `die Bank` bank/bench, `das Band` ribbon/band, `das Paar` pair / `paar` a few, `der Gefallen` / `gefallen`).

Near-duplicates to review and merge or differentiate:

| Lemma | Entry 1 | Entry 2 |
|---|---|---|
| hier | A1 "here, over here" | A1 "here" |
| werden | A1 "to become, to turn" | A2 "to become / auxiliary for passive" |
| ziehen | A1 "to draw, to pull" | A1 "to move (into a home)" |
| so | A1 "so; that" | A2 "so / that way" |
| super | A1 adjective "super" | A2 adverb "really / super" |
| einfach | A1 adjective "easy" | A2 adverb "simply" |
| sicher | A1 "sure; certain" | A2 "safe; secure" |
| praktisch | A1 adjective "practical" | A2 adverb "practically" |
| ruhig | A2 adverb "feel free to" | A1 adjective "quiet" |
| traum (der Traum) | A1 dream | A2 dream (no plural) |
| spielen | A1 "to play" | A2 "to play; to be set in" |
| wünschen | A1 "to wish" | A2 "to wish" |
| schlafen | A1 "to sleep" | A2 "to sleep; to go to bed" |
| steigen | A1 "to rise; to rear up" | A2 "to rise; to increase" |
| tragen | A1 "to wear" | A2 "to carry" |
| sitzen | A1 "to fit (clothing)" | A2 "to sit" |
| die Verbindung | A2 "connection" | A2 "connection; contact" |
| wählen | A2 "to vote" | A1 "to choose; to dial" |
| schlecht | A1 "here: sick" | A2 "bad" |
| die Daten? (no duplicate) | — | — |

**Fix**
Keep one entry per sense. For real homonyms, keep both but make the meaning and example clearly different. For pure copies (for example `die Verbindung`, `wünschen`, `schlafen`, `spielen`), keep the richer entry and delete the other.

### B-9. Lemma hygiene

| # | Current | Problem | Fix |
|---|---|---|---|
| 1 | `der Flughafen, "-` | Dictionary notation is inside the lemma | `der Flughafen`, plural `Flughäfen` |
| 2 | `das Präteritum, Präterita` | Plural is inside the lemma | `das Präteritum`, plural `Präterita` |
| 3 | `die Brocke` / `der Glasr` etc. | See B-1 | Fix |
| 4 | Plurals with "…/-s" or "…/-n" (`Parfüm`, `Saison`, `Beisl`) | Raw notation shown on the card | Use one plural |
| 5 | `Miete sparen` (verb) / phrases stored as verbs | Multiword phrase as lemma is OK for some entries, but the pos and form data are odd | Keep as phrase, set a consistent pos |

### B-10. What was checked and what was not

Checked on all 2,521 entries:

- Missing fields (meaning, translation, example, example translation).
- Duplicate lemmas.
- Plural and verb form spelling against a German Hunspell dictionary.
- Example contains the lemma (for non-nouns) or a matching stem (for nouns).
- Examples that are placeholders, fragments, English text, or missing punctuation.
- `pos` values and capitalization.
- Article presence and obvious gender patterns (most flags were false positives and were removed).

Not checked fully:

- All English translations and meanings for subtle errors.
- Gender of every noun against a lexicon (only obvious pattern checks and manual review of flagged rows).
- Level (A1/A2) correctness for each word.
- Audio/image URLs (columns were not reviewed).
- The example translations of all 2,521 rows. A second pass is needed after the fixes.

---

## Part C — Docs to update after the fixes

- `README.md:247-251` says a study rating "writes … (for new words) the daily activity". The code does not do this today (P0-2). Update after the fix.
- `PROJECT_CONTEXT.md` has the same claim. Update it.
- Add a note about the content correction script and where it lives.

---

## Part D — Suggested order and checks

Recommended order:

1. **P0-1** onboarding/settings (unblocks everything: level, goal, timezone).
2. **P0-2** study new-word counting + docs.
3. **B-1, B-2, B-3, B-4, B-5** content corruption (lemmas, plurals, verb lemmas/forms, placeholders). These are the most visible errors on Study cards.
4. **P1-6** "Not started" badge.
5. **P1-5** scope defaults, hard-count, copy.
6. **P1-4** nav/session first step and **P1-3** dashboard counters.
7. **P1-7** quiz controls and warning.
8. **P2-8** dashboard small issues.
9. **B-6, B-7, B-8, B-9** examples, pos, duplicates, lemma hygiene (bulk data pass).
10. Second content pass (remaining translations, levels, genders).

Checks for each step:

- `npm run lint` and `npm run build`.
- Existing e2e flows (`tests/e2e/complete-flows.spec.ts`, `tests/e2e/practice-live.spec.ts`) on a test account.
- Manual check with a fresh account: register → onboarding → dashboard → daily session → Study rating → dashboard goal.
- For content: SQL/RPC check that counts before and after, and spot-check the fixed entries in the Vocabulary detail screen.

No code or content was changed for this document. The analysis scripts and raw data dump are in `.playwright-mcp/watch/` (gitignored): `fetch-words.mjs`, `check.mjs`, `check2.mjs`, `words.json`, `issues.json`, `issues2.json`, `spell.txt`.
