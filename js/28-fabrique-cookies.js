/* ==========================================================================
   LA FABRIQUE DE COOKIES : un kiosque (cuire a la main), une fabrique a acheter,
   et dedans un vrai cookie clicker (batiments, ameliorations, cookies dores,
   succes, ascension, sauvegarde automatique, production hors ligne).
   Ouverture : window.__openCookie(onClose)
   ========================================================================== */
(function () {
  "use strict";
  var KEY = "yyCookie", FACTORY_PRICE = 1000, SUF = ["", " k", " M", " Md", " Bn", " Bd", " Tn", " Td", " Qn", " Qd"], firstFac = true;
  var host, root, $, S, open = false, view = "hub", tab = "B", amt = 1, last = 0, uiT = 0, saveT = 0, rainT = 0, goldT = 40, buffs = [], onClose = null, raf = 0;

  /* ---------- donnees ---------- */
  var BL = [
    { n: "Curseur", p: 15, c: .1, ic: "cur", d: "Un doigt de plus qui clique pour toi." },
    { n: "Mamie", p: 100, c: 1, ic: "mam", d: "Elle petrit sans jamais se plaindre." },
    { n: "Ferme à cookies", p: 1100, c: 8, ic: "farm", d: "On y cultive des champignons au chocolat." },
    { n: "Mine de pépites", p: 12000, c: 47, ic: "mine", d: "Les Aracnus creusent, tu encaisses." },
    { n: "Usine", p: 130000, c: 260, ic: "fact", d: "Le chef de chaîne s'appelle KaplouTch." },
    { n: "Taverne de Dove", p: 1.4e6, c: 1400, ic: "bank", d: "Chaque pinte de lait finit en cookies." },
    { n: "Temple de Frenegonde", p: 2e7, c: 7800, ic: "temp", d: "On y prie le grand cookie." },
    { n: "Tour de Dracula", p: 3.3e8, c: 44000, ic: "tow", d: "Il cuit la nuit, il dort le jour." },
    { n: "Montgolfière", p: 5.1e9, c: 260000, ic: "bal", d: "Livraison express au-dessus de la forêt." },
    { n: "Alambic d'Aracnus", p: 7.5e10, c: 1.6e6, ic: "alc", d: "Transforme la sueur en pâte à cookie." },
    { n: "Portail du Nid", p: 1e12, c: 1e7, ic: "por", d: "Des cookies d'une autre dimension." }
  ];
  var PAL = { k: "#2b1d14", w: "#fff8e8", y: "#ffd24a", o: "#cf7a30", r: "#b8452f", b: "#6b4423", g: "#4f9d4a", s: "#a9a9b0", c: "#8fc4e6", p: "#9a62c8", t: "#e8b878", d: "#4d5666" };
  var BMP = {
    cur: ["k.......", "kk......", "kwk.....", "kwwk....", "kwwwk...", "kwwkkk..", "kkwk....", "..kk...."],
    mam: ["..ssss..", ".ssssss.", ".sttttt.", ".tkttkt.", ".tttttt.", "..trrt..", ".rrrrrr.", ".rrrrrr."],
    farm: ["...rr...", "..rrrr..", ".rrrrrr.", "rrrrrrrr", "rrwwwwrr", "rrwkkwrr", "rrwkkwrr", "bbbbbbbb"],
    mine: ["........", "...yy...", "..yyyy..", ".yyoyyy.", "yyyyyoyy", "yoyyyyyy", "kkkkkkkk", "........"],
    fact: [".s..s...", ".s..s.ss", ".ssss.ss", "ssssssss", "scscscss", "ssssssss", "scscssdd", "ssssssdd"],
    bank: ["...yy...", "..yyyy..", ".yyyyyy.", "yyyyyyyy", ".w.w.w.w", ".w.w.w.w", ".w.w.w.w", "wwwwwwww"],
    temp: ["...pp...", "..pppp..", ".pppppp.", "pppppppp", ".pwpwpw.", ".pwpwpw.", ".pwpwpw.", "pppppppp"],
    tow: ["...pp...", "..pppp..", "...dd...", "..dddd..", "..dcdd..", "..dddd..", "..dddd..", ".dddddd."],
    bal: ["..rrrr..", ".rrwwrr.", "rrrwwrrr", "rrrwwrrr", ".rrwwrr.", "..r..r..", "..bbbb..", "..bbbb.."],
    alc: ["...ww...", "...ww...", "..wccw..", ".wccccw.", ".wcggcw.", ".wggggw.", "..wwww..", "........"],
    por: ["..pppp..", ".pccccp.", "pcckkccp", "pckkkkcp", "pckkkkcp", "pcckkccp", ".pccccp.", "..pppp.."]
  };
  function bmp(k, px) {
    var s = '<svg viewBox="0 0 8 8" shape-rendering="crispEdges" width="' + px + '" height="' + px + '">', rows = BMP[k], x, y, ch;
    for (y = 0; y < 8; y++) for (x = 0; x < 8; x++) { ch = rows[y].charAt(x); if (ch !== ".") s += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + PAL[ch] + '"/>'; }
    return s + "</svg>";
  }
  function cookieSVG(gold) {
    var s = '<svg viewBox="0 0 32 32" shape-rendering="crispEdges">', x, y, dx, dy, d, col;
    var A = gold ? ["#fff0a0", "#ffd24a", "#e6a817", "#a8740c", "#7a4e08"] : ["#e0a050", "#d08a3c", "#b9772f", "#8a5524", "#3a1f10"];
    for (y = 0; y < 32; y++) for (x = 0; x < 32; x++) {
      dx = x - 15.5; dy = y - 15.5; d = Math.sqrt(dx * dx + dy * dy);
      if (d <= 14.5) { col = d > 13 ? A[3] : d > 11.5 ? A[2] : (dx + dy < -6 ? A[0] : A[1]); s += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + col + '"/>'; }
      else if (d <= 15.7) s += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#2b1d14"/>';
    }
    [[9, 9, 3, 2], [19, 7, 2, 3], [14, 14, 3, 3], [7, 18, 3, 2], [21, 17, 3, 3], [13, 23, 3, 2], [23, 23, 2, 2], [17, 10, 2, 2], [10, 14, 2, 2], [26, 12, 2, 2]].forEach(function (c) {
      s += '<rect x="' + c[0] + '" y="' + c[1] + '" width="' + c[2] + '" height="' + c[3] + '" fill="' + A[4] + '"/><rect x="' + c[0] + '" y="' + c[1] + '" width="1" height="1" fill="' + (gold ? "#fff" : "#6b3a1c") + '"/>';
    });
    return s + "</svg>";
  }
  var COOKIE_URI = "url(\"data:image/svg+xml," + encodeURIComponent(cookieSVG(false)) + "\")";

  /* ---------- ameliorations ---------- */
  var UP = [];
  [[100, "Doigts renforcés"], [500, "Gants de pâtissier"], [1e4, "Pouces d'acier"], [1e5, "Main de maître"], [1e7, "Poigne d'Aracnus"]].forEach(function (a, k) {
    UP.push({ id: "c" + (k + 1), n: a[1], d: "Tes clics rapportent 2 fois plus.", c: a[0], ic: "cur", ok: function () { return S.total >= a[0] / 4; } });
  });
  [[5e4, "Doigts de fée"], [5e6, "Doigts de sorcier"], [5e8, "Doigts du Nid"]].forEach(function (a, k) {
    UP.push({ id: "f" + (k + 1), n: a[1], d: "Chaque clic rapporte en plus 1 % de ta production par seconde.", c: a[0], ic: "cur", ok: function () { return S.total >= a[0] / 4; } });
  });
  [[2e4, "Sucre glace"], [2e6, "Pépites premium"], [2e8, "Farine sacrée"]].forEach(function (a, k) {
    UP.push({ id: "g" + (k + 1), n: a[1], d: "+10 % de production sur toute la fabrique.", c: a[0], ic: "bank", ok: function () { return S.total >= a[0] / 4; } });
  });
  UP.push({ id: "gold1", n: "Trèfle à quatre feuilles", d: "Les cookies dorés apparaissent plus souvent et restent deux fois plus longtemps.", c: 777777, ic: "mine", ok: function () { return S.gold >= 1; } });
  var TIER = [[1, 10, "Recette améliorée"], [5, 50, "Équipe de nuit"], [25, 500, "Ingrédients bio"], [50, 5000, "Superviseurs Aracnus"]];
  BL.forEach(function (b, i) {
    TIER.forEach(function (t, k) {
      UP.push({ id: "b" + i + "t" + k, n: b.n + " : " + t[2], d: b.n + " produit 2 fois plus.", c: b.p * t[1], ic: b.ic, ok: function () { return S.b[i] >= t[0]; } });
    });
  });

  /* ---------- succes ---------- */
  var ACH = [];
  var TOT = [[1, "Première miette"], [100, "Un goûter"], [1e3, "Boîte de biscuits"], [1e4, "Charrette de cookies"], [1e5, "Fleuve de chocolat"], [1e6, "Millionnaire sucré"], [1e7, "Carie assurée"], [1e8, "Montagne de sucre"], [1e9, "Océan de pépites"], [1e10, "Légende du Nid"], [1e11, "Gardien du grand four"], [1e12, "Dieu du biscuit"]];
  TOT.forEach(function (t, i) { ACH.push({ id: "t" + i, n: t[1], d: "Cuire " + fmt(t[0]) + " cookies au total.", t: function () { return S.total >= t[0]; } }); });
  [[1, "Premier clic"], [100, "Doigt agile"], [1e3, "Crampe au poignet"], [1e4, "Clic compulsif"], [1e5, "Souris en feu"]].forEach(function (t, i) { ACH.push({ id: "k" + i, n: t[1], d: "Cliquer " + fmt(t[0]) + " fois sur le gros cookie.", t: function () { return S.clicks >= t[0]; } }); });
  BL.forEach(function (b, i) {
    [[1, "Premier"], [10, "Dizaine de"], [50, "Armée de"]].forEach(function (t) {
      ACH.push({ id: "n" + i + "_" + t[0], n: t[1] + " " + b.n.toLowerCase().replace(/^(le|la|l')\s?/, ""), d: "Posséder " + t[0] + " " + b.n + (t[0] > 1 ? "s" : "") + ".", t: function () { return S.b[i] >= t[0]; } });
    });
  });
  [[1, "Doré"], [7, "Chanceux"], [27, "Chasseur d'or"], [77, "Midas"]].forEach(function (t, i) { ACH.push({ id: "o" + i, n: t[1], d: "Cliquer sur " + t[0] + " cookie" + (t[0] > 1 ? "s" : "") + " doré" + (t[0] > 1 ? "s" : "") + ".", t: function () { return S.gold >= t[0]; } }); });
  [[1, "Ça tourne"], [10, "Petite cadence"], [100, "Cadence de croisière"], [1e3, "Production de masse"], [1e4, "Industrie"], [1e5, "Chaîne sans fin"], [1e6, "Cuisson cosmique"]].forEach(function (t, i) { ACH.push({ id: "p" + i, n: t[1], d: "Produire " + fmt(t[0]) + " cookies par seconde.", t: function () { return baseCps() >= t[0]; } }); });
  ACH.push({ id: "asc", n: "Renaissance", d: "Faire une ascension.", t: function () { return S.asc >= 1; } });

  /* ---------- etat ---------- */
  function def() { return { cookies: 0, total: 0, run: 0, clicks: 0, owned: false, b: [], up: {}, ach: {}, gold: 0, pep: 0, asc: 0, t: Date.now(), snd: true }; }
  function load() {
    var d = def(), o = null;
    try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (o && typeof o === "object") for (var k in d) if (o[k] !== undefined && typeof o[k] === typeof d[k] && o[k] !== null) d[k] = o[k];
    for (var i = 0; i < BL.length; i++) d.b[i] = +d.b[i] > 0 ? Math.floor(d.b[i]) : 0;
    ["cookies", "total", "run", "clicks", "gold", "pep", "asc"].forEach(function (k) { if (!isFinite(d[k]) || d[k] < 0) d[k] = 0; });
    return d;
  }
  function save() { try { S.t = Date.now(); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- calculs ---------- */
  function countAch() { var n = 0; for (var k in S.ach) n++; return n; }
  function tierMult(i) { var m = 1; for (var k = 0; k < 4; k++) if (S.up["b" + i + "t" + k]) m *= 2; return m; }
  function globMult() { var m = (1 + .01 * countAch()) * (1 + .02 * S.pep); ["g1", "g2", "g3"].forEach(function (k) { if (S.up[k]) m *= 1.1; }); return m; }
  function unitCps(i) { return BL[i].c * tierMult(i) * globMult(); }
  function baseCps() { var s = 0; for (var i = 0; i < BL.length; i++) s += S.b[i] * BL[i].c * tierMult(i); return s * globMult(); }
  function buffMult() { var m = 1; buffs.forEach(function (b) { if (b.k === "frenzy") m *= 7; }); return m; }
  function cps() { return baseCps() * buffMult(); }
  function clickPow() {
    var m = 1, k, pct = 0; for (k = 1; k <= 5; k++) if (S.up["c" + k]) m *= 2; for (k = 1; k <= 3; k++) if (S.up["f" + k]) pct += .01;
    var p = (m + baseCps() * pct) * (1 + .02 * S.pep) * buffMult(); buffs.forEach(function (b) { if (b.k === "click") p *= 777; }); return p;
  }
  function bulkCost(i, q) { var o = S.b[i]; return Math.ceil(BL[i].p * Math.pow(1.15, o) * (Math.pow(1.15, q) - 1) / .15); }
  function maxQ(i) { var o = S.b[i], u = BL[i].p * Math.pow(1.15, o); return Math.max(0, Math.floor(Math.log(S.cookies * .15 / u + 1) / Math.log(1.15))); }
  function ascGain() { return Math.floor(Math.pow(Math.max(0, S.run) / 1e9, 1 / 3)); }

  /* ---------- affichage des nombres ---------- */
  function fmt(n, dec) {
    if (!isFinite(n)) return "∞"; if (n < 0) n = 0;
    if (n < 1000) return dec && n < 10 ? (Math.floor(n * 10) / 10).toString().replace(".", ",") : String(Math.floor(n));
    var e = Math.min(SUF.length - 1, Math.floor(Math.log(n) / Math.log(1000))), v = n / Math.pow(1000, e);
    return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace(".", ",") + SUF[e];
  }
  function fmtInt(n) { return n < 1e9 ? Math.floor(n).toLocaleString("fr-FR") : fmt(n); }

  /* ---------- sons ---------- */
  var AC = null, lastPop = 0;
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} return AC; }
  function tn(f, d, type, v, to, when) {
    if (!S || !S.snd) return; var a = ac(); if (!a) return; var t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
  }
  var SND = {
    pop: function () { var n = performance.now(); if (n - lastPop < 45) return; lastPop = n; tn(260 + Math.random() * 80, .07, "triangle", .07, 120); tn(900 + Math.random() * 300, .03, "square", .015); },
    buy: function () { tn(523, .08, "square", .05); tn(784, .12, "square", .05, 0, .07); },
    nope: function () { tn(150, .12, "square", .05, 90); },
    gold: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tn(f, .25, "triangle", .06, 0, i * .07); }); },
    ach: function () { [659, 784, 1047].forEach(function (f, i) { tn(f, .2, "square", .045, 0, i * .09); }); },
    up: function () { tn(440, .1, "square", .05); tn(660, .1, "square", .05, 0, .08); tn(990, .16, "square", .05, 0, .16); },
    asc: function () { [262, 330, 392, 523, 659, 784, 1047].forEach(function (f, i) { tn(f, .35, "triangle", .06, f * 1.5, i * .1); }); }
  };

  /* ---------- decor DOM ---------- */
  var CSS = "\
:host{all:initial}*{box-sizing:border-box}\
#root{position:fixed;inset:0;z-index:2147483647;display:none;font-family:'Courier New',Courier,monospace;color:#2b1d14;background:linear-gradient(#3a2418,#1f120b);overflow:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}\
#root.on{display:block}\
.scr{position:absolute;inset:0;display:flex;flex-direction:column;padding:inherit}\
.scr[hidden]{display:none}\
#rain{position:absolute;inset:0;overflow:hidden;pointer-events:none}\
#rain i{position:absolute;top:-40px;width:28px;height:28px;background:" + COOKIE_URI + " center/contain no-repeat;image-rendering:pixelated;opacity:.22;animation:fall linear forwards}\
@keyframes fall{to{transform:translateY(calc(100vh + 80px)) rotate(360deg)}}\
.pn{background:#ecdcb8;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff8,inset -2px -2px 0 #0003}\
.bt{font:inherit;font-weight:bold;background:#cf7a30;color:#fff;border:3px solid #111;padding:9px 14px;cursor:pointer;touch-action:pan-x pan-y;min-height:42px;box-shadow:3px 3px 0 #111;text-shadow:1px 1px 0 #0006}\
.bt:active:not([disabled]){transform:translate(2px,2px);box-shadow:1px 1px 0 #111}\
.bt[disabled]{opacity:.5;filter:grayscale(.6);cursor:default}\
.bt.sm{padding:6px 10px;min-height:36px;font-size:13px}\
.bt.green{background:#4f9d4a}.bt.red{background:#b8452f}\
h1{margin:0;text-align:center;color:#ffd24a;letter-spacing:.2em;font-size:clamp(18px,5vw,30px);text-shadow:3px 3px 0 #000}\
.ck{border:0;background:none;padding:0;cursor:pointer;image-rendering:pixelated;touch-action:pan-x pan-y;transition:transform .08s}\
.ck svg{width:100%;height:100%;display:block;filter:drop-shadow(0 6px 0 #0006)}\
.ck.hit{transform:scale(.93)}\
.fl{position:absolute;pointer-events:none;font-weight:bold;color:#fff;text-shadow:2px 2px 0 #000;font-size:18px;animation:fl .9s ease-out forwards;white-space:nowrap;z-index:5}\
@keyframes fl{to{transform:translateY(-70px);opacity:0}}\
/* hub */\
#hub{overflow:auto;overscroll-behavior:contain}\
.hubbox{width:min(900px,100%);margin:0 auto;padding:10px;display:flex;flex-direction:column;gap:12px}\
.hbar{display:flex;justify-content:space-between;align-items:center;gap:10px}\
.hbank{color:#ffd24a;font-weight:bold;font-size:16px;text-shadow:2px 2px 0 #000}\
.hrow{display:grid;grid-template-columns:1fr 1fr;gap:12px}\
@media(max-width:620px){.hrow{grid-template-columns:1fr}}\
.kiosk,.fcard{padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}\
.kt{font-weight:bold;letter-spacing:.1em}\
#kCk{width:min(180px,48vw);height:min(180px,48vw)}\
.kh{font-size:13px;opacity:.85}\
.fcard svg{width:96px;height:96px}\
.fcard p{margin:0;font-size:13px;line-height:1.4}\
.prog{width:100%;height:16px;background:#fff6;border:2px solid #111}.prog i{display:block;height:100%;background:#4f9d4a}\
/* usine */\
#top{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#1f120b;border-bottom:3px solid #111;position:relative;z-index:3}\
#fb{flex:1;text-align:center;color:#ffd24a;text-shadow:2px 2px 0 #000;min-width:0}\
#fCk{font-size:clamp(20px,5.5vw,30px);font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
#fCps{font-size:13px;color:#ffe9b0}\
#buffs{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;padding:0 8px;min-height:0;position:relative;z-index:3}\
.buff{margin-top:6px;padding:3px 8px;background:#ffd24a;border:2px solid #111;font-size:12px;font-weight:bold;color:#2b1d14;box-shadow:2px 2px 0 #111}\
.buff.click{background:#ff8a5a}\
#main{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;z-index:2}\
#root.wide #main{flex-direction:row}\
#left{display:none;flex:1;min-width:0;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:10px;position:relative}\
#cwrap{position:relative;width:min(320px,70vw,46vh);height:min(320px,70vw,46vh)}\
#bigCk{width:100%;height:100%}\
#fx{position:absolute;inset:0;pointer-events:none}\
#cinfo{color:#ffe9b0;text-align:center;font-size:13px;text-shadow:1px 1px 0 #000;line-height:1.5}\
#right{flex:1;min-width:0;display:flex;flex-direction:column-reverse}\
#tabs{display:flex;gap:4px;padding:6px;background:#1f120b;border-top:3px solid #111}\
.tb{flex:1;font:inherit;font-weight:bold;font-size:12px;padding:8px 2px;background:#6b4423;color:#fff;border:3px solid #111;cursor:pointer;touch-action:pan-x pan-y;min-width:0;position:relative}\
.tb.on{background:#cf7a30}\
.tb b{position:absolute;top:-8px;right:-4px;background:#d9362b;color:#fff;border:2px solid #111;font-size:10px;min-width:18px;padding:0 3px}\
#pages{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px}\
.pg{display:none;flex-direction:column;gap:6px}.pg.on{display:flex}\
#root[data-tab=C] #right{flex:none}#root[data-tab=C] #pages{display:none}\
#root:not(.wide)[data-tab=C] #left{display:flex}\
#root:not(.wide):not([data-tab=C]) #left{display:none}\
#root.wide #left{display:flex;flex:0 0 40%}\
#root.wide #right{flex-direction:column}\
#root.wide #tabs{border-top:0;border-bottom:3px solid #111}\
#root.wide .tb.c{display:none}\
.amt{display:flex;gap:4px;justify-content:flex-end;align-items:center;color:#ffe9b0;font-size:12px}\
.amt button{font:inherit;font-weight:bold;background:#6b4423;color:#fff;border:2px solid #111;padding:4px 8px;cursor:pointer;touch-action:pan-x pan-y}.amt button.on{background:#cf7a30}\
.brow{display:flex;align-items:center;gap:10px;padding:8px;text-align:left;font:inherit;color:#2b1d14;background:#ecdcb8;border:3px solid #111;box-shadow:3px 3px 0 #111;cursor:pointer;touch-action:pan-x pan-y;width:100%}\
.brow.no{filter:brightness(.75) saturate(.6)}\
.brow:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}\
.brow .ic{flex:none;width:48px;height:48px;background:#fff6;border:2px solid #111;display:flex;align-items:center;justify-content:center}\
.brow .bi{flex:1;min-width:0;font-size:13px;line-height:1.35}\
.bn{display:flex;justify-content:space-between;gap:6px;font-weight:bold;font-size:15px}\
.cn{font-size:20px;color:#8a3b1a}\
.bc b{color:#1f6a1f}.brow.no .bc b{color:#9a1f1f}\
.bd{font-size:11px;opacity:.8}\
.ug{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}\
.ubtn{display:flex;flex-direction:column;gap:3px;padding:8px;font:inherit;text-align:left;color:#2b1d14;background:#ecdcb8;border:3px solid #111;box-shadow:3px 3px 0 #111;cursor:pointer;touch-action:pan-x pan-y}\
.ubtn.no{filter:brightness(.75) saturate(.6)}\
.ubtn .un{font-weight:bold;font-size:13px;display:flex;gap:6px;align-items:center}\
.ubtn .ud{font-size:11px;line-height:1.3}.ubtn .uc{font-size:12px;font-weight:bold;color:#1f6a1f}.ubtn.no .uc{color:#9a1f1f}\
.empty{color:#ffe9b0;text-align:center;font-size:13px;padding:14px}\
.ag{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}\
.ach{padding:6px 8px;font-size:11px;line-height:1.3;background:#ecdcb8;border:3px solid #111}.ach b{display:block;font-size:12px}.ach.lock{background:#6b4423;color:#d9c9a8;border-style:dashed}\
.sec{padding:10px;font-size:13px;line-height:1.5}.sec h3{margin:0 0 6px;font-size:14px;letter-spacing:.08em}\
.sec .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}\
.sec textarea{width:100%;height:70px;font:12px 'Courier New',monospace;font-size:16px;border:2px solid #111;background:#fff8e8;color:#2b1d14;-webkit-user-select:text;user-select:text;resize:none}\
#gold{position:absolute;inset:0;pointer-events:none;z-index:6}\
.gk{position:absolute;width:64px;height:64px;pointer-events:auto;animation:gk 1s ease-in-out infinite alternate}\
.gk svg{width:100%;height:100%;filter:drop-shadow(0 0 10px #ffd24a)}\
@keyframes gk{to{transform:scale(1.15) rotate(8deg)}}\
#toasts{position:absolute;left:0;right:0;bottom:70px;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;z-index:9}\
.toast{max-width:min(90vw,460px);padding:8px 12px;background:#1f120b;color:#ffd24a;border:3px solid #ffd24a;font-size:13px;font-weight:bold;text-align:center;animation:tin .25s ease-out}\
@keyframes tin{from{transform:translateY(14px);opacity:0}}";

  var HTML = '<div id="root"><div id="rain"></div>' +
    '<div id="hub" class="scr"><div class="hubbox">' +
    '<div class="hbar"><button class="bt sm" id="hOut" type="button">◀︎ Sortir</button><div class="hbank"><span id="hCk">0</span> cookies</div></div>' +
    '<h1>FABRIQUE DE COOKIES</h1>' +
    '<div class="hrow"><div class="kiosk pn"><div class="kt">LE KIOSQUE</div><button class="ck" id="kCk" type="button" aria-label="Cuire un cookie"></button><div class="kh">Clique pour cuire tes cookies à la main.</div></div>' +
    '<div class="fcard pn" id="fCard"></div></div></div></div>' +
    '<div id="fac" class="scr" hidden><div id="top"><button class="bt sm" id="fOut" type="button">◀︎ Hall</button><div id="fb"><div id="fCk">0</div><div id="fCps">0 par seconde</div></div><button class="bt sm" id="fSnd" type="button">Son</button></div>' +
    '<div id="buffs"></div>' +
    '<div id="main"><div id="left"><div id="cwrap"><button class="ck" id="bigCk" type="button" aria-label="Cuire un cookie"></button><div id="fx"></div></div><div id="cinfo"></div></div>' +
    '<div id="right"><div id="tabs"><button class="tb c" data-t="C" type="button">Cookie</button><button class="tb" data-t="B" type="button">Bâtiments</button><button class="tb" data-t="U" type="button">Amélios<b id="uBadge" hidden>0</b></button><button class="tb" data-t="A" type="button">Succès</button><button class="tb" data-t="O" type="button">Options</button></div>' +
    '<div id="pages"><div class="pg" id="pB"></div><div class="pg" id="pU"></div><div class="pg" id="pA"></div><div class="pg" id="pO"></div></div></div></div>' +
    '<div id="gold"></div></div><div id="toasts"></div></div>';

  /* ---------- outils DOM ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function toast(t) {
    var b = $("toasts"), d = el("div", "toast"); d.textContent = t; b.appendChild(d); while (b.childNodes.length > 3) b.removeChild(b.firstChild);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3800);
  }
  function floatText(container, x, y, txt) {
    if (container.childNodes.length > 24) container.removeChild(container.firstChild);
    var f = el("div", "fl"); f.textContent = txt; var r = container.getBoundingClientRect(); f.style.left = (x - r.left - 12) + "px"; f.style.top = (y - r.top - 20) + "px"; container.appendChild(f);
    setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 900);
  }

  /* ---------- actions ---------- */
  function addCookies(n) { S.cookies += n; S.total += n; S.run += n; }
  function doClick(x, y, container) {
    var p = clickPow(); addCookies(p); S.clicks++; SND.pop();
    floatText(container, x, y, "+" + fmt(p, true));
  }
  function buy(i) {
    var q = amt === "max" ? Math.max(1, maxQ(i)) : amt, c = bulkCost(i, q);
    if (S.cookies < c) { SND.nope(); return; }
    S.cookies -= c; S.b[i] += q; SND.buy(); refreshAll();
  }
  function buyUp(u) {
    if (S.cookies < u.c) { SND.nope(); return; }
    S.cookies -= u.c; S.up[u.id] = 1; SND.up(); toast(u.n + " : acheté !"); refreshAll();
  }
  function buyFactory() {
    if (S.owned || S.cookies < FACTORY_PRICE) { SND.nope(); return; }
    S.cookies -= FACTORY_PRICE; S.owned = true; SND.up(); SND.gold(); toast("Tu possèdes maintenant une fabrique de cookies !"); save(); refreshAll();
  }
  function ascend() {
    var g = ascGain(); if (g < 1) return;
    S.pep += g; S.asc++; S.cookies = 0; S.run = 0; S.b = BL.map(function () { return 0; }); S.up = {}; buffs = [];
    SND.asc(); toast("Ascension ! +" + g + " pépite" + (g > 1 ? "s" : "") + " de sucre (+" + (g * 2) + " % de production).");
    save(); buildAll();
  }

  /* ---------- construction ---------- */
  var rows = [], upSig = "";
  function buildBuildings() {
    var pB = $("pB"); pB.innerHTML = ""; rows = [];
    var a = el("div", "amt", "Acheter : "); [1, 10, 100, "max"].forEach(function (v) {
      var b = el("button", amt === v ? "on" : "", v === "max" ? "Max" : "x" + v); b.type = "button"; b.onclick = function () { amt = v; [].forEach.call(a.querySelectorAll("button"), function (x) { x.classList.remove("on"); }); b.classList.add("on"); refreshBuildings(); }; a.appendChild(b);
    }); pB.appendChild(a);
    BL.forEach(function (b, i) {
      var r = el("button", "brow", '<div class="ic">' + bmp(b.ic, 40) + '</div><div class="bi"><div class="bn"><span>' + b.n + '</span><span class="cn"></span></div><div class="bc"></div><div class="bd"></div></div>'); r.type = "button";
      r.onclick = function () { buy(i); }; pB.appendChild(r);
      rows.push({ r: r, cn: r.querySelector(".cn"), bc: r.querySelector(".bc"), bd: r.querySelector(".bd") });
    });
  }
  function buildAch() {
    var p = $("pA"), n = countAch(); p.innerHTML = "";
    p.appendChild(el("div", "empty", n + " / " + ACH.length + " succès · bonus de production : +" + n + " %"));
    var g = el("div", "ag"); ACH.forEach(function (a) { var has = S.ach[a.id], d = el("div", "ach pn" + (has ? "" : " lock"), "<b></b><span></span>"); d.firstChild.textContent = has ? a.n : "???"; d.lastChild.textContent = a.d; g.appendChild(d); }); p.appendChild(g);
  }
  function buildOpts() {
    var p = $("pO"); p.innerHTML = "";
    var s1 = el("div", "sec pn", "<h3>STATISTIQUES</h3>"), st = el("div"); st.id = "stats"; s1.appendChild(st); p.appendChild(s1);
    var s2 = el("div", "sec pn", "<h3>ASCENSION</h3><div id='ascTxt'></div>"), ab = el("button", "bt red", "Ascension"); ab.type = "button"; ab.id = "ascBtn"; var armed = 0;
    ab.onclick = function () { var g = ascGain(); if (g < 1) return; if (!armed) { armed = 1; ab.textContent = "Confirmer ? Tout sera remis à zéro"; setTimeout(function () { armed = 0; ab.textContent = "Ascension"; refreshOpts(); }, 4000); } else { armed = 0; ascend(); } };
    var r2 = el("div", "row"); r2.appendChild(ab); s2.appendChild(r2); p.appendChild(s2);
    var s3 = el("div", "sec pn", "<h3>SAUVEGARDE</h3><div>La partie se sauvegarde toute seule dans ce navigateur.</div>"), r3 = el("div", "row"), ta = el("textarea"); ta.setAttribute("aria-label", "Code de sauvegarde"); ta.style.display = "none";
    function b3(t, f, c) { var b = el("button", "bt sm " + (c || ""), t); b.type = "button"; b.onclick = f; r3.appendChild(b); }
    b3("Sauvegarder", function () { save(); toast("Partie sauvegardée."); });
    b3("Exporter", function () { save(); ta.style.display = "block"; try { ta.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); } catch (e) { ta.value = ""; } ta.select(); });
    b3("Importer", function () {
      if (ta.style.display === "none" || !ta.value.trim()) { ta.style.display = "block"; ta.value = ""; ta.placeholder = "Colle ton code ici, puis clique à nouveau sur Importer"; ta.focus(); return; }
      try { var o = JSON.parse(decodeURIComponent(escape(atob(ta.value.trim())))); localStorage.setItem(KEY, JSON.stringify(o)); S = load(); buffs = []; save(); buildAll(); toast("Sauvegarde importée."); } catch (e) { toast("Code invalide."); }
    });
    var wipe = 0; b3("Tout effacer", function (e) { var b = e.currentTarget; if (!wipe) { wipe = 1; b.textContent = "Sûr ? Re-clique"; setTimeout(function () { wipe = 0; b.textContent = "Tout effacer"; }, 3500); } else { wipe = 0; b.textContent = "Tout effacer"; S = def(); buffs = []; save(); buildAll(); toast("Tout a été effacé."); } }, "red");
    s3.appendChild(r3); s3.appendChild(ta); p.appendChild(s3);
  }
  function buildAll() { buildBuildings(); upSig = ""; refreshUpgrades(true); buildAch(); buildOpts(); refreshAll(); }

  /* ---------- rafraichissement ---------- */
  function refreshHub() {
    $("hCk").textContent = fmtInt(S.cookies);
    var c = $("fCard"), sig = S.owned ? "o" : (S.cookies >= FACTORY_PRICE ? "y" : "n");
    if (c._s !== sig) {
      c._s = sig;
      if (S.owned) {
        c.innerHTML = bmp("fact", 96) + "<div class='kt'>TA FABRIQUE</div><p id='fInfo'></p>";
        var b = el("button", "bt green", "Entrer dans la fabrique"); b.type = "button"; b.onclick = function () { setView("fac"); }; c.appendChild(b);
      } else {
        c.innerHTML = bmp("fact", 96) + "<div class='kt'>FABRIQUE À VENDRE</div><p>Une vraie fabrique de cookies : bâtiments, améliorations, cookies dorés et bien plus. Prix : <b>" + fmtInt(FACTORY_PRICE) + " cookies</b>.</p><div class='prog'><i id='fProg'></i></div>";
        var b2 = el("button", "bt green", "Acheter la fabrique"); b2.type = "button"; b2.id = "fBuy"; b2.onclick = buyFactory; c.appendChild(b2);
      }
    }
    if (S.owned) { var i = $("fInfo"); if (i) i.textContent = "Production : " + fmt(cps(), true) + " cookies / s · " + countAch() + " succès"; }
    else { $("fProg").style.width = Math.min(100, S.cookies / FACTORY_PRICE * 100) + "%"; $("fBuy").disabled = S.cookies < FACTORY_PRICE; }
  }
  function refreshBuildings() {
    BL.forEach(function (b, i) {
      var q = amt === "max" ? Math.max(1, maxQ(i)) : amt, c = bulkCost(i, q), r = rows[i]; if (!r) return;
      r.cn.textContent = S.b[i]; r.bc.innerHTML = "Coût (x" + q + ") : <b>" + fmt(c) + "</b>";
      r.r.classList.toggle("no", S.cookies < c);
      r.bd.textContent = fmt(unitCps(i), true) + " / s chacun" + (S.b[i] ? " · total " + fmt(unitCps(i) * S.b[i], true) + " / s" : "");
    });
  }
  function availUp() { return UP.filter(function (u) { return !S.up[u.id] && u.ok(); }).sort(function (a, b) { return a.c - b.c; }); }
  function refreshUpgrades(force) {
    var l = availUp(), sig = l.map(function (u) { return u.id; }).join(",");
    var bd = $("uBadge"); var aff = l.filter(function (u) { return S.cookies >= u.c; }).length; bd.hidden = !aff; bd.textContent = aff;
    if (sig !== upSig || force) {
      upSig = sig; var p = $("pU"); p.innerHTML = "";
      if (!l.length) p.appendChild(el("div", "empty", "Aucune amélioration disponible pour l'instant. Continue de cuire !"));
      else { var g = el("div", "ug"); l.forEach(function (u) { var b = el("button", "ubtn", "<div class='un'>" + bmp(u.ic, 24) + "<span></span></div><div class='ud'></div><div class='uc'></div>"); b.type = "button"; b.querySelector(".un span").textContent = u.n; b.querySelector(".ud").textContent = u.d; b.querySelector(".uc").textContent = fmt(u.c) + " cookies"; b.onclick = function () { buyUp(u); }; b._u = u; g.appendChild(b); }); p.appendChild(g); }
    }
    [].forEach.call($("pU").querySelectorAll(".ubtn"), function (b) { b.classList.toggle("no", S.cookies < b._u.c); });
  }
  function refreshOpts() {
    var st = $("stats"); if (!st) return;
    st.innerHTML = ""; [["Cookies cuits (cette partie)", fmt(S.run)], ["Cookies cuits (au total)", fmt(S.total)], ["Clics", fmtInt(S.clicks)], ["Cookies dorés cliqués", S.gold], ["Pépites de sucre", S.pep + " (+" + (S.pep * 2) + " %)"], ["Ascensions", S.asc]].forEach(function (a) { var d = el("div"); d.textContent = a[0] + " : " + a[1]; st.appendChild(d); });
    var g = ascGain(), t = $("ascTxt"); if (t) t.textContent = g >= 1 ? "Tu peux gagner " + g + " pépite" + (g > 1 ? "s" : "") + " de sucre (+" + (g * 2) + " % de production, pour toujours) en repartant de zéro." : "Cuis " + fmt(1e9) + " cookies dans une même partie pour gagner ta première pépite de sucre (+2 % de production, pour toujours).";
    var ab = $("ascBtn"); if (ab) { ab.disabled = g < 1; if (ab.textContent.indexOf("Confirmer") !== 0) ab.textContent = "Ascension" + (g >= 1 ? " (+" + g + ")" : ""); }
  }
  function refreshTop() {
    $("fCk").textContent = fmtInt(S.cookies) + " cookies"; $("fCps").textContent = fmt(cps(), true) + " par seconde";
    $("cinfo").innerHTML = "Production : " + fmt(cps(), true) + " / s<br>Un clic : +" + fmt(clickPow(), true) + "<br>Bonus succès : +" + countAch() + " %" + (S.pep ? " · sucre : +" + (S.pep * 2) + " %" : "");
    $("fSnd").textContent = S.snd ? "Son : oui" : "Son : non";
  }
  function refreshBuffs() {
    var b = $("buffs"); b.innerHTML = ""; buffs.forEach(function (f) { var d = el("div", "buff " + f.k); d.textContent = f.l + " " + Math.ceil(f.t) + " s"; b.appendChild(d); });
  }
  function refreshAll() { if (view === "hub") refreshHub(); else { refreshTop(); refreshBuildings(); refreshUpgrades(); } refreshOpts(); }

  /* ---------- succes ---------- */
  function checkAch() {
    var n = 0; ACH.forEach(function (a) { if (!S.ach[a.id] && a.t()) { S.ach[a.id] = 1; n++; toast("Succès : " + a.n); } });
    if (n) { SND.ach(); buildAch(); }
  }

  /* ---------- cookie dore ---------- */
  function spawnGold() {
    var g = $("gold"); if (g.childNodes.length) return;
    var f = el("button", "gk", cookieSVG(true)); f.type = "button"; f.setAttribute("aria-label", "Cookie doré");
    var r = g.getBoundingClientRect(); f.style.left = (8 + Math.random() * 78) + "%"; f.style.top = (18 + Math.random() * 58) + "%";
    var life = S.up.gold1 ? 24 : 12, to = setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, life * 1000);
    f.onclick = function () { clearTimeout(to); if (f.parentNode) f.parentNode.removeChild(f); goldEffect(); };
    g.appendChild(f); SND.gold();
  }
  function goldEffect() {
    S.gold++; var r = Math.random(), c = cps();
    if (r < .5) { buffs.push({ k: "frenzy", t: 77, l: "Frénésie x7" }); toast("Frénésie ! Production x7 pendant 77 secondes."); }
    else if (r < .8) { var g = Math.min(S.cookies * .15, c * 900) + 13; addCookies(g); toast("Coup de chance ! +" + fmt(g) + " cookies."); }
    else if (r < .95) { buffs.push({ k: "click", t: 13, l: "Ruée de clics x777" }); toast("Ruée de clics ! Tes clics valent x777 pendant 13 secondes."); }
    else { var g2 = c * 780 + 13; addCookies(g2); toast("Cadeau du grand four ! +" + fmt(g2) + " cookies."); }
    SND.gold(); refreshAll();
  }

  /* ---------- boucle ---------- */
  function frame(now) {
    if (!open) return; raf = requestAnimationFrame(frame);
    var dt = Math.min(.25, (now - last) / 1000); last = now;
    var gain = (S.owned ? cps() : 0) * dt; if (gain > 0) addCookies(gain);
    if (S.owned) {
      for (var i = buffs.length - 1; i >= 0; i--) { buffs[i].t -= dt; if (buffs[i].t <= 0) buffs.splice(i, 1); }
      if (view === "fac") { goldT -= dt; if (goldT <= 0) { spawnGold(); goldT = (80 + Math.random() * 120) * (S.up.gold1 ? .75 : 1); } }
    }
    uiT += dt; if (uiT > .1) { uiT = 0; if (view === "fac") { refreshTop(); refreshBuildings(); refreshBuffs(); } else refreshHub(); }
    saveT += dt; if (saveT > 1) { saveT = 0; if (view === "fac") { refreshUpgrades(); refreshOpts(); } checkAch(); }
    if (saveT === 0 && Math.random() < .12) save();
    rainT += dt; var cp = cps(); if (rainT > .35) { rainT = 0; if (cp > 0 && Math.random() < Math.min(.95, Math.log10(cp + 1) / 4)) rain(); }
  }
  function rain() {
    var r = $("rain"); if (r.childNodes.length > 22) return; var i = el("i"); i.style.left = (Math.random() * 100) + "%"; var d = 4 + Math.random() * 3; i.style.animationDuration = d + "s"; i.style.transform = "scale(" + (.6 + Math.random() * .9) + ")"; r.appendChild(i);
    setTimeout(function () { if (i.parentNode) i.parentNode.removeChild(i); }, d * 1000 + 100);
  }

  /* ---------- vues ---------- */
  function setView(v) {
    view = v; $("hub").hidden = v !== "hub"; $("fac").hidden = v !== "fac";
    if (v === "fac") { if (firstFac) { tab = wide() ? "B" : "C"; firstFac = false; } else if (tab === "C" && wide()) tab = "B"; showTab(tab); goldT = Math.min(goldT, 45); refreshAll(); }
    else { $("fCard")._s = ""; refreshHub(); }
    layout();
  }
  function wide() { return innerWidth >= 820 && innerHeight >= 420; }
  function layout() { var w = wide(); root.classList.toggle("wide", w); if (w && tab === "C") showTab("B"); }
  function showTab(t) {
    tab = t; $("root").setAttribute("data-tab", t);
    [].forEach.call(root.querySelectorAll(".tb"), function (b) { b.classList.toggle("on", b.getAttribute("data-t") === t); });
    ["B", "U", "A", "O"].forEach(function (k) { $("p" + k).classList.toggle("on", k === t); });
    if (t === "A") buildAch(); if (t === "O") refreshOpts(); if (t === "U") refreshUpgrades(true);
  }
  function openGame(cb) {
    init(); onClose = typeof cb === "function" ? cb : null; open = true; root.classList.add("on");
    var now = Date.now(), away = Math.min(8 * 3600, (now - S.t) / 1000);
    if (S.owned && away > 60 && cps() > 0) { var g = cps() * away * .5; addCookies(g); toast("Pendant ton absence, tes machines ont cuit " + fmt(g) + " cookies (50 %)."); }
    S.t = now; buffs = []; firstFac = true; goldT = 30 + Math.random() * 30; setView("hub"); checkAch(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function closeGame() {
    if (!open) return; open = false; save(); cancelAnimationFrame(raf); root.classList.remove("on"); $("gold").innerHTML = ""; $("rain").innerHTML = "";
    var cb = onClose; onClose = null; if (cb) { try { cb(); } catch (e) {} }
  }

  /* ---------- demarrage ---------- */
  function init() {
    if (host) return;
    S = load();
    host = document.createElement("div"); host.id = "cookie-factory-host"; document.body.appendChild(host);
    var sh = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    sh.innerHTML = "<style>" + CSS + "</style>" + HTML;
    root = sh.getElementById ? sh.getElementById("root") : sh.querySelector("#root");
    $ = function (id) { return sh.getElementById ? sh.getElementById(id) : sh.querySelector("#" + id); };
    $("kCk").innerHTML = cookieSVG(false); $("bigCk").innerHTML = cookieSVG(false);
    function bindCookie(btn, box) {
      btn.addEventListener("pointerdown", function (e) { e.preventDefault(); btn.classList.add("hit"); doClick(e.clientX, e.clientY, box); if (view === "hub") refreshHub(); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { btn.addEventListener(ev, function () { btn.classList.remove("hit"); }); });
      btn.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); var r = btn.getBoundingClientRect(); doClick(r.left + r.width / 2, r.top + r.height / 2, box); } });
    }
    var kfx = el("div"); kfx.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:8"; root.appendChild(kfx);
    bindCookie($("kCk"), kfx); bindCookie($("bigCk"), $("fx"));
    $("hOut").onclick = closeGame; $("fOut").onclick = function () { setView("hub"); };
    $("fSnd").onclick = function () { S.snd = !S.snd; refreshTop(); };
    [].forEach.call(root.querySelectorAll(".tb"), function (b) { b.onclick = function () { showTab(b.getAttribute("data-t")); }; });
    addEventListener("resize", function () { if (open) layout(); });
    addEventListener("keydown", function (e) { if (open && e.key === "Escape") { if (view === "fac") setView("hub"); else closeGame(); } });
    document.addEventListener("visibilitychange", function () { if (document.hidden && S) save(); });
    addEventListener("pagehide", function () { if (S) save(); });
    buildAll();
  }
  window.__openCookie = openGame;
  window.__yyCookie = { open: openGame, close: closeGame,
    getCookies: function () { if (!S) S = load(); return S.cookies; },
    spendCookies: function (n) { if (!S) S = load(); if (!(S.cookies >= n)) return false; S.cookies -= n; save(); if (host && open) { try { refreshAll(); } catch (e) {} } return true; } };
})();
