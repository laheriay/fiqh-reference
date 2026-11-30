// AI summary for the website (v0.4, owner-approved 30 Nov 2026).
// Free-only: runs on Cloudflare Workers AI inside the daily free allowance, with a hard stop
// enforced by the AiBudget Durable Object so it can never be billed. Summaries are written only
// from the passages the visitor's search found, are cached, and are labelled as AI output.
import { SCHOOLS, SCHOOL_NAMES, passage, normalize, parseQuery } from "./engine.js";

export const MODEL = "@cf/google/gemma-4-26b-a4b-it";
// Workers AI price list (Nov 2026): neurons per million tokens for this model.
const NEURONS_IN = 9091, NEURONS_OUT = 27273;
export const DAILY_NEURON_LIMIT = 9000;   // free allowance is 10,000/day; stop well before it
const RESERVE = 150;                      // reserved per call before usage is known
const MAX_PASSAGE = 1800;                 // characters of each passage sent to the model
const ENTRY = /^b[0-9]+_r[0-9]+$/;

export const neuronsFor = (inTok, outTok) => (inTok * NEURONS_IN + outTok * NEURONS_OUT) / 1e6;
const today = () => new Date().toISOString().slice(0, 10);

// Global daily counter. One instance ("global"); resets at 00:00 UTC like the free allowance.
export class AiBudget {
  constructor(ctx) { this.ctx = ctx; }
  async fetch(request) {
    const { op, neurons = 0, limit = DAILY_NEURON_LIMIT, entry = {} } = await request.json().catch(() => ({}));
    const key = "used:" + today();
    const used = (await this.ctx.storage.get(key)) || 0;
    if (op === "reserve") {
      if (used + neurons > limit) return Response.json({ ok: false, used });
      await this.ctx.storage.put(key, used + neurons);
      return Response.json({ ok: true, used: used + neurons });
    }
    if (op === "log") {
      const lkey = "today:" + today();
      const list = (await this.ctx.storage.get(lkey)) || [];
      const k = String(entry.q).toLowerCase();
      const next = [entry, ...list.filter((x) => String(x.q).toLowerCase() !== k)].slice(0, 20);
      await this.ctx.storage.put(lkey, next);
      const old = "today:" + new Date(Date.now() - 2 * 86400e3).toISOString().slice(0, 10);
      await this.ctx.storage.delete?.(old);
      return Response.json({ ok: true });
    }
    if (op === "review-add") {
      // Every general-wording question keeps its latest AI summary for human review.
      const k = String(entry.q).toLowerCase();
      const idx = (await this.ctx.storage.get("revidx")) || [];
      const cur = await this.ctx.storage.get("rev:" + k);
      if (cur) {
        cur.n = (cur.n || 1) + 1; cur.last = entry.at;
        if (cur.status === "pending") Object.assign(cur, { summary: entry.summary, schools: entry.schools, sources: entry.sources, lang: entry.lang });
        await this.ctx.storage.put("rev:" + k, cur);
      } else if (idx.length < 5000) {
        idx.push(k);
        await this.ctx.storage.put("revidx", idx);
        await this.ctx.storage.put("rev:" + k, { k, slug: slugFor(entry.q), q: entry.q, lang: entry.lang, n: 1, first: entry.at, last: entry.at,
          status: "pending", summary: entry.summary, schools: entry.schools, sources: entry.sources });
      }
      return Response.json({ ok: true });
    }
    if (op === "review-seed") {
      // Library drafts (bundled with the code) enter the store the first time a reviewer acts on them.
      const k = String(entry.k || "");
      if (!k.startsWith("lib:") || (await this.ctx.storage.get("rev:" + k))) return Response.json({ ok: true });
      const idx = (await this.ctx.storage.get("revidx")) || [];
      idx.push(k); await this.ctx.storage.put("revidx", idx);
      await this.ctx.storage.put("rev:" + k, entry);
      return Response.json({ ok: true });
    }
    if (op === "keys") return Response.json({ keys: (await this.ctx.storage.get("revidx")) || [] });
    if (op === "review-list" || op === "queue" || op === "approved") {
      const idx = (await this.ctx.storage.get("revidx")) || [];
      const items = [];
      for (const k of idx) { const it = await this.ctx.storage.get("rev:" + k); if (it) items.push(it); }
      if (op === "queue") return Response.json({ count: items.length, items: items.map(({ q, lang, n, first, last, status }) => ({ q, lang, n, first, last, status })).sort((a, b) => b.n - a.n) });
      const want = op === "approved" ? "approved" : (entry.status || "pending");
      return Response.json({ items: items.filter((i) => i.status === want).sort((a, b) => op === "approved" ? String(b.reviewed_at).localeCompare(String(a.reviewed_at)) : b.n - a.n).slice(0, 500) });
    }
    if (op === "review-decide") {
      const it = await this.ctx.storage.get("rev:" + String(entry.k || "").toLowerCase());
      if (!it) return Response.json({ ok: false, error: "not_found" });
      if (entry.action === "approve") {
        Object.assign(it, { status: "approved", summary: String(entry.summary || it.summary).slice(0, 1200),
          schools: Array.isArray(entry.schools) ? entry.schools.map((x) => {
            const prior = (it.schools || []).find((p) => p.school === x.school) || {};
            return { school: x.school, text: String(x.text || "").slice(0, 400), ...(prior.verified !== undefined ? { verified: prior.verified } : {}) };
          }).filter((x) => x.text) : it.schools,
          reviewer: String(entry.reviewer || "").slice(0, 80), reviewed_at: new Date().toISOString().slice(0, 10) });
      } else if (entry.action === "reject") { Object.assign(it, { status: "rejected", reviewer: String(entry.reviewer || "").slice(0, 80), reviewed_at: new Date().toISOString().slice(0, 10) }); }
      else if (entry.action === "reopen") { it.status = "pending"; }
      else return Response.json({ ok: false, error: "bad_action" });
      await this.ctx.storage.put("rev:" + it.k, it);
      return Response.json({ ok: true, status: it.status, slug: it.slug });
    }
    if (op === "today") return Response.json({ date: today(), items: (await this.ctx.storage.get("today:" + today())) || [] });
    if (op === "adjust") {
      await this.ctx.storage.put(key, Math.max(0, used + neurons));
      return Response.json({ ok: true });
    }
    return Response.json({ used, limit });
  }
}

