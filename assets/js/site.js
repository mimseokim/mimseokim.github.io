/* mimseokim.github.io — small progressive enhancements (pages work without JS) */
(function () {
  "use strict";

  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode etc. */ } }
  };

  /* ---------- theme toggle ---------- */
  var root = document.documentElement;
  var themeBtn = document.querySelector("[data-theme-toggle]");
  function currentTheme() {
    var t = root.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function paintBtn() { if (themeBtn) themeBtn.textContent = currentTheme() === "dark" ? "라이트" : "다크"; }
  if (themeBtn) {
    paintBtn();
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      store.set("theme", next);
      paintBtn();
    });
  }

  /* ---------- top bar hairline on scroll ---------- */
  var bar = document.querySelector(".topbar");
  if (bar) {
    var onScroll = function () { bar.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- D-day ---------- */
  document.querySelectorAll("[data-dday]").forEach(function (el) {
    var target = new Date(el.getAttribute("data-dday"));
    var end = el.getAttribute("data-dday-end") ? new Date(el.getAttribute("data-dday-end")) : null;
    var now = new Date();
    var out = el.querySelector("b") || el;
    if (end && now >= target && now <= end) { out.textContent = "여행 중"; return; }
    if (end && now > end) { out.textContent = "다녀옴"; return; }
    var startOf = function (d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
    var diff = Math.round((startOf(target) - startOf(now)) / 86400000);
    out.textContent = diff > 0 ? "D–" + diff : diff === 0 ? "D-Day" : "D+" + -diff;
  });

  /* ---------- mark today's chapter (Japan time) ---------- */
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

  /* ---------- filters (food list) ---------- */
  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    var buttons = group.querySelectorAll("[data-filter]");
    var list = group.nextElementSibling;
    if (!list) return;
    var items = list.querySelectorAll("[data-city]");
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        buttons.forEach(function (x) {
          var on = x === b;
          x.setAttribute("aria-pressed", on ? "true" : "false");
          x.setAttribute("aria-selected", on ? "true" : "false");
        });
        items.forEach(function (it) { it.hidden = !(f === "all" || it.getAttribute("data-city") === f); });
      });
    });
  });

  /* ---------- checklist persistence ---------- */
  var boxes = document.querySelectorAll(".checks input[type=checkbox][data-id]");
  var progress = document.querySelector("[data-progress] > i");
  var label = document.querySelector("[data-progress-label]");
  var ns = (document.body.getAttribute("data-page") || "page") + ":check:";
  function updateProgress() {
    if (!boxes.length) return;
    var done = 0;
    boxes.forEach(function (b) { if (b.checked) done++; });
    if (progress) progress.style.width = (done / boxes.length * 100) + "%";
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

  /* ---------- active section in nav + side index ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#'], .side a[href^='#']"));
  if (links.length && "IntersectionObserver" in window) {
    var ids = [];
    links.forEach(function (a) { var id = a.getAttribute("href").slice(1); if (ids.indexOf(id) < 0) ids.push(id); });
    var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var current = null;
      for (var i = 0; i < sections.length; i++) { if (visible[sections[i].id]) { current = sections[i].id; break; } }
      links.forEach(function (a) { a.classList.toggle("active", !!current && a.getAttribute("href") === "#" + current); });
    }, { rootMargin: "-64px 0px -55% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }
})();
