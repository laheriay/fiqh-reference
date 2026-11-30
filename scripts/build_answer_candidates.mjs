// Builds verified source material for the /answers reading library.
// For each question and madhhab: search the index (widening section by section), take the most
// relevant entries, cut short exact sentences from each passage, and keep only quotations that pass
// verify() against the linked ketabonline page. No AI is used here; summaries are written afterwards
// strictly from these verified quotations and approved by the owner before publishing.
//
// Usage: node scripts/build_answer_candidates.mjs [--only slug1,slug2] [--out answers_candidates.json]
import fs from "node:fs";
import { search, passage, verify, labelWords, wordMatches, SCHOOLS } from "../src/engine.js";
import { createNet } from "../src/net.js";

const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const only = opt("--only", "") ? new Set(opt("--only").split(",")) : null;
const out = opt("--out", "answers_candidates.json");
const MAX_SHARDS = Number(opt("--max-shards", "40"));

const net = createNet({ fetchImpl: (u, i) => fetch(u, i), limits: { retryDelayMs: 1500 } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const questions = JSON.parse(fs.readFileSync("scripts/answer_questions.json", "utf8")).filter((q) => !only || only.has(q.slug));

const hasAll = (text, groups) => { const w = labelWords(text); return groups.every((g) => g.some((t) => wordMatches(labelWords(t)[0] || t, w))); };
const hits = (text, groups) => { const w = labelWords(text); return groups.filter((g) => g.some((t) => wordMatches(labelWords(t)[0] || t, w))).length; };

function segments(arabic) {
  const parts = String(arabic).split(/(?<=[.؛!?:])\s+|\n+/u).map((s) => s.trim());
  const outp = [];
  for (const p of parts) {
    if (p.length >= 25 && p.length <= 280) outp.push(p);
    else if (p.length > 280) for (const q of p.split(/(?<=،)\s+/u)) if (q.trim().length >= 25 && q.trim().length <= 280) outp.push(q.trim());
  }
  return outp;
}

// Prefer the entry that asks the general question (e.g. «هل الدم ينقض الوضوء؟») over side issues
// (blood squeezed out, the Prophet's sleep …): all concepts present, short label, few extra words.
const QUALIFIERS = ["النبي", "إذا", "اذا", "لو", "بعد", "قبل", "دليل", "الدليل", "اعتراض", "مثل", "كيف", "شروط", "وقت", "صفة", "إن", "عند غير"];
const SCHOOL_WORDS = { hanafi: ["الحنفي", "الحنفية", "أبي حنيفة"], maliki: ["المالكي", "المالكية", "مالك"], shafii: ["الشافعي", "الشافعية"], hanbali: ["الحنبلي", "الحنابلة", "أحمد"] };
function labelScore(label, q, school) {
  const words = labelWords(label);
  const covered = hits(label, q.concepts);
  const extra = Math.max(0, words.length - q.concepts.length - 3);     // words beyond the concepts and «ما حكم/هل …»
  let s = covered * 10 - extra * 1.5;
  if (/^(هل|ما حكم|حكم)/.test(label.trim())) s += 3;
  if (QUALIFIERS.some((w) => words.includes(w))) s -= 4;
  if (SCHOOL_WORDS[school].some((w) => label.includes(w))) s += 2;      // label names this school
  return s;
}

async function findEntries(q, school) {
  const pool = new Map();
  for (const query of [q.arabic_query, q.question]) {
    for (let start = 1; start <= MAX_SHARDS; start += 8) {
      let r;
      try { r = await search(net, school, query, { start, count: 8, limit: 60 }); } catch { break; }
      for (const m of r.matches) if (hasAll(m.label, q.concepts) && !pool.has(m.entry_id)) pool.set(m.entry_id, { ...m, score: labelScore(m.label, q, school) });
      if (start + 8 > r.total_shards) break;
    }
  }
  return [...pool.values()].sort((a, b) => b.score - a.score).slice(0, 5);
}

const OTHER = (school) => Object.entries(SCHOOL_WORDS).filter(([k]) => k !== school).flatMap(([, v]) => v);
async function verifiedQuote(row, q) {
  const other = OTHER(row.madhhab);
  const segs = segments(row.arabic).filter((s) => !other.some((w) => s.includes(w))).map((s) => ({ s, score: hits(s, q.concepts) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.s.length - b.s.length).slice(0, 4);
  for (const { s } of segs) {
    try {
      const v = await verify(net, row, s);
      await sleep(800);
      if (v && v.verified) return v;
    } catch { await sleep(800); }
  }
  return null;
}

const results = [];
for (const q of questions) {
  const rec = { ...q, schools: {} };
  for (const school of SCHOOLS) {
    const entries = await findEntries(q, school);
    const sources = [];
    for (const e of entries) {
      let p;
      try { p = await passage(net, school, e.shard, e.entry_id); } catch { continue; }
      const v = await verifiedQuote({ ...p, madhhab: school }, q);
      sources.push({ entry_id: e.entry_id, shard: e.shard, label: e.label, label_score: e.score, book: e.book, url: e.url,
        passage_excerpt: String(p.arabic).slice(0, 2200), verified: v ? {
          quote: v.quote, printed_volume: v.printed_volume, printed_page: v.printed_page,
          digital_part: v.digital_part, digital_page_index: v.digital_page_index, retrieved_at: v.retrieved_at } : null });
      if (sources.filter((x) => x.verified).length >= 2) break;
    }
    rec.schools[school] = sources;
  }
  results.push(rec);
  const ok = Object.values(rec.schools).filter((s) => s.some((x) => x.verified)).length;
  console.log(`${q.slug}: ${ok}/4 madhhabs verified`);
  fs.writeFileSync(out, JSON.stringify(results, null, 1));
}
console.log("done", results.length);
