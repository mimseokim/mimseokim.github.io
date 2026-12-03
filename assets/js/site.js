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
  function paintBtn() {
    if (!themeBtn) return;
    var dark = currentTheme() === "dark";
    themeBtn.textContent = dark ? "☀" : "☾";
    themeBtn.setAttribute("aria-label", dark ? "라이트 모드로 전환" : "다크 모드로 전환");
    themeBtn.title = dark ? "라이트 모드" : "다크 모드";
  }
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

  /* ---------- food list: area tabs, kind filter, show 6 then "more" ---------- */
  var food = document.querySelector("[data-food]");
  if (food) {
    var LIMIT = 6;
    var st = { tab: (food.querySelector("[data-food-tab]") || {}).getAttribute ? food.querySelector("[data-food-tab]").getAttribute("data-food-tab") : "", tag: "all" };
    var SLOT_TAB = { A: "namba", B: "namba", C: "kyoto", D: "kyoto", E: "umeda" };
    var render = function () {
      food.querySelectorAll("[data-food-tab]").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-food-tab") === st.tab ? "true" : "false"); });
      food.querySelectorAll("[data-food-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-food-panel") !== st.tab; });
      food.querySelectorAll("[data-food-tag]").forEach(function (b) {
        var v = b.getAttribute("data-food-tag"), panels = b.getAttribute("data-panels");
        b.hidden = v !== "all" && (" " + panels + " ").indexOf(" " + st.tab + " ") < 0;
        b.setAttribute("aria-pressed", v === st.tag ? "true" : "false");
      });
      var panel = food.querySelector('[data-food-panel="' + st.tab + '"]');
      if (!panel) return;
      panel.querySelectorAll("[data-food-group]").forEach(function (g) {
        var match = Array.prototype.filter.call(g.querySelectorAll(".dish"), function (it) {
          return st.tag === "all" || (" " + it.getAttribute("data-tags") + " ").indexOf(" " + st.tag + " ") >= 0;
        });
        var open = g.getAttribute("data-open") === "1";
        g.querySelectorAll(".dish").forEach(function (it) { it.hidden = true; });
        match.forEach(function (it, i) { it.hidden = !open && i >= LIMIT; });
        g.hidden = match.length === 0;
        var more = g.querySelector("[data-more]");
        if (more) {
          more.hidden = match.length <= LIMIT;
          more.textContent = open ? "접기" : "더 보기 (+" + (match.length - LIMIT) + ")";
        }
      });
    };
    var reset = function () { food.querySelectorAll("[data-food-group]").forEach(function (g) { g.removeAttribute("data-open"); }); };
    food.querySelectorAll("[data-food-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        st.tab = b.getAttribute("data-food-tab");
        var cur = food.querySelector('[data-food-tag="' + st.tag + '"]');
        if (cur && st.tag !== "all" && (" " + cur.getAttribute("data-panels") + " ").indexOf(" " + st.tab + " ") < 0) st.tag = "all";
        reset(); render();
      });
    });
    food.querySelectorAll("[data-food-tag]").forEach(function (b) {
      b.addEventListener("click", function () { st.tag = b.getAttribute("data-food-tag"); reset(); render(); });
    });
    food.querySelectorAll("[data-more]").forEach(function (b) {
      b.addEventListener("click", function () {
        var g = b.closest("[data-food-group]"), open = g.getAttribute("data-open") === "1";
        if (open) { g.removeAttribute("data-open"); } else { g.setAttribute("data-open", "1"); }
        render();
        if (open) g.scrollIntoView({ block: "start" });
      });
    });
    document.querySelectorAll("a[data-food-slot]").forEach(function (a) {
      a.addEventListener("click", function () { st.tab = SLOT_TAB[a.getAttribute("data-food-slot")] || st.tab; st.tag = "all"; reset(); render(); });
    });
    render();
  }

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
  /* The current section is the last one whose top has passed a line just below
     the sticky bar (scroll-padding-top is 72px, so a jumped-to section lands at 72px). */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#'], .side a[href^='#']"));
  var nav = document.querySelector(".nav");
  if (links.length) {
    var ids = [];
    links.forEach(function (a) { var id = a.getAttribute("href").slice(1); if (ids.indexOf(id) < 0) ids.push(id); });
    var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var lastId = null, ticking = false;
    var updateActive = function () {
      ticking = false;
      var line = 110, current = null, docTop = function (el) { return el.getBoundingClientRect().top; };
      var ordered = sections.slice().sort(function (a, b) { return docTop(a) - docTop(b); });
      ordered.forEach(function (s) { if (docTop(s) <= line) current = s.id; });
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && ordered.length) current = ordered[ordered.length - 1].id;
      if (current === lastId) return;
      lastId = current;
      links.forEach(function (a) {
        var on = !!current && a.getAttribute("href") === "#" + current;
        a.classList.toggle("active", on);
        if (on && nav && a.parentElement === nav && nav.scrollWidth > nav.clientWidth) {
          nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
        }
      });
    };
    var onScrollActive = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(updateActive); } };
    window.addEventListener("scroll", onScrollActive, { passive: true });
    window.addEventListener("resize", onScrollActive);
    window.addEventListener("hashchange", function () { setTimeout(updateActive, 50); });
    updateActive();
  }
})();
