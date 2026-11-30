// Worker entry point. Only the default handler and Durable Object classes may be exported from this module.
import { createNet } from "./net.js";
import { handleRpc, rpcError, VERSION, SERVER_INFO } from "./mcp.js";
import { handleApi } from "./api.js";
import { handleSummary, handleTranslate, todayList, questionQueue, AiBudget } from "./summary.js";
import { reviewApi, approvedList, approvedPage, approvedSitemap } from "./review.js";
export { AiBudget };

const MAX_BODY = 64 * 1024;
// Generous: Claude and ChatGPT traffic arrives from a few shared provider IPs, so a tight
// per-IP limit would block many legitimate users at once. Abuse is also capped by the
// Cloudflare WAF rule, edge caching and the per-host circuit breaker.
const RATE = { perMinute: 1200 };
let sharedNet = null;               // one per isolate, so caches survive between requests
const buckets = new Map();          // best-effort per-isolate rate limiting

function getNet(env) {
  if (!sharedNet) {
    const edgeCache = typeof caches !== "undefined" && caches.default ? caches.default : null;
    sharedNet = createNet({ edgeCache });
  }
  return sharedNet;
}

function rateLimited(ip, now = Date.now(), perMinute = RATE.perMinute) {
  if (!ip || ip === "api:") return false;
  const b = buckets.get(ip);
  if (!b || now - b.start > 60_000) { buckets.set(ip, { start: now, n: 1 }); if (buckets.size > 10_000) buckets.clear(); return false; }
  b.n++;
  return b.n > perMinute;
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, X-Review-Key",
};
const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...CORS, ...extra } });

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === "/health") return json({ ok: true, version: VERSION, paused: env.SERVICE_DISABLED === "true" });
    if (url.pathname === "/api/search" || url.pathname === "/api/passage") {
      if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405, { Allow: "GET" });
      // Website visitors have their own IPs, so a tighter limit is appropriate here.
      if (rateLimited("api:" + (request.headers.get("CF-Connecting-IP") || ""), Date.now(), 60)) {
        return json({ error: "rate_limited", message: "Too many searches; please wait a minute." }, 429, { "Retry-After": "60" });
      }
      if (env.SERVICE_DISABLED === "true") return json({ error: "service_paused", message: "Search is temporarily paused for maintenance." }, 503);
      const { status, body } = await handleApi(url, getNet(env));
      return json(body, status, status === 200 ? { "Cache-Control": "public, max-age=300" } : {});
    }
    if (url.pathname === "/.well-known/openai-apps-challenge") {
      // OpenAI plugin portal domain verification: the exact token as plain text (set OPENAI_APPS_CHALLENGE).
      const t = String(env.OPENAI_APPS_CHALLENGE || "").trim();
      if (!t) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });
      return new Response(t, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (url.pathname.startsWith("/api/review/")) {
      if (rateLimited("rev:" + (request.headers.get("CF-Connecting-IP") || ""), Date.now(), 120)) return json({ error: "rate_limited" }, 429);
      const { status, body } = await reviewApi(request, url, env);
      return json(body, status, { "Cache-Control": "no-store" });
    }
    if (url.pathname === "/library/approved.json") {
      return json(await approvedList(env), 200, { "Cache-Control": "public, max-age=300" });
    }
    if (url.pathname === "/library/sitemap.xml") {
      return new Response(await approvedSitemap(env), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    }
    const qm = /^\/answers\/q\/([a-z0-9-]{3,70})$/.exec(url.pathname);
    if (qm && request.method === "GET") {
      const html = await approvedPage(qm[1], env);
      if (html) return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" } });
    }
    if (url.pathname === "/library/questions.json") {
      // Public list of general-wording questions waiting to become verified library answers (no personal data).
      return json(await questionQueue(env), 200, { "Cache-Control": "public, max-age=300" });
    }
    if (url.pathname === "/api/today") {
      if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405, { Allow: "GET" });
      if (env.AI_SUMMARY_ENABLED !== "true") return json({ items: [] }, 200, { "Cache-Control": "public, max-age=60" });
      return json(await todayList(env), 200, { "Cache-Control": "public, max-age=60" });
    }
    if (url.pathname === "/api/translate") {
      if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405, { Allow: "GET" });
      if (env.AI_SUMMARY_ENABLED !== "true" || env.SERVICE_DISABLED === "true") return json({ error: "unavailable" }, 503);
      if (rateLimited("tr:" + (request.headers.get("CF-Connecting-IP") || ""), Date.now(), 30)) return json({ error: "rate_limited" }, 429, { "Retry-After": "60" });
      const edge = typeof caches !== "undefined" && caches.default ? caches.default : null;
      const { status, body } = await handleTranslate(url, env, getNet(env), edge);
      return json(body, status);
    }
    if (url.pathname === "/api/summary") {
      if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405, { Allow: "GET" });
      if (env.AI_SUMMARY_ENABLED !== "true" || env.SERVICE_DISABLED === "true") return json({ error: "unavailable" }, 503);
      if (rateLimited("sum:" + (request.headers.get("CF-Connecting-IP") || ""), Date.now(), 10)) {
        return json({ error: "rate_limited" }, 429, { "Retry-After": "60" });
      }
      const edge = typeof caches !== "undefined" && caches.default ? caches.default : null;
      const { status, body } = await handleSummary(url, env, getNet(env), edge);
      return json(body, status);
    }
    if (url.pathname !== "/mcp") {
      // Unknown website path: serve the site's 404 page when assets are bound.
      if (env.ASSETS && request.method === "GET") {
        const page = await env.ASSETS.fetch(new URL("/404.html", url));
        return new Response(page.body, { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
      return json({ error: "not_found" }, 404);
    }
    if (request.method !== "POST") return json({ error: "method_not_allowed", message: "Use POST for MCP requests" }, 405, { Allow: "POST, OPTIONS" });
    if (rateLimited(request.headers.get("CF-Connecting-IP"))) return json(rpcError(null, -32000, "Rate limit exceeded; please retry in a minute"), 429, { "Retry-After": "60" });
    const len = Number(request.headers.get("content-length") || 0);
    if (len > MAX_BODY) return json(rpcError(null, -32600, "Request too large"), 413);
    let text;
    try { text = await request.text(); } catch { return json(rpcError(null, -32700, "Unreadable body"), 400); }
    if (text.length > MAX_BODY) return json(rpcError(null, -32600, "Request too large"), 413);
    let msg;
    try { msg = JSON.parse(text); } catch { return json(rpcError(null, -32700, "Parse error"), 400); }
    if (Array.isArray(msg)) return json(rpcError(null, -32600, "JSON-RPC batching is not supported"), 400);
    const reply = await handleRpc(msg, { net: getNet(env), disabled: env.SERVICE_DISABLED === "true" });
    if (reply === null) return new Response(null, { status: 202, headers: CORS });
    return json(reply);
  },
};
