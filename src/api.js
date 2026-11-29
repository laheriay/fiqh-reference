// Read-only JSON API for the website's Search page. Reuses the MCP tools'
// validation and engine, so the website and the AI connectors return identical data.
// GET /api/search?q=…&madhhab=all|hanafi|maliki|shafii|hanbali&start=1&count=4
// GET /api/passage?madhhab=…&shard=…&entry=b1887_r179

import { callTool } from "./tools.js";

const toInt = (v, d) => (v === null || v === "" ? d : (/^\d{1,4}$/.test(v) ? Number(v) : NaN));

export async function handleApi(url, net) {
  const p = url.searchParams;
  try {
    if (url.pathname === "/api/search") {
      const madhhab = p.get("madhhab") || "all";
      const args = {
        query: p.get("q") || "",
        start_shard: toInt(p.get("start"), 1),
        shard_count: toInt(p.get("count"), 4),
        limit: toInt(p.get("limit"), 12),
      };
      const out = madhhab === "all"
        ? await callTool("compare_madhhabs", args, net)
        : { query: args.query, results: { [madhhab]: await callTool("search_fiqh", { ...args, madhhab }, net) } };
      return { status: 200, body: out };
    }
    if (url.pathname === "/api/passage") {
      const out = await callTool("retrieve_arabic_passage", {
        madhhab: p.get("madhhab") || "",
        shard: toInt(p.get("shard"), NaN),
        entry_id: p.get("entry") || "",
      }, net);
      return { status: 200, body: out };
    }
    return { status: 404, body: { error: "not_found" } };
  } catch (err) {
    const code = err.code || "internal_error";
    const message = code === "internal_error" ? "Unexpected server error while reading sources" : err.message;
    return { status: code === "invalid_input" ? 400 : 502, body: { error: code, message } };
  }
}
