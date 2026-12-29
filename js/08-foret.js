(function () {
  "use strict";
  /* ================================================================
     LA FORET : etape entre la gare et Articleland
     gare -> foret -> (montgolfiere rouge) -> Articleland   et retour : Articleland -> foret -> gare
     (la cabane et le chemin vers le dirigeable du desert viendront plus tard, a droite de la foret)
     ================================================================ */
  var O = "#2b1d14";
  function R(x, y, w, h, c, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (ex || "") + '/>'; }
  function B(x, y, w, h, c) { return R(x - 1, y - 1, w + 2, h + 2, O) + R(x, y, w, h, c); }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function svg(vb, inner, cls) { return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg"' + (cls ? ' class="' + cls + '"' : '') + '>' + inner + '</svg>'; }
  function blob(cx, cy, r, c) { var o = "", y, hw; for (y = -r; y <= r; y++) { hw = Math.round(Math.sqrt(r * r - y * y)); o += R(cx - hw, cy + y, hw * 2 + 1, 1, c); } return o; }
  function canopy(bl, pal, seed) {
    var g = rng(seed), o = "";
    bl.forEach(function (b) { o += blob(b[0], b[1], b[2] + 1, O); });
    bl.forEach(function (b) { o += blob(b[0], b[1], b[2], pal.dark); });
    bl.forEach(function (b) { o += blob(b[0] - 1, b[1] - 1, b[2] - 1, pal.base); });
    bl.forEach(function (b) { o += blob(b[0] - Math.round(b[2] * .3), b[1] - Math.round(b[2] * .35), Math.max(1, Math.round(b[2] * .42)), pal.light); });
    bl.forEach(function (b) { for (var k = 0; k < b[2]; k++) { var a = g() * 6.28, d = g() * b[2] * .8; o += R(Math.round(b[0] + Math.cos(a) * d), Math.round(b[1] + Math.sin(a) * d), 1, 1, g() < .5 ? pal.dark : pal.light); } });
    return o;
  }
  var PALS = [
    { base: "#4fae3f", dark: "#2f7a30", light: "#82d65a" }, { base: "#5cbb48", dark: "#348a38", light: "#92e064" },
    { base: "#3f9a3a", dark: "#256a2e", light: "#74c85a" }, { base: "#e0883a", dark: "#a8501e", light: "#ffc25a" }
  ];
  function oak(seed, pal) {
    var o = R(24, 70, 16, 3, "rgba(0,0,0,.18)") + B(27, 36, 10, 36, "#7a4e2a") + B(24, 68, 5, 4, "#7a4e2a") + B(35, 68, 5, 4, "#7a4e2a") + R(30, 40, 1, 12, "#5a3a22") + R(34, 46, 1, 14, "#5a3a22") + R(29, 60, 2, 1, "#9a6a3a") + R(31, 62, 1, 6, "#5a3a22");
    o += R(30, 52, 5, 7, O) + R(31, 53, 3, 5, "#120a05") + B(20, 30, 8, 3, "#7a4e2a") + B(36, 28, 9, 3, "#7a4e2a");
    return svg("0 0 64 74", o + canopy([[32, 24, 17], [17, 32, 11], [47, 32, 11], [24, 12, 10], [41, 12, 10], [32, 38, 8]], pal, seed), "fo-treesvg");
  }
  function pine(seed) {
    var tiers = [[2, 16, 10], [14, 18, 13], [28, 20, 16], [42, 22, 19]], o = R(14, 76, 20, 3, "rgba(0,0,0,.18)") + B(21, 60, 6, 18, "#7a4e2a") + R(23, 62, 1, 12, "#5a3a22"), t, r, hw;
    tiers.forEach(function (T) { for (r = 0; r < T[1]; r++) { hw = Math.round(T[2] * (r + 1) / T[1]); o += R(24 - hw - 1, T[0] + r, hw * 2 + 2, 1, O); } });
    tiers.forEach(function (T) { for (r = 0; r < T[1]; r++) { hw = Math.round(T[2] * (r + 1) / T[1]); o += R(24 - hw, T[0] + r, hw * 2, 1, "#2f8a4a") + R(24 + Math.round(hw * .3), T[0] + r, Math.round(hw * .7), 1, "#226a38") + R(24 - hw, T[0] + r, Math.min(2, hw), 1, "#4fb060"); } });
    return svg("0 0 48 80", o, "fo-treesvg");
  }
  function birch(seed) {
    var g = rng(seed), o = R(14, 72, 12, 3, "rgba(0,0,0,.18)") + B(17, 28, 6, 46, "#efeadb") + R(17, 28, 1, 46, "#d8d2be"), y;
    for (y = 34; y < 72; y += 6) o += R(17 + Math.floor(g() * 2), y, 3, 1, O) + R(20, y + 3, 2, 1, "#8a8678");
    return svg("0 0 40 76", o + B(11, 40, 7, 2, "#efeadb") + canopy([[20, 18, 12], [10, 24, 8], [30, 24, 8], [20, 8, 7]], { base: "#8fd25a", dark: "#5aa83e", light: "#c4f08a" }, seed), "fo-treesvg");
  }
  function bush(seed) { return svg("0 0 30 18", canopy([[9, 11, 6], [21, 11, 6], [15, 8, 6]], PALS[seed % 3], seed)); }
  function tuft(seed) { var g = rng(seed), o = "", x; for (x = 1; x < 13; x += 3) { var h = 3 + Math.floor(g() * 4); o += R(x, 8 - h, 1, h, O) + R(x + 1, 8 - h + 1, 1, h - 1, g() < .5 ? "#4fae3f" : "#82d65a"); } return svg("0 0 14 8", o); }
  function flower(c) { return svg("0 0 7 10", R(3, 4, 1, 6, "#2f7a30") + R(1, 7, 2, 1, "#4fae3f") + R(4, 8, 2, 1, "#4fae3f") + R(2, 1, 3, 3, c) + R(3, 0, 1, 5, c) + R(1, 2, 5, 1, c) + R(3, 2, 1, 1, "#ffd24a")); }
  function mush(c) { return svg("0 0 11 10", B(3, 0, 5, 2, c) + B(1, 2, 9, 3, c) + R(3, 3, 2, 1, "#fff") + R(7, 2, 1, 1, "#fff") + R(5, 0, 1, 1, "#fff") + B(4, 5, 3, 4, "#f2e8c8")); }
  function rock() { return svg("0 0 22 12", R(0, 10, 22, 2, "rgba(0,0,0,.2)") + B(2, 4, 18, 7, "#a9a9b0") + B(5, 1, 12, 4, "#c8c8cf") + R(3, 8, 18, 3, "#85858e") + R(6, 2, 5, 1, "#e8e8ee") + R(4, 4, 6, 1, "#4fae3f") + R(12, 3, 4, 1, "#4fae3f")); }
  function stump() { return svg("0 0 18 14", R(1, 12, 16, 2, "rgba(0,0,0,.2)") + B(2, 4, 14, 8, "#8a5a31") + R(2, 11, 14, 1, "#5a3a22") + B(1, 1, 16, 4, "#c9a066") + R(4, 2, 10, 2, "#a47a44") + R(7, 2, 4, 1, "#c9a066") + R(5, 6, 1, 4, "#5a3a22") + R(12, 6, 1, 5, "#5a3a22")); }
  function log() { return svg("0 0 26 12", R(1, 10, 24, 2, "rgba(0,0,0,.2)") + B(0, 3, 24, 7, "#7a4e2a") + R(0, 4, 24, 1, "#9a6a3a") + R(0, 9, 24, 1, "#5a3a22") + B(19, 2, 6, 8, "#c9a066") + R(21, 4, 2, 4, "#a47a44") + R(4, 3, 7, 1, "#4fae3f") + R(14, 3, 3, 1, "#4fae3f")); }
  function pond(seed) {
    var o = "", y, hw, g = rng(seed), k;
    for (y = 0; y < 22; y++) { hw = Math.round(36 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 11) / 11.5, 2)))); o += R(36 - hw - 1, y + 1, hw * 2 + 2, 1, O); }
    for (y = 0; y < 22; y++) { hw = Math.round(36 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 11) / 11.5, 2)))); o += R(36 - hw, y + 1, hw * 2, 1, y < 8 ? "#6cc4ee" : (y < 15 ? "#4aa4de" : "#3584c4")); }
    o += R(10, 8, 8, 1, "rgba(255,255,255,.55)") + R(40, 12, 10, 1, "rgba(255,255,255,.4)") + R(24, 16, 6, 1, "rgba(255,255,255,.35)");
    [[16, 12, 8], [52, 10, 7], [34, 15, 6]].forEach(function (p) { o += blob(p[0], p[1], 0, "#000") + R(p[0] - p[2] / 2, p[1] - 1, p[2], 3, O) + R(p[0] - p[2] / 2 + 1, p[1], p[2] - 2, 2, "#4fae3f") + R(p[0] - p[2] / 2 + 1, p[1], p[2] - 2, 1, "#82d65a"); });
    o += R(51, 7, 3, 3, "#ff8ab0") + R(52, 6, 1, 1, "#ffd24a") + R(8, -6, 1, 16, "#2f7a30") + R(10, -3, 1, 13, "#2f7a30") + R(7, -8, 3, 5, "#7a4e2a") + R(11, -5, 3, 5, "#7a4e2a") + R(60, -4, 1, 14, "#2f7a30") + R(62, -7, 3, 5, "#7a4e2a");
    return svg("0 -9 72 33", o);
  }
  function frog() { return svg("0 0 10 7", B(1, 3, 8, 3, "#4fc03a") + B(2, 0, 2, 3, "#4fc03a") + B(6, 0, 2, 3, "#4fc03a") + R(2, 1, 1, 1, "#fff") + R(7, 1, 1, 1, "#fff") + R(2, 1, 1, 1, O, ' opacity=".0"') + R(3, 5, 4, 1, "#7ae85a") + R(4, 4, 2, 1, "#c0453a")); }
  function squirrel() {
    return svg("0 0 14 14", '<g class="fo-tail">' + B(0, 2, 4, 9, "#c9783a") + R(1, 3, 1, 5, "#e8a060") + B(1, 0, 3, 3, "#c9783a") + '</g>' + B(4, 6, 6, 6, "#b8643a") + R(5, 7, 3, 4, "#f2e8c8") + B(8, 3, 4, 4, "#b8643a") + R(8, 1, 1, 2, "#b8643a") + R(11, 1, 1, 2, "#b8643a") + R(10, 4, 1, 1, O) + R(12, 5, 1, 1, O) + R(5, 11, 2, 1, O) + R(8, 11, 2, 1, O));
  }
  function snail() { return svg("0 0 12 8", B(0, 5, 11, 2, "#c9b27a") + B(1, 1, 6, 5, "#d98a3a") + R(3, 2, 2, 2, "#ffc25a") + R(8, 3, 1, 2, "#c9b27a") + R(10, 2, 1, 1, "#c9b27a") + R(9, 2, 1, 1, O)); }
  function butterfly(c) { return svg("0 0 9 6", '<g class="fo-wing">' + R(0, 0, 4, 3, c) + R(0, 3, 3, 3, c) + R(5, 0, 4, 3, c) + R(6, 3, 3, 3, c) + R(1, 1, 1, 1, "#fff") + R(7, 1, 1, 1, "#fff") + '</g>' + R(4, 0, 1, 6, O)); }
  function bird() { return svg("0 0 9 4", R(0, 1, 3, 1, O) + R(1, 0, 1, 1, O) + R(3, 2, 3, 1, O) + R(6, 1, 3, 1, O) + R(7, 0, 1, 1, O)); }

  /* le canard-cheval : corps de cheval alezan, tete de colvert (collier blanc, bec jaune), aile blanche, queue a plume, pieds palmes */
  function duckHorse(still, rider) {
    var coat = "#a8693a", coatD = "#7a4a25", coatL = "#c88850", mane = "#4a3020", wh = "#fbf6e6", whD = "#d8d0b8", gr = "#2f8a4a", grL = "#5cc070", o = "", i;
    function legs(f, far) {
      var xs = f === "A" ? [7, 11, 23, 27] : (f === "B" ? [9, 13, 21, 25] : [8, 12, 23, 27]), r = "";
      xs.forEach(function (x, k) {
        var isFar = (k === 0 || k === 2); if (isFar !== far) return;
        var c = isFar ? "#8a5a2e" : coat;
        r += B(x, 21, 3, 10, c) + R(x, 26, 3, 1, isFar ? "#6a4222" : coatD) + R(x + 1, 22, 1, 3, isFar ? "#a8723e" : coatL);
        r += B(x - 2, 31, 8, 2, "#ff9a2a") + R(x - 2, 31, 8, 1, "#ffc25a") + R(x + 1, 32, 1, 1, "#c96a10") + R(x + 3, 32, 1, 1, "#c96a10");
      });
      return r;
    }
    function grp(cls, inner) { return '<g' + (cls ? ' class="' + cls + '"' : '') + '>' + inner + '</g>'; }
    /* pattes lointaines */
    o += still ? grp("", legs("S", true)) : grp("fo-f1", legs("A", true)) + grp("fo-f2", legs("B", true));
    /* queue : crin sombre + plume de canard recourbee */
    o += B(0, 13, 6, 4, mane) + B(0, 16, 4, 7, mane) + R(1, 14, 3, 1, "#6a4a30") + R(1, 18, 1, 4, "#6a4a30") + B(1, 7, 3, 7, wh) + R(2, 8, 1, 4, whD) + B(3, 5, 3, 3, wh);
    /* corps */
    o += B(5, 12, 24, 10, coat) + R(6, 13, 22, 2, coatL) + R(5, 20, 24, 2, coatD) + R(7, 17, 1, 1, coatD) + R(24, 17, 1, 1, coatD);
    /* encolure arquee + crin */
    o += B(24, 5, 7, 9, coat) + R(26, 6, 4, 1, coatL) + R(24, 4, 2, 11, mane) + R(23, 6, 1, 3, mane) + R(23, 11, 1, 3, mane);
    /* aile blanche sur le flanc */
    o += B(9, 13, 12, 8, wh) + R(10, 15, 10, 1, "#e6dfc6") + R(10, 17, 9, 1, "#e6dfc6") + R(9, 21, 2, 2, whD) + R(12, 21, 2, 2, whD) + R(15, 21, 2, 2, whD) + R(18, 21, 2, 1, whD) + R(7, 16, 3, 2, wh);
    /* cavalier (en bleu, chapeau dore) */
    if (rider) o += B(14, 4, 5, 9, "#3b6fb8") + B(15, 12, 2, 7, "#2f5a98") + B(14, -1, 5, 5, "#e8b98a") + R(13, -2, 7, 1, "#ffd24a") + R(14, -3, 5, 1, "#ffd24a") + R(18, 1, 1, 1, O) + R(19, 5, 8, 1, coatD) + R(26, 6, 1, 3, coatD);
    /* tete de colvert */
    o += B(27, -2, 11, 8, gr) + R(28, -1, 9, 1, grL) + R(35, 2, 3, 3, "#3aa058") + R(27, 5, 11, 1, "#256a38");
    o += B(29, -4, 2, 2, gr) + B(33, -4, 2, 2, gr) + R(29, -3, 1, 1, grL);
    o += B(26, 6, 12, 2, wh) + R(27, 7, 10, 1, whD);
    o += B(38, 1, 7, 3, "#f2c83a") + R(38, 1, 7, 1, "#ffe27a") + R(38, 4, 6, 1, "#d9a82a") + R(42, 2, 1, 1, "#a87a10") + R(44, 2, 1, 2, "#d9a82a");
    o += R(32, 0, 3, 3, "#ffffff") + R(33, 1, 2, 2, O) + R(33, 1, 1, 1, "#ffffff");
    /* pattes proches */
    o += still ? grp("", legs("S", false)) : grp("fo-f1", legs("A", false)) + grp("fo-f2", legs("B", false));
    return svg("-2 -9 49 45", o, "fo-dh" + (still ? " fo-still" : ""));
  }

  /* la montgolfiere ROUGE (meme ballon que celui du port, en rouge) */
  var BAL_RED = { m: "#e0432f", d: "#a8281f", s: "#f5d33a" }, BAL_SPECIAL = { m: "#8a4de8", d: "#5a2fb0", s: "#7ae8d0", dots: true };
  function balloonRed(pal) {
    pal = pal || BAL_RED;
    var o = "", ink = "#0a0510", cx = 25, cy = 28, rx = 23, ry = 27, y, x, w, st;
    function rc(x, y, w, h, f) { o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"/>'; }
    for (y = -ry; y <= ry; y++) { w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); rc(cx - w - 1, cy + y, w * 2 + 2, 1, ink); }
    for (y = -ry + 1; y <= ry - 1; y++) {
      w = Math.round((rx - 1) * Math.sqrt(1 - (y * y) / (ry * ry)));
      rc(cx - w, cy + y, w * 2, 1, pal.m);
      for (st = -3; st <= 3; st++) { x = Math.round(cx + st * 6.2 - 1.5); if (Math.abs(st * 6.2) < w - 1) rc(x, cy + y, 3, 1, (st % 2) ? pal.s : pal.d); }
    }
    if (pal.dots) [[16, 14], [30, 9], [22, 24], [35, 28], [14, 36], [27, 42], [37, 16], [19, 47]].forEach(function (d) { rc(d[0], d[1], 3, 3, "#fff"); rc(d[0] + 1, d[1] + 1, 1, 1, "#fff3a0"); });
    rc(cx - 1, cy - ry + 1, 2, ry * 2 - 2, "#111");
    for (y = -18; y <= -2; y++) rc(cx - 13 + Math.round(Math.abs(y + 10) * .2), cy + y, 3, 1, "rgba(255,255,255,.25)");
    for (y = 0; y < 8; y++) { rc(cx - 10 + Math.round(y * .5), cy + 24 + y, 1, 1, "#3a2a1a"); rc(cx + 9 - Math.round(y * .5), cy + 24 + y, 1, 1, "#3a2a1a"); }
    rc(cx, cy + 27, 1, 5, "#3a2a1a");
    o += '<g class="fo-flame">'; rc(cx - 1, 54, 3, 4, "#ffb02e"); rc(cx, 52, 1, 4, "#fff3a0"); o += '</g>';
    rc(cx - 8, 58, 16, 9, ink); rc(cx - 7, 59, 14, 7, "#f39c2c"); rc(cx - 7, 59, 14, 2, "#ffc060"); rc(cx - 7, 63, 14, 1, "#c9761a");
    return svg("0 0 50 68", o);
  }
  function sack() { return svg("0 0 12 10", B(1, 2, 10, 7, "#c9a066") + R(4, 0, 4, 3, "#a47a44") + R(2, 5, 8, 1, "#a47a44") + R(3, 3, 1, 1, "#e0bc82")); }
  /* le petit chemin (vu de dessus-perspective) qui part de la route vers la cabane du mongolfier */
  function trailSVG() {
    var o = "", g = rng(9), y, t, hw, cx, i, side;
    for (y = 0; y < 50; y++) {
      t = y / 49; hw = Math.round(4 + 16 * t); cx = Math.round(20 + 70 * t + 6 * Math.sin(t * 8));
      o += R(cx - hw - 1, y, hw * 2 + 2, 1, "#8a6a3a") + R(cx - hw, y, hw * 2, 1, "#c9a066") + R(cx - hw, y, 2, 1, "#a47a44") + R(cx + hw - 2, y, 2, 1, "#a47a44");
      if (y % 5 < 2) o += R(cx - 2, y, 4, 1, "#d9b27a");
      if (g() < .12) o += R(cx - hw + 3 + Math.floor(g() * (hw * 2 - 6)), y, 2, 1, "#8a6a3a");
    }
    for (i = 0; i < 16; i++) {
      y = Math.floor(g() * 48); t = y / 49; hw = Math.round(4 + 16 * t); cx = Math.round(20 + 70 * t + 6 * Math.sin(t * 8)); side = g() < .5 ? -1 : 1;
      o += R(cx + side * (hw + 2), y - 2, 1, 3, "#2f7a30") + R(cx + side * (hw + 3), y - 1, 1, 2, "#5cbb48");
    }
    return svg("0 0 120 50", o);
  }
  /* la cabane du mongolfier : toit en champignon */
  function hutSVG() {
    return svg("0 0 36 36", R(2, 33, 32, 3, "rgba(0,0,0,.2)") + B(6, 18, 24, 16, "#d9b27a") + R(6, 22, 24, 1, "#c9a066") + R(6, 28, 24, 1, "#c9a066") +
      B(15, 24, 7, 10, "#7a4e2a") + R(20, 29, 1, 1, "#ffd24a") + B(8, 21, 5, 5, "#9fdcf4") + R(10, 21, 1, 5, O) + R(8, 23, 5, 1, O) +
      B(26, 0, 4, 6, "#a9a9b0") + B(1, 8, 34, 11, "#d9362b") + B(6, 4, 24, 6, "#d9362b") + R(2, 9, 32, 1, "#f06a55") +
      R(3, 11, 3, 3, "#fff") + R(14, 6, 4, 3, "#fff") + R(25, 11, 4, 3, "#fff") + R(10, 14, 3, 2, "#fff") + R(21, 15, 3, 2, "#fff") + R(31, 14, 2, 2, "#fff"));
  }
  /* un canard avec un champignon sur la tete (cap = couleur du chapeau, scarf = echarpe optionnelle) */
  function duckMush(cap, scarf) {
    var W = "#fbf6e6", WD = "#e6dfc6", OR = "#ff9a2a", o = "";
    o += R(3, 37, 26, 2, "rgba(0,0,0,.18)");
    o += B(2, 18, 5, 6, W) + B(5, 16, 22, 17, W) + R(8, 21, 11, 8, WD) + R(8, 29, 12, 1, WD);
    o += B(11, 13, 9, 5, W);
    o += B(10, 6, 12, 9, W) + R(17, 9, 2, 2, O) + R(17, 9, 1, 1, "#fff") + B(20, 11, 9, 3, OR) + R(20, 11, 9, 1, "#ffc25a");
    if (scarf) o += B(9, 15, 14, 3, scarf) + R(9, 15, 14, 1, "#6a98d8") + B(10, 17, 3, 5, scarf);
    o += B(9, 33, 6, 3, OR) + R(9, 33, 6, 1, "#ffc25a") + B(17, 33, 6, 3, OR) + R(17, 33, 6, 1, "#ffc25a");
    o += B(7, 0, 16, 7, cap) + B(10, -2, 10, 3, cap) + R(8, 1, 14, 1, "rgba(255,255,255,.28)") + R(9, 3, 3, 3, "#fff") + R(15, 0, 3, 2, "#fff") + R(19, 3, 3, 3, "#fff") + R(12, -1, 2, 1, "#fff");
    return svg("-1 -3 32 42", o);
  }
  /* l'interieur de la maison du mongolfier */
  function mgBG() {
    var g = rng(5), o = R(0, 0, 160, 90, "#5a3a22"), x, i;
    for (x = 0; x < 160; x += 8) o += R(x, 0, 1, 72, "#4a2f1a") + R(x + 1, 0, 1, 72, "#6e4a2c");
    for (i = 0; i < 36; i++) o += R(Math.floor(g() * 160), Math.floor(g() * 70), 2, 1, "#4a2f1a");
    /* fenetre sur le ciel + ballons de la flotte */
    o += B(100, 8, 48, 46, "#9fdcf4") + R(101, 9, 46, 22, "#c8ecf8") + R(123, 8, 2, 46, "#8a5a31") + R(100, 31, 48, 2, "#8a5a31") + R(106, 17, 12, 3, "#fff") + R(110, 15, 6, 3, "#fff") + R(132, 22, 10, 3, "#fff");
    o += blob(111, 40, 6, O) + blob(111, 40, 5, "#d9362b") + R(110, 46, 2, 3, "#3a2a1a") + blob(136, 28, 5, O) + blob(136, 28, 4, "#4a90e2") + R(135, 33, 2, 2, "#3a2a1a") + blob(118, 25, 3, O) + blob(118, 25, 2, "#f5d33a") + blob(139, 46, 4, O) + blob(139, 46, 3, "#5cbb48");
    /* sol */
    o += R(0, 70, 160, 20, "#7a4e2a") + R(0, 70, 160, 2, "#3a2615");
    for (x = 0; x < 160; x += 20) o += R(x, 72, 1, 18, "#5a3a22");
    /* carte du monde + epingles */
    o += B(8, 12, 42, 30, "#efdcbc") + R(10, 14, 38, 26, "#7ab8e8") + blob(20, 25, 6, "#86d664") + blob(31, 29, 7, "#68b84a") + blob(40, 21, 4, "#86d664") + blob(25, 34, 3, "#68b84a");
    o += R(19, 23, 2, 2, "#d9362b") + R(30, 27, 2, 2, "#d9362b") + R(39, 19, 2, 2, "#d9362b") + R(24, 33, 2, 2, "#d9362b") + R(14, 29, 2, 2, "#d9362b");
    /* etagere avec cordages et lanterne */
    o += B(56, 34, 38, 3, "#a47a44") + blob(64, 30, 4, O) + blob(64, 30, 3, "#d9b27a") + blob(76, 30, 4, O) + blob(76, 30, 3, "#c9a066") + B(84, 26, 7, 8, "#e0432f");
    o += R(78, 0, 1, 12, O) + B(75, 12, 7, 9, "#ffd24a") + R(77, 14, 3, 5, "#fff3a0");
    /* paniers de nacelle au sol */
    o += B(6, 58, 16, 12, "#a47a44") + R(6, 62, 16, 1, "#7a4e2a") + R(6, 66, 16, 1, "#7a4e2a") + B(26, 62, 12, 8, "#8a5a31") + R(26, 65, 12, 1, "#5a3a22");
    return '<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + o + '</svg>';
  }
  function mgHTML() {
    return '<div class="fo-mg" id="foMg" role="dialog" aria-label="Chez le mongolfier"><div class="fo-mg-bg">' + mgBG() + '</div>' +
      '<button type="button" class="fo-mgkid k1" id="foMgK1" aria-label="Un petit canard">' + duckMush("#e8a030") + '</button>' +
      '<button type="button" class="fo-mgkid k2" id="foMgK2" aria-label="Un petit canard">' + duckMush("#b67aff") + '</button>' +
      '<button type="button" class="fo-mgduck" id="foMgDuck" aria-label="Le mongolfier">' + duckMush("#d9362b", "#3b6fb8") + '</button>' +
      '<button type="button" class="fo-mgkid k3" id="foMgK3" aria-label="La mamie canard">' + duckMush("#7ad0ff", "#ff8ab0") + '</button>' +
      '<button type="button" class="fo-btn fo-cv-back" id="foMgBack">←︎ Retourner au chemin</button><div class="fo-cv-msg" id="foMgMsg"></div>' +
      '<div class="fo-mgd" id="foMgD"><div class="nm">Le mongolfier</div><div class="tx" id="foMgTx"></div><div class="bt"><button type="button" class="fo-btn" id="foMgFn" hidden>Embarquer pour Fungan</button><button type="button" class="fo-btn" id="foMgNext">Suite ▶︎</button></div></div></div>';
  }

  /* ---- tuiles de fond (parallaxe) ---- */
  function uri(w, h, inner) { return 'url("data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges" preserveAspectRatio="none">' + inner + '</svg>') + '")'; }
  function farTile() {
    var g = rng(11), o = "", x, i;
    for (x = 0; x < 200; x++) { var y = 66 + Math.round(8 * Math.sin(x / 22) + 4 * Math.sin(x / 9)); o += R(x, y, 1, 100 - y, "#9fd3a8"); }
    for (i = 0; i < 26; i++) { var tx = Math.round(g() * 198), th = 12 + Math.round(g() * 16); o += R(tx, 74 - th, 3, th + 4, "#86c398") + blob(tx + 1, 74 - th, 4 + Math.round(g() * 3), "#86c398"); }
    return uri(200, 100, o);
  }
  function midTile() {
    var g = rng(23), o = "", i;
    for (i = 0; i < 16; i++) { var tx = 4 + Math.round(g() * 190), th = 30 + Math.round(g() * 28), w = 3 + Math.round(g() * 2); o += R(tx, 100 - th, w, th, "#4f9a5c") + R(tx, 100 - th, 1, th, "#3f8a4c") + blob(tx + 1, 100 - th, 8 + Math.round(g() * 5), "#5fae68"); }
    for (i = 0; i < 20; i++) o += blob(Math.round(g() * 200), 100, 6 + Math.round(g() * 4), "#58a862");
    return uri(200, 100, o);
  }
  function canopyTile() {
    var g = rng(7), o = "", i, y;
    o += R(0, 0, 160, 7, "#2f7a30");
    for (i = 0; i < 12; i++) { var cx = 6 + i * 13 + Math.round(g() * 4), r = 6 + Math.round(g() * 6); o += blob(cx, 4, r + 1, O) ; }
    for (i = 0; i < 12; i++) { var cx2 = 6 + i * 13 + Math.round(g() * 4), r2 = 6 + Math.round(g() * 6); o += blob(cx2, 3, r2, i % 3 ? "#2f7a30" : "#256a2e") + blob(cx2 - 1, 2, Math.round(r2 * .6), "#4fae3f"); }
    for (i = 0; i < 6; i++) { var lx = 10 + Math.round(g() * 140); y = 12 + Math.round(g() * 8); o += R(lx, 8, 1, y - 6, "#2f7a30") + R(lx - 1, y, 3, 2, "#4fae3f") + R(lx - 1, y, 3, 1, "#82d65a"); }
    return uri(160, 40, o);
  }
  function grassFront() {
    var g = rng(31), o = "", x;
    for (x = 0; x < 160; x += 2) { var h = 4 + Math.round(g() * 9); o += R(x, 30 - h, 1, h + 2, O) + R(x + 1, 30 - h + 1, 1, h, g() < .5 ? "#3f9a3a" : "#5cbb48"); }
    for (x = 0; x < 6; x++) { var fx = 6 + Math.round(g() * 148); o += R(fx, 14, 1, 16, "#2f7a30") + R(fx - 2, 12, 2, 1, "#4fae3f") + R(fx + 1, 10, 2, 1, "#4fae3f") + R(fx - 3, 8, 3, 1, "#82d65a"); }
    return uri(160, 30, o);
  }
  function groundSVG(N, seed) {
    var g = rng(seed), o = "", x, y, cy, i;
    o += R(0, 0, N, 10, "#86d870") + R(0, 10, N, 22, "#5cbb48") + R(0, 32, N, 28, "#4aa83c");
    for (i = 0; i < N * 0.9; i++) { x = Math.floor(g() * N); y = Math.floor(g() * 60); o += R(x, y, 1 + Math.floor(g() * 2), 1, y < 10 ? "#a4ea8e" : (g() < .5 ? "#3f9a3a" : "#74c85a")); }
    for (x = 0; x < N; x++) {
      cy = 42 + Math.round(5 * Math.sin(x / 55 + 1) + 2.5 * Math.sin(x / 19));
      o += R(x, cy - 8, 1, 17, "#c9a066") + R(x, cy - 8, 1, 2, "#a47a44") + R(x, cy + 7, 1, 2, "#a47a44") + R(x, cy - 7, 1, 1, "#e0bc82");
      if (g() < .06) o += R(x, cy - 4 + Math.floor(g() * 8), 2, 1, "#8a6a3a");
    }
    for (i = 0; i < N / 18; i++) { x = Math.floor(g() * N); y = 40 + Math.floor(g() * 10); o += R(x, y, 2, 1, "#8a6a3a") + R(x, y + 1, 2, 1, "#a47a44"); }
    return svg("0 0 " + N + " 60", o);
  }

  /* ---- DOM ---- */
  var CSS = ':host{all:initial}*{box-sizing:border-box}' +
    '.fo{position:fixed;inset:0;z-index:2147483300;display:none;overflow:hidden;overscroll-behavior:none;background:linear-gradient(to bottom,#9fdcf4 0,#c8ecf8 40%,#e6f6e8 62%,#86d870 62%);font-family:"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif;opacity:0;transition:opacity .6s ease;-webkit-tap-highlight-color:transparent;--ink:#2b1d14}' +
    '.fo.on{display:block}.fo.show{opacity:1}' +
    '.fo-sun{position:absolute;left:68%;top:6%;width:min(16vmin,130px);height:min(16vmin,130px);background:radial-gradient(circle,#fffbe0 0,#ffe98a 38%,rgba(255,233,138,0) 70%);border-radius:50%;pointer-events:none}' +
    '.fo-layer{position:absolute;left:0;bottom:30%;background-repeat:repeat-x;background-position:left bottom;background-size:auto 100%;image-rendering:pixelated;pointer-events:none;will-change:transform}' +
    '.fo-far{height:34%;bottom:36%;opacity:.9}.fo-mid{height:44%;bottom:30%}' +
    '.fo-clouds{position:absolute;inset:0;pointer-events:none}.fo-cloud{position:absolute;image-rendering:pixelated;animation:fo-cl 90s linear infinite}' +
    '@keyframes fo-cl{from{transform:translateX(-30vw)}to{transform:translateX(130vw)}}' +
    '.fo-beams{position:absolute;inset:0;pointer-events:none;opacity:.5;background:repeating-linear-gradient(112deg,rgba(255,250,200,0) 0,rgba(255,250,200,.34) 3%,rgba(255,250,200,0) 8%,rgba(255,250,200,0) 17%);-webkit-mask-image:linear-gradient(to bottom,#000 0,transparent 78%);mask-image:linear-gradient(to bottom,#000 0,transparent 78%);animation:fo-bm 16s ease-in-out infinite alternate}' +
    '@keyframes fo-bm{from{transform:translateX(-2%);opacity:.34}to{transform:translateX(3%);opacity:.58}}' +
    '.fo-scroll{position:absolute;inset:0;z-index:1;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x;overscroll-behavior:none;cursor:grab}' +
    '.fo-scroll::-webkit-scrollbar{display:none}.fo-scroll.drag{cursor:grabbing}' +
    '.fo-world{position:relative;height:100%}' +
    '.fo-ground{position:absolute;left:0;bottom:0;pointer-events:none;image-rendering:pixelated}.fo-ground svg,.fo-it svg{width:100%;height:auto;display:block;shape-rendering:crispEdges;overflow:visible}' +
    '.fo-it{position:absolute;image-rendering:pixelated}.fo-it.fo-click{cursor:pointer}' +
    '.fo-it.fo-click:hover svg{filter:brightness(1.1)}' +
    '.fo-destroy .fo-chop{cursor:crosshair}.fo-destroy .fo-chop:hover .fo-treesvg{filter:drop-shadow(0 0 3px #ff5a3a) brightness(1.12)}.fo-chop.fo-hit .fo-treesvg{animation:fo-chop .25s steps(3) 1}@keyframes fo-chop{25%{transform:translateX(-3px) rotate(-1.2deg)}75%{transform:translateX(3px) rotate(1.2deg)}}' +
    '.fo-front{position:absolute;left:0;bottom:0;top:0;z-index:2;pointer-events:none;will-change:transform}' +
    '.fo-fg{position:absolute;left:0;right:0;image-rendering:pixelated;background-repeat:repeat-x;background-size:auto 100%}' +
    '.fo-fx{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden}' +
    '.fo-ff{position:absolute;width:5px;height:5px;background:#fff9a8;box-shadow:0 0 8px 3px rgba(255,244,130,.7);animation:fo-ff 4s ease-in-out infinite alternate}' +
    '@keyframes fo-ff{0%{opacity:.15;transform:translate(0,0)}50%{opacity:1}100%{opacity:.3;transform:translate(26px,-18px)}}' +
    '.fo-bf{position:absolute;width:26px;animation:fo-bf 22s linear infinite}.fo-bf svg{width:100%;height:auto;display:block;shape-rendering:crispEdges}' +
    '@keyframes fo-bf{0%{transform:translate(-8vw,0)}25%{transform:translate(28vw,-6vh)}50%{transform:translate(58vw,4vh)}75%{transform:translate(86vw,-5vh)}100%{transform:translate(112vw,2vh)}}' +
    '.fo-wing{transform-box:fill-box;transform-origin:50% 50%;animation:fo-wg .22s steps(2) infinite alternate}@keyframes fo-wg{from{transform:scaleX(1)}to{transform:scaleX(.25)}}' +
    '.fo-bd{position:absolute;width:30px;animation:fo-bd 34s linear infinite}.fo-bd svg{width:100%;height:auto;display:block;shape-rendering:crispEdges;animation:fo-bdf .5s steps(1) infinite}' +
    '@keyframes fo-bd{from{transform:translateX(-10vw)}to{transform:translateX(112vw)}}@keyframes fo-bdf{0%{transform:translateY(0)}50%{transform:translateY(4px)}}' +
    '.fo-lf{position:absolute;top:-3vh;width:7px;height:7px;background:#e0883a;box-shadow:inset -2px -2px 0 #a8501e;animation:fo-lf 14s linear infinite}' +
    '@keyframes fo-lf{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(40px,55vh) rotate(180deg)}100%{transform:translate(-20px,108vh) rotate(380deg)}}' +
    '.fo-tail{transform-box:fill-box;transform-origin:30% 90%;animation:fo-tl 1.6s ease-in-out infinite alternate}@keyframes fo-tl{from{transform:rotate(-8deg)}to{transform:rotate(10deg)}}' +
    '.fo-ripple{position:absolute;border:2px solid rgba(255,255,255,.55);border-radius:50%;pointer-events:none;animation:fo-rp 3.6s ease-out infinite}@keyframes fo-rp{from{transform:scale(.2);opacity:.9}to{transform:scale(1.2);opacity:0}}' +
    '.fo-snail{animation:fo-sn 40s linear infinite alternate}@keyframes fo-sn{from{transform:translateX(0)}to{transform:translateX(70px)}}' +
    '.fo-bob{animation:fo-bobk 2.6s ease-in-out infinite alternate}@keyframes fo-bobk{from{transform:translateY(0)}to{transform:translateY(-4px)}}' +
    '.fo-dh{overflow:visible;shape-rendering:crispEdges}.fo-dh .fo-f2{opacity:0}.fo-run .fo-f1{animation:fo-fa .26s steps(1) infinite}.fo-run .fo-f2{animation:fo-fb .26s steps(1) infinite}' +
    '@keyframes fo-fa{0%{opacity:1}50%{opacity:0}}@keyframes fo-fb{0%{opacity:0}50%{opacity:1}}' +
    '.fo-idle{animation:fo-idle 3.2s ease-in-out infinite alternate}@keyframes fo-idle{from{transform:translateY(0)}to{transform:translateY(-2px)}}' +
    '.fo-sign{position:absolute;display:flex;flex-direction:column;align-items:center;cursor:pointer}' +
    '.fo-plank{position:relative;isolation:isolate;padding:4px 14px;background:#efdcbc;color:#3a2615;border:3px solid #3a2615;font-family:Georgia,"Times New Roman",serif;font-weight:700;font-size:clamp(.62rem,1.5vw,.82rem);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;box-shadow:3px 3px 0 rgba(0,0,0,.28);transition:background .15s}' +
    '.fo-sign:hover .fo-plank{background:#fff1c9}' +
    '.fo-post{width:10px;background:linear-gradient(90deg,#8a5a31 0,#8a5a31 70%,#5a3a22 70%);border:2px solid #2b1d14;border-top:0;box-shadow:3px 0 0 rgba(0,0,0,.18)}' +
    '.fo-title{position:absolute;z-index:4;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);width:auto;max-width:94%;text-align:center;pointer-events:none}' +
    '.fo-title h1{display:inline-block;margin:0;background:#5a3a22;border:4px solid #2b1d14;box-shadow:inset 0 0 0 3px #8a5a31,4px 4px 0 rgba(0,0,0,.35);padding:5px 14px;color:#ffe9a8;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;font:700 clamp(11px,3vw,16px)/1.4 \"Courier New\",Courier,monospace;text-shadow:none}' +
    '.fo-title.gone{opacity:1;transform:translateX(-50%)}' +
    '@media(max-width:520px){.fo-title{top:calc(58px + env(safe-area-inset-top))}}' +
    '.fo-btn{font-family:Georgia,"Times New Roman",serif;font-size:14px;color:#2b1d14;background:#f4efe3;border:3px solid #111;padding:8px 14px;cursor:pointer;outline:none;touch-action:pan-x pan-y;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111}' +
    '.fo-btn:hover{background:#fffaf0}.fo-btn:active{transform:translate(3px,3px);box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,1px 1px 0 #111}' +
    '.fo-back{position:absolute;left:calc(14px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));z-index:5}' +
    '.fo-arrow{position:absolute;top:50%;z-index:5;width:44px;height:56px;margin-top:-28px;padding:0;font-size:20px;opacity:.9}.fo-al{left:calc(8px + env(safe-area-inset-left))}.fo-ar{right:calc(8px + env(safe-area-inset-right))}.fo-arrow.hid{display:none}' +
    '.fo-hint{position:absolute;left:50%;bottom:calc(5vh + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;padding:8px 14px;background:#f7f3ea;border:3px solid #111;box-shadow:4px 4px 0 #111;font:700 12px "Courier New",monospace;letter-spacing:2px;text-transform:uppercase;color:#2b1d14;transition:opacity .6s;white-space:nowrap}.fo-hint.hid{opacity:0;pointer-events:none}' +
    '.fo-dlg{position:absolute;left:50%;bottom:calc(5vh + env(safe-area-inset-bottom));transform:translateX(-50%) translateY(16px);z-index:8;width:min(620px,92vw);background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #111;padding:16px 22px;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}' +
    '.fo-dlg.on{opacity:1;pointer-events:auto;transform:translateX(-50%)}.fo-dlg .nm{font:700 15px Georgia,serif;letter-spacing:.12em;color:#a3241a;text-transform:uppercase;margin-bottom:6px}.fo-dlg .tx{font-size:clamp(.95rem,2.3vw,1.15rem);line-height:1.5;color:#2a2118;min-height:2.6em}' +
    '.fo-dlg .bt{display:flex;gap:10px;margin-top:12px}' +
    '.fo-say{position:absolute;z-index:7;max-width:min(230px,56vw);padding:7px 10px;pointer-events:none;font:700 12px/1.35 "Courier New",monospace;color:#111;background:#f4efe3;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,3px 3px 0 #111;transform:translate(-50%,-100%)}' +
    '.fo-ride{position:fixed;inset:0;z-index:2147483620;opacity:0;pointer-events:none;overflow:hidden;background:linear-gradient(to bottom,#9fdcf4 0,#d4f0fa 45%,#86d870 45%);transition:opacity .5s ease}.fo-ride.on{opacity:1;pointer-events:auto}' +
    '.fo-rl{position:absolute;left:0;width:200%;background-repeat:repeat-x;background-size:auto 100%;image-rendering:pixelated;animation:fo-rl linear infinite}@keyframes fo-rl{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
    '.fo-rdh{position:absolute;left:50%;bottom:20%;width:min(60vw,420px);transform:translateX(-50%);animation:fo-rb .26s steps(2) infinite alternate}@keyframes fo-rb{from{transform:translateX(-50%) translateY(0)}to{transform:translateX(-50%) translateY(-1.8vh)}}' +
    '.fo-rdh svg{width:100%;height:auto;display:block;overflow:visible;shape-rendering:crispEdges}' +
    '.fo-rtx{position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:3;font:700 clamp(1.3rem,5vw,2.6rem) Georgia,serif;color:#ffd84a;text-transform:uppercase;letter-spacing:.06em;text-shadow:3px 0 #2b1d14,-3px 0 #2b1d14,0 3px #2b1d14,0 -3px #2b1d14,3px 3px #2b1d14,-3px 3px #2b1d14,3px -3px #2b1d14,-3px -3px #2b1d14,5px 5px 0 #a3241a;opacity:0;white-space:nowrap}' +
    '.fo-dust{position:absolute;bottom:19%;width:14px;height:14px;background:#e8dcc0;animation:fo-du .7s ease-out forwards}@keyframes fo-du{from{opacity:.9;transform:translate(0,0) scale(.6)}to{opacity:0;transform:translate(-90px,-18px) scale(1.8)}}' +
    '.fo-cave{position:absolute;inset:0;z-index:9;background:#1b1226;opacity:0;pointer-events:none;transition:opacity .5s ease;overflow:hidden}.fo-cave.on{opacity:1;pointer-events:auto}' +
    '.fo-cv-bg{position:absolute;inset:0}.fo-cv-bg svg{width:100%;height:100%;display:block}' +
    '.fo-bat{position:absolute;width:clamp(34px,5vw,56px);top:18%;left:-10%;animation:fo-bt 16s linear infinite;pointer-events:none}.fo-bat svg{width:100%;height:auto;display:block;shape-rendering:crispEdges}' +
    '@keyframes fo-bt{0%{left:-10%;top:24%}30%{left:30%;top:10%}60%{left:60%;top:30%}100%{left:112%;top:14%}}' +
    '.fo-wg{transform-box:fill-box;transform-origin:50% 50%;animation:fo-fl .18s steps(2) infinite alternate}@keyframes fo-fl{from{transform:scaleY(1)}to{transform:scaleY(.35)}}' +
    '.fo-cryb{position:absolute;width:clamp(40px,8vw,84px);padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 0 10px currentColor);animation:fo-cg 2.6s ease-in-out infinite alternate;transition:transform .15s}.fo-cryb svg{width:100%;height:auto;display:block;shape-rendering:crispEdges}' +
    '.fo-cryb:hover{transform:translateY(-5px) scale(1.06)}.fo-cryb.ring{animation:fo-rg .6s ease-out}' +
    '@keyframes fo-cg{from{filter:drop-shadow(0 0 5px currentColor)}to{filter:drop-shadow(0 0 16px currentColor)}}@keyframes fo-rg{0%{transform:scale(1.25);filter:drop-shadow(0 0 28px currentColor) brightness(1.6)}100%{transform:scale(1);filter:drop-shadow(0 0 10px currentColor)}}' +
    '.fo-cryb.c0{left:10%;bottom:17%}.fo-cryb.c1{left:27%;bottom:25%}.fo-cryb.c2{left:44%;bottom:19%}.fo-cryb.c3{left:61%;bottom:26%}.fo-cryb.c4{left:77%;bottom:16%}' +
    '.fo-chest{position:absolute;left:50%;bottom:5%;transform:translateX(-50%);width:clamp(62px,11vw,120px);padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 4px 0 rgba(0,0,0,.4))}.fo-chest svg{width:100%;height:auto;display:block;shape-rendering:crispEdges}.fo-chest.open{filter:drop-shadow(0 0 16px #ffd24a)}.fo-chest:hover{filter:brightness(1.15)}' +
    '.fo-eyesb{position:absolute;right:6%;top:44%;width:clamp(30px,5vw,52px);padding:0;border:0;background:none;cursor:pointer;animation:fo-bl 5s infinite}.fo-eyesb svg{width:100%;height:auto;display:block;shape-rendering:crispEdges}@keyframes fo-bl{0%,46%,52%,100%{opacity:1}49%{opacity:0}}.fo-eyes{animation:fo-bl 5s infinite}' +
    '.fo-cry{animation:fo-cg2 2.4s ease-in-out infinite alternate}@keyframes fo-cg2{from{opacity:.78}to{opacity:1}}.fo-glint{animation:fo-gl 3s ease-in-out infinite alternate}@keyframes fo-gl{from{opacity:.35}to{opacity:1}}' +
    '.fo-cv-back{position:absolute;left:calc(14px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));z-index:3}' +
    '.fo-cv-msg{position:absolute;left:50%;top:calc(14% + env(safe-area-inset-top));transform:translateX(-50%) translateY(-8px);z-index:3;width:min(560px,90vw);padding:10px 16px;background:#f7f3ea;border:3px solid #111;box-shadow:4px 4px 0 #111;font:700 14px/1.45 Georgia,serif;color:#2a2118;text-align:center;opacity:0;pointer-events:none;transition:opacity .3s,transform .3s}.fo-cv-msg.on{opacity:1;transform:translateX(-50%)}' +
    '.fo-toaster{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);width:clamp(170px,36vw,360px);padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 6px 0 rgba(0,0,0,.45))}.fo-toaster svg{width:100%;height:auto;display:block;shape-rendering:crispEdges;overflow:visible}' +
    '.fo-toaster:hover{transform:translateX(-50%) translateY(-3px)}.fo-toaster.shake{animation:fo-tsk .5s steps(9) 1}' +
    '@keyframes fo-tsk{0%,100%{transform:translateX(-50%)}15%{transform:translateX(calc(-50% - 7px)) rotate(-2deg)}35%{transform:translateX(calc(-50% + 7px)) rotate(2deg)}55%{transform:translateX(calc(-50% - 5px))}75%{transform:translateX(calc(-50% + 5px))}}' +
    '.fo-flame{animation:fo-fk .22s steps(2) infinite alternate;transform-box:fill-box;transform-origin:50% 100%}@keyframes fo-fk{from{transform:scaleY(1)}to{transform:scaleY(.7) translateX(1px)}}' +
    '.fo-peyes{animation:fo-pby 5.5s steps(1) infinite}@keyframes fo-pby{0%,93%,100%{opacity:1}95%,97%{opacity:0}}' +
    '.fo-rdb{position:absolute;left:50%;bottom:30%;width:min(34vw,240px);transform:translateX(-50%);animation:fo-rise 1.8s cubic-bezier(.2,.7,.3,1) forwards}' +
    '@keyframes fo-rise{from{transform:translateX(-50%) translateY(45vh)}to{transform:translateX(-50%) translateY(0)}}' +
    '.fo-rdb svg{width:100%;height:auto;display:block;overflow:visible;shape-rendering:crispEdges;animation:fo-bsw 1.6s ease-in-out infinite alternate;transform-origin:50% 100%}@keyframes fo-bsw{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}' +
    '.fo-mg{position:absolute;inset:0;z-index:9;background:#3a2615;opacity:0;pointer-events:none;transition:opacity .5s ease;overflow:hidden}.fo-mg.on{opacity:1;pointer-events:auto}' +
    '.fo-mg-bg{position:absolute;inset:0}.fo-mg-bg svg{width:100%;height:100%;display:block}' +
    '.fo-mgduck{position:absolute;left:44%;bottom:27%;width:clamp(120px,22vw,240px);padding:0;border:0;background:none;cursor:pointer;animation:fo-bobk 2.4s ease-in-out infinite alternate}' +
    '.fo-mgkid{position:absolute;bottom:26%;width:clamp(54px,9vw,96px);padding:0;border:0;background:none;cursor:pointer;animation:fo-bobk 1.7s ease-in-out infinite alternate}' +
    '.fo-mgkid.k1{left:20%}.fo-mgkid.k2{left:29%;animation-delay:-.8s}.fo-mgkid.k3{left:72%;animation-delay:-.4s;width:clamp(70px,12vw,120px)}' +
    '.fo-mgduck svg,.fo-mgkid svg{width:100%;height:auto;display:block;shape-rendering:crispEdges;overflow:visible}.fo-mgduck:hover svg,.fo-mgkid:hover svg{filter:brightness(1.08)}' +
    '.fo-mgd{position:absolute;left:50%;bottom:calc(3% + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;width:min(640px,92vw);background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #111;padding:14px 20px}' +
    '.fo-mgd .nm{font:700 15px Georgia,serif;letter-spacing:.12em;color:#a3241a;text-transform:uppercase;margin-bottom:6px}.fo-mgd .tx{font-size:clamp(.95rem,2.3vw,1.15rem);line-height:1.5;color:#2a2118;min-height:3.2em}.fo-mgd .bt{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin-top:10px}' +
    '.fo-fn{position:absolute;inset:0;z-index:9;opacity:0;pointer-events:none;transition:opacity .5s ease;overflow:hidden;background:linear-gradient(to bottom,#2b1a55 0,#6a3488 32%,#d8668a 58%,#ffb48a 76%,#7d6c9c 76%)}.fo-fn.on{opacity:1;pointer-events:auto}' +
    '.fo-fn .fo-title h1{background:#3a2060;color:#ffe9a8;border-color:#150a2a;box-shadow:inset 0 0 0 3px #6a3a98,4px 4px 0 rgba(0,0,0,.35)}.fo-fn .fo-title{transition:opacity .8s}' +
    '.fo-fn .fo-ff{background:#9ff0ff;box-shadow:0 0 8px 3px rgba(120,230,255,.7)}.fo-fn .fo-ff:nth-child(3n){background:#ffb0f0;box-shadow:0 0 8px 3px rgba(255,150,230,.7)}' +
    
    '.fo-walk{animation:fo-wk 16s linear infinite}@keyframes fo-wk{0%{transform:translateX(0)}40%,50%{transform:translateX(90px)}90%,100%{transform:translateX(0)}}' +
    '.fo-hab{position:relative;aspect-ratio:1}.fo-hab img{position:absolute;bottom:0;left:0;width:100%;height:100%;object-fit:contain;object-position:bottom}.fo-hab .fo-prof{opacity:0}' +
    '.fo-walk .fo-face{animation:fo-face 16s step-end infinite}.fo-walk .fo-prof{animation:fo-prof 16s step-end infinite}' +
    '@keyframes fo-face{0%{opacity:0}40%{opacity:1}50%{opacity:0}90%,100%{opacity:1}}' +
    '@keyframes fo-prof{0%{opacity:1;transform:scaleX(1)}40%{opacity:0}50%{opacity:1;transform:scaleX(-1)}90%,100%{opacity:0;transform:scaleX(-1)}}' +
    '.fo-glow svg{filter:drop-shadow(0 0 10px rgba(255,226,122,.65))}'+

    '@media (max-aspect-ratio:1/1){.fo-mgduck{left:calc(50% - min(27vw,21vh));width:min(54vw,42vh);bottom:27%}.fo-mgkid{width:min(24vw,17vh)}.fo-mgkid.k1{left:0}.fo-mgkid.k2{left:12%}.fo-mgkid.k3{left:70%;width:min(30vw,21vh)}}' +
    '@media (prefers-reduced-motion:reduce){.fo *,.fo-ride *{animation:none !important}}';

  var host = null, root = null, el = {}, W = { n: 0, u: 4, w: 0 }, built = false, open = false, riding = false, drag = null, noClick = false, dlgOn = false, sayTimer = 0, rideTimers = [], caveOn = false, mgOn = false, mgI = 0, rideBal = null, fnOn = false, fdrag = null, FW = { u: 4, off: 0 }, caveSeq = [], chestOpen = false, actx = null;

  function q(id) { return root.getElementById ? root.getElementById(id) : root.querySelector("#" + id); }
  function build() {
    if (host) return;
    host = document.createElement("div"); host.id = "forest-host"; document.body.appendChild(host);
    root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.innerHTML = '<style>' + CSS + '</style><div class="fo" id="fo" role="dialog" aria-label="La foret">' +
      '<div class="fo-sun"></div><div class="fo-clouds" id="foClouds"></div>' +
      '<div class="fo-layer fo-far" id="foFar"></div><div class="fo-layer fo-mid" id="foMid"></div><div class="fo-beams"></div>' +
      '<div class="fo-scroll" id="foScroll"><div class="fo-world" id="foWorld"></div></div>' +
      '<div class="fo-front" id="foFront"><div class="fo-fg" id="foTop" style="top:0;height:0;display:none"></div><div class="fo-fg" id="foBot" style="bottom:0;height:13%"></div></div>' +
      '<div class="fo-fx" id="foFx"></div>' +
      caveHTML() + mgHTML() + fnHTML() +
      '<div class="fo-title" id="foTitle"><h1>La foret</h1></div>' +
      '<button class="fo-btn fo-back" id="foBack" type="button">←︎ Gare de Gertrude</button>' +
      '<div class="fo-hint" id="foHint">Fais defiler sur le cote</div>' +
      '<div class="fo-dlg" id="foDlg"><div class="nm" id="foNm"></div><div class="tx" id="foTx"></div><div class="bt" id="foBt"></div></div>' +
      '</div><div class="fo-ride" id="foRide"></div>';
    ["fo", "foFar", "foMid", "foScroll", "foWorld", "foFront", "foTop", "foBot", "foFx", "foTitle", "foBack", "foHint", "foDlg", "foNm", "foTx", "foBt", "foRide", "foClouds", "foCave", "foCaveMsg", "foToaster"].forEach(function (k) { el[k] = q(k); });
    el.foFar.style.backgroundImage = farTile(); el.foMid.style.backgroundImage = midTile();
    el.foBot.style.backgroundImage = grassFront();
    el.foBack.addEventListener("click", goGare); initCave(); initMg(); initFn();
    el.foScroll.addEventListener("scroll", onScroll, { passive: true });
    el.foScroll.addEventListener("wheel", function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.foScroll.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    el.foScroll.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button !== 0) return; drag = { x: e.clientX, l: el.foScroll.scrollLeft, m: 0 }; });
    window.addEventListener("pointermove", function (e) { if (!drag) return; var dx = e.clientX - drag.x; drag.m = Math.max(drag.m, Math.abs(dx)); if (drag.m > 6) { el.foScroll.classList.add("drag"); el.foScroll.scrollLeft = drag.l - dx; } });
    window.addEventListener("pointerup", function () { if (drag) { noClick = drag.m > 6; drag = null; el.foScroll.classList.remove("drag"); setTimeout(function () { noClick = false; }, 30); } });
    el.foDlg.addEventListener("click", function (e) { if (!e.target.closest("button") && !el.foBt.firstChild) hideDlg(); });
    window.addEventListener("resize", function () { if (open) { var rel = el.foScroll.scrollLeft - (W.off || 0); buildWorld(); el.foScroll.scrollLeft = (W.off || 0) + rel; onScroll(); } });
  }

  function onScroll() {
    var sl = el.foScroll.scrollLeft, max = el.foScroll.scrollWidth - el.foScroll.clientWidth;
    el.foFar.style.transform = "translate3d(" + (-sl * .12) + "px,0,0)"; el.foMid.style.transform = "translate3d(" + (-sl * .32) + "px,0,0)"; el.foFront.style.transform = "translate3d(" + (-sl * 1.0) + "px,0,0)";
    if (Math.abs(sl - (W.off || 0)) > 40) { el.foHint.classList.add("hid"); el.foTitle.classList.add("gone"); }
  }

  function put(html, xu, yu, wu, z, cls, say) {
    var d = document.createElement("div"), u = W.u; d.className = "fo-it" + (cls ? " " + cls : "") + (say ? " fo-click" : "");
    d.style.left = (xu * u + (W.off || 0)) + "px"; d.style.bottom = (yu * u) + "px"; d.style.width = (wu * u) + "px"; d.style.zIndex = String(200 - Math.round(yu));
    d.innerHTML = html; el.foWorld.appendChild(d);
    if (html.indexOf("fo-treesvg") >= 0) chopify(d);
    if (say) d.addEventListener("click", function (e) { if (noClick) return; e.stopPropagation(); saySmall(d, say); });
    return d;
  }
  /* arbres a couper (hache + mode destruction de l'environnement, voir inventaire) */
  function chopify(d) {
    d.classList.add("fo-chop"); var node = null; try { if (el.fo) el.fo.classList.toggle("fo-destroy", !!(window.YYInv && YYInv.destroyMode())); } catch (e) {}
    d.addEventListener("click", function (e) {
      if (!window.YYInv || !YYInv.destroyMode() || noClick) return; e.stopPropagation(); e.preventDefault();
      if (d.__stump) { YYInv.toast("Cet arbre repousse… patience."); return; }
      if (!node) node = { hp: 5, max: 5, need: "axe", tier: 1, name: "un arbre", drops: [["bois", 2, 4, 1]] };
      var r = YYInv.hitNode(node); d.classList.remove("fo-hit"); void d.offsetWidth; d.classList.add("fo-hit");
      if (r && r.done) { d.__stump = true; d.style.opacity = ".2"; setTimeout(function () { d.__stump = false; d.style.opacity = ""; node = null; }, 90000); }
    }, true);
  }
  window.addEventListener("yyinv", function (e) { if (el.fo) el.fo.classList.toggle("fo-destroy", !!(window.YYInv && YYInv.destroyMode())); });
  function saySmall(node, list, hostEl) {
    hostEl = hostEl || el.fo;
    var old = hostEl.querySelector(".fo-say"); if (old) old.remove();
    var r = node.getBoundingClientRect(), b = document.createElement("div"); b.className = "fo-say"; b.textContent = Array.isArray(list) ? list[Math.floor(Math.random() * list.length)] : list;
    b.style.left = Math.max(120, Math.min(innerWidth - 120, r.left + r.width / 2)) + "px"; b.style.top = Math.max(60, r.top - 6) + "px"; hostEl.appendChild(b);
    clearTimeout(sayTimer); sayTimer = setTimeout(function () { if (b.parentNode) b.remove(); }, 2800);
  }

  function buildWorld() {
    var vw = innerWidth, vh = innerHeight, u = vh / 200, Wc = Math.round(Math.max(vh * 2.7, vw * 2.3, vw + 700)) + Math.round(vh * .9), N = Math.ceil(Wc / u), g = rng(2026), i, x, k;
    /* [mongolfier] une zone en plus a GAUCHE du depart : on y accede en faisant defiler vers la gauche (chemin vers la cabane du mongolfier) */
    var OFF = Math.round(Math.max(vw * 1.1, 560)), Wpx = Wc + OFF, offU = OFF / u;
    W.off = OFF; W.u = u; W.n = N; W.w = Wpx; el.foWorld.innerHTML = ""; el.foWorld.style.width = Wpx + "px";
    var gd = document.createElement("div"); gd.className = "fo-ground"; gd.style.width = Wpx + "px"; gd.style.height = (60 * u) + "px"; gd.innerHTML = groundSVG(Math.ceil(Wpx / u), 5); el.foWorld.appendChild(gd);
    el.foFar.style.width = (vw + (Wpx - vw) * .12 + 400) + "px"; el.foMid.style.width = (vw + (Wpx - vw) * .32 + 400) + "px";
    el.foFront.style.width = Wpx + "px";
    var farTileW = 200 * (el.foFar.clientHeight || vh * .34) / 100; el.foFar.style.backgroundSize = "auto 100%"; el.foMid.style.backgroundSize = "auto 100%";
    var vwU = vw / u, signX = Math.max(8, vwU * .06), dhW = Math.min(92, vwU * .6), dhX = Math.min(vwU * .6, vwU - dhW - 8);
    var gPx = Math.max(vwU * 1.15, 130), gX = Math.min(Math.max(vwU * 1.9, gPx + 110) + 130, N - 160);
    /* rangee arriere (petits arbres sombres), milieu, devant */
    for (x = 6; x < N - 20; x += 22 + g() * 26) {
      var r = g(), tall = 46 + g() * 10;
      if (r < .55) put(oak(Math.floor(g() * 999), PALS[Math.floor(g() * 3)]), x, tall, 64 * (.55 + g() * .2), 20, "fo-back-tree");
      else if (r < .85) put(pine(Math.floor(g() * 999)), x, tall, 48 * (.62 + g() * .2), 20, "fo-back-tree");
      else put(birch(Math.floor(g() * 99)), x, tall, 40 * (.65 + g() * .2), 20, "fo-back-tree");
    }
    var squirrelTree = null;
    for (x = 14; x < N - 10; x += 52 + g() * 44) {
      if (Math.abs(x - dhX) < 60 || Math.abs(x - signX) < 34 || Math.abs(x - gX) < 55) continue;
      var r2 = g(), by = 26 + g() * 12, sc = .9 + g() * .45, d;
      if (r2 < .5) { d = put(oak(Math.floor(g() * 999), PALS[g() < .15 ? 3 : Math.floor(g() * 3)]), x, by, 64 * sc, 10); if (!squirrelTree && x > vwU * .9) { squirrelTree = { x: x, y: by, s: sc }; } }
      else if (r2 < .8) put(pine(Math.floor(g() * 999)), x, by, 48 * sc, 10);
      else put(birch(Math.floor(g() * 99)), x, by, 40 * sc, 10);
    }
    /* quelques grands arbres au premier plan, loin du chemin principal */
    for (x = vwU * .95; x < N - 30; x += 130 + g() * 90) if (Math.abs(x - dhX) > 70 && Math.abs(x - gX) > 80) put(g() < .6 ? oak(Math.floor(g() * 999), PALS[Math.floor(g() * 3)]) : pine(Math.floor(g() * 999)), x, 6 + g() * 5, 64 * (1.35 + g() * .3), 4, "fo-big");
    /* buissons, herbes, fleurs, champignons, cailloux */
    for (i = 0; i < N / 7; i++) {
      x = g() * N; var yy = 4 + g() * 52, rr = g();
      if (Math.abs(yy - 22) < 4 && rr < .7) continue; if (Math.abs(x - gX) < 50 && yy < 34) continue;
      if (rr < .2) put(bush(Math.floor(g() * 99)), x, yy, 30 * (.7 + g() * .5), 200 - Math.round(yy) - 1);
      else if (rr < .5) put(tuft(Math.floor(g() * 999)), x, yy, 14 * (.8 + g() * .6), 100);
      else if (rr < .85) put(flower(["#ff8ab0", "#ffd24a", "#ffffff", "#b67aff", "#ff6a4a", "#7ad0ff"][Math.floor(g() * 6)]), x, yy, 7 * (.9 + g() * .4), 100);
      else if (rr < .93) put(mush(g() < .6 ? "#d9362b" : "#e8a030"), x, yy, 11 * (.8 + g() * .5), 100);
      else put(rock(), x, yy, 22 * (.7 + g() * .6), 100);
    }
    for (i = 0; i < 5; i++) { x = vwU * .5 + g() * (N - vwU); put(g() < .5 ? stump() : log(), x, 8 + g() * 34, g() < .5 ? 18 : 26, 150); }
    /* ---- points d'interet ---- */
    /* la clairiere de la montgolfiere rouge */
    var bw = Math.min(62, dhW * .72), bx = dhX + (dhW - bw) / 2;
    var dh = put(balloonRed(), bx, 15, bw, 160, "fo-click fo-idle"); dh.addEventListener("click", function () { if (!noClick) askRide(); });
    put(sack(), bx - 8, 13, 9, 161); put(sack(), bx + bw - 2, 12, 10, 161);
    var bs = put('<div class="fo-sign" style="position:relative"><div class="fo-plank">Articleland ↗︎</div><div class="fo-post" style="height:' + Math.round(9 * u) + 'px"></div></div>', bx - 34, 8, 22, 162, "fo-click"); bs.addEventListener("click", function () { if (!noClick) askRide(); });
    /* mare + grenouille */
    var px = Math.max(vwU * 1.15, 130), pd = put(pond(4), px, 8, 78, 120);
    for (k = 0; k < 2; k++) { var rp = document.createElement("div"); rp.className = "fo-ripple"; rp.style.cssText = "left:" + ((px + 22 + k * 30) * u + OFF) + "px;bottom:" + ((12 + k * 2) * u) + "px;width:" + (14 * u) + "px;height:" + (5 * u) + "px;animation-delay:-" + (k * 1.8) + "s;z-index:125"; el.foWorld.appendChild(rp); }  /* (decalage W.off deja ajoute ci-dessous) */
    put(frog(), px + 14, 17, 9, 130, "fo-click", ["Coa.", "La grenouille te regarde. Elle juge.", "Une grenouille. Pas un canard. Pas un cheval. Juste une grenouille."]);
    /* cercle de champignons */
    var mx = Math.max(vwU * 1.9, px + 110);
    for (k = 0; k < 9; k++) { var an = k / 9 * Math.PI * 2; put(mush(k % 3 ? "#d9362b" : "#ffffff"), mx + Math.cos(an) * 22, 20 + Math.sin(an) * 6, 11 * (.9 + (k % 2) * .3), 150 - Math.round(Math.sin(an) * 6), "fo-click", ["Un rond de champignons. On dit que les canards y dansent la nuit.", "Ne les mange pas. Enfin, fais comme tu veux."]); }
    /* la grotte */
    var gt = put(grotto(), gX, 14, 84, 140, "fo-click"); gt.addEventListener("click", function () { if (!noClick) openCave(); });
    var gs = put('<div class="fo-sign" style="position:relative"><div class="fo-plank">Grotte</div><div class="fo-post" style="height:' + Math.round(11 * u) + 'px"></div></div>', gX - 36, 8, 24, 141, "fo-click"); gs.addEventListener("click", function () { if (!noClick) openCave(); });
    /* ecureuil dans un arbre + escargot */
    if (squirrelTree) put(squirrel(), squirrelTree.x + 25 * squirrelTree.s, squirrelTree.y + 44 * squirrelTree.s, 14, 12, "fo-click", ["Tchic-tchic.", "L'ecureuil cache une noisette. Il oublie toujours ou.", "Il te regarde, la noisette entre les dents."]);
    var lg = put(log(), vwU * .35, 12, 26, 150); put(snail(), vwU * .35 + 6, 19.5, 11, 151, "fo-snail fo-click", ["Il avance. Lentement. Mais il avance.", "Un escargot. Il est presque arrive. Depuis hier."]);
    /* fin du monde : mur d'arbres epais (la cabane et le chemin du dirigeable viendront ici plus tard) */
    for (x = N - 60; x < N; x += 14 + g() * 8) put(g() < .5 ? oak(Math.floor(g() * 999), PALS[Math.floor(g() * 3)]) : pine(Math.floor(g() * 999)), x, 32 + g() * 14, 64 * (1.1 + g() * .4), 5);
    /* le chemin du marais, tout a droite */
    var mp = put('<div class="fo-sign" style="position:relative;cursor:pointer"><div class="fo-plank">Le marais →</div><div class="fo-post" style="height:' + Math.round(11 * u) + 'px"></div></div>', N - 40, 10, 34, 230, "fo-click");
    var way = put('<svg viewBox="0 0 60 14" style="display:block;width:100%"><path d="M0 9L20 4H60V11H22L2 14Z" fill="#b08a58"/></svg>', N - 62, 6, 66, 6, "fo-click");
    [mp, way].forEach(function (d) { d.addEventListener("click", function () { if (!noClick && window.__openMarais) window.__openMarais(); }); });
    /* ---- zone de gauche : le petit chemin du mongolfier ---- */
    var tw = Math.min(130, Math.max(110, vwU * .8)), tx0 = -tw - 4, ty0 = 16, hutWall = tx0 + tw * .17 - 15 - 14;
    for (x = -offU - 6; x < 4; x += 22 + g() * 26) { if (Math.abs(x - hutWall - 30) < 38) continue; var r3 = g(), tl3 = 46 + g() * 10; if (r3 < .55) put(oak(Math.floor(g() * 999), PALS[Math.floor(g() * 3)]), x, tl3, 64 * (.55 + g() * .2), 20, "fo-back-tree"); else if (r3 < .85) put(pine(Math.floor(g() * 999)), x, tl3, 48 * (.62 + g() * .2), 20, "fo-back-tree"); else put(birch(Math.floor(g() * 99)), x, tl3, 40 * (.65 + g() * .2), 20, "fo-back-tree"); }
    for (x = -offU + 4; x < -2; x += 52 + g() * 44) {
      if (x > tx0 - 34) continue;
      var r4 = g(), by4 = 26 + g() * 12, sc4 = .9 + g() * .45;
      if (r4 < .5) put(oak(Math.floor(g() * 999), PALS[Math.floor(g() * 3)]), x, by4, 64 * sc4, 10); else if (r4 < .8) put(pine(Math.floor(g() * 999)), x, by4, 48 * sc4, 10); else put(birch(Math.floor(g() * 99)), x, by4, 40 * sc4, 10);
    }
    if (hutWall + offU > 90) for (x = -offU; x < Math.min(-offU + 56, hutWall - 40); x += 14 + g() * 8) put(g() < .5 ? oak(Math.floor(g() * 999), PALS[Math.floor(g() * 3)]) : pine(Math.floor(g() * 999)), x, 4 + g() * 30, 64 * (1.1 + g() * .4), 5);
    for (i = 0; i < offU / 5; i++) {
      x = -offU + g() * offU; var y5 = 4 + g() * 52, r5 = g();
      if (x > tx0 - 12 && y5 > 12 && y5 < 66) continue;
      if (r5 < .15) put(bush(Math.floor(g() * 99)), x, y5, 30 * (.7 + g() * .5), 200 - Math.round(y5) - 1);
      else if (r5 < .5) put(tuft(Math.floor(g() * 999)), x, y5, 14 * (.8 + g() * .6), 100);
      else if (r5 < .9) put(flower(["#ff8ab0", "#ffd24a", "#ffffff", "#b67aff", "#ff6a4a", "#7ad0ff"][Math.floor(g() * 6)]), x, y5, 7 * (.9 + g() * .4), 100);
      else put(mush(g() < .6 ? "#d9362b" : "#e8a030"), x, y5, 11 * (.8 + g() * .5), 100);
    }
    var hutX = tx0 + tw * .17 - 15, hutY = ty0 + tw * 50 / 120 - 6;
    var hut = put(hutSVG(), hutX, hutY, 32, 90, "fo-click"); hut.style.zIndex = "175"; hut.addEventListener("click", function () { if (!noClick) openMg(); });
    var trail = put(trailSVG(), tx0, ty0, tw, 100, "fo-click"); trail.style.zIndex = "120"; trail.addEventListener("click", function () { if (!noClick) openMg(); });
    var ts = put('<div class="fo-sign" style="position:relative"><div class="fo-plank">Chez le mongolfier</div><div class="fo-post" style="height:' + Math.round(10 * u) + 'px"></div></div>', tx0 + tw - 22, 8, 22, 163, "fo-click"); ts.addEventListener("click", function () { if (!noClick) openMg(); });
    /* effets */
    el.foFx.innerHTML = ""; el.foClouds.innerHTML = "";
    for (i = 0; i < 4; i++) { var c = document.createElement("div"); c.className = "fo-cloud"; c.style.cssText = "top:" + (4 + i * 6 + g() * 4) + "%;width:" + (90 + g() * 80) + "px;animation-duration:" + (80 + g() * 80) + "s;animation-delay:-" + (g() * 80) + "s"; c.innerHTML = svg("0 0 30 10", R(2, 4, 26, 5, "#fff") + R(6, 1, 8, 4, "#fff") + R(15, 0, 9, 5, "#fff") + R(2, 8, 26, 1, "#d8ecf6")); el.foClouds.appendChild(c); }
    for (i = 0; i < 26; i++) { var f = document.createElement("div"); f.className = "fo-ff"; f.style.cssText = "left:" + (g() * 100) + "%;top:" + (45 + g() * 48) + "%;animation-duration:" + (3 + g() * 4) + "s;animation-delay:-" + (g() * 5) + "s"; el.foFx.appendChild(f); }
    for (i = 0; i < 5; i++) { var b = document.createElement("div"); b.className = "fo-bf"; b.style.cssText = "top:" + (40 + g() * 40) + "%;animation-duration:" + (24 + g() * 22) + "s;animation-delay:-" + (g() * 30) + "s"; b.innerHTML = butterfly(["#ff8ab0", "#ffd24a", "#7ad0ff", "#b67aff", "#ff9a4a"][i]); el.foFx.appendChild(b); }
    for (i = 0; i < 3; i++) { var bd = document.createElement("div"); bd.className = "fo-bd"; bd.style.cssText = "top:" + (6 + g() * 18) + "%;animation-duration:" + (30 + g() * 30) + "s;animation-delay:-" + (g() * 40) + "s"; bd.innerHTML = bird(); el.foFx.appendChild(bd); }
    for (i = 0; i < 14; i++) { var lf = document.createElement("div"); lf.className = "fo-lf"; lf.style.cssText = "left:" + (g() * 100) + "%;animation-duration:" + (11 + g() * 10) + "s;animation-delay:-" + (g() * 14) + "s;background:" + (g() < .5 ? "#e0883a" : (g() < .5 ? "#82d65a" : "#d9362b")); el.foFx.appendChild(lf); }
  }

  /* ---- LA GROTTE ---- */
  function cryS(c, c2) { return svg("0 0 14 24", B(5, 4, 4, 18, c) + B(1, 12, 3, 10, c2) + B(10, 9, 3, 13, c2) + R(6, 5, 1, 12, "#fff") + R(6, 1, 2, 3, c) + R(2, 13, 1, 6, "#fff") + R(11, 10, 1, 8, "#fff")); }
  function grotto() {
    var g = rng(77), o = "", y, hw, i, x;
    o += R(2, 59, 92, 3, "rgba(0,0,0,.22)");
    function half(yy) { return Math.round(46 * Math.sqrt(Math.max(0, 1 - Math.pow((58 - yy) / 56, 2)))); }
    for (y = 2; y <= 59; y++) { hw = half(y); o += R(48 - hw - 1, y, hw * 2 + 2, 1, O); }
    for (y = 2; y <= 59; y++) {
      hw = half(y); o += R(48 - hw, y, hw * 2, 1, y < 11 ? "#4fae3f" : "#8f8f98");
      if (y >= 11) o += R(48 - hw, y, Math.max(1, Math.round(hw * .16)), 1, "#a9a9b0") + R(48 + Math.round(hw * .5), y, hw - Math.round(hw * .5), 1, "#74747e");
      else o += R(48 - hw, y, Math.max(1, Math.round(hw * .3)), 1, "#82d65a");
    }
    for (i = 0; i < 20; i++) { x = 10 + Math.floor(g() * 76); y = 14 + Math.floor(g() * 40); o += R(x, y, 3 + Math.floor(g() * 6), 1, "#6a6a74"); }
    for (i = 0; i < 14; i++) o += R(24 + Math.floor(g() * 48), 6 + Math.floor(g() * 6), 1, 1, g() < .5 ? "#2f7a30" : "#c4f08a");
    function mh(yy) { return yy < 40 ? Math.round(13 * Math.sqrt(Math.max(0, 1 - Math.pow((40 - yy) / 10, 2)))) : 13; }
    for (y = 30; y <= 59; y++) { hw = mh(y); o += R(48 - hw - 2, y, hw * 2 + 4, 1, O); }
    for (y = 30; y <= 59; y++) { hw = mh(y); o += R(48 - hw, y, hw * 2, 1, y < 46 ? "#0f0816" : "#1a1024"); }
    o += R(36, 56, 24, 3, "#2a1d33");
    for (i = 0; i < 5; i++) { var tx = 37 + i * 5, th = 5 + (i % 2) * 4; o += R(tx - 1, 30, 5, th + 1, O) + R(tx, 30, 3, th, "#8f8f98") + R(tx + 1, 30 + th, 1, 2, "#74747e"); }
    o += '<g class="fo-eyes">' + R(43, 48, 3, 2, "#ffd24a") + R(51, 48, 3, 2, "#ffd24a") + '</g>';
    o += '<g class="fo-cry">';
    [[16, 58, 9, "#5ad8ff", "#2fa8d8"], [22, 58, 5, "#ff7ad0", "#c24a9a"], [76, 58, 10, "#b67aff", "#7a4ad8"], [82, 58, 6, "#5ad8ff", "#2fa8d8"], [70, 58, 4, "#ff7ad0", "#c24a9a"]].forEach(function (c) {
      o += R(c[0] - 1, c[1] - c[2] - 1, 5, c[2] + 2, O) + R(c[0], c[1] - c[2], 3, c[2], c[3]) + R(c[0] + 1, c[1] - c[2] - 2, 1, 2, c[3]) + R(c[0] + 1, c[1] - c[2] + 1, 1, c[2] - 3, "#fff") + R(c[0] + 2, c[1] - c[2] + 2, 1, c[2] - 2, c[4]);
    });
    o += '</g>';
    for (x = 2; x < 94; x += 3) o += R(x, 57, 1, 2 + Math.floor(g() * 3), g() < .5 ? "#2f7a30" : "#4fae3f");
    [[4, 58], [90, 58], [30, 60], [60, 61]].forEach(function (p) { o += B(p[0], p[1], 4, 2, "#a9a9b0"); });
    return svg("0 0 96 62", o);
  }
  function caveBG() {
    var g = rng(31), o = R(0, 0, 160, 90, "#1b1226"), x, y, i, h, w, hw, cols = ["#241833", "#2c1f3d", "#20152d"];
    for (i = 0; i < 90; i++) o += R(Math.floor(g() * 160), Math.floor(g() * 76), 4 + Math.floor(g() * 12), 2, cols[Math.floor(g() * 3)]);
    o += '<polygon points="108,0 134,0 92,78 66,78" fill="rgba(255,244,170,.055)"/>';
    var tops = [], bots = [];
    for (x = -2; x < 164; x += 6 + g() * 6) tops.push([x, 8 + g() * 22]);
    for (x = 2; x < 164; x += 9 + g() * 9) bots.push([x, 6 + g() * 14]);
    tops.forEach(function (t) { for (y = 0; y < t[1]; y++) { w = Math.max(1, Math.round(8 * (t[1] - y) / t[1])); o += R(Math.round(t[0] - w / 2) - 1, y, w + 2, 1, "#120a14"); } });
    tops.forEach(function (t) { for (y = 0; y < t[1]; y++) { w = Math.max(1, Math.round(8 * (t[1] - y) / t[1])); o += R(Math.round(t[0] - w / 2), y, w, 1, y % 6 < 2 ? "#52406e" : "#3a2b4d"); } });
    o += R(0, 76, 160, 14, "#2a1c3a") + R(0, 76, 160, 1, "#43305d");
    for (i = 0; i < 40; i++) o += R(Math.floor(g() * 160), 78 + Math.floor(g() * 11), 2 + Math.floor(g() * 3), 1, g() < .5 ? "#35244a" : "#1f1430");
    bots.forEach(function (t) { for (y = 0; y < t[1]; y++) { w = Math.max(1, Math.round(7 * (t[1] - y) / t[1])); o += R(Math.round(t[0] - w / 2) - 1, 76 - y, w + 2, 1, "#120a14"); } });
    bots.forEach(function (t) { for (y = 0; y < t[1]; y++) { w = Math.max(1, Math.round(7 * (t[1] - y) / t[1])); o += R(Math.round(t[0] - w / 2), 76 - y, w, 1, y % 5 < 2 ? "#52406e" : "#3a2b4d"); } });
    var px = 128, py = 82; for (y = -4; y <= 4; y++) { hw = Math.round(24 * Math.sqrt(Math.max(0, 1 - y * y / 16))); o += R(px - hw - 1, py + y, hw * 2 + 2, 1, "#120a14"); }
    for (y = -4; y <= 4; y++) { hw = Math.round(24 * Math.sqrt(Math.max(0, 1 - y * y / 16))); o += R(px - hw, py + y, hw * 2, 1, y < 0 ? "#2f7fae" : "#256a94"); }
    o += '<g class="fo-glint">' + R(116, 80, 6, 1, "#8fe8ff") + R(130, 83, 8, 1, "#8fe8ff") + R(122, 85, 5, 1, "#5ad8ff") + '</g>';
    [[20, 77, "#5ad8ff"], [46, 78, "#ff7ad0"], [96, 77, "#5ad8ff"], [150, 76, "#ff7ad0"]].forEach(function (m) {
      o += '<circle cx="' + (m[0] + 2) + '" cy="' + (m[1] - 2) + '" r="7" fill="' + m[2] + '" opacity=".13"/>' + R(m[0] + 1, m[1] - 1, 2, 3, "#d8c8b8") + B(m[0] - 1, m[1] - 4, 6, 3, m[2]) + R(m[0] + 1, m[1] - 3, 1, 1, "#fff");
    });
    return '<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + o + '</svg>';
  }
  var CRY_COL = [["#ff6a8a", "#c8386a"], ["#ffb04a", "#c87a28"], ["#ffe14a", "#c8a828"], ["#5ad8ff", "#2fa8d8"], ["#b67aff", "#7a4ad8"]], CRY_F = [392, 440, 523, 659, 784];
  var CHEST_C = svg("0 0 26 20", R(2, 17, 22, 2, "rgba(0,0,0,.3)") + B(2, 8, 22, 9, "#8a5a31") + B(2, 3, 22, 6, "#a47a44") + R(2, 5, 22, 1, "#c9a066") + R(2, 11, 22, 1, "#c9a066") + R(5, 8, 2, 9, "#3a2615") + R(19, 8, 2, 9, "#3a2615") + B(11, 8, 4, 4, "#ffd24a") + R(12, 10, 2, 2, O));
  var CHEST_O = svg("0 0 26 22", R(2, 19, 22, 2, "rgba(0,0,0,.3)") + B(2, 10, 22, 9, "#8a5a31") + R(4, 11, 18, 3, "#ffd24a") + R(6, 9, 3, 2, "#fff2a8") + R(14, 9, 4, 2, "#ff7ad0") + R(10, 8, 3, 3, "#5ad8ff") + B(2, 5, 22, 4, "#a47a44") + R(2, 7, 22, 1, "#c9a066") + R(5, 10, 2, 9, "#3a2615") + R(19, 10, 2, 9, "#3a2615"));
  var BAT = svg("0 0 22 10", '<g class="fo-wg">' + R(0, 1, 8, 2, O) + R(1, 3, 6, 2, O) + R(3, 5, 3, 1, O) + R(14, 1, 8, 2, O) + R(15, 3, 6, 2, O) + R(16, 5, 3, 1, O) + '</g>' + B(8, 2, 6, 5, "#3a2b4d") + R(8, 0, 2, 2, O) + R(12, 0, 2, 2, O) + R(9, 3, 1, 1, "#ff6a4a") + R(12, 3, 1, 1, "#ff6a4a"));
  /* ---- LE GRILLE-PAIN A TETE HUMAINE (E. A. Poe) : il remplace les cristaux et le coffre ---- */
  function poeHead(hx, hy) {
    var H = "#1d1620", S = "#dcc8b6", N = "#b89a88", o = "";
    o += R(hx, hy + 1, 14, 17, O) + R(hx + 1, hy + 2, 12, 15, S);
    o += R(hx + 1, hy, 12, 4, H) + R(hx, hy + 2, 2, 7, H) + R(hx + 12, hy + 2, 2, 6, H) + R(hx + 3, hy - 1, 6, 1, H) + R(hx + 10, hy - 1, 3, 1, H);
    o += R(hx + 3, hy + 7, 3, 1, H) + R(hx + 8, hy + 6, 3, 1, H);
    o += R(hx + 3, hy + 8, 3, 2, S) + R(hx + 8, hy + 8, 3, 2, S);
    o += '<g class="fo-peyes">' + R(hx + 3, hy + 8, 3, 2, "#fff") + R(hx + 4, hy + 8, 1, 2, H) + R(hx + 8, hy + 8, 3, 2, "#fff") + R(hx + 9, hy + 8, 1, 2, H) + '</g>';
    o += R(hx + 3, hy + 10, 3, 1, "#9d8aa6") + R(hx + 8, hy + 10, 3, 1, "#9d8aa6") + R(hx + 6, hy + 9, 2, 3, N);
    o += R(hx + 4, hy + 13, 6, 2, H) + R(hx + 3, hy + 14, 1, 2, H) + R(hx + 10, hy + 14, 1, 2, H) + R(hx + 6, hy + 15, 2, 1, "#7a4a4a");
    return o;
  }
  var TOASTER_SVG = (function () {
    var H = "#1d1620", o = "";
    o += R(-6, 52, 76, 4, "#6a4527") + R(-6, 52, 76, 1, "#8a5c35") + R(0, 56, 5, 8, "#4a2f1a") + R(59, 56, 5, 8, "#4a2f1a");
    o += poeHead(15, 8);
    o += R(37, 13, 16, 13, "#8a4f1d") + R(38, 14, 14, 12, "#f0d9a2") + R(39, 14, 12, 2, H) + R(41, 18, 2, 2, H) + R(47, 18, 2, 2, H) + R(43, 22, 4, 1, "#7a4a4a");
    o += B(6, 27, 52, 24, "#b9bcc4") + R(8, 29, 48, 2, "#eef0f5") + R(8, 33, 2, 15, "#d8dae2") + R(8, 48, 48, 3, "#8a8d96");
    o += R(7, 25, 50, 3, "#8f929c") + R(14, 25, 18, 2, O) + R(36, 25, 18, 2, O) + R(14, 27, 18, 1, "#6b6e78") + R(36, 27, 18, 1, "#6b6e78");
    o += B(59, 34, 3, 12, "#555") + B(58, 32, 5, 3, "#c0392b") + '<g class="fo-flame">' + R(46, 40, 4, 2, "#ff5a3a") + '</g>';
    o += R(20, 38, 18, 7, O) + R(21, 39, 16, 5, "#d9c38a") + R(26, 40, 6, 3, O) + R(31, 40, 2, 1, O);
    return svg("0 0 64 64", o);
  })();
  var toastTries = 0, toastBusy = false;
  var TOAST_FAIL = ["Le grille-pain fait « bzzz ». La tete soupire : « Nevermore. » Tu n'as pas ose demander quoi.", "Une tartine remonte a moitie, regarde le plafond, puis redescend.",
    "La tete ferme un oeil. Le levier tremble. Tu retiens ton souffle. Rien.", "Ca sent le pain brule et le vieux papier.", "Tic... tic... tic... La resistance rougit, hesite, se ravise.",
    "Le grille-pain murmure quelque chose de sombre a propos des corbeaux et des lundis."];
  function toasterClick() {
    if (toastBusy) return;
    var cat = window.__poeToastCatastrophe;
    if (cat && cat.active) { tone(110, 200, "square", .04); caveSay("Le grille-pain est vide. Tout le monde est deja dehors."); return; }
    var eaten = false; try { eaten = localStorage.getItem("yy_aracnus_eaten_v1") === "1"; } catch (e) {}
    if (eaten && window.__poeToasterFight) { tone(147, 500, "sawtooth", .05); window.__poeToasterFight(); return; }   /* les aracnus ont ete manges : on peut affronter le Poe Toaster pour les liberer */
    toastTries++; el.foToaster.classList.remove("shake"); void el.foToaster.offsetWidth; el.foToaster.classList.add("shake");
    var boom = cat && (Math.random() < .3 || toastTries >= 6);          /* une chance sur trois environ, et a coup sur au 6e clic */
    if (!boom) { tone(95, 380, "sawtooth", .05); tone(190, 300, "square", .02); caveSay(TOAST_FAIL[Math.floor(Math.random() * TOAST_FAIL.length)]); return; }
    toastBusy = true; toastTries = 0;
    tone(1568, 900, "sine", .12); setTimeout(function () { tone(2093, 900, "sine", .1); }, 120);
    caveSay("DING ! La tete ouvre grand les yeux. Des tartines a visage humain jaillissent du grille-pain. Elles ont faim d'aracnus pixelanus.");
    setTimeout(function () { cat(); toastBusy = false; if (window.__aracnusEaten) window.__aracnusEaten(true); }, 800);   /* les aracnus de l'accueil et de la gare disparaissent */
  }

  function caveHTML() {
    var s = '<div class="fo-cave" id="foCave" role="dialog" aria-label="La grotte"><div class="fo-cv-bg">' + caveBG() + '</div>' +
      '<div class="fo-bat" id="foBat">' + BAT + '</div>' +
      '<button type="button" class="fo-eyesb" id="foEyesB" aria-label="Des yeux dans le noir">' + svg("0 0 14 5", R(1, 1, 3, 2, "#ffd24a") + R(2, 1, 1, 2, O) + R(9, 1, 3, 2, "#ffd24a") + R(10, 1, 1, 2, O)) + '</button>';
    s += '<button type="button" class="fo-toaster" id="foToaster" aria-label="Grille-pain a tete humaine">' + TOASTER_SVG + '</button>' +
      '<button type="button" class="fo-btn fo-cv-back" id="foCvBack">←︎ Sortir de la grotte</button><div class="fo-cv-msg" id="foCaveMsg"></div></div>';
    return s;
  }
  function tone(f, ms, type, v) {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); var t = actx.currentTime, o = actx.createOscillator(), gn = actx.createGain(); o.type = type || "triangle"; o.frequency.value = f; gn.gain.setValueAtTime(v || .07, t); gn.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(gn); gn.connect(actx.destination); o.start(t); o.stop(t + ms / 1000 + .03); } catch (e) {}
  }
  var caveMsgT = 0, LOOT = ["Une piece en chocolat a l'effigie d'un canard. Elle est un peu fondue.", "Un ticket de train pour nulle part. Valable toute la vie.", "Une cle qui n'ouvre rien. Elle est fiere quand meme.", "Un morceau de carte au tresor : « ici, il y a des canards ».", "Un gant de forgeron. Un seul. La main manque a l'appel.", "Une plume doree et un mot : « Merci d'etre venu. Coin. »"];
  function caveSay(t) { var m = el.foCaveMsg; m.textContent = t; m.classList.add("on"); clearTimeout(caveMsgT); caveMsgT = setTimeout(function () { m.classList.remove("on"); }, 4600); }
  function openCave() {
    if (riding || dlgOn || caveOn) return; caveOn = true;
    el.foCave.classList.add("on"); tone(196, 500, "sine", .05); setTimeout(function () { tone(147, 700, "sine", .04); }, 220);
    caveSay("Il fait noir... Au milieu de la grotte, sur une table bancale, un grille-pain a tete humaine te regarde. La plaque dit : « E. A. Poe, modele Corbeau ».");
  }
  function closeCave() { if (!caveOn) return; caveOn = false; if (el.foCave) el.foCave.classList.remove("on"); }
  function initCave() {
    el.foToaster.addEventListener("click", toasterClick);
    q("foEyesB").addEventListener("click", function () { tone(90, 400, "sawtooth", .04); caveSay(Math.random() < .5 ? "Deux yeux jaunes clignent dans le noir. Une voix : « Ne touche pas au grille-pain. Ou touche-le. Ce serait drole. »" : "Les yeux jaunes se tournent vers le grille-pain : « Il a faim. Il a toujours faim. »"); });
    q("foCvBack").addEventListener("click", function () { SFXback(); closeCave(); });
  }

  /* =====================================================================
     FUNGAN : la grande ville champignon (on y va depuis la maison du mongolfier, en montgolfiere speciale)
     ===================================================================== */
  function capShape(cx, top, rx, ry, c, dark, light, spots) {
    var o = "", y, hw;
    for (y = 0; y <= ry; y++) { hw = Math.round(rx * Math.sqrt(1 - Math.pow((ry - y) / ry, 2))); o += R(cx - hw - 1, top + y, hw * 2 + 2, 1, O); }
    o += R(cx - rx - 1, top + ry + 1, rx * 2 + 2, 1, O);
    for (y = 0; y <= ry; y++) { hw = Math.round(rx * Math.sqrt(1 - Math.pow((ry - y) / ry, 2))); o += R(cx - hw, top + y, hw * 2, 1, y > ry * .76 ? dark : c); }
    o += R(cx - Math.round(rx * .55), top + Math.round(ry * .22), Math.max(2, Math.round(rx * .4)), 2, light);
    (spots || []).forEach(function (p) { o += R(cx + p[0], top + p[1], p[2], p[3] || p[2], "#fff"); });
    return o;
  }
  var STEM = "#f2e8c8", STEMD = "#d8cca8", GLOW = "#ffe27a";
  function mhouse(cap, dark, light) {
    return svg("0 0 64 64", R(10, 61, 44, 3, "rgba(0,0,0,.25)") + B(18, 26, 28, 34, STEM) + R(18, 26, 4, 34, STEMD) + R(18, 56, 28, 4, STEMD) +
      B(27, 42, 10, 18, "#7a4e2a") + R(35, 51, 1, 1, "#ffd24a") + B(21, 32, 7, 7, GLOW) + R(24, 32, 1, 7, O) + B(37, 32, 7, 7, GLOW) + R(40, 32, 1, 7, O) +
      B(40, 12, 5, 12, "#a9a9b0") + capShape(32, 2, 30, 24, cap, dark, light, [[-19, 9, 6], [-1, 4, 7], [15, 11, 6], [-9, 15, 4], [9, 18, 4], [22, 5, 4]]));
  }
  function mtower(cap, dark, light) {
    var o = B(15, 12, 18, 134, STEM) + R(15, 12, 3, 134, STEMD) + R(15, 142, 18, 4, STEMD), y, k = 0;
    for (y = 24; y < 134; y += 13) { o += B(20, y, 8, 7, k % 3 === 2 ? "#7ad0ff" : GLOW) + R(23, y, 1, 7, O); k++; }
    o += B(20, 120, 8, 26, "#7a4e2a");
    o += capShape(24, 82, 24, 16, cap, dark, light, [[-14, 5, 5], [2, 3, 6], [12, 8, 5]]);
    o += capShape(24, 42, 19, 13, cap, dark, light, [[-10, 4, 4], [3, 2, 5], [9, 7, 4]]);
    o += capShape(24, 4, 13, 10, cap, dark, light, [[-6, 3, 4], [4, 2, 3]]);
    o += R(23, 0, 2, 5, O) + R(25, 0, 5, 3, "#ffd24a");
    return svg("0 0 48 148", o);
  }
  function mstall(cap, dark) {
    return svg("0 0 40 36", R(3, 33, 34, 3, "rgba(0,0,0,.2)") + B(3, 12, 3, 22, "#8a5a31") + B(34, 12, 3, 22, "#8a5a31") +
      B(2, 26, 36, 6, "#a47a44") + R(2, 28, 36, 1, "#c9a066") + B(8, 20, 5, 6, "#7ad0ff") + B(16, 18, 5, 8, "#ff8ab0") + B(25, 20, 6, 6, "#b6ff7a") + R(9, 21, 1, 3, "#fff") + R(17, 19, 1, 4, "#fff") +
      capShape(20, 2, 19, 10, cap, dark, "#fff3e0", [[-11, 3, 3], [-2, 2, 3], [8, 4, 3], [13, 6, 2]]) + R(1, 13, 38, 1, O));
  }
  function mlamp() {
    return svg("0 0 14 34", '<circle cx="7" cy="7" r="12" fill="rgba(255,226,122,.28)"/>' + B(6, 12, 2, 22, "#4a3a5a") + R(4, 32, 6, 2, "#4a3a5a") + capShape(7, 2, 6, 6, "#ffd24a", "#e0a030", "#fff3a0", [[-2, 2, 1]]) + R(5, 8, 4, 2, "#fff3a0"));
  }
  /* habitants : les champignons dessines (face a l'arret, profil en marche, tourne vers la droite).
     teinte en degres (0 = rouge d'origine), sat et lum font varier la couleur du chapeau */
  function mfolk(teinte, sat, lum, delai) {
    var f = "filter:hue-rotate(" + teinte + "deg) saturate(" + sat + ") brightness(" + lum + ")";
    var d = delai ? ";animation-delay:-" + delai + "s" : "";
    function im(n, c) { return '<img alt="" draggable="false" class="' + c + '" src="img/champi-' + n + '.webp" style="' + d.slice(1) + '">'; }
    return '<div class="fo-hab" style="' + f + '">' + im("face", "fo-face") + im("profil", "fo-prof") + '</div>';
  }
  function mgate() {
    return svg("0 0 130 92", R(6, 89, 118, 3, "rgba(0,0,0,.22)") + B(12, 36, 16, 54, STEM) + R(12, 36, 3, 54, STEMD) + B(102, 36, 16, 54, STEM) + R(102, 36, 3, 54, STEMD) +
      capShape(20, 2, 22, 36, "#d9362b", "#a8281f", "#ff8a7a", [[-14, 10, 7], [0, 5, 8], [12, 16, 6], [-6, 22, 5]]) + capShape(110, 2, 22, 36, "#8a4de8", "#5a2fb0", "#c0a0ff", [[-14, 10, 7], [0, 5, 8], [12, 16, 6], [-6, 22, 5]]) +
      B(26, 40, 78, 6, "#8a5a31") + R(26, 42, 78, 1, "#c9a066") + R(46, 46, 1, 10, O) + B(43, 56, 7, 9, GLOW) + R(84, 46, 1, 10, O) + B(81, 56, 7, 9, GLOW));
  }
  function mmonument() {
    return svg("0 0 72 86", R(8, 83, 56, 3, "rgba(0,0,0,.25)") + B(14, 72, 44, 11, "#8a7a9a") + R(14, 74, 44, 2, "#b0a0c8") + B(30, 34, 12, 40, STEM) + R(30, 34, 3, 40, STEMD) +
      capShape(36, 4, 32, 34, "#5a7aff", "#3a4ad8", "#a0b8ff", [[-20, 12, 7], [-4, 6, 8], [14, 14, 7], [-10, 20, 5], [8, 25, 5], [22, 9, 4]]) + R(26, 12, 20, 2, "#c8e0ff"));
  }
  function mpad() {
    return svg("0 0 80 22", R(0, 20, 80, 2, "rgba(0,0,0,.2)") + B(0, 8, 80, 9, "#8a5a31") + R(0, 10, 80, 1, "#c9a066") + R(0, 14, 80, 1, "#5a3a22") + B(4, 16, 5, 6, "#5a3a22") + B(71, 16, 5, 6, "#5a3a22") + R(12, 9, 1, 8, "#5a3a22") + R(36, 9, 1, 8, "#5a3a22") + R(60, 9, 1, 8, "#5a3a22"));
  }
  function mbarrier() {
    var o = R(2, 26, 66, 3, "rgba(0,0,0,.2)") + B(4, 8, 4, 18, "#8a5a31") + B(62, 8, 4, 18, "#8a5a31"), x;
    for (x = 0; x < 6; x++) o += R(6 + x * 10, 11, 5, 5, "#d9362b") + R(11 + x * 10, 11, 5, 5, "#fff");
    o += B(4, 10, 62, 1, O) + R(4, 17, 62, 1, O) + R(6, 19, 58, 5, "#ffd24a") + R(6, 21, 58, 1, O);
    return svg("0 0 70 30", o);
  }
  function fnFar() {
    var g = rng(41), o = "", i;
    for (i = 0; i < 22; i++) { var tx = Math.round(g() * 196), th = 20 + Math.round(g() * 34), cr = 6 + Math.round(g() * 8); o += R(tx, 100 - th, 4, th, "#4a2a70") + blob(tx + 2, 100 - th, cr, "#4a2a70"); if (g() < .5) o += R(tx + 1, 100 - th + 8, 2, 2, "#ffe27a"); }
    return uri(200, 100, o);
  }
  function fnMid() {
    var g = rng(53), o = "", i;
    for (i = 0; i < 12; i++) { var tx = 6 + Math.round(g() * 188), th = 26 + Math.round(g() * 30), cr = 9 + Math.round(g() * 8), cc = ["#7a3a98", "#9a4a94", "#6a4aa8"][i % 3]; o += R(tx, 100 - th, 6, th, "#5a3480") + blob(tx + 3, 100 - th, cr, cc) + R(tx + 1, 100 - th + 12, 3, 3, "#ffe27a") + R(tx + 3, 100 - th - 3, 3, 3, "rgba(255,255,255,.45)"); }
    return uri(200, 100, o);
  }
  function fnGround(N) {
    var g = rng(88), o = "", i, x, y;
    o += R(0, 0, N, 14, "#4f8a6c") + R(0, 14, N, 46, "#7d6c9c") + R(0, 48, N, 12, "#6a5a88");
    for (i = 0; i < N * .8; i++) { x = Math.floor(g() * N); y = 15 + Math.floor(g() * 44); o += R(x, y, 3 + Math.floor(g() * 3), 2, g() < .5 ? "#8e7eb0" : "#6a5a88") + R(x, y + 2, 3, 1, "#5a4a78"); }
    for (i = 0; i < N * .5; i++) { x = Math.floor(g() * N); y = Math.floor(g() * 13); o += R(x, y, 1 + Math.floor(g() * 2), 1, g() < .5 ? "#3f7a5a" : "#6ab08a"); }
    o += R(0, 14, N, 1, "#5a4a78");
    return svg("0 0 " + N + " 60", o);
  }
  function fnHTML() {
    return '<div class="fo-fn" id="foFn" role="dialog" aria-label="Fungan">' +
      '<div class="fo-layer fo-far" id="foFnFar"></div><div class="fo-layer fo-mid" id="foFnMid"></div>' +
      '<div class="fo-scroll" id="foFnScroll"><div class="fo-world" id="foFnWorld"></div></div><div class="fo-fx" id="foFnFx"></div>' +
      '<div class="fo-title" id="foFnTitle"><h1>Fungan · ville des mille chapeaux</h1></div>' +
      '<button type="button" class="fo-btn fo-cv-back" id="foFnBack">←︎ Montgolfiere vers la foret</button>' +
      '<div class="fo-mgd" id="foFnD" style="display:none"><div class="nm" id="foFnNm"></div><div class="tx" id="foFnTx"></div><div class="bt"><button type="button" class="fo-btn" id="foFnNext">Entrer en ville</button></div></div></div>';
  }
  var fnTitleT = 0;
  function fput(html, xu, yu, wu, cls, say) {
    var d = document.createElement("div"), u = FW.u; d.className = "fo-it" + (cls ? " " + cls : "") + (say ? " fo-click" : "");
    d.style.left = (xu * u) + "px"; d.style.bottom = (yu * u) + "px"; d.style.width = (wu * u) + "px"; d.style.zIndex = String(200 - Math.round(yu));
    d.innerHTML = html; q("foFnWorld").appendChild(d);
    if (say) d.addEventListener("click", function (e) { if (noClick) return; e.stopPropagation(); saySmall(d, say, el.foFn); });
    return d;
  }
  /* un champignon dessine, h = hauteur voulue ; maison = avec porte et fenetre */
  function fchamp(n, xu, yu, h, cls, say, maison) {
    var C = window.YYChampi, w = h * C.ratio(n);
    return fput(C.html(n, maison ? C.porte(n) : ""), xu - w / 2, yu, w, cls, say);
  }
  function fsign(txt, xu, yu, h) { return fput('<div class="fo-sign" style="position:relative"><div class="fo-plank">' + txt + '</div><div class="fo-post" style="height:' + Math.round((h || 10) * FW.u) + 'px"></div></div>', xu, yu, 20, "", ["Fungan. Une ville qui pousse un peu plus chaque nuit."]); }
  function buildFungan() {
    var vw = innerWidth, vh = innerHeight, u = vh / 200, N = 1560, Wpx = Math.round(N * u), g = rng(7077), i, x;
    FW.u = u; var wd = q("foFnWorld"); wd.innerHTML = ""; wd.style.width = Wpx + "px";
    var gd = document.createElement("div"); gd.className = "fo-ground"; gd.style.width = Wpx + "px"; gd.style.height = (60 * u) + "px"; gd.innerHTML = fnGround(N); wd.appendChild(gd);
    el.foFnFar.style.backgroundImage = fnFar(); el.foFnMid.style.backgroundImage = fnMid();
    el.foFnFar.style.width = (vw + (Wpx - vw) * .12 + 400) + "px"; el.foFnMid.style.width = (vw + (Wpx - vw) * .32 + 400) + "px";
    var CAPS = [["#d9362b", "#a8281f", "#ff8a7a"], ["#e8a030", "#b07018", "#ffd88a"], ["#8a4de8", "#5a2fb0", "#c0a0ff"], ["#2fb8a8", "#1a8478", "#8af0e0"], ["#e0608a", "#b03a62", "#ffa8c4"]];
    /* le port des montgolfieres (arrivee) */
    fput(mpad(), 6, 12, 80, "", ["Le ponton des montgolfieres. Depart pour la foret quand le vent veut bien."]);
    var sb = fput(balloonRed(BAL_SPECIAL), 22, 21, 44, "fo-click fo-idle"); sb.addEventListener("click", function () { if (!noClick) leaveFungan(); });
    fsign("Port · depart foret", 78, 8);
    /* la grande porte */
    var porte = ["La porte de Fungan : un champignon rouge, un champignon violet, et une poutre entre les deux."];
    fchamp(10, 136, 14, 100, "", porte); fchamp(33, 206, 14, 92, "", porte);
    fsign("Fungan", 171, 14, 26);
    /* quartier des maisons */
    var Hq = ["Une maison en forme de champignon. Quelle surprise.", "La fumee de la cheminee sent la foret mouillee.", "Un panneau : « Prie de ne pas cueillir les voisins. »", "Les fenetres brillent meme en plein jour. Ici, c'est normal.", "On entend quelqu'un ronfler a l'interieur. Doucement, comme un champignon."];
    var MAISONS = [25, 38, 14, 43, 49, 16, 52], FOND = [2, 46, 11, 37, 24];
    for (i = 0, x = 276; x < 640; i++, x += 56) fchamp(MAISONS[i % MAISONS.length], x, 22 + (i % 2) * 3, 58 + (i % 3) * 7, "fo-click", Hq, true);
    for (i = 0, x = 300; x < 640; i++, x += 74) fchamp(FOND[i % FOND.length], x, 46, 44, "", Hq);
    for (x = 236; x < 1400; x += 64) fput(mlamp(), x, 10, 7, "fo-glow");
    fsign("Quartier des Cepes", 262, 8);
    /* le marche aux spores */
    fput(svg("0 0 1 1", ""), 640, 0, 1, "");
    var SQ = ["Spores de collection, bocaux de rosee, chapeaux d'occasion. Rien n'est garanti, tout pousse.", "Un etal de bocaux lumineux. L'un d'eux murmure.", "On y vend des chapeaux. Certains sont encore attaches a leur proprietaire.", "Des bocaux de rosee fermentee. Le vendeur dit : « C'est du terroir. »"];
    for (i = 0, x = 680; i < 4; i++, x += 62) { var c3 = CAPS[(i * 2 + 1) % CAPS.length]; fput(mstall(c3[0], c3[1]), x, 18, 44, "fo-click", SQ); }
    fsign("Marche aux spores", 700, 8);
    /* la Grand'Place */
    fchamp(32, 1000, 16, 104, "fo-click fo-glow", ["« A la gloire du Premier Champignon, ne sous la pluie, il y a tres longtemps. » (Personne ne sait quand.)", "Le monument brille un peu plus quand on le regarde. Ou c'est une impression."]);
    fsign("Grand'Place", 986, 6);
    /* tours */
    var T = [["Mairie", 1100, CAPS[0], "Mairie de Fungan. Ouverte du lundi au jeudi. Fermee le vendredi, parce que le maire pousse."], ["Bibliotheque mycologique", 1170, CAPS[2], "Des milliers de livres sur les champignons. Les plus vieux sont couverts de moisissure : c'est voulu."], ["Tour des spores", 1240, CAPS[3], "On y fabrique les spores de la ville. Silence : ca germe."]];
    T.forEach(function (t, k) { fchamp([8, 23, 47][k], t[1] + 19, 24 + k * 2, 120 + k * 6, "fo-click", t[3], true); fsign(t[0], t[1] + 2, 6 + k * 2, 8); });
    /* taverne */
    fchamp(41, 1367, 22, 76, "fo-click", ["La Taverne du Cepe. On y sert de la rosee fermentee, au chapeau.", "De la musique en sort, et une odeur de pain aux spores."], true);
    fsign("Taverne du Cepe", 1348, 8);
    /* chantier : la suite viendra */
    var bar = fput(mbarrier(), 1450, 12, 60, "fo-click", ["Quartier en construction. La suite de Fungan arrive bientot."]);
    fsign("En construction", 1462, 4, 8);
    /* habitants */
    var QF = ["Bienvenue a Fungan ! Evitez de marcher sur le mycelium, il est susceptible.", "Vous venez de la foret ? Comment sont les arbres ? Toujours aussi... verticaux ?", "Le mongolfier ? Oui, c'est un des notres. Il a toujours eu un champignon sur la tete, meme ici.", "A Fungan, tout pousse : les maisons, les tours, les rumeurs.", "Chut. La ville dort. Enfin, elle pousse."];
    var hg = rng(424);
    [[190, 0], [330, 1], [430, 2], [560, 3], [660, 0], [790, 1], [900, 2], [1040, 3], [1090, 0], [1290, 1], [1410, 2]].forEach(function (p, k) {
      var h = 14 + hg() * 18, dl = +(hg() * 16).toFixed(2), tn = Math.round((k * 67 + hg() * 30) % 360);
      var it = fput(mfolk(tn, (.7 + hg() * .8).toFixed(2), (.8 + hg() * .55).toFixed(2), dl), p[0], 8 + (k % 3) * 3, h, "fo-walk fo-click", QF);
      it.style.animationDelay = "-" + dl + "s";
    });
    fput(mfolk(0, 1, 1, 0), 150, 10, 16, "fo-click", ["Gardien du port : « Bienvenue ! Les montgolfieres speciales partent de ce ponton. »"]);
    /* fond : arbres-champignons geants au bout du monde */
    for (i = 0, x = N - 60; x < N; i++, x += 18) fchamp([30, 4, 31, 42][i % 4], x, 6 + g() * 20, 70 + g() * 26, "");
    /* spores qui flottent */
    var fx = q("foFnFx"); fx.innerHTML = "";
    for (i = 0; i < 30; i++) { var f = document.createElement("div"); f.className = "fo-ff"; f.style.cssText = "left:" + (g() * 100) + "%;top:" + (20 + g() * 70) + "%;animation-duration:" + (3 + g() * 5) + "s;animation-delay:-" + (g() * 5) + "s"; fx.appendChild(f); }
  }
  function onFnScroll() {
    var sl = el.foFnScroll.scrollLeft;
    el.foFnFar.style.transform = "translate3d(" + (-sl * .12) + "px,0,0)"; el.foFnMid.style.transform = "translate3d(" + (-sl * .32) + "px,0,0)";
    if (sl > 40) q("foFnTitle").style.opacity = 0;
  }
  function openFungan() {
    build(); if (fnOn) return; fnOn = true;
    buildFungan(); el.foFnScroll.scrollLeft = 0; onFnScroll(); q("foFnTitle").style.opacity = 1; el.foFn.classList.add("on");
    clearTimeout(fnTitleT); fnTitleT = setTimeout(function () { q("foFnTitle").style.opacity = 0; }, 5000);
  }
  function closeFn() { if (!fnOn) return; fnOn = false; if (el.foFn) el.foFn.classList.remove("on"); hideFnDlg(); }
  function fnDlg(nm, tx, btn) { q("foFnNm").textContent = nm; q("foFnTx").textContent = tx; q("foFnNext").textContent = btn || "Entrer en ville"; q("foFnD").style.display = "block"; }
  function hideFnDlg() { var d = q("foFnD"); if (d) d.style.display = "none"; }
  function fnWelcome() { if (!fnOn) return; fnDlg("Gardien du port", "Bienvenue a Fungan, voyageur ! Ici, tout pousse : les maisons, les tours, et surtout les rumeurs. Promene-toi, la Grand'Place est tout droit. Et ne marche pas sur le mycelium."); }
  function leaveFungan() {
    if (riding || !fnOn) return; hideFnDlg(); rideBal = BAL_SPECIAL;
    ride("", [[400, "Retour a la foret"], [1700, "Whouuush !"]], function () { closeFn(); }, function () { el.foRide.innerHTML = ""; rideBal = null; });
  }
  function initFn() {
    el.foFn = q("foFn"); el.foFnScroll = q("foFnScroll"); el.foFnFar = q("foFnFar"); el.foFnMid = q("foFnMid");
    el.foFnScroll.addEventListener("scroll", onFnScroll, { passive: true });
    el.foFnScroll.addEventListener("wheel", function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.foFnScroll.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    el.foFnScroll.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button !== 0) return; fdrag = { x: e.clientX, l: el.foFnScroll.scrollLeft, m: 0 }; });
    window.addEventListener("pointermove", function (e) { if (!fdrag) return; var dx = e.clientX - fdrag.x; fdrag.m = Math.max(fdrag.m, Math.abs(dx)); if (fdrag.m > 6) { el.foFnScroll.classList.add("drag"); el.foFnScroll.scrollLeft = fdrag.l - dx; } });
    window.addEventListener("pointerup", function () { if (fdrag) { noClick = fdrag.m > 6; fdrag = null; el.foFnScroll.classList.remove("drag"); setTimeout(function () { noClick = false; }, 30); } });
    q("foFnBack").addEventListener("click", leaveFungan);
    q("foFnNext").addEventListener("click", hideFnDlg);
    window.addEventListener("resize", function () { if (fnOn) { var sl = el.foFnScroll.scrollLeft; buildFungan(); el.foFnScroll.scrollLeft = sl; onFnScroll(); } });
  }

  /* ---- CHEZ LE MONGOLFIER ---- */
  var MG_LINES = [
    "Coin ! Entre, entre, ne touche pas aux cordes. Enfin si, un peu, mais doucement.",
    "Je suis le mongolfier. Avec ma famille, on s'occupe de toutes les montgolfieres du monde. Toutes. Celle de la clairiere, celle du port, celle de la mare... meme celles que personne n'a jamais vues.",
    "Le champignon sur ma tete ? Il etait la avant moi. Je ne sais plus si c'est lui qui me porte ou moi qui le porte. En tout cas, il ne tombe jamais.",
    "Moi, je viens de Fungan. Une grande ville. Tres grande. Mais ca, c'est une autre histoire... je te la raconterai plus tard."
  ];
  var MG_KIDS = [["Un petit canard", "Papa dit toujours « coin » avant de decoller. C'est la check-list."], ["Un petit canard", "Moi, je gonfle les ballons. Mon frere les degonfle. On est tres complementaires."], ["La mamie canard", "Mon mari raconte toujours la meme histoire sur Fungan. Moi, je la connais par coeur. Elle est plus longue qu'il ne le dit."]];
  var mgMsgT = 0;
  function mgSay(nm, t) { var m = q("foMgMsg"); m.textContent = nm + " : " + t; m.classList.add("on"); clearTimeout(mgMsgT); mgMsgT = setTimeout(function () { m.classList.remove("on"); }, 4200); }
  function showMg() {
    q("foMgTx").textContent = MG_LINES[mgI]; q("foMgNext").hidden = false; q("foMgNext").textContent = mgI >= MG_LINES.length - 1 ? "Au revoir" : "Suite ▶︎";
    if (mgI >= MG_LINES.length - 1) fnKnownSet();
    q("foMgFn").hidden = !fnKnown();
  }
  var fnMem = false;
  function fnKnown() { try { if (localStorage.getItem("yy_fungan_known_v1") === "1") return true; } catch (e) {} return fnMem; }
  function fnKnownSet() { fnMem = true; try { localStorage.setItem("yy_fungan_known_v1", "1"); } catch (e) {} }
  function askFungan() {
    q("foMgFn").hidden = true; q("foMgNext").hidden = true;
    q("foMgTx").textContent = "Fungan ? Mais bien sur ! Pas dans n'importe quel ballon, cela dit : il te faut la montgolfiere speciale, celle a spores. Monte, accroche-toi, et ne respire pas trop fort.";
    tone(392, 160, "triangle", .05); setTimeout(function () { tone(523, 200, "triangle", .05); }, 150);
    setTimeout(function () { if (mgOn && !riding) rideToFungan(); }, 2800);
  }
  function rideToFungan() {
    rideBal = BAL_SPECIAL;
    ride("", [[400, "Montgolfiere speciale !"], [1700, "Cap sur Fungan..."]], function () { closeMg(); openFungan(); }, function () { el.foRide.innerHTML = ""; rideBal = null; fnWelcome(); });
  }
  function openMg() {
    if (riding || dlgOn || caveOn || mgOn) return; mgOn = true; mgI = 0; hideDlg();
    el.foMg.classList.add("on"); tone(330, 160, "triangle", .05); setTimeout(function () { tone(392, 220, "triangle", .05); }, 140); showMg();
  }
  function closeMg() { if (!mgOn) return; mgOn = false; if (el.foMg) el.foMg.classList.remove("on"); }
  function initMg() {
    el.foMg = q("foMg");
    q("foMgFn").addEventListener("click", askFungan);
    q("foMgNext").addEventListener("click", function () { tone(520, 70, "square", .03); if (mgI < MG_LINES.length - 1) { mgI++; showMg(); } else { SFXback(); closeMg(); } });
    q("foMgD").addEventListener("click", function (e) { if (!e.target.closest("button") && mgI < MG_LINES.length - 1) { mgI++; showMg(); } });
    q("foMgBack").addEventListener("click", function () { SFXback(); closeMg(); });
    q("foMgDuck").addEventListener("click", function () { tone(280, 120, "square", .04); mgSay("Le mongolfier", "Coin ! Oui, c'est bien moi."); });
    ["foMgK1", "foMgK2", "foMgK3"].forEach(function (id, n) { q(id).addEventListener("click", function () { tone(660 - n * 90, 90, "square", .03); mgSay(MG_KIDS[n][0], MG_KIDS[n][1]); }); });
  }
  function SFXback() { tone(262, 120, "square", .04); setTimeout(function () { tone(196, 160, "square", .04); }, 90); }
  var actxHolder = 0;


  /* ---- dialogue ---- */
  function showDlg(nm, tx, buttons) {
    el.foNm.textContent = nm; el.foTx.textContent = tx; el.foBt.innerHTML = "";
    (buttons || []).forEach(function (b) { var bt = document.createElement("button"); bt.type = "button"; bt.className = "fo-btn"; bt.textContent = b[0]; bt.addEventListener("click", function (e) { e.stopPropagation(); hideDlg(); b[1](); }); el.foBt.appendChild(bt); });
    el.foDlg.classList.add("on"); dlgOn = true;
  }
  function hideDlg() { el.foDlg.classList.remove("on"); dlgOn = false; }
  function askRide() {
    if (riding || dlgOn) return;
    showDlg("La montgolfiere rouge", "Une grande montgolfiere rouge, amarree au milieu de la clairiere. Sur la nacelle, une etiquette : « Prochain depart : Articleland. Montez, on s'occupe du reste. »",
      [["Monter a bord", function () {
        var m = window.YYMeteo;
        if (m) { var v = m.volPossible(); if (!v.ok) { m.volRefus(v.raison); return; } m.volPrendre(); }
        rideToArticleland();
      }], ["Pas maintenant", function () {}]]);
  }

  /* ---- la chevauchee ---- */
  function rideScene(label) {
    el.foRide.innerHTML = "";
    var g34 = uri(160, 34, R(0, 0, 160, 34, "#5cbb48") + R(0, 0, 160, 4, "#86d870") + R(0, 14, 160, 12, "#c9a066") + R(0, 14, 160, 2, "#a47a44") + R(0, 24, 160, 2, "#a47a44") + R(20, 18, 3, 1, "#8a6a3a") + R(90, 20, 3, 1, "#8a6a3a"));
    [["38%", "30%", farTile(), "12s", ".9"], ["30%", "40%", midTile(), "6s", "1"], ["0", "34%", g34, "1.4s", "1"], ["0", "12%", grassFront(), ".8s", "1"]].forEach(function (L) {
      var d = document.createElement("div"); d.className = "fo-rl"; d.style.bottom = L[0]; d.style.height = L[1]; d.style.backgroundImage = L[2]; d.style.animationDuration = L[3]; d.style.opacity = L[4]; el.foRide.appendChild(d);
    });
    var h = document.createElement("div"); h.className = "fo-rdb"; h.innerHTML = balloonRed(rideBal || BAL_RED); el.foRide.appendChild(h);
    var t = document.createElement("div"); t.className = "fo-rtx"; t.id = "foRtx"; t.textContent = label; el.foRide.appendChild(t);
  }
  function dust() { var d = document.createElement("div"); d.className = "fo-dust"; d.style.left = (36 + Math.random() * 6) + "%"; el.foRide.appendChild(d); setTimeout(function () { if (d.parentNode) d.remove(); }, 800); }
  function ride(label, texts, onMid, onEnd) {
    riding = true; rideScene(label); el.foRide.classList.add("on");
    var tx = q("foRtx"), t = 0;
    rideTimers.forEach(clearTimeout); rideTimers = [];
    var iv = setInterval(dust, 140);
    texts.forEach(function (T) { rideTimers.push(setTimeout(function () { tx.style.opacity = 1; tx.textContent = T[1]; }, T[0])); rideTimers.push(setTimeout(function () { tx.style.opacity = 0; }, T[0] + 1100)); });
    rideTimers.push(setTimeout(function () { clearInterval(iv); if (onMid) onMid(); }, 3300));
    rideTimers.push(setTimeout(function () { el.foRide.classList.remove("on"); riding = false; if (onEnd) onEnd(); }, 4200));
  }
  function rideToArticleland() {
    ride("", [[500, "On decolle !"], [1700, "Whouuuush !"]], function () {
      closeNow(); if (window.__showArticleland) window.__showArticleland();
    }, function () { el.foRide.innerHTML = ""; });
  }

  /* ---- ouverture / fermeture ---- */
  function goGare() {
    if (riding) return; closeNow(); if (window.__yyOpenGare) window.__yyOpenGare();
  }
  var foOH = "", foOB = "", foLocked = false;
  function foLock(on) {
    try {
      if (on && !foLocked) { foOH = document.documentElement.style.overflow; foOB = document.body.style.overflow; document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden"; foLocked = true; }
      else if (!on && foLocked) { document.documentElement.style.overflow = foOH; document.body.style.overflow = foOB; foLocked = false; }
    } catch (e) {}
  }
  function closeNow() {
    foLock(false); open = false; hideDlg(); closeCave(); closeMg(); closeFn(); el.fo.classList.remove("show");
    setTimeout(function () { if (!open) el.fo.classList.remove("on"); }, 650);
    document.removeEventListener("keydown", onKey, true);
  }
  function onKey(e) { if (e.key === "Escape" && !riding) { if (fnOn) leaveFungan(); else if (mgOn) closeMg(); else if (caveOn) closeCave(); else if (dlgOn) hideDlg(); else goGare(); } }
  function openForest(opts) {
    build(); opts = opts || {};
    if (open) return; open = true;
    foLock(true); el.fo.classList.add("on"); buildWorld(); el.foScroll.scrollLeft = W.off; onScroll(); hideDlg();
    el.foTitle.classList.remove("gone"); el.foHint.classList.remove("hid");
    requestAnimationFrame(function () { el.fo.classList.add("show"); });
    document.addEventListener("keydown", onKey, true);
    setTimeout(function () { el.foHint.classList.add("hid"); }, 9000); setTimeout(function () { el.foTitle.classList.add("gone"); }, 4500);
    if (opts.from === "articleland") ride("", [[400, "Atterrissage !"], [1700, "Bienvenue en foret"]], null, function () { el.foRide.innerHTML = ""; });
  }
  window.__openForest = openForest;
  window.__openFungan = openFungan;
  window.__closeForest = function () { if (open) closeNow(); };
})();
