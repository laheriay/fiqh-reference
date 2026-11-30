import test from "node:test";
import assert from "node:assert/strict";
import { search, labelWords, wordMatches, searchKey } from "../src/engine.js";
import { createNet } from "../src/net.js";
import { buildSources, stubFetch, CASES } from "./fixtures.js";

const net = () => createNet({ fetchImpl: stubFetch(buildSources()), limits: { retryDelayMs: 1 } });

test("Urdu letter forms fold to Arabic for search (ی ک ہ ۃ ٰ)", () => {
  assert.equal(searchKey("نکاح"), searchKey("نكاح"));
  assert.equal(searchKey("زکوٰۃ"), searchKey("زكوة"));
  assert.equal(searchKey("کفارہ"), searchKey("كفاره"));
});

test("full Urdu question finds the Shafi'i entry", async () => {
  const r = await search(net(), "shafii", "کیا بیوی کو چھونے سے وضو ٹوٹتا ہے؟");
  assert.equal(r.query_language, "urdu");
  assert.equal(r.matches[0].entry_id, CASES.shafii.entry);
  assert.ok(r.searched_for_arabic.some((g) => g.includes("وضوء")));
  assert.deepEqual(r.terms_not_recognised, []);
});

test("Urdu question finds the Hanbali entry (نواقض)", async () => {
  const r = await search(net(), "hanbali", "عورت کو چھونا وضو");
  assert.equal(r.matches[0].entry_id, CASES.hanbali.entry);
});

test("unrecognised Urdu words are dropped only if needed, and reported", async () => {
  const r = await search(net(), "shafii", "بیوی چھونا وضو ٹوٹنا جلدی");
  assert.equal(r.match_mode, "relaxed");
  assert.deepEqual(r.words_ignored_to_find_matches, ["جلدی"]);
  assert.equal(r.matches[0].entry_id, CASES.shafii.entry);
});

test("Urdu glossary terms match real live index labels", () => {
  const live = [
    ["هل ينتقض الوضوء بمس المرأة في المذهب الشافعي؟", ["مس", "لمس"], ["امرأة", "زوجة"], ["وضوء"]],
    ["ما حكم زكاة عروض التجارة؟", ["زكاة"], ["تجارة", "عروض"]],
    ["هل يجوز الجمع بين الصلاتين في السفر؟", ["جمع"], ["صلاة", "صلات"], ["سفر"]],
  ];
  for (const [label, ...groups] of live) {
    const words = labelWords(label);
    for (const g of groups) assert.ok(g.some((t) => wordMatches(labelWords(t)[0], words)), label + " / " + g);
  }
});

test("Arabic full questions: stopwords (هل، في، المذهب) no longer block matches", async () => {
  const r = await search(net(), "shafii", "هل انتقاض الوضوء بلمس المرأة في المذهب الشافعي");
  assert.equal(r.query_language, "arabic");
  assert.equal(r.matches[0].entry_id, CASES.shafii.entry);
});

test("Arabic queries are not broadened by the Urdu list", async () => {
  const r = await search(net(), "hanafi", "مس الذكر");
  assert.equal(r.query_language, "arabic");
  assert.equal(r.searched_for_arabic, undefined);
});

test("Urdu: شطرنج کھیلنا matches the live chess label", () => {
  const words = labelWords("ما حكم لعب النرد والشطرنج؟");
  for (const g of [["شطرنج"], ["لعب", "لهو"]]) assert.ok(g.some((t) => wordMatches(labelWords(t)[0], words)));
});
