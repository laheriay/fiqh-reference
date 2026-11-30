import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { handleRpc } from "../src/mcp.js";
import { createNet } from "../src/net.js";
import { CASES, PRE, POST, buildSources, stubFetch, ketabUrl, ketabPage } from "./fixtures.js";

const fresh = (map = buildSources(), opts = {}) => {
  const f = stubFetch(map, opts);
  return { net: createNet({ fetchImpl: f, limits: { retryDelayMs: 1, ...(opts.limits || {}) }, now: opts.now }), f };
};
const call = async (net, name, args, extra = {}) => {
  const r = await handleRpc({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }, { net, ...extra });
  return r.result;
};
const post = (body, headers = {}) => worker.fetch(new Request("https://x.test/mcp", {
  method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...headers },
  body: typeof body === "string" ? body : JSON.stringify(body),
}), {});

// ---------- protocol ----------
test("initialize negotiates protocol and advertises tools", async () => {
  const res = await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } } });
  assert.equal(res.status, 200);
  const j = await res.json();
  assert.equal(j.result.protocolVersion, "2025-06-18");
  assert.ok(j.result.capabilities.tools);
  assert.equal(j.result.serverInfo.name, "fiqh-reference-sa");
  const unknown = await (await post({ jsonrpc: "2.0", id: 2, method: "initialize", params: { protocolVersion: "1999-01-01" } })).json();
  assert.equal(unknown.result.protocolVersion, "2025-11-25");
});

test("notifications return 202 with no body", async () => {
  const res = await post({ jsonrpc: "2.0", method: "notifications/initialized" });
  assert.equal(res.status, 202);
  assert.equal(await res.text(), "");
});

test("tools/list: every tool has title, read-only annotations, short name, schema", async () => {
  const j = await (await post({ jsonrpc: "2.0", id: 3, method: "tools/list" })).json();
  const tools = j.result.tools;
  assert.equal(tools.length, 5);
  for (const t of tools) {
    assert.ok(t.name.length <= 64, t.name);
    assert.ok(t.title && t.annotations.title);
    assert.equal(t.annotations.readOnlyHint, true);
    assert.equal(t.annotations.destructiveHint, false);
    assert.equal(t.inputSchema.type, "object");
    assert.doesNotMatch(t.description, /\b(you must|always|never|ignore|Claude)\b/i, "tool descriptions must not instruct the model");
  }
});

test("HTTP edge cases: GET 405, batch rejected, parse error, oversize, unknown method", async () => {
  assert.equal((await worker.fetch(new Request("https://x.test/mcp"), {})).status, 405);
  assert.equal((await post([{ jsonrpc: "2.0", id: 1, method: "ping" }])).status, 400);
  assert.equal((await post("{not json")).status, 400);
  assert.equal((await post("x".repeat(70_000))).status, 413);
  const j = await (await post({ jsonrpc: "2.0", id: 9, method: "resources/list" })).json();
  assert.equal(j.error.code, -32601);
  assert.equal((await worker.fetch(new Request("https://x.test/health"), {})).status, 200);
});

// ---------- search ----------
test("search_fiqh finds and ranks matches, reports shard coverage honestly", async () => {
  const { net } = fresh();
  const r = await call(net, "search_fiqh", { madhhab: "hanafi", query: "مس المرأة" });
  assert.equal(r.isError, false);
  const s = r.structuredContent;
  assert.equal(s.matches[0].entry_id, "b1887_r102");
  assert.deepEqual(s.searched_shards, [1, 1]);
  assert.equal(s.total_shards, 2);
  assert.equal(s.coverage_complete, false);
  assert.ok(s.matches.every((m) => /^b\d+_r\d+$/.test(m.entry_id)), "malformed IDs are skipped");
  const all = (await call(net, "search_fiqh", { madhhab: "hanafi", query: "لمس امرأة", shard_count: 2 })).structuredContent;
  assert.equal(all.coverage_complete, true);
  assert.ok(all.matches.some((m) => m.shard === 2));
});