async function budget(env, op, neurons, entry) {
  if (!env.AI_BUDGET) return { ok: false };            // no counter → never call the model
  const stub = env.AI_BUDGET.get(env.AI_BUDGET.idFromName("global"));
  const r = await stub.fetch("https://budget/", { method: "POST", body: JSON.stringify({ op, neurons, entry }) });
  return r.json();
}

// "Questions asked today" shows a question only if it is made entirely of general fiqh words the
// site recognises (English or Urdu glossary) — so names, personal details, numbers or emails never appear.
export function shareable(q) {
  const t = String(q || "").trim();
  if (t.length < 3 || t.length > 80 || /[0-9@٠-٩۰-۹]|https?:/i.test(t)) return false;
  const p = parseQuery(t);
  if (!p.groups.length) return false;
  if (p.english) return p.english.unrecognised.length === 0 && p.arabicTokens.length === 0;
  return p.script.isUrdu && p.script.groups.every((g) => g.glossary);
}

export function slugFor(q) {
  const base = String(q).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "");
  if (base.length >= 3) return base;
  let h = 0; for (const c of String(q)) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return "q-" + h.toString(36);
}
export const reviewOp = (env, op, entry) => (env.AI_BUDGET ? budget(env, op, 0, entry) : Promise.resolve({ items: [] }));

export async function questionQueue(env) {
  if (!env.AI_BUDGET) return { count: 0, items: [] };
  return budget(env, "queue", 0);
}

export async function todayList(env) {
  if (!env.AI_BUDGET) return { date: today(), items: [] };
  return budget(env, "today", 0);
}
async function logToday(env, q, lang, out) {
  if (!shareable(q)) return;
  try {
    await budget(env, "review-add", 0, { q: q.replace(/\s+/g, " ").slice(0, 80), lang, at: new Date().toISOString().slice(0, 10),
      summary: out.summary.slice(0, 700), schools: out.schools.filter((s) => s.text).map((s) => ({ school: s.school, text: s.text.slice(0, 400) })),
      sources: (out.sources || []).map((x) => ({ school: x.school, book: x.book, label: x.label, label_en: x.label_en || "", url: x.url })) });
    await budget(env, "log", 0, { q: q.replace(/\s+/g, " ").slice(0, 80), lang, summary: out.summary.slice(0, 400),
      schools: out.schools.filter((s) => s.text).map((s) => ({ school: s.school, text: s.text.slice(0, 200) })), at: new Date().toISOString() });
  } catch { /* the list is optional */ }
}

function parseEntries(raw) {
  const out = [];
  for (const part of String(raw || "").split(",").slice(0, 4)) {
    const [school, shard, entry] = part.split(":");
    const s = Number(shard);
    if (SCHOOLS.includes(school) && Number.isInteger(s) && s >= 1 && s <= 500 && ENTRY.test(entry || "")
        && !out.some((e) => e.school === school)) out.push({ school, shard: s, entry });
  }
  return out;
}

