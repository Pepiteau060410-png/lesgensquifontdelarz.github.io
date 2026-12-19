/* =====================================================================
   MINIJEU DU MODE MULTIJOUEUR : LA CHASSE AUX ARACNUS (30 secondes)
   Des aracnus pixelanus sortent de leurs terriers : touche-les ! (+1) · dore = +5 · tartine a visage humain = -3
   window.__chasseAracnus(onEnd(score, meilleur))
   ===================================================================== */
(function () {
  "use strict";
  if (window.__chasseAracnus) return;
  var D = document, host = null, G = null, raf = 0, AC = null, BKEY = "yyChasseBest", DUR = 30;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} return AC; }
  function tone(f, ms, type, v, to) { var a = ac(); if (!a) return; try { var t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000); g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + ms / 1000 + .02); } catch (e) {} }
  function mk(w, h, fn) { var c = D.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); return c; }
  function rc(x, col, X, Y, W, H) { x.fillStyle = col; x.fillRect(X, Y, W, H); }
  function spider(gold) { return mk(9, 7, function (x) { var L = gold ? "#7a5a10" : "#2b1d14", B = gold ? "#ffd24a" : "#6b3b1a"; rc(x, L, 0, 1, 3, 1); rc(x, L, 0, 3, 3, 1); rc(x, L, 1, 5, 2, 1); rc(x, L, 1, 0, 2, 1); rc(x, L, 6, 1, 3, 1); rc(x, L, 6, 3, 3, 1); rc(x, L, 6, 5, 2, 1); rc(x, L, 6, 0, 2, 1); rc(x, B, 3, 2, 3, 3); rc(x, "#fff", 3, 2, 1, 1); rc(x, "#fff", 5, 2, 1, 1); if (gold) { rc(x, "#fff3b0", 4, 3, 1, 1); } }); }
  var HAIR = "#1d1620";
  function toast() { return mk(20, 21, function (x) { rc(x, "#8a4f1d", 2, 1, 7, 6); rc(x, "#8a4f1d", 11, 1, 7, 6); rc(x, "#8a4f1d", 1, 5, 18, 15); rc(x, "#f0d9a2", 3, 2, 5, 4); rc(x, "#f0d9a2", 12, 2, 5, 4); rc(x, "#f0d9a2", 2, 6, 16, 13); rc(x, "#dcc8b6", 5, 7, 10, 12); rc(x, HAIR, 5, 6, 10, 3); rc(x, HAIR, 6, 9, 3, 1); rc(x, HAIR, 11, 9, 3, 1); rc(x, "#fff", 6, 10, 3, 2); rc(x, HAIR, 7, 10, 1, 2); rc(x, "#fff", 11, 10, 3, 2); rc(x, HAIR, 12, 10, 1, 2); rc(x, HAIR, 7, 14, 6, 2); rc(x, "#7a4a4a", 9, 17, 2, 1); }); }
  var SP = null, SG = null, TS = null;
  var CSS = ":host{all:initial}*{box-sizing:border-box}#r{position:fixed;inset:0;z-index:2147483647;background:linear-gradient(#1f3a2a,#10241a);font-family:'Courier New',Courier,monospace;color:#2b1d14;touch-action:none;user-select:none;-webkit-user-select:none}canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges}" +
    "#hud{position:absolute;left:0;right:0;top:calc(8px + env(safe-area-inset-top,0px));display:flex;gap:12px;align-items:center;justify-content:center;pointer-events:none;font:700 18px 'Courier New',monospace;color:#fff;text-shadow:2px 2px 0 #000}#tm{flex:0 1 260px;height:14px;border:3px solid #111;background:#10241a}#tm i{display:block;height:100%;background:#ffd24a;width:100%}" +
    "#out{position:absolute;left:10px;top:calc(8px + env(safe-area-inset-top,0px));z-index:3;font:700 12px 'Courier New',monospace;padding:6px 10px;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;cursor:pointer;color:#2b1d14}" +
    "#dlg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,92vw);background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #111;padding:16px 18px;display:none;z-index:4;text-align:center}#dlg.on{display:block}#dn{font:700 15px Georgia,serif;letter-spacing:.1em;text-transform:uppercase;color:#a3241a;margin-bottom:8px}#dt{font:15px/1.5 Georgia,serif;white-space:pre-line}" +
    "#db{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;justify-content:center}#db button{font:700 14px 'Courier New',monospace;text-transform:uppercase;padding:10px 16px;background:#f4efe3;color:#2b1d14;border:3px solid #111;cursor:pointer;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111}#db button.go{background:#ffd34d}";
  function say(n, t, btns) { var r = G.r; r.getElementById("dn").textContent = n; r.getElementById("dt").textContent = t; var b = r.getElementById("db"); b.innerHTML = ""; btns.forEach(function (x) { var e = D.createElement("button"); e.textContent = x.t; if (x.c) e.className = x.c; e.onclick = function (ev) { ev.stopPropagation(); r.getElementById("dlg").classList.remove("on"); x.f(); }; b.appendChild(e); }); r.getElementById("dlg").classList.add("on"); }
  function size() { G.PX = innerWidth < 640 ? 3 : 4; G.cv.width = G.W = Math.ceil(innerWidth / G.PX); G.cv.height = G.H = Math.ceil(innerHeight / G.PX); G.g = G.cv.getContext("2d"); G.g.imageSmoothingEnabled = false; holes(); }
  function holes() { var c = 3, r = 3, hw = Math.min(G.W / (c + 1), 56), hh = Math.min((G.H - 40) / (r + 1), 40); G.holes = []; for (var j = 0; j < r; j++) for (var i = 0; i < c; i++) G.holes.push({ x: G.W / 2 + (i - 1) * hw * 1.25, y: 40 + (G.H - 40) / 2 + (j - 1) * hh * 1.3 + 10, m: null, w: hw * .9 }); }
  function start() {
    if (host) return; try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {}
    SP = SP || spider(false); SG = SG || spider(true); TS = TS || toast();
    host = D.createElement("div"); host.id = "yy-chasse-host"; D.documentElement.appendChild(host);
    var r = host.attachShadow({ mode: "open" }); r.innerHTML = "<style>" + CSS + "</style><div id='r'><canvas id='c'></canvas><button id='out' type='button'>← Quitter</button><div id='hud'><span id='sc'>0</span><div id='tm'><i></i></div></div><div id='dlg'><div id='dn'></div><div id='dt'></div><div id='db'></div></div></div>";
    G = { r: r, cv: r.getElementById("c"), state: "intro", t: 0, score: 0, last: performance.now(), pt: [], nxt: 0, onEnd: null }; size(); addEventListener("resize", size);
    r.getElementById("out").onclick = function () { close(); }; r.getElementById("c").addEventListener("pointerdown", tap);
    raf = requestAnimationFrame(frame);
    var best = 0; try { best = +localStorage.getItem(BKEY) || 0; } catch (e) {}
    say("La chasse aux aracnus", "Des aracnus pixelanus sortent de leurs terriers.\nTouche-les : +1 · doré : +5 · tartine à tête humaine : −3.\n" + DUR + " secondes." + (best ? "\nTon record : " + best : ""), [{ t: "C'est parti", c: "go", f: begin }, { t: "Plus tard", f: close }]);
  }
  function begin() { ac(); G.state = "play"; G.t = 0; G.score = 0; G.nxt = .4; G.holes.forEach(function (h) { h.m = null; }); G.r.getElementById("sc").textContent = "0"; tone(330, 200, "triangle", .05, 660); }
  function tap(e) {
    if (!G || G.state !== "play") return; ac(); var rc2 = G.cv.getBoundingClientRect(), x = (e.clientX - rc2.left) / rc2.width * G.W, y = (e.clientY - rc2.top) / rc2.height * G.H, best = null, bd = 1e9;
    G.holes.forEach(function (h) { if (!h.m) return; var d = (h.x - x) * (h.x - x) + (h.y - 6 - y) * (h.y - 6 - y); if (d < bd) { bd = d; best = h; } });
    if (best && bd < Math.pow(22, 2)) { var m = best.m; best.m = null; var pts = m.k === "gold" ? 5 : m.k === "toast" ? -3 : 1; G.score = Math.max(0, G.score + pts); G.r.getElementById("sc").textContent = G.score; tone(pts > 0 ? 600 + pts * 90 : 120, 110, pts > 0 ? "square" : "sawtooth", .06, pts > 0 ? 900 : 60); for (var i = 0; i < 8; i++) G.pt.push({ x: best.x, y: best.y - 6, vx: rnd(-40, 40), vy: rnd(-50, 0), l: rnd(.3, .7), c: pts > 0 ? "#ffd24a" : "#c0281e" }); }
  }
  function frame(now) {
    if (!G) return; var dt = Math.min(.05, (now - G.last) / 1000); G.last = now;
    if (G.state === "play") {
      G.t += dt; G.r.getElementById("tm").firstChild.style.width = Math.max(0, 100 - G.t / DUR * 100) + "%"; G.nxt -= dt;
      if (G.nxt <= 0) { var free = G.holes.filter(function (h) { return !h.m; }); if (free.length) { var h = free[Math.floor(Math.random() * free.length)], r = Math.random(), k = r < .12 ? "gold" : r < .3 ? "toast" : "spider"; h.m = { k: k, t: 0, life: (k === "gold" ? .65 : .95) - Math.min(.35, G.t / DUR * .35) }; } G.nxt = Math.max(.22, .6 - G.t / DUR * .35) + rnd(0, .15); }
      G.holes.forEach(function (h) { if (h.m) { h.m.t += dt; if (h.m.t > h.m.life) h.m = null; } });
      if (G.t >= DUR) finish();
    }
    for (var i = G.pt.length - 1; i >= 0; i--) { var p = G.pt[i]; p.l -= dt; p.vy += 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.l <= 0) G.pt.splice(i, 1); }
    draw(); raf = requestAnimationFrame(frame);
  }
  function draw() {
    var g = G.g, W = G.W, H = G.H; g.clearRect(0, 0, W, H); g.fillStyle = "#1a3a28"; g.fillRect(0, 0, W, H);
    for (var i = 0; i < 60; i++) { g.fillStyle = i % 3 ? "#1f4a32" : "#16301f"; g.fillRect((i * 37) % W, (i * 23) % H, 3, 1); }
    G.holes.forEach(function (h) {
      g.fillStyle = "#0b0705"; g.beginPath(); g.ellipse(h.x, h.y, h.w * .5, 7, 0, 0, 6.283); g.fill(); g.fillStyle = "#3a2615"; g.fillRect(Math.round(h.x - h.w * .5), Math.round(h.y - 1), Math.round(h.w), 1);
      if (h.m) { var up = Math.min(1, h.m.t * 7) * Math.min(1, (h.m.life - h.m.t) * 7), spr = h.m.k === "gold" ? SG : h.m.k === "toast" ? TS : SP, sw = spr.width, sh = spr.height, vis = Math.round(sh * up);
        g.save(); g.beginPath(); g.rect(h.x - 14, h.y - 30, 28, 30); g.clip(); g.drawImage(spr, Math.round(h.x - sw / 2), Math.round(h.y - vis), sw, sh); g.restore(); }
    });
    for (var j = 0; j < G.pt.length; j++) { var p = G.pt[j]; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
  }
  function finish() {
    G.state = "end"; var s = G.score, best = 0; try { best = +localStorage.getItem(BKEY) || 0; if (s > best) { localStorage.setItem(BKEY, String(s)); } } catch (e) {} var newRec = s > best; best = Math.max(best, s);
    [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { tone(f, 220, "triangle", .06); }, i * 120); });
    try { if (window.__chasseDone) window.__chasseDone(s, best); } catch (e) {}
    say("Temps écoulé !", "Score : " + s + " point" + (s > 1 ? "s" : "") + (newRec ? "  ★ Nouveau record !" : "") + "\nTon record : " + best + "\n(Ton score est annoncé dans le chat.)", [{ t: "Rejouer", c: "go", f: function () { begin(); } }, { t: "Quitter", f: close }]);
  }
  function close() { if (!G) return; cancelAnimationFrame(raf); removeEventListener("resize", size); var h = host; G = null; host = null; if (h && h.parentNode) h.parentNode.removeChild(h); }
  window.__chasseAracnus = start;
})();
