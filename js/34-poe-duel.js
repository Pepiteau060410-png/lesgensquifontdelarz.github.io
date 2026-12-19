/* =====================================================================
   LE COMBAT CONTRE LE POE TOASTER : liberer les aracnus pixelanus manges par les tartines.
   Des tartines a visage humain sont lancees vers toi : touche-les (clic / doigt) avant qu'elles tombent par terre.
   Victoire : les aracnus reviennent (accueil + gare), trophee pour la maison + cosmetique « Nuee de pixelanus ».
   API : window.__poeToasterFight()   window.__poeFreed()
   ===================================================================== */
(function () {
  "use strict";
  if (window.__poeToasterFight) return;
  var KEY = "yy_poe_freed_v1", EATEN_KEY = "yy_aracnus_eaten_v1", NEED = 20, LIVES = 5;
  var host = null, S = null, raf = 0, AC = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} return AC; }
  function tone(f, ms, type, v, to) { var a = ac(); if (!a) return; try { var t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000); g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + ms / 1000 + .02); } catch (e) {} }
  function mk(w, h, fn) { var c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); return c; }
  function rc(x, col, X, Y, W, H) { x.fillStyle = col; x.fillRect(X, Y, W, H); }
  var HAIR = "#1d1620", SK = ["#dcc8b6", "#e8d2bd", "#cfd9bd", "#e6bfa8", "#c9c3d6"];
  function toastSprite(open, skin) {
    return mk(20, 21, function (x) {
      rc(x, "#8a4f1d", 2, 1, 7, 6); rc(x, "#8a4f1d", 11, 1, 7, 6); rc(x, "#8a4f1d", 1, 5, 18, 15);
      rc(x, "#f0d9a2", 3, 2, 5, 4); rc(x, "#f0d9a2", 12, 2, 5, 4); rc(x, "#f0d9a2", 2, 6, 16, 13); rc(x, "#fbeccb", 3, 7, 14, 1);
      rc(x, skin, 5, 7, 10, 12); rc(x, HAIR, 5, 6, 10, 3); rc(x, HAIR, 4, 7, 1, 4); rc(x, HAIR, 15, 7, 1, 3); rc(x, HAIR, 7, 5, 4, 1);
      rc(x, HAIR, 6, 9, 3, 1); rc(x, HAIR, 11, 9, 3, 1); rc(x, "#fff", 6, 10, 3, 2); rc(x, HAIR, 7, 10, 1, 2); rc(x, "#fff", 11, 10, 3, 2); rc(x, HAIR, 12, 10, 1, 2);
      rc(x, "#b89a88", 9, 11, 2, 3); rc(x, HAIR, 7, 14, 6, 2); rc(x, HAIR, 6, 15, 1, 2); rc(x, HAIR, 13, 15, 1, 2);
      if (open) { rc(x, "#3a0f12", 8, 17, 4, 2); rc(x, "#d86a7a", 9, 18, 2, 1); } else rc(x, "#7a4a4a", 9, 17, 2, 1);
    });
  }
  function heavySprite(open) { var c = toastSprite(open, SK[3]), x = c.getContext("2d"); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(90,40,0,.5)"; x.fillRect(0, 0, 20, 21); x.globalCompositeOperation = "source-over"; rc(x, "#ffd24a", 1, 5, 1, 14); rc(x, "#ffd24a", 18, 5, 1, 14); rc(x, "#ffd24a", 2, 19, 16, 1); return c; }
  var HEAVY = [heavySprite(false), heavySprite(true)];
  var TOAST = SK.map(function (s) { return [toastSprite(false, s), toastSprite(true, s)]; });
  function spiderSprite(f) {
    return mk(9, 7, function (x) { var L = "#2b1d14", o = f ? 1 : 0;
      rc(x, L, 0, 1 + o, 3, 1); rc(x, L, 0, 3 - o, 3, 1); rc(x, L, 1, 5 - o, 2, 1); rc(x, L, 1, 0 + o, 2, 1); rc(x, L, 6, 1 + o, 3, 1); rc(x, L, 6, 3 - o, 3, 1); rc(x, L, 6, 5 - o, 2, 1); rc(x, L, 6, 0 + o, 2, 1);
      rc(x, "#6b3b1a", 3, 2, 3, 3); rc(x, "#8a5a2a", 3, 2, 1, 1); rc(x, "#fff", 3, 2, 1, 1); rc(x, "#fff", 5, 2, 1, 1); });
  }
  var SPIDER = [spiderSprite(0), spiderSprite(1)];
  /* le grille-pain a tete humaine (E. A. Poe, modele Corbeau), 44 x 34 */
  function poeSprite(mood) {   /* mood : 0 calme, 1 ouvre la bouche, 2 touche, 3 vaincu */
    return mk(44, 34, function (x) {
      var CH = "#b9bcc4", CH2 = "#8a8c96", CH3 = "#d8dae2", K = "#2a1c10";
      rc(x, "#000", 2, 31, 40, 2);                                   /* ombre */
      rc(x, CH2, 3, 14, 38, 17); rc(x, CH, 3, 14, 38, 14); rc(x, CH3, 4, 15, 36, 2); rc(x, CH2, 3, 28, 38, 3);   /* corps */
      rc(x, K, 9, 13, 14, 2); rc(x, K, 27, 13, 8, 2);                /* fentes */
      rc(x, "#c0392b", 40, 18, 3, 8); rc(x, "#7a1f16", 40, 24, 3, 2);   /* levier */
      rc(x, CH2, 6, 30, 5, 3); rc(x, CH2, 33, 30, 5, 3);             /* pieds */
      /* la tete sort de la fente */
      var hx = 11, hy = 0, skin = mood === 3 ? "#cfd9bd" : "#e8cf9a";
      rc(x, skin, hx, hy + 2, 14, 13); rc(x, "#1d1620", hx - 1, hy, 16, 5); rc(x, "#1d1620", hx - 2, hy + 2, 2, 7); rc(x, "#1d1620", hx + 14, hy + 2, 2, 6);   /* cheveux */
      rc(x, "#1d1620", hx + 2, hy + 6, 4, 1); rc(x, "#1d1620", hx + 8, hy + 6, 4, 1);   /* sourcils */
      if (mood === 3) { rc(x, "#fff", hx + 2, hy + 7, 4, 1); rc(x, "#fff", hx + 8, hy + 7, 4, 1); rc(x, K, hx + 3, hy + 7, 2, 1); rc(x, K, hx + 9, hy + 7, 2, 1); }
      else { rc(x, "#fff", hx + 2, hy + 7, 4, 3); rc(x, mood === 2 ? "#d42a1e" : K, hx + 4, hy + 7, 2, 3); rc(x, "#fff", hx + 8, hy + 7, 4, 3); rc(x, mood === 2 ? "#d42a1e" : K, hx + 10, hy + 7, 2, 3); }
      rc(x, "#b89a88", hx + 6, hy + 9, 2, 3);                        /* nez */
      rc(x, "#1d1620", hx + 3, hy + 12, 8, 2); rc(x, "#1d1620", hx + 2, hy + 13, 1, 2); rc(x, "#1d1620", hx + 11, hy + 13, 1, 2);   /* moustache */
      if (mood === 1 || mood === 2) { rc(x, "#3a0f12", hx + 5, hy + 14, 4, 2); } else if (mood === 3) { rc(x, "#7a4a4a", hx + 5, hy + 15, 4, 1); }
      /* le corbeau sur le toit */
      rc(x, "#111", 30, 8, 8, 5); rc(x, "#111", 36, 6, 4, 3); rc(x, "#e8b830", 40, 7, 2, 1); rc(x, "#fff", 38, 7, 1, 1); rc(x, "#111", 28, 11, 3, 2);
    });
  }
  var POE = [poeSprite(0), poeSprite(1), poeSprite(2), poeSprite(3)];

  var CSS = ":host{all:initial}*{box-sizing:border-box}#r{position:fixed;inset:0;z-index:2147483647;background:#0d0906;font-family:'Courier New',Courier,monospace;color:#2b1d14;touch-action:none;user-select:none;-webkit-user-select:none}" +
    "canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;display:block}" +
    "#hud{position:absolute;left:0;right:0;top:calc(8px + env(safe-area-inset-top,0px));display:flex;gap:10px;align-items:center;justify-content:center;pointer-events:none;padding:0 10px}" +
    "#hp{flex:0 1 320px;height:16px;border:3px solid #111;background:#2a1c10;box-shadow:3px 3px 0 #000}#hp i{display:block;height:100%;background:linear-gradient(#ff6a3a,#c0281e);width:100%;transition:width .2s}" +
    "#lv{font:700 18px 'Courier New',monospace;letter-spacing:2px;color:#fff;text-shadow:2px 2px 0 #000;white-space:nowrap}" +
    "#out{position:absolute;left:10px;top:calc(8px + env(safe-area-inset-top,0px));z-index:3;font:700 12px 'Courier New',monospace;padding:6px 10px;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;cursor:pointer;color:#2b1d14}" +
    "#dlg{position:absolute;left:50%;bottom:calc(8% + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(620px,92vw);background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #111;padding:16px 18px;display:none;z-index:4}#dlg.on{display:block}" +
    "#dn{font:700 13px Georgia,serif;letter-spacing:.12em;text-transform:uppercase;color:#a3241a;margin-bottom:6px}#dt{font:15px/1.5 Georgia,serif;white-space:pre-line}" +
    "#db{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;justify-content:flex-end}#db button{font:700 14px 'Courier New',monospace;letter-spacing:1px;text-transform:uppercase;padding:10px 16px;background:#f4efe3;color:#2b1d14;border:3px solid #111;cursor:pointer;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111}#db button:active{transform:translate(2px,2px)}#db button.go{background:#ffd34d}" +
    "#flash{position:absolute;inset:0;background:#c0281e;opacity:0;pointer-events:none;transition:opacity .25s}";
  function size() { S.PX = innerWidth < 640 ? 3 : 4; S.cv.width = S.W = Math.ceil(innerWidth / S.PX); S.cv.height = S.H = Math.ceil(innerHeight / S.PX); S.g = S.cv.getContext("2d"); S.g.imageSmoothingEnabled = false; }
  function say(name, text, buttons) {
    var d = S.r.getElementById("dlg"); S.r.getElementById("dn").textContent = name; S.r.getElementById("dt").textContent = text;
    var b = S.r.getElementById("db"); b.innerHTML = ""; (buttons || []).forEach(function (x) { var e = document.createElement("button"); e.textContent = x.t; if (x.c) e.className = x.c; e.onclick = function (ev) { ev.stopPropagation(); d.classList.remove("on"); x.f(); }; b.appendChild(e); });
    d.classList.add("on");
  }
  function start() {
    if (host) return;
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
    host = document.createElement("div"); host.id = "poe-duel-host"; document.documentElement.appendChild(host);
    var r = host.attachShadow({ mode: "open" });
    r.innerHTML = "<style>" + CSS + "</style><div id='r'><canvas id='c'></canvas><div id='flash'></div><button id='out' type='button'>← Fuir</button><div id='hud'><div id='hp'><i></i></div><div id='lv'></div></div><div id='dlg'><div id='dn'></div><div id='dt'></div><div id='db'></div></div></div>";
    S = { r: r, cv: r.getElementById("c"), t: 0, to: [], cr: [], sp: [], conf: [], fw: [], fwT: 0, win: 0, hits: 0, lives: LIVES, acc: 0, state: "intro", poeT: 0, mood: 0, last: performance.now(), shake: 0, endT: 0 };
    size(); addEventListener("resize", onResize);
    r.getElementById("out").onclick = function () { close(false); };
    r.getElementById("c").addEventListener("pointerdown", onTap);
    document.body.style.overflow = "hidden";
    hud(); raf = requestAnimationFrame(frame);
    var freed = window.__poeFreed(); 
    say("E. A. Poe, modèle Corbeau", freed ? "« Tiens, le libérateur. Mes tartines sont à nouveau affamées. »\n(Touche les tartines avant qu'elles tombent par terre. " + NEED + " tartines à repousser.)" : "« Nevermore. Tu reviens pour tes petites araignées ? Elles étaient délicieuses. »\n(Touche les tartines avant qu'elles tombent par terre : " + NEED + " à repousser, " + LIVES + " vies. Certaines sont rapides, les croûtonnées demandent 2 coups. Toucher dans le vide t'étourdit, et ne touche rien quand le Poe se protège.)", [{ t: "Affronter", c: "go", f: begin }, { t: "Plus tard", f: function () { close(false); } }]);
  }
  function onResize() { if (S) size(); }
  function begin() { ac(); S.state = "fight"; S.t = 0; S.hits = 0; S.lives = LIVES; S.to = []; S.acc = 0.8; S.mood = 0; S.stun = 0; S.shield = 0; S.shT = 8; S.missT = []; S.ft = []; hud(); tone(196, 400, "sawtooth", .05, 120); }
  function hud() { if (!S) return; S.r.getElementById("hp").firstChild.style.width = Math.max(0, 100 - S.hits / NEED * 100) + "%"; var h = ""; for (var i = 0; i < LIVES; i++) h += i < S.lives ? "♥" : "♡"; S.r.getElementById("lv").textContent = h; }
  function float(x, y, txt, c) { S.ft.push({ x: x, y: y, t: 0, txt: txt, c: c || "#fff" }); }
  function onTap(e) {
    if (!S || S.state !== "fight") return; ac();
    var rect = S.cv.getBoundingClientRect(), x = (e.clientX - rect.left) / rect.width * S.W, y = (e.clientY - rect.top) / rect.height * S.H, best = null, bd = 1e9, i, now = performance.now();
    if (S.stun > 0) { tone(100, 60, "square", .02); return; }
    /* le Poe se protege : toucher maintenant est puni */
    if (S.shield > 0) { S.stun = .9; S.hits = Math.max(0, S.hits - 1); S.shake = .25; float(x, y, "BOUCLIER !", "#ffd24a"); tone(150, 220, "sawtooth", .06, 70); hud(); return; }
    for (i = 0; i < S.to.length; i++) { var t = S.to[i], d = (t.x - x) * (t.x - x) + (t.y - y) * (t.y - y), rr = (14 + (t.big ? 5 : 0)) / Math.max(.8, S.PX / 4); if (d < rr * rr && d < bd) { bd = d; best = t; } }
    if (best) {
      best.hp--; best.flash = .18;
      if (best.hp > 0) { tone(240, 90, "square", .05); float(best.x, best.y - 10, "CRAC !", "#f0d9a2"); for (i = 0; i < 5; i++) S.cr.push({ x: best.x, y: best.y, vx: rnd(-30, 30), vy: rnd(-40, 0), l: rnd(.3, .6), c: "#6b3b1a" }); return; }
      S.to.splice(S.to.indexOf(best), 1); S.hits++; S.mood = 2; S.poeT = .35; tone(520 + S.hits * 25, 90, "square", .06); tone(180, 120, "sawtooth", .04);
      for (i = 0; i < 9; i++) S.cr.push({ x: best.x, y: best.y, vx: rnd(-40, 40), vy: rnd(-50, 10), l: rnd(.4, .9), c: pick(["#f0d9a2", "#8a4f1d", "#6b3b1a"]) });
      hud(); if (S.hits >= NEED) win();
    } else {
      /* toucher dans le vide : etourdi, et encore plus si on s'acharne */
      S.stun = .5; S.missT.push(now); S.missT = S.missT.filter(function (q) { return now - q < 3200; }); float(x, y, "RATÉ", "#ff7a6a"); tone(120, 140, "square", .04, 80);
      if (S.missT.length >= 3) { S.stun = 1.6; S.missT = []; float(S.W / 2, S.H - 30, "ÉTOURDI !", "#ff4a3a"); S.shake = .2; tone(90, 300, "sawtooth", .06, 50); }
    }
  }
  /* une vague = 1 a 4 tartines en meme temps, de vitesses et de types differents (normale, rapide, croutonnee a 2 coups) */
  function spawnWave() {
    var h = S.hits, n = 1 + (h > 3 && Math.random() < .5 ? 1 : 0) + (h > 8 && Math.random() < .45 ? 1 : 0) + (h > 14 && Math.random() < .35 ? 1 : 0), vb = 24 + h * 1.5;
    for (var k = 0; k < n && S.to.length < 7; k++) {
      var r = Math.random(), type = h >= 5 && r < .2 ? "heavy" : h >= 2 && r < .5 ? "fast" : "norm", mult = type === "fast" ? rnd(1.6, 2.1) : type === "heavy" ? rnd(.55, .75) : rnd(.8, 1.3), vy = vb * mult;
      var tx = S.W * ((k + .5 + rnd(-.3, .3)) / n), sx = S.W / 2 + rnd(-8, 8), sy = 28 + rnd(0, 10), T = (S.H - sy) / vy;
      S.to.push({ x: sx, y: sy, vx: (tx - sx) / T + rnd(-5, 5), vy: vy, r: rnd(-.5, .5), vr: rnd(-1.4, 1.4), sk: Math.floor(Math.random() * TOAST.length), m: 0, mt: 0, wob: rnd(0, 6), wf: rnd(2, 5), wa: h > 4 && Math.random() < .45 ? rnd(8, 20) : 0, type: type, hp: type === "heavy" ? 2 : 1, big: type === "heavy", small: type === "fast", flash: 0 });
    }
    S.mood = 1; S.poeT = .25; tone(300, 120, "triangle", .03, 140);
  }
  function step(dt) {
    S.t += dt; if (S.poeT > 0) { S.poeT -= dt; if (S.poeT <= 0) S.mood = S.state === "won" ? 3 : 0; }
    var i, t;
    if (S.state === "fight") {
      if (S.stun > 0) S.stun -= dt;
      if (S.shield > 0) { S.shield -= dt; if (S.shield <= 0) { S.acc = .3; tone(660, 160, "triangle", .04); } }
      else {
        S.acc -= dt; if (S.acc <= 0) { spawnWave(); S.acc = Math.max(.8, 2.1 - S.hits * .06) + rnd(0, .6); }
        if (!S.to.length && S.hits >= 3) { S.shT -= dt; if (S.shT <= 0) { S.shield = 2.3; S.shT = rnd(9, 13); S.mood = 3; S.poeT = 0; tone(220, 500, "sawtooth", .05, 440); } }
      }
      for (i = S.to.length - 1; i >= 0; i--) {
        t = S.to[i]; t.wob += dt * t.wf; t.x += (t.vx + Math.cos(t.wob) * t.wa) * dt; t.y += t.vy * dt; t.r += t.vr * dt; t.mt += dt; if (t.mt > .3) { t.mt = 0; t.m ^= 1; } if (t.flash > 0) t.flash -= dt;
        t.x = Math.max(6, Math.min(S.W - 6, t.x));
        if (t.y > S.H - 6) {
          S.to.splice(i, 1); S.lives--; S.shake = .3; S.r.getElementById("flash").style.opacity = ".45"; setTimeout(function () { if (S) S.r.getElementById("flash").style.opacity = "0"; }, 160); tone(90, 300, "sawtooth", .07, 50); hud();
          if (S.lives <= 0) { lose(); break; }
        }
      }
      for (i = S.ft.length - 1; i >= 0; i--) { S.ft[i].t += dt; if (S.ft[i].t > 1) S.ft.splice(i, 1); }
    } else if (S.state === "won") {
      S.to.forEach(function (q) { q.y += 40 * dt; q.vx *= .98; });
      /* les aracnus sortent du grille-pain et s'enfuient vers l'accueil */
      S.acc -= dt; if (S.acc <= 0 && S.sp.length < 70 && S.t - S.endT < 3.2) { S.acc = .05; var a = rnd(0, 6.283); S.sp.push({ x: S.W / 2 + rnd(-8, 8), y: 34, vx: Math.cos(a) * rnd(30, 70), vy: Math.abs(Math.sin(a)) * rnd(20, 60) + 10, f: 0, ft: 0, life: rnd(2.5, 4) }); }
      S.sp.forEach(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; s.ft += dt; if (s.ft > .1) { s.ft = 0; s.f ^= 1; } });
      S.sp = S.sp.filter(function (s) { return s.life > 0 && s.x > -10 && s.x < S.W + 10 && s.y < S.H + 10; });
    }
    if (S.state === "won") {
      S.win += dt; S.fwT -= dt;
      if (S.fwT <= 0 && S.win < 6) { S.fwT = rnd(.25, .5); var fx = rnd(S.W * .15, S.W * .85), fy = rnd(S.H * .15, S.H * .5), col = pick(["#ff4a5a", "#ffd24a", "#4ab0ff", "#4aff9a", "#ff6ac8"]); tone(rnd(300, 700), 220, "triangle", .04, 80); for (i = 0; i < 28; i++) { var an = i / 28 * 6.283; S.fw.push({ x: fx, y: fy, vx: Math.cos(an) * rnd(24, 52), vy: Math.sin(an) * rnd(24, 52), l: rnd(.7, 1.2), c: i % 3 ? col : "#fff" }); } }
      for (i = S.fw.length - 1; i >= 0; i--) { var f = S.fw[i]; f.l -= dt; f.vy += 40 * dt; f.vx *= .98; f.x += f.vx * dt; f.y += f.vy * dt; if (f.l <= 0) S.fw.splice(i, 1); }
      S.conf.forEach(function (q) { q.ph += dt * 4; q.x += (q.vx + Math.sin(q.ph) * 10) * dt; q.y += q.vy * dt; if (q.y > S.H + 4 && S.win < 5) { q.y = -4; q.x = rnd(0, S.W); } });
    }
    for (i = S.cr.length - 1; i >= 0; i--) { var c = S.cr[i]; c.l -= dt; c.vy += 90 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.l <= 0) S.cr.splice(i, 1); }
    if (S.shake > 0) S.shake -= dt;
  }
  function draw() {
    var g = S.g, W = S.W, H = S.H, i, t, sx = S.shake > 0 ? Math.round(rnd(-2, 2)) : 0, sy = S.shake > 0 ? Math.round(rnd(-2, 2)) : 0;
    g.setTransform(1, 0, 0, 1, sx, sy); g.fillStyle = "#0d0906"; g.fillRect(-4, -4, W + 8, H + 8);
    /* la piece : mur de pierre sombre, sol de planches */
    for (i = 0; i < 40; i++) { g.fillStyle = (i % 3) ? "#161009" : "#1b140c"; g.fillRect(((i * 37) % W), ((i * 53) % (H - 30)), 22 + (i % 5) * 6, 2); }
    g.fillStyle = "#1f150e"; g.fillRect(0, H - 14, W, 14); g.fillStyle = "#2a1c10"; for (i = 0; i < W; i += 14) g.fillRect(i, H - 14, 1, 14); g.fillStyle = "#3a2615"; g.fillRect(0, H - 14, W, 1);
    var bob = Math.round(Math.sin(S.t * 2) * 1), poe = POE[S.state === "lost" ? 0 : S.mood];
    var jump = S.state === "won" && S.win < 3.2 ? -Math.round(Math.abs(Math.sin(S.win * 9)) * 7) : 0;
    g.drawImage(poe, Math.round(W / 2 - 22), 4 + bob + jump);
    for (i = 0; i < S.sp.length; i++) { var s = S.sp[i]; g.drawImage(SPIDER[s.f], Math.round(s.x - 4), Math.round(s.y - 3)); }
    for (i = 0; i < S.to.length; i++) { t = S.to[i]; g.save(); g.translate(Math.round(t.x), Math.round(t.y)); g.rotate(t.r); var sc0 = t.big ? 1.3 : t.small ? .8 : 1; g.scale(sc0, sc0); if (t.flash > 0 && Math.floor(S.t * 40) % 2) g.globalAlpha = .55; g.drawImage(t.big ? HEAVY[t.m] : TOAST[t.sk][t.m], -10, -10); g.restore(); }
    if (S.state === "fight" && S.shield > 0) { g.strokeStyle = "rgba(255,210,74," + (.55 + Math.sin(S.t * 14) * .3) + ")"; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, 20, 30, 0, 6.283); g.stroke(); g.fillStyle = "rgba(255,210,74,.12)"; g.fill(); g.font = "bold 8px 'Courier New',monospace"; g.textAlign = "center"; g.fillStyle = "#ffd24a"; g.fillText("BOUCLIER ! NE TOUCHE PAS", W / 2, 54); }
    if (S.state === "fight" && S.stun > 0) { g.fillStyle = "rgba(192,40,30,.10)"; g.fillRect(0, 0, W, H); }
    if (S.ft) { g.font = "bold 8px 'Courier New',monospace"; g.textAlign = "center"; for (i = 0; i < S.ft.length; i++) { var q2 = S.ft[i]; g.globalAlpha = Math.max(0, 1 - q2.t); g.fillStyle = "#000"; g.fillText(q2.txt, q2.x + 1, q2.y - q2.t * 12 + 1); g.fillStyle = q2.c; g.fillText(q2.txt, q2.x, q2.y - q2.t * 12); } g.globalAlpha = 1; }
    for (i = 0; i < S.cr.length; i++) { var k = S.cr[i]; g.fillStyle = k.c; g.fillRect(Math.round(k.x), Math.round(k.y), 1, 1); }
    if (S.state === "won") {
      for (i = 0; i < S.fw.length; i++) { var f = S.fw[i]; g.fillStyle = f.c; g.globalAlpha = Math.min(1, f.l * 1.6); g.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); } g.globalAlpha = 1;
      for (i = 0; i < S.conf.length; i++) { var q = S.conf[i]; g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y), q.w, 2); }
      var sc = 1 + Math.sin(S.win * 6) * .06, bw = Math.min(W - 8, 150), bx = Math.round(W / 2 - bw / 2), by = Math.round(H * .44);
      if (S.win < 7) { g.save(); g.translate(W / 2, by + 10); g.scale(sc, sc); g.fillStyle = "#111"; g.fillRect(-bw / 2 - 2, -12, bw + 4, 26); g.fillStyle = "#ffd24a"; g.fillRect(-bw / 2, -10, bw, 22); g.fillStyle = "#fff3b0"; g.fillRect(-bw / 2, -10, bw, 3);
        g.font = "bold 13px 'Courier New',monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#7a1510"; g.fillText("VICTOIRE !", 1, 2); g.fillStyle = "#c0281e"; g.fillText("VICTOIRE !", 0, 1); g.restore(); }
    }
  }
  function frame(now) { if (!S) return; var dt = Math.min(.05, (now - S.last) / 1000); S.last = now; step(dt); if (!S) return; draw(); raf = requestAnimationFrame(frame); }
  function lose() {
    S.state = "lost"; S.to = []; tone(110, 700, "sawtooth", .07, 40);
    say("E. A. Poe, modèle Corbeau", "« Nevermore. »\nUne tartine te tombe sur le pied. Les aracnus restent dans le grille-pain.", [{ t: "Réessayer", c: "go", f: function () { S.state = "intro"; begin(); } }, { t: "Fuir", f: function () { close(false); } }]);
  }
  function win() {
    S.state = "won"; S.mood = 3; S.endT = S.t; S.acc = 0; S.win = 0; S.fwT = 0;
    for (var q = 0; q < 140; q++) S.conf.push({ x: rnd(0, S.W), y: rnd(-S.H * .8, 0), vx: rnd(-8, 8), vy: rnd(18, 46), c: pick(["#ff4a5a", "#ffd24a", "#4ab0ff", "#4aff9a", "#ff6ac8", "#fff"]), w: Math.random() < .5 ? 2 : 1, ph: rnd(0, 6.28) });
    S.r.getElementById("flash").style.background = "#fff"; S.r.getElementById("flash").style.opacity = ".8"; setTimeout(function () { if (S) { S.r.getElementById("flash").style.opacity = "0"; } }, 120); S.to.forEach(function (q) { for (var i = 0; i < 6; i++) S.cr.push({ x: q.x, y: q.y, vx: rnd(-30, 30), vy: rnd(-30, 10), l: rnd(.4, .9), c: "#f0d9a2" }); }); S.to = [];
    [784, 988, 1175, 1568].forEach(function (f, i) { setTimeout(function () { tone(f, 260, "triangle", .07); }, i * 140); });
    var first = !window.__poeFreed(); window.__poeLiberate(first);
    setTimeout(function () {
      if (!S) return;
      say("E. A. Poe, modèle Corbeau", "« …D'accord. D'accord ! Reprenez vos araignées. »\nDes centaines d'aracnus pixelanus sortent en courant du grille-pain : ils rentrent à l'accueil et à la gare.", [{ t: "Continuer", c: "go", f: function () {
        if (!first) { close(true); return; }
        say("Trophée obtenu", "🏆 Trophée des Pixelanus libérés\nÀ poser dans ta maison (Articleland → Maison → édition → Accessoires).\n\n🕷️ Cosmétique « Nuée de pixelanus »\nDes milliers de petits points noirs te suivent au sol. À équiper chez le styliste du château (Effet de particules).", [{ t: "Super !", c: "go", f: function () { close(true); } }]);
      } }]);
    }, 3200);
  }
  function close(won) {
    if (!S) return; cancelAnimationFrame(raf); removeEventListener("resize", onResize); var h = host; S = null; host = null; if (h && h.parentNode) h.parentNode.removeChild(h); document.body.style.overflow = "";
    try { if (won && window.__poeFightDone) window.__poeFightDone(); } catch (e) {}
  }
  window.__poeFreed = function () { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  /* recompense : aracnus de retour + trophee de maison + cosmetique */
  window.__poeLiberate = function (first) {
    try { if (window.__aracnusEaten) window.__aracnusEaten(false); } catch (e) {}
    try { localStorage.removeItem(EATEN_KEY); } catch (e) {}
    if (first) {
      try { localStorage.setItem(KEY, "1"); } catch (e) {}
      try { if (window.__yyHome && window.__yyHome.grant) window.__yyHome.grant("trophee_pixelanus"); } catch (e) {}
      try { if (window.__yyCosm && window.__yyCosm.grantSwarm) window.__yyCosm.grantSwarm(); } catch (e) {}
    }
  };
  window.__poeDuelDebug = function () { return S; };
  /* menu debug (159753 puis ↑↓↑↓) */
  function debugMenu() {
    var h = document.getElementById("yy-host"), r = h && h.shadowRoot; if (!r) return false;
    var box = r.querySelector(".yy-debug-box"), cl = r.getElementById("yyDebugClose"); if (!box || !cl) return false; if (box.querySelector("[data-yp]")) return true;
    var t = document.createElement("h3"); t.style.marginTop = "16px"; t.textContent = "Poe Toaster (test)"; t.setAttribute("data-yp", "1"); box.insertBefore(t, cl);
    function add(label, fn) { var b = document.createElement("button"); b.setAttribute("data-yp", "1"); b.textContent = label; b.addEventListener("click", function () { var d = r.getElementById("yyDebug"); if (d) d.classList.remove("yy-show"); try { fn(); } catch (e) {} }); box.insertBefore(b, cl); }
    add("🍞 Faire manger les aracnus (comme le grille-pain)", function () { if (window.__aracnusEaten) window.__aracnusEaten(true); });
    add("⚔ Lancer le combat contre le Poe Toaster", function () { start(); });
    add("🕷 Libérer les aracnus tout de suite (récompenses comprises)", function () { window.__poeLiberate(!window.__poeFreed()); });
    add("♻ Oublier la libération (pour retester la récompense)", function () { try { localStorage.removeItem(KEY); } catch (e) {} });
    return true;
  }
  var dbgTries = 0, dbgIv = setInterval(function () { if (debugMenu() || ++dbgTries > 80) clearInterval(dbgIv); }, 700);
  window.__poeToasterFight = start;
  window.__poeFightDone = function () { try { var m = document.getElementById("yy-host"); } catch (e) {} };
})();
