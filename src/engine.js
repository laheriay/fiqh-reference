// Port of skills/fiqh-reference/scripts/retrieve.py (v0.1.4) to a Worker-safe
// module. Behaviour is kept identical where possible; see test/parity.test.js.

import { SourceError } from "./net.js";
import { englishToArabic, hasLatin, hasArabic } from "./glossary.js";
import { URDU_GLOSSARY, URDU_STOP, ARABIC_STOP, hasUrduLetters } from "./urdu.js";

export const SCHOOLS = ["hanafi", "maliki", "shafii", "hanbali"];
export const SCHOOL_NAMES = { hanafi: "Hanafi", maliki: "Maliki", shafii: "Shafi‘i", hanbali: "Hanbali" };
const ENTRY = /^b(\d+)_r(\d+)$/;
const ASSET_PATH = /^data\/[\w/.-]+\.json$/;

export class InputError extends Error {
  constructor(message) { super(message); this.code = "invalid_input"; }
}

// Python str.isalnum() on Arabic text ≈ Unicode letters and numbers. Tatweel excluded.
const ALNUM = /[\p{L}\p{N}]/u;
const ALNUM_OR_MARK = /[\p{L}\p{N}\p{M}]/u;

export function normalize(value) {
  let out = "";
  for (const ch of value.normalize("NFC")) if (ch !== "ـ" && ALNUM.test(ch)) out += ch;
  return out;
}

// Search-only folding: hamza/alif forms, alif maqsura, and Urdu/Persian letter forms
// (ی ے ې→ي, ک→ك, ہ ھ ۀ→ه, ۃ→ة, ں→ن). Verification uses normalize(), never this.
const FOLD = { "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ی": "ي", "ے": "ي", "ې": "ي", "ک": "ك", "ہ": "ه", "ھ": "ه", "ۀ": "ه", "ۃ": "ة", "ں": "ن" };
export function searchKey(value) {
  return normalize(value).replace(/[أإآٱىیےېکہھۀۃں]/g, (c) => FOLD[c]);
}

export function quoteText(value) {
  // Collapse layout whitespace only. Letters, diacritics and punctuation retained.
  return value.split(/\s+/u).filter(Boolean).join(" ");
}

export function containsQuote(quote, text) {
  // Reject mid-word matches, including cut-off combining marks.
  if (!quote) return false;
  let i = text.indexOf(quote);
  while (i !== -1) {
    const before = i > 0 ? text[i - 1] : "";
    const after = text[i + quote.length] || "";
    if (!ALNUM_OR_MARK.test(before + after)) return true;
    i = text.indexOf(quote, i + 1);
  }
  return false;
}

function siteUrl(school, path) {
  if (!SCHOOLS.includes(school) || !ASSET_PATH.test(path) || path.includes("..")) {
    throw new SourceError("Unexpected encyclopaedia asset path", "bad_asset");
  }
  return `https://${school}-fiqh-ar.pages.dev/${path}`;
}

const data = (net, school, path) => net.json(siteUrl(school, path));
const manifest = (net, school) => data(net, school, "data/manifest.json");

function indexPaths(m) {
  const p = m && m.search_index_paths;
  if (!Array.isArray(p) || p.length === 0) throw new SourceError("Encyclopaedia manifest has no search index", "malformed");
  return p;
}

// ---- Whole-word Arabic matching (v0.2.1) ----
// v0.1.4 matched raw letter fragments, so "لمس" also hit "المستترة". Words now
// match whole label words, allowing common attached prefixes (و ف ب ك ل ال …)
// and pronoun/feminine endings (ه ها هم ة ات …). Search only; verification is unchanged.
const WORD_FOLD = { "ؤ": "ء", "ئ": "ء", "ة": "ه" };
const wordKey = (w) => searchKey(w).replace(/[ؤئة]/g, (c) => WORD_FOLD[c]);

// Urdu glossary and stopword lookups, normalised once at load time.
const URDU_MAP = new Map(), URDU_PHRASES = new Map(), URDU_CONTEXT = new Set();
for (const [keys, arabic, flags] of URDU_GLOSSARY) {
  for (const k of keys) {
    const nk = k.split(/\s+/).map(wordKey).join(" ");
    const target = nk.includes(" ") ? URDU_PHRASES : URDU_MAP;
    target.set(nk, [...new Set([...(target.get(nk) || []), ...arabic])]);
    if (flags && flags.context) URDU_CONTEXT.add(nk); else URDU_CONTEXT.delete(nk);
  }
}
const STOP_KEYS = new Set([...URDU_STOP, ...ARABIC_STOP].map(wordKey));

