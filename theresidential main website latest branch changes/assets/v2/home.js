/* The Residential Address — homepage v2.1 motion + interactions.
   GSAP 3 (ScrollTrigger, SplitText) + Lenis, all self-hosted in assets/v2/vendor. */
(function () {
  "use strict";

  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var motionOK = hasGsap && !mqReduce.matches;

  /* ---------- register plugins at load ---------- */
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  if (motionOK) root.classList.add("motion");

  /* ---------- tracking: GA4 + Meta Pixel (keeps WhatsAppClick) ---------- */
  function track(name, loc) {
    try {
      if (window.gtag) window.gtag("event", name, { button_location: loc || "", page_path: location.pathname });
      if (window.fbq && /whatsapp/.test(name)) {
        window.fbq("trackCustom", "WhatsAppClick", { offer: "residential_address", button_location: loc || name, page_path: location.pathname });
      }
    } catch (e) {}
  }
  window.track = track;
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-track]");
    if (a) track(a.getAttribute("data-track"), a.getAttribute("data-loc"));
  });

  /* ---------- smooth scroll (Lenis on the GSAP ticker, never autoRaf) ---------- */
  var lenis = null;
  if (motionOK && window.Lenis) {
    lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1.1, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  var hdrH = function () { return $("#hdr").offsetHeight; };
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href");
    if (id.length < 2) return;
    var target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    var y = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - hdrH()));
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: mqReduce.matches ? "auto" : "smooth" });
    history.replaceState(null, "", id);
  });

  /* ---------- header ---------- */
  var hdr = $("#hdr");
  var onScroll = function () { hdr.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- services dropdown ---------- */
  $$("[data-dd]").forEach(function (dd) {
    var btn = $(".dd__btn", dd), t;
    var set = function (open) { dd.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", function (e) { e.stopPropagation(); set(!dd.classList.contains("is-open")); });
    if (canHover) {
      dd.addEventListener("mouseenter", function () { clearTimeout(t); set(true); });
      dd.addEventListener("mouseleave", function () { t = setTimeout(function () { set(false); }, 140); });
    }
    document.addEventListener("click", function (e) { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); btn.focus(); } });
    dd.addEventListener("focusout", function (e) { if (!dd.contains(e.relatedTarget)) set(false); });
  });

  /* ---------- phone menu ---------- */
  var burger = $("#burger"), sheet = $("#sheet");
  $$(".sheet__nav a").forEach(function (a, i) { a.style.setProperty("--n", i); });
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
    if (lenis) { open ? lenis.stop() : lenis.start(); }
    if (open) {
      sheet.hidden = false; hdr.classList.add("is-scrolled");
      requestAnimationFrame(function () { sheet.classList.add("is-open"); });
    } else {
      sheet.classList.remove("is-open"); sheet.hidden = true; onScroll();
    }
  }
  burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  sheet.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setMenu(false); burger.focus(); }
  });
  window.matchMedia("(min-width: 1081px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });

  /* ---------- "what you receive": specimen follows the list ---------- */
  var receive = $(".receive");
  if (receive && "IntersectionObserver" in window) {
    var items = $$(".receive__item", receive), panels = $$("[data-spec-panel]", receive);
    var activate = function (i) {
      items.forEach(function (it) { it.classList.toggle("is-active", it.getAttribute("data-spec") === String(i)); });
      panels.forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-spec-panel") === String(i)); });
    };
    receive.classList.add("is-live"); activate(0);
    var spy = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) activate(x.target.getAttribute("data-spec")); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    items.forEach(function (it) { spy.observe(it); });
  }

  /* ---------- price card spotlight ---------- */
  if (canHover) $$("[data-spot]").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
      el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
    });
  });

  /* ---------- phone dock ---------- */
  var dock = $("#dock"), hero = $(".hero"), closer = $(".closer");
  if (dock && "IntersectionObserver" in window) {
    var past = false, atEnd = false, atPrice = false;
    var sync = function () {
      var on = past && !atEnd && !atPrice;
      dock.classList.toggle("is-on", on); dock.setAttribute("aria-hidden", String(!on)); $("a", dock).tabIndex = on ? 0 : -1;
    };
    new IntersectionObserver(function (e) { past = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; sync(); }).observe(hero);
    new IntersectionObserver(function (e) { atEnd = e[0].isIntersecting; sync(); }).observe(closer);
    new IntersectionObserver(function (e) { atPrice = e[0].isIntersecting; sync(); }, { rootMargin: "0px 0px -15% 0px" }).observe($(".price__card"));
  }

  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- ivory sections: a "graph paper" lens + warm light follow the cursor ---------- */
  if (canHover && !mqReduce.matches) {
    $$("main > section:not(.dark)").forEach(function (sec) {
      var fx = document.createElement("div");
      fx.className = "cursorfx"; fx.setAttribute("aria-hidden", "true");
      sec.insertBefore(fx, sec.firstChild);
      var st = { x: -999, y: -999 }, raf = 0;
      var paint = function () { raf = 0; fx.style.setProperty("--x", st.x + "px"); fx.style.setProperty("--y", st.y + "px"); };
      var qx = hasGsap ? gsap.quickTo(st, "x", { duration: 0.6, ease: "power3", onUpdate: paint }) : null;
      var qy = hasGsap ? gsap.quickTo(st, "y", { duration: 0.6, ease: "power3", onUpdate: paint }) : null;
      var first = true;
      sec.addEventListener("pointermove", function (e) {
        var r = sec.getBoundingClientRect(), x = e.clientX - r.left, yy = e.clientY - r.top;
        if (first || !qx) { st.x = x; st.y = yy; if (qx) { qx(x, x); qy(yy, yy); } paint(); first = false; }
        else { qx(x); qy(yy); }
      });
      sec.addEventListener("pointerenter", function () { sec.classList.add("is-hot"); });
      sec.addEventListener("pointerleave", function () { sec.classList.remove("is-hot"); first = true; });
    });

    /* comparison rows and service rows lean toward the cursor */
    $$(".ledger tbody tr, .more__list a, .faq summary").forEach(function (row) {
      row.addEventListener("pointermove", function (e) {
        var r = row.getBoundingClientRect();
        row.style.setProperty("--rx", ((e.clientX - r.left) / r.width * 100) + "%");
      });
    });
  }

  if (!motionOK) return; /* reduced motion or GSAP missing: static, fully readable page */

  var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  var started = false;
  var go = function () { if (!started) { started = true; initMotion(); } };
  fontsReady.then(go); setTimeout(go, 800);

  function initMotion() {
  var E = "expo.out";

  /* scroll progress hairline */
  gsap.to(".progress span", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  /* split headings into masked lines */
  function splitLines(el) {
    if (!window.SplitText) return [el];
    var s = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line", autoSplit: false });
    return s.lines;
  }

  /* ---- hero entrance (signature moment 1) ---- */
  var h1 = $(".hero .h1");
  var h1Lines = splitLines(h1);
  var docs = $$(".hero .doc");
  var heroTl = gsap.timeline({ defaults: { ease: E } });
  heroTl
    .set("[data-hero], .hero .doc", { visibility: "visible" })
    .from(".hero .glow", { autoAlpha: 0, scale: 0.6, duration: 2.2, stagger: 0.2, ease: "power2.out" }, 0)
    .from(".hero .kicker", { autoAlpha: 0, y: 12, duration: 0.8 }, 0.1)
    .from(h1Lines, { yPercent: 110, duration: 1.1, stagger: 0.09 }, 0.15)
    .from(".hero .lede", { autoAlpha: 0, y: 18, duration: 1 }, 0.5)
    .from(".hero__price", { autoAlpha: 0, y: 18, duration: 1 }, 0.6)
    .from(".hero__actions", { autoAlpha: 0, y: 18, duration: 1 }, 0.7)
    .from(docs.slice().reverse(), {
      autoAlpha: 0, y: 140, rotationX: -25, rotationZ: function (i) { return [8, -6, 4][i]; },
      transformOrigin: "50% 100%", duration: 1.5, stagger: 0.14
    }, 0.35)
    .from(".hero .facts li", { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.08 }, 0.95);

  /* idle float on the papers (desktop) + pointer tilt on the wrapper */
  var mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", function () {
    var floats = docs.map(function (d, i) {
      return gsap.to(d, { yPercent: i % 2 ? 1.6 : -1.6, duration: 3.4 + i * 0.6, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.4 + i * 0.3 });
    });

    /* scroll: copy drifts up and fades on its wrapper, stack parallaxes slower */
    var exit = gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.4 } });
    exit.fromTo(".hero__copy", { y: 0, autoAlpha: 1 }, { y: -80, autoAlpha: 0.2, ease: "none", immediateRender: false }, 0)
        .fromTo(".stack", { y: 0 }, { y: 60, ease: "none", immediateRender: false }, 0)
        .fromTo(".hero .glow--a", { yPercent: 0 }, { yPercent: 30, ease: "none", immediateRender: false }, 0);

    return function () { floats.forEach(function (f) { f.kill(); }); };
  });

  if (canHover) {
    var tilt = $(".stack__tilt"), stack = $(".stack");
    var rx = gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: "power3" });
    var ry = gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: "power3" });
    stack.addEventListener("pointermove", function (e) {
      var r = stack.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * 10); rx(-py * 8);
    });
    stack.addEventListener("pointerleave", function () { rx(0); ry(0); });

    /* magnetic primary CTAs */
    $$("[data-magnetic]").forEach(function (b) {
      var mx = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }), my = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.18); my((e.clientY - r.top - r.height / 2) * 0.28);
      });
      b.addEventListener("pointerleave", function () { mx(0); my(0); });
    });
  }

  /* ---- section headings: masked line reveals ---- */
  $$("main .sec .h2, .closer__title").forEach(function (h) {
    var lines = splitLines(h);
    gsap.from(lines, { yPercent: 110, duration: 1.1, ease: E, stagger: 0.08, scrollTrigger: { trigger: h, start: "top 85%", once: true } });
  });

  /* ---- quiet reveals ---- */
  $$("[data-reveal]").forEach(function (el) {
    var kids = el.matches(".split__head, .sec__head, .price__head") ? $$(":scope > :not(.h2)", el) : [el];
    gsap.from(kids, { autoAlpha: 0, y: 26, duration: 1, ease: E, stagger: 0.08, scrollTrigger: { trigger: el, start: "top 86%", once: true } });
  });

  /* ledger rows settle in one by one; our row lands last */
  gsap.from(".ledger tbody tr", { autoAlpha: 0, y: 18, duration: 0.9, ease: E, stagger: 0.1, scrollTrigger: { trigger: ".ledger", start: "top 80%", once: true } });


  /* guarantee stamp thump */
  gsap.from("[data-stamp]", { autoAlpha: 0, scale: 1.7, rotation: -24, duration: 0.7, ease: "back.out(2.2)", scrollTrigger: { trigger: ".guarantee", start: "top 80%", once: true } });

  /* steps: the rail draws with scroll on desktop, steps rise in */
  mm.add("(min-width: 901px)", function () {
    gsap.fromTo(".steps__rail span", { scaleX: 0 }, { scaleX: 1, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: "[data-steps]", start: "top 80%", end: "top 35%", scrub: 0.4 } });
  });
  gsap.from(".steps li", { autoAlpha: 0, y: 28, duration: 1, ease: E, stagger: 0.12, scrollTrigger: { trigger: "[data-steps]", start: "top 80%", once: true } });

  /* lists */
  gsap.from(".index li", { autoAlpha: 0, y: 14, duration: 0.8, ease: E, stagger: 0.05,
    scrollTrigger: { trigger: ".index", start: "top 85%", once: true } });
  gsap.from(".more__list li", { autoAlpha: 0, y: 14, duration: 0.8, ease: E, stagger: 0.06,
    scrollTrigger: { trigger: ".more__list", start: "top 88%", once: true } });

  /* navy section glows drift slowly and parallax with scroll */
  $$(".glow--drift").forEach(function (g, i) {
    gsap.to(g, { x: i % 2 ? -50 : 60, y: i % 2 ? 40 : -30, duration: 9 + i * 1.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.fromTo(g, { yPercent: -10 }, { yPercent: 14, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: g.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });

  /* closer glow breathes */
  gsap.fromTo(".closer .glow--c", { scale: 0.7, autoAlpha: 0.4 }, { scale: 1.1, autoAlpha: 1, ease: "none",
    scrollTrigger: { trigger: ".closer", start: "top bottom", end: "bottom bottom", scrub: 0.5 } });
  gsap.from(".closer .body, .closer__actions", { autoAlpha: 0, y: 20, duration: 1, ease: E, stagger: 0.1, scrollTrigger: { trigger: ".closer", start: "top 70%", once: true } });

  ScrollTrigger.refresh();
  }
})();
