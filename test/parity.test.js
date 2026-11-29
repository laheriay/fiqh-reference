// Behavioural parity: JS port vs the original v0.1.4 retrieve.py, same fixtures.
// Skips if the original script or python3 is unavailable.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createNet } from "../src/net.js";
import { search, passage, verify } from "../src/engine.js";
import { CASES, PRE, POST, buildSources, stubFetch, ketabUrl, ketabPage } from "./fixtures.js";

const here = dirname(fileURLToPath(import.meta.url));
const ORIGINAL = process.env.RETRIEVE_PY || join(here, "../../reference/v0.1.4/skills/fiqh-reference/scripts/retrieve.py");

function scenarios() {
  const list = [];
  for (const [school, c] of Object.entries(CASES)) {
    list.push({ op: "search", school, query: "لمس المرأة" });
    list.push({ op: "search", school, query: "لمس", count: 2, limit: 30 });
    list.push({ op: "passage", school, shard: 1, entry_id: c.entry });
    list.push({ op: "verify", school, shard: 1, entry_id: c.entry, quote: c.quote });
    list.push({ op: "verify", school, shard: 1, entry_id: c.entry, quote: c.quote.slice(2) });
    list.push({ op: "verify", school, shard: 1, entry_id: c.entry, quote: c.quote.replace(/ /, " ْ") });
    list.push({ op: "passage", school, shard: 2, entry_id: c.entry });
  }
  return list;
}

async function runJs(map, cases) {
  const out = [];
  for (const k of cases) {
    const net = createNet({ fetchImpl: stubFetch(map), limits: { retryDelayMs: 1 } });
    try {
      if (k.op === "search") {
        const r = await search(net, k.school, k.query, { start: k.start || 1, count: k.count || 1, limit: k.limit || 8 });
        out.push({ ok: true, ids: r.matches.map((m) => m.entry_id), match_count: r.match_count });
      } else if (k.op === "passage") {
        const r = await passage(net, k.school, k.shard, k.entry_id);
        out.push({ ok: true, arabic: r.arabic, url: r.url });
      } else {
        const row = await passage(net, k.school, k.shard, k.entry_id);
        const r = await verify(net, row, k.quote);
        out.push({ ok: true, printed_volume: r.printed_volume, printed_page: r.printed_page, digital_part: r.digital_part, digital_page_index: r.digital_page_index, quote: r.quote });
      }
    } catch (e) { out.push({ ok: false, error: e.message }); }
  }
  return out;
}

function pyAvailable() { try { execFileSync("python3", ["--version"]); return existsSync(ORIGINAL); } catch { return false; } }

for (const [label, overrides] of [
  ["standard fixtures", {}],
  ["tampered pages", Object.fromEntries([
    [ketabUrl(CASES.maliki), ketabPage(CASES.maliki, { canonicalPage: 191 })],
    [ketabUrl(CASES.hanbali), ketabPage(CASES.hanbali, { paragraphText: PRE + CASES.hanbali.quote.replace("لشهوة", "بشهوة") + POST })],
    [ketabUrl(CASES.hanafi), ketabPage(CASES.hanafi, { extraDuplicate: true })],
  ])],
]) {
  test(`parity with original retrieve.py: ${label}`, { skip: !pyAvailable() && "original retrieve.py not found" }, async () => {
    const map = buildSources(overrides);
    const cases = scenarios();
    const dir = mkdtempSync(join(tmpdir(), "parity-"));
    writeFileSync(join(dir, "src.json"), JSON.stringify(map));
    writeFileSync(join(dir, "cases.json"), JSON.stringify(cases));
    const py = JSON.parse(execFileSync("python3", ["-I", join(here, "parity_harness.py"), ORIGINAL, join(dir, "src.json"), join(dir, "cases.json")], { encoding: "utf-8" }));
    const js = await runJs(map, cases);
    assert.equal(js.length, py.length);
    for (let i = 0; i < cases.length; i++) {
      const ctx = JSON.stringify(cases[i]);
      assert.equal(js[i].ok, py[i].ok, `${ctx}\nJS: ${JSON.stringify(js[i])}\nPY: ${JSON.stringify(py[i])}`);
      if (py[i].ok) {
        const { ok, ...p } = py[i]; const { ok: _o, ...j } = js[i];
        assert.deepEqual(j, p, ctx);
      }
    }
  });
}