// Turns Arabic-script tokens (Arabic or Urdu) into search groups.
function arabicScriptGroups(tokens) {
  const keys = tokens.map(wordKey);
  const isUrdu = tokens.some(hasUrduLetters);
  const groups = [];
  for (let i = 0; i < tokens.length; ) {
    let done = false;
    for (const n of [4, 3, 2]) {
      const ph = keys.slice(i, i + n).join(" ");
      if (keys.length - i >= n && URDU_PHRASES.has(ph)) {
        groups.push({ alts: URDU_PHRASES.get(ph), glossary: true, context: URDU_CONTEXT.has(ph), typed: tokens.slice(i, i + n).join(" ") });
        i += n; done = true; break;
      }
    }
    if (done) continue;
    const k = keys[i], typed = tokens[i]; i++;
    if (!k || STOP_KEYS.has(k)) continue;
    const alts = URDU_MAP.get(k);
    // Apply an Urdu entry when the query is Urdu, or when the word is not itself Arabic (e.g. نماز، وضو).
    if (alts && (isUrdu || !alts.map(wordKey).includes(k))) groups.push({ alts, glossary: true, context: isUrdu && URDU_CONTEXT.has(k), typed });
    else groups.push({ alts: [typed], glossary: false, typed });
  }
  return { groups, isUrdu: isUrdu || groups.some((g) => g.glossary) };
}
const PREFIXES = ["وبال", "فبال", "وال", "فال", "بال", "كال", "لل", "ال", "وب", "ول", "فب", "فل", "و", "ف", "ب", "ك", "ل"];
const SUFFIXES = new Set(["", "ه", "ها", "هما", "هم", "هن", "ك", "كم", "ي", "نا", "ة", "ات", "ان", "ين", "ون", "ته", "تها", "يه", "ا"]);

export function labelWords(label) {
  return label.split(/[^\p{L}\p{M}\p{N}]+/u).map(wordKey).filter(Boolean);
}

function wordStems(word) {
  const out = new Set([word]);
  for (const p of PREFIXES) {
    if (word.startsWith(p) && word.length - p.length >= 2) {
      const rest = word.slice(p.length);
      out.add(rest);
      if (p.endsWith("ال") || p === "لل") out.add("ا" + rest); // المرأة ↔ امرأة
    }
  }
  return out;
}

function termForms(term) {
  const out = new Set([term]);
  if (term.startsWith("ال") && term.length >= 4) {
    out.add(term.slice(2));
    out.add("ا" + term.slice(2)); // المرأة ↔ امرأة
  }
  return out;
}

export function wordMatches(term, words) {
  const forms = termForms(term);
  return words.some((w) => {
    for (const stem of wordStems(w)) for (const f of forms) {
      if (stem.startsWith(f) && SUFFIXES.has(stem.slice(f.length))) return true;
    }
    return false;
  });
}

const opts_concurrency = (o) => (o && Number.isInteger(o.concurrency) ? o.concurrency : 2);
// Turns a typed query into Arabic search groups (no network). Used by search and the evaluation scripts.
export function parseQuery(query) {
  const rawTerms = query.split(/\s+/u).filter(Boolean);
  const arabicTokens = rawTerms.filter(hasArabic);
  const script = arabicScriptGroups(arabicTokens);
  const terms = script.groups.filter((g) => !g.glossary).map((g) => searchKey(g.typed)).filter(Boolean); // fragment fallback
  let display = script.groups.map((g) => (g.glossary ? g.alts : [g.typed]));
  let groups = script.groups.map((g) => g.alts.map(wordKey).filter(Boolean)).filter((a) => a.length);
  let context = script.groups.map((g) => Boolean(g.context));
  const literalIdx = script.groups.map((g, i) => (g.glossary ? -1 : i)).filter((i) => i >= 0);
  let english = null;
  if (hasLatin(query)) {
    english = englishToArabic(rawTerms.filter((t) => !hasArabic(t)).join(" "));
    groups = groups.concat(english.groups.map((alts) => alts.map(wordKey).filter(Boolean)));
    context = context.concat(english.context);
    display = display.concat(english.groups);
  }
  // Core concepts must all appear in a label; context concepts (prayer, woman, halal …) only rank.
  // A query made only of context words requires them all.
  if (!context.some((c) => !c)) context = context.map(() => false);
  const core = groups.filter((_, i) => !context[i]);
  const boost = groups.filter((_, i) => context[i]);
  return { rawTerms, arabicTokens, script, terms, display, groups, context, core, boost, literalIdx, english };
}

