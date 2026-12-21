/* =====================================================================
   LA MINE (2e chemin de la grotte) : creuse la roche, trouve du charbon, du fer, de l'or, des diamants, de la yoleyolite et du sucre.
   Il faut une pioche (magasin d'outils du Grand Marche) et le MODE DESTRUCTION (inventaire, touche E).
   API : window.__openMine()
   ===================================================================== */
(function () {
  "use strict";
  if (window.__openMine) return;
  var D = document, host = null, raf = 0, M = null;
  var TYPES = {
    stone: { n: "de la roche", hp: 3, tier: 1, drops: [["pierre", 1, 1, 1]] },
    coal: { n: "du charbon", hp: 3, tier: 1, drops: [["charbon", 1, 2, 1]] },
    sugar: { n: "des cristaux de sucre", hp: 2, tier: 1, drops: [["sucre", 1, 3, 1]] },
    iron: { n: "du minerai de fer", hp: 5, tier: 2, drops: [["fer", 1, 1, 1]] },
    gold: { n: "du minerai d'or", hp: 7, tier: 3, drops: [["or", 1, 1, 1]] },
    diamond: { n: "un diamant", hp: 9, tier: 3, drops: [["diamant", 1, 1, 1]] },
    yoleyolite: { n: "de la yoleyolite", hp: 12, tier: 4, drops: [["yoleyolite", 1, 1, 1]] }
  };
  var SPEC = { stone: [], coal: [["#111", 3, 4], ["#1a1a1e", 9, 3], ["#111", 5, 9], ["#1a1a1e", 11, 10]], sugar: [["#fff", 3, 4], ["#ffc8e0", 8, 3], ["#fff", 9, 9], ["#ffe0ee", 4, 10]], iron: [["#d8a070", 3, 4], ["#c88a58", 9, 3], ["#e0b080", 5, 9], ["#d8a070", 11, 10]], gold: [["#ffd24a", 3, 4], ["#ffe680", 9, 3], ["#e8b830", 5, 9], ["#ffd24a", 11, 10]], diamond: [["#6af0ff", 3, 4], ["#b8fbff", 9, 3], ["#3ac8e0", 5, 9], ["#6af0ff", 11, 10]], yoleyolite: [["#ff6ac8", 3, 4], ["#7affea", 9, 3], ["#7affea", 5, 9], ["#ff6ac8", 11, 10], ["#fff", 7, 7]] };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mulb(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var tex = {}, OL = "#2b1d14";
  /* tuiles dessinees dans le style du site : contour sombre, reflets chauds, amas de minerai cerne de noir */
  function tile(type, seed, row) {
    var shade = Math.min(3, Math.floor((row || 0) / Math.max(3, (M.rows || 10) / 4))), key = type + ":" + (seed % 4) + ":" + shade; if (tex[key]) return tex[key];
    var c = D.createElement("canvas"); c.width = c.height = 16; var g = c.getContext("2d"), r = mulb(seed * 977 + 13 + shade * 31), i;
    function R(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
    var PAL = [["#9a8a78", "#a99a86", "#887866"], ["#8c7e70", "#9a8c7c", "#7a6c5e"], ["#7d7468", "#8a8074", "#6c6358"], ["#6e6a66", "#7a7672", "#5e5a58"]], base = type === "yoleyolite" ? ["#5a4670", "#6a5683", "#483a5c"] : PAL[shade];
    for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) R(x, y, 1, 1, base[Math.floor(r() * 3)]);
    for (i = 0; i < 4; i++) R(2 + Math.floor(r() * 11), 2 + Math.floor(r() * 11), 2, 1, "rgba(255,255,255,.14)");
    R(1, 1, 14, 1, "rgba(255,255,255,.28)"); R(1, 1, 1, 14, "rgba(255,255,255,.18)"); R(1, 14, 14, 1, "rgba(0,0,0,.25)"); R(14, 1, 1, 14, "rgba(0,0,0,.2)");
    R(0, 0, 16, 1, OL); R(0, 15, 16, 1, OL); R(0, 0, 1, 16, OL); R(15, 0, 1, 16, OL);
    (SPEC[type] || []).forEach(function (p) { var px = p[1] + 1, py = p[2] + 1; R(px - 1, py - 1, 5, 5, OL); R(px, py, 3, 3, p[0]); R(px, py, 1, 1, "rgba(255,255,255,.55)"); });
    return (tex[key] = c);
  }
  var surf = null;
  function surface(cols) {   /* rangee 0 : le dehors (ciel, pelouse, panneau de la mine) */
    var c = D.createElement("canvas"); c.width = cols * 16; c.height = 16; var g = c.getContext("2d"), x;
    function R(a, b, w, h, col) { g.fillStyle = col; g.fillRect(a, b, w, h); }
    R(0, 0, c.width, 16, "#8fd0ff"); R(0, 0, c.width, 4, "#a8dcff");
    for (x = 0; x < c.width; x += 23) { R(x + 4, 2, 9, 2, "#fff"); R(x + 7, 1, 6, 1, "#fff"); }
    R(0, 9, c.width, 7, "#4fae3f"); R(0, 9, c.width, 1, "#7fd25a"); R(0, 15, c.width, 1, OL);
    for (x = 0; x < c.width; x += 3) { R(x, 8 + (x * 7 % 3), 1, 2, x % 2 ? "#3f9a3a" : "#68c04a"); }
    for (x = 5; x < c.width; x += 17) { R(x, 7, 1, 2, "#fff"); R(x - 1, 6, 3, 1, x % 2 ? "#ffd24a" : "#ff8ac8"); }
    var mx = Math.floor(c.width / 2) - 12;   /* panneau « MINE » : planche creme cernee de noir sur un poteau */
    R(mx + 11, 4, 2, 7, "#6b4423"); R(mx, 1, 24, 7, OL); R(mx + 1, 2, 22, 5, "#f4efe3"); R(mx + 1, 2, 22, 1, "#fff");
    g.fillStyle = "#a3241a"; g.font = "bold 6px 'Courier New',monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MINE", mx + 12, 5);
    return c;
  }

  function gen() {
    var cols = M.cols, rows = M.rows, g = [], x, y; M.g = g;
    for (y = 0; y < rows; y++) { g[y] = []; for (x = 0; x < cols; x++) {
      var d = y / Math.max(1, rows - 1), r = Math.random(), t = "stone";
      if (y === 0) t = "air";
      else if (r < .045) t = "air";
      else if (r < .045 + .13) t = "coal";
      else if (r < .045 + .13 + .06) t = "sugar";
      else if (r < .245 + .11 * Math.min(1, d * 3) && d > .12) t = "iron";
      else if (r < .355 + .05 && d > .38) t = "gold";
      else if (r < .405 + .03 && d > .52) t = "diamond";
      else if (r < .435 + .014 && d > .68) t = "yoleyolite";
      var tp = TYPES[t]; g[y][x] = { t: t, hp: tp ? tp.hp : 0, s: Math.floor(Math.random() * 4) };
    } }
  }
  function adj(x, y) { var g = M.g, d = [[1, 0], [-1, 0], [0, 1], [0, -1]]; for (var i = 0; i < 4; i++) { var a = x + d[i][0], b = y + d[i][1]; if (b < 0) return true; if (a >= 0 && b >= 0 && a < M.cols && b < M.rows && g[b][a].t === "air") return true; } return false; }
  function say(t, ms) { var m = M.r.getElementById("msg"); m.textContent = t; m.style.display = "block"; clearTimeout(say.t); say.t = setTimeout(function () { m.style.display = "none"; }, ms || 3200); }
  function draw() {
    var g = M.g2, x, y; g.clearRect(0, 0, M.cv.width, M.cv.height);
    for (y = 0; y < M.rows; y++) for (x = 0; x < M.cols; x++) {
      var c = M.g[y][x], px = x * 16, py = y * 16;
      if (y === 0) continue;
      if (c.t === "air") {   /* galerie creusee : fond de planches sombres + poutre de soutien */
        g.fillStyle = "#2a1c10"; g.fillRect(px, py, 16, 16); g.fillStyle = "#241810"; g.fillRect(px, py + 5, 16, 1); g.fillRect(px, py + 11, 16, 1); g.fillStyle = "#33231a"; g.fillRect(px + ((x * 5 + y * 3) % 12), py + ((x * 7 + y) % 12), 2, 1);
        if ((x + y * 2) % 7 === 0) { g.fillStyle = OL; g.fillRect(px + 6, py, 4, 16); g.fillStyle = "#6b4423"; g.fillRect(px + 7, py, 2, 16); }
        continue;
      }
      g.drawImage(tile(c.t, c.s + x * 3 + y, y), px, py);
      var tp = TYPES[c.t], ratio = c.hp / tp.hp;
      if (ratio < 1) { g.fillStyle = OL; var n = Math.ceil((1 - ratio) * 4); for (var k = 0; k < n; k++) { var cx = px + 3 + ((k * 5) % 9), cy = py + 2 + ((k * 4) % 8); g.fillRect(cx, cy, 1, 3); g.fillRect(cx + 1, cy + 3, 1, 3); g.fillRect(cx, cy + 6, 1, 2); } }
    }
    g.drawImage(surf, 0, 0);
    for (var i = 0; i < M.pt.length; i++) { var p = M.pt[i]; g.fillStyle = OL; g.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
  }
  function frame(now) {
    if (!M) return; var dt = Math.min(.05, (now - M.last) / 1000); M.last = now;
    for (var i = M.pt.length - 1; i >= 0; i--) { var p = M.pt[i]; p.l -= dt; p.vy += 80 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.l <= 0) M.pt.splice(i, 1); }
    draw(); raf = requestAnimationFrame(frame);
  }
  function layout() {
    var s = innerWidth < 640 ? 3 : 4, cols = Math.max(6, Math.floor(innerWidth / (16 * s))), rows = Math.max(5, Math.floor((innerHeight - 60) / (16 * s)));
    M.s = s; M.cols = cols; M.rows = rows; M.cv.width = cols * 16; M.cv.height = rows * 16; M.cv.style.width = (cols * 16 * s) + "px"; M.cv.style.height = (rows * 16 * s) + "px";
    M.cv.style.left = Math.floor((innerWidth - cols * 16 * s) / 2) + "px"; M.cv.style.top = "60px"; M.g2 = M.cv.getContext("2d"); M.g2.imageSmoothingEnabled = false; surf = surface(cols);
  }
  function tap(e) {
    if (!M) return; var r = M.cv.getBoundingClientRect(), s = M.s, x = Math.floor((e.clientX - r.left) / (16 * s)), y = Math.floor((e.clientY - r.top) / (16 * s));
    if (x < 0 || y < 0 || x >= M.cols || y >= M.rows) return; var c = M.g[y][x]; if (c.t === "air") return;
    if (!window.YYInv) { say("L'inventaire n'est pas chargé."); return; }
    if (!adj(x, y)) { say("Creuse depuis un tunnel : choisis une roche à côté d'une case déjà minée.", 2600); return; }
    var tp = TYPES[c.t], node = { hp: c.hp, max: tp.hp, need: "pick", tier: tp.tier, name: tp.n, drops: tp.drops };
    var res = YYInv.hitNode(node); if (!res.ok) { syncBar(); return; }
    c.hp = node.hp;
    for (var i = 0; i < 4; i++) M.pt.push({ x: x * 16 + 8, y: y * 16 + 8, vx: rnd(-30, 30), vy: rnd(-40, 0), l: rnd(.3, .6), c: pick(["#8a8a94", "#a8a8b2", "#5a5a64"]) });
    if (res.done) { c.t = "air"; c.hp = 0; for (var j = 0; j < 10; j++) M.pt.push({ x: x * 16 + 8, y: y * 16 + 8, vx: rnd(-50, 50), vy: rnd(-60, 10), l: rnd(.4, .9), c: pick(["#ffd24a", "#8a8a94", "#6af0ff", "#ff6ac8", "#fff"]) }); }
  }
  function syncBar() {
    if (!M) return; var m = M.r.getElementById("md"); var on = window.YYInv && YYInv.destroyMode(); m.className = "bt" + (on ? " on" : ""); m.textContent = on ? "⛏ Destruction : ON" : "⛏ Destruction : OFF";
    var t = window.YYInv ? YYInv.tier("pick") : 0; M.r.getElementById("tl").textContent = t ? "Pioche niv. " + t : "Pas de pioche";
  }
  function open() { try { openInner(); } catch (e) { var h = host; host = null; M = null; cancelAnimationFrame(raf); if (h && h.parentNode) h.parentNode.removeChild(h); D.documentElement.style.overflow = ""; throw e; } }
  function openInner() {
    if (host) return; try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {}
    host = D.createElement("div"); host.id = "yy-mine-host"; D.documentElement.appendChild(host);
    var r = host.attachShadow({ mode: "open" });
    r.innerHTML = "<style>" + CSS + "</style><div id='r'><canvas id='c'></canvas><div id='dark'></div><div id='bar'><b>La mine</b><button class='bt' id='inv'>🎒 Inventaire (E)</button><button class='bt' id='md'></button><span id='tl' style='color:#2b1d14;font-size:12px;font-weight:700;white-space:nowrap'></span><button class='bt' id='nw'>Nouveau filon</button><button class='bt' id='out'>← Remonter</button></div><div id='msg' style='display:none'></div></div>";
    M = { r: r, cv: r.getElementById("c"), pt: [], last: performance.now() };
    layout(); gen(); syncBar();
    r.getElementById("c").addEventListener("pointerdown", tap);
    r.getElementById("inv").onclick = function () { if (window.YYInv) YYInv.open(); };
    r.getElementById("md").onclick = function () { if (window.YYInv) { YYInv.setMode(!YYInv.destroyMode()); syncBar(); } };
    r.getElementById("nw").onclick = function () { gen(); say("Un nouveau filon apparaît dans la roche."); };
    r.getElementById("out").onclick = close;
    r.getElementById("r").addEventListener("pointermove", function (e) { r.getElementById("dark").style.setProperty("--x", e.clientX + "px"); r.getElementById("dark").style.setProperty("--y", e.clientY + "px"); });
    ["keydown", "keyup", "keypress"].forEach(function (ev) { host.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    addEventListener("keydown", onKey, true); addEventListener("yyinv", syncBar); addEventListener("resize", onResize);
    D.documentElement.style.overflow = "hidden"; raf = requestAnimationFrame(frame);
    var tl = window.YYInv ? YYInv.tier("pick") : 0;
    say(tl ? "Active le mode destruction, puis clique sur les roches à côté d'un tunnel." : "Il te faut une pioche : magasin d'outils du Grand Marché (Articleland → Gare → Marché). Active ensuite le mode destruction.", 6000);
  }
  function onKey(e) { if (!M) return; if (e.key === "Escape") close(); else if ((e.key === "e" || e.key === "E") && !e.ctrlKey && !e.metaKey && window.YYInv) { e.stopPropagation(); e.preventDefault(); YYInv.toggle(); } }
  function onResize() { if (!M) return; var old = M.g, oc = M.cols, or = M.rows; layout(); if (M.cols !== oc || M.rows !== or) gen(); }
  function close() { if (!M) return; cancelAnimationFrame(raf); removeEventListener("keydown", onKey, true); removeEventListener("yyinv", syncBar); removeEventListener("resize", onResize); var h = host; M = null; host = null; if (h && h.parentNode) h.parentNode.removeChild(h); D.documentElement.style.overflow = ""; }
  window.__openMine = open; window.__closeMine = close;
})();
