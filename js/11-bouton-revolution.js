/* =====================================================================
   LE BOUTON DE LA REVOLUTION (stand de Lenine)
   - actif les jours PAIRS de mai, octobre, janvier et mars (sinon bouton blanc vide + rappel)
   - menu debug : 159753 puis fleches haut/bas/haut/bas -> "forcer l'ouverture"
   API : window.__yyRevo
   ===================================================================== */
(function () {
  "use strict";
  var INK = "#2b1d14", FORCE = false, LENIN_SURPRISE = 0.25;   /* [zglebeulp] chance (0 a 1) de tomber sur Lenine par hasard meme hors periode */
  var MONTHS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
  var DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  function realActive(d) { var m = d.getMonth() + 1; return (m === 1 || m === 3 || m === 5 || m === 10) && d.getDate() % 2 === 0; }
  function isActive() { return FORCE || realActive(new Date()); }
  function nextDate() { var d = new Date(); for (var i = 1; i < 800; i++) { var n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if (realActive(n)) return n; } return null; }
  function fmt(d) { return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()]; }
  function todayKey() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  var memVisits = null;
  function getVisits() { var v = null; try { v = JSON.parse(localStorage.getItem("yy_revo_visits_v1") || "null"); } catch (e) {} if (!v) v = memVisits; if (!v || v.d !== todayKey()) v = { d: todayKey(), n: 0 }; return v; }
  function setVisits(v) { memVisits = v; try { localStorage.setItem("yy_revo_visits_v1", JSON.stringify(v)); } catch (e) {} }

  /* ---------- petits generateurs de pixel art (cellules) ---------- */
  function starCells(n) { /* etoile a 5 branches sur une grille n x n */
    var cells = [], pts = [], i, x, y, cx = (n - 1) / 2, cy = (n - 1) / 2 + .5, R1 = n / 2 + .4, R2 = R1 * .42;
    for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R2 : R1; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var inside = false, j, k = pts.length - 1;
      for (j = 0; j < pts.length; k = j++) { var xi = pts[j][0], yi = pts[j][1], xk = pts[k][0], yk = pts[k][1]; if (((yi > y) !== (yk > y)) && (x < (xk - xi) * (y - yi) / (yk - yi) + xi)) inside = !inside; }
      if (inside) cells.push([x, y]);
    }
    return cells;
  }
  var HSROWS = {"13": [".............", "...###.......", "..######.....", ".#########...", ".#####..###..", "..##.##..##..", "..##..#...##.", "..##..##..##.", "..#....####..", "..##....###..", ".##......##..", ".##.......##.", "............."], "17": [".................", ".....###.........", "....#####........", "...########......", "..###########....", ".#######..####...", ".#######....###..", "..###..##...###..", "..###..###...##..", "..###...###..##..", "..###....##..##..", "..........#####..", "...##......###...", "..##.......###...", ".###........###..", "..#..........##..", "................."], "21": [".....................", ".......##............", "......####...........", "....#######..........", "...###########.......", "..##############.....", ".################....", ".########.....####...", "..########.....###...", "...###..###....###...", "...###...###....###..", "...###....###...###..", "...###.....###..###..", "...###......#######..", ".....#......######...", "....##.......#####...", "...##.........###....", "..###..........###...", "..##............###..", ".................#...", "....................."]};
  function hsCells(n) { n = n || 21; var r = HSROWS[n], cells = [], x, y; for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (r[y].charAt(x) === "#") cells.push([x, y]); return cells; }
  function cellsSVG(cells, col, cls) { var o = "", i; for (i = 0; i < cells.length; i++) o += '<rect x="' + cells[i][0] + '" y="' + cells[i][1] + '" width="1" height="1"/>'; return o ? '<g fill="' + col + '"' + (cls ? ' class="' + cls + '"' : "") + ">" + o + "</g>" : ""; }
  var STAR_SVG_INNER = cellsSVG(starCells(9), "#ffd84a"), HS_SVG_INNER = cellsSVG(hsCells(21), "#ffd84a");
  function iconSVG(kind, size) { var inner = kind === "star" ? STAR_SVG_INNER : HS_SVG_INNER, n = kind === "star" ? 9 : 21; return '<svg class="yy-revo-ic" width="' + size + '" height="' + size + '" viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' + inner + "</svg>"; }
  function flagSVG() {
    var s = '<svg viewBox="0 0 48 32" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="48" height="32" fill="#c0261d"/><rect x="0" y="0" width="48" height="2" fill="#e2483a"/><rect x="0" y="30" width="48" height="2" fill="#8e1d15"/><g transform="translate(13 5)">';
    var cs = hsCells(21), i; for (i = 0; i < cs.length; i++) s += '<rect x="' + cs[i][0] + '" y="' + cs[i][1] + '" width="1" height="1" fill="#ffd84a"/>';
    return s + "</g></svg>";
  }

  /* ---------- le bouton du tableau des destinations ---------- */
  var CSS = "" +
    ".yy-revo-empty { background: #fff !important; min-height: 92px; box-shadow: 4px 4px 0 rgba(43,29,20,.35) !important; }" +
    ".yy-revo-empty::before { border-color: rgba(17,17,17,.15) !important; }" +
    ".yy-revo-empty:hover { background: #fafafa !important; }" +
    ".yy-board-btn.yy-revo { overflow: visible; background: repeating-linear-gradient(90deg, #b3201a 0 14px, #9c1a15 14px 28px) !important; border-color: #2b1d14; padding-top: 34px; min-height: 130px;" +
    "  box-shadow: inset 3px 3px 0 #d8473a, inset -3px -3px 0 #6e130f, 6px 6px 0 #111 !important; animation: yyRevoPulse 2.4s steps(2, end) infinite; }" +
    ".yy-board-btn.yy-revo::before { border: 2px dotted #ffd84a !important; animation: yyRevoBulbs .8s steps(2, end) infinite; }" +
    ".yy-board-btn.yy-revo:hover { background: repeating-linear-gradient(90deg, #c4281f 0 14px, #aa211b 14px 28px) !important; }" +
    ".yy-revo .yy-board-line { color: #ffe9a8 !important; text-shadow: 1px 1px 0 #2b1d14; }" +
    ".yy-revo .yy-board-name { color: #ffd84a !important; font-weight: 700; text-transform: uppercase; letter-spacing: .1em !important; text-shadow: 2px 2px 0 #2b1d14; position: relative; z-index: 2; }" +
    ".yy-revo .yy-board-note { color: #ffe9a8 !important; text-shadow: 1px 1px 0 #2b1d14; position: relative; z-index: 2; }" +
    ".yy-revo-awning { position: absolute; left: -6px; right: -6px; top: -14px; height: 26px; z-index: 3; pointer-events: none;" +
    "  background: repeating-linear-gradient(90deg, #fff 0 16px, #d02a20 16px 32px); border: 3px solid #111; border-bottom-width: 4px; box-shadow: 0 4px 0 rgba(0,0,0,.3); }" +
    ".yy-revo-awning::after { content: ''; position: absolute; left: -3px; right: -3px; bottom: -13px; height: 10px; background: radial-gradient(circle at 8px 0, #d02a20 0 8px, transparent 8.5px) 0 0 / 32px 10px repeat-x; }" +
    ".yy-revo-flag { position: absolute; top: -52px; width: 44px; z-index: 4; pointer-events: none; transform-origin: 0 50%; animation: yyRevoWave .9s steps(3, end) infinite alternate; }" +
    ".yy-revo-flag svg { width: 100%; height: auto; display: block; }" +
    ".yy-revo-flag::before { content: ''; position: absolute; left: -4px; top: 0; width: 4px; height: 66px; background: #4e3219; border: 1px solid #111; }" +
    ".yy-revo-flag.l { left: 8px; } .yy-revo-flag.r { right: 4px; animation-delay: -.45s; }" +
    ".yy-revo-ic { position: absolute; z-index: 3; pointer-events: none; filter: drop-shadow(1px 1px 0 #2b1d14); }" +
    ".yy-revo-ic.a { right: 12px; bottom: 10px; animation: yyRevoSpin 3.2s steps(8, end) infinite; }" +
    ".yy-revo-ic.b { right: 46px; bottom: 12px; opacity: .9; animation: yyRevoPulse 1.2s steps(2, end) infinite; }" +
    ".yy-revo-ic.c { left: 12px; bottom: 10px; animation: yyRevoPulse 1.7s steps(2, end) infinite; }" +
    "@keyframes yyRevoWave { from { transform: skewY(-6deg) scaleX(.94); } to { transform: skewY(6deg) scaleX(1.02); } }" +
    "@keyframes yyRevoPulse { 50% { filter: brightness(1.12) saturate(1.15); } }" +
    "@keyframes yyRevoBulbs { 50% { border-color: #fff3a0; } }" +
    "@keyframes yyRevoSpin { 0% { transform: rotate(-8deg) scale(1); } 50% { transform: rotate(8deg) scale(1.15); } 100% { transform: rotate(-8deg) scale(1); } }" +
    "@media (prefers-reduced-motion: reduce) { .yy-board-btn.yy-revo, .yy-board-btn.yy-revo::before, .yy-revo-flag, .yy-revo-ic { animation: none !important; } }";
  function buttonHTML(idx) {
    if (!isActive()) return '<button class="yy-board-btn yy-revo-empty" data-key="revo" data-idx="' + idx + '" aria-label="Bouton vide"></button>';
    return '<button class="yy-board-btn yy-revo" data-key="revo" data-idx="' + idx + '">' +
      '<span class="yy-revo-flag l">' + flagSVG() + '</span><span class="yy-revo-flag r">' + flagSVG() + '</span><span class="yy-revo-awning"></span>' +
      '<span class="yy-board-line">Destination ' + (idx + 1) + ' · ouvert aujourd\'hui</span>' +
      '<span class="yy-board-name">Le bouton de la revolution</span>' +
      '<span class="yy-board-note">Boutique du camarade Lenine · entree libre, sortie... ludique</span>' +
      iconSVG("hs", 30).replace('class="yy-revo-ic"', 'class="yy-revo-ic a"') + iconSVG("star", 22).replace('class="yy-revo-ic"', 'class="yy-revo-ic b"') + iconSVG("star", 18).replace('class="yy-revo-ic"', 'class="yy-revo-ic c"') + '</button>';
  }

  /* ---------- son 8 bits ---------- */
  var actx = null;
  function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === "suspended") { try { actx.resume(); } catch (e) {} } return actx; }
  function beep(f, ms, v, type, to, delay) { var a = actx; if (!a || a.state !== "running") return; var t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + ms / 1000); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v == null ? .06 : v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + ms / 1000 + .02); }
  function noise(ms, v, ff, to) { var a = actx; if (!a || a.state !== "running") return; var t = a.currentTime, n = Math.floor(a.sampleRate * ms / 1000), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = a.createBufferSource(); s.buffer = b; var g = a.createGain(); g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); var f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(ff || 1200, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + ms / 1000); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + ms / 1000 + .02); }
  var SX = {
    click: function () { beep(880, 50, .05, "square", 660); },
    talk: function () { beep(160 + Math.random() * 60, 28, .03, "sawtooth"); },
    bleurgh: function () { noise(700, .12, 900, 120); beep(140, 600, .06, "sawtooth", 50); beep(90, 500, .05, "square", 45, .1); },
    splat: function () { noise(90, .04, 2500, 300); },
    epic: function () { [196, 247, 294, 392, 494, 587, 784, 988].forEach(function (f, i) { beep(f, 420, .05, "square", null, i * .16); beep(f / 2, 520, .05, "triangle", null, i * .16); }); setTimeout(function () { noise(900, .12, 4000, 200); }, 1500); },
    thunder: function () { noise(1100, .16, 600, 60); },
    take: function () { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { beep(f, 160, .05, "triangle", null, i * .08); }); },
    pop: function () { beep(1100 + Math.random() * 500, 40, .02, "sine", 1800); }
  };

  /* ---------- rappel quand le stand est ferme ---------- */
  function showReminder() {
    var old = document.getElementById("revo-pop-host"); if (old) return;
    var host = document.createElement("div"); host.id = "revo-pop-host"; document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host, nx = nextDate();
    root.innerHTML = '<style>:host{all:initial}.v{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;background:rgba(20,14,40,.55);padding:14px;font-family:Georgia,"Times New Roman",serif}' +
      '.b{width:min(94vw,440px);background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #111;padding:18px 20px;color:#2a2118}' +
      'h3{margin:0 0 8px;font-size:1.05rem;letter-spacing:.08em;text-transform:uppercase;color:#a3241a;text-align:center}p{margin:8px 0;line-height:1.5;font-size:.95rem}.n{font-weight:700;color:#a3241a}' +
      'button{display:block;margin:12px 0 0 auto;font:inherit;font-size:14px;background:#f4efe3;border:3px solid #111;padding:8px 16px;cursor:pointer;box-shadow:3px 3px 0 #111}button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}</style>' +
      '<div class="v"><div class="b" role="dialog" aria-label="Rappel"><h3>Boutique fermee</h3>' +
      '<p>Le camarade Lenine ne passe que <b>les jours pairs</b> de <b>mai</b>, d\'<b>octobre</b>, de <b>janvier</b> et de <b>mars</b>.</p>' +
      '<p>Aujourd\'hui, il n\'y a rien ici. Juste un bouton blanc, vide, comme un lendemain de revolution.</p>' +
      (nx ? '<p>Prochaine arrivee de Lenine : <span class="n">' + fmt(nx) + "</span>.</p>" : "") + '<button type="button">D\'accord, camarade</button></div></div>';
    function close() { host.remove(); }
    root.querySelector("button").addEventListener("click", close);
    root.querySelector(".v").addEventListener("click", function (e) { if (e.target === this) close(); });
    ac(); SX.click();
  }

  /* ---------- helpers pixel art (contour encre) ---------- */
  function hexRGB(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
  function mkCv(w, h) { var k = document.createElement("canvas"); k.width = Math.max(1, w); k.height = Math.max(1, h); return k; }
  function outlineCv(k, col) {
    var x = k.getContext("2d"), w = k.width, h = k.height, im, d, a, i, j, p, rgb = hexRGB(col || INK);
    try { im = x.getImageData(0, 0, w, h); } catch (e) { return; }
    d = im.data; a = new Uint8Array(w * h);
    for (i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { p = j * w + i; if (a[p]) continue; if ((i > 0 && a[p - 1]) || (i < w - 1 && a[p + 1]) || (j > 0 && a[p - w]) || (j < h - 1 && a[p + w])) { d[p * 4] = rgb[0]; d[p * 4 + 1] = rgb[1]; d[p * 4 + 2] = rgb[2]; d[p * 4 + 3] = 255; } }
    x.putImageData(im, 0, 0);
  }

  /* ---------- sprites : Lenine / Lenone (dessines a la main, procedural) ---------- */
  var LCOL = {
    skin: "#f0c9a0", skinD: "#d9a97c", hair: "#9a4f2a", hairD: "#7a3a1e", brow: "#5a3320", white: "#f4f4f8",
    jacket: "#3a3a48", jacketD: "#2a2a36", lapel: "#4c4c5e", pants: "#2a2a35", tie: "#c0261d", shoe: "#111"
  };
  var spriteCache = {};
  function mkSprite(form, mouth, arm, u) {
    var key = form + mouth + arm + u; if (spriteCache[key]) return spriteCache[key];
    var W = 38 * u + 4, H = 48 * u + 4, k = mkCv(W, H), x = k.getContext("2d"), L = form === "lenone";
    function P(a, b, w, h, col) { x.fillStyle = col; x.fillRect(2 + Math.round(a * u), 2 + Math.round(b * u), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u))); }
    function E(cx, cy, rx, ry, col) { for (var yy = Math.floor((cy - ry) * u); yy < (cy + ry) * u; yy++) { var dy = (yy + .5 - cy * u) / (ry * u), w = rx * u * Math.sqrt(Math.max(0, 1 - dy * dy)); x.fillStyle = col; x.fillRect(2 + Math.round(cy * 0 + cx * u - w), 2 + yy, Math.max(1, Math.round(2 * w)), 1); } }
    var jc = L ? "#f4f4f8" : LCOL.jacket, jd = L ? "#d3d3e2" : LCOL.jacketD, pc = L ? "#e6e6f0" : LCOL.pants, hc = L ? "#6b4423" : LCOL.hair;
    /* jambes */
    P(9, 40, 5, 8, pc); P(16, 40, 5, 8, pc); P(9, 40, 1, 8, jd); P(8, 46, 6, 2, LCOL.shoe); P(16, 46, 6, 2, LCOL.shoe);
    /* torse */
    P(6, 19, 18, 22, jc); P(20, 19, 4, 22, jd); P(6, 38, 18, 2, jd);
    if (L) { P(12, 19, 6, 9, "#ffd8e8"); P(14, 25, 2, 2, "#e8c13a"); P(14.5, 24, 1, 4, "#e8c13a"); }
    else { P(11, 19, 3, 12, LCOL.lapel); P(16, 19, 3, 12, LCOL.lapel); P(13, 19, 4, 10, LCOL.white); P(14, 20, 2, 11, LCOL.tie); P(14, 20, 2, 1, "#8e1d15"); }
    P(8, 24, 3, 3, "#c0261d"); P(9, 23, 1, 5, "#c0261d"); P(8, 25, 3, 1, "#c0261d"); /* insigne rouge */
    /* bras gauche */
    P(3, 21, 4, 18, jc); P(3, 21, 1, 18, jd); P(3, 39, 4, 3, LCOL.skin);
    /* bras droit selon la pose */
    if (arm === 0) { P(23, 21, 4, 18, jc); P(26, 21, 1, 18, jd); P(23, 39, 4, 3, LCOL.skin); }
    else if (arm === 1) { for (var i = 0; i < 12; i++) P(23 + i * .45, 21 - i * .85, 4, 2.2, i < 11 ? jc : jc); P(27, 8, 5, 5, LCOL.skin); P(27, 8, 5, 1, "#fff1d9"); P(28, 11, 3, 1, LCOL.skinD); }
    else { P(23, 21, 7, 4, jc); P(23, 24, 7, 1, jd); P(30, 21, 4, 4, LCOL.skin); P(33, 22, 3, 1, LCOL.skin); }
    /* cou + tete */
    P(13, 16, 4, 4, LCOL.skinD);
    P(8, 8, 2, 4, LCOL.skin); P(21, 8, 2, 4, LCOL.skin); P(8, 9, 1, 2, LCOL.skinD); P(22, 9, 1, 2, LCOL.skinD);
    E(15, 9, 6.6, 8, LCOL.skin); E(17.5, 10, 4, 6.4, "#e6b98c");
    if (L) {
      E(15, 5.5, 7.6, 6.2, hc); P(7, 6, 3, 15, hc); P(21, 6, 3, 15, hc); P(15, 0, 1, 3, "#4a2d14"); P(8, 12, 1, 8, "#4a2d14");
      [[9, 1.5, "#ff7aa8"], [12, 0, "#ffd84a"], [15, -.5, "#7ab8ff"], [18, 0, "#7de08a"], [21, 1.5, "#ff9a1f"]].forEach(function (q) { P(q[0], q[1] + 1, 2, 2, q[2]); });
      E(15, 15.5, 5.2, 4.4, "#7a5030"); P(11, 12.5, 8, 2, "#7a5030");
    } else {
      P(12, 2, 3, 1, "#fff1d9"); P(7.5, 5, 2, 6, hc); P(21.5, 5, 2, 6, hc); P(8, 4, 1, 2, hc); P(22, 4, 1, 2, hc);
      P(11, 12.5, 8, 2, hc); P(10, 13.5, 1, 1, hc); P(19, 13.5, 1, 1, hc);
      for (var r = 0; r < 7; r++) { var hw = 3.2 - r * .42; if (hw > .4) P(15 - hw, 16 + r, hw * 2, 1, r % 3 === 2 ? LCOL.hairD : hc); }
    }
    /* yeux (blancs ; pupilles dessinees dynamiquement), sourcils, nez */
    P(10.5, 6.5, 4, 3, "#fff"); P(16.5, 6.5, 4, 3, "#fff"); P(10, 5.2, 5, 1, LCOL.brow); P(16, 5.2, 5, 1, LCOL.brow);
    if (L) { x.fillStyle = "#e8c13a"; [[9.5, 5.8, 6, 4.4], [15.5, 5.8, 6, 4.4]].forEach(function (g) { P(g[0], g[1], g[2], 1, "#e8c13a"); P(g[0], g[1] + g[3] - 1, g[2], 1, "#e8c13a"); P(g[0], g[1], 1, g[3], "#e8c13a"); P(g[0] + g[2] - 1, g[1], 1, g[3], "#e8c13a"); }); P(15.2, 7, .8, 1, "#e8c13a"); }
    P(14.6, 9.5, 1.8, 3.4, LCOL.skinD);
    /* bouche */
    var md = "#5a1a1a";
    if (mouth === 0) P(13, 15.4, 4, .8, md);
    else if (mouth === 1) { P(13, 15.2, 4, 1.8, md); }
    else if (mouth === 2) { P(12.2, 15.2, 5.6, 3, md); P(13.4, 17, 3.2, 1.2, "#d94a5a"); }
    else { P(11, 15, 8, 5, md); P(12.5, 18, 5, 2, "#d94a5a"); P(11.5, 15, 7, 1, "#fff"); }
    outlineCv(k, INK); spriteCache[key] = k; return k;
  }
  var FCOLS = ["#ff4f6e", "#ffd84a", "#ff9a1f", "#b57bff", "#4da3ff", "#ffffff", "#ff7ad9", "#7de08a"];
  function drawFlower(cx2, px, py, col, s, rot) {
    var P = [[0, -1], [1, 0], [0, 1], [-1, 0]], i;
    if (rot) P = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    cx2.fillStyle = INK; cx2.fillRect(px - 2 * s, py - 2 * s, 5 * s, 5 * s);
    cx2.fillStyle = col; for (i = 0; i < 4; i++) cx2.fillRect(px + P[i][0] * s, py + P[i][1] * s, s, s);
    cx2.fillRect(px - s, py - s, 3 * s, 3 * s); cx2.fillStyle = "#ffe45c"; cx2.fillRect(px, py, s, s);
    cx2.fillStyle = "#2f9a3f"; cx2.fillRect(px - s, py + 2 * s, s, s);
  }

  var LINES_LENIN = [
    { t: "Camarade ! Entre, entre ! Ferme vite la porte, le capital a des oreilles." },
    { t: "Je suis Lenine. Oui, LE Lenine. Mais attention : version sous acide. C'est beaucoup plus pratique pour les congres.", ev: "trip" },
    { t: "Ecoute-moi bien. La revolution ne se fait pas avec des tracts. Elle se fait les yeux grands ouverts... et les pupilles encore plus grandes." },
    { t: "Regarde ! Les murs respirent ! Les chaises sont des proletaires qui s'ignorent ! Le fromage est un outil de lutte des classes !" },
    { t: "Voici le plan : tous les canards au pouvoir, toutes les meduses au soviet supreme, et du temps libre pour les aracnus pixelanus !" },
    { t: "Et surtout... et surtout... oh. Oh non. Je sens quelque chose... qui remonte... du fond du Comite central..." },
    { t: "BLEUAAAARGH !!!", ev: "puke" },
    { t: "Pardon, camarade. C'est le printemps des peuples. Ca arrive quand on pense trop fort a la justice sociale." },
    { t: "Maintenant, ecoute : on ne sort pas de ma boutique les mains vides. Prends ce carton de LSD. C'est la seule sortie, camarade. (Carton fictif, 100 % pixel. Ne fais pas ca dans la vraie vie, hein.)", ev: "offer" }
  ];
  var LINES_LENONE = [
    { t: "Quoi ? Encore toi ?! Troisieme visite aujourd'hui ?! Ah... ah non. Ca monte. Ca MONTE !", ev: "xform" },
    { t: "Je ne suis plus Lenine. Je suis LENONE ! Imagine un monde sans frontieres, sans patrons... et avec beaucoup trop de fleurs.", ev: "trip" },
    { t: "La revolution, c'est comme une chanson : ca commence doucement, et a la fin tout le monde chante faux ensemble. Peace and love, camarade !" },
    { t: "Ma philosophie tient en trois mots : amour, fleurs, et du rouge partout. Surtout du rouge. Et un peu de rose. Et... oh. L'estomac. Encore." },
    { t: "BLEUAAAARGH !!!", ev: "puke" },
    { t: "Excuse-moi, camarade. La paix interieure, ca se digere mal." },
    { t: "Allez, tu connais la regle : personne ne sort sans son carton de LSD. Prends-le, et fais fleurir ta navigation. (Carton fictif, 100 % pixel. Pas dans la vraie vie !)", ev: "offer" }
  ];

  /* ---------- la boutique (scene plein ecran) ---------- */
  var sceneOpen = false;
  function openScene(onClose) {
    if (sceneOpen || document.getElementById("revo-host")) return;
    sceneOpen = true; ac();
    var vis = getVisits(); vis.n++; setVisits(vis);
    var form = vis.n >= 3 ? "lenone" : "lenin", doX = vis.n === 3, lines = form === "lenone" ? LINES_LENONE.slice() : LINES_LENIN.slice();
    var host = document.createElement("div"); host.id = "revo-host"; document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    var oHtml = document.documentElement.style.overflow, oBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    root.innerHTML = '<style>:host{all:initial;--ink:#2b1d14}*{box-sizing:border-box}[hidden]{display:none!important}' +
      '#rv{position:fixed;inset:0;z-index:2147483647;overflow:hidden;background:#7a1510;font-family:"Courier New",Courier,monospace;height:100dvh;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}' +
      '#cv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:block}' +
      '#cv.trip{animation:hue 14s linear infinite}@keyframes hue{to{filter:hue-rotate(360deg) saturate(1.5)}}' +
      '#sign{position:absolute;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:3;text-align:center;pointer-events:none;background:#5a3a22;border:4px solid #2b1d14;box-shadow:inset 0 0 0 3px #8a5a31,4px 4px 0 rgba(0,0,0,.4);padding:6px 16px;max-width:94vw}' +
      '#sign b{display:block;color:#ffd84a;font-size:clamp(.8rem,3.4vw,1.6rem);letter-spacing:.14em;text-shadow:2px 2px 0 #2b1d14;white-space:nowrap}#sign i{display:block;color:#ffe9a8;font-style:normal;font-size:clamp(.5rem,1.9vw,.8rem);letter-spacing:.1em;margin-top:2px}' +
      '#title{position:absolute;left:0;right:0;top:34%;z-index:6;text-align:center;pointer-events:none;color:#ffd84a;font-weight:bold;font-size:clamp(1.3rem,6.5vw,4rem);letter-spacing:.08em;text-shadow:4px 0 #2b1d14,-4px 0 #2b1d14,0 4px #2b1d14,0 -4px #2b1d14,4px 4px #2b1d14,-4px -4px #2b1d14,6px 6px 0 #a3241a;opacity:0;transition:opacity .8s}#title.on{opacity:1}' +
      '#dlg{position:absolute;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:8;width:min(94vw,700px);background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111;padding:12px 18px 12px;font-family:"Palatino Linotype",Palatino,Georgia,serif}' +
      '#nm{font-family:Georgia,serif;font-weight:700;font-size:14px;letter-spacing:.14em;color:#a3241a;text-transform:uppercase;margin-bottom:4px}#tx{font-size:clamp(.92rem,2.6vw,1.12rem);line-height:1.5;color:#2a2118;min-height:3.9em}' +
      '#tx.ty::after{content:"\\258C";margin-left:2px;animation:bl 1s steps(2) infinite}@keyframes bl{50%{opacity:0}}' +
      '.row{display:flex;gap:10px;justify-content:flex-end;margin-top:8px}.btn{font-family:Georgia,serif;font-size:14px;letter-spacing:.04em;color:#111;background:#f4efe3;border:3px solid #111;padding:8px 14px;cursor:pointer;box-shadow:3px 3px 0 #111;min-height:40px}.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}.btn.red{background:#ffd84a}' +
      '#carton{position:absolute;z-index:7;background:none;border:0;padding:0;cursor:pointer}#carton:focus-visible{outline:3px dashed #ffd84a;outline-offset:6px}' +
      '#hint{position:absolute;left:50%;transform:translateX(-50%);top:calc(70px + env(safe-area-inset-top));z-index:7;background:#fffbe8;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:6px 12px;font-weight:bold;font-size:clamp(11px,3vw,14px);text-align:center;max-width:92vw;animation:bob 1s ease-in-out infinite alternate}@keyframes bob{to{transform:translateX(-50%) translateY(5px)}}' +
      '#fade{position:absolute;inset:0;z-index:20;background:#fff;opacity:0;pointer-events:none;transition:opacity 1.4s ease}#fade.on{opacity:1}#fade.quick{transition:opacity .35s ease}' +
      '@media (prefers-reduced-motion:reduce){#cv.trip{animation:none}}</style>' +
      '<div id="rv"><canvas id="cv"></canvas><div id="sign"><b>BOUTIQUE DE LA REVOLUTION</b><i>proletaires de tous les pays, entrez !</i></div><div id="title"></div>' +
      '<button id="carton" hidden aria-label="Prendre le carton de LSD de Lenine"></button><div id="hint" hidden>Clique sur le carton de LSD pour sortir !</div>' +
      '<div id="dlg"><div id="nm"></div><div id="tx"></div><div class="row"><button class="btn" id="skip">Passer ▶︎▶︎</button><button class="btn red" id="next">Suite ▶︎</button></div></div><div id="fade"></div></div>';
    function $(id) { return root.getElementById(id); }
    var cv = $("cv"), c = cv.getContext("2d"), dlg = $("dlg"), txEl = $("tx"), nmEl = $("nm"), nextB = $("next"), skipB = $("skip"), cartonB = $("carton"), hintEl = $("hint"), fadeEl = $("fade"), titleEl = $("title");
    var PX = 4, LW = 0, LH = 0, u = 2, cx0 = 0, fy = 0, counterTop = 0, counterBot = 0, T = 0, last = 0, alive = true, raf = 0, curForm = doX ? "lenin" : form;
    var bgc = mkCv(1, 1), fgc = mkCv(1, 1), pile = mkCv(1, 1), parts = [], stars = [], bolts = [], rings = [];
    var st = { mouth: 0, arm: 0, talking: false, trip: 0, puke: 0, pukeEnd: 0, shake: 0, xform: 0, xt0: 0, offer: false, taken: false, lean: 0 };
    var li = 0, typing = false, tmr = 0, curText = "", finishCb = null, busy = false;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function rngf(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function R(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function onCv(k, fn) { var o = c; c = k.getContext("2d"); fn(); c = o; }
    var HS = hsCells(13), HS17 = hsCells(17), ST = starCells(9);
    function cellsDraw(cells, x, y, s, col) { for (var i = 0; i < cells.length; i++) R(x + cells[i][0] * s, y + cells[i][1] * s, s, s, col); }

    function build() {
      PX = Math.max(2, Math.round(innerHeight / 200)); LW = Math.ceil(innerWidth / PX); LH = Math.ceil(innerHeight / PX);
      cv.width = LW; cv.height = LH; u = LH >= 170 ? 2 : 1; cx0 = Math.round(LW / 2); fy = Math.round(LH * .66); counterTop = fy - 12 * u; counterBot = fy + 6 * u;
      bgc = mkCv(LW, LH); fgc = mkCv(LW, LH); var old = pile; pile = mkCv(LW, LH); try { pile.getContext("2d").drawImage(old, 0, 0); } catch (e) {}
      var r = rngf(41), floorY = fy - 4 * u, i, j, x, y;
      onCv(bgc, function () {
        R(0, 0, LW, floorY, "#a3241a");
        for (x = 0; x < LW; x += 16) R(x, 0, 8, floorY, "#9a2018");
        for (y = 4; y < floorY - 8; y += 26) for (x = (y / 26 & 1) ? 13 : 0; x < LW; x += 26) cellsDraw(HS, x, y, 1, "#b9382b");
        R(0, floorY - 18 * u / 2, LW, 3, "#2b1d14"); R(0, floorY - 18 * u / 2 + 3, LW, floorY - (floorY - 18 * u / 2) - 3, "#5a3a22");
        for (x = 0; x < LW; x += 10) R(x, floorY - 18 * u / 2 + 3, 1, floorY - (floorY - 18 * u / 2) - 3, "#4a2f1b");
        R(0, floorY - 18 * u / 2 + 3, LW, 1, "#8a5a31");
        for (y = floorY; y < LH; y += 8) for (x = 0; x < LW + 8; x += 8) R(x, y, 8, 8, ((x / 8 + (y - floorY) / 8) & 1) ? "#e9d8b4" : "#c9b184");
        R(0, floorY, LW, 2, "#2b1d14");
        /* etageres + conserves */
        [[LW * .05, LW * .27], [LW * .73, LW * .95]].forEach(function (sh, si) {
          for (j = 0; j < 3; j++) {
            var sy = Math.round(fy - (44 - j * 14) * u * .9), sx0 = Math.round(sh[0]), sw = Math.round(sh[1] - sh[0]);
            R(sx0, sy + 7, sw, 2, "#2b1d14"); R(sx0, sy + 8, sw, 1, "#8a5a31");
            for (x = sx0 + 2; x < sx0 + sw - 6; x += 7) {
              var kind = (x * 7 + j * 3 + si) % 4, cc = ["#c0261d", "#ffd84a", "#4da3ff", "#7de08a"][(x + j) % 4];
              if (kind === 0) { R(x, sy, 5, 7, "#2b1d14"); R(x + 1, sy + 1, 3, 5, cc); R(x + 2, sy + 3, 1, 1, "#fff"); }
              else if (kind === 1) { R(x, sy + 2, 5, 5, "#2b1d14"); R(x + 1, sy + 3, 3, 3, "#d8b46a"); R(x + 2, sy + 4, 1, 1, "#c0261d"); }
              else if (kind === 2) { R(x + 1, sy, 3, 2, "#2b1d14"); R(x, sy + 2, 5, 5, "#2b1d14"); R(x + 1, sy + 3, 3, 3, cc); }
              else { R(x, sy + 1, 5, 6, "#2b1d14"); R(x + 1, sy + 2, 3, 4, "#f3e9d2"); R(x + 2, sy + 3, 1, 2, "#c0261d"); }
            }
          }
          /* cadre dore avec etoile */
          var fxp = Math.round(sh[0] + (sh[1] - sh[0]) / 2 - 8), fyp = 6 + (u === 1 ? 0 : 2);
          R(fxp - 2, fyp - 2, 20, 20, "#2b1d14"); R(fxp - 1, fyp - 1, 18, 18, "#e8c13a"); R(fxp + 1, fyp + 1, 14, 14, "#7a1510"); cellsDraw(ST, fxp + 3, fyp + 3, 1, "#ffd84a");
        });
        /* estrade en bois sous Lenine */
        R(cx0 - 22 * u, fy - 2, 44 * u, 8 * u, "#2b1d14"); R(cx0 - 22 * u + 2, fy, 44 * u - 4, 8 * u - 4, "#8a5a31"); R(cx0 - 22 * u + 2, fy, 44 * u - 4, 3, "#a8733f"); R(cx0 - 22 * u + 2, fy + 4 * u, 44 * u - 4, 3 * u, "#c0261d");
      });
      onCv(fgc, function () {
        var cw = Math.round(Math.min(LW * .62, 150 * u)), cxl = cx0 - Math.round(cw / 2);
        R(cxl - 2, counterTop - 2, cw + 4, counterBot - counterTop + 4, "#2b1d14"); R(cxl, counterTop, cw, 4, "#c98d5a"); R(cxl, counterTop + 4, cw, counterBot - counterTop - 4, "#6b4423");
        for (x = cxl + 6; x < cxl + cw - 4; x += 14) { R(x, counterTop + 8, 10, counterBot - counterTop - 12, "#5a3a22"); R(x + 1, counterTop + 9, 8, 1, "#8a5a31"); }
        R(cxl, counterBot - 2, cw, 2, "#2b1d14");
        cellsDraw(HS17, cx0 - 8, counterTop + (counterBot - counterTop) / 2 - 8, 1, "#ffd84a");
        /* caisse enregistreuse + vase */
        R(cxl + 8, counterTop - 12, 16, 12, "#2b1d14"); R(cxl + 9, counterTop - 11, 14, 8, "#c0c0c8"); R(cxl + 11, counterTop - 10, 10, 3, "#2f6fd0"); R(cxl + 9, counterTop - 3, 14, 3, "#8a8a95");
        R(cxl + cw - 22, counterTop - 9, 8, 9, "#2b1d14"); R(cxl + cw - 21, counterTop - 8, 6, 8, "#4da3ff"); R(cxl + cw - 20, counterTop - 14, 1, 6, "#2f9a3f"); R(cxl + cw - 19, counterTop - 15, 3, 3, "#ff4f6e");
      });
      var cw2 = 22, cxp = cx0 + 26 * u;
      if (cxp + cw2 + 6 > LW) cxp = Math.max(4, Math.min(cx0 - Math.round(cw2 / 2), LW - cw2 - 6)); /* petit ecran : le carton reste dans le champ */
      cartonB.style.left = (cxp - 2) * PX + "px"; cartonB.style.top = (counterTop - 18) * PX + "px"; cartonB.style.width = (cw2 + 4) * PX + "px"; cartonB.style.height = 20 * PX + "px";
      st.cartonX = cxp; st.cartonY = counterTop;
    }

    /* carton de LSD (planche de petits carres, 100 % fictif) */
    function drawCarton(x, y, t) {
      var cc = ["#ff4f6e", "#ffd84a", "#4da3ff", "#7de08a", "#b57bff", "#ff9a1f"], i, j;
      R(x - 1, y - 17, 25, 19, INK); R(x, y - 16, 23, 17, "#f3e9d2");
      for (j = 0; j < 4; j++) for (i = 0; i < 5; i++) { R(x + 2 + i * 4, y - 14 + j * 4, 3, 3, cc[(i + j + Math.floor(t / 400)) % 6]); R(x + 3 + i * 4, y - 13 + j * 4, 1, 1, "#fff"); }
      R(x, y - 16, 23, 1, "#fff");
    }

    /* ---------- dialogue ---------- */
    function typeLine(text, done) {
      clearTimeout(tmr); curText = text; finishCb = done; txEl.textContent = ""; txEl.classList.add("ty"); typing = true; st.talking = true; var i = 0;
      (function tick() { i++; txEl.textContent = text.slice(0, i); if (i % 2 && alive) SX.talk(); if (i >= text.length) { endType(); return; } var ch = text[i - 1], d = 20 + Math.random() * 26; if (ch === ",") d += 90; if (ch === "." || ch === "?" || ch === "!") d += 180; tmr = setTimeout(tick, d); })();
    }
    function endType() { clearTimeout(tmr); if (!typing) return; typing = false; st.talking = false; txEl.classList.remove("ty"); txEl.textContent = curText; var f = finishCb; finishCb = null; if (f) f(); }
    function showLine() {
      var L = lines[li]; nmEl.textContent = curForm === "lenone" ? "LENONE" : "LENINE"; nextB.disabled = false; skipB.hidden = false; busy = false;
      typeLine(L.t, function () { afterLine(L); });
    }
    function afterLine(L) {
      if (L.ev === "trip") { st.trip = 1; }
      if (L.ev === "xform") { runXform(); return; }
      if (L.ev === "puke") { runPuke(); return; }
      if (L.ev === "offer") { offer(); return; }
    }
    function advance() {
      if (busy) return;
      if (typing) { endType(); return; }
      if (li < lines.length - 1) { li++; showLine(); }
    }
    nextB.addEventListener("click", function () { SX.click(); ac(); advance(); });
    skipB.addEventListener("click", function () {
      SX.click(); ac(); if (busy || st.offer) return;
      /* « Passer » : saute directement au discours final (vomi) */
      var target = -1, k; for (k = li; k < lines.length; k++) if (lines[k].ev === "puke") { target = k; break; }
      if (target < 0) { for (k = li; k < lines.length; k++) if (lines[k].ev === "offer") { target = k; break; } }
      if (target < 0) return; clearTimeout(tmr); typing = false; finishCb = null; st.trip = 1; li = target; showLine(); endType();
    });
    function runPuke() {
      busy = true; nextB.disabled = true; skipB.hidden = true; st.puke = 1; st.pukeEnd = performance.now() + 6800; SX.bleurgh();
      setTimeout(function () { SX.bleurgh(); }, 2600);
      setTimeout(function () { if (!alive) return; st.puke = 0; li++; showLine(); }, 7000);
    }
    function offer() {
      busy = true; st.offer = true; nextB.hidden = true; skipB.hidden = true; cartonB.hidden = false; hintEl.hidden = false;
      try { cartonB.focus({ preventScroll: true }); } catch (e) {}
    }
    cartonB.addEventListener("click", function () {
      if (st.taken) return; st.taken = true; try { if (window.YYQuest) { YYQuest.found("lenine", { silent: true }); YYQuest.found("lsd", { silent: true }); } } catch (e) {} ac(); SX.take(); hintEl.hidden = true; cartonB.hidden = true; skipB.hidden = true; nextB.hidden = true;
      nmEl.textContent = curForm === "lenone" ? "LENONE" : "LENINE"; txEl.textContent = "Bon voyage, camarade ! Tout est rouge... puis tout devient couleur. Reviens vite faire fleurir le monde !"; st.mouth = 2; st.arm = 1;
      for (var i = 0; i < 40; i++) stars.push({ x: st.cartonX + 10, y: st.cartonY - 8, vx: rnd(-1.6, 1.6), vy: -rnd(.6, 2.2), l: rnd(40, 80), c: FCOLS[i % 8] });
      setTimeout(function () { fadeEl.classList.add("on"); }, 1700);
      setTimeout(function () { closeScene(true); }, 3200);
    });

    /* ---------- transformation epique : Lenine -> Lenone ---------- */
    function runXform() {
      busy = true; nextB.disabled = true; skipB.hidden = true; st.xform = 1; st.xt0 = performance.now(); SX.epic();
      [1100, 1800, 2500].forEach(function (ms) { setTimeout(function () { if (!alive) return; SX.thunder(); var bx = cx0 + rnd(-30, 30), pts = [[bx, 0]], yy = 0; while (yy < fy - 20 * u) { yy += rnd(8, 16); pts.push([bx + rnd(-10, 10), yy]); } bolts.push({ pts: pts, t: performance.now() }); }, ms); });
      setTimeout(function () { if (!alive) return; fadeEl.classList.add("quick"); fadeEl.classList.add("on"); }, 2900);
      setTimeout(function () { if (!alive) return; curForm = "lenone"; spriteCache = {}; nmEl.textContent = "LENONE"; for (var i = 0; i < 80; i++) stars.push({ x: cx0, y: fy - 28 * u, vx: rnd(-3, 3), vy: -rnd(.5, 3.5), l: rnd(50, 110), c: FCOLS[i % 8] }); rings.push({ r: 4, t: performance.now() }); fadeEl.classList.remove("on"); titleEl.textContent = "LENINE EST DEVENU LENONE !"; titleEl.classList.add("on"); }, 3250);
      setTimeout(function () { titleEl.classList.remove("on"); }, 6200);
      setTimeout(function () { if (!alive) return; st.xform = 0; fadeEl.classList.remove("quick"); li++; showLine(); }, 6800);
    }

    /* ---------- dessin ---------- */
    function frame(ts) {
      if (!alive) return; var dt = Math.min(3, (ts - last) / 16.67 || 1); last = ts; T = ts; c = cv.getContext("2d");
      var now = performance.now(), shx = 0, shy = 0;
      if (st.puke) { shx = Math.round(rnd(-1, 1)); shy = Math.round(rnd(-1, 1)); }
      if (st.xform) { var xe = (now - st.xt0) / 1000, amp = xe < 3 ? Math.min(2, xe) : 0; shx = Math.round(rnd(-amp, amp)); shy = Math.round(rnd(-amp, amp)); }
      c.save(); c.translate(shx, shy); c.drawImage(bgc, 0, 0);
      /* bannieres rouges qui ondulent */
      [[LW * .27, 1], [LW * .73, -1]].forEach(function (b, bi) { var bx = Math.round(b[0]) - 10, w = 20, h = 46 * (u === 1 ? .8 : 1) | 0, k;
        R(bx - 2, 0, w + 4, 3, "#2b1d14"); R(bx - 1, 1, w + 2, 1, "#e8c13a");
        for (k = 0; k < h; k++) { var off = Math.round(Math.sin(now / 420 + k * .22 + bi * 2) * (1 + k / 22)); R(bx + off, 3 + k, w, 1, k % 9 === 8 ? "#8e1d15" : "#c0261d"); R(bx + off, 3 + k, 1, 1, "#2b1d14"); R(bx + off + w - 1, 3 + k, 1, 1, "#2b1d14"); }
        var iy = 14 + Math.round(Math.sin(now / 420 + 14 * .22 + bi * 2) * 1.6); cellsDraw(HS, bx + 4 + Math.round(Math.sin(now / 420 + 14 * .22 + bi * 2) * 1), iy, 1, "#ffd84a");
        for (k = 0; k < w; k += 3) R(bx + k + Math.round(Math.sin(now / 420 + h * .22 + bi * 2) * 2), 3 + h, 2, 3, "#e8c13a"); });
      /* guirlande d'etoiles */
      for (var g = 0; g < LW; g += 14) { var gy = 3 + Math.round(Math.sin(g * .09) * 3); R(g, gy, 14, 1, "#2b1d14"); var on = Math.floor(now / 500 + g) % 3; R(g + 5, gy + 1, 3, 3, ["#ffd84a", "#ff4f6e", "#7de08a"][on]); R(g + 6, gy + 1, 1, 1, "#fff"); }
      /* mandala / aura psychedelique */
      var trip = st.trip || st.puke || st.xform;
      if (trip) {
        var cxm = cx0, cym = fy - 26 * u;
        for (var rr = 0; rr < 4; rr++) { var rad = ((now / 40 + rr * 22) % 88) + 6, hue = (now / 25 + rr * 60) % 360; c.fillStyle = "hsl(" + hue + ",90%,60%)";
          for (var a = 0; a < 6.283; a += 6.283 / Math.max(24, Math.round(rad * 1.6))) c.fillRect(Math.round(cxm + Math.cos(a + rr) * rad * 1.35), Math.round(cym + Math.sin(a + rr) * rad * .9), 2, 2); }
      }
      if (st.xform) {
        var xe2 = (now - st.xt0) / 1000;
        rings.forEach(function (r) { var rad = (now - r.t) / 8; c.fillStyle = "#fff"; for (var a2 = 0; a2 < 6.283; a2 += .06) c.fillRect(Math.round(cx0 + Math.cos(a2) * rad * 1.3), Math.round(fy - 26 * u + Math.sin(a2) * rad * .9), 2, 2); });
        if (xe2 < 3) for (var q = 0; q < 3; q++) { var ra = (xe2 * 70 + q * 30) % 90, ang = xe2 * 3 + q * 2.1; c.fillStyle = q % 2 ? "#ffd84a" : "#fff"; for (var a3 = 0; a3 < 6.283; a3 += .12) c.fillRect(Math.round(cx0 + Math.cos(a3 + ang) * (90 - ra) * 1.2), Math.round(fy - 26 * u + Math.sin(a3 + ang) * (90 - ra) * .8), 2, 2); }
      }
      /* Lenine / Lenone */
      var mouthF = st.puke ? 3 : (st.talking ? ((Math.floor(now / 110) % 3)) : 0), armF = st.puke ? 0 : (st.talking ? (Math.floor(now / 480) % 3) : (st.offer ? 2 : 0));
      if (st.taken) { mouthF = 2; armF = 1; }
      var spr = mkSprite(curForm, mouthF, armF, u), lx = Math.round(cx0 - 15 * u - 2), ly = fy - 48 * u - 2 + Math.round(Math.sin(now / 350) * 1) + (st.puke ? 2 * u : 0);
      if (st.xform && now - st.xt0 > 3250 && now - st.xt0 < 3900) ly -= Math.round(Math.sin((now - st.xt0 - 3250) / 650 * Math.PI) * 10);
      c.drawImage(spr, lx, ly);
      /* pupilles : petites, ou enormes et spiralees quand ca monte */
      var eyes = [[12.5, 8], [18.5, 8]];
      eyes.forEach(function (e, ei) { var ex = lx + 2 + Math.round(e[0] * u), ey = ly + 2 + Math.round(e[1] * u);
        if (trip) { c.fillStyle = INK; c.fillRect(ex - u - 1, ey - u, 2 * u + 2, 2 * u + 1); c.fillRect(ex - u, ey - u - 1, 2 * u, 2 * u + 3);
          for (var s2 = 0; s2 < 10; s2++) { var an = s2 * .75 + now / 260 * (ei ? 1 : -1), rd = (s2 / 10) * (u + 1); c.fillStyle = "hsl(" + ((s2 * 36 + now / 8) % 360) + ",100%,60%)"; c.fillRect(Math.round(ex + Math.cos(an) * rd), Math.round(ey + Math.sin(an) * rd), 1, 1); } }
        else { c.fillStyle = INK; c.fillRect(ex - 1, ey - 1, u + 1, u + 1); } });
      /* comptoir devant */
      c.drawImage(fgc, 0, 0);
      /* carton */
      if (st.offer && !st.taken) { var bob = Math.round(Math.sin(now / 250) * 1.5); c.globalAlpha = .25 + .15 * Math.sin(now / 200); R(st.cartonX - 5, st.cartonY - 22 + bob, 33, 26, "#fff3a0"); c.globalAlpha = 1; drawCarton(st.cartonX, st.cartonY + bob, now); }
      else if (st.taken) drawCarton(st.cartonX, st.cartonY - Math.round((now % 99999) * 0), now);
      /* vomi de fleurs */
      if (st.puke) { var left = st.pukeEnd - now, rate = Math.min(1, (6800 - left) / 700) * Math.min(1, left / 500 + .2); var nsp = Math.round((1 + 3 * rate) * dt); var mx = lx + 2 + Math.round(15 * u), my = ly + 2 + Math.round(17.5 * u);
        for (var n = 0; n < nsp; n++) parts.push({ x0: mx + rnd(-3, 3), y0: my, x1: mx + rnd(-LW * .38, LW * .38), gy: rnd(counterBot + 4, Math.min(LH - 6, counterBot + 40)), t: 0, sp: rnd(.012, .022), h: rnd(10, 50), col: FCOLS[(Math.random() * 8) | 0], rot: Math.random() < .5 }); if (Math.random() < .25) SX.splat(); }
      var pc = pile.getContext("2d");
      parts = parts.filter(function (p) { p.t += p.sp * dt; if (p.t >= 1) { drawFlower(pc, Math.round(p.x1), Math.round(p.gy), p.col, 2, p.rot); return false; }
        var x = p.x0 + (p.x1 - p.x0) * p.t, y = p.y0 + (p.gy - p.y0) * p.t * p.t - Math.sin(p.t * Math.PI) * p.h; drawFlower(c, Math.round(x), Math.round(y), p.col, p.t > .5 ? 2 : 1, p.rot); return true; });
      c.drawImage(pile, 0, 0);
      /* eclairs */
      bolts = bolts.filter(function (b) { var age = now - b.t; if (age > 380) return false; c.fillStyle = age < 120 ? "#fff" : "#ffe45c"; for (var i = 1; i < b.pts.length; i++) { var a = b.pts[i - 1], bb = b.pts[i], steps = 12; for (var s = 0; s <= steps; s++) c.fillRect(Math.round(a[0] + (bb[0] - a[0]) * s / steps), Math.round(a[1] + (bb[1] - a[1]) * s / steps), 2, 2); } return true; });
      /* etoiles / confettis */
      stars = stars.filter(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += .05 * dt; s.l -= dt; c.fillStyle = s.c; c.fillRect(Math.round(s.x), Math.round(s.y) - 1, 1, 3); c.fillRect(Math.round(s.x) - 1, Math.round(s.y), 3, 1); return s.l > 0; });
      c.restore();
      raf = requestAnimationFrame(frame);
    }
    cv.classList.toggle("trip", false);
    var tripWatch = setInterval(function () { if (!alive) return; if ((st.trip || st.puke) && !cv.classList.contains("trip")) cv.classList.add("trip"); }, 300);

    function closeScene(thenAcid) {
      if (!alive) return; alive = false; cancelAnimationFrame(raf); clearTimeout(tmr); clearInterval(tripWatch); removeEventListener("resize", onRes);
      host.remove(); sceneOpen = false;
      document.documentElement.style.overflow = oHtml; document.body.style.overflow = oBody;
      if (onClose) onClose(); if (thenAcid) startAcid();
    }
    function onRes() { if (alive) build(); }
    addEventListener("resize", onRes);
    window.__yyRevoClose = closeScene;   /* [zglebeulp] permet de refermer la boutique depuis les portails */
    build(); raf = requestAnimationFrame(frame);
    nmEl.textContent = curForm === "lenone" ? "LENONE" : "LENINE"; txEl.textContent = "";
    if (form === "lenone" && !doX) { /* deja transforme aujourd'hui */ lines[0] = { t: "Ah, te revoila, camarade ! Toujours Lenone, toujours en fleurs. Ca va, les pupilles ?" }; }
    setTimeout(function () { if (alive) showLine(); }, 600);
  }

  /* ---------- le « voyage » : effets psychedeliques + trainee de fleurs (jusqu'a l'actualisation de la page) ---------- */
  var acid = null;
  var WORDS = ["TOUT EST COULEUR", "LES MURS TE PARLENT", "LE TEMPS FOND", "CAMARADE... TES MAINS SONT DES FLEURS", "LE ROUGE EST UN SON", "TU ES LE PEUPLE", "LES PIXELS RESPIRENT", "LA REVOLUTION EST UN FROMAGE", "TOUT PEUT FLEURIR", "LES CANARDS SAVENT"];
  var FLOWER_CURSOR = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' shape-rendering='crispEdges'><rect x='9' y='3' width='6' height='6' fill='%23ff4f6e'/><rect x='3' y='9' width='6' height='6' fill='%23ffd84a'/><rect x='15' y='9' width='6' height='6' fill='%23b57bff'/><rect x='9' y='15' width='6' height='6' fill='%234da3ff'/><rect x='9' y='9' width='6' height='6' fill='%23ffffff'/></svg>\") 12 12, auto";
  function startAcid() {
    if (acid) return;
    var reduce = false; try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    var html = document.documentElement, t0 = performance.now(), on = true, raf = 0, nodes = [], oFilter = html.style.filter, oCursor = html.style.cursor, nextWarp = performance.now() + 5000, nextWord = performance.now() + 4000;
    var css = document.createElement("style"); css.id = "yyAcidCss";
    css.textContent = ".yy-acid-layer{position:fixed;inset:-20%;z-index:2147483640;pointer-events:none;mix-blend-mode:soft-light;opacity:.6;background:conic-gradient(from 0deg at 50% 50%,#ff3b8b,#ffd23f,#3bd34f,#2fe0ff,#8a4dff,#ff3b8b);animation:yyAcidSpin 40s linear infinite}" +
      ".yy-acid-layer.b{mix-blend-mode:color;opacity:.28;background:radial-gradient(circle at 30% 30%,#ff2fb3 0,transparent 40%),radial-gradient(circle at 70% 60%,#2fe0ff 0,transparent 42%),radial-gradient(circle at 40% 85%,#ffe14a 0,transparent 38%);animation:yyAcidPulse 9s ease-in-out infinite alternate}" +
      "@keyframes yyAcidSpin{to{transform:rotate(360deg)}}@keyframes yyAcidPulse{from{transform:scale(1) translate(0,0)}to{transform:scale(1.25) translate(3%,-3%)}}" +
      ".yy-acid-word{position:fixed;z-index:2147483641;pointer-events:none;font:900 clamp(18px,5vw,48px) 'Courier New',monospace;letter-spacing:.12em;color:#fff;mix-blend-mode:difference;text-shadow:0 0 12px #ff2fb3,0 0 24px #2fe0ff;white-space:nowrap;opacity:0;animation:yyAcidWord 6s ease-in-out forwards}" +
      "@keyframes yyAcidWord{0%{opacity:0;transform:translateY(20px) scale(.9)}25%{opacity:.9}75%{opacity:.9}100%{opacity:0;transform:translateY(-40px) scale(1.15)}}" +
      "#yyAcidExit{position:fixed;left:10px;bottom:10px;z-index:2147483645;font:12px Georgia,serif;background:#fffbe8;color:#2b1d14;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:6px 10px;cursor:pointer;opacity:.75}#yyAcidExit:hover{opacity:1}" +
      "@media (prefers-reduced-motion:reduce){.yy-acid-layer,.yy-acid-layer.b{animation:none}.yy-acid-word{animation-duration:9s}}";
    document.head.appendChild(css); nodes.push(css);
    var l1 = document.createElement("div"), l2 = document.createElement("div"); l1.className = "yy-acid-layer"; l2.className = "yy-acid-layer b"; document.body.appendChild(l1); document.body.appendChild(l2); nodes.push(l1, l2);
    var svgNS = "http://www.w3.org/2000/svg", svg = document.createElementNS(svgNS, "svg"); svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.cssText = "position:absolute;left:0;top:0;pointer-events:none";
    svg.innerHTML = '<filter id="yyAcidWarp" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence id="yyAcidTurb" type="fractalNoise" baseFrequency="0.006 0.01" numOctaves="1" seed="3" result="n"/><feDisplacementMap id="yyAcidDisp" in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>';
    document.body.appendChild(svg); nodes.push(svg);
    var turb = svg.querySelector("#yyAcidTurb"), disp = svg.querySelector("#yyAcidDisp");
    /* trainee de fleurs */
    var tc = document.createElement("canvas"); tc.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:2147483644"; document.body.appendChild(tc); nodes.push(tc);
    var tx = tc.getContext("2d"), W = 0, H = 0, fl = [], lastP = null, FC = ["#ff4f6e", "#ffd84a", "#ff9a1f", "#b57bff", "#4da3ff", "#ffffff", "#ff7ad9", "#7de08a"];
    function size() { W = innerWidth; H = innerHeight; tc.width = W; tc.height = H; }
    size(); addEventListener("resize", size);
    function addFlower(e) {
      if (!on) return; var x = e.clientX, y = e.clientY; if (lastP && Math.hypot(x - lastP.x, y - lastP.y) < 16) return; lastP = { x: x, y: y };
      fl.push({ x: x, y: y, c: FC[(Math.random() * 8) | 0], b: performance.now(), r: Math.random() < .5, vx: (Math.random() - .5) * .4, vy: -Math.random() * .5, s: Math.random() < .3 ? 3 : 2 });
      if (fl.length > 140) fl.shift(); if (Math.random() < .1) { ac(); SX.pop(); }
    }
    addEventListener("pointermove", addFlower, { capture: true, passive: true }); addEventListener("pointerdown", addFlower, { capture: true, passive: true });
    html.style.cursor = FLOWER_CURSOR;
    function exitAcid() { stopAcid(); }
    var exitB = document.createElement("button"); exitB.id = "yyAcidExit"; exitB.type = "button"; exitB.textContent = "Redescendre (je suis un lache)"; exitB.addEventListener("click", exitAcid); document.body.appendChild(exitB); nodes.push(exitB);
    function tick(ts) {
      if (!on) return; var now = performance.now(), t = (now - t0) / 1000, w = 0;
      /* flou/teinte lents ; deformation en vagues par rafales (jamais de clignotement rapide) */
      if (!reduce && now > nextWarp) { acid.warpStart = now; acid.warpDur = 3600; nextWarp = now + 7000 + Math.random() * 6000; }
      if (!reduce && acid.warpStart && now - acid.warpStart < acid.warpDur) { var p = (now - acid.warpStart) / acid.warpDur; w = Math.sin(p * Math.PI) * 26; }
      var f = "hue-rotate(" + Math.round((t * 16) % 360) + "deg) saturate(" + (1.55 + Math.sin(t * .6) * .25).toFixed(2) + ") contrast(1.06)";
      if (w > .6) { turb.setAttribute("baseFrequency", (0.005 + Math.sin(t * .7) * .002).toFixed(4) + " " + (0.009 + Math.cos(t * .5) * .003).toFixed(4)); disp.setAttribute("scale", w.toFixed(1)); f += " url(#yyAcidWarp)"; }
      html.style.filter = f;
      if (now > nextWord) { nextWord = now + 5000 + Math.random() * 5000; var d = document.createElement("div"); d.className = "yy-acid-word"; d.textContent = WORDS[(Math.random() * WORDS.length) | 0]; d.style.left = (4 + Math.random() * 50) + "vw"; d.style.top = (10 + Math.random() * 75) + "vh"; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 6200); }
      tx.clearRect(0, 0, W, H);
      for (var i = fl.length - 1; i >= 0; i--) { var q = fl[i], age = now - q.b; if (age > 2200) { fl.splice(i, 1); continue; } q.x += q.vx; q.y += q.vy; var a = 1 - age / 2200, s = q.s * (1 + Math.sin(age / 200) * .25) | 0 || 1; tx.globalAlpha = a; drawFlower(tx, Math.round(q.x), Math.round(q.y), q.c, s, q.r); }
      tx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    }
    acid = { warpStart: 0, warpDur: 0, stop: function () {
      on = false; cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", addFlower, { capture: true }); removeEventListener("pointerdown", addFlower, { capture: true });
      html.style.filter = oFilter; html.style.cursor = oCursor; nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      [].forEach.call(document.querySelectorAll(".yy-acid-word"), function (n) { n.remove(); }); acid = null;
    } };
    raf = requestAnimationFrame(tick);
  }
  function stopAcid() { if (acid) acid.stop(); }

  window.__yyRevo = {
    css: CSS, buttonHTML: buttonHTML, isActive: isActive, nextDate: nextDate,
    click: function () { ac(); if (isActive() || Math.random() < LENIN_SURPRISE) openScene(); else showReminder(); },
    force: function (v) { FORCE = !!v; if (window.__yyRevoOnChange) window.__yyRevoOnChange(); },
    resetVisits: function () { setVisits({ d: todayKey(), n: 0 }); },
    startAcid: startAcid, stopAcid: stopAcid, open: openScene
  };
})();
