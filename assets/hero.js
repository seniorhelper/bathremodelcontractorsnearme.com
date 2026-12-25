/* Home picture. The bids landing is a short pre-rendered clip. The loupe is drawn live: it magnifies a second
   render of the same bench, from the same camera, where each bid has been marked up in red pencil. */
(function () {
  "use strict";
  var hero = document.querySelector(".bids"), stage = hero && hero.querySelector(".stage"); if (!stage) { return; }
  var vid = stage.querySelector("video"), still = stage.querySelector("img.still"), lens = stage.querySelector(".lens");
  var cv = lens.querySelector("canvas"), g = cv.getContext("2d"), art = lens.querySelector("img"), sh = lens.querySelector(".sh"), tag = lens.querySelector(".tag");
  var calm = matchMedia("(prefers-reduced-motion: reduce)"), small = matchMedia("(max-width:600px)").matches;
  var RING = { x: 0.3500, y: 0.3456, r: 0.2422, k: 0.917 };     /* glass inside loupe.webp, as shares of its width */
  var V = small ? { box: [0, 0.38, 1, 0.62], mag: 1.25, d: 0.46, gap: [[0.54, 0.872], [0.46, 0.935], [0.34, 0.603], [0.77, 0.612]] }
                : { box: [0.31, 0.17, 0.69, 0.66], mag: 1.3, d: 0.2, gap: [[0.542, 0.585], [0.535, 0.66], [0.735, 0.53], [0.912, 0.545]] };
  var SAY = ["Bid A: there is no line for the permit", "Bid A: half the money is due at signing", "Bid B: the tile allowance does not say what it buys", "Bid C: no waterproofing product is named"];
  var ORDER = small ? [2, 3, 0, 1] : [0, 1, 2, 3], HOME = ORDER[0];
  var W = 0, H = 0, D = 0, dpr = 1, under = null, live = false, seen = true, raf = 0, x = 1.15, y = 0.95, tx = x, ty = y, mode = "", t0 = 0, last = 0, drag = null, cur = -1;

  function size() {
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(1.75, window.devicePixelRatio || 1);
    D = Math.round(Math.max(150, Math.min(380, W * V.d))); var h = Math.round(D * RING.k), S = D / 2 / RING.r;
    cv.width = Math.round(D * dpr); cv.height = Math.round(h * dpr); cv.style.width = D + "px"; cv.style.height = h + "px"; cv.style.left = -D / 2 + "px"; cv.style.top = -h / 2 + "px";
    art.style.width = art.style.height = S + "px"; art.style.left = -RING.x * S + "px"; art.style.top = -RING.y * S + "px";
    sh.style.width = D + "px"; sh.style.height = h + "px"; sh.style.left = -D / 2 + "px"; sh.style.top = -h / 2 + "px"; tag.style.top = (small ? h / 2 + 24 : -(h / 2 + 66)) + "px";
  }
  function put(im, m, cx, cy, b) { g.drawImage(im, cx + (b[0] - x) * W * m, cy + (b[1] - y) * H * m, b[2] * W * m, b[3] * H * m); }
  function draw() {
    var c = D / 2, ch = c * RING.k, i, n = 7, r, m, s;
    lens.style.transform = "translate(" + (x * W).toFixed(1) + "px," + (y * H).toFixed(1) + "px)";
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, D, D); g.imageSmoothingQuality = "high";
    for (i = 0; i < n; i++) {                      /* the glass bends more near its edge */
      r = 1 - 0.03 * i; m = V.mag - 0.38 * Math.pow((n - 1 - i) / (n - 1), 2);
      g.save(); g.beginPath(); g.ellipse(c, ch, c * r, ch * r, 0, 0, 6.2832); g.clip();
      put(still, m, c, ch, [0, 0, 1, 1]); put(under, m, c, ch, V.box); g.restore();
    }
    s = g.createRadialGradient(c, ch, c * 0.74, c, ch, c); s.addColorStop(0, "rgba(40,20,0,0)"); s.addColorStop(1, "rgba(40,20,0,.38)"); g.fillStyle = s; g.beginPath(); g.ellipse(c, ch, c - 0.5, ch - 0.5, 0, 0, 6.2832); g.fill();
    s = g.createLinearGradient(c * 0.4, ch * 0.2, c, ch); s.addColorStop(0, "rgba(255,255,255,.5)"); s.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = s; g.beginPath(); g.ellipse(c * 0.62, ch * 0.42, c * 0.4, ch * 0.13, -0.68, 0, 6.2832); g.fill();
    var k = 0, best = 9; V.gap.forEach(function (p, q) { var d = Math.hypot((p[0] - x) * W, (p[1] - y) * H) / D; if (d < best) { best = d; k = q; } });
    if (k !== cur) { cur = k; lens.setAttribute("aria-valuenow", String(k + 1)); lens.setAttribute("aria-valuetext", SAY[k]); }
  }
  function hold() { tx = Math.max(V.box[0] + 0.04, Math.min(0.97, tx)); ty = Math.max(V.box[1] + 0.03, Math.min(V.box[1] + V.box[3] - 0.03, ty)); }
  function to(k) { tx = V.gap[k][0]; ty = V.gap[k][1]; }
  function frame(t) {
    raf = 0; if (!live || !seen || document.hidden) { return; }
    var dt = Math.max(1, Math.min(50, t - last)), e = Math.max(0, t - t0) / 1000; last = t;
    if (mode === "tour") { var q = Math.floor(e / 1.7); if (q > 3) { mode = "rest"; t0 = t; } else { to(ORDER[q]); } }
    if (mode === "rest") { to(HOME); var u = Math.min(1, e / 3); tx += u * Math.sin(e * 0.55) * (small ? 0.05 : 0.018); ty += u * Math.sin(e * 0.9) * 0.012; }
    hold();
    var k = 1 - Math.exp(-dt / (drag ? 40 : mode === "hand" ? 120 : 250)), dx = (tx - x) * k, dy = (ty - y) * k; x += dx; y += dy;
    if (Math.abs(dx) * W + Math.abs(dy) * H > 0.04) { draw(); } else if (mode === "hand" && !drag) { return; }
    raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && live) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function start() {
    if (live || !under || !still.complete || (vid && !vid.classList.contains("done"))) { return; }
    live = true; size(); lens.classList.add("on"); lens.tabIndex = 0;
    if (calm.matches) { mode = "hand"; to(HOME); x = tx; y = ty; draw(); return; }
    mode = "tour"; t0 = performance.now(); draw(); go();
  }
  function pos(e) { var r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
  function mine() { mode = "hand"; tag.hidden = true; }
  lens.addEventListener("pointerdown", function (e) { var p = pos(e); drag = [x - p[0], y - p[1]]; mine(); tx = x; ty = y; try { lens.setPointerCapture(e.pointerId); } catch (z) { /* fine */ } e.preventDefault(); lens.focus({ preventScroll: true }); });
  lens.addEventListener("pointermove", function (e) { if (!drag) { return; } var p = pos(e); tx = p[0] + drag[0]; ty = p[1] + drag[1]; hold(); go(); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { lens.addEventListener(n, function () { drag = null; }); });
  stage.addEventListener("click", function (e) { if (!live || lens.contains(e.target)) { return; } var p = pos(e); mine(); tx = p[0]; ty = p[1]; hold(); go(); });
  lens.addEventListener("keydown", function (e) {
    var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) { return; }
    e.preventDefault(); mine(); to((cur + d + 4) % 4); go();
  });
  if ("IntersectionObserver" in window) { new IntersectionObserver(function (en) { seen = en[0].isIntersecting; if (seen) { go(); } if (vid && !vid.classList.contains("done")) { if (seen) { play(); } else { vid.pause(); } } }, { threshold: 0.02 }).observe(hero); }
  document.addEventListener("visibilitychange", go);
  addEventListener("resize", function () { if (live) { size(); draw(); go(); } });

  function landed() { if (vid) { vid.classList.add("done"); } start(); }
  function play() { var p = vid.play(); if (p && p.catch) { p.catch(function (er) { if (er && er.name === "NotAllowedError") { landed(); } }); } }
  if (!vid || calm.matches) { landed(); } else {
    vid.addEventListener("ended", landed); vid.addEventListener("error", landed);
    vid.poster = vid.getAttribute(small ? "data-poster-s" : "data-poster"); vid.src = vid.getAttribute(small ? "data-src-s" : "data-src");
    play(); setTimeout(function () { if (vid.currentTime < 0.05 && seen) { landed(); } }, 6000);
  }
  still.addEventListener("load", start);
  art.src = art.getAttribute("data-src");
  var im = new Image(); im.decoding = "async"; im.onload = function () { under = im; start(); }; im.src = lens.getAttribute(small ? "data-under-s" : "data-under");
})();
