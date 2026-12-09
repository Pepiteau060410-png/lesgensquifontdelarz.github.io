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
  var CATS = [["sieges", "Sièges"], ["tables", "Tables"], ["lits", "Lits"], ["rangement", "Rangements"], ["cuisine", "Cuisine"], ["deco", "Déco"], ["lumiere", "Lumières"], ["sols", "Sols"], ["murs", "Murs"]];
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

  /* ---------------- sauvegarde ---------------- */
  function loadH(raw, visit) {
    var o = null; if (raw) o = raw; else try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    var H = { v: 1, floor: "parquet", wall: "creme", owned: { chaise: 1, tabouret: 1 }, decor: { f_parquet: 1, w_creme: 1 }, placed: [] };
    if (visit) ITEMS.forEach(function (x) { if (x.decor) H.decor[x.id] = 1; });
    if (o && typeof o === "object") {
      if (o.owned && typeof o.owned === "object") { H.owned = {}; for (var k in o.owned) if (BY[k] && !BY[k].decor && o.owned[k] > 0) H.owned[k] = Math.floor(o.owned[k]); }
      if (o.decor && typeof o.decor === "object") { for (var j in o.decor) if (BY[j] && BY[j].decor) H.decor[j] = 1; }
      if (BY["f_" + o.floor] && H.decor["f_" + o.floor]) H.floor = o.floor;
      if (BY["w_" + o.wall] && H.decor["w_" + o.wall]) H.wall = o.wall;
      if (Array.isArray(o.placed)) o.placed.forEach(function (p) { if (p && BY[p.id] && !BY[p.id].decor && isFinite(p.x) && isFinite(p.z)) H.placed.push({ id: p.id, x: +p.x, z: +p.z, r: ((Math.floor(p.r) || 0) % 4 + 4) % 4 }); });
    }
    if (visit) { H.owned = {}; H.placed.forEach(function (p) { H.owned[p.id] = (H.owned[p.id] || 0) + 1; }); }
    H.placed = H.placed.filter(function (p, i) { var n = 0; for (var q = 0; q <= i; q++) if (H.placed[q].id === p.id) n++; return n <= (H.owned[p.id] || 0); });
    return H;
  }
  function saveH(H) { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch (e) {} }
  function coinR() { var o = null; try { o = JSON.parse(localStorage.getItem(COIN)); } catch (e) {} return { gc: o && o.gc > 0 ? Math.floor(o.gc) : 0, yole: o && o.yole > 0 ? Math.floor(o.yole) : 0 }; }
  function coinW(w) { try { localStorage.setItem(COIN, JSON.stringify(w)); } catch (e) {} }
  function nf(n) { return Math.floor(n).toLocaleString("fr-FR"); }

  /* ---------------- interface commune ---------------- */
  var UICSS = ":host{all:initial}*{box-sizing:border-box}#bg{position:fixed;inset:0;z-index:2147483647;font-family:'Courier New',monospace;color:#ffe9b8;touch-action:none}" +
    "button{font:inherit;font-size:14px;background:#ffd34d;color:#2b1d14;border:3px solid #2b1d14;box-shadow:3px 3px 0 #ff00c8;padding:7px 10px;cursor:pointer}button:active{transform:translate(3px,3px);box-shadow:none}button:disabled{opacity:.4;cursor:default}" +
    ".pan{background:#2b1d14;border:4px solid #ffd34d;box-shadow:6px 6px 0 #ff00c8}.top{position:absolute;left:0;right:0;top:0;padding:8px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;pointer-events:none}.top>*{pointer-events:auto}" +
    ".badge{background:#2b1d14;border:3px solid #ffd34d;padding:6px 10px;font-size:14px}.bar{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;padding:8px 10px;display:none;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:96vw}" +
    ".drawer{position:absolute;right:8px;top:58px;bottom:12px;width:min(300px,86vw);padding:10px;overflow:auto;display:none}.drawer h3{margin:0 0 8px;font-size:15px;color:#ffd34d}" +
    ".row{display:flex;align-items:center;gap:8px;padding:6px;border-bottom:1px solid #5a4020;cursor:pointer}.row:hover{background:#4a2f1a}.row .e{font-size:22px;width:30px;text-align:center}.row .n{flex:1;font-size:13px}.row .c{color:#ffd34d;font-size:13px}" +
    ".joy{position:absolute;left:18px;bottom:26px;width:110px;height:110px;border-radius:50%;border:3px solid #ffd34d;background:rgba(43,29,20,.45);display:none;touch-action:none}.joy i{position:absolute;left:35px;top:35px;width:40px;height:40px;border-radius:50%;background:#ffd34d}.hint{position:absolute;left:8px;bottom:12px;font-size:12px;opacity:.85;text-shadow:1px 1px 0 #000;max-width:46vw;pointer-events:none;color:#fff}#msg{position:absolute;left:50%;top:60px;transform:translateX(-50%);background:#2b1d14;border:3px solid #ffd34d;padding:6px 12px;display:none;font-size:14px;text-align:center}" +
    "canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none;display:block}" +
    ".shop{position:absolute;inset:0;background:rgba(10,6,20,.82);display:flex;align-items:center;justify-content:center;padding:10px}.sbox{width:min(720px,100%);max-height:100%;display:flex;flex-direction:column;padding:12px}.sbox h2{margin:0 0 6px;text-align:center;font-size:20px}" +
    ".tabs{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0}.tabs button{padding:5px 8px;font-size:12px}.tabs button.on{background:#ff00c8;color:#fff}.grid{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;padding:4px}" +
    ".card{background:#1a110b;border:2px solid #7a5a2a;padding:8px;text-align:center;font-size:12px;display:flex;flex-direction:column;gap:4px}.card .e{font-size:30px}.card .p{color:#ffd34d;font-size:14px}.card small{opacity:.7}.sw{display:inline-block;width:100%;height:18px;border:2px solid #000}";

  /* ---------------- boutique de meubles ---------------- */
  var shopHost = null;
  function openShop() {
    if (shopHost) return;
    var H = loadH(), cat = "sieges";
    shopHost = document.createElement("div"); shopHost.id = "meubles-host"; shopHost.style.visibility = "visible"; document.body.appendChild(shopHost);
    var sh = shopHost.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + UICSS + "</style><div id='bg'><div class='shop'><div class='sbox pan'><h2>Meubles de Gertrude</h2><div class='badge' style='text-align:center'>Solde : <b id='bal'>0</b> Gertrudecoin(s)</div><div class='tabs' id='tabs'></div><div class='grid' id='grid'></div><p id='sm' style='text-align:center;min-height:18px;margin:6px 0;color:#8dffb0;font-size:13px'></p><button id='x'>Fermer</button></div></div></div>";
    var $ = function (i) { return sh.getElementById(i); };
    function msg(m) { $("sm").textContent = m; }
    function draw() {
      var w = coinR(); $("bal").textContent = nf(w.gc);
      $("tabs").innerHTML = ""; CATS.forEach(function (c) { var b = document.createElement("button"); b.textContent = c[1]; if (c[0] === cat) b.className = "on"; b.onclick = function () { cat = c[0]; draw(); }; $("tabs").appendChild(b); });
      var g = $("grid"); g.innerHTML = "";
      ITEMS.filter(function (x) { return x.cat === cat; }).forEach(function (x) {
        var c = document.createElement("div"); c.className = "card"; var own, act;
        if (x.decor) { own = !!H.decor[x.id]; var on = (x.decor === "floor" ? H.floor : H.wall) === x.key; c.innerHTML = "<div class='sw' style='background:" + x.col + "'></div><b>" + x.name + "</b><div class='p'>" + (x.price ? x.price + " GC" : "Gratuit") + "</div><small>" + (own ? (on ? "Appliqué" : "Possédé") : "") + "</small>"; act = document.createElement("button"); act.textContent = own ? (on ? "Appliqué" : "Appliquer") : "Acheter"; act.disabled = on; }
        else { var n = H.owned[x.id] || 0; c.innerHTML = "<div class='e'>" + x.em + "</div><b>" + x.name + "</b><div class='p'>" + x.price + " GC</div><small>Possédé : " + n + "</small>"; act = document.createElement("button"); act.textContent = "Acheter"; act.disabled = w.gc < x.price; }
        act.onclick = function () {
          H = loadH(); var wl = coinR();
          if (x.decor && H.decor[x.id]) { H[x.decor] = x.key; saveH(H); msg(x.name + " appliqué."); draw(); return; }
          if (wl.gc < x.price) { msg("Pas assez de Gertrudecoins."); return; }
          wl.gc -= x.price; coinW(wl);
          if (x.decor) { H.decor[x.id] = 1; H[x.decor] = x.key; } else H.owned[x.id] = (H.owned[x.id] || 0) + 1;
          saveH(H); msg(x.name + " acheté" + (x.decor ? " et appliqué !" : " ! Il t'attend dans ta maison (Articleland).")); draw();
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
    var hr = new Date().getHours(), night = hr >= 20 || hr < 8;
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    sh.getElementById("bg").style.background = "#000";
    sh.getElementById("bg").innerHTML = "<canvas id='cv'></canvas><div class='top'><button id='quit'>⬅ Sortir</button><button id='bedit'>✏️ Édition <span id='cd'></span></button><button id='bvis' class='ed'>👁 Visite</button><button id='binv' class='ed'>📦 Meubles</button><button id='bdec' class='ed'>🎨 Sol & murs</button><button id='bz1' class='ed'>＋</button><button id='bz2' class='ed'>－</button><span class='badge ed' id='gcb'></span></div><div class='joy' id='joy'><i id='jk'></i></div>" +
      "<div id='msg'></div><div class='drawer pan' id='dr'></div><div class='bar pan' id='bar'><b id='sn'></b><button id='rl'>⟲</button><button id='rr'>⟳</button><button id='rm'>📦 Ranger</button><button id='ok'>✓</button></div><div class='hint' id='hint'></div>";
    var cv = $("cv"), renderer = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "low-power" });
    renderer.setPixelRatio(1);
    var LOWH = 240, RW = 320, RH = 240, UR = { value: new T.Vector2(160, 120) };
    var scene = new T.Scene(); scene.background = new T.Color(night ? 0x14102a : 0x8fd0ff);
    var camera = new T.PerspectiveCamera(70, 16 / 9, .12, 90);
    var yaw = .6, pitch = .85, dist = 13, tgt = new T.Vector3(0, 1, 0);
    function resize() { var w = innerWidth, h = innerHeight; RW = Math.max(160, Math.round(LOWH * w / h)); RH = LOWH; renderer.setSize(RW, RH, false); camera.aspect = w / h; camera.updateProjectionMatrix(); UR.value.set(RW / 2, RH / 2); }
    addEventListener("resize", resize); resize();
    function ps1(m) { m.onBeforeCompile = function (s) { s.uniforms.uRes = UR; s.vertexShader = "uniform vec2 uRes;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n if (gl_Position.w > 2.0) gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uRes + .5) / uRes * gl_Position.w;"); }; return m; }
    function mkTex(size, fn, rx, ry) {
      var c = document.createElement("canvas"); c.width = c.height = size; var g = c.getContext("2d"); fn(g, size);
      var t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.wrapS = t.wrapT = T.RepeatWrapping; if (rx) t.repeat.set(rx, ry || rx); return t;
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
    [[0, -R, 0], [0, R, Math.PI], [-R, 0, Math.PI / 2], [R, 0, -Math.PI / 2]].forEach(function (w) { var m = new T.Mesh(new T.PlaneGeometry(2 * R, WH), wallM); m.position.set(w[0], WH / 2, w[1]); m.rotation.y = w[2]; room.add(m); walls.push(m); });
    var ceil = new T.Mesh(new T.PlaneGeometry(2 * R, 2 * R), ps1(new T.MeshLambertMaterial({ map: mkTex(32, function (g, q) { g.fillStyle = "#f0e6cc"; g.fillRect(0, 0, q, q); spk(g, q, 60, "#ddd0b0", "#fffaf0"); }, 5, 5) }))); ceil.rotation.x = Math.PI / 2; ceil.position.y = WH; room.add(ceil);
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (b) { box(room, b[0] ? .3 : 2 * R, .1, b[0] ? 2 * R : .3, b[0] * (R - .15), WH - .1, b[1] * (R - .15), WD); });
    var gnd = new T.Mesh(new T.PlaneGeometry(80, 80), ps1(new T.MeshLambertMaterial({ map: mkTex(64, floorT.gazon, 30, 30) }))); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -.4; scene.add(gnd);
    function box(g, w, h, d, x, y, z, m) { var s = new T.Mesh(new T.BoxGeometry(w, h, d), m); s.position.set(x, y + h / 2, z); g.add(s); return s; }
    function cyl(g, rt, rb, h, x, y, z, m, seg) { var s = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 8), m); s.position.set(x, y + h / 2, z); g.add(s); return s; }
    function cylZ(g, r, dp, x, y, z, m) { var ge = new T.CylinderGeometry(r, r, dp, 14); ge.rotateX(Math.PI / 2); var s = new T.Mesh(ge, m); s.position.set(x, y, z); g.add(s); return s; }
    function sph(g, r, x, y, z, m) { var s = new T.Mesh(new T.SphereGeometry(r, 8, 6), m); s.position.set(x, y, z); g.add(s); return s; }
    function four(f) { f(-1, -1); f(1, -1); f(-1, 1); f(1, 1); }
    /* fenetres et porte */
    var winM = G(night ? 0x20305a : 0xbfe8ff);
    function win(x, z, ry) { var g = new T.Group(); box(g, 1.6, 1.3, .04, 0, -.65, 0, winM); box(g, .06, 1.3, .06, 0, -.65, .02, WD); box(g, 1.6, .06, .06, 0, -.03, .02, WD); box(g, 1.7, .08, .08, 0, -.7, .03, WD); g.position.set(x, 1.9, z); g.rotation.y = ry; room.add(g); }
    win(2, -R + .03, 0); win(-R + .03, 1, Math.PI / 2); win(R - .03, -1.5, -Math.PI / 2);
    (function () { var g = new T.Group(); box(g, 1, 2.1, .05, 0, 0, 0, DK); sph(g, .05, .35, 1.0, .05, G(0xffd34d)); g.position.set(-2.5, 0, R - .03); g.rotation.y = Math.PI; room.add(g); })();
    [[0, -R + .06, 0, 2 * R, .1], [0, R - .06, 0, 2 * R, .1]].forEach(function (b) { box(room, b[3], .15, .1, b[0], 0, b[1], WD); });
    box(room, .1, .15, 2 * R, -R + .06, 0, 0, WD); box(room, .1, .15, 2 * R, R - .06, 0, 0, WD);

    /* lumieres */
    scene.add(new T.HemisphereLight(night ? 0x9a9ad0 : 0xffffff, 0xb0a090, night ? 1.0 : 1.35)); scene.add(new T.AmbientLight(0xffffff, night ? .35 : .4));
    var sun = new T.DirectionalLight(night ? 0x8a9aff : 0xfff2d0, night ? .45 : .8); sun.position.set(4, 8, 5); scene.add(sun);
    var pls = []; for (var i = 0; i < 4; i++) { var pl = new T.PointLight(0xffffff, 0, 8); scene.add(pl); pls.push(pl); }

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

    /* objets places */
    var objs = [], sel = null, dragging = null;
    function inside(o, x, z) { var p = o.userData.p, d = o.userData.def, dx = x - p.x, dz = z - p.z, c = Math.cos(-p.r * Math.PI / 2), s = Math.sin(-p.r * Math.PI / 2), lx = dx * c + dz * s, lz = -dx * s + dz * c; return Math.abs(lx) <= d.w / 2 && Math.abs(lz) <= d.d / 2; }
    function surface(x, z, ex) { var y = 0; objs.forEach(function (o) { var d = o.userData.def; if (o === ex || d.wall || d.ceil || d.small || d.flat || !(d.top > 0)) return; if (inside(o, x, z)) y = Math.max(y, d.top); }); return y; }
    function layout(o) {
      var p = o.userData.p, d = o.userData.def, y = 0;
      if (d.wall) { if (Math.abs(p.x) > Math.abs(p.z)) { p.x = p.x < 0 ? -R + d.d / 2 + .05 : R - d.d / 2 - .05; p.r = p.x < 0 ? 1 : 3; p.z = Math.max(-R + .6, Math.min(R - .6, p.z)); } else { p.z = p.z < 0 ? -R + d.d / 2 + .05 : R - d.d / 2 - .05; p.r = p.z < 0 ? 0 : 2; p.x = Math.max(-R + .6, Math.min(R - .6, p.x)); } y = d.wy || 1.5; }
      else { var odd = p.r % 2, hw = (odd ? d.d : d.w) / 2 + .05, hd = (odd ? d.w : d.d) / 2 + .05; p.x = Math.max(-R + hw, Math.min(R - hw, p.x)); p.z = Math.max(-R + hd, Math.min(R - hd, p.z)); p.x = Math.round(p.x * 4) / 4; p.z = Math.round(p.z * 4) / 4; if (d.ceil) y = WH; else if (d.flat) y = .01; else if (d.small) y = surface(p.x, p.z, o); }
      o.position.set(p.x, y, p.z); o.rotation.y = p.r * Math.PI / 2;
    }
    function layoutAll() { objs.forEach(layout); }
    var animL = [];
    function make(p) {
      var d = BY[p.id], o = new T.Group(), g = new T.Group(); d.b(g); o.add(g); o.userData = { p: p, def: d, inner: g }; scene.add(o); objs.push(o); layout(o); return o;
    }
    H.placed.forEach(make); layoutAll();
    var box3 = new T.BoxHelper(new T.Object3D(), 0xffe600); box3.visible = false; scene.add(box3);
    function remaining(id) { var n = H.owned[id] || 0; H.placed.forEach(function (p) { if (p.id === id) n--; }); return n; }
    var msgT = 0; function msg(m) { var e = $("msg"); e.textContent = m; e.style.display = "block"; clearTimeout(msgT); msgT = setTimeout(function () { e.style.display = "none"; }, 2600); }
    function persist() { if (!VIS) saveH(H); }
    function select(o) { sel = o; if (o) { box3.setFromObject(o); box3.visible = true; $("sn").textContent = o.userData.def.name; $("bar").style.display = "flex"; $("rl").disabled = $("rr").disabled = !!o.userData.def.wall; } else { box3.visible = false; $("bar").style.display = "none"; } }
    function place(id) {
      if (remaining(id) < 1) return; var d = BY[id], p = { id: id, x: 0, z: d.wall ? -R : 0, r: 0 };
      if (!d.wall) { for (var k = 0; k < 30 && objs.some(function (o) { return Math.abs(o.userData.p.x - p.x) < .3 && Math.abs(o.userData.p.z - p.z) < .3 && !o.userData.def.wall; }); k++) { p.x = ((k % 5) - 2) * .75; p.z = (Math.floor(k / 5) - 1) * .75; } }
      H.placed.push(p); var o = make(p); layoutAll(); select(o); persist(); drawDrawer(); $("dr").style.display = "none"; mode = "";
    }
    function removeSel() { if (!sel) return; var i = objs.indexOf(sel); scene.remove(sel); objs.splice(i, 1); H.placed.splice(H.placed.indexOf(sel.userData.p), 1); select(null); layoutAll(); persist(); drawDrawer(); }
    var mode = "";
    function drawDrawer() {
      var dr = $("dr"); dr.innerHTML = "";
      if (mode === "inv") {
        dr.innerHTML = "<h3>Mes meubles (touche pour poser)</h3>"; var any = 0;
        ITEMS.forEach(function (x) { if (x.decor) return; var n = remaining(x.id); if (n < 1) return; any = 1; var r = document.createElement("div"); r.className = "row"; r.innerHTML = "<span class='e'>" + x.em + "</span><span class='n'>" + x.name + "</span><span class='c'>x" + n + "</span>"; r.onclick = function () { place(x.id); }; dr.appendChild(r); });
        if (!any) { var p = document.createElement("p"); p.textContent = "Rien à poser. Achète des meubles dans la boutique n°2 du Grand Marché (Articleland → Gare → Marché), avec des Gertrudecoins."; p.style.fontSize = "13px"; dr.appendChild(p); }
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
    cv.addEventListener("pointerdown", function (e) {
      cv.setPointerCapture(e.pointerId); ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; if (fps) return; var ids = Object.keys(ptr);
      if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]]; pinch = Math.hypot(a.x - b.x, a.y - b.y); down = null; dragging = null; return; }
      var o = pick(e); down = { x: e.clientX, y: e.clientY, t: Date.now(), o: o, moved: false };
      if (o && o === sel) { var f = floorPt(e, 0); dragging = { dx: f ? o.userData.p.x - f.x : 0, dz: f ? o.userData.p.z - f.z : 0 }; }
    });
    cv.addEventListener("pointermove", function (e) {
      var q = ptr[e.pointerId]; if (!q) return; if (fps) { fyaw -= (e.clientX - q.x) * .006; fpitch = Math.max(-1.2, Math.min(1.2, fpitch - (e.clientY - q.y) * .006)); q.x = e.clientX; q.y = e.clientY; return; } var ids = Object.keys(ptr);
      if (ids.length === 2) { ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; var a = ptr[ids[0]], b = ptr[ids[1]], d2 = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) dist = Math.max(5, Math.min(22, dist * pinch / d2)); pinch = d2; return; }
      var dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true;
      if (dragging && sel) { var f = floorPt(e, 0); if (f) { var p = sel.userData.p; p.x = f.x + dragging.dx; p.z = f.z + dragging.dz; if (sel.userData.def.wall) { p.x = f.x; p.z = f.z; } layoutAll(); box3.setFromObject(sel); } }
      else { yaw -= dx * .008; pitch = Math.max(.3, Math.min(1.35, pitch + dy * .006)); }
    });
    function up(e) {
      delete ptr[e.pointerId]; if (Object.keys(ptr).length < 2) pinch = 0;
      if (dragging && sel) { persist(); } dragging = null;
      if (down && !down.moved && Date.now() - down.t < 500) { select(down.o); }
      down = null;
    }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", function (e) { e.preventDefault(); dist = Math.max(5, Math.min(22, dist + e.deltaY * .01)); }, { passive: false });
    function rot(n) { if (!sel || sel.userData.def.wall) return; var p = sel.userData.p; p.r = (p.r + n + 4) % 4; layoutAll(); box3.setFromObject(sel); persist(); }
    $("rl").onclick = function () { rot(-1); }; $("rr").onclick = function () { rot(1); }; $("rm").onclick = removeSel; $("ok").onclick = function () { select(null); };
    $("binv").onclick = function () { mode = mode === "inv" ? "" : "inv"; drawDrawer(); }; $("bdec").onclick = function () { mode = mode === "dec" ? "" : "dec"; drawDrawer(); };
    $("bz1").onclick = function () { dist = Math.max(5, dist - 1.5); }; $("bz2").onclick = function () { dist = Math.min(22, dist + 1.5); }; $("quit").onclick = closeHome;
    sh.getElementById("bg").addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    function onKey(e) {
      if (e.key === "Escape") { if (sel) select(null); else closeHome(); return; }
      if (fps || !sel) return; var p = sel.userData.p, k = e.key;
      if (k === "ArrowLeft") p.x -= .25; else if (k === "ArrowRight") p.x += .25; else if (k === "ArrowUp") p.z -= .25; else if (k === "ArrowDown") p.z += .25; else if (k === "q" || k === "Q") return rot(-1); else if (k === "e" || k === "E") return rot(1); else if (k === "Delete" || k === "Backspace") return removeSel(); else return;
      e.preventDefault(); layoutAll(); box3.setFromObject(sel); persist();
    }
    addEventListener("keydown", onKey, true);

    /* mode visite (premiere personne) / edition */
    var fps = true, fyaw = 0, fpitch = 0, pos = { x: -2.5, z: 3.8 }, keys = {}, jx = 0, jz = 0, coarse = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches), editTimer = 0, cdTimer = 0;
    function setMode(m) {
      fps = m === "fps"; select(null); mode = ""; drawDrawer(); down = null; dragging = null;
      [].forEach.call(sh.querySelectorAll(".ed"), function (e) { e.style.display = fps ? "none" : ""; });
      $("bedit").style.display = fps && editTimer ? "" : "none"; $("joy").style.display = fps && coarse ? "block" : "none";
      $("hint").textContent = fps && VIS ? "Maison de " + ((visitOpts && visitOpts.owner) || "?") + " · glisse pour regarder · ZQSD / joystick pour marcher · Échap : sortir" : fps ? "Glisse pour regarder · ZQSD / WASD / flèches ou joystick pour marcher · E : mode édition" : "Glisse pour tourner la vue · touche un meuble pour le choisir, puis fais-le glisser";
      if (!fps) { yaw = fyaw + Math.PI; pitch = .85; }
    }
    function startEditTimer() {
      var left = 10; editTimer = 1; $("bedit").style.display = ""; $("cd").textContent = "(" + left + ")";
      cdTimer = setInterval(function () { left--; $("cd").textContent = "(" + left + ")"; if (left <= 0) { clearInterval(cdTimer); editTimer = 0; if (fps) $("bedit").style.display = "none"; } }, 1000);
    }
    $("bedit").onclick = function () { setMode("edit"); }; $("bvis").onclick = function () { setMode("fps"); };
    var jp = null;
    function joyMove(e) { var r = $("joy").getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } jx = x; jz = y; $("jk").style.left = (35 + x * 35) + "px"; $("jk").style.top = (35 + y * 35) + "px"; }
    $("joy").addEventListener("pointerdown", function (e) { e.stopPropagation(); jp = e.pointerId; $("joy").setPointerCapture(e.pointerId); joyMove(e); });
    $("joy").addEventListener("pointermove", function (e) { if (jp === e.pointerId) joyMove(e); });
    function joyEnd(e) { if (jp === e.pointerId) { jp = null; jx = jz = 0; $("jk").style.left = "35px"; $("jk").style.top = "35px"; } }
    $("joy").addEventListener("pointerup", joyEnd); $("joy").addEventListener("pointercancel", joyEnd);
    function onKeyF(e) {
      if (VIS) e.stopPropagation();
      if (!fps) return; var k = e.key.toLowerCase(); if (e.type === "keyup") { delete keys[k]; return; }
      if (k === "e" && !VIS) { setMode("edit"); e.preventDefault(); e.stopPropagation(); return; }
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
    function walk(dt) {
      var f = (keys.w || keys.z || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - jz, sd = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.q || keys.arrowleft ? 1 : 0) + jx;
      if (!f && !sd) return; var l = Math.hypot(f, sd); if (l > 1) { f /= l; sd /= l; }
      var sp = 2.8 * dt, fx = -Math.sin(fyaw), fz = -Math.cos(fyaw), rx = Math.cos(fyaw), rz = -Math.sin(fyaw);
      pos.x += (fx * f + rx * sd) * sp; pos.z += (fz * f + rz * sd) * sp;
      var rad = .3; pos.x = Math.max(-R + rad, Math.min(R - rad, pos.x)); pos.z = Math.max(-R + rad, Math.min(R - rad, pos.z));
      objs.forEach(function (o) {
        var d = o.userData.def, p = o.userData.p; if (d.wall || d.ceil || d.small || d.flat) return;
        var c = Math.cos(-p.r * Math.PI / 2), s2 = Math.sin(-p.r * Math.PI / 2), dx = pos.x - p.x, dz = pos.z - p.z, lx = dx * c + dz * s2, lz = -dx * s2 + dz * c, hx = d.w / 2 + rad, hz = d.d / 2 + rad;
        if (Math.abs(lx) < hx && Math.abs(lz) < hz) { if (hx - Math.abs(lx) < hz - Math.abs(lz)) lx = lx < 0 ? -hx : hx; else lz = lz < 0 ? -hz : hz; var c2 = Math.cos(p.r * Math.PI / 2), s3 = Math.sin(p.r * Math.PI / 2); pos.x = p.x + lx * c2 + lz * s3; pos.z = p.z - lx * s3 + lz * c2; }
      });
    }

    /* boucle */
    var raf = 0, alive = true, t0 = performance.now(), tl = 0;
    function loop(now) {
      if (!alive) return; raf = requestAnimationFrame(loop); var t = (now - t0) / 1000, dt = Math.min(.1, t - tl); tl = t;
      if (fps) { walk(dt); camera.rotation.order = "YXZ"; camera.position.set(pos.x, 1.6, pos.z); camera.rotation.set(fpitch, fyaw, 0); } else { camera.position.set(tgt.x + Math.sin(yaw) * Math.cos(pitch) * dist, tgt.y + Math.sin(pitch) * dist, tgt.z + Math.cos(yaw) * Math.cos(pitch) * dist); camera.lookAt(tgt); }
      var li = 0; objs.forEach(function (o) {
        var d = o.userData.def, a = o.userData.inner.userData.anim; if (a) a(t);
        if (d.lamp && li < 4) { var l = pls[li++], v = new T.Vector3(); o.getWorldPosition(v); l.position.set(v.x, v.y + d.lamp[3], v.z); l.color.set(d.lamp[0]); l.intensity = d.lamp[1] * (night ? 2.2 : 1.1) * (1 + Math.sin(t * 9 + li) * .04); l.distance = d.lamp[2]; }
      });
      for (; li < 4; li++) pls[li].intensity = 0;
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
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);
    cleanup = function () { alive = false; cancelAnimationFrame(raf); removeEventListener("resize", resize); removeEventListener("keydown", onKey, true); removeEventListener("keydown", onKeyF, true); removeEventListener("keyup", onKeyF, true); clearInterval(cdTimer); try { renderer.dispose(); } catch (e) {} };
    setMode("fps"); if (VIS) { $("quit").textContent = "⬅ Quitter la maison"; msg("Maison de " + ((visitOpts && visitOpts.owner) || "?")); } else startEditTimer(); if (!VIS && !H.placed.length) msg("Ta maison est vide : touche « ✏️ Édition » (10 s) ou la touche E, puis « 📦 Meubles ».");
  }

  var visitProxy = { setPeer: function (id, i) { if (visitCtl) visitCtl.setPeer(id, i); }, removePeer: function (id) { if (visitCtl) visitCtl.removePeer(id); }, close: function () { closeHome(); }, isOpen: function () { return !!homeHost; } };
  window.__yyHome = {
    open: function () { openHome(); }, close: closeHome, openShop: openShop, get: loadH,
    openVisit: function (data, opts) { openHome(data || {}, opts || {}); return visitProxy; }, isOpen: function () { return !!homeHost; },
    compact: function () { var h = loadH(); return { floor: h.floor, wall: h.wall, placed: h.placed.map(function (p) { return { id: p.id, x: p.x, z: p.z, r: p.r }; }) }; }
  };
  var shops = window.__marcheShops = window.__marcheShops || [];
  shops[1] = { name: "Meubles de Gertrude", note: "pour ta maison d'Articleland", onClick: function () { openShop(); } };
})();
