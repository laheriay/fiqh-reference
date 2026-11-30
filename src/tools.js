// MCP tool definitions. Descriptions state what each tool does only; answering
// rules live in the client skill (Anthropic rejects behavioural instructions
// inside tool descriptions).

import { SCHOOLS, SCHOOL_NAMES, InputError, search, searchSchools, passage, verify } from "./engine.js";
import { SourceError } from "./net.js";

const madhhab = { type: "string", enum: SCHOOLS, description: "hanafi, maliki, shafii or hanbali" };
const shard = { type: "integer", minimum: 1, maximum: 500, description: "Search index shard number returned by a search tool" };
const entryId = { type: "string", pattern: "^b[0-9]+_r[0-9]+$", maxLength: 40, description: "Encyclopaedia entry ID, e.g. b1887_r102" };
const query = { type: "string", minLength: 2, maxLength: 200, description: "Short Arabic search terms, e.g. لمس المرأة" };
const startShard = { type: "integer", minimum: 1, maximum: 500, default: 1, description: "First index shard to search (default 1)" };
const shardCount = { type: "integer", minimum: 1, maximum: 8, default: 1, description: "Number of consecutive shards to search (1-8, default 1)" };
const limit = { type: "integer", minimum: 1, maximum: 30, default: 8, description: "Maximum matches returned per madhhab (default 8)" };

const RO = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true };

export const TOOLS = [
  {
    name: "search_fiqh",
    title: "Search one madhhab encyclopaedia",
    description: "Searches the question index of one of the four Arabic fiqh encyclopaedias (Hanafi, Maliki, Shafi‘i, Hanbali) for entries whose Arabic labels contain all the given Arabic terms. Returns entry IDs, shard numbers, labels, book names and linked ketabonline.com page URLs, plus which index shards were covered. Index labels are finding aids, not rulings.",
    inputSchema: { type: "object", properties: { madhhab, query, start_shard: startShard, shard_count: shardCount, limit }, required: ["madhhab", "query"], additionalProperties: false },
    annotations: { title: "Search one madhhab encyclopaedia", ...RO },
  },
  {
    name: "compare_madhhabs",
    title: "Search several madhhabs in parallel",
    description: "Runs the same Arabic index search across several of the four encyclopaedias in parallel and returns the results separately per madhhab, including any per-madhhab retrieval error.",
    inputSchema: {
      type: "object",
      properties: {
        query,
        madhhabs: { type: "array", items: madhhab, minItems: 1, maxItems: 4, uniqueItems: true, description: "Defaults to all four" },
        start_shard: startShard, shard_count: shardCount, limit,
      },
      required: ["query"], additionalProperties: false,
    },
    annotations: { title: "Search several madhhabs in parallel", ...RO },
  },
  {
    name: "retrieve_arabic_passage",
    title: "Retrieve original Arabic passage",
    description: "Returns the full original Arabic text of one encyclopaedia entry with its book name, index label and linked ketabonline.com book page URL.",
    inputSchema: { type: "object", properties: { madhhab, shard, entry_id: entryId }, required: ["madhhab", "shard", "entry_id"], additionalProperties: false },
    annotations: { title: "Retrieve original Arabic passage", ...RO },
  },
  {
    name: "verify_quotation",
    title: "Verify Arabic quotation against book page",
    description: "Checks that an Arabic excerpt occurs exactly in an encyclopaedia entry and on the exact linked ketabonline.com book page (same book, reader part and page), allowing only layout whitespace differences. On success returns the printed volume and printed page from the reader, kept separate from the digital reader part and page index. Rejects altered, partial-word or mismatched quotations with a reason.",
    inputSchema: {
      type: "object",
      properties: { madhhab, shard, entry_id: entryId, quote: { type: "string", minLength: 12, maxLength: 2000, description: "Exact Arabic excerpt copied from the retrieved passage" } },
      required: ["madhhab", "shard", "entry_id", "quote"], additionalProperties: false,
    },
    annotations: { title: "Verify Arabic quotation against book page", ...RO },
  },
  {
    name: "check_source_availability",
    title: "Check source availability",
    description: "Reports whether each of the four encyclopaedia sites and the ketabonline.com book reader can currently be reached, with index sizes where available.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { title: "Check source availability", ...RO },
  },
];

