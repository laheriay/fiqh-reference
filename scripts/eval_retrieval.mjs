// Live retrieval evaluation against the real encyclopaedia indexes.
// Runs the actual engine.search() of one or more engine versions over the query set.
// Index files are downloaded once to a disk cache and kept parsed in memory.
//
// Usage:
//   node scripts/eval_retrieval.mjs --engine new=./src/engine.js --engine old=/tmp/old/src/engine.js \
//        [--sample 0] [--full-sample 300] [--out docs/search_eval_retrieval.md] [--json out.json]
// --sample N       evaluate every Nth query (0 = all) in the default search (first 4 shards per school, as on the website)
// --full-sample N  additionally search ALL shards for N stratified queries (new engine only)
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const engines = [];
for (let i = 0; i < argv.length; i++) if (argv[i] === "--engine") { const [n, p] = argv[i + 1].split("="); engines.push({ name: n, path: path.resolve(p) }); }
if (!engines.length) engines.push({ name: "new", path: path.resolve("src/engine.js") });
const every = Number(opt("--sample", "0"));
const fullN = Number(opt("--full-sample", "0"));
const cacheDir = opt("--cache", ".eval-cache");
fs.mkdirSync(cacheDir, { recursive: true });

// --- network with disk + memory cache (eval only; the Worker uses src/net.js) ---
const mem = new Map();
async function getJson(url) {
  if (mem.has(url)) return mem.get(url);
  const file = path.join(cacheDir, createHash("sha1").update(url).digest("hex") + ".json");
  let text;
  if (fs.existsSync(file)) text = fs.readFileSync(file, "utf8");
  else {
    for (let a = 0; ; a++) {
      try {
        const r = await fetch(url);
        if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
        text = await r.text(); break;
      } catch (e) { if (a >= 3) throw e; await new Promise((s) => setTimeout(s, 1000 * (a + 1))); }
    }
    fs.writeFileSync(file, text);
  }
  const v = JSON.parse(text);
  mem.set(url, v);
  return v;
}
const net = { json: getJson, text: async () => { throw new Error("not used"); } };

// --- queries ---
const load = (f) => fs.readFileSync(`test/queries/${f}_queries.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l));
const sets = { english: load("english"), urdu: load("urdu"), arabic: load("arabic") };
const pick = (rows) => (every > 0 ? rows.filter((_, i) => i % every === 0) : rows);

const SCHOOLS = ["hanafi", "maliki", "shafii", "hanbali"];
const mods = [];
for (const e of engines) mods.push({ ...e, m: await import(e.path) });
const { labelWords, wordMatches } = mods[0].m;
const relevant = (label, exp) => { const w = labelWords(label); return exp.every((alts) => alts.some((a) => wordMatches(labelWords(a)[0] || a, w))); };

// Pre-load default shards (1–4) of every school.
for (const s of SCHOOLS) {
  const man = await getJson(`https://${s}-fiqh-ar.pages.dev/data/manifest.json`);
  for (const p of man.search_index_paths.slice(0, 4)) await getJson(`https://${s}-fiqh-ar.pages.dev/${p}`);
}

async function run(mod, q, start, count) {
  const out = [];
  for (const s of SCHOOLS) {
    try {
      const r = await mod.search(net, s, q.query, { start, count, limit: 8 });
      out.push({ s, n: r.match_count, mode: r.match_mode, top: r.matches.slice(0, 3).map((m) => m.label), all: r.matches.map((m) => m.label) });
    } catch (e) { out.push({ s, n: 0, error: String(e.message || e).slice(0, 80), top: [], all: [] }); }
  }
  const rel3 = out.filter((o) => o.top.some((l) => relevant(l, q.expected_arabic_concepts))).length;
  return { schools_with_results: out.filter((o) => o.n > 0).length, schools_top3_relevant: rel3, any_relevant: rel3 > 0, detail: out };
}

const results = {};
for (const [lang, rows] of Object.entries(sets)) {
  results[lang] = [];
  const t0 = Date.now();
  for (const q of pick(rows)) {
    const rec = { id: q.id, query: q.query, style: q.style, topic: q.topic };
    for (const { name, m } of mods) {
      const t = Date.now();
      const r = await run(m, q, 1, 4);
      rec[name] = { ...r, ms: Date.now() - t };
    }
    results[lang].push(rec);
  }
  console.log(lang, results[lang].length, "queries", ((Date.now() - t0) / 1000).toFixed(0) + "s");
}

