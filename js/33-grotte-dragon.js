/* =====================================================================
   LA GROTTE DU DRAGON (tout en bas de la gare, sous le Dracula's Club)
   - L'entree de la grotte : 1 chance sur 2 d'etre eclairee comme par un feu ; 1 chance sur 2 qu'un lapin blanc soit devant.
   - Le dragon (rouge) dort de 20 h a 9 h. Reveille : 1 chance sur 2 qu'il pose une enigme (mauvaise reponse = mort, retour sur le site
     seulement 1 minute plus tard ; bonne reponse = le dragon devient ton ami), et 1 chance sur 3 qu'un duel se lance.
   Sauvegarde : localStorage["yyDragon"] = { friend, deadUntil, wins, losses }
   ===================================================================== */
(function () {
  "use strict";
  var KEY = "yyDragon", D = document;
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function forced() { try { return window.__yyDragonForce || sessionStorage.getItem("yyDragonForce") || ""; } catch (e) { return window.__yyDragonForce || ""; } }
  function sleeping() { var f = forced(); if (f === "awake") return false; if (f === "asleep") return true; var h = new Date().getHours(); return h >= 20 || h < 9; }
  function rand() { return typeof window.__dragonRand === "function" ? window.__dragonRand() : Math.random(); }
  function pick(a) { return a[Math.floor(rand() * a.length)]; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- sons ---------- */
  var AC = null;
  function beep(f, ms, type, v, to) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000); g.gain.setValueAtTime(v || .04, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + ms / 1000 + .02); } catch (e) {} }
  function roar() { beep(90, 700, "sawtooth", .07, 40); setTimeout(function () { beep(140, 400, "square", .04, 60); }, 120); }

  /* ---------- dessins pixel art (canvas) ---------- */
  function mk(w, h) { var c = D.createElement("canvas"); c.width = w; c.height = h; return c; }
  function drawCaveGround(c, zw, zh) {
    /* La grotte est une crevasse dans le sol : bord de pelouse -> terre en strates -> faille qui s'enfonce dans le noir.
       1 pixel logique = 3 px a l'ecran (comme la pelouse des maisons). Le haut reste transparent : on voit la pelouse en dessous. */
    var P = 3, W = Math.max(60, Math.ceil(zw / P)), H = Math.max(60, Math.ceil(zh / P)); c.width = W; c.height = H;
    var g = c.getContext("2d"), rnd = mulberry(7), x, y;
    function R(a, b, w, h, col) { g.fillStyle = col; g.fillRect(a, b, w, h); }
    g.clearRect(0, 0, W, H);
    var cx = Math.floor(W / 2), LIP = 34, y0 = LIP - 10, wTop = Math.min(38, Math.round(W * .3));
    /* bord de la pelouse (ourlet irregulier) */
    var lip = []; for (x = 0; x < W; x++) lip[x] = LIP + Math.round(2.2 * Math.sin(x / 4.3) + 1.6 * Math.sin(x / 9.1 + 1) + rnd() * 1.6);
    /* la faille : demi-largeur et decalage du centre, par ligne */
    var hw = [], ctr = [], drift = 0, jit = 0;
    for (y = 0; y < H; y++) {
      var t = Math.max(0, (y - y0) / (H - y0)); drift += (rnd() - .5) * .9; drift *= .96; jit += (rnd() - .5) * 1.2; jit *= .8;
      var base = y < LIP + 6 ? (wTop / 2) * (.55 + .45 * Math.min(1, (y - y0) / 14)) : (wTop / 2) * (1 - .78 * Math.min(1, t * 1.15));
      hw[y] = Math.max(2.5, base + jit); ctr[y] = Math.round(cx + drift * 2.2 + Math.sin(y / 11) * 2);
      if (y > LIP + 12 && rnd() < .035) hw[y] += 3;   /* petits elargissements */
    }
    function inFissure(x, y) { return y >= y0 && Math.abs(x - ctr[y]) <= hw[y] - (y < LIP ? Math.max(0, (LIP - y)) * .55 : 0); }
    /* terre en strates, de plus en plus sombre */
    var bands = [["#7a5436", "#6b4a30", "#5a3d28"], ["#5a3d28", "#4a3020", "#3e281a"], ["#3e281a", "#2c1c12", "#241610"], ["#241610", "#1a110b", "#140d08"], ["#140d08", "#0f0a06", "#0b0907"]];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      if (y <= lip[x]) continue;
      var d = (y - lip[x]) / (H - LIP), bp = Math.min(4, d * 4.2), bi = Math.floor(bp), fr = bp - bi, n = rnd();
      if (bi < 4 && n < fr * .9) bi++;
      var pal = bands[Math.min(4, bi)], q = rnd(); R(x, y, 1, 1, pal[q < .45 ? 1 : q < .75 ? 0 : 2]);
    }
    /* strates horizontales + cailloux */
    for (var s = 0; s < 9; s++) { var sy = LIP + 12 + Math.floor(rnd() * (H - LIP - 20)), sx = Math.floor(rnd() * W), sl = 14 + Math.floor(rnd() * 40); for (x = sx; x < sx + sl && x < W; x++) if (y !== undefined && rnd() < .8) R(x, sy + Math.round(Math.sin(x / 6 + s) * 1.2), 1, 1, "rgba(0,0,0,.28)"); }
    for (var k = 0; k < Math.floor(W * H / 420); k++) {
      var kx = Math.floor(rnd() * W), ky = LIP + 6 + Math.floor(rnd() * (H - LIP - 6)), dep = (ky - LIP) / (H - LIP); if (dep > .8) continue;
      var big = rnd() < .22, w2 = big ? 4 : 2, h2 = big ? 3 : 1, col = dep < .35 ? "#8a6a4a" : "#6a5a4a";
      R(kx, ky, w2, h2, col); R(kx, ky + h2, w2, 1, "rgba(0,0,0,.35)"); if (big) R(kx, ky, 2, 1, "#a8886a");
    }
    /* racines qui pendent sous la pelouse */
    for (var r = 0; r < Math.floor(W / 12); r++) { var rx = Math.floor(rnd() * W), rl = 4 + Math.floor(rnd() * 12), ry = lip[rx] || LIP; for (var j = 0; j < rl; j++) { R(rx + (j > 6 && rnd() < .5 ? 1 : 0), ry + j, 1, 1, j % 3 ? "#4a3020" : "#3a2418"); } }
    /* ourlet d'herbe : bord sombre puis touffes qui retombent */
    for (x = 0; x < W; x++) {
      var ly = lip[x]; R(x, ly, 1, 1, "#0f261c"); R(x, ly - 1, 1, 1, "#143025");
      if (rnd() < .22) { R(x, ly + 1, 1, 1 + Math.floor(rnd() * 3), rnd() < .5 ? "#25503f" : "#1c4033"); }
    }
    /* la faille : creuse le sol ET l'ourlet, comme un ecartement de la terre */
    for (y = y0; y < H; y++) for (x = 0; x < W; x++) {
      if (!inFissure(x, y)) continue;
      var dd = Math.abs(x - ctr[y]) / hw[y], tt = (y - y0) / (H - y0), v = tt < .35 ? "#0a0807" : tt < .7 ? "#060504" : "#020202";
      g.clearRect(x, y, 1, 1); R(x, y, 1, 1, ((x + y) % 7 === 0 && dd < .6 && tt > .1) ? "#14100e" : v);
    }
    /* bords de la faille : leve claire a gauche, ombre a droite, eboulis */
    for (y = y0; y < H; y++) {
      var lx = Math.round(ctr[y] - hw[y]), rx2 = Math.round(ctr[y] + hw[y]), dim = Math.max(.25, 1 - (y - y0) / (H - y0));
      if (y > LIP - 2) { g.globalAlpha = dim; R(lx - 1, y, 1, 1, "#9a7a56"); R(lx - 2, y, 1, 1, "#7a5a3c"); R(rx2 + 1, y, 1, 1, "#241610"); R(rx2 + 2, y, 1, 1, "#33201a"); g.globalAlpha = 1; }
      else { R(lx - 1, y, 1, 1, "#0f261c"); R(rx2 + 1, y, 1, 1, "#0f261c"); }
      if (y > LIP + 4 && rnd() < .06) R(lx - 3 - Math.floor(rnd() * 2), y, 3, 2, "#6a5a4a");
    }
    /* herbes qui retombent dans la faille (au sommet) */
    for (y = LIP - 4; y < LIP + 10; y++) if (rnd() < .5) { var gx = rnd() < .5 ? Math.round(ctr[y] - hw[y]) : Math.round(ctr[y] + hw[y]); R(gx + (gx < ctr[y] ? 0 : -1), y, 1, 2, rnd() < .5 ? "#2f6b4f" : "#25503f"); }
    /* fissures fines dans la pelouse, vers le haut */
    for (var f = 0; f < 3; f++) { var fx = ctr[y0] + (f - 1) * 6, fy = y0; for (var ss = 0; ss < 9 + f * 3; ss++) { fy--; fx += Math.round((rnd() - .5) * 2); if (fy < 4) break; R(fx, fy, 1, 1, "#0a0807"); if (rnd() < .25) R(fx + 1, fy, 1, 1, "#143025"); } }
    var yf = Math.min(H - 12, y0 + Math.round((H - y0) * .34));
    c._geom = { P: P, y0: y0, cx: cx, wTop: wTop, W: W, H: H, fire: { x: ctr[yf], y: yf, hw: hw[yf] }, mouth: { x: ctr[LIP], y: LIP, hw: hw[LIP] } };
  }
  function drawFlame(c, fr) {
    var g = c.getContext("2d"), W = c.width = 12, H = c.height = 14, x, y;
    g.clearRect(0, 0, W, H);
    function R(a, b, w, h, col) { g.fillStyle = col; g.fillRect(a, b, w, h); }
    var sway = [0, 1, 0, -1][fr % 4], prof = [0, 1, 1, 2, 2, 3, 3, 3, 3, 3, 2, 2];
    for (y = 0; y < 12; y++) {
      var hw = prof[y] + ((y + fr) % 4 === 0 && y > 2 && y < 9 ? 1 : 0), c0 = 6 + Math.round(sway * (1 - y / 12) * 1.6), hh = y + 0;
      for (x = c0 - hw; x < c0 + hw; x++) { var d = Math.abs(x + .5 - c0) / Math.max(1, hw); R(x, y, 1, 1, y > 6 && d < .45 ? "#fff3b0" : y > 3 && d < .7 ? "#ffd24a" : d < .88 ? "#ff8a1e" : "#d42a1e"); }
    }
    /* braises et buches */
    R(1, 12, 10, 2, "#4a3020"); R(1, 12, 10, 1, "#6b4a30"); R(3, 13, 2, 1, "#ff5a1e"); R(7, 13, 2, 1, "#ff8a1e"); R(0, 13, 2, 1, "#3a2418"); R(10, 13, 2, 1, "#3a2418");
  }
  function drawRabbit(c, f) {
    /* Le Lapin Blanc (24 x 24) : gilet bleu, montre a gousset, oreilles qui bougent, clignement */
    f = f || {}; var g = c.getContext("2d"), W = c.width = 24, H = c.height = 24;
    g.clearRect(0, 0, W, H);
    function px(x, y, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    function ell(cx, cy, rx, ry, col) { for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col); } }
    var WH = "#ffffff", SH = "#dcdce8", SH2 = "#b8b8cc", PK = "#ffb6c8", BL = "#2458e0", BL2 = "#3a74f0", BL3 = "#17389a", GD = "#ffd24a", GD2 = "#c89a20", KD = "#2b1d14";
    ell(11, 22.4, 9, 1.4, "rgba(0,0,0,.35)");
    /* queue */ ell(3.4, 17, 2.4, 2.4, function (x, y, dx, dy) { return dx < -.2 || dy > .3 ? SH : WH; });
    /* corps */ ell(10, 16, 6.8, 6, function (x, y, dx, dy) { return dy > .45 ? SH2 : dy > .1 || dx < -.55 ? SH : WH; });
    /* gilet bleu + col blanc */ ell(11.4, 17, 4.6, 4.2, function (x, y, dx, dy) { return dy < -.5 ? BL2 : dx > .55 || dy > .6 ? BL3 : BL; });
    px(14, 14, WH); px(13, 14, WH); px(15, 15, WH); px(13, 15, BL2);
    px(12, 16, GD); px(12, 18, GD); px(12, 20, GD2);
    /* montre a gousset + chaine */ for (var k = 0; k < 4; k++) px(10 - k * .8, 17.5 + k * 1.1, GD2); ell(6.6, 21, 1.7, 1.7, GD); px(6, 20.5, WH); px(7, 21, WH); px(6, 21, KD);
    /* pattes */ ell(8, 21.2, 3.2, 1.3, SH); ell(15, 20.6, 2.2, 1.4, WH); px(13, 21.4, PK); px(16, 21.4, PK);
    /* tete */ ell(15.5, 9.6, 5, 4.6, function (x, y, dx, dy) { return dy > .5 ? SH : WH; });
    ell(19.6, 11, 2.6, 2.1, function (x, y, dx, dy) { return dy > .4 ? SH : WH; });
    px(21.6, 10, PK); px(22, 10, PK); px(20, 12, "#c89aa8"); px(19, 12.4, "#c89aa8"); px(21, 12, PK);
    px(17.5, 12, "#ffc8d4"); px(18, 12, "#ffc8d4");
    /* oeil (clignement) */ if (f.blink) { px(17, 8, KD); px(18, 8, KD); px(19, 8, KD); } else { px(17, 7, WH); px(18, 7, WH); px(17, 8, "#d42a1e"); px(18, 8, "#d42a1e"); px(18, 8, KD); px(17, 9, "#a01810"); px(18, 9, "#a01810"); px(17, 7, "#ffffff"); }
    px(16, 6, KD); px(17, 6, KD); /* sourcil inquiet */ px(18, 6, KD);
    /* oreilles : une droite, une qui penche selon l'image */
    var lean = f.ear ? 2 : 0, e1 = 12.6, e2 = 16.2, t, ex, ey;
    for (t = 0; t <= 1.001; t += .08) { ex = e1 - 2.2 * t - lean * t * t, ey = 6 - 5.8 * t; ell(ex, ey, 1.5 - t * .25, 1.1, WH); px(Math.round(ex), Math.round(ey), t > .1 && t < .85 ? PK : WH); }
    for (t = 0; t <= 1.001; t += .08) { ex = e2 + .8 * t + lean * .5 * t * t, ey = 6 - 6.2 * t; ell(ex, ey, 1.5 - t * .25, 1.1, SH); px(Math.round(ex), Math.round(ey), t > .1 && t < .85 ? "#f0a0b8" : SH); }
    /* moustaches */ px(21, 11, SH2); px(22, 11.4, SH2); px(22, 12.6, SH2);
  }
  function drawDragon(c, o) {
    o = o || {}; var g = c.getContext("2d"), W = c.width, H = c.height;
    g.clearRect(0, 0, W, H);
    function px(x, y, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    function ell(cx, cy, rx, ry, col) { for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col); } }
    function tri(x1, y1, x2, y2, x3, y3, col) { var minx = Math.min(x1, x2, x3), maxx = Math.max(x1, x2, x3), miny = Math.min(y1, y2, y3), maxy = Math.max(y1, y2, y3); for (var y = miny; y <= maxy; y++) for (var x = minx; x <= maxx; x++) { var d1 = (x - x2) * (y1 - y2) - (x1 - x2) * (y - y2), d2 = (x - x3) * (y2 - y3) - (x2 - x3) * (y - y3), d3 = (x - x1) * (y3 - y1) - (x3 - x1) * (y - y1); if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) px(x, y, col); } }
    var DK = "#7a1510", RD = "#c0281e", LT = "#e8503a", BE = "#e8b868", BO = "#f4e8c8", GD = "#ffd24a", GD2 = "#c89a20", asleep = !!o.asleep, hy = asleep ? 4 : 0;
    /* ombre + tresor */
    ell(46, 60, 40, 3, "rgba(0,0,0,.35)");
    ell(14, 56, 13, 5, function (x, y) { return (x * 7 + y * 3) % 5 === 0 ? GD2 : GD; }); for (var k = 0; k < 14; k++) px(5 + k * 1.7, 52 + (k * 3) % 4, k % 2 ? "#fff3b0" : GD2);
    /* queue */
    for (var t = 0; t < 22; t++) { var qx = 22 - t * 1.1, qy = 52 + Math.sin(t / 3) * 3 - t * .15, r = Math.max(1.4, 5 - t * .17); ell(qx, qy, r, r * .8, t % 2 ? RD : DK); }
    tri(1, 50, 5, 46, 4, 54, LT);
    /* corps */
    ell(46, 46, 25, 13, function (x, y, dx, dy) { return dy > .45 ? BE : dy < -.5 ? LT : dx > .5 ? DK : RD; });
    for (var s = 0; s < 8; s++) tri(26 + s * 5, 35 - (s % 2), 29 + s * 5, 35 - (s % 2), 27.5 + s * 5, 29 + (s % 2) * -1, BO);
    /* aile repliee */
    ell(40, 38, 15, 8, DK); tri(26, 38, 40, 22 - (asleep ? -3 : 0), 54, 38, "#5a0f0a"); for (var w = 0; w < 5; w++) px(30 + w * 5, 34 - Math.abs(2 - w), "#8f1b14");
    /* pattes */
    ell(58, 56, 6, 3.5, RD); ell(32, 57, 6, 3, DK); for (var cl = 0; cl < 3; cl++) px(62 + cl, 59, BO);
    /* cou + tete */
    ell(66, 38 + hy * .4, 7, 8, RD); ell(66, 41 + hy * .4, 5, 6, BE);
    ell(76, 33 + hy, 11, 8, function (x, y, dx, dy) { return dy < -.55 ? LT : dy > .5 ? DK : RD; });
    ell(86, 36 + hy, 7, 4.5, RD); ell(87, 38.5 + hy, 6, 2, DK);
    tri(70, 28 + hy, 66, 17 + hy, 75, 26 + hy, BO); tri(78, 26 + hy, 79, 15 + hy, 83, 26 + hy, BO);
    for (var tt = 0; tt < 4; tt++) px(83 + tt * 2, 39 + hy, BO);
    px(91, 34 + hy, "#2a0a08"); px(92, 34 + hy, "#2a0a08");
    /* oeil */
    if (asleep) { for (var e = 0; e < 4; e++) px(74 + e, 32 + hy, "#2a0a08"); }
    else { var ec = o.mood === "angry" ? "#ff3020" : "#ffe030"; px(74, 31 + hy, ec); px(75, 31 + hy, ec); px(76, 31 + hy, ec); px(74, 32 + hy, ec); px(75, 32 + hy, "#201000"); px(76, 32 + hy, ec); if (o.mood === "angry") { px(73, 29 + hy, DK); px(74, 30 + hy, DK); px(75, 30 + hy, DK); px(76, 30 + hy, DK); } }
    /* coeur si ami */
    if (o.friend) { var hx = 82, hyy = 15; [[1,0],[2,0],[4,0],[5,0],[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[1,3],[2,3],[3,3],[4,3],[5,3],[2,4],[3,4],[4,4],[3,5]].forEach(function (p) { px(hx + p[0], hyy + p[1], "#ff5a9a"); }); }
    /* fumee des narines */
    if (!asleep && o.smoke) { px(93, 32, "#888"); px(94, 30, "#999"); px(95, 28, "#aaa"); }
  }

  /* ---------- entree de la grotte, tout en bas de la gare ---------- */
  var LAWN = "data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%2772%27%20height%3D%2772%27%20shape-rendering%3D%27crispEdges%27%3E%3Crect%20x%3D%270%27%20y%3D%270%27%20width%3D%2772%27%20height%3D%2772%27%20fill%3D%27%231c4033%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2766%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2760%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%270%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2754%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2712%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2766%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2769%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2757%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2766%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2760%27%20y%3D%2733%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%2712%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2769%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%270%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2742%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2769%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2730%27%20y%3D%2736%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2712%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2763%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2754%27%20y%3D%2769%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2736%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2712%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2736%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2730%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2736%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2766%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2766%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2757%27%20y%3D%2769%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2754%27%20y%3D%2757%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2730%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2757%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2760%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2757%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2727%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2733%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2754%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2766%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2727%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2754%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2754%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2757%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%2733%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2733%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2736%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2736%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2742%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2766%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2727%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2754%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2712%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2742%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2763%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2769%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2766%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2727%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%2736%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%2742%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2712%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2712%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23d9a0e8%27%2F%3E%3Crect%20x%3D%2730%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23d9a0e8%27%2F%3E%3Crect%20x%3D%2736%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23d9a0e8%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23d9a0e8%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2712%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3C%2Fsvg%3E";
  var gareCss = ".yy-cave-zone{position:relative;width:100%;height:clamp(560px,88vh,800px);background:#1c4033 url(\"" + LAWN + "\") 0 0/72px 72px repeat;image-rendering:pixelated;overflow:hidden}" +
    ".yy-cave-ground{position:absolute;left:0;top:0;width:100%;height:100%;display:block;image-rendering:pixelated;pointer-events:none}" +
    ".yy-cave-sign{position:absolute;z-index:3;top:14px;left:50%;transform:translateX(-50%);padding:8px 22px;background:#efdcbc;color:#3a2615;border:3px solid #3a2615;box-shadow:inset 0 -3px 0 #d9c196,3px 3px 0 rgba(0,0,0,.4);font:700 clamp(13px,3.8vw,18px) 'Courier New',monospace;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap}" +
    ".yy-cave-sign::after{content:'';position:absolute;left:50%;top:100%;width:6px;height:14px;margin-left:-3px;background:#3a2615}" +
    ".yy-cave-stage{position:absolute;z-index:2;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent;overflow:visible}" +
    ".yy-cave-stage:focus-visible{outline:3px dashed #ffd24a;outline-offset:4px}.yy-cave-stage::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .2s;background:radial-gradient(ellipse at 50% 45%,rgba(255,210,120,.28),transparent 70%)}.yy-cave-stage:hover::before{opacity:1}" +
    ".yy-cave-flame,.yy-cave-glow1,.yy-cave-glow2,.yy-cave-ember,.yy-cave-logs{position:absolute;pointer-events:none;display:none}.yy-cave-lit .yy-cave-flame,.yy-cave-lit .yy-cave-glow1,.yy-cave-lit .yy-cave-glow2,.yy-cave-lit .yy-cave-ember,.yy-cave-lit .yy-cave-logs{display:block}" +
    ".yy-cave-flame{image-rendering:pixelated;z-index:1}" +
    ".yy-cave-glow1{border-radius:50%;mix-blend-mode:screen;background:radial-gradient(circle at 50% 50%,rgba(255,196,96,.62) 0,rgba(255,130,30,.34) 30%,rgba(255,80,0,.12) 55%,transparent 72%);animation:yyCvGl 1.1s steps(4,end) infinite}" +
    ".yy-cave-glow2{border-radius:50%;mix-blend-mode:screen;background:radial-gradient(ellipse at 50% 60%,rgba(255,170,70,.30) 0,rgba(255,120,30,.12) 45%,transparent 72%);animation:yyCvGl 1.7s steps(5,end) infinite}" +
    ".yy-cave-ember{width:3px;height:3px;background:#ffd24a;box-shadow:0 0 0 1px rgba(255,120,20,.55);opacity:0;animation:yyCvEmber 3.4s linear infinite}" +
    "@keyframes yyCvGl{0%{opacity:.8}30%{opacity:1}60%{opacity:.65}100%{opacity:.92}}" +
    "@keyframes yyCvEmber{0%{opacity:0;transform:translate(0,0)}12%{opacity:1}70%{opacity:.8}100%{opacity:0;transform:translate(var(--dx,6px),var(--dy,-90px))}}" +
    ".yy-cave-rabbit{position:absolute;left:-92px;bottom:15%;width:72px;height:72px;cursor:pointer;display:none;z-index:4;animation:yyCvHop 1.8s steps(2,end) infinite;-webkit-tap-highlight-color:transparent}.yy-cave-rabbit canvas{position:static;width:100%;height:100%;image-rendering:pixelated;display:block;pointer-events:none}.yy-cave-hasrabbit .yy-cave-rabbit{display:block}" +
    "@keyframes yyCvHop{0%,70%,100%{transform:translateY(0)}78%{transform:translateY(-14px)}88%{transform:translateY(-4px)}}" +
    ".yy-cave-bub{position:absolute;left:0;bottom:78px;background:#fff;color:#111;border:3px solid #111;padding:4px 8px;font:700 12px 'Courier New',monospace;white-space:nowrap;display:none}.yy-cave-bub.on{display:block}" +
    "@media (prefers-reduced-motion:reduce){.yy-cave-glow1,.yy-cave-glow2,.yy-cave-ember,.yy-cave-rabbit{animation:none}.yy-cave-ember{display:none!important}}";
  var litNow = false;
  function buildZone(sr) {
    if (sr.getElementById("yyCaveZone")) return true;
    var club = sr.getElementById("yyClubZone"); if (!club) return false;
    var st = D.createElement("style"); st.textContent = gareCss; sr.appendChild(st);
    var z = D.createElement("div"); z.className = "yy-cave-zone"; z.id = "yyCaveZone";
    z.innerHTML = "<canvas class='yy-cave-ground'></canvas><div class='yy-cave-sign'>La grotte</div><div class='yy-cave-stage' id='yyCaveStage' role='button' tabindex='0' aria-label='Entrer dans la grotte' title='Entrer dans la grotte'><div class='yy-cave-glow2'></div><div class='yy-cave-glow1'></div><canvas class='yy-cave-flame' width='12' height='14'></canvas><div class='yy-cave-rabbit' id='yyCaveRabbit' title='Un lapin blanc'><div class='yy-cave-bub' id='yyCaveBub'>Je suis en retard !</div><canvas width='16' height='16'></canvas></div></div>";
    club.insertAdjacentElement("afterend", z);
    drawRabbit(z.querySelector(".yy-cave-rabbit canvas"));
    var gcv = z.querySelector(".yy-cave-ground"), stg = z.querySelector("#yyCaveStage"), lastW = 0, flame = z.querySelector(".yy-cave-flame"), glow1 = z.querySelector(".yy-cave-glow1"), glow2 = z.querySelector(".yy-cave-glow2"), embers = [];
    for (var ei = 0; ei < 8; ei++) { var em = D.createElement("i"); em.className = "yy-cave-ember"; stg.insertBefore(em, stg.firstChild); embers.push(em); }
    (function () { var fr = 0, tm = setInterval(function () { if (!flame.isConnected) { clearInterval(tm); return; } if (z.classList.contains("yy-cave-lit")) drawFlame(flame, fr++ % 4); }, 140); drawFlame(flame, 0); })();
    (function () { var fr = 0, rc = z.querySelector(".yy-cave-rabbit canvas"), tm = setInterval(function () { if (!rc.isConnected) { clearInterval(tm); return; } fr++; drawRabbit(rc, { ear: fr % 7 === 3 || fr % 7 === 4, blink: fr % 9 === 5 }); }, 420); })();
    function layout() {
      var zw = z.clientWidth, zh = z.clientHeight; if (zw < 50 || zh < 50) return;
      drawCaveGround(gcv, zw, zh); var G = gcv._geom; lastW = zw;
      var sl = (G.cx - G.wTop / 2 - 5) * G.P, st0 = G.y0 * G.P;
      stg.style.left = sl + "px"; stg.style.top = st0 + "px"; stg.style.width = ((G.wTop + 10) * G.P) + "px"; stg.style.height = ((G.H - G.y0) * G.P) + "px";
      /* la lumiere vient d'un vrai petit feu de camp, au fond de la faille ; la lueur est centree dessus */
      var fx = G.fire.x * G.P - sl, fy = G.fire.y * G.P - st0, r = Math.max(70, G.fire.hw * G.P * 2.6), mx = G.mouth.x * G.P - sl, my = G.mouth.y * G.P - st0;
      flame.style.width = (12 * G.P) + "px"; flame.style.height = (14 * G.P) + "px"; flame.style.left = (fx - 6 * G.P) + "px"; flame.style.top = (fy - 12 * G.P) + "px";
      glow1.style.width = glow1.style.height = (r * 2) + "px"; glow1.style.left = (fx - r) + "px"; glow1.style.top = (fy - r * 1.05) + "px";
      var r2 = Math.max(60, G.mouth.hw * G.P * 1.7); glow2.style.width = (r2 * 2) + "px"; glow2.style.height = (r2 * 1.5) + "px"; glow2.style.left = (mx - r2) + "px"; glow2.style.top = (my - r2 * .9) + "px";
      embers.forEach(function (e, i) { var dx = (Math.random() - .5) * G.fire.hw * G.P * 1.2; e.style.left = (fx + dx) + "px"; e.style.top = (fy - 6 * G.P) + "px"; e.style.setProperty("--dy", (-(fy - my + 20) * (.55 + Math.random() * .45)) + "px"); e.style.setProperty("--dx", ((Math.random() - .5) * 26) + "px"); e.style.animationDelay = (i * .5 + Math.random() * .4) + "s"; e.style.animationDuration = (2.6 + Math.random() * 1.6) + "s"; });
    }
    layout(); setTimeout(layout, 300); setTimeout(layout, 1500);
    var lt = 0; function relayout() { clearTimeout(lt); lt = setTimeout(layout, 120); }
    window.addEventListener("resize", relayout); if (window.ResizeObserver) { try { new ResizeObserver(function () { if (z.clientWidth !== lastW) relayout(); }).observe(z); } catch (e) {} }
    var stage = z.querySelector("#yyCaveStage"), rab = z.querySelector("#yyCaveRabbit"), bub = z.querySelector("#yyCaveBub");
    function go(e) { if (e) { e.preventDefault(); e.stopPropagation(); } openGrotte(); }
    stage.addEventListener("click", go); stage.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") go(e); });
    rab.addEventListener("click", function (e) { e.stopPropagation(); beep(880, 90, "square", .03); bub.classList.add("on"); setTimeout(function () { bub.classList.remove("on"); }, 1800); });
    function reroll() { z.classList.toggle("yy-cave-lit", rand() < .5); z.classList.toggle("yy-cave-hasrabbit", rand() < .5); }
    reroll();
    var gare = sr.getElementById("yyGare"), was = gare && gare.classList.contains("yy-show");
    if (gare && window.MutationObserver) new MutationObserver(function () { var now = gare.classList.contains("yy-show"); if (now && !was) reroll(); was = now; }).observe(gare, { attributes: true, attributeFilter: ["class"] });
    return true;
  }
  (function boot() { var h = D.getElementById("yy-host"), sr = h && h.shadowRoot; if (sr && buildZone(sr)) return; setTimeout(boot, 300); })();

  /* ---------- la grotte (scene) ---------- */
  var RIDDLES = [
    { q: "Plus je sèche, plus je suis mouillée. Que suis-je ?", a: ["serviette", "essuie", "torchon", "essuie mains", "essuie-mains"] },
    { q: "Qu'est-ce qui monte et qui descend sans jamais bouger ?", a: ["escalier", "escaliers", "escalator"] },
    { q: "Plus on m'enlève, plus je deviens grand. Que suis-je ?", a: ["trou", "un trou"] },
    { q: "J'ai des villes sans maisons, des forêts sans arbres et de l'eau sans poissons. Que suis-je ?", a: ["carte", "carte geographique", "planisphere", "globe"] },
    { q: "Qu'est-ce qui a un cou mais pas de tête ?", a: ["bouteille", "carafe", "flacon"] },
    { q: "Je vole sans ailes et je pleure sans yeux. Que suis-je ?", a: ["nuage", "nuages", "nuee"] },
    { q: "Qu'est-ce qui t'appartient, mais que les autres utilisent plus que toi ?", a: ["prenom", "nom", "ton prenom", "mon prenom", "ton nom", "mon nom"] },
    { q: "Je suis toujours devant toi, mais tu ne peux jamais me voir. Que suis-je ?", a: ["futur", "avenir", "demain"] },
    { q: "Qu'est-ce qui a des dents mais ne mord jamais ?", a: ["peigne", "rateau", "engrenage", "roue dentee"] }
  ];
  function norm(s) { s = String(s || "").toLowerCase(); try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {} s = s.replace(/[^a-z0-9 -]/g, " ").replace(/\b(un|une|le|la|l|les|des|du|de|d|c est|est|je suis|ce sont|ca|cela)\b/g, " ").replace(/\s+/g, " ").trim(); return s; }

  var host = null, root = null, cleanup = [];
  var CSS = ":host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}" +
    "#gr{position:fixed;inset:0;z-index:2147483647;background:#0b0705 radial-gradient(ellipse at 50% 38%,#3a1a10 0,#1a0c08 45%,#060403 100%);font-family:'Courier New',Courier,monospace;color:#2b1d14;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:calc(54px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px))}" +
    "#gr::before{content:'';position:absolute;inset:0;background:repeating-conic-gradient(rgba(0,0,0,.28) 0 25%,transparent 0 50%) 0 0/4px 4px;pointer-events:none}" +
    ".stal{position:absolute;top:0;left:0;right:0;height:14vh;background:linear-gradient(#000,transparent);pointer-events:none}" +
    ".btn{font:700 clamp(12px,3.4vw,14px)/1.2 'Courier New',monospace;letter-spacing:1.5px;text-transform:uppercase;color:#2b1d14;background:#f4efe3;border:3px solid #111;padding:11px 16px;cursor:pointer;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111;outline:none;touch-action:manipulation;min-height:44px}.btn:hover,.btn:focus-visible{background:#fffaf0}.btn:active{transform:translate(3px,3px);box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,1px 1px 0 #111}.btn:disabled{opacity:.5;cursor:default}" +
    ".btn.red{background:#d42a1e;color:#fff;box-shadow:inset 2px 2px 0 #ff6a5a,inset -2px -2px 0 #8f1b14,4px 4px 0 #111}.btn.gold{background:#ffd34d}" +
    "#back{position:absolute;left:calc(12px + env(safe-area-inset-left,0px));top:calc(12px + env(safe-area-inset-top,0px));z-index:5}" +
    "#title{position:relative;z-index:2;margin:0 0 6px;color:#ffd24a;text-shadow:2px 2px 0 #000;font-size:clamp(14px,4vw,20px);letter-spacing:.18em;text-transform:uppercase;text-align:center}" +
    "#stage{position:relative;z-index:2;width:min(640px,96vw);flex:1 1 auto;min-height:0;display:flex;align-items:flex-end;justify-content:center}#dr{width:100%;max-height:100%;aspect-ratio:96/64;image-rendering:pixelated;filter:drop-shadow(0 0 22px rgba(255,90,0,.35))}" +
    "#dr.shake{animation:shk .35s steps(6,end)}@keyframes shk{0%,100%{transform:translateX(0)}25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}" +
    "#zzz{position:absolute;right:8%;top:6%;font:700 clamp(18px,6vw,34px) 'Courier New';color:#cfe4ff;text-shadow:2px 2px 0 #000;animation:zz 2.4s steps(6,end) infinite;display:none}#zzz.on{display:block}@keyframes zz{0%{transform:translate(0,10px);opacity:0}30%{opacity:1}100%{transform:translate(18px,-26px);opacity:0}}" +
    "#fireov{position:absolute;inset:0;z-index:4;pointer-events:none;background:radial-gradient(circle at 80% 45%,rgba(255,230,120,.95),rgba(255,110,0,.8) 35%,rgba(160,20,0,.55) 70%);opacity:0;transition:opacity .08s}#fireov.on{opacity:1}" +
    ".box{position:relative;z-index:3;width:min(640px,96vw);margin-top:10px;padding:26px 16px 14px;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111}" +
    ".tag{position:absolute;left:12px;top:-17px;padding:2px 12px;border:3px solid #111;background:#ff6a4a;font-weight:700;font-size:13px;letter-spacing:.1em;text-transform:uppercase}" +
    "#tx{font-size:clamp(14px,3.8vw,16px);line-height:1.5;min-height:3.6em;white-space:pre-line}.row{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;margin-top:12px}" +
    "#ans{width:100%;font:700 16px 'Courier New',monospace;padding:10px;border:3px solid #111;background:#fff;color:#2b1d14;margin-top:10px;-webkit-user-select:text;user-select:text}" +
    "#hud{display:flex;justify-content:space-between;gap:10px;font-weight:700;margin-bottom:8px;font-size:15px}#duelbtns{display:flex;gap:12px;margin-top:10px}#duelbtns .btn{flex:1;padding:16px 8px;font-size:clamp(15px,4.4vw,18px)}" +
    "#veil{position:absolute;inset:0;z-index:6;background:rgba(160,0,0,.0);pointer-events:none;transition:background .4s}#veil.on{background:rgba(160,0,0,.7)}" +
    "@media (prefers-reduced-motion:reduce){#zzz,#dr.shake{animation:none}}";

  function close() { cleanup.forEach(function (f) { try { f(); } catch (e) {} }); cleanup = []; if (host) { host.remove(); host = null; root = null; } try { D.documentElement.style.overflow = oHtml; D.body.style.overflow = oBody; } catch (e) {} }
  var oHtml = "", oBody = "";
  /* ---- l'entree de la grotte se separe en deux : le dragon (a gauche) ou la mine (a droite) ---- */
  var forkHost = null, MY_SRC = (function () { try { var s = D.currentScript; if (s && s.src) return s.src; var a = D.getElementsByTagName("script"); for (var i = 0; i < a.length; i++) if (/33-grotte-dragon/.test(a[i].src)) return a[i].src; } catch (e) {} return location.href; })();
  function openGrotte() {
    if (host || forkHost) return;
    forkHost = D.createElement("div"); forkHost.id = "yy-fork-host"; D.documentElement.appendChild(forkHost);
    var r = forkHost.attachShadow({ mode: "open" });
    r.innerHTML = "<style>:host{all:initial}*{box-sizing:border-box}#bg{position:fixed;inset:0;z-index:2147483647;background:#0b0705;display:flex;align-items:center;justify-content:center;padding:14px;font-family:'Courier New',Courier,monospace;color:#2b1d14}" +
      ".box{width:min(560px,100%);max-height:100%;overflow:auto;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111;padding:16px}h2{margin:0 0 6px;text-transform:uppercase;letter-spacing:.08em;font-size:18px;text-align:center}p{margin:8px 0 14px;font-size:14px;line-height:1.5;text-align:center}" +
      ".row{display:flex;gap:12px;flex-wrap:wrap}.p{flex:1 1 200px;font:700 14px 'Courier New',monospace;padding:14px 12px;background:#f4efe3;color:#2b1d14;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111;cursor:pointer;text-align:center;line-height:1.35}.p:active{transform:translate(3px,3px)}.p small{display:block;font-weight:400;margin-top:6px;color:#6a5a3a}.p.d{background:#f3c9a8}.p.m{background:#d9e6f2}" +
      ".back{display:block;margin:14px auto 0;font:700 13px 'Courier New',monospace;padding:8px 14px;background:#f4efe3;border:3px solid #111;box-shadow:2px 2px 0 #111;cursor:pointer;color:#2b1d14}</style>" +
      "<div id='bg'><div class='box'><h2>La grotte</h2><p>Un peu plus loin, le tunnel se sépare en deux. À gauche, un souffle chaud et un ronflement. À droite, des coups de pioche lointains.</p><div class='row'><button class='p d' id='fd' type='button'>🐉 Le chemin du dragon<small>Un dragon rouge, un trésor, peut-être une énigme.</small></button><button class='p m' id='fm' type='button'>⛏ Le chemin de la mine<small>Roche, charbon, fer, or, diamants, yoleyolite, sucre.</small></button></div><button class='back' id='fb' type='button'>← Retourner à la gare</button></div></div>";
    function shut() { var h = forkHost; forkHost = null; if (h && h.parentNode) h.parentNode.removeChild(h); }
    r.getElementById("fd").onclick = function () { shut(); openDragonCave(); };
    var fired = false;
    function goMine(ev) {
      if (ev) { try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {} } if (fired) return; fired = true; shut();
      function launch() {
        try { if (!window.__openMine) throw new Error("module de la mine introuvable"); if (window.__closeMine) window.__closeMine(); window.__openMine(); }
        catch (e) { try { console.error("mine", e); } catch (x) {} alert("La mine n'a pas pu s'ouvrir : " + (e && e.message ? e.message : e) + "\nRecharge la page (Ctrl+Maj+R) et vérifie que js/35-mine.js est bien sur le site."); return; }
        setTimeout(function () { if (!D.getElementById("yy-mine-host")) alert("La mine ne s'est pas affichée (module chargé : oui). Envoie-moi ce message."); }, 1500);
      }
      if (window.__openMine) { launch(); return; }
      var sc = D.createElement("script"); sc.src = new URL("35-mine.js?v=" + Date.now(), MY_SRC).href; sc.onload = launch; sc.onerror = function () { alert("Le fichier js/35-mine.js est introuvable sur le site : envoie-le avec le reste du zip."); }; D.head.appendChild(sc);
    }
    var fm = r.getElementById("fm"); fm.addEventListener("click", goMine); fm.addEventListener("pointerup", goMine); fm.addEventListener("touchend", goMine);
    r.getElementById("fb").onclick = shut;
    r.getElementById("bg").addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); });
    try { r.getElementById("fd").focus(); } catch (e) {}
  }
  function openDragonCave() {
    if (host) return; var S = load(), asleep = sleeping(), friend = !!S.friend;
    oHtml = D.documentElement.style.overflow; oBody = D.body.style.overflow; D.documentElement.style.overflow = "hidden"; D.body.style.overflow = "hidden";
    host = D.createElement("div"); host.id = "grotte-host"; D.body.appendChild(host); root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<style>" + CSS + "</style><div id='gr'><div class='stal'></div><button class='btn' id='back' type='button'>← Sortir de la grotte</button><h2 id='title'>La grotte du dragon</h2>" +
      "<div id='stage'><canvas id='dr' width='96' height='64'></canvas><div id='zzz'>Z z z</div></div><div id='fireov'></div><div class='box'><div class='tag' id='tag'>Dragon</div><div id='hud' hidden></div><div id='tx'></div><div id='extra'></div><div class='row' id='row'></div></div><div id='veil'></div></div>";
    ["keydown", "keyup", "keypress", "wheel", "touchstart"].forEach(function (ev) { host.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    var $ = function (i) { return root.getElementById(i); }, dr = $("dr"), tx = $("tx"), row = $("row"), extra = $("extra"), typing = 0;
    function say(t, cb) { clearTimeout(typing); tx.textContent = ""; var i = 0; (function tick() { i++; tx.textContent = t.slice(0, i); if (i < t.length) typing = setTimeout(tick, 14 + Math.random() * 16); else if (cb) cb(); })(); }
    function btns(list) { row.innerHTML = ""; list.forEach(function (b) { var e = D.createElement("button"); e.type = "button"; e.className = "btn " + (b.c || ""); e.textContent = b.t; e.onclick = function () { beep(520, 60, "square", .03); b.f(); }; row.appendChild(e); }); }
    var tm = []; function later(f, ms) { var t = setTimeout(f, ms); tm.push(t); return t; }
    cleanup.push(function () { tm.forEach(clearTimeout); clearTimeout(typing); });
    var state = { asleep: asleep, friend: friend, mood: "calm", smoke: false };
    function paint() { drawDragon(dr, state); $("zzz").classList.toggle("on", !!state.asleep); }
    paint(); var smokeT = setInterval(function () { state.smoke = !state.smoke; if (!state.asleep) paint(); }, 700); cleanup.push(function () { clearInterval(smokeT); });
    $("back").onclick = function () { beep(330, 100, "square", .03); close(); };
    D.addEventListener("keydown", escKey, true); cleanup.push(function () { D.removeEventListener("keydown", escKey, true); });
    function escKey(e) { if (e.key === "Escape" && host) { e.preventDefault(); close(); } }

    function die(why) {
      $("veil").classList.add("on"); roar(); state.mood = "angry"; paint();
      later(function () { close(); if (window.__yyDeath) window.__yyDeath(60000); }, 1600);
      say(why);
    }
    function befriend() {
      var S2 = load(); S2.friend = true; save(S2); state.friend = true; state.mood = "calm"; paint(); beep(660, 120, "triangle", .05); later(function () { beep(880, 160, "triangle", .05); }, 140);
      extra.innerHTML = ""; $("hud").hidden = true; $("tag").textContent = "Dragon · ami";
      say("« …Bonne réponse. Personne n'avait répondu depuis des siècles. Tu es mon ami, petit. Reviens quand tu veux : mon trésor est un peu le tien. »", function () { btns([{ t: "Merci, dragon", c: "gold", f: close }]); });
    }
    function riddle(after) {
      var r = pick(RIDDLES); $("tag").textContent = "Énigme du dragon"; state.mood = "calm"; paint();
      say("« Une énigme, petit. Une seule chance : si tu te trompes, tu finis en cendres.\n\n" + r.q + " »", function () {
        extra.innerHTML = "<input id='ans' type='text' autocomplete='off' autocapitalize='off' spellcheck='false' placeholder='Ta réponse…' maxlength='40'>";
        var inp = $("ans"); try { inp.focus(); } catch (e) {}
        function submit() { var v = norm(inp.value); if (!v) return; var ok = r.a.some(function (a) { return norm(a) === v || (v.length > 3 && norm(a).indexOf(v) === 0); }); extra.innerHTML = ""; row.innerHTML = ""; if (ok) befriend(); else die("« FAUX. »\n\nLe dragon inspire profondément…"); }
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
        btns([{ t: "Répondre", c: "red", f: submit }]);
      });
    }
    function duel(after) {
      $("tag").textContent = "Duel"; state.mood = "angry"; paint(); roar(); $("hud").hidden = false; row.innerHTML = "";
      var dHP = 4, pHP = 3, phase = "idle", over = false, t1 = 0, t2 = 0;
      function hud() { $("hud").innerHTML = "<span>Toi : " + "♥".repeat(Math.max(0, pHP)) + "♡".repeat(Math.max(0, 3 - pHP)) + "</span><span>Dragon : " + "♥".repeat(Math.max(0, dHP)) + "♡".repeat(Math.max(0, 4 - dHP)) + "</span>"; }
      function setMsg(t) { tx.textContent = t; }
      function end(win) { over = true; clearTimeout(t1); clearTimeout(t2); $("hud").hidden = true; $("duelbtns") && $("duelbtns").remove(); state.mood = win ? "calm" : "angry"; paint();
        if (win) { var S3 = load(); S3.wins = (S3.wins || 0) + 1; save(S3); beep(660, 120, "triangle", .05); say("« Hmpf… Tu te bats bien, petit. Je ne suis pas habitué à perdre. Va. Mais reviens me voir. »", function () { btns([{ t: "Continuer", c: "gold", f: after }]); }); }
        else { var S4 = load(); S4.losses = (S4.losses || 0) + 1; save(S4); say("Le dragon te balaye d'un coup de queue. Tu t'évanouis, et tu te réveilles à l'entrée de la grotte, un peu roussi(e).", function () { btns([{ t: "Sortir en rampant", c: "gold", f: close }]); }); } }
      function hurtP() { pHP--; hud(); dr.classList.remove("shake"); void dr.offsetWidth; dr.classList.add("shake"); beep(120, 200, "sawtooth", .06, 60); if (pHP <= 0) end(false); }
      function next(ms) { if (over) return; t1 = setTimeout(turn, ms); }
      function turn() {
        if (over) return;
        if (rand() < .5) { phase = "open"; setMsg("Le dragon reprend son souffle… FRAPPE !"); t2 = setTimeout(function () { if (phase === "open" && !over) { phase = "idle"; setMsg("Trop lent… il se redresse."); next(700); } }, 1000 + Math.random() * 400); }
        else { phase = "charge"; setMsg("Il inspire profondément…"); t2 = setTimeout(function () { if (over) return; phase = "fire"; setMsg("FEU ! ESQUIVE !"); roar(); $("fireov").classList.add("on"); setTimeout(function () { $("fireov").classList.remove("on"); }, 140); t2 = setTimeout(function () { if (phase === "fire" && !over) { phase = "idle"; setMsg("Aïe ! Tu es touché(e) par les flammes."); hurtP(); next(900); } }, 650); }, 900 + Math.random() * 900); }
      }
      extra.innerHTML = "<div id='duelbtns'><button type='button' class='btn gold' id='hit'>Frapper</button><button type='button' class='btn red' id='dodge'>Esquiver</button></div>";
      hud(); setMsg("« Tu veux te battre ? Alors bats-toi ! »\n(Frappe quand il souffle, esquive quand il crache le feu.)");
      $("hit").onclick = function () { if (over) return; if (phase === "open") { clearTimeout(t2); phase = "idle"; dHP--; hud(); beep(300, 90, "square", .05, 600); dr.classList.remove("shake"); void dr.offsetWidth; dr.classList.add("shake"); if (dHP <= 0) { end(true); return; } setMsg("Touché !"); next(700); } else { setMsg(phase === "fire" ? "Pas le moment : ESQUIVE !" : "Tu frappes dans le vide…"); } };
      $("dodge").onclick = function () { if (over) return; if (phase === "fire") { clearTimeout(t2); phase = "idle"; setMsg("Esquivé de justesse !"); beep(700, 80, "triangle", .04); next(800); } else if (phase === "charge") { clearTimeout(t2); phase = "idle"; setMsg("Tu bouges trop tôt et tu trébuches !"); hurtP(); next(900); } else setMsg("Tu danses dans le vide…"); };
      cleanup.push(function () { over = true; clearTimeout(t1); clearTimeout(t2); });
      next(1500);
    }

    /* ---- que se passe-t-il quand on entre ? ---- */
    if (asleep) {
      $("tag").textContent = "Dragon · endormi"; $("title").textContent = "La grotte du dragon · il dort";
      say("Un énorme dragon rouge dort sur son tas d'or, roulé en boule. Chaque ronflement fait trembler la poussière.\n(Il dort de 20 h à 9 h. Reviens dans la journée…)", function () { btns([{ t: "Sortir sur la pointe des pieds", c: "gold", f: close }, { t: "Le réveiller ?", f: function () { beep(110, 300, "sawtooth", .05, 70); say("Tu tends la main… puis tu changes d'avis. Quelqu'un qui dort sur autant d'or doit avoir le sommeil léger."); row.innerHTML = ""; btns([{ t: "Sortir", c: "gold", f: close }]); } }]); });
      return;
    }
    if (friend) {
      $("tag").textContent = "Dragon · ami"; roar();
      say(pick(["« Ah, mon ami ! Viens, assieds-toi sur le trésor. Un peu de feu pour te réchauffer ? »", "« Content de te voir, petit. Les chevaliers ne viennent plus : ils ont peur de mon haleine. »", "« Tu sais, j'ai caché une pièce d'or quelque part dans le site. Non, je ne dirai pas où. »"]), function () {
        btns([{ t: "Caresser le museau", f: function () { state.smoke = true; beep(500, 120, "triangle", .04); say("Le dragon ronronne comme un énorme chat rouge. Un peu de fumée sort de ses narines."); } }, { t: "Au revoir", c: "gold", f: close }]); });
      return;
    }
    /* reveille, pas encore ami : duel (1 chance sur 3) et enigme (1 chance sur 2), tirages independants */
    var wantDuel = rand() < 1 / 3, wantRiddle = rand() < 1 / 2;
    function afterDuel() { if (wantRiddle) riddle(); else { say("« Bon. Je n'ai pas d'énigme pour toi aujourd'hui. Regarde mon or, mais ne touche à rien. »", function () { btns([{ t: "Sortir", c: "gold", f: close }]); }); } }
    state.mood = "calm"; paint();
    if (wantDuel) { say("Le dragon ouvre un œil, puis l'autre. Il se lève dans un grondement.\n« Un intrus ! Tu veux mon or ? Alors DUEL ! »", function () { btns([{ t: "En garde !", c: "red", f: function () { duel(afterDuel); } }]); }); }
    else if (wantRiddle) { say("Le dragon ouvre un œil, puis l'autre, et te fixe de ses pupilles fendues.", function () { btns([{ t: "Écouter le dragon", f: riddle }]); }); }
    else { say("Le dragon ouvre un œil, te regarde longuement, puis le referme à moitié.\n« Hmm. Tu n'as pas l'air d'un chevalier. Je te laisse regarder mon or… »", function () { btns([{ t: "Sortir", c: "gold", f: close }]); }); }
  }
  /* ---- menu debug (159753 puis ↑↓↑↓) : changer l'heure du dragon ---- */
  function setForce(v) { try { if (v) sessionStorage.setItem("yyDragonForce", v); else sessionStorage.removeItem("yyDragonForce"); } catch (e) {} window.__yyDragonForce = v || ""; }
  function debugDragon() {
    var h = D.getElementById("yy-host"), r = h && h.shadowRoot; if (!r) return false;
    var box = r.querySelector(".yy-debug-box"), cl = r.getElementById("yyDebugClose"); if (!box || !cl) return false; if (box.querySelector("[data-yd]")) return true;
    var title = D.createElement("h3"); title.style.marginTop = "16px"; title.setAttribute("data-yd", "1"); box.insertBefore(title, cl);
    var btns = [];
    function label() { var f = forced(); title.textContent = "Dragon (test) — " + (f === "awake" ? "réveillé (heure forcée : jour)" : f === "asleep" ? "endormi (heure forcée : nuit)" : (sleeping() ? "endormi (heure réelle)" : "réveillé (heure réelle)")); btns.forEach(function (b) { b.b.style.background = (forced() || "real") === b.k ? "#ffe9a8" : ""; }); }
    function add(text, key, val) { var b = D.createElement("button"); b.setAttribute("data-yd", "1"); b.textContent = text; b.addEventListener("click", function () { setForce(val); label(); try { beep(520, 70, "square", .03); } catch (e) {} }); box.insertBefore(b, cl); btns.push({ b: b, k: key }); }
    add("☀ Heure de jour : le dragon est réveillé", "awake", "awake"); add("🌙 Heure de nuit : le dragon dort", "asleep", "asleep"); add("⏱ Heure réelle (il dort de 20 h à 9 h)", "real", "");
    label(); return true;
  }
  var dbgTries = 0, dbgIv = setInterval(function () { if (debugDragon() || ++dbgTries > 80) clearInterval(dbgIv); }, 700);
  window.__openGrotte = openGrotte; window.__yyDragon = { open: openGrotte, close: close, sleeping: sleeping };
})();
