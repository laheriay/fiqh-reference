// Whole-word Arabic search (v0.2.1). Labels below are real index labels returned
// by the live encyclopaedias during the 30 Nov 2026 live test.
import test from "node:test";
import assert from "node:assert/strict";
import { labelWords, wordMatches, search } from "../src/engine.js";
import { createNet } from "../src/net.js";
import { buildSources, stubFetch } from "./fixtures.js";

const hit = (query, label) => {
  const words = labelWords(label);
  return query.split(/\s+/).filter(Boolean).every((t) => wordMatches(labelWords(t)[0], words));
};

test("fragments no longer cause false matches", () => {
  assert.equal(hit("لمس المرأة", "ما حكم شهادة المرأة المستترة؟"), false, "لمس must not match inside المستترة");
  assert.equal(hit("مس", "ما ينقض المسح على الخفين؟"), false, "مس must not match المسح");
  assert.equal(hit("مس الذكر", "ما حكم استخدام المسبحة في الذكر؟"), false);
});

test("attached prefixes and the definite article are handled", () => {
  assert.ok(hit("مس المرأة", "هل ينتقض الوضوء بمس المرأة في المذهب الشافعي؟"), "بمس");
  assert.ok(hit("لمس", "هل ينتقض الوضوء باللمس أو التقبيل في المذهب المالكي؟"), "باللمس");
  assert.ok(hit("الوضوء لمس", "هل ينتقض الوضوء باللمس أو التقبيل في المذهب المالكي؟"));
  assert.ok(hit("لذة", "هل يجب الوضوء على الملموس إذا وجد اللذة عند المالكية؟"), "اللذة");
  assert.ok(hit("مس الذكر", "هل ينتقض الوضوء بمس الذكر؟"));
});

test("المرأة / امرأة and endings such as وضوؤه match", () => {
  assert.ok(hit("المرأة", "هل الزنا بامرأة مسلمة ينقض عهد الذمة؟"), "بامرأة");
  assert.ok(hit("امرأة", "ما الحكم الحنبلي في مس المرأة وتأثيره على الوضوء؟"));
  assert.ok(hit("وضوء", "وإن لمسها بشهوة انتقض وضوؤه"), "وضوؤه");
  assert.ok(hit("لمس", "وإن لمسها بشهوة"), "لمسها");
});

test("diacritics in the query or label are ignored for search", () => {
  assert.ok(hit("المس المباشر", "هل المَسُّ المُبَاشِرُ لِلْفَرْجِ يَنْقُضُ الوُضُوءَ؟"));
});

test("search reports whole_words mode, and falls back to fragments only when needed", async () => {
  const net = createNet({ fetchImpl: stubFetch(buildSources()), limits: { retryDelayMs: 1 } });
  const whole = await search(net, "shafii", "لمس المرأة");
  assert.equal(whole.match_mode, "whole_words");
  assert.equal(whole.matches[0].entry_id, "b2766_r300");
  const frag = await search(net, "shafii", "نتقاض");   // only a fragment of انتقاض
  assert.equal(frag.match_mode, "fragments");
  assert.ok(frag.match_count >= 1);
});
