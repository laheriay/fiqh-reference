import test from "node:test";
import assert from "node:assert/strict";
import { handleSummary, AiBudget, parseOutput, neuronsFor, DAILY_NEURON_LIMIT } from "../src/summary.js";
import { createNet } from "../src/net.js";
import { buildSources, stubFetch, CASES } from "./fixtures.js";

const net = () => createNet({ fetchImpl: stubFetch(buildSources()), limits: { retryDelayMs: 1 } });

// In-memory Durable Object stand-in.
function budgetNamespace() {
  const store = new Map();
  const obj = new AiBudget({ storage: { get: async (k) => store.get(k), put: async (k, v) => store.set(k, v) } });
  return { store, ns: { idFromName: () => "global", get: () => ({ fetch: (u, init) => obj.fetch(new Request(u, init)) }) } };
}
const fakeAI = (text, usage = { prompt_tokens: 3000, completion_tokens: 200 }) => {
  const calls = [];
  return { calls, run: async (model, input) => { calls.push({ model, input }); return { response: text, usage }; } };
};
const OUT = "Summary: The schools differ on whether touching breaks wudu.\nHanafi: does not break wudu.\nShafi‘i: breaks wudu without a barrier.";
const url = (q, e) => new URL(`https://fiqhreference.org/api/summary?q=${encodeURIComponent(q)}&lang=en&e=${e}`);
const E = `hanafi:1:${CASES.hanafi.entry},shafii:1:${CASES.shafii.entry}`;

test("summary: writes from the found passages only, labels as AI, lists sources", async () => {
  const { ns } = budgetNamespace();
  const ai = fakeAI(OUT);
  const r = await handleSummary(url("touching wife wudu", E), { AI: ai, AI_BUDGET: ns }, net());
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.match(r.body.summary, /differ/);
  assert.equal(r.body.schools.find((s) => s.school === "hanafi").text, "does not break wudu.");
  assert.match(r.body.label, /AI summary/);
  assert.equal(r.body.sources.length, 2);
  const prompt = ai.calls[0].input.messages.map((m) => m.content).join("\n");
  assert.ok(prompt.includes("Use ONLY the passages provided"));
  assert.ok(prompt.includes(CASES.hanafi.quote.slice(0, 10)), "passage text is sent");
});

test("summary: hard daily stop — no model call once the free budget is used", async () => {
  const { ns, store } = budgetNamespace();
  store.set("used:" + new Date().toISOString().slice(0, 10), DAILY_NEURON_LIMIT);
  const ai = fakeAI(OUT);
  const r = await handleSummary(url("touching wife wudu", E), { AI: ai, AI_BUDGET: ns }, net());
  assert.equal(r.status, 429);
  assert.equal(ai.calls.length, 0);
});

test("summary: without the budget counter the model is never called", async () => {
  const ai = fakeAI(OUT);
  const r = await handleSummary(url("touching wife wudu", E), { AI: ai }, net());
  assert.equal(r.status, 429);
  assert.equal(ai.calls.length, 0);
});

test("summary: usage is recorded in neurons; bad input rejected", async () => {
  const { ns, store } = budgetNamespace();
  await handleSummary(url("touching wife wudu", E), { AI: fakeAI(OUT), AI_BUDGET: ns }, net());
  const used = store.get("used:" + new Date().toISOString().slice(0, 10));
  assert.ok(Math.abs(used - neuronsFor(3000, 200)) < 0.001, String(used));
  assert.ok(neuronsFor(6000, 300) < 100, "a typical summary stays far below the 10,000 daily allowance");
  const bad = await handleSummary(url("x", "evil:1:b1_r1"), { AI: fakeAI(OUT), AI_BUDGET: ns }, net());
  assert.equal(bad.status, 400);
});

test("summary: output parsing strips thinking and markdown", () => {
  const p = parseOutput("<think>hidden</think>**Summary:** All agree.\nHanafi: yes", [{ school: "hanafi" }]);
  assert.equal(p.summary, "All agree.");
  assert.equal(p.schools[0].text, "yes");
});