test("search folds hamza/alif-maqsura and ignores diacritics", async () => {
  const { net } = fresh();
  const s = (await call(net, "search_fiqh", { madhhab: "shafii", query: "انْتقاض الأجنبيه".replace("ه", "ة") })).structuredContent;
  assert.equal(s.matches[0].entry_id, "b2766_r300");
});

test("compare_madhhabs searches all four in parallel and isolates failures", async () => {
  const map = buildSources();
  const { net } = fresh(map, { failures: { "https://maliki-fiqh-ar.pages.dev/data/manifest.json": 503 } });
  const r = (await call(net, "compare_madhhabs", { query: "لمس المرأة" })).structuredContent;
  assert.deepEqual(Object.keys(r.results), ["hanafi", "maliki", "shafii", "hanbali"]);
  assert.match(r.results.maliki.error, /HTTP 503/);
  assert.equal(r.results.hanbali.matches[0].entry_id, "b97024_r50");
});

test("non-Arabic or empty query gives an actionable error", async () => {
  const { net } = fresh();
  const r = await call(net, "search_fiqh", { madhhab: "hanafi", query: "!! ??" });
  assert.equal(r.isError, true);
  assert.match(r.structuredContent.message, /searchable query/);
});

// ---------- passage + verify: regression inputs ----------
for (const [school, c] of Object.entries(CASES)) {
  test(`${school}: retrieve and verify regression quote; printed and digital pages kept distinct`, async () => {
    const { net } = fresh();
    const p = (await call(net, "retrieve_arabic_passage", { madhhab: school, shard: 1, entry_id: c.entry })).structuredContent;
    assert.equal(p.arabic, PRE + c.quote + POST);
    assert.equal(p.url, ketabUrl(c));
    const v = await call(net, "verify_quotation", { madhhab: school, shard: 1, entry_id: c.entry, quote: c.quote });
    assert.equal(v.isError, false, JSON.stringify(v.structuredContent));
    const s = v.structuredContent;
    assert.equal(s.verified, true);
    assert.equal(s.printed_volume, c.vol);
    assert.equal(s.printed_page, c.printed);
    assert.equal(s.digital_page_index, c.page);
    assert.equal(s.digital_part, c.part);
    assert.equal(s.quote, c.quote);
  });
}

test("verify tolerates layout whitespace only", async () => {
  const { net } = fresh();
  const c = CASES.shafii;
  const v = await call(net, "verify_quotation", { madhhab: "shafii", shard: 1, entry_id: c.entry, quote: c.quote.replace(/ /g, "  \n ") });
  assert.equal(v.structuredContent.verified, true);
});

test("verify rejects altered diacritics, punctuation, words and partial words", async () => {
  const { net } = fresh();
  const c = CASES.shafii;
  const variants = [
    c.quote.replace("عضو", "عُضو"),          // added diacritic
    c.quote.replace("،", ""),                // dropped punctuation
    c.quote.replace("انتقض", "بطل"),         // changed word
    c.quote.slice(1),                        // starts mid-word
  ];
  for (const q of variants) {
    const v = await call(net, "verify_quotation", { madhhab: "shafii", shard: 1, entry_id: c.entry, quote: q });
    assert.equal(v.isError, true, q);
  }
});

test("verify rejects when reader canonical page differs (wrong page)", async () => {
  const c = CASES.maliki;
  const map = buildSources({ [ketabUrl(c)]: ketabPage(c, { canonicalPage: 191 }) });
  const { net } = fresh(map);
  const v = await call(net, "verify_quotation", { madhhab: "maliki", shard: 1, entry_id: c.entry, quote: c.quote });
  assert.equal(v.isError, true);
  assert.match(v.structuredContent.message, /different book, digital part or page/);
});

