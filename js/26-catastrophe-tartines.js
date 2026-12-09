/* =====================================================================
   LA CATASTROPHE DES TARTINES A TETE HUMAINE
   Declenchee par le grille-pain de la piece secrete (grotte de la foret).
   Un calque plein ecran, au-dessus de TOUT le site, que la personne peut traverser du doigt.
   Des tartines a visage humain tombent du ciel et chassent les aracnus pixelanus pour les manger.
   API : window.__poeToastCatastrophe({})  /  .active  /  .stop()
   ===================================================================== */
(function () {
  "use strict";
  if (window.__poeToastCatastrophe) return;
  var RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- sprites en pixel art (dessines une fois dans de petits canvas) ---------- */
  function mk(w, h, fn) { var c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); return c; }
  function rc(x, col, X, Y, W, H) { x.fillStyle = col; x.fillRect(X, Y, W, H); }
  var HAIR = "#1d1620", SKINS = ["#dcc8b6", "#e8d2bd", "#cfd9bd", "#e6bfa8", "#c9c3d6"];
  function toastSprite(open, skin) {
    return mk(20, 21, function (x) {
      rc(x, "#8a4f1d", 2, 1, 7, 6); rc(x, "#8a4f1d", 11, 1, 7, 6); rc(x, "#8a4f1d", 1, 5, 18, 15);
      rc(x, "#f0d9a2", 3, 2, 5, 4); rc(x, "#f0d9a2", 12, 2, 5, 4); rc(x, "#f0d9a2", 2, 6, 16, 13); rc(x, "#fbeccb", 3, 7, 14, 1);
      rc(x, skin, 5, 7, 10, 12);                                   /* visage */
      rc(x, HAIR, 5, 6, 10, 3); rc(x, HAIR, 4, 7, 1, 4); rc(x, HAIR, 15, 7, 1, 3); rc(x, HAIR, 7, 5, 4, 1);   /* cheveux en bataille */
      rc(x, HAIR, 6, 9, 3, 1); rc(x, HAIR, 11, 9, 3, 1);           /* sourcils */
      rc(x, "#fff", 6, 10, 3, 2); rc(x, HAIR, 7, 10, 1, 2); rc(x, "#fff", 11, 10, 3, 2); rc(x, HAIR, 12, 10, 1, 2);
      rc(x, "#b89a88", 9, 11, 2, 3);                               /* nez */
      rc(x, HAIR, 7, 14, 6, 2); rc(x, HAIR, 6, 15, 1, 2); rc(x, HAIR, 13, 15, 1, 2);   /* moustache */
      if (open) { rc(x, "#3a0f12", 8, 17, 4, 2); rc(x, "#d86a7a", 9, 18, 2, 1); } else rc(x, "#7a4a4a", 9, 17, 2, 1);
    });
  }
  var TOAST = []; SKINS.forEach(function (s) { TOAST.push([toastSprite(false, s), toastSprite(true, s)]); });
  function spiderSprite(f) {
    return mk(9, 7, function (x) {
      var L = "#2b1d14", o = f ? 1 : 0;
      rc(x, L, 0, 1 + o, 3, 1); rc(x, L, 0, 3 - o, 3, 1); rc(x, L, 1, 5 - o, 2, 1); rc(x, L, 1, 0 + o, 2, 1);
      rc(x, L, 6, 1 + o, 3, 1); rc(x, L, 6, 3 - o, 3, 1); rc(x, L, 6, 5 - o, 2, 1); rc(x, L, 6, 0 + o, 2, 1);
      rc(x, "#6b3b1a", 3, 2, 3, 3); rc(x, "#8a5a2a", 3, 2, 1, 1); rc(x, "#fff", 3, 2, 1, 1); rc(x, "#fff", 5, 2, 1, 1);
    });
  }
  var SPIDER = [spiderSprite(0), spiderSprite(1)];

  /* ---------- son ---------- */
  var AC = null;
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} return AC; }
  function ding() { var a = ac(); if (!a) return; try { [1568, 2093].forEach(function (f, k) { var t = a.currentTime + k * .12, o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.1); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 1.15); }); } catch (e) {} }
  var lastCr = 0;
  function crunch() {
    var a = ac(), now = performance.now(); if (!a || now - lastCr < 70) return; lastCr = now;
    try {
      var n = Math.floor(a.sampleRate * .09), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0), i;
      for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2) * (i % 90 < 45 ? 1 : .3);
      var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = b; f.type = "lowpass"; f.frequency.value = rnd(1400, 2600); g.gain.value = .16; s.connect(f); f.connect(g); g.connect(a.destination); s.start();
    } catch (e) {}
  }

  /* ---------- le calque ---------- */
  var host = null, cv = null, g = null, msg = null, raf = 0, S = null, hardStop = 0, PX = 4, DUR = 120;   /* la catastrophe dure 2 minutes */
  var CSS = ":host{all:initial}#v{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity 2.5s ease;background:radial-gradient(ellipse at 50% 50%,rgba(120,70,20,0) 55%,rgba(90,45,10,.38) 100%)}#v.on{opacity:1}" +
    "canvas{position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none}" +
    "#m{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%) translateY(-12px);max-width:min(92vw,560px);padding:10px 16px;background:#f4efe3;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111;font:700 14px/1.4 'Courier New',Courier,monospace;color:#2b1d14;opacity:0;transition:opacity .3s,transform .3s;pointer-events:none;text-align:center}#m.on{opacity:1;transform:translateX(-50%)}";
  function say(t, ms) { if (!msg) return; msg.textContent = t; msg.classList.add("on"); clearTimeout(say.t); say.t = setTimeout(function () { msg && msg.classList.remove("on"); }, ms || 3800); }

  function size() { PX = innerWidth < 640 ? 3 : 4; cv.width = Math.ceil(innerWidth / PX); cv.height = Math.ceil(innerHeight / PX); g = cv.getContext("2d"); g.imageSmoothingEnabled = false; S.W = cv.width; S.H = cv.height; }

  function start() {
    if (S) return false;
    host = document.createElement("div"); host.id = "poe-toast-host";
    host.style.cssText = "position:fixed;inset:0;z-index:2147483645;pointer-events:none;";
    document.body.appendChild(host);
    var r = host.attachShadow({ mode: "open" });
    r.innerHTML = "<style>" + CSS + "</style><div id='v'><canvas id='c'></canvas></div><div id='m' role='status'></div>";
    cv = r.getElementById("c"); msg = r.getElementById("m");
    S = { t: 0, W: 0, H: 0, sp: [], to: [], cr: [], acc: 0, phase: 0, endT: 0, last: performance.now() };
    size();
    var N = Math.max(14, Math.min(34, Math.round(S.W * S.H / 520)));
    for (var i = 0; i < N; i++) S.sp.push({ x: rnd(8, S.W - 8), y: rnd(10, S.H - 8), a: rnd(0, 6.28), t: rnd(0, 5), fr: 0, ft: 0, alive: true, born: rnd(0, 1.2) });
    S.total = N; S.eaten = 0;
    requestAnimationFrame(function () { r.getElementById("v").classList.add("on"); });
    ding(); say("DING ! Les tartines sont sorties du grille-pain. Elles ont faim d'aracnus pixelanus.", 4200);
    window.addEventListener("resize", onResize);
    hardStop = setTimeout(function () { finish(true); }, (DUR + 12) * 1000);
    S.last = performance.now(); raf = requestAnimationFrame(frame);
    window.__poeToastCatastrophe.active = true;
    return true;
  }
  function onResize() { if (S) size(); }

  function spawnToast() {
    var side = Math.random();
    var t = { x: rnd(6, S.W - 6), y: -14, vx: rnd(-6, 6), vy: rnd(20, 50), r: rnd(-.4, .4), vr: rnd(-1.2, 1.2), s: Math.random() < .08 ? 2 : 1, sk: Math.floor(Math.random() * TOAST.length), mode: "fall", ct: 0, mouth: 0, mt: 0, sc: 1, alpha: 1 };
    if (side < .22) { t.x = -12; t.y = rnd(0, S.H * .8); t.vx = rnd(22, 40); t.vy = rnd(-6, 14); }
    else if (side < .44) { t.x = S.W + 12; t.y = rnd(0, S.H * .8); t.vx = -rnd(22, 40); t.vy = rnd(-6, 14); }
    S.to.push(t);
  }
  function nearest(t) { var best = null, bd = 1e9, i, s, d; for (i = 0; i < S.sp.length; i++) { s = S.sp[i]; if (!s.alive || s.born > S.t) continue; d = (s.x - t.x) * (s.x - t.x) + (s.y - t.y) * (s.y - t.y); if (d < bd) { bd = d; best = s; } } return best ? { s: best, d: Math.sqrt(bd) } : null; }

  function step(dt) {
    S.t += dt;
    var alive = S.sp.filter(function (s) { return s.alive; }).length, i, j, t, s, n;
    /* apparition des tartines : de plus en plus vite, jusqu'a envahir l'ecran */
    var maxT = RM ? 18 : Math.min(76, Math.round(S.W * S.H / 330));
    var rate = alive ? Math.min(9, 1.8 + S.t * .33) : 1.5;   /* meme sans aracnu, elles continuent d'arriver */
    S.acc += dt * rate; while (S.acc >= 1 && S.to.length < maxT) { S.acc -= 1; spawnToast(); } if (S.acc > 3) S.acc = 3;
    /* aracnus : ils trottinent au hasard et fuient quand une tartine approche */
    for (i = 0; i < S.sp.length; i++) {
      s = S.sp[i]; if (!s.alive || s.born > S.t) continue;
      s.t -= dt; if (s.t <= 0) { s.a += rnd(-1.6, 1.6); s.t = rnd(.4, 1.6); }
      var spd = 15, near = null, bd = 40 * 40;
      for (j = 0; j < S.to.length; j++) { t = S.to[j]; if (t.mode === "chew") continue; var d2 = (t.x - s.x) * (t.x - s.x) + (t.y - s.y) * (t.y - s.y); if (d2 < bd) { bd = d2; near = t; } }
      if (near) { s.a = Math.atan2(s.y - near.y, s.x - near.x) + rnd(-.5, .5); spd = 36; }
      s.x += Math.cos(s.a) * spd * dt; s.y += Math.sin(s.a) * spd * dt;
      if (s.x < 4 || s.x > S.W - 4) { s.a = Math.PI - s.a; s.x = Math.max(4, Math.min(S.W - 4, s.x)); }
      if (s.y < 4 || s.y > S.H - 4) { s.a = -s.a; s.y = Math.max(4, Math.min(S.H - 4, s.y)); }
      s.ft += dt; if (s.ft > .12) { s.ft = 0; s.fr ^= 1; }
    }
    /* tartines : elles tombent, puis chassent le plus proche aracnu */
    var hunt = Math.min(62, 26 + S.t * 1.3);
    for (i = S.to.length - 1; i >= 0; i--) {
      t = S.to[i]; t.r += t.vr * dt; t.mt += dt; if (t.mt > .22) { t.mt = 0; t.mouth ^= 1; }
      if (t.mode === "chew") { t.ct -= dt; t.sc += (1 - t.sc) * dt * 2; if (t.ct <= 0) t.mode = "hunt"; continue; }
      n = nearest(t);
      if (t.mode === "fall") {
        t.x += t.vx * dt; t.y += t.vy * dt;
        if (t.y > 12 && t.x > -4 && t.x < S.W + 4 || S.t > 3) { if (t.x > 0 && t.x < S.W && t.y > 6) t.mode = "hunt"; }
      } else if (t.mode === "hunt") {
        if (n) { var a = Math.atan2(n.s.y - t.y, n.s.x - t.x); t.vx += (Math.cos(a) * hunt - t.vx) * Math.min(1, dt * 3); t.vy += (Math.sin(a) * hunt - t.vy) * Math.min(1, dt * 3); }
        else { t.vx += (Math.cos(S.t * .7 + i * 1.7) * 16 - t.vx) * dt * .8; t.vy += (Math.sin(S.t * .9 + i) * 12 - t.vy) * dt * .8; }   /* plus d'aracnu : elles errent */
        t.x += t.vx * dt; t.y += t.vy * dt;
        if (t.x < 4 || t.x > S.W - 4) t.vx *= -1; if (t.y < 6 || t.y > S.H - 6) t.vy *= -1;
        t.x = Math.max(2, Math.min(S.W - 2, t.x)); t.y = Math.max(4, Math.min(S.H - 4, t.y));
        if (n && n.d < 9 * t.s) {                                   /* miam */
          n.s.alive = false; S.eaten++; t.mode = "chew"; t.ct = .75; t.sc = 1.22; t.vx = t.vy = 0; crunch();
          for (j = 0; j < 7; j++) S.cr.push({ x: n.s.x, y: n.s.y, vx: rnd(-26, 26), vy: rnd(-34, 8), l: rnd(.5, 1.1), c: pick(["#f0d9a2", "#8a4f1d", "#6b3b1a"]) });
        }
      }
    }
    for (i = S.cr.length - 1; i >= 0; i--) { var c = S.cr[i]; c.l -= dt; c.vy += 60 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.l <= 0) S.cr.splice(i, 1); }
    /* fin : plus un seul aracnu */
    if (!S.phase && alive === 0) { S.phase = 1; S.endT = S.t; say("Il n'y a plus un seul aracnu pixelanus. Les tartines restent quand meme.", 5200); }
    if (S.t > DUR) finish(false);
  }
  function draw() {
    g.clearRect(0, 0, S.W, S.H); var i, s, t, k, fade = S.t > DUR - 3 ? Math.max(0, (DUR - S.t) / 3) : 1;
    for (i = 0; i < S.sp.length; i++) { s = S.sp[i]; if (!s.alive || s.born > S.t) continue; g.drawImage(SPIDER[s.fr], Math.round(s.x - 4), Math.round(s.y - 3)); }
    for (i = 0; i < S.to.length; i++) {
      t = S.to[i]; g.save(); g.globalAlpha = fade; g.translate(Math.round(t.x), Math.round(t.y)); g.rotate(t.mode === "chew" ? Math.sin(S.t * 30) * .08 : t.r);
      k = t.s * t.sc; g.scale(k, k); g.drawImage(TOAST[t.sk][t.mode === "chew" ? t.mouth : (t.mouth && Math.random() < .5 ? 1 : 0)], -10, -10); g.restore();
    }
    for (i = 0; i < S.cr.length; i++) { k = S.cr[i]; g.fillStyle = k.c; g.fillRect(Math.round(k.x), Math.round(k.y), 1, 1); }
  }
  function frame(now) {
    if (!S) return; var dt = Math.min(.05, (now - S.last) / 1000); S.last = now;
    step(dt); if (!S) return;   /* step() peut terminer la catastrophe : plus rien a dessiner */
    draw(); raf = requestAnimationFrame(frame);
  }
  function finish(force) {
    if (!S) return; var h = host; cancelAnimationFrame(raf); clearTimeout(hardStop); window.removeEventListener("resize", onResize);
    var v = h.shadowRoot && h.shadowRoot.getElementById("v"); if (v) v.classList.remove("on");
    S = null; window.__poeToastCatastrophe.active = false;
    setTimeout(function () { if (h.parentNode) h.parentNode.removeChild(h); if (host === h) { host = null; msg = null; } }, force ? 50 : 2600);
  }
  window.__poeToastCatastrophe = function () { return start(); };
  window.__poeToastCatastrophe.active = false;
  window.__poeToastCatastrophe.stop = function () { finish(true); };
})();
