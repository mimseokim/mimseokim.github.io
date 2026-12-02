/* mimseokim.github.io — small progressive enhancements (page works without JS) */
(function () {
  "use strict";

  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode etc. */ } }
  };

  /* ---------- theme toggle ---------- */
  var root = document.documentElement;
  var saved = store.get("theme");
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  var themeBtn = document.querySelector("[data-theme-toggle]");
  function currentTheme() {
    var t = root.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function paintBtn() { if (themeBtn) themeBtn.textContent = currentTheme() === "dark" ? "☀" : "☾"; }
  if (themeBtn) {
    paintBtn();
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      store.set("theme", next);
      paintBtn();
    });
  }

  /* ---------- D-day ---------- */
  document.querySelectorAll("[data-dday]").forEach(function (el) {
    var target = new Date(el.getAttribute("data-dday"));
    var end = el.getAttribute("data-dday-end") ? new Date(el.getAttribute("data-dday-end")) : null;
    var now = new Date();
    var out = el.querySelector("b") || el;
    var dayMs = 86400000;
    if (end && now >= target && now <= end) { out.textContent = "여행 중 ✈"; return; }
    if (end && now > end) { out.textContent = "다녀왔어요"; return; }
    var startOf = function (d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
    var diff = Math.round((startOf(target) - startOf(now)) / dayMs);
    out.textContent = diff > 0 ? "D-" + diff : diff === 0 ? "D-DAY" : "D+" + -diff;
  });

  /* ---------- highlight today's day block (Japan time) ---------- */
  try {
    var jst = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    var todayEl = document.querySelector('[data-date="' + jst + '"]');
    if (todayEl) todayEl.classList.add("is-today");
  } catch (e) { /* old browsers */ }

  /* ---------- tabs ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (group) {
    var key = "tabs:" + group.getAttribute("data-tabs");
    var buttons = group.querySelectorAll("[role=tab]");
    function select(id, persist) {
      buttons.forEach(function (b) {
        var on = b.getAttribute("aria-controls") === id;
        b.setAttribute("aria-selected", on ? "true" : "false");
        var p = document.getElementById(b.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      if (persist) store.set(key, id);
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () { select(b.getAttribute("aria-controls"), true); });
    });
    var remembered = store.get(key);
    if (remembered && document.getElementById(remembered)) select(remembered, false);
  });

  /* ---------- checklist persistence ---------- */
  var boxes = document.querySelectorAll(".checklist input[type=checkbox][data-id]");
  var bar = document.querySelector("[data-progress] > i");
  var label = document.querySelector("[data-progress-label]");
  var ns = (document.body.getAttribute("data-page") || "page") + ":check:";
  function updateProgress() {
    if (!boxes.length) return;
    var done = 0;
    boxes.forEach(function (b) { if (b.checked) done++; });
    if (bar) bar.style.width = (done / boxes.length * 100) + "%";
    if (label) label.textContent = done + " / " + boxes.length;
  }
  boxes.forEach(function (b) {
    if (store.get(ns + b.getAttribute("data-id")) === "1") b.checked = true;
    b.addEventListener("change", function () {
      store.set(ns + b.getAttribute("data-id"), b.checked ? "1" : "0");
      updateProgress();
    });
  });
  updateProgress();

  /* ---------- active section in top nav ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var first = links.find(function (a) { return visible[a.getAttribute("href").slice(1)]; });
      links.forEach(function (a) { a.classList.toggle("active", a === first); });
      if (first && first.scrollIntoView && window.innerWidth < 700) {
        var nav = first.parentElement;
        nav.scrollTo({ left: first.offsetLeft - 16, behavior: "smooth" });
      }
    }, { rootMargin: "-56px 0px -60% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
})();