test("today's questions: only general fiqh wording is listed publicly", async () => {
  const { shareable, todayList } = await import("../src/summary.js");
  assert.ok(shareable("is chess haram"));
  assert.ok(shareable("Does touching my wife break wudu?"));
  assert.ok(shareable("بیوی کو چھونے سے وضو"));
  assert.ok(!shareable("my husband Ahmed said talaq"), "names / unrecognised words never shown");
  assert.ok(!shareable("zakat on 5000 rand"), "numbers never shown");
  assert.ok(!shareable("email me at a@b.com wudu"));
  assert.ok(!shareable("مس المرأة"), "Arabic queries cannot be checked for names, so not listed");
  const { ns } = budgetNamespace();
  await handleSummary(url("is chess haram", E), { AI: fakeAI(OUT), AI_BUDGET: ns }, net());
  await handleSummary(url("my husband Ahmed said talaq", E), { AI: fakeAI(OUT), AI_BUDGET: ns }, net());
  const t = await todayList({ AI_BUDGET: ns });
  assert.deepEqual(t.items.map((i) => i.q), ["is chess haram"]);
  assert.match(t.items[0].summary, /differ/);
});

test("question queue: general-wording questions are kept permanently with a count", async () => {
  const { questionQueue } = await import("../src/summary.js");
  const { ns } = budgetNamespace();
  for (const q of ["is chess haram", "Is chess haram", "my husband Ahmed said talaq"]) await handleSummary(url(q, E), { AI: fakeAI(OUT), AI_BUDGET: ns }, net());
  const r = await questionQueue({ AI_BUDGET: ns });
  assert.equal(r.count, 1);
  assert.equal(r.items[0].n, 2);
  assert.equal(r.items[0].summary, undefined, "only the question is kept, not the AI summary");
});

