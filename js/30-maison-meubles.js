/* =====================================================================
   MAISON AMENAGEABLE (3D PS1) + MAGASIN DE MEUBLES (2e boutique du Grand Marche)
   - Articleland : clic sur "Maison"  -> window.__yyHome.open()
   - Grand Marche : boutique n°2      -> window.__yyHome.openShop()
   - Monnaie : Gertrudecoins (localStorage["yyGertrudeCoin"], voir le bureau de change)
   - Sauvegarde : localStorage["yyMaison"]
   Three.js r128 est charge a la demande (comme dans Yoleyole_3D_foret).
   ===================================================================== */
(function () {
  "use strict";
  var KEY = "yyMaison", COIN = "yyGertrudeCoin", R = 5, WH = 3.2, THREE_SRC = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";

  /* ---------------- catalogue ---------------- */
  var CATS = [["sieges", "Sièges"], ["tables", "Tables"], ["lits", "Lits"], ["rangement", "Rangements"], ["cuisine", "Cuisine"], ["deco", "Déco"], ["lumiere", "Lumières"], ["custom", "Sur mesure"], ["sols", "Sols"], ["murs", "Murs"]];
  var ITEMS = [], BY = {};
  function it(id, name, em, cat, price, w, d, o, b) { var x = { id: id, name: name, em: em, cat: cat, price: price, w: w, d: d, top: 0 }; for (var k in o) x[k] = o[k]; x.b = b; ITEMS.push(x); BY[id] = x; }
  var FLOORS = [
    ["parquet", "Parquet", 0, "#b98a4e"], ["damier", "Damier noir & blanc", 8, "#e8e0cc"], ["pierre", "Dalles de pierre", 10, "#8a8a94"], ["mousse", "Moquette verte", 12, "#3f8f4a"],
    ["violet", "Moquette violette", 12, "#6a3a98"], ["carreaux", "Carreaux bleus", 14, "#3a8ac8"], ["gazon", "Gazon d'intérieur", 6, "#4a9a3a"]
  ];
  var WALLS = [
    ["creme", "Crème", 0, "#e8dcb8"], ["bleu", "Bleu ciel", 6, "#7fb2e0"], ["rose", "Rose bonbon", 6, "#f0a0c0"], ["menthe", "Menthe", 6, "#9adcb0"],
    ["canari", "Jaune canari", 6, "#f2d84a"], ["nuit", "Violet nuit", 8, "#4a3a7a"], ["brique", "Briques", 10, "#b0553a"], ["bois", "Lambris sombre", 10, "#6a4527"]
  ];
  FLOORS.forEach(function (f) { it("f_" + f[0], f[1], "🟫", "sols", f[2], 0, 0, { decor: "floor", key: f[0], col: f[3] }, null); });
  WALLS.forEach(function (f) { it("w_" + f[0], f[1], "🧱", "murs", f[2], 0, 0, { decor: "wall", key: f[0], col: f[3] }, null); });

  /* constructeurs (assignes plus bas quand THREE existe) : B[id](g, h) */
  var B = {};
  function def(id, name, em, cat, price, w, d, o) { it(id, name, em, cat, price, w, d, o || {}, function (g, h) { B[id](g, h); }); }
  def("chaise", "Chaise en bois", "🪑", "sieges", 4, .5, .5);
  def("tabouret", "Tabouret", "🪵", "sieges", 3, .4, .4);
  def("pouf", "Pouf violet", "🟣", "sieges", 6, .6, .6);
  def("banc", "Banc de taverne", "🛋️", "sieges", 8, 1.5, .45);
  def("fauteuil", "Fauteuil rouge", "💺", "sieges", 14, .9, .85);
  def("canape", "Canapé bleu", "🛋️", "sieges", 30, 2, .9);
  def("trone", "Trône doré", "👑", "sieges", 120, .9, .9);
  def("table_basse", "Table basse", "🟤", "tables", 8, 1, .6, { top: .4 });
  def("chevet", "Table de chevet", "🗄️", "tables", 6, .45, .4, { top: .5 });
  def("table_ronde", "Table ronde", "⭕", "tables", 12, 1, 1, { top: .7 });
  def("bureau", "Bureau", "🖥️", "tables", 14, 1.4, .7, { top: .77 });
  def("table_manger", "Table à manger", "🍽️", "tables", 16, 1.6, .9, { top: .77 });
  def("lit_simple", "Lit simple", "🛏️", "lits", 20, 1, 2, { top: .5 });
  def("lit_double", "Lit double royal", "🛏️", "lits", 45, 1.7, 2, { top: .5 });
  def("hamac", "Hamac", "🌴", "lits", 12, 2, .8);
  def("tonneau", "Tonneau", "🛢️", "rangement", 6, .7, .7, { top: .8 });
  def("coffre", "Coffre au trésor", "🧰", "rangement", 12, .9, .5, { top: .5 });
  def("etagere", "Étagère", "📚", "rangement", 10, 1, .3);
  def("commode", "Commode", "🗃️", "rangement", 18, 1.1, .5, { top: .8 });
  def("armoire", "Armoire", "🚪", "rangement", 22, 1.2, .6);
  def("bibliotheque", "Bibliothèque", "📖", "rangement", 24, 1.4, .35);
  def("cuisiniere", "Cuisinière à bois", "🔥", "cuisine", 20, .8, .7, { top: .9 });
  def("frigo", "Frigo", "🧊", "cuisine", 26, .7, .7);
  def("cheminee", "Cheminée", "🏠", "cuisine", 35, 1.6, .6, { lamp: ["#ff9a3a", 1.2, 9, .5] });
  def("canard", "Canard en plastique", "🦆", "deco", 3, .3, .3, { small: 1 });
  def("plante", "Plante en pot", "🪴", "deco", 5, .4, .4, { small: 1 });
  def("globe", "Globe terrestre", "🌍", "deco", 18, .4, .4, { small: 1 });
  def("tele", "Télé cathodique", "📺", "deco", 30, .8, .6, { small: 1 });
  def("tapis_rond", "Tapis rond", "🔴", "deco", 9, 2, 2, { flat: 1 });
  def("tapis_rouge", "Tapis oriental", "🟥", "deco", 9, 2.4, 1.5, { flat: 1 });
  def("grande_plante", "Grande plante", "🌿", "deco", 12, .6, .6);
  def("tableau", "Tableau « Canard »", "🖼️", "deco", 10, .9, .06, { wall: 1, wy: 1.8 });
  def("horloge", "Horloge murale", "🕰️", "deco", 15, .5, .08, { wall: 1, wy: 2.2 });
  def("miroir", "Miroir doré", "🪞", "deco", 16, .7, .06, { wall: 1, wy: 1.6 });
  def("aquarium", "Aquarium", "🐠", "deco", 40, 1, .5);
  def("statue", "Statue de Gertrude", "🦆", "deco", 60, .6, .6);
  def("jukebox", "Jukebox", "🎵", "deco", 50, .8, .55);
  def("piano", "Piano", "🎹", "deco", 80, 1.5, .7);
  def("cristal", "Cristal flottant", "🔮", "deco", 70, .5, .5, { spin: 1, lamp: ["#ff5ae0", 1, 7, 1] });
  def("bougeoir", "Bougeoir", "🕯️", "lumiere", 4, .2, .2, { small: 1, lamp: ["#ffcf70", .6, 5, .3] });
  def("lanterne", "Lanterne", "🏮", "lumiere", 7, .25, .25, { small: 1, lamp: ["#ffb347", .9, 6, .2] });
  def("lampe_table", "Lampe de table", "💡", "lumiere", 8, .3, .3, { small: 1, lamp: ["#ffe9a8", .9, 7, .5] });
  def("lampadaire", "Lampadaire", "💡", "lumiere", 12, .4, .4, { lamp: ["#ffe9a8", 1.1, 9, 1.8] });
  def("chandelier", "Chandelier", "🕯️", "lumiere", 16, .9, .9, { ceil: 1, lamp: ["#ffcf70", 1.1, 10, -.6] });

  /* ---------------- jardin : catalogue partage (shared/jardin.js) ---------------- */
  var YYJ = window.YYJardin || { CATS: [], ITEMS: [], GD: 9, attach: function () {} }, GD = YYJ.GD;
  YYJ.ITEMS.forEach(function (x) { it(x.id, x.name, x.em, x.cat, x.price, x.w, x.d, x.o, function (g, h) { B[x.id](g, h); }); });
  function catName(c) { var r = c, all = CATS.concat(YYJ.CATS, YYJ.CATS_B || []); all.forEach(function (q) { if (q[0] === c) r = q[1]; }); return r; }

  [["chaise", .45], ["tabouret", .45], ["pouf", .4], ["banc", .45], ["fauteuil", .45], ["canape", .45], ["trone", .5], ["lit_simple", .5], ["lit_double", .5], ["hamac", .4]].forEach(function (s) { if (BY[s[0]]) BY[s[0]].seat = s[1]; });
  YYJ.ITEMS.forEach(function (x) { if (x.o.seat && BY[x.id]) BY[x.id].seat = x.o.seat; });
  /* ---- meubles sur mesure (crees dans l'atelier 3D) ---- */
  var CUSTOM_KEY = "yyCustom";
  function customs() { try { var a = JSON.parse(localStorage.getItem(CUSTOM_KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function regCustom(c) {
    if (!c || !c.id || BY[c.id] || !Array.isArray(c.vox)) return;
    it(c.id, c.name || "Meuble sur mesure", "🛠️", "custom", c.price | 0, Math.max(.3, (c.sx | 0) / 10), Math.max(.3, (c.sz | 0) / 10), { custom: 1 }, function (g) { if (window.YYAtelier && window.THREE) g.add(YYAtelier.mesh(window.THREE, c, .1)); });
  }
  customs().forEach(regCustom);
  if (BY.jukebox) BY.jukebox.juke = 1; if (BY.coffre) BY.coffre.chest = 1;

  /* ---------------- sauvegarde ---------------- */
  function loadH(raw, visit) {
    var o = null; if (raw) o = raw; else try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    var H = { v: 2, floor: "parquet", wall: "creme", owned: { chaise: 1, tabouret: 1 }, decor: { f_parquet: 1, w_creme: 1 }, placed: [], ext: 0, floor2: false, stair: YYJ.stairCfg(null) };
    if (visit) ITEMS.forEach(function (x) { if (x.decor) H.decor[x.id] = 1; });
    if (o && typeof o === "object") {
      H.ext = Math.max(0, Math.min(5, Math.floor(o.ext) || 0)); H.floor2 = !!o.floor2; H.stair = YYJ.stairCfg(o.stair);
      if (o.owned && typeof o.owned === "object") { H.owned = {}; for (var k in o.owned) if (BY[k] && !BY[k].decor && o.owned[k] > 0) H.owned[k] = Math.floor(o.owned[k]); }
      if (o.decor && typeof o.decor === "object") { for (var j in o.decor) if (BY[j] && BY[j].decor) H.decor[j] = 1; }
      if (BY["f_" + o.floor] && H.decor["f_" + o.floor]) H.floor = o.floor;
      if (BY["w_" + o.wall] && H.decor["w_" + o.wall]) H.wall = o.wall;
      if (Array.isArray(o.placed)) o.placed.forEach(function (p) { if (p && BY[p.id] && !BY[p.id].decor && isFinite(p.x) && isFinite(p.z)) H.placed.push({ id: p.id, x: +p.x, z: +p.z, r: ((Math.floor(p.r) || 0) % 4 + 4) % 4, l: (H.floor2 && p.l === 1 && !BY[p.id].garden) ? 1 : 0 }); });
    }
    if (visit) { H.owned = {}; H.placed.forEach(function (p) { H.owned[p.id] = (H.owned[p.id] || 0) + 1; }); }
    /* auto-reparation : un meuble place mais absent du compteur « owned » (vieux sauvegarde, meuble offert ou ajoute apres coup)
       etait supprime au chargement ; il est desormais conserve et reinscrit dans le compteur (billard, ping-pong, etc.) */
    var seen = {};
    H.placed = H.placed.filter(function (p) {
      seen[p.id] = (seen[p.id] || 0) + 1;
      if (seen[p.id] > (H.owned[p.id] || 0)) H.owned[p.id] = seen[p.id];
      return true;
    });
    return H;
  }
  function saveH(H) { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch (e) {} }
  function coinR() { var o = null; try { o = JSON.parse(localStorage.getItem(COIN)); } catch (e) {} return { gc: o && o.gc > 0 ? Math.floor(o.gc) : 0, yole: o && o.yole > 0 ? Math.floor(o.yole) : 0 }; }
  function coinW(w) { try { localStorage.setItem(COIN, JSON.stringify(w)); } catch (e) {} }
  function nf(n) { return Math.floor(n).toLocaleString("fr-FR"); }

  /* ---------------- interface commune ---------------- */
  var UICSS = ":host{all:initial}*{box-sizing:border-box}#bg{position:fixed;inset:0;z-index:2147483647;font-family:'Courier New',Courier,monospace;color:#2b1d14;touch-action:none}" +
    "button{font:700 13px/1.2 'Courier New',Courier,monospace;letter-spacing:1px;text-transform:uppercase;background:#f4efe3;color:#2b1d14;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111;padding:9px 12px;cursor:pointer}button:hover{background:#fffaf0}button:active{transform:translate(3px,3px);box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,1px 1px 0 #111}button:disabled{opacity:.45;cursor:default}button.go,button.on{background:#ffd84a}" +
    ".pan{background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111}.top{position:absolute;left:0;right:0;top:0;padding:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;pointer-events:none}.top>*{pointer-events:auto}" +
    ".badge{background:#ffd84a;color:#2b1d14;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:6px 10px;font-size:14px;font-weight:700}.bar{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;padding:10px;display:none;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:96vw}" +
    ".drawer{position:absolute;right:8px;top:62px;bottom:12px;width:min(310px,86vw);padding:12px;overflow:auto;display:none}.drawer h3{margin:0 0 8px;font-size:15px;color:#2b1d14;letter-spacing:.08em;text-transform:uppercase}" +
    ".row{display:flex;align-items:center;gap:8px;padding:6px;border-bottom:2px solid #c9c1b2;cursor:pointer}.row:hover{background:#fffaf0}.row .e{font-size:22px;width:30px;text-align:center}.row .n{flex:1;font-size:13px}.row .c{color:#8a4a10;font-size:13px;font-weight:700}" +
    ".joy{position:absolute;left:18px;bottom:26px;width:110px;height:110px;border-radius:50%;border:4px solid #111;background:rgba(244,239,227,.5);display:none;touch-action:none}.joy i{position:absolute;left:35px;top:35px;width:40px;height:40px;border-radius:50%;background:#ffd84a;border:3px solid #111}.hint{position:absolute;left:8px;bottom:12px;font-size:12px;opacity:.95;text-shadow:1px 1px 0 #000;max-width:46vw;pointer-events:none;color:#fff}" +
    "#msg{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#f4efe3;color:#2b1d14;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,5px 5px 0 #111;padding:8px 14px;display:none;font-size:14px;text-align:center;font-weight:700;max-width:92vw}" +
    "#pr{position:absolute;left:50%;bottom:20%;transform:translateX(-50%);display:none;padding:9px 14px;font-size:14px;font-weight:700;cursor:pointer;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,5px 5px 0 #111;color:#2b1d14;z-index:3}" +
    "canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none;display:block}" +
    ".shop{position:absolute;inset:0;background:rgba(20,14,10,.72);display:flex;align-items:center;justify-content:center;padding:10px}.sbox{width:min(760px,100%);max-height:100%;display:flex;flex-direction:column;padding:14px}.sbox h2{margin:0 0 8px;text-align:center;font-size:20px;letter-spacing:.1em;text-transform:uppercase}" +
    ".tabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.tabs button{padding:6px 9px;font-size:12px}.grid{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:6px}" +
    ".card{background:#fffaf0;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:8px;text-align:center;font-size:12px;display:flex;flex-direction:column;gap:4px}.card .e{font-size:30px}.card .p{color:#8a4a10;font-size:14px;font-weight:700}.card small{opacity:.7}.sw{display:inline-block;width:100%;height:18px;border:2px solid #000}";

  /* ---------------- boutique de meubles ---------------- */
  var shopHost = null;
  function openShop(kind) {
    if (shopHost) return;
    var TRAV = kind === "travaux", GARD = kind === "jardin", cats = TRAV ? [["construction", "Construction"], ["agrandir", "Agrandir"]] : GARD ? YYJ.CATS : CATS, H = loadH(), cat = cats[0][0];
    shopHost = document.createElement("div"); shopHost.id = "meubles-host"; shopHost.style.visibility = "visible"; document.body.appendChild(shopHost);
    var sh = shopHost.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + UICSS + "</style><div id='bg'><div class='shop'><div class='sbox pan'><h2>" + (TRAV ? "Bâtisseur de Gertrude" : GARD ? "La Jardinerie de Gertrude" : "Meubles de Gertrude") + "</h2><div class='badge' style='text-align:center'>Solde : <b id='bal'>0</b> Gertrudecoin(s)</div><div class='tabs' id='tabs'></div><div class='grid' id='grid'></div><p id='sm' style='text-align:center;min-height:18px;margin:6px 0;color:#1a6a3a;font-weight:700;font-size:13px'></p><button id='x'>Fermer</button></div></div></div>";
    var $ = function (i) { return sh.getElementById(i); };
    function msg(m) { $("sm").textContent = m; }
    function drawBuild(g, w) {
      H = loadH(); var ext = H.ext || 0;
      function card(em, title, sub, price, ok, label, fn) { var c = document.createElement("div"); c.className = "card"; c.innerHTML = "<div class='e'>" + em + "</div><b>" + title + "</b><small>" + sub + "</small><div class='p'>" + (price ? price + " GC" : "") + "</div>"; var b = document.createElement("button"); b.textContent = label; b.disabled = !ok; if (fn) b.onclick = fn; c.appendChild(b); g.appendChild(c); }
      var S0 = YYJ.size(ext), S1 = YYJ.size(ext + 1);
      if (ext < 5) { var pr = YYJ.EXT_PRICES[ext]; card("🌿", "Agrandir le jardin", "Niveau " + ext + " → " + (ext + 1) + " : " + (S0.hw * 2) + "×" + S0.d + " m → " + (S1.hw * 2) + "×" + S1.d + " m", pr, w.gc >= pr, "Acheter", function () { var wl = coinR(); if (wl.gc < pr) { msg("Pas assez de Gertrudecoins."); return; } wl.gc -= pr; coinW(wl); H = loadH(); H.ext = (H.ext || 0) + 1; saveH(H); msg("Jardin agrandi ! Rouvre ta maison pour le voir."); draw(); }); }
      else card("🌿", "Jardin au maximum", (S0.hw * 2) + "×" + S0.d + " m", 0, false, "Complet");
      if (!H.floor2) card("🏠", "Étage supplémentaire", "Un 2e niveau avec escalier intérieur, fenêtres et un toit", YYJ.FLOOR2_PRICE, w.gc >= YYJ.FLOOR2_PRICE, "Acheter", function () { var wl = coinR(); if (wl.gc < YYJ.FLOOR2_PRICE) { msg("Pas assez de Gertrudecoins."); return; } wl.gc -= YYJ.FLOOR2_PRICE; coinW(wl); H = loadH(); H.floor2 = true; saveH(H); msg("Étage construit ! Un escalier t'attend dans ta maison."); draw(); });
      else card("🏠", "Étage supplémentaire", "Déjà construit", 0, false, "Possédé");
    }
    function draw() {
      var w = coinR(); $("bal").textContent = nf(w.gc);
      $("tabs").innerHTML = ""; cats.forEach(function (c) { var b = document.createElement("button"); b.textContent = c[1]; if (c[0] === cat) b.className = "on"; b.onclick = function () { cat = c[0]; draw(); }; $("tabs").appendChild(b); });
      var g = $("grid"); g.innerHTML = ""; if (cat === "agrandir") { drawBuild(g, w); return; }
      if (cat === "custom") {
        var c0 = document.createElement("div"); c0.className = "card"; c0.innerHTML = "<div class='e'>🛠️</div><b>Atelier 3D</b><small>Dessine ton meuble brique par brique, puis achète-le (8 GC minimum, 1 GC pour 5 briques).</small><div class='p'></div>";
        var b0 = document.createElement("button"); b0.textContent = "Ouvrir l'atelier";
        b0.onclick = function () {
          if (!window.YYAtelier) { msg("Atelier indisponible."); return; }
          YYAtelier.open({ buy: function (d) {
            var wl = coinR(); if (wl.gc < d.price) return { ok: false, msg: "Pas assez de Gertrudecoins (" + d.price + " GC)." };
            var all = customs(); if (all.length >= 40) return { ok: false, msg: "40 modèles au maximum." };
            wl.gc -= d.price; coinW(wl); d.id = "custom_" + Date.now().toString(36) + all.length; all.push(d);
            try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(all)); } catch (e) { return { ok: false, msg: "Mémoire du navigateur pleine." }; }
            regCustom(d); H = loadH(); H.owned[d.id] = 1; saveH(H); draw();
            return { ok: true, msg: "Acheté ! Retrouve-le dans l'inventaire de ta maison (onglet Sur mesure)." };
          } });
        };
        c0.appendChild(b0); g.appendChild(c0);
      }
      ITEMS.filter(function (x) { return x.cat === cat && !x.trophy; }).forEach(function (x) {
        var c = document.createElement("div"); c.className = "card"; var own, act;
        if (x.decor) { own = !!H.decor[x.id]; var on = (x.decor === "floor" ? H.floor : H.wall) === x.key; c.innerHTML = "<div class='sw' style='background:" + x.col + "'></div><b>" + x.name + "</b><div class='p'>" + (x.price ? x.price + " GC" : "Gratuit") + "</div><small>" + (own ? (on ? "Appliqué" : "Possédé") : "") + "</small>"; act = document.createElement("button"); act.textContent = own ? (on ? "Appliqué" : "Appliquer") : "Acheter"; act.disabled = on; }
        else { var n = H.owned[x.id] || 0; c.innerHTML = "<div class='e'>" + x.em + "</div><b>" + x.name + "</b><div class='p'>" + (x.price ? x.price + " GC" : "Gratuit") + "</div><small>Possédé : " + n + "</small>"; act = document.createElement("button"); act.textContent = x.price ? "Acheter" : "Prendre"; act.disabled = w.gc < x.price; }
        act.onclick = function () {
          H = loadH(); var wl = coinR();
          if (x.decor && H.decor[x.id]) { H[x.decor] = x.key; saveH(H); msg(x.name + " appliqué."); draw(); return; }
          if (wl.gc < x.price) { msg("Pas assez de Gertrudecoins."); return; }
          wl.gc -= x.price; coinW(wl);
          if (x.decor) { H.decor[x.id] = 1; H[x.decor] = x.key; } else H.owned[x.id] = (H.owned[x.id] || 0) + 1;
          saveH(H); msg(x.name + " acheté" + (x.decor ? " et appliqué !" : " ! Il t'attend dans ta " + (TRAV ? "maison ou ton jardin !" : GARD ? "maison : pose-le dans le jardin !" : "maison (Articleland)."))); draw();
        };
        c.appendChild(act); g.appendChild(c);
      });
    }
    $("x").onclick = function () { shopHost.remove(); shopHost = null; };
    sh.getElementById("bg").addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    draw();
  }

  /* ---------------- maison 3D ---------------- */
  var homeHost = null, cleanup = null, visitOpts = null, visitCtl = null;
  function loadThree(ok, ko) {
    if (window.THREE) return ok();
    var s = document.createElement("script"); s.src = THREE_SRC; s.onload = function () { window.THREE ? ok() : ko(); }; s.onerror = ko; document.head.appendChild(s);
  }
  function openHome(vd, opts) {
    if (homeHost) return;
    visitOpts = vd ? (opts || {}) : null;
    homeHost = document.createElement("div"); homeHost.id = "maison-host"; homeHost.style.visibility = "visible"; document.body.appendChild(homeHost);
    var sh = homeHost.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + UICSS + "</style><div id='bg' style='background:#1a1030'><div id='msg' style='display:block'>Chargement de ta maison…</div><div class='top'><button id='quit'>⬅ Sortir</button></div></div>";
    sh.getElementById("quit").onclick = closeHome;
    loadThree(function () { if (homeHost) start(sh, vd); }, function () { var m = sh.getElementById("msg"); if (m) m.textContent = "Impossible de charger Three.js (connexion internet nécessaire)."; });
  }
  function closeHome() { if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } var had = !!homeHost; if (homeHost) { homeHost.remove(); homeHost = null; } visitCtl = null; var vo = visitOpts; visitOpts = null; if (had && vo && vo.onClose) { try { vo.onClose(); } catch (e) {} } }

  function start(sh, vd) {
    var VIS = !!vd, T = window.THREE, H = loadH(vd, VIS), $ = function (i) { return sh.getElementById(i); };
    var hr = new Date().getHours(), night = hr >= 19 || hr < 8;
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    sh.getElementById("bg").style.background = "#000";
    sh.getElementById("bg").innerHTML = "<canvas id='cv'></canvas><div class='top'><button id='quit'>⬅ Sortir</button><button id='bedit'>✏️ Édition <span id='cd'></span></button><button id='bgard'>🌿 Éditer le jardin</button><button id='bvis' class='ed'>👁 Visite</button><button id='bzone' class='ed'>🌿 Extérieur</button><button id='blvl' class='ed' style='display:none'>⬆ Étage</button><button id='bstair' class='ed' style='display:none'>🪜 Escalier</button><button id='binv' class='ed'>📦 Objets</button><button id='bdec' class='ed'>🎨 Sol & murs</button><button id='bz1' class='ed'>＋</button><button id='bz2' class='ed'>－</button><span class='badge ed' id='gcb'></span></div><div class='joy' id='joy'><i id='jk'></i></div>" +
      "<div id='msg'></div><div id='pr'></div><div class='drawer pan' id='dr'></div><div class='bar pan' id='bar'><b id='sn'></b><button id='rl'>⟲</button><button id='rr'>⟳</button><button id='rm'>📦 Ranger</button><button id='ok'>✓</button></div><div class='hint' id='hint'></div>";
    var cv = $("cv"), renderer = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "low-power" });
    renderer.setPixelRatio(1);
    /* meme resolution interne que le lobby multijoueur (js/multijoueur.js) : un seul juste milieu pour les deux mondes */
    var LOWH = innerWidth < 760 ? 300 : 360, RW = 320, RH = 240, UR = { value: new T.Vector2(160, 120) };
    var scene = new T.Scene(); scene.background = new T.Color(night ? 0x14102a : 0x8fd0ff);
    var camera = new T.PerspectiveCamera(70, 16 / 9, .25, 90);
    var yaw = .6, pitch = .85, dist = 17, tgt = new T.Vector3(0, 1, 3.5);
    function resize() { var w = innerWidth, h = innerHeight, LH = Math.round(LOWH * .86);   /* maison : un peu plus pixelisee que le lobby */ RW = Math.max(160, Math.round(LH * w / h)); RH = LH; renderer.setSize(RW, RH, false); camera.aspect = w / h; camera.updateProjectionMatrix(); UR.value.set(RW / 2, RH / 2); }
    addEventListener("resize", resize); resize();
    function ps1(m) { m.onBeforeCompile = function (s) { s.uniforms.uRes = UR; s.vertexShader = "uniform vec2 uRes;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n if (gl_Position.w > 2.0) gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uRes + .5) / uRes * gl_Position.w;"); }; return m; }
    function mkTex(size, fn, rx, ry) {
      var c = document.createElement("canvas"); c.width = c.height = size; var g = c.getContext("2d"); fn(g, size);
      var t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestMipmapNearestFilter; t.anisotropy = 1; t.wrapS = t.wrapT = T.RepeatWrapping; if (rx) t.repeat.set(rx, ry || rx); return t;   /* textures nettes (meme methode de rendu que le lobby) */
    }
    function spk(g, s, n, a, b) { for (var i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? a : b; g.fillRect(Math.floor(rnd() * s), Math.floor(rnd() * s), 1 + (rnd() < .3 ? 1 : 0), 1 + (rnd() < .2 ? 1 : 0)); } }
    var matC = {};
    function L(col) { var k = "L" + col; return matC[k] || (matC[k] = ps1(new T.MeshLambertMaterial({ color: col }))); }
    function G(col) { var k = "G" + col; return matC[k] || (matC[k] = ps1(new T.MeshBasicMaterial({ color: col }))); }
    function GL(col, op) { var k = "X" + col; return matC[k] || (matC[k] = ps1(new T.MeshLambertMaterial({ color: col, transparent: true, opacity: op || .45 }))); }
    var TX = {
      wood: mkTex(32, function (g, s) { g.fillStyle = "#9a6a3a"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 4) { g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, i, s, 1); } spk(g, s, 50, "#6a4527", "#c4965a"); }),
      dark: mkTex(32, function (g, s) { g.fillStyle = "#5a3a22"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 4) { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, i, s, 1); } spk(g, s, 40, "#3a2412", "#7a5230"); }),
      stone: mkTex(32, function (g, s) { g.fillStyle = "#8a8a94"; g.fillRect(0, 0, s, s); spk(g, s, 160, "#6a6a74", "#a8a8b2"); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 0, s, 1); g.fillRect(0, 16, s, 1); g.fillRect(0, 0, 1, 16); g.fillRect(16, 16, 1, 16); })
    };
    var WD = new T.MeshLambertMaterial({ map: TX.wood }), DK = new T.MeshLambertMaterial({ map: TX.dark }), ST = new T.MeshLambertMaterial({ map: TX.stone }); ps1(WD); ps1(DK); ps1(ST);
    var mats = { wood: WD, dark: DK, stone: ST };
    var floorT = {
      parquet: function (g, s) { g.fillStyle = "#b98a4e"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 8) { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, i, s, 1); g.fillRect((i * 3) % s, i, 1, 8); } spk(g, s, 60, "#8a5c35", "#d8ac70"); },
      damier: function (g, s) { for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#2e2e38" : "#e8e0cc"; g.fillRect(x * s / 4, y * s / 4, s / 4, s / 4); } },
      pierre: function (g, s) { g.fillStyle = "#8a8a94"; g.fillRect(0, 0, s, s); spk(g, s, 200, "#6a6a74", "#a8a8b2"); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, 0, s, 1); g.fillRect(0, s / 2, s, 1); g.fillRect(0, 0, 1, s); g.fillRect(s / 2, 0, 1, s); },
      mousse: function (g, s) { g.fillStyle = "#3f8f4a"; g.fillRect(0, 0, s, s); spk(g, s, 300, "#2f7a3a", "#5aa860"); },
      violet: function (g, s) { g.fillStyle = "#6a3a98"; g.fillRect(0, 0, s, s); spk(g, s, 300, "#522a7a", "#8a5ab8"); },
      carreaux: function (g, s) { for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#3a8ac8" : "#bfe3ff"; g.fillRect(x * s / 8, y * s / 8, s / 8, s / 8); } },
      gazon: function (g, s) { g.fillStyle = "#4a9a3a"; g.fillRect(0, 0, s, s); spk(g, s, 420, "#3a8230", "#68b84c"); }
    };
    function wallTex(key, col) {
      return mkTex(32, function (g, s) {
        g.fillStyle = col; g.fillRect(0, 0, s, s);
        if (key === "brique") { for (var y = 0; y < 4; y++) { g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, y * 8, s, 1); for (var x = 0; x < 2; x++) g.fillRect(x * 16 + (y % 2 ? 8 : 0), y * 8, 1, 8); } spk(g, s, 80, "#8a3f28", "#c8704e"); }
        else if (key === "bois") { for (var i = 0; i < s; i += 5) { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(i, 0, 1, s); } spk(g, s, 60, "#4a2f1a", "#8a5c35"); }
        else spk(g, s, 70, "rgba(0,0,0,.07)", "rgba(255,255,255,.1)");
      }, 5, 2);
    }

    /* piece */
    var room = new T.Group(); scene.add(room);
    var floorM, wallM, floorKey = "", wallKey = "", walls = [];
    function applyDecor() {
      if (floorKey !== H.floor) { floorKey = H.floor; var f = FLOORS.filter(function (x) { return x[0] === floorKey; })[0]; var tx = mkTex(64, floorT[floorKey], 5, 5); if (floorM) { floorM.material.map = tx; floorM.material.needsUpdate = true; } else { floorM = new T.Mesh(new T.PlaneGeometry(2 * R, 2 * R), ps1(new T.MeshLambertMaterial({ map: tx }))); floorM.rotation.x = -Math.PI / 2; room.add(floorM); } }
      if (wallKey !== H.wall) { wallKey = H.wall; var w = WALLS.filter(function (x) { return x[0] === wallKey; })[0]; var wt = wallTex(wallKey, w[3]); if (wallM) { wallM.map = wt; wallM.needsUpdate = true; } else wallM = ps1(new T.MeshLambertMaterial({ map: wt })); }
    }
    applyDecor();
    [[0, -R, 0], [-R, 0, Math.PI / 2], [R, 0, -Math.PI / 2]].forEach(function (w) { var m = new T.Mesh(new T.PlaneGeometry(2 * R, WH), wallM); m.position.set(w[0], WH / 2, w[1]); m.rotation.y = w[2]; room.add(m); walls.push(m); });
    /* mur de facade avec une vraie porte (x = -2.5, largeur 1.2) qui mene au jardin */
    function wallPiece(w, h, cx, cy) { var ge = new T.PlaneGeometry(w, h), uv = ge.attributes.uv; for (var q = 0; q < uv.count; q++) { uv.setX(q, uv.getX(q) * w / (2 * R)); uv.setY(q, uv.getY(q) * h / WH); } var m = new T.Mesh(ge, wallM); m.position.set(cx, cy, R); m.rotation.y = Math.PI; room.add(m); walls.push(m); }
    wallPiece(R - 3.1, WH, (-R - 3.1) / 2, WH / 2); wallPiece(R + 1.9, WH, (R - 1.9) / 2, WH / 2); wallPiece(1.2, WH - 2.15, -2.5, 2.15 + (WH - 2.15) / 2);
    var ceil = new T.Mesh(new T.PlaneGeometry(2 * R, 2 * R), ps1(new T.MeshLambertMaterial({ map: mkTex(32, function (g, q) { g.fillStyle = "#bfae8a"; g.fillRect(0, 0, q, q); spk(g, q, 70, "#a8976f", "#d0c19c"); g.fillStyle = "rgba(90,60,30,.25)"; g.fillRect(0, 0, q, 1); g.fillRect(0, q / 2, q, 1); }, 5, 5) }))); ceil.rotation.x = Math.PI / 2; ceil.position.y = WH - .05; room.add(ceil);
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (b) { box(room, b[0] ? .3 : 2 * R, .1, b[0] ? 2 * R : .3, b[0] * (R - .15), WH - .1, b[1] * (R - .15), WD); });
    var gnd = new T.Mesh(new T.PlaneGeometry(80, 80), ps1(new T.MeshLambertMaterial({ map: mkTex(64, floorT.gazon, 30, 30) }))); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -.4; scene.add(gnd);
    function box(g, w, h, d, x, y, z, m) { var s = new T.Mesh(new T.BoxGeometry(w, h, d), m); s.position.set(x, y + h / 2, z); g.add(s); return s; }
    function cyl(g, rt, rb, h, x, y, z, m, seg) { var s = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 8), m); s.position.set(x, y + h / 2, z); g.add(s); return s; }
    function cylZ(g, r, dp, x, y, z, m) { var ge = new T.CylinderGeometry(r, r, dp, 14); ge.rotateX(Math.PI / 2); var s = new T.Mesh(ge, m); s.position.set(x, y, z); g.add(s); return s; }
    function sph(g, r, x, y, z, m) { var s = new T.Mesh(new T.SphereGeometry(r, 8, 6), m); s.position.set(x, y, z); g.add(s); return s; }
    function four(f) { f(-1, -1); f(1, -1); f(-1, 1); f(1, 1); }
    /* fenetres et porte */
    var winM = ps1(new T.MeshBasicMaterial({ color: 0xbfe8ff })), winDay = new T.Color(0xbfe8ff), winNight = new T.Color(0x20305a);
    function win(x, z, ry) { var g = new T.Group(); box(g, 1.6, 1.3, .04, 0, -.65, 0, winM); box(g, .06, 1.3, .06, 0, -.65, .02, WD); box(g, 1.6, .06, .06, 0, -.03, .02, WD); box(g, 1.7, .08, .08, 0, -.7, .03, WD); g.position.set(x, 1.9, z); g.rotation.y = ry; room.add(g); }
    win(2, -R + .03, 0); win(-R + .03, 1, Math.PI / 2); win(R - .03, -1.5, -Math.PI / 2);
    (function () { box(room, .1, 2.2, .3, -3.1, 0, R - .05, WD); box(room, .1, 2.2, .3, -1.9, 0, R - .05, WD); box(room, 1.3, .1, .3, -2.5, 2.15, R - .05, WD); })();
    [[0, -R + .06, 0, 2 * R, .1]].forEach(function (b) { box(room, b[3], .15, .1, b[0], 0, b[1], WD); }); box(room, R - 3.1, .15, .1, (-R - 3.1) / 2, 0, R - .06, WD); box(room, R + 1.9, .15, .1, (R - 1.9) / 2, 0, R - .06, WD);
    box(room, .1, .15, 2 * R, -R + .06, 0, 0, WD); box(room, .1, .15, 2 * R, R - .06, 0, 0, WD);

    /* ---------- coque : murs exterieurs, toit, jardin extensible, etage, porte, lumiere jour/nuit ---------- */
    var shell = YYJ.shell({ T: T, box: box, cyl: cyl, sph: sph, L: L, G: G, GL: GL, ps1: ps1, mkTex: mkTex, rnd: rnd, floorT: floorT, WD: WD, DK: DK, ST: ST }, room, { R: R, WH: WH, ext: H.ext || 0, floor2: !!H.floor2, stair: H.stair, night: night, wallM: wallM, lights: true, scene: scene });
    var lum = (shell.lights && window.YYLum) ? YYLum.attach({ T: T, renderer: renderer, scene: scene, camera: camera, cv: cv, hemi: shell.lights.hemi, amb: shell.lights.amb, sun: shell.lights.sun, dir: function () { return shell.sunDir; }, night: function () { return shell.night || 0; }, inside: function () { return insideF(); } }) : null; if (lum) { camera.far = 170; camera.updateProjectionMatrix(); }
    var SZ = shell.size, F2 = YYJ.F2; if (H.floor2) ceil.visible = false; YYJ.dezfight(room);

    /* lumieres interieures : un remplissage homogene (les lampes ponctuelles faisaient des taches aleatoires sur un seul mur) */
    var fillL = new T.AmbientLight(0xffe6b8, 0); scene.add(fillL);
    var fillD = new T.AmbientLight(0xd8ecff, 0); scene.add(fillD);
    function insideF() {
      /* 0 dehors, 1 dans la maison (le soleil ne doit pas eclairer l'interieur) */
      if (!fps) return 0;
      var cp = camera.position, top = H.floor2 ? F2 + WH : WH;
      return (Math.abs(cp.x) < R - .25 && Math.abs(cp.z) < R - .25 && cp.y < top - .05 && cp.y > -.4) ? 1 : 0;
    }

    /* constructeurs de meubles */
    var C = { red: L(0xb02a2a), red2: L(0x8a1c1c), pink: L(0xe87aa8), blue: L(0x2f5ea8), blue2: L(0x244a86), white: L(0xf4efe4), black: L(0x1c1c22), gray: L(0x5a5a64), gold: G(0xe8b830), goldL: L(0xe8b830), green: L(0x3a8a3a), terra: L(0xb4602f), yellow: L(0xf2d030), orange: L(0xf08a20), purple: L(0x7a3aa8), metal: L(0x9a9aa8), cream: L(0xe8dcb8), tan: L(0xc9a060), glow: G(0xffe9a8), glowO: G(0xff9a3a), glowP: G(0xff5ae0), screen: G(0x7fe8ff), brown: L(0x6a4527) };
    B.chaise = function (g) { box(g, .5, .06, .5, 0, .42, 0, WD); four(function (a, b) { box(g, .06, .42, .06, a * .22, 0, b * .22, WD); }); box(g, .5, .5, .05, 0, .48, -.225, WD); };
    B.tabouret = function (g) { cyl(g, .2, .2, .06, 0, .42, 0, WD, 10); four(function (a, b) { box(g, .05, .42, .05, a * .13, 0, b * .13, DK); }); };
    B.pouf = function (g) { cyl(g, .3, .34, .42, 0, 0, 0, C.purple, 10); cyl(g, .22, .3, .06, 0, .42, 0, L(0x9a5ac8), 10); };
    B.banc = function (g) { box(g, 1.5, .06, .4, 0, .42, 0, WD); [-1, 1].forEach(function (a) { box(g, .08, .42, .36, a * .65, 0, 0, DK); }); };
    B.fauteuil = function (g) { box(g, .9, .35, .85, 0, 0, 0, C.red2); box(g, .9, .55, .2, 0, .35, -.325, C.red2); [-1, 1].forEach(function (a) { box(g, .15, .3, .65, a * .375, .35, .08, C.red2); }); box(g, .6, .12, .55, 0, .35, .08, C.red); };
    B.canape = function (g) { box(g, 2, .4, .9, 0, 0, 0, C.blue2); box(g, 2, .55, .22, 0, .4, -.34, C.blue2); [-1, 1].forEach(function (a) { box(g, .2, .3, .7, a * .9, .4, .08, C.blue2); }); [-1, 0, 1].forEach(function (a) { box(g, .52, .12, .6, a * .56, .4, .1, C.blue); }); };
    B.trone = function (g) { box(g, .9, .5, .9, 0, 0, 0, C.goldL); box(g, .9, 1.4, .14, 0, .5, -.38, C.goldL); [-1, 1].forEach(function (a) { box(g, .12, .3, .7, a * .4, .5, .05, C.goldL); sph(g, .08, a * .4, 1.95, -.38, C.gold); }); box(g, .66, .1, .62, 0, .5, .06, C.red); };
    B.table_basse = function (g) { box(g, 1, .06, .6, 0, .34, 0, WD); four(function (a, b) { box(g, .06, .34, .06, a * .45, 0, b * .25, DK); }); };
    B.chevet = function (g) { box(g, .45, .5, .4, 0, 0, 0, WD); box(g, .35, .14, .02, 0, .26, .2, DK); sph(g, .025, 0, .33, .22, C.gold); };
    B.table_ronde = function (g) { cyl(g, .5, .5, .06, 0, .64, 0, WD, 14); cyl(g, .07, .1, .64, 0, 0, 0, DK, 8); cyl(g, .3, .3, .05, 0, 0, 0, DK, 10); };
    B.bureau = function (g) { box(g, 1.4, .05, .7, 0, .72, 0, WD); box(g, .4, .72, .64, .5, 0, 0, DK); [0, .24, .48].forEach(function (y) { box(g, .32, .18, .02, .5, .04 + y, .33, WD); }); box(g, .06, .72, .6, -.65, 0, 0, DK); };
    B.table_manger = function (g) { box(g, 1.6, .07, .9, 0, .7, 0, WD); four(function (a, b) { box(g, .09, .7, .09, a * .7, 0, b * .38, DK); }); };
    function bed(g, w, col, n) { box(g, w, .2, 2, 0, .1, 0, WD); box(g, w - .08, .18, 1.9, 0, .3, 0, C.white); box(g, w - .06, .2, 1.1, 0, .3, .4, col); for (var i = 0; i < n; i++) box(g, w / n - .1, .12, .35, (i - (n - 1) / 2) * (w / n), .48, -.72, C.white); box(g, w, .8, .08, 0, .1, -.96, DK); four(function (a, b) { box(g, .1, .1, .1, a * (w / 2 - .05), 0, b * .95, DK); }); }
    B.lit_simple = function (g) { bed(g, 1, C.blue, 1); };
    B.lit_double = function (g) { bed(g, 1.7, C.red, 2); box(g, 1.7, 1.2, .08, 0, .1, -.96, C.red2); };
    B.hamac = function (g) { [-1, 1].forEach(function (a) { cyl(g, .05, .05, 1.5, a * 1, 0, 0, DK, 6); }); box(g, 1.2, .06, .6, 0, .6, 0, C.tan); [-1, 1].forEach(function (a) { var s = box(g, .5, .06, .6, a * .8, .72, 0, C.tan); s.rotation.z = a * .5; }); };
    B.tonneau = function (g) { cyl(g, .3, .3, .8, 0, 0, 0, WD, 10); [.15, .55].forEach(function (y) { cyl(g, .32, .32, .05, 0, y, 0, C.metal, 10); }); };
    B.coffre = function (g) { box(g, .9, .4, .5, 0, 0, 0, WD); box(g, .92, .1, .52, 0, .4, 0, DK); [-1, 1].forEach(function (a) { box(g, .06, .5, .54, a * .3, 0, 0, C.metal); }); box(g, .1, .1, .02, 0, .32, .26, C.goldL); };
    B.etagere = function (g) { [-1, 1].forEach(function (a) { box(g, .05, 1.6, .3, a * .475, 0, 0, WD); }); [.05, .5, .9, 1.3, 1.58].forEach(function (y) { box(g, 1, .04, .3, 0, y, 0, WD); }); var cs = [C.red, C.blue, C.green, C.yellow, C.purple]; for (var i = 0; i < 5; i++) { box(g, .08, .28, .18, -.35 + i * .1, .54, 0, cs[i]); box(g, .08, .24, .18, .1 + i * .1, .94, 0, cs[(i + 2) % 5]); } };
    B.commode = function (g) { box(g, 1.1, .8, .5, 0, 0, 0, WD); [.06, .3, .54].forEach(function (y) { box(g, .92, .2, .02, 0, y + .04, .26, DK); sph(g, .03, 0, y + .14, .28, C.gold); }); };
    B.armoire = function (g) { box(g, 1.2, 2, .6, 0, 0, 0, WD); box(g, 1.3, .08, .66, 0, 2, 0, DK); box(g, .02, 1.8, .02, 0, .1, .31, DK); [-1, 1].forEach(function (a) { sph(g, .035, a * .1, 1, .32, C.gold); }); };
    B.bibliotheque = function (g) { box(g, 1.4, 2.1, .08, 0, 0, -.13, DK); [-1, 1].forEach(function (a) { box(g, .06, 2.1, .35, a * .67, 0, 0, WD); }); var cs = [C.red, C.blue, C.green, C.yellow, C.purple, C.orange, C.cream]; [0, .5, 1, 1.5, 2.05].forEach(function (y, r) { box(g, 1.4, .05, .35, 0, y, 0, WD); if (r < 4) for (var i = 0; i < 9; i++) if (rnd() < .85) box(g, .1, .3 + rnd() * .1, .22, -.58 + i * .14, y + .05, 0, cs[Math.floor(rnd() * cs.length)]); }); };
    B.cuisiniere = function (g) { box(g, .8, .9, .7, 0, 0, 0, C.black); box(g, .76, .02, .66, 0, .9, 0, C.gray); cyl(g, .07, .07, 1.7, 0, .9, -.25, C.gray, 8); box(g, .5, .35, .02, 0, .2, .36, C.gray); box(g, .3, .15, .02, 0, .27, .37, C.glowO); [-1, 1].forEach(function (a) { cyl(g, .12, .12, .02, a * .2, .92, .05, C.black, 10); }); };
    B.frigo = function (g) { box(g, .7, 1.7, .7, 0, 0, 0, C.white); box(g, .7, .02, .02, 0, 1.15, .36, C.gray); box(g, .04, .4, .04, .28, 1.2, .38, C.metal); box(g, .04, .5, .04, .28, .5, .38, C.metal); };
    B.cheminee = function (g) { box(g, 1.6, 1.2, .6, 0, 0, 0, ST); box(g, .9, .7, .05, 0, 0, .3, C.black); box(g, .5, .3, .05, 0, .02, .32, C.glowO); box(g, .3, .45, .05, .05, .02, .325, G(0xffd34d)); box(g, 1.8, .1, .7, 0, 1.2, 0, DK); box(g, .7, 1.9, .4, 0, 1.3, -.1, ST); };
    B.canard = function (g) { sph(g, .12, 0, .12, 0, C.yellow).scale.set(1, .8, 1.2); sph(g, .07, 0, .26, .1, C.yellow); box(g, .06, .03, .06, 0, .25, .17, C.orange); };
    B.plante = function (g) { cyl(g, .1, .07, .16, 0, 0, 0, C.terra, 8); [[0, .3, 0, .1], [.07, .24, .03, .07], [-.07, .26, -.03, .07]].forEach(function (p) { sph(g, p[3], p[0], p[1], p[2], C.green); }); };
    B.globe = function (g) { cyl(g, .08, .12, .05, 0, 0, 0, DK, 8); cyl(g, .015, .015, .15, 0, .05, 0, C.metal, 4); sph(g, .13, 0, .27, 0, L(0x2f6ac8)); sph(g, .06, .06, .3, .08, C.green); sph(g, .05, -.08, .22, .06, C.green); };
    B.tele = function (g) { box(g, .8, .62, .6, 0, 0, 0, C.gray); box(g, .6, .44, .02, -.05, .1, .31, C.screen); [-1, 1].forEach(function (a) { var s = box(g, .02, .5, .02, a * .12, .62, 0, C.metal); s.rotation.z = a * -.5; }); [.1, .2].forEach(function (y) { sph(g, .025, .3, y, .31, C.red); }); };
    B.tapis_rond = function (g) { cyl(g, 1, 1, .02, 0, 0, 0, C.red, 18); cyl(g, .72, .72, .025, 0, 0, 0, C.cream, 18); cyl(g, .4, .4, .03, 0, 0, 0, C.red2, 18); };
    B.tapis_rouge = function (g) { box(g, 2.4, .02, 1.5, 0, 0, 0, C.red); box(g, 2.2, .025, 1.3, 0, 0, 0, C.cream); box(g, 2, .03, 1.1, 0, 0, 0, C.red2); box(g, .8, .035, .5, 0, 0, 0, C.goldL); };
    B.grande_plante = function (g) { cyl(g, .22, .17, .4, 0, 0, 0, C.terra, 8); cyl(g, .03, .03, .9, 0, .4, 0, C.brown, 5); [[0, 1.45, 0, .3], [.25, 1.1, 0, .22], [-.25, 1.2, .1, .22], [0, 1.0, .25, .2], [.05, 1.15, -.25, .2]].forEach(function (p) { sph(g, p[3], p[0], p[1], p[2], C.green); }); };
    B.tableau = function (g) {
      box(g, .9, .7, .05, 0, -.35, 0, WD);
      var tx = mkTex(32, function (c, s) { c.fillStyle = "#8fd0ff"; c.fillRect(0, 0, s, s); c.fillStyle = "#4fae3f"; c.fillRect(0, 20, s, 12); c.fillStyle = "#2f7ac8"; c.fillRect(4, 24, 24, 6); c.fillStyle = "#f2d030"; c.fillRect(10, 18, 10, 7); c.fillRect(17, 13, 6, 6); c.fillStyle = "#f08a20"; c.fillRect(23, 16, 4, 2); c.fillStyle = "#000"; c.fillRect(20, 14, 1, 1); });
      var p = new T.Mesh(new T.PlaneGeometry(.78, .58), ps1(new T.MeshBasicMaterial({ map: tx }))); p.position.set(0, 0, .03); g.add(p);
    };
    B.horloge = function (g) { cylZ(g, .25, .06, 0, 0, 0, WD); cylZ(g, .21, .02, 0, 0, .035, C.cream); var a = box(g, .02, .16, .01, 0, 0, .05, C.black); a.position.y = .08; var b = box(g, .02, .12, .01, .05, 0, .05, C.black); b.rotation.z = -1.1; b.position.set(.04, .02, .05); };
    B.miroir = function (g) { box(g, .7, 1.2, .05, 0, -.6, 0, C.goldL); box(g, .58, 1.08, .02, 0, -.54, .03, G(0xcfeaff)); };
    B.aquarium = function (g) { box(g, 1, .6, .5, 0, 0, 0, WD); box(g, .9, .5, .4, 0, .6, 0, GL(0x4fb8ff, .5)); box(g, .9, .05, .4, 0, .6, 0, L(0xe8dcb8)); var fg = new T.Group(); [[.25, 0], [-.2, .06]].forEach(function (f, i) { var q = new T.Group(); box(q, .1, .06, .05, f[0], .9 + f[1], 0, i ? C.orange : C.red); box(q, .04, .08, .02, f[0] - .07, .89 + f[1], 0, i ? C.orange : C.red); fg.add(q); }); fg.position.y = 0; g.add(fg); g.userData.anim = function (t) { fg.rotation.y = Math.sin(t * .8) * .5; }; box(g, .96, .06, .44, 0, 1.08, 0, DK); };
    B.statue = function (g) { box(g, .5, .6, .5, 0, 0, 0, ST); sph(g, .2, 0, .85, 0, C.yellow).scale.set(1, .85, 1.2); sph(g, .12, 0, 1.15, .12, C.yellow); box(g, .1, .05, .1, 0, 1.12, .24, C.orange); [-1, 1].forEach(function (a) { sph(g, .02, a * .06, 1.18, .21, C.black); }); box(g, .2, .08, .2, 0, 1.25, .12, C.goldL); };
    B.jukebox = function (g) { box(g, .8, 1.2, .5, 0, 0, 0, C.red2); cylZ(g, .4, .5, 0, 1.2, 0, C.red2); box(g, .5, .5, .02, 0, .55, .26, G(0xffd34d)); [-1, 1].forEach(function (a) { box(g, .06, 1.1, .02, a * .34, .05, .26, C.glowP); }); box(g, .5, .08, .02, 0, .3, .26, C.screen); };
    B.piano = function (g) { box(g, 1.5, .8, .7, 0, 0, 0, C.black); box(g, 1.5, .6, .25, 0, .8, -.22, C.black); box(g, 1.3, .06, .22, 0, .78, .27, C.white); for (var i = 0; i < 9; i++) box(g, .06, .05, .12, -.55 + i * .14, .84, .22, C.black); [-1, 1].forEach(function (a) { box(g, .08, .5, .08, a * .6, 0, .3, C.black); }); box(g, .7, .3, .04, 0, .9, -.08, C.gray); };
    B.cristal = function (g) { cyl(g, .22, .26, .12, 0, 0, 0, ST, 8); var c = new T.Mesh(new T.OctahedronGeometry(.3), G(0xff5ae0)); c.scale.y = 1.6; c.position.y = 1; g.add(c); g.userData.anim = function (t) { c.rotation.y = t * 1.2; c.position.y = 1 + Math.sin(t * 1.5) * .08; }; };
    B.bougeoir = function (g) { cyl(g, .06, .08, .03, 0, 0, 0, C.goldL, 8); cyl(g, .025, .025, .14, 0, .03, 0, C.cream, 6); sph(g, .025, 0, .2, 0, C.glowO); };
    B.lanterne = function (g) { box(g, .2, .04, .2, 0, 0, 0, C.metal); box(g, .14, .2, .14, 0, .04, 0, C.glowO); [-1, 1].forEach(function (a) { box(g, .02, .2, .02, a * .09, .04, .09, C.metal); box(g, .02, .2, .02, a * .09, .04, -.09, C.metal); }); box(g, .2, .04, .2, 0, .26, 0, C.metal); box(g, .06, .06, .02, 0, .3, 0, C.metal); };
    B.lampe_table = function (g) { cyl(g, .08, .1, .04, 0, 0, 0, C.brown, 8); cyl(g, .02, .02, .2, 0, .04, 0, C.brown, 5); cyl(g, .1, .17, .2, 0, .24, 0, C.glow, 8); };
    B.lampadaire = function (g) { cyl(g, .16, .2, .05, 0, 0, 0, C.brown, 8); cyl(g, .025, .025, 1.6, 0, .05, 0, C.brown, 5); cyl(g, .15, .24, .3, 0, 1.5, 0, C.glow, 8); };
    B.chandelier = function (g) { cyl(g, .01, .01, .5, 0, -.5, 0, C.metal, 4); cyl(g, .4, .4, .04, 0, -.56, 0, C.goldL, 10); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; cyl(g, .025, .025, .14, Math.cos(a) * .36, -.52, Math.sin(a) * .36, C.cream, 5); sph(g, .03, Math.cos(a) * .36, -.35, Math.sin(a) * .36, C.glowO); } };
    YYJ.attach({ T: T, box: box, cyl: cyl, cylZ: cylZ, sph: sph, four: four, L: L, G: G, GL: GL, C: C, WD: WD, DK: DK, ST: ST, rnd: rnd, mkTex: mkTex, ps1: ps1 }, B);

    /* objets places */
    var objs = [], sel = null, dragging = null;
    function inside(o, x, z) { var p = o.userData.p, d = o.userData.def, dx = x - p.x, dz = z - p.z, c = Math.cos(-p.r * Math.PI / 2), s = Math.sin(-p.r * Math.PI / 2), lx = dx * c + dz * s, lz = -dx * s + dz * c; return Math.abs(lx) <= d.w / 2 && Math.abs(lz) <= d.d / 2; }
    function surface(x, z, ex, lv) { var y = 0; objs.forEach(function (o) { var d = o.userData.def; if (o === ex || d.wall || d.ceil || d.small || d.flat || !(d.top > 0) || (o.userData.p.l | 0) !== lv) return; if (inside(o, x, z)) y = Math.max(y, d.top); }); return y; }
    var zone = "in", editLevel = 0;
    function layout(o) {
      var p = o.userData.p, d = o.userData.def, y = 0, lv = (!d.garden && H.floor2 && p.l === 1) ? 1 : 0, base = lv * F2; p.l = lv;
      if (d.wall) { if (Math.abs(p.x) > Math.abs(p.z)) { p.x = p.x < 0 ? -R + d.d / 2 + .05 : R - d.d / 2 - .05; p.r = p.x < 0 ? 1 : 3; p.z = Math.max(-R + .6, Math.min(R - .6, p.z)); } else { p.z = p.z < 0 ? -R + d.d / 2 + .05 : R - d.d / 2 - .05; p.r = p.z < 0 ? 0 : 2; p.x = Math.max(-R + .6, Math.min(R - .6, p.x)); } y = d.wy || 1.5; }
      else {
        var odd = p.r % 2, hw = (odd ? d.d : d.w) / 2 + .05, hd = (odd ? d.w : d.d) / 2 + .05, out = lv === 0 && (d.garden || (d.both && p.z > R));
        if (out) { p.x = Math.max(-SZ.hw + hw, Math.min(SZ.hw - hw, p.x)); p.z = Math.max(R + .3 + hd, Math.min(R + SZ.d - .2 - hd, p.z)); }
        else { p.x = Math.max(-R + hw, Math.min(R - hw, p.x)); p.z = Math.max(-R + hd, Math.min(R - hd, p.z)); if (lv === 1) shell.avoid(p, hw, hd); }
        p.x = Math.round(p.x * 4) / 4; p.z = Math.round(p.z * 4) / 4;
        if (d.ceil) y = WH; else if (d.flat) y = .01; else if (d.small) y = surface(p.x, p.z, o, lv);
      }
      o.position.set(p.x, y + base, p.z); o.rotation.y = p.r * Math.PI / 2;
    }
    function layoutAll() { objs.forEach(layout); }
    var animL = [], shadowM = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .3, depthWrite: false });
    function make(p) {
      var d = BY[p.id], o = new T.Group(), g = new T.Group(); d.b(g); YYJ.dezfight(g); YYJ.merge(g, T); o.add(g); o.userData = { p: p, def: d, inner: g };
      if (d.garden && !d.flat && !d.ramp && !d.plat && !d.small && !d.door) { var sd = new T.Mesh(new T.CircleGeometry(Math.max(d.w, d.d) * .7 + .12, 10), shadowM); sd.rotation.x = -Math.PI / 2; sd.position.y = .06; o.add(sd); }
      scene.add(o); objs.push(o); layout(o); return o;
    }
    H.placed.forEach(function (p) { var dd = BY[p.id]; if (dd && !dd.garden && !dd.both && !dd.wall && !(p.l | 0) && p.z > R + .05) p._lost = 1; });   /* meubles d'interieur pousses dehors par un ancien bug : on les remet dans la maison */
    H.placed.forEach(make); layoutAll(); rescueLost();
    function rescueLost() {
      var lost = objs.filter(function (o) { return o.userData.p._lost; }); if (!lost.length) return;
      function foot(o) { var p = o.userData.p, d = o.userData.def, odd = p.r % 2; return { x: p.x, z: p.z, hw: (odd ? d.d : d.w) / 2 + .05, hd: (odd ? d.w : d.d) / 2 + .05 }; }
      lost.forEach(function (o) {
        var p = o.userData.p, f = foot(o), best = null, bd = 1e9, cand = [];
        for (var x = -R + f.hw; x <= R - f.hw + .001; x += .5) for (var z = -R + f.hd; z <= R - f.hd + .001; z += .5) cand.push([x, z]);
        cand.forEach(function (c) {
          var ok = !objs.some(function (q) { if (q === o || q.userData.def.wall || q.userData.def.flat || q.userData.def.ramp || q.userData.def.door || (q.userData.p.l | 0) !== 0 || q.userData.p._lost) return false; var g = foot(q); return Math.abs(c[0] - g.x) < f.hw + g.hw && Math.abs(c[1] - g.z) < f.hd + g.hd; });
          if (!ok) return; var dd = Math.hypot(c[0] - 0, c[1] - (R * .2)); if (dd < bd) { bd = dd; best = c; }
        });
        if (best) { p.x = best[0]; p.z = best[1]; } delete p._lost; layout(o);
        o.userData.p._lost2 = 0;
      });
      objs.forEach(function (o) { delete o.userData.p._lost; }); persist();
    }
    var box3 = new T.BoxHelper(new T.Object3D(), 0xffe600); box3.visible = false; scene.add(box3);
    function remaining(id) { var n = H.owned[id] || 0; H.placed.forEach(function (p) { if (p.id === id) n--; }); return n; }
    var msgT = 0; function msg(m) { var e = $("msg"); e.textContent = m; e.style.display = "block"; clearTimeout(msgT); msgT = setTimeout(function () { e.style.display = "none"; }, 2600); }
    function persist() { if (!VIS) saveH(H); }
    function select(o) { sel = o; if (o) { box3.setFromObject(o); box3.visible = true; $("sn").textContent = o.userData.def.name; $("bar").style.display = "flex"; $("rl").disabled = $("rr").disabled = !!o.userData.def.wall; } else { box3.visible = false; $("bar").style.display = "none"; } }
    function place(id) {
      if (remaining(id) < 1) return; var d = BY[id], outP = d.garden || (d.both && zone === "out"), zb = outP ? R + 3 : 0, p = { id: id, x: outP ? 0 : 0, z: d.wall ? -R : zb, r: 0, l: (zone === "in" && !d.garden) ? editLevel : 0 };
      if (!d.wall) { for (var k = 0; k < 30 && objs.some(function (o) { return Math.abs(o.userData.p.x - p.x) < .3 && Math.abs(o.userData.p.z - p.z) < .3 && !o.userData.def.wall && (o.userData.p.l | 0) === p.l; }); k++) { p.x = ((k % 5) - 2) * .75; p.z = zb + (Math.floor(k / 5) - 1) * .75; } }
      H.placed.push(p); var o = make(p); layoutAll(); select(o); persist(); drawDrawer(); $("dr").style.display = "none"; mode = "";
    }
    function removeSel() { if (!sel) return; var i = objs.indexOf(sel); scene.remove(sel); objs.splice(i, 1); H.placed.splice(H.placed.indexOf(sel.userData.p), 1); select(null); layoutAll(); persist(); drawDrawer(); }
    var mode = "";
    function drawDrawer() {
      var dr = $("dr"); dr.innerHTML = "";
      if (mode === "inv") {
        dr.innerHTML = "<h3>Mes objets (touche pour poser)</h3>"; var any = 0, lastC = "";
        ITEMS.forEach(function (x) { if (x.decor) return; if (!(zone === "out" ? (x.garden || x.both) : !x.garden)) return; var n = remaining(x.id); if (n < 1) return; any = 1; if (x.cat !== lastC) { lastC = x.cat; var hh = document.createElement("h3"); hh.style.cssText = "font-size:12px;margin:10px 0 2px;color:#8a4a10;border-bottom:2px solid #111"; hh.textContent = catName(x.cat); dr.appendChild(hh); } var r = document.createElement("div"); r.className = "row"; r.innerHTML = "<span class='e'>" + x.em + "</span><span class='n'>" + x.name + "</span><span class='c'>x" + n + "</span>"; r.onclick = function () { place(x.id); }; dr.appendChild(r); });
        if (!any) { var p = document.createElement("p"); p.textContent = zone === "out" ? "Rien à poser dehors. Achète des plantes et animaux (boutique n°4, la Jardinerie) ou des murets, portes et escaliers (boutique n°5, le Bâtisseur) au Grand Marché, avec des Gertrudecoins." : "Rien à poser. Achète des meubles (boutique n°2) ou des cloisons, portes et escaliers (boutique n°5, le Bâtisseur) au Grand Marché (Articleland → Gare → Marché), avec des Gertrudecoins."; p.style.fontSize = "13px"; dr.appendChild(p); }
      } else if (mode === "stair") {
        var SCf = H.stair, ttl = document.createElement("h3"); ttl.textContent = "Escalier / échelle"; dr.appendChild(ttl);
        function opt(label, on, fn) { var b = document.createElement("button"); b.textContent = label; b.style.margin = "3px 4px 3px 0"; if (on) b.className = "on"; b.onclick = function () { fn(); H.stair = YYJ.stairCfg(H.stair); shell.setStair(H.stair); layoutAll(); persist(); drawDrawer(); dr.style.display = "block"; }; dr.appendChild(b); }
        function sec(t) { var q = document.createElement("p"); q.textContent = t; q.style.cssText = "margin:10px 0 2px;font-size:12px;font-weight:700"; dr.appendChild(q); }
        sec("Type"); opt("🪜 Escalier", SCf.t === "s", function () { H.stair.t = "s"; }); opt("🪜 Échelle", SCf.t === "l", function () { H.stair.t = "l"; });
        sec("Mur"); [["Ouest", 0], ["Est", 1], ["Nord", 2], ["Sud", 3]].forEach(function (w) { opt(w[0], SCf.side === w[1], function () { H.stair.side = w[1]; }); });
        sec("Sens de montée"); opt("↔ Inverser", false, function () { H.stair.flip = H.stair.flip ? 0 : 1; });
        sec("Position le long du mur"); opt("◀︎ Reculer", false, function () { H.stair.c -= .5; }); opt("Avancer ▶︎", false, function () { H.stair.c += .5; }); opt("Centrer", false, function () { H.stair.c = 0; });
        var info = document.createElement("p"); info.style.cssText = "font-size:12px;margin-top:10px"; info.textContent = "Utilise « ⬆ Étage » pour voir le plancher du haut. L'escalier et l'échelle ne gênent pas les meubles : ils sont déplacés si besoin."; dr.appendChild(info);
      } else if (mode === "dec") {
        dr.innerHTML = "<h3>Sols & murs</h3>";
        ITEMS.forEach(function (x) { if (!x.decor || !H.decor[x.id]) return; var on = (x.decor === "floor" ? H.floor : H.wall) === x.key, r = document.createElement("div"); r.className = "row"; r.innerHTML = "<span class='e' style='background:" + x.col + ";height:22px;border:2px solid #000'></span><span class='n'>" + (x.decor === "floor" ? "Sol : " : "Mur : ") + x.name + "</span><span class='c'>" + (on ? "✓" : "") + "</span>"; r.onclick = function () { H[x.decor] = x.key; applyDecor(); persist(); drawDrawer(); }; dr.appendChild(r); });
      }
      dr.style.display = mode ? "block" : "none";
    }
    function coinB() { $("gcb").textContent = "🪙 " + nf(coinR().gc) + " GC"; } coinB();

    /* controles */
    var ray = new T.Raycaster(), mv = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), pt = new T.Vector3(), ptr = {}, down = null, pinch = 0;
    function setRay(e) { var r = cv.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mv, camera); }
    function pick(e) { setRay(e); var hit = ray.intersectObjects(objs, true); for (var i = 0; i < hit.length; i++) { var o = hit[i].object; while (o && !(o.userData && o.userData.def)) o = o.parent; if (o) return o; } return null; }
    function floorPt(e, y) { setRay(e); plane.constant = -(y || 0); return ray.ray.intersectPlane(plane, pt) ? pt : null; }
    /* edition : deplacement lateral de la vue (ZQSD / WASD, glisser a 2 doigts, clic droit ou Maj + glisser, joystick, defilement au bord) */
    var ek = {}, panning = null, pmid = null, lastE = null;
    function panBy(r, f) { var s1 = Math.sin(yaw), c1 = Math.cos(yaw); tgt.x += c1 * r - s1 * f; tgt.z += -s1 * r - c1 * f; var bx = SZ.hw + 4, z0 = -R - 2, z1 = R + SZ.d + 4; tgt.x = Math.max(-bx, Math.min(bx, tgt.x)); tgt.z = Math.max(z0, Math.min(z1, tgt.z)); }
    function pxK() { return 2 * Math.tan(35 * Math.PI / 180) * dist / Math.max(200, innerHeight); }
    function panPx(dx, dy) { var k = pxK(); panBy(-dx * k, dy * k / Math.max(.45, Math.sin(pitch))); }
    cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    cv.addEventListener("pointerdown", function (e) {
      cv.setPointerCapture(e.pointerId); ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; if (fps) return; var ids = Object.keys(ptr);
      if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]]; pinch = Math.hypot(a.x - b.x, a.y - b.y); pmid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; down = null; dragging = null; return; }
      if (e.button === 1 || e.button === 2 || (e.shiftKey && e.pointerType === "mouse")) { panning = e.pointerId; down = null; dragging = null; e.preventDefault(); return; }
      var o = pick(e); down = { x: e.clientX, y: e.clientY, t: Date.now(), o: o, moved: false };
      if (o && o === sel) { var f = floorPt(e, (o.userData.p.l | 0) * F2); dragging = { dx: f ? o.userData.p.x - f.x : 0, dz: f ? o.userData.p.z - f.z : 0 }; }
    });
    cv.addEventListener("pointermove", function (e) {
      var q = ptr[e.pointerId]; if (!q) return; if (fps) { fyaw -= (e.clientX - q.x) * .006; fpitch = Math.max(-1.2, Math.min(1.2, fpitch - (e.clientY - q.y) * .006)); q.x = e.clientX; q.y = e.clientY; return; } var ids = Object.keys(ptr);
      if (ids.length === 2) { ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; var a = ptr[ids[0]], b = ptr[ids[1]], d2 = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) dist = Math.max(5, Math.min(48, dist * pinch / d2)); pinch = d2; var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (pmid) panPx(mx - pmid.x, my - pmid.y); pmid = { x: mx, y: my }; return; }
      var dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; lastE = e;
      if (panning === e.pointerId) { panPx(dx, dy); return; }
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true;
      if (dragging && sel) { var f = floorPt(e, (sel.userData.p.l | 0) * F2); if (f) { var p = sel.userData.p; p.x = f.x + dragging.dx; p.z = f.z + dragging.dz; if (sel.userData.def.wall) { p.x = f.x; p.z = f.z; } layoutAll(); box3.setFromObject(sel); } }
      else { yaw -= dx * .008; pitch = Math.max(.3, Math.min(1.35, pitch + dy * .006)); }
    });
    function up(e) {
      delete ptr[e.pointerId]; if (Object.keys(ptr).length < 2) { pinch = 0; pmid = null; } if (panning === e.pointerId) panning = null; lastE = null;
      if (dragging && sel) { persist(); } dragging = null;
      if (down && !down.moved && Date.now() - down.t < 500) { select(down.o); }
      down = null;
    }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", function (e) { e.preventDefault(); dist = Math.max(5, Math.min(48, dist + e.deltaY * .01)); }, { passive: false });
    function rot(n) { if (!sel || sel.userData.def.wall) return; var p = sel.userData.p; p.r = (p.r + n + 4) % 4; layoutAll(); box3.setFromObject(sel); persist(); }
    $("rl").onclick = function () { rot(-1); }; $("rr").onclick = function () { rot(1); }; $("rm").onclick = removeSel; $("ok").onclick = function () { select(null); };
    $("bstair").onclick = function () { mode = mode === "stair" ? "" : "stair"; drawDrawer(); }; $("binv").onclick = function () { mode = mode === "inv" ? "" : "inv"; drawDrawer(); }; $("bdec").onclick = function () { mode = mode === "dec" ? "" : "dec"; drawDrawer(); };
    $("bz1").onclick = function () { dist = Math.max(5, dist - 1.5); }; $("bz2").onclick = function () { dist = Math.min(48, dist + 1.5); }; $("quit").onclick = closeHome;
    sh.getElementById("bg").addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    function onKey(e) {
      if (window.__yyJukeOpen) return;
      if (e.key === "Escape") { if (sel) select(null); else closeHome(); return; }
      if (fps || !sel) return; var p = sel.userData.p, k = e.key;
      if (k === "ArrowLeft") p.x -= .25; else if (k === "ArrowRight") p.x += .25; else if (k === "ArrowUp") p.z -= .25; else if (k === "ArrowDown") p.z += .25; else if (k === "r" || k === "R") return rot(-1); else if (k === "e" || k === "E") return rot(1); else if (k === "Delete" || k === "Backspace") return removeSel(); else return;
      e.preventDefault(); layoutAll(); box3.setFromObject(sel); persist();
    }
    addEventListener("keydown", onKey, true);

    /* mode visite (premiere personne) / edition */
    var fps = true, fyaw = 0, fpitch = 0, pos = { x: -2.5, z: 3.8 }, keys = {}, jx = 0, jz = 0, coarse = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches), editTimer = 0, cdTimer = 0;
    function applyZone() {
      if (zone === "out") { tgt.set(0, 0, R + SZ.d / 2); dist = Math.min(48, Math.max(SZ.d * .95, SZ.hw * 2 / Math.max(1, camera.aspect) / 1.25) + 7); } else { tgt.set(0, 1 + editLevel * F2, 0); dist = 13; }
      if (!fps && zone === "out") { yaw = 0; pitch = 1.0; $("hint").textContent = (coarse ? "Édition du jardin · 2 doigts : zoom et déplacement · joystick : se déplacer · touche un objet puis glisse-le" : "Édition du jardin · ZQSD/WASD : se déplacer · clic droit ou Maj+glisser : décaler la vue · molette : zoom · touche un objet puis glisse-le"); }
      $("bzone").textContent = zone === "out" ? "🏠 Intérieur" : "🌿 Extérieur"; $("blvl").style.display = (!fps && zone === "in" && H.floor2) ? "" : "none"; $("bstair").style.display = (!fps && zone === "in" && H.floor2) ? "" : "none"; $("blvl").textContent = editLevel ? "⬇ Rez-de-chaussée" : "⬆ Étage";
      $("bdec").style.display = zone === "in" && !fps ? "" : "none"; refreshVis(); drawDrawer();
    }
    function refreshVis() {
      var showUp = fps || editLevel === 1; if (shell.upper) shell.upper.visible = showUp;
      objs.forEach(function (o) { o.visible = (o.userData.p.l | 0) === 0 || showUp; });
      shell.roof.visible = fps; shell.ext.visible = fps || zone === "out";
    }
    function setMode(m) {
      fps = m === "fps"; select(null); mode = ""; drawDrawer(); down = null; dragging = null;
      [].forEach.call(sh.querySelectorAll(".ed"), function (e) { e.style.display = fps ? "none" : ""; });
      $("bedit").style.display = fps && editTimer ? "" : "none"; $("bgard").style.display = fps && !VIS ? "" : "none"; $("joy").style.display = coarse ? "block" : "none"; ek = {}; jx = jz = 0;
      $("hint").textContent = fps && VIS ? "Maison de " + ((visitOpts && visitOpts.owner) || "?") + " · glisse pour regarder · ZQSD / joystick pour marcher · F : agir · Échap : sortir" : fps ? "Glisse pour regarder · ZQSD / WASD / flèches ou joystick pour marcher · F : s'asseoir / ouvrir une porte · N : jour/nuit · E : édition maison · G : édition jardin" : (coarse ? "1 doigt : tourner · 2 doigts : zoom et déplacement · joystick : se déplacer · touche un objet puis glisse-le (bords = défilement)" : "Glisse : tourner · ZQSD/WASD : se déplacer (Maj = vite) · clic droit ou Maj+glisser : décaler la vue · molette : zoom · touche un objet puis glisse-le · flèches : le déplacer · E/R : pivoter");
      if (!fps) { yaw = fyaw + Math.PI; pitch = .85; sitting = null; }
      applyZone();
    }
    $("bzone").onclick = function () { zone = zone === "in" ? "out" : "in"; editLevel = 0; select(null); mode = ""; applyZone(); };
    $("blvl").onclick = function () { editLevel = editLevel ? 0 : 1; select(null); applyZone(); };
    function startEditTimer() {
      var left = 10; editTimer = 1; $("bedit").style.display = ""; $("cd").textContent = "(" + left + ")";
      cdTimer = setInterval(function () { left--; $("cd").textContent = "(" + left + ")"; if (left <= 0) { clearInterval(cdTimer); editTimer = 0; if (fps) $("bedit").style.display = "none"; } }, 1000);
    }
    $("bedit").onclick = function () { zone = "in"; editLevel = 0; setMode("edit"); }; $("bgard").onclick = function () { zone = "out"; editLevel = 0; setMode("edit"); }; $("bvis").onclick = function () { setMode("fps"); };
    var jp = null;
    function joyMove(e) { var r = $("joy").getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } jx = x; jz = y; $("jk").style.left = (35 + x * 35) + "px"; $("jk").style.top = (35 + y * 35) + "px"; }
    $("joy").addEventListener("pointerdown", function (e) { e.stopPropagation(); jp = e.pointerId; $("joy").setPointerCapture(e.pointerId); joyMove(e); });
    $("joy").addEventListener("pointermove", function (e) { if (jp === e.pointerId) joyMove(e); });
    function joyEnd(e) { if (jp === e.pointerId) { jp = null; jx = jz = 0; $("jk").style.left = "35px"; $("jk").style.top = "35px"; } }
    $("joy").addEventListener("pointerup", joyEnd); $("joy").addEventListener("pointercancel", joyEnd);
    function onKeyF(e) {
      if (window.__yyJukeOpen) return;
      if (VIS) e.stopPropagation();
      if (!fps) { var k0 = e.key.toLowerCase(); if ("wasdzq".indexOf(k0) >= 0 && k0.length === 1 || k0 === "shift") { if (e.type === "keyup") delete ek[k0]; else if (!window.__yyJukeOpen && !(e.target && /input|textarea/i.test(e.target.tagName || ""))) ek[k0] = 1; } return; }
      var k = e.key.toLowerCase(); if (e.type === "keyup") { delete keys[k]; return; }
      if (k === "e" && !VIS) { zone = "in"; editLevel = 0; setMode("edit"); e.preventDefault(); e.stopPropagation(); return; }
      if (k === "g" && !VIS && e.type === "keydown") { zone = "out"; editLevel = 0; setMode("edit"); e.preventDefault(); e.stopPropagation(); return; }
      if (e.type === "keydown" && !e.repeat) { if (k === "f") { doAct(); e.preventDefault(); e.stopPropagation(); return; } if (k === "n") { forceCycle(); return; } }
      if (k === "escape") return; keys[k] = 1; if (k.indexOf("arrow") === 0) { e.preventDefault(); e.stopPropagation(); }
    }
    addEventListener("keydown", onKeyF, true); addEventListener("keyup", onKeyF, true);
    var peers = {}, lastTick = 0;
    if (VIS) visitCtl = {
      setPeer: function (id, inf) {
        var p = peers[id];
        if (!p) { var g = null; try { g = visitOpts.mkAvatar(inf.n, inf.c, inf.st); } catch (e) {} if (!g) return; g.scale.set(.85, .85, .85); scene.add(g); g.position.set(inf.x, 0, inf.z); g.rotation.y = inf.yaw; p = peers[id] = { g: g }; }
        p.tx = inf.x; p.tz = inf.z; p.tyaw = inf.yaw; p.seen = performance.now();
      },
      removePeer: function (id) { var p = peers[id]; if (p) { scene.remove(p.g); delete peers[id]; } }
    };
    var gy = 0, sitting = null, inter = null, climb = null;
    function localOf(o, x, z) { var p = o.userData.p, dx = x - p.x, dz = z - p.z, c = Math.cos(-p.r * Math.PI / 2), s2 = Math.sin(-p.r * Math.PI / 2); return [dx * c + dz * s2, -dx * s2 + dz * c]; }
    function groundAt(x, z, cy) {
      var best = shell.groundStatic(x, z, cy);
      objs.forEach(function (o) {
        var d = o.userData.def, p = o.userData.p; if (!(d.ramp || d.plat)) return;
        var l = localOf(o, x, z); if (Math.abs(l[0]) > d.w / 2 || Math.abs(l[1]) > d.d / 2) return;
        var b = (p.l | 0) * F2, y = d.plat ? b + d.plat : b + d.ramp * Math.max(0, Math.min(1, (d.d / 2 - l[1]) / d.d));
        if (y <= cy + .56 && y > best) best = y;
      });
      return best;
    }
    function hitObj(x, z, rad) {
      for (var i = 0; i < objs.length; i++) {
        var o = objs[i], d = o.userData.def, p = o.userData.p; if (d.wall || d.ceil || d.small || d.flat || d.ramp) continue;
        var b = (p.l | 0) * F2; if (Math.abs(b - gy) > 1.6) continue;
        if (d.door && o.userData.inner.userData.open) continue;
        if (d.plat && b + d.plat <= gy + .56) continue;
        var l = localOf(o, x, z); if (Math.abs(l[0]) < d.w / 2 + rad && Math.abs(l[1]) < d.d / 2 + rad) return true;
      }
      return false;
    }
    function walk(dt) {
      var f = (keys.w || keys.z || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - jz, sd = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.q || keys.arrowleft ? 1 : 0) + jx;
      if (climb) return; if (!f && !sd) return; if (sitting) standUp();
      var l = Math.hypot(f, sd); if (l > 1) { f /= l; sd /= l; }
      var sp = (keys.shift ? 4.6 : 2.8) * dt, fx = -Math.sin(fyaw), fz = -Math.cos(fyaw), rx = Math.cos(fyaw), rz = -Math.sin(fyaw), rad = .36;
      var nx = pos.x + (fx * f + rx * sd) * sp, nz = pos.z + (fz * f + rz * sd) * sp;
      function ok(x, z) { if (!shell.okp(x, z, rad) || (!bNow && shell.blocked(x, z, gy))) return false; if (groundAt(x, z, gy) - gy > .56) return false; return stuck || !hitObj(x, z, rad); }
      var stuck = hitObj(pos.x, pos.z, rad), bNow = shell.blocked(pos.x, pos.z, gy);
      if (ok(nx, nz)) { pos.x = nx; pos.z = nz; } else if (ok(nx, pos.z)) pos.x = nx; else if (ok(pos.x, nz)) pos.z = nz;
    }
    function sitY() { return sitting ? (sitting.o.userData.p.l | 0) * F2 + (sitting.o.userData.def.seat || .45) : 0; }
    function standUp() {
      if (!sitting) return; var p = sitting.o.userData.p, d = sitting.o.userData.def, a2 = p.r * Math.PI / 2, off = d.d / 2 + .55;
      var tx = p.x + Math.sin(a2) * off, tz = p.z + Math.cos(a2) * off; if (shell.okp(tx, tz, .3) && !hitObj(tx, tz, .3)) { pos.x = tx; pos.z = tz; } sitting = null;
    }
    function sitOn(o) {
      var p = o.userData.p, d = o.userData.def, l = localOf(o, pos.x, pos.z), lx = Math.max(-d.w / 2 + .3, Math.min(d.w / 2 - .3, d.w > 1.2 ? l[0] : 0)), a2 = p.r * Math.PI / 2, c = Math.cos(a2), s2 = Math.sin(a2);
      pos.x = p.x + lx * c; pos.z = p.z - lx * s2 - 0; pos.x = p.x + lx * c; pos.z = p.z - lx * s2; fyaw = a2 + Math.PI; fpitch = -.05; sitting = { o: o };
    }
    function findInter() {
      if (!fps || sitting) { inter = null; return; }
      var best = null, bd = 1.8, fx = -Math.sin(fyaw), fz = -Math.cos(fyaw);
      objs.forEach(function (o) {
        var d = o.userData.def, p = o.userData.p; if (!(d.seat || d.door || d.juke || d.chest || d.farm)) return; if (Math.abs((p.l | 0) * F2 - gy) > 1.6) return;
        var dx = p.x - pos.x, dz = p.z - pos.z, dist = Math.hypot(dx, dz) - (d.w > 1.5 ? .6 : 0); if (dist > bd) return; if (dist > .6 && (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1) < .25) return;
        bd = dist; best = { k: d.door ? "door" : d.juke ? "juke" : d.chest ? "chest" : d.farm ? "farm" : "seat", o: o };
      });
      var dxd = -2.5 - pos.x, dzd = R - pos.z; if (Math.abs(gy) < 1 && Math.hypot(dxd, dzd) < 1.8 && Math.hypot(dxd, dzd) < bd) best = { k: "front" };
      var ld = shell.ladder; if (ld && !climb) { if (gy < 1 && Math.hypot(pos.x - ld.bx, pos.z - ld.bz) < 1.3) best = { k: "ladder", up: true }; else if (gy > F2 - .7 && Math.hypot(pos.x - ld.tx, pos.z - ld.tz) < 1.3) best = { k: "ladder", up: false }; }
      inter = best;
    }
    function doAct() {
      if (!fps) return; if (sitting) { standUp(); return; } if (!inter) return;
      if (inter.k === "farm") { if (window.YYFarm) YYFarm.open(YYFarm.keyOf(inter.o.userData.p)); else msg("Potager indisponible."); } else if (inter.k === "chest") { if (window.YYInv) YYInv.openChest(); else msg("Coffre indisponible."); } else if (inter.k === "juke") { if (window.YYJukebox) YYJukebox.open(); else msg("Jukebox indisponible."); } else if (inter.k === "seat") sitOn(inter.o); else if (inter.k === "door") { var g = inter.o.userData.inner; g.userData.open = !g.userData.open; } else if (inter.k === "front") shell.door.toggle(); else if (inter.k === "ladder") { var ld = shell.ladder; climb = { t: 0, from: gy, to: inter.up ? F2 : 0, x0: pos.x, z0: pos.z, x1: inter.up ? ld.bx : ld.tx, z1: inter.up ? ld.bz : ld.tz, xe: inter.up ? ld.tx : ld.bx, ze: inter.up ? ld.tz : ld.bz, yaw: Math.atan2(ld.iw[0], ld.iw[1]) }; }
    }
    $("pr").onclick = doAct;
    function actLabel() {
      if (sitting) return "Se lever  [F]"; if (!inter) return "";
      if (inter.k === "ladder") return (inter.up ? "Monter à l'échelle" : "Descendre l'échelle") + "  [F]";
      if (inter.k === "farm") return "Potager : planter, arroser, récolter  [F]"; if (inter.k === "chest") return "Ouvrir le coffre : ranger l'inventaire  [F]"; if (inter.k === "seat") return "S'asseoir  [F]"; if (inter.k === "juke") return "Jukebox : choisir la musique  [F]";
      var op = inter.k === "front" ? shell.door.open : inter.o.userData.inner.userData.open; return (op ? "Fermer la porte" : "Ouvrir la porte") + "  [F]";
    }
    function forceCycle() { var cur = YYJ.dayInfo().f; var nx = window.__yyForce === 0 ? 1 : window.__yyForce === 1 ? null : 0; window.__yyForce = nx; YYJ.force(nx); msg(nx === 0 ? "Nuit" : nx === 1 ? "Jour" : "Heure réelle (nuit de 19 h à 8 h)"); }

    /* boucle */
    var raf = 0, alive = true, t0 = performance.now(), tl = 0;
    function loop(now) {
      if (!alive) return; raf = requestAnimationFrame(loop); var t = (now - t0) / 1000, dt = Math.min(.1, t - tl); tl = t;
      if (fps) {
        walk(dt);
        if (climb) { climb.t += dt; var k = Math.min(1, climb.t / 1.5), k1 = Math.min(1, k * 3); pos.x = climb.x0 + (climb.x1 - climb.x0) * k1; pos.z = climb.z0 + (climb.z1 - climb.z0) * k1; gy = climb.from + (climb.to - climb.from) * Math.max(0, Math.min(1, (k - .2) / .8)); fyaw += Math.atan2(Math.sin(climb.yaw - fyaw), Math.cos(climb.yaw - fyaw)) * Math.min(1, dt * 6); if (k >= 1) { pos.x = climb.xe; pos.z = climb.ze; gy = climb.to; climb = null; } }
        var tgtY = climb ? gy : sitting ? sitY() : groundAt(pos.x, pos.z, gy); gy += (tgtY - gy) * Math.min(1, dt * (tgtY > gy ? 12 : 8)); if (Math.abs(tgtY - gy) < .002) gy = tgtY;
        findInter(); var lab = actLabel(), pe = $("pr"); if (lab) { pe.textContent = lab; pe.style.display = "block"; } else pe.style.display = "none";
        camera.rotation.order = "YXZ"; camera.position.set(pos.x, gy + (sitting ? .75 : 1.6), pos.z); camera.rotation.set(fpitch, fyaw, 0);
      } else { $("pr").style.display = "none";
        var er = (ek.d ? 1 : 0) - (ek.a || ek.q ? 1 : 0) + jx, ef = (ek.w || ek.z ? 1 : 0) - (ek.s ? 1 : 0) - jz;
        if (lastE && dragging && sel) { var ex = lastE.clientX, ey = lastE.clientY, W = innerWidth, Hh = innerHeight, m = 56; er += ex < m ? -(m - ex) / m : ex > W - m ? (ex - (W - m)) / m : 0; ef += ey < m + 40 ? (m + 40 - ey) / m : ey > Hh - m - 70 ? -(ey - (Hh - m - 70)) / m : 0; }
        if (er || ef) { var sp = dist * .9 * dt * (ek.shift ? 2.2 : 1), ln = Math.hypot(er, ef); if (ln > 1) { er /= ln; ef /= ln; } panBy(er * sp, ef * sp); if (dragging && sel && lastE) { var f2 = floorPt(lastE, (sel.userData.p.l | 0) * F2); if (f2) { var pp = sel.userData.p; pp.x = f2.x + dragging.dx; pp.z = f2.z + dragging.dz; if (sel.userData.def.wall) { pp.x = f2.x; pp.z = f2.z; } layoutAll(); box3.setFromObject(sel); } } }
        camera.position.set(tgt.x + Math.sin(yaw) * Math.cos(pitch) * dist, tgt.y + Math.sin(pitch) * dist, tgt.z + Math.cos(yaw) * Math.cos(pitch) * dist); camera.lookAt(tgt); }
      shell.update(t, dt, camera.position); shell.updateDoor(); if (lum) lum.frame(dt, fps ? pos.x : tgt.x, fps ? pos.z : tgt.z); var nf = shell.night == null ? 0 : shell.night, cands = [];
      objs.forEach(function (o) {
        var d = o.userData.def, a = o.userData.inner.userData.anim; if (a && o.visible) a(t);
        if (d.lamp && o.visible) { var v = new T.Vector3(); o.getWorldPosition(v); var rx = fps ? camera.position.x : tgt.x, rz = fps ? camera.position.z : tgt.z; if (fps && Math.abs((o.userData.p.l | 0) * F2 - gy) > 1.9) return;   /* meme etage que le joueur, sans fuite entre etages */ cands.push([Math.hypot(v.x - rx, v.z - rz), o, v]); }
      });
      cands.sort(function (p1, p2) { return p1[0] - p2[0]; });
      /* lampes : une grande source de lumiere douce et homogene par piece, plus forte la nuit */
      var kf = Math.min(1, dt * 3.5), ins = insideF() || (!fps && Math.abs(tgt.x) < R && Math.abs(tgt.z) < R ? 1 : 0);
      var lmp = cands[0], lampI = 0, lampC = 0xffe6b8;
      if (lmp) { var ld0 = lmp[1].userData.def.lamp, fall = 1 / (1 + lmp[0] * .07); lampI = ld0[1] * (.55 + nf * .75) * fall * .22 * ins; lampC = ld0[0]; }
      fillL.color.set(lampC); fillL.intensity += (lampI - fillL.intensity) * kf;
      /* la lumiere du jour entre par les fenetres */
      fillD.intensity += ((1 - nf) * .12 * ins - fillD.intensity) * kf;
      winM.color.copy(winNight).lerp(winDay, 1 - nf);   /* les vitres suivent le jour et la nuit */
      if (sel) box3.setFromObject(sel);
      if (VIS) {
        var nw = performance.now();
        Object.keys(peers).forEach(function (id) {
          var p = peers[id], g = p.g, kk = Math.min(1, dt * 10);
          if (nw - p.seen > 5000) { scene.remove(g); delete peers[id]; return; }
          g.position.x += (p.tx - g.position.x) * kk; g.position.z += (p.tz - g.position.z) * kk;
          var dy = p.tyaw - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); g.rotation.y += dy * kk;
          if (g.userData.tag) g.userData.tag.rotation.y = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z) - g.rotation.y;
          if (visitOpts && visitOpts.animate) visitOpts.animate(g, t);
        });
        if (visitOpts && visitOpts.onTick && nw - lastTick > 100) { lastTick = nw; visitOpts.onTick(pos.x, pos.z, fyaw); }
      }
      renderer.render(scene, camera); if (lum) lum.post();
    }
    raf = requestAnimationFrame(loop);
    cleanup = function () { alive = false; cancelAnimationFrame(raf); removeEventListener("resize", resize); removeEventListener("keydown", onKey, true); removeEventListener("keydown", onKeyF, true); removeEventListener("keyup", onKeyF, true); clearInterval(cdTimer); try { renderer.dispose(); } catch (e) {} };
    setMode("fps"); if (VIS) { $("quit").textContent = "⬅ Quitter la maison"; msg("Maison de " + ((visitOpts && visitOpts.owner) || "?")); } else startEditTimer(); if (!VIS && !H.placed.length) msg("Ta maison est vide : touche « ✏️ Édition » (10 s) ou la touche E, puis « 📦 Meubles ».");
  }

  var visitProxy = { setPeer: function (id, i) { if (visitCtl) visitCtl.setPeer(id, i); }, removePeer: function (id) { if (visitCtl) visitCtl.removePeer(id); }, close: function () { closeHome(); }, isOpen: function () { return !!homeHost; } };
  window.__yyHome = {
    open: function () { openHome(); }, close: closeHome, grant: function (id, n) { var H = loadH(); if (!BY[id]) return false; H.owned[id] = Math.max(H.owned[id] || 0, n || 1); saveH(H); return true; }, openShop: function (k) { openShop(k); }, get: loadH,
    openVisit: function (data, opts) { openHome(data || {}, opts || {}); return visitProxy; }, isOpen: function () { return !!homeHost; },
    compact: function () { var h = loadH(); return { floor: h.floor, wall: h.wall, ext: h.ext, floor2: h.floor2, stair: h.stair, placed: h.placed.map(function (p) { return { id: p.id, x: p.x, z: p.z, r: p.r, l: p.l || 0 }; }) }; }
  };
  var shops = window.__marcheShops = window.__marcheShops || [];
  shops[1] = { name: "Meubles de Gertrude", note: "pour ta maison d'Articleland", onClick: function () { openShop(); } };
  shops[3] = { name: "Jardinerie de Gertrude", note: "arbres · fleurs · animaux", onClick: function () { openShop("jardin"); } };
  shops[4] = { name: "Bâtisseur de Gertrude", note: "murets · portes · escaliers · étage", onClick: function () { openShop("travaux"); } };
})();
