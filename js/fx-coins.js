/* Nilo Freelance gold coin trail (preview). Small coins follow the pointer, drift and fade.
   Guards: reduced motion, weak devices, ?fx=off, print, fps watchdog. */
(function () {
  'use strict';
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var force = /[?&]fx=force/.test(location.search);
    if (/[?&]fx=off/.test(location.search)) return;
    var hc = navigator.hardwareConcurrency || 4, dm = navigator.deviceMemory || 4;
    if (!force && (hc <= 2 || dm <= 2)) return;
    if (matchMedia('(hover: none) and (pointer: coarse)').matches === false && !force) { /* still allow desktop */ }
  } catch (e) { return; }

  var cv = document.getElementById('nilo-fx');
  if (!cv) { cv = document.createElement('canvas'); cv.id = 'nilo-fx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); }
  var ctx = cv.getContext('2d');
  if (!ctx) return;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0;
  function size() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener('resize', size);

  var coins = [], last = 0, dead = false;
  function spawn(x, y, burst) {
    var n = burst ? 7 : 1;
    for (var i = 0; i < n; i++) {
      coins.push({
        x: x + (burst ? (Math.random() - 0.5) * 26 : (Math.random() - 0.5) * 10),
        y: y + (burst ? (Math.random() - 0.5) * 26 : (Math.random() - 0.5) * 10),
        vx: (Math.random() - 0.5) * (burst ? 1.6 : 0.5),
        vy: -0.25 - Math.random() * 0.45,
        r: 3.6 + Math.random() * 3.4,
        life: 1, ttl: 0.011 + Math.random() * 0.006,
        spin: Math.random() * Math.PI
      });
    }
  }
  function onMove(e) {
    if (dead) return;
    var now = Date.now();
    if (now - last < 30) return;
    last = now;
    var t = e.touches ? e.touches[0] : e;
    spawn(t.clientX, t.clientY, false);
  }
  function onDown(e) {
    if (dead) return;
    var t = e.touches ? e.touches[0] : e;
    spawn(t.clientX, t.clientY, true);
  }
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });

  var frames = 0, t0 = performance.now(), raf;
  function tick(now) {
    if (dead) return;
    frames++;
    if (now - t0 > 2500) {
      var fps = frames * 1000 / (now - t0);
      if (fps < 34) { dead = true; cv.remove(); return; }
      frames = 0; t0 = now;
    }
    ctx.clearRect(0, 0, W, H);
    for (var i = coins.length - 1; i >= 0; i--) {
      var c = coins[i];
      c.x += c.vx; c.y += c.vy; c.vy += 0.012; c.vx *= 0.995;
      c.life -= c.ttl;
      if (c.life <= 0) { coins.splice(i, 1); continue; }
      var a = Math.max(0, Math.min(1, c.life));
      var g = ctx.createRadialGradient(c.x - c.r * 0.34, c.y - c.r * 0.34, c.r * 0.12, c.x, c.y, c.r);
      g.addColorStop(0, 'rgba(255,240,196,' + (1 * a) + ')');
      g.addColorStop(0.5, 'rgba(226,190,104,' + (0.98 * a) + ')');
      g.addColorStop(0.88, 'rgba(201,162,75,' + (0.92 * a) + ')');
      g.addColorStop(1, 'rgba(150,116,48,' + (0.5 * a) + ')');
      var ry = c.r * (0.74 + 0.26 * Math.abs(Math.cos(c.spin += 0.05)));
      ctx.save();
      ctx.shadowColor = 'rgba(232,200,118,' + (0.55 * a) + ')';
      ctx.shadowBlur = c.r * 1.6;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.r, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.r * 0.98, ry * 0.98, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(140,108,44,' + (0.55 * a) + ')';
      ctx.lineWidth = 0.9; ctx.stroke();
    }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  window.addEventListener('beforeprint', function () { dead = true; cancelAnimationFrame(raf); cv.remove(); });
})();
