/* The Residential Address — homepage v2 interactions. No dependencies. */
(function () {
  "use strict";

  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- tracking: GA4 + Meta Pixel (keeps the existing WhatsAppClick event) ---------- */
  function track(name, loc) {
    try {
      if (window.gtag) window.gtag("event", name, { button_location: loc || "", page_path: location.pathname });
      if (window.fbq && /whatsapp/.test(name)) {
        window.fbq("trackCustom", "WhatsAppClick", { offer: "residential_address", button_location: loc || name, page_path: location.pathname });
      }
    } catch (e) { /* analytics must never break the page */ }
  }
  window.track = track;
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-track]");
    if (a) track(a.getAttribute("data-track"), a.getAttribute("data-loc"));
  });

  /* ---------- hero entrance ---------- */
  requestAnimationFrame(function () { requestAnimationFrame(function () { doc.classList.add("is-ready"); }); });

  /* ---------- header state ---------- */
  var hdr = $("#hdr");
  var onScroll = function () { hdr.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- services dropdown ---------- */
  $$("[data-dd]").forEach(function (dd) {
    var btn = $(".dd__btn", dd);
    var set = function (open) { dd.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", function (e) { e.stopPropagation(); set(!dd.classList.contains("is-open")); });
    if (window.matchMedia("(hover: hover)").matches) {
      var t;
      dd.addEventListener("mouseenter", function () { clearTimeout(t); set(true); });
      dd.addEventListener("mouseleave", function () { t = setTimeout(function () { set(false); }, 120); });
    }
    document.addEventListener("click", function (e) { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); btn.focus(); } });
    dd.addEventListener("focusout", function (e) { if (!dd.contains(e.relatedTarget)) set(false); });
  });

  /* ---------- phone menu sheet ---------- */
  var burger = $("#burger"), sheet = $("#sheet");
  $$(".sheet__nav a").forEach(function (a, i) { a.style.setProperty("--n", i); });
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
    if (open) {
      sheet.hidden = false;
      hdr.classList.add("is-scrolled");
      requestAnimationFrame(function () { sheet.classList.add("is-open"); });
    } else {
      sheet.classList.remove("is-open");
      sheet.hidden = true;
      onScroll();
    }
  }
  burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  sheet.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setMenu(false); burger.focus(); }
  });
  window.matchMedia("(min-width: 1081px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });
  window.addEventListener("hashchange", function () { if (!sheet.hidden) setMenu(false); });

  /* ---------- quiet reveals ---------- */
  var reveals = $$("[data-reveal], [data-stamp]");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- "what you receive": sticky specimen follows the list ---------- */
  var receive = $(".receive");
  if (receive && "IntersectionObserver" in window) {
    var items = $$(".receive__item", receive);
    var panels = $$("[data-spec-panel]", receive);
    var activate = function (i) {
      items.forEach(function (it) { it.classList.toggle("is-active", it.getAttribute("data-spec") === String(i)); });
      panels.forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-spec-panel") === String(i)); });
    };
    receive.classList.add("is-live");
    activate(0);
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) activate(en.target.getAttribute("data-spec")); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    items.forEach(function (it) { spy.observe(it); });
  }

  /* ---------- phone dock: visible after the hero, hidden at the closing CTA ---------- */
  var dock = $("#dock"), hero = $(".hero"), closer = $(".closer");
  if (dock && "IntersectionObserver" in window) {
    var past = false, atEnd = false;
    var sync = function () {
      var on = past && !atEnd;
      dock.classList.toggle("is-on", on);
      dock.setAttribute("aria-hidden", String(!on));
      $("a", dock).tabIndex = on ? 0 : -1;
    };
    new IntersectionObserver(function (e) { past = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; sync(); }).observe(hero);
    new IntersectionObserver(function (e) { atEnd = e[0].isIntersecting; sync(); }).observe(closer);
  }

  /* ---------- year ---------- */
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