test("verify accepts the reader moving a link to the volume that holds the page (same book, same page)", async () => {
  const c = CASES.maliki;
  const map = buildSources({ [ketabUrl(c)]: ketabPage(c, { canonicalPart: 2, canonicalExtra: "&index=3940892/3940894" }) });
  const v = await call(fresh(map).net, "verify_quotation", { madhhab: "maliki", shard: 1, entry_id: c.entry, quote: c.quote });
  assert.equal(v.structuredContent.verified, true, JSON.stringify(v.structuredContent));
  assert.equal(v.structuredContent.digital_part, 2);
  assert.deepEqual(v.structuredContent.link_part_corrected, { listed: 1, reader: 2 });
  assert.equal(v.structuredContent.printed_page, c.printed);
  // a different page, even in another part, is still rejected
  const map2 = buildSources({ [ketabUrl(c)]: ketabPage(c, { canonicalPart: 2, canonicalPage: 191 }) });
  const v2 = await call(fresh(map2).net, "verify_quotation", { madhhab: "maliki", shard: 1, entry_id: c.entry, quote: c.quote });
  assert.equal(v2.isError, true);
  // a different book is still rejected
  const map3 = buildSources({ [ketabUrl(c)]: ketabPage({ ...c, book: "9999" }, {}).replace(/books\/9999/g, "books/9999") });
  const v3 = await call(fresh(map3).net, "verify_quotation", { madhhab: "maliki", shard: 1, entry_id: c.entry, quote: c.quote });
  assert.equal(v3.isError, true);
});

test("verify rejects when the page text differs from the encyclopaedia", async () => {
  const c = CASES.hanbali;
  const map = buildSources({ [ketabUrl(c)]: ketabPage(c, { paragraphText: PRE + c.quote.replace("لشهوة", "بشهوة") + POST }) });
  const { net } = fresh(map);
  const v = await call(net, "verify_quotation", { madhhab: "hanbali", shard: 1, entry_id: c.entry, quote: c.quote });
  assert.equal(v.isError, true);
  assert.match(v.structuredContent.message, /does not occur exactly on the linked book page/);
});

test("verify rejects ambiguous printed-page metadata", async () => {
  const c = CASES.hanafi;
  const map = buildSources({ [ketabUrl(c)]: ketabPage(c, { extraDuplicate: true }) });
  const { net } = fresh(map);
  const v = await call(net, "verify_quotation", { madhhab: "hanafi", shard: 1, entry_id: c.entry, quote: c.quote });
  assert.match(v.structuredContent.message, /ambiguous printed-page/);
});

test("non-ketabonline links in source data are refused (SSRF guard)", async () => {
  const c = CASES.hanafi;
  const map = buildSources();
  const rows = JSON.parse(map["https://hanafi-fiqh-ar.pages.dev/data/search/search_index_001.json"]);
  rows[0].url = "https://169.254.169.254/ar/books/1887/read?part=1&page=25";
  map["https://hanafi-fiqh-ar.pages.dev/data/search/search_index_001.json"] = JSON.stringify(rows);
  const { net, f } = fresh(map);
  const v = await call(net, "verify_quotation", { madhhab: "hanafi", shard: 1, entry_id: c.entry, quote: c.quote });
  assert.equal(v.isError, true);
  assert.ok(!f.calls.some((u) => u.includes("169.254")));
  await assert.rejects(net.text("https://evil.example/x"), /outside the approved source list/);
  await assert.rejects(net.json("http://hanafi-fiqh-ar.pages.dev/data/manifest.json"), /outside the approved/);
});

test("redirects are refused", async () => {
  const c = CASES.hanafi;
  const { net } = fresh(buildSources(), { failures: { [ketabUrl(c)]: 302 } });
  const v = await call(net, "verify_quotation", { madhhab: "hanafi", shard: 1, entry_id: c.entry, quote: c.quote });
  assert.match(v.structuredContent.message, /redirected/);
});

