import test from "node:test";
import assert from "node:assert/strict";
import { englishToArabic } from "../src/glossary.js";
import { search, labelWords, wordMatches } from "../src/engine.js";
import { createNet } from "../src/net.js";
import { buildSources, stubFetch, CASES } from "./fixtures.js";

const net = () => createNet({ fetchImpl: stubFetch(buildSources()), limits: { retryDelayMs: 1 } });

test("glossary: common questions translate to the right Arabic concepts", () => {
  const r = englishToArabic("Does touching one's wife invalidate wudhu?");
  assert.deepEqual(r.recognised, ["touching", "wife", "invalidate", "wudhu"]);
  assert.deepEqual(r.unrecognised, []);
  assert.ok(r.groups[0].includes("مس") && r.groups[0].includes("لمس"));
  assert.ok(r.groups[3].includes("وضوء"));
  const z = englishToArabic("Hanafi zakat on business stock");
  assert.deepEqual(z.recognised, ["zakat", "business", "stock"]);
  const c = englishToArabic("combining prayers while travelling");
  assert.deepEqual(c.recognised, ["combining", "prayers", "travelling"]);
  const p = englishToArabic("wiping over leather socks");
  assert.ok(p.recognised.includes("leather socks"));
  const u = englishToArabic("wudu quantum");
  assert.deepEqual(u.unrecognised, ["quantum"]);
});

test("glossary Arabic terms match real live index labels", () => {
  const hit = (english, label) => {
    const words = labelWords(label);
    return englishToArabic(english).groups.every((alts) => alts.some((t) => wordMatches(labelWords(t)[0] || t, words)));
  };
  assert.ok(hit("touching woman wudu", "هل ينتقض الوضوء بمس المرأة في المذهب الشافعي؟"));
  assert.ok(hit("touching woman wudu", "هل ينتقض الوضوء باللمس أو التقبيل في المذهب المالكي؟") === false, "no woman word in this label");
  assert.ok(hit("touch wudu", "هل ينتقض الوضوء باللمس أو التقبيل في المذهب المالكي؟"));
  assert.ok(hit("wiping socks", "ما ينقض المسح على الخفين؟"));
  assert.ok(hit("menstruation woman", "هل يجوز مس المرأة الحائض مباشرة؟"));
});

test("English search finds the same entries as Arabic search", async () => {
  const en = await search(net(), "shafii", "touching woman wudu");
  assert.equal(en.query_language, "english");
  assert.equal(en.match_mode, "whole_words");
  assert.equal(en.matches[0].entry_id, CASES.shafii.entry);
  assert.ok(Array.isArray(en.searched_for_arabic));
});

test("English chapter-name fallback when no glossary term matches", async () => {
  const r = await search(net(), "hanafi", "nullifiers purification");
  assert.equal(r.match_mode, "english_chapters");
  assert.equal(r.matches[0].entry_id, CASES.hanafi.entry);
});

test("mixed Arabic + English works; nonsense gives a clear error", async () => {
  const m = await search(net(), "hanbali", "لمس wudu");
  assert.equal(m.query_language, "mixed");
  assert.equal(m.matches[0].entry_id, CASES.hanbali.entry);
  await assert.rejects(search(net(), "hanbali", "?? !!"), /searchable query/);
});

test("v0.2.5 vocabulary: chess / games / music / pictures match live labels", () => {
  const hit = (english, label) => {
    const words = labelWords(label);
    const g = englishToArabic(english);
    return g.unrecognised.length === 0 && g.groups.every((alts) => alts.some((t) => wordMatches(labelWords(t)[0] || t, words)));
  };
  assert.ok(hit("playing chess in islam", "ما حكم لعب النرد والشطرنج؟"));
  assert.ok(hit("chess gambling", "ما حكم القمار بالشطرنج وإضاعة الصلاة في الفقه الحنفي؟"));
  assert.ok(hit("chess", "ما حكم لعب النرد والشطرنج عند الحنفية؟"));
});
