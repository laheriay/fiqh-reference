// Lists reviewer-approved answers on the Answers page: library answers grouped by topic, then reviewed AI
// summaries of visitors' questions. Text inserted with textContent.
(function () {
  var lib = document.getElementById("library-online"), rev = document.getElementById("reviewed");
  if (!lib && !rev) return;
  var ur = document.documentElement.lang === "ur";
  var TOPICS = [["taharah","Purification & wudu","طہارت و وضو"],["salah","Prayer","نماز"],["janazah","Funerals","جنازہ"],["sawm","Fasting","روزہ"],
    ["zakat","Zakat","زکوٰۃ"],["hajj","Hajj & qurbani","حج و قربانی"],["nikah","Marriage","نکاح"],["talaq","Divorce","طلاق"],["inheritance","Inheritance","میراث"],
    ["business","Trade & finance","تجارت و مالیات"],["food","Food","کھانا"],["oaths","Oaths & vows","قسم و نذر"],["dress","Dress & appearance","لباس و وضع قطع"],
    ["recreation","Recreation","تفریح"],["crimes","Crimes & penalties","جرائم"],["judiciary","Courts & testimony","قضا و گواہی"],["jihad","Jihad & treaties","جہاد"],["conduct","Conduct","اخلاق و معاشرت"]];
  function link(it) {
    var li = document.createElement("li"), a = document.createElement("a");
    a.href = "/answers/q/" + it.slug; a.textContent = it.q; a.setAttribute("dir", "auto"); li.appendChild(a); return li;
  }
  fetch("/library/approved.json").then(function (r) { return r.ok ? r.json() : { items: [] }; }).then(function (d) {
    var items = ((d && d.items) || []).filter(function (it) { return /^[a-z0-9-]+$/.test(it.slug || ""); });
    var libs = items.filter(function (i) { return i.kind === "library"; }), ais = items.filter(function (i) { return i.kind !== "library"; });
    if (lib && libs.length) {
      TOPICS.forEach(function (t) {
        var group = libs.filter(function (i) { return i.topic === t[0]; });
        if (!group.length) return;
        var h = document.createElement("h2"); h.textContent = ur ? t[2] : t[1]; lib.appendChild(h);
        var ul = document.createElement("ul"); ul.className = "qlist"; group.forEach(function (i) { ul.appendChild(link(i)); }); lib.appendChild(ul);
      });
      lib.hidden = false;
      var wait = document.getElementById("library-wait"); if (wait) wait.hidden = true;
    }
    if (rev && ais.length) { var ul2 = rev.querySelector("ul"); ais.forEach(function (i) { ul2.appendChild(link(i)); }); rev.hidden = false; }
  }).catch(function () {});
})();
