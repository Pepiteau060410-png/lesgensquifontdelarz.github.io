/* =====================================================================
   L'ILE DES YOLEYOLE
   1) vol en montgolfiere  2) l'ile : yoleyole, danseuses hawaiennes, Mamie Momo
   3) le temple blanc (tour de Babel) : popup des horaires + assemblee mondiale
   Ouverture : window.__openIle(onClose)  (depuis le tableau des destinations)
   ===================================================================== */
window.__openIle = function (onClose) {
  "use strict";
  if (document.getElementById("ile-host")) return;
  var A = window.__YYASM || null;
  var host = document.createElement("div"); host.id = "ile-host"; document.body.appendChild(host);
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
  var oHtml = document.documentElement.style.overflow, oBody = document.body.style.overflow;
  document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
  var timers = [], alive = true, unsub = null;
  function later(fn, ms) { var t = setTimeout(function () { if (alive) fn(); }, ms); timers.push(t); return t; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- pixel art ---------- */
  function sv(rows, pal, extraAttr) {
    var o = "", y, x, c, w = rows[0].length;
    for (y = 0; y < rows.length; y++) for (x = 0; x < w; x++) {
      c = rows[y].charAt(x); if (c === "." || !pal[c]) continue;
      o += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + pal[c] + '"/>';
    }
    return '<svg viewBox="0 0 ' + w + ' ' + rows.length + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" ' + (extraAttr || "") + '>' + o + '</svg>';
  }
  /* ---------- helpers pixel art partages (memes sprites a contour encre que la marre aux canards) ---------- */
  var INKC = "#2b1d14";
  function hexRGB(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
  function mkCv(w, h) { var k = document.createElement("canvas"); k.width = Math.max(1, w); k.height = Math.max(1, h); return k; }
  function outlineCv(k, col, thr) {
    var x = k.getContext("2d"), w = k.width, h = k.height, im, d, a, i, j, p, rgb = hexRGB(col || INKC);
    try { im = x.getImageData(0, 0, w, h); } catch (e) { return; }
    d = im.data; a = new Uint8Array(w * h);
    for (i = 0; i < w * h; i++) { if (thr) { if (d[i * 4 + 3] > thr) { d[i * 4 + 3] = 255; a[i] = 1; } else d[i * 4 + 3] = 0; } else a[i] = d[i * 4 + 3] > 0 ? 1 : 0; }
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      p = j * w + i; if (a[p]) continue;
      if ((i > 0 && a[p - 1]) || (i < w - 1 && a[p + 1]) || (j > 0 && a[p - w]) || (j < h - 1 && a[p + w])) { d[p * 4] = rgb[0]; d[p * 4 + 1] = rgb[1]; d[p * 4 + 2] = rgb[2]; d[p * 4 + 3] = 255; }
    }
    x.putImageData(im, 0, 0);
  }
  function gridCv(rows, pal, noOut) {
    var w = rows[0].length, h = rows.length, k = mkCv(w + 2, h + 2), x = k.getContext("2d"), i, j, ch;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { ch = rows[j].charAt(i); if (ch === "." || !pal[ch]) continue; x.fillStyle = pal[ch]; x.fillRect(i + 1, j + 1, 1, 1); }
    if (!noOut) outlineCv(k, INKC); return k;
  }
  function flipCv(k) { if (k._f) return k._f; var f = mkCv(k.width, k.height), x = f.getContext("2d"); x.translate(k.width, 0); x.scale(-1, 1); x.drawImage(k, 0, 0); k._f = f; return f; }
  function distantIsleURL() {
    var k = mkCv(72, 46), x = k.getContext("2d"), j, i;
    function r(a, b, w, h, col) { x.fillStyle = col; x.fillRect(a, b, w, h); }
    for (j = -8; j <= 8; j++) { var w = Math.round(33 * Math.sqrt(1 - j * j / 81)); r(36 - w, 36 + j, w * 2, 1, j > 4 ? "#c9b27a" : "#f0d98c"); }
    for (j = -6; j <= 5; j++) { var w2 = Math.round(28 * Math.sqrt(1 - j * j / 40)); r(36 - w2, 34 + j, w2 * 2, 1, j < 0 ? "#5fb84a" : "#4fa63e"); }
    var tiers = [[20, 5, 30], [16, 5, 25], [12, 4, 21], [8, 4, 17], [5, 3, 14]];
    tiers.forEach(function (t) { r(36 - t[0] / 2, t[2], t[0], t[1], "#fbfbf7"); r(36 + t[0] * .25, t[2], t[0] * .25, t[1], "#e0e0ea"); r(36 - t[0] / 2, t[2] + t[1] - 1, t[0], 1, "#c4c4d4"); });
    r(35, 9, 2, 5, "#ffd84a"); r(34, 8, 4, 1, "#fff3a0"); r(36, 6, 3, 2, "#e63946"); r(34, 31, 4, 4, "#4a3a6e");
    [[8, 36], [60, 36], [16, 40], [52, 40]].forEach(function (p, n) { for (i = 0; i < 8; i++) r(p[0] + Math.round(Math.sin(i / 3) * 1), p[1] - i, 2, 1, i % 2 ? "#6b4423" : "#8a5a31"); r(p[0] - 5, p[1] - 9, 11, 2, "#2f9a3f"); r(p[0] - 3, p[1] - 11, 7, 2, "#3fb04a"); r(p[0] - 6, p[1] - 8, 3, 2, "#1f7a30"); r(p[0] + 4, p[1] - 8, 3, 2, "#1f7a30"); });
    outlineCv(k, INKC);
    try { return k.toDataURL("image/png"); } catch (e) { return ""; }
  }
  var DANCER = [
    "....hhhh....", "...hhhhhh...", "..hfhhhhhh..", "..hhssssh...", "..hseseh....", "...hssssh...", "....ssss....", "...llllll...",
    ".sslllllls..", "ss.cccccc.ss", "s..cccccc..s", "....ssss....", "...gggggg...", "..gGggGgggg.", "..ggGgggGgg.", ".gGggggGgggg",
    ".ggGggggggg.", "...ss..ss...", "...ss..ss...", "..sss..sss.."
  ];
  var DANCER_LOOKS = [
    { h: "#1b1b24", s: "#e8b07a", f: "#ff4f8b", l: "#ff6a2f", c: "#8a5a2b", g: "#3fae4a", G: "#2a8236" },
    { h: "#3a2414", s: "#c98d5a", f: "#ffd84a", l: "#ff4f8b", c: "#ff4f8b", g: "#58c25a", G: "#2f8a3a" },
    { h: "#7a2d12", s: "#f0c49a", f: "#ff7a3a", l: "#ffd84a", c: "#2d9cdb", g: "#35a85a", G: "#237a3e" },
    { h: "#1b1b24", s: "#b97a4a", f: "#ffffff", l: "#b57bff", c: "#b57bff", g: "#4fbf4a", G: "#2b8a2e" },
    { h: "#d9a441", s: "#f4cfa6", f: "#e63946", l: "#ff4f8b", c: "#e63946", g: "#3fae4a", G: "#2a8236" },
    { h: "#2b1d14", s: "#a96a3c", f: "#ff4fd0", l: "#4da3ff", c: "#ffd84a", g: "#45b34a", G: "#2c8a35" }
  ];
  function dancerSVG(i) { var L = DANCER_LOOKS[i % DANCER_LOOKS.length]; L.e = "#111"; return sv(DANCER, L); }
  var MOMO = [
    "....wwwwww....", "...wwwwwwww...", "..wwwwwwwwww..", "..wwssssssww..", "..wkkskkskw...", "..wssssssssw..", "...wssrrssw...", "....wssssw....",
    "....bbbbbb....", "...bbbbbbbb...", "..sbbbbbbbbs..", "..sbbbbbbbbsc.", "..bbbbbbbbbbc.", "..bbBBBBBBbbc.", ".bbbbbbbbbbbc.", ".bbbbbbbbbbbc.",
    "bbbbbbbbbbbbc.", "bbbbbbbbbbbbc.", "..ssss.ssss.c.", "..kkkk.kkkk.c."
  ];
  var MOMO_PAL = { w: "#f4f4f8", s: "#e8b88a", k: "#2b1d14", r: "#c0392b", b: "#2f6fd0", B: "#1d4a9c", c: "#8a5a2b" };
  function balloonSVG() {
    var o = "", ink = "#0a0510", cx = 25, cy = 28, rx = 23, ry = 27, y, x, w, st, c;
    function rect(x, y, w, h, f) { o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"/>'; }
    for (y = -ry; y <= ry; y++) {
      w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry)));
      rect(cx - w - 1, cy + y, w * 2 + 2, 1, ink);
    }
    for (y = -ry + 1; y <= ry - 1; y++) {
      w = Math.round((rx - 1) * Math.sqrt(1 - (y * y) / (ry * ry)));
      rect(cx - w, cy + y, w * 2, 1, "#4a90e2");
      for (st = -3; st <= 3; st++) {
        x = Math.round(cx + st * 6.2 - 1.5);
        if (Math.abs(st * 6.2) < w - 1) rect(x, cy + y, 3, 1, (st % 2) ? "#f5d33a" : "#3a76bd");
      }
    }
    rect(cx - 1, cy - ry + 1, 2, ry * 2 - 2, "#111");
    for (y = -18; y <= -2; y++) rect(cx - 13 + Math.round(Math.abs(y + 10) * .2), cy + y, 3, 1, "rgba(255,255,255,.25)");
    for (y = 0; y < 8; y++) { rect(cx - 10 + Math.round(y * .5), cy + 24 + y, 1, 1, "#3a2a1a"); rect(cx + 9 - Math.round(y * .5), cy + 24 + y, 1, 1, "#3a2a1a"); }
    rect(cx, cy + 27, 1, 5, "#3a2a1a");
    rect(cx - 8, 58, 16, 9, ink); rect(cx - 7, 59, 14, 7, "#f39c2c"); rect(cx - 7, 59, 14, 2, "#ffc060"); rect(cx - 7, 63, 14, 1, "#c9761a");
    return '<svg viewBox="0 0 50 68" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + o + '</svg>';
  }
  function cloudSVG() {
    return sv(["....###.......", "..#######.###.", ".###########.", "#############", ".###########."], { "#": "#ffffff" });
  }
  function palmSVG() {
    var o = "", y, t, a, i, x, ang = [-165, -128, -90, -52, -15, 20, 160];
    for (y = 9; y < 20; y++) { x = 7 + Math.round(Math.sin(y / 3.2)); o += '<rect x="' + (x - 1) + '" y="' + y + '" width="2" height="1" fill="' + (y % 2 ? "#8a5a2b" : "#6b4423") + '"/>'; }
    for (i = 0; i < ang.length; i++) {
      a = ang[i] * Math.PI / 180;
      for (t = 0; t < 8; t++) o += '<rect x="' + Math.round(7 + Math.cos(a) * t) + '" y="' + Math.round(8 + Math.sin(a) * t * .7 + t * t * .07) + '" width="1" height="1" fill="' + (t % 2 ? "#2f9a3f" : "#1f7a30") + '"/>';
    }
    o += '<rect x="6" y="9" width="2" height="2" fill="#6b4423"/><rect x="8" y="9" width="2" height="2" fill="#8a5a2b"/>';
    return '<svg viewBox="0 0 16 20" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + o + '</svg>';
  }
  function templeSVG() {
    var T = [[8, 104, 104, 36], [18, 82, 84, 22], [28, 62, 64, 20], [38, 44, 44, 18], [46, 30, 28, 14], [53, 18, 14, 12]], o = "", i, k, x, y, w, h, n;
    for (i = 0; i < T.length; i++) {
      x = T[i][0]; y = T[i][1]; w = T[i][2]; h = T[i][3];
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fbfbf7"/>';
      o += '<rect x="' + (x + w * .78) + '" y="' + y + '" width="' + (w * .22) + '" height="' + h + '" fill="#e0e0ea"/>';
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="2" fill="#ffffff"/><rect x="' + x + '" y="' + (y + h - 2) + '" width="' + w + '" height="2" fill="#cfcfdc"/>';
      o += '<polygon points="' + (i % 2 ? (x + w) + "," + (y + h - 2) + " " + x + "," + (y + 3) + " " + x + "," + (y + 7) + " " + (x + w) + "," + (y + h + 2) : x + "," + (y + h - 2) + " " + (x + w) + "," + (y + 3) + " " + (x + w) + "," + (y + 7) + " " + x + "," + (y + h + 2)) + '" fill="#e9e6f4"/>';
      if (i < 4) { n = Math.floor(w / 18); for (k = 0; k < n; k++) o += '<rect x="' + (x + 6 + k * (w - 12) / Math.max(1, n - 1) - 1.5) + '" y="' + (y + 6) + '" width="3" height="5" fill="#8a90ad"/>'; }
    }
    o += '<rect x="58" y="5" width="4" height="13" fill="#ffd84a"/><rect x="57" y="3" width="6" height="3" fill="#fff3a0"/>';
    o += '<rect x="50" y="114" width="20" height="26" fill="#ffd84a"/><rect x="52" y="116" width="16" height="24" fill="#4a3a6e"/><rect x="54" y="112" width="12" height="4" fill="#ffd84a"/><rect x="56" y="114" width="8" height="2" fill="#4a3a6e"/>';
    o += '<rect x="44" y="140" width="32" height="3" fill="#ececf3"/><rect x="38" y="143" width="44" height="3" fill="#dcdce6"/><rect x="32" y="146" width="56" height="3" fill="#cfcfdc"/>';
    return '<svg viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + o + '</svg>';
  }
  function yoleSVG() { return (A && A.yoleSVG) ? A.yoleSVG : sv(["..####..", ".######.", "########", "#.####.#"], { "#": "#c9a8f2" }); }

  /* ---------- structure ---------- */
  root.innerHTML = '<style>' +
    ':host { all: initial; } * { box-sizing: border-box; }' +
    '.ile { position: fixed; inset: 0; height: 100dvh; z-index: 2147483647; overflow: hidden; background: #6ec6ff; font-family: "Courier New", Courier, monospace; color: #2b1d14; --u: min(1vw, 1.1vh); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }' +
    '.ile svg { display: block; width: 100%; height: auto; } .ile svg svg { display: inline; width: auto; height: auto; }' +
    '.ile button { font-family: inherit; cursor: pointer; }' +
    '.btn { background: #fffbe8; color: #2b1d14; border: 3px solid #111; box-shadow: 3px 3px 0 #111; padding: 7px 12px; font-size: clamp(11px, 3vw, 14px); }' +
    '.btn:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #111; }' +
    /* ----- vol ----- */
    '.fly { position: absolute; inset: 0; background: linear-gradient(#4aa8ee 0%, #8fd4ff 55%, #cdeeff 70%); transition: opacity .7s ease; overflow: hidden; }' +
    '.fly.out { opacity: 0; pointer-events: none; }' +
    '.f-sun { position: absolute; right: 12%; top: 10%; width: calc(var(--u) * 14); height: calc(var(--u) * 14); background: #fff6b0; box-shadow: 0 0 0 calc(var(--u) * 2) #fff6b055, 0 0 0 calc(var(--u) * 5) #fff6b025; }' +
    '.f-cloud { position: absolute; left: -30%; width: calc(var(--u) * 26); opacity: .95; animation: f-cl linear infinite; }' +
    '@keyframes f-cl { from { transform: translateX(0); } to { transform: translateX(calc(100vw + 60%)); } }' +
    '.f-sea { position: absolute; left: 0; right: 0; bottom: 0; height: 32%; background: repeating-linear-gradient(0deg, #2a7fd0 0 14px, #3a93e6 14px 28px); animation: f-wave 1.4s linear infinite; }' +
    '@keyframes f-wave { to { background-position: 0 28px; } }' +
    '.f-isle { position: absolute; left: 50%; bottom: 29%; width: calc(var(--u) * 46); margin-left: calc(var(--u) * -23); transform-origin: 50% 100%; transform: scale(.05); opacity: 0; transition: transform 3.6s ease-in, opacity 1s ease; }' +
    '.f-isle.near { transform: scale(1); opacity: 1; }' +
    '.f-balloon { position: absolute; left: 50%; top: 22%; width: calc(var(--u) * 22); margin-left: calc(var(--u) * -11); animation: f-bob 2.6s ease-in-out infinite; transition: top 3.2s ease-in-out, transform 3.2s ease-in-out; }' +
    '.f-balloon.land { top: 40%; transform: scale(.78); }' +
    '@keyframes f-bob { 0%, 100% { translate: 0 0; rotate: -2deg; } 50% { translate: 0 calc(var(--u) * -1.4); rotate: 2deg; } }' +
    '.f-cap { position: absolute; left: 0; right: 0; top: calc(env(safe-area-inset-top, 0px) + 56px); text-align: center; padding: 0 12px; }' +
    '.f-cap span { display: inline-block; background: #fffbe8; border: 3px solid #111; box-shadow: 3px 3px 0 #111; padding: 8px 14px; font-size: clamp(12px, 3.4vw, 16px); }' +
    '.f-bar { position: absolute; left: 50%; bottom: calc(env(safe-area-inset-bottom, 0px) + 22px); width: min(70vw, 320px); height: 12px; transform: translateX(-50%); border: 3px solid #111; background: #fffbe8; }' +
    '.f-bar i { display: block; height: 100%; width: 0; background: #e63946; transition: width .3s linear; }' +
    '.skip { position: absolute; right: 12px; top: calc(env(safe-area-inset-top, 0px) + 12px); }' +
    /* ----- ile ----- */
    '.isle { position: absolute; inset: 0; opacity: 0; transition: opacity .7s ease; overflow: hidden; background: linear-gradient(#4aa8ee 0%, #9bdcff 34%, #cdeeff 46%); }' +
    '.isle.show { opacity: 1; }' +
    '.i-sea { position: absolute; left: 0; right: 0; top: 40%; bottom: 0; background: repeating-linear-gradient(0deg, #2a7fd0 0 14px, #3a93e6 14px 28px); animation: f-wave 1.8s linear infinite; }' +
    '.i-sand { position: absolute; left: 50%; top: 75%; width: max(150vw, calc(var(--u) * 170)); height: 52%; transform: translate(-50%, -50%); background: #f0d98c; border-radius: 50%; border: calc(var(--u) * .8) solid #d9bf6a; box-shadow: 0 0 0 calc(var(--u) * 2.4) #ffffff66; }' +
    '.i-grass { position: absolute; left: 50%; top: 73%; width: max(122vw, calc(var(--u) * 138)); height: 40%; transform: translate(-50%, -50%); background: #5cbc4a; border-radius: 50%; opacity: .9; }' +
    '.world { position: absolute; inset: 0; pointer-events: none; z-index: 2; }' +
    '#ic { position: absolute; inset: 0; width: 100%; height: 100%; display: block; image-rendering: pixelated; image-rendering: crisp-edges; image-rendering: pixelated; touch-action:pan-x pan-y; }' +
    '.ic-hot { position: absolute; background: none; border: 0; padding: 0; cursor: pointer; pointer-events: auto; }' +
    '.ic-hot:focus-visible { outline: 3px dashed #2b1d14; outline-offset: 2px; }' +
    '.bubi { position: absolute; transform: translate(-50%, -100%); z-index: 20; pointer-events: none; background: #fff; border: 3px solid #2b1d14; padding: 1px 8px; font-weight: bold; font-size: clamp(10px, 2.6vw, 13px); color: #2b1d14; box-shadow: 3px 3px 0 rgba(0,0,0,.25); white-space: nowrap; }' +
    '.tagsbox { position: absolute; inset: 0; pointer-events: none; display: none; }' +
    '.tagi { position: absolute; transform: translateX(-50%); background: #111; color: #fff; font-size: clamp(7px, 2vw, 10px); padding: 1px 5px; white-space: nowrap; }' +
    '.sp { position: absolute; transform: translate(-50%, -100%); }' +
    '.sp .flip { transition: transform .25s steps(2); }' +
    '.dance { animation: hula .5s steps(2, end) infinite alternate; transform-origin: 50% 100%; }' +
    '@keyframes hula { from { transform: rotate(-6deg) translateY(0); } to { transform: rotate(6deg) translateY(calc(var(--u) * -.7)); } }' +
    '.float { animation: yfloat 1.6s ease-in-out infinite alternate; }' +
    '@keyframes yfloat { from { transform: translateY(0); } to { transform: translateY(calc(var(--u) * -1.6)); } }' +
    '.tag { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); margin-top: 2px; background: #111; color: #fff; font-size: clamp(8px, 2.4vw, 11px); padding: 1px 5px; white-space: nowrap; }' +
    '.temple { position: absolute; left: 50%; top: 61%; width: min(calc(var(--u) * 44), 34vh); transform: translate(-50%, -100%); background: none; border: 0; padding: 0; z-index: 400; cursor: pointer; filter: drop-shadow(0 calc(var(--u) * .8) 0 rgba(0,0,0,.18)); transition: filter .3s; }' +
    '.temple:hover, .temple:focus-visible { filter: drop-shadow(0 0 calc(var(--u) * 1.4) #fff6b0); outline: none; }' +
    '.temple.glow { animation: tglow 1.4s ease-in-out infinite alternate; }' +
    '@keyframes tglow { from { filter: drop-shadow(0 0 calc(var(--u) * .8) #ffe98a); } to { filter: drop-shadow(0 0 calc(var(--u) * 2.6) #fff3a0); } }' +
    '.temple-hint { position: absolute; left: 50%; top: 22%; transform: translateX(-50%); background: #fffbe8; border: 3px solid #111; padding: 2px 8px; font-size: clamp(9px, 2.6vw, 12px); white-space: nowrap; animation: yfloat 1s ease-in-out infinite alternate; pointer-events: none; font-size: clamp(8px, min(2.6vw, 3vh), 12px); }' +
    '.crowd { position: absolute; left: 2%; right: 2%; top: 69%; transform: translateY(-100%); display: none; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: calc(var(--u) * 1.2); z-index: 500; pointer-events: none; }' +
    '.crowd.on { display: flex; }' +
    '.crowd .ch { position: relative; width: calc(var(--u) * 11.5); margin-bottom: 14px; animation: yfloat .9s ease-in-out infinite alternate; }' +
    '.crowd .tag { font-size: clamp(7px, 2vw, 10px); }' +
    '.crowd .ch img, .crowd .ch svg { width: 100%; height: calc(var(--u) * 12); object-fit: contain; image-rendering: pixelated; }' +
    '.momo-q { position: absolute; left: 50%; top: -34%; transform: translateX(-50%); background: #fffbe8; border: 3px solid #111; font-weight: 700; padding: 0 7px; font-size: clamp(11px, 3vw, 15px); animation: yfloat .8s ease-in-out infinite alternate; }' +
    '.sp.click { cursor: pointer; } ' +
    '.back { position: absolute; left: 10px; top: calc(env(safe-area-inset-top, 0px) + 10px); z-index: 900; }' +
    '.banner { position: absolute; left: 50%; top: calc(env(safe-area-inset-top, 0px) + 58px); transform: translateX(-50%); width: min(94vw, 560px); z-index: 800; text-align: center; background: #fffbe8; border: 3px solid #111; box-shadow: 4px 4px 0 #111; padding: 7px 10px; font-size: clamp(11px, 3.1vw, 14px); line-height: 1.35; }' +
    '.banner.live { background: #ffe9a8; } .banner b { color: #a3241a; }' +
    '.testchip { position: absolute; right: 10px; top: calc(env(safe-area-inset-top, 0px) + 10px); z-index: 900; background: #a3241a; color: #fff; font-size: 11px; padding: 3px 8px; border: 2px solid #111; display: none; }' +
    /* ----- dialogue Mamie Momo ----- */
    '.dlg { position: absolute; left: 50%; bottom: calc(env(safe-area-inset-bottom, 0px) + 10px); width: min(94vw, 680px); transform: translateX(-50%) translateY(20px); opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s; z-index: 1000; display: flex; gap: 12px; padding: 14px 16px 14px; background: #f7f3ea; border: 4px solid #111; box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #c9c1b2, 6px 6px 0 #111; max-height: calc(100dvh - 20px); overflow-y: auto; }' +
    '.dlg.show { opacity: 1; pointer-events: auto; transform: translateX(-50%); }' +
    '.dlg .por { flex: 0 0 clamp(54px, 15vw, 92px); align-self: flex-end; }' +
    '.dlg .nm { font-weight: 700; letter-spacing: 2px; color: #1d4a9c; font-size: clamp(12px, 3.2vw, 14px); margin-bottom: 6px; }' +
    '.dlg .tx { font-family: Georgia, "Times New Roman", serif; font-size: clamp(14px, 3.8vw, 17px); line-height: 1.5; min-height: 4.5em; }' +
    '.dlg .go { margin-top: 10px; float: right; }' +
    /* ----- popup du temple ----- */
    '.pop { position: absolute; inset: 0; z-index: 1100; display: none; align-items: center; justify-content: center; background: rgba(20,14,40,.62); padding: 12px; }' +
    '.pop.show { display: flex; }' +
    '.pbox { width: min(94vw, 460px); max-height: calc(100dvh - 24px); overflow-y: auto; background: #f7f3ea; border: 4px solid #111; box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #111; padding: 18px 18px 16px; }' +
    '.pbox h3 { margin: 0 0 4px; font-family: Georgia, serif; font-size: clamp(16px, 4.6vw, 20px); text-align: center; }' +
    '.pbox .sub { text-align: center; font-size: 12px; color: #555; margin-bottom: 12px; }' +
    '.row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 10px; margin-bottom: 8px; background: #fff; border: 2px solid #111; }' +
    '.row .h { font-size: clamp(16px, 5vw, 22px); font-weight: 700; }' +
    '.row .d { font-size: 12px; color: #555; } .row .s { font-size: 12px; font-weight: 700; padding: 2px 7px; border: 2px solid #111; white-space: nowrap; }' +
    '.s.cours { background: #ffd84a; } .s.venir { background: #cfe8ff; } .s.finie { background: #ddd; color: #666; } .s.annulee { background: #e9b7ae; }' +
    '.pbox p { font-size: clamp(11px, 3.1vw, 13px); line-height: 1.45; margin: 10px 0; }' +
    '@media (max-height: 480px) { .banner { top: calc(env(safe-area-inset-top, 0px) + 10px); left: auto; right: 10px; transform: none; width: min(56vw, 440px); font-size: 11px; padding: 5px 8px; } .testchip { top: auto; bottom: 10px; } .f-cap { top: calc(env(safe-area-inset-top, 0px) + 46px); } }' +
    '</style>' +
    '<div class="ile" id="ile">' +
      '<div class="fly" id="fly">' +
        '<div class="f-sun"></div>' +
        '<div class="f-cloud" style="top:14%;animation-duration:15s">' + cloudSVG() + '</div>' +
        '<div class="f-cloud" style="top:30%;width:calc(var(--u)*34);animation-duration:22s;animation-delay:-9s">' + cloudSVG() + '</div>' +
        '<div class="f-cloud" style="top:48%;width:calc(var(--u)*20);animation-duration:12s;animation-delay:-4s">' + cloudSVG() + '</div>' +
        '<div class="f-sea"></div>' +
        '<div class="f-isle" id="fIsle"><svg viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><ellipse cx="60" cy="58" rx="58" ry="11" fill="#d9bf6a"/><ellipse cx="60" cy="55" rx="52" ry="9" fill="#5cbc4a"/><svg x="38" y="6" width="44" height="55" viewBox="0 0 120 150">' + templeSVG().replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + '</svg></svg></div>' +
        '<div class="f-balloon" id="fBalloon">' + balloonSVG() + '</div>' +
        '<div class="f-cap"><span id="fCap">Decollage en montgolfiere…</span></div>' +
        '<div class="f-bar"><i id="fBar"></i></div>' +
        '<button class="btn skip" id="skip">Passer ›</button>' +
      '</div>' +
      '<div class="isle" id="isle">' +
        '<canvas id="ic"></canvas>' +
        '<div class="world" id="world"></div>' +
        '<button class="btn back" id="back">←︎ Retour a la gare</button>' +
        '<div class="testchip" id="testchip">mode test</div>' +
        '<div class="banner" id="banner"></div>' +
        '<div class="dlg" id="dlg"><div class="por" id="momoPor"></div><div style="flex:1;min-width:0"><div class="nm">MAMIE MOMO</div><div class="tx" id="dlgTx"></div><button class="btn go" id="dlgGo">suite ▸</button><button class="btn go" id="dlgFight" style="display:none;margin-right:8px">Defier Colomb</button><div style="clear:both"></div></div></div>' +
        '<div class="pop" id="pop"><div class="pbox"><h3>Assemblees mondiales des YoleYole</h3><div class="sub" id="popSub"></div><div id="popRows"></div><p id="popTxt"></p><button class="btn" id="popClose" style="display:block;margin-left:auto">fermer ✕</button></div></div>' +
      '</div>' +
    '</div>';

  function $(id) { return root.getElementById ? root.getElementById(id) : root.querySelector("#" + id); }
  var fly = $("fly"), isle = $("isle"), world = $("world"), banner = $("banner"), dlg = $("dlg"), dlgTx = $("dlgTx"), dlgGo = $("dlgGo"), pop = $("pop");
  (function () { var u = distantIsleURL(); if (u) $("fIsle").innerHTML = '<img alt="" src="' + u + '" style="display:block;width:100%;height:auto;image-rendering:pixelated">'; })();

  /* ---------- fermeture ---------- */
  function close() {
    if (!alive) return; alive = false;
    timers.forEach(clearTimeout); if (unsub) unsub(); if (iscene) iscene.destroy();
    host.remove();
    document.documentElement.style.overflow = oHtml; document.body.style.overflow = oBody;
    if (onClose) onClose();
  }
  $("back").addEventListener("click", close);
  root.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (pop.classList.contains("show")) pop.classList.remove("show"); else close(); } });

  /* ---------- 1) vol en montgolfiere ---------- */
  var caps = ["Decollage en montgolfiere…", "Cap sur l'ile des YoleYole…", "On survole l'ocean de meduses…", "Terre en vue !"];
  var ft = 0, FT = 8000, fbar = $("fBar"), fcap = $("fCap"), flyDone = false;
  caps.forEach(function (c, i) { later(function () { fcap.textContent = c; }, i * FT / caps.length); });
  later(function () { $("fIsle").classList.add("near"); }, 3200);
  later(function () { $("fBalloon").classList.add("land"); }, FT - 3400);
  var flyTick = setInterval(function () { if (!alive) { clearInterval(flyTick); return; } ft += 250; fbar.style.width = Math.min(100, ft / FT * 100) + "%"; }, 250);
  function endFly() {
    if (flyDone) return; flyDone = true; clearInterval(flyTick);
    fbar.style.width = "100%"; fly.classList.add("out"); isle.classList.add("show");
    later(function () { fly.style.display = "none"; }, 800);
    startIsland();
  }
  later(endFly, FT);
  $("skip").addEventListener("click", endFly);

  /* ---------- 2) l'ile : scene 100 % pixel art (meme moteur que la marre aux canards) ---------- */
  var iscene = null;
  var G1 = ["......ooo......", ".....oGGGgo....", ".....oGeGgobbo.", ".....oggggoooo.", "......owwwo....", "..oo.oyyyyyo...", ".owwooyyyyyyo..", "owwwyyyyyyyyyo.", "oyyyyYYyyyyyyo.", "oyyyYYYyyhhyyo.", ".oyyyYYyhhhhyo.", "..oyyyyyyyyyyo.", "...ooooooooooo.", ".....f..f......"];
  var DG = ["...ooo..", "..oyeyob", ".oyyyyo.", "oyyYyyyo", ".oyyyyo.", "..ooooo.", "..f..f.."];
  var DPAL = { o: INKC, g: "#1f9a45", G: "#52d16a", w: "#fff", y: "#ffd84a", Y: "#e3a31c", h: "#fff3a6", b: "#f58a1f", e: "#111", f: "#f58a1f" };
  var DPAL2 = { o: INKC, g: "#fff", G: "#f3f3ff", w: "#ffd24a", y: "#fff", Y: "#d9d9ea", h: "#f1f1fb", b: "#f58a1f", e: "#111", f: "#f58a1f" };
  var YOLE = ["....bbbbbb......", "...bdddddddb....", "..bdddddddddb...", ".bdddhhddhhddb..", ".bdddhaddhaddb..", ".bdddddddddddb.g", ".bddfddddddfdbgg", ".bbbbbbbbbbbbbge", "..c.c.c.c.c.c...", ".c.c.c.c.c.c.c..", "..c.c.c.c.c.c..."];
  var YPALS = [
    { a: "#222", b: "#6b3f8f", c: "#9b72c9", d: "#c9a7f0", e: "#ff8c1a", f: "#ff9ec7", g: "#ffd23f", h: "#fff" },
    { a: "#222", b: "#1f6f7a", c: "#4fb6c4", d: "#9fe6ee", e: "#ff8c1a", f: "#ff9ec7", g: "#ffd23f", h: "#fff" },
    { a: "#222", b: "#9b2f6a", c: "#e05ca0", d: "#ffb3d9", e: "#ff8c1a", f: "#fff3a6", g: "#ffd23f", h: "#fff" },
    { a: "#222", b: "#2f2f2f", c: "#8a4dff", d: "#ffffff", e: "#ff8c1a", f: "#ff9ec7", g: "#ffd23f", h: "#fff", q: "#ff3b3b", r: "#ff9a1f", s: "#ffe53b", t: "#3bd34f", u: "#2f8cff", v: "#8a4dff" }
  ];
  var CRAB = [".o....o.", "oro..oro", ".orrrro.", "orrwwrro", "orrrrrro", ".o.oo.o.", "o..oo..o"];
  var CPAL = { o: INKC, r: "#e8452c", w: "#fff", };
  var SAIL = ["......o.......", ".....owo......", "....owwwo.....", "...owwwwwo....", "..owwwwwwwo...", ".owwwwrwwwwo..", "oooooorooooooo", "......o.......", ".oooooooooooo.", "obbbbbbbbbbbbo", ".obbbbbbbbbbo.", "..oooooooooo.."];
  var SPAL = { o: INKC, w: "#fffbe8", r: "#e63946", b: "#9a6a38" };
  var BENCH = ["oooooooooooooooo", "obbbbbbbbbbbbbbo", "oBBBBBBBBBBBBBBo", ".ooooooooooooooo", ".oo..........oo.", ".oo..........oo."];
  var BPAL = { o: INKC, b: "#b98a4f", B: "#8a5a2b" };

  function startIsland() {
    var cv = $("ic"), cx = cv.getContext("2d"), bg = document.createElement("canvas"), bx = bg.getContext("2d"), c = cx;
    var PX = 4, LW = 0, LH = 0, HZ = 0, IX = 0, IY = 0, IRX = 0, IRY = 0, T = 0, last = 0, assembly = false, rafId = 0, ready = false;
    var TH = 0, TBX = 0, TBY = 0, TW = 0, spr = {}, pond = null, pads = [], frog = { x: 0, y: 0, n: 2500, p: -1e4 };
    var items = [], hits = [], hoverHit = false;
    var walkers = [], ducks = [], crabs = [], palms = [], decor = [], waves = [], clouds = [], gulls = [], bfl = [], fishes = [], boat = null;
    var rips = [], drp = [], pet = [], coco = [], bub = [], fishT = 4000, crowdPos = [], imgCv = {}, tagEls = [];
    var overlay = null, hint = null, btnT = null, btnM = null, tagsBox = null;
    var starPts = [];   /* etoiles de la nuit, tirees une fois pour toutes */

    function R(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function Ci(x, y, r, col) { for (var j = -r; j <= r; j++) { var w = Math.round(Math.sqrt(r * r - j * j + r * .4)); R(x - w, y + j, w * 2 + 1, 1, col); } }
    function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    function onCv(k, fn) { var o = c; c = k.getContext("2d"); fn(); c = o; }
    function blit(k, x, y, fl) { cx.drawImage(fl ? flipCv(k) : k, Math.round(x - k.width / 2), Math.round(y - k.height)); }
    function shadow(x, y, w) { R(x - w / 2, y - 1, w, 2, "rgba(20,50,20,.28)"); }

    /* ----- son 8 bits (meme esprit que la marre) ----- */
    var actx = null;
    function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === "suspended") { try { actx.resume(); } catch (e) {} } return actx; }
    function beep(f, ms, v, type, to) { var a = actx; if (!a || a.state !== "running") return; var t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + ms / 1000); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v == null ? .06 : v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + ms / 1000 + .02); }
    function noise(ms, v, ff) { var a = actx; if (!a || a.state !== "running") return; var t = a.currentTime, n = Math.floor(a.sampleRate * ms / 1000), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = a.createBufferSource(); s.buffer = b; var g = a.createGain(); g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); var f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = ff || 1200; s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + ms / 1000 + .02); }
    var SX = {
      click: function () { beep(880, 50, .05, "square", 660); },
      splash: function () { noise(260, .09, 1800); beep(600, 160, .035, "sine", 180); },
      quack: function (p) { p = p || 1; beep(640 * p, 70, .045, "sawtooth", 380 * p); setTimeout(function () { beep(560 * p, 90, .04, "sawtooth", 320 * p); }, 95); },
      croak: function () { beep(170, 80, .055, "square", 110); setTimeout(function () { beep(190, 90, .055, "square", 100); }, 110); },
      aloha: function () { [660, 880, 1175].forEach(function (f, i) { setTimeout(function () { beep(f, 90, .05, "triangle"); }, i * 80); }); },
      yole: function (p) { beep(420 * p, 90, .05, "sine", 900 * p); setTimeout(function () { beep(900 * p, 120, .04, "sine", 500 * p); }, 90); },
      coco: function () { beep(180, 70, .08, "square", 90); setTimeout(function () { beep(150, 60, .05, "square", 80); }, 120); },
      crab: function () { beep(1500, 25, .03, "square"); setTimeout(function () { beep(1500, 25, .03, "square"); }, 70); },
      flap: function () { noise(120, .04, 3000); }
    };

    /* ----- geometrie de l'ile (bord irregulier) ----- */
    function lim(a) { return 1 + .035 * Math.sin(3 * a + .7) + .025 * Math.sin(5 * a + 2.1) + .015 * Math.sin(9 * a); }
    function dn(x, y) { var nx = (x - IX) / IRX, ny = (y - IY) / IRY; return Math.sqrt(nx * nx + ny * ny) / lim(Math.atan2(ny, nx)); }
    function inPond(x, y) { return pond && Math.pow((x - pond.x) / pond.rx, 2) + Math.pow((y - pond.y) / pond.ry, 2) < 1; }
    function nearPond(x, y, k) { return pond && Math.pow((x - pond.x) / (pond.rx * k), 2) + Math.pow((y - pond.y) / (pond.ry * k), 2) < 1; }
    function inPlaza(x, y) { return Math.pow((x - IX) / (TW * .62), 2) + Math.pow((y - (TBY + 3)) / (TH * .13), 2) < 1; }
    function onPath(x, y) { var y0 = TBY + 6; return y > y0 && Math.abs(x - IX) < 4 + (y - y0) * .07 + Math.sin(y / 7) * 2; }
    function walkable(x, y) { return dn(x, y) < .78 && !nearPond(x, y, 1.25) && !(Math.abs(x - IX) < TW * .5 && y < TBY + 5 && y > TBY - TH); }
    function randWalk(r) { for (var i = 0; i < 60; i++) { var x = IX + (Math.random() * 2 - 1) * IRX * .8, y = IY + (Math.random() * 2 - 1) * IRY * .8; if (walkable(x, y) && y > TBY + 6) return { x: x, y: y }; } return { x: IX, y: IY + IRY * .3 }; }

    /* ----- sprites proceduraux ----- */
    function mkPalm(h, sway) {
      var W = Math.round(h * .95) | 1, H = h + 4, k = mkCv(W + 2, H + 2), topX = 0, topY = 7, cxp = Math.round(W / 2) + 1;
      onCv(k, function () {
        var y, t, off, i, a, tt, len = h * .46, px, py;
        for (y = H; y > topY; y--) {
          t = (H - y) / (H - topY); off = Math.round(Math.sin(t * 2.4) * h * .05 + sway * t * t * 2); topX = cxp + off;
          R(topX - 1, y, 3, 1, y % 3 === 0 ? "#6b4423" : "#8a5a31"); R(topX - 1, y, 1, 1, "#5a3a22"); if (y % 4 === 0) R(topX - 1, y, 3, 1, "#5a3a22");
        }
        [-170, -140, -110, -70, -40, -10, 168].forEach(function (an, n) {
          a = an * Math.PI / 180;
          for (tt = 0; tt <= 1.001; tt += .05) {
            px = topX + Math.cos(a) * tt * len + sway * tt * tt * 2; py = topY + Math.sin(a) * tt * len * .5 + tt * tt * len * .32;
            R(px, py, 2, 1, n % 2 ? "#2f9a3f" : "#3fb04a"); R(px, py + 1, 1, 1, "#1f6f30"); if (tt > .25 && tt < .95 && Math.round(tt * 20) % 2) R(px, py + 2, 1, 1, "#1f7a30");
          }
        });
        R(topX - 2, topY, 4, 3, "#1f6f30"); R(topX - 1, topY + 1, 2, 2, "#6b4423"); R(topX - 3, topY + 2, 2, 2, "#5a3a22"); R(topX + 1, topY + 2, 2, 2, "#5a3a22");
      });
      outlineCv(k, INKC); k._top = { x: topX, y: topY }; return k;
    }
    function mkBush() {
      var k = mkCv(22, 14); onCv(k, function () {
        var b = [[6, 8, 5], [11, 6, 6], [16, 8, 5], [11, 9, 5]]; b.forEach(function (q) { Ci(q[0] + 1, q[1] + 1, q[2], "#2f8a3a"); });
        b.forEach(function (q) { Ci(q[0] + 1, q[1], q[2] - 1, "#3fae4a"); });
        R(5, 5, 3, 1, "#6fd072"); R(11, 3, 4, 1, "#6fd072"); R(15, 6, 3, 1, "#6fd072"); R(8, 11, 6, 1, "#1f5f2a");
        [[4, 7], [12, 4], [17, 8], [9, 10]].forEach(function (q, i) { R(q[0], q[1], 3, 3, i % 2 ? "#ff7aa8" : "#ff4f6e"); R(q[0] + 1, q[1] + 1, 1, 1, "#ffe45c"); });
      }); outlineCv(k, INKC); return k;
    }
    function mkRock(w, h) {
      var k = mkCv(w + 2, h + 2); onCv(k, function () {
        var j, ww; for (j = 0; j < h; j++) { ww = Math.round(w * Math.sqrt(1 - Math.pow((j - h * .55) / (h * .6), 2))); if (ww > 0) R(1 + (w - ww) / 2, 1 + j, ww, 1, j < h * .35 ? "#c8c8cf" : (j < h * .7 ? "#a9a9b0" : "#8a8a95")); }
        R(3, 2, Math.max(2, w / 3), 1, "#e6e6ec");
      }); outlineCv(k, INKC); return k;
    }
    function mkTiki() {
      var k = mkCv(8, 22); onCv(k, function () {
        R(3, 8, 2, 13, "#6b4423"); R(3, 8, 1, 13, "#8a5a31"); R(1, 5, 6, 4, "#5a3a22"); R(2, 6, 4, 2, "#2a1a0e"); R(2, 12, 4, 1, "#3a2414"); R(2, 16, 4, 1, "#3a2414");
        R(2, 6, 1, 1, "#ffd84a"); R(5, 6, 1, 1, "#ffd84a");
      }); outlineCv(k, INKC); return k;
    }
    function mkTemple(th) {
      var sc = th / 150, W = Math.ceil(120 * sc) + 4, H = Math.ceil(150 * sc) + 6, k = mkCv(W, H), o = 2;
      var T6 = [[8, 104, 104, 36], [18, 82, 84, 22], [28, 62, 64, 20], [38, 44, 44, 18], [46, 30, 28, 14], [53, 18, 14, 12]];
      function S(v) { return Math.max(1, Math.round(v * sc)); }
      onCv(k, function () {
        var i, x, y, w, h, j, n, q;
        for (i = 0; i < T6.length; i++) {
          x = o + Math.round(T6[i][0] * sc); y = o + Math.round(T6[i][1] * sc); w = S(T6[i][2]); h = S(T6[i][3]);
          R(x, y, w, h, "#fbfbf7"); R(x + Math.round(w * .74), y, w - Math.round(w * .74), h, "#e0e0ea");
          R(x, y, w, 1, "#ffffff"); R(x, y + h - 1, w, 1, "#c4c4d4"); R(x, y + h, w, 1, "#8a90ad");
          for (j = 0; j < w; j += 2) { var ry = y + 1 + Math.round((j / w) * (h - 3)); R(x + j, ry, 2, 1, "#e9e6f4"); R(x + j, ry + 1, 2, 1, "#d2cfe6"); }
          if (i < 4) { n = Math.max(2, Math.floor(w / 9)); for (q = 0; q < n; q++) { var wx = x + Math.round((q + .5) * w / n) - 1; var wy = y + Math.max(2, Math.round(h * .3)); R(wx, wy, 3, Math.max(3, Math.round(h * .4)), "#4a3a6e"); R(wx, wy - 1, 3, 1, "#8a90ad"); R(wx + 1, wy + 1, 1, 1, "#7b6fb0"); } }
          if (i === 0) { for (j = 1; j < w - 2; j += 6) R(x + j, y + 1, 1, h - 2, "#d2cfe6"); }
        }
        var tx = o + Math.round(60 * sc), ty = o + Math.round(18 * sc);
        R(tx - 1, ty - S(14), 2, S(14), "#ffd84a"); R(tx - 2, ty - S(15), 4, 2, "#fff3a0"); R(tx - 1, ty - S(15) - 3, 1, 3, "#ffd84a"); R(tx, ty - S(15) - 3, 4, 2, "#e63946");
        var dw = Math.max(8, S(20)), dh = Math.max(10, S(26)), dx = o + Math.round(60 * sc) - dw / 2, dy = o + Math.round(140 * sc) - dh;
        R(dx - 1, dy - 2, dw + 2, dh + 2, "#ffd84a"); R(dx + 1, dy, dw - 2, dh, "#4a3a6e"); R(dx + 2, dy + 1, dw - 4, 1, "#6a5a9e"); R(dx + dw / 2 - 1, dy + dh - 3, 2, 3, "#ffd84a");
        var sy = o + Math.round(140 * sc);
        R(o + S(44), sy, S(32), 2, "#ececf3"); R(o + S(38), sy + 2, S(44), 2, "#dcdce6"); R(o + S(32), sy + 4, S(56), 1, "#cfcfdc");
      });
      outlineCv(k, INKC); k._sc = sc; k._door = { x: Math.round(60 * sc) + o, y: Math.round(140 * sc) + o }; return k;
    }
    function danceFrames() {
      var base = [
        "....hhhh....", "...hhhhhh...", "..hfhhhhhh..", "..hhssssh...", "..hseseh....", "...hssssh...", "....ssss....", "...llllll...",
        ".sslllllls..", "ss.cccccc.ss", "s..cccccc..s", "....ssss....", "...gggggg...", "..gGggGgggg.", "..ggGgggGgg.", ".gGggggGgggg",
        ".ggGggggggg.", "...ss..ss...", "...ss..ss...", "..sss..sss.."];
      var looks = [
        { h: "#1b1b24", s: "#e8b07a", f: "#ff4f8b", l: "#ff6a2f", c: "#8a5a2b", g: "#3fae4a", G: "#2a8236" },
        { h: "#3a2414", s: "#c98d5a", f: "#ffd84a", l: "#ff4f8b", c: "#ff4f8b", g: "#58c25a", G: "#2f8a3a" },
        { h: "#7a2d12", s: "#f0c49a", f: "#ff7a3a", l: "#ffd84a", c: "#2d9cdb", g: "#35a85a", G: "#237a3e" },
        { h: "#1b1b24", s: "#b97a4a", f: "#ffffff", l: "#b57bff", c: "#b57bff", g: "#4fbf4a", G: "#2b8a2e" },
        { h: "#d9a441", s: "#f4cfa6", f: "#e63946", l: "#ff4f8b", c: "#e63946", g: "#3fae4a", G: "#2a8236" },
        { h: "#2b1d14", s: "#a96a3c", f: "#ff4fd0", l: "#4da3ff", c: "#ffd84a", g: "#45b34a", G: "#2c8a35" }];
      function shift(row, d) { if (!d) return row; return d > 0 ? "." + row.slice(0, row.length - 1) : row.slice(1) + "."; }
      var frames = [];
      for (var f = 0; f < 2; f++) {
        var rows = base.map(function (r, j) {
          if (j >= 12 && j <= 16) return shift(r, ((j + f) % 2) ? 1 : -1);
          if (j === 8) return f ? ".s.llllll.s." : r;
          if (j === 9) return f ? "s..cccccc..s" : r;
          if (j === 10) return f ? "...cccccc..." : r;
          return r;
        });
        frames.push(rows);
      }
      return looks.map(function (L) { L.e = "#111"; return frames.map(function (rows) { return gridCv(rows, L); }); });
    }
    function mkMomo() {
      var rows = ["....wwwwww....", "...wwwwwwww...", "..wwwwwwwwww..", "..wwssssssww..", "..wkkskkskw...", "..wssssssssw..", "...wssrrssw...", "....wssssw....", "....bbbbbb....", "...bbbbbbbb...", "..sbbbbbbbbs..", "..sbbbbbbbbsc.", "..bbbbbbbbbbc.", "..bbBBBBBBbbc.", ".bbbbbbbbbbbc.", ".bbbbbbbbbbbc.", "bbbbbbbbbbbbc.", "bbbbbbbbbbbbc.", "..ssss.ssss.c.", "..kkkk.kkkk.c."];
      return gridCv(rows, { w: "#f4f4f8", s: "#e8b88a", k: "#2b1d14", r: "#c0392b", b: "#2f6fd0", B: "#1d4a9c", c: "#8a5a2b" });
    }
    function mkYoles() {
      return YPALS.map(function (P, vi) {
        return [0, 1].map(function (f) {
          var rows = YOLE.map(function (r, j) {
            if (j >= 8) { var rr = r; if (f) rr = (j % 2) ? "." + r.slice(0, 15) : r.slice(1) + "."; return rr; }
            return r;
          });
          if (vi === 3) rows = rows.map(function (r, j) { return j >= 1 && j <= 6 ? r.replace(/d/g, String.fromCharCode(112 + j)) : r; });
          return gridCv(rows, P);
        });
      });
    }
    function loadImg(key, src) {
      if (!src) return; var im = new Image();
      im.onload = function () {
        var th = Math.max(18, Math.min(30, Math.round(LH * .12))), w = Math.max(8, Math.round(im.naturalWidth * th / im.naturalHeight)), k = mkCv(w + 2, th + 2), x = k.getContext("2d");
        x.imageSmoothingEnabled = true; x.drawImage(im, 1, 1, w, th); outlineCv(k, INKC, 90); imgCv[key] = k;
      };
      im.src = src;
    }

    /* ----- pose des elements dynamiques ----- */
    function mk(kind, x, y, id) { return { kind: kind, x: x, y: y, tx: x, ty: y, st: "idle", t: 0, w: rnd(10, 80), dir: Math.random() < .5 ? -1 : 1, ph: 0, id: id, spin: 0, jump: 0 }; }
    function say(x, y, text) {
      var e = document.createElement("div"); e.className = "bubi"; e.textContent = text; e.style.left = x * PX + "px"; e.style.top = (y - 6) * PX + "px"; overlay.appendChild(e);
      setTimeout(function () { if (e.parentNode) e.remove(); }, 950);
    }
    function rip(x, y, r, m) { rips.push({ x: x, y: y, r: r, m: m }); }
    function splashFx(x, y, n) { rip(x, y, 1, 10); for (var i = 0; i < n; i++) drp.push({ x: x, y: y, vx: rnd(-.6, .6), vy: -rnd(.8, 1.8), l: 40, col: "#eaf8ff" }); }
    function petals(x, y, n, cols) { for (var i = 0; i < n; i++) pet.push({ x: x, y: y, vx: rnd(-.9, .9), vy: -rnd(.6, 1.6), l: rnd(40, 70), col: cols[i % cols.length], g: .05 }); }

    /* ----- construction ----- */
    function buildScene() {
      PX = innerWidth < 400 ? 2 : innerWidth < 600 ? 3 : 4;
      LW = Math.ceil(innerWidth / PX); LH = Math.ceil(innerHeight / PX);
      cv.width = LW; cv.height = LH; bg.width = LW; bg.height = LH; cx.imageSmoothingEnabled = false;
      HZ = Math.floor(LH * .3);
      IX = Math.round(LW / 2); IRX = Math.round(Math.min(LW * .47, LH * 1.15)); IRY = Math.round(Math.min(LH * .28, IRX * .62)); IY = Math.round(LH * .7);
      TH = Math.round(Math.max(40, Math.min(LH * .4, IRX * 1.05, 120))); TW = Math.round(120 * TH / 150); TBY = Math.round(IY - IRY * .3); TBX = IX;
      pond = { x: Math.round(IX - IRX * .52), y: Math.round(IY + IRY * .38), rx: Math.max(24, Math.round(IRX * .25)), ry: Math.max(12, Math.round(IRY * .31)) };
      var r = rng(31), i, j;
      c = bx; paintStatic(r); c = cx;
      spr.temple = mkTemple(TH);
      var ph = Math.round(Math.max(28, Math.min(LH * .22, 54)));
      spr.palm = [mkPalm(ph, -1), mkPalm(ph, 0), mkPalm(ph, 1)];
      spr.bush = mkBush(); spr.tiki = mkTiki(); spr.rocks = [mkRock(8, 5), mkRock(12, 7), mkRock(6, 4)];
      spr.dance = danceFrames(); spr.momo = mkMomo(); spr.yole = mkYoles(); spr.bench = gridCv(BENCH, BPAL); spr.crab = gridCv(CRAB, CPAL); spr.sail = gridCv(SAIL, SPAL);
      spr.duck = gridCv(G1, DPAL); spr.duck2 = gridCv(G1, DPAL2); spr.duckling = gridCv(DG, DPAL);
      ["kaplou", "dracula", "dave", "dove", "sage"].forEach(function (key) { imgCv[key] = null; loadImg(key, (A && A.imgs && A.imgs[key]) || ""); });
      /* palmiers */
      palms = [];
      [[-.46, -.52], [.46, -.52], [-.84, .08], [.84, .1], [-.7, .62], [.86, .52], [.2, .8]].forEach(function (p, n) {
        var x = IX + p[0] * IRX, y = IY + p[1] * IRY; if (dn(x, y) > .9) { x = IX + p[0] * IRX * .85; y = IY + p[1] * IRY * .85; }
        if (nearPond(x, y, 1.3)) return; palms.push({ x: x, y: y, shake: 0, ph: n * 1.7 });
      });
      decor = [];
      var rr = rng(77), k, n2 = 0;
      for (k = 0; k < 400 && n2 < 9; k++) { var bx2 = IX + (rr() * 2 - 1) * IRX * .8, by2 = IY + (rr() * 2 - 1) * IRY * .8; if (dn(bx2, by2) > .76 || nearPond(bx2, by2, 1.5) || inPlaza(bx2, by2) || onPath(bx2, by2) || by2 < TBY + 3) continue; decor.push({ t: "bush", x: bx2, y: by2 }); n2++; }
      n2 = 0; for (k = 0; k < 400 && n2 < 6; k++) { var rx2 = IX + (rr() * 2 - 1) * IRX * .92, ry2 = IY + (rr() * 2 - 1) * IRY * .92, d2 = dn(rx2, ry2); if (d2 < .78 || d2 > .94 || nearPond(rx2, ry2, 1.3)) continue; decor.push({ t: "rock", x: rx2, y: ry2, v: n2 % 3 }); n2++; }
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q) { decor.push({ t: "tiki", x: IX + q[0] * TW * .6, y: TBY + 4 + (q[1] > 0 ? TH * .12 : -TH * .02), ph: rr() * 6 }); });
      pond.reeds = []; for (k = 0; k < 9; k++) { var ea = rr() * 6.28, ex = pond.x + Math.cos(ea) * pond.rx * 1.12, ey = pond.y + Math.sin(ea) * pond.ry * 1.12; if (dn(ex, ey) > .86) continue; pond.reeds.push({ x: ex, y: ey, h: 5 + rr() * 5, p: rr() * 6 }); }
      /* marcheurs : danseuses hawaiennes + yoleyole + crabes + canards */
      walkers = [];
      for (i = 0; i < 6; i++) { var p = randWalk(), w = mk("dancer", p.x, p.y, i); w.look = i % 6; walkers.push(w); }
      for (i = 0; i < 4; i++) { var p2 = randWalk(), w2 = mk("yole", p2.x, p2.y, i); w2.look = i; w2.fl = 4 + rnd(0, 6); walkers.push(w2); }
      crabs = []; for (i = 0; i < 3; i++) { var a = rr() * 6.28, cx2 = IX + Math.cos(a) * IRX * .91, cy2 = IY + Math.sin(a) * IRY * .91; if (cy2 < IY - IRY * .2) cy2 = IY + Math.abs(Math.sin(a)) * IRY * .91; var cr = mk("crab", cx2, cy2, i); crabs.push(cr); }
      ducks = []; for (i = 0; i < 3; i++) { var aa = rnd(0, 6.28), mm = Math.sqrt(Math.random()) * .6, d = mk("duck", pond.x + Math.cos(aa) * pond.rx * mm, pond.y + Math.sin(aa) * pond.ry * mm, i); d.v = i === 2 ? 2 : 1; ducks.push(d); }
      for (i = 0; i < 2; i++) { var L = ducks[0], dk = mk("duckling", L.x - 8 - i * 5, L.y, 5 + i); dk.L = L; ducks.push(dk); }
      frog.x = pads[1] ? pads[1].x : pond.x; frog.y = pads[1] ? pads[1].y - 1 : pond.y;
      starPts = []; var rs = rng(93);
      for (i = 0; i < 90; i++) starPts.push({ x: Math.round(rs() * LW), y: Math.round(rs() * HZ * .92), s: rs() < .17 ? 2 : 1, p: rs() * 6.283 });
      clouds = []; for (i = 0; i < 5; i++) clouds.push({ x: r() * LW, y: 4 + r() * Math.max(8, HZ * .5), s: 1 + r() * .8, v: .04 + r() * .06 });
      gulls = []; for (i = 0; i < 3; i++) gulls.push({ x: r() * LW, y: 6 + r() * (HZ * .7), v: .25 + r() * .25, ph: r() * 6 });
      bfl = []; for (i = 0; i < 4; i++) bfl.push({ x: IX + (r() - .5) * IRX, y: IY + (r() - .3) * IRY * .6, a: r() * 6.28, col: ["#ff7aa8", "#fff", "#7ab8ff", "#ffd84a"][i] });
      boat = { x: -20, y: HZ + 9, v: .08 };
      layoutDOM();
    }

    /* ----- decor statique (ciel, mer, ile, mare) ----- */
    function drawPond(X, Y, rx, ry, r) {
      var j, t, w, a, n, ex, ey, bands = ["#7fd0f2", "#5fc0ea", "#3fa7e0", "#2f8fc8", "#2a86bd"];
      for (j = -ry - 2; j <= ry + 2; j++) { w = Math.round(rx * Math.sqrt(Math.max(0, 1 - Math.pow(j / (ry + 2), 2)))); if (w > 0) R(X - w + Math.round(j / ry * 1), Y + j + 2, w * 2, 1, "rgba(20,50,20,.28)"); }
      for (a = 0; a < 6.283; a += .02) { n = 1 + (r() * .06 - .03); R(X + Math.cos(a) * rx * n, Y + Math.sin(a) * ry * n, 1, 1, INKC); }
      for (j = -ry; j <= ry; j++) {
        t = (j + ry) / (2 * ry); w = Math.round(rx * Math.sqrt(Math.max(0, 1 - Math.pow(j / ry, 2)))); if (w <= 0) continue;
        R(X - w, Y + j, w * 2, 1, bands[Math.min(4, Math.floor(t * 5))]);
        if (t > .25 && r() < .35 + t * .4) { var rw = Math.round(w * (.25 + t * .5)); R(X - Math.round(rw / 2) + Math.round((r() - .5) * w * .6), Y + j, rw, 1, r() < .5 ? "#a7e2f8" : "#eaf8ff"); }
      }
      R(X - rx * .6, Y - ry + 1, rx * 1.2, 1, "#bfe9fb");
      for (a = 0; a < 6.283; a += .03) { n = 1.02 + r() * .05; R(X + Math.cos(a) * rx * n, Y + Math.sin(a) * ry * n, 1, 1, r() < .6 ? "#e8d6a0" : "#d9c38a"); }
      pads = [];
      [[.5, .3], [-.55, .1], [.15, -.5], [-.25, .5], [.65, -.25]].forEach(function (p, i) {
        var px = Math.round(X + p[0] * rx), py = Math.round(Y + p[1] * ry);
        R(px - 3, py - 2, 7, 1, "#2f8a3a"); R(px - 4, py - 1, 9, 3, INKC); R(px - 3, py - 1, 7, 3, "#3fb04a"); R(px - 2, py + 2, 5, 1, "#2f8a3a"); R(px + 1, py - 1, 4, 1, "#3fa7e0"); R(px - 3, py - 1, 2, 1, "#6fd072");
        if (i % 2 === 0) { R(px - 1, py - 2, 3, 2, "#ff7aa8"); R(px, py - 2, 1, 1, "#fff"); }
        pads.push({ x: px, y: py });
      });
    }
    function paintStatic(r) {
      var x, y, i, d, a, col, bands = ["#7fcdf2", "#98d8f5", "#b2e2f8", "#cdecfa"];
      bands.forEach(function (s, k) { R(0, k * HZ / 4, LW, HZ / 4 + 1, s); });
      for (x = 0; x < LW; x += 3) { if (r() < .5) R(x, Math.floor(HZ * .25), 2, 1, "#a4dcf7"); if (r() < .4) R(x + 1, Math.floor(HZ * .5), 2, 1, "#bfe7fa"); }
      Ci(LW * .82, HZ * .4, 8, "#fff1a0"); Ci(LW * .82, HZ * .4, 6, "#ffe45c");
      /* mer : bandes de perspective */
      var seaCol = ["#8fdcf4", "#6fcdee", "#52bce6", "#3fa7e0", "#2f8fc8", "#2a86bd"];
      for (y = HZ; y < LH; y++) { var t = (y - HZ) / (LH - HZ), col2 = seaCol[Math.min(5, Math.floor(t * 6))]; R(0, y, LW, 1, col2); if ((y + Math.floor(t * 6)) % 3 === 0 && t > .05) for (x = (y * 7) % 9; x < LW; x += 9) R(x, y, 3, 1, seaCol[Math.min(5, Math.floor(t * 6) + 1)] || col2); }
      R(0, HZ, LW, 1, "#bfe9fb");
      /* ilots lointains */
      [[.12, 9, 12], [.27, 6, 8], [.9, 8, 11]].forEach(function (q) { var ix = LW * q[0]; for (var j = 0; j < q[1]; j++) { var w = Math.round(q[2] * Math.sqrt(1 - Math.pow(1 - j / q[1], 2)) ); R(ix - w, HZ - j, w * 2, 1, j > q[1] - 3 ? "#7ec27a" : "#6aa7b8"); } R(ix - q[2], HZ, q[2] * 2, 1, "#4f8fa6"); });
      /* l'ile : eaux peu profondes, sable, herbe */
      var x0 = Math.max(0, Math.floor(IX - IRX * 1.3)), x1 = Math.min(LW, Math.ceil(IX + IRX * 1.3)), y0 = Math.max(HZ, Math.floor(IY - IRY * 1.5)), y1 = Math.min(LH, Math.ceil(IY + IRY * 1.5)), thick = 4;
      for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
        d = dn(x, y);
        if (d < .78) col = "#5fb84a";
        else if (d < .84) col = (x + y) % 2 ? "#a9d26a" : "#8fcb5c";
        else if (d < .97) col = "#f0d98c";
        else if (d < 1) col = "#d9c38a";
        else if (d < 1.045) col = "#bfeaee";
        else if (d < 1.1) col = "#8fdcf0";
        else continue;
        R(x, y, 1, 1, col);
      }
      /* epaisseur du sable (effet ile qui flotte) */
      for (x = x0; x < x1; x++) { var yb = -1; for (y = y1 - 1; y > IY; y--) if (dn(x, y) < 1) { yb = y; break; } if (yb > 0) { for (var k = 1; k <= thick; k++) R(x, yb + k, 1, 1, k === thick ? "#7d6638" : (k > 2 ? "#a8915a" : "#c9b27a")); if (x % 4 === 0) R(x, yb + thick, 1, 2, "#7d6638"); } }
      /* texture : sable et herbe */
      for (i = 0; i < IRX * IRY * .06; i++) { x = IX + (r() * 2 - 1) * IRX, y = IY + (r() * 2 - 1) * IRY; d = dn(x, y); if (d > .84 && d < .97) R(x, y, 1, 1, r() < .5 ? "#e8d6a0" : "#c9b27a"); else if (d < .78) R(x, y, 1, 1, r() < .5 ? "#6fcb56" : "#4fa63e"); }
      /* dalles du temple */
      var pw = Math.round(TW * .62), phh = Math.round(TH * .13);
      for (y = -phh; y <= phh; y++) { var ww = Math.round(pw * Math.sqrt(Math.max(0, 1 - y * y / (phh * phh)))); for (x = -ww; x <= ww; x++) { var ck = ((x >> 2) + (y >> 1)) & 1; R(IX + x, TBY + 3 + y, 1, 1, y > phh - 2 || Math.abs(x) > ww - 2 ? "#a9a9b8" : (ck ? "#d8d8e4" : "#c8c8d6")); } }
      /* chemin de galets vers la plage */
      for (y = TBY + 6; y < IY + IRY * .86; y++) { var hw = 4 + (y - TBY - 6) * .07, mid = IX + Math.round(Math.sin(y / 7) * 2); if (dn(mid, y) > .95) continue; for (x = Math.floor(mid - hw); x <= mid + hw; x++) R(x, y, 1, 1, (x + y) % 5 === 0 ? "#cfb877" : "#ecd89a"); R(mid - hw - 1, y, 1, 1, r() < .6 ? "#b59a5a" : "#cfb877"); R(mid + hw + 1, y, 1, 1, r() < .6 ? "#b59a5a" : "#cfb877"); }
      /* touffes + fleurs */
      for (i = 0; i < IRX * IRY / 55; i++) { x = Math.round(IX + (r() * 2 - 1) * IRX), y = Math.round(IY + (r() * 2 - 1) * IRY); if (dn(x, y) > .76 || inPlaza(x, y) || onPath(x, y)) continue; R(x, y, 1, 2, "#3f8f33"); R(x + 2, y, 1, 2, "#3f8f33"); R(x + 1, y + 1, 1, 1, "#3f8f33"); }
      for (i = 0; i < IRX * IRY / 70; i++) { x = Math.round(IX + (r() * 2 - 1) * IRX), y = Math.round(IY + (r() * 2 - 1) * IRY); if (dn(x, y) > .74 || inPlaza(x, y) || onPath(x, y) || nearPond(x, y, 1.3)) continue; var fc = ["#ff5a5a", "#fff", "#ff9ad0", "#ffd84a", "#b57bff"][r() * 5 | 0];[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { R(x + q[0], y + q[1], 1, 1, fc); }); R(x, y, 1, 1, "#ffe45c"); }
      /* coquillages, etoiles de mer, bois flotte sur le sable */
      for (i = 0; i < 40; i++) {
        a = r() * 6.28; var m = .88 + r() * .08; x = Math.round(IX + Math.cos(a) * IRX * m * lim(a)); y = Math.round(IY + Math.sin(a) * IRY * m * lim(a)); d = dn(x, y); if (d < .85 || d > .97) continue;
        var kind = i % 4;
        if (kind === 0) { R(x, y, 3, 2, INKC); R(x + 1, y, 1, 1, "#ffb3c7"); R(x, y + 1, 3, 1, "#ff8fb0"); }
        else if (kind === 1) { R(x, y - 1, 1, 3, INKC); R(x - 1, y, 3, 1, INKC); R(x, y, 1, 1, "#ff8a3a"); }
        else if (kind === 2) { R(x, y, 4, 1, "#8a5a2b"); R(x + 1, y + 1, 3, 1, "#6b4423"); }
        else { R(x, y, 2, 2, "#fff"); R(x, y + 1, 2, 1, "#e0d8c8"); }
      }
      /* la mare aux canards miniature (memes graphismes) */
      drawPond(pond.x, pond.y, pond.rx, pond.ry, r);
      /* vagues statiques sur la mer */
      waves = []; for (i = 0; i < LW * (LH - HZ) / 160; i++) { x = r() * LW; y = HZ + 2 + r() * (LH - HZ - 3); if (dn(x, y) < 1.14) continue; waves.push({ x: x, y: y, w: 2 + (r() * 3 | 0), ph: r() * 6, br: r() < .5 }); }
    }

    function layoutDOM() {
      /* boutons transparents poses sur le temple et sur Mamie Momo + noms de la foule */
      var tw = spr.temple.width * PX, th = spr.temple.height * PX;
      btnT.style.left = (TBX * PX - tw / 2) + "px"; btnT.style.top = ((TBY + 6) * PX - th) + "px"; btnT.style.width = tw + "px"; btnT.style.height = th + "px";
      hint.style.left = (TBX * PX) + "px"; hint.style.top = Math.max(96, ((TBY + 6) * PX - th) - 4) + "px";
      var mx = Math.round(IX + IRX * .44), my = Math.round(IY + IRY * .36); spr.momoPos = { x: mx, y: my };
      var mw = spr.momo.width * PX + 10, mh = spr.momo.height * PX + 10;
      btnM.style.left = (mx * PX - mw / 2) + "px"; btnM.style.top = (my * PX - mh) + "px"; btnM.style.width = mw + "px"; btnM.style.height = mh + "px";
      layoutCrowd();
    }
    function layoutCrowd() {
      var names = ["KaplouTch", "Dracula", "Dave", "Dove", "Armalde", "canard", "canard", "canard", "canard"], keys = ["kaplou", "dracula", "dave", "dove", "sage", "d1", "d2", "d1", "d2"];
      var n = names.length, step = Math.min(24, Math.floor(LW * .9 / n)), x0 = IX - step * (n - 1) / 2, y = TBY + 6 + Math.round(TH * .2);
      crowdPos = []; tagsBox.innerHTML = ""; tagEls = [];
      for (var i = 0; i < n; i++) {
        crowdPos.push({ x: x0 + i * step, y: y + (i % 2) * 6, key: keys[i], ph: i * .9 });
        var tg = document.createElement("div"); tg.className = "tagi"; tg.textContent = names[i]; tg.style.left = (crowdPos[i].x * PX) + "px"; tg.style.top = (crowdPos[i].y * PX + 2) + "px"; tagsBox.appendChild(tg); tagEls.push(tg);
      }
      tagsBox.style.display = assembly ? "block" : "none";
    }

    /* ----- comportements ----- */
    function pickWalk(w) {
      var r = Math.random(), p;
      if (w.kind === "dancer") { if (r < .22) { w.st = "dance"; w.t = 0; return; } p = randWalk(); w.tx = p.x; w.ty = p.y; w.st = "go"; }
      else { if (r < .25) { w.st = "hop"; w.t = 0; return; } p = randWalk(); w.tx = p.x; w.ty = p.y; w.st = "go"; }
    }
    function updWalker(w, dt) {
      w.t += dt;
      if (w.spin > 0) w.spin -= dt; if (w.jump > 0) w.jump -= dt;
      if (w.st === "idle") { if (w.t > w.w) pickWalk(w); }
      else if (w.st === "go") {
        var dx = w.tx - w.x, dy = w.ty - w.y, m = Math.hypot(dx, dy), s = (w.kind === "dancer" ? .22 : .17) * dt;
        if (m < 1.5) { w.st = "idle"; w.t = 0; w.w = rnd(30, 140); }
        else { var nx = w.x + dx / m * s, ny = w.y + dy / m * s; if (walkable(nx, ny)) { w.x = nx; w.y = ny; } else { w.st = "idle"; w.t = 0; w.w = 20; } if (Math.abs(dx) > .3) w.dir = dx > 0 ? 1 : -1; w.ph += dt * .12; }
      } else if (w.t > 55) { w.st = "idle"; w.t = 0; w.w = rnd(30, 100); }
    }
    function pickDuck(d) {
      var sw = inPond(d.x, d.y), r = Math.random();
      if (d.kind === "duckling") { var L = d.L; d.tx = L.x - L.dir * 9 + rnd(-4, 4); d.ty = L.y + rnd(-2, 3); d.st = "go"; return; }
      if (r < .22) { d.st = "dive"; d.t = 0; SX.splash(); splashFx(d.x, d.y, 5); }
      else if (r < .38) { d.st = "flap"; d.t = 0; splashFx(d.x, d.y, 2); SX.flap(); }
      else { var a = rnd(0, 6.28), m = Math.sqrt(Math.random()) * .8; d.tx = pond.x + Math.cos(a) * pond.rx * m; d.ty = pond.y + Math.sin(a) * pond.ry * m; d.st = "go"; }
    }
    function updDuck(d, dt) {
      d.t += dt; var sw = true;
      if (d.st === "idle") { if (d.t > d.w) pickDuck(d); }
      else if (d.st === "go") {
        var dx = d.tx - d.x, dy = d.ty - d.y, m = Math.hypot(dx, dy), s = (d.kind === "duckling" ? .3 : .2) * dt;
        if (m < 1.5) { d.st = "idle"; d.t = 0; d.w = rnd(20, 130); } else { d.x += dx / m * s; d.y += dy / m * s; if (Math.abs(dx) > .3) d.dir = dx > 0 ? 1 : -1; if (Math.random() < .05 * dt) rip(d.x - d.dir * 5, d.y, 2, 9); }
      } else if (d.st === "dive") { if (d.t > 12 && d.t < 100 && Math.random() < .08 * dt) bub.push({ x: d.x + rnd(-3, 3), y: d.y, l: 40 }); if (d.t > 100) { splashFx(d.x, d.y, 6); SX.splash(); d.st = "idle"; d.t = 0; d.w = 40; } }
      else if (d.t > (d.st === "flap" ? 55 : 45)) { d.st = "idle"; d.t = 0; d.w = rnd(20, 80); }
      if (d.st === "flap" && Math.random() < .1 * dt) drp.push({ x: d.x + rnd(-5, 5), y: d.y, vx: rnd(-.5, .5), vy: -rnd(.6, 1.2), l: 30, col: "#eaf8ff" });
    }
    function updCrab(cb, dt) {
      cb.t += dt;
      if (cb.st === "idle") { if (cb.t > cb.w) { var a = Math.atan2((cb.y - IY) / IRY, (cb.x - IX) / IRX) + rnd(-.25, .25); cb.tx = IX + Math.cos(a) * IRX * .91; cb.ty = IY + Math.sin(a) * IRY * .91; if (cb.ty < IY - IRY * .1) cb.ty = cb.y; cb.st = "go"; cb.sp = .25; } }
      else { var dx = cb.tx - cb.x, dy = cb.ty - cb.y, m = Math.hypot(dx, dy), s = (cb.sp || .25) * dt; if (m < 1.2) { cb.st = "idle"; cb.t = 0; cb.w = rnd(30, 160); } else { cb.x += dx / m * s; cb.y += dy / m * s; cb.ph += dt * .3; } }
    }

    /* ----- dessin d'un element ----- */
    function drawWalker(w) {
      var fl = w.dir < 0, sp, x = w.x, y = w.y, oy = 0, k;
      if (w.kind === "dancer") {
        var f = Math.floor(T / 260 + w.id) % 2; if (w.spin > 0) { fl = Math.floor(w.spin / 4) % 2 === 0; f = Math.floor(w.spin / 3) % 2; }
        k = spr.dance[w.look][f]; shadow(x, y, 12); oy = (w.st === "go" ? Math.floor(w.ph) % 2 : f);
        if (w.spin > 0) oy += Math.round(Math.abs(Math.sin(w.spin * .25)) * 4);
        blit(k, x, y - oy, fl);
        /* petit hibiscus qui tourne autour d'elle quand elle danse */
        hit(x - k.width / 2, y - k.height - oy, k.width, k.height, function () { if (w.spin <= 0) { w.spin = 46; petals(x, y - 16, 12, ["#ff4f8b", "#ffd84a", "#ff7a3a", "#fff"]); say(x, y - k.height, "ALOHA !"); SX.aloha(); } });
      } else {
        var fr = Math.floor(T / 320 + w.id) % 2; k = spr.yole[w.look][fr]; var hv = Math.round(Math.sin(T / 420 + w.id * 1.3) * 2); if (w.jump > 0) hv -= Math.round(Math.sin((1 - w.jump / 30) * Math.PI) * 9);
        shadow(x, y, 14); blit(k, x, y - 4 + hv - (w.st === "hop" ? Math.round(Math.abs(Math.sin(w.t * .28)) * 5) : 0), fl);
        hit(x - k.width / 2, y - 4 + hv - k.height, k.width, k.height, function () { w.jump = 30; say(x, y - k.height - 4, "YOLE YOLE !"); SX.yole(.8 + w.id * .18); for (var i = 0; i < 5; i++) bub.push({ x: x + rnd(-6, 6), y: y - 8, l: 40 }); });
      }
    }
    function drawDuck(d) {
      var small = d.kind === "duckling", k = small ? spr.duckling : (d.v === 2 ? spr.duck2 : spr.duck), fl = d.dir < 0, W = k.width, H = k.height, wr = small ? 5 : 11;
      if (d.st === "dive" && d.t >= 6) { if (d.t < 50) { cx.save(); cx.beginPath(); cx.rect(0, 0, LW, d.y); cx.clip(); cx.drawImage(fl ? flipCv(k) : k, Math.round(d.x - W / 2), Math.round(d.y - wr - 1 + Math.max(0, (d.t - 8) * .35))); cx.restore(); } return; }
      var top = Math.round(d.y) - wr - 1 + Math.round(Math.sin(T / 500 + d.id) * .6), oy = top;
      cx.save(); cx.beginPath(); cx.rect(0, 0, LW, d.y); cx.clip(); cx.drawImage(fl ? flipCv(k) : k, Math.round(d.x - W / 2), top); cx.restore();
      if (d.st === "flap") { var f = Math.floor(d.t / 4) % 2, wx = Math.round(d.x) + (fl ? 3 : -4); if (f) { R(wx, oy - 1, 3, 6, INKC); R(wx + 1, oy, 1, 4, "#ffe27a"); } }
      R(d.x - W / 2, d.y, W, 1, "#d5f1fc"); R(d.x - W / 2 + 2, d.y + 1, W - 4, 1, "#4cb2e8");
      if (!small) hit(d.x - W / 2, d.y - H, W, H, function () { d.st = "flap"; d.t = 0; say(d.x, d.y - H, "COIN !"); SX.quack(rnd(.9, 1.15)); splashFx(d.x, d.y, 3); });
    }
    function drawTorch(o) {
      var k = spr.tiki, x = Math.round(o.x), y = Math.round(o.y); shadow(x, y, 8); blit(k, x, y);
      var f = Math.floor(T / 110 + o.ph) % 3, fy = y - k.height + 1;
      R(x - 2, fy - 5, 5, 5, INKC);
      R(x - 1, fy - 4 - (f === 1 ? 1 : 0), 3, 4, "#f58a1f"); R(x, fy - 5 - (f === 2 ? 1 : 0), 1, 4, "#ffe45c");
      if (assembly) { cx.globalAlpha = .13 + .05 * Math.sin(T / 150 + o.ph); Ci(x, fy - 3, 8, "#ffd84a"); cx.globalAlpha = 1; }
    }
    function drawBushDecor(o) {
      if (o.t === "bush") { shadow(o.x, o.y, 18); blit(spr.bush, o.x, o.y + 1); }
      else if (o.t === "rock") { blit(spr.rocks[o.v], o.x, o.y); }
      else drawTorch(o);
    }
    function hit(x, y, w, h, fn) { hits.push({ x0: x, y0: y, x1: x + w, y1: y + h, fn: fn }); }

    function drawPalm(p) {
      var sw = Math.sin(T / 900 + p.ph), fi = sw < -.35 ? 0 : (sw > .35 ? 2 : 1); if (p.shake > 0) { p.shake -= 1; fi = Math.floor(T / 70) % 2 ? 0 : 2; }
      var k = spr.palm[fi]; shadow(p.x + 3, p.y, 16); blit(k, p.x, p.y + 1);
      hit(p.x - k.width / 2, p.y - k.height, k.width, k.height, function () {
        p.shake = 26; SX.coco(); say(p.x, p.y - k.height, "TOC !");
        var top = spr.palm[1]._top; coco.push({ x: p.x + rnd(-6, 6), y: p.y - k.height + top.y + 3, gy: p.y + rnd(3, 9), vy: 0, b: 0, l: 260 });
        petals(p.x, p.y - k.height + 6, 5, ["#3fb04a", "#2f9a3f"]);
      });
    }
    function drawTemple() {
      var k = spr.temple, x = TBX, y = TBY + 6; shadow(x + 4, y, TW * .9);
      if (assembly) {
        cx.globalAlpha = .1 + .05 * Math.sin(T / 300); Ci(x, y - TH * .55, Math.round(TH * .62), "#fff3a0"); cx.globalAlpha = .1; Ci(x, y - TH * .55, Math.round(TH * .8), "#ffe98a"); cx.globalAlpha = 1;
      }
      blit(k, x, y);
      var tpx = x - k.width / 2 + Math.round(60 * k._sc) + 2, tpy = y - k.height + Math.round((18 - 14) * k._sc);
      if (assembly) for (var i = 0; i < 6; i++) { var sa = T / 700 + i * 1.05; if (Math.sin(sa * 3) > 0) { var sx = x + Math.cos(sa) * TW * .6, sy = y - TH * .5 + Math.sin(sa * 1.3) * TH * .4; R(sx, sy - 1, 1, 3, "#fff6b0"); R(sx - 1, sy, 3, 1, "#fff6b0"); } }
      /* drapeau qui flotte */
      var fo = Math.round(Math.sin(T / 200) * 1); R(tpx + 1, tpy - Math.round(15 * k._sc) - 2 + fo, 2, 1, "#ff6b6b");
    }
    function drawMomo() {
      var m = spr.momoPos, k = spr.momo; shadow(m.x, m.y, 14); blit(spr.bench, m.x + 1, m.y + 6); blit(k, m.x, m.y - 1 + (Math.floor(T / 800) % 2 ? 0 : 0));
      var q = Math.floor(T / 400) % 2; R(m.x + 2, m.y - k.height - 7 - q, 5, 6, INKC); R(m.x + 3, m.y - k.height - 6 - q, 3, 4, "#fffbe8"); R(m.x + 4, m.y - k.height - 6 - q, 1, 2, INKC); R(m.x + 4, m.y - k.height - 3 - q, 1, 1, INKC);
    }
    function drawCrowd() {
      var i, p, k;
      for (i = 0; i < crowdPos.length; i++) {
        p = crowdPos[i]; var bo = Math.round(Math.abs(Math.sin(T / 300 + p.ph)) * 2);
        if (p.key === "d1" || p.key === "d2") { k = p.key === "d1" ? spr.duck : spr.duck2; shadow(p.x, p.y, 12); blit(k, p.x, p.y - bo, i % 2 === 0); }
        else if (imgCv[p.key]) { k = imgCv[p.key]; shadow(p.x, p.y, Math.max(10, k.width * .6)); blit(k, p.x, p.y - bo); }
      }
    }
    function clouds_(dt) {
      clouds.forEach(function (k) { k.x += k.v * dt; if (k.x > LW + 25) k.x = -25; var s = k.s, x = k.x, y = k.y; R(x - 8 * s, y + 2, 16 * s, 2, "#dfeffa"); Ci(x, y, 4 * s, "#fff"); Ci(x + 5 * s, y + 1, 3 * s, "#fff"); Ci(x - 5 * s, y + 1, 3 * s, "#fff"); R(x - 8 * s, y + 1, 16 * s, 2, "#fff"); });
    }

    /* ----- boucle d'animation ----- */
    function loop(ts) {
      if (!alive) return;
      var dt = Math.min(3, (ts - last) / 16.67 || 1); last = ts; T = ts; c = cx; cx.drawImage(bg, 0, 0);
      var i, j, a, w;
      /* soleil qui pulse */
      cx.globalAlpha = .18 + .08 * Math.sin(T / 700); Ci(LW * .82, HZ * .4, 11, "#fff6b0"); cx.globalAlpha = 1;
      clouds_(dt);
      gulls.forEach(function (g) { g.x += g.v * dt; if (g.x > LW + 8) { g.x = -8; g.y = 6 + Math.random() * HZ * .7; } var f = Math.floor(T / 220 + g.ph) % 2, gy = Math.round(g.y + Math.sin(T / 600 + g.ph) * 2); if (f) { R(g.x - 3, gy, 2, 1, "#fff"); R(g.x - 1, gy + 1, 2, 1, "#fff"); R(g.x + 1, gy, 2, 1, "#fff"); R(g.x - 3, gy - 1, 1, 1, INKC); R(g.x + 2, gy - 1, 1, 1, INKC); } else { R(g.x - 3, gy + 1, 2, 1, "#fff"); R(g.x - 1, gy, 2, 1, "#fff"); R(g.x + 1, gy + 1, 2, 1, "#fff"); R(g.x - 3, gy + 2, 1, 1, INKC); R(g.x + 2, gy + 2, 1, 1, INKC); } });
      /* vagues qui scintillent */
      for (i = 0; i < waves.length; i++) { w = waves[i]; var s = Math.sin(T / 520 + w.ph); if (s > -.1) R(w.x + Math.round(s * 2), w.y, w.w, 1, w.br ? "#eaf8ff" : "#a7e2f8"); }
      /* bateau a voile */
      boat.x += boat.v * dt; if (boat.x > LW + 20) boat.x = -20; blit(spr.sail, boat.x, boat.y + 3 + Math.round(Math.sin(T / 700)), false);
      /* poisson sauteur */
      fishT -= 16.67 * dt; if (fishT < 0) { fishT = rnd(4000, 8000); var fxp, fyp, tries = 0; do { fxp = rnd(8, LW - 8); fyp = rnd(HZ + 6, LH - 6); tries++; } while (dn(fxp, fyp) < 1.15 && tries < 40); fishes.push({ x: fxp, y: fyp, t: 0, dir: Math.random() < .5 ? -1 : 1 }); rip(fxp, fyp, 1, 9); SX.splash(); }
      fishes = fishes.filter(function (f) { f.t += dt; var p = f.t / 36; if (p >= 1) { splashFx(f.x + f.dir * 14, f.y, 4); SX.splash(); return false; } var fx2 = f.x + p * 14 * f.dir, fy2 = f.y - Math.sin(p * Math.PI) * 11; R(fx2 - 2, fy2, 4, 2, "#cfe0ea"); R(fx2 - 2, fy2 + 1, 4, 1, "#8fb0c4"); R(fx2 - f.dir * 3, fy2 - 1, 1, 3, "#e8893a"); R(fx2 + f.dir, fy2, 1, 1, INKC); return true; });
      /* ecume sur le rivage */
      var N = Math.round((IRX + IRY) * 2.2);
      for (i = 0; i < N; i++) { a = i / N * 6.283; var mo = 1.02 + .025 * Math.sin(T / 520 + a * 7); if (Math.sin(T / 520 + a * 7) > .15) R(IX + Math.cos(a) * IRX * lim(a) * mo, IY + Math.sin(a) * IRY * lim(a) * mo, 2, 1, "#fff"); }
      /* mare : etincelles, grenouille, remous */
      if (T > frog.n) { frog.n = T + rnd(5000, 11000); frog.p = T; SX.croak(); say(frog.x, frog.y - 3, "CROA"); }
      for (i = 0; i < 6; i++) if (((T / 350 + i * 3) | 0) % 5 === 0) R(pond.x + Math.cos(i * 1.7) * pond.rx * .6, pond.y + Math.sin(i * 2.3) * pond.ry * .6, 2, 1, "#fff");
      R(frog.x - 2, frog.y - 1, 5, 3, INKC); R(frog.x - 1, frog.y - 1, 3, 2, "#58c04a"); R(frog.x - 2, frog.y - 2, 1, 1, "#58c04a"); R(frog.x + 2, frog.y - 2, 1, 1, "#58c04a"); if (T - frog.p < 350) R(frog.x - 1, frog.y + 1, 3, 1, "#d9f2a0");
      rips = rips.filter(function (r) { r.r += .25 * dt; return r.r < r.m; });
      rips.forEach(function (r) { cx.globalAlpha = 1 - r.r / r.m; for (var a2 = 0; a2 < 6.28; a2 += 1 / Math.max(r.r, 2)) R(r.x + Math.cos(a2) * r.r, r.y + Math.sin(a2) * r.r * .45, 1, 1, "#eaf8ff"); }); cx.globalAlpha = 1;
      bub = bub.filter(function (b) { b.y -= .15 * dt; b.l -= dt; R(b.x, b.y, 1, 1, "#fff"); return b.l > 0; });
      /* mise a jour */
      walkers.forEach(function (q) { updWalker(q, dt); }); ducks.forEach(function (d) { updDuck(d, dt); }); crabs.forEach(function (q) { updCrab(q, dt); });
      /* elements tries en profondeur */
      items = []; hits = [];
      palms.forEach(function (p) { items.push({ y: p.y, f: function () { drawPalm(p); } }); });
      decor.forEach(function (o) { items.push({ y: o.y, f: function () { drawBushDecor(o); } }); });
      pond.reeds.forEach(function (o) { items.push({ y: o.y, f: function () { var s2 = Math.round(Math.sin(T / 700 + o.p)), x = Math.round(o.x), y = Math.round(o.y), h = Math.round(o.h); R(x, y - h / 2, 1, h / 2, "#3f8f33"); R(x - 2, y - h / 2 + 1, 1, h / 2, "#4aa64f"); R(x + s2, y - h, 1, h / 2 + 1, "#3f8f33"); R(x + s2, y - h - 3, 2, 4, "#5a3a22"); R(x + s2, y - h - 3, 1, 1, "#8a5a31"); } }); });
      items.push({ y: TBY + 6, f: drawTemple });
      items.push({ y: spr.momoPos.y, f: drawMomo });
      walkers.forEach(function (q) { items.push({ y: q.y, f: function () { drawWalker(q); } }); });
      crabs.forEach(function (q) { items.push({ y: q.y, f: function () { var f = Math.floor(q.ph) % 2; shadow(q.x, q.y, 8); blit(spr.crab, q.x, q.y - f); hit(q.x - 5, q.y - 9, 10, 9, function () { q.st = "go"; q.sp = 1.2; q.t = 0; var aa = Math.atan2((q.y - IY) / IRY, (q.x - IX) / IRX) + rnd(-.6, .6); q.tx = IX + Math.cos(aa) * IRX * .93; q.ty = Math.max(IY - IRY * .1, IY + Math.sin(aa) * IRY * .93); SX.crab(); say(q.x, q.y - 9, "clic clic"); }); } }); });
      ducks.forEach(function (d) { items.push({ y: d.y, f: function () { drawDuck(d); } }); });
      if (assembly) items.push({ y: TBY + 6 + TH * .2 + 4, f: drawCrowd });
      items.sort(function (p, q) { return p.y - q.y; }).forEach(function (it) { it.f(); });
      /* particules */
      drp = drp.filter(function (p) { p.vy += .1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; R(p.x, p.y, 1, 1, p.col || "#eaf8ff"); return p.l > 0; });
      pet = pet.filter(function (p) { p.vy += p.g * dt; p.x += p.vx * dt + Math.sin(T / 120 + p.l) * .15; p.y += p.vy * dt; p.l -= dt; R(p.x, p.y, 2, 1, p.col); R(p.x, p.y - 1, 1, 1, "#fff"); return p.l > 0; });
      coco = coco.filter(function (q) { q.vy += .12 * dt; q.y += q.vy * dt; if (q.y >= q.gy) { q.y = q.gy; if (q.b < 2) { q.vy = -q.vy * .45; q.b++; SX.coco(); } else q.vy = 0; } q.l -= dt; if (q.l < 40 && Math.floor(T / 80) % 2) return true; R(q.x - 2, q.y - 3, 4, 4, INKC); R(q.x - 1, q.y - 3, 2, 3, "#8a5a31"); R(q.x - 1, q.y - 3, 1, 1, "#c98d5a"); return q.l > 0; });
      bfl.forEach(function (b) { b.a += rnd(-.3, .3) * dt; b.x += Math.cos(b.a) * .35 * dt; b.y += Math.sin(b.a) * .25 * dt; if (dn(b.x, b.y) > .95 || b.y < HZ + 10) b.a += 3.14; var f = Math.floor(T / 120) % 2; R(b.x, b.y, 1, 2, INKC); R(b.x - 1, b.y - f, 1, 2, b.col); R(b.x + 1, b.y - f, 1, 2, b.col); });
      meteoPaint();
      rafId = requestAnimationFrame(loop);
    }

    /* ----- la meteo dessinee dans la scene -----
       Le ciel de l'ile est peint dans le canvas : la nuit et la brume le
       repeignent directement, sans voile par-dessus, et le soleil disparait. */
    function meteoPaint() {
      var m = window.YYMeteo, st = null, i, g2;
      try { st = m && m.state ? m.state() : null; } catch (e) { st = null; }
      if (!st || !st.nuit) return;
      var fog = !!st.brouillard;
      cx.globalCompositeOperation = "multiply";
      cx.fillStyle = fog ? "#39404a" : "#1a2440";
      cx.fillRect(0, 0, LW, LH);
      cx.globalCompositeOperation = "source-over";
      g2 = cx.createLinearGradient(0, 0, 0, HZ);
      if (fog) { g2.addColorStop(0, "#1a1f26"); g2.addColorStop(.7, "#22272e"); g2.addColorStop(1, "#2a3038"); }
      else { g2.addColorStop(0, "#04060e"); g2.addColorStop(.7, "#070c18"); g2.addColorStop(1, "#0a1120"); }
      cx.fillStyle = g2; cx.fillRect(0, 0, LW, HZ + 1);
      if (fog) return;
      for (i = 0; i < starPts.length; i++) {
        var p = starPts[i], a = .3 + .6 * Math.abs(Math.sin(T / (1400 + i * 37) + p.p));
        cx.globalAlpha = a; cx.fillStyle = "#fff"; cx.fillRect(p.x, p.y, p.s, p.s);
      }
      cx.globalAlpha = 1;
    }

    /* ----- interactions ----- */
    cv.addEventListener("pointerdown", function (e) {
      ac(); var rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) / PX, y = (e.clientY - rc.top) / PX, i, h;
      for (i = hits.length - 1; i >= 0; i--) { h = hits[i]; if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) { h.fn(); return; } }
      var inSea = dn(x, y) > 1.06 && y > HZ, inPd = inPond(x, y);
      if (inSea || inPd) { splashFx(x, y, 4); SX.splash(); if (inPd) ducks.filter(function (d) { return d.kind === "duck" && d.st !== "dive"; }).slice(0, 2).forEach(function (d) { d.tx = x; d.ty = y; d.st = "go"; }); }
      else if (y > HZ && dn(x, y) < 1.06) {
        SX.click(); for (i = 0; i < 6; i++) drp.push({ x: x, y: y, vx: rnd(-.6, .6), vy: -rnd(.4, 1.1), l: 22, col: "#e8d6a0" });
        if (walkable(x, y)) walkers.filter(function (q) { return q.st !== "spin"; }).sort(function (p, q) { return Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y); }).slice(0, 3).forEach(function (q) { q.tx = x; q.ty = y; q.st = "go"; });
      }
    });
    cv.addEventListener("pointermove", function (e) {
      var rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) / PX, y = (e.clientY - rc.top) / PX, over = false, i, h;
      for (i = hits.length - 1; i >= 0; i--) { h = hits[i]; if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) { over = true; break; } }
      if (over !== hoverHit) { hoverHit = over; cv.style.cursor = over ? "pointer" : "default"; }
    });
    function onResize() { if (!alive) return; buildScene(); }

    /* ----- DOM de superposition ----- */
    overlay = world; overlay.innerHTML = "";
    btnT = document.createElement("button"); btnT.className = "ic-hot"; btnT.setAttribute("aria-label", "Temple des assemblees mondiales"); overlay.appendChild(btnT);
    btnT.addEventListener("click", function () { ac(); SX.click(); openPop(); });
    btnM = document.createElement("button"); btnM.className = "ic-hot"; btnM.setAttribute("aria-label", "Parler a Mamie Momo"); overlay.appendChild(btnM);
    btnM.addEventListener("click", function () { ac(); SX.click(); momoTalk(); });
    hint = document.createElement("div"); hint.className = "temple-hint"; hint.textContent = "▼ horaires des assemblees"; overlay.appendChild(hint);
    tagsBox = document.createElement("div"); tagsBox.className = "tagsbox"; overlay.appendChild(tagsBox);
    window.addEventListener("resize", onResize);
    buildScene(); ready = true; rafId = requestAnimationFrame(loop);

    iscene = {
      setAssembly: function (on) { if (assembly === on) return; assembly = on; tagsBox.style.display = on ? "block" : "none"; hint.style.display = on ? "none" : "block"; },
      destroy: function () { window.removeEventListener("resize", onResize); cancelAnimationFrame(rafId); try { if (actx) actx.close(); } catch (e) {} }
    };
    if (A) { unsub = A.onChange(refresh); }
    refresh(); later(function lp() { refresh(); later(lp, 1000); }, 1000);
  }

  /* ---------- etat de l'assemblee sur l'ile ---------- */
  function refresh() {
    if (!A || !banner) return;
    var p = A.phase(), t = "";
    $("testchip").style.display = A.forcedState() ? "block" : "none";
    $("testchip").textContent = "mode test : " + ({ before: "avant", during: "pendant", after: "apres" })[A.forcedState()];
    banner.classList.toggle("live", p.state === "during");
    if (p.state === "storm") t = "🌧️ <b>ASSEMBLEE MONDIALE ANNULEE</b><br>La tempete ferme le port : les Yole Yole sont restes a la taverne d'Articleland.";
    else if (p.state === "during") t = "🏛️ <b>ASSEMBLEE MONDIALE EN COURS</b> — fin dans " + A.fmtRem(p.rem) + "<br>Tous les personnages sont dans le temple.";
    else if (p.state === "before") t = "⏳ L'assemblee de <b>" + A.hlabel(p.hour) + "</b> commence dans " + A.fmtRem(p.rem) + "<br>Les personnages attendent encore a la gare.";
    else if (p.state === "after") t = "🚪 L'assemblee de " + A.hlabel(p.hour) + " est terminee<br>Tout le monde est reparti vers la gare.";
    else t = "Prochaine assemblee mondiale : <b>" + A.hlabel(p.hour) + "</b> (dans " + A.fmtRem(p.rem) + ")";
    banner.innerHTML = t;
    if (iscene) iscene.setAssembly(p.state === "during");
    if (pop.classList.contains("show")) fillPop();
  }

  /* ---------- 3) popup du temple ---------- */
  function fillPop() {
    var p = A ? A.phase() : null, rows = "";
    (A ? A.HOURS : [10, 17, 22]).forEach(function (h) {
      var s = A ? A.statusOf(h) : "venir";
      rows += '<div class="row"><div><div class="h">' + (A ? A.hlabel(h) : h + "h00") + '</div><div class="d">duree : 15 minutes</div></div><div class="s ' + s + '">' + ({ cours: "EN COURS", venir: "a venir", finie: "terminee", annulee: "ANNULEE" })[s] + '</div></div>';
    });
    $("popRows").innerHTML = rows;
    $("popSub").textContent = p ? (p.state === "storm" ? "Assemblee annulee par la tempete" : (p.state === "during" ? "Assemblee en cours, fin dans " + A.fmtRem(p.rem) : (p.state === "before" ? "Debut dans " + A.fmtRem(p.rem) : (p.state === "after" ? "Assemblee terminee" : "Prochaine assemblee dans " + A.fmtRem(p.rem))))) : "";
    $("popTxt").innerHTML = "Les Yole Yole et les canards se reunissent ici pour diriger le monde. Pendant l'assemblee, <b>KaplouTch, Dracula, les canards, Dave, Dove et le vieux sage</b> sont tous dans le temple. 10 minutes avant et apres, on les trouve tous a la gare.";
  }
  function openPop() { fillPop(); pop.classList.add("show"); }
  $("popClose").addEventListener("click", function () { pop.classList.remove("show"); });
  pop.addEventListener("click", function (e) { if (e.target === pop) pop.classList.remove("show"); });

  /* ---------- Mamie Momo raconte ---------- */
  var STORY = [
    "Ah, te voila, petit. Moi, c'est Mamie Momo. Assieds-toi, je vais te parler des Yole Yole.",
    "Les Yole Yole sont un peuple tranquille et civilise. Ils sont les maitres du monde, qu'ils controlent conjointement avec les canards.",
    "Mais un jour, Critophe Colomb a debarque sur l'ile. Mon ex. Oui, oui, mon ex.",
    "Et que s'est-il mis a faire ? A draguer les Yole Yole ! Tous ! Sans exception, sous mes yeux !",
    "Ca m'a enervee. Alors je l'ai attrape par le col et je l'ai jete dans la mer, ce navigateur de pacotille. Plouf !",
    "Depuis, l'ile est tranquille. Et chaque jour a 10h, 17h et 22h, la grande assemblee se tient dans le temple blanc, la-bas. Clique sur le batiment pour voir les horaires."
  ];
  var storyI = 0, storyOpen = false, typeTm = 0, typing = false, full = "";
  function typeOut(text) {
    clearTimeout(typeTm); full = text; typing = true; var i = 0; dlgTx.textContent = "";
    (function tick() { if (!alive) return; i++; dlgTx.textContent = text.slice(0, i); if (i >= text.length) { typing = false; return; }
      var c = text.charAt(i - 1); typeTm = setTimeout(tick, 16 + Math.random() * 20 + (c === "," ? 80 : 0) + (c === "." || c === "!" || c === "?" ? 180 : 0)); })();
  }
  var SW = [
    "Oh ! Mais c'est une epee, ca ? Du travail de forgeron, petit ! Elle est belle.",
    "Justement : Critophe Colomb est revenu. Je l'ai vu roder sur la plage, avec son chapeau ridicule. Il pretend toujours avoir decouvert l'ile.",
    "Tu veux le defier ? Pare quand il leve l'epee, esquive quand il balaie, et ne tombe pas dans sa feinte des Indes."
  ];
  var SW_WON = [
    "Oh ! Tu as encore ton epee. Et on m'a dit que Critophe a plonge la tete la premiere dans la mer. Plouf !",
    "Il est revenu a la nage, evidemment. Il revient toujours. Tu veux le battre encore une fois ?"
  ];
  var CUR = STORY, dlgFight = $("dlgFight");
  function swordOK() { try { return !!(window.__yyDuel && window.__yyDuel.hasSword()); } catch (e) { return false; } }
  function showStory() { var last = storyI >= CUR.length - 1; dlgGo.textContent = last ? "fermer ✕" : "suite ▸"; dlgFight.style.display = (last && swordOK()) ? "" : "none"; typeOut(CUR[storyI]); }
  function momoTalk() {
    if (storyOpen) return; storyOpen = true; storyI = 0; CUR = STORY;
    if (swordOK()) CUR = STORY.concat(window.__yyDuel.colombBeaten() ? SW_WON : SW);
    dlg.classList.add("show"); showStory();
  }
  dlgFight.addEventListener("click", function () { dlg.classList.remove("show"); storyOpen = false; dlgFight.style.display = "none"; if (window.__yyDuel) window.__yyDuel.open("colomb"); });
  dlgGo.addEventListener("click", function () {
    if (typing) { clearTimeout(typeTm); typing = false; dlgTx.textContent = full; return; }
    if (storyI >= CUR.length - 1) { dlg.classList.remove("show"); storyOpen = false; return; }
    storyI++; showStory();
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg && typing) { clearTimeout(typeTm); typing = false; dlgTx.textContent = full; } });
};
