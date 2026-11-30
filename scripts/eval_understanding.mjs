// Offline evaluation of query understanding (no network).
// For every query in test/queries/*.jsonl it checks how the engine reads the query:
//  - recognised:   every meaningful English word was understood (Urdu: every word mapped)
//  - covered:      every expected Arabic concept is among the Arabic words searched for
//  - extra:        REQUIRED (core) Arabic word groups that are NOT expected concepts.
//                  Search requires all core groups in one label, so extra core groups usually mean missed results.
//                  Context groups (prayer, woman, halal …) only rank results and are not counted.
//  - ok:           covered and no extra groups (the query reads exactly as intended)
// Usage: node scripts/eval_understanding.mjs [--out docs/search_eval_understanding.md] [--json out.json]
import fs from "node:fs";
import { parseQuery, labelWords, wordMatches } from "../src/engine.js";

const args = process.argv.slice(2);
const outMd = args.includes("--out") ? args[args.indexOf("--out") + 1] : null;
const outJson = args.includes("--json") ? args[args.indexOf("--json") + 1] : null;
const dir = new URL("../test/queries/", import.meta.url);

// A produced group "is" an expected group when some produced term matches some expected word
// the way it would match a label word.
const hits = (produced, expected) => expected.some((e) => produced.some((t) => wordMatches(t, labelWords(e))));

export function evaluate(row) {
  const p = parseQuery(row.query);
  const groups = p.groups;
  const exp = row.expected_arabic_concepts;
  const unrecognised = [
    ...(p.english ? p.english.unrecognised : []),
    ...(p.script.isUrdu ? p.script.groups.filter((g) => !g.glossary).map((g) => g.typed) : []),
  ];
  const covered = exp.every((e) => groups.some((g) => hits(g, e)));
  const extra = p.core.filter((g) => !exp.some((e) => hits(g, e))); // only required groups can lose results
  return { recognised: unrecognised.length === 0, covered, extra: extra.length, ok: covered && extra.length === 0,
    unrecognised, extra_groups: extra.map((g) => g.slice(0, 3).join("/")), searched: groups.map((g) => g.slice(0, 3).join("/")) };
}

const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + "%" : "–");
const files = ["english", "urdu", "arabic"];
const lines = ["# Search understanding evaluation (offline)", "", `Generated ${new Date().toISOString().slice(0, 16)}Z by scripts/eval_understanding.mjs.`, "",
  "**ok** = all expected Arabic concepts searched and no extra word groups (search needs every group in one label, so extra groups usually lose results).", ""];
const all = {};
for (const f of files) {
  const path = new URL(`${f}_queries.jsonl`, dir);
  if (!fs.existsSync(path)) continue;
  const rows = fs.readFileSync(path, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const res = rows.map((r) => ({ ...r, ...evaluate(r) }));
  all[f] = res;
  const sum = (k, rs = res) => rs.filter((r) => r[k]).length;
  lines.push(`## ${f[0].toUpperCase() + f.slice(1)} (${res.length} queries)`, "",
    "| Measure | Result |", "|---|---|",
    `| All words recognised | ${pct(sum("recognised"), res.length)} |`,
    `| Expected concepts searched | ${pct(sum("covered"), res.length)} |`,
    `| Read exactly as intended (ok) | ${pct(sum("ok"), res.length)} |`, "");
  const by = (key) => {
    const m = new Map();
    for (const r of res) { const k = r[key]; m.set(k, [...(m.get(k) || []), r]); }
    return [...m.entries()].sort((a, b) => sum("ok", a[1]) / a[1].length - sum("ok", b[1]) / b[1].length);
  };
  for (const key of ["style", "topic"]) {
    lines.push(`| ${key} | n | recognised | covered | ok |`, "|---|---|---|---|---|");
    for (const [k, rs] of by(key)) lines.push(`| ${k} | ${rs.length} | ${pct(sum("recognised", rs), rs.length)} | ${pct(sum("covered", rs), rs.length)} | ${pct(sum("ok", rs), rs.length)} |`);
    lines.push("");
  }
  const words = new Map();
  for (const r of res) for (const w of r.unrecognised) words.set(w, (words.get(w) || 0) + 1);
  lines.push("Most frequent unrecognised words: " + [...words.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([w, c]) => `${w} (${c})`).join(", "), "");
  const extras = new Map();
  for (const r of res) for (const w of r.extra_groups) extras.set(w, (extras.get(w) || 0) + 1);
  lines.push("Most frequent extra word groups: " + [...extras.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([w, c]) => `${w} (${c})`).join(", "), "");
  lines.push("Sample failures:", "", "| query | not recognised | missing concept? | extra groups |", "|---|---|---|---|");
  for (const r of res.filter((r) => !r.ok).filter((_, i) => i % 7 === 0).slice(0, 30))
    lines.push(`| ${r.query} | ${r.unrecognised.join(", ")} | ${r.covered ? "" : "yes"} | ${r.extra_groups.join("; ")} |`);
  lines.push("");
  console.log(`${f}: n=${res.length} recognised=${pct(sum("recognised"), res.length)} covered=${pct(sum("covered"), res.length)} ok=${pct(sum("ok"), res.length)}`);
}
if (outMd) fs.writeFileSync(outMd, lines.join("\n") + "\n");
if (outJson) fs.writeFileSync(outJson, JSON.stringify(all));
