/* The Residential Address — homepage v2.3
   Interactions + motion. GSAP 3 (ScrollTrigger, SplitText) + Lenis, self-hosted in assets/v2/vendor.
   Order of play: [logo intro, once per visit] -> hero entrance -> scroll-driven moments. */
(function () {
  "use strict";

  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var motionOK = hasGsap && !mqReduce.matches;
  var hdr = $("#hdr");

  /* ---------- register plugins at load ---------- */
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  if (motionOK) root.classList.add("motion");
  else root.classList.remove("intro-on", "motion"); /* no motion: no intro, page shows immediately */
  window.__traIntro = true;              /* tell the head failsafe we're in charge */

  /* =================================================================
     INTERACTIONS (work with or without motion)
     ================================================================= */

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

  /* ---------- smooth scroll (Lenis on the GSAP ticker, never autoRaf) ---------- */
  var lenis = null;
  if (motionOK && window.Lenis) {
    lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1.1, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* one delegated click handler: tracking + in-page links */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-track]");
    if (t) track(t.getAttribute("data-track"), t.getAttribute("data-loc"));

    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href");
    var target = id.length > 1 && document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    var section = target.closest("section") || target;
    /* land the section's top exactly under the header */
    var y = Math.max(0, Math.round(section.getBoundingClientRect().top + window.scrollY - hdr.offsetHeight));
    var focusIt = function () {
      if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
      section.focus({ preventScroll: true });
    };
    if (lenis) lenis.scrollTo(y, { duration: 1.1, onComplete: focusIt });
    else { window.scrollTo({ top: y, behavior: mqReduce.matches ? "auto" : "smooth" }); focusIt(); }
    history.replaceState(null, "", id);
  });

  /* ---------- header background (only touches the DOM when the state changes) ---------- */
  var scrolled = null;
  var onScroll = function () {
    var s = window.scrollY > 8;
    if (s !== scrolled) { scrolled = s; hdr.classList.toggle("is-scrolled", s); }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- nav: mark the section you're in ---------- */
  if ("IntersectionObserver" in window) {
    var spyLinks = $$(".nav__link[data-spy]");
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        spyLinks.forEach(function (l) {
          if (l.getAttribute("data-spy") === en.target.id) l.setAttribute("aria-current", "true");
          else l.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    $$("main > section[id]").forEach(function (s) { spy.observe(s); });
  }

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
      sheet.classList.remove("is-open"); sheet.hidden = true; scrolled = null; onScroll();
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
    var items = $$(".receive__item", receive), panels = $$("[data-spec-panel]", receive), current = null;
    var activate = function (i) {
      if (i === current) return; current = i;
      items.forEach(function (it) { it.classList.toggle("is-active", it.getAttribute("data-spec") === i); });
      panels.forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-spec-panel") === i); });
    };
    receive.classList.add("is-live"); activate("0");
    var specSpy = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) activate(x.target.getAttribute("data-spec")); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    items.forEach(function (it) { specSpy.observe(it); });
  }

  /* ---------- phone dock: after the hero, hidden at the price card and the closing CTA ---------- */
  var dock = $("#dock");
  if (dock && "IntersectionObserver" in window) {
    var past = false, atEnd = false, atPrice = false, dockLink = $("a", dock), dockOn = null;
    var sync = function () {
      var on = past && !atEnd && !atPrice;
      if (on === dockOn) return; dockOn = on;
      dock.classList.toggle("is-on", on); dock.setAttribute("aria-hidden", String(!on)); dockLink.tabIndex = on ? 0 : -1;
    };
    new IntersectionObserver(function (e) { past = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; sync(); }).observe($(".hero"));
    new IntersectionObserver(function (e) { atEnd = e[0].isIntersecting; sync(); }).observe($(".closer"));
    new IntersectionObserver(function (e) { atPrice = e[0].isIntersecting; sync(); }, { rootMargin: "0px 0px -15% 0px" }).observe($(".price__card"));
  }

  /* ---------- hover-only effects (desktop with a mouse) ---------- */
  if (canHover && !mqReduce.matches) {
    /* price card spotlight */
    $$("[data-spot]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
        el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
      });
    });

    /* ivory sections: graph-paper lens + warm light follow the cursor */
    $$("main > section:not(.dark)").forEach(function (sec) {
      var fx = document.createElement("div");
      fx.className = "cursorfx"; fx.setAttribute("aria-hidden", "true");
      sec.insertBefore(fx, sec.firstChild);
      var st = { x: -999, y: -999 }, first = true;
      var paint = function () { fx.style.setProperty("--x", st.x + "px"); fx.style.setProperty("--y", st.y + "px"); };
      var qx = hasGsap ? gsap.quickTo(st, "x", { duration: 0.6, ease: "power3", onUpdate: paint }) : null;
      var qy = hasGsap ? gsap.quickTo(st, "y", { duration: 0.6, ease: "power3", onUpdate: paint }) : null;
      sec.addEventListener("pointermove", function (e) {
        var r = sec.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        if (first || !qx) { st.x = x; st.y = y; if (qx) { qx(x, x); qy(y, y); } paint(); first = false; }
        else { qx(x); qy(y); }
      });
      sec.addEventListener("pointerenter", function () { sec.classList.add("is-hot"); });
      sec.addEventListener("pointerleave", function () { sec.classList.remove("is-hot"); first = true; });
    });

    /* rows catch light where the cursor is */
    $$(".ledger tbody tr, .more__list a, .faq summary").forEach(function (row) {
      row.addEventListener("pointermove", function (e) {
        var r = row.getBoundingClientRect();
        row.style.setProperty("--rx", ((e.clientX - r.left) / r.width * 100) + "%");
      });
    });
  }

  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  if (!motionOK) return; /* reduced motion or GSAP missing: static, fully readable page */

  /* =================================================================
     MOTION
     ================================================================= */
  var E = "expo.out";
  var docs = $$(".hero .doc");
  var started = false;
  var go = function () { if (!started) { started = true; initScroll(); } };
  /* hero now; scroll-section setup (line splitting, ~30 triggers) once the page is loaded and the browser is idle,
     so it never competes with the first paint */
  initHero();
  var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 1); };
  var schedule = function () {
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { idle(go, { timeout: 1200 }); });
  };
  if (document.readyState === "complete") schedule(); else window.addEventListener("load", schedule);
  setTimeout(go, 2500); /* hard ceiling */

  function splitLines(el) {
    if (!window.SplitText) return [el];
    return SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line", autoSplit: false }).lines;
  }

  /* pause an endless tween while its section is off screen */
  function onlyWhenVisible(tween, trigger) {
    tween.pause();
    ScrollTrigger.create({ trigger: trigger, start: "top bottom", end: "bottom top",
      onToggle: function (self) { self.isActive ? tween.resume() : tween.pause(); } });
  }

  /* ---------- logo intro: centre -> into the header, once per visit ---------- */
  function runIntro(next) {
    var intro = $(".intro");
    if (!intro || !root.classList.contains("intro-on")) { next(); return; }
    try { sessionStorage.setItem("tra_intro", "1"); } catch (e) {}
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (lenis) lenis.stop();

    var ib = $(".intro__brand", intro), target = $(".brand", hdr);
    var r = target.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.min(3.2, (vw * 0.84) / r.width);
    gsap.set(ib, {
      left: r.left, top: r.top, width: r.width, height: r.height,
      x: vw / 2 - (r.left + (r.width * s) / 2), y: vh / 2 - (r.top + (r.height * s) / 2), scale: s,
      visibility: "visible"
    });

    var handed = false;
    var handOff = function () { if (!handed) { handed = true; next(); } };
    var tl = gsap.timeline({ onComplete: finish });
    tl.fromTo($$("path", ib), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut", stagger: 0.08 })
      .from($(".brand__name", ib), { autoAlpha: 0, x: -10, duration: 0.45, ease: E }, 0.12)
      .addLabel("glide", 0.5)
      .to(ib, { x: 0, y: 0, scale: 1, duration: 0.65, ease: "expo.inOut" }, "glide")
      .to(intro, { backgroundColor: "rgba(10,18,32,0)", "--intro-glow": 0, duration: 0.45, ease: "power1.out" }, "glide+=0.1")
      .add(handOff, "glide");

    /* any input skips ahead */
    var skipEvents = ["wheel", "touchstart", "keydown", "pointerdown"];
    var skip = function () { tl.timeScale(6); unbind(); };
    var unbind = function () { skipEvents.forEach(function (ev) { window.removeEventListener(ev, skip); }); };
    skipEvents.forEach(function (ev) { window.addEventListener(ev, skip, { passive: true }); });

    function finish() {
      unbind();
      root.classList.remove("intro-on");
      intro.remove();
      if ("scrollRestoration" in history) history.scrollRestoration = "auto";
      if (lenis) lenis.start();
      handOff();
      gsap.from(".hdr__in > :not(.brand)", { autoAlpha: 0, y: -8, duration: 0.6, ease: E, stagger: 0.06, clearProps: "opacity,visibility,transform" });
    }
  }

  function initHero() {
    /* The headline, intro text and price are already painted (fast first paint for users and for
       Google's speed score). They only drift into place: transform, never hidden. */
    var heroTl = gsap.timeline({ paused: true, defaults: { ease: E } });
    heroTl
      .set(".hero__actions, .hero .facts, .hero .doc", { visibility: "visible" })
      .from(".hero .glow", { autoAlpha: 0, scale: 0.6, duration: 1.8, stagger: 0.15, ease: "power2.out" }, 0)
      .to(".hero .kicker", { y: 0, duration: 0.9 }, 0)
      .to(".hero .h1", { y: 0, duration: 1.1 }, 0.04)
      .to(".hero .h1 .serif", { backgroundPosition: "0% 0", duration: 1.1, ease: "power2.inOut" }, 0.35)
      .to(".hero .lede", { y: 0, duration: 1 }, 0.1)
      .to(".hero__price", { y: 0, duration: 1 }, 0.16)
      .from(".hero__actions", { autoAlpha: 0, y: 16, duration: 0.9 }, 0.22)
      .from(docs.slice().reverse(), {
        autoAlpha: 0, y: 120, rotationX: -22, rotationZ: function (i) { return [8, -6, 4][i]; },
        transformOrigin: "50% 100%", duration: 1.3, stagger: 0.12
      }, 0.15)
      .from(".hero .facts li", { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.07 }, 0.5);

    heroTl.eventCallback("onComplete", function () { gsap.set(docs, { willChange: "auto" }); });
    runIntro(function () { heroTl.play(); });
  }

  function initScroll() {

    /* scroll progress hairline */
    gsap.to(".progress span", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

    var mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", function () {
      /* papers float gently (separate property from the entrance), only while the hero is on screen */
      docs.forEach(function (d, i) {
        onlyWhenVisible(gsap.to(d, { yPercent: i % 2 ? 1.6 : -1.6, duration: 3.4 + i * 0.6, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.4 + i * 0.3 }), ".hero");
      });
      /* scroll: copy drifts up on its wrapper, stack parallaxes slower */
      gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.4 } })
        .fromTo(".hero__copy", { y: 0, autoAlpha: 1 }, { y: -80, autoAlpha: 0.2, ease: "none", immediateRender: false }, 0)
        .fromTo(".stack", { y: 0 }, { y: 60, ease: "none", immediateRender: false }, 0)
        .fromTo(".hero .glow--a", { yPercent: 0 }, { yPercent: 30, ease: "none", immediateRender: false }, 0);
      /* the how-it-works rail draws with scroll */
      gsap.fromTo(".steps__rail span", { scaleX: 0 }, { scaleX: 1, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: "[data-steps]", start: "top 80%", end: "top 35%", scrub: 0.4 } });
    });

    if (canHover) {
      var tilt = $(".stack__tilt"), stack = $(".stack");
      var rx = gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: "power3" });
      var ry = gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: "power3" });
      stack.addEventListener("pointermove", function (e) {
        var r = stack.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
      });
      stack.addEventListener("pointerleave", function () { rx(0); ry(0); });

      $$("[data-magnetic]").forEach(function (b) {
        var mx = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }), my = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
        b.addEventListener("pointermove", function (e) {
          var r = b.getBoundingClientRect();
          mx((e.clientX - r.left - r.width / 2) * 0.18); my((e.clientY - r.top - r.height / 2) * 0.28);
        });
        b.addEventListener("pointerleave", function () { mx(0); my(0); });
      });
    }

    /* section headings: masked line reveals */
    $$("main .sec .h2, .closer__title").forEach(function (h) {
      gsap.from(splitLines(h), { yPercent: 110, duration: 1.1, ease: E, stagger: 0.08, scrollTrigger: { trigger: h, start: "top 85%", once: true } });
    });

    /* quiet reveals */
    $$("[data-reveal]").forEach(function (el) {
      var kids = el.matches(".split__head, .sec__head, .price__head") ? $$(":scope > :not(.h2)", el) : [el];
      gsap.from(kids, { autoAlpha: 0, y: 26, duration: 1, ease: E, stagger: 0.08, scrollTrigger: { trigger: el, start: "top 86%", once: true } });
    });

    var once = function (trigger, start) { return { trigger: trigger, start: start || "top 85%", once: true }; };
    gsap.from(".ledger tbody tr", { autoAlpha: 0, y: 18, duration: 0.9, ease: E, stagger: 0.1, scrollTrigger: once(".ledger", "top 80%") });
    gsap.from("[data-stamp]", { autoAlpha: 0, scale: 1.7, rotation: -24, duration: 0.7, ease: "back.out(2.2)", scrollTrigger: once(".guarantee", "top 80%") });
    gsap.from(".steps li", { autoAlpha: 0, y: 28, duration: 1, ease: E, stagger: 0.12, scrollTrigger: once("[data-steps]", "top 80%") });
    gsap.from(".index li", { autoAlpha: 0, y: 14, duration: 0.8, ease: E, stagger: 0.05, scrollTrigger: once(".index") });
    gsap.from(".more__list li", { autoAlpha: 0, y: 14, duration: 0.8, ease: E, stagger: 0.06, scrollTrigger: once(".more__list", "top 88%") });

    /* navy section glows: slow drift (paused off screen) + scroll parallax */
    $$(".glow--drift").forEach(function (g, i) {
      var sec = g.closest("section");
      onlyWhenVisible(gsap.to(g, { x: i % 2 ? -50 : 60, y: i % 2 ? 40 : -30, duration: 9 + i * 1.7, ease: "sine.inOut", yoyo: true, repeat: -1 }), sec);
      gsap.fromTo(g, { yPercent: -10 }, { yPercent: 14, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: 0.6 } });
    });

    /* closing section */
    gsap.fromTo(".closer .glow--c", { scale: 0.7, autoAlpha: 0.4 }, { scale: 1.1, autoAlpha: 1, ease: "none",
      scrollTrigger: { trigger: ".closer", start: "top bottom", end: "bottom bottom", scrub: 0.5 } });
    gsap.from(".closer .body, .closer__actions", { autoAlpha: 0, y: 20, duration: 1, ease: E, stagger: 0.1, scrollTrigger: once(".closer", "top 70%") });

    ScrollTrigger.refresh();
  }
})();
