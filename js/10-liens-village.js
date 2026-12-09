/* ==========================================================================
   ★★★  SECTION A MODIFIER : LES LIENS DU VILLAGE  ★★★
   ========================================================================== */
var TITLE = "Articleland";
var KAPLOUTCH_CHANCE = 0.5;
var KAPLOUTCH_TEXT = "здравствуйте, я Каплуч, и я ...";
var JOSER_CHANCE = 1 / 3;   /* chance de croiser Joser (le cailloux) dans Articleland */

var BUILDINGS = [
  { name: "Maison",            type: "house",    url: "#maison", action: "maison", newTab: false },
  { name: "Chateau",           type: "castle",   url: "#styliste", action: "styliste", newTab: false },
  { name: "Sex shop de Dave",  type: "shop",     url: "#dave", action: "dave", newTab: false, color: "#d63384" },
  { name: "Eglise",            type: "church",   url: "https://example.com/4", newTab: false },
  { name: "Moulin",            type: "windmill", url: "https://example.com/5", newTab: false },
  { name: "Grange",            type: "barn",     url: "https://example.com/6", newTab: false },
  { name: "Taverne",           type: "inn",      url: "#taverne", action: "taverne", newTab: false },
  { name: "Forge",             type: "forge",    url: "#forge", action: "forge", newTab: false },
  { name: "Fabrique de cookies", type: "factory", url: "#cookie", action: "cookie", newTab: false },
  { name: "Gare",              type: "station",  url: "#gare", action: "gare", newTab: false }
];
/* ★★★  FIN DE LA SECTION A MODIFIER  ★★★ ================================== */