// ---- minimal JSON-schema validation for our own schemas ----
function validate(schema, args) {
  if (args === undefined || args === null) args = {};
  if (typeof args !== "object" || Array.isArray(args)) throw new InputError("Arguments must be an object");
  const props = schema.properties || {};
  for (const k of Object.keys(args)) if (!(k in props)) throw new InputError(`Unknown argument: ${k}`);
  for (const k of schema.required || []) if (args[k] === undefined) throw new InputError(`Missing required argument: ${k}`);
  const out = {};
  for (const [k, p] of Object.entries(props)) {
    let v = args[k];
    if (v === undefined) { if (p.default !== undefined) out[k] = p.default; continue; }
    check(k, p, v);
    out[k] = v;
  }
  return out;
}
function check(k, p, v) {
  if (p.type === "string") {
    if (typeof v !== "string") throw new InputError(`${k} must be a string`);
    if (p.minLength && [...v].length < p.minLength) throw new InputError(`${k} is too short`);
    if (p.maxLength && [...v].length > p.maxLength) throw new InputError(`${k} must be at most ${p.maxLength} characters`);
    if (p.enum && !p.enum.includes(v)) throw new InputError(`${k} must be one of: ${p.enum.join(", ")}`);
    if (p.pattern && !new RegExp(p.pattern).test(v)) throw new InputError(`${k} has an invalid format`);
  } else if (p.type === "integer") {
    if (!Number.isInteger(v)) throw new InputError(`${k} must be an integer`);
    if (v < p.minimum || v > p.maximum) throw new InputError(`${k} must be between ${p.minimum} and ${p.maximum}`);
  } else if (p.type === "array") {
    if (!Array.isArray(v) || v.length < p.minItems || v.length > p.maxItems) throw new InputError(`${k} must be a list of ${p.minItems}-${p.maxItems} items`);
    if (p.uniqueItems && new Set(v).size !== v.length) throw new InputError(`${k} contains duplicates`);
    v.forEach((x) => check(k, p.items, x));
  }
}

const ENCYCLOPAEDIA = (s) => `https://${s}-fiqh-ar.pages.dev/`;

export async function callTool(name, rawArgs, net) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) throw new InputError(`Unknown tool: ${name}`);
  const a = validate(tool.inputSchema, rawArgs);
  const opts = { start: a.start_shard, count: a.shard_count, limit: a.limit };
  switch (name) {
    case "search_fiqh": {
      const r = await search(net, a.madhhab, a.query, opts);
      return { ...r, madhhab_name: SCHOOL_NAMES[a.madhhab], encyclopaedia_url: ENCYCLOPAEDIA(a.madhhab) };
    }
    case "compare_madhhabs": {
      const schools = a.madhhabs || SCHOOLS;
      // Keep one request within memory and time limits: at most 16 index shards in total.
      const perSchool = Math.max(1, Math.min(opts.count, Math.floor(16 / schools.length)));
      const capped = perSchool < opts.count;
      const results = await searchSchools(net, schools, a.query, { ...opts, count: perSchool });
      if (Object.values(results).every((r) => r.error)) {
        throw new SourceError(Object.entries(results).map(([s, r]) => `${s}: ${r.error}`).join("; "), "all_failed");
      }
      return { query: a.query, ...(capped ? { shard_count_capped_to: perSchool, note: `Searched ${perSchool} shard(s) per madhhab to stay within limits; continue with start_shard ${opts.start + perSchool}.` } : {}), results };
    }
    case "retrieve_arabic_passage": {
      const r = await passage(net, a.madhhab, a.shard, a.entry_id);
      return { ...r, madhhab_name: SCHOOL_NAMES[a.madhhab], encyclopaedia_url: ENCYCLOPAEDIA(a.madhhab), verification_status: "unverified_until_verify_quotation" };
    }
    case "verify_quotation": {
      const row = await passage(net, a.madhhab, a.shard, a.entry_id);
      const r = await verify(net, row, a.quote);
      return { ...r, madhhab_name: SCHOOL_NAMES[a.madhhab] };
    }
    case "check_source_availability": {
      const checks = await Promise.allSettled([
        ...SCHOOLS.map(async (s) => {
          const m = await net.json(`https://${s}-fiqh-ar.pages.dev/data/manifest.json`);
          return { source: s, reachable: true, index_shards: Array.isArray(m.search_index_paths) ? m.search_index_paths.length : null, entries: m.counts?.entries ?? null };
        }),
        net.text("https://ketabonline.com/ar/books/1887/read?part=1&page=25").then(() => ({ source: "ketabonline", reachable: true })),
      ]);
      const names = [...SCHOOLS, "ketabonline"];
      return { sources: checks.map((c, i) => c.status === "fulfilled" ? c.value : { source: names[i], reachable: false, error: c.reason.message }) };
    }
  }
}
