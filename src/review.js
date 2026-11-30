// Human review of website AI summaries (owner-approved 30 Nov 2026).
// Reviewers use /review with the REVIEW_KEY secret (set by the owner in Cloudflare, never in code).
// Only approved summaries become permanent public pages under /answers/q/<slug>.
import { reviewOp } from "./summary.js";
import LIBRARY_DRAFTS from "./library_drafts.js";

const SN = { hanafi: "Hanafi", maliki: "Maliki", shafii: "Shafi‘i", hanbali: "Hanbali" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === "https:" && x.host === "ketabonline.com" ? x.href : null; } catch { return null; } };

function sameKey(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length < 12 || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export const authorised = (request, env) => sameKey(request.headers.get("X-Review-Key") || "", env.REVIEW_KEY || "");

export async function reviewApi(request, url, env) {
  if (!env.REVIEW_KEY) return { status: 503, body: { error: "review_not_set_up", message: "The owner has not set a REVIEW_KEY yet." } };
  if (!authorised(request, env)) return { status: 401, body: { error: "unauthorised", message: "Wrong review password." } };
  if (url.pathname === "/api/review/list" && request.method === "GET") {
    const status = ["pending", "approved", "rejected"].includes(url.searchParams.get("status")) ? url.searchParams.get("status") : "pending";
    const r = await reviewOp(env, "review-list", { status });
    if (status === "pending") {
      const known = new Set(((await reviewOp(env, "keys", {})).keys) || []);
      const fresh = LIBRARY_DRAFTS.filter((d) => !known.has(d.k));
      return { status: 200, body: { items: [...fresh, ...(r.items || [])] } };
    }
    return { status: 200, body: r };
  }
  if (url.pathname === "/api/review/decide" && request.method === "POST") {
    let d; try { d = await request.json(); } catch { return { status: 400, body: { error: "invalid_input" } }; }
    if (!d || !d.k || !["approve", "reject", "reopen"].includes(d.action)) return { status: 400, body: { error: "invalid_input" } };
    if (d.action === "approve" && !String(d.reviewer || "").trim()) return { status: 400, body: { error: "reviewer_required", message: "Please enter your name." } };
    const draft = LIBRARY_DRAFTS.find((x) => x.k === d.k);
    if (draft) await reviewOp(env, "review-seed", draft);
    return { status: 200, body: await reviewOp(env, "review-decide", d) };
  }
  return { status: 404, body: { error: "not_found" } };
}

const publicItem = (i) => ({ kind: i.kind || "ai", slug: i.slug, q: i.q, topic: i.topic, lang: i.lang, summary: i.summary, schools: i.schools,
  sources: (i.sources || []).map((s) => ({ school: s.school, book: s.book, label: s.label, label_en: s.label_en || "", url: safeUrl(s.url),
    ...(s.quote ? { quote: s.quote, translation: s.translation, context: s.context, printed_volume: s.printed_volume, printed_page: s.printed_page,
      digital_part: s.digital_part, digital_page_index: s.digital_page_index, verified_on: s.verified_on } : {}) })),
  reviewer: i.reviewer, reviewed_at: i.reviewed_at });

export async function approvedList(env) {
  const r = await reviewOp(env, "approved", {});
  return { items: (r.items || []).map(publicItem) };
}

export async function approvedPage(slug, env) {
  const { items } = await approvedList(env);
  const a = items.find((i) => i.slug === slug && i.kind === "library") || items.find((i) => i.slug === slug);
  if (!a) return null;
  const lib = a.kind === "library";
  const lines = (a.schools || []).map((s) => `<li><strong>${esc(SN[s.school] || s.school)}:</strong> ${esc(s.text)}${s.verified === false ? " <em>(not yet verified)</em>" : ""}</li>`).join("");
  const libSrc = (a.sources || []).map((s) => `<h3>${esc(SN[s.school] || s.school)}</h3><p class="ar" lang="ar" dir="rtl">${esc(s.quote)}</p>
<p><strong>Translation (AI-generated):</strong> ${esc(s.translation)}</p>${s.context ? `<p><strong>Context:</strong> ${esc(s.context)}</p>` : ""}
<p class="ref">${esc(s.book)} · ${s.printed_volume ? `printed vol. ${esc(s.printed_volume)}, ` : ""}${s.printed_page ? `p. ${esc(s.printed_page)}` : "printed page unavailable"} · digital part ${esc(s.digital_part)}, page ${esc(s.digital_page_index)}${s.url ? ` · <a href="${esc(s.url)}" target="_blank" rel="noopener">original page</a>` : ""} · checked ${esc(s.verified_on)}</p>`).join("");
  const src = (a.sources || []).map((s) => `<li><strong>${esc(SN[s.school] || s.school)}</strong> — ${esc(s.book)}<br><span class="ar" lang="ar" dir="rtl">${esc(s.label)}</span>${s.label_en ? `<br><em>English translation (AI): ${esc(s.label_en)}</em>` : ""}${s.url ? ` · <a href="${esc(s.url)}" target="_blank" rel="noopener">original page</a>` : ""}</li>`).join("");
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: a.q, acceptedAnswer: { "@type": "Answer", text: a.summary } }] }).replace(/</g, "\\u003c");
  const dir = a.lang === "ur" ? ' dir="rtl"' : "";
  return `<!doctype html><html lang="${a.lang === "ur" ? "ur" : "en"}"${dir}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(a.q)} · Fiqh Reference – South Africa</title><meta name="description" content="${esc(String(a.summary).slice(0, 155))}">
<link rel="canonical" href="https://fiqhreference.org/answers/q/${esc(a.slug)}"><link rel="stylesheet" href="/style.css"><link rel="icon" href="/favicon.png">
<script type="application/ld+json">${ld}</script></head><body>
<header><div class="bar"><a class="brand" href="/"><img src="/assets/icon-512.png" alt=""><span><b>Fiqh Reference – South Africa</b><small>Four Sunni Madhhabs</small></span></a><nav aria-label="Main"><a href="/">Home</a><a href="/search">Search</a><a href="/answers">Answers</a></nav></div></header>
<div class="testnote" role="note"><b>Fiqh Reference is in public testing</b> while we prepare it as a free plugin for ChatGPT and Claude.</div>
<main><p class="crumbs"><a href="/answers">Answers</a> › ${lib ? "Questions &amp; answers" : "Reviewed questions"}</p>
<h1 dir="auto">${esc(a.q)}</h1>
<p class="notice">${lib ? `Every madhhab line is backed by a quotation checked word for word against the original book page. Summary and translations written with AI, checked and approved by ${esc(a.reviewer)} on ${esc(a.reviewed_at)}.` : `AI summary, checked and approved by ${esc(a.reviewer)} on ${esc(a.reviewed_at)}.`} Research aid, not a fatwa — consult a qualified Mufti for personal rulings.</p>
<section class="answer-box"><h2>Summary</h2><p dir="auto">${esc(a.summary)}</p><h2>Each madhhab</h2><ul dir="auto">${lines}</ul></section>
${lib ? `<details class="sources"><summary>Show sources</summary>${libSrc}</details>` : `<details class="sources" open><summary>Sources the summary was written from</summary><ul>${src}</ul></details>`}
<p class="small"><a href="/search?q=${encodeURIComponent(a.q)}">Search this question for full passages</a> · <a href="/corrections">Report a correction</a></p></main>
<footer><div class="bar"><span>A free South African Islamic educational initiative</span><span class="foot-links"><a href="/privacy">Privacy</a><a href="/terms">Terms</a></span></div></footer></body></html>`;
}

export async function approvedSitemap(env) {
  const { items } = await approvedList(env);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    items.map((i) => `  <url><loc>https://fiqhreference.org/answers/q/${esc(i.slug)}</loc><lastmod>${esc(i.reviewed_at)}</lastmod></url>\n`).join("") + "</urlset>\n";
}
