/* =========================================================
   Ajithkumar Portfolio — script.js (vanilla JavaScript)
   Modules: reveal, nav, active section, counters, projects,
   resume download, particles.
   ========================================================= */
(() => {
  "use strict";

  const doc = document.documentElement;
  doc.classList.add("js");

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 4500);
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    const items = $$(".reveal");
    // Stagger siblings inside grids
    items.forEach((el) => {
      const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal"));
      const index = siblings.indexOf(el);
      if (index > 0) el.style.setProperty("--delay", `${Math.min(index, 5) * 90}ms`);
    });

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ---------- Navigation ---------- */
  function initNav() {
    const header = $("#site-header");
    const toggle = $("#nav-toggle");
    const menu = $("#nav-menu");
    if (!header || !toggle || !menu) return;

    const setMenu = (open) => {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      document.body.classList.toggle("menu-open", open);
    };

    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 960px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Active section highlighting ---------- */
  function initActiveSection() {
    const links = $$(".nav-link");
    const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const sections = Array.from(map.keys()).map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const setActive = (id) => {
      links.forEach((a) => {
        const active = a === map.get(id);
        a.classList.toggle("is-active", active);
        if (active) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
    };

    // A section is "active" when it crosses the middle band of the viewport.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => io.observe(s));
    setActive("home");
  }

  /* ---------- Animated counters ---------- */
  function initCounters() {
    const counters = $$(".counter");
    const format = (el, value) => { el.textContent = `${value}${el.dataset.suffix || ""}`; };

    const animate = (el) => {
      const target = Number(el.dataset.target);
      if (reduceMotion || Number.isNaN(target)) { format(el, target); return; }
      const duration = 1400;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        format(el, Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) return; // static text already in HTML
    const io = new IntersectionObserver(
      (entries, obs) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          $$(".counter", entry.target).forEach(animate);
          obs.unobserve(entry.target);
        }
      }),
      { threshold: 0.5 }
    );
    $$(".stat").forEach((card) => io.observe(card));
    if (counters.length && !reduceMotion) counters.forEach((el) => format(el, 0));
  }

  /* ---------- Project cards: View Details ---------- */
  function initProjects() {
    $$(".project__toggle").forEach((btn) => {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      const label = $("span", btn);
      if (!panel) return;
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        panel.classList.toggle("is-open", open);
        if (label) label.textContent = open ? "Hide Details" : "View Details";
      });
    });
  }

  /* ---------- Resume download ---------- */
  function initResume() {
    const btn = $("#resume-btn");
    if (!btn) return;
    const url = btn.getAttribute("href");

    btn.addEventListener("click", async (e) => {
      // On a web server, verify the file exists. On file:// the native download link is used.
      if (!/^https?:$/.test(location.protocol)) return;
      e.preventDefault();
      try {
        const res = await fetch(url, { method: "HEAD", cache: "no-store" });
        if (!res.ok) throw new Error("Not found");
        const a = document.createElement("a");
        a.href = url;
        a.download = btn.getAttribute("download") || "Ajithkumar-Resume.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (err) {
        showToast("Resume not found. Add your PDF at assets/Ajithkumar-Resume.pdf");
      }
    });
  }

  /* ---------- Background particles (subtle, pauses when hidden) ---------- */
  function initParticles() {
    const canvas = $("#particles");
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, particles = [], raf = null;
    const colors = ["139,92,246", "34,211,238"];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(60, Math.floor((w * h) / 24000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.4,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        c: colors[Math.random() < 0.6 ? 0 : 1],
        a: Math.random() * 0.4 + 0.15,
      }));
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w; else if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; else if (p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},${p.a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const stop = () => { cancelAnimationFrame(raf); raf = null; };

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

    resize();
    start();
  }


  /* ---------- Extra motion helpers ---------- */
  function initMotion() {
    // Index chips, checklist items and journey steps for staggered CSS delays
    $$(".chips").forEach((list) => Array.from(list.children).forEach((li, i) => li.style.setProperty("--i", i)));
    $$(".project__details .checklist").forEach((list) => Array.from(list.children).forEach((li, i) => li.style.setProperty("--i", i)));
    $$(".journey__step").forEach((s, i) => s.style.setProperty("--i", i));

    // Draw lines when the journey track scrolls into view
    const track = $(".journey__track");
    if (track) {
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries, obs) => entries.forEach((e) => {
          if (e.isIntersecting) { track.classList.add("is-drawn"); obs.disconnect(); }
        }), { threshold: 0.25 });
        io.observe(track);
      } else track.classList.add("is-drawn");
    }

    if (reduceMotion) return;

    // Scroll progress bar
    const bar = $("#scroll-progress");
    if (bar) {
      let ticking = false;
      const update = () => {
        const max = doc.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
        ticking = false;
      };
      window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      update();
    }

    // Cursor spotlight on glass cards (mouse only)
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const card = e.target.closest && e.target.closest(".glass");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* ---------- Eased smooth scrolling for in-page links ---------- */
  function initSmoothScroll() {
    if (reduceMotion) return; // native instant jump, CSS smooth is also disabled
    doc.classList.add("smooth-js"); // CSS switches off native smooth so JS fully controls the easing

    const header = $("#site-header");
    let rafId = null;
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const cancel = () => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } };

    function scrollToY(targetY, done) {
      cancel();
      const startY = window.scrollY;
      const dist = targetY - startY;
      if (Math.abs(dist) < 2) { done && done(); return; }
      const duration = Math.min(1400, Math.max(600, Math.abs(dist) * 0.55));
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min((now - t0) / duration, 1);
        window.scrollTo(0, startY + dist * easeInOutCubic(p));
        if (p < 1) rafId = requestAnimationFrame(step);
        else { rafId = null; done && done(); }
      };
      rafId = requestAnimationFrame(step);
    }

    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = a.getAttribute("href").slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();

      const offset = id === "home" ? 0 : (header ? header.offsetHeight : 0) - 1;
      const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
      scrollToY(y, () => {
        history.pushState(null, "", `#${id}`);
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    });

    // Let the user take over at any time
    ["wheel", "touchstart", "keydown"].forEach((evt) => window.addEventListener(evt, cancel, { passive: true }));
  }
  /* ---------- Init ---------- */
  function init() {
    initReveal();
    initNav();
    initActiveSection();
    initCounters();
    initProjects();
    initResume();
    initParticles();
    initMotion();
    initSmoothScroll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();


