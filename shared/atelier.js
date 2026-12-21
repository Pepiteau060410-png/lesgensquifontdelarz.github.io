/* =====================================================================
   ATELIER 3D : creer un meuble sur mesure, brique par brique (voxels), puis l'acheter.
   - Poser : touche une face (ou le sol) pour ajouter une brique a cet endroit
   - Gommer : touche une brique pour la retirer     - Peindre : touche une brique pour changer sa couleur
   - Glisse pour tourner la vue (ou boutons ↺ ↻), molette / boutons +/- pour zoomer, symetrie, annuler / refaire, modeles de depart
   - Une brique = 10 cm. Prix = nombre de briques / 5 (8 Gertrudecoins minimum).
   API : YYAtelier.open({ buy: function (design) -> { ok, msg } })
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYAtelier) return;
  var D = document, N = 16, host = null, sh = null, A = null;
  var PAL0 = ["#c0392b", "#e67e22", "#f1c40f", "#27ae60", "#16a085", "#2980b9", "#8e44ad", "#e84393", "#ffffff", "#bdc3c7", "#7f8c8d", "#2d3436", "#8a5a31", "#c9a060", "#5a3a22", "#e8dcb8"];
  function idx(x, y, z) { return x + z * N + y * N * N; }
  function inb(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < N && y < N && z < N; }
  function fwd(r, x, z) { return r === 0 ? [x, z] : r === 1 ? [N - 1 - z, x] : r === 2 ? [N - 1 - x, N - 1 - z] : [z, N - 1 - x]; }
  function dinv(r, dx, dz) { return r === 0 ? [dx, dz] : r === 1 ? [dz, -dx] : r === 2 ? [-dx, -dz] : [-dz, dx]; }
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = Math.min(255, (n >> 16 & 255) * f), g = Math.min(255, (n >> 8 & 255) * f), b = Math.min(255, (n & 255) * f); return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")"; }
  var CSS = ":host{all:initial}*{box-sizing:border-box}#bg{position:fixed;inset:0;z-index:2147483647;background:#1b120b;display:flex;flex-direction:column;font-family:'Courier New',Courier,monospace;color:#2b1d14;touch-action:none;user-select:none;-webkit-user-select:none}" +
    "#top{display:flex;gap:8px;align-items:center;padding:6px 8px;background:#efdcbc;border-bottom:4px solid #2b1d14;flex-wrap:wrap}#top b{font:700 15px Georgia,serif;letter-spacing:.08em;text-transform:uppercase;color:#a3241a}#nm{flex:1 1 140px;min-width:100px;font:700 13px 'Courier New',monospace;padding:6px 8px;border:3px solid #2b1d14;background:#fff;color:#2b1d14}" +
    "#main{flex:1;display:flex;min-height:0}@media (max-width:760px){#main{flex-direction:column}}#cv{flex:1;min-height:0;display:block;width:100%;height:100%;touch-action:none;cursor:crosshair}#cw{flex:1;min-width:0;min-height:0;position:relative;background:linear-gradient(#2c3a6a,#4a6a8a)}" +
    "#side{flex:none;width:250px;overflow:auto;padding:8px;background:#f4efe3;border-left:4px solid #2b1d14;display:flex;flex-direction:column;gap:8px}@media (max-width:760px){#side{width:100%;max-height:40%;border-left:0;border-top:4px solid #2b1d14;flex-direction:row;flex-wrap:wrap}}" +
    ".bt{font:700 12px 'Courier New',monospace;padding:8px 9px;background:#f4efe3;color:#2b1d14;border:3px solid #2b1d14;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,3px 3px 0 #2b1d14;cursor:pointer;touch-action:manipulation}.bt:active{transform:translate(2px,2px)}.bt.on{background:#ffd34d}.bt:disabled{opacity:.45}.grp{display:flex;gap:5px;flex-wrap:wrap}.lb{font:700 11px 'Courier New',monospace;text-transform:uppercase;letter-spacing:.08em;width:100%}" +
    "#pal{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;width:100%}#pal button{aspect-ratio:1;border:3px solid #2b1d14;padding:0;cursor:pointer}#pal button.on{outline:3px solid #ffd34d;outline-offset:1px}#info{font-size:12px;line-height:1.4;width:100%}#msg{font-weight:700;color:#1f6a35;min-height:1.3em;width:100%;font-size:12px}#msg.err{color:#a3241a}" +
    "#help{position:absolute;left:8px;bottom:8px;right:8px;font:700 11px 'Courier New',monospace;color:#fff;text-shadow:1px 1px 0 #000;pointer-events:none}";
  function build() {
    host = D.createElement("div"); host.id = "yyAtelierHost"; sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + CSS + "</style><div id='bg'><div id='top'><b>Atelier 3D</b><input id='nm' maxlength='24' placeholder='Nom du meuble' value='Mon meuble'><button class='bt' id='x'>✕ Fermer</button></div><div id='main'><div id='cw'><canvas id='cv'></canvas><div id='help'>Touche une face pour poser une brique · glisse pour tourner · molette pour zoomer</div></div><div id='side'>" +
      "<div class='lb'>Outil</div><div class='grp' id='tools'><button class='bt on' data-t='place'>✏ Poser</button><button class='bt' data-t='erase'>🧽 Gommer</button><button class='bt' data-t='paint'>🎨 Peindre</button></div>" +
      "<div class='lb'>Couleur</div><div id='pal'></div><div class='grp'><input type='color' id='cc' value='#c0392b' style='width:44px;height:34px;border:3px solid #2b1d14;padding:0'><button class='bt' id='addc'>+ Ma couleur</button></div>" +
      "<div class='lb'>Vue</div><div class='grp'><button class='bt' id='rl'>↺</button><button class='bt' id='rr'>↻</button><button class='bt' id='zi'>＋</button><button class='bt' id='zo'>－</button><button class='bt' id='sym'>⇋ Symétrie : non</button></div>" +
      "<div class='lb'>Édition</div><div class='grp'><button class='bt' id='un'>↶ Annuler</button><button class='bt' id='re'>↷ Refaire</button><button class='bt' id='clr'>Vider</button></div>" +
      "<div class='lb'>Modèles de départ</div><div class='grp'><button class='bt' data-tpl='chaise'>Chaise</button><button class='bt' data-tpl='table'>Table</button><button class='bt' data-tpl='canape'>Canapé</button><button class='bt' data-tpl='lampe'>Lampe</button></div>" +
      "<div id='info'></div><button class='bt' id='buy' style='width:100%;background:#ffd34d'>Acheter ce meuble</button><div id='msg'></div></div></div></div>";
    D.documentElement.appendChild(host);
  }
  function snapshot() { return A.v.slice(); }
  function push() { A.undo.push(snapshot()); if (A.undo.length > 60) A.undo.shift(); A.redo = []; }
  function count() { var n = 0; for (var i = 0; i < A.v.length; i++) if (A.v[i]) n++; return n; }
  function bounds() { var b = null; for (var y = 0; y < N; y++) for (var z = 0; z < N; z++) for (var x = 0; x < N; x++) if (A.v[idx(x, y, z)]) { if (!b) b = { x0: x, x1: x, y0: y, y1: y, z0: z, z1: z }; b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y); b.z0 = Math.min(b.z0, z); b.z1 = Math.max(b.z1, z); } return b; }
  function price() { var n = count(); return n ? Math.max(8, Math.ceil(n / 5)) : 0; }
  function info() { var b = bounds(), el = sh.getElementById("info"), n = count(); el.innerHTML = n ? n + " brique" + (n > 1 ? "s" : "") + " · " + ((b.x1 - b.x0 + 1) / 10).toFixed(1) + " × " + ((b.z1 - b.z0 + 1) / 10).toFixed(1) + " × " + ((b.y1 - b.y0 + 1) / 10).toFixed(1) + " m<br><b>Prix : " + price() + " GC</b>" : "Pose ta première brique sur la grille, ou pars d'un modèle."; sh.getElementById("buy").disabled = !n; sh.getElementById("buy").textContent = n ? "Acheter ce meuble (" + price() + " GC)" : "Acheter ce meuble"; }
  function msg(t, err) { var m = sh.getElementById("msg"); m.textContent = t || ""; m.className = err ? "err" : ""; }
  /* ---------- rendu isometrique + selection ---------- */
  function layout() { var cv = A.cv, r = cv.parentNode.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.max(100, r.width * dpr); cv.height = Math.max(100, r.height * dpr); A.dpr = dpr; A.W = cv.width; A.H = cv.height; }
  function proj(xp, yy, zp) { var s = A.s * A.zoom; return [A.W / 2 + (xp - zp) * s, A.H * .62 + (xp + zp - N) * s * .5 - yy * s * 1.05]; }
  function render() {
    var g = A.g, cv = A.cv, r = A.rot, faces = [], hv = A.hover, i, x, y, z; g.clearRect(0, 0, A.W, A.H);
    A.s = Math.min(A.W / (N * 2 + 2), A.H / (N * 1.5 + 6));
    function poly(pts, col, stroke) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]); g.closePath(); g.fillStyle = col; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = Math.max(1, A.dpr); g.stroke(); } }
    /* sol */
    var ground = [];
    for (var gx = 0; gx < N; gx++) for (var gz = 0; gz < N; gz++) { var pts = [proj(gx, 0, gz), proj(gx + 1, 0, gz), proj(gx + 1, 0, gz + 1), proj(gx, 0, gz + 1)]; poly(pts, (gx + gz) % 2 ? "#4a6a3a" : "#527a42", "rgba(0,0,0,.25)"); ground.push({ pts: pts, gx: gx, gz: gz }); }
    /* briques, de l'arriere vers l'avant */
    var list = [];
    for (y = 0; y < N; y++) for (z = 0; z < N; z++) for (x = 0; x < N; x++) { var c = A.v[idx(x, y, z)]; if (!c) continue; var q = fwd(r, x, z); list.push({ x: x, y: y, z: z, xp: q[0], zp: q[1], c: c }); }
    list.sort(function (a, b) { return (a.xp + a.zp) - (b.xp + b.zp) || a.y - b.y; });
    function has(wx, wy, wz) { return inb(wx, wy, wz) && A.v[idx(wx, wy, wz)]; }
    list.forEach(function (b) {
      var col = A.pal[b.c - 1] || "#fff", xp = b.xp, zp = b.zp, y0 = b.y, y1 = b.y + 1, d, n;
      d = dinv(r, 0, 0); var nx = dinv(r, 1, 0), nz = dinv(r, 0, 1);   /* +x' et +z' ramenes dans le repere monde */
      if (!has(b.x, b.y + 1, b.z)) { var pt = [proj(xp, y1, zp), proj(xp + 1, y1, zp), proj(xp + 1, y1, zp + 1), proj(xp, y1, zp + 1)]; poly(pt, shade(col, 1.12), "rgba(0,0,0,.3)"); faces.push({ pts: pt, b: b, n: [0, 1, 0] }); }
      if (!has(b.x + nx[0], b.y, b.z + nx[1])) { var px = [proj(xp + 1, y1, zp), proj(xp + 1, y1, zp + 1), proj(xp + 1, y0, zp + 1), proj(xp + 1, y0, zp)]; poly(px, shade(col, .78), "rgba(0,0,0,.3)"); faces.push({ pts: px, b: b, n: [nx[0], 0, nx[1]] }); }
      if (!has(b.x + nz[0], b.y, b.z + nz[1])) { var pz = [proj(xp, y1, zp + 1), proj(xp + 1, y1, zp + 1), proj(xp + 1, y0, zp + 1), proj(xp, y0, zp + 1)]; poly(pz, shade(col, .92), "rgba(0,0,0,.3)"); faces.push({ pts: pz, b: b, n: [nz[0], 0, nz[1]] }); }
    });
    A.faces = faces; A.ground = ground;
    if (hv) { poly(hv.pts, "rgba(255,255,255,.35)", "#fff"); }
  }
  function inPoly(p, x, y) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { if (((p[i][1] > y) !== (p[j][1] > y)) && (x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0])) c = !c; } return c; }
  function pick(px, py) {
    for (var i = A.faces.length - 1; i >= 0; i--) if (inPoly(A.faces[i].pts, px, py)) return A.faces[i];
    for (var j = 0; j < A.ground.length; j++) if (inPoly(A.ground[j].pts, px, py)) { var q = A.ground[j], w = dinv(A.rot, 0, 0), wx, wz; var back = (function () { var xp = q.gx, zp = q.gz; /* retour de la case tournee vers le monde */ return A.rot === 0 ? [xp, zp] : A.rot === 1 ? [zp, N - 1 - xp] : A.rot === 2 ? [N - 1 - xp, N - 1 - zp] : [N - 1 - zp, xp]; })(); return { pts: q.pts, ground: true, wx: back[0], wz: back[1] }; }
    return null;
  }
  function setV(x, y, z, c, mirror) { if (!inb(x, y, z)) return; A.v[idx(x, y, z)] = c; if (mirror) { var mx = N - 1 - x; if (inb(mx, y, z)) A.v[idx(mx, y, z)] = c; } }
  function apply(f) {
    if (!f) return; var mir = A.sym;
    if (A.tool === "place") {
      var x, y, z; if (f.ground) { x = f.wx; y = 0; z = f.wz; } else { x = f.b.x + f.n[0]; y = f.b.y + f.n[1]; z = f.b.z + f.n[2]; }
      if (!inb(x, y, z)) { msg("C'est le bord de la zone de 1,6 m.", true); return; } push(); setV(x, y, z, A.col + 1, mir); msg("");
    } else if (A.tool === "erase") { if (f.ground) return; push(); setV(f.b.x, f.b.y, f.b.z, 0, mir); }
    else if (A.tool === "paint") { if (f.ground) return; push(); setV(f.b.x, f.b.y, f.b.z, A.col + 1, mir); }
    info(); render();
  }
  function palette() { var p = sh.getElementById("pal"); p.innerHTML = ""; A.pal.forEach(function (c, i) { var b = D.createElement("button"); b.style.background = c; b.className = i === A.col ? "on" : ""; b.setAttribute("aria-label", "Couleur " + (i + 1)); b.onclick = function () { A.col = i; palette(); }; p.appendChild(b); }); }
  function tpl(name) {
    push(); A.v = new Array(N * N * N).fill(0); var c = A.col + 1, c2 = 13, v = function (x, y, z, k) { A.v[idx(x, y, z)] = k || c; };
    var X0 = 4, Z0 = 4;
    if (name === "chaise") { for (var x = 0; x < 6; x++) for (var z = 0; z < 6; z++) v(X0 + x, 4, Z0 + z); [[0, 0], [5, 0], [0, 5], [5, 5]].forEach(function (p) { for (var y = 0; y < 4; y++) v(X0 + p[0], y, Z0 + p[1], c2); }); for (var y2 = 5; y2 < 11; y2++) for (var x2 = 0; x2 < 6; x2++) v(X0 + x2, y2, Z0); }
    else if (name === "table") { for (var a = 0; a < 10; a++) for (var b = 0; b < 7; b++) v(2 + a, 7, 4 + b); [[0, 0], [9, 0], [0, 6], [9, 6]].forEach(function (p) { for (var y3 = 0; y3 < 7; y3++) v(2 + p[0], y3, 4 + p[1], c2); }); }
    else if (name === "canape") { for (var a2 = 0; a2 < 14; a2++) for (var b2 = 0; b2 < 6; b2++) for (var y4 = 1; y4 < 4; y4++) v(1 + a2, y4, 5 + b2); for (var a3 = 0; a3 < 14; a3++) for (var y5 = 4; y5 < 8; y5++) v(1 + a3, y5, 5); [0, 13].forEach(function (a4) { for (var b4 = 0; b4 < 6; b4++) for (var y6 = 4; y6 < 6; y6++) v(1 + a4, y6, 5 + b4); }); }
    else if (name === "lampe") { for (var y7 = 0; y7 < 2; y7++) for (var a5 = 0; a5 < 5; a5++) for (var b5 = 0; b5 < 5; b5++) v(5 + a5, y7, 5 + b5, 11); for (var y8 = 2; y8 < 11; y8++) v(7, y8, 7, 10); for (var y9 = 11; y9 < 14; y9++) for (var a6 = 0; a6 < 5; a6++) for (var b6 = 0; b6 < 5; b6++) v(5 + a6, y9, 5 + b6, 3); }
    info(); render();
  }
  function open(opts) {
    if (host) return; try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {}
    build(); A = { opts: opts || {}, v: new Array(N * N * N).fill(0), undo: [], redo: [], rot: 0, zoom: 1, tool: "place", col: 0, sym: false, pal: PAL0.slice(), hover: null, faces: [], ground: [] };
    var $ = function (i) { return sh.getElementById(i); }; A.cv = $("cv"); A.g = A.cv.getContext("2d");
    layout(); palette(); info(); render();
    $("x").onclick = close;
    [].forEach.call($("tools").children, function (b) { b.onclick = function () { A.tool = b.getAttribute("data-t"); [].forEach.call($("tools").children, function (o) { o.className = "bt" + (o === b ? " on" : ""); }); }; });
    $("addc").onclick = function () { if (A.pal.length >= 24) { msg("24 couleurs au maximum.", true); return; } A.pal.push($("cc").value); A.col = A.pal.length - 1; palette(); };
    $("rl").onclick = function () { A.rot = (A.rot + 3) % 4; render(); }; $("rr").onclick = function () { A.rot = (A.rot + 1) % 4; render(); };
    $("zi").onclick = function () { A.zoom = Math.min(2.4, A.zoom * 1.2); render(); }; $("zo").onclick = function () { A.zoom = Math.max(.5, A.zoom / 1.2); render(); };
    $("sym").onclick = function () { A.sym = !A.sym; $("sym").textContent = "⇋ Symétrie : " + (A.sym ? "oui" : "non"); $("sym").className = "bt" + (A.sym ? " on" : ""); };
    $("un").onclick = function () { if (!A.undo.length) return; A.redo.push(snapshot()); A.v = A.undo.pop(); info(); render(); };
    $("re").onclick = function () { if (!A.redo.length) return; A.undo.push(snapshot()); A.v = A.redo.pop(); info(); render(); };
    $("clr").onclick = function () { if (!count()) return; push(); A.v = new Array(N * N * N).fill(0); info(); render(); };
    [].forEach.call(sh.querySelectorAll("[data-tpl]"), function (b) { b.onclick = function () { tpl(b.getAttribute("data-tpl")); }; });
    $("buy").onclick = function () {
      var n = count(); if (!n) return; var b = bounds(), vox = [];
      for (var y = b.y0; y <= b.y1; y++) for (var z = b.z0; z <= b.z1; z++) for (var x = b.x0; x <= b.x1; x++) { var c = A.v[idx(x, y, z)]; if (c) vox.push([x - b.x0, y - b.y0, z - b.z0, c - 1]); }
      var d = { name: ($("nm").value || "Meuble sur mesure").replace(/[<>]/g, "").trim().slice(0, 24), price: price(), vox: vox, pal: A.pal.slice(), sx: b.x1 - b.x0 + 1, sy: b.y1 - b.y0 + 1, sz: b.z1 - b.z0 + 1 };
      var r = A.opts.buy ? A.opts.buy(d) : { ok: false, msg: "Achat indisponible." }; msg(r.msg || (r.ok ? "Acheté !" : "Impossible."), !r.ok);
    };
    /* souris / doigt */
    var down = null, moved = false;
    A.cv.addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY, rot: A.rot }; moved = false; try { A.cv.setPointerCapture(e.pointerId); } catch (x) {} });
    A.cv.addEventListener("pointermove", function (e) {
      var r = A.cv.getBoundingClientRect(), px = (e.clientX - r.left) * A.dpr, py = (e.clientY - r.top) * A.dpr;
      if (down) { var dx = e.clientX - down.x; if (Math.abs(dx) > 8 || Math.abs(e.clientY - down.y) > 8) moved = true; if (moved) { var steps = Math.round(dx / 70); A.rot = ((down.rot - steps) % 4 + 4) % 4; render(); return; } }
      var f = pick(px, py); A.hover = f; render();
    });
    A.cv.addEventListener("pointerup", function (e) { if (down && !moved) { var r = A.cv.getBoundingClientRect(); apply(pick((e.clientX - r.left) * A.dpr, (e.clientY - r.top) * A.dpr)); } down = null; });
    A.cv.addEventListener("pointerleave", function () { A.hover = null; render(); });
    A.cv.addEventListener("wheel", function (e) { e.preventDefault(); A.zoom = Math.max(.5, Math.min(2.4, A.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); render(); }, { passive: false });
    host.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") close(); if ((e.ctrlKey || e.metaKey) && e.key === "z") $("un").click(); });
    A.ro = function () { layout(); render(); }; addEventListener("resize", A.ro);
    setTimeout(function () { layout(); render(); }, 60);
  }
  function close() { if (!host) return; removeEventListener("resize", A.ro); if (host.parentNode) host.parentNode.removeChild(host); host = null; sh = null; A = null; }
  /* construit un meuble (groupe THREE) a partir d'un modele : une seule geometrie, faces cachees supprimees */
  function mesh(T, d, size) {
    var S = (size || .1), W = d.sx, H = d.sy, Dp = d.sz, occ = {}, pos = [], col = [], nor = [], i, v; d.vox.forEach(function (b) { occ[b[0] + "," + b[1] + "," + b[2]] = b[3]; });
    var cx = W / 2, cz = Dp / 2, tmp = new T.Color();
    var F = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], [[-1, 0, 0], [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]]], [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]], [[0, 0, 1], [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]]], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]];
    d.vox.forEach(function (b) {
      tmp.set(d.pal[b[3]] || "#ffffff");
      F.forEach(function (f) {
        var n = f[0]; if (occ[(b[0] + n[0]) + "," + (b[1] + n[1]) + "," + (b[2] + n[2])] != null) return;
        var q = f[1], sh2 = n[1] > 0 ? 1.08 : n[1] < 0 ? .6 : (n[0] ? .84 : .94), idxs = [0, 1, 2, 0, 2, 3];
        idxs.forEach(function (k) { var p = q[k]; pos.push((b[0] + p[0] - cx) * S, (b[1] + p[1]) * S, (b[2] + p[2] - cz) * S); col.push(Math.min(1, tmp.r * sh2), Math.min(1, tmp.g * sh2), Math.min(1, tmp.b * sh2)); nor.push(n[0], n[1], n[2]); });
      });
    });
    var geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    return new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true }));
  }
  window.YYAtelier = { open: open, close: close, mesh: mesh, price: function (n) { return n ? Math.max(8, Math.ceil(n / 5)) : 0; } };
})();