// Full-coverage sample (all shards), newest engine only: is the answer somewhere in the madhhab?
const full = [];
if (fullN > 0) {
  const m = mods[0].m;
  for (const s of SCHOOLS) {
    const man = await getJson(`https://${s}-fiqh-ar.pages.dev/data/manifest.json`);
    for (const p of man.search_index_paths) await getJson(`https://${s}-fiqh-ar.pages.dev/${p}`);
  }
  const en = sets.english.filter((q) => q.style === "question" || q.style === "keywords");
  const step = Math.max(1, Math.floor(en.length / fullN));
  for (const q of en.filter((_, i) => i % step === 0).slice(0, fullN)) {
    const per = [];
    for (const s of SCHOOLS) {
      const man = await getJson(`https://${s}-fiqh-ar.pages.dev/data/manifest.json`);
      const total = man.search_index_paths.length;
      let firstRel = null, any = 0;
      for (let st = 1; st <= total; st += 8) {
        const r = await m.search(net, s, q.query, { start: st, count: Math.min(8, total - st + 1), limit: 50 }).catch(() => null);
        if (!r) continue;
        any += r.match_count;
        if (firstRel === null && r.matches.some((x) => relevant(x.label, q.expected_arabic_concepts))) firstRel = r.matches.find((x) => relevant(x.label, q.expected_arabic_concepts)).shard;
      }
      per.push({ s, total, any, firstRel });
    }
    full.push({ id: q.id, query: q.query, per });
  }
}

// --- report ---
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + "%" : "–");
const L = ["# Search retrieval evaluation (real encyclopaedia indexes)", "",
  `Generated ${new Date().toISOString().slice(0, 16)}Z by scripts/eval_retrieval.mjs. Default search = first 4 index sections of each of the four madhhabs (as the website does).`, "",
  "Relevant = one of the top 3 labels contains every expected Arabic concept (automatic check; a strict proxy).", ""];
for (const [lang, rs] of Object.entries(results)) {
  L.push(`## ${lang} (${rs.length} queries)`, "", "| Measure | " + mods.map((m) => m.name).join(" | ") + " |", "|---|" + mods.map(() => "---|").join(""));
  const row = (label, f) => L.push(`| ${label} | ` + mods.map((m) => f(rs.map((r) => r[m.name]))).join(" | ") + " |");
  row("No results in any madhhab", (x) => pct(x.filter((r) => r.schools_with_results === 0).length, x.length));
  row("Relevant top-3 in at least one madhhab", (x) => pct(x.filter((r) => r.any_relevant).length, x.length));
  row("Madhhabs with relevant top-3 (avg of 4)", (x) => (x.reduce((a, r) => a + r.schools_top3_relevant, 0) / x.length).toFixed(2));
  row("Median local time per query (ms)", (x) => { const v = x.map((r) => r.ms).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; });
  L.push("");
  const styles = [...new Set(rs.map((r) => r.style))];
  L.push("| style | n | " + mods.map((m) => m.name + " relevant").join(" | ") + " |", "|---|---|" + mods.map(() => "---|").join(""));
  for (const st of styles) { const x = rs.filter((r) => r.style === st); L.push(`| ${st} | ${x.length} | ` + mods.map((m) => pct(x.filter((r) => r[m.name].any_relevant).length, x.length)).join(" | ") + " |"); }
  L.push("");
  const topics = [...new Set(rs.map((r) => r.topic))];
  L.push("| topic | n | " + mods.map((m) => m.name + " relevant").join(" | ") + " |", "|---|---|" + mods.map(() => "---|").join(""));
  for (const tp of topics) { const x = rs.filter((r) => r.topic === tp); L.push(`| ${tp} | ${x.length} | ` + mods.map((m) => pct(x.filter((r) => r[m.name].any_relevant).length, x.length)).join(" | ") + " |"); }
  L.push("");
  const last = mods[0].name;
  L.push(`Worst failures (${last}, no relevant result):`, "", "| query | madhhabs with any result | top label (first school with results) |", "|---|---|---|");
  for (const r of rs.filter((r) => !r[last].any_relevant).filter((_, i) => i % 3 === 0).slice(0, 50)) {
    const d = r[last].detail.find((o) => o.top.length);
    L.push(`| ${r.query} | ${r[last].schools_with_results} | ${d ? d.top[0] : ""} |`);
  }
  L.push("");
}
if (full.length) {
  const cells = full.flatMap((f) => f.per);
  L.push(`## All index sections (${full.length} English queries × 4 madhhabs)`, "",
    `| Measure | Result |`, `|---|---|`,
    `| Some result anywhere in the madhhab | ${pct(cells.filter((c) => c.any > 0).length, cells.length)} |`,
    `| Relevant result anywhere | ${pct(cells.filter((c) => c.firstRel !== null).length, cells.length)} |`,
    `| …of which first relevant result is in sections 1–4 | ${pct(cells.filter((c) => c.firstRel !== null && c.firstRel <= 4).length, cells.filter((c) => c.firstRel !== null).length)} |`, "");
}
fs.mkdirSync("docs", { recursive: true });
const out = opt("--out", "docs/search_eval_retrieval.md");
fs.writeFileSync(out, L.join("\n") + "\n");
if (opt("--json", null)) fs.writeFileSync(opt("--json"), JSON.stringify({ results, full }));
console.log("wrote", out);
