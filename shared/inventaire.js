/* =====================================================================
   INVENTAIRE (16 cases, piles de 32), OUTILS, MODE DESTRUCTION, MAGASIN D'OUTILS DU GRAND MARCHE
   - Touche E (site principal ; dans les mondes 3D / multijoueur : E ouvre l'inventaire s'il n'y a rien a utiliser a proximite)
   - Telephone : 5 appuis sur l'ecran en moins de 0,75 seconde
   - Le « mode destruction de l'environnement » (bouton dans l'inventaire) permet de couper des arbres et de miner
   API : YYInv.toggle() .open() .close() .add(id,n) .remove(id,n) .count(id) .tier("axe"|"pick") .destroyMode() .hitNode(noeud) .toast(txt)
   Sauvegarde : localStorage["yyInv"]
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYInv) return;
  var D = document, KEY = "yyInv", SLOTS = 16, STACK = 32;
  /* ---------- objets ---------- */
  var RES = {
    bois: { n: "Bois", sell: 1 }, champignon: { n: "Champignon", sell: 2 }, pierre: { n: "Pierre", sell: 1 }, charbon: { n: "Charbon", sell: 2 }, sucre: { n: "Sucre (cristaux)", sell: 2 },
    lampe: { n: "Lampe de brume", sell: 0 },
    fer: { n: "Minerai de fer", sell: 4 }, or: { n: "Minerai d'or", sell: 8 }, diamant: { n: "Diamant", sell: 20 }, yoleyolite: { n: "Yoleyolite", sell: 40 }
  };
  var CROPS = { carotte: ["Carotte", 3, "#ff8a1e", 2], ble: ["Blé", 3, "#e8c040", 3], tomate: ["Tomate", 5, "#d9362b", 5], fraise: ["Fraise", 7, "#ff4a6a", 8], citrouille: ["Citrouille", 18, "#f08a20", 14], baie_yole: ["Baie yoleyole", 45, "#7a3aa8", 40] };
  Object.keys(CROPS).forEach(function (k) { var c = CROPS[k]; RES["recolte_" + k] = { n: c[0], sell: c[1], crop: k, col: c[2] }; RES["graine_" + k] = { n: "Graines de " + c[0].toLowerCase(), sell: 1, seed: k, col: c[2], buy: c[3] }; });
  var TIERN = ["", "en bois", "en pierre", "en fer", "en diamant", "en yoleyolite"], AXE_PRICE = [0, 6, 14, 30, 90], PICK_PRICE = [0, 6, 14, 32, 100, 260], POWER = [0, 1, 2, 3, 4, 6];
  var TOOLS = {};
  for (var t = 1; t <= 4; t++) TOOLS["hache" + t] = { n: "Hache " + TIERN[t], kind: "axe", tier: t, price: AXE_PRICE[t] };
  for (t = 1; t <= 5; t++) TOOLS["pioche" + t] = { n: "Pioche " + TIERN[t], kind: "pick", tier: t, price: PICK_PRICE[t] };
  function def(id) { return RES[id] || TOOLS[id] || null; }
  function maxStack(id) { return TOOLS[id] ? 1 : STACK; }
  /* ---------- icones pixel art 16 x 16 ---------- */
  var iconCache = {};
  function icon(id) {
    if (iconCache[id]) return iconCache[id];
    var c = D.createElement("canvas"); c.width = c.height = 16; var g = c.getContext("2d");
    function R(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
    function rock(base, dark, specks, sc) { R(2, 4, 12, 9, dark); R(3, 3, 10, 9, base); R(4, 3, 8, 1, "#ffffff22"); R(3, 11, 10, 1, "#00000030"); (specks || []).forEach(function (p) { R(p[0], p[1], sc || 2, sc || 2, p[2]); }); }
    var HC = ["", "#a8733f", "#8a8a94", "#d8dae2", "#6af0ff", "#ff6ac8"];
    if (id === "champignon") { R(7, 8, 3, 6, "#e8dcc0"); R(3, 5, 11, 4, "#c8402e"); R(5, 3, 7, 2, "#c8402e"); R(5, 5, 2, 2, "#fff"); R(10, 6, 2, 1, "#fff"); }
    else if (id === "bois") { R(2, 5, 12, 7, "#6b4423"); R(2, 5, 12, 2, "#8a5a31"); R(1, 5, 2, 7, "#c4965a"); R(2, 6, 1, 5, "#8a5a31"); R(13, 5, 2, 7, "#a8733f"); R(14, 7, 1, 3, "#6b4423"); R(5, 8, 7, 1, "#4a2e17"); }
    else if (id === "pierre") rock("#8a8a94", "#5a5a64", [[5, 5, "#a8a8b2"], [9, 8, "#6a6a74"]], 2);
    else if (id === "charbon") rock("#6a6a74", "#3a3a44", [[5, 5, "#111"], [9, 6, "#111"], [6, 9, "#161616"], [10, 9, "#111"]], 2);
    else if (id === "fer") rock("#8a8a94", "#5a5a64", [[5, 5, "#d8a070"], [9, 6, "#c88a58"], [6, 9, "#e0b080"], [10, 9, "#d8a070"]], 2);
    else if (id === "or") rock("#8a8a94", "#5a5a64", [[5, 5, "#ffd24a"], [9, 6, "#ffe680"], [6, 9, "#e8b830"], [10, 9, "#ffd24a"]], 2);
    else if (id === "diamant") rock("#8a8a94", "#5a5a64", [[5, 5, "#6af0ff"], [9, 6, "#b8fbff"], [6, 9, "#3ac8e0"], [10, 9, "#6af0ff"]], 2);
    else if (id === "yoleyolite") { rock("#5a4a6a", "#3a2a4a", [[5, 5, "#ff6ac8"], [9, 6, "#7affea"], [6, 9, "#7affea"], [10, 9, "#ff6ac8"]], 2); R(7, 7, 2, 2, "#fff"); }
    else if (id === "sucre") { R(3, 7, 5, 5, "#fff"); R(3, 7, 5, 1, "#ffc8e0"); R(8, 5, 5, 5, "#ffe0ee"); R(8, 5, 5, 1, "#fff"); R(5, 11, 4, 3, "#ffc8e0"); R(3, 11, 1, 1, "#d8d0e0"); }
    else if (id === "lampe") { R(6, 2, 4, 2, "#5a5a64"); R(5, 4, 6, 1, "#5a5a64"); R(4, 5, 8, 8, "#3a3a44"); R(5, 6, 6, 6, "#ffe9a8"); R(6, 7, 4, 4, "#ffd24a"); R(7, 8, 2, 2, "#fff6c8"); R(4, 6, 1, 6, "#6a6a74"); R(11, 6, 1, 6, "#6a6a74"); R(4, 13, 8, 2, "#3a3a44"); }
    else if (RES[id] && RES[id].seed) { R(3, 5, 10, 9, "#2b1d14"); R(4, 6, 8, 7, "#c9a060"); R(4, 6, 8, 1, "#e8dcb8"); R(5, 3, 6, 3, "#2b1d14"); R(6, 4, 4, 1, "#c9a060"); R(6, 9, 4, 3, RES[id].col); R(7, 10, 2, 1, "#fff"); }
    else if (RES[id] && RES[id].crop) { var cc = RES[id].col, k = RES[id].crop;
      if (k === "carotte") { R(6, 3, 4, 2, "#3a8a3a"); R(5, 5, 6, 3, cc); R(6, 8, 4, 3, cc); R(7, 11, 2, 3, cc); R(6, 5, 1, 1, "#ffb060"); }
      else if (k === "ble") { for (var q = 0; q < 3; q++) { R(4 + q * 3, 2, 2, 9, "#e8c040"); R(4 + q * 3, 2, 2, 2, "#fff0a0"); R(5 + q * 3, 11, 1, 3, "#8a6a20"); } }
      else if (k === "tomate") { R(4, 5, 8, 8, "#2b1d14"); R(5, 4, 6, 10, "#2b1d14"); R(5, 5, 6, 8, cc); R(4, 6, 8, 6, cc); R(6, 6, 2, 2, "#ff8a7a"); R(6, 3, 4, 2, "#3a8a3a"); }
      else if (k === "fraise") { R(5, 5, 6, 8, "#2b1d14"); R(4, 6, 8, 5, "#2b1d14"); R(6, 13, 4, 1, "#2b1d14"); R(5, 6, 6, 6, cc); R(6, 12, 4, 1, cc); R(6, 7, 1, 1, "#ffe080"); R(9, 9, 1, 1, "#ffe080"); R(6, 3, 4, 3, "#3a8a3a"); }
      else if (k === "citrouille") { R(2, 5, 12, 9, "#2b1d14"); R(3, 6, 10, 7, cc); R(5, 6, 1, 7, "#c06a10"); R(8, 6, 1, 7, "#c06a10"); R(10, 6, 1, 7, "#c06a10"); R(7, 3, 2, 3, "#3a8a3a"); }
      else { R(4, 6, 8, 7, "#2b1d14"); R(5, 5, 6, 9, "#2b1d14"); R(5, 6, 6, 7, cc); R(6, 7, 2, 2, "#c898f0"); R(7, 4, 2, 2, "#3a8a3a"); R(7, 8, 2, 1, "#fff8"); } }
    else if (TOOLS[id]) {
      var T = TOOLS[id], hc = HC[T.tier];
      for (var i = 0; i < 11; i++) R(3 + i, 13 - i, 2, 2, i % 3 ? "#8a5a31" : "#6b4423");   /* manche en diagonale */
      if (T.kind === "pick") { R(2, 2, 9, 2, hc); R(2, 4, 2, 3, hc); R(9, 4, 2, 3, hc); R(3, 2, 7, 1, "#ffffff55"); R(1, 5, 2, 2, hc); R(11, 5, 2, 2, hc); }
      else { R(8, 1, 6, 6, hc); R(7, 3, 2, 4, hc); R(10, 1, 4, 1, "#ffffff66"); R(12, 3, 2, 4, "#00000030"); }
    }
    return (iconCache[id] = c.toDataURL());
  }
  /* ---------- etat ---------- */
  var S = null, destroy = false, subs = [];
  try { destroy = sessionStorage.getItem("yyInvMode") === "1"; } catch (e) {}
  function fresh() { var a = []; for (var i = 0; i < SLOTS; i++) a.push(null); return a; }
  function load() {
    var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    S = { s: fresh() };
    if (o && Array.isArray(o.s)) for (var i = 0; i < SLOTS; i++) { var x = o.s[i]; if (x && def(x.id) && x.n > 0) S.s[i] = { id: x.id, n: Math.min(maxStack(x.id), x.n | 0) }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ s: S.s })); } catch (e) {} }
  function fire(type) { try { window.dispatchEvent(new CustomEvent("yyinv", { detail: { type: type, destroy: destroy } })); } catch (e) {} subs.forEach(function (f) { try { f(type); } catch (e) {} }); }
  function room(id) { var r = 0, ms = maxStack(id); S.s.forEach(function (x) { if (!x) r += ms; else if (x.id === id) r += ms - x.n; }); return r; }
  function add(id, n) {
    if (!def(id)) return n; if (!S) load(); n = n | 0; var ms = maxStack(id), i, x;
    for (i = 0; i < SLOTS && n > 0; i++) { x = S.s[i]; if (x && x.id === id && x.n < ms) { var k = Math.min(ms - x.n, n); x.n += k; n -= k; } }
    for (i = 0; i < SLOTS && n > 0; i++) { if (!S.s[i]) { var k2 = Math.min(ms, n); S.s[i] = { id: id, n: k2 }; n -= k2; } }
    save(); fire("change"); return n;
  }
  function count(id) { if (!S) load(); var c = 0; S.s.forEach(function (x) { if (x && x.id === id) c += x.n; }); return c; }
  function remove(id, n) {
    if (!S) load(); var left = n | 0, i, x;
    for (i = SLOTS - 1; i >= 0 && left > 0; i--) { x = S.s[i]; if (x && x.id === id) { var k = Math.min(x.n, left); x.n -= k; left -= k; if (x.n <= 0) S.s[i] = null; } }
    save(); fire("change"); return (n | 0) - left;
  }
  function tier(kind) { if (!S) load(); var m = 0; S.s.forEach(function (x) { if (x && TOOLS[x.id] && TOOLS[x.id].kind === kind && TOOLS[x.id].tier > m) m = TOOLS[x.id].tier; }); return m; }
  /* ---------- sons + messages ---------- */
  var AC = null;
  function beep(f, ms, type, v, to) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); var t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + ms / 1000); g.gain.setValueAtTime(v || .04, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + ms / 1000); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + ms / 1000 + .02); } catch (e) {} }
  /* ---------- interface ---------- */
  var host = null, sh = null, openOn = false, sel = -1, shopOn = false, shopTab = "buy";
  var CSS = ":host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}button{font-family:'Courier New',Courier,monospace;cursor:pointer;touch-action:manipulation}" +
    "#bg,#sbg,#cbg{position:fixed;inset:0;z-index:2147483647;background:rgba(20,14,10,.74);display:none;align-items:center;justify-content:center;padding:12px;font-family:'Courier New',Courier,monospace;color:#2b1d14;-webkit-tap-highlight-color:transparent}#bg.on,#sbg.on,#cbg.on{display:flex}.wide{width:min(760px,100%)}.cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media (max-width:640px){.cols{grid-template-columns:1fr}}.cl{font-size:12px;margin-bottom:6px}.cg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#cch{max-height:46vh;overflow:auto;padding:2px}.cg .sl{border-width:2px}" +
    ".box{width:min(520px,100%);max-height:100%;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111;padding:14px}" +
    ".hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}h2{margin:0;font-size:18px;letter-spacing:.08em;text-transform:uppercase}" +
    ".x{font:700 14px 'Courier New',monospace;padding:4px 10px;background:#f4efe3;border:3px solid #111;box-shadow:2px 2px 0 #111;color:#2b1d14}" +
    "#grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.sl{position:relative;aspect-ratio:1;background:#e2d8c0;border:3px solid #111;box-shadow:inset 2px 2px 0 #c9bd9f,inset -2px -2px 0 #fff8;padding:0;display:flex;align-items:center;justify-content:center}.sl.sel{outline:4px solid #ffd34d;outline-offset:1px}.sl img{width:62%;height:62%;image-rendering:pixelated}" +
    ".sl b{position:absolute;right:3px;bottom:1px;font:700 13px 'Courier New',monospace;color:#fff;text-shadow:1px 1px 0 #000,-1px 1px 0 #000,1px -1px 0 #000,-1px -1px 0 #000}" +
    "#info{min-height:2.8em;margin:10px 0 6px;font-size:13px;line-height:1.4}" +
    ".row{display:flex;gap:8px;flex-wrap:wrap}.bt{font:700 13px 'Courier New',monospace;letter-spacing:.04em;padding:10px 12px;background:#f4efe3;color:#2b1d14;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,3px 3px 0 #111;flex:1 1 auto}.bt:active{transform:translate(2px,2px)}.bt:disabled{opacity:.5;cursor:default}" +
    "#mode{width:100%;margin-top:8px}#mode.on{background:#d9362b;color:#fff;border-color:#111}" +
    ".tabs{display:flex;gap:6px;margin:6px 0}.tabs button{flex:1}.tabs button.on{background:#ffd34d}" +
    ".of{display:flex;align-items:center;gap:10px;border:3px solid #111;background:#fffaf0;box-shadow:3px 3px 0 #111;padding:6px 8px;margin:8px 3px;font-size:13px}.of img{width:34px;height:34px;image-rendering:pixelated;flex:none}.of .n{flex:1;min-width:0}.of small{display:block;color:#6a5a3a}.of button{padding:7px 9px;flex:none}" +
    "#pill{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483646;display:none;padding:7px 12px;background:#d9362b;color:#fff;border:3px solid #111;box-shadow:3px 3px 0 #111;font:700 12px 'Courier New',monospace;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap}#pill.on{display:block}" +
    "#tt{position:fixed;left:50%;bottom:calc(60px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483646;max-width:92vw;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none}" +
    ".t{padding:7px 12px;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;font:700 13px 'Courier New',monospace;color:#2b1d14;animation:in .2s ease-out}@keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}";
  function build() {
    if (host) return;
    host = D.createElement("div"); host.id = "yyInvHost"; sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + CSS + "</style><div id='bg'><div class='box'><div class='hd'><h2>Inventaire</h2><button class='x' id='ix'>✕</button></div><div id='grid'></div><div id='info'></div><div class='row'><button class='bt' id='drop'>Jeter la pile</button></div><button class='bt' id='mode'></button><button class='bt' id='gomine' style='width:100%;margin-top:8px' hidden>⛏ Aller à la mine</button></div></div>" +
      "<div id='sbg'><div class='box'><div class='hd'><h2>Outils de Gertrude</h2><button class='x' id='sx'>✕</button></div><div id='bal' style='text-align:center;font-weight:700;margin-bottom:4px'></div><div class='tabs'><button class='bt on' id='tb'>Acheter</button><button class='bt' id='ts'>Vendre</button></div><div id='slist'></div><p id='smsg' style='min-height:1.4em;text-align:center;font-weight:700;color:#1f6a35;margin:6px 0 0'></p></div></div>" +
      "<div id='cbg'><div class='box wide'><div class='hd'><h2>Coffre</h2><button class='x' id='cx'>✕</button></div><div class='cols'><div><div class='cl'>Mon inventaire (touche une pile : elle va dans le coffre)</div><div id='cinv' class='cg'></div></div><div><div class='cl'>Coffre (touche une pile : elle revient)</div><div id='cch' class='cg'></div></div></div><div class='row' style='margin-top:10px'><button class='bt' id='cdep'>Tout déposer (vider l'inventaire)</button><button class='bt' id='ctak'>Tout reprendre</button></div><p id='cmsg' style='min-height:1.4em;text-align:center;font-weight:700;margin:6px 0 0'></p></div></div><div id='pill'>⛏ Mode destruction : activé (appuie pour couper)</div><div id='tt'></div>";
    D.documentElement.appendChild(host);
    var $ = function (i) { return sh.getElementById(i); };
    $("ix").onclick = close; $("bg").addEventListener("pointerdown", function (e) { if (e.target === $("bg")) close(); });
    $("sx").onclick = closeShop; $("cx").onclick = closeChest; $("cbg").addEventListener("pointerdown", function (e) { if (e.target === $("cbg")) closeChest(); }); $("cdep").onclick = function () { depositAll(); }; $("ctak").onclick = function () { takeAll(); }; $("sbg").addEventListener("pointerdown", function (e) { if (e.target === $("sbg")) closeShop(); });
    $("mode").onclick = function () { setMode(!destroy); paint(); }; $("gomine").onclick = function () { close(); try { if (window.__closeMine) window.__closeMine(); window.__openMine(); } catch (e) { alert("La mine n'a pas pu s'ouvrir : " + (e && e.message ? e.message : e)); } };
    $("pill").onclick = function () { setMode(false); paint(); };
    $("drop").onclick = function () { if (sel >= 0 && S.s[sel]) { var x = S.s[sel]; S.s[sel] = null; sel = -1; save(); fire("change"); toast("Jeté : " + x.n + " × " + def(x.id).n); paint(); } };
    $("tb").onclick = function () { shopTab = "buy"; drawShop(); }; $("ts").onclick = function () { shopTab = "sell"; drawShop(); };
    ["keydown", "keyup", "keypress", "wheel", "touchstart"].forEach(function (ev) { host.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    host.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (chestOn) closeChest(); else if (shopOn) closeShop(); else close(); } });
    $("pill").classList.toggle("on", destroy);
  }
  function setMode(v) { destroy = !!v; try { sessionStorage.setItem("yyInvMode", destroy ? "1" : "0"); } catch (e) {} build(); sh.getElementById("pill").classList.toggle("on", destroy); fire("mode"); beep(destroy ? 520 : 320, 90, "square", .04); }
  function infoText(x) {
    if (!x) return "Case vide. Touche une pile pour la sélectionner, puis une autre case pour échanger ou fusionner.";
    var d = def(x.id), tl = TOOLS[x.id];
    if (tl) return d.n + " — " + (tl.kind === "axe" ? "coupe le bois (arbres)" : "mine la pierre et les minerais") + ". Niveau " + tl.tier + (tl.kind === "pick" ? (tl.tier >= 4 ? " : peut miner la yoleyolite" : tl.tier >= 3 ? " : fer, or, diamant" : tl.tier >= 2 ? " : fer" : " : pierre, charbon, sucre") : "") + ".";
    return d.n + " × " + x.n + " (pile de " + STACK + " au maximum). Vaut " + d.sell + " GC l'unité au magasin d'outils.";
  }
  function paint() {
    if (!host) return; var $ = function (i) { return sh.getElementById(i); }, g = $("grid"); g.innerHTML = "";
    for (var i = 0; i < SLOTS; i++) (function (i) {
      var x = S.s[i], b = D.createElement("button"); b.className = "sl" + (i === sel ? " sel" : ""); b.type = "button"; b.setAttribute("aria-label", x ? def(x.id).n + " ×" + x.n : "Case vide");
      if (x) { b.innerHTML = "<img src='" + icon(x.id) + "' alt=''>" + (x.n > 1 ? "<b>" + x.n + "</b>" : ""); }
      b.onclick = function () {
        if (sel < 0) { if (x) sel = i; }
        else if (sel === i) sel = -1;
        else { var a = S.s[sel], c = S.s[i]; if (a && c && a.id === c.id && !TOOLS[a.id]) { var k = Math.min(STACK - c.n, a.n); c.n += k; a.n -= k; if (a.n <= 0) S.s[sel] = null; } else { S.s[sel] = c; S.s[i] = a; } sel = -1; save(); fire("change"); }
        beep(440, 40, "square", .02); paint();
      };
      g.appendChild(b);
    })(i);
    $("info").textContent = infoText(sel >= 0 ? S.s[sel] : null); $("drop").disabled = !(sel >= 0 && S.s[sel]);
    $("gomine").hidden = !window.__openMine;
    var m = $("mode"); m.textContent = destroy ? "⛏ Mode destruction de l'environnement : ACTIVÉ" : "⛏ Mode destruction de l'environnement : désactivé"; m.className = "bt" + (destroy ? " on" : ""); m.id = "mode";
  }
  function open() { if (!S) load(); build(); sel = -1; paint(); sh.getElementById("bg").classList.add("on"); openOn = true; try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {} beep(660, 70, "square", .03); fire("open"); }
  function close() { if (!host) return; sh.getElementById("bg").classList.remove("on"); openOn = false; sh.getElementById("sbg").classList.remove("on"); shopOn = false; sh.getElementById("cbg").classList.remove("on"); chestOn = false; fire("close"); }
  function toggle() { if (openOn) close(); else open(); }
  var tq = 0;
  function toast(txt) { if (!txt) return; build(); var c = sh.getElementById("tt"), e = D.createElement("div"); e.className = "t"; e.textContent = txt; c.appendChild(e); while (c.children.length > 3) c.removeChild(c.firstChild); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 2600); }
  /* ---------- recolte : un noeud = { hp, max, need:"axe"|"pick", tier, name, drops:[[id,min,max,prob]] } ---------- */
  function hitNode(node) {
    if (!S) load();
    if (!destroy) { toast("Active le mode destruction de l'environnement dans l'inventaire (touche E)."); return { ok: false, reason: "mode" }; }
    var tl = tier(node.need);
    if (!tl) { toast(node.need === "axe" ? "Il te faut une hache (Grand Marché → Outils de Gertrude)." : "Il te faut une pioche (Grand Marché → Outils de Gertrude)."); return { ok: false, reason: "tool" }; }
    if (tl < (node.tier || 1)) { toast("Ton outil est trop faible pour : " + node.name + " (niveau " + node.tier + " requis)."); beep(120, 160, "sawtooth", .05); return { ok: false, reason: "tier" }; }
    if (node.hp == null) node.hp = node.max || 3;
    var dmg = POWER[tl] || 1, drops = null;
    if (node.hp - dmg <= 0) {   /* coup final : on verifie la place avant */
      drops = []; (node.drops || []).forEach(function (d) { if (Math.random() < (d[3] == null ? 1 : d[3])) drops.push([d[0], d[1] + Math.floor(Math.random() * (d[2] - d[1] + 1))]); });
      var need = {}; drops.forEach(function (d) { need[d[0]] = (need[d[0]] || 0) + d[1]; });
      for (var k in need) if (room(k) < need[k]) { toast("Inventaire plein !"); beep(110, 200, "sawtooth", .05); return { ok: false, reason: "full" }; }
    }
    node.hp -= dmg; beep(node.need === "axe" ? 200 : 300, 60, "square", .05, 120);
    if (node.hp > 0) return { ok: true, done: false, hp: node.hp };
    drops.forEach(function (d) { add(d[0], d[1]); }); toast(drops.length ? drops.map(function (d) { return "+" + d[1] + " " + def(d[0]).n; }).join(" · ") : node.name + " : rien de utile…"); beep(740, 120, "triangle", .05);
    return { ok: true, done: true, drops: drops };
  }
  /* ---------- magasin d'outils ---------- */
  function wallet() { var o = null; try { o = JSON.parse(localStorage.getItem("yyGertrudeCoin")); } catch (e) {} return { gc: o && o.gc > 0 ? Math.floor(o.gc) : 0, yole: o && o.yole > 0 ? Math.floor(o.yole) : 0 }; }
  function setWallet(w) { try { localStorage.setItem("yyGertrudeCoin", JSON.stringify(w)); } catch (e) {} }
  function drawShop() {
    var $ = function (i) { return sh.getElementById(i); }, l = $("slist"); l.innerHTML = ""; var w = wallet(); $("bal").textContent = "🪙 " + w.gc.toLocaleString("fr-FR") + " Gertrudecoin(s)";
    $("tb").className = "bt" + (shopTab === "buy" ? " on" : ""); $("ts").className = "bt" + (shopTab === "sell" ? " on" : "");
    function msg(t) { $("smsg").textContent = t; }
    if (shopTab === "buy") {
      Object.keys(RES).filter(function (k) { return RES[k].buy; }).forEach(function (id) {
        var r = RES[id], cost = r.buy * 5, row = D.createElement("div"); row.className = "of";
        row.innerHTML = "<img src='" + icon(id) + "' alt=''><div class='n'><b>" + r.n + " ×5</b><small>Potager : pousse en quelques minutes d'arrosage</small></div>";
        var b = D.createElement("button"); b.className = "bt"; b.textContent = cost + " GC"; b.disabled = w.gc < cost;
        b.onclick = function () { var wl = wallet(); if (wl.gc < cost) { msg("Pas assez de Gertrudecoins."); return; } if (room(id) < 5) { msg("Inventaire plein : fais de la place."); return; } wl.gc -= cost; setWallet(wl); add(id, 5); msg(r.n + " ×5 acheté(es) !"); beep(880, 90, "triangle", .05); drawShop(); };
        row.appendChild(b); l.appendChild(row);
      });
      Object.keys(TOOLS).forEach(function (id) {
        var tl = TOOLS[id], have = count(id) > 0, row = D.createElement("div"); row.className = "of";
        var need = tl.kind === "axe" ? "Coupe le bois" : tl.tier >= 4 ? "Fer, or, diamant, yoleyolite" : tl.tier >= 3 ? "Fer, or, diamant" : tl.tier >= 2 ? "Pierre, charbon, sucre, fer" : "Pierre, charbon, sucre";
        row.innerHTML = "<img src='" + icon(id) + "' alt=''><div class='n'><b>" + tl.n + "</b><small>" + need + "</small></div>";
        var b = D.createElement("button"); b.className = "bt"; b.textContent = have ? "Possédé" : tl.price + " GC"; b.disabled = have || w.gc < tl.price;
        b.onclick = function () { var wl = wallet(); if (wl.gc < tl.price) { msg("Pas assez de Gertrudecoins."); return; } if (room(id) < 1) { msg("Inventaire plein : fais de la place."); return; } wl.gc -= tl.price; setWallet(wl); add(id, 1); msg(tl.n + " acheté(e) !"); beep(880, 90, "triangle", .05); drawShop(); };
        row.appendChild(b); l.appendChild(row);
      });
    } else {
      var any = false;
      Object.keys(RES).forEach(function (id) {
        var n = count(id); if (!n) return; any = true; var r = RES[id], row = D.createElement("div"); row.className = "of";
        row.innerHTML = "<img src='" + icon(id) + "' alt=''><div class='n'><b>" + r.n + " × " + n + "</b><small>" + r.sell + " GC l'unité · total " + (r.sell * n) + " GC</small></div>";
        var b = D.createElement("button"); b.className = "bt"; b.textContent = "Tout vendre";
        b.onclick = function () { var k = remove(id, n); var wl = wallet(); wl.gc += k * r.sell; setWallet(wl); msg("+" + (k * r.sell) + " Gertrudecoins"); beep(1040, 90, "triangle", .05); drawShop(); };
        row.appendChild(b); l.appendChild(row);
      });
      if (!any) { var p = D.createElement("p"); p.style.cssText = "text-align:center;font-size:13px"; p.textContent = "Tu n'as aucune ressource à vendre. Coupe du bois dans la forêt, mine dans la grotte (chemin de la mine) !"; l.appendChild(p); }
    }
  }
  function openShop() { if (!S) load(); build(); shopOn = true; shopTab = "buy"; sh.getElementById("smsg").textContent = ""; drawShop(); sh.getElementById("sbg").classList.add("on"); try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {} }
  function closeShop() { if (!host) return; shopOn = false; sh.getElementById("sbg").classList.remove("on"); }
  /* ---------- coffre de la maison : on y vide son inventaire (32 cases, partage entre les coffres) ---------- */
  var CKEY = "yyChest", CSL = 32, CH = null, chestOn = false;
  function loadC() { var o = null; try { o = JSON.parse(localStorage.getItem(CKEY)); } catch (e) {} CH = []; for (var i = 0; i < CSL; i++) { var x = o && o[i]; CH.push(x && def(x.id) && x.n > 0 ? { id: x.id, n: Math.min(maxStack(x.id), x.n | 0) } : null); } }
  function saveC() { try { localStorage.setItem(CKEY, JSON.stringify(CH)); } catch (e) {} }
  function putInto(arr, id, n) { var ms = maxStack(id), i, x, k; for (i = 0; i < arr.length && n > 0; i++) { x = arr[i]; if (x && x.id === id && x.n < ms) { k = Math.min(ms - x.n, n); x.n += k; n -= k; } } for (i = 0; i < arr.length && n > 0; i++) if (!arr[i]) { k = Math.min(ms, n); arr[i] = { id: id, n: k }; n -= k; } return n; }
  function chestMsg(t) { if (sh) sh.getElementById("cmsg").textContent = t; }
  function paintChest() {
    if (!host) return; var $ = function (i) { return sh.getElementById(i); };
    function grid(el, arr, onTap) { el.innerHTML = ""; arr.forEach(function (x, i) { var b = D.createElement("button"); b.type = "button"; b.className = "sl"; if (x) b.innerHTML = "<img src='" + icon(x.id) + "' alt=''>" + (x.n > 1 ? "<b>" + x.n + "</b>" : ""); b.title = x ? def(x.id).n + " × " + x.n : ""; b.onclick = function () { if (x) onTap(i); }; el.appendChild(b); }); }
    grid($("cinv"), S.s, function (i) { var x = S.s[i], left = putInto(CH, x.id, x.n); var moved = x.n - left; if (!moved) { chestMsg("Le coffre est plein."); return; } if (left) x.n = left; else S.s[i] = null; save(); saveC(); fire("change"); beep(520, 50, "square", .03); chestMsg(moved + " × " + def(x.id).n + " rangé(s)."); paintChest(); });
    grid($("cch"), CH, function (j) { var x = CH[j], left = add(x.id, x.n), moved = x.n - left; if (!moved) { chestMsg("Ton inventaire est plein."); return; } if (left) x.n = left; else CH[j] = null; saveC(); beep(620, 50, "square", .03); chestMsg(moved + " × " + def(x.id).n + " repris(es)."); paintChest(); });
  }
  function depositAll() { var n = 0, full = false; for (var i = 0; i < SLOTS; i++) { var x = S.s[i]; if (!x) continue; var left = putInto(CH, x.id, x.n); n += x.n - left; if (left) { x.n = left; full = true; } else S.s[i] = null; } save(); saveC(); fire("change"); chestMsg(n ? "Inventaire vidé dans le coffre (" + n + " objet" + (n > 1 ? "s" : "") + ")." + (full ? " Le coffre est plein, il reste des piles." : "") : (full ? "Le coffre est plein." : "Ton inventaire est déjà vide.")); beep(n ? 440 : 160, 90, "triangle", .04); paintChest(); }
  function takeAll() { var n = 0, full = false; for (var j = 0; j < CSL; j++) { var x = CH[j]; if (!x) continue; var left = add(x.id, x.n); n += x.n - left; if (left) { x.n = left; full = true; } else CH[j] = null; } saveC(); chestMsg(n ? n + " objet(s) repris." + (full ? " Ton inventaire est plein." : "") : (full ? "Ton inventaire est plein." : "Le coffre est vide.")); paintChest(); }
  function openChest() { if (!S) load(); loadC(); build(); close(); chestOn = true; chestMsg(""); paintChest(); sh.getElementById("cbg").classList.add("on"); try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {} beep(330, 90, "triangle", .04); }
  function closeChest() { if (!host) return; chestOn = false; sh.getElementById("cbg").classList.remove("on"); }
  /* ---------- commandes ---------- */
  function typing(e) { var t = e.target, tag = t && t.tagName ? t.tagName.toLowerCase() : ""; if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return true; var a = D.activeElement; if (a && /input|textarea/i.test(a.tagName)) return true; return false; }
  if (!window.__yyInvNoE) addEventListener("keydown", function (e) {
    if (e.key !== "e" && e.key !== "E") return; if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
    if (D.getElementById("yy-age-host")) return;
    if (window.__yyHome && window.__yyHome.isOpen && window.__yyHome.isOpen()) return;   /* dans la maison, E = mode edition */
    toggle();
  });
  /* telephone : 5 appuis en moins de 0,75 s (evite les ouvertures involontaires) */
  var taps = [];
  addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "touch") return; if (D.getElementById("yy-age-host")) return;
    var path = e.composedPath ? e.composedPath() : []; for (var i = 0; i < path.length; i++) { var id = path[i] && path[i].id; if (id === "yyInvHost" || id === "poe-duel-host" || id === "yy-mine-host" || id === "cookie-factory-host" || id === "cailloux-host") return; }
    var n = Date.now(); taps.push(n); taps = taps.filter(function (x) { return n - x <= 750; });
    if (taps.length >= 5) { taps = []; toggle(); }
  }, true);
  /* magasin du Grand Marche (shop n°7) */
  var shops = window.__marcheShops = window.__marcheShops || [];
  shops[6] = { name: "Outils de Gertrude", note: "haches · pioches · revente", onClick: function () { openShop(); } };
  window.YYInv = { toggle: toggle, open: open, close: close, add: add, remove: remove, count: count, tier: tier, destroyMode: function () { return destroy; }, setMode: setMode, hitNode: hitNode, toast: toast, openShop: openShop, openChest: openChest, isOpen: function () { return openOn || shopOn || chestOn; }, icon: icon, RES: RES, TOOLS: TOOLS, onChange: function (f) { subs.push(f); }, room: function (id) { if (!S) load(); return room(id); } };
})();
