/* ===== LE PORT DE GERTRUDE : sous-marin (puits de meduses) <-> office du tourisme <-> montgolfiere (ile des Yoleyole) ===== */
(function () {
  "use strict";
  if (window.__openPort) return;
  var INK = "#0a0510";
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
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
    open: function () { [523, 659, 784].forEach(function (f, i) { beep(f, 90, "triangle", .04, null, i * .07); }); },
    horn: function () { beep(110, 500, "sawtooth", .05, 90); beep(165, 500, "sawtooth", .03, 140); },
    take: function () { [784, 988, 1175, 1568].forEach(function (f, i) { beep(f, 110, "triangle", .045, null, i * .07); }); },
    talk: function () { beep(300 + Math.random() * 120, 30, "square", .025); },
    cad: function () { [880, 660, 990, 440, 1320].forEach(function (f, i) { beep(f, 70, i % 2 ? "square" : "sawtooth", .03, f * (i % 2 ? 1.5 : .6), i * .05); }); }
  };
  function mk(rows, pal) {
    var w = rows[0].length, h = rows.length, c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2; var x = c.getContext("2d");
    function occ(a, b) { return a >= 0 && b >= 0 && a < w && b < h && rows[b][a] !== "."; }
    x.fillStyle = INK;
    for (var b = -1; b <= h; b++) for (var a = -1; a <= w; a++) if (!occ(a, b) && (occ(a - 1, b) || occ(a + 1, b) || occ(a, b - 1) || occ(a, b + 1))) x.fillRect(a + 1, b + 1, 1, 1);
    for (b = 0; b < h; b++) for (a = 0; a < w; a++) { var ch = rows[b][a]; if (ch !== "." && pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(a + 1, b + 1, 1, 1); } }
    return c;
  }

  /* ---------- les guides de l'office ---------- */
  var GUIDES = [
    { id: "port", t: "Le Port de Gertrude", tag: "Vous etes ici (probablement)", c: "#4aa3e0",
      x: "Un port sans bateau en partance, mais avec beaucoup de mouettes. A gauche : le sous-marin. A droite : la montgolfiere. Au milieu : moi. Pour naviguer, faites glisser le doigt, utilisez la molette ou les fleches du clavier, puis touchez ce qui vous interesse." },
    { id: "puits", t: "Le puits de meduses", tag: "Plongee abyssale", c: "#5a3ac0",
      x: "Prenez le sous-marin, tout a gauche du port. La lumiere decline, l'eau s'epaissit et les meduses commencent a vous regarder. Fortement deconseille aux claustrophobes, conseille aux curieux. Gilet de sauvetage inutile mais rassurant." },
    { id: "ile", t: "L'ile des Yoleyole", tag: "Danseuses, temple et Mamie Momo", c: "#3aa55a",
      x: "Prenez la montgolfiere, tout a droite du port. Sur l'ile : des danseuses, le temple blanc (assemblee mondiale a 10h, 17h et 22h) et Mamie Momo, ancienne amie de Christophe Colomb, pour rester poli. Elle apprecie beaucoup les visiteurs armes. Enfin, on dit ca." },
    { id: "nid", t: "Le Nid des Aracnus", tag: "N'entrez qu'a vos risques", c: "#7a4a2a",
      x: "A la gare, tableau des destinations, « Nid des Aracnus pixelanus ». On y repare des emplois du temps avant le lever du soleil (jeu Tri PRONOTE) en recoltant de la sueur d'Aracnus. L'office decline toute responsabilite en cas de cours absurdes." },
    { id: "articland", t: "Articland et son village", tag: "Un monde incroyable (selon eux)", c: "#c47a30",
      x: "A la gare, « Acceder au monde incroyable d'Articland ». Un village avec une taverne (jeu des tuyaux), une forge dont le forgeron donne une epee a ceux qui le battent, un hippodrome, une fontaine a voeux, et un commerce de Dave que l'office ne recommande pas." },
    { id: "club", t: "Dracula's Club", tag: "Tenue noire de rigueur", c: "#c01a8c",
      x: "Tout en bas de la gare, apres le noir complet. Deux jeux : DJ Dracula (rythme) et le Bar a sang (cocktails absurdes). Les canards sont toleres, les pigeons non. A cote, la maison du vieux sage Armalde." },
    { id: "rationnel", t: "L'Espace rationnel", tag: "Le dernier endroit sain d'esprit", c: "#555566",
      x: "Dans la gare, un petit bouton pi en haut a droite. Selon Descartes, c'est le dernier endroit rationnel du site, et il le sait mieux que quiconque, puisqu'il l'a construit apres avoir perdu la raison. L'office ne garantit rien au sujet de Descartes." },
    { id: "boutique", t: "La boutique changeante", tag: "Ouverte selon les jours", c: "#b3201a",
      x: "Dans le tableau de la gare, un bouton qui change selon les jours et les saisons. Parfois vide, parfois rouge, parfois enneige. Revenez souvent, et n'acceptez pas de cadeau d'un inconnu : c'est le conseil officiel de l'office." },
    { id: "gens", t: "Les gens du coin", tag: "Qui est qui", c: "#d8a030",
      x: "Armalde (vieux sage), Dave (commerce douteux), Dracula (DJ et patron), Joser (un cailloux qui voyage, une chance sur trois de le croiser a la gare ou dans Articland), KaplouTch, Mamie Momo... Ne leur dites pas que c'est moi qui vous ai envoye." }
  ];
  var QUIPS = [
    "Un guide ? Gratuit. Les informations exactes, elles, sont en supplement.",
    "Je ne suis pas paresseux, je suis en pause depuis 2019.",
    "Les mouettes sont comprises dans le forfait. Les crottes de mouette, non.",
    "Perdu ? C'est normal, c'est un labyrinthe. C'est prevu au contrat.",
    "Si un guide dit n'importe quoi, c'est qu'il est de la maison.",
    "Gertrude voit tout. Moi, je vois surtout l'heure de la fermeture.",
    "La gazette du jour ? Le petit stand a cote de l'office. Un numero par jour, aucune exactitude garantie."
  ];
  function collected() { try { return JSON.parse(lsGet("yy_guides_v1")) || []; } catch (e) { return []; } }

  /* ---------- portrait de l'employe (canard en gilet) ---------- */
  var DUCKGUY = mk([
    "...YYYY.....", "..YYYYYY....", "..YKYYYOOO..", "..YYYYYOO...", "...YYYY.....", ".BBBYYBBB...", "BBBBBBBBBB..", "BBWBBBBWBB..", "BBBBBBBBBB..", "..BB....BB..", ".OOO...OOO.."
  ], { Y: "#ffd83a", K: "#1a1a1a", O: "#ff8a1e", B: "#2a6ad8", W: "#ffffff" });

  /* ---------- Cadef : un canard coince entre plusieurs dimensions ---------- */
  var CADEF = document.createElement("canvas"), CADEF_C = document.createElement("canvas"), CADEF_M = document.createElement("canvas");
  CADEF.width = CADEF_C.width = CADEF_M.width = 120; CADEF.height = CADEF_C.height = CADEF_M.height = 192;
  var CADEF_IMG = new Image();
  CADEF_IMG.onload = function () {
    [[CADEF, null], [CADEF_C, "#35e8ff"], [CADEF_M, "#ff3fd8"]].forEach(function (p) { var x = p[0].getContext("2d"); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, p[0].width, p[0].height); x.drawImage(CADEF_IMG, 0, 0, p[0].width, p[0].height); if (p[1]) { x.globalCompositeOperation = "source-in"; x.fillStyle = p[1]; x.fillRect(0, 0, p[0].width, p[0].height); x.globalCompositeOperation = "source-over"; } });
  };
  CADEF_IMG.src = "data:image/png;base64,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";
  var CADEF_STEPS = [
    "Ah ! Tu me vois ? Ca fait plaisir. Les autres passent a travers moi en pensant a leur gouter.",
    "Je m'appelle Cadef. Et je suis coince. Coin-sser, comme on dit : le mot aussi est reste coince, au milieu.",
    "Je suis pris entre plusieurs dimensions. Un pied sur le quai, le bec dans une mare qui n'existe pas encore, et le reste... ca depend des jours.",
    "C'est pour ca que je clignote. Ce n'est pas un effet. Enfin si, mais il est involontaire. Je suis aussi un peu en retard sur moi-meme.",
    "Ne me plains pas : je me suis construit un palais. Un palais infini. Les couloirs se mordent la queue, et il y a beaucoup trop de salles de bain.",
    "Tu veux entrer ? C'est le seul endroit ou je ne suis pas coince. Ou alors le seul endroit ou je le suis completement. Je n'ai jamais su."
  ];

  var open = false;
  window.__openPort = function () {
    if (open || document.getElementById("port-host")) return;
    open = true; ac();
    var hooks = window.__yyPortHooks || {};
    var host = document.createElement("div"); host.id = "port-host"; document.body.appendChild(host);
    var sh = host.attachShadow({ mode: "open" });
    var oH = document.documentElement.style.overflow, oB = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    sh.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}' +
      '.wrap{position:fixed;inset:0;z-index:2147483640;height:100dvh;overflow:hidden;background:#7ec8ff;font-family:"Courier New",Courier,monospace;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;touch-action:none}' +
      'canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated;display:block;cursor:grab}canvas.drag{cursor:grabbing}' +
      'button{font:700 13px "Courier New",monospace;letter-spacing:.04em;color:#2b1d14;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:9px 13px;cursor:pointer;touch-action:pan-x pan-y;min-height:42px}' +
      'button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}button.y{background:#ffd84a}button:focus-visible{outline:3px dashed #111;outline-offset:2px}' +
      '#back{position:absolute;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));z-index:6}' +
      '#ttl{position:absolute;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);z-index:5;pointer-events:none;background:#5a3a22;border:4px solid #2b1d14;box-shadow:inset 0 0 0 3px #8a5a31,4px 4px 0 rgba(0,0,0,.35);padding:5px 14px;color:#ffe9a8;font-weight:700;letter-spacing:.14em;font-size:clamp(11px,3vw,16px);white-space:nowrap}' +
      '.lab{position:absolute;left:0;top:0;z-index:4;text-align:center;background:#5a3a22;border:3px solid #2b1d14;box-shadow:inset 0 0 0 2px #8a5a31,3px 3px 0 rgba(0,0,0,.35);padding:4px 10px;color:#ffe9a8;font-weight:700;font-size:clamp(10px,2.7vw,14px);letter-spacing:.08em;white-space:nowrap;cursor:pointer;will-change:transform}' +
      '.lab small{display:block;font-weight:400;font-size:.78em;letter-spacing:.04em;color:#fff3c8;opacity:.85}' +
      '#nav{position:absolute;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom));z-index:6;display:flex;justify-content:center;gap:8px;padding:0 8px}' +
      '#nav button{flex:1;max-width:210px;padding:9px 4px;font-size:clamp(10px,2.9vw,13px)}' +
      '#hint{position:absolute;left:50%;bottom:calc(74px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;pointer-events:none;background:#fffbe8;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:6px 12px;font-weight:700;font-size:clamp(11px,3vw,14px);text-align:center;transition:opacity .8s}' +
      '.ov{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,20,40,.6)}' +
      '.box{width:min(560px,100%);max-height:100%;overflow-y:auto;background:#f7f3ea;color:#2a2118;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #111;padding:16px;font-family:Georgia,"Times New Roman",serif}' +
      '.box h3{margin:0 0 6px;font-size:clamp(15px,4.4vw,19px);letter-spacing:.06em;text-transform:uppercase;color:#a3241a}.box p{margin:0 0 10px;font-size:clamp(14px,3.8vw,16px);line-height:1.5}' +
      '.row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px}' +
      '.emp{display:flex;gap:12px;align-items:flex-end;margin-bottom:10px}.emp canvas{position:static;width:78px;height:auto;flex:none;border:3px solid #111;background:#cfeaff;cursor:default}' +
      '.say{flex:1;background:#fff;border:3px solid #111;padding:8px 10px;font-size:clamp(13px,3.6vw,15px);line-height:1.45;min-height:5.4em}.say b{display:block;font:700 11px "Courier New",monospace;letter-spacing:.14em;color:#a3241a;text-transform:uppercase;margin-bottom:3px}' +
      '.gl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.g{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:8px 10px;font-family:Georgia,serif;font-size:13px;line-height:1.25;min-height:64px;border-left-width:10px}.g small{font-weight:400;color:#555;font-size:11px}.g.on{background:#eaf8e8}' +
      '.cnt{font:700 12px "Courier New",monospace;letter-spacing:.06em;color:#555;margin:6px 0}' +
      '#gd{position:absolute;right:calc(10px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));z-index:7;display:flex;flex-direction:column;align-items:flex-end;gap:8px;max-width:min(300px,80vw);touch-action:pan-x pan-y}' +
      '#gp{width:64px;min-height:64px;height:64px;padding:2px;background:#cfeaff;display:block}#gp canvas{position:static;width:100%;height:100%;cursor:pointer;image-rendering:pixelated}' +
      '#gb{background:#fffbe8;color:#2a2118;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:8px 10px;font:13px/1.4 Georgia,serif;position:relative;margin-right:6px}#gb b{display:block;font:700 10px "Courier New",monospace;letter-spacing:.14em;color:#a3241a;text-transform:uppercase;margin-bottom:2px}' +
      '#gb:after{content:"";position:absolute;right:22px;bottom:-11px;border:7px solid transparent;border-top:8px solid #111}' +
      '#back.pulse{animation:pls .7s steps(2,end) infinite;background:#ffd84a}@keyframes pls{50%{transform:scale(1.12)}}' +
      '@media (prefers-reduced-motion:reduce){#hint{transition:none}#back.pulse{animation:none}}' +
      '</style>' +
      '<div class="wrap" id="w" role="dialog" aria-modal="true" aria-label="Le port de Gertrude"><canvas id="cv"></canvas>' +
      '<button id="back" type="button">←︎ Gare</button><div id="ttl">LE PORT DE GERTRUDE</div>' +
      '<div id="gd"><div id="gb" hidden><b>Gerard</b><span id="gt"></span></div><button id="gp" type="button" aria-label="Demander conseil a Gerard, guide du port"></button></div></div>';
    var $ = function (id) { return sh.getElementById(id); };
    var cv = $("cv"), g = cv.getContext("2d");
    var PX = 4, W = 100, H = 200, WL = 400, hz = 0, qy = 0, cam = 0, vel = 0, target = null, T = 0, raf = 0, alive = true, dragging = false, moved = 0, lastX = 0, startX = 0, modal = null;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gulls = [], bubbles = [], jellies = [], clouds = [];
    var POS = { sub: .15, off: .5, bal: .87, cad: .7, mgl: .96 };
    /* le stand de la gazette : colle a droite de l'office, en pixels de monde
       (40 px apres le milieu de l'office, qui mesure 54 px de large) */
    function gazX() { return WL * POS.off + 40; }
    var cadHere = Math.random() < 2 / 3; /* une chance sur trois que Cadef soit ailleurs (dans une autre dimension) */

    /* ---------- meteo : brouillard, tempete, nuit (voir shared/meteo.js) ---------- */
    function M() { return window.YYMeteo || null; }
    /* l'etat est relu une fois par image, pas a chaque appel de dessin */
    var tCache = { t: -1, v: false };
    function tempete() { if (tCache.t === T) return tCache.v; var m = M(); tCache.t = T; tCache.v = !!(m && m.tempete()); return tCache.v; }
    function volCheck() { var m = M(); if (!m) return true; var r = m.volPossible(); if (r.ok) return true; m.volRefus(r.raison); return false; }
    function volPrendre() { var m = M(); if (m) m.volPrendre(); }
    function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function disc(x, y, r, c) { g.fillStyle = c; for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r * .5) g.fillRect(Math.round(x + dx), Math.round(y + dy), 1, 1); }
    function ell(cx, cy, rx, ry, c) { g.fillStyle = c; for (var dy = -ry; dy <= ry; dy++) { var w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry))); g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }
    function sx(wx, f) { return Math.round(wx - cam * (f == null ? 1 : f)); }
    function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0) / 4294967296; }

    function size() {
      var vw = innerWidth, vh = innerHeight;
      PX = Math.max(3, Math.round(Math.min(vh / 170, vw / 110)));
      W = Math.ceil(vw / PX); H = Math.ceil(vh / PX); cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
      hz = Math.round(H * .46); qy = Math.round(H * .7);
      WL = Math.max(Math.round(W * 3.4), 640);
      cam = Math.max(0, Math.min(WL - W, cam));
      gulls = []; for (var i = 0; i < 5; i++) gulls.push({ x: hash(i * 7) * WL, y: 8 + hash(i * 3 + 1) * (hz * .6), s: .12 + hash(i * 5) * .12, p: hash(i) * 6 });
      clouds = []; for (i = 0; i < 9; i++) clouds.push({ x: hash(i * 13) * WL * 1.2, y: 6 + hash(i * 17 + 2) * (hz * .7), w: 18 + hash(i * 19) * 26 });
      bubbles = []; jellies = []; for (i = 0; i < 6; i++) jellies.push({ x: WL * (.02 + hash(i * 3) * .26), y: hz + 4 + hash(i * 9) * (H - hz - 8), p: hash(i) * 6, c: ["#7af0ff", "#ff9af0", "#b09aff"][i % 3] });
    }

    /* ---------- dessin des elements ---------- */
    function nnuit() { return !!(window.YYMeteo && window.YYMeteo.nuit()); }
    function nbrume() { return !!(window.YYMeteo && window.YYMeteo.brouillard()); }
    /* nuit : ciel noir, etoiles, plus de soleil */
    function drawNightSky() {
      for (var y = 0; y < hz; y++) { var t = y / hz; R(0, y, W, 1, "rgb(" + Math.round(4 + 10 * t) + "," + Math.round(6 + 14 * t) + "," + Math.round(15 + 38 * t) + ")"); }
      /* quelques nuages tres sombres, a peine visibles */
      clouds.forEach(function (c) { var x = ((c.x - cam * .4 + T * .002) % (WL * 1.2 + 80)); if (x < -40) x += WL * 1.2 + 80; x = Math.round(x - 20); g.globalAlpha = .2; R(x, c.y, c.w, 5, "#2b3552"); R(x + 4, c.y - 3, c.w * .55, 4, "#2b3552"); g.globalAlpha = 1; });
      /* l'ile lointaine en silhouette */
      var ix = sx(WL * .96, .85), iy = hz;
      ell(ix, iy, 26, 7, "#0a1428"); R(ix - 26, iy, 52, 3, "#0a1428");
    }
    /* brouillard : ciel gris et nuageux, sans soleil */
    function drawFogSky() {
      for (var y = 0; y < hz; y++) { var t = y / hz; R(0, y, W, 1, "rgb(" + Math.round(148 + 36 * t) + "," + Math.round(154 + 36 * t) + "," + Math.round(166 + 32 * t) + ")"); }
      clouds.forEach(function (c) { var x = ((c.x - cam * .4 + T * .002) % (WL * 1.2 + 80)); if (x < -40) x += WL * 1.2 + 80; x = Math.round(x - 20); g.globalAlpha = .55; R(x, c.y, c.w, 5, "#c9ced7"); R(x + 4, c.y - 3, c.w * .55, 4, "#c9ced7"); g.globalAlpha = 1; });
      var ix = sx(WL * .96, .85), iy = hz; g.globalAlpha = .5;
      ell(ix, iy, 26, 7, "#728086"); R(ix - 26, iy, 52, 3, "#728086"); g.globalAlpha = 1;
    }
    /* nuit et brume ensemble : ciel de nuit gris et bas, sans etoiles */
    function drawNightFogSky() {
      for (var y = 0; y < hz; y++) { var t = y / hz; R(0, y, W, 1, "rgb(" + Math.round(46 + 34 * t) + "," + Math.round(50 + 36 * t) + "," + Math.round(58 + 38 * t) + ")"); }
      clouds.forEach(function (c) { var x = ((c.x - cam * .4 + T * .002) % (WL * 1.2 + 80)); if (x < -40) x += WL * 1.2 + 80; x = Math.round(x - 20); g.globalAlpha = .38; R(x, c.y, c.w, 5, "#545a64"); R(x + 4, c.y - 3, c.w * .55, 4, "#5c626c"); g.globalAlpha = 1; });
      var ix = sx(WL * .96, .85), iy = hz; g.globalAlpha = .6;
      ell(ix, iy, 26, 7, "#1a2130"); R(ix - 26, iy, 52, 3, "#1a2130"); g.globalAlpha = 1;
    }
    function drawSky() {
      if (tempete()) { drawStormSky(); return; }
      if (nnuit() && nbrume()) { drawNightFogSky(); return; }
      if (nnuit()) { drawNightSky(); return; }
      if (nbrume()) { drawFogSky(); return; }
      for (var y = 0; y < hz; y++) { var t = y / hz; R(0, y, W, 1, "rgb(" + Math.round(110 + 110 * t) + "," + Math.round(190 + 45 * t) + "," + Math.round(255 - 10 * t) + ")"); }
      var s = sx(WL * .82, .9); disc(s, 18, 8, "#fff3b0"); disc(s, 18, 6, "#ffe066");
      clouds.forEach(function (c) { var x = ((c.x - cam * .4 + T * .004) % (WL * 1.2 + 80)); if (x < -40) x += WL * 1.2 + 80; x = Math.round(x - 20); R(x, c.y, c.w, 5, "#fff"); R(x + 4, c.y - 3, c.w * .55, 4, "#fff"); R(x + 2, c.y + 5, c.w - 4, 1, "#cfe6ff"); });
      /* ile lointaine a droite, brume sombre a gauche */
      var ix = sx(WL * .96, .85), iy = hz;
      ell(ix, iy, 26, 7, "#3a8a4a"); R(ix - 26, iy, 52, 3, "#2f7a3f"); R(ix - 2, iy - 14, 4, 8, "#e8e8f0"); R(ix - 3, iy - 15, 6, 2, "#c9c9d6"); R(ix + 12, iy - 10, 1, 7, "#6a4a2a"); R(ix + 9, iy - 11, 7, 2, "#2a7a3a");
    }
    function drawStormSky() {
      for (var y = 0; y < hz; y++) { var t = y / hz; R(0, y, W, 1, "rgb(" + Math.round(56 + 34 * t) + "," + Math.round(62 + 36 * t) + "," + Math.round(76 + 40 * t) + ")"); }
      /* nuages bas, presque noirs, pousses par le vent */
      clouds.forEach(function (c) { var x = ((c.x - cam * .4 + T * .05 * (1 + c.w / 40)) % (WL * 1.2 + 80)); if (x < -40) x += WL * 1.2 + 80; x = Math.round(x - 20); R(x, c.y, c.w + 6, 6, "#2e3542"); R(x + 4, c.y - 4, c.w * .6, 5, "#3b4351"); R(x + 2, c.y + 6, c.w - 2, 1, "#252b36"); });
      /* l'ile lointaine, a moitie effacee par la pluie */
      var ix = sx(WL * .96, .85), iy = hz;
      g.globalAlpha = .55; ell(ix, iy, 26, 7, "#2b5a3a"); R(ix - 26, iy, 52, 3, "#245032"); R(ix - 2, iy - 14, 4, 8, "#c8ccd4"); g.globalAlpha = 1;
      /* rideau de pluie sur l'horizon */
      g.globalAlpha = .3; R(0, hz - 6, W, 7, "#8a94a6"); g.globalAlpha = 1;
    }
    function drawStormSea() {
      for (var y = hz; y < H; y++) { var t = (y - hz) / (H - hz); R(0, y, W, 1, "rgb(" + Math.round(38 - 18 * t) + "," + Math.round(78 - 38 * t) + "," + Math.round(104 - 40 * t) + ")"); }
      /* cretes blanches, plus nombreuses et plus hautes */
      for (var i = 0; i < 90; i++) {
        var wy = hz + 2 + Math.floor(hash(i * 5) * (qy - hz + 12)), wx = ((hash(i * 11) * WL * 1.1 - cam * (.6 + wy / H * .4) + T * .06 * (1 + i % 3)) % (W + 20) + W + 20) % (W + 20) - 10;
        var hh = 1 + (i % 3); R(wx, wy, 5 + i % 5, hh, i % 4 ? "rgba(226,240,252,.55)" : "rgba(255,255,255,.75)");
      }
      /* brume sombre cote puits, comme d'habitude mais plus dense */
      for (var x = 0; x < W; x += 3) { var wxx = cam + x, d = Math.max(0, 1 - wxx / (WL * .42)); if (d > 0) { g.globalAlpha = d * .6; R(x, 0, 3, H, "#080c22"); g.globalAlpha = 1; } }
      jellies.forEach(function (j) { var jx = sx(j.x, 1), jy = j.y + Math.round(Math.sin(T / 700 + j.p) * 3); if (jx < -12 || jx > W + 12) return; g.globalAlpha = .3 + .15 * Math.sin(T / 400 + j.p); ell(jx, jy, 4, 3, j.c); g.globalAlpha = 1; });
    }
    function drawSea() {
      if (tempete()) { drawStormSea(); return; }
      for (var y = hz; y < H; y++) { var t = (y - hz) / (H - hz); R(0, y, W, 1, "rgb(" + Math.round(70 - 40 * t) + "," + Math.round(150 - 60 * t) + "," + Math.round(210 - 50 * t) + ")"); }
      for (var i = 0; i < 40; i++) { var wy = hz + 2 + Math.floor(hash(i * 5) * (qy - hz + 8)), wx = ((hash(i * 11) * WL * 1.1 - cam * (.6 + wy / H * .4) + T * .01 * (1 + i % 3)) % (W + 20) + W + 20) % (W + 20) - 10; R(wx, wy, 5 + i % 4, 1, "rgba(255,255,255,.4)"); }
      /* brume sombre cote puits */
      for (var x = 0; x < W; x += 3) { var wxx = cam + x, d = Math.max(0, 1 - wxx / (WL * .36)); if (d > 0) { g.globalAlpha = d * .55; R(x, 0, 3, H, "#0a1030"); g.globalAlpha = 1; } }
      /* meduses lumineuses sous la surface */
      jellies.forEach(function (j) { var jx = sx(j.x, 1), jy = j.y + Math.round(Math.sin(T / 700 + j.p) * 3); if (jx < -12 || jx > W + 12) return; g.globalAlpha = .55 + .25 * Math.sin(T / 400 + j.p); ell(jx, jy, 4, 3, j.c); R(jx - 3, jy + 2, 1, 4, j.c); R(jx, jy + 2, 1, 5, j.c); R(jx + 2, jy + 2, 1, 4, j.c); g.globalAlpha = 1; });
    }
    function drawQuay() {
      var q0 = sx(WL * .3), q1 = sx(WL + 60);
      /* ponton gauche */
      var p0 = sx(WL * .04), p1 = q0;
      for (var x = Math.max(0, p0); x < Math.min(W, p1); x += 1) { }
      R(p0, qy, p1 - p0, 3, "#8a5a31"); R(p0, qy, p1 - p0, 1, "#b88a58"); R(p0, qy + 3, p1 - p0, 1, "#3a2414");
      for (var px = p0 + 6; px < p1; px += 16) { R(px, qy + 3, 3, 14, "#4a2f1b"); R(px, qy + 3, 1, 14, "#6a4a2a"); R(px, qy - 6, 2, 6, "#4a2f1b"); }
      /* quai central */
      R(q0, qy, q1 - q0, 6, "#9a6a3c"); R(q0, qy, q1 - q0, 1, "#c89868");
      for (var bx = q0; bx < q1; bx += 7) R(bx, qy + 1, 1, 5, "#6a4426");
      R(q0, qy + 6, q1 - q0, 14, "#6a6a78"); for (var yy = qy + 6; yy < qy + 20; yy += 4) { R(q0, yy + 3, q1 - q0, 1, "#4a4a58"); for (var xx = q0 + ((yy / 4 | 0) % 2 ? 4 : 0); xx < q1; xx += 9) R(xx, yy, 1, 3, "#4a4a58"); }
      R(q0, qy + 20, q1 - q0, 1, "#2a2a38");
      /* bollards + lampadaires */
      [.34, .43, .57, .66].forEach(function (f, i) { var x = sx(WL * f); if (i % 2) { R(x, qy - 2, 4, 3, "#2a2a38"); R(x + 1, qy - 3, 2, 1, "#4a4a58"); } else { R(x, qy - 24, 2, 24, "#2a2a38"); R(x - 3, qy - 28, 8, 5, "#2a2a38"); R(x - 2, qy - 27, 6, 3, ((T / 600 | 0) % 7 === 0) ? "#665" : "#ffe066"); g.globalAlpha = .12; disc(x + 1, qy - 25, 9, "#ffe066"); g.globalAlpha = 1; } });
      /* caisses et tonneaux */
      var cx = sx(WL * .36); R(cx, qy - 8, 10, 8, "#2b1d14"); R(cx + 1, qy - 7, 8, 6, "#b88a58"); R(cx + 1, qy - 4, 8, 1, "#8a5a31"); R(cx + 12, qy - 6, 8, 6, "#2b1d14"); R(cx + 13, qy - 5, 6, 4, "#c89868");
      var tx = sx(WL * .62); R(tx, qy - 9, 8, 9, "#2b1d14"); R(tx + 1, qy - 8, 6, 7, "#8a5a31"); R(tx + 1, qy - 6, 6, 1, "#4a2f1b"); R(tx + 1, qy - 3, 6, 1, "#4a2f1b");
      /* barque amarree + bateau */
      var bx2 = sx(WL * .4) + Math.round(Math.sin(T / 900) * 1); ell(bx2, qy + 12, 14, 4, INK); ell(bx2, qy + 11, 13, 3, "#c0392b"); R(bx2 - 12, qy + 9, 25, 1, "#fff"); R(bx2 + 2, qy - 6, 1, 14, INK); R(bx2 + 3, qy - 6, 7, 9, "#f4f4f8"); R(bx2 + 3, qy - 6, 7, 1, "#c9c9d6");
      var b3 = sx(WL * .6) + Math.round(Math.sin(T / 800 + 1) * 1); ell(b3, qy + 13, 9, 3, INK); ell(b3, qy + 12, 8, 2, "#2f6fd0"); R(b3 - 7, qy + 10, 15, 1, "#fff");
    }
    function drawSub() {
      var c = sx(WL * POS.sub), y = qy + 12 + Math.round(Math.sin(T / 700) * 1.2);
      ell(c, y, 30, 10, INK); ell(c, y, 29, 9, "#c99a1a"); ell(c, y - 1, 28, 8, "#f2c230"); ell(c - 4, y - 5, 18, 2, "#ffe58a");
      R(c - 8, y - 17, 15, 9, INK); R(c - 7, y - 16, 13, 8, "#f2c230"); R(c - 7, y - 16, 13, 2, "#ffe58a"); R(c - 3, y - 25, 3, 9, INK); R(c - 2, y - 25, 1, 9, "#8a8a98"); R(c - 2, y - 26, 5, 2, "#8a8a98"); R(c + 2, y - 25, 1, 3, "#c01a2a");
      [-16, -4, 8, 20].forEach(function (o) { disc(c + o, y, 3, INK); disc(c + o, y, 2, "#4fb8e8"); R(c + o - 1, y - 1, 1, 1, "#fff"); });
      R(c + 28, y - 4, 4, 8, INK); R(c + 29, y - 3, 2, 6, "#8a8a98"); R(c - 33, y - 3, 3, 6, INK);
      var rot = Math.floor(T / 100) % 2; R(c + 31, y - 6 + rot * 3, 2, 4, "#8a8a98");
      if (Math.random() < .06) bubbles.push({ x: WL * POS.sub - 34 + Math.random() * 4, y: y + 4, l: 60 });
    }
    function drawOffice() {
      var c = sx(WL * POS.off), by = qy;
      /* mur */
      R(c - 27, by - 36, 54, 36, INK); R(c - 26, by - 35, 52, 35, "#f0e2c0");
      for (var i = 0; i < 4; i++) R(c - 26 + i * 15, by - 35, 2, 35, "#c9a86a"); R(c - 26, by - 18, 52, 2, "#c9a86a");
      /* toit */
      for (var r = 0; r < 8; r++) { R(c - 32 + r * 2, by - 44 + r, 64 - r * 4, 1, r % 2 ? "#2f8a8a" : "#3aa3a3"); } R(c - 32, by - 37, 64, 2, INK); R(c - 31, by - 38, 62, 1, "#2a6a6a");
      /* enseigne i */
      disc(c, by - 52, 8, INK); disc(c, by - 52, 7, "#2a6ad8"); R(c - 1, by - 57, 2, 2, "#fff"); R(c - 1, by - 54, 2, 7, "#fff");
      R(c - 1, by - 45, 2, 6, INK);
      /* guirlande de fanions */
      for (var f = 0; f < 11; f++) { var fx = c - 30 + f * 6, fy = by - 40 + Math.round(Math.sin(f / 1.6) * 2 + 2); R(fx, fy, 1, 1, INK); R(fx, fy + 1, 4, 3, ["#ff4a4a", "#ffe14f", "#4fd8ff", "#5aff7a"][f % 4]); }
      /* auvent rayure */
      for (var a = 0; a < 54; a += 6) { R(c - 27 + a, by - 24, 6, 5, (a / 6) % 2 ? "#fff" : "#d02a20"); } R(c - 27, by - 19, 54, 1, INK); R(c - 27, by - 25, 54, 1, INK);
      /* vitrine avec l'employe */
      R(c - 22, by - 16, 20, 16, INK); R(c - 21, by - 15, 18, 14, "#cfeaff"); R(c - 21, by - 15, 18, 3, "#e8f6ff");
      g.drawImage(DUCKGUY, c - 20, by - 16, 14, 14); R(c - 14, by - 4, 8, 1, "#8a5a31");
      /* porte */
      R(c + 4, by - 17, 11, 17, INK); R(c + 5, by - 16, 9, 16, "#7a4a2a"); R(c + 5, by - 16, 9, 3, "#9a6a3a"); R(c + 12, by - 8, 1, 2, "#ffd84a");
      /* presentoir de brochures */
      var rk = c + 18; R(rk, by - 14, 8, 14, INK); R(rk + 1, by - 13, 6, 12, "#8a5a31"); for (var k = 0; k < 4; k++) { R(rk + 1, by - 12 + k * 3, 6, 2, ["#ff7a7a", "#7ae0ff", "#ffe066", "#a0f08a"][k]); }
      R(c - 26, by - 38, 52, 0, "#000");
    }
    /* petit stand vertical de la gazette, colle a droite de l'office :
       un auvent raye, un presentoir etroit garni du numero du jour, un
       poteau, une pile de journaux au pied et un fanion qui claque. */
    function drawGaz() {
      var c = sx(gazX()), by = qy;
      if (c < -24 || c > W + 24) return;
      var wave = Math.floor(T / 420) % 2;
      /* socle + poteau */
      R(c - 5, by - 3, 10, 3, "#2b1d14"); R(c - 4, by - 2, 8, 2, "#8a5a31"); R(c - 4, by - 2, 8, 1, "#b88a58");
      R(c - 1, by - 12, 2, 9, "#2b1d14"); R(c, by - 12, 1, 9, "#a9784a");
      /* auvent raye */
      for (var a = 0; a < 15; a += 3) R(c - 7 + a, by - 34, 3, 4, (a / 3) % 2 ? "#fffaf0" : "#d02a20");
      R(c - 8, by - 35, 16, 1, "#2b1d14"); R(c - 8, by - 30, 16, 1, "#2b1d14");
      /* presentoir : la gazette du jour, debout, manchette en haut */
      R(c - 6, by - 30, 12, 18, "#2b1d14");
      R(c - 5, by - 29, 10, 16, "#f4efe3");
      R(c - 5, by - 29, 10, 3, "#3a2412");
      R(c - 4, by - 28, 7, 1, "#ffe9a8"); R(c - 4, by - 27, 5, 1, "#ffe9a8");
      /* colonnes de texte (illisibles, comme il se doit) */
      R(c - 4, by - 24, 8, 1, "#8a8378"); R(c - 4, by - 22, 6, 1, "#b3aa9c");
      R(c - 4, by - 20, 7, 1, "#8a8378"); R(c - 4, by - 18, 8, 1, "#b3aa9c");
      R(c - 4, by - 16, 5, 1, "#8a8378"); R(c - 4, by - 14, 7, 1, "#b3aa9c");
      /* petite pile de journaux au pied du stand */
      R(c + 5, by - 6, 7, 5, "#2b1d14"); R(c + 6, by - 5, 5, 3, "#f4efe3"); R(c + 6, by - 4, 5, 1, "#b3aa9c");
      /* fanion qui claque au-dessus de l'auvent */
      R(c, by - 39, 1, 4, "#2b1d14"); R(c + 1, by - 39, 2 + wave, 2, "#ffd84a");
    }
    function drawCadef() {
      var cx = sx(WL * POS.cad), S = 0.215, w = CADEF.width, h = CADEF.height, dw = w * S, dh = h * S;
      if (cx < -40 || cx > W + 40) return;
      var by = qy, x0 = Math.round(cx - dw / 2), y0 = by - dh + 2 + Math.round(Math.sin(T / 600)), ph = T / 1000, i, j = Math.floor(T / 90);
      /* deux plans de dimensions qui se croisent derriere lui */
      g.globalAlpha = .38;
      for (i = 0; i < dh + 16; i++) { var o = Math.round((i - dh / 2) * .3 + Math.sin(ph * 2 + i / 5) * 1.3); R(cx + o - 1, by - dh - 8 + i, 2, 1, "#35e8ff"); R(cx - o - 1, by - dh - 8 + i, 2, 1, "#ff3fd8"); }
      g.globalAlpha = 1;
      /* echos decales (il est a moitie ailleurs) */
      var ex = Math.round(Math.sin(ph * 1.7) * 3) + (hash(j + 1) > .85 ? 3 : 0);
      g.globalAlpha = .55; g.drawImage(CADEF_C, x0 - 3 - ex, y0, dw, dh); g.drawImage(CADEF_M, x0 + 3 + ex, y0 - 1, dw, dh);
      g.globalAlpha = .75 + .25 * Math.sin(T / 500);
      if (T % 1900 < 170) { for (var sy = 0; sy < h; sy += 8) { var off = Math.round((hash(Math.floor(T / 55) * 7 + sy) - .5) * 12), sh = Math.min(8, h - sy); g.drawImage(CADEF, 0, sy, w, sh, x0 + off, y0 + sy * S, dw, sh * S); } }
      else g.drawImage(CADEF, x0, y0, dw, dh);
      g.globalAlpha = 1;
      /* poussiere de dimension */
      for (i = 0; i < 6; i++) { var px = x0 + Math.round(hash(j * 3 + i) * (dw + 16)) - 8, py = y0 - 6 + Math.round(hash(j * 5 + i + 9) * (dh + 12)); R(px, py, 1, 1, ["#35e8ff", "#ff3fd8", "#fff"][i % 3]); }
    }
    function drawBalloon() {
      var c = sx(WL * POS.bal), gy = qy - 1, sway = Math.round(Math.sin(T / 900) * 1.5), top = gy - 78;
      /* roches / palmier */
      var pl = sx(WL * .76); R(pl - 3, qy - 4, 8, 4, "#2b1d14"); R(pl - 2, qy - 3, 6, 3, "#b0623a"); R(pl, qy - 16, 2, 12, "#6a4a2a"); for (var t = 0; t < 4; t++) { R(pl - 7 + t * 4, qy - 18 + (t % 2) * 2, 6, 2, "#2a7a3a"); } R(pl - 2, qy - 20, 6, 2, "#2a7a3a");
      /* ballon */
      var ex = c + sway, ey = top + 30;
      ell(ex, ey, 24, 28, INK);
      ell(ex, ey, 23, 27, "#4a90e2");
      for (var st = -3; st <= 3; st++) { g.fillStyle = (st % 2) ? "#f5d33a" : "#3a76bd"; for (var dy = -26; dy <= 26; dy++) { var w = Math.sqrt(1 - (dy * dy) / (27 * 27)) * 23, xx2 = st * 6.2; if (Math.abs(xx2) < w) g.fillRect(Math.round(ex + xx2 - 1.5), ey + dy, 3, 1); } }
      R(ex - 1, ey - 27, 2, 54, "#111"); ell(ex - 8, ey - 10, 5, 8, "rgba(255,255,255,.25)");
      /* cordes + nacelle */
      var bk = gy - 10; line(ex - 10, ey + 24, c - 6, bk); line(ex + 10, ey + 24, c + 6, bk); line(ex, ey + 27, c, bk);
      R(c - 8, bk, 16, 9, INK); R(c - 7, bk + 1, 14, 7, "#f39c2c"); R(c - 7, bk + 1, 14, 2, "#ffc060"); R(c - 7, bk + 5, 14, 1, "#c9761a");
      /* cordes d'amarrage */
      line(c - 8, bk + 8, c - 20, gy); line(c + 8, bk + 8, c + 20, gy); R(c - 21, gy - 1, 3, 3, "#4a3a2a"); R(c + 19, gy - 1, 3, 3, "#4a3a2a");
      R(c - 19, gy - 3, 38, 0, "#000");
    }
    function drawMongolefiere() {
      var c = sx(WL * POS.mgl), gy = qy - 1, sway = Math.round(Math.sin(T / 810 + 1.4) * 1.5), top = gy - 74;
      /* piquets d'amarrage */
      R(c - 22, gy - 3, 3, 3, "#4a3a2a"); R(c + 20, gy - 3, 3, 3, "#4a3a2a");
      var ex = c + sway, ey = top + 28;
      ell(ex, ey, 22, 26, INK);
      ell(ex, ey, 21, 25, "#e8761a");
      for (var st = -3; st <= 3; st++) { g.fillStyle = (st % 2) ? "#f7e3b0" : "#d2601a"; for (var dy = -24; dy <= 24; dy++) { var w = Math.sqrt(1 - (dy * dy) / (25 * 25)) * 21, xx2 = st * 5.8; if (Math.abs(xx2) < w) g.fillRect(Math.round(ex + xx2 - 1.5), ey + dy, 3, 1); } }
      R(ex - 1, ey - 25, 2, 50, "#111"); ell(ex - 7, ey - 9, 5, 7, "rgba(255,255,255,.22)");
      var bk = gy - 9; line(ex - 9, ey + 22, c - 6, bk); line(ex + 9, ey + 22, c + 6, bk); line(ex, ey + 25, c, bk);
      R(c - 8, bk, 16, 9, INK); R(c - 7, bk + 1, 14, 7, "#8a5a31"); R(c - 7, bk + 1, 14, 2, "#a9784a"); R(c - 7, bk + 5, 14, 1, "#6b4426");
      line(c - 8, bk + 8, c - 20, gy); line(c + 8, bk + 8, c + 20, gy);
      /* fanion orange sur le bord de la nacelle */
      R(c + 10, bk - 6, 1, 6, "#3a2a1a"); R(c + 11, bk - 6, 5, 3, "#e8761a");
    }
    function line(x0, y0, x1, y1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sxx = x0 < x1 ? 1 : -1, syy = y0 < y1 ? 1 : -1, e = dx + dy; g.fillStyle = "#3a2a1a"; for (;;) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sxx; } if (e2 <= dx) { e += dx; y0 += syy; } } }
    function drawFront() {
      /* eau devant le quai : cache le bas du sous-marin et des barques.
         par tempete, la mer monte et passe par-dessus le quai. */
      var y0 = tempete() ? qy - 5 : qy + 15, or = tempete();
      for (var y = y0; y < H; y++) { var t = (y - y0) / (H - y0); R(0, y, W, 1, or ? "rgba(" + Math.round(26 - 12 * t) + "," + Math.round(58 - 26 * t) + "," + Math.round(82 - 30 * t) + ",.97)" : "rgba(" + Math.round(40 - 20 * t) + "," + Math.round(110 - 50 * t) + "," + Math.round(170 - 40 * t) + ",.96)"); }
      for (var i = 0; i < 26; i++) { var wy = y0 + 2 + Math.floor(hash(i * 5 + 3) * (H - y0 - 3)), wx = ((hash(i * 7 + 1) * WL * 1.3 - cam * 1.1 + T * .02 * (1 + i % 3)) % (W + 30) + W + 30) % (W + 30) - 10; R(wx, wy, 7 + i % 5, 1, "rgba(255,255,255,.35)"); }
      if (tempete()) {
        /* ecume sur le bord de l'eau qui monte */
        g.globalAlpha = .62;
        for (var fx = -4; fx < W; fx += 4) R(fx + Math.round((T * .03) % 4), y0 - 1, 3, 1, "#e6f4ff");
        g.globalAlpha = 1;
      }
    }
    function drawStorm() {
      if (!tempete()) return;
      /* pluie serree, poussee par le vent */
      for (var i = 0; i < 110; i++) {
        var rx = ((hash(i * 13) * W + T * .12 * (2 + i % 3)) % (W + 40)) - 20;
        var ry = ((hash(i * 7) * H + T * .6 + i * 17) % (H + 30)) - 15;
        R(rx, ry, 1, 3 + i % 3, i % 5 ? "rgba(206,228,246,.5)" : "rgba(240,248,255,.72)");
      }
      /* un eclair de temps en temps */
      var ph = (T / 1000) % 13;
      if (ph < .14 || (ph > .5 && ph < .58)) { g.globalAlpha = .42; R(0, 0, W, H, "#dce8ff"); g.globalAlpha = 1; }
      /* embruns au ras du quai */
      g.globalAlpha = .5; R(0, qy - 7, W, 2, "rgba(226,240,252,.5)"); g.globalAlpha = 1;
    }
    function drawLife() {
      gulls.forEach(function (b) { var x = ((b.x - cam * .8 + T * b.s * .06) % (WL + 40) + WL + 40) % (WL + 40) - 20, y = b.y + Math.round(Math.sin(T / 400 + b.p) * 2); if (x < -6 || x > W + 6) return; var f = Math.floor(T / 220 + b.p) % 2; R(x - 3, y + f, 3, 1, "#fff"); R(x, y, 1, 1, "#fff"); R(x + 1, y + f, 3, 1, "#fff"); });
      for (var i = bubbles.length - 1; i >= 0; i--) { var b = bubbles[i]; b.y -= .25; b.x += Math.sin(T / 300 + i) * .1; b.l--; if (b.l <= 0) { bubbles.splice(i, 1); continue; } R(sx(b.x), b.y, 2, 2, "rgba(255,255,255,.7)"); }
    }

    function draw() {
      drawSky(); drawSea(); drawQuay(); drawSub(); drawOffice(); drawGaz(); if (cadHere) drawCadef(); drawBalloon(); drawMongolefiere(); drawFront();
      /* rive : redessiner le ballon par dessus la partie masquee */
      drawBalloonOver();
      drawStorm();
      drawLife();
      if (nbrume()) drawFogOverlay();
      if (nnuit()) drawNightOverlay();
      if (ptr) { var ax = sx(WL * ptr.f), ay = qy - ptr.y - 6 - Math.round(Math.abs(Math.sin(T / 250)) * 5); R(ax - 1, ay - 7, 3, 7, INK); R(ax - 4, ay - 3, 9, 3, INK); R(ax - 2, ay, 5, 2, INK); R(ax - 1, ay + 1, 3, 1, INK); R(ax, ay - 6, 1, 6, "#ffd84a"); R(ax - 3, ay - 3, 7, 1, "#ffd84a"); R(ax - 1, ay - 2, 3, 2, "#ffd84a"); R(ax, ay, 1, 1, "#ffd84a"); }
      /* bords sombres */
      g.globalAlpha = .12; R(0, 0, 2, H, "#000"); R(W - 2, 0, 2, H, "#000"); g.globalAlpha = 1;
    }
    /* la nuit tombe sur la scene dessinee, puis les etoiles s'allument */
    function drawNightOverlay() {
      var grd = g.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, "#131f46"); grd.addColorStop(.55, "#18254f"); grd.addColorStop(1, "#1f2c58");
      g.globalCompositeOperation = "multiply"; g.globalAlpha = nbrume() ? .52 : .72; g.fillStyle = grd; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      if (nbrume()) return;   /* ciel couvert : pas d'etoiles */
      for (var i = 0; i < 130; i++) {
        var ex = Math.round(hash(i * 7) * W), ey = Math.round(hash(i * 13 + 3) * hz * .9);
        var a = .3 + .6 * Math.abs(Math.sin(T / (1500 + i * 41) + i));
        if (hash(i * 17) < .16) R(ex, ey, 2, 2, "rgba(255,255,255," + a.toFixed(2) + ")");
        else R(ex, ey, 1, 1, "rgba(255,255,255," + a.toFixed(2) + ")");
      }
    }
    /* la brume : des bancs qui passent et un voile plus dense vers l'horizon */
    function drawFogOverlay() {
      for (var i = 0; i < 5; i++) {
        var bw = W * (.5 + hash(i * 3) * .6);
        var bx = ((hash(i * 5) * W * 1.6 - T * (.008 + hash(i * 7) * .016) + cam * .15) % (W * 2)) - W * .4;
        var by = hz * (.1 + hash(i * 11) * .95);
        g.globalAlpha = .1 + hash(i * 13) * .11; ell(bx + bw / 2, by, bw / 2, hz * .1 + 10, "#e9edf3");
      }
      g.globalAlpha = 1;
      var gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, "rgba(226,231,238,.32)"); gr.addColorStop(.45, "rgba(219,224,232,.2)"); gr.addColorStop(1, "rgba(208,214,224,.13)");
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    function drawBalloonOver() { /* le ballon et sa nacelle sont dessines avant l'eau avant; on les redessine apres pour qu'ils restent devant */
      var save = g; drawBalloonOnly(); drawMongolefiere(); g = save;
    }
    function drawBalloonOnly() {
      var c = sx(WL * POS.bal), gy = qy - 1, sway = Math.round(Math.sin(T / 900) * 1.5), top = gy - 78, ex = c + sway, ey = top + 30;
      ell(ex, ey, 24, 28, INK); ell(ex, ey, 23, 27, "#4a90e2");
      for (var st = -3; st <= 3; st++) { g.fillStyle = (st % 2) ? "#f5d33a" : "#3a76bd"; for (var dy = -26; dy <= 26; dy++) { var w = Math.sqrt(1 - (dy * dy) / (27 * 27)) * 23, xx2 = st * 6.2; if (Math.abs(xx2) < w) g.fillRect(Math.round(ex + xx2 - 1.5), ey + dy, 3, 1); } }
      R(ex - 1, ey - 27, 2, 54, "#111"); ell(ex - 8, ey - 10, 5, 8, "rgba(255,255,255,.25)");
      var bk = gy - 10; line(ex - 10, ey + 24, c - 6, bk); line(ex + 10, ey + 24, c + 6, bk); line(ex, ey + 27, c, bk);
      R(c - 8, bk, 16, 9, INK); R(c - 7, bk + 1, 14, 7, "#f39c2c"); R(c - 7, bk + 1, 14, 2, "#ffc060"); R(c - 7, bk + 5, 14, 1, "#c9761a");
      line(c - 8, bk + 8, c - 20, gy); line(c + 8, bk + 8, c + 20, gy); R(c - 21, gy - 1, 3, 3, "#4a3a2a"); R(c + 19, gy - 1, 3, 3, "#4a3a2a");
    }

    /* ---------- camera / interactions ---------- */
    function clampCam() { cam = Math.max(0, Math.min(WL - W, cam)); }
    function goTo(f) { target = Math.max(0, Math.min(WL - W, WL * f - W / 2)); }
    cv.addEventListener("pointerdown", function (e) { dragging = true; moved = 0; lastX = startX = e.clientX; vel = 0; target = null; cv.classList.add("drag"); try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    cv.addEventListener("pointermove", function (e) { if (!dragging) return; var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); cam -= dx / PX; vel = -dx / PX; clampCam(); });
    function endDrag(e) { if (!dragging) return; dragging = false; cv.classList.remove("drag"); if (moved < 7) clickAt(e.clientX, e.clientY); }
    cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", function () { dragging = false; cv.classList.remove("drag"); });
    cv.addEventListener("wheel", function (e) { e.preventDefault(); cam += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / PX * .8; target = null; clampCam(); }, { passive: false });
    function hit(wx, wy) {
      var by = qy;
      if (Math.abs(wx - WL * POS.sub) < 34 && wy > qy - 30 && wy < qy + 24) return "sub";
      if (Math.abs(wx - gazX()) < 9 && wy > qy - 40 && wy < qy + 2) return "gaz";
      if (Math.abs(wx - WL * POS.off) < 32 && wy > by - 62 && wy < by + 2) return "off";
      if (Math.abs(wx - WL * POS.bal) < 28 && wy > qy - 112 && wy < qy + 2) return "bal";
      if (Math.abs(wx - WL * POS.mgl) < 26 && wy > qy - 106 && wy < qy + 2) return "mgl";
      if (cadHere && Math.abs(wx - WL * POS.cad) < 18 && wy > qy - 40 && wy < qy + 2) return "cad";
      return null;
    }
    function clickAt(cx, cy) { var r = cv.getBoundingClientRect(), lx = (cx - r.left) / PX, ly = (cy - r.top) / PX, k = hit(lx + cam, ly); if (k) act(k); }
    function onKey(e) {
      if (modal) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeModal(); } return; }
      if (e.key === "ArrowLeft") { cam -= 22; target = null; clampCam(); e.preventDefault(); }
      else if (e.key === "ArrowRight") { cam += 22; target = null; clampCam(); e.preventDefault(); }
      else if (e.key === "Home") { goTo(POS.sub); } else if (e.key === "End") { goTo(POS.bal); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    }
    document.addEventListener("keydown", onKey, true);

    /* ---------- fenetres ---------- */
    function closeModal() { if (!modal) return; modal.remove(); modal = null; }
    function showModal(html) { closeModal(); modal = document.createElement("div"); modal.className = "ov"; modal.innerHTML = html; $("w").appendChild(modal); return modal; }
    function confirmTrip(title, text, go) {
      SX.open();
      var m = showModal('<div class="box"><h3>' + title + '</h3><p>' + text + '</p><div class="row"><button id="stay" type="button">Rester au port</button><button id="go" class="y" type="button">Embarquer</button></div></div>');
      m.querySelector("#stay").onclick = closeModal;
      m.querySelector("#go").onclick = function () { SX.horn(); closeModal(); go(); };
      m.querySelector("#go").focus();
    }
    function refusTempete() {
      var m = showModal('<div class="box"><h3>La tempete</h3><p>Le quai est sous l\'eau, les cordes claquent et la pluie arrive de travers. Rien n\'est possible par ce temps : ni le sous-marin, ni les ballons, ni les visites.</p><p>Le port rouvrira quand la mer se sera calmee. En attendant, il reste le stand de la gazette, qui ne craint pas l\'humidite.</p><div class="row"><button id="tw" class="y" type="button">Attendre</button></div></div>');
      m.querySelector("#tw").onclick = function () { SX.tap(); closeModal(); };
      m.querySelector("#tw").focus();
    }
    function act(k) {
      SX.tap(); if (ptr) { ptr = null; $("gb").hidden = true; }
      if (tempete()) { refusTempete(); return; }
      if (k === "sub") confirmTrip("Le sous-marin", "Un petit sous-marin jaune, tres serieux, qui sent un peu la sardine. Destination : le puits de meduses. Plongee abyssale, lumiere en baisse.", function () { fade(function () { close(true); if (hooks.ocean) hooks.ocean(); }); });
      else if (k === "bal") { if (volCheck()) confirmTrip("La montgolfiere", "Le grand ballon bleu et jaune, retenu par deux cordes. Destination : l'ile des Yoleyole, ses danseuses, son temple blanc et Mamie Momo.", function () { volPrendre(); fade(function () { close(true); if (hooks.ile) hooks.ile(); else if (window.__openIle) window.__openIle(function () { window.__openPort(); }); }); }); }
      else if (k === "mgl") { if (volCheck()) confirmTrip("La mongolefiere orange", "Une mongolefiere orange, un peu plus loin sur le quai, a droite de celle de l'ile. Destination : les montagnes enneigees, leur sommet et le trou qui descend dans la ville des lutins.", function () { volPrendre(); fade(function () { close(true); if (window.__openMontagnes) window.__openMontagnes(function () { window.__openPort(); }); }); }); }
      else if (k === "off") openOffice();
      else if (k === "gaz") openGaz();
      else if (k === "cad") openCadef();
    }
    function fade(done) { var f = document.createElement("div"); f.style.cssText = "position:absolute;inset:0;z-index:50;background:#fff;opacity:0;transition:opacity .45s"; $("w").appendChild(f); requestAnimationFrame(function () { f.style.opacity = "1"; }); setTimeout(done, 480); }

    /* ---------- le stand de la gazette ---------- */
    function openGaz() {
      SX.open();
      var body = "";
      try { body = window.__yyGazette ? window.__yyGazette.html() : ""; } catch (e) {}
      if (!body) body = "<p>Le stand est la, le presentoir aussi, mais les journaux ont disparu. Revenez demain, ou touchez le stand avec plus de conviction.</p>";
      var m = showModal('<div class="box" id="gzb">' + body + '<div class="row"><button id="gzx" class="y" type="button">Refermer la gazette</button></div></div>');
      m.querySelector("#gzx").onclick = function () { SX.tap(); closeModal(); };
      var gzb = m.querySelector("#gzb"); if (gzb) gzb.scrollTop = 0;
    }

    /* ---------- office du tourisme ---------- */
    function openOffice() {
      SX.open();
      var got = collected(), first = !lsGet("yy_office_seen_v1"); lsSet("yy_office_seen_v1", "1");
      var m = showModal('<div class="box" id="ob"></div>'), ob = m.querySelector("#ob");
      var empCv = document.createElement("canvas"); empCv.width = 14; empCv.height = 13; empCv.getContext("2d").drawImage(DUCKGUY, 0, 0);
      var line = first ? "Bienvenue a l'office du tourisme de Gertrude ! Je suis Gerard, le seul employe. Les guides sont gratuits, les informations exactes sont en supplement." : QUIPS[Math.floor(Math.random() * QUIPS.length)];
      function listView() {
        got = collected();
        var allDone = got.length >= GUIDES.length;
        ob.innerHTML = '<h3>Office du tourisme</h3><div class="emp"></div><div class="cnt">Guides collectes : ' + got.length + ' / ' + GUIDES.length + '</div><div class="gl">' +
          GUIDES.map(function (gd) { var on = got.indexOf(gd.id) >= 0; return '<button class="g' + (on ? " on" : "") + '" data-id="' + gd.id + '" type="button" style="border-left-color:' + gd.c + '">' + gd.t + (on ? " ✓︎" : "") + '<small>' + gd.tag + '</small></button>'; }).join("") + '</div>' +
          '<div class="row"><button id="close" class="y" type="button">Fermer</button></div>';
        var emp = ob.querySelector(".emp"), c2 = empCv; emp.appendChild(c2);
        var sayDiv = document.createElement("div"); sayDiv.className = "say"; sayDiv.innerHTML = '<b>Gerard</b><span id="sy"></span>'; emp.appendChild(sayDiv);
        var txt = allDone ? "Vous avez tous mes guides ! Voici ma carte de fidelite : zero tampon utile. Vous etes officiellement perdu avec methode." : line, sy = sayDiv.querySelector("#sy"), i = 0;
        (function t() { if (!alive || !sy.isConnected) return; i++; sy.textContent = txt.slice(0, i); if (i % 2) SX.talk(); if (i < txt.length) setTimeout(t, 22); })();
        ob.querySelectorAll(".g").forEach(function (b) { b.onclick = function () { SX.tap(); detail(b.getAttribute("data-id")); }; });
        ob.querySelector("#close").onclick = closeModal;
      }
      function detail(id) {
        var gd = GUIDES.filter(function (x) { return x.id === id; })[0], on = collected().indexOf(id) >= 0;
        ob.innerHTML = '<h3>' + gd.t + '</h3><div class="cnt" style="color:' + gd.c + '">' + gd.tag + '</div><p>' + gd.x + '</p><div class="row"><button id="bk" type="button">←︎ Tous les guides</button>' + (on ? '<button disabled type="button" style="opacity:.6">Guide deja pris</button>' : '<button id="take" class="y" type="button">Prendre le guide</button>') + '</div>';
        ob.querySelector("#bk").onclick = function () { SX.tap(); listView(); };
        var tk = ob.querySelector("#take"); if (tk) tk.onclick = function () { var c3 = collected(); if (c3.indexOf(id) < 0) c3.push(id); lsSet("yy_guides_v1", JSON.stringify(c3)); SX.take(); line = "Excellent choix. Il est un peu froisse, mais c'est le charme."; detail(id); };
      }
      listView();
    }

    /* ---------- Cadef : explication, puis palais infini (ecran blanc pour l'instant) ---------- */
    function openCadef() {
      SX.cad();
      var i = 0, tm = 0, m = showModal('<div class="box" id="cb"></div>'), cb = m.querySelector("#cb");
      function view() {
        var last = i >= CADEF_STEPS.length - 1; try { if (window.YYQuest) { YYQuest.flag("cadef_seen"); if (last) YYQuest.flag("cadef_heard"); } } catch (e) {}
        cb.innerHTML = '<h3>Cadef</h3><div class="cnt" style="color:#a02a9a">Coince entre plusieurs dimensions</div><div class="emp"></div><div class="row"></div>';
        var emp = cb.querySelector(".emp"), pc = document.createElement("canvas"); pc.width = CADEF.width; pc.height = CADEF.height; pc.getContext("2d").drawImage(CADEF, 0, 0); emp.appendChild(pc);
        var sd = document.createElement("div"); sd.className = "say"; sd.innerHTML = "<b>Cadef</b><span></span>"; emp.appendChild(sd);
        var sp = sd.querySelector("span"), txt = CADEF_STEPS[i], k = 0; clearTimeout(tm);
        (function t() { if (!alive || !sp.isConnected) return; k++; sp.textContent = txt.slice(0, k); if (k % 2) SX.talk(); if (k < txt.length) tm = setTimeout(t, 20); })();
        var row = cb.querySelector(".row");
        function btn(label, cls, fn) { var b = document.createElement("button"); b.type = "button"; b.textContent = label; if (cls) b.className = cls; b.onclick = fn; row.appendChild(b); return b; }
        if (last) { btn("Laisser Cadef coince", "", function () { SX.tap(); clearTimeout(tm); closeModal(); }); btn("Entrer dans le palais infini", "y", function () { clearTimeout(tm); palais(); }).focus(); }
        else { btn("Partir", "", function () { SX.tap(); clearTimeout(tm); closeModal(); }); btn("Suite (" + (i + 1) + "/" + CADEF_STEPS.length + ")", "y", function () { SX.tap(); i++; view(); }).focus(); }
      }
      view();
    }
    function palais() {
      SX.cad(); closeModal();
      if (window.YYQuest && YYQuest.palace) {
        var pf = document.createElement("div"); pf.className = "ov"; pf.style.cssText = "background:#fff;padding:0;z-index:60;opacity:0;transition:opacity .7s";
        $("w").appendChild(pf); modal = pf; requestAnimationFrame(function () { pf.style.opacity = "1"; });
        YYQuest.palace(pf, function () { SX.tap(); closeModal(); }, { sprite: CADEF, talk: function () { SX.talk(); }, tap: function () { SX.tap(); } });
        return;
      }
      var f = document.createElement("div"); f.className = "ov"; f.style.cssText = "background:#fff;padding:0;z-index:60;opacity:0;transition:opacity .7s";
      f.innerHTML = '<button type="button" id="px" aria-label="Sortir du palais infini" style="position:absolute;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#fff;color:#c4c4c4;border:1px solid #e4e4e4;box-shadow:none;font:12px \'Courier New\',monospace;letter-spacing:.06em;min-height:36px;padding:6px 14px">sortir</button>';
      $("w").appendChild(f); modal = f; requestAnimationFrame(function () { f.style.opacity = "1"; });
      f.querySelector("#px").onclick = function () { SX.tap(); closeModal(); };
    }

    /* ---------- guide Gerard : reste en bas a droite ---------- */
    var ptr = null, gtTimer = 0, gcv = document.createElement("canvas"); gcv.width = 14; gcv.height = 13; gcv.getContext("2d").drawImage(DUCKGUY, 0, 0); $("gp").appendChild(gcv);
    function say(txt, keep) {
      var b = $("gb"), t = $("gt"), i = 0; clearTimeout(gtTimer); b.hidden = false; t.textContent = "";
      (function s() { if (!alive) return; i++; t.textContent = txt.slice(0, i); if (i % 2) SX.talk(); if (i < txt.length) gtTimer = setTimeout(s, 18); else if (!keep) gtTimer = setTimeout(function () { if (alive) b.hidden = true; }, 9000); })();
    }
    var DEST = [
      { t: "La gazette des Yoleyole", k: "gaz" }, { t: "Puits de meduses", k: "sub" }, { t: "Ile des Yoleyole", k: "bal" }, { t: "Office du tourisme", k: "off" },
      { t: "Nid des Aracnus", g: "le bouton « Nid des Aracnus pixelanus »" }, { t: "Articland", g: "le bouton « Acceder au monde incroyable d'Articland »" },
      { t: "Dracula's Club", g: "tout en bas de la gare, la porte noire du Dracula's Club" }, { t: "Espace rationnel", g: "le petit bouton pi en haut a droite de la gare" },
      { t: "Boutique changeante", g: "le dernier bouton du tableau, celui qui change selon les jours" }
    ];
    var TGT = { sub: { f: POS.sub, y: 36, m: "Touchez le sous-marin jaune, tout a gauche. Je vous montre le chemin." }, mgl: { f: POS.mgl, y: 88, m: "La mongolefiere orange, plus a droite encore. Elle monte aux montagnes enneigees." }, bal: { f: POS.bal, y: 92, m: "Touchez la grande montgolfiere, tout a droite. Je vous montre le chemin." }, off: { f: POS.off, y: 62, m: "L'office, c'est ici ! Touchez le batiment pour voir les guides." }, gaz: { f: POS.off + .06, y: 30, m: "La gazette ? Le petit stand, juste a droite de l'office. Touchez-le : il donne le numero du jour." } };
    function guideMenu() {
      SX.open();
      var m = showModal('<div class="box"><h3>Ou voulez-vous aller ?</h3><p>Choisissez une destination, je vous indique sur quoi cliquer.</p><div class="gl">' +
        DEST.map(function (d, i) { return '<button class="g" data-i="' + i + '" type="button" style="border-left-color:#2a6ad8">' + d.t + '</button>'; }).join("") + '</div><div class="row"><button id="x" type="button">Non merci</button></div></div>');
      m.querySelector("#x").onclick = closeModal;
      m.querySelectorAll(".g").forEach(function (b) { b.onclick = function () { SX.take(); closeModal(); guideTo(DEST[+b.getAttribute("data-i")]); }; });
    }
    function guideTo(d) {
      ptr = null; $("back").classList.remove("pulse");
      if (d.k) { var tg = TGT[d.k]; ptr = tg; goTo(tg.f); say(tg.m, true); }
      else { $("back").classList.add("pulse"); say("Celui-la se trouve a la gare. Touchez le bouton jaune « Gare » en haut a gauche, puis cherchez " + d.g + ".", true); }
    }
    $("gp").onclick = function () { SX.tap(); guideMenu(); };
    setTimeout(function () { if (alive && !modal) say("Perdu ? Touchez-moi, je vous dis ou cliquer.", false); }, 1500);

    function close(silent) {
      if (!alive) return; alive = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey, true); window.removeEventListener("resize", onResize);
      host.remove(); open = false; document.documentElement.style.overflow = oH; document.body.style.overflow = oB;
    }
    $("back").onclick = function () { SX.tap(); close(); };
    function onResize() { size(); }
    window.addEventListener("resize", onResize);

    function frame(ts) {
      if (!alive) return; raf = requestAnimationFrame(frame); T = ts;
      if (!dragging) { if (target != null) { var d = target - cam; cam += d * .12; if (Math.abs(d) < .3) target = null; } else if (Math.abs(vel) > .02) { cam += vel; vel *= .93; } clampCam(); }
      if (tempete()) {
        /* le vent pousse la vue de droite a gauche : la camera derive et tout le quai tangue */
        cam += (Math.sin(T / 900) * .55 + Math.sin(T / 233) * .3) * .6; clampCam();
        cv.style.transform = "scale(1.06) translateX(" + (Math.sin(T / 640) * 8).toFixed(1) + "px) rotate(" + (Math.sin(T / 1150) * .5).toFixed(2) + "deg)";
      } else if (cv.style.transform) cv.style.transform = "";
      draw();
    }
    size(); cam = Math.max(0, Math.min(WL - W, WL * .5 - W / 2)); target = null;
    raf = requestAnimationFrame(frame);
  };
})();