test("review: summaries wait for a reviewer; only approved ones become public pages", async () => {
  const { reviewApi, approvedList, approvedPage, approvedSitemap } = await import("../src/review.js");
  const { ns } = budgetNamespace();
  const env = { AI: fakeAI(OUT), AI_BUDGET: ns, REVIEW_KEY: "correct-horse-battery" };
  await handleSummary(url("is chess haram", E), env, net());
  await handleSummary(url("my husband Ahmed said talaq", E), env, net());
  const req = (path, key, body) => new Request("https://fiqhreference.org" + path, { method: body ? "POST" : "GET", headers: { "X-Review-Key": key, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  // wrong or missing key
  assert.equal((await reviewApi(req("/api/review/list", "wrong-password-xx"), new URL("https://x/api/review/list"), env)).status, 401);
  assert.equal((await reviewApi(req("/api/review/list", "x"), new URL("https://x/api/review/list"), { ...env, REVIEW_KEY: "" })).status, 503);
  // pending list has only the general-wording question
  const list = await reviewApi(req("/api/review/list", env.REVIEW_KEY), new URL("https://x/api/review/list"), env);
  assert.deepEqual(list.body.items.filter((i) => i.kind !== "library").map((i) => i.q), ["is chess haram"]);
  assert.ok(list.body.items.some((i) => i.kind === "library"), "library drafts wait for review too");
  assert.equal((await approvedList(env)).items.length, 0, "nothing public before approval");
  assert.equal(await approvedPage("is-chess-haram", env), null);
  // approval needs a name; reviewer may edit
  const k = list.body.items.find((i) => i.kind !== "library").k;
  assert.equal((await reviewApi(req("/api/review/decide", env.REVIEW_KEY, { k, action: "approve" }), new URL("https://x/api/review/decide"), env)).status, 400);
  const ok = await reviewApi(req("/api/review/decide", env.REVIEW_KEY, { k, action: "approve", reviewer: "Mufti Test", summary: "Edited summary <b>x</b>" }), new URL("https://x/api/review/decide"), env);
  assert.equal(ok.body.status, "approved");
  const pub = await approvedList(env);
  assert.equal(pub.items[0].summary, "Edited summary <b>x</b>");
  const html = await approvedPage("is-chess-haram", env);
  assert.ok(html.includes("checked and approved by Mufti Test"));
  assert.ok(html.includes("Edited summary &lt;b&gt;x&lt;/b&gt;"), "text is escaped");
  assert.ok((await approvedSitemap(env)).includes("/answers/q/is-chess-haram"));
});

test("translate: faithful AI translation of a passage, labelled, budget-capped", async () => {
  const { handleTranslate } = await import("../src/summary.js");
  const { ns, store } = budgetNamespace();
  const ai = fakeAI("Title: Does touching a woman break wudu?\nHe said: it does not break it.", { prompt_tokens: 400, completion_tokens: 150 });
  const u = new URL(`https://fiqhreference.org/api/translate?madhhab=hanafi&shard=1&entry=${CASES.hanafi.entry}&mode=brief&lang=en`);
  const r = await handleTranslate(u, { AI: ai, AI_BUDGET: ns }, net());
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.title, "Does touching a woman break wudu?");
  assert.equal(r.body.translation, "He said: it does not break it.");
  assert.match(r.body.label, /AI\) — the Arabic is the original/);
  assert.ok(ai.calls[0].input.messages[1].content.includes(CASES.hanafi.quote.slice(0, 10)));
  store.set("used:" + new Date().toISOString().slice(0, 10), DAILY_NEURON_LIMIT);
  const capped = await handleTranslate(u, { AI: ai, AI_BUDGET: ns }, net());
  assert.equal(capped.status, 429);
  assert.equal((await handleTranslate(new URL("https://x/api/translate?madhhab=x&shard=1&entry=b1_r1"), { AI: ai, AI_BUDGET: ns }, net())).status, 400);
});

test("review: a library draft is approved online and published with its verified quotations", async () => {
  const { reviewApi, approvedPage, approvedList } = await import("../src/review.js");
  const { ns } = budgetNamespace();
  const env = { AI_BUDGET: ns, REVIEW_KEY: "correct-horse-battery" };
  const req = (path, body) => new Request("https://fiqhreference.org" + path, { method: body ? "POST" : "GET", headers: { "X-Review-Key": env.REVIEW_KEY, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const list = await reviewApi(req("/api/review/list"), new URL("https://x/api/review/list"), env);
  const d = list.body.items.find((i) => i.slug === "can-men-wear-gold");
  assert.ok(d && d.sources[0].quote, "draft carries its verified quotations");
  assert.equal(await approvedPage("can-men-wear-gold", env), null);
  const r = await reviewApi(req("/api/review/decide", { k: d.k, action: "approve", reviewer: "Mufti Test", summary: d.summary, schools: d.schools }), new URL("https://x/api/review/decide"), env);
  assert.equal(r.body.status, "approved");
  const html = await approvedPage("can-men-wear-gold", env);
  assert.ok(html.includes("checked word for word against the original book page"));
  assert.ok(html.includes("فَأَمَّا الذَّهَبُ فَمُحَرَّمٌ"), "verified Arabic quotation shown");
  assert.ok(html.includes("approved by Mufti Test"));
  const again = await reviewApi(req("/api/review/list"), new URL("https://x/api/review/list"), env);
  assert.ok(!again.body.items.some((i) => i.slug === "can-men-wear-gold"), "no longer waiting");
  const witr = list.body.items.find((i) => i.slug === "is-witr-wajib");
  await reviewApi(req("/api/review/decide", { k: witr.k, action: "approve", reviewer: "Mufti Test", summary: witr.summary, schools: witr.schools }), new URL("https://x/api/review/decide"), env);
  assert.ok((await approvedPage("is-witr-wajib", env)).includes("(not yet verified)"), "unverified madhhab stays marked");
  assert.equal((await approvedList(env)).items.length, 2);
});