(function () {
  "use strict";
  var artlHost = document.createElement("div"); artlHost.id = "articleland-host"; document.body.appendChild(artlHost);
  var root = artlHost.attachShadow ? artlHost.attachShadow({ mode: "open" }) : artlHost;
  root.appendChild(document.getElementById("artlTpl").content.cloneNode(true));
  var $ = function (id) { return root.getElementById ? root.getElementById(id) : root.querySelector("#" + id); };
  $("kapImg").src = window.__KAPLOU_B64;
  (function () { var t = $("titleText"); t.setAttribute("aria-label", TITLE); t.textContent = ""; TITLE.split("").forEach(function (ch, i) { var sp = document.createElement("span"); sp.className = "tl"; sp.setAttribute("aria-hidden", "true"); sp.style.setProperty("--i", i); sp.textContent = ch === " " ? "\u00a0" : ch; t.appendChild(sp); }); })();

  /* ================= Bruitages 8-bit (Web Audio) ================= */
  var actx = null;
  function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return actx; }
  function beep(f, ms, v, type, to) {
    var a = actx; if (!a || a.state !== "running") return; var t = a.currentTime;
    var o = a.createOscillator(), g = a.createGain(); o.type = type || "square";
    o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + ms / 1000);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v == null ? .07 : v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + ms / 1000 + .02);
  }
  function noise(ms, v, ff) {
    var a = actx; if (!a || a.state !== "running") return; var t = a.currentTime, n = Math.floor(a.sampleRate * ms / 1000);
    var b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(); s.buffer = b; var g = a.createGain(); g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000);
    var f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = ff || 1200; s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + ms / 1000 + .02);
  }
  function seq(notes, gap, dur, v, type) { notes.forEach(function (f, i) { setTimeout(function () { beep(f, dur, v, type); }, i * gap); }); }
  var SFX = {
    hover: function () { beep(1320, 30, .03); },
    door:  function () { noise(300, .09, 700); beep(160, 280, .05, "square", 80); setTimeout(function () { seq([523, 659, 784], 70, 90, .06); }, 120); },
    kaplou:function () { beep(880, 80, .06); setTimeout(function () { beep(1200, 80, .06); }, 80); setTimeout(function () { beep(1600, 140, .06, "square", 400); }, 160); },
    back:  function () { beep(660, 80, .07, "square", 440); setTimeout(function () { beep(330, 110, .07, "square", 220); }, 80); }
  };
  window.addEventListener("pointerdown", function () { var a = ac(); if (a && a.state === "suspended") a.resume(); });
  window.addEventListener("keydown", function () { var a = ac(); if (a && a.state === "suspended") a.resume(); });

  /*ART_START*/
  /* ================= Pixel art medieval (grille 40x40) ================= */
  var O = "#2b1d14", PL = "#ecdcb8", TM = "#5a3a22", ST = "#a9a9b0", ST2 = "#85858e", ST3 = "#c8c8cf", RD = "#b8452f", OR = "#cf7a30",
      SL = "#667080", WD = "#6b4423", WD2 = "#8a5a31", GL = "#8fc4e6", GD = "#ffd24a";
  function R(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }
  function B(x, y, w, h, c) { return R(x - 1, y - 1, w + 2, h + 2, O) + R(x, y, w, h, c); }
  function dk(h) { var n = parseInt(h.slice(1), 16), r = (n >> 16) * .76 | 0, g = (n >> 8 & 255) * .76 | 0, b = (n & 255) * .76 | 0; return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
  function roof(x, yb, w, c, d, rh, st) {
    var n = 0, s = "", i; while (w - 2 * n * st > 0) n++;
    for (i = 0; i < n; i++) s += R(x - 1 + i * st, yb - (i + 1) * rh - 1, w + 2 - 2 * i * st, rh + 1, O);
    for (i = 0; i < n; i++) s += R(x + i * st, yb - (i + 1) * rh, w - 2 * i * st, rh, c) + R(x + i * st, yb - i * rh - 1, w - 2 * i * st, 1, d);
    return s;
  }
  function tent(x, yb, w, c, rh, st) {
    var n = 0, s = "", i, cx; while (w - 2 * n * st > 0) n++;
    for (i = 0; i < n; i++) s += R(x - 1 + i * st, yb - (i + 1) * rh - 1, w + 2 - 2 * i * st, rh + 1, O);
    for (i = 0; i < n; i++) { var x0 = x + i * st, w0 = w - 2 * i * st;
      for (cx = x0; cx < x0 + w0; cx += 4) s += R(cx, yb - (i + 1) * rh, Math.min(4, x0 + w0 - cx), rh, (((cx - x) / 4 | 0) % 2) ? "#f6ecd2" : c); }
    return s;
  }
  function tim(x, y, w, h) {
    var s = B(x, y, w, h, PL) + R(x, y, w, 1, TM) + R(x, y + h - 1, w, 1, TM) + R(x, y + (h >> 1), w, 1, TM), k, i, hh = (h >> 1) - 1;
    for (k = 0; k <= w - 1; k += 7) { s += R(x + k, y, 1, h, TM);
      if (k + 7 <= w - 1) for (i = 0; i < Math.min(5, hh); i++) s += R((k / 7) % 2 ? x + k + 6 - i : x + k + 1 + i, y + 1 + i, 1, 1, TM); }
    return s + R(x + w - 1, y, 1, h, TM);
  }
  function win(x, y, g) { return B(x, y, 4, 5, g || GL) + R(x + 2, y, 1, 5, TM) + R(x, y + 2, 4, 1, TM) + R(x, y, 1, 1, "#d8eefb"); }
  function door(x, y, h) { return B(x, y, 5, h, WD) + R(x + 2, y, 1, h, "#4e3219") + R(x + 3, y + (h >> 1), 1, 1, GD); }
  function bricks(x, y, w, h, c) { var s = "", j, k; for (j = 2; j < h; j += 3) { s += R(x, y + j, w, 1, c); for (k = (j % 2 ? 2 : 5); k < w; k += 6) s += R(x + k, y + j - 2, 1, 2, c); } return s; }
  function line(x, y, dx, dy, n, c, t) { var s = "", i; for (i = 0; i < n; i++) s += R(x + dx * i, y + dy * i, t, t, c); return s; }
  function svg(ops) { return '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + ops + '</svg>'; }

  var ART = {
    factory: function (c) { c = c || "#c8864a"; var s = "", k, x, dx, dy, d2;
      s += B(7, 3, 5, 15, "#7a3a2a") + R(8, 6, 3, 2, "#fff8e8") + R(8, 10, 3, 2, "#fff8e8") + B(15, 6, 4, 12, "#7a3a2a") + R(16, 9, 2, 2, "#fff8e8");
      s += B(3, 16, 34, 22, c) + bricks(3, 16, 34, 22, "#a56a38");
      for (k = 0; k < 4; k++) { x = 3 + Math.round(k * 8.5); s += B(x, 11, 8, 6, SL) + R(x, 11, 8, 1, "#4d5666") + R(x + 5, 12, 3, 4, GL); }
      for (dy = -5; dy <= 5; dy++) for (dx = -5; dx <= 5; dx++) { d2 = dx * dx + dy * dy; if (d2 <= 30) s += R(20 + dx, 22 + dy, 1, 1, d2 > 22 ? O : d2 > 14 ? "#8a5524" : "#c98a3d"); }
      s += R(18, 20, 1, 1, "#3a1f10") + R(21, 19, 1, 1, "#3a1f10") + R(20, 23, 1, 1, "#3a1f10") + R(23, 22, 1, 1, "#3a1f10") + R(17, 24, 1, 1, "#3a1f10");
      s += win(6, 28) + win(30, 28) + door(14, 29, 9) + door(21, 29, 9) + R(3, 37, 34, 1, O) + R(5, 35, 3, 2, "#c98a3d") + R(11, 35, 3, 2, "#c98a3d") + R(27, 35, 3, 2, "#c98a3d");
      return svg(s); },
    house: function (c) { c = c || RD;
      return svg(B(28, 2, 5, 14, ST2) + R(29, 3, 1, 4, ST3) + roof(4, 23, 32, c, dk(c), 3, 3) + tim(7, 23, 26, 15) +
        win(10, 27) + win(26, 27) + R(9, 32, 6, 2, TM) + R(10, 31, 1, 1, "#e0566a") + R(12, 31, 1, 1, GD) + R(25, 32, 6, 2, TM) + R(26, 31, 1, 1, GD) + R(28, 31, 1, 1, "#e0566a") + door(17, 29, 9)); },
    castle: function (c) { c = c || "#b8322a"; var s = "", k;
      function tow(x) { return B(x, 12, 9, 26, ST) + bricks(x, 12, 9, 26, ST2) + roof(x - 1, 12, 11, SL, "#4d5666", 3, 2) + R(x + 4, 0, 1, 4, O) + R(x + 5, 0, 3, 2, c) + R(x + 4, 17, 1, 4, O); }
      s += B(9, 17, 22, 21, ST) + bricks(9, 17, 22, 21, ST2); for (k = 0; k < 5; k++) s += B(9 + k * 5, 14, 3, 3, ST);
      s += tow(3) + tow(28) + B(16, 27, 8, 11, "#2a1f16") + R(17, 26, 6, 1, "#2a1f16") + R(18, 28, 1, 10, "#6a6a72") + R(20, 28, 1, 10, "#6a6a72") + R(22, 28, 1, 10, "#6a6a72") + R(17, 31, 6, 1, "#6a6a72") + R(17, 35, 6, 1, "#6a6a72") +
        R(14, 20, 1, 4, O) + R(25, 20, 1, 4, O) + B(19, 20, 2, 4, O) + R(4, 24, 1, 4, O) + R(35, 24, 1, 4, O);
      return svg(s); },
    shop: function (c) { c = c || "#c43c2d";
      return svg(R(19, 0, 1, 6, O) + R(20, 0, 5, 3, c) + tent(3, 24, 34, c, 3, 3) + B(7, 24, 26, 14, "#3a2a1c") + B(4, 24, 3, 14, TM) + B(33, 24, 3, 14, TM) +
        B(7, 32, 26, 6, WD2) + R(7, 35, 26, 1, WD) + R(10, 29, 3, 3, "#d63a3a") + R(14, 29, 3, 3, "#d63a3a") + R(18, 30, 3, 2, "#e8c13a") + R(23, 29, 8, 3, "#3b6fb8") +
        R(12, 25, 1, 3, "#cfd2d8") + R(11, 27, 3, 1, WD2) + B(24, 25, 4, 3, "#c43c2d") + R(25, 26, 2, 1, GD)); },
    church: function (c) { c = c || SL;
      return svg(roof(4, 26, 32, c, dk(c), 3, 3) + B(14, 12, 12, 14, ST3) + bricks(14, 12, 12, 14, ST) + roof(13, 12, 14, c, dk(c), 3, 3) +
        R(19, 0, 2, 5, O) + R(18, 1, 4, 2, O) + R(19, 0, 2, 4, GD) + R(18, 1, 4, 1, GD) + B(18, 15, 4, 6, O) + B(18, 22, 4, 4, "#e06a4a") +
        B(6, 27, 28, 11, ST3) + bricks(6, 27, 28, 11, ST) + B(9, 29, 3, 6, "#7aa5e0") + B(28, 29, 3, 6, "#7aa5e0") + B(17, 30, 6, 8, WD) + R(18, 29, 4, 1, WD) + R(19, 30, 2, 8, "#4e3219") + R(21, 34, 1, 1, GD)); },
    windmill: function (c) { var s = "", i, y, x, w, q, dirs = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
      for (i = 0; i < 18; i++) { y = 20 + i; q = i / 6 | 0; x = 12 - q; w = 16 + 2 * q; s += R(x - 1, y, w + 2, 1, O); }
      for (i = 0; i < 18; i++) { y = 20 + i; q = i / 6 | 0; x = 12 - q; w = 16 + 2 * q; s += R(x, y, w, 1, i % 3 === 2 ? ST : ST3); if (i % 3 === 0 && i) s += R(x + 3 + (i % 2) * 5, y, 1, 2, ST); }
      s += roof(10, 21, 20, "#d9a84c", "#b0822e", 3, 3);
      s += '<g class="blades">'; dirs.forEach(function (d) { s += line(19 + d[0] * 2, 11 + d[1] * 2, d[0], d[1], 9, O, 4); });
      dirs.forEach(function (d) { s += line(20 + d[0] * 2, 12 + d[1] * 2, d[0], d[1], 9, "#efe6cf", 2); s += line(20 + d[0] * 2, 12 + d[1] * 2, d[0], d[1], 9, WD2, 1); }); s += '</g>';
      return svg(s + B(19, 11, 3, 3, WD) + B(17, 32, 6, 6, WD) + R(19, 33, 1, 5, "#4e3219") + B(19, 26, 3, 4, GL)); },
    barn: function (c) { c = c || "#8a3b2a"; var s = "", k;
      s += B(4, 22, 32, 16, c); for (k = 6; k < 36; k += 3) s += R(k, 22, 1, 16, dk(c));
      s += roof(2, 22, 36, "#7d5a3a", "#5e4129", 3, 4) + B(13, 26, 14, 12, WD2) + R(13, 26, 14, 1, "#f3e9d2") + R(13, 26, 1, 12, "#f3e9d2") + R(26, 26, 1, 12, "#f3e9d2") + R(19, 26, 2, 12, "#f3e9d2") +
        line(14, 27, 1, 1, 10, "#f3e9d2", 1) + line(25, 27, -1, 1, 10, "#f3e9d2", 1) + B(30, 33, 6, 5, "#e5c15d") + R(31, 35, 4, 1, "#c9a23d") + B(6, 33, 5, 5, "#e5c15d") + R(7, 35, 3, 1, "#c9a23d");
      return svg(s); },
    inn: function (c) { c = c || OR;
      return svg(B(29, 2, 5, 11, ST2) + R(30, 3, 1, 4, ST3) + roof(2, 16, 36, c, dk(c), 3, 4) + tim(3, 16, 34, 11) + R(2, 26, 36, 2, O) + R(2, 26, 36, 1, TM) +
        tim(6, 28, 28, 10) + win(7, 19, GD) + win(18, 19, GD) + win(29, 19, GD) + win(9, 31, GD) + win(27, 31, GD) + door(17, 30, 8) +
        R(34, 23, 5, 1, O) + R(38, 24, 1, 2, O) + B(36, 26, 3, 4, "#e0a02a") + R(37, 27, 1, 2, "#fff")); },
    forge: function (c) { c = c || SL;
      return svg(B(26, 5, 6, 20, ST2) + bricks(26, 5, 6, 20, ST) + R(27, 1, 3, 3, "#e2e2e6") + R(29, 0, 3, 2, "#ececf0") + roof(4, 24, 32, c, dk(c), 3, 4) + B(6, 24, 28, 14, ST2) + bricks(6, 24, 28, 14, ST) +
        B(10, 27, 12, 11, O) + R(11, 31, 10, 7, "#ff8a1f") + R(13, 33, 6, 5, GD) + R(9, 26, 14, 1, ST3) + B(25, 34, 7, 3, "#50505a") + R(26, 33, 5, 1, "#50505a") + B(25, 28, 4, 4, GL)); },
    station: function (c) { c = c || "#8a3b2a";
      var s = "";
      // quai
      s += B(2, 33, 36, 5, ST2) + bricks(2, 33, 36, 5, ST);
      // corps principal
      s += B(6, 18, 28, 15, "#d9c9a8") + R(6, 18, 28, 1, TM) + R(6, 32, 28, 1, TM);
      // toit
      s += roof(4, 18, 32, c, dk(c), 3, 4);
      // horloge
      s += B(18, 20, 6, 6, "#f3e9d2") + R(20, 22, 2, 2, O) + R(20, 21, 1, 3, O) + R(19, 22, 3, 1, O);
      // fenetres
      s += win(8, 24) + win(28, 24);
      // porte
      s += B(17, 26, 6, 7, WD) + R(19, 26, 1, 7, "#4e3219") + R(20, 29, 1, 1, GD);
      // cheminee
      s += B(24, 8, 4, 8, ST2) + R(25, 6, 3, 3, "#e2e2e6");
      // rails
      s += R(0, 36, 40, 1, "#50505a") + R(0, 38, 40, 1, "#50505a");
      var k; for (k = 2; k < 40; k += 5) s += R(k, 36, 1, 3, TM);
      // locomotive
      s += B(30, 30, 8, 4, "#c43c2d") + R(31, 29, 6, 2, "#a02a1f") + B(33, 26, 3, 4, ST2) + R(34, 25, 2, 2, "#e2e2e6") + R(31, 33, 1, 1, GD) + R(35, 33, 1, 1, GD);
      // panneau "GARE"
      s += B(9, 14, 22, 4, "#f3e9d2") + R(10, 15, 20, 2, "#a3241a");
      return svg(s); }
  };
  var FOUNTAIN = svg(B(2, 24, 36, 11, ST3) + R(4, 26, 32, 5, "#7fc4ea") + R(7, 27, 8, 1, "#cdeaf8") + R(22, 29, 9, 1, "#cdeaf8") + R(2, 32, 36, 3, ST) +
    B(17, 12, 6, 13, ST3) + B(10, 12, 20, 3, ST3) + R(12, 13, 16, 1, "#7fc4ea") + R(19, 3, 2, 9, "#bfe4f5") + R(16, 6, 1, 2, "#bfe4f5") + R(23, 7, 1, 2, "#bfe4f5") + R(18, 2, 4, 2, "#e8f6fc") + R(13, 18, 1, 6, "#bfe4f5") + R(26, 18, 1, 6, "#bfe4f5"));
  var TREE = '<svg viewBox="0 0 24 28" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + R(10, 20, 4, 8, O) + R(11, 20, 2, 7, TM) +
    B(6, 2, 12, 6, "#2f8a3a") + B(3, 7, 18, 8, "#2f8a3a") + B(5, 13, 14, 6, "#2a7a35") + R(8, 4, 4, 2, "#4aa64f") + R(5, 9, 4, 2, "#4aa64f") + R(13, 14, 5, 2, "#1f5f2a") + '</svg>';
  /*ART_END*/

  /* ================= Mise en page du village ================= */
  var world = $("world"), bg = $("bg"), titleEl = $("title"), fount = $("fountain"), kap = $("kap");
  var dyn = [], kapHost = (Math.random() < KAPLOUTCH_CHANCE && !(window.__YYASM && window.__YYASM.phase().state !== "none")) ? Math.floor(Math.random() * BUILDINGS.length) : -1;
  var joser = $("joser"), joserHost = -1, joserAsk = false, joserBub = false;
  function pickJoser() { joserBub = Math.random() < .5; joserHost = (Math.random() < JOSER_CHANCE && !(window.__YYASM && window.__YYASM.phase().state !== "none")) ? Math.floor(Math.random() * BUILDINGS.length) : -1; }
  pickJoser();
  (function () { var jb = joser.querySelector(".jbub"); if (jb) jb.addEventListener("click", function (e) { e.stopPropagation(); closeDlg(true); stopMusic(); if (window.__openCailloux) window.__openCailloux({ back: hideArticleland }); }); })();
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var DEFS = '<defs><pattern id="cob" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#cdbf9e"/>' +
    '<rect x="1" y="1" width="5" height="4" fill="#ddd2b8"/><rect x="7" y="1" width="4" height="4" fill="#d6caae"/><rect x="3" y="7" width="5" height="4" fill="#ddd2b8"/><rect x="9" y="7" width="3" height="4" fill="#d6caae"/></pattern></defs>';

  /* herbe pixel art : texture, touffes et fleurs */
  function grass(W, H, head) {
    var g = rng(55), s = '<defs><pattern id="grs" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#68bd4b"/>' +
      '<rect x="3" y="4" width="3" height="3" fill="#78cc58"/><rect x="15" y="2" width="3" height="3" fill="#5fb143"/><rect x="9" y="13" width="3" height="3" fill="#78cc58"/>' +
      '<rect x="19" y="17" width="3" height="3" fill="#5fb143"/><rect x="2" y="19" width="3" height="3" fill="#5fb143"/></pattern></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#grs)"/>', n = Math.round(W * H / 1500), i, x, y, c, cols = ["#ff5a5a", "#ffffff", "#ff9ad0", "#ffd84a"];
    for (i = 0; i < n; i++) { x = Math.round(g() * W / 3) * 3; y = Math.round((head + g() * (H - head)) / 3) * 3;
      s += '<rect x="' + x + '" y="' + y + '" width="3" height="6" fill="#3f8f33"/><rect x="' + (x + 6) + '" y="' + y + '" width="3" height="6" fill="#3f8f33"/><rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="3" height="3" fill="#3f8f33"/>'; }
    for (i = 0; i < n / 2; i++) { x = Math.round(g() * W / 3) * 3; y = Math.round((head + g() * (H - head)) / 3) * 3; c = cols[Math.floor(g() * 4)];
      s += '<rect x="' + (x + 3) + '" y="' + y + '" width="3" height="3" fill="' + c + '"/><rect x="' + x + '" y="' + (y + 3) + '" width="3" height="3" fill="' + c + '"/><rect x="' + (x + 6) + '" y="' + (y + 3) + '" width="3" height="3" fill="' + c + '"/><rect x="' + (x + 3) + '" y="' + (y + 6) + '" width="3" height="3" fill="' + c + '"/><rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="3" height="3" fill="#ffe45c"/>'; }
    return s;
  }
  /* ================= REFONTE : village en collines, panorama a defiler (comme le port et la foret) =================
     3 collines en terrasses. Chacune : un batiment au pied (vallee, ligne horizontale), un a mi-pente (terrasse) et un au sommet.
     Les lignes de sentiers relient le tout. Ciel, collines lointaines et nuages defilent en parallaxe. */
  var vsc = $("vscroll"), vw = $("vworld"), parFar = $("parFar"), parMid = $("parMid"), vhint = $("vhint"), vclouds = $("vclouds");
  var pedroHi = false, gareEl = null, cookieEl = null, VL = { W: 0, H: 0, S: 0, yF: 0 }, vdrag = null, vNoClick = false;
  /* emplacements (x en unites de S) : F = vallee, M = terrasse, B = sommet. t = type prefere. */
  var SLOTS = [
    { x: .95, l: "F", t: "station" }, { x: 2.0, l: "M", t: "house" }, { x: 2.95, l: "B", t: "windmill" },
    { x: 4.3, l: "F", t: "inn" }, { x: 5.3, l: "M", t: "forge" }, { x: 6.4, l: "B", t: "church" },
    { x: 8.35, l: "F", t: "shop" }, { x: 9.6, l: "M", t: "barn" }, { x: 10.95, l: "B", t: "castle" }
  ];
  var HILLS = [
    [[.1, "F"], [1.6, "M"], [2.4, "M"], [2.75, "B"], [3.25, "B"], [4.8, "F"]],
    [[3.7, "F"], [4.9, "M"], [5.75, "M"], [6.05, "B"], [6.9, "B"], [8.4, "F"]],
    [[7.5, "F"], [8.9, "M"], [10.0, "M"], [10.3, "B"], [11.7, "B"], [13.1, "F"]]
  ];
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function vclamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* classe chaque batiment dans un emplacement (selon son type, sinon dans l'ordre) */
  function assignSlots() {
    var used = {}, out = [], i, j, extra = 0;
    for (i = 0; i < SLOTS.length; i++) { out[i] = -1; for (j = 0; j < BUILDINGS.length; j++) if (!used[j] && BUILDINGS[j].type === SLOTS[i].t) { out[i] = j; used[j] = 1; break; } }
    for (i = 0; i < SLOTS.length; i++) if (out[i] < 0) for (j = 0; j < BUILDINGS.length; j++) if (!used[j]) { out[i] = j; used[j] = 1; break; }
    var rest = []; for (j = 0; j < BUILDINGS.length; j++) if (!used[j]) rest.push(j);
    return { map: out, rest: rest };
  }

  function ridge(cv, LW, LH, base, amp, col, top, seed, trees, tcol) {
    var ctx = cv.getContext("2d"), g = rng(seed), x, y, h, ph = g() * 6, ph2 = g() * 6, i, tx, th;
    cc = ctx; ctx.clearRect(0, 0, LW, LH);
    var hs = [];
    for (x = 0; x < LW; x++) { h = base + amp * (Math.sin(x / 38 + ph) * .55 + Math.sin(x / 15 + ph2) * .25 + Math.sin(x / 91 + ph * 2) * .6); hs[x] = Math.round(h); }
    if (trees) for (i = 0; i < LW / 5; i++) { tx = Math.floor(g() * LW); th = 3 + Math.floor(g() * 5); for (x = tx - 1; x <= tx + 1; x++) if (x >= 0 && x < LW) hs[x] = Math.min(hs[x], Math.round(base + amp * (Math.sin(tx / 38 + ph) * .55 + Math.sin(tx / 15 + ph2) * .25 + Math.sin(tx / 91 + ph * 2) * .6)) - th + (x === tx ? 0 : 2)); }
    for (x = 0; x < LW; x++) { y = hs[x]; Q(x, y, 1, LH - y, col); Q(x, y, 1, 1, top); }
  }

  function lay() {
    var keep = vsc.scrollWidth > vsc.clientWidth ? vsc.scrollLeft / (vsc.scrollWidth - vsc.clientWidth) : 0;
    dyn.forEach(function (e) { e.remove(); }); dyn = []; kap.classList.remove("on"); joser.classList.remove("on");
    var W = innerWidth, H = innerHeight, N = BUILDINGS.length, i, k;
    var S = Math.max(112, Math.round(Math.min(H * .25, W * .55, 235)));
    var yF = Math.round(H * .855), yM = Math.round(H * .66), yB = Math.round(H * .49), band = H - yF;
    var LV = { F: yF, M: yM, B: yB }, SC = { F: 1, M: .8, B: .68 };
    var asg = assignSlots(), nRest = asg.rest.length;
    var xEndHills = 13.1 * S, pondX = (14.0 + nRest * 1.3) * S, signX = (15.3 + nRest * 1.3) * S, Wpx = Math.max(Math.round(signX + S * .9), W + 600);
    var Wtot = Wpx + hipW(S); VL = { W: Wpx, H: H, S: S, yF: yF };
    vw.style.width = Wpx + "px"; vw.style.height = H + "px";
    /* relief */
    var hp = HILLS.map(function (h) { return h.map(function (p) { return [p[0] * S, LV[p[1]]]; }); });
    function T(x) {
      var best = yF;
      hp.forEach(function (pts) {
        var n = pts.length, j, a, b, y;
        if (x <= pts[0][0] || x >= pts[n - 1][0]) return;
        for (j = 1; j < n; j++) if (x <= pts[j][0]) { a = pts[j - 1]; b = pts[j]; y = a[1] + (b[1] - a[1]) * smooth((x - a[0]) / (b[0] - a[0])); if (y < best) best = y; return; }
      });
      return best;
    }
    /* batiments */
    var B = [], vz = [];
    SLOTS.forEach(function (sl, n) {
      var bi = asg.map[n]; if (bi < 0) return; var bd = BUILDINGS[bi], sc = SC[sl.l] * (bd.type === "castle" ? 1.14 : 1), Si = Math.round(S * sc);
      B.push({ i: bi, d: bd, x: Math.round(sl.x * S), fy: LV[sl.l], S: Si, l: sl.l, n: n });
    });
    asg.rest.forEach(function (bi, r) { B.push({ i: bi, d: BUILDINGS[bi], x: Math.round((14.0 + r * 1.3) * S), fy: yF, S: S, l: "F", n: 20 + r }); });
    /* ---- sol : collines, vallee, route, places, mare ---- */
    pond = null;
    var ry = Math.max(12, Math.min(band * .27, S * .3)), prx = Math.round(ry * 2.5 / PX) * PX; ry = Math.round(ry / PX) * PX;
    var PL = { x: Math.round(6.35 * S), y: Math.round(yF + band * .36), rx: Math.round(S * .95), ry: Math.max(12, Math.round(band * .24)) };
    var rdY0 = Math.round(yF + band * .2), rdY1 = Math.round(yF + band * .52);
    if (Wpx > pondX + prx + 10) { var py = Math.round((yF + band * .52) / PX) * PX, px = Math.round(pondX / PX) * PX; pond = { x: px, y: py, rx: prx, ry: ry, lx: px / PX, ly: py / PX, lrx: prx / PX, lry: ry / PX }; }
    paintWorld(bg, Wpx, H, T, B, yF, band, rdY0, rdY1, xEndHills, PL, S, pond, LV);
    layLife(Wpx, H);
    cloudsV = []; (function () { var g = rng(33), LW = Math.ceil(Wpx / PX), LH = Math.ceil(H / PX); fliesV = []; for (var f = 0; f < Math.min(16, Math.round(Wpx / 220)); f++) fliesV.push({ x: g() * LW, y: LH * (.3 + g() * .6), a: g() * 6.28, c: ["#ff7aa8", "#ffffff", "#7ab8ff", "#ffd84a"][f % 4], p: g() * 6 }); })();
    /* panneau de la mare */
    if (pond) { var ps = document.createElement("div"); ps.className = "psign"; ps.style.left = Math.round(pond.x - pond.rx * .55) + "px"; ps.style.top = Math.round(pond.y - pond.ry - 44) + "px"; ps.style.zIndex = 10 + Math.round(pond.y); ps.innerHTML = '<div class="sign">Mare aux canards</div><div class="stick"></div>'; vw.appendChild(ps); dyn.push(ps); }
    /* panneau vers l'hippodrome */
    (function () {
      var hs = document.createElement("button"); hs.className = "hsign"; hs.setAttribute("aria-label", "Aller a l'hippodrome"); hs.style.left = Math.round(signX) + "px"; hs.style.top = Math.round(yF + band * .58) + "px"; hs.style.zIndex = 10 + Math.round(yF + band * .58);
      hs.innerHTML = '<div class="sign">Hippodrome ➜</div><div class="stick"></div>'; hs.addEventListener("click", function () { SFX.hover(); walkTo("h"); }); vw.appendChild(hs); dyn.push(hs);
    })();
    /* titre + fontaine */
    titleEl.className = W < 560 ? "portrait" : ""; titleEl.style.top = Math.round(H * (W < 560 ? .1 : .13)) + "px";
    var fw = Math.round(S * .62), fxp = PL.x, fyp = PL.y + Math.round(PL.ry * .3);
    fount.style.width = fw + "px"; fount.style.left = fxp + "px"; fount.style.top = Math.round(fyp - fw * .375) + "px"; fount.style.zIndex = 10 + fyp; fount.innerHTML = FOUNTAIN;
    var fTop = Math.round(fyp - fw * .375);
    var sp = document.createElement("div"); sp.className = "spray"; sp.style.left = fxp + "px"; sp.style.top = Math.round(fTop - fw * .14) + "px"; sp.style.zIndex = 11 + fyp;
    for (k = 0; k < 9; k++) { var si = document.createElement("i"); si.style.setProperty("--dx", (k % 2 ? 1 : -1) * (6 + Math.random() * 22) + "px"); si.style.animationDelay = (k * .14) + "s"; sp.appendChild(si); }
    vw.appendChild(sp); dyn.push(sp);
    var fb = document.createElement("button"); fb.className = "fbtn"; fb.setAttribute("aria-label", "Fontaine"); fb.style.left = fxp + "px"; fb.style.top = Math.round(fTop - fw * .5 + fw * .55) + "px"; fb.style.width = fw + "px"; fb.style.height = Math.round(fw * .8) + "px"; fb.style.zIndex = 12 + fyp;
    fb.addEventListener("click", function () { beep(1500, 60, .05, "square"); setTimeout(function () { noise(260, .06, 1500); }, 120); fountainWish(this); });
    vw.appendChild(fb); dyn.push(fb);

    /* batiments cliquables */
    B.forEach(function (b) {
      var d = b.d, el = document.createElement("button"), z = 10 + b.fy;
      el.className = "bld vb"; el.style.left = b.x + "px"; el.style.top = Math.round(b.fy - b.S * .95) + "px"; el.style.width = b.S + "px"; el.style.zIndex = z;
      el.setAttribute("aria-label", d.name);
      el.innerHTML = '<div class="art">' + (ART[d.type] || ART.house)(d.color) + '</div><div class="sign">' + d.name + '</div>';
      el.addEventListener("mouseenter", function () { SFX.hover(); showTip(el.querySelector(".art"), quip(d.type)); }); el.addEventListener("mouseleave", hideTip); el.addEventListener("focus", function () { showTip(el.querySelector(".art"), quip(d.type)); }); el.addEventListener("blur", hideTip);
      el.addEventListener("click", function () {
        SFX.door(); hideTip(); el.classList.add("hop");
        setTimeout(function () { el.classList.remove("hop");
          if (d.action === "gare") { hideArticleland(); return; }
          if (d.action === "dave") { if (window.__openDave) window.__openDave(); return; }
          if (d.action === "taverne") { if (window.__openTaverne) window.__openTaverne(); return; }
          if (d.action === "forge") { if (window.__yyDuel) window.__yyDuel.open("smith"); return; }
          if (d.action === "cookie") { if (window.__openCookie) window.__openCookie(); return; }
          if (d.action === "maison") { if (window.__yyHome) window.__yyHome.open(); return; }
          if (d.action === "styliste") { if (window.__yyStylist) window.__yyStylist.open(); return; }
          if (!d.url || d.url === "#") return;
          if (d.newTab) window.open(d.url, "_blank", "noopener"); else location.href = d.url; }, 420);
      });
      vw.appendChild(el); dyn.push(el);
      var o = { house: [.26, .04], inn: [.29, .07], forge: [.22, .1], station: [.33, .62], factory: [.25, .1] }[d.type]; if (d.action === "gare") gareEl = el; if (d.action === "cookie") cookieEl = el;
      if (o) smoke(b.x + o[0] * b.S, b.fy - b.S * .95 - 6 + o[1] * b.S, z + 1);
      if (b.i === kapHost) {
        var kd = b.x < Wpx / 2 ? 1 : -1, kw = Math.round(b.S * .46), ki = $("kapImg"), kr = (ki && ki.naturalWidth) ? ki.naturalHeight / ki.naturalWidth : 1;
        kap.style.width = kw + "px"; kap.style.left = Math.round(b.x + kd * b.S * (b.l === "F" ? .56 : .3)) + "px"; kap.style.top = Math.round(b.fy + 4 - kw * kr * .5) + "px"; kap.style.zIndex = z + 1; kap.classList.add("on");
      }
      if (b.i === joserHost) {
        var jw = Math.max(26, Math.round(b.S * .3)), jd = (b.x < Wpx / 2 ? 1 : -1); if (b.i === kapHost) jd = -jd;
        joser.firstChild.src = window.__JOSER_IMG; joser.style.width = jw + "px"; joser.style.left = Math.round(vclamp(b.x + jd * b.S * (b.l === "F" ? .6 : .34), jw / 2 + 4, Wpx - jw / 2 - 4)) + "px"; joser.style.top = Math.round(b.fy + 6 - jw * .2) + "px"; joser.style.zIndex = z + 1; joser.classList.toggle("bub", joserBub); joser.classList.add("on");
      }
    });

    /* arbres et petites maisons decoratives, poses sur le relief */
    var r2 = rng(7), tries = 0, placed = 0, want = Math.round(Wpx / (S * .4)), tw0 = S * .3;
    function blocked(x, y, hw) {
      var bad = false;
      B.forEach(function (b) { if (Math.abs(x - b.x) < Math.max(b.S * .62, 95) + hw && y > b.fy - b.S * .95 - 4 && y < b.fy + b.S * .5) bad = true; });
      if (Math.abs(x - PL.x) < PL.rx + hw && y > yF - S * .3) bad = true;
      if (pond && Math.abs(x - pond.x) < pond.rx + hw + 10 && y > yF - 4) bad = true;
      if (x > signX - S * .5 && y > yF - S * .3 && y < H) { if (x < signX + S * .5) bad = true; }
      return bad;
    }
    var spots = [];
    while (placed < want && tries++ < 3000) {
      var x = 14 + r2() * (Wpx - 28), top = T(x), y, onHill = top < yF - 8, kind = r2();
      if (onHill) { var sl = Math.abs(T(x + 6) - T(x - 6)) / 12; if (sl > .8) continue; y = top + 6 + r2() * Math.min(40, (yF - top) * .35); }
      else { y = yF + r2() * band * .12 - 2; }
      var depth = vclamp((y - yB) / (yF - yB), 0, 1), sc = .62 + .38 * depth, tw = Math.round(tw0 * sc);
      if (blocked(x, y, tw * .5)) continue;
      var clash = false; spots.forEach(function (s) { if (Math.abs(s.x - x) < (s.w + tw) * .5 && Math.abs(s.y - y) < tw * .7) clash = true; }); if (clash) continue;
      spots.push({ x: x, y: y, w: tw });
      var t = document.createElement("div"); t.className = "deco"; t.style.left = Math.round(x) + "px"; t.style.top = Math.round(y) + "px"; t.style.width = tw + "px"; t.style.zIndex = 10 + Math.round(y) - 1;
      t.innerHTML = TREE; vw.appendChild(t); dyn.push(t); placed++;
    }
    var decoStyles = [function () { return ART.house("#a94a3a"); }, function () { return ART.house("#b8703a"); }, function () { return ART.house("#7a5a3a"); }, function () { return ART.inn("#c47a30"); }];
    [[.8, 0], [4.7, 1], [8.7, 2], [12.6, 3]].forEach(function (c) {
      var x = c[0] * S, top = T(x), y = top < yF - 8 ? top + Math.min(34, (yF - top) * .3) : yF + 4, w = Math.round(S * (top < yF - 8 ? .34 : .4));
      if (blocked(x, y, w * .5)) return;
      var d = document.createElement("div"); d.className = "deco"; d.style.left = Math.round(x) + "px"; d.style.top = Math.round(y) + "px"; d.style.width = w + "px"; d.style.zIndex = 10 + Math.round(y) - 1;
      d.innerHTML = decoStyles[c[1] % decoStyles.length](); vw.appendChild(d); dyn.push(d);
    });
    /* feu de camp dans la vallee */
    dyn.push(mkFire(vw, Math.round(2.55 * S), Math.round(yF + band * .1), Math.max(46, Math.round(S * .3))));

    /* decors lointains (parallaxe) */
    var pfW = Math.round(W + (Wtot - W) * .12 + 400), pmW = Math.round(W + (Wtot - W) * .32 + 400), ph = Math.round(H * .8);
    parFar.style.width = pfW + "px"; parFar.style.height = ph + "px"; parMid.style.width = pmW + "px"; parMid.style.height = ph + "px";
    parFar.width = Math.ceil(pfW / PX); parFar.height = Math.ceil(ph / PX); parMid.width = Math.ceil(pmW / PX); parMid.height = Math.ceil(ph / PX);
    ridge(parFar, parFar.width, parFar.height, Math.round(H * .3 / PX), Math.round(H * .06 / PX), "#a9dcb3", "#c4ecc9", 11, false);
    ridge(parMid, parMid.width, parMid.height, Math.round(H * .4 / PX), Math.round(H * .06 / PX), "#78bf86", "#92d49b", 23, true);
    vclouds.innerHTML = ""; (function () { var g = rng(8), c; for (var q = 0; q < 5; q++) { c = document.createElement("div"); c.className = "vcl"; c.style.cssText = "top:" + (5 + q * 6 + g() * 5) + "%;width:" + (90 + g() * 90) + "px;animation-duration:" + (90 + g() * 80) + "s;animation-delay:-" + (g() * 100) + "s"; c.innerHTML = '<svg viewBox="0 0 30 10" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + R(2, 4, 26, 5, "#fff") + R(6, 1, 10, 4, "#fff") + R(15, 2, 8, 3, "#fff") + R(3, 8, 24, 1, "#cfe6ff") + '</svg>'; vclouds.appendChild(c); } })();
    vhint.classList.remove("gone"); titleEl.classList.remove("gone");
    lay2(); vsc.scrollLeft = keep * Math.max(0, Wtot - W); onVScroll();
  }

  /* ---- dessin du terrain en basse resolution ---- */
  function paintWorld(cv, Wpx, H, T, B, yF, band, rdY0, rdY1, xEnd, PL, S, pd, LV) {
    var ctx = sizeCv(cv, Wpx, H), LW = cv.width, LH = cv.height, g = rng(55), x, y, i, c, fc = ["#ff5a5a", "#ffffff", "#ff9ad0", "#ffd84a"];
    cc = ctx; ctx.clearRect(0, 0, LW, LH);
    var vy = Math.round((yF - 4) / PX);
    /* collines */
    for (x = 0; x < LW; x++) {
      var xp = x * PX + PX / 2, ty = T(xp), y0 = Math.round(ty / PX); if (ty >= yF - 2) continue;
      var slope = Math.abs(T(xp + PX * 2) - T(xp - PX * 2)) / (4 * PX), cliff = slope > 1.9;
      Q(x, y0 - 1, 1, 1, "#2f7a30");
      if (cliff) {
        var wb = Math.round(LV.M / PX) + 4;
        Q(x, y0, 1, 2, "#c8c8cf");
        for (y = y0 + 2; y < vy + 2; y++) {
          if (y < wb) { var d = y - y0 - 2, mort = d % 3 === 2 || (x + ((d / 3 | 0) % 2 ? 3 : 0)) % 6 === 0; Q(x, y, 1, 1, mort ? "#85858e" : (d > 30 ? "#9a9aa3" : "#a9a9b0")); }
          else Q(x, y, 1, 1, y - wb < 3 ? "#3f8f33" : "#559f3d");
        }
      } else {
        Q(x, y0, 1, 2, "#8be06a");
        for (y = y0 + 2; y < vy + 2; y++) { var dd = y - y0; Q(x, y, 1, 1, dd < 7 ? "#6fc653" : (dd < 26 ? "#62b546" : "#559f3d")); }
      }
    }
    for (i = 0; i < LW * LH * .02; i++) { x = Math.floor(g() * LW); y = Math.floor(g() * (vy)); var ty2 = T(x * PX); if (y > ty2 / PX + 4 && Math.abs(T(x * PX + 8) - T(x * PX - 8)) < 14) { Q(x, y, 1, 2, "#3f8f33"); Q(x + 2, y, 1, 2, "#3f8f33"); Q(x + 1, y + 1, 1, 1, "#3f8f33"); } }
    for (i = 0; i < LW * LH / 520; i++) { x = Math.round(g() * LW); y = Math.round(g() * vy); c = fc[Math.floor(g() * 4)]; if (y > T(x * PX) / PX + 5 && Math.abs(T(x * PX + 8) - T(x * PX - 8)) < 14) { Q(x + 1, y, 1, 1, c); Q(x, y + 1, 1, 1, c); Q(x + 2, y + 1, 1, 1, c); Q(x + 1, y + 2, 1, 1, c); Q(x + 1, y + 1, 1, 1, "#fff3a6"); } }
    /* sentiers en lacets sur les collines */
    [[0, 1, 2], [3, 4, 5], [6, 7, 8]].forEach(function (h) {
      var bm = B.filter(function (b) { return b.n === SLOTS_IDX(h[1]); })[0]; if (!bm) return;
      var yM = LV.M, xs = bm.x - .58 * S, pts = [[xs, yF - 6]], n = 4, j, t, yy, xl, xr;
      for (j = 1; j <= n; j++) {
        t = j / n; yy = yF - 6 + (yM + 6 - (yF - 6)) * t;
        xl = 0; for (var sx = xs - 1.6 * S; sx < bm.x; sx += 4) { if (T(sx) + 10 <= yy) { xl = sx; break; } }
        xr = xs + (bm.x - xs) * t + .12 * S;
        pts.push([j === n ? bm.x - .1 * S : (j % 2 ? Math.max(xl + .12 * S, xs - .9 * S) : xr), yy]);
      }
      drawTrail(pts, g);
    });
    /* vallee : grass front */
    for (x = 0; x < LW; x++) {
      var vv = vy + Math.round(Math.sin(x / 40) * 1.2 + Math.sin(x / 13) * .6);
      Q(x, vv - 1, 1, 1, "#2f7a30"); Q(x, vv, 1, 2, "#86d870");
      for (y = vv + 2; y < LH; y++) Q(x, y, 1, 1, y < vv + 8 ? "#6fc653" : "#68bd4b");
    }
    var v0 = vy;
    for (i = 0; i < LW * (LH - v0) * .07; i++) Q(g() * LW, v0 + 3 + g() * (LH - v0 - 3), 1, 1, g() < .5 ? "#78cc58" : "#5fb143");
    for (i = 0; i < LW * (LH - v0) / 90; i++) { x = g() * LW; y = v0 + 4 + g() * (LH - v0 - 4); Q(x, y, 1, 2, "#3f8f33"); Q(x + 2, y, 1, 2, "#3f8f33"); Q(x + 1, y + 1, 1, 1, "#3f8f33"); }
    for (i = 0; i < LW * (LH - v0) / 150; i++) { x = Math.round(g() * LW); y = Math.round(v0 + 5 + g() * (LH - v0 - 5)); c = fc[Math.floor(g() * 4)]; Q(x + 1, y, 1, 1, c); Q(x, y + 1, 1, 1, c); Q(x + 2, y + 1, 1, 1, c); Q(x + 1, y + 2, 1, 1, c); Q(x + 1, y + 1, 1, 1, "#fff3a6"); }
    /* route pavee dans la vallee */
    var segs = pd ? [[0, (pd.x - pd.rx) / PX - 5], [(pd.x + pd.rx) / PX + 5, LW]] : [[0, LW]];
    pads_and_road(ctx, g, segs, rdY0 / PX, (rdY1 - rdY0) / PX, B, PL, yF, S);
    if (pd) paintPond(pd, g);
  }
  function SLOTS_IDX(n) { return n; }
  function drawTrail(pts, g) {
    var j, a, b, steps, s, x, y, w = 3;
    for (j = 1; j < pts.length; j++) {
      a = pts[j - 1]; b = pts[j]; steps = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / PX));
      for (s = 0; s <= steps; s++) { x = (a[0] + (b[0] - a[0]) * s / steps) / PX; y = (a[1] + (b[1] - a[1]) * s / steps) / PX; Q(x - w / 2 - 1, y - 2, w + 2, 5, "#9c8b6c"); }
    }
    for (j = 1; j < pts.length; j++) {
      a = pts[j - 1]; b = pts[j]; steps = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / PX));
      for (s = 0; s <= steps; s++) { x = (a[0] + (b[0] - a[0]) * s / steps) / PX; y = (a[1] + (b[1] - a[1]) * s / steps) / PX; Q(x - w / 2, y - 1, w, 3, (s % 3 === 0) ? "#ddd2b8" : "#cdbf9e"); }
    }
  }
  function pads_and_road(ctx, g, segs, ry0, rh, B, PL, yF, S) {
    var xx, yy, row;
    segs.forEach(function (sg) { Q(sg[0], ry0 - 1.5, sg[1] - sg[0], rh + 3, "#9c8b6c"); });
    B.forEach(function (b) { cobbleEll(b.x / PX, (b.fy - 1) / PX, b.S * .62 / PX, b.S * .15 / PX, g, false); });
    cobbleEll(PL.x / PX, PL.y / PX, PL.rx / PX + .5, PL.ry / PX + .5, g, false);
    segs.forEach(function (sg) {
      Q(sg[0], ry0, sg[1] - sg[0], rh, "#cdbf9e");
      ctx.save(); ctx.beginPath(); ctx.rect(Math.round(sg[0]), Math.round(ry0), Math.round(sg[1] - sg[0]), Math.round(rh)); ctx.clip();
      row = 0; for (yy = ry0; yy < ry0 + rh; yy += 3, row++) for (xx = sg[0] + (row % 2 ? 1 : -1); xx < sg[1]; xx += 3) if (g() > .08) { Q(xx, yy, 2, 2, g() < .5 ? "#ddd2b8" : "#d6caae"); Q(xx, yy + 2, 2, 1, "#bfb08f"); }
      ctx.restore();
    });
    B.forEach(function (b) { cobbleEll(b.x / PX, (b.fy - 1) / PX, b.S * .62 / PX, b.S * .15 / PX, g, true); });
    cobbleEll(PL.x / PX, PL.y / PX, PL.rx / PX - .5, PL.ry / PX - .5, g, true);
    var a; for (a = 0; a < 6.283; a += .03) { if (((a * PL.rx / PX / 3) | 0) % 2) continue; Q(PL.x / PX + Math.cos(a) * (PL.rx - 10) / PX, PL.y / PX + Math.sin(a) * (PL.ry - 6) / PX, 1, 1, "#b8a888"); }
  }

  /* ---- defilement : parallaxe, glisser a la souris, molette, titre ---- */
  function onVScroll() {
    var sl = vsc.scrollLeft; hideTip();
    parFar.style.transform = "translate3d(" + (-sl * .12) + "px,0,0)"; parMid.style.transform = "translate3d(" + (-sl * .32) + "px,0,0)"; vclouds.style.transform = "translate3d(" + (-sl * .06) + "px,0,0)";
    titleEl.classList.toggle("gone", sl > 60); vhint.classList.toggle("gone", sl > 40);
    if (!pedroHi && VL.S && artl.style.display === "block" && sl + innerWidth > VL.W + 9.4 * VL.S) { pedroHi = true; setTimeout(function () { neigh(); speak("Pedro", ["¡Buenos dias, amigo ! Bienvenue a l'hippodrome d'Articleland !", "Fais un tour a l'ecurie, ou defie mon bot sur le circuit. Mais attention : Eclair triche."], "pedro"); }, 250); }
  }
  vsc.addEventListener("scroll", onVScroll, { passive: true });
  vsc.addEventListener("wheel", function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { vsc.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  vsc.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button !== 0) return; vdrag = { x: e.clientX, l: vsc.scrollLeft, m: 0 }; });
  addEventListener("pointermove", function (e) { if (!vdrag) return; var dx = e.clientX - vdrag.x; vdrag.m = Math.max(vdrag.m, Math.abs(dx)); if (vdrag.m > 6) { vsc.classList.add("drag"); vsc.scrollLeft = vdrag.l - dx; hideTip(); } });
  addEventListener("pointerup", function () { if (vdrag) { vNoClick = vdrag.m > 6; vdrag = null; vsc.classList.remove("drag"); setTimeout(function () { vNoClick = false; }, 40); } });
  vsc.addEventListener("click", function (e) { if (vNoClick) { e.stopPropagation(); e.preventDefault(); } }, true);
  /* arrivee : on debarque directement a la gare, puis on continue vers la droite */
  function arriveAtGare() {
    if (!gareEl || artl.style.display !== "block" || curScene !== "v") return;
    pedroHi = false; vsc.scrollLeft = 0; onVScroll();
    beep(660, 150, .05, "square"); setTimeout(function () { beep(880, 420, .05, "square"); }, 190); setTimeout(function () { noise(300, .04, 900); }, 260);
    showTip(gareEl.querySelector(".art"), "Terminus ! Tout le monde descend. Bienvenue a Articleland !");
    setTimeout(hideTip, 4200);
  }
  function vAtEnd() { return false; } /* un seul panorama continu : plus de changement d'ecran */


  /* ================= Vie du village : canvas pixel art (style Marre aux Canards) ================= */
  var PX = 4, RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var pond = null, cc = null, LT = { on: false, raf: 0, last: 0, T: 0 };
  var fxC = $("fx"), skyC = $("sky"), sky2C = $("sky2");
  var fxx = fxC.getContext("2d"), skx = skyC.getContext("2d"), sk2x = sky2C.getContext("2d");
  var G1 = ["......ooo......", ".....oGGGgo....", ".....oGeGgobbo.", ".....oggggoooo.", "......owwwo....", "..oo.oyyyyyo...", ".owwooyyyyyyo..", "owwwyyyyyyyyyo.", "oyyyyYYyyyyyyo.", "oyyyYYYyyhhyyo.", ".oyyyYYyhhhhyo.", "..oyyyyyyyyyyo.", "...ooooooooooo.", ".....f..f......"];
  var DG = ["...ooo..", "..oyeyob", ".oyyyyo.", "oyyYyyyo", ".oyyyyo.", "..ooooo.", "..f..f.."];
  var PALD = { o: O, g: "#1f9a45", G: "#52d16a", w: "#fff", y: "#ffd84a", Y: "#e3a31c", h: "#fff3a6", b: "#f58a1f", e: "#111", f: "#f58a1f" };
  var PALW = { o: O, g: "#fff", G: "#f3f3ff", w: "#ffd24a", y: "#fff", Y: "#d9d9ea", h: "#f1f1fb", b: "#f58a1f", e: "#111", f: "#f58a1f" };
  function Q(x, y, w, h, c) { cc.fillStyle = c; cc.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
  function pEll(cx, cy, rx, ry, c) { var y, dy, w; for (y = Math.ceil(cy - ry); y < cy + ry; y++) { dy = (y + .5 - cy) / ry; w = rx * Math.sqrt(Math.max(0, 1 - dy * dy)); if (w > 0) Q(cx - w, y, w * 2, 1, c); } }
  function sizeCv(cv, W, H) { cv.width = Math.ceil(W / PX); cv.height = Math.ceil(H / PX); return cv.getContext("2d"); }
  function rr(a, b) { return a + Math.random() * (b - a); }
  function spr(G, P, ox, oy, fl) { var w = G[0].length, i, j, ch; for (j = 0; j < G.length; j++) for (i = 0; i < w; i++) { ch = G[j].charAt(i); if (ch === ".") continue; Q(ox + (fl ? w - 1 - i : i), oy + j, 1, 1, P[ch]); } }

  /* --- sol : herbe, fleurs, paves, mare (tout en basse resolution) --- */
  function paintPond(pd, g) {
    var X = pd.lx, Y = pd.ly, rx = pd.lrx, ry = pd.lry, j, t, w, i, a, bands = ["#7fd0f2", "#5fc0ea", "#3fa7e0", "#2f8fc8", "#2a86bd"];
    pEll(X + 1, Y + 3, rx + 4, ry + 4, "rgba(20,50,20,.28)"); pEll(X, Y, rx + 3, ry + 3, O); pEll(X, Y, rx + 2, ry + 2, "#e8d6a0"); pEll(X, Y, rx + 1, ry + 1, "#d9c38a");
    for (i = 0; i < rx * 2; i++) { a = g() * 6.283; Q(X + Math.cos(a) * (rx + 1.6), Y + Math.sin(a) * (ry + 1.6), 1, 1, g() < .5 ? "#f3e6b8" : "#cbb479"); }
    for (j = -ry; j <= ry; j++) {
      t = (j + ry) / (2 * ry); w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) * (j / ry)))); if (w <= 0) continue;
      Q(X - w, Y + j, w * 2, 1, bands[Math.min(4, Math.floor(t * 5))]);
      if (t > .25 && g() < .35 + t * .4) { var rw2 = Math.round(w * (.25 + t * .5)); Q(X - rw2 / 2 + (g() - .5) * w * .6, Y + j, rw2, 1, g() < .5 ? "#a7e2f8" : "#eaf8ff"); }
    }
    Q(X - rx * .6, Y - ry + 1, rx * 1.2, 1, "#bfe9fb");
    pd.pads = [];
    [[.45, .25], [-.5, .1], [.1, -.4], [-.2, .45]].forEach(function (q, n) {
      var px = X + q[0] * rx, py = Y + q[1] * ry;
      Q(px - 3, py - 2, 7, 1, "#2f8a3a"); Q(px - 4, py - 1, 9, 3, O); Q(px - 3, py - 1, 7, 3, "#3fb04a"); Q(px - 2, py + 2, 5, 1, "#2f8a3a"); Q(px + 1, py - 1, 4, 1, "#3fa7e0"); Q(px - 3, py - 1, 2, 1, "#6fd072");
      if (n % 2 === 0) { Q(px - 1, py - 2, 3, 2, "#ff7aa8"); Q(px, py - 2, 1, 1, "#fff"); }
      pd.pads.push({ x: px, y: py });
    });
    for (i = 0; i < 6; i++) { a = g() * 6.283; var qx = X + Math.cos(a) * (rx + 5), qy = Y + Math.sin(a) * (ry + 5); Q(qx - 3, qy - 2, 6, 4, O); Q(qx - 2, qy - 2, 4, 3, "#a9a9b0"); Q(qx - 2, qy - 2, 2, 1, "#c8c8cf"); }
    for (i = 0; i < 9; i++) { a = g() * 6.283; var ex = X + Math.cos(a) * (rx + 4), ey = Y + Math.sin(a) * (ry + 4), h = 6 + g() * 5; Q(ex, ey - h / 2, 1, h / 2, "#3f8f33"); Q(ex - 2, ey - h / 2 + 1, 1, h / 2, "#4aa64f"); Q(ex + 1, ey - h, 1, h / 2 + 1, "#3f8f33"); Q(ex + 1, ey - h - 3, 2, 4, "#5a3a22"); }
  }
  function cobbleEll(cx, cy, rx, ry, g, stoneOnly) {
    var i, x, y;
    if (!stoneOnly) { pEll(cx, cy, rx + 1.5, ry + 1.5, "#9c8b6c"); return; }
    pEll(cx, cy, rx, ry, "#cdbf9e");
    for (i = 0; i < rx * ry / 5; i++) { x = cx + (g() * 2 - 1) * rx; y = cy + (g() * 2 - 1) * ry; if (Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) < .85) { Q(x, y, 2, 1, g() < .5 ? "#ddd2b8" : "#d6caae"); Q(x, y + 1, 2, 1, "#bfb08f"); } }
  }
  function paintGround(cv, W, H, head, segs, rw, pads, plaza, pd, seed) {
    var ctx = sizeCv(cv, W, H), LW = cv.width, LH = cv.height, g = rng(seed), i, x, y, hd = head / PX, fc = ["#ff5a5a", "#ffffff", "#ff9ad0", "#ffd84a"], c;
    cc = ctx; Q(0, 0, LW, LH, "#68bd4b");
    for (i = 0; i < LW * LH * .07; i++) Q(g() * LW, g() * LH, 1, 1, g() < .5 ? "#78cc58" : "#5fb143");
    for (i = 0; i < LW * LH / 260; i++) { x = g() * LW; y = g() * LH; Q(x, y, 3, 2, "#72c453"); Q(x + 1, y + 1, 3, 1, "#5fb143"); }
    for (i = 0; i < LW * LH / 140; i++) { x = g() * LW; y = hd + g() * (LH - hd); Q(x, y, 1, 2, "#3f8f33"); Q(x + 2, y, 1, 2, "#3f8f33"); Q(x + 1, y + 1, 1, 1, "#3f8f33"); }
    for (i = 0; i < LW * LH / 300; i++) { x = Math.round(g() * LW); y = Math.round(hd + g() * (LH - hd)); c = fc[Math.floor(g() * 4)]; Q(x + 1, y, 1, 1, c); Q(x, y + 1, 1, 1, c); Q(x + 2, y + 1, 1, 1, c); Q(x + 1, y + 2, 1, 1, c); Q(x + 1, y + 1, 1, 1, "#fff3a6"); }
    var half = rw / 2, rects = segs.map(function (s) { return [(Math.min(s[0], s[2]) - half) / PX, (Math.min(s[1], s[3]) - half) / PX, (Math.abs(s[2] - s[0]) + rw) / PX, (Math.abs(s[3] - s[1]) + rw) / PX]; });
    rects.forEach(function (r) { Q(r[0] - 1.5, r[1] - 1.5, r[2] + 3, r[3] + 3, "#9c8b6c"); });
    pads.forEach(function (p) { cobbleEll(p[0] / PX, p[1] / PX, p[2] / PX, p[3] / PX, g, false); });
    if (plaza) cobbleEll(plaza[0] / PX, plaza[1] / PX, plaza[2] / PX + .5, plaza[3] / PX + .5, g, false);
    rects.forEach(function (r) {
      var xx, yy, row = 0; Q(r[0], r[1], r[2], r[3], "#cdbf9e");
      ctx.save(); ctx.beginPath(); ctx.rect(Math.round(r[0]), Math.round(r[1]), Math.round(r[2]), Math.round(r[3])); ctx.clip();
      for (yy = r[1]; yy < r[1] + r[3]; yy += 3, row++) for (xx = r[0] + (row % 2 ? 1 : -1); xx < r[0] + r[2]; xx += 3) if (g() > .08) { Q(xx, yy, 2, 2, g() < .5 ? "#ddd2b8" : "#d6caae"); Q(xx, yy + 2, 2, 1, "#bfb08f"); }
      ctx.restore();
    });
    pads.forEach(function (p) { cobbleEll(p[0] / PX, p[1] / PX, p[2] / PX, p[3] / PX, g, true); });
    if (plaza) {
      cobbleEll(plaza[0] / PX, plaza[1] / PX, plaza[2] / PX - .5, plaza[3] / PX - .5, g, true);
      var a; for (a = 0; a < 6.283; a += .03) { if (((a * plaza[2] / PX / 3) | 0) % 2) continue; Q(plaza[0] / PX + Math.cos(a) * (plaza[2] - 12) / PX, plaza[1] / PX + Math.sin(a) * (plaza[3] - 12) / PX, 1, 1, "#b8a888"); }
    }
    if (pd) paintPond(pd, g);
  }
  function pickPond(pts, S, Cx, Cy, pr, pry, head, segs, rw, W, H) {
    var g = rng(31), ks = [1, .85, .7, .6, .5, .42], k, t, rx, ry, x, y, ok;
    for (k = 0; k < ks.length; k++) {
      rx = Math.round(Math.max(56, S * .72) * ks[k] / PX) * PX; ry = Math.round(rx * .5 / PX) * PX;
      if (W < rx * 2 + 40 || H < head + ry * 2 + 120) continue;
      for (t = 0; t < 900; t++) {
        x = rx + 16 + g() * (W - 2 * rx - 32); y = head + ry + 60 + g() * (H - head - 2 * ry - 110); ok = true;
        pts.forEach(function (p) { if (Math.abs(x - p.x) < S * .5 + rx * .95 && y > p.y - S * .6 - ry * .9 && y < p.y + S * .62 + ry * .9) ok = false; });
        if (!ok) continue;
        if (Math.pow((x - Cx) / (pr + rx * .9 + 6), 2) + Math.pow((y - Cy) / (pry + ry * .9 + 6), 2) < 1) continue;
        if (segs.some(function (s) { var ax = Math.min(s[0], s[2]), bx = Math.max(s[0], s[2]), ay = Math.min(s[1], s[3]), by = Math.max(s[1], s[3]), mx = rw / 2 + rx * .9 + 4, my = rw / 2 + ry * .9 + 4; return x > ax - mx && x < bx + mx && y > ay - my && y < by + my; })) continue;
        return { x: x, y: y, rx: rx, ry: ry, lx: x / PX, ly: y / PX, lrx: rx / PX, lry: ry / PX };
      }
    }
    return null;
  }
  function inPond(x, y, m) { return !!pond && Math.pow((x - pond.x) / (pond.rx + m), 2) + Math.pow((y - pond.y) / (pond.ry + m * .6), 2) < 1; }

  /* --- vie : canards, grenouille, poisson, papillons, nuages --- */
  var ducks = [], rips = [], drops = [], bubs = [], fish = [], frog = { x: 0, y: 0, n: 3000, p: -1e4 }, fishT = 4000;
  var fliesV = [], fliesH = [], cloudsV = [], partsV = [], partsH = [], duckClicks = 0, coins = 0;
  function mkDuck(k, x, y, id, Ld, pal) { return { k: k, x: x, y: y, tx: x, ty: y, st: "idle", t: 0, w: rr(10, 80), dir: Math.random() < .5 ? -1 : 1, ph: 0, id: id, L: Ld, pal: pal || PALD }; }
  function inW(x, y, m) { return !!pond && Math.pow((x - pond.lx) / (pond.lrx * (m || .8)), 2) + Math.pow((y - pond.ly) / (pond.lry * (m || .8)), 2) < 1; }
  function mkFlies(LW, LH, n, g) { var a = [], i; for (i = 0; i < n; i++) a.push({ x: g() * LW, y: g() * LH, a: g() * 6.28, c: ["#ff7aa8", "#ffffff", "#7ab8ff", "#ffd84a"][i % 4], p: g() * 6 }); return a; }
  function layLife(W, H) {
    var LW = Math.ceil(W / PX), LH = Math.ceil(H / PX), g = rng(91), i, m;
    sizeCv(fxC, W, H); sizeCv(skyC, W, H);
    cloudsV = []; for (i = 0; i < 4; i++) cloudsV.push({ x: g() * LW, y: g() * LH, s: .9 + g() * .9, v: .04 + g() * .05 });
    fliesV = mkFlies(LW, LH, Math.max(3, Math.min(8, LW / 60 | 0)), g); partsV = []; ducks = []; rips = []; drops = []; fish = []; bubs = [];
    if (pond) {
      m = mkDuck(0, pond.lx - pond.lrx * .25, pond.ly, 0); ducks.push(m);
      for (i = 0; i < 3; i++) ducks.push(mkDuck(1, m.x - 8 - i * 5, m.y, 1 + i, m));
      if (pond.lrx >= 20) ducks.push(mkDuck(0, pond.lx + pond.lrx * .35, pond.ly + pond.lry * .2, 4, null, PALW));
      frog.x = pond.pads[1].x; frog.y = pond.pads[1].y - 1; frog.n = 3000; frog.p = -1e4;
    }
    if (RM && LT.on) frame(0);
  }
  function layLife2(W, H) { var g = rng(17); sizeCv(sky2C, W, H); fliesH = mkFlies(Math.ceil(W / PX), Math.ceil(H / PX), 4, g); partsH = []; if (RM && LT.on) frame(0); }
  function rip(x, y, r, m) { rips.push({ x: x, y: y, r: r, m: m }); }
  function splash(x, y, n) { rip(x, y, 1, 10); for (var i = 0; i < n; i++) drops.push({ x: x, y: y, vx: rr(-.6, .6), vy: -rr(.8, 1.8), l: 40 }); }
  function bubble(px, py, t) { var e = document.createElement("div"); e.className = "bub"; e.textContent = t; e.style.left = px + "px"; e.style.top = py + "px"; vw.appendChild(e); setTimeout(function () { e.remove(); }, 1000); }
  function quack(d, t) { bubble(d.x * PX, (d.y - (d.k ? 10 : 16)) * PX, t || "COIN !"); SFX.quack(d.k ? 1.6 : rr(.88, 1.15)); }
  function pickDuck(d) {
    var r = Math.random(), a, m;
    if (d.k) { d.tx = d.L.x - d.L.dir * 9 + rr(-4, 4); d.ty = d.L.y + rr(-2, 3); if (!inW(d.tx, d.ty, .88)) { d.tx = d.L.x; d.ty = d.L.y; } d.st = "go"; return; }
    if (r < .2) { d.st = "dive"; d.t = 0; SFX.splash(); splash(d.x, d.y, 5); }
    else if (r < .36) { d.st = "flap"; d.t = 0; splash(d.x, d.y, 3); SFX.flap(); }
    else { a = rr(0, 6.28); m = Math.sqrt(Math.random()) * .7; d.tx = pond.lx + Math.cos(a) * pond.lrx * m; d.ty = pond.ly + Math.sin(a) * pond.lry * m; d.st = "go"; }
  }
  function updDuck(d, dt) {
    d.t += dt;
    if (d.st === "idle") { if (d.t > d.w) pickDuck(d); }
    else if (d.st === "go") { var dx = d.tx - d.x, dy = d.ty - d.y, m = Math.hypot(dx, dy), s = (d.k ? .3 : .2) * dt; if (m < 1.5) { d.st = "idle"; d.t = 0; d.w = rr(20, 130); } else { d.x += dx / m * s; d.y += dy / m * s; if (Math.abs(dx) > .3) d.dir = dx > 0 ? 1 : -1; d.ph += dt * .12; if (Math.random() < .05 * dt) rip(d.x - d.dir * 5, d.y, 2, 9); } }
    else if (d.st === "dive") { if (d.t > 12 && d.t < 100 && Math.random() < .08 * dt) bubs.push({ x: d.x + rr(-3, 3), y: d.y, l: 40 }); if (d.t > 100) { splash(d.x, d.y, 6); SFX.splash(); if (Math.random() < .5) quack(d); d.st = "idle"; d.t = 0; d.w = 40; } }
    else if (d.t > (d.st === "flap" ? 55 : 45)) { d.st = "idle"; d.t = 0; d.w = rr(20, 80); }
    if (d.st === "flap" && Math.random() < .1 * dt) drops.push({ x: d.x + rr(-5, 5), y: d.y, vx: rr(-.5, .5), vy: -rr(.6, 1.2), l: 30 });
    if (!d.k && d.st !== "dive" && Math.random() < .0006 * dt) quack(d);
  }
  function drawDuck(d, LW) {
    var G = d.k ? DG : G1, W = G[0].length, wr = d.k ? 5 : 11, fl = d.dir < 0, ox = Math.round(d.x - W / 2), oy = Math.round(d.y) - wr;
    if (d.st === "dive" && d.t > 60) return;
    cc.save(); cc.beginPath(); cc.rect(0, 0, LW, Math.round(d.y)); cc.clip();
    if (d.st === "dive") oy += Math.round(Math.min(wr + 2, Math.max(0, (d.t - 6) * .4))); else oy += Math.round(Math.sin(LT.T / 500 + d.id) * .6);
    spr(G, d.pal, ox, oy, fl);
    if (d.st === "flap") { var f = Math.floor(d.t / 4) % 2, wx = ox + (fl ? W - 6 : 5); if (f) { Q(wx - 1, oy - 2, 3, 6, O); Q(wx, oy - 1, 1, 4, "#ffe27a"); } else { Q(wx - 2, oy + 4, 5, 3, O); Q(wx - 1, oy + 5, 3, 1, "#ffe27a"); } }
    cc.restore(); Q(ox, d.y, W, 1, "#d5f1fc"); Q(ox + 2, d.y + 1, W - 4, 1, "#4cb2e8");
  }
  function cloudShadow(k) {
    fxx.fillStyle = "rgba(25,75,35,.11)"; fxx.beginPath();
    fxx.ellipse(k.x, k.y, 14 * k.s, 6 * k.s, 0, 0, 6.283); fxx.moveTo(k.x + 20 * k.s, k.y + 2 * k.s); fxx.ellipse(k.x + 11 * k.s, k.y + 2 * k.s, 9 * k.s, 4 * k.s, 0, 0, 6.283);
    fxx.moveTo(k.x - 8 * k.s, k.y + 2 * k.s); fxx.ellipse(k.x - 10 * k.s, k.y + 2 * k.s, 8 * k.s, 4 * k.s, 0, 0, 6.283); fxx.fill();
  }
  function drawVillage(dt) {
    var LW = fxC.width, LH = fxC.height; cc = fxx; fxx.clearRect(0, 0, LW, LH);
    cloudsV.forEach(function (k) { k.x += k.v * dt; if (k.x > LW + 40) k.x = -40; cloudShadow(k); });
    if (pond) {
      pond.sp = pond.sp || (function () { var a = [], i, g = rng(5); for (i = 0; i < 14; i++) a.push({ x: pond.lx + (g() * 2 - 1) * pond.lrx * .8, y: pond.ly + (g() * 2 - 1) * pond.lry * .8 }); return a; })();
      pond.sp.forEach(function (s, i) { if (inW(s.x, s.y, .9) && ((LT.T / 350 + i * 3) | 0) % 5 === 0) Q(s.x, s.y, 2, 1, "#fff"); });
      if (LT.T > frog.n && !RM) { frog.n = LT.T + rr(5000, 11000); frog.p = LT.T; SFX.croak(); }
      Q(frog.x - 2, frog.y - 1, 5, 3, O); Q(frog.x - 1, frog.y - 1, 3, 2, "#58c04a"); Q(frog.x - 2, frog.y - 2, 1, 1, "#58c04a"); Q(frog.x + 2, frog.y - 2, 1, 1, "#58c04a"); if (LT.T - frog.p < 350) Q(frog.x - 1, frog.y + 1, 3, 1, "#d9f2a0");
      ducks.forEach(function (d) { if (!RM) updDuck(d, dt); });
      ducks.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (d) { drawDuck(d, LW); });
      if (!RM) { fishT -= 16.67 * dt; if (fishT < 0) { fishT = rr(5000, 10000); var a = rr(0, 6.28), m = Math.sqrt(Math.random()) * .45; fish.push({ x: pond.lx + Math.cos(a) * pond.lrx * m, y: pond.ly + Math.sin(a) * pond.lry * m, t: 0, dir: Math.random() < .5 ? -1 : 1 }); rip(fish[fish.length - 1].x, fish[fish.length - 1].y, 1, 8); } }
      fish = fish.filter(function (f) { f.t += dt; var p = f.t / 36; if (p >= 1) { splash(f.x + f.dir * 10, f.y, 4); SFX.splash(); return false; } var fx = f.x + p * 10 * f.dir, fy = f.y - Math.sin(p * Math.PI) * 10; Q(fx - 2, fy, 4, 2, "#cfe0ea"); Q(fx - 2, fy + 1, 4, 1, "#8fb0c4"); Q(fx - f.dir * 3, fy - 1, 1, 3, "#e8893a"); Q(fx + f.dir, fy, 1, 1, O); return true; });
      rips = rips.filter(function (r) { r.r += .25 * dt; return r.r < r.m; });
      rips.forEach(function (r) { fxx.globalAlpha = 1 - r.r / r.m; for (var a = 0; a < 6.28; a += 1 / Math.max(r.r, 2)) Q(r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r * .45, 1, 1, "#eaf8ff"); }); fxx.globalAlpha = 1;
      bubs = bubs.filter(function (b) { b.y -= .15 * dt; b.l -= dt; Q(b.x, b.y, 1, 1, "#fff"); return b.l > 0; });
      drops = drops.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .06 * dt; p.l -= dt; Q(p.x, p.y, 1, 1, "#d5f1fc"); return p.l > 0; });
    }
    drawSky(skx, skyC, fliesV, partsV, dt);
  }
  function drawSky(ctx, cv, flies, parts, dt) {
    var LW = cv.width, LH = cv.height, i, p; cc = ctx; ctx.clearRect(0, 0, LW, LH);
    flies.forEach(function (f, i) {
      f.a += rr(-.08, .08) * dt; f.x += Math.cos(f.a) * .16 * dt; f.y += Math.sin(f.a) * .11 * dt + Math.sin(LT.T / 400 + f.p) * .05 * dt;
      if (f.x < -4) f.x = LW + 3; if (f.x > LW + 4) f.x = -3; if (f.y < 4) { f.y = 4; f.a = Math.abs(f.a); } if (f.y > LH - 4) { f.y = LH - 4; f.a = -Math.abs(f.a); }
      var fl = ((LT.T / 130 + i) | 0) % 2, x = Math.round(f.x), y = Math.round(f.y);
      Q(x, y, 1, 2, O); if (fl) { Q(x - 2, y - 1, 2, 2, f.c); Q(x + 1, y - 1, 2, 2, f.c); } else { Q(x - 1, y, 1, 2, f.c); Q(x + 1, y, 1, 2, f.c); }
    });
    for (i = parts.length - 1; i >= 0; i--) { p = parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .05 * dt; p.l -= dt; if (p.l <= 0) { parts.splice(i, 1); continue; } Q(p.x, p.y, p.s || 1, p.s || 1, p.c); }
  }
  function frame(dt) { drawVillage(dt); drawSky(sk2x, sky2C, fliesH, partsH, dt); }
  function lifeFrame(ts) { if (!LT.on) return; var dt = Math.min(3, (ts - LT.last) / 16.67 || 1); LT.last = ts; LT.T = ts; frame(RM ? 0 : dt); if (!RM) LT.raf = requestAnimationFrame(lifeFrame); }
  function lifeStart() { if (LT.on) return; LT.on = true; LT.last = performance.now(); LT.raf = requestAnimationFrame(lifeFrame); }
  function lifeStop() { LT.on = false; cancelAnimationFrame(LT.raf); }
  function burst(parts, x, y, cols, n) { if (RM) return; for (var i = 0; i < n; i++) parts.push({ x: x, y: y, vx: rr(-1, 1), vy: rr(-1.4, -.3), l: rr(25, 45), c: cols[i % cols.length], s: Math.random() < .3 ? 2 : 1 }); }
  SFX.quack = function (p) { p = p || 1; beep(640 * p, 70, .05, "sawtooth", 380 * p); setTimeout(function () { beep(560 * p, 90, .045, "sawtooth", 320 * p); }, 95); };
  SFX.splash = function () { noise(260, .1, 1800); beep(600, 160, .04, "sine", 180); };
  SFX.flap = function () { noise(120, .05, 3000); };
  SFX.croak = function () { beep(170, 80, .06, "square", 110); setTimeout(function () { beep(190, 90, .06, "square", 100); }, 110); };

  /* --- infobulles et contenu --- */
  var QUIPS = {
    house: ["Ca sent la soupe, ici.", "Frappe avant d'entrer… ou pas.", "Une maison bien rangee. Suspect."],
    castle: ["Le roi est en reunion. Encore.", "Le styliste du roi recoit sans rendez-vous.", "Attention aux courants d'air !"],
    shop: ["Dave : discretion garantie.", "Ouvert tard. Tres tard."],
    church: ["Les cloches sonnent parfois toutes seules.", "On y prie pour le retour du wifi."],
    windmill: ["Il tourne, donc il vit.", "Farine fraiche du jour !"],
    barn: ["Odeur de foin et de mystere.", "Chut, les poules dorment."],
    inn: ["Biere tiede, ambiance chaude.", "La Taverne de Dove t'attend !"],
    forge: ["Clang ! Clang ! Clang !", "Ne touche pas, c'est chaud."],
    factory: ["Ca sent bon le cookie chaud.", "Entre : on cuit sans jamais s'arreter.", "Un cookie par clic, un empire par jour."],
    station: ["Prochain depart : bientot.", "Retour a la gare."],
    track: ["Qui sera le plus rapide ?", "Bip bip… hiii !"],
    stable: ["Entre, ils ne mordent pas (trop)."]
  };
  var tipEl = $("tip"), tipT = 0;
  function quip(t) { var a = QUIPS[t] || QUIPS.house; return a[Math.floor(Math.random() * a.length)]; }
  function hideTip() { tipEl.hidden = true; clearTimeout(tipT); }
  function showTip(el, text) {
    var r = el.getBoundingClientRect(); tipEl.textContent = text; tipEl.hidden = false;
    tipEl.style.left = Math.max(70, Math.min(innerWidth - 70, r.left + r.width / 2)) + "px"; tipEl.style.top = Math.max(34, r.top + 6) + "px";
    clearTimeout(tipT); tipT = setTimeout(hideTip, 2600);
  }
  var FOUNT_LINES = ["Plouf ! Fais un voeu ✨", "Plouf ! Une piece de moins…", "Plouf ! Ca porte chance", "Plouf ! Voeu en cours de traitement"];
  function fountainWish(el) {
    coins++; beep(1500, 60, .05, "square"); setTimeout(function () { noise(260, .06, 1500); }, 120);
    if (coins === 7) speak("Fontaine", ["Plouf. La fontaine te rend une piece.", "Elle est un peu mouillee. « Maintenant, laisse-moi tranquille », dit-elle."], "fountain");
    else if (coins === 21) speak("Fontaine", "Vingt et une pieces ! La fontaine ouvre un compte epargne a ton nom.", "fountain");
    else popOn(el, FOUNT_LINES[Math.floor(Math.random() * FOUNT_LINES.length)]);
    var r = el.getBoundingClientRect(), wr = vw.getBoundingClientRect(); burst(partsV, (r.left - wr.left + r.width / 2) / PX, (r.top - wr.top + r.height * .2) / PX, ["#cdeaf8", "#ffd24a", "#fff"], 10);
  }
  function duckClick(d) {
    duckClicks++; quack(d); if (!d.k) { d.st = "flap"; d.t = 0; splash(d.x, d.y, 4); SFX.flap(); }
    if (!d.k && (duckClicks === 8 || Math.random() < .12)) speak("Mere Canard", ["Coin coin. (Traduction : « Gertrude voit tout. »)", "Si tu cherches la vraie mare, prends la montgolfiere depuis l'ile des Yoleyole."], "duck");
  }
  function groundClickV(e) {
    var wr = vw.getBoundingClientRect(), lx = (e.clientX - wr.left) / PX, ly = (e.clientY - wr.top) / PX, hit = null;
    ducks.forEach(function (d) { if (Math.abs(lx - d.x) < (d.k ? 5 : 9) && ly > d.y - (d.k ? 9 : 14) && ly < d.y + 3) hit = hit || d; });
    if (hit) { duckClick(hit); return; }
    if (pond && Math.abs(lx - frog.x) < 5 && Math.abs(ly - frog.y) < 4) { bubble(frog.x * PX, (frog.y - 6) * PX, "CROA !"); SFX.croak(); frog.p = LT.T; return; }
    if (inW(lx, ly, 1)) { splash(lx, ly, 5); SFX.splash(); ducks.forEach(function (d) { if (Math.hypot(d.x - lx, d.y - ly) < 22 && !d.k) { d.st = "go"; d.t = 0; d.tx = pond.lx + (d.x - lx) * .8; d.ty = pond.ly + (d.y - ly) * .5; if (!inW(d.tx, d.ty, .8)) { d.tx = pond.lx; d.ty = pond.ly; } } }); return; }
    burst(partsV, lx, ly, ["#ffd84a", "#fff", "#ff9ad0", "#78cc58"], 8); beep(700 + Math.random() * 200, 40, .03, "square");
  }
  function duckPic() { var cv = document.createElement("canvas"); cv.width = 15; cv.height = 14; var ctx = cv.getContext("2d"), s = cc; cc = ctx; spr(G1, PALD, 0, 0, false); cc = s; return cv; }

  /* ================= Dialogues (portrait + file de repliques) ================= */
  var dlg = $("dlg"), dlgTxt = $("dlgTxt"), dlgPic = $("dlgPic"), dlgNext = $("dlgClose"), typing = 0, dq = [], dCur = "", dTyping = false;
  function finishTyping() { clearTimeout(typing); dTyping = false; dlgTxt.textContent = dCur; dlgTxt.classList.remove("typing"); }
  function typeOut(text) {
    clearTimeout(typing); dCur = text; dTyping = true; dlgTxt.textContent = ""; dlgTxt.classList.add("typing"); var i = 0;
    (function tick() {
      if (RM) { finishTyping(); return; }
      i++; dlgTxt.textContent = text.slice(0, i); if (i % 2) beep(520 + Math.random() * 60, 25, .02);
      if (i >= text.length) { finishTyping(); return; }
      var ch = text[i - 1], d = 22 + Math.random() * 26; if (ch === ",") d += 90; if (ch === "." || ch === "…") d += 200; typing = setTimeout(tick, d);
    })();
  }
  function setPic(k) {
    dlgPic.innerHTML = ""; dlgPic.hidden = !k; if (!k) return;
    if (k === "joser") { var jm = document.createElement("img"); jm.alt = ""; jm.src = window.__JOSER_IMG; dlgPic.appendChild(jm); }
    else if (k === "kap") { var im = document.createElement("img"); im.alt = ""; im.src = window.__KAPLOU_B64; dlgPic.appendChild(im); }
    else if (k === "pedro") dlgPic.innerHTML = pedroHTML();
    else if (k === "duck") dlgPic.appendChild(duckPic());
    else if (k === "fountain") dlgPic.innerHTML = '<div class="pdr">' + FOUNTAIN + '</div>';
  }
  function nextLine() { var t = dq.shift(); typeOut(t); dlgNext.textContent = dq.length ? "Suite ▶︎" : "OK"; }
  function closeDlg(silent) { if (joserAsk) endJoserAsk(); dq = []; dlg.classList.remove("show"); clearTimeout(typing); dTyping = false; if (!silent) SFX.back(); }
  function speak(name, text, pic) {
    if (joserAsk) endJoserAsk();
    dq = Array.isArray(text) ? text.slice() : [text]; $("dlgName").textContent = name; setPic(pic); dlg.classList.add("show"); nextLine();
    try { dlgNext.focus({ preventScroll: true }); } catch (e) {}
  }
  function advanceDlg() { if (!dlg.classList.contains("show")) return; if (joserAsk) { if (dTyping) finishTyping(); return; } if (dTyping) finishTyping(); else if (dq.length) { SFX.hover(); nextLine(); } else closeDlg(); }
  dlg.addEventListener("click", function (e) { e.stopPropagation(); advanceDlg(); });
  function endJoserAsk() { joserAsk = false; dlgNext.style.display = ""; var w = dlg.querySelector(".joserbtns"); if (w) w.remove(); }
  function joserAskHouse() {
    speak("Joser", "Salut ! Veux-tu acceder a ma maison ?", "joser");
    joserAsk = true; dlgNext.style.display = "none";
    var wrap = document.createElement("span"); wrap.className = "joserbtns";
    ["Oui", "Non"].forEach(function (t, i) {
      var b = document.createElement("button"); b.className = "pbtn"; b.textContent = t;
      b.addEventListener("click", function (e) { e.stopPropagation(); closeDlg(); if (i === 0 && window.__openJoserHouse) window.__openJoserHouse(); });
      wrap.appendChild(b);
    });
    dlgNext.parentNode.appendChild(wrap);
  }
  joser.addEventListener("click", function () {
    SFX.hover(); var k = window.__JOSER_PICK();
    if (k === 2) joserAskHouse(); else speak("Joser", window.__JOSER_LINES[k], "joser");
  });
  kap.addEventListener("click", function () { SFX.kaplou(); speak("KaplouTch", [KAPLOUTCH_TEXT, "(Il ne termine jamais ses phrases. Personne ne sait pourquoi.)"], "kap"); });

  /* ================= MUSIQUE (YouTube) — uniquement dans Articleland ================= */
  var YT_ID = "E74XEgw2EiU";
  var ytPlayer = null, ytReady = false, ytWant = false, ytEnded = false, musicOn = true;
  var musicBtn = $("musicBtn"), artl = $("articleland");
  function applyMusic() {
    if (!ytReady) return;
    try { if (ytWant && musicOn && !ytEnded) ytPlayer.playVideo(); else ytPlayer.pauseVideo(); } catch (e) {}
  }
  function createPlayer() {
    var h = document.createElement("div");
    h.style.cssText = "position:fixed;left:-400px;top:0;width:200px;height:200px;opacity:0;pointer-events:none;";
    h.innerHTML = '<div id="ytMusic"></div>'; document.body.appendChild(h);
    ytPlayer = new YT.Player("ytMusic", { width: 200, height: 200, videoId: YT_ID,
      playerVars: { autoplay: 0, controls: 0, loop: 0, playsinline: 1, rel: 0, disablekb: 1, fs: 0 },
      events: {
        onReady: function () { ytReady = true; applyMusic(); },
        onStateChange: function (ev) { if (ev.data === 0) ytEnded = true; }
      } });
  }
  function loadYT() {
    if (window.YT && window.YT.Player) { createPlayer(); return; }
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); createPlayer(); };
    var s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
  }
  function startMusic() { ytWant = true; ytEnded = false; if (!ytPlayer) loadYT(); else { try { ytPlayer.seekTo(0, true); } catch (e) {} applyMusic(); } }
  function stopMusic() { ytWant = false; applyMusic(); }
  musicBtn.addEventListener("click", function () {
    musicOn = !musicOn;
    musicBtn.textContent = musicOn ? "\uD83D\uDD0A" : "\uD83D\uDD07"; musicBtn.classList.toggle("off", !musicOn);
    applyMusic();
  });
  /* si le navigateur a bloque l'autoplay, le premier clic dans Articleland relance la musique */
  artl.addEventListener("pointerdown", function () {
    if (ytReady && ytWant && musicOn && !ytEnded) { try { var st = ytPlayer.getPlayerState(); if (st === -1 || st === 5) ytPlayer.playVideo(); } catch (e) {} }
  });

  /* ================= Entree / sortie d'Articleland ================= */
  function showArticleland() {
    artl.style.display = "block";
    kapHost = (Math.random() < KAPLOUTCH_CHANCE && !(window.__YYASM && window.__YYASM.phase().state !== "none")) ? Math.floor(Math.random() * BUILDINGS.length) : -1;
    pickJoser();
    if (window.__yyStopFlyer) window.__yyStopFlyer();
    lay(); vsc.scrollLeft = 0; onVScroll(); resetScenes(); startMusic(); setTimeout(arriveAtGare, 900); lifeStart(); swipeHint();
  }
  function hideArticleland() {
    lifeStop(); hideTip(); stopMusic(); closeDlg(true); resetScenes();
    artl.style.display = "none";
    if (window.__yyOpenGare) window.__yyOpenGare();   /* retour direct a la gare (sans passer par la foret) */
    else if (window.__openForest) window.__openForest({ from: "articleland" });
  }

  /* ================= Articleland 2 : hippodrome, ecurie, course, animations ================= */
  var PEDRO_IMG = "";   /* ★ colle ici l'image de Pedro : "data:image/png;base64,...." (sinon Pedro pixel art par defaut) */
  var scene2 = $("scene2"), bg2 = $("bg2"), goE = $("goE"), goW = $("goW"), stableV = $("stableView"), raceV = $("raceView");
  var curScene = "v", fires;
  function pop(x, y, txt) { var e = document.createElement("div"); e.className = "pop"; e.textContent = txt; e.style.left = x + "px"; e.style.top = y + "px"; artl.appendChild(e); setTimeout(function () { e.remove(); }, 1250); }
  function popOn(el, txt) { var r = el.getBoundingClientRect(); pop(r.left + r.width / 2, r.top, txt); }
  function crackle() { for (var k = 0; k < 4; k++) setTimeout(function () { noise(40 + Math.random() * 50, .05, 2500 + Math.random() * 2000); }, k * 60); }
  function neigh() { beep(900, 180, .05, "sawtooth", 400); setTimeout(function () { beep(750, 220, .05, "sawtooth", 300); }, 160); }

  var PEDRO_SVG = '<svg viewBox="0 0 16 22" xmlns="http://www.w3.org/2000/svg">' + R(0,3,16,2,O) + R(1,3,14,1,"#e0b03a") + R(4,0,8,3,O) + R(5,0,6,3,"#f2c94c") + R(5,5,6,5,"#e8b98a") + R(6,6,1,1,O) + R(9,6,1,1,O) +
    R(4,8,8,1,"#3a2615") + R(3,10,10,7,"#c43c2d") + R(3,12,10,1,"#f2c94c") + R(3,14,10,1,"#2f8a3a") + R(5,17,2,4,"#3b6fb8") + R(9,17,2,4,"#3b6fb8") + R(4,21,3,1,O) + R(9,21,3,1,O) + '</svg>';
  function pedroHTML() { return PEDRO_IMG ? '<img class="pdr" alt="Pedro" src="' + PEDRO_IMG + '">' : '<div class="pdr">' + PEDRO_SVG + '</div>'; }
  var PEDRO_QUOTES = ["¡Hola amigo ! Ici, les chevaux sont mieux coiffes que moi.", "Tornade est rapide, mais Biscotte a meilleur caractere.", "Un bon cavalier, ca martele le bouton comme un fou !", "Eclair adore les carottes. Ne lui dis pas que c'est du pixel art.", "Ma mere disait : « Pedro, sois poli avec les chevaux. » Elle parlait de moi.", "Si le bot gagne, c'est qu'il a triche. Si je gagne, c'est du talent.", "Tu as vu la mare, au village ? Les canards me regardent de travers.", "Chaque cheval a son caractere. Eclair, lui, a surtout un caractere de cochon."], pedroLast = -1;
  function pedroQuote() { var i; do { i = Math.floor(Math.random() * PEDRO_QUOTES.length); } while (i === pedroLast); pedroLast = i; return PEDRO_QUOTES[i]; }

  function horse(c, m, rider, still) {
    var body = R(1,4,3,3,m) + R(3,4,8,3,c) + R(9,2,3,3,c) + R(11,2,4,2,c) + R(14,3,1,2,"#e8d8c0") + R(9,1,1,4,m) + R(13,2,1,1,O) + R(11,1,1,1,c);
    var A = R(10,7,1,3,c) + R(12,7,1,2,c) + R(3,7,1,3,c) + R(5,8,1,2,c) + R(10,9,1,1,O) + R(12,8,1,1,O) + R(3,9,1,1,O) + R(5,9,1,1,O);
    var Bf = R(9,7,1,2,c) + R(11,7,1,3,c) + R(4,7,1,2,c) + R(6,7,1,3,c) + R(9,8,1,1,O) + R(11,9,1,1,O) + R(4,8,1,1,O) + R(6,9,1,1,O);
    var rd = rider ? R(6,0,3,3,rider) + R(6,-1,3,1,"#fff") + R(8,1,1,1,"#e8c9a0") : "";
    return '<svg class="hs' + (still ? " still" : "") + '" viewBox="0 -2 16 12" xmlns="http://www.w3.org/2000/svg">' + body + '<g class="f1">' + A + '</g><g class="f2">' + Bf + '</g>' + rd + '</svg>';
  }
  function ell(cx, cy, rx, ry, c) { var o = "", y, dy, w; for (y = Math.ceil(cy - ry); y < cy + ry; y++) { dy = (y + .5 - cy) / ry; w = rx * Math.sqrt(Math.max(0, 1 - dy * dy)); o += R(Math.round(cx - w), y, Math.round(2 * w), 1, c); } return o; }
  ART.track = function () { return svg(ell(20,22,20,15,O) + ell(20,22,19,14,"#cfa56b") + ell(20,22,17,12,"#f3ead8") + ell(20,22,16,11,"#68bd4b") + ell(20,22,9,5,"#5fb143") + ell(20,22,5,2.5,"#7fc4ea") +
    R(24,33,2,1,"#fff") + R(24,34,2,1,O) + R(24,35,2,1,"#fff") + R(5,5,1,4,WD) + R(6,5,3,1,"#c43c2d") + R(33,5,1,4,WD) + R(34,5,3,1,"#2f6fb8")); };
  ART.stable = function () { return ART.barn("#9a4a2a").replace("</svg>", R(17,28,1,5,GD) + R(23,28,1,5,GD) + R(18,33,5,1,GD) + "</svg>"); };

  function resetScenes() {
    curScene = "v"; world.style.transform = ""; scene2.style.transform = "translateX(100%)"; setNav();
    stableV.classList.remove("show"); closeRace(true);
  }
  function setNav() { scene2.inert = curScene !== "h"; world.inert = curScene === "h"; goE.style.display = curScene === "v" ? "block" : "none"; goW.style.display = curScene === "h" ? "block" : "none"; }
  function walkTo(to) { seq([392, 440, 494], 70, 80, .05); vsc.scrollTo({ left: to === "h" ? Math.max(0, VL.W - innerWidth * .35) : 0, behavior: "smooth" }); }
  goE.addEventListener("click", function () { walkTo("h"); }); goW.addEventListener("click", function () { walkTo("v"); });

  function mkFire(par, x, y, w, cls) {
    var b = document.createElement("button");
    b.className = "fire lv1 " + (cls || ""); b._lv = 1; b.setAttribute("aria-label", "Feu de camp"); b.style.left = x + "px"; b.style.top = y + "px"; b.style.width = w + "px"; b.style.zIndex = 10 + Math.round(y);
    b.innerHTML = '<svg viewBox="0 0 16 14" xmlns="http://www.w3.org/2000/svg"><g class="fl"><g class="a">' + R(5,5,6,7,"#e8532a") + R(6,3,4,3,"#e8532a") + '</g><g class="b">' + R(6,6,4,6,"#ff9a1f") + R(7,4,2,3,"#ff9a1f") + '</g><g class="a">' + R(7,8,2,4,"#ffe14a") + '</g></g>' +
      R(2,11,12,2,WD) + R(3,12,10,1,"#4e3219") + R(1,11,2,3,ST) + R(13,11,2,3,ST) + '</svg>';
    b.addEventListener("click", function () {
      b._lv = Math.min(3, b._lv + 1); b.className = "fire lv" + b._lv + " " + (cls || ""); crackle();
      for (var k = 0; k < 6; k++) { var sp = document.createElement("i"); sp.className = "spark"; sp.style.setProperty("--dx", (Math.random() * 50 - 25) + "px"); b.appendChild(sp); setTimeout(function (e) { e.remove(); }.bind(null, sp), 850); }
      popOn(b, b._lv > 2 ? "Crac ! Quel brasier !" : "Une buche de plus !");
    });
    par.appendChild(b); return b;
  }
  setInterval(function () { artl.querySelectorAll(".fire").forEach(function (f) { if (f._lv > 1) { f._lv--; f.className = "fire lv" + f._lv + " " + (f.className.indexOf("dyn2") > -1 ? "dyn2" : ""); } }); }, 4500);

  function smoke(x, y, z) {
    var d = document.createElement("div"); d.className = "smoke"; d.style.left = x + "px"; d.style.top = y + "px"; d.style.zIndex = z;
    for (var k = 0; k < 3; k++) { var i = document.createElement("i"); i.style.animationDelay = (k * 1.07) + "s"; d.appendChild(i); }
    vw.appendChild(d); dyn.push(d);
  }
  function extras(pts, S, Cx, Cy, pr, pry, rw, head, nearRoad, W, H) {
    var wr = world.getBoundingClientRect(), fr = fount.getBoundingClientRect(), fx = fr.left - wr.left + fr.width / 2, fy = fr.top - wr.top + fr.height * .36, k, d, i;
    d = document.createElement("div"); d.className = "spray"; d.style.left = fx + "px"; d.style.top = fy + "px";
    for (k = 0; k < 9; k++) { i = document.createElement("i"); i.style.setProperty("--dx", (k % 2 ? 1 : -1) * (6 + Math.random() * 22) + "px"); i.style.animationDelay = (k * .14) + "s"; d.appendChild(i); }
    vw.appendChild(d); dyn.push(d);
    d = document.createElement("button"); d.className = "fbtn"; d.setAttribute("aria-label", "Fontaine"); d.style.left = fx + "px"; d.style.top = (fr.top - wr.top + fr.height * .55) + "px"; d.style.width = fr.width + "px"; d.style.height = fr.height * .8 + "px";
    d.addEventListener("click", function () { beep(1500, 60, .05, "square"); setTimeout(function () { noise(260, .06, 1500); }, 120); fountainWish(this); });
    vw.appendChild(d); dyn.push(d);
    pts.forEach(function (p, n) {
      var o = { house: [.26, .04], inn: [.29, .07], forge: [.22, .1] }[BUILDINGS[n].type];
      if (o) smoke(p.x + o[0] * S, p.y - S * .5 - 6 + o[1] * S, 10 + Math.round(p.y) + 1);
    });
    var r3 = rng(77), x, y, ok = false, tr, fw2 = Math.max(46, Math.round(S * .34));
    for (tr = 0; tr < 900 && !ok; tr++) {
      x = 40 + r3() * (W - 80); y = head + 90 + r3() * (H - head - 150); ok = true;
      pts.forEach(function (p) { if (Math.abs(x - p.x) < S * .8 && y > p.y - S * .7 && y < p.y + S * .9) ok = false; });
      if (Math.pow((x - Cx) / (pr + S * .35), 2) + Math.pow((y - Cy) / (pry + S * .35), 2) < 1) ok = false;
      if (nearRoad(x, y - fw2 * .3, rw / 2 + fw2 * .7)) ok = false;
      if (inPond(x, y, fw2)) ok = false;
      dyn.forEach(function (el) { if (el.classList.contains("deco")) { var dx = parseFloat(el.style.left || 0), dy = parseFloat(el.style.top || 0), dw = parseFloat(el.style.width || 0); if (Math.abs(x - dx) < dw * .6 + fw2 * .5 && y > dy - dw * .2 && y - fw2 < dy + 6) ok = false; } });
    }
    if (ok) dyn.push(mkFire(vw, x, y, fw2));
  }

  /* ================= REFONTE : hippodrome (vue de face, dans la continuite du village) =================
     Meme panorama que le village : collines en terrasses, champs de ble, hameau de maisons factices, puis la piste
     avec sa tribune, les chevaux qui courent, l'ecurie de Pedro. */
  var hw = $("hworld");
  function hipW(S) { return Math.round(15.9 * S); }
  var HHILLS = [
    [[.2, "F"], [1.4, "M"], [3.5, "M"], [4.4, "F"]],
    [[10.4, "F"], [11.5, "M"], [12.4, "M"], [12.75, "B"], [13.9, "B"], [15.2, "F"]]
  ];
  var HGOLD = [[.2, 4.4], [10.4, 11.5], [13.9, 15.2]];   /* champs de ble sur les pentes (unites de S) */

  var SCARE = '<svg viewBox="0 0 14 24" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + R(6, 8, 2, 16, WD) + R(0, 11, 14, 2, WD) + R(0, 10, 2, 1, "#e5c15d") + R(12, 10, 2, 1, "#e5c15d") + R(0, 13, 1, 3, "#e5c15d") + R(13, 13, 1, 3, "#e5c15d") +
    B(4, 12, 6, 7, "#3b6fb8") + R(5, 14, 1, 1, "#e5c15d") + R(8, 15, 1, 1, "#e5c15d") + B(4, 4, 6, 6, "#e8b98a") + R(5, 6, 1, 1, O) + R(8, 6, 1, 1, O) + R(6, 8, 2, 1, O) + R(2, 3, 10, 1, O) + R(3, 2, 8, 1, "#8a5a31") + R(5, 0, 4, 3, "#8a5a31") + R(5, 2, 4, 1, "#c43c2d") + '</svg>';
  var GATE = '<svg viewBox="0 0 12 22" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + B(1, 3, 2, 19, WD2) + B(9, 3, 2, 19, WD2) + R(3, 5, 6, 2, "#f3ead8") + R(3, 11, 6, 2, "#f3ead8") + R(3, 4, 6, 1, O) + R(3, 7, 6, 1, O) + R(3, 10, 6, 1, O) + R(3, 13, 6, 1, O) + R(1, 0, 1, 4, O) + R(2, 0, 5, 3, "#c43c2d") + '</svg>';
  var FIN = (function () { var s = '<svg viewBox="0 0 14 30" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + B(1, 2, 2, 28, WD2) + R(3, 1, 11, 1, O) + R(3, 8, 11, 1, O) + R(3, 1, 1, 8, O) + R(13, 1, 1, 8, O), i, j; for (j = 0; j < 3; j++) for (i = 0; i < 5; i++) s += R(4 + i * 2, 2 + j * 2, 2, 2, (i + j) % 2 ? "#fff" : "#222"); return s + '</svg>'; })();
  ART.grand = function () {
    var s = "", i, t, cols = ["#e0566a", "#3b6fb8", "#e5c15d", "#6fc653", "#c47a30", "#f3ead8", "#b67aff"], r = rng(5);
    s += B(3, 8, 66, 30, "#6b4423") + R(4, 9, 64, 1, "#8a5a31");
    for (t = 0; t < 3; t++) {
      var y = 14 + t * 8; s += R(4, y + 5, 64, 3, "#8a5a31") + R(4, y + 7, 64, 1, "#4e3219");
      for (i = 0; i < 15; i++) { var c = cols[Math.floor(r() * cols.length)]; s += R(6 + i * 4, y + 1, 3, 3, "#e8b98a") + R(6 + i * 4, y + 3, 3, 2, c) + R(6 + i * 4, y, 3, 1, i % 4 === 1 ? "#3a2414" : "#8a5a31"); }
    }
    s += B(3, 31, 66, 8, "#a9a9b0") + R(4, 32, 64, 1, "#c8c8cf") + R(3, 36, 66, 1, "#85858e");
    for (i = 0; i < 6; i++) s += R(8 + i * 11, 33, 2, 5, "#85858e");
    s += R(0, 5, 72, 4, O) + R(1, 5, 70, 3, "#c43c2d");
    for (i = 0; i < 12; i++) s += R(1 + i * 6, 5, 3, 3, "#f6ecd2") + R(1 + i * 6, 8, 3, 1, i % 2 ? "#c43c2d" : "#f6ecd2");
    s += B(3, 9, 2, 29, WD2) + B(67, 9, 2, 29, WD2) + B(35, 9, 2, 22, WD2);
    s += R(4, 0, 1, 6, O) + R(5, 0, 6, 3, "#2f6fb8") + R(67, 0, 1, 6, O) + R(61, 0, 6, 3, "#c43c2d");
    s += B(24, 10, 24, 5, "#f3e9d2") + R(25, 11, 22, 3, "#a3241a") + R(27, 12, 3, 1, "#f3e9d2") + R(32, 12, 3, 1, "#f3e9d2") + R(37, 12, 3, 1, "#f3e9d2") + R(42, 12, 3, 1, "#f3e9d2");
    return '<svg viewBox="0 0 72 40" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + s + '</svg>';
  };
  var FENCE = 'url("data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 8" shape-rendering="crispEdges">' + R(0, 1, 12, 1, O) + R(0, 2, 12, 2, "#f3ead8") + R(0, 4, 12, 1, O) + R(0, 5, 12, 1, O) + R(0, 6, 12, 1, "#e0d6bc") + R(4, 0, 1, 8, O) + R(5, 0, 2, 8, "#f3ead8") + R(7, 0, 1, 8, O) + '</svg>') + '")';

  function lay2() {
    hw.querySelectorAll(".dyn2").forEach(function (n) { n.remove(); });
    var W = innerWidth, H = innerHeight, k, i;
    var S = Math.max(112, Math.round(Math.min(H * .25, W * .55, 235)));
    var yF = Math.round(H * .855), yM = Math.round(H * .66), yB = Math.round(H * .49), band = H - yF;
    var LV = { F: yF, M: yM, B: yB }, Wh = hipW(S);
    var rdY0 = Math.round(yF + band * .2), rdY1 = Math.round(yF + band * .52);
    var tx0 = Math.round(4.5 * S), tx1 = Math.round(9.7 * S), trY0 = Math.round(yF + band * .1), trY1 = Math.round(yF + band * .64);
    hw.style.width = Wh + "px"; hw.style.height = H + "px";
    var hp = HHILLS.map(function (h) { return h.map(function (p) { return [p[0] * S, LV[p[1]]]; }); });
    function T(x) {
      var best = yF;
      hp.forEach(function (pts) {
        var n = pts.length, j, a, b, y;
        if (x <= pts[0][0] || x >= pts[n - 1][0]) return;
        for (j = 1; j < n; j++) if (x <= pts[j][0]) { a = pts[j - 1]; b = pts[j]; y = a[1] + (b[1] - a[1]) * smooth((x - a[0]) / (b[0] - a[0])); if (y < best) best = y; return; }
      });
      return best;
    }
    /* maisons factices (decoratives) : [x en S, niveau, style, echelle] */
    var HSTYLES = [function () { return ART.house("#a94a3a"); }, function () { return ART.house("#b8703a"); }, function () { return ART.inn("#c47a30"); }, function () { return ART.house("#7a5a3a"); }, function () { return ART.barn("#8a3b2a"); }, function () { return ART.house("#c45a4a"); }];
    var FH = [[1.95, "M", 0, .78], [2.85, "M", 2, .78], [3.95, "F", 3, .7], [.85, "F", 5, .62], [11.95, "M", 1, .78], [13.15, "B", 5, .78], [13.7, "B", 3, .78], [11.0, "F", 0, .0]].filter(function (h) { return h[3] > 0; });
    var fh = FH.map(function (h) { var sc = { F: 1, M: .8, B: .68 }[h[1]] * h[3]; return { x: Math.round(h[0] * S), fy: LV[h[1]], S: Math.round(S * sc), st: h[2] }; });
    var stable = { x: Math.round(10.75 * S), fy: yF, S: S }, gs = { x: Math.round(6.95 * S), fy: yF, S: Math.round(2.1 * S) };
    /* ---- sol ---- */
    paintHippo(bg2, Wh, H, T, { S: S, yF: yF, band: band, rdY0: rdY0, rdY1: rdY1, tx0: tx0, tx1: tx1, trY0: trY0, trY1: trY1, LV: LV, off: Math.round(VL.W / PX), houses: fh.concat([stable]) });
    layLife2(Wh, H);
    (function () { var g = rng(19), LW = Math.ceil(Wh / PX), LH = Math.ceil(H / PX); fliesH = []; for (var f = 0; f < Math.min(14, Math.round(Wh / 240)); f++) fliesH.push({ x: g() * LW, y: LH * (.3 + g() * .6), a: g() * 6.28, c: ["#ff7aa8", "#ffffff", "#7ab8ff", "#ffd84a"][f % 4], p: g() * 6 }); })();
    function put(el, x, y, w, z, cls) { el.className = (cls ? cls + " " : "") + "dyn2"; el.style.left = Math.round(x) + "px"; el.style.top = Math.round(y) + "px"; if (w) el.style.width = Math.round(w) + "px"; el.style.zIndex = z; hw.appendChild(el); return el; }
    function mkBld(type, name, art, x, fy, w, fn) {
      var b = document.createElement("button"), h = w * (type === "track" ? 40 / 72 : 1);
      b.setAttribute("aria-label", name); b.innerHTML = '<div class="art">' + art + '</div><div class="sign">' + name + '</div>';
      b.addEventListener("mouseenter", function () { SFX.hover(); showTip(b.querySelector(".art"), quip(type)); }); b.addEventListener("mouseleave", hideTip);
      b.addEventListener("click", function () { SFX.door(); hideTip(); b.classList.add("hop"); setTimeout(function () { b.classList.remove("hop"); fn(); }, 420); });
      put(b, x, fy - h * .95, w, 10 + fy, "bld vb"); return b;
    }
    mkBld("track", "Circuit", ART.grand(), gs.x, yF, gs.S, openRace);
    mkBld("stable", "Ecurie", ART.stable(), stable.x, yF, stable.S, openStable);
    /* maisons factices */
    fh.forEach(function (h, n) {
      var d = document.createElement("div"); d.innerHTML = HSTYLES[h.st % HSTYLES.length](); put(d, h.x, h.fy - h.S * .95 + h.S * .95 * .02, h.S, 10 + h.fy - 1, "deco");
      d.style.transform = "translate(-50%,0)";
      if (h.st === 0 || h.st === 2 || h.st === 1 || h.st === 5) { var o = { 0: .26, 1: .26, 2: .29, 5: .26 }[h.st]; hSmoke(h.x + o * h.S, h.fy - h.S * .95 - 6 + .05 * h.S, 11 + h.fy); }
    });
    /* champ de ble au pied de la colline : epouvantail */
    var sc = document.createElement("button"); sc.className = "scare"; sc.setAttribute("aria-label", "Epouvantail"); sc.innerHTML = SCARE;
    sc.addEventListener("click", function () { beep(300 + Math.random() * 80, 60, .04, "square"); popOn(sc, ["Il ne fait peur a personne.", "Il surveille le ble. Et toi.", "Un epouvantail. Les corbeaux lui font la bise."][Math.floor(Math.random() * 3)]); });
    put(sc, 2.55 * S, yF + band * .1, Math.round(S * .24), 10 + Math.round(yF + band * .1), "scare");
    /* piste : porte de depart, arrivee, barriere de devant, chevaux */
    var gt = document.createElement("div"); gt.innerHTML = GATE; put(gt, tx0 - 4, trY1 - 4, Math.round(S * .16), 10 + trY1, "deco"); gt.style.transform = "translate(-50%,-100%)";
    var fn = document.createElement("div"); fn.innerHTML = FIN; put(fn, Math.round(9.05 * S), trY1 - 4, Math.round(S * .2), 10 + trY1, "deco"); fn.style.transform = "translate(-50%,-100%)";
    var fe = document.createElement("div"); fe.className = "hfence dyn2"; fe.style.cssText = "left:" + tx0 + "px;top:" + (trY1 - 10) + "px;width:" + (tx1 - tx0) + "px;height:30px;z-index:" + (10 + trY1 + 40) + ";background-image:" + FENCE + ";"; hw.appendChild(fe);
    var HR = [{ c: "#8a5a31", m: "#2b1d14", r: "#c43c2d", dur: 6.2, del: -1, ln: .3 }, { c: "#d9b27a", m: "#f3e9d2", r: "#2f6fb8", dur: 5.1, del: -3.4, ln: .58 }, { c: "#3a3a40", m: "#111", r: "#e8c13a", dur: 7.3, del: -5, ln: .86 }], hwid = Math.round(S * .6);
    HR.forEach(function (r) {
      var d = document.createElement("div"), fy = trY0 + (trY1 - trY0) * r.ln;
      d.innerHTML = horse(r.c, r.m, r.r, false); put(d, tx0 + 8, fy - hwid * .72, hwid, 10 + Math.round(fy), "hrun");
      d.style.setProperty("--d", (tx1 - tx0 - hwid - 16) + "px"); d.style.animationDuration = r.dur + "s"; d.style.animationDelay = r.del + "s";
    });
    /* Pedro, balles de foin, feu de camp */
    var pe = document.createElement("button"); pe.setAttribute("aria-label", "Pedro"); pe.innerHTML = pedroHTML();
    pe.addEventListener("click", function () { neigh(); speak("Pedro", pedroQuote(), "pedro"); });
    put(pe, stable.x - S * .78, yF + band * .3, Math.max(56, S * .3), 10 + Math.round(yF + band * .3) + 2, "pedro");
    for (k = 0; k < 3; k++) { var hb = document.createElement("div"); hb.innerHTML = '<svg viewBox="0 0 10 7" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + B(1, 1, 8, 5, "#e5c15d") + R(3, 1, 1, 5, "#c9a23d") + R(6, 1, 1, 5, "#c9a23d") + '</svg>'; put(hb, stable.x + S * (.62 + k * .17), yF + band * .06 - (k === 1 ? 6 : 0), 34, 10 + yF + 3 - (k === 1 ? 1 : 0), "deco"); }
    var fr = mkFire(hw, Math.round(12.0 * S), Math.round(yF + band * .16), Math.max(46, Math.round(S * .3)), "dyn2"); fr.style.zIndex = 10 + Math.round(yF + band * .16);
    /* arbres sur le relief */
    var r2 = rng(13), tries = 0, placed = 0, want = Math.round(Wh / (S * .55)), tw0 = S * .3, spots = [];
    function blocked(x, y, w) {
      var bad = false;
      fh.concat([stable]).forEach(function (b) { if (Math.abs(x - b.x) < Math.max(b.S * .62, 95) + w && y > b.fy - b.S * .95 - 4 && y < b.fy + b.S * .5) bad = true; });
      if (x > gs.x - gs.S * .6 && x < gs.x + gs.S * .6) bad = true;
      if (x > tx0 - S * .3 && x < tx1 + S * .3 && y > yF - 10) bad = true;
      if (Math.abs(x - 2.55 * S) < S * .4 && y > yF - 6) bad = true;
      if (Math.abs(x - 12.0 * S) < S * .3 && y > yF - 6) bad = true;
      if (x < 1.6 * S && y > yF - 10) bad = true;
      return bad;
    }
    while (placed < want && tries++ < 3000) {
      var x = 14 + r2() * (Wh - 28), top = T(x), y, onHill = top < yF - 8;
      if (onHill) { if (Math.abs(T(x + 6) - T(x - 6)) / 12 > .8) continue; if (HGOLD.some(function (g) { return x / S > g[0] && x / S < g[1]; }) && Math.abs(T(x + 12) - T(x - 12)) > 1) continue; y = top + 6 + r2() * Math.min(34, (yF - top) * .3); }
      else y = yF + r2() * band * .08 - 2;
      var depth = vclamp((y - yB) / (yF - yB), 0, 1), tw = Math.round(tw0 * (.62 + .38 * depth));
      if (blocked(x, y, tw * .5)) continue;
      var clash = false; spots.forEach(function (s) { if (Math.abs(s.x - x) < (s.w + tw) * .5 && Math.abs(s.y - y) < tw * .7) clash = true; }); if (clash) continue;
      spots.push({ x: x, y: y, w: tw });
      var t = document.createElement("div"); t.innerHTML = TREE; put(t, x, y, tw, 10 + Math.round(y) - 1, "deco"); placed++;
    }
  }
  function hSmoke(x, y, z) {
    var d = document.createElement("div"); d.className = "smoke dyn2"; d.style.left = Math.round(x) + "px"; d.style.top = Math.round(y) + "px"; d.style.zIndex = z;
    for (var k = 0; k < 3; k++) { var i = document.createElement("i"); i.style.animationDelay = (k * 1.07) + "s"; d.appendChild(i); }
    hw.appendChild(d);
  }

  /* ---- dessin du terrain de l'hippodrome ---- */
  function wheatRow(x0, x1, yb, g, hmin, hmax) {
    var x, h;
    for (x = x0; x < x1; x += 2) {
      h = hmin + Math.floor(g() * (hmax - hmin + 1));
      Q(x, yb - h, 1, h, "#c99a26"); Q(x + 1, yb - h + 1, 1, h - 1, "#e0b03a");
      Q(x - 1, yb - h - 3, 3, 4, "#e8c24a"); Q(x, yb - h - 4, 1, 1, "#f6dc7a"); Q(x - 1, yb - h - 2, 1, 1, "#b8862a"); Q(x + 1, yb - h - 1, 1, 1, "#b8862a");
    }
  }
  function paintHippo(cv, Wh, H, T, o) {
    var ctx = sizeCv(cv, Wh, H), LW = cv.width, LH = cv.height, g = rng(61), x, y, i, c, S = o.S, yF = o.yF, vy = Math.round((yF - 4) / PX), fc = ["#ff5a5a", "#ffffff", "#ff9ad0", "#ffd84a"];
    cc = ctx; ctx.clearRect(0, 0, LW, LH);
    /* collines : herbe au sommet, ble sur les pentes */
    for (x = 0; x < LW; x++) {
      var xp = x * PX + PX / 2, ty = T(xp), y0 = Math.round(ty / PX); if (ty >= yF - 2) continue;
      var xs = xp / S, gold = HGOLD.some(function (r) { return xs >= r[0] && xs <= r[1]; });
      var flat = Math.abs(T(xp + PX * 3) - T(xp - PX * 3)) < 2.5, slope = Math.abs(T(xp + PX * 2) - T(xp - PX * 2)) / (4 * PX), cliff = slope > 1.9, cap = flat ? 10 : 2;
      Q(x, y0 - 1, 1, 1, gold && !flat ? "#8a5a1a" : "#2f7a30");
      if (cliff) {
        var wb = Math.round(o.LV.M / PX) + 4; Q(x, y0, 1, 2, "#c8c8cf");
        for (y = y0 + 2; y < vy + 2; y++) { if (y < wb) { var d = y - y0 - 2, mort = d % 3 === 2 || (x + ((d / 3 | 0) % 2 ? 3 : 0)) % 6 === 0; Q(x, y, 1, 1, mort ? "#85858e" : (d > 30 ? "#9a9aa3" : "#a9a9b0")); } else Q(x, y, 1, 1, y - wb < 3 ? "#3f8f33" : "#559f3d"); }
      } else if (gold) {
        Q(x, y0, 1, 2, flat ? "#8be06a" : "#f0cd6a");
        for (y = y0 + 2; y < vy + 2; y++) { var dd = y - y0; if (dd < cap && flat) { Q(x, y, 1, 1, dd < 7 ? "#6fc653" : "#62b546"); continue; } var q = dd - (flat ? cap : 2); Q(x, y, 1, 1, q % 6 === 5 ? "#b8862a" : (q % 12 < 6 ? "#e8bd4e" : "#dfb040")); }
      } else {
        Q(x, y0, 1, 2, "#8be06a");
        for (y = y0 + 2; y < vy + 2; y++) { var d2 = y - y0; Q(x, y, 1, 1, d2 < 7 ? "#6fc653" : (d2 < 26 ? "#62b546" : "#559f3d")); }
      }
    }
    for (i = 0; i < LW * LH * .03; i++) { x = Math.floor(g() * LW); y = Math.floor(g() * vy); var tt = T(x * PX); if (y > tt / PX + 12 && HGOLD.some(function (r) { return x * PX / S >= r[0] && x * PX / S <= r[1]; })) { Q(x, y, 1, 1, g() < .5 ? "#f6dc7a" : "#c99a2a"); Q(x, y + 1, 1, 1, "#e0b03a"); } }
    for (i = 0; i < LW * LH / 520; i++) { x = Math.round(g() * LW); y = Math.round(g() * vy); c = fc[Math.floor(g() * 4)]; var tg = T(x * PX); if (y > tg / PX + 5 && y < tg / PX + 9 && Math.abs(T(x * PX + 8) - T(x * PX - 8)) < 3 && !HGOLD.some(function (r) { return x * PX / S >= r[0] && x * PX / S <= r[1]; })) { Q(x + 1, y, 1, 1, c); Q(x, y + 1, 1, 1, c); Q(x + 2, y + 1, 1, 1, c); Q(x + 1, y + 2, 1, 1, c); Q(x + 1, y + 1, 1, 1, "#fff3a6"); } }
    /* vallee */
    for (x = 0; x < LW; x++) {
      var vv = vy + Math.round(Math.sin((x + o.off) / 40) * 1.2 + Math.sin((x + o.off) / 13) * .6);
      Q(x, vv - 1, 1, 1, "#2f7a30"); Q(x, vv, 1, 2, "#86d870");
      for (y = vv + 2; y < LH; y++) Q(x, y, 1, 1, y < vv + 8 ? "#6fc653" : "#68bd4b");
    }
    var v0 = vy;
    for (i = 0; i < LW * (LH - v0) * .07; i++) Q(g() * LW, v0 + 3 + g() * (LH - v0 - 3), 1, 1, g() < .5 ? "#78cc58" : "#5fb143");
    for (i = 0; i < LW * (LH - v0) / 90; i++) { x = g() * LW; y = v0 + 4 + g() * (LH - v0 - 4); Q(x, y, 1, 2, "#3f8f33"); Q(x + 2, y, 1, 2, "#3f8f33"); Q(x + 1, y + 1, 1, 1, "#3f8f33"); }
    for (i = 0; i < LW * (LH - v0) / 150; i++) { x = Math.round(g() * LW); y = Math.round(v0 + 5 + g() * (LH - v0 - 5)); c = fc[Math.floor(g() * 4)]; Q(x + 1, y, 1, 1, c); Q(x, y + 1, 1, 1, c); Q(x + 2, y + 1, 1, 1, c); Q(x + 1, y + 2, 1, 1, c); Q(x + 1, y + 1, 1, 1, "#fff3a6"); }
    /* route pavee (comme au village) */
    var rx0 = 0, rx1 = LW, ry0 = o.rdY0 / PX, rh = (o.rdY1 - o.rdY0) / PX, xx, yy, row = 0, tx0 = o.tx0 / PX, tx1 = o.tx1 / PX, ty0 = o.trY0 / PX, th = (o.trY1 - o.trY0) / PX;
    Q(rx0, ry0 - 1.5, rx1, rh + 3, "#9c8b6c");
    o.houses.forEach(function (b) { cobbleEll(b.x / PX, (b.fy - 1) / PX, b.S * .6 / PX, b.S * .14 / PX, g, false); });
    Q(rx0, ry0, rx1, rh, "#cdbf9e");
    ctx.save(); ctx.beginPath(); ctx.rect(0, Math.round(ry0), LW, Math.round(rh)); ctx.clip();
    for (yy = ry0; yy < ry0 + rh; yy += 3, row++) for (xx = row % 2 ? 1 : -1; xx < LW; xx += 3) if (g() > .08) { Q(xx, yy, 2, 2, g() < .5 ? "#ddd2b8" : "#d6caae"); Q(xx, yy + 2, 2, 1, "#bfb08f"); }
    ctx.restore();
    o.houses.forEach(function (b) { cobbleEll(b.x / PX, (b.fy - 1) / PX, b.S * .6 / PX, b.S * .14 / PX, g, true); });
    /* champ de ble au pied de la colline gauche */
    var wy = Math.round((o.rdY0 - 4) / PX);
    for (i = 0; i < 3; i++) wheatRow(Math.round(1.55 * S / PX), Math.round(3.9 * S / PX), wy - i * 3, g, 6 + i, 8 + i);
    for (i = 0; i < 2; i++) wheatRow(Math.round(13.9 * S / PX), Math.round(15.6 * S / PX), wy - i * 3, g, 6 + i, 8 + i);
    /* piste en terre */
    Q(tx0 - 1.5, ty0 - 1.5, tx1 - tx0 + 3, th + 3, "#9a7a46"); Q(tx0, ty0, tx1 - tx0, th, "#cfa56b");
    for (yy = ty0 + 2; yy < ty0 + th; yy += 3) Q(tx0, yy, tx1 - tx0, 1, "#bf9560");
    for (i = 0; i < (tx1 - tx0) * th / 14; i++) Q(tx0 + g() * (tx1 - tx0), ty0 + g() * th, 1, 1, g() < .5 ? "#dcb77e" : "#b78a55");
    var fxx0 = Math.round(9.05 * S / PX) - 1;
    for (yy = 0; yy < th; yy++) { Q(fxx0, ty0 + yy, 2, 1, yy % 2 ? "#fff" : "#222"); Q(fxx0 + 2, ty0 + yy, 2, 1, yy % 2 ? "#222" : "#fff"); }
    Q(tx0 + 4, ty0, 1, th, "#f3ead8");
    /* barriere du fond */
    var by = ty0 - 1;
    Q(tx0, by - 4, tx1 - tx0, 1, O); Q(tx0, by - 3, tx1 - tx0, 2, "#f3ead8"); Q(tx0, by - 1, tx1 - tx0, 1, "#9c8b6c");
    for (xx = tx0; xx <= tx1; xx += 8) { Q(xx - 1, by - 6, 3, 7, O); Q(xx, by - 6, 1, 6, "#f3ead8"); }
  }


  /* ---------- Ecurie ---------- */
  var HORSES = [{ n: "Tornade", c: "#8a5a31", m: "#2b1d14", q: "Hiiiii !" }, { n: "Biscotte", c: "#d9b27a", m: "#f3e9d2", q: "Hrrrrr..." }, { n: "Eclair", c: "#3a3a40", m: "#111", q: "Hiii-hiii !" }];
  (function () {
    var box = $("stalls");
    HORSES.forEach(function (h) {
      var b = document.createElement("button"); b.className = "stall"; b.innerHTML = horse(h.c, h.m, null, true) + '<span class="tag">' + h.n + '</span>';
      b.addEventListener("click", function () { neigh(); b.classList.remove("happy"); void b.offsetWidth; b.classList.add("happy"); popOn(b, h.q + " ♥"); }); box.appendChild(b);
    });
    $("sPedro").innerHTML = pedroHTML();
    $("sPedro").addEventListener("click", function () { speak("Pedro", pedroQuote(), "pedro"); });
    $("sBack").addEventListener("click", function () { SFX.back(); stableV.classList.remove("show"); dlg.classList.remove("show"); });
  })();
  function openStable() { stableV.classList.add("show"); setTimeout(function () { if (stableV.classList.contains("show")) speak("Pedro", ["Bienvenue dans mon ecurie ! Caresse-les, ils adorent ca.", "Et si tu veux courir, le circuit est juste dehors !"], "pedro"); }, 300); }

  /* ---------- Course contre un bot ---------- */
  var rs = { st: "idle", me: 0, bot: 0, v: 0, t0: 0, last: 0, diff: 1, raf: 0, tok: 0 }, rMe = $("rMe"), rBot = $("rBot"), rMsg = $("rMsg"), rGo = $("rGo");
  rMe.innerHTML = horse("#8a5a31", "#2b1d14", "#2f6fb8"); rBot.innerHTML = horse("#3a3a40", "#111", "#c43c2d");
  function say(t) { rMsg.textContent = t; }
  function drawRace() { rMe.style.left = (4 + rs.me * .7) + "%"; rBot.style.left = (4 + rs.bot * .7) + "%"; }
  function resetRace() {
    cancelAnimationFrame(rs.raf); rs.tok++; rs.st = "idle"; rs.me = rs.bot = rs.v = 0; drawRace(); rMe.classList.add("still"); rBot.classList.add("still");
    say("Choisis la difficulte, puis martele GALOPE ! (ou la barre espace)"); rGo.textContent = "PARTIR";
  }
  function closeRace(silent) { raceV.classList.remove("show"); resetRace(); if (!silent) SFX.back(); }
  function openRace() { raceV.classList.add("show"); resetRace(); }
  function startRace() {
    resetRace(); rs.st = "countdown"; var tok = rs.tok, st = ["3", "2", "1"], i = 0; rGo.textContent = "GALOPE !";
    (function tick() {
      if (tok !== rs.tok) return;
      if (i < 3) { say(st[i]); beep(440, 140, .06, "square"); i++; setTimeout(tick, 750); }
      else { say("GALOPE ! GALOPE ! GALOPE !"); beep(880, 260, .07, "square"); rs.st = "run"; rs.t0 = rs.last = performance.now(); rMe.classList.remove("still"); rBot.classList.remove("still"); rs.raf = requestAnimationFrame(loop); }
    })();
  }
  function loop(now) {
    var dt = Math.min(.05, (now - rs.last) / 1000), t = (now - rs.t0) / 1000; rs.last = now;
    rs.v = Math.max(0, rs.v - rs.v * 1.6 * dt); rs.me += rs.v * dt;
    rs.bot += Math.max(2, [8.5, 10.5, 12.8][rs.diff] + Math.sin(t * 1.7) * 1.6 + Math.sin(t * 4.3) * .8 - (t < 1.2 ? 3 : 0)) * dt;
    rMe.classList.toggle("still", rs.v < .8); drawRace();
    if (rs.me >= 100 || rs.bot >= 100) return finishRace(now);
    rs.raf = requestAnimationFrame(loop);
  }
  function finishRace(now) {
    rs.st = "done"; var win = rs.me >= rs.bot, tm = ((now - rs.t0) / 1000).toFixed(1); rs.me = Math.min(100, rs.me); rs.bot = Math.min(100, rs.bot); drawRace();
    rMe.classList.add("still"); rBot.classList.add("still"); rGo.textContent = "REJOUER";
    if (win) { say("🏆 Victoire ! " + tm + " s — Pedro est fier de toi !"); seq([523, 659, 784, 1047], 110, 130, .06); }
    else { say("Perdu... le bot gagne en " + tm + " s. Revanche ?"); seq([330, 294, 262], 160, 160, .06); }
  }
  function tap() { if (rs.st === "run") { rs.v = Math.min(16, rs.v + 3); noise(35, .05, 600); } else if (rs.st === "idle" || rs.st === "done") startRace(); }
  rGo.addEventListener("pointerdown", function (e) { e.preventDefault(); tap(); });
  $("rQuit").addEventListener("click", function () { closeRace(); });
  raceV.querySelectorAll("#rDiff .pbtn").forEach(function (b) { b.addEventListener("click", function () { if (rs.st === "run" || rs.st === "countdown") return; rs.diff = +b.getAttribute("data-d"); raceV.querySelectorAll("#rDiff .pbtn").forEach(function (o) { o.classList.toggle("on", o === b); }); }); });
  addEventListener("keydown", function (e) { if (raceV.classList.contains("show") && (e.code === "Space" || e.code === "ArrowRight" || e.code === "Enter")) { e.preventDefault(); if (!e.repeat) tap(); } });
  /* ================= Clavier, clics sur le sol, redimensionnement ================= */
  hw.addEventListener("click", function (e) {
    if (e.target !== hw) return; var wr = hw.getBoundingClientRect();
    burst(partsH, (e.clientX - wr.left) / PX, (e.clientY - wr.top) / PX, ["#ffd84a", "#fff", "#e3a31c", "#78cc58"], 8); beep(600 + Math.random() * 200, 40, .03, "square");
  });
  vw.addEventListener("click", function (e) { if (e.target === vw) groundClickV(e); });
  addEventListener("keydown", function (e) {
    if (artl.style.display !== "block") return;
    var k = e.key, ov = raceV.classList.contains("show") || stableV.classList.contains("show");
    if (k === "Escape") {
      if (raceV.classList.contains("show")) closeRace(); else if (stableV.classList.contains("show")) { stableV.classList.remove("show"); closeDlg(true); SFX.back(); } else if (dlg.classList.contains("show")) closeDlg();
      return;
    }
    if (ov || dlg.classList.contains("show")) return;
    if (k === "ArrowRight") vsc.scrollBy({ left: Math.round(innerWidth * .6), behavior: "smooth" }); else if (k === "ArrowLeft") vsc.scrollBy({ left: -Math.round(innerWidth * .6), behavior: "smooth" }); else if (k === "m" || k === "M") musicBtn.click();
  });
  var rzT = 0;
  function onResize() { clearTimeout(rzT); rzT = setTimeout(function () { if (artl.style.display === "block") { hideTip(); lay(); } }, 120); }
  addEventListener("resize", onResize); addEventListener("orientationchange", onResize);
  /* ================= Glisser sur le cote (telephone) : village <-> hippodrome ================= */
  var sw = { x: 0, y: 0, on: false, lock: false, dx: 0, t: 0, swallow: 0 }, hintShown = false;
  function swRestore() { world.style.transition = scene2.style.transition = ""; world.style.transform = curScene === "h" ? "translateX(-100%)" : ""; scene2.style.transform = curScene === "h" ? "translateX(0)" : "translateX(100%)"; }
  artl.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1 || raceV.classList.contains("show") || stableV.classList.contains("show")) { sw.on = false; return; }
    sw.x = e.touches[0].clientX; sw.y = e.touches[0].clientY; sw.on = true; sw.lock = false; sw.dx = 0; sw.t = Date.now();
  }, { passive: true });
  artl.addEventListener("touchmove", function (e) {
    if (!sw.on) return; var dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y, Wd = innerWidth;
    if (!sw.lock && curScene === "v" && (dx >= 0 || !vAtEnd())) { if (Math.abs(dx) > 10 || Math.abs(dy) > 12) sw.on = false; return; }
    if (!sw.lock) { sw.on = false; return; }
    if (!sw.lock) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.3) { sw.lock = true; hideTip(); world.style.transition = scene2.style.transition = "none"; }
      else { if (Math.abs(dy) > 12) sw.on = false; return; }
    }
    dx = curScene === "v" ? Math.min(0, Math.max(-Wd, dx)) : Math.max(0, Math.min(Wd, dx)); sw.dx = dx;
    var base = curScene === "v" ? 0 : -Wd; world.style.transform = "translateX(" + (base + dx) + "px)"; scene2.style.transform = "translateX(" + (base + Wd + dx) + "px)";
  }, { passive: true });
  function swEnd() {
    if (!sw.on) return; sw.on = false; if (!sw.lock) return;
    sw.swallow = Date.now() + 350; world.style.transition = scene2.style.transition = "";
    var dx = sw.dx, fast = Math.abs(dx) / Math.max(1, Date.now() - sw.t) > .5, right = (curScene === "v" && dx < 0) || (curScene === "h" && dx > 0);
    if (right && (Math.abs(dx) > innerWidth * .22 || (fast && Math.abs(dx) > 30))) walkTo(curScene === "v" ? "h" : "v"); else swRestore();
  }
  artl.addEventListener("touchend", swEnd); artl.addEventListener("touchcancel", swEnd);
  artl.addEventListener("click", function (e) { if (Date.now() < sw.swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
  function swipeHint() { return; if (hintShown || !(window.matchMedia && matchMedia("(pointer: coarse)").matches)) return; hintShown = true; setTimeout(function () { if (curScene === "v" && artl.style.display === "block") pop(innerWidth / 2, innerHeight - 70, "◀︎ Glisse vers la gauche : hippodrome"); }, 1200); }
  window.__showArticleland = showArticleland;
  /* depuis la boutique de cookies de la gare : va au village, fait defiler jusqu'a la fabrique et y entre */
  window.__yyGoFactory = function () {
    showArticleland();
    setTimeout(function () { if (cookieEl && vsc) { try { vsc.scrollTo({ left: Math.max(0, parseFloat(cookieEl.style.left) - vsc.clientWidth / 2 + cookieEl.offsetWidth / 2), behavior: "smooth" }); } catch (e) { vsc.scrollLeft = parseFloat(cookieEl.style.left) - vsc.clientWidth / 2; } } }, 1100);
    setTimeout(function () { if (cookieEl) cookieEl.click(); else if (window.__openCookie) window.__openCookie(); }, 2500);
  };
  addEventListener("resize", function () { if (artl.style.display === "block") { lay(); } });
})();
