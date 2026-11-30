// Lists reviewer-approved answers (from visitors' questions) on the Answers page. Text inserted with textContent.
(function () {
  var box = document.getElementById("reviewed");
  if (!box) return;
  fetch("/library/approved.json").then(function (r) { return r.ok ? r.json() : { items: [] }; }).then(function (d) {
    var items = (d && d.items) || [];
    if (!items.length) return;
    var ul = box.querySelector("ul");
    items.forEach(function (it) {
      if (!/^[a-z0-9-]+$/.test(it.slug || "")) return;
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = "/answers/q/" + it.slug; a.textContent = it.q; a.setAttribute("dir", "auto");
      li.appendChild(a); ul.appendChild(li);
    });
    box.hidden = false;
  }).catch(function () {});
})();