test("input validation: unknown args, bad enum, bad entry id, out-of-range shard", async () => {
  const { net } = fresh();
  for (const [args, re] of [
    [{ madhhab: "zahiri", query: "لمس" }, /must be one of/],
    [{ madhhab: "hanafi", query: "لمس", evil: 1 }, /Unknown argument/],
    [{ madhhab: "hanafi", query: "لمس", shard_count: 9 }, /between 1 and 8/],
    [{ madhhab: "hanafi", query: "لمس", start_shard: 3 }, /start_shard between 1 and 2/],
  ]) {
    const r = await call(net, "search_fiqh", args);
    assert.equal(r.isError, true);
    assert.match(r.structuredContent.message, re);
  }
  const p = await call(net, "retrieve_arabic_passage", { madhhab: "hanafi", shard: 1, entry_id: "../../etc" });
  assert.match(p.structuredContent.message, /invalid format/);
});

// ---------- reliability ----------
test("cache: memory entries expire after TTL (fixes v0.1.4 lru_cache defect)", async () => {
  let t = 0;
  const { net, f } = fresh(buildSources(), { now: () => t });
  await net.json("https://hanafi-fiqh-ar.pages.dev/data/manifest.json");
  await net.json("https://hanafi-fiqh-ar.pages.dev/data/manifest.json");
  assert.equal(f.calls.length, 1, "second read served from cache");
  t = 900_001;
  await net.json("https://hanafi-fiqh-ar.pages.dev/data/manifest.json");
  assert.equal(f.calls.length, 2, "expired entry refetched");
});

test("cache: bounded by entry count", async () => {
  const map = buildSources();
  const { net } = fresh(map, { limits: { memEntries: 3 } });
  for (const u of Object.keys(map).filter((k) => k.endsWith(".json")).slice(0, 8)) await net.json(u);
  assert.ok(net._mem.size <= 3);
});

test("concurrent identical requests are de-duplicated", async () => {
  const { net, f } = fresh(buildSources(), { delayMs: 20 });
  const u = "https://hanbali-fiqh-ar.pages.dev/data/manifest.json";
  await Promise.all([net.json(u), net.json(u), net.json(u)]);
  assert.equal(f.calls.length, 1);
});

test("one retry on transient failure, then circuit breaker opens", async () => {
  const u = "https://maliki-fiqh-ar.pages.dev/data/manifest.json";
  const { net, f } = fresh(buildSources(), { failures: { [u]: "throw" } });
  await assert.rejects(net.json(u), /could not be reached/);
  assert.equal(f.calls.length, 2, "exactly one retry");
  for (let i = 0; i < 4; i++) await assert.rejects(net.json(u));
  const before = f.calls.length;
  await assert.rejects(net.json(u), /temporarily paused/);
  assert.equal(f.calls.length, before, "breaker short-circuits without a network call");
});

test("kill switch pauses tools without touching sources", async () => {
  const { net, f } = fresh();
  const r = await call(net, "search_fiqh", { madhhab: "hanafi", query: "لمس" }, { disabled: true });
  assert.equal(r.isError, true);
  assert.equal(r.structuredContent.error, "service_paused");
  assert.equal(f.calls.length, 0);
});

test("check_source_availability reports each source", async () => {
  const { net } = fresh(buildSources(), { failures: { "https://shafii-fiqh-ar.pages.dev/data/manifest.json": 500 } });
  const r = (await call(net, "check_source_availability", {})).structuredContent;
  const by = Object.fromEntries(r.sources.map((s) => [s.source, s]));
  assert.equal(by.hanafi.reachable, true);
  assert.equal(by.hanafi.index_shards, 2);
  assert.equal(by.shafii.reachable, false);
  assert.equal(by.ketabonline.reachable, true);
});

test("source queries are not cached or logged: only source URLs are fetched", async () => {
  const { net, f } = fresh();
  await call(net, "compare_madhhabs", { query: "لمس المرأة بشهوة" });
  assert.ok(f.calls.every((u) => !u.includes("%") && !decodeURI(u).includes("لمس")));
});
