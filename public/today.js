// "Questions asked today": recent searches made only of general fiqh words, with their AI summary.
// All text is inserted with textContent.
(function () {
  var box = document.getElementById("today");
  if (!box) return;
  var list = box.querySelector("ul"), T = box.dataset;
  var NAMES = { hanafi: T.hanafi || "Hanafi", maliki: T.maliki || "Maliki", shafii: T.shafii || "Shafi‘i", hanbali: T.hanbali || "Hanbali" };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  fetch("/api/today").then(function (r) { return r.ok ? r.json() : { items: [] }; }).then(function (d) {
    var items = (d && Array.isArray(d.items)) ? d.items.slice(0, 10) : [];
    if (!items.length) return;
    items.forEach(function (it) {
      var li = el("li", "tq");
      var a = el("a", "tq-q", it.q);
      a.href = (document.documentElement.lang === "ur" ? "/ur/search" : "/search") + "?q=" + encodeURIComponent(it.q);
      a.setAttribute("dir", "auto");
      li.appendChild(a);
      var det = el("details");
      det.appendChild(el("summary", null, T.show || "Summary"));
      det.appendChild(el("p", null, it.summary || ""));
      var ul = el("ul");
      (it.schools || []).forEach(function (s) {
        var x = el("li"); x.appendChild(el("strong", null, (NAMES[s.school] || s.school) + ": ")); x.appendChild(document.createTextNode(s.text)); ul.appendChild(x);
      });
      det.appendChild(ul);
      li.appendChild(det);
      list.appendChild(li);
    });
    box.hidden = false;
  }).catch(function () {});
})();
