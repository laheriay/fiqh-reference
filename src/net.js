// Source access layer: allowlist, timeouts, bounded TTL caches, request
// de-duplication, one safe retry and a per-host circuit breaker.
// Only public source assets are cached. User queries are never stored.

export const ALLOWED_HOSTS = new Set([
  "hanafi-fiqh-ar.pages.dev",
  "maliki-fiqh-ar.pages.dev",
  "shafii-fiqh-ar.pages.dev",
  "hanbali-fiqh-ar.pages.dev",
  "ketabonline.com",
]);

export const DEFAULT_LIMITS = {
  maxBytes: 25_000_000,     // same ceiling as retrieve.py
  timeoutMs: 15_000,
  ttlMs: 900_000,           // 15 minutes, now enforced in memory AND edge cache
  memEntries: 48,
  memBytes: 24_000_000,     // parsed objects are ~3x text size; keep well under the 128 MB isolate limit
  memMaxEntryText: 400_000, // large index shards are not held in memory; the edge cache keeps them close
  breakerThreshold: 5,
  breakerWindowMs: 60_000,
  breakerCooldownMs: 30_000,
  retryDelayMs: 300,
};

export class SourceError extends Error {
  constructor(message, code = "source_error") {
    super(message);
    this.code = code;
  }
}

export function checkSourceUrl(url) {
  let u;
  try { u = new URL(url); } catch { throw new SourceError("Malformed source URL", "disallowed_source"); }
  if (u.protocol !== "https:" || !ALLOWED_HOSTS.has(u.hostname) || u.port || u.username || u.password) {
    throw new SourceError("Source URL is outside the approved source list", "disallowed_source");
  }
  return u;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function createNet({ fetchImpl = (...a) => fetch(...a), now = () => Date.now(), edgeCache = null, limits = {} } = {}) {
  const L = { ...DEFAULT_LIMITS, ...limits };
  const mem = new Map();          // url -> { t, size, value }  (insertion order = LRU order)
  let memBytes = 0;
  const inflight = new Map();     // url:kind -> Promise
  const breaker = new Map();      // host -> { fails, first, openUntil }
  const stats = { network: 0, memHits: 0, edgeHits: 0 };

  function memGet(key) {
    const e = mem.get(key);
    if (!e) return undefined;
    if (now() - e.t > L.ttlMs) { mem.delete(key); memBytes -= e.size; return undefined; }
    mem.delete(key); mem.set(key, e);
    stats.memHits++;
    return e.value;
  }

  function memSet(key, value, size) {
    if (size > L.memBytes) return;
    const old = mem.get(key);
    if (old) { mem.delete(key); memBytes -= old.size; }
    mem.set(key, { t: now(), size, value });
    memBytes += size;
    while (mem.size > L.memEntries || memBytes > L.memBytes) {
      const [k, e] = mem.entries().next().value;
      mem.delete(k); memBytes -= e.size;
    }
  }

  function noteFailure(host) {
    const t = now();
    let b = breaker.get(host);
    if (!b || t - b.first > L.breakerWindowMs) b = { fails: 0, first: t, openUntil: 0 };
    b.fails++;
    if (b.fails >= L.breakerThreshold) b.openUntil = t + L.breakerCooldownMs;
    breaker.set(host, b);
  }

  async function fetchOnce(url) {
    const res = await fetchImpl(url, {
      redirect: "manual",
      headers: { "User-Agent": "FiqhReferenceSA/0.2 (read-only educational research)", Accept: "*/*" },
      signal: AbortSignal.timeout(L.timeoutMs),
    });
    if (res.status >= 300 && res.status < 400) throw new SourceError("Source redirected away from the requested URL", "redirect");
    if (res.status !== 200) {
      const err = new SourceError(`Source returned HTTP ${res.status}`, "http_status");
      err.retryable = res.status >= 500 || res.status === 429;
      throw err;
    }
    const declared = Number(res.headers.get("content-length") || 0);
    if (declared > L.maxBytes) throw new SourceError("Source file exceeds the retrieval limit", "too_large");
    const buf = await res.arrayBuffer();
    if (buf.byteLength > L.maxBytes) throw new SourceError("Source file exceeds the retrieval limit", "too_large");
    return new TextDecoder("utf-8").decode(buf);
  }

  async function rawText(url) {
    const u = checkSourceUrl(url);
    const b = breaker.get(u.hostname);
    if (b && b.openUntil > now()) {
      throw new SourceError(`${u.hostname} is temporarily paused after repeated failures; retry in about 30 seconds`, "circuit_open");
    }
    if (edgeCache) {
      try {
        const hit = await edgeCache.match(url);
        if (hit) { stats.edgeHits++; return await hit.text(); }
      } catch { /* cache is best effort */ }
    }
    let text;
    for (let attempt = 0; ; attempt++) {
      try {
        stats.network++;
        text = await fetchOnce(url);
        break;
      } catch (err) {
        const retryable = err.retryable || err.name === "TimeoutError" || err.name === "TypeError";
        if (attempt === 0 && retryable && err.code !== "redirect") { await sleep(L.retryDelayMs); continue; }
        if (err.code !== "too_large" && err.code !== "redirect") noteFailure(u.hostname);
        if (err instanceof SourceError) throw err;
        throw new SourceError(err.name === "TimeoutError" ? "Source request timed out" : "Source could not be reached", "unreachable");
      }
    }
    breaker.delete(u.hostname);
    if (edgeCache) {
      try {
        await edgeCache.put(url, new Response(text, {
          headers: { "Cache-Control": `public, max-age=${Math.floor(L.ttlMs / 1000)}`, "Content-Type": "text/plain; charset=utf-8" },
        }));
      } catch { /* best effort */ }
    }
    return text;
  }

  function cached(kind, url, transform) {
    const key = `${kind}:${url}`;
    const hit = memGet(key);
    if (hit !== undefined) return Promise.resolve(hit);
    if (inflight.has(key)) return inflight.get(key);
    const p = rawText(url).then((text) => {
      const value = transform(text);
      if (text.length <= L.memMaxEntryText) memSet(key, value, text.length * 3);
      return value;
    }).finally(() => inflight.delete(key));
    inflight.set(key, p);
    return p;
  }

  return {
    json: (url) => cached("json", url, (t) => {
      try { return JSON.parse(t); } catch { throw new SourceError("Source returned malformed JSON", "malformed"); }
    }),
    text: (url) => cached("text", url, (t) => t),
    stats,
    _mem: mem,
  };
}