export async function search(net, school, query, { start = 1, count = 1, limit = 8 } = {}) {
  const { arabicTokens, script, terms, display, groups, context, core, boost, literalIdx, english } = parseQuery(query);
  if (!groups.length && !(english && english.englishWords.length)) {
    throw new InputError("Supply a searchable query: Arabic or Urdu words, or English fiqh terms such as 'wudu touching wife'");
  }
  const paths = indexPaths(await manifest(net, school));
  if (!(start >= 1 && start <= paths.length) || !(count >= 1 && count <= 8)) {
    throw new InputError(`Choose start_shard between 1 and ${paths.length} and shard_count between 1 and 8`);
  }
  const batch = paths.slice(start - 1, start - 1 + count);
  // Match tests, by priority. Shards are loaded a few at a time and scanned once,
  // so large index files are never all in memory together.
  const relaxedOn = script.isUrdu && literalIdx.length && literalIdx.length < script.groups.length;
  const keep = relaxedOn ? groups.filter((_, i) => !literalIdx.includes(i)) : [];
  const fragmentsOn = terms.length && !english && !script.isUrdu;
  const chapterRes = english && english.englishWords.length
    ? english.englishWords.map((w) => new RegExp("\\b" + w.replace(/[^a-z']/g, "").replace(/s$/, ""), "i")) : null;
  const found = { whole: new Map(), relaxed: new Map(), fragments: new Map(), chapters: new Map() };
  const scan = (rows, shard) => {
    for (const row of Array.isArray(rows) ? rows : []) {
      if (!row || typeof row.label !== "string" || !ENTRY.test(row.entry_id || "")) continue;
      const id = row.entry_id;
      let words = null;
      if (groups.length && !found.whole.has(id)) {
        words = labelWords(row.label);
        if (core.every((alts) => alts.some((t) => wordMatches(t, words)))) {
          const score = boost.filter((alts) => alts.some((t) => wordMatches(t, words))).length;
          found.whole.set(id, { shard, ...row, _score: score }); continue;
        }
      }
      if (found.whole.size) continue;                  // fallbacks only matter while nothing matches fully
      if (relaxedOn && !found.relaxed.has(id)) {
        words = words || labelWords(row.label);
        if (keep.every((alts) => alts.some((t) => wordMatches(t, words)))) found.relaxed.set(id, { shard, ...row });
      }
      if (fragmentsOn && !found.fragments.has(id)) {
        const key = searchKey(row.label);
        if (terms.every((t) => key.includes(t))) found.fragments.set(id, { shard, ...row });
      }
      if (chapterRes && !found.chapters.has(id)) {
        const text = `${row.kitab_en || ""} ${row.bab_en || ""}`;
        if (text.trim() !== "" && chapterRes.every((re) => re.test(text))) found.chapters.set(id, { shard, ...row });
      }
    }
  };
  const conc = Math.max(1, Math.min(4, opts_concurrency(arguments[3])));
  for (let i = 0; i < batch.length; i += conc) {
    const part = await Promise.all(batch.slice(i, i + conc).map((p) => data(net, school, p)));
    part.forEach((rows, j) => scan(rows, start + i + j));
  }
  let matchMode = "whole_words", results = found.whole, dropped = [];
  if (!results.size && relaxedOn && found.relaxed.size) { matchMode = "relaxed"; results = found.relaxed; dropped = literalIdx.map((i) => script.groups[i].typed); }
  else if (!results.size && fragmentsOn) { matchMode = "fragments"; results = found.fragments; }
  else if (!results.size && chapterRes) { matchMode = "english_chapters"; results = found.chapters; }
  const phrase = terms.join("");
  const ranked = [...results.values()].sort((a, b) => {
    const pa = searchKey(a.label).includes(phrase) ? 0 : 1;
    const pb = searchKey(b.label).includes(phrase) ? 0 : 1;
    return (b._score || 0) - (a._score || 0) || pa - pb || a.label.length - b.label.length;
  }).map(({ _score, ...row }) => row);
  const end = start + batch.length - 1;
  return {
    madhhab: school,
    total_shards: paths.length,
    searched_shards: [start, end],
    coverage_complete: start === 1 && end === paths.length,
    match_mode: matchMode,
    query_language: english ? (arabicTokens.length ? "mixed" : "english") : script.isUrdu ? "urdu" : "arabic",
    ...(english || script.isUrdu ? {
      searched_for_arabic: display,
      terms_not_recognised: [...(english ? english.unrecognised : []), ...(script.isUrdu ? script.groups.filter((g) => !g.glossary).map((g) => g.typed) : [])],
      ...(dropped.length ? { words_ignored_to_find_matches: dropped } : {}),
    } : {}),
    ...(english ? { english_terms_recognised: english.recognised, english_terms_not_recognised: english.unrecognised,
      ...(english.corrected.length ? { english_spelling_corrected: english.corrected } : {}) } : {}),
    ...(boost.length ? { ranking_only_terms: display.filter((_, i) => context[i]) } : {}),
    match_count: ranked.length,
    matches: ranked.slice(0, limit),
  };
}

export async function searchSchools(net, schools, query, opts) {
  const settled = await Promise.allSettled(schools.map((s) => search(net, s, query, { ...opts, concurrency: 1 })));
  const out = {};
  settled.forEach((r, i) => {
    const s = schools[i];
    if (r.status === "fulfilled") { out[s] = r.value; return; }
    // A school with fewer shards than start_shard has simply been searched completely.
    if (r.reason instanceof InputError && /start_shard/.test(r.reason.message) && opts && opts.start > 1) {
      out[s] = { madhhab: s, exhausted: true, coverage_complete: true, match_count: 0, matches: [] };
      return;
    }
    if (r.reason instanceof InputError) throw r.reason;
    out[s] = { madhhab: s, error: r.reason.message };
  });
  return out;
}

export async function passage(net, school, shard, entryId) {
  const m = ENTRY.exec(entryId || "");
  const paths = indexPaths(await manifest(net, school));
  if (!m || !(Number.isInteger(shard) && shard >= 1 && shard <= paths.length)) {
    throw new InputError(`Invalid entry_id (expected form b1887_r102) or shard (1-${paths.length})`);
  }
  const rows = await data(net, school, paths[shard - 1]);
  const matching = (Array.isArray(rows) ? rows : []).filter((r) => r && r.entry_id === entryId);
  if (!matching.length) throw new InputError("This entry is absent from the selected index shard; use the shard returned by search");
  if (new Set(matching.map((r) => r.url)).size !== 1) throw new SourceError("The selected entry has conflicting source URLs", "conflict");
  const [, book, position] = m;
  const mf = await manifest(net, school);
  const texts = await data(net, school, mf.texts_manifest_path);
  for (const chunk of (texts && texts[book]) || []) {
    if (chunk.start <= Number(position) && Number(position) <= chunk.end) {
      const arabic = (await data(net, school, chunk.path))[entryId];
      if (typeof arabic === "string" && normalize(arabic).length >= 12) {
        return { madhhab: school, ...matching[0], arabic };
      }
    }
  }
  throw new SourceError("No substantive Arabic text for this entry", "no_text");
}

// ---- Ketabonline page parsing (replaces Python HTMLParser) ----

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e) => {
    if (e[0] === "#") {
      const cp = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(cp) && cp <= 0x10ffff ? String.fromCodePoint(cp) : all;
    }
    return ENTITIES[e.toLowerCase()] ?? all;
  });
}

function parseAttrs(tag) {
  const attrs = {};
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  const body = tag.replace(/^<\s*[\w-]+/, "").replace(/\/?>$/, "");
  let m;
  while ((m = re.exec(body))) {
    const name = m[1].toLowerCase();
    if (!(name in attrs)) attrs[name] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return attrs;
}

export function canonicalLinks(html) {
  const head = html.split("</head>")[0];
  const urls = [];
  for (const m of head.matchAll(/<link\b[^>]*>/gi)) {
    const a = parseAttrs(m[0]);
    if (a.rel === "canonical") urls.push(a.href || "");
  }
  return urls;
}

// Find `pageInView:{ ... content:"..."` and return the decoded JSON string,
// scanning manually instead of a backtracking regex over a large payload.
export function pageContent(html) {
  const at = html.indexOf("pageInView:{");
  if (at === -1) return null;
  const window = html.slice(at + 12, at + 12 + 500 + 9);
  const rel = window.indexOf('content:"');
  if (rel === -1) return null;
  let i = at + 12 + rel + 8;               // index of opening quote
  let j = i + 1;
  while (j < html.length) {
    const c = html[j];
    if (c === "\\") { j += 2; continue; }
    if (c === '"') break;
    j++;
  }
  if (j >= html.length) return null;
  try { return JSON.parse(html.slice(i, j + 1)); } catch { return null; }
}

export function bookParagraphs(content) {
  const out = [];
  const re = /<p\b[^>]*>/gi;
  let m;
  while ((m = re.exec(content))) {
    const attrs = parseAttrs(m[0]);
    if (!(attrs.class || "").split(/\s+/).includes("g-paragraph")) continue;
    const close = content.indexOf("</p>", re.lastIndex);
    const inner = content.slice(re.lastIndex, close === -1 ? content.length : close);
    const markers = [];
    for (const a of inner.matchAll(/<a\b[^>]*>/gi)) {
      const aa = parseAttrs(a[0]);
      if ((aa.class || "").split(/\s+/).includes("g-copy")) markers.push(aa);
    }
    const text = decodeEntities(inner.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, ""));
    out.push({ id: attrs.id || null, text, markers });
    if (close !== -1) re.lastIndex = close + 4;
  }
  return out;
}

export async function verify(net, row, rawQuote, now = () => new Date()) {
  const quote = quoteText(rawQuote);
  if (normalize(quote).length < 12 || !containsQuote(quote, quoteText(row.arabic))) {
    throw new InputError("Quote must occur exactly (letters, diacritics and punctuation) in the encyclopaedia passage, and contain at least 12 letters");
  }
  const entry = ENTRY.exec(row.entry_id || "");
  if (!entry) throw new InputError("Invalid encyclopaedia entry");
  const book = entry[1];
  let link;
  try { link = new URL(row.url); } catch { throw new SourceError("Invalid or unsupported linked book page", "bad_link"); }
  const keys = [...link.searchParams.keys()];
  const part = link.searchParams.getAll("part");
  const page = link.searchParams.getAll("page");
  if (link.protocol !== "https:" || link.host !== "ketabonline.com" || link.pathname !== `/ar/books/${book}/read`
      || link.hash || keys.length !== 2 || new Set(keys).size !== 2 || part.length !== 1 || page.length !== 1
      || !/^[1-9][0-9]*$/.test(part[0]) || !/^[1-9][0-9]*$/.test(page[0])) {
    throw new SourceError("Invalid or unsupported linked book page", "bad_link");
  }
  const html = await net.text(row.url);
  const canon = canonicalLinks(html);
  if (canon.length !== 1) throw new SourceError("The reader did not identify a unique canonical book page", "identity");
  let actual;
  try { actual = new URL(canon[0]); } catch { throw new SourceError("The reader returned a different book, digital part or page", "identity"); }
  // v0.3 (owner-approved 30 Nov 2026): ketabonline numbers digital pages through the whole book, so the
  // reader may move a link to the volume that really holds that page (part=1&page=1050 → part=2&page=1050).
  // Same book and same running page number are still required; the corrected part is reported.
  const actualPart = actual.searchParams.getAll("part");
  if (actual.protocol !== link.protocol || actual.host !== link.host || actual.pathname !== link.pathname
      || actualPart.length !== 1 || !/^[1-9][0-9]*$/.test(actualPart[0])
      || JSON.stringify(actual.searchParams.getAll("page")) !== JSON.stringify(page)) {
    throw new SourceError("The reader returned a different book, digital part or page", "identity");
  }
  const content = pageContent(html);
  if (content === null) throw new SourceError("The cited page did not expose readable book text", "no_text");
  const anchorRe = new RegExp(`^p-${book}-${page[0]}-[0-9]+$`);
  const refs = new Map();
  for (const p of bookParagraphs(content)) {
    if (!p.id || !anchorRe.test(p.id)) continue;
    for (const mk of p.markers) {
      if (mk["data-id"] === p.id && mk.href === "#" + p.id && mk["data-book-id"] === book
          && mk["data-page-id"] === page[0] && containsQuote(quote, quoteText(p.text))) {
        const v = mk["data-part-name"] || null, n = mk["data-number"] || null;
        refs.set(`${v}|${n}`, [v, n]);
      }
    }
  }
  if (refs.size === 0) throw new SourceError("Quote does not occur exactly on the linked book page", "not_on_page");
  if (refs.size !== 1) throw new SourceError("The quote has ambiguous printed-page metadata", "ambiguous");
  const [[printedVolume, printedPage]] = refs.values();
  return {
    verified: true,
    madhhab: row.madhhab,
    book: row.book ?? null,
    entry_id: row.entry_id,
    quote,
    url: row.url,
    printed_volume: printedVolume,
    printed_page: printedPage,
    digital_part: Number(actualPart[0]),
    digital_page_index: Number(page[0]),
    ...(actualPart[0] !== part[0] ? { link_part_corrected: { listed: Number(part[0]), reader: Number(actualPart[0]) } } : {}),
    retrieved_at: now().toISOString(),
    method: "exact match after collapsing layout whitespace; letters, diacritics and punctuation must match",
  };
}
