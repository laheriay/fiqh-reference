// Fiqh Reference – website search (shared by all languages).
// Strings come from window.FR_T, set by each language's page.
// All source text is inserted with textContent; links are limited to ketabonline.com.
(function () {
  var T = window.FR_T || {};
  var NAMES = T.names || { hanafi: "Hanafi", maliki: "Maliki", shafii: "Shafi‘i", hanbali: "Hanbali" };
  var form = document.getElementById("sf"), q = document.getElementById("q"), m = document.getElementById("m");
  var st = document.getElementById("status"), out = document.getElementById("results");
  var ip = document.getElementById("interp"), mw = document.getElementById("morewrap"), more = document.getElementById("more");
  if (!form) return;
  var state = { q: "", m: "all", start: 1, count: 4 };
  var AR = /[؀-ۿ]/;

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (text != null) e.textContent = text;
    return e;
  }
  // Approved answer library (/answers/index.json). Empty until the owner approves answers.
  // Each item: { slug, title, keys: [["touch","wud"], ["مس","وضوء"]], summary, lines: [{ school, text, verified }] }
  var LIB = null, abox = document.createElement("div");
  abox.className = "answer-box"; abox.hidden = true;
  if (ip && ip.parentNode) ip.parentNode.insertBefore(abox, ip);
  function libLoad() {
    if (LIB) return Promise.resolve(LIB);
    var j = function (u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
    return Promise.all([j("/answers/index.json"), j("/library/approved.json")]).then(function (res) {
      LIB = Array.isArray(res[0]) ? res[0] : [];
      var ap = res[1] && Array.isArray(res[1].items) ? res[1].items : [];
      ap.forEach(function (a) {
        var words = String(a.q || "").toLowerCase().replace(/[?؟.,]/g, "").split(/\s+/).filter(function (w) { return w.length > 3; });
        if (!words.length) return;
        LIB.push({ slug: a.slug, href: "/answers/q/" + a.slug, title: a.q, keys: [words.slice(0, 4).map(function (w) { return w.slice(0, 5); })],
          summary: a.summary, lines: (a.schools || []).map(function (x) { return { school: x.school, text: x.text, verified: true }; }), reviewed: a.reviewer });
      });
      return LIB;
    });
  }
  function norm(x) { return String(x).toLowerCase().replace(/[\u064B-\u0652\u0670]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه"); }
  function findAnswer(query) {
    var nq = norm(query);
    for (var i = 0; i < LIB.length; i++) {
      var a = LIB[i];
      if (!a || !/^[a-z0-9-]+$/.test(a.slug || "") || !Array.isArray(a.keys)) continue;
      for (var j = 0; j < a.keys.length; j++) {
        var ks = a.keys[j];
        if (Array.isArray(ks) && ks.length && ks.every(function (k) { return nq.indexOf(norm(k)) >= 0; })) return a;
      }
    }
    return null;
  }
  var libHit = false;
  function showAnswer(query) {
    abox.textContent = ""; abox.hidden = true; libHit = false;
    return libLoad().then(function () {
      var a = findAnswer(query);
      if (!a) return;
      libHit = true;
      abox.appendChild(el("h2", null, a.title || ""));
      abox.appendChild(el("p", { "class": "ab-label" }, T.summary || "Summary"));
      abox.appendChild(el("p", null, a.summary || ""));
      var ul = el("ul");
      (a.lines || []).forEach(function (l) {
        var li = el("li"); li.appendChild(el("strong", null, (NAMES[l.school] || l.school) + ": "));
        li.appendChild(document.createTextNode(l.text + (l.verified ? "" : " (" + (T.notVerified || "not yet verified") + ")")));
        ul.appendChild(li);
      });
      abox.appendChild(ul);
      var link = el("a", { href: a.href || ("/answers/" + a.slug) }, T.fullAnswer || "Full answer with sources");
      abox.appendChild(link);
      abox.appendChild(el("p", { "class": "small" }, a.reviewed ? ("AI summary checked and approved by " + a.reviewed + ". Not a fatwa.") : (T.aiNote || "Summarised by AI from verified quotations. Not a fatwa.")));
      abox.hidden = false;
    });
  }

  // AI summary (free daily allowance only), shown when no verified library answer matches.
  var aibox = document.createElement("div");
  aibox.className = "answer-box ai-box"; aibox.hidden = true;
  if (ip && ip.parentNode) ip.parentNode.insertBefore(aibox, ip);
  var top = {};
  function aiSummary(query) {
    aibox.textContent = ""; aibox.hidden = true;
    var e = Object.keys(top).map(function (k) { return k + ":" + top[k].shard + ":" + top[k].entry_id; });
    if (!e.length || libHit) return;
    aibox.appendChild(el("p", { "class": "ab-label" }, T.aiLabel || "AI summary — check the sources below"));
    var wait = el("p", { "class": "small" }, T.aiWriting || "Writing a short summary from the passages found…");
    aibox.appendChild(wait); aibox.hidden = false;
    var lang = document.documentElement.lang === "ur" ? "ur" : "en";
    fetch("/api/summary?q=" + encodeURIComponent(query) + "&lang=" + lang + "&e=" + encodeURIComponent(e.join(",")))
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (state.q !== query) return;
        if (!x.ok || !x.d.summary) {
          if (x.d && x.d.error === "daily_limit") { wait.textContent = T.aiLimit || "Today's free AI summaries are used up. The sources are below."; }
          else { aibox.hidden = true; }
          return;
        }
        wait.remove();
        aibox.appendChild(el("p", null, x.d.summary));
        var ul = el("ul");
        (x.d.schools || []).forEach(function (sc) {
          if (!sc.text) return;
          var li = el("li"); li.appendChild(el("strong", null, (NAMES[sc.school] || sc.school) + ": "));
          li.appendChild(document.createTextNode(sc.text)); ul.appendChild(li);
        });
        aibox.appendChild(ul);
        aibox.appendChild(el("p", { "class": "small" }, T.aiNote2 || "Written by AI from the top passage found in each madhhab. It may contain mistakes — read the sources below. Not a fatwa."));
      })
      .catch(function () { aibox.hidden = true; });
  }

  function fmt(s, v) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return v[k] != null ? v[k] : ""; }); }
  function safeUrl(u) { return typeof u === "string" && u.indexOf("https://ketabonline.com/") === 0 ? u : null; }

  (T.examples || []).forEach(function (t) {
    var attrs = AR.test(t) ? { type: "button", "class": "chip", lang: T.exampleLang || "ar", dir: "rtl" } : { type: "button", "class": "chip" };
    var b = el("button", attrs, t);
    b.onclick = function () { q.value = t; run(true); };
    document.getElementById("chips").appendChild(b);
  });

  function addTrButton(box, school, shard, entry) {
    var holder = el("div", { "class": "tr-hold", dir: LANG === "ur" ? "rtl" : "ltr", lang: LANG });
    var b = el("button", { type: "button", "class": "tr-btn" }, T.trButton || "Translate to English");
    b.onclick = function () { b.disabled = true; translateInto(holder, school, shard, entry, "full", function (ok) { if (ok) b.remove(); else b.disabled = false; }); };
    holder.appendChild(b);
    box.parentNode.insertBefore(holder, box.nextSibling);
  }
  function showPassage(btn, box, school, shard, entry) {
    if (box.dataset.loaded) { box.hidden = !box.hidden; btn.textContent = box.hidden ? T.showPassage : T.hidePassage; return; }
    btn.disabled = true; btn.textContent = T.loading;
    fetch("/api/passage?madhhab=" + encodeURIComponent(school) + "&shard=" + encodeURIComponent(shard) + "&entry=" + encodeURIComponent(entry))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        btn.disabled = false;
        if (d.error) { box.textContent = d.message || T.passageError; box.className = "passage err"; }
        else { box.textContent = d.arabic; box.setAttribute("lang", "ar"); box.setAttribute("dir", "rtl"); box.className = "passage ar"; box.dataset.loaded = "1"; addTrButton(box, school, shard, entry); }
        box.hidden = false; btn.textContent = T.hidePassage;
      })
      .catch(function () { btn.disabled = false; btn.textContent = T.showPassage; box.textContent = T.networkError; box.hidden = false; });
  }

  // AI translation under Arabic proof (free daily allowance; cached 30 days).
  var LANG = document.documentElement.lang === "ur" ? "ur" : "en";
  function translateInto(target, school, shard, entry, mode, onDone) {
    var wrap = el("div", { "class": "tr" });
    var lab = el("p", { "class": "tr-label" }, T.trLoading || "Translating…");
    wrap.appendChild(lab); target.appendChild(wrap);
    fetch("/api/translate?madhhab=" + encodeURIComponent(school) + "&shard=" + encodeURIComponent(shard) + "&entry=" + encodeURIComponent(entry) + "&mode=" + mode + "&lang=" + LANG)
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (!x.ok || !x.d.translation) {
          if (x.d && x.d.error === "daily_limit") lab.textContent = T.trLimit || "Today's free translations are used up — the Arabic is shown above.";
          else wrap.remove();
          if (onDone) onDone(false); return;
        }
        lab.textContent = x.d.label;
        if (x.d.title) wrap.appendChild(el("p", { "class": "tr-title", dir: "auto" }, x.d.title));
        wrap.appendChild(el("p", { "class": "tr-text", dir: "auto" }, x.d.translation + (x.d.partial ? " …" : "")));
        if (onDone) onDone(true);
      })
      .catch(function () { wrap.remove(); if (onDone) onDone(false); });
  }

  // Brief answer without clicking: the top result in each madhhab shows the opening of its passage.
  function excerpt(t, n) {
    t = String(t || "").replace(/\s+/g, " ").trim();
    if (t.length <= n) return t;
    var cut = t.lastIndexOf(" ", n);
    return t.slice(0, cut > n * 0.6 ? cut : n) + " …";
  }
  function autoBrief(card, box, btn, school, shard, entry) {
    var brief = el("div", { "class": "brief" });
    brief.appendChild(el("p", { "class": "brief-label" }, T.briefLabel || "From the book:"));
    var txt = el("p", { "class": "ar", lang: "ar", dir: "rtl" }, T.loading || "…");
    brief.appendChild(txt);
    card.insertBefore(brief, card.querySelector(".acts"));
    fetch("/api/passage?madhhab=" + encodeURIComponent(school) + "&shard=" + encodeURIComponent(shard) + "&entry=" + encodeURIComponent(entry))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.error || !d.arabic) { brief.remove(); return; }
        txt.textContent = excerpt(d.arabic, 420);
        translateInto(brief, school, shard, entry, "brief");
        box.textContent = d.arabic; box.setAttribute("lang", "ar"); box.setAttribute("dir", "rtl");
        box.className = "passage ar"; box.dataset.loaded = "1"; btn.textContent = T.showPassage; addTrButton(box, school, shard, entry);
      })
      .catch(function () { brief.remove(); });
  }

  function interpret(data) {
    ip.textContent = "";
    var first = null;
    Object.keys(data.results || {}).forEach(function (s) {
      var r = data.results[s];
      if (!first && r && r.query_language && r.query_language !== "arabic") first = r;
    });
    if (!first) return;
    ip.appendChild(el("span", null, T.translatedTo + " "));
    var ctx = (first.ranking_only_terms || []).map(function (g) { return g.join("|"); });
    (first.searched_for_arabic || []).forEach(function (g, i) {
      if (i) ip.appendChild(el("span", null, " + "));
      var isCtx = ctx.indexOf(g.join("|")) >= 0;
      ip.appendChild(el("span", { "class": isCtx ? "ar-term ctx" : "ar-term", lang: "ar", dir: "rtl", title: isCtx ? (T.ctxTitle || "") : "" }, g.slice(0, 3).join(" / ")));
    });
    if (ctx.length && T.ctxNote) ip.appendChild(el("div", { "class": "cov" }, T.ctxNote));
    var fx = first.english_spelling_corrected || [];
    if (fx.length && T.corrected) ip.appendChild(el("div", { "class": "cov" }, fmt(T.corrected, { words: fx.map(function (f) { return f.typed + " → " + f.read_as; }).join(", ") })));
    var nr = first.terms_not_recognised || first.english_terms_not_recognised || [];
    if (nr.length) ip.appendChild(el("div", { "class": "cov" }, fmt(T.notRecognised, { words: nr.join("، ") })));
    if (first.words_ignored_to_find_matches && first.words_ignored_to_find_matches.length)
      ip.appendChild(el("div", { "class": "cov" }, fmt(T.ignored, { words: first.words_ignored_to_find_matches.join("، ") })));
  }

  function render(data, append) {
    if (!append) { out.textContent = ""; interpret(data); }
    var any = false, canMore = false;
    Object.keys(data.results || {}).forEach(function (s) {
      var r = data.results[s];
      var sec = document.getElementById("sch-" + s);
      if (!sec) {
        sec = el("section", { "class": "school", id: "sch-" + s });
        sec.appendChild(el("h2", null, NAMES[s] || s));
        sec.appendChild(el("div", { "class": "cov" }));
        out.appendChild(sec);
      }
      var cov = sec.querySelector(".cov");
      if (r.error) { cov.textContent = fmt(T.schoolError, { error: r.error }); cov.className = "cov err"; return; }
      if (r.exhausted) { cov.textContent = T.allSearched; return; }
      var a = r.searched_shards || [0, 0];
      var mode = r.match_mode === "fragments" ? T.modeFragments : r.match_mode === "english_chapters" ? T.modeChapters : r.match_mode === "relaxed" ? T.modeRelaxed : "";
      cov.textContent = fmt(T.coverage, { end: a[1], total: r.total_shards }) + (mode ? " · " + mode : "");
      if (a[1] < r.total_shards) canMore = true;
      var matches = r.matches || [];
      if (!matches.length && !sec.querySelector(".res") && !sec.querySelector(".none")) sec.appendChild(el("p", { "class": "none cov" }, T.noneYet));
      if (matches.length) { var n = sec.querySelector(".none"); if (n) n.remove(); }
      matches.forEach(function (x) {
        any = true;
        var card = el("div", { "class": "res" });
        card.appendChild(el("p", { "class": "ar", lang: "ar", dir: "rtl" }, x.label));
        card.appendChild(el("div", { "class": "meta", dir: "ltr" }, [x.book, x.kitab_en, x.bab_en].filter(Boolean).join(" · ")));
        var acts = el("div", { "class": "acts" });
        var btn = el("button", { type: "button" }, T.showPassage);
        var box = el("div", { "class": "passage" }); box.hidden = true;
        btn.onclick = function () { showPassage(btn, box, s, x.shard, x.entry_id); };
        acts.appendChild(btn);
        var u = safeUrl(x.url);
        if (u) acts.appendChild(el("a", { href: u, target: "_blank", rel: "noopener" }, T.openPage));
        card.appendChild(acts); card.appendChild(box);
        var firstInSchool = !sec.querySelector(".res");
        if (firstInSchool && !top[s]) top[s] = { shard: x.shard, entry_id: x.entry_id };
        sec.appendChild(card);
        if (firstInSchool) autoBrief(card, box, btn, s, x.shard, x.entry_id);
      });
    });
    mw.style.display = canMore ? "block" : "none";
    return any;
  }

  function run(fresh) {
    if (fresh) { state.q = q.value.trim(); state.m = m.value; state.start = 1; }
    if (!state.q) { st.textContent = T.typeFirst; return; }
    var libReady = fresh ? showAnswer(state.q) : null;
    if (fresh) { top = {}; aibox.hidden = true; }
    st.textContent = T.searching; st.className = "status"; more.disabled = true;
    var url = "/api/search?q=" + encodeURIComponent(state.q) + "&madhhab=" + state.m + "&start=" + state.start + "&count=" + state.count;
    fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      more.disabled = false;
      if (d.error) { st.textContent = d.message || T.failed; st.className = "status err"; if (fresh) { out.textContent = ""; ip.textContent = ""; } mw.style.display = "none"; return; }
      var any = render(d, !fresh);
      if (fresh && any) { var qq = state.q; (libReady || Promise.resolve()).then(function () { aiSummary(qq); }); }
      var shown = out.querySelectorAll(".res").length;
      st.textContent = shown ? fmt(shown === 1 ? T.oneResult : T.manyResults, { n: shown }) : (any ? "" : T.noneAtAll);
    }).catch(function () { more.disabled = false; st.textContent = T.networkError; st.className = "status err"; });
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); run(true); });
  more.addEventListener("click", function () { state.start += state.count; run(false); });
  var pre = new URLSearchParams(location.search);
  if (pre.get("q")) { q.value = pre.get("q").slice(0, 200); if (pre.get("m") && NAMES[pre.get("m")]) m.value = pre.get("m"); run(true); }
})();
