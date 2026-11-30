// Synthetic fixtures that mirror the real data shapes used by retrieve.py:
// data/manifest.json -> search_index_paths, texts_manifest_path
// search shard rows  -> { entry_id, label, book, url }
// texts manifest     -> { "<book>": [{ start, end, path }] }
// ketabonline page   -> <link rel=canonical>, pageInView:{...content:"<html>"}
// Arabic quotes are the four regression excerpts from the project brief.

export const CASES = {
  hanafi: { book: "1887", entry: "b1887_r102", part: 1, page: 25, vol: "1", printed: "25", title: "الدر المختار",
    quote: "(لا) ينقضه (مس ذكر) لكن يغسل يده ندبا (وامرأة) وأمرد،", label: "نواقض الوضوء: مس المرأة والذكر" },
  maliki: { book: "1885", entry: "b1885_r500", part: 1, page: 190, vol: "1", printed: "174", title: "الدر الثمين والمورد المعين",
    quote: "وكان اللامس قصد باللمس اللذة سواء وجدها أم لا أو وجد لذة قصدها أم لا", label: "نقض الوضوء بلمس المرأة بقصد اللذة" },
  shafii: { book: "2766", entry: "b2766_r300", part: 1, page: 173, vol: "1", printed: "179", title: "البيان في مذهب الإمام الشافعي",
    quote: "بأي عضو كان من أبدانهما لا حائل بينهما، انتقض وضوء اللامس منهما،", label: "انتقاض الوضوء بلمس المرأة الأجنبية" },
  hanbali: { book: "97024", entry: "b97024_r50", part: 1, page: 90, vol: "1", printed: "62", title: "الفوائد المنتخبات",
    quote: "(لمس ذكر أو أنثى الآخر لشهوة بلا حائل فيهما)", label: "من نواقض الوضوء لمس المرأة لشهوة" },
};

export const PRE = "قال رحمه الله: ";
export const POST = " وهذا هو المعتمد في المذهب.";

export const ketabUrl = (c, page = c.page) => `https://ketabonline.com/ar/books/${c.book}/read?part=${c.part}&page=${page}`;

export function ketabPage(c, { canonicalPage = c.page, canonicalPart = c.part, canonicalExtra = "", paragraphText = PRE + c.quote + POST, printed = c.printed, extraDuplicate = false } = {}) {
  const id = `p-${c.book}-${c.page}-3`;
  const marker = (pid, num) => `<a class="g-copy btn" data-id="${pid}" href="#${pid}" data-book-id="${c.book}" data-page-id="${c.page}" data-part-name="${c.vol}" data-number="${num}">نسخ</a>`;
  let content = `<p class="g-paragraph" id="p-${c.book}-${c.page}-1">مقدمة الباب<br>سطر ثان${marker(`p-${c.book}-${c.page}-1`, printed)}</p>` +
    `<p class="g-paragraph text-right" id="${id}">${paragraphText.replace("،", "&#1548;")}${marker(id, printed)}</p>`;
  if (extraDuplicate) {
    const id2 = `p-${c.book}-${c.page}-4`;
    content += `<p class="g-paragraph" id="${id2}">${paragraphText}${marker(id2, String(Number(printed) + 1))}</p>`;
  }
  const canonical = `https://ketabonline.com/ar/books/${c.book}/read?part=${canonicalPart}&page=${canonicalPage}${canonicalExtra}`.replace(/&/g, "&amp;");
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="canonical" href="${canonical}"><title>${c.title}</title></head>` +
    `<body><div id="app"></div><script>window.__NUXT__={state:{reader:{pageInView:{id:${c.page},number:${printed},content:${JSON.stringify(content)}}}}}</script></body></html>`;
}

export function buildSources(overrides = {}) {
  const map = {};
  for (const [school, c] of Object.entries(CASES)) {
    const base = `https://${school}-fiqh-ar.pages.dev/data`;
    map[`${base}/manifest.json`] = JSON.stringify({
      version: "fixture", has_arabic_text: true, counts: { entries: 3 },
      search_index_paths: ["data/search/search_index_001.json", "data/search/search_index_002.json"],
      texts_manifest_path: "data/texts/texts_manifest.json",
    });
    const pos = Number(c.entry.split("_r")[1]);
    map[`${base}/search/search_index_001.json`] = JSON.stringify([
      { entry_id: c.entry, label: c.label, book: c.title, url: ketabUrl(c), kitab_en: "Kitab al-Taharah (Purification)", bab_en: "The Chapter on Nullifiers of Ablution" },
      { entry_id: `b${c.book}_r${pos + 1}`, label: "باب المياه وأحكامها", book: c.title, url: ketabUrl(c, c.page + 1) },
      { entry_id: `b${c.book}_r${pos + 2}`, label: "لمس المصحف للمحدث وهو باب طويل في أحكام الطهارة", book: c.title, url: ketabUrl(c, c.page + 2) },
      { entry_id: "not-an-id", label: "لمس المرأة", book: c.title, url: ketabUrl(c) },
    ]);
    map[`${base}/search/search_index_002.json`] = JSON.stringify([
      { entry_id: `b${c.book}_r${pos + 900}`, label: "إذا لمس امرأة في الصلاة", book: c.title, url: ketabUrl(c, c.page + 50) },
    ]);
    map[`${base}/texts/texts_manifest.json`] = JSON.stringify({ [c.book]: [{ start: 1, end: 100000, path: `data/texts/${c.book}_001.json` }] });
    map[`${base}/texts/${c.book}_001.json`] = JSON.stringify({
      [c.entry]: PRE + c.quote + POST,
      [`b${c.book}_r${pos + 1}`]: "قصير",
      [`b${c.book}_r${pos + 2}`]: "ولا يجوز للمحدث مس المصحف حتى يتطهر طهارة كاملة.",
    });
    map[ketabUrl(c)] = ketabPage(c);
  }
  return Object.assign(map, overrides);
}

// fetch stub: serves the map, records calls, supports injected failures.
export function stubFetch(map, { failures = {}, delayMs = 0 } = {}) {
  const calls = [];
  const fn = async (url, init = {}) => {
    calls.push(url);
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    const f = failures[url];
    if (f === "throw") throw new TypeError("network down");
    if (typeof f === "number") return new Response("err", { status: f, headers: f >= 300 && f < 400 ? { Location: "https://evil.example/" } : {} });
    if (!(url in map)) return new Response("missing", { status: 404 });
    return new Response(map[url], { status: 200 });
  };
  fn.calls = calls;
  return fn;
}