export function buildPrompt(question, lang, items) {
  const language = lang === "ur" ? "Urdu" : "English";
  const system = [
    `You summarise classical Arabic fiqh passages for ordinary readers. Write in ${language}.`,
    "Use ONLY the passages provided. Do not add rulings, evidence, scholars or opinions that are not in them.",
    "If a passage does not answer the question, say 'the passage shown does not answer this' for that madhhab.",
    "Keep each madhhab's position separate and keep its conditions. Never give a personal fatwa.",
    "Output exactly this format, plain text, no markdown:",
    "Summary: <2-3 short sentences: where the schools agree, where they differ, key condition>",
    ...items.map((i) => `${SCHOOL_NAMES[i.school]}: <one short line>`),
    ...items.map((i) => `Source ${SCHOOL_NAMES[i.school]}: <faithful ${language} translation of that madhhab's index question>`),
  ].join("\n");
  const user = `Question: ${question}\n\n` + items.map((i) =>
    `[${SCHOOL_NAMES[i.school]}] Book: ${i.book}. Index question: ${i.label}\n${i.text}`).join("\n\n");
  return { system, user };
}

export function parseOutput(text, items) {
  const clean = String(text || "").replace(/<think>[\s\S]*?<\/think>/g, "").replace(/[*#`]/g, "").trim();
  const lines = clean.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const summaryLine = lines.find((l) => /^(summary|خلاصہ)\s*[:：]/i.test(l));
  const summary = summaryLine ? summaryLine.replace(/^[^:：]+[:：]\s*/, "") : "";
  const schools = items.map((i) => {
    const l = lines.find((x) => x.toLowerCase().startsWith(SCHOOL_NAMES[i.school].toLowerCase()) || x.toLowerCase().startsWith(i.school));
    return { school: i.school, text: l ? l.replace(/^[^:：]+[:：]\s*/, "").slice(0, 400) : "" };
  });
  const labels = {};
  for (const i of items) {
    const l = lines.find((x) => x.toLowerCase().startsWith(("source " + SCHOOL_NAMES[i.school]).toLowerCase()) || x.toLowerCase().startsWith("source " + i.school));
    if (l) labels[i.school] = l.replace(/^[^:：]+[:：]\s*/, "").slice(0, 300);
  }
  return { summary: summary.slice(0, 700), schools, labels };
}

const usageOf = (res) => {
  const u = res && res.usage;
  if (!u) return null;
  return { in: u.prompt_tokens ?? u.input_tokens ?? 0, out: u.completion_tokens ?? u.output_tokens ?? 0 };
};
const textOf = (res) => (res && (res.response ?? res.choices?.[0]?.message?.content ?? res.output_text)) || "";

// GET /api/summary?q=…&lang=en|ur&e=hanafi:3:b1259_r251,shafii:1:b2766_r313
export async function handleSummary(url, env, net, cache = null, debug = false) {
  const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
  const lang = url.searchParams.get("lang") === "ur" ? "ur" : "en";
  const entries = parseEntries(url.searchParams.get("e"));
  if (q.length < 2 || !entries.length) return { status: 400, body: { error: "invalid_input" } };
  if (!env.AI) return { status: 503, body: { error: "unavailable" } };

  const key = cache ? new Request("https://fiqhreference.org/__summary/" + lang + "/" +
    encodeURIComponent(normalize(q).toLowerCase()) + "/" + entries.map((e) => `${e.school}:${e.shard}:${e.entry}`).join(",")) : null;
  if (cache) {
    const hit = await cache.match(key);
    if (hit) { const b = await hit.json(); await logToday(env, q, lang, b); return { status: 200, body: { ...b, cached: true } }; }
  }

  const items = [];
  for (const e of entries) {
    try {
      const p = await passage(net, e.school, e.shard, e.entry);
      items.push({ ...e, book: p.book, label: p.label, url: p.url, text: String(p.arabic).slice(0, MAX_PASSAGE) });
    } catch { /* skip unreadable entry */ }
  }
  if (!items.length) return { status: 502, body: { error: "no_passages" } };

  const r = await budget(env, "reserve", RESERVE);
  if (!r.ok) return { status: 429, body: { error: "daily_limit", message: "Today's free AI summaries are used up. The sources are below." } };

  const { system, user } = buildPrompt(q, lang, items);
  let res;
  try {
    res = await env.AI.run(MODEL, { messages: [{ role: "system", content: system }, { role: "user", content: user }],
      max_completion_tokens: 1200, temperature: 0.2, chat_template_kwargs: { enable_thinking: false } });
  } catch (err) {
    await budget(env, "adjust", -RESERVE);
    return { status: 502, body: { error: "ai_failed", ...(debug ? { debug: { stage: "run", message: String(err && err.message || err).slice(0, 400) } } : {}) } };
  }
  const u = usageOf(res);
  const actual = u ? neuronsFor(u.in, u.out) : RESERVE;
  await budget(env, "adjust", actual - RESERVE);

  const out = parseOutput(textOf(res), items);
  if (!out.summary) return { status: 502, body: { error: "ai_failed", ...(debug ? { debug: { stage: "parse", keys: Object.keys(res || {}), raw: JSON.stringify(res).slice(0, 1200) } } : {}) } };
  const { labels: _l, ...outPublic } = out;
  const body = {
    ...outPublic, label: "AI summary — check the sources below",
    sources: items.map((i) => ({ school: i.school, book: i.book, label: i.label, label_en: (out.labels || {})[i.school] || "", url: i.url, entry_id: i.entry, shard: i.shard })),
    model: MODEL, generated: new Date().toISOString(),
  };
  if (cache) await cache.put(key, new Response(JSON.stringify(body), { headers: { "Cache-Control": "public, max-age=86400" } }));
  await logToday(env, q, lang, body);
  return { status: 200, body };
}

// GET /api/translate?madhhab=&shard=&entry=&mode=brief|full&lang=en|ur
// Faithful AI translation of a passage (or its opening), cached 30 days, inside the same free daily budget.
export async function handleTranslate(url, env, net, cache = null) {
  const school = url.searchParams.get("madhhab"), shard = Number(url.searchParams.get("shard")), entry = url.searchParams.get("entry") || "";
  const mode = url.searchParams.get("mode") === "full" ? "full" : "brief";
  const lang = url.searchParams.get("lang") === "ur" ? "ur" : "en";
  if (!SCHOOLS.includes(school) || !Number.isInteger(shard) || shard < 1 || shard > 500 || !ENTRY.test(entry)) return { status: 400, body: { error: "invalid_input" } };
  if (!env.AI) return { status: 503, body: { error: "unavailable" } };
  const key = cache ? new Request(`https://fiqhreference.org/__translate/${lang}/${mode}/${school}/${shard}/${entry}`) : null;
  if (cache) { const hit = await cache.match(key); if (hit) return { status: 200, body: { ...(await hit.json()), cached: true } }; }
  let p;
  try { p = await passage(net, school, shard, entry); } catch { return { status: 502, body: { error: "no_passage" } }; }
  const full = String(p.arabic).replace(/\s+/g, " ").trim();
  const limit = mode === "full" ? 2000 : 600;
  let text = full.slice(0, limit);
  if (full.length > limit) { const cut = text.lastIndexOf(" "); if (cut > limit * 0.6) text = text.slice(0, cut); }
  const r = await budget(env, "reserve", mode === "full" ? 120 : 50);
  if (!r.ok) return { status: 429, body: { error: "daily_limit", message: "Today's free AI translations are used up." } };
  const language = lang === "ur" ? "Urdu" : "English";
  const system = [`Translate classical Arabic fiqh text into clear ${language}.`, "Translate faithfully and completely. Do not summarise, explain, add, or omit.",
    "Keep technical terms in brackets after the translation where helpful, e.g. wudu (ablution). Mark Quran verses and hadith with quotation marks.",
    "Output plain text only: first line 'Title: <translation of the index question>', then the translation."].join("\n");
  const user = `Index question: ${p.label}\n\nText:\n${text}`;
  let res;
  try {
    res = await env.AI.run(MODEL, { messages: [{ role: "system", content: system }, { role: "user", content: user }],
      max_completion_tokens: mode === "full" ? 1500 : 600, temperature: 0.1, chat_template_kwargs: { enable_thinking: false } });
  } catch { await budget(env, "adjust", mode === "full" ? -120 : -50); return { status: 502, body: { error: "ai_failed" } }; }
  const u = usageOf(res);
  await budget(env, "adjust", (u ? neuronsFor(u.in, u.out) : 0) - (mode === "full" ? 120 : 50) + (u ? 0 : (mode === "full" ? 120 : 50)));
  const raw = String(textOf(res)).replace(/<think>[\s\S]*?<\/think>/g, "").replace(/[*#`]/g, "").trim();
  if (!raw) return { status: 502, body: { error: "ai_failed" } };
  const m = /^title\s*[:：]\s*(.*)$/im.exec(raw);
  const body = { title: m ? m[1].trim().slice(0, 300) : "", translation: raw.replace(/^title\s*[:：].*$/im, "").trim().slice(0, 6000),
    partial: full.length > text.length, mode, lang, label: lang === "ur" ? "اردو ترجمہ (AI) — اصل عربی متن ہے" : "English translation (AI) — the Arabic is the original" };
  if (cache) await cache.put(key, new Response(JSON.stringify(body), { headers: { "Cache-Control": "public, max-age=2592000" } }));
  return { status: 200, body };
}
