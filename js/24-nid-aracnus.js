/* ===== LE NID DES ARACNUS : l'interieur d'une imprimante (scene pixel art parcourable) ===== */
(function () {
  "use strict";
  if (window.__openNidWorld) return;
  var INK = "#0a0a0a", DOT = "#0b0b0b", open = false;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var AC = null;
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} return AC; }
  function beep(f, d, type, v, to, delay) {
    var a = ac(); if (!a) return; try {
      var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (delay || 0);
      o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d / 1000);
      g.gain.setValueAtTime(v || .04, t); g.gain.exponentialRampToValueAtTime(.0001, t + d / 1000); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d / 1000 + .03);
    } catch (e) {}
  }
  var SX = {
    tap: function () { beep(660, 60, "square", .04, 880); },
    open: function () { [523, 659, 784].forEach(function (f, i) { beep(f, 90, "triangle", .04, null, i * .07); }); },
    squeak: function () { beep(1200 + Math.random() * 500, 70, "square", .03, 1800); },
    talk: function () { beep(300 + Math.random() * 120, 30, "square", .02); },
    party: function () { [392, 523, 659, 784, 1047].forEach(function (f, i) { beep(f, 110, "triangle", .05, null, i * .06); }); },
    off: function () { beep(400, 200, "sawtooth", .04, 100); },
    print: function () { for (var i = 0; i < 6; i++) beep(900 + (i % 2) * 300, 25, "square", .025, null, i * .035); }
  };
  function mk(rows, pal) {
    var w = rows[0].length, h = rows.length, c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2; var x = c.getContext("2d");
    function occ(a, b) { return a >= 0 && b >= 0 && a < w && b < h && rows[b][a] !== "."; }
    x.fillStyle = INK;
    for (var b = -1; b <= h; b++) for (var a = -1; a <= w; a++) if (!occ(a, b) && (occ(a - 1, b) || occ(a + 1, b) || occ(a, b - 1) || occ(a, b + 1))) x.fillRect(a + 1, b + 1, 1, 1);
    for (b = 0; b < h; b++) for (a = 0; a < w; a++) { var ch = rows[b][a]; if (ch !== "." && pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(a + 1, b + 1, 1, 1); } }
    return c;
  }
  var CAB = function (trim) { return mk(["..BBBBBBBBBBBB..", ".BBBBBBBBBBBBBB.", ".BTTTTTTTTTTTTB.", ".BTSSSSSSSSSSTB.", ".BTSSSSSSSSSSTB.", ".BTSSSSSSSSSSTB.", ".BTSSSSSSSSSSTB.", ".BTSSSSSSSSSSTB.", ".BTTTTTTTTTTTTB.", ".BBBBBBBBBBBBBB.", "BBBBBLBBBBRBBBBB", "BBBBBBBBBBBBBBBB", "BBBBBBBBBBBBBBBB", "BDDDDDDDDDDDDDDB", "BBBBBBBBBBBBBBBB", "BBBBBBBBBBBBBBBB"], { B: "#5d665e", T: trim, S: "#000000", L: "#3aff6a", R: "#c8d0c4", D: "#3f473f" }); };
  var CABS = { a: CAB("#2f8a4a"), b: CAB("#8a928a"), c: CAB("#3a423a") };
  var CART = mk(["KKK", "KGK", "KKK", "KKK", "KKK"], { K: "#1c1f1c", G: "#3aff6a" });
  var LINES = [
    "Chut, c'est l'heure de la sieste de la Reine.", "Plus de papier. Encore. Toujours.", "Je suis ne dans un bourrage papier.",
    "Ici, on ne tisse pas, on imprime des points.", "PRONOTE, PRONOTE... meme dans mes reves.", "La cartouche est vide, mais moi je suis plein de points.",
    "Essaie l'heure fragile, elle est vraiment fragile.", "Les jeux sont a gauche. Moi, je reste pres du rouleau, il fait chaud.",
    "Tu es un Yoleyole ? Pardon : bonjour.", "J'ai huit pattes et aucun tiroir a papier."
  ];
  var PLINES = ["ON DANSE !!", "HUIT PATTES, HUIT FOIS PLUS DE RYTHME !", "Qui a allume la boule a facettes ?", "Plus fort, la basse !", "C'est PRONOTE qui offre la tournee !", "Je ne danse pas, je m'imprime en rythme."];
  var PARTY_COLS = ["#c8ffd8", "#3aff9a", "#ffffff", "#8aff6a", "#4acf7a"];

  window.__openNidWorld = function () {
    if (open || document.getElementById("nidw-host")) return;
    open = true; ac();
    var hooks = window.__yyNidHooks || {};
    var host = document.createElement("div"); host.id = "nidw-host"; document.body.appendChild(host);
    var sh = host.attachShadow({ mode: "open" });
    var oH = document.documentElement.style.overflow, oB = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    sh.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}' +
      '.wrap{position:fixed;inset:0;z-index:2147483635;height:100dvh;overflow:hidden;background:#4a544c;font-family:"Courier New",Courier,monospace;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;touch-action:none}' +
      'canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated;display:block;cursor:grab}canvas.drag{cursor:grabbing}' +
      'button{font:700 13px "Courier New",monospace;letter-spacing:.04em;color:#111;background:#f2f4ef;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:9px 13px;cursor:pointer;touch-action:pan-x pan-y;min-height:42px}button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}button:focus-visible{outline:3px dashed #3aff6a;outline-offset:2px}' +
      '#back{position:absolute;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));z-index:6}' +
      '#tr{position:absolute;right:calc(10px + env(safe-area-inset-right));top:calc(10px + env(safe-area-inset-top));z-index:6;display:flex;gap:8px}' +
      '.lab{position:absolute;left:0;top:0;z-index:4;text-align:center;pointer-events:none;color:#e8f5e0;font-weight:700;font-size:clamp(10px,2.8vw,14px);letter-spacing:.12em;white-space:nowrap;text-shadow:2px 2px 0 #000,-1px -1px 0 #000;will-change:transform}' +
      '.lab small{display:block;font-weight:400;font-size:.74em;letter-spacing:.06em;opacity:.85}' +
      '#l0,#l1{background:#5a3a22;border:4px solid #2b1d14;box-shadow:inset 0 0 0 3px #8a5a31,4px 4px 0 rgba(0,0,0,.35);padding:5px 14px;color:#ffe9a8;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;font-family:\"Courier New\",Courier,monospace;font-size:clamp(11px,3vw,16px);text-shadow:none}' +
      '#l0 small,#l1 small{margin-top:2px;letter-spacing:.06em;text-transform:none;color:#e8c98a;opacity:1;text-shadow:none}' +
      '#mm{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:6;display:flex;border:3px solid #111;box-shadow:3px 3px 0 #111;background:#111}' +
      '#mm button{border:0;box-shadow:none;border-radius:0;background:#3a423a;color:#cfd8cb;min-height:38px;padding:7px 18px;font-size:clamp(10px,2.9vw,12px)}#mm button.on{background:#f2f4ef;color:#111}#mm button+button{border-left:2px solid #111}' +
      '#say{position:absolute;left:50%;bottom:calc(66px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:7;max-width:min(92vw,420px);background:#fff;color:#111;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:8px 12px;font:14px/1.4 Georgia,serif;text-align:center;pointer-events:none}' +
      '#say b{display:block;font:700 10px "Courier New",monospace;letter-spacing:.14em;color:#2a7a3a;text-transform:uppercase;margin-bottom:2px}' +
      '#mq{position:absolute;left:0;right:0;top:calc(62px + env(safe-area-inset-top));z-index:5;pointer-events:none;overflow:hidden;white-space:nowrap;font-weight:700;color:#c8ffd8;font-size:clamp(14px,4.4vw,22px);letter-spacing:.18em;text-shadow:3px 3px 0 #000}#mq span{display:inline-block;animation:mq 12s linear infinite;padding-left:100%}@keyframes mq{to{transform:translateX(-100%)}}' +
      '.ov{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,12,10,.72)}' +
      '.box{width:min(480px,100%);max-height:100%;overflow-y:auto;background:#fff;color:#111;border:4px solid #111;box-shadow:8px 8px 0 #111;padding:16px;font-family:Georgia,serif}' +
      '.box h3{margin:0 0 6px;font-size:clamp(15px,4.4vw,19px);letter-spacing:.06em;text-transform:uppercase;color:#1f6a30}.box p{margin:0 0 10px;font-size:clamp(13px,3.7vw,15px);line-height:1.5}' +
      '.gm{display:flex;flex-direction:column;gap:8px;margin:10px 0}.gm button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:2px;font-family:Georgia,serif;font-size:15px;border-left-width:10px}.gm small{font-weight:400;color:#555;font-size:12px}.gm button[disabled]{opacity:.55;cursor:default}' +
      '.row{display:flex;gap:10px;justify-content:flex-end;margin-top:8px}' +
      '@media (prefers-reduced-motion:reduce){#mq span{animation:none;padding-left:0}}' +
      '</style><div class="wrap" id="w" role="dialog" aria-modal="true" aria-label="Le nid des Aracnus"><canvas id="cv"></canvas>' +
      '<div class="lab" id="l0">SALLE DES JEUX<small>tri pronote · l\'heure fragile</small></div>' +
      '<div class="lab" id="l1">LE NID DES ARACNUS<small>bienvenue dans l\'imprimante</small></div>' +
      '<div class="lab" id="lc0">TRI PRONOTE</div><div class="lab" id="lc1">L\'HEURE FRAGILE</div><div class="lab" id="lc2" style="opacity:.6">BIENTOT</div>' +
      '<button id="back" type="button">←︎ Gare</button><div id="tr"><button id="bj" type="button">Jeux</button></div>' +
      '<div id="mq" hidden><span id="mqs"></span></div><div id="say" hidden></div>' +
      '<div id="mm"><button id="m0" type="button">Jeux</button><button id="m1" type="button">Nid</button></div></div>';
    var $ = function (id) { return sh.getElementById(id); };
    var cv = $("cv"), g = cv.getContext("2d"), dk = document.createElement("canvas"), dg = dk.getContext("2d");
    var PX = 4, W = 100, H = 200, WL = 520, fy = 140, cam = 0, vel = 0, target = null, T = 0, raf = 0, alive = true, dragging = false, moved = 0, lastX = 0, modal = null, sayT = 0;
    var party = false, evAt = 0, evStart = 0, evEnd = 0, ballK = 0, spiders = [], motes = [], confetti = [], papers = [], hidden = false;
    var ZC = [.17, .68], FG = .08, FH = .17, FC = .26, NC = .68;
    function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function disc(x, y, r, c) { g.fillStyle = c; for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r * .5) g.fillRect(Math.round(x + dx), Math.round(y + dy), 1, 1); }
    function ell(cx, cy, rx, ry, c) { g.fillStyle = c; for (var dy = -ry; dy <= ry; dy++) { var w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry))); g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }
    function sx(wx, f) { return Math.round(wx - cam * (f == null ? 1 : f)); }
    function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0) / 4294967296; }

    /* ---------- musique (uniquement pendant l'evenement) ---------- */
    var mus = { on: false, next: 0, step: 0, t0: 0, timer: 0, noise: null };
    var BASS = [55, 0, 55, 0, 65.4, 0, 55, 0, 73.4, 0, 73.4, 0, 65.4, 0, 49, 0], ARP = [220, 262, 330, 392, 440, 392, 330, 262], BPM = 126, SD = 60 / BPM / 4;
    function note(t, f, d, type, v) { var a = AC; if (!a) return; var o = a.createOscillator(), gg = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); gg.gain.setValueAtTime(v, t); gg.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(gg); gg.connect(a.destination); o.start(t); o.stop(t + d + .02); }
    function playStep(st, t) {
      var a = AC; if (!a) return;
      if (st % 4 === 0) { var o = a.createOscillator(), gg = a.createGain(); o.type = "sine"; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + .14); gg.gain.setValueAtTime(.16, t); gg.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(gg); gg.connect(a.destination); o.start(t); o.stop(t + .18); }
      if (st % 2 === 1) { if (!mus.noise) { var len = a.sampleRate * .05, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; mus.noise = buf; } var s = a.createBufferSource(), hp = a.createBiquadFilter(), g2 = a.createGain(); s.buffer = mus.noise; hp.type = "highpass"; hp.frequency.value = 7000; g2.gain.value = .05; s.connect(hp); hp.connect(g2); g2.connect(a.destination); s.start(t); }
      var b = BASS[st % 16]; if (b) note(t, b, SD * 1.8, "triangle", .12);
      if (st >= 16) note(t, ARP[(st * 3) % 8] * (st % 8 > 5 ? 2 : 1), SD * .9, "square", .018);
    }
    function sched() { if (!AC || !mus.on) return; while (mus.next < AC.currentTime + .15) { playStep(mus.step, mus.next); mus.next += SD; mus.step = (mus.step + 1) % 32; } }
    function musStart() { var a = ac(); if (!a || mus.on) return; mus.on = true; mus.t0 = a.currentTime + .05; mus.next = mus.t0; mus.step = 0; mus.timer = setInterval(sched, 30); sched(); }
    function musStop() { mus.on = false; clearInterval(mus.timer); }
    function beatPhase() { if (mus.on && AC) { var b = (AC.currentTime - mus.t0) / (60 / BPM); return { p: ((b % 1) + 1) % 1, i: Math.floor(b) }; } var bb = T / (60000 / BPM); return { p: bb % 1, i: Math.floor(bb) }; }

    /* ---------- etat ---------- */
    function size() {
      var vw = innerWidth, vh = innerHeight;
      PX = Math.max(3, Math.round(Math.min(vh / 190, vw / 120)));
      W = Math.ceil(vw / PX); H = Math.ceil(vh / PX); cv.width = W; cv.height = H; dk.width = W; dk.height = H; g.imageSmoothingEnabled = false;
      fy = Math.round(H * .74); WL = Math.max(W * 2.3, 460); cam = Math.max(0, Math.min(WL - W, cam));
      spiders = []; for (var i = 0; i < 8; i++) { var z = i < 3 ? 0 : 1; spiders.push({ x: WL * (ZC[z] + (hash(i * 7) - .5) * .2), tx: 0, sp: .1 + hash(i * 3) * .12, p: hash(i) * 6, wait: hash(i * 5) * 120, id: i, mv: 0 }); spiders[i].tx = spiders[i].x; }
      motes = []; for (i = 0; i < 46; i++) motes.push({ x: hash(i * 9) * WL, y: hash(i * 5 + 2) * fy, s: .02 + hash(i) * .05, p: hash(i * 3) * 6 });
      confetti = []; for (i = 0; i < 70; i++) confetti.push({ x: WL * NC + (hash(i * 11) - .5) * W * 1.4, y: hash(i * 17) * H, v: .3 + hash(i * 3) * .5, c: ["#ffffff", "#111111", "#3aff9a", "#c8ffd8", "#8aff6a"][i % 5], p: hash(i) * 6 });
      papers = []; for (i = 0; i < 7; i++) papers.push({ x: hash(i * 23) * WL, y: fy * (.2 + hash(i * 29) * .4), p: hash(i) * 6, w: 11 + hash(i * 5) * 4, f: .7 + hash(i * 7) * .2 });
    }
    var LAMPS = [.14, .36, .6, .84];
    function lampPos() { return LAMPS.map(function (f) { return { x: WL * f, y: Math.round(H * .13) }; }); }

    /* ---------- les Aracnus : des nuages de points noirs ---------- */
    function jit(i, bucket) { return (hash(i * 31 + bucket * 7) - .5) * 1.5; }
    function cloud(cx, cy, sc, ph, moving, dotSz, mult, jump) {
      var T6 = T / 110, nb = 12 * mult, i, k, idx = 0;
      g.fillStyle = DOT;
      for (i = 0; i < nb; i++) { var a = i * 2.39996, r = Math.sqrt((i + .5) / nb), bx = Math.cos(a) * r * 3.6 * sc, by = Math.sin(a) * r * 2.6 * sc - 3 * sc; idx++; var bk = Math.floor(T6 + idx * .37 + ph); g.fillRect(Math.round(cx + bx + jit(idx, bk) * sc * .6), Math.round(cy + by - jump + jit(idx + 99, bk) * sc * .6), dotSz, dotSz); }
      var seg = 3 * mult;
      for (var leg = 0; leg < 8; leg++) {
        var side = leg < 4 ? -1 : 1, kk = leg % 4, swing = Math.sin(T / (moving ? 110 : 700) + ph + kk * 1.6 + (side > 0 ? 1.5 : 0)) * (moving ? 1.8 : .5) * sc / 2;
        var hx = side * 2.2 * sc, hy = (kk - 1.5) * 1.1 * sc - 3 * sc, knx = side * (5.2 + kk * .4) * sc, kny = hy - 2.2 * sc, fx = side * (7 + kk * 1.2) * sc + swing, fyy = 2.4 * sc - jump * 0;
        for (k = 0; k < seg; k++) { var t = k / seg; idx++; var bk2 = Math.floor(T6 + idx * .37 + ph); g.fillRect(Math.round(cx + hx + (knx - hx) * t + jit(idx, bk2) * sc * .5), Math.round(cy + hy + (kny - hy) * t - jump + jit(idx + 55, bk2) * sc * .5), dotSz, dotSz); }
        for (k = 0; k < seg; k++) { var t2 = (k + 1) / seg; idx++; var bk3 = Math.floor(T6 + idx * .37 + ph); g.fillRect(Math.round(cx + knx + (fx - knx) * t2 + jit(idx, bk3) * sc * .5), Math.round(cy + kny + (fyy - kny) * t2 - jump + jit(idx + 77, bk3) * sc * .5), dotSz, dotSz); }
      }
      g.fillStyle = "#e8efe4"; g.fillRect(Math.round(cx - sc), Math.round(cy - 4 * sc - jump), dotSz > 1 ? 2 : 1, 1); g.fillRect(Math.round(cx + sc), Math.round(cy - 4 * sc - jump), dotSz > 1 ? 2 : 1, 1);
    }

    /* ---------- decor : interieur d'imprimante ---------- */
    function gear(cx, cy, r, a, c) { disc(cx, cy, r, c); for (var i = 0; i < 10; i++) { var an = a + i / 10 * 6.2832; R(cx + Math.cos(an) * (r + 2) - 1, cy + Math.sin(an) * (r + 2) - 1, 3, 3, c); } disc(cx, cy, Math.max(1, r - 4), "#3a423a"); }
    function drawBack() {
      for (var y = 0; y < fy; y++) { var t = y / fy; R(0, y, W, 1, "rgb(" + Math.round(104 - 28 * t) + "," + Math.round(116 - 28 * t) + "," + Math.round(106 - 28 * t) + ")"); }
      /* panneaux et vis */
      for (var i = -1; i < 14; i++) { var px = sx(i * 46 + 6, .8); if (px < -4 || px > W + 4) continue; R(px, 0, 1, fy, "#3a423a"); R(px + 1, 0, 1, fy, "#8a948a"); R(px + 4, 6, 2, 2, "#2f372f"); R(px + 4, fy - 8, 2, 2, "#2f372f"); }
      /* engrenages lointains */
      [[.12, .52, 14], [.31, .3, 9], [.52, .6, 12], [.78, .34, 16], [.95, .6, 8]].forEach(function (gd, k) { var gx = sx(WL * gd[0], .4); if (gx < -24 || gx > W + 24) return; gear(gx, Math.round(fy * gd[1]), gd[2], (T / 4000) * (k % 2 ? 1 : -1) + k, "#6c766d"); });
      /* grilles de ventilation */
      [.24, .66, .9].forEach(function (f) { var gx = sx(WL * f, .8); if (gx < -20 || gx > W + 20) return; R(gx - 9, fy * .52, 18, 14, "#2f372f"); for (var s = 0; s < 5; s++) R(gx - 7, fy * .52 + 2 + s * 2.6, 14, 1, "#7a847a"); });
      /* rail de la tete d'impression */
      R(0, 6, W, 4, "#2b322b"); R(0, 6, W, 1, "#8a948a"); R(0, 10, W, 2, "#1c211c");
      var span = WL * 1.1, cp = ((T / 22) % (span * 2)); var carr = cp < span ? cp : span * 2 - cp, cx = sx(carr - WL * .05, 1);
      R(cx - 7, 4, 15, 12, INK); R(cx - 6, 5, 13, 10, "#59625a"); R(cx - 6, 5, 13, 2, "#8a948a"); R(cx - 4, 12, 3, 4, "#111"); R(cx + 1, 12, 3, 4, "#111");
      R(cx + 5, 7, 1, 1, Math.floor(T / 300) % 2 ? "#3aff6a" : "#1f6a30");
      if (Math.floor(T / 90) % 3 === 0) R(cx - 3 + (Math.floor(T / 90) % 2) * 4, 17 + (Math.floor(T / 45) % 20), 1, 1, DOT);
      /* cables pendants */
      for (i = 0; i < 6; i++) { var cxx = sx(hash(i * 41) * WL, .9); if (cxx < -10 || cxx > W + 10) continue; for (var k = 0; k < 26 + hash(i) * 30; k++) R(cxx + Math.round(Math.sin(k / 6 + i) * 3), 12 + k, 1, 1, "#1c211c"); }
    }
    function drawFloor() {
      var by = fy;
      /* rouleau d'entrainement */
      var bands = ["#2b322b", "#59625a", "#8a948a", "#59625a", "#2b322b"]; for (var b = 0; b < 5; b++) R(0, by + b * 2, W, 2, bands[b]);
      for (var x = -((cam * 1.2 | 0) % 14); x < W; x += 14) R(x, by, 1, 10, "#1c211c");
      /* bac a papier : tranche de feuilles empilees */
      for (var y = by + 10; y < H; y += 2) { R(0, y, W, 1, ((y - by) / 2 | 0) % 2 ? "#cfd5ca" : "#b7bfb3"); }
      for (var xx = -((cam | 0) % 30); xx < W; xx += 30) R(xx, by + 10, 1, H - by, "#a1aa9d");
      /* piste de danse (evenement uniquement) */
      if (ballK > 0) { var p0 = sx(WL * NC) - 63, bp = beatPhase(); for (var tx = 0; tx < 14; tx++) for (var ty = 0; ty < 3; ty++) { var x1 = p0 + tx * 9, y1 = by + 12 + ty * 9; if (x1 > W || x1 + 9 < 0) continue; var on = ((tx + ty + bp.i) % 3 === 0 || (tx * 3 + ty + bp.i * 2) % 7 === 0); g.globalAlpha = Math.min(1, ballK * 1.2); R(x1, y1, 8, 8, on ? PARTY_COLS[(tx + ty + bp.i) % 5] : ((tx + ty) % 2 ? "#6a746a" : "#58625a")); } g.globalAlpha = 1; }
    }
    function drawPapers() {
      papers.forEach(function (pp) { var x = sx(pp.x, pp.f), y = Math.round(pp.y + Math.sin(T / 1300 + pp.p) * 3); if (x < -20 || x > W + 20) return; R(x, y, pp.w, pp.w * 1.3, INK); R(x + 1, y + 1, pp.w - 2, pp.w * 1.3 - 2, "#e8ece4"); for (var l = 0; l < 4; l++) R(x + 2, y + 3 + l * 3, pp.w - 4 - (l % 2) * 3, 1, "#3a423a"); });
    }
    function drawGames() {
      var defs = [{ f: FG, s: CABS.a, on: 1 }, { f: FH, s: CABS.b, on: 1 }, { f: FC, s: CABS.c, on: 0 }];
      defs.forEach(function (d, i) {
        var x = sx(WL * d.f) - 9, y = fy - 14;
        g.drawImage(d.s, x, y);
        var sxp = x + 4, syp = y + 4;
        if (d.on) {
          R(sxp, syp, 10, 5, "#a8d878");
          if (i === 0) { for (var r = 0; r < 4; r++) R(sxp + 1, syp + r, 3 + (Math.floor(T / 400 + r * 2) % 6), 1, "#1c2a14"); }
          else { var a = T / 500; R(sxp + 4 + Math.cos(a) * 3, syp + 2 + Math.sin(a) * 1.5, 2, 2, "#1c2a14"); R(sxp + 1, syp + 4, 8, 1, "#1c2a14"); if (Math.floor(T / 350) % 2) R(sxp + 4, syp, 2, 1, "#1c2a14"); }
        } else { R(sxp, syp, 10, 5, "#2b322b"); if (Math.floor(T / 700) % 2) R(sxp + 3, syp + 1, 4, 3, "#59625a"); }
        ell(x + 8, fy + 11, 9, 1, "rgba(0,0,0,.3)");
      });
    }
    function drawNest() {
      var cx = sx(WL * NC), by = fy + 8;
      /* bourrage papier : le nid */
      [[-26, 2, 14, 5], [-14, 0, 16, 7], [0, -1, 18, 8], [14, 0, 16, 7], [26, 2, 14, 5], [-6, -4, 14, 5], [8, -5, 14, 5]].forEach(function (e, i) { ell(cx + e[0], by + e[1] - 2, e[2], e[3], INK); ell(cx + e[0], by + e[1] - 2, e[2] - 1, e[3] - 1, i % 2 ? "#dfe3da" : "#f0f2ec"); R(cx + e[0] - e[2] + 4, by + e[1] - 3, e[2] * 2 - 8, 1, "#9aa496"); });
      for (var i = -30; i < 32; i += 6) { R(cx + i, by - 9 + (i * 3 % 5), 3, 1, "#8a948a"); }
      /* cartouches vides */
      [[-38, 0], [-33, 3], [35, 1], [41, 3]].forEach(function (c, k) { g.drawImage(CART, cx + c[0], by - 6 + c[1] % 2); if (Math.floor(T / 800 + k) % 5 === 0) R(cx + c[0] + 2, by - 5, 1, 1, "#3aff6a"); });
      /* la Reine qui dort : un gros nuage de points */
      cloud(cx, by - 12 + Math.round(Math.sin(T / 900)), 3, 1, false, 2, 3, 0);
      var z = (T / 700) % 3; for (var q = 0; q < 3; q++) { var zz = (z + q) % 3; g.globalAlpha = 1 - zz / 3; R(cx + 14 + zz * 3 + q, by - 28 - zz * 5, 2, 2, DOT); } g.globalAlpha = 1;
      /* lampes tubes */
      lampPos().forEach(function (l, k) { var x = sx(l.x); R(x, 12, 1, l.y - 10, "#2b322b"); R(x - 7, l.y, 15, 4, INK); R(x - 6, l.y + 1, 13, 2, Math.floor(T / 130 + k * 7) % 53 === 0 ? "#6a766a" : "#d8ead0"); });
    }
    function drawBall() {
      if (ballK <= 0) return;
      var bx = sx(WL * NC), by = Math.round(-12 + (fy * .34 + 12) * Math.min(1, ballK)), a = T / 900;
      R(bx, 0, 1, by - 9, "#c8d0c4"); disc(bx, by, 9, INK); disc(bx, by, 8, "#aab4a8");
      for (var i = -8; i <= 8; i += 3) for (var j = -8; j <= 8; j += 3) { if (i * i + j * j > 60) continue; var ph = (Math.floor((i + j + a * 12)) % 4 + 4) % 4; R(bx + i, by + j, 2, 2, ph === 0 ? "#ffffff" : ph === 1 ? "#7a867a" : ph === 2 ? "#dde6da" : "#5a665a"); }
    }
    function drawSpiders(bp) {
      spiders.forEach(function (s) {
        var jump = 0, cx = sx(s.x);
        if (party && Math.abs(s.x - WL * NC) < W * .8) jump = Math.round(Math.abs(Math.sin((bp.p + s.p) * 3.14)) * 5);
        if (cx < -16 || cx > W + 16) return;
        cloud(cx, fy + 9, 1, s.p, s.mv > 0 || party, 1, 1, jump);
      });
    }
    function drawMotes() { g.fillStyle = "rgba(10,10,10,.5)"; motes.forEach(function (m) { var x = sx((m.x + Math.sin(T / 2000 + m.p) * 6 + T * m.s * .01) % WL, 1), y = (m.y + Math.sin(T / 1500 + m.p) * 4); if (x < 0 || x > W) return; g.fillRect(x, Math.round(y), 1, 1); }); }
    function lightsPass() {
      dg.globalCompositeOperation = "source-over"; dg.clearRect(0, 0, W, H);
      dg.fillStyle = ballK > 0 ? "rgba(6,10,8," + (.5 - .22 * Math.min(1, ballK)) + ")" : "rgba(6,10,8,.5)"; dg.fillRect(0, 0, W, H);
      dg.globalCompositeOperation = "destination-out";
      function hole(x, y, r, a) { var gr = dg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(0,0,0," + a + ")"); gr.addColorStop(1, "rgba(0,0,0,0)"); dg.fillStyle = gr; dg.fillRect(x - r, y - r, r * 2, r * 2); }
      lampPos().forEach(function (l, i) { hole(sx(l.x), l.y + 6, 50 + Math.sin(T / 300 + i) * 2, .95); });
      [FG, FH].forEach(function (f) { hole(sx(WL * f), fy - 4, 28, .9); });
      hole(sx(WL * NC), fy, 38, .6);
      var sc = ((T / 7000) % 1.3 - .15) * WL; hole(sx(sc), H * .5, 38, .8);
      if (ballK > 0) hole(sx(WL * NC), fy * .4, 90 * Math.min(1, ballK), 1);
      g.drawImage(dk, 0, 0);
      g.globalCompositeOperation = "lighter";
      function glow(x, y, r, col) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      lampPos().forEach(function (l) { glow(sx(l.x), l.y + 6, 36, "rgba(170,230,160,.2)"); });
      glow(sx(WL * FG), fy - 4, 24, "rgba(80,255,120,.28)"); glow(sx(WL * FH), fy - 4, 24, "rgba(190,220,190,.18)");
      var sc2 = ((T / 7000) % 1.3 - .15) * WL; g.fillStyle = "rgba(210,255,215,.16)"; g.fillRect(sx(sc2) - 1, 12, 3, fy - 12);
      g.globalCompositeOperation = "source-over";
    }
    function partyFx(bp) {
      var bx = sx(WL * NC), by = Math.round(fy * .34), k = Math.min(1, ballK);
      g.globalCompositeOperation = "lighter"; g.globalAlpha = .17 * k;
      for (var i = 0; i < 7; i++) { var ang = Math.PI / 2 + Math.sin(T / 600 + i * 1.1) * 1.1, len = H * 1.1; g.fillStyle = PARTY_COLS[(i + 1) % 5]; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(ang - .05) * len, by + Math.sin(ang - .05) * len); g.lineTo(bx + Math.cos(ang + .05) * len, by + Math.sin(ang + .05) * len); g.closePath(); g.fill(); }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      for (i = 0; i < 36; i++) { var rx = (hash(i * 5) * W + T * .01 * (i % 3 + 1)) % W, ry = (hash(i * 9 + 1) * fy + Math.sin(T / 700 + i) * 4); R(rx, ry, 2, 2, PARTY_COLS[(i + bp.i) % 5]); }
      confetti.forEach(function (c) { c.y += c.v; if (c.y > H) c.y = -2; var x = sx(c.x + Math.sin(T / 400 + c.p) * 3); if (x > -2 && x < W + 2) R(x, c.y, 2, 2, c.c); });
      if (bp.p < .12) { g.globalAlpha = .12 * (1 - bp.p / .12) * k; R(0, 0, W, H, "#ffffff"); g.globalAlpha = 1; }
    }
    function draw() {
      var bp = beatPhase();
      drawBack(); drawPapers(); drawFloor(); drawGames(); drawNest(); drawBall(); drawMotes();
      lightsPass();
      if (ballK > 0) partyFx(bp);
      drawSpiders(bp);
      var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.5)"); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    }
    function placeLabels() {
      [["l0", ZC[0], fy * .2], ["l1", ZC[1], fy * .17], ["lc0", FG, fy - 24], ["lc1", FH, fy - 24], ["lc2", FC, fy - 24]].forEach(function (l) {
        var el = $(l[0]), x = sx(WL * l[1]) * PX, y = l[2] * PX;
        el.style.transform = "translate(" + Math.round(x - el.offsetWidth / 2) + "px," + Math.round(y) + "px)";
      });
    }

    /* ---------- interactions ---------- */
    function clampCam() { cam = Math.max(0, Math.min(WL - W, cam)); }
    function goTo(f) { target = Math.max(0, Math.min(WL - W, WL * f - W / 2)); }
    cv.addEventListener("pointerdown", function (e) { dragging = true; moved = 0; lastX = e.clientX; vel = 0; target = null; cv.classList.add("drag"); try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    cv.addEventListener("pointermove", function (e) { if (!dragging) return; var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); cam -= dx / PX; vel = -dx / PX; clampCam(); });
    function endDrag(e) { if (!dragging) return; dragging = false; cv.classList.remove("drag"); if (moved < 7) clickAt(e.clientX, e.clientY); }
    cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", function () { dragging = false; cv.classList.remove("drag"); });
    cv.addEventListener("wheel", function (e) { e.preventDefault(); cam += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / PX * .8; target = null; clampCam(); }, { passive: false });
    function clickAt(cx, cy) {
      var r = cv.getBoundingClientRect(), lx = (cx - r.left) / PX + cam, ly = (cy - r.top) / PX;
      if (Math.abs(lx - WL * FG) < 10 && ly > fy - 18 && ly < fy + 14) { SX.tap(); playPronote(); return; }
      if (Math.abs(lx - WL * FH) < 10 && ly > fy - 18 && ly < fy + 14) { SX.tap(); playHeure(); return; }
      if (Math.abs(lx - WL * FC) < 10 && ly > fy - 18 && ly < fy + 14) { SX.off(); say("Console", "Hors service : un Aracnu a mache le cable. Prochain jeu bientot."); return; }
      if (Math.abs(lx - WL * NC) < 22 && ly > fy - 26 && ly < fy + 10) { SX.squeak(); say("La Reine", "Zzz... PRONOTE... zzz... (la Reine dort, ne la reveille pas)"); return; }
      for (var i = 0; i < spiders.length; i++) if (Math.abs(spiders[i].x - lx) < 9 && Math.abs(ly - (fy + 6)) < 12) { SX.squeak(); spiders[i].wait = 90; spiders[i].tx = spiders[i].x; var L = party ? PLINES : LINES; say("Aracnu", L[Math.floor(Math.random() * L.length)]); return; }
    }
    function say(who, txt) {
      var el = $("say"), i = 0; el.hidden = false; clearTimeout(sayT); el.innerHTML = "<b>" + who + "</b><span id='st'></span>"; var sp = el.querySelector("#st");
      (function t() { if (!alive || !sp.isConnected) return; i++; sp.textContent = txt.slice(0, i); if (i % 3 === 1) SX.talk(); if (i < txt.length) sayT = setTimeout(t, 20); else sayT = setTimeout(function () { if (alive) el.hidden = true; }, 4200); })();
    }
    /* evenement aleatoire : la fete (impossible a declencher soi-meme) */
    function startEvent() { party = true; evStart = performance.now(); evEnd = evStart + 32000; SX.party(); musStart(); $("mq").hidden = false; var txt = "LES ARACNUS PIXELANUS FONT LA FETE ★ "; $("mqs").textContent = txt + txt + txt; goTo(NC); say("Aracnu", "Oh... quelque chose descend du plafond !"); }
    function endEvent() { party = false; evEnd = 0; musStop(); $("mq").hidden = true; SX.off(); say("Aracnu", "Bon. C'etait la fete. Retour au bourrage papier."); }
    function playPronote() { if (hooks.pronote) { hostHide(true); hooks.pnClosed = function () { hostHide(false); }; hooks.pronote(); } }
    function playHeure() { if (window.__openHeure) { hostHide(true); window.__openHeure(function () { hostHide(false); }); } }
    function hostHide(h) { hidden = h; host.style.display = h ? "none" : ""; if (party) { if (h) musStop(); else musStart(); } }
    function closeModal() { if (!modal) return; modal.remove(); modal = null; }
    function showModal(html) { closeModal(); modal = document.createElement("div"); modal.className = "ov"; modal.innerHTML = html; $("w").appendChild(modal); return modal; }
    $("bj").onclick = function () {
      SX.open(); var r = {}; try { r = JSON.parse(lsGet("yy_heure_v1")) || {}; } catch (e) {}
      var m = showModal('<div class="box"><h3>Menu des jeux</h3><p>Les Aracnus ont installe quelques consoles dans la salle de gauche.</p><div class="gm">' +
        '<button id="g0" type="button" style="border-left-color:#2f8a4a">TRI PRONOTE<small>Remets l\'emploi du temps dans l\'ordre avant l\'aube.</small></button>' +
        '<button id="g1" type="button" style="border-left-color:#8a928a">L\'HEURE FRAGILE<small>Trois heures de reflexes.' + (r.s1 ? " Meilleur : " + r.s1 + " ms." : "") + '</small></button>' +
        '<button disabled type="button" style="border-left-color:#3a423a">??? <small>Prochain jeu. Un Aracnu a mache le cable.</small></button></div>' +
        '<div class="row"><button id="x" type="button">Fermer</button></div></div>');
      m.querySelector("#x").onclick = closeModal; m.querySelector("#g0").onclick = function () { closeModal(); playPronote(); }; m.querySelector("#g1").onclick = function () { closeModal(); playHeure(); };
    };
    $("m0").onclick = function () { SX.tap(); goTo(ZC[0]); }; $("m1").onclick = function () { SX.tap(); goTo(ZC[1]); };
    function onKey(e) {
      if (hidden) return;
      if (modal) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeModal(); } return; }
      if (e.key === "ArrowLeft") { cam -= 22; target = null; clampCam(); e.preventDefault(); } else if (e.key === "ArrowRight") { cam += 22; target = null; clampCam(); e.preventDefault(); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); exit(); }
    }
    document.addEventListener("keydown", onKey, true);
    function close() {
      if (!alive) return; alive = false; cancelAnimationFrame(raf); musStop(); clearTimeout(sayT); document.removeEventListener("keydown", onKey, true); window.removeEventListener("resize", size);
      host.remove(); open = false; document.documentElement.style.overflow = oH; document.body.style.overflow = oB; hooks.pnClosed = null;
    }
    function exit() { close(); if (hooks.back) hooks.back(); }
    $("back").onclick = function () { SX.tap(); exit(); };
    window.addEventListener("resize", size);

    function updateMM() { var c = cam + W / 2, z = c < WL * .43 ? 0 : 1; ["m0", "m1"].forEach(function (id, i) { var b = $(id), on = i === z; if (b.classList.contains("on") !== on) b.classList.toggle("on", on); }); }
    function frame(ts) {
      if (!alive) return; raf = requestAnimationFrame(frame);
      if (hidden) return; T = ts;
      if (!dragging) { if (target != null) { var d = target - cam; cam += d * .12; if (Math.abs(d) < .3) target = null; } else if (Math.abs(vel) > .02) { cam += vel; vel *= .93; } clampCam(); }
      if (evAt && ts >= evAt && !party && !modal) { evAt = 0; startEvent(); }
      if (party) { ballK = Math.min(1.2, ballK + .012); if (evEnd && performance.now() > evEnd) endEvent(); } else if (ballK > 0) ballK = Math.max(0, ballK - .02);
      spiders.forEach(function (s) { s.mv = 0; if (s.wait > 0) { s.wait--; return; } if (Math.abs(s.tx - s.x) < 1) { s.tx = Math.max(10, Math.min(WL - 10, s.x + (hash(Math.floor(T / 100) + s.id * 7 + s.p * 100) - .5) * 70)); s.wait = 40 + hash(s.id + T) * 160; } else { s.mv = 1; s.x += Math.sign(s.tx - s.x) * (party ? s.sp * 2 : s.sp); } });
      draw(); placeLabels(); updateMM();
    }
    size(); cam = Math.max(0, Math.min(WL - W, WL * NC - W / 2));
    raf = requestAnimationFrame(frame);
    /* un tiers des visites : l'evenement se declenche, a un moment imprevisible */
    if (Math.random() < 1 / 3) evAt = performance.now() + 9000 + Math.random() * 30000;
    setTimeout(function () { if (alive && !party && !modal) say("Aracnu", "Bienvenue dans l'imprimante. Glisse pour visiter. Les jeux sont a gauche."); }, 900);
  };
})();
