/* =====================================================================
   POTAGER : agriculture dans le jardin de la maison
   - Pose une « Parcelle de potager » (magasin Jardinerie, onglet Accessoires) dans ton jardin, puis appuie sur F devant elle.
   - 9 carres de terre. Plante une graine (magasin d'outils du Grand Marche), arrose (la pousse n'avance que si la terre est humide), recolte.
   - Les cultures continuent de pousser meme quand tu es parti (le temps est calcule a la reouverture).
   API : YYFarm.open(cle) · YYFarm.cells(cle) · YYFarm.CROPS
   Sauvegarde : localStorage["yyFarm"]
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYFarm) return;
  var D = document, KEY = "yyFarm", WET = 4 * 60000;   /* une terre arrosee reste humide 4 minutes */
  var CROPS = {
    carotte: { n: "Carotte", em: "🥕", seed: "graine_carotte", min: 3, y: [2, 4], col: "#ff8a1e" },
    ble: { n: "Blé", em: "🌾", seed: "graine_ble", min: 5, y: [3, 5], col: "#e8c040" },
    tomate: { n: "Tomate", em: "🍅", seed: "graine_tomate", min: 8, y: [2, 4], col: "#d9362b" },
    fraise: { n: "Fraise", em: "🍓", seed: "graine_fraise", min: 12, y: [3, 5], col: "#ff4a6a" },
    citrouille: { n: "Citrouille", em: "🎃", seed: "graine_citrouille", min: 20, y: [1, 2], col: "#f08a20" },
    baie_yole: { n: "Baie yoleyole", em: "🫐", seed: "graine_baie_yole", min: 30, y: [1, 2], col: "#7a3aa8" }
  };
  var SEEDS = {}; Object.keys(CROPS).forEach(function (k) { SEEDS[CROPS[k].seed] = k; });
  var S = null;
  function load() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} S = o && typeof o === "object" && o.p ? o : { p: {} }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function plot(key) { if (!S) load(); var a = S.p[key]; if (!a) { a = S.p[key] = []; for (var i = 0; i < 9; i++) a.push(null); } return a; }
  function tick(c, now) { if (!c) return; var from = c.t || now; if (c.w > from) c.g += Math.min(now, c.w) - from; c.t = now; }
  function info(c, now) {
    if (!c) return { stage: 0 }; now = now || Date.now(); tick(c, now); var cr = CROPS[c.c]; if (!cr) return { stage: 0 }; var need = cr.min * 60000, r = Math.min(1, c.g / need);
    return { stage: r >= 1 ? 3 : r >= .34 ? 2 : 1, ratio: r, wet: c.w > now, crop: c.c, left: Math.max(0, need - c.g), ripe: r >= 1 };
  }
  function cells(key) { var a = plot(key), now = Date.now(); return a.map(function (c) { return c ? Object.assign({ c: c.c }, info(c, now)) : { stage: 0 }; }); }
  /* ---------- interface ---------- */
  var host = null, sh = null, cur = null, mode = "plant", seedSel = null, iv = 0;
  var CSS = ":host{all:initial}*{box-sizing:border-box}#bg{position:fixed;inset:0;z-index:2147483647;background:rgba(20,14,10,.74);display:flex;align-items:center;justify-content:center;padding:12px;font-family:'Courier New',Courier,monospace;color:#2b1d14}" +
    ".box{width:min(560px,100%);max-height:100%;overflow:auto;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111;padding:14px;touch-action:pan-y}" +
    ".hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}h2{margin:0;font:700 17px Georgia,serif;letter-spacing:.08em;text-transform:uppercase;color:#a3241a}.x,.bt{font:700 13px 'Courier New',monospace;padding:8px 10px;background:#f4efe3;color:#2b1d14;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,3px 3px 0 #111;cursor:pointer;touch-action:manipulation}.bt:active,.x:active{transform:translate(2px,2px)}.bt.on{background:#ffd34d}" +
    "#grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0;background:#6b4423;padding:8px;border:3px solid #111}.c{position:relative;aspect-ratio:1;border:3px solid #111;background:#8a5a31;background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 3px,transparent 3px 8px);display:flex;flex-direction:column;align-items:center;justify-content:center;font:inherit;color:#fff;cursor:pointer;padding:0;touch-action:manipulation}.c.wet{background-color:#5a3a1e}.c span{font-size:34px;line-height:1}.c small{font:700 10px 'Courier New',monospace;text-shadow:1px 1px 0 #000;margin-top:2px}.c i{position:absolute;left:3px;right:3px;bottom:3px;height:5px;background:#2a1c10}.c i b{display:block;height:100%;background:#7fd25a}.c em{position:absolute;right:3px;top:1px;font-style:normal;font-size:16px}.c.ripe{box-shadow:0 0 0 3px #ffd34d inset}" +
    ".row{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.row .bt{flex:1 1 auto}#msg{min-height:1.4em;text-align:center;font-weight:700;margin:6px 0 0;color:#1f6a35}#seeds .bt{padding:6px 8px;font-size:12px}";
  function build() {
    if (host) return; host = D.createElement("div"); host.id = "yyFarmHost"; sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + CSS + "</style><div id='bg'><div class='box'><div class='hd'><h2>Parcelle de potager</h2><button class='x' id='x'>✕</button></div><div class='row' id='modes'><button class='bt' data-m='plant'>🌱 Planter</button><button class='bt' data-m='water'>💧 Arroser</button><button class='bt' data-m='harvest'>🧺 Récolter</button><button class='bt' data-m='pull'>✂ Arracher</button></div><div class='row' id='seeds'></div><div id='grid'></div><div class='row'><button class='bt' id='wall'>💧 Tout arroser</button><button class='bt' id='hall'>🧺 Tout récolter</button></div><p id='msg'></p><p style='font-size:12px;margin:6px 0 0'>La pousse n'avance que quand la terre est humide (arrosage = 4 min). Les graines s'achètent au magasin d'outils du Grand Marché.</p></div></div>";
    D.documentElement.appendChild(host);
    var $ = function (i) { return sh.getElementById(i); };
    $("x").onclick = close; $("bg").addEventListener("pointerdown", function (e) { if (e.target === $("bg")) close(); });
    ["keydown", "keyup", "keypress"].forEach(function (ev) { host.addEventListener(ev, function (e) { e.stopPropagation(); if (ev === "keydown" && (e.key === "Escape")) close(); }); });
    [].forEach.call($("modes").children, function (b) { b.onclick = function () { mode = b.getAttribute("data-m"); paint(); }; });
    $("wall").onclick = function () { var n = 0, now = Date.now(); plot(cur).forEach(function (c) { if (c) { tick(c, now); c.w = now + WET; n++; } }); save(); msg(n ? "Tout est arrosé." : "Rien à arroser."); paint(); };
    $("hall").onclick = function () { var n = 0; for (var i = 0; i < 9; i++) n += harvest(i, true); save(); msg(n ? "Récolte : " + n + " produit(s)." : "Rien n'est mûr."); paint(); };
  }
  function msg(t) { if (sh) sh.getElementById("msg").textContent = t; }
  function inv() { return window.YYInv; }
  function harvest(i, quiet) {
    var a = plot(cur), c = a[i]; if (!c) return 0; var f = info(c); if (!f.ripe) { if (!quiet) msg("Pas encore mûr."); return 0; }
    var cr = CROPS[c.c], n = cr.y[0] + Math.floor(Math.random() * (cr.y[1] - cr.y[0] + 1));
    if (!inv()) return 0;
    var left = inv().add("recolte_" + c.c, n); if (left >= n) { if (!quiet) msg("Inventaire plein : vide-le dans un coffre."); return 0; }
    if (left) inv().remove("recolte_" + c.c, 0);
    a[i] = null; save(); if (!quiet) msg("+" + (n - left) + " " + cr.n + (left ? " (inventaire plein, " + left + " perdu(s))" : "")); return n - left;
  }
  function paint() {
    if (!host) return; var $ = function (i) { return sh.getElementById(i); }; [].forEach.call($("modes").children, function (b) { b.className = "bt" + (b.getAttribute("data-m") === mode ? " on" : ""); });
    var sd = $("seeds"); sd.innerHTML = "";
    if (mode === "plant") { Object.keys(CROPS).forEach(function (k) { var cr = CROPS[k], n = inv() ? inv().count(cr.seed) : 0, b = D.createElement("button"); b.className = "bt" + (seedSel === k ? " on" : ""); b.textContent = cr.em + " " + cr.n + " ×" + n; b.onclick = function () { seedSel = k; paint(); }; sd.appendChild(b); }); if (!seedSel) { seedSel = Object.keys(CROPS)[0]; } }
    var g = $("grid"); g.innerHTML = ""; var a = plot(cur), now = Date.now();
    for (var i = 0; i < 9; i++) (function (i) {
      var c = a[i], f = info(c, now), b = D.createElement("button"); b.className = "c" + (f.wet ? " wet" : "") + (f.ripe ? " ripe" : ""); b.type = "button";
      if (c) { var cr = CROPS[c.c]; b.innerHTML = "<span>" + (f.stage === 3 ? cr.em : f.stage === 2 ? "🌿" : "🌱") + "</span><small>" + (f.ripe ? "MÛR !" : Math.ceil(f.left / 60000) + " min") + "</small><i><b style='width:" + Math.round(f.ratio * 100) + "%'></b></i>" + (f.wet ? "<em>💧</em>" : ""); }
      else b.innerHTML = "<span style='opacity:.35'>·</span><small>terre</small>";
      b.onclick = function () { act(i); }; g.appendChild(b);
    })(i);
  }
  function act(i) {
    var a = plot(cur), c = a[i], now = Date.now();
    if (mode === "plant") {
      if (c) { msg("Il y a déjà quelque chose ici."); return; } var cr = CROPS[seedSel]; if (!cr) return;
      if (!inv() || inv().count(cr.seed) < 1) { msg("Tu n'as pas de graines de " + cr.n.toLowerCase() + " (magasin d'outils du Grand Marché)."); return; }
      inv().remove(cr.seed, 1); a[i] = { c: seedSel, g: 0, w: 0, t: now }; save(); msg(cr.n + " plantée. Pense à arroser !");
    } else if (mode === "water") { if (!c) { msg("Rien à arroser ici."); return; } tick(c, now); c.w = now + WET; save(); msg("Arrosé : ça pousse !"); }
    else if (mode === "harvest") { if (!c) { msg("Rien à récolter ici."); return; } harvest(i); }
    else if (mode === "pull") { if (!c) return; a[i] = null; save(); msg("Plant arraché."); }
    paint();
  }
  function open(key) { build(); cur = String(key || "x"); mode = "plant"; msg(""); paint(); try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {} clearInterval(iv); iv = setInterval(function () { if (host) paint(); }, 4000); }
  function close() { clearInterval(iv); if (host && host.parentNode) host.parentNode.removeChild(host); host = null; sh = null; }
  function keyOf(p) { return p ? [Math.round(p.x * 10), Math.round(p.z * 10), p.l | 0].join("_") : "x"; }
  window.YYFarm = { keyOf: keyOf, open: open, close: close, cells: cells, CROPS: CROPS, SEEDS: SEEDS, isOpen: function () { return !!host; } };
})();
