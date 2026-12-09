/* ===== NID : L'HEURE FRAGILE (3 heures de reflexes) ===== */
(function () {
  "use strict";
  if (window.__openHeure) return;
  var INK = "#0a0510", open = false;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function rec() { try { return JSON.parse(lsGet("yy_heure_v1")) || {}; } catch (e) { return {}; } }
  function saveRec(o) { lsSet("yy_heure_v1", JSON.stringify(o)); }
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
    ring: function () { beep(1320, 90, "square", .06); beep(1320, 90, "square", .06, null, .12); },
    ok: function () { [784, 988, 1319].forEach(function (f, i) { beep(f, 90, "triangle", .05, null, i * .07); }); },
    bad: function () { beep(180, 220, "sawtooth", .05, 90); },
    hit: function () { beep(240, 160, "square", .06, 70); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { beep(f, 130, "triangle", .05, null, i * .09); }); },
    tick: function () { beep(900, 25, "square", .03); }
  };
  function mk(rows, pal) {
    var w = rows[0].length, h = rows.length, c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2; var x = c.getContext("2d");
    function occ(a, b) { return a >= 0 && b >= 0 && a < w && b < h && rows[b][a] !== "."; }
    x.fillStyle = INK;
    for (var b = -1; b <= h; b++) for (var a = -1; a <= w; a++) if (!occ(a, b) && (occ(a - 1, b) || occ(a + 1, b) || occ(a, b - 1) || occ(a, b + 1))) x.fillRect(a + 1, b + 1, 1, 1);
    for (b = 0; b < h; b++) for (a = 0; a < w; a++) { var ch = rows[b][a]; if (ch !== "." && pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(a + 1, b + 1, 1, 1); } }
    return c;
  }
  var SPIDER = mk([".S.....S.", "..S.P.S..", "S.PPPPP.S", ".SPWPWPS.", "S.PPPPP.S", "..S...S.."], { S: "#4a2f6a", P: "#b565ff", W: "#ffffff" });
  var SPIDER2 = mk([".S.....S.", "S.S.P.S.S", "..PPPPP..", ".SPWPWPS.", "..PPPPP..", ".S.....S."], { S: "#4a2f6a", P: "#b565ff", W: "#ffffff" });
  var TISSUE = mk(["WWWWW", "WWLWW", "WLWWL", "WWWWW"], { W: "#ffffff", L: "#cfe3ff" });

  var STAGES = [
    { t: "Heure 1 : la sonnerie", d: "Attends le DRING, puis touche l'ecran le plus vite possible. 5 essais. Trop tot, et ca ne compte pas !" },
    { t: "Heure 2 : l'aiguille fragile", d: "L'aiguille tourne. Touche l'ecran quand elle passe dans la zone verte. La zone rapetisse et l'aiguille accelere. 3 erreurs max." },
    { t: "Heure 3 : survie en foret de mouchoirs", d: "Glisse ton doigt pour deplacer l'Aracnus. Evite les mouchoirs sales qui tombent et tiens 25 secondes. 3 vies." }
  ];

  window.__openHeure = function (onClose) {
    if (open || document.getElementById("heure-host")) return;
    open = true; ac();
    var host = document.createElement("div"); host.id = "heure-host"; document.body.appendChild(host);
    var sh = host.attachShadow({ mode: "open" });
    var oH = document.documentElement.style.overflow, oB = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    sh.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}' +
      '.wrap{position:fixed;inset:0;z-index:2147483640;height:100dvh;display:flex;flex-direction:column;background:#2a1d44;color:#fff;font-family:"Courier New",Courier,monospace;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;overflow:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}' +
      'button{font:700 13px "Courier New",monospace;letter-spacing:.04em;color:#2b1d14;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:9px 13px;cursor:pointer;touch-action:pan-x pan-y;min-height:42px}button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}button.y{background:#ffd84a}' +
      '.top{display:flex;align-items:center;gap:10px;padding:10px 12px;flex:none}.ttl{flex:1;text-align:center;font-weight:700;letter-spacing:.1em;font-size:clamp(11px,3.3vw,15px);color:#ffe9a8}.hud{font-size:clamp(11px,3.2vw,14px);color:#cfc2ee;text-align:right;min-width:70px}' +
      '.stage{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 10px 10px}' +
      '.cvw{position:relative;width:min(100%,520px);height:100%;max-height:760px;border:4px solid #111;box-shadow:6px 6px 0 #111;background:#150e26;overflow:hidden;touch-action:none}' +
      'canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated;display:block}' +
      '.ov{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:rgba(10,5,16,.82);text-align:center;overflow-y:auto}' +
      '.ov h3{margin:0;font-size:clamp(15px,4.6vw,20px);letter-spacing:.06em;color:#ffd84a;text-transform:uppercase}.ov p{margin:0;font-size:clamp(12px,3.5vw,14px);line-height:1.5;color:#e8e0ff;max-width:380px}' +
      '.btns{display:flex;flex-direction:column;gap:8px;width:min(100%,340px)}.btns button{width:100%;text-align:left;display:flex;justify-content:space-between;gap:8px}.btns small{font-weight:400;color:#5a4a3a}' +
      '.big{position:absolute;left:0;right:0;top:12%;text-align:center;z-index:3;pointer-events:none;font-weight:700;font-size:clamp(22px,8vw,40px);letter-spacing:.08em;text-shadow:3px 3px 0 #111}' +
      '</style><div class="wrap" role="dialog" aria-modal="true" aria-label="L\'heure fragile"><div class="top"><button id="q" type="button">←︎ Nid</button><div class="ttl" id="tt">L\'HEURE FRAGILE</div><div class="hud" id="hud"></div></div>' +
      '<div class="stage"><div class="cvw" id="cw"><canvas id="cv"></canvas><div class="big" id="big"></div><div class="ov" id="ov"></div></div></div></div>';
    var $ = function (id) { return sh.getElementById(id); };
    var cv = $("cv"), g = cv.getContext("2d"), cw = $("cw"), ov = $("ov"), big = $("big"), hud = $("hud");
    var W = 100, H = 160, PX = 4, raf = 0, alive = true, stage = -1, T = 0, S = null, timers = [];
    function later(fn, ms) { var id = setTimeout(function () { if (alive) fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function size() { var r = cw.getBoundingClientRect(); PX = Math.max(3, Math.round(Math.min(r.width / 100, r.height / 150))); W = Math.max(40, Math.floor(r.width / PX)); H = Math.max(60, Math.floor(r.height / PX)); cv.width = W; cv.height = H; g.imageSmoothingEnabled = false; }
    function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0) / 4294967296; }
    function bg(col) { R(0, 0, W, H, col || "#150e26"); for (var i = 0; i < 50; i++) { var x = hash(i * 7) * W, y = hash(i * 13 + 1) * H; R(x, y, 1, 1, (Math.floor(T / 400) + i) % 7 ? "#3a2d5a" : "#8a7ab0"); } }
    /* ---------- menu ---------- */
    function menu() {
      stage = -1; cancelAnimationFrame(raf); clearTimers(); S = null; big.textContent = ""; hud.textContent = ""; $("tt").textContent = "L'HEURE FRAGILE";
      var r = rec();
      var rs = [r.s1 ? "meilleur : " + r.s1 + " ms" : "pas encore joue", r.s2 ? "record : " + r.s2 + " touches" : "pas encore joue", r.s3 ? "reussi " + r.s3 + " fois" : "pas encore joue"];
      ov.hidden = false;
      ov.innerHTML = '<h3>L\'heure fragile</h3><p>Les Aracnus ont perdu la notion du temps. Trois heures de reflexes pour la retrouver.</p><div class="btns">' +
        STAGES.map(function (s, i) { return '<button data-i="' + i + '" type="button">' + s.t.split(" : ")[0] + ' <small>' + rs[i] + '</small></button>'; }).join("") + '</div>';
      ov.querySelectorAll("button").forEach(function (b) { b.onclick = function () { SX.tap(); intro(+b.getAttribute("data-i")); }; });
      drawLoop(function () { bg(); });
    }
    function intro(i) {
      stage = i; $("tt").textContent = STAGES[i].t.toUpperCase();
      ov.hidden = false; ov.innerHTML = '<h3>' + STAGES[i].t + '</h3><p>' + STAGES[i].d + '</p><div class="btns"><button class="y" id="go" type="button" style="justify-content:center">Commencer</button><button id="bk" type="button" style="justify-content:center">Retour</button></div>';
      ov.querySelector("#go").onclick = function () { SX.tap(); ov.hidden = true; [s1, s2, s3][i](); };
      ov.querySelector("#bk").onclick = function () { SX.tap(); menu(); };
      drawLoop(function () { bg(); });
    }
    function end(title, text, again) {
      cancelAnimationFrame(raf); clearTimers();
      ov.hidden = false; ov.innerHTML = '<h3>' + title + '</h3><p>' + text + '</p><div class="btns"><button class="y" id="ag" type="button" style="justify-content:center">Rejouer</button><button id="mn" type="button" style="justify-content:center">Menu des heures</button></div>';
      ov.querySelector("#ag").onclick = function () { SX.tap(); ov.hidden = true; again(); };
      ov.querySelector("#mn").onclick = function () { SX.tap(); menu(); };
    }
    function drawLoop(fn) { cancelAnimationFrame(raf); (function f(ts) { if (!alive) return; T = ts; fn(ts); raf = requestAnimationFrame(f); })(performance.now()); }
    /* ---------- heure 1 : sonnerie ---------- */
    function clockSprite(cx, cy, ring, shake) {
      var x = cx + (ring ? Math.round(Math.sin(T / 25) * 1.5) : 0), y = cy;
      R(x - 15, y - 17, 8, 6, INK); R(x - 14, y - 16, 6, 4, "#ffd84a"); R(x + 7, y - 17, 8, 6, INK); R(x + 8, y - 16, 6, 4, "#ffd84a");
      R(x - 21, y - 14, 42, 42, INK); R(x - 20, y - 13, 40, 40, ring ? "#ff5a5a" : "#e8e0d0"); R(x - 16, y - 9, 32, 32, "#fff");
      R(x - 1, y - 7, 2, 14, INK); R(x - 1, y + 5, 10, 2, INK); R(x - 22, y + 27, 6, 4, INK); R(x + 16, y + 27, 6, 4, INK);
      if (ring) { R(x - 26, y - 4, 3, 8, "#ffd84a"); R(x + 23, y - 4, 3, 8, "#ffd84a"); }
    }
    function s1() {
      S = { n: 0, times: [], st: "wait", t0: 0, msg: "" };
      function next() {
        if (S.n >= 5) { var avg = Math.round(S.times.reduce(function (a, b) { return a + b; }, 0) / 5), r = rec(); var nb = !r.s1 || avg < r.s1; if (nb) { r.s1 = avg; saveRec(r); }
          var rk = avg < 220 ? "Reflexes d'Aracnus : tu as 8 pattes ?" : avg < 300 ? "Excellent. Presque inhumain." : avg < 400 ? "Correct. Un Aracnus endormi ferait pareil." : "Ton emploi du temps a ete avale.";
          big.textContent = ""; SX.win(); end("Moyenne : " + avg + " ms", rk + (nb ? " Nouveau record !" : ""), s1); return; }
        S.st = "wait"; S.msg = "Attends le DRING..."; big.textContent = S.msg; hud.textContent = "essai " + (S.n + 1) + " / 5";
        S.timer = later(function () { S.st = "go"; S.t0 = performance.now(); SX.ring(); big.textContent = "DRING !"; }, 1200 + Math.random() * 2600);
      }
      S.next = next; next();
      drawLoop(function () { bg(S.st === "go" ? "#3a1424" : "#150e26"); clockSprite(Math.round(W / 2), Math.round(H * .48), S.st === "go"); });
    }
    function tap1() {
      if (stage !== 0 || !S || S.n >= 5) return;
      if (S.st === "wait") { clearTimeout(S.timer); SX.bad(); big.textContent = "Trop tot !"; S.st = "pause"; later(function () { S.next(); }, 900); }
      else if (S.st === "go") { var ms = Math.round(performance.now() - S.t0); S.times.push(ms); S.n++; S.st = "pause"; SX.ok(); big.textContent = ms + " ms"; later(function () { S.next(); }, 900); }
    }
    /* ---------- heure 2 : aiguille ---------- */
    function s2() {
      S = { a: -Math.PI / 2, sp: 2.2, zone: Math.random() * 6.28, zw: .9, hits: 0, miss: 0, lock: 0, flash: 0, last: performance.now() };
      hud.textContent = "0 touche(s)  " + "♥".repeat(3);
      drawLoop(function (ts) {
        var dt = Math.min(.05, (ts - S.last) / 1000); S.last = ts; S.a += S.sp * dt;
        var cx = Math.round(W / 2), cy = Math.round(H * .46), rad = Math.min(W, H) * .36;
        bg(S.flash > 0 ? (S.fc || "#150e26") : "#150e26"); if (S.flash > 0) S.flash -= dt;
        R(cx - rad - 3, cy - rad - 3, rad * 2 + 6, rad * 2 + 6, "#150e26");
        var N = 120; for (var i = 0; i < N; i++) { var an = i / N * 6.2832, x = cx + Math.cos(an) * rad, y = cy + Math.sin(an) * rad, d = Math.abs(((an - S.zone + 9.4248) % 6.2832) - 3.1416); var inZ = d < S.zw / 2; R(x - 1, y - 1, 3, 3, inZ ? "#5aff7a" : "#6a5a9a"); }
        for (i = 0; i < 12; i++) { var ta = i / 12 * 6.2832; R(cx + Math.cos(ta) * (rad - 5) - 1, cy + Math.sin(ta) * (rad - 5) - 1, 2, 2, "#cfc2ee"); }
        for (var k = 0; k < rad - 3; k++) R(cx + Math.cos(S.a) * k - 1, cy + Math.sin(S.a) * k - 1, 2, 2, "#ffd84a");
        R(cx - 2, cy - 2, 5, 5, "#fff");
      });
    }
    function tap2() {
      if (stage !== 1 || !S || S.lock) return;
      var d = Math.abs(((S.a - S.zone) % 6.2832 + 9.4248) % 6.2832 - 3.1416), inZ = d < S.zw / 2;
      if (inZ) { S.hits++; SX.ok(); S.fc = "#12301c"; S.flash = .18; S.zone = Math.random() * 6.2832; S.zw = Math.max(.28, S.zw - .06); S.sp = Math.min(6, S.sp + .22); if (Math.random() < .5) S.sp = -S.sp; }
      else { S.miss++; SX.bad(); S.fc = "#3a1424"; S.flash = .25; }
      hud.textContent = S.hits + " touche(s)  " + "♥".repeat(Math.max(0, 3 - S.miss));
      if (S.miss >= 3) { var r = rec(), nb = !r.s2 || S.hits > r.s2; if (nb) { r.s2 = S.hits; saveRec(r); } S.lock = 1; later(function () { end(S.hits + " touche(s)", (S.hits >= 15 ? "L'aiguille te craint." : S.hits >= 8 ? "Pas mal pour un humain." : "L'heure a eu raison de toi.") + (nb ? " Nouveau record !" : ""), s2); }, 400); }
    }
    /* ---------- heure 3 : mouchoirs ---------- */
    function s3() {
      S = { x: W / 2, tx: W / 2, tis: [], t: 0, lives: 3, inv: 0, spawn: 0, last: performance.now(), done: false };
      hud.textContent = "25 s  " + "♥".repeat(3);
      drawLoop(function (ts) {
        if (S.done) return;
        var dt = Math.min(.05, (ts - S.last) / 1000); S.last = ts; S.t += dt; S.inv = Math.max(0, S.inv - dt);
        S.x += (S.tx - S.x) * Math.min(1, dt * 14);
        S.spawn -= dt; if (S.spawn <= 0) { S.spawn = Math.max(.22, .62 - S.t * .014); S.tis.push({ x: 4 + Math.random() * (W - 8), y: -6, v: 28 + Math.random() * 20 + S.t * 1.6, s: Math.random() * 6 }); if (S.t > 12 && Math.random() < .35) S.tis.push({ x: 4 + Math.random() * (W - 8), y: -12, v: 36 + S.t * 1.6, s: Math.random() * 6 }); }
        var py = H - 14, hit = false;
        S.tis = S.tis.filter(function (t) { t.y += t.v * dt; if (S.inv <= 0 && Math.abs(t.x - S.x) < 6 && Math.abs(t.y - py) < 5) { hit = true; return false; } return t.y < H + 8; });
        if (hit) { S.lives--; S.inv = 1.1; SX.hit(); hud.textContent = Math.max(0, Math.ceil(25 - S.t)) + " s  " + "♥".repeat(Math.max(0, S.lives)); }
        else { var rem = Math.max(0, Math.ceil(25 - S.t)); var h2 = rem + " s  " + "♥".repeat(S.lives); if (hud.textContent !== h2) hud.textContent = h2; }
        bg("#17102a");
        for (var i = 0; i < 6; i++) { var gx = (hash(i * 3) * W + Math.sin(S.t + i) * 3) | 0; R(gx, H - 6, 1, 6, "#2c5a3a"); R(gx + 2, H - 4, 1, 4, "#2c5a3a"); }
        R(0, H - 3, W, 3, "#241a3c");
        S.tis.forEach(function (t) { g.save(); g.translate(Math.round(t.x), Math.round(t.y)); g.rotate(Math.sin(S.t * 3 + t.s) * .5); g.drawImage(TISSUE, -3, -3); g.restore(); });
        if (!(S.inv > 0 && Math.floor(S.t * 12) % 2)) g.drawImage(Math.floor(S.t * 6) % 2 ? SPIDER : SPIDER2, Math.round(S.x - 5), py - 4);
        R(0, 0, W * Math.min(1, S.t / 25), 2, "#ffd84a");
        if (S.lives <= 0) { S.done = true; later(function () { end("Etouffe par les mouchoirs", "Tu as tenu " + S.t.toFixed(1) + " s sur 25. Les mouchoirs rient.", s3); }, 300); SX.bad(); }
        else if (S.t >= 25) { S.done = true; var r = rec(); r.s3 = (r.s3 || 0) + 1; saveRec(r); SX.win(); later(function () { end("Foret traversee !", "Tu as survecu 25 s en foret de mouchoirs avec " + S.lives + " vie(s). Les Aracnus te remercient d'un cri strident.", s3); }, 300); }
      });
    }
    function move3(e) { if (stage !== 2 || !S) return; var r = cv.getBoundingClientRect(); S.tx = Math.max(5, Math.min(W - 5, (e.clientX - r.left) / r.width * W)); }
    cw.addEventListener("pointerdown", function (e) { ac(); if (stage === 0) tap1(); else if (stage === 1) tap2(); else if (stage === 2) move3(e); });
    cw.addEventListener("pointermove", function (e) { if (stage === 2 && (e.buttons || e.pointerType === "touch")) move3(e); });
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (stage >= 0 && ov.hidden) menu(); else close(); return; }
      if (stage === 0 && (e.key === " " || e.key === "Enter")) { e.preventDefault(); tap1(); }
      else if (stage === 1 && (e.key === " " || e.key === "Enter")) { e.preventDefault(); tap2(); }
      else if (stage === 2 && S) { if (e.key === "ArrowLeft") S.tx = Math.max(5, S.tx - 12); else if (e.key === "ArrowRight") S.tx = Math.min(W - 5, S.tx + 12); }
    }
    document.addEventListener("keydown", onKey, true);
    function close() {
      if (!alive) return; alive = false; cancelAnimationFrame(raf); clearTimers(); document.removeEventListener("keydown", onKey, true); window.removeEventListener("resize", size);
      host.remove(); open = false; document.documentElement.style.overflow = oH; document.body.style.overflow = oB; if (onClose) onClose();
    }
    $("q").onclick = function () { SX.tap(); if (stage >= 0 && ov.hidden) menu(); else close(); };
    window.addEventListener("resize", size);
    size(); menu();
  };
})();
