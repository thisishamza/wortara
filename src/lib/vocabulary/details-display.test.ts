// ============================================================================
// Wortara — vocabulary details display tests
// Run: node --test src/lib/vocabulary/details-display.test.ts
// ============================================================================

import test from "node:test";
import assert from "node:assert/strict";

import { toRespelling } from "./details-display.ts";

test("respells single words with stress in capitals", () => {
  assert.equal(toRespelling("ˈanˌmɛldʊŋ"), "AHN-mel-dung");
  assert.equal(toRespelling("ˈmɛːtçən"), "MET-khuhn");
  assert.equal(toRespelling("ˈʃtʁaːsə"), "SHTRAH-suh");
  assert.equal(toRespelling("ˈfyːlən"), "FEW-luhn");
  assert.equal(toRespelling("ˈhaɪ̯ʁaːtn̩"), "HEYE-rah-ten");
  assert.equal(toRespelling("fʁɔɪ̯nt"), "FROYNT");
});

test("respells phrases with word boundaries", () => {
  assert.equal(toRespelling("ˈaɪ̯nˌkaʊ̯f"), "EYEN-kowf");
  assert.equal(toRespelling("daː zaɪ̯n"), "DAH ZEYEN");
  assert.equal(toRespelling("am ˈfʁaɪ̯taːk"), "ahm FREYE-tahk");
  assert.equal(toRespelling("ˈfliːɡn̩"), "FLEE-gen");
  assert.equal(toRespelling("ˈaʊ̯sfluːk"), "OWS-flook");
});

test("strips slashes, brackets and drops the glottal stop", () => {
  assert.equal(toRespelling("/ˈʃtuːlə/"), "SHTOO-luh");
  assert.equal(toRespelling("[ɡəˈʔœfnət]"), "guh-ERF-nuht");
});

test("returns the input when nothing can be mapped", () => {
  assert.equal(toRespelling("   "), "");
  assert.equal(toRespelling("123"), "123");
});
