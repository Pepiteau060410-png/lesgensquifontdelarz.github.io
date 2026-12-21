/* =====================================================================
   PORTAIL VI : BATTLE ROYALE
   Une ile flottante, des armes et des soins au sol, une zone rouge qui se referme : le dernier survivant gagne.
   - Se branche sur le cycle des minijeux du lobby (annonce -> teleportation -> acquittements -> decompte -> manche -> fin) via CR.kind === 'br'.
   - L'hote decide de tout (tirs, degats, ramassages, zone, eliminations). Les clients envoient seulement leur position (deja geree par le lobby)
     et leurs tirs (direction visee). L'arene (obstacles, armes au sol, cercles de la zone) est tiree de l'identifiant de manche : identique chez tout le monde.
   - Jouable seul (entrainement : contre la zone) ou a plusieurs.
   Commandes : ZQSD marcher · Maj courir · Espace sauter · clic / F tirer · 1 a 5 ou molette : changer d'arme · telephone : boutons a droite.
   ===================================================================== */
(function () {
  "use strict";
  var OX = 700, BASE = 30, EYE = 1.7, PR = .4;
  /* armes : degats par projectile, delai (ms), portee, nombre de projectiles, dispersion */
  var W = [
    { n: "Bâton", dmg: 22, cd: 480, rng: 2.8, pel: 1, spr: 0, col: 0xc9a36a, melee: 1 },
    { n: "Pistolet", dmg: 16, cd: 330, rng: 75, pel: 1, spr: .01, col: 0xffe27a },
    { n: "Mitraillette", dmg: 8, cd: 95, rng: 50, pel: 1, spr: .045, col: 0x7aeaff },
    { n: "Fusil à pompe", dmg: 9, cd: 950, rng: 28, pel: 7, spr: .075, col: 0xff9a5a },
    { n: "Sniper", dmg: 58, cd: 1350, rng: 160, pel: 1, spr: 0, col: 0xff6ac8 }
  ];
  /* zone : cercles successifs, debut / fin de chaque reduction (secondes), degats par seconde dehors */
  var ZR = [74, 48, 30, 17, 8, 2.5], ZS = [0, 35, 85, 120, 150, 175], ZE = [0, 60, 105, 138, 165, 190], ZD = [0, 2, 4, 7, 11, 16];

  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- arene tiree de l'identifiant de manche (coordonnees locales : centre = 0,0) ---------- */
  function gen(rid) {
    var R = rng(hashStr(String(rid))), obst = [], loot = [], zc = [], hills = [], i, n, tries;
    function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
    for (i = 0; i < 16; i++) { var ha = R() * 6.2832, hr = Math.sqrt(R()) * 62; hills.push({ x: Math.cos(ha) * hr, z: Math.sin(ha) * hr, a: (R() * 2 - .5) * 3.2, s: 7 + R() * 9 }); }
    /* relief : collines douces, plat au centre (estrade) et sur le bord (largage) */
    function hgt(x, z) { var r = Math.hypot(x, z), m = sm(10, 20, r) * (1 - sm(58, 68, r)); if (m <= 0) return 0; var v = 0; for (var q = 0; q < hills.length; q++) { var hh = hills[q], dx = x - hh.x, dz = z - hh.z; v += hh.a * Math.exp(-(dx * dx + dz * dz) / (2 * hh.s * hh.s)); } return v * m; }
    function ok(x, z, hw, hd, m) { for (var j = 0; j < obst.length; j++) { var o = obst[j]; if (Math.abs(x - o.x) < hw + o.hw + m && Math.abs(z - o.z) < hd + o.hd + m) return false; } return Math.hypot(x, z) + Math.max(hw, hd) < 60; }
    function put(k, x, z, hw, hd, h, c, ex) {
      var mn = 1e9, mx = -1e9; [[0, 0], [hw, hd], [-hw, hd], [hw, -hd], [-hw, -hd]].forEach(function (q) { var v = hgt(x + q[0], z + q[1]); if (v < mn) mn = v; if (v > mx) mx = v; });
      var o = { k: k, x: x, z: z, hw: hw, hd: hd, h: h, c: c, y0: BASE + mn - .3, h2: h + (mx - mn) + .3, gy: BASE + hgt(x, z) }; if (ex) { o.s = ex.s; o.tk = ex.tk; } obst.push(o);
    }
    [[-7, -7], [7, -7], [-7, 7], [7, 7]].forEach(function (p) { put("pillar", p[0], p[1], .8, .8, 7, 0xb9ad98); });
    put("wall", 0, -10, 5, .4, 3, 0xa89c86); put("wall", 0, 10, 5, .4, 3, 0xa89c86); put("wall", -10, 0, .4, 5, 3, 0xa89c86); put("wall", 10, 0, .4, 5, 3, 0xa89c86);
    function scatter(count, mk) { for (n = 0, tries = 0; n < count && tries < 400; tries++) { var a = R() * 6.2832, r = 14 + R() * 44, x = Math.cos(a) * r, z = Math.sin(a) * r, d = mk(); if (ok(x, z, d.hw, d.hd, 2.2)) { put(d.k, x, z, d.hw, d.hd, d.h, d.c, d); n++; } } }
    scatter(13, function () { var l = 3 + R() * 4, h = R() < .5; return { k: "wall", hw: h ? l : .4, hd: h ? .4 : l, h: 3.2, c: R() < .5 ? 0xc2a07a : 0x9aa3b0 }; });
    scatter(12, function () { var s = R() < .5; return { k: "crate", hw: s ? 1.1 : 1.5, hd: 1.1, h: 2.2, c: 0xb07a3c }; });
    scatter(8, function () { return { k: "rock", hw: 1.6, hd: 1.6, h: 2.6, c: 0x8a8a92 }; });
    scatter(26, function () { var q = R(); return { k: "tree", hw: .65, hd: .65, h: 7, c: 0x6a4a2c, s: 1 + R() * .5, tk: q < .45 ? "oak" : q < .8 ? "pine" : "birch" }; });
    var types = []; for (i = 0; i < 9; i++) types.push("w1"); for (i = 0; i < 5; i++) types.push("w2"); for (i = 0; i < 5; i++) types.push("w3"); for (i = 0; i < 3; i++) types.push("w4"); for (i = 0; i < 8; i++) types.push("h"); for (i = 0; i < 6; i++) types.push("s");
    types.forEach(function (t, idx) { for (tries = 0; tries < 200; tries++) { var a = R() * 6.2832, r = Math.sqrt(R()) * 66, x = Math.cos(a) * r, z = Math.sin(a) * r, bad = false; for (var j = 0; j < obst.length; j++) { var o = obst[j]; if (Math.abs(x - o.x) < o.hw + 1.3 && Math.abs(z - o.z) < o.hd + 1.3) { bad = true; break; } } if (!bad) { loot.push({ i: idx, k: t.charAt(0), w: t.charAt(0) === "w" ? +t.charAt(1) : 0, x: x, z: z, y: BASE + hgt(x, z) }); break; } } });
    zc.push({ x: 0, z: 0, r: ZR[0] });
    for (i = 1; i < ZR.length; i++) { var pv = zc[i - 1], mo = Math.max(0, pv.r - ZR[i]) * .85, aa = R() * 6.2832, oo = Math.sqrt(R()) * mo; zc.push({ x: pv.x + Math.cos(aa) * oo, z: pv.z + Math.sin(aa) * oo, r: ZR[i] }); }
    return { obst: obst, loot: loot, zc: zc, h: hgt };
  }
  function spawn(i, n) { var a = i / Math.max(1, n) * 6.2832 + .3, x = Math.sin(a) * 66, z = Math.cos(a) * 66; return { x: x, z: z, yaw: Math.atan2(x, z) }; }
  /* cercle de la zone a l'instant t */
  function zoneAt(zc, t) {
    var i = 0; while (i + 1 < ZR.length && t >= ZS[i + 1]) i++;
    var c = zc[i], x = c.x, z = c.z, r = c.r, sh = false;
    if (i > 0 && t < ZE[i]) { var k = (t - ZS[i]) / (ZE[i] - ZS[i]), p = zc[i - 1]; k = k * k * (3 - 2 * k); x = p.x + (c.x - p.x) * k; z = p.z + (c.z - p.z) * k; r = p.r + (c.r - p.r) * k; sh = true; }
    return { x: x, z: z, r: r, i: i, sh: sh, dmg: ZD[i], next: i + 1 < ZR.length ? zc[i + 1] : null, tNext: i + 1 < ZR.length ? ZS[i + 1] - t : 0, tEnd: sh ? ZE[i] - t : 0 };
  }
  /* rayon contre boite (obstacle : de BASE a BASE + h) */
  function rayBox(o, d, b) {
    var t0 = 0, t1 = 1e9, lo = [b.x - b.hw, b.y0, b.z - b.hd], hi = [b.x + b.hw, b.y0 + b.h2, b.z + b.hd], q = 0;
    for (; q < 3; q++) { if (Math.abs(d[q]) < 1e-9) { if (o[q] < lo[q] || o[q] > hi[q]) return 1e9; } else { var a = (lo[q] - o[q]) / d[q], c = (hi[q] - o[q]) / d[q]; if (a > c) { var s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return 1e9; } }
    return t0;
  }
  /* rayon contre joueur (cylindre : rayon .55, hauteur 1.85 depuis les pieds) */
  function rayPlayer(o, d, p) {
    var ox = o[0] - p.x, oz = o[2] - p.z, a = d[0] * d[0] + d[2] * d[2]; if (a < 1e-9) return 1e9;
    var b = 2 * (ox * d[0] + oz * d[2]), c = ox * ox + oz * oz - .3025, disc = b * b - 4 * a * c; if (disc < 0) return 1e9;
    var sq = Math.sqrt(disc), t = (-b - sq) / (2 * a); if (t < 0) t = (-b + sq) / (2 * a); if (t < 0) return 1e9;
    var y = o[1] + d[1] * t - p.y; return y < -.1 || y > 1.95 ? 1e9 : t;
  }
  function norm(v) { var m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m]; }

  window.YYBR = { create: function (ctx) {
    var T = ctx.THREE, CR = ctx.CR, S = null, hudOn = false, tracers = [], cur = 1, lastShot = 0, mouseDown = false, fireBtn = false, kick = 0, flash = 0, hitT = 0, hurtT = 0, mapT = 0, lastHp = 100, lastMask = 1, myStats = { k: 0 };
    var el = {};
    /* ---------- interface ---------- */
    (function () {
      var st = document.createElement("style");
      st.textContent = "\
.brp{position:fixed;z-index:12;background:#f4efe3;color:#2b1d14;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111;font:700 12px 'Courier New',monospace;display:none;visibility:visible}\
#brHud{left:50%;transform:translateX(-50%);bottom:104px;padding:7px 10px;width:min(430px,92vw)}\
#brHud .bar{position:relative;height:13px;background:#d8d0be;border:2px solid #111;margin:3px 0;overflow:hidden}\
#brHud .bar i{position:absolute;left:0;top:0;bottom:0;transition:width .15s}\
#brHud .sl{display:flex;gap:5px;margin-top:5px}\
#brHud .sl b{flex:1;text-align:center;padding:3px 0;border:2px solid #111;background:#e4dccb;opacity:.38;font-size:11px}\
#brHud .sl b.own{opacity:1}#brHud .sl b.cur{background:#ffd84a;box-shadow:2px 2px 0 #111}\
#brMap{left:10px;top:84px;padding:0;width:140px;height:140px}\
#brFeed{right:10px;top:52px;padding:6px 8px;min-width:160px;max-width:260px;line-height:1.5}\
#brFeed:empty{display:none!important}\
#brQuit{right:10px;top:8px;padding:6px 10px;cursor:pointer;pointer-events:auto}\
#brQuit:active{transform:translate(2px,2px)}\
#brHit{position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px;z-index:12;pointer-events:none;opacity:0;visibility:visible;background:linear-gradient(45deg,transparent 44%,#fff 44%,#fff 56%,transparent 56%),linear-gradient(-45deg,transparent 44%,#fff 44%,#fff 56%,transparent 56%);filter:drop-shadow(0 0 2px #000)}\
#brVig{position:fixed;inset:0;z-index:8;pointer-events:none;opacity:0;visibility:visible;background:radial-gradient(ellipse at center,rgba(255,0,40,0) 45%,rgba(255,0,40,.75) 100%)}\
#brStorm{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:12;pointer-events:none;display:none;visibility:visible;padding:5px 12px;background:#ff3050;color:#fff;border:3px solid #111;box-shadow:3px 3px 0 #111;font:700 14px 'Courier New',monospace}\
@media (max-height:520px),(pointer:coarse){#brHud{width:230px;bottom:84px;padding:3px 6px;font-size:10px}#brHud .bar{height:8px;margin:2px 0}#brHud .sl{margin-top:3px;gap:3px}#brHud .sl b{font-size:9px;padding:1px 0}#brMap{width:96px!important;height:96px!important;top:70px}#brFeed{font-size:10px;min-width:120px;top:46px}.brB{padding:10px;font-size:12px;right:14px}#brFire{bottom:128px!important}#brSw{bottom:182px!important}}\
.brB{position:fixed;right:24px;z-index:12;padding:16px;background:#f4efe3;color:#2b1d14;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111;font:700 15px 'Courier New',monospace;display:none;touch-action:none;visibility:visible}";
      document.head.appendChild(st);
      function mk(tag, id, cls) { var e = document.createElement(tag); e.id = id; if (cls) e.className = cls; document.body.appendChild(e); el[id] = e; return e; }
      mk("div", "brHud", "brp").innerHTML = "<div>PV <span id='brHpT'>100</span> <div class='bar'><i id='brHp' style='background:#3fbf4a;width:100%'></i></div></div><div>BOUCLIER <div class='bar'><i id='brAr' style='background:#4ab0ff;width:0'></i></div></div><div class='sl' id='brSl'></div>";
      var cv = mk("canvas", "brMap", "brp"); cv.width = 140; cv.height = 140;
      el.brHp = document.getElementById("brHp"); el.brAr = document.getElementById("brAr");
      mk("div", "brFeed", "brp"); var q = mk("button", "brQuit", "brp"); q.textContent = "Quitter"; q.onclick = function () { quit(); };
      mk("div", "brHit"); mk("div", "brVig"); mk("div", "brStorm");
      var fb = mk("button", "brFire", "brB"); fb.textContent = "🔫 Tirer"; fb.style.bottom = "128px"; var sb = mk("button", "brSw", "brB"); sb.textContent = "⇄ Arme"; sb.style.bottom = "196px";
      fb.onpointerdown = function (e) { e.preventDefault(); fireBtn = true; }; ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { fb.addEventListener(ev, function () { fireBtn = false; }); });
      sb.onpointerdown = function (e) { e.preventDefault(); cycle(1); };
    })();
    function $(id) { return el[id]; }
    function showHud(on) {
      hudOn = on; ["brHud", "brMap", "brFeed", "brQuit"].forEach(function (id) { el[id].style.display = on ? "block" : "none"; });
      if (!on) { el.brFeed.innerHTML = ""; el.brHit.style.opacity = 0; el.brVig.style.opacity = 0; el.brStorm.style.display = "none"; }
      el.brFire.style.display = el.brSw.style.display = on && ctx.coarse ? "block" : "none";
    }
    /* ---------- modele de l'arme en main ---------- */
    var gun = new T.Group(), gunMs = [];
    (function () {
      function bx(w, h, d, x, y, z, c, g) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); g.add(m); return m; }
      var g0 = new T.Group(); bx(.06, .06, .55, 0, 0, -.1, 0xc9a36a, g0); bx(.09, .09, .1, 0, 0, .18, 0x8a6a3c, g0);
      var g1 = new T.Group(); bx(.07, .1, .3, 0, 0, 0, 0x3a3a44, g1); bx(.06, .16, .08, 0, -.12, .1, 0x6a4a2c, g1);
      var g2 = new T.Group(); bx(.08, .1, .5, 0, 0, 0, 0x2a5a6a, g2); bx(.05, .2, .07, 0, -.14, .05, 0x222230, g2); bx(.07, .07, .18, 0, -.01, .3, 0x4a4a54, g2);
      var g3 = new T.Group(); bx(.09, .09, .7, 0, 0, -.05, 0x5a3a22, g3); bx(.07, .07, .4, 0, .02, -.25, 0x555566, g3); bx(.1, .11, .16, 0, -.01, .35, 0x8a5a30, g3);
      var g4 = new T.Group(); bx(.06, .07, .9, 0, 0, -.1, 0x2a2a34, g4); bx(.05, .08, .22, 0, .08, -.05, 0xff6ac8, g4); bx(.07, .1, .22, 0, -.01, .4, 0x44444e, g4);
      gunMs = [g0, g1, g2, g3, g4]; gunMs.forEach(function (g) { g.visible = false; gun.add(g); });
      gun.position.set(.3, -.26, -.62); gun.scale.setScalar(.7); gun.visible = false; ctx.camera.add(gun);
      var fl = new T.Mesh(new T.BoxGeometry(.14, .14, .08), new T.MeshBasicMaterial({ color: 0xfff2a0 })); fl.position.set(0, 0, -.62); fl.visible = false; gun.add(fl); gun.userData.fl = fl;
    })();

    /* ---------- construction de l'arene ---------- */
    var items = [], storm = null, nextRing = null, fxG = null, mapBg = null;
    function lam(c) { return new T.MeshLambertMaterial({ color: c }); }
    function pxTex(w, h, fn, rx, ry) { var c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); var t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.wrapS = t.wrapT = T.RepeatWrapping; if (rx) t.repeat.set(rx, ry || rx); return t; }
    function speck(g, w, h, cols, n) { for (var i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(Math.random() * cols.length)]; g.fillRect(Math.floor(Math.random() * w), Math.floor(Math.random() * h), 1 + Math.floor(Math.random() * 2), 1); } }
    var TX = null;
    function textures() {
      if (TX) return TX; TX = {};
      TX.grass = pxTex(32, 32, function (g, w, h) { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); speck(g, w, h, ["#d8e8cc", "#c4dcb4", "#ecf4e4", "#b8d0a8"], 260); });
      TX.brick = pxTex(32, 32, function (g, w, h) { g.fillStyle = "#e8e0d0"; g.fillRect(0, 0, w, h); g.fillStyle = "#a8a090"; for (var y = 0; y < 4; y++) { g.fillRect(0, y * 8, w, 1); for (var x = 0; x < 2; x++) g.fillRect(x * 16 + (y % 2 ? 8 : 0), y * 8, 1, 8); } speck(g, w, h, ["#d4ccbc", "#f2ece0"], 90); });
      TX.wood = pxTex(32, 32, function (g, w, h) { g.fillStyle = "#e0b070"; g.fillRect(0, 0, w, h); g.fillStyle = "#9a6a30"; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3); g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h); for (var i = 0; i < w - 6; i++) { g.fillRect(3 + i, 3 + i * (h - 6) / (w - 6) | 0, 2, 2); } g.fillStyle = "#c89050"; for (var y = 8; y < h - 3; y += 8) g.fillRect(3, y, w - 6, 1); speck(g, w, h, ["#c8985a", "#eec890"], 60); });
      TX.rock = pxTex(32, 32, function (g, w, h) { g.fillStyle = "#c8c8d0"; g.fillRect(0, 0, w, h); speck(g, w, h, ["#a8a8b4", "#e0e0e8", "#9898a4"], 220); g.fillStyle = "#8a8a96"; for (var i = 0; i < 5; i++) g.fillRect(Math.random() * w | 0, Math.random() * h | 0, 1, 3 + Math.random() * 5 | 0); });
      TX.pillar = pxTex(32, 32, function (g, w, h) { g.fillStyle = "#e4dccb"; g.fillRect(0, 0, w, h); g.fillStyle = "#b8b0a0"; for (var x = 2; x < w; x += 6) g.fillRect(x, 0, 1, h); speck(g, w, h, ["#d0c8b8", "#f0eadc"], 70); g.fillStyle = "#b8b0a0"; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); });
      return TX;
    }
    function tmat(tx, rx, ry, col) { var t = tx.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, rx), Math.max(1, ry)); return new T.MeshLambertMaterial({ map: t, color: col == null ? 0xffffff : col }); }
    function build() {
      var g = new T.Group(); ctx.scene.add(g); CR.group = g; var A = S.arena, H = A.h, tx = textures(), R2 = rng(hashStr(String(CR.rid)) + 77);
      function add(geo, c, x, y, z, basic, mat) { var m = new T.Mesh(geo, mat || (basic ? new T.MeshBasicMaterial({ color: c }) : lam(c))); m.position.set(OX + x, y, z); g.add(m); return m; }
      /* terrain en relief : grille polaire, couleurs selon l'altitude et la pente */
      (function () {
        var NR = 46, NS = 80, pos = [], col = [], uv = [], idx = [], i, j, c = new T.Color(), gr1 = new T.Color(0x5fa650), gr2 = new T.Color(0x86c45a), dirt = new T.Color(0x9a8660), rock = new T.Color(0x9a9a9e), low = new T.Color(0x4a8a4e);
        for (i = 0; i <= NR; i++) { var r = i / NR * 75; for (j = 0; j < NS; j++) { var a = j / NS * 6.2832, x = Math.cos(a) * r, z = Math.sin(a) * r, y = BASE + H(x, z), e = 1.2, gx = H(x + e, z) - H(x - e, z), gz = H(x, z + e) - H(x, z - e), sl = Math.hypot(gx, gz) / (2 * e), hv = y - BASE;
          c.copy(gr1).lerp(gr2, Math.max(0, Math.min(1, hv / 3.5))); if (hv < -.6) c.lerp(low, Math.min(1, (-hv - .6) / 1.2)); if (sl > .16) c.lerp(dirt, Math.min(1, (sl - .16) / .12)); if (sl > .3) c.lerp(rock, Math.min(1, (sl - .3) / .12)); var jt = .92 + Math.random() * .16; col.push(c.r * jt, c.g * jt, c.b * jt); pos.push(x, y, z); uv.push(x / 7, z / 7); } }
        for (i = 0; i < NR; i++) for (j = 0; j < NS; j++) { var a0 = i * NS + j, a1 = i * NS + (j + 1) % NS, b0 = (i + 1) * NS + j, b1 = (i + 1) * NS + (j + 1) % NS; idx.push(a0, a1, b0, a1, b1, b0); }
        var geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
        var ter = new T.Mesh(geo, new T.MeshLambertMaterial({ map: tx.grass, vertexColors: true })); ter.position.x = OX; g.add(ter);
      })();
      add(new T.CylinderGeometry(75.4, 72, 3, 64, 1, true), 0x5a8a3c, 0, BASE - 1.5, 0, false, new T.MeshLambertMaterial({ color: 0x5a8a3c, side: T.DoubleSide }));
      var cone = add(new T.ConeGeometry(72, 70, 24), 0x7a5a3a, 0, BASE - 38, 0); cone.rotation.x = Math.PI;
      add(new T.CylinderGeometry(4, 4.4, .3, 20), 0xd9ceb4, 0, BASE + .15, 0);
      /* arbres realistes (memes que la foret du lobby), buissons, fleurs, herbes : instancies */
      function mk(geo, max, mat) { var m = new T.InstancedMesh(geo, mat, max); m.frustumCulled = false; var o = { m: m, n: 0, max: max, d: new T.Object3D(), c: new T.Color() }; o.d.rotation.order = "YXZ"; m.position.x = OX; g.add(m); return o; }
      function put3(o, x, y, z, sx, sy, sz, ry, col, rx, rz) { if (o.n >= o.max) return; o.d.position.set(x, y, z); o.d.rotation.set(rx || 0, ry || 0, rz || 0); o.d.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); o.d.updateMatrix(); o.m.setMatrixAt(o.n, o.d.matrix); o.c.set(col); o.m.setColorAt(o.n, o.c); o.n++; }
      var fm = function (c, ex) { return ctx.flat ? ctx.flat(c, ex) : new T.MeshLambertMaterial(Object.assign({ color: c }, ex || {})); }, PARTS = null, treeOK = !!(window.YYTrees && ctx.flat);
      var tuft = mk((function () { var q = new T.ConeGeometry(.16, .8, 3); q.translate(0, .4, 0); return q; })(), 900, fm(0xffffff)), fl = mk(new T.OctahedronGeometry(.17, 0), 300, fm(0xffffff)), stem = mk((function () { var q = new T.CylinderGeometry(.02, .02, .4, 3); q.translate(0, .2, 0); return q; })(), 300, fm(0xffffff));
      if (treeOK) {
        var TG = YYTrees.geos(T, { low: false }), bt = pxTex(16, 32, function (g2, w, h) { g2.fillStyle = "#8a6a48"; g2.fillRect(0, 0, w, h); for (var q = 0; q < 70; q++) { g2.fillStyle = Math.random() < .5 ? "#6a4a2c" : "#a07c58"; g2.fillRect(Math.floor(Math.random() * w), Math.floor(Math.random() * h), 1 + Math.floor(Math.random() * 2), 2 + Math.floor(Math.random() * 6)); } });
        var bark = ctx.ps1 ? ctx.ps1(new T.MeshLambertMaterial({ map: bt, vertexColors: true })) : new T.MeshLambertMaterial({ map: bt, vertexColors: true }), vc = { vertexColors: true };
        PARTS = { trunk: mk(TG.trunk, 120, bark), branch: mk(TG.branch, 700, fm(0xffffff, vc)), clump: mk(TG.clump, 1800, fm(0xffffff, vc)), tier: mk(TG.tier, 1000, fm(0xffffff, vc)), birch: mk(TG.birch, 60, fm(0xffffff, vc)) };
      }
      function plant(kind, x, z, sc) { if (!PARTS) return; var y0 = BASE + H(x, z) - .05; YYTrees.plan(kind, sc, R2).forEach(function (q) { var o = PARTS[q.k]; if (o) put3(o, x + q.x, y0 + q.y, z + q.z, q.sx, q.sy, q.sz, q.ry, q.col, q.rx, q.rz); }); }
      function freeV(x, z, m) { if (Math.hypot(x, z) > 72) return false; for (var j = 0; j < A.obst.length; j++) { var o = A.obst[j]; if (Math.abs(x - o.x) < o.hw + m && Math.abs(z - o.z) < o.hd + m) return false; } return true; }
      var n, tries, GREEN = [0x3f9a3a, 0x4fae3f, 0x5cbb48, 0x68c04a, 0x2f8a4a], FLC = [0xff6aa0, 0xffd24a, 0xffffff, 0xa06aff, 0xff7a4a, 0x6ac8ff];
      /* arbres : un par obstacle "arbre" (le tronc est la collision) */
      A.obst.forEach(function (o) { if (o.k === "tree") { if (treeOK) plant(o.tk, o.x, o.z, o.s); else { add(new T.CylinderGeometry(.45, .6, 3.2, 7), o.c, o.x, o.gy + 1.6, o.z); add(new T.ConeGeometry(2.2, 5, 7), 0x2f8a3a, o.x, o.gy + 5, o.z); } } });
      for (n = 0, tries = 0; n < 60 && tries < 600 && treeOK; tries++) { var a1 = R2() * 6.2832, r1 = 8 + R2() * 62, bx = Math.cos(a1) * r1, bz = Math.sin(a1) * r1; if (!freeV(bx, bz, 1.2)) continue; n++; plant("bush", bx, bz, .8 + R2() * .6); }
      for (n = 0, tries = 0; n < 90 && tries < 800; tries++) { var a2 = R2() * 6.2832, r2 = 6 + R2() * 66, fx0 = Math.cos(a2) * r2, fz0 = Math.sin(a2) * r2; if (!freeV(fx0, fz0, .6)) continue; n++; var fc = FLC[Math.floor(R2() * FLC.length)]; for (var q2 = 0; q2 < 3; q2++) { var fx = fx0 + R2() * 2 - 1, fz = fz0 + R2() * 2 - 1, fy = BASE + H(fx, fz); put3(stem, fx, fy, fz, 1, .8 + R2() * .6, 1, 0, 0x3a8a3a); put3(fl, fx, fy + .5, fz, 1, 1, 1, R2() * 6, fc); } }
      for (n = 0, tries = 0; n < 700 && tries < 2500; tries++) { var a3 = R2() * 6.2832, r3 = 4 + R2() * 70, tx0 = Math.cos(a3) * r3, tz0 = Math.sin(a3) * r3; if (!freeV(tx0, tz0, .2)) continue; n++; var ts = .7 + R2() * .9; put3(tuft, tx0, BASE + H(tx0, tz0), tz0, ts, ts, ts, R2() * 6, GREEN[Math.floor(R2() * 5)]); }
      [PARTS && PARTS.trunk, PARTS && PARTS.branch, PARTS && PARTS.clump, PARTS && PARTS.tier, PARTS && PARTS.birch, tuft, fl, stem].forEach(function (o) { if (!o) return; o.m.count = o.n; o.m.instanceMatrix.needsUpdate = true; if (o.m.instanceColor) o.m.instanceColor.needsUpdate = true; });
      /* decor texture : murs, caisses, pierres, colonnes */
      A.obst.forEach(function (o) {
        if (o.k === "tree") return; var hgt2 = o.h2, cy = o.y0 + hgt2 / 2;
        if (o.k === "rock") { var rk = new T.Mesh(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial({ map: tx.rock, color: o.c, flatShading: true })); rk.scale.set(o.hw * 1.15, o.h * .62, o.hd * 1.15); rk.position.set(OX + o.x, o.gy + o.h * .32, o.z); rk.rotation.y = (o.x * 7.3 + o.z) % 6; g.add(rk); return; }
        var mat = o.k === "crate" ? tmat(tx.wood, 1, 1) : o.k === "pillar" ? tmat(tx.pillar, 1, o.h / 2, 0xffffff) : tmat(tx.brick, Math.max(o.hw, o.hd) * 2 / 2.2, o.h / 2.2, o.c);
        if (o.k === "pillar") mat = tmat(tx.pillar, 2, Math.round(o.h / 2), 0xffffff);
        var bm = new T.Mesh(new T.BoxGeometry(o.hw * 2, hgt2, o.hd * 2), mat); bm.position.set(OX + o.x, cy, o.z); g.add(bm);
        if (o.k === "pillar") add(new T.BoxGeometry(o.hw * 2.6, .5, o.hd * 2.6), 0xd9ceb4, o.x, o.y0 + hgt2 + .25, o.z);
        if (o.k === "wall") add(new T.BoxGeometry(o.hw * 2 + .15, .22, o.hd * 2 + .15), 0x8a8274, o.x, o.y0 + hgt2 + .11, o.z);
      });
      for (var e = 0; e < 40; e++) { var ae = e / 40 * 6.2832; add(new T.DodecahedronGeometry(1.6, 0), 0x9a9aa2, Math.cos(ae) * 75, BASE + .4, Math.sin(ae) * 75).rotation.y = ae; }
      /* objets au sol */
      items = A.loot.map(function (l) {
        var it = new T.Group(); it.position.set(OX + l.x, l.y + 1.1, l.z); var c = l.k === "w" ? W[l.w].col : l.k === "h" ? 0xff4a5a : 0x4ab0ff, body;
        if (l.k === "w") { body = new T.Mesh(new T.BoxGeometry(.8, .2, .2), new T.MeshBasicMaterial({ color: c })); var gr = new T.Mesh(new T.BoxGeometry(.18, .35, .18), new T.MeshBasicMaterial({ color: 0x2a2a34 })); gr.position.set(-.25, -.25, 0); it.add(gr); }
        else if (l.k === "h") { body = new T.Group(); body.add(new T.Mesh(new T.BoxGeometry(.7, .22, .22), new T.MeshBasicMaterial({ color: c }))); body.add(new T.Mesh(new T.BoxGeometry(.22, .7, .22), new T.MeshBasicMaterial({ color: c }))); }
        else body = new T.Mesh(new T.OctahedronGeometry(.45, 0), new T.MeshBasicMaterial({ color: c }));
        it.add(body); var beam = new T.Mesh(new T.CylinderGeometry(.14, .14, 14, 6, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .32, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.y = 6.2; it.add(beam); beam.userData.noSh = true; it.userData = { l: l, ph: l.i * .7 }; g.add(it); return it;
      });
      /* zone rouge + prochain cercle (colonnes translucides, visibles meme derriere les collines) */
      storm = new T.Mesh(new T.CylinderGeometry(1, 1, 160, 64, 1, true), new T.MeshBasicMaterial({ color: 0xff2a4a, transparent: true, opacity: .26, side: T.DoubleSide, depthWrite: false })); storm.position.set(OX, BASE + 70, 0); storm.userData.noSh = true; g.add(storm);
      nextRing = new T.Mesh(new T.CylinderGeometry(1, 1, 70, 64, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false })); nextRing.userData.noSh = true; g.add(nextRing);
      fxG = new T.Group(); g.add(fxG);
      /* minicarte : relief ombre */
      mapBg = document.createElement("canvas"); mapBg.width = mapBg.height = 140; var m = mapBg.getContext("2d"), im = m.createImageData(140, 140), sc = 66 / 74;
      for (var py = 0; py < 140; py++) for (var px2 = 0; px2 < 140; px2++) { var wx = (px2 - 70) / sc, wz = (py - 70) / sc, o4 = (py * 140 + px2) * 4; if (Math.hypot(wx, wz) > 74.5) { im.data[o4 + 3] = 0; continue; } var sh = 1 + H(wx, wz) * .07 + (H(wx - 1.5, wz - 1.5) - H(wx + 1.5, wz + 1.5)) * .35; im.data[o4] = Math.max(0, Math.min(255, 95 * sh)); im.data[o4 + 1] = Math.max(0, Math.min(255, 166 * sh)); im.data[o4 + 2] = Math.max(0, Math.min(255, 80 * sh)); im.data[o4 + 3] = 255; }
      m.putImageData(im, 0, 0);
      A.obst.forEach(function (o) { m.fillStyle = o.k === "tree" ? "#2f6a3a" : "#6a6a72"; m.fillRect(70 + (o.x - o.hw) * sc, 70 + (o.z - o.hd) * sc, Math.max(2, o.hw * 2 * sc), Math.max(2, o.hd * 2 * sc)); });
    }
    /* ---------- helpers ---------- */
    function me() { return ctx.crId(); }
    function alive() { return CR.ids.filter(function (id) { return !CR.out[id]; }); }
    function lpos(id) { var p = ctx.duPos(id); return p ? { x: p.x - OX, z: p.z, y: p.y, yaw: p.yaw } : null; }
    function pubMe() { return S && S.pub && S.pub.p ? S.pub.p[me()] : null; }
    function hasW(w) { var p = pubMe(); return w === 0 || (p && (p[2] >> w) & 1); }
    function esc(s) { return String(s).replace(/[<>&]/g, ""); }
    function feed(txt) { var d = document.createElement("div"); d.textContent = txt; el.brFeed.appendChild(d); while (el.brFeed.childNodes.length > 5) el.brFeed.removeChild(el.brFeed.firstChild); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 6000); }

    /* ---------- cycle de manche ---------- */
    function portal() {
      ctx.showDlg("Portail VI — Battle royale", "Tous les joueurs sont largués sur une île flottante. Ramasse des armes (bâton, pistolet, mitraillette, fusil à pompe, sniper), des soins et des boucliers, et reste dans la zone : le cercle rouge se referme et fait de plus en plus mal. Le dernier survivant gagne.\nTirer : clic ou F · Armes : 1 à 5 ou molette · Sauter : Espace.\nJouable seul pour s'entraîner.", [{ l: "Lancer pour tous", f: function () { ctx.hideDlg(); ctx.crLaunch("br"); } }, { l: "Retour", f: ctx.hideDlg }]);
    }
    function teleport() {
      S = { rid: CR.rid, arena: gen(CR.rid), pub: { p: {}, tk: "" }, h: null }; S.taken = "";
      build(); var n = CR.ids.length, i = CR.ids.indexOf(me()); CR.spectator = i < 0; i = Math.max(0, i); var sp = spawn(i, n);
      ctx.pose(OX + sp.x, BASE + S.arena.h(sp.x, sp.z), sp.z, sp.yaw, 0); cur = 1; lastHp = 100; lastMask = 1; myStats.k = 0; tracers = []; showHud(true); fillSlots();
      CR.phase = "loading"; ctx.crBox.textContent = "Largage sur l’île ! En attente de l’arrivée des autres joueurs…";
      if (CR.auth) CR.ready[me()] = true; else ctx.mpSafeSend(ctx.MP.hostConn, { t: "crready", rid: CR.rid });
    }
    function cleanup() {
      showHud(false); gun.visible = false; S = null; tracers = []; items = []; storm = nextRing = fxG = null; mouseDown = fireBtn = false;
      Object.keys(ctx.MP.others).forEach(function (id) { var o = ctx.MP.others[id]; if (o && o.g) o.g.visible = true; });
    }
    function quit() {
      if (!CR.active) return;
      if (CR.auth) { ctx.crSend({ t: "crcancel", rid: CR.rid, m: "L’hôte a quitté le battle royale" }); ctx.crReturn(); ctx.rtx("Partie arrêtée"); }
      else { ctx.mpSafeSend(ctx.MP.hostConn, { t: "brquit", rid: CR.rid }); ctx.crReturn(); }
    }

    /* ---------- hote : etat, ramassages, zone, tirs ---------- */
    function hostInit() {
      S.h = { hp: {}, ar: {}, mask: {}, kills: {}, place: {}, last: {}, zacc: {}, t: performance.now() };
      CR.ids.forEach(initP); S.taken = ""; for (var i = 0; i < S.arena.loot.length; i++) S.taken += "0";
    }
    function initP(id) { var h = S.h; if (h.hp[id] == null) { h.hp[id] = 100; h.ar[id] = 0; h.mask[id] = 3; h.kills[id] = 0; h.last[id] = 0; h.zacc[id] = 0; } }
    function refresh() {
      var h = S.h, p = {}; CR.ids.forEach(function (id) { if (h.hp[id] != null) p[id] = [Math.ceil(h.hp[id]), Math.round(h.ar[id]), h.mask[id], h.kills[id], h.place[id] || 0]; });
      S.pub = { p: p, tk: S.taken };
    }
    function hurt(v, dmg, by, w, storm) {
      var h = S.h; if (h.hp[v] == null || CR.out[v] || dmg <= 0) return;
      if (!storm && h.ar[v] > 0) { var ab = Math.min(h.ar[v], dmg * .6); h.ar[v] -= ab; dmg -= ab; }
      h.hp[v] -= dmg;
      if (h.hp[v] <= 0) {
        h.hp[v] = 0; h.place[v] = alive().length; CR.out[v] = true; if (by && by !== v) h.kills[by] = (h.kills[by] || 0) + 1;
        var m = { t: "brfx", rid: CR.rid, k: "k", by: by || "", v: v, w: w | 0, st: storm ? 1 : 0 }; ctx.crSend(m); onFx(m);
      }
    }
    function hostShoot(id, w, dir) {
      var h = S.h; if (!h || CR.out[id] || w < 0 || w >= W.length || !(h.mask[id] >> w & 1) || !isFinite(dir[0] + dir[1] + dir[2])) return;
      var now = performance.now(), wp = W[w]; if (now - h.last[id] < wp.cd * .8) return; h.last[id] = now;
      var p = lpos(id); if (!p) return; var o = [p.x, p.y + 1.6, p.z], d0 = norm(dir), tr = [], hitAny = 0, dmgTo = {}, headTo = {};
      var targets = alive().filter(function (v) { return v !== id; }).map(function (v) { var q = lpos(v); return q ? { id: v, x: q.x, z: q.z, y: q.y } : null; }).filter(Boolean);
      if (wp.melee) {
        var best = null, bd = 1e9; targets.forEach(function (q) { var dx = q.x - o[0], dz = q.z - o[2], dist = Math.hypot(dx, dz); if (dist < wp.rng + .5 && Math.abs(q.y - p.y) < 1.4 && (dist < .3 || (d0[0] * dx + d0[2] * dz) / (Math.hypot(d0[0], d0[2]) || 1) / dist > .6) && dist < bd) { var dd = norm([dx, 0, dz]); var blocked = false; S.arena.obst.forEach(function (b) { if (rayBox(o, dd, b) < dist) blocked = true; }); if (!blocked) { best = q; bd = dist; } } });
        if (best) { dmgTo[best.id] = wp.dmg; hitAny = 1; }
      } else {
        var up = Math.abs(d0[1]) > .95 ? [1, 0, 0] : [0, 1, 0], rx = norm([d0[1] * up[2] - d0[2] * up[1], d0[2] * up[0] - d0[0] * up[2], d0[0] * up[1] - d0[1] * up[0]]), ry = [d0[1] * rx[2] - d0[2] * rx[1], d0[2] * rx[0] - d0[0] * rx[2], d0[0] * rx[1] - d0[1] * rx[0]];
        for (var k = 0; k < wp.pel; k++) {
          var sa = (Math.random() * 2 - 1) * wp.spr, sb = (Math.random() * 2 - 1) * wp.spr, d = norm([d0[0] + rx[0] * sa + ry[0] * sb, d0[1] + rx[1] * sa + ry[1] * sb, d0[2] + rx[2] * sa + ry[2] * sb]), tb = wp.rng, vic = null;
          S.arena.obst.forEach(function (b) { var t = rayBox(o, d, b); if (t < tb) tb = t; });
          for (var st = 1.5; st < tb; st += 1.5) { if (o[1] + d[1] * st < BASE + S.arena.h(o[0] + d[0] * st, o[2] + d[2] * st)) { tb = st - .75; break; } }
          targets.forEach(function (q) { var t = rayPlayer(o, d, q); if (t < tb) { tb = t; vic = q; } });
          var pt = [o[0] + d[0] * tb, o[1] + d[1] * tb, o[2] + d[2] * tb];
          if (vic) { var head = pt[1] - vic.y > 1.4; dmgTo[vic.id] = (dmgTo[vic.id] || 0) + wp.dmg * (head ? 1.6 : 1); if (head) headTo[vic.id] = 1; hitAny = 1; }
          tr.push([+pt[0].toFixed(1), +pt[1].toFixed(1), +pt[2].toFixed(1), vic ? (headTo[vic.id] ? 2 : 1) : 0]);
        }
      }
      var m = { t: "brfx", rid: CR.rid, k: "s", by: id, w: w, o: [+o[0].toFixed(1), +o[1].toFixed(1), +o[2].toFixed(1)], tr: tr, hit: hitAny }; ctx.crSend(m); onFx(m);
      Object.keys(dmgTo).forEach(function (v) { hurt(v, dmgTo[v], id, w, false); });
      refresh(); checkEnd();
    }
    function checkEnd() {
      if (CR.phase !== "play") return; var a = alive();
      if ((CR.ids.length > 1 && a.length <= 1) || (CR.ids.length === 1 && a.length === 0)) { CR.winner = a.length ? a[0] : null; refresh(); ctx.crFinish(CR.winner); }
    }
    function hostTick() {
      if (!S) return; if (!S.h) hostInit();
      var h = S.h, now = performance.now(), dt = Math.min(.5, (now - h.t) / 1000); h.t = now; CR.ids.forEach(initP);
      var z = zoneAt(S.arena.zc, CR.elapsed);
      alive().forEach(function (id) {
        var p = lpos(id); if (!p) return;
        if (Math.hypot(p.x - z.x, p.z - z.z) > z.r + .4 && z.dmg > 0) { h.zacc[id] += z.dmg * dt; if (h.zacc[id] >= 1) { var d = Math.floor(h.zacc[id]); h.zacc[id] -= d; hurt(id, d, "", 0, true); } }
        for (var i = 0; i < S.arena.loot.length; i++) {
          if (S.taken.charAt(i) === "1") continue; var l = S.arena.loot[i]; if (Math.abs(p.y - BASE - S.arena.h(p.x, p.z)) > 1.5 || Math.hypot(p.x - l.x, p.z - l.z) > 1.5) continue;
          if (l.k === "w") { if (h.mask[id] >> l.w & 1) continue; h.mask[id] |= 1 << l.w; }
          else if (l.k === "h") { if (h.hp[id] >= 100) continue; h.hp[id] = Math.min(100, h.hp[id] + 35); }
          else { if (h.ar[id] >= 100) continue; h.ar[id] = Math.min(100, h.ar[id] + 50); }
          S.taken = S.taken.substr(0, i) + "1" + S.taken.substr(i + 1);
        }
      });
      refresh(); checkEnd();
    }
    function onClient(id, d) {
      if (!CR.auth || !CR.active || CR.kind !== "br" || d.rid !== CR.rid || CR.ids.indexOf(id) < 0 || !S) return;
      if (d.t === "brshoot" && CR.phase === "play") hostShoot(id, d.w | 0, [+d.dx, +d.dy, +d.dz]);
      else if (d.t === "brquit" && S.h && !CR.out[id] && CR.phase === "play") { S.h.place[id] = alive().length; CR.out[id] = true; S.h.hp[id] = 0; refresh(); checkEnd(); }
    }
    function packet() { return S && S.pub ? S.pub : null; }
    function receive(b) {
      if (!S || !b) return; S.pub = b; S.taken = b.tk || "";
      var p = b.p && b.p[me()]; if (!p) return;
      if (p[0] < lastHp) { hurtT = Math.min(1, (lastHp - p[0]) / 30 + .35); if (p[0] > 0) ctx.sfx.hurt(); }
      lastHp = p[0];
      if (p[2] !== lastMask) { for (var w = 1; w < W.length; w++) if ((p[2] >> w & 1) && !(lastMask >> w & 1)) { cur = w; ctx.rtx(W[w].n + " ramassé"); ctx.tone(880, .1, "triangle", .06); ctx.tone(1320, .15, "triangle", .05, .07); } lastMask = p[2]; fillSlots(); }
    }
    /* ---------- effets (tout le monde) ---------- */
    function snd(w, x, z, mine) {
      var s = ctx.spat(x + OX, z), v = mine ? 1 : s.vol, pan = mine ? 0 : s.pan;
      if (w === 0) ctx.sfx.swing({ x: x + OX, z: z }); else if (w === 1) { ctx.noise(.12, "bandpass", 1800, 400, .13 * v, 0, { pan: pan }); ctx.tone(260, .1, "square", .05 * v, 0, { to: 90, pan: pan }); }
      else if (w === 2) { ctx.noise(.07, "bandpass", 2200, 700, .09 * v, 0, { pan: pan }); ctx.tone(320, .06, "square", .03 * v, 0, { to: 150, pan: pan }); }
      else if (w === 3) { ctx.noise(.3, "lowpass", 2500, 150, .22 * v, 0, { pan: pan }); ctx.tone(120, .25, "sawtooth", .08 * v, 0, { to: 40, pan: pan }); }
      else { ctx.noise(.5, "bandpass", 900, 120, .24 * v, 0, { pan: pan, rev: .4 }); ctx.tone(90, .4, "sine", .2 * v, 0, { to: 30, pan: pan, rev: .3 }); }
    }
    function tracer(o, p, col, hit) {
      if (!fxG) return; var a = new T.Vector3(OX + o[0], o[1] - .15, o[2]), b = new T.Vector3(OX + p[0], p[1], p[2]), len = a.distanceTo(b); if (len < .3) return;
      var m = new T.Mesh(new T.BoxGeometry(.035, .035, 1), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9 })); m.position.copy(a).lerp(b, .5); m.scale.z = len; m.lookAt(b); fxG.add(m); tracers.push({ m: m, t: .13 });
      if (hit) { var s = new T.Mesh(new T.BoxGeometry(.28, .28, .28), new T.MeshBasicMaterial({ color: hit === 2 ? 0xff3040 : 0xffffff })); s.position.copy(b); fxG.add(s); tracers.push({ m: s, t: .12 }); }
    }
    function onFx(d) {
      if (!S || d.rid !== CR.rid) return;
      if (d.k === "s") {
        var wp = W[d.w] || W[1], mine = d.by === me(); if (!mine) snd(d.w, d.o[0], d.o[2], false);
        (d.tr || []).forEach(function (q) { tracer(d.o, q, wp.col, q[3]); });
        if (mine && d.hit) { hitT = 1; var head = (d.tr || []).some(function (q) { return q[3] === 2; }); el.brHit.style.filter = head ? "drop-shadow(0 0 2px #f00) hue-rotate(0deg) saturate(3)" : "drop-shadow(0 0 2px #000)"; ctx.tone(head ? 1500 : 1100, .06, "square", .05); }
      } else if (d.k === "k") {
        var name = function (id) { return id ? ctx.duName(id) : "la zone"; };
        feed(d.st ? name(d.v) + " est mort dans la zone" : name(d.by) + " ▸ " + name(d.v) + (W[d.w] ? " (" + W[d.w].n + ")" : ""));
        if (d.by === me() && d.v !== me()) { myStats.k++; ctx.rtx("Éliminé : " + name(d.v)); ctx.sfx.ko(); }
        if (d.v === me()) { var pl = S.pub && S.pub.p && S.pub.p[me()]; ctx.rtx("Tu es éliminé ! Tu regardes la fin de la manche."); ctx.sfx.ko(); }
      }
    }
    function onHost(d) { if (d.t === "brfx") onFx(d); }

    /* ---------- tir et armes ---------- */
    function canPlay() { return CR.active && CR.kind === "br" && CR.phase === "play" && !CR.spectator && !CR.out[me()] && !ctx.S.dlgOn && !!S; }
    function aim() { var y = ctx.S.yaw, p = ctx.S.pitch; return [-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)]; }
    function fire() {
      if (!canPlay() || !hasW(cur)) return; var now = performance.now(), wp = W[cur]; if (now - lastShot < wp.cd) return; lastShot = now;
      var d = aim(), lp = ctx.camera.position; snd(cur, lp.x - OX, lp.z, true); kick = cur === 4 ? 1 : cur === 3 ? .8 : cur === 0 ? .6 : .35; flash = cur === 0 ? 0 : .05;
      ctx.S.pitch = Math.min(1.3, ctx.S.pitch + (cur === 4 ? .035 : cur === 3 ? .04 : cur === 2 ? .008 : .015));
      if (CR.auth) hostShoot(me(), cur, d); else ctx.mpSafeSend(ctx.MP.hostConn, { t: "brshoot", rid: CR.rid, w: cur, dx: +d[0].toFixed(3), dy: +d[1].toFixed(3), dz: +d[2].toFixed(3) });
    }
    function setW(w) { if (!canPlay() || w === cur || !hasW(w)) return; cur = w; fillSlots(); ctx.tone(700, .04, "square", .03); }
    function cycle(dir) { if (!canPlay()) return; for (var i = 1; i <= W.length; i++) { var w = (cur + dir * i + W.length * 2) % W.length; if (hasW(w)) { setW(w); return; } } }
    function fillSlots() {
      var sl = document.getElementById("brSl"); if (!sl) return; var p = pubMe(), mask = p ? p[2] : 3, h = "";
      for (var i = 0; i < W.length; i++) h += "<b class='" + ((i === 0 || mask >> i & 1) ? "own " : "") + (i === cur ? "cur" : "") + "'>" + (i + 1) + "<br>" + (i === 0 ? "Bâton" : i === 1 ? "Pistol." : i === 2 ? "Mitr." : i === 3 ? "Pompe" : "Sniper") + "</b>";
      sl.innerHTML = h;
    }
    addEventListener("keydown", function (e) { var k = (e.key || "").toLowerCase(); if (!CR.active || CR.kind !== "br") return; if (k === "f" && !e.repeat) { mouseDown = true; fire(); } else if (/^[1-5]$/.test(k)) setW(+k - 1); });
    addEventListener("keyup", function (e) { if ((e.key || "").toLowerCase() === "f") mouseDown = false; });
    addEventListener("mousedown", function (e) { if (CR.active && CR.kind === "br" && document.pointerLockElement && e.button === 0) { mouseDown = true; fire(); } });
    addEventListener("mouseup", function (e) { if (e.button === 0) mouseDown = false; });
    addEventListener("blur", function () { mouseDown = fireBtn = false; });
    addEventListener("wheel", function (e) { if (CR.active && CR.kind === "br" && Math.abs(e.deltaY) > 1) cycle(e.deltaY > 0 ? 1 : -1); }, { passive: true });
    addEventListener("contextmenu", function (e) { if (CR.active && CR.kind === "br") e.preventDefault(); });

    /* ---------- boucle d'image ---------- */
    function collide(p) {   /* p : coordonnees locales, on repousse hors des obstacles et du bord */
      var o = S.arena.obst, i, r = Math.hypot(p.x, p.z); if (r > 72.5) { p.x *= 72.5 / r; p.z *= 72.5 / r; }
      for (i = 0; i < o.length; i++) { var b = o[i], cx = Math.max(b.x - b.hw, Math.min(p.x, b.x + b.hw)), cz = Math.max(b.z - b.hd, Math.min(p.z, b.z + b.hd)), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
        if (d < PR) { if (d > 1e-4) { p.x = cx + dx / d * PR; p.z = cz + dz / d * PR; } else { var ex = b.hw - Math.abs(p.x - b.x), ez = b.hd - Math.abs(p.z - b.z); if (ex < ez) p.x = b.x + (p.x >= b.x ? 1 : -1) * (b.hw + PR); else p.z = b.z + (p.z >= b.z ? 1 : -1) * (b.hd + PR); } } }
    }
    function frame(dt) {
      if (!S) return; var ph = CR.phase, id = me(), keys = ctx.keys, joy = ctx.joy, cam = ctx.camera, p = cam.position;
      /* decor : objets qui tournent, traces, joueurs elimines caches */
      var tt = performance.now() / 1000;
      items.forEach(function (it) { var l = it.userData.l, tk = S.taken.charAt(l.i) === "1"; it.visible = !tk; if (!tk) { it.rotation.y = tt * 1.6 + it.userData.ph; it.position.y = it.userData.l.y + 1.1 + Math.sin(tt * 2 + it.userData.ph) * .15; } });
      for (var i = tracers.length - 1; i >= 0; i--) { var tr = tracers[i]; tr.t -= dt; if (tr.t <= 0) { fxG.remove(tr.m); tr.m.geometry.dispose(); tr.m.material.dispose(); tracers.splice(i, 1); } }
      Object.keys(ctx.MP.others).forEach(function (oid) { var o = ctx.MP.others[oid]; if (o && o.g) o.g.visible = !CR.out[oid]; });
      if (ph !== "play") {
        ctx.crHUD.textContent = ph === "announce" ? "Une manche va commencer" : ph === "loading" ? "Arrivées : " + Object.keys(CR.ready).length + "/" + CR.ids.length : ph === "countdown" ? "Départ dans " + Math.max(1, Math.ceil((CR.deadline - performance.now()) / 1000)) : "";
        if (ph === "countdown") ctx.crBox.textContent = "Tout le monde est arrivé ! Ramasse vite une arme. Départ dans " + Math.max(1, Math.ceil((CR.deadline - performance.now()) / 1000));
        gun.visible = false; return;
      }
      ctx.crPopup.style.display = "none"; CR.elapsed += dt;
      var dead = !!CR.out[id] || CR.spectator, mx = joy.x, mz = joy.y;
      if (keys.z || keys.w || keys.arrowup) mz--; if (keys.s || keys.arrowdown) mz++; if (keys.q || keys.a || keys.arrowleft) mx--; if (keys.d || keys.arrowright) mx++;
      if (ctx.S.dlgOn) { mx = 0; mz = 0; } var len = Math.max(1, Math.hypot(mx, mz)), sp = dead ? 16 : (keys.shift ? 8 : 5.5), c = Math.cos(ctx.S.yaw), sn = Math.sin(ctx.S.yaw);
      var lp = { x: p.x - OX + (mx * c + mz * sn) / len * sp * dt, z: p.z + (-mx * sn + mz * c) / len * sp * dt };
      if (!dead) collide(lp); else { var rr = Math.hypot(lp.x, lp.z); if (rr > 90) { lp.x *= 90 / rr; lp.z *= 90 / rr; } }
      p.x = lp.x + OX; p.z = lp.z;
      if (dead) { p.y += (BASE + 14 - p.y) * Math.min(1, dt * 2); ctx.S.jy = p.y - EYE; ctx.S.vy = 0; ctx.S.gfloor = ctx.S.jy; }
      else { var fl = BASE + S.arena.h(lp.x, lp.z); ctx.S.gfloor = fl; var jy = ctx.S.jy, vy = ctx.S.vy; vy -= 18 * dt; jy += vy * dt; if (vy <= 0 && jy <= fl + .35) { jy = fl; vy = 0; } ctx.S.jy = jy; ctx.S.vy = vy; p.y = jy + EYE; }
      if (ctx.S.pitch > 1.3) ctx.S.pitch = 1.3;
      /* zone */
      var z = zoneAt(S.arena.zc, CR.elapsed), px = p.x - OX, out = !dead && Math.hypot(px - z.x, p.z - z.z) > z.r + .4 && z.dmg > 0;
      storm.position.set(OX + z.x, BASE + 70, z.z); storm.scale.set(z.r, 1, z.r); 
      if (z.next) { nextRing.visible = true; nextRing.position.set(OX + z.next.x, BASE + 25, z.next.z); nextRing.scale.set(z.next.r, 1, z.next.r); } else nextRing.visible = false;
      if (out) { hurtT = Math.max(hurtT, .45 + Math.sin(tt * 8) * .15); el.brStorm.style.display = "block"; el.brStorm.textContent = "HORS DE LA ZONE · -" + z.dmg + " PV/s"; } else el.brStorm.style.display = "none";
      /* tir continu */
      if ((mouseDown || fireBtn) && !dead) fire();
      /* arme en main */
      var show = !dead && ph === "play"; gun.visible = show; if (show) {
        if (!hasW(cur)) { cur = 1; fillSlots(); } gunMs.forEach(function (g, gi) { g.visible = gi === cur; }); kick = Math.max(0, kick - dt * 6); flash = Math.max(0, flash - dt);
        gun.position.set(.3, -.26 + (keys.shift ? -.02 : 0) + Math.sin(tt * 9) * .004 * (Math.hypot(mx, mz) > .1 ? 1 : 0), -.62 + kick * .09); gun.rotation.x = kick * .18 * (cur === 0 ? -3 : 1); gun.rotation.z = cur === 0 ? -kick * .9 : 0; gun.userData.fl.visible = flash > 0; gun.userData.fl.position.z = cur === 3 ? -.9 : cur === 4 ? -.75 : -.45;
      }
      /* interface */
      var pu = pubMe(), al = alive().length;
      if (pu) { el.brHp.style.width = pu[0] + "%"; document.getElementById("brHpT").textContent = pu[0] + (dead ? " · éliminé" : ""); el.brAr.style.width = pu[1] + "%"; }
      el.brHit.style.opacity = hitT; hitT = Math.max(0, hitT - dt * 7); el.brVig.style.opacity = Math.min(.9, hurtT); hurtT = Math.max(0, hurtT - dt * 1.6);
      var tx = z.sh ? "Zone en réduction : " + Math.ceil(z.tEnd) + " s" : z.next ? "Prochaine réduction : " + Math.max(0, Math.ceil(z.tNext)) + " s" : "Zone finale";
      ctx.crHUD.textContent = (dead ? "Spectateur · " : "") + "Survivants : " + al + "/" + CR.ids.length + " · Éliminations : " + (pu ? pu[3] : 0) + " · " + tx;
      mapT -= dt; if (mapT <= 0) { mapT = .1; drawMap(z, px, p.z); }
    }
    function drawMap(z, px, pz) {
      var cv = el.brMap, g = cv.getContext("2d"), s = 66 / 74; g.clearRect(0, 0, 140, 140); g.fillStyle = "#1a1030"; g.fillRect(0, 0, 140, 140); if (mapBg) g.drawImage(mapBg, 0, 0);
      g.save(); g.beginPath(); g.rect(0, 0, 140, 140); g.arc(70 + z.x * s, 70 + z.z * s, z.r * s, 0, 6.2832, true); g.fillStyle = "rgba(255,30,70,.35)"; g.fill("evenodd"); g.restore();
      g.strokeStyle = "#ff4a5a"; g.lineWidth = 2; g.beginPath(); g.arc(70 + z.x * s, 70 + z.z * s, z.r * s, 0, 6.2832); g.stroke();
      if (z.next) { g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.arc(70 + z.next.x * s, 70 + z.next.z * s, z.next.r * s, 0, 6.2832); g.stroke(); }
      S.arena.loot.forEach(function (l) { if (S.taken.charAt(l.i) === "1") return; g.fillStyle = l.k === "w" ? "#ffd84a" : l.k === "h" ? "#ff4a5a" : "#4ab0ff"; g.fillRect(70 + l.x * s - 1, 70 + l.z * s - 1, 3, 3); });
      var y = ctx.S.yaw, cx = 70 + px * s, cz = 70 + pz * s; g.fillStyle = "#fff"; g.strokeStyle = "#111"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - Math.sin(y) * 7, cz - Math.cos(y) * 7); g.lineTo(cx + Math.cos(y) * 4 + Math.sin(y) * 4, cz - Math.sin(y) * 4 + Math.cos(y) * 4); g.lineTo(cx - Math.cos(y) * 4 + Math.sin(y) * 4, cz + Math.sin(y) * 4 + Math.cos(y) * 4); g.closePath(); g.fill(); g.stroke();
    }
    return { portal: portal, teleport: teleport, hostTick: hostTick, packet: packet, receive: receive, frame: frame, cleanup: cleanup, onClient: onClient, onHost: onHost };
  } };
})();
