/* fx.js — visual enhancements: network-graph hero, typing line, scroll progress,
   reveal on scroll, card tilt, portfolio filter, back-to-top.
   All effects are skipped when the visitor prefers reduced motion. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- scroll progress + back-to-top ---- */
  var bar = $(".progress"), top = $(".to-top");
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    if (top) top.classList.toggle("show", window.scrollY > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (top) top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

  /* ---- reveal on scroll: only elements BELOW the fold are hidden and faded in,
         so the first screen is never held back (keeps first paint fast) ---- */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("pre");
      io.observe(el);
      el.addEventListener("transitionend", function () { el.classList.remove("pre", "in"); }, { once: true });
    });
  }

  /* ---- card tilt ---- */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$(".card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(700px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 6) + "deg) translateY(-3px)";
      });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
  }

  /* ---- portfolio filter ---- */
  var fbtns = $$(".filter button");
  fbtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var g = b.getAttribute("data-filter");
      fbtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $$("[data-group]").forEach(function (c) { c.hidden = !(g === "all" || c.getAttribute("data-group") === g); });
    });
  });

  /* ---- typing line (taglines come from the current language file) ---- */
  var typer = $(".typing"), lines = [], li = 0, ci = 0, del = false, timer;
  function tick() {
    if (!lines.length) return;
    var s = lines[li % lines.length];
    ci += del ? -1 : 1;
    typer.textContent = s.slice(0, ci);
    var wait = del ? 28 : 55;
    if (!del && ci === s.length) { del = true; wait = 1600; }
    else if (del && ci === 0) { del = false; li++; wait = 350; }
    timer = setTimeout(tick, wait);
  }
  function startTyping(dict) {
    if (!typer || !dict) return;
    clearTimeout(timer);
    lines = [dict["home.type.1"], dict["home.type.2"], dict["home.type.3"]].filter(Boolean);
    if (!lines.length) return;
    li = 0; ci = 0; del = false;
    if (reduce) { typer.textContent = lines[0]; typer.style.setProperty("--none", 1); return; }
    tick();
  }
  document.addEventListener("langchange", function (e) { startTyping(e.detail && e.detail.dict); });

  /* ---- network-graph hero ---- */
  var cv = $(".hero-canvas");
  if (cv && !reduce) {
    var ctx = cv.getContext("2d"), nodes = [], W = 0, H = 0, mouse = { x: -999, y: -999 }, running = true, inView = true, looping = false;
    var color = function () { return getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#8DB8EA"; };
    var accent = color();
    var resize = function () {
      var r = cv.parentElement.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.max(18, Math.min(60, Math.round(W * H / 14000)));
      nodes = []; for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 });
    };
    var frame = function () {
      if (!running || !inView) { looping = false; return; }
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i]; a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1;
        var dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 120) { a.x += (a.x - mouse.x) / dm * 1.2; a.y += (a.y - mouse.y) / dm * 1.2; }
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) { ctx.globalAlpha = (1 - d / 130) * .45; ctx.strokeStyle = accent; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        ctx.globalAlpha = .8; ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(a.x, a.y, 2.2, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(frame);
    };
    var kick = function () { if (!looping && running && inView) { looping = true; frame(); } };
    resize(); kick();
    /* Pause drawing while the hero is scrolled out of view (saves CPU/battery). */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { inView = e[0].isIntersecting; kick(); }).observe(cv.parentElement);
    }
    window.addEventListener("resize", resize);
    cv.parentElement.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    cv.parentElement.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
    document.addEventListener("themechange", function () { accent = color(); });
    document.addEventListener("visibilitychange", function () { running = !document.hidden; kick(); });
  }
})();
