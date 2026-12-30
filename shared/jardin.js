/* =====================================================================
   JARDIN ET JARDINERIE (catalogue partage par le site principal ET le mode multijoueur)
   - Un jardin est accroche a la maison (cote porte). Les objets "garden" se posent uniquement dehors.
   - Les objets "both" se posent dedans ou dehors.
   - YYJardin.attach(ctx, B) : ctx = { T, box, cyl, cylZ, sph, four, L, G, GL, C, WD, DK, ST, rnd, mkTex, ps1 }
   ===================================================================== */
(function () {
  "use strict";
  var GD = 9;
  var CATS = [["arbres", "Arbres"], ["fleurs", "Fleurs"], ["plantes", "Plantes"], ["accessoires", "Accessoires"], ["animaux", "Animaux"]], CATS_B = [["construction", "Construction"]];
  var ITEMS = [], BLD = {};
  function it(id, name, em, cat, price, w, d, o, fn) { ITEMS.push({ id: id, name: name, em: em, cat: cat, price: price, w: w, d: d, o: o || {} }); BLD[id] = fn; }

  /* ---------------- outils ---------------- */
  function mk(c) {
    var T = c.T, H = { T: T, c: c, box: c.box, cyl: c.cyl, sph: c.sph, L: c.L, G: c.G, GL: c.GL, WD: c.WD, DK: c.DK, ST: c.ST, four: c.four, cylZ: c.cylZ };
    H.cone = function (g, r, h, x, y, z, m, seg) { var s = new T.Mesh(new T.ConeGeometry(r, h, seg || 8), m); s.position.set(x, y + h / 2, z); g.add(s); return s; };
    H.oct = function (g, r, x, y, z, m) { var s = new T.Mesh(new T.OctahedronGeometry(r), m); s.position.set(x, y, z); g.add(s); return s; };
    H.grp = function (g, x, y, z) { var q = new T.Group(); q.position.set(x, y, z); g.add(q); return q; };
    H.an = function (g, fn) { var p = g.userData.anim; g.userData.anim = p ? function (t) { p(t); fn(t); } : fn; };
    var _lf = {}, _bk = {}, _lt = null, _bt = null;
    H.ps1 = c.ps1;
    H.LF = function (col) {
      if (!_lt) _lt = c.mkTex(32, function (g, s) { g.fillStyle = "#e8e8e8"; g.fillRect(0, 0, s, s); for (var i = 0; i < 260; i++) { var v = 120 + Math.floor(Math.random() * 135); g.fillStyle = "rgb(" + v + "," + v + "," + v + ")"; g.fillRect(Math.floor(Math.random() * s), Math.floor(Math.random() * s), 2 + (i % 3), 2 + (i % 2)); } for (i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(Math.floor(Math.random() * s), Math.floor(Math.random() * s), 1, 1); } }, 2, 2);
      return _lf[col] || (_lf[col] = c.ps1(new T.MeshLambertMaterial({ map: _lt, color: col })));
    };
    H.BK = function (col) {
      if (!_bt) _bt = c.mkTex(16, function (g, s) { g.fillStyle = "#c8c8c8"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 2) { g.fillStyle = "rgba(0,0,0," + (.12 + (i % 4) * .06) + ")"; g.fillRect(i, 0, 1, s); } for (i = 0; i < 20; i++) { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(Math.floor(Math.random() * s), Math.floor(Math.random() * s), 1, 3); } }, 1, 2);
      return _bk[col] || (_bk[col] = c.ps1(new T.MeshLambertMaterial({ map: _bt, color: col })));
    };
    H.ell = function (g, r, sx, sy, sz, x, y, z, m) { var s = H.sph(g, r, x, y, z, m); s.scale.set(sx, sy, sz); return s; };
    return H;
  }

  /* ================= ARBRES ================= */
  /* teinte plus claire / plus sombre d'une feuille (style Animal Crossing : dessus lumineux, dessous plus froid) */
  function tint(H, m, k) { var c = m.color.clone(); if (k > 1) c.lerp(new H.T.Color(0xfff6a8), Math.min(1, (k - 1) * 1.6)); else c.multiplyScalar(k); return H.LF(c.getHex()); }
  function crown(H, g, y, r, m, m2) {
    var up = tint(H, m, 1.18), dn = tint(H, m, .78), i, a;
    H.ell(g, r * .62, 1.25, .7, 1.25, 0, y - r * .5, 0, dn);
    H.ell(g, r, 1, .92, 1, 0, y, 0, m);
    for (i = 0; i < 7; i++) { a = i * 0.8976 + .3; H.sph(g, r * (.46 + (i % 3) * .05), Math.cos(a) * r * .8, y + (i % 2 ? -.12 : .1) * r, Math.sin(a) * r * .8, (m2 && i % 2) ? m2 : (i % 3 ? m : up)); }
    for (i = 0; i < 4; i++) { a = i * 1.571 + .8; H.sph(g, r * .42, Math.cos(a) * r * .42, y + r * .62, Math.sin(a) * r * .42, i % 2 ? up : (m2 || up)); }
    H.sph(g, r * .4, 0, y + r * .82, 0, up);
  }
  /* buisson rond et bosselé */
  function bush(H, g, r, m, y0) {
    var up = tint(H, m, 1.18), dn = tint(H, m, .8), i, a; y0 = y0 == null ? r * .72 : y0;
    H.ell(g, r, 1.12, .82, 1.12, 0, y0, 0, m);
    for (i = 0; i < 6; i++) { a = i * 1.0472 + .4; H.sph(g, r * .5, Math.cos(a) * r * .78, y0 + (i % 2 ? .02 : .12) * r, Math.sin(a) * r * .78, i % 2 ? m : dn); }
    for (i = 0; i < 3; i++) { a = i * 2.0944; H.sph(g, r * .46, Math.cos(a) * r * .38, y0 + r * .5, Math.sin(a) * r * .38, up); }
  }
  function dots(H, g, y, r, n, m, rad) {
    for (var i = 0; i < n; i++) { var a = i * 2.39996, b = Math.acos(1 - (i + .5) / n * 1.4); H.sph(g, rad || .06, Math.cos(a) * Math.sin(b) * r, y + Math.cos(b) * r * .9, Math.sin(a) * Math.sin(b) * r, m); }
  }
  function tree(H, g, s) {
    var L = H.L, G = H.G, k = s.k, h = s.h || 1.2, r = s.r || .9, tm = H.BK(s.tc || 0x6a4527), lm = H.LF(s.lc || 0x2f7a35), i, a;
    if (k === "ball") {
      H.cyl(g, (s.tr || .12) * .75, s.tr || .12, h, 0, 0, 0, tm, 8); H.ell(g, (s.tr || .12) * 1.5, 1, .55, 1, 0, .05, 0, tm); for (i = 0; i < 3; i++) { var ra = i * 2.09 + .5; H.ell(g, (s.tr || .12) * .8, 1.6, .5, .8, Math.cos(ra) * (s.tr || .12) * 1.7, .05, Math.sin(ra) * (s.tr || .12) * 1.7, tm).rotation.y = -ra; } H.sph(g, (s.tr || .12) * .8, 0, h * .55, 0, tm); crown(H, g, h + r * .55, r, lm, s.lc2 ? H.LF(s.lc2) : null);
      if (s.fc) dots(H, g, h + r * .55, r * 1.02, s.fn || 9, s.glow ? G(s.fc) : L(s.fc), s.fr || .07);
      if (s.bands) for (i = 0; i < 5; i++) H.box(g, (s.tr || .12) * 2.1, .06, (s.tr || .12) * 2.1, 0, .15 + i * .22, 0, L(0x222222));
    } else if (k === "cone") {
      var n = s.n || 4; H.cyl(g, .1, .14, h * .6, 0, 0, 0, tm, 7); H.ell(g, .2, 1, .5, 1, 0, .04, 0, tm);
      for (i = 0; i < n; i++) { var rr = r * (1 - i * .2), y0 = h * .45 + i * (s.ch || .7) * .62; H.cone(g, rr, s.ch || .9, 0, y0, 0, i % 2 ? tint(H, lm, .9) : lm, 10); H.ell(g, rr * .92, 1, .3, 1, 0, y0 + .02, 0, tint(H, lm, .78)); if (i === n - 1) H.sph(g, .1, 0, y0 + (s.ch || .9) - .03, 0, tint(H, lm, 1.25)); if (s.sc) H.cone(g, rr * .78, (s.ch || .9) * .5, 0, y0 + (s.ch || .9) * .5, 0, L(0xf4f8ff), 8); }
    } else if (k === "umb") {
      H.cyl(g, .1, .15, h, 0, 0, 0, tm, 6); if (s.lean) { H.box(g, .08, .6, .08, .15, h - .1, 0, tm).rotation.z = -.6; }
      H.ell(g, r, 1.7, .32, 1.7, 0, h + .1, 0, lm); H.ell(g, r * .7, 1.5, .3, 1.5, 0, h + .38, 0, s.lc2 ? H.LF(s.lc2) : lm);
    } else if (k === "col") {
      H.cyl(g, .08, .12, h * .5, 0, 0, 0, tm, 6); H.ell(g, r, .55, 2.3, .55, 0, h * .5 + r * 1.4, 0, lm);
    } else if (k === "weep") {
      H.cyl(g, .1, .17, h, 0, 0, 0, tm, 7); crown(H, g, h + r * .5, r, lm);
      for (i = 0; i < 14; i++) { a = i / 14 * 6.2832; var len = .9 + (i % 3) * .25; H.box(g, .05, len, .05, Math.cos(a) * r * 1.05, h + r * .5 - len, Math.sin(a) * r * 1.05, s.lc2 ? H.LF(s.lc2) : lm); }
    } else if (k === "palm" || k === "banana") {
      var bx = 0, seg = 5; for (i = 0; i < seg; i++) { bx = Math.sin(i * .25) * .12 * i; H.cyl(g, .09, .11, h / seg + .02, bx, i * h / seg, 0, tm, 6); }
      var top = H.grp(g, bx, h, 0), nf = k === "banana" ? 6 : 8;
      for (i = 0; i < nf; i++) { var fr = H.grp(top, 0, 0, 0); fr.rotation.y = i / nf * 6.2832; var m = H.box(fr, k === "banana" ? .55 : .26, .03, k === "banana" ? 1.5 : 1.3, 0, 0, k === "banana" ? .75 : .65, lm); m.rotation.x = k === "banana" ? .35 : .5; }
      if (k === "banana") { for (i = 0; i < 6; i++) H.box(top, .08, .26, .08, Math.cos(i) * .1, -.3, Math.sin(i) * .1, L(0xf2d030)).rotation.x = .3; H.sph(top, .09, 0, -.15, .12, L(0x8a2a5a)); }
      else for (i = 0; i < 3; i++) H.sph(top, .09, Math.cos(i * 2.1) * .13, -.1, Math.sin(i * 2.1) * .13, L(s.fc || 0x6a4a22));
      H.an(g, function (t) { top.rotation.z = Math.sin(t * .8) * .03; });
    } else if (k === "baobab") {
      H.cyl(g, .5, .75, h, 0, 0, 0, tm, 9); H.cyl(g, .38, .5, .5, 0, h, 0, tm, 9);
      for (i = 0; i < 5; i++) { a = i * 1.26; var bx2 = Math.cos(a) * .5, bz2 = Math.sin(a) * .5; H.cyl(g, .05, .09, .8, bx2, h + .3, bz2, tm, 5).rotation.z = Math.cos(a) * .4; H.sph(g, .38, bx2 * 1.8, h + 1.2, bz2 * 1.8, lm); }
    } else if (k === "bamboo") {
      for (i = 0; i < 8; i++) { var px = Math.cos(i * 2.3) * .35, pz = Math.sin(i * 2.3) * .35, hh = h * (.75 + (i % 3) * .15); H.cyl(g, .05, .055, hh, px, 0, pz, lm, 6); for (var q = 1; q < 5; q++) H.cyl(g, .065, .065, .035, px, hh * q / 5, pz, L(0x2a6a28), 6); H.box(g, .3, .03, .1, px, hh, pz, L(0x58b048)).rotation.y = i; H.box(g, .1, .03, .3, px, hh - .12, pz, L(0x58b048)).rotation.y = i; }
    } else if (k === "bonsai") {
      H.box(g, .5, .12, .35, 0, 0, 0, L(0x7a4a2a)); H.cyl(g, .035, .06, .35, 0, .12, 0, tm, 5).rotation.z = .25; H.sph(g, .17, .06, .6, 0, lm); H.sph(g, .13, -.14, .5, .05, lm); H.sph(g, .11, .2, .47, -.04, lm);
      if (s.fc) dots(H, g, .6, .17, 6, L(s.fc), .03);
    } else if (k === "xmas") {
      H.cyl(g, .1, .14, .4, 0, 0, 0, tm, 6); for (i = 0; i < 4; i++) H.cone(g, r * (1 - i * .22), .9, 0, .3 + i * .55, 0, lm, 8);
      var cols = [0xff3030, 0xffd030, 0x30a0ff, 0xff60e0, 0xffffff]; for (i = 0; i < 22; i++) { a = i * 2.4; var yy = .5 + (i % 11) * .19, rad = r * (1 - (yy - .3) / 2.4) * .85; H.sph(g, .055, Math.cos(a) * rad, yy, Math.sin(a) * rad, G(cols[i % 5])); }
      var star = H.oct(g, .16, 0, 2.7, 0, G(0xffe84a)); star.scale.y = 1.4; H.an(g, function (t) { star.rotation.y = t * 2; });
    } else if (k === "crystal") {
      H.cyl(g, .1, .15, h, 0, 0, 0, L(0x3a2a5a), 6); var cs = [];
      for (i = 0; i < 7; i++) { var o = H.oct(g, .2 + (i % 3) * .06, Math.cos(i * 2.4) * .7, h + .2 + (i % 4) * .28, Math.sin(i * 2.4) * .7, G([0xff5ae0, 0x5ae0ff, 0xb05aff, 0x8aff7a][i % 4])); o.scale.y = 1.7; cs.push(o); }
      H.an(g, function (t) { cs.forEach(function (o, j) { o.rotation.y = t * (1 + j * .1); o.position.y = h + .2 + (j % 4) * .28 + Math.sin(t * 1.6 + j) * .08; }); });
    } else if (k === "candy") {
      for (i = 0; i < 6; i++) H.cyl(g, .1, .1, h / 6, 0, i * h / 6, 0, i % 2 ? L(0xffffff) : L(0xff5a8a), 8);
      var cc = [0xff5a8a, 0x5ae0ff, 0xffd84a, 0x9aff6a, 0xc07aff]; for (i = 0; i < 7; i++) { a = i * .9; var ly = h + .15 + (i % 3) * .3; H.sph(g, .32, Math.cos(a) * .6, ly, Math.sin(a) * .6, L(cc[i % 5])); H.sph(g, .14, Math.cos(a) * .6, ly + .02, Math.sin(a) * .6 + .28, L(0xffffff)); }
    } else if (k === "shroom") {
      H.cyl(g, .22, .3, h, 0, 0, 0, L(0xf4ead0), 8); H.ell(g, r, 1, .55, 1, 0, h + .05, 0, L(s.lc || 0xd02a2a));
      for (i = 0; i < 9; i++) { a = i * 2.4; var rr2 = r * (.25 + (i % 3) * .22); H.sph(g, .1, Math.cos(a) * rr2, h + .05 + Math.sqrt(Math.max(0, r * r - rr2 * rr2)) * .5, Math.sin(a) * rr2, L(0xffffff)); }
    } else if (k === "dead") {
      H.cyl(g, .1, .17, h, 0, 0, 0, L(0x4a3a30), 6);
      for (i = 0; i < 6; i++) { a = i * 1.1; var b = H.box(g, .06, .8, .06, Math.cos(a) * .22, h * .6 + i * .12, Math.sin(a) * .22, L(0x4a3a30)); b.rotation.z = Math.cos(a) * .8; b.rotation.x = Math.sin(a) * .8; }
    } else if (k === "glow") {
      H.cyl(g, .1, .16, h, 0, 0, 0, L(0x2a3a5a), 6); crown(H, g, h + r * .5, r, G(s.lc || 0x7affd0), G(s.lc2 || 0x5ab0ff));
      for (i = 0; i < 8; i++) H.sph(g, .035, Math.cos(i * 2.3) * r * 1.2, h + (i % 4) * .3, Math.sin(i * 2.3) * r * 1.2, G(0xffffaa));
      var gl = []; g.children.slice(-8).forEach(function (m) { gl.push(m); }); H.an(g, function (t) { gl.forEach(function (m, j) { m.position.y += Math.sin(t * 2 + j) * .002; }); });
    } else if (k === "rainbow") {
      H.cyl(g, .12, .17, h, 0, 0, 0, tm, 7); var rc = [0xe03030, 0xf08a20, 0xf2d030, 0x3aa84a, 0x3a7ae0, 0x8a3ae0];
      for (i = 0; i < 6; i++) H.sph(g, r * .55, Math.cos(i * 1.05) * r * .55, h + r * .5 + (i % 2) * .3, Math.sin(i * 1.05) * r * .55, L(rc[i]));
    } else if (k === "duck") {
      H.cyl(g, .12, .17, h, 0, 0, 0, tm, 7); crown(H, g, h + r * .55, r, lm);
      for (i = 0; i < 6; i++) { a = i * 1.05; var dx = Math.cos(a) * r * .8, dz = Math.sin(a) * r * .8, dy = h + r * .55 + (i % 2) * .35; H.ell(g, .13, 1, .8, 1.2, dx, dy, dz, L(0xf2d030)); H.sph(g, .08, dx, dy + .13, dz + .09, L(0xf2d030)); H.box(g, .06, .03, .05, dx, dy + .12, dz + .17, L(0xf08a20)); }
    }
  }
  var TR = [
    ["chene", "Chêne", "🌳", 30, .8, .8, { k: "ball", h: 1.3, tr: .16, r: 1.0, lc: 0x2f7a35, lc2: 0x3f9a45 }],
    ["hetre_pourpre", "Hêtre pourpre", "🌳", 34, .8, .8, { k: "ball", h: 1.3, tr: .15, r: .95, lc: 0x6a2a5a, lc2: 0x8a3a7a }],
    ["erable_rouge", "Érable rouge", "🍁", 32, .8, .8, { k: "ball", h: 1.2, r: .9, lc: 0xc0301e, lc2: 0xe0501e }],
    ["ginkgo", "Ginkgo doré", "🍂", 34, .7, .7, { k: "ball", h: 1.2, r: .85, lc: 0xe8c030, lc2: 0xf0d850 }],
    ["bouleau", "Bouleau", "🌳", 24, .5, .5, { k: "ball", h: 1.8, tr: .08, tc: 0xf0ece0, bands: 1, r: .7, lc: 0x7ac85a, lc2: 0x9ae070 }],
    ["tremble", "Tremble argenté", "🌳", 22, .5, .5, { k: "ball", h: 1.9, tr: .08, tc: 0xc8c4b0, r: .65, lc: 0x9ac890, lc2: 0xc0e0b8 }],
    ["peuplier", "Peuplier", "🌲", 22, .5, .5, { k: "col", h: 1, r: .5, lc: 0x4a9a3a }],
    ["cypres", "Cyprès", "🌲", 20, .45, .45, { k: "col", h: .6, r: .42, lc: 0x1f5a30 }],
    ["if", "If taillé", "🌲", 18, .45, .45, { k: "col", h: .5, r: .45, lc: 0x2a6a3a }],
    ["sapin", "Sapin", "🌲", 20, .7, .7, { k: "cone", h: 1, r: .9, lc: 0x1f6a35, n: 4 }],
    ["epicea_neige", "Épicéa enneigé", "🌲", 28, .7, .7, { k: "cone", h: 1, r: .9, lc: 0x1f5a35, n: 4, sc: 1 }],
    ["pin_noir", "Pin noir", "🌲", 24, .7, .7, { k: "cone", h: 1.2, r: .75, lc: 0x14401f, n: 5, ch: .8 }],
    ["pin_parasol", "Pin parasol", "🌳", 36, .7, .7, { k: "umb", h: 1.8, r: .9, lc: 0x3a8a3a }],
    ["cedre", "Cèdre du Liban", "🌳", 44, .8, .8, { k: "umb", h: 1.5, r: 1.1, lc: 0x2a6a40, lc2: 0x347a4a }],
    ["acacia", "Acacia africain", "🌳", 38, .6, .6, { k: "umb", h: 2, r: 1, lc: 0x7a9a30, lean: 1, tc: 0x7a5a3a }],
    ["saule", "Saule pleureur", "🌿", 46, .9, .9, { k: "weep", h: 1.4, r: .85, lc: 0x7ab048, lc2: 0x6aa040 }],
    ["cerisier", "Cerisier en fleurs", "🌸", 48, .8, .8, { k: "ball", h: 1.2, r: .95, lc: 0xf6a8c8, lc2: 0xffc8de }],
    ["pommier", "Pommier", "🍎", 40, .8, .8, { k: "ball", h: 1.1, r: .85, lc: 0x3a8a3a, fc: 0xd02020, fn: 10 }],
    ["poirier", "Poirier", "🍐", 40, .8, .8, { k: "ball", h: 1.1, r: .85, lc: 0x4a9a3a, fc: 0xc8d838, fn: 8, fr: .08 }],
    ["oranger", "Oranger", "🍊", 42, .7, .7, { k: "ball", h: .9, r: .75, lc: 0x2a7a30, fc: 0xf08a20, fn: 9 }],
    ["citronnier", "Citronnier", "🍋", 42, .7, .7, { k: "ball", h: .9, r: .75, lc: 0x3a8a30, fc: 0xf2e040, fn: 9 }],
    ["olivier", "Olivier", "🫒", 46, .7, .7, { k: "ball", h: .9, tr: .2, tc: 0x8a7a60, r: .8, lc: 0x8a9a70, lc2: 0xa0b088 }],
    ["figuier", "Figuier", "🌳", 36, .8, .8, { k: "ball", h: .8, r: .9, lc: 0x4a8a3a, fc: 0x6a2a5a, fn: 6 }],
    ["magnolia", "Magnolia", "🌸", 50, .8, .8, { k: "ball", h: .9, r: .85, lc: 0x2f7a3a, fc: 0xffe8f0, fn: 12, fr: .1 }],
    ["jacaranda", "Jacaranda", "💜", 52, .8, .8, { k: "ball", h: 1.3, r: 1, lc: 0x9a6ad8, lc2: 0xb88af0 }],
    ["mimosa", "Mimosa", "🌼", 40, .7, .7, { k: "ball", h: 1, r: .85, lc: 0xf2d838, lc2: 0xf8e870 }],
    ["eucalyptus", "Eucalyptus", "🌿", 38, .5, .5, { k: "ball", h: 2, tr: .09, tc: 0xc8b8a0, r: .7, lc: 0x7aa89a, lc2: 0x98c0b0 }],
    ["cocotier", "Cocotier", "🥥", 52, .5, .5, { k: "palm", h: 2.6, lc: 0x3a9a40, fc: 0x6a4a22 }],
    ["palmier_dattier", "Palmier dattier", "🌴", 48, .5, .5, { k: "palm", h: 2.2, lc: 0x4a8a38, tc: 0x7a5a3a, fc: 0xa0602a }],
    ["bananier", "Bananier", "🍌", 44, .6, .6, { k: "banana", h: 1.7, lc: 0x5ab040, tc: 0x6a8a38 }],
    ["baobab", "Baobab", "🌳", 90, 1.2, 1.2, { k: "baobab", h: 1.7, lc: 0x4a8a3a, tc: 0x8a6a4a }],
    ["sequoia", "Séquoia géant", "🌲", 120, 1.2, 1.2, { k: "cone", h: 2.2, r: 1.1, lc: 0x1a5a2a, n: 6, ch: 1.1, tc: 0x8a3a1e }],
    ["bonsai", "Bonsaï", "🪴", 28, .5, .4, { k: "bonsai", lc: 0x3a8a3a, tc: 0x5a3a22 }, { both: 1, small: 1 }],
    ["bonsai_cerise", "Bonsaï cerisier", "🌸", 36, .5, .4, { k: "bonsai", lc: 0xf6a8c8, tc: 0x5a3a22, fc: 0xffd0e0 }, { both: 1, small: 1 }],
    ["bambou", "Bambouseraie", "🎍", 34, .9, .9, { k: "bamboo", h: 2.4, lc: 0x4a9a38 }],
    ["sapin_noel", "Sapin de Noël", "🎄", 40, .8, .8, { k: "xmas", r: .95, lc: 0x1f6a35 }, { lamp: ["#ffd070", .7, 7, 1.5] }],
    ["arbre_cristal", "Arbre de cristal", "🔮", 100, .9, .9, { k: "crystal", h: 1.4 }, { lamp: ["#ff5ae0", .9, 8, 2] }],
    ["arbre_bonbon", "Arbre à bonbons", "🍭", 66, .9, .9, { k: "candy", h: 1.3 }],
    ["champignon_geant", "Champignon géant", "🍄", 56, .8, .8, { k: "shroom", h: 1.2, r: 1, lc: 0xd02a2a }],
    ["champignon_bleu", "Champignon bleu", "🍄", 56, .8, .8, { k: "shroom", h: 1, r: .9, lc: 0x3a6ae0 }],
    ["arbre_mort", "Arbre mort", "🪵", 16, .6, .6, { k: "dead", h: 1.6 }],
    ["arbre_lumineux", "Arbre lumineux", "✨", 90, .9, .9, { k: "glow", h: 1.3, r: .9, lc: 0x7affd0, lc2: 0x5ab0ff }, { lamp: ["#7affd0", 1, 9, 2] }],
    ["arbre_arcenciel", "Arbre arc-en-ciel", "🌈", 80, .9, .9, { k: "rainbow", h: 1.3, r: 1 }],
    ["arbre_canards", "Arbre à canards", "🦆", 75, .9, .9, { k: "duck", h: 1.1, r: .9, lc: 0x4aa040 }]
  ];
  TR.forEach(function (t) { var spec = t[6]; it(t[0], t[1], t[2], "arbres", t[3], t[4], t[5], t[7] || {}, function (g, H) { tree(H, g, spec); }); });

  /* ================= FLEURS ================= */
  var PATCH = [[0, 0], [.2, .1], [-.2, .12], [.1, -.2], [-.12, -.2], [.28, -.14], [-.3, -.04], [.02, .26]];
  function head(H, g, x, y, z, s, j) {
    var L = H.L, G = H.G, pc = L(s.pc), i, sz = s.sz || 1;
    if (s.hd === "disc") { var n = s.n || 8; for (i = 0; i < n; i++) { var a = i / n * 6.2832, pe = H.ell(g, .05 * sz, 1.15, .4, .75, x + Math.cos(a) * .075 * sz, y, z + Math.sin(a) * .075 * sz, pc); pe.rotation.y = -a; pe.rotation.z = Math.cos(0) * .0; } H.sph(g, .06 * sz, x, y + .015, z, L(s.cc || 0xf2c030)); }
    else if (s.hd === "cup") { var m = H.sph(g, .08 * sz, x, y, z, pc); m.scale.set(1, 1.3, 1); for (i = 0; i < 3; i++) H.sph(g, .045 * sz, x + Math.cos(i * 2.09) * .05 * sz, y + .08 * sz, z + Math.sin(i * 2.09) * .05 * sz, pc); }
    else if (s.hd === "spike") { for (i = 0; i < 6; i++) H.sph(g, .035 * sz, x + (i % 2 ? .015 : -.015), y + i * .05 * sz, z, pc); }
    else if (s.hd === "ball") { H.sph(g, .14 * sz, x, y, z, pc); for (i = 0; i < 6; i++) H.sph(g, .06 * sz, x + Math.cos(i * 1.05) * .13 * sz, y + (i % 2) * .06 - .02, z + Math.sin(i * 1.05) * .13 * sz, L(s.cc || s.pc)); }
    else if (s.hd === "rose") { H.sph(g, .08 * sz, x, y, z, pc); for (i = 0; i < 5; i++) H.sph(g, .05 * sz, x + Math.cos(i * 1.257) * .07 * sz, y - .01, z + Math.sin(i * 1.257) * .07 * sz, pc); H.sph(g, .045 * sz, x, y + .06 * sz, z, L(s.cc || 0x701018)); }
    else if (s.hd === "bell") { for (i = 0; i < 3; i++) H.cone(g, .05 * sz, .12 * sz, x + Math.cos(i * 2.1) * .07, y - .02 - i * .03, z + Math.sin(i * 2.1) * .07, pc, 6).rotation.x = Math.PI; }
    else if (s.hd === "pom") { H.sph(g, .09 * sz, x, y, z, pc); H.sph(g, .05 * sz, x, y + .08 * sz, z, L(s.cc || s.pc)); }
    else if (s.hd === "star") { H.oct(g, .07 * sz, x, y, z, G(s.pc)); }
  }
  function flowerPatch(H, g, s) {
    var L = H.L, sm = L(s.sc || 0x3a8a3a), cnt = s.cnt || 8, i;
    H.ell(g, .36, 1, .22, 1, 0, .02, 0, L(0x2f7a35)); for (i = 0; i < 6; i++) { var la = i * 1.047; H.ell(g, .13, 1.5, .3, .8, Math.cos(la) * .27, .06, Math.sin(la) * .27, L(i % 2 ? 0x3f9a45 : 0x4aa850)).rotation.y = -la; }
    for (i = 0; i < cnt; i++) { var p = PATCH[i % PATCH.length], h = (s.h || .35) * (.85 + (i % 3) * .12), x = p[0] * (s.sp || 1), z = p[1] * (s.sp || 1); H.cyl(g, .014, .018, h, x, 0, z, sm, 5); if (s.leaf) H.ell(g, .05, 1.4, .3, .8, x + .05, h * .4, z, sm).rotation.z = .5; head(H, g, x, h, z, s, i); }
  }
  var FL = [
    ["rose_rouge", "Roses rouges", "🌹", 8, { hd: "rose", pc: 0xc81830, h: .45 }], ["rose_blanche", "Roses blanches", "🥀", 8, { hd: "rose", pc: 0xf4f0e8, cc: 0xe8d8a0, h: .45 }],
    ["rose_rose", "Roses roses", "🌷", 8, { hd: "rose", pc: 0xf070a8, cc: 0xc03070, h: .45 }], ["rose_jaune", "Roses jaunes", "🌼", 8, { hd: "rose", pc: 0xf2d030, cc: 0xc89010, h: .45 }],
    ["tulipe_rouge", "Tulipes rouges", "🌷", 6, { hd: "cup", pc: 0xe02828, h: .4, leaf: 1 }], ["tulipe_jaune", "Tulipes jaunes", "🌷", 6, { hd: "cup", pc: 0xf2d030, h: .4, leaf: 1 }],
    ["tulipe_violette", "Tulipes violettes", "🌷", 7, { hd: "cup", pc: 0x8a3ad8, h: .4, leaf: 1 }], ["tulipe_noire", "Tulipes noires", "🌷", 12, { hd: "cup", pc: 0x2a1a3a, h: .4, leaf: 1 }],
    ["tournesol", "Tournesols", "🌻", 12, { hd: "disc", pc: 0xf2c820, cc: 0x4a2a14, h: 1.0, sz: 2.1, n: 10, cnt: 4, sp: 1.6, leaf: 1 }],
    ["marguerite", "Marguerites", "🌼", 4, { hd: "disc", pc: 0xffffff, cc: 0xf2c030, h: .3, n: 9 }], ["paquerette", "Pâquerettes", "🌼", 3, { hd: "disc", pc: 0xfff0f4, cc: 0xf2c030, h: .15, n: 8, sz: .7, cnt: 8 }],
    ["lavande", "Lavande", "💜", 7, { hd: "spike", pc: 0x8a5ad0, h: .45, sz: 1.1, cnt: 8 }], ["lavande_blanche", "Lavande blanche", "🤍", 8, { hd: "spike", pc: 0xe8e0f8, h: .45, sz: 1.1 }],
    ["coquelicot", "Coquelicots", "🌺", 4, { hd: "disc", pc: 0xe82020, cc: 0x1a1a1a, h: .4, n: 5, sz: 1.2 }], ["iris", "Iris bleus", "💙", 9, { hd: "bell", pc: 0x3a4ae0, h: .55, leaf: 1 }],
    ["lys", "Lys blancs", "🤍", 10, { hd: "bell", pc: 0xfaf6ee, h: .6, sz: 1.2, leaf: 1 }], ["pivoine", "Pivoines", "🌸", 12, { hd: "pom", pc: 0xf890b8, cc: 0xfbc0d6, h: .45, sz: 1.2 }],
    ["hortensia_bleu", "Hortensias bleus", "💠", 14, { hd: "ball", pc: 0x5a8af0, cc: 0x7aa8ff, h: .35, sz: 1.2, cnt: 4, sp: 1.3 }], ["hortensia_rose", "Hortensias roses", "🌸", 14, { hd: "ball", pc: 0xf070b0, cc: 0xff98c8, h: .35, sz: 1.2, cnt: 4, sp: 1.3 }],
    ["bleuet", "Bleuets", "💙", 3, { hd: "disc", pc: 0x3a6ae8, cc: 0x2a3a98, h: .3, n: 7, sz: .9 }], ["jonquille", "Jonquilles", "🌼", 5, { hd: "disc", pc: 0xf8e040, cc: 0xf08a20, h: .35, n: 6, sz: 1.1, leaf: 1 }],
    ["pensee", "Pensées", "🌸", 4, { hd: "disc", pc: 0x7a3ac8, cc: 0xf2d030, h: .12, n: 5, sz: 1.1, cnt: 9 }], ["dahlia", "Dahlias", "🌺", 11, { hd: "pom", pc: 0xe84a28, cc: 0xf8a020, h: .5, sz: 1.3 }],
    ["edelweiss", "Edelweiss", "⭐", 14, { hd: "disc", pc: 0xf4f4ec, cc: 0xe8e0a0, h: .2, n: 8, sz: .8, cnt: 6 }], ["myosotis", "Myosotis", "💙", 3, { hd: "disc", pc: 0x8ac8ff, cc: 0xf8e040, h: .15, n: 5, sz: .6, cnt: 8 }],
    ["muguet", "Muguet", "🔔", 9, { hd: "bell", pc: 0xffffff, h: .25, sz: .6, leaf: 1, cnt: 7 }], ["oeillet", "Œillets", "🌺", 5, { hd: "pom", pc: 0xe8506a, cc: 0xff90a8, h: .35 }],
    ["cosmos", "Cosmos", "🌸", 4, { hd: "disc", pc: 0xf890c0, cc: 0xf2c030, h: .55, n: 8, sz: 1.2 }], ["pavot_bleu", "Pavots bleus", "🌺", 12, { hd: "disc", pc: 0x58a8f0, cc: 0xf2d030, h: .5, n: 4, sz: 1.5 }],
    ["fleur_etoile", "Fleurs-étoiles", "⭐", 20, { hd: "star", pc: 0xffe84a, h: .4 }, { lamp: ["#ffe84a", .5, 5, .4] }], ["fleur_cristal", "Fleurs de cristal", "💎", 30, { hd: "star", pc: 0x7ae8ff, h: .45, sz: 1.5 }]
  ];
  FL.forEach(function (f) { var spec = f[4]; it(f[0], f[1], f[2], "fleurs", f[3], .8, .8, f[5] || { small: 0 }, function (g, H) { flowerPatch(H, g, spec); }); });
  function potted(id, name, em, price, spec, potCol) {
    it(id, name, em, "fleurs", price, .4, .4, { both: 1, small: 1 }, function (g, H) {
      H.cyl(g, .13, .09, .2, 0, 0, 0, H.L(potCol || 0xb4602f), 8); H.cyl(g, .014, .014, spec.h || .3, 0, .2, 0, H.L(0x3a8a3a), 4);
      for (var i = 0; i < 3; i++) head(H, g, (i - 1) * .07, .2 + (spec.h || .3) * (1 - i * .08), (i % 2) * .05, spec, i);
      H.box(g, .22, .01, .1, 0, .24, 0, H.L(0x3a8a3a)).rotation.y = .5;
    });
  }
  potted("orchidee", "Orchidée en pot", "🪻", 16, { hd: "disc", pc: 0xf8f0f8, cc: 0xd83a98, n: 5, sz: 1.2, h: .45 }, 0xe8e0d0);
  potted("geranium", "Géranium en pot", "🌺", 8, { hd: "ball", pc: 0xe02848, h: .25 });
  potted("violette", "Violette africaine", "🪻", 7, { hd: "disc", pc: 0x7a3ac8, cc: 0xf2d030, n: 5, h: .18 });
  potted("cyclamen", "Cyclamen", "🌸", 8, { hd: "bell", pc: 0xf070a8, h: .3 });
  it("lotus", "Lotus sur l'eau", "🪷", "fleurs", 16, 1, 1, { flat: 1 }, function (g, H) {
    H.cyl(g, .5, .5, .06, 0, 0, 0, H.GL(0x4a98d8, .8), 14); [[.2, .1, .22], [-.22, -.05, .2], [.05, -.25, .18]].forEach(function (p, i) { H.cyl(g, p[2], p[2], .03, p[0], .06, p[1], H.L(0x3a9a48), 9); });
    for (var i = 0; i < 7; i++) { var a = i / 7 * 6.2832; H.cone(g, .05, .16, Math.cos(a) * .06, .07, Math.sin(a) * .06, H.L(0xf890c0), 4).rotation.z = Math.cos(a) * .6; }
    H.sph(g, .03, 0, .12, 0, H.L(0xf2d030));
  });
  it("fleur_carnivore", "Plante carnivore", "🪴", "fleurs", 24, .5, .5, { small: 1 }, function (g, H) {
    H.cyl(g, .14, .1, .2, 0, 0, 0, H.L(0x5a3a22), 8); var hd = H.grp(g, 0, .3, 0);
    H.cyl(g, .02, .02, .25, 0, .2, 0, H.L(0x3a8a3a), 4); var up = H.sph(hd, .13, 0, .32, 0, H.L(0xc02a3a)), lo = H.sph(hd, .11, 0, .22, 0, H.L(0x8a1a2a)); up.scale.y = .6; lo.scale.y = .5;
    for (var i = 0; i < 6; i++) H.cone(hd, .015, .06, Math.cos(i) * .1, .24, Math.sin(i) * .1, H.L(0xffffff), 3);
    H.an(g, function (t) { up.position.y = .32 + Math.max(0, Math.sin(t * 2)) * .06; });
  });

  /* ================= PLANTES ================= */
  function P(id, name, em, price, w, d, o, fn) { it(id, name, em, "plantes", price, w, d, o, fn); }
  P("fougere", "Fougère", "🌿", 6, .7, .7, {}, function (g, H) { for (var i = 0; i < 9; i++) { var a = i / 9 * 6.2832, b = H.box(g, .08, .02, .6, Math.cos(a) * .12, .22, Math.sin(a) * .12, H.L(i % 2 ? 0x3a9a40 : 0x2a8a38)); b.rotation.y = -a + Math.PI / 2; b.rotation.x = .6; b.position.set(Math.cos(a) * .27, .2, Math.sin(a) * .27); } });
  P("cactus_saguaro", "Cactus saguaro", "🌵", 14, .5, .5, {}, function (g, H) { var m = H.L(0x3a8a48); H.cyl(g, .14, .16, 1.3, 0, 0, 0, m, 8); H.cyl(g, .07, .07, .3, .2, .55, 0, m, 6).rotation.z = Math.PI / 2; H.cyl(g, .07, .07, .4, .33, .55, 0, m, 6); H.cyl(g, .07, .07, .3, -.2, .75, 0, m, 6).rotation.z = Math.PI / 2; H.cyl(g, .07, .07, .35, -.33, .75, 0, m, 6); H.sph(g, .045, 0, 1.33, 0, H.L(0xf070a0)); });
  P("cactus_rond", "Cactus rond", "🌵", 8, .4, .4, { small: 1 }, function (g, H) { H.cyl(g, .1, .08, .12, 0, 0, 0, H.L(0xb4602f), 8); H.sph(g, .13, 0, .24, 0, H.L(0x4a9a50)); H.sph(g, .035, 0, .38, 0, H.L(0xf2c030)); }, 0);
  P("aloe", "Aloe vera", "🪴", 7, .5, .5, { }, function (g, H) { for (var i = 0; i < 8; i++) { var a = i / 8 * 6.2832, b = H.cone(g, .05, .5, Math.cos(a) * .13, .05, Math.sin(a) * .13, H.L(0x5ab078), 4); b.rotation.z = Math.cos(a) * .45; b.rotation.x = Math.sin(a) * .45; } });
  P("agave", "Agave bleu", "🪴", 12, .8, .8, {}, function (g, H) { for (var i = 0; i < 10; i++) { var a = i / 10 * 6.2832, b = H.cone(g, .08, .75, Math.cos(a) * .2, .05, Math.sin(a) * .2, H.L(0x5a9aa0), 4); b.rotation.z = Math.cos(a) * .7; b.rotation.x = -Math.sin(a) * .7; } });
  P("yucca", "Yucca", "🌴", 16, .6, .6, {}, function (g, H) { H.cyl(g, .06, .1, .9, 0, 0, 0, H.L(0x7a5a3a), 6); for (var i = 0; i < 9; i++) { var a = i / 9 * 6.2832, b = H.cone(g, .03, .6, Math.cos(a) * .1, .9, Math.sin(a) * .1, H.L(0x4a8a48), 4); b.rotation.z = Math.cos(a) * .9; b.rotation.x = -Math.sin(a) * .9; } });
  P("buisson", "Buisson rond", "🌳", 8, .8, .8, {}, function (g, H) { bush(H, g, .45, H.LF(0x3a9a42)); });
  P("buisson_fleuri", "Buisson fleuri", "🌸", 12, .8, .8, {}, function (g, H) { bush(H, g, .45, H.LF(0x3a9a42)); dots(H, g, .42, .52, 12, H.L(0xff8cc0), .075); dots(H, g, .46, .3, 5, H.L(0xfff2a0), .04); });
  P("buisson_baies", "Buisson à baies", "🫐", 12, .8, .8, {}, function (g, H) { bush(H, g, .43, H.LF(0x338a3e)); dots(H, g, .38, .48, 12, H.L(0x4a5ae0), .065); });
  P("haie", "Haie taillée", "🟩", 10, 1.6, .5, {}, function (g, H) { H.box(g, 1.6, .85, .5, 0, 0, 0, H.L(0x2a7a35)); H.box(g, 1.5, .1, .4, 0, .85, 0, H.L(0x3a9a45)); });
  P("haie_fleurie", "Haie de roses", "🌹", 16, 1.6, .5, {}, function (g, H) { H.box(g, 1.6, .85, .5, 0, 0, 0, H.L(0x2a7a35)); dots(H, g, .4, .9, 14, H.L(0xd02040), .06); });
  P("topiaire_boule", "Topiaire en boule", "🟢", 14, .5, .5, {}, function (g, H) { H.cyl(g, .12, .15, .3, 0, 0, 0, H.L(0xb4602f), 8); H.cyl(g, .03, .03, .3, 0, .3, 0, H.L(0x5a3a22), 4); H.sph(g, .28, 0, .78, 0, H.L(0x2f9a3a)); });
  P("topiaire_spirale", "Topiaire en spirale", "🌀", 20, .5, .5, {}, function (g, H) { H.cyl(g, .12, .15, .25, 0, 0, 0, H.L(0xb4602f), 8); for (var i = 0; i < 4; i++) H.cone(g, .3 - i * .06, .35, 0, .25 + i * .3, 0, H.L(0x2f9a3a), 8).rotation.y = i; });
  P("topiaire_canard", "Topiaire en canard", "🦆", 40, .7, .7, {}, function (g, H) { var m = H.L(0x2f9a3a); H.cyl(g, .12, .15, .25, 0, 0, 0, H.L(0xb4602f), 8); H.ell(g, .3, 1, .8, 1.3, 0, .55, 0, m); H.sph(g, .17, 0, .95, .22, m); H.box(g, .12, .05, .15, 0, .93, .42, H.L(0x2f7a28)); });
  P("herbes_hautes", "Herbes hautes", "🌾", 5, .7, .7, {}, function (g, H) { for (var i = 0; i < 16; i++) { var a = i * 2.4, r = .1 + (i % 4) * .08, b = H.cone(g, .025, .55 + (i % 3) * .12, Math.cos(a) * r, 0, Math.sin(a) * r, H.L(i % 2 ? 0x7ab048 : 0x5a9a38), 3); b.rotation.z = Math.cos(a) * .2; b.rotation.x = Math.sin(a) * .2; } });
  P("pampa", "Herbe de la pampa", "🌾", 14, .8, .8, {}, function (g, H) { for (var i = 0; i < 10; i++) { var a = i * 2.4, r = .12 + (i % 3) * .1; H.cone(g, .03, .9, Math.cos(a) * r, 0, Math.sin(a) * r, H.L(0x9ab868), 3); H.ell(g, .09, .6, 2.2, .6, Math.cos(a) * r * 1.4, 1.05, Math.sin(a) * r * 1.4, H.L(0xf4ecd8)); } });
  P("roseaux", "Roseaux", "🌾", 8, .6, .6, {}, function (g, H) { for (var i = 0; i < 9; i++) { var a = i * 2.4, r = .1 + (i % 3) * .07, h = .9 + (i % 4) * .15; H.cyl(g, .018, .02, h, Math.cos(a) * r, 0, Math.sin(a) * r, H.L(0x8a9a48), 4); H.cyl(g, .04, .04, .18, Math.cos(a) * r, h, Math.sin(a) * r, H.L(0x6a4a2a), 5); } });
  P("nenuphars", "Nénuphars", "🪷", 10, .9, .9, { flat: 1 }, function (g, H) { H.cyl(g, .45, .45, .05, 0, 0, 0, H.GL(0x4a98d8, .8), 12); [[.15, .1, .2], [-.2, -.1, .17], [.05, -.22, .14]].forEach(function (p) { H.cyl(g, p[2], p[2], .03, p[0], .05, p[1], H.L(0x3a9a48), 9); H.sph(g, .05, p[0], .1, p[1], H.L(0xffd0e8)); }); });
  P("champignons", "Champignons des bois", "🍄", 8, .5, .5, { small: 0 }, function (g, H) { [[0, 0, .1], [.15, .1, .07], [-.12, .12, .06]].forEach(function (p) { H.cyl(g, .03, .04, p[2], p[0], 0, p[1], H.L(0xf4ead0), 5); H.ell(g, p[2] * .9, 1, .6, 1, p[0], p[2], p[1], H.L(0xc83030)); H.sph(g, .015, p[0] + .02, p[2] + p[2] * .5, p[1], H.L(0xffffff)); }); });
  P("citrouilles", "Citrouilles", "🎃", 12, .8, .8, {}, function (g, H) { [[0, 0, .2], [.3, .1, .15], [-.25, .15, .12]].forEach(function (p, i) { H.ell(g, p[2], 1.2, .9, 1.2, p[0], p[2] * .9, p[1], H.L(i == 2 ? 0xf0a030 : 0xe87818)); H.cyl(g, .025, .03, .07, p[0], p[2] * 1.7, p[1], H.L(0x4a7a2a), 4); }); });
  P("potager_carottes", "Rang de carottes", "🥕", 10, 1.2, .6, {}, function (g, H) { H.box(g, 1.2, .1, .6, 0, 0, 0, H.L(0x6a4a2a)); for (var i = 0; i < 7; i++) { H.cone(g, .05, .2, -.5 + i * .17, .1, 0, H.L(0x3a9a40), 4); H.cone(g, .045, .1, -.5 + i * .17, .1, .12, H.L(0xf08a20), 5).rotation.x = Math.PI; } });
  P("potager_salades", "Rang de salades", "🥬", 10, 1.2, .6, {}, function (g, H) { H.box(g, 1.2, .1, .6, 0, 0, 0, H.L(0x6a4a2a)); for (var i = 0; i < 5; i++) { H.ell(g, .13, 1, .7, 1, -.45 + i * .23, .2, 0, H.L(i % 2 ? 0x7ac850 : 0x5ab040)); } });
  P("potager_tomates", "Plants de tomates", "🍅", 14, .8, .8, {}, function (g, H) { for (var i = 0; i < 3; i++) { var x = -.25 + i * .25; H.cyl(g, .012, .012, .8, x, 0, 0, H.L(0xc8a060), 4); H.sph(g, .13, x, .4, 0, H.L(0x3a9a40)); dots(H, g, .4, .13, 3, H.L(0xe02a1e), .05); } });
  P("mais", "Champ de maïs", "🌽", 16, .9, .9, {}, function (g, H) { for (var i = 0; i < 5; i++) { var x = Math.cos(i * 1.26) * .3, z = Math.sin(i * 1.26) * .3; H.cyl(g, .03, .04, 1.3, x, 0, z, H.L(0x6aa040), 5); H.box(g, .3, .02, .08, x, 1.0, z, H.L(0x5a9a38)).rotation.y = i; H.cyl(g, .035, .03, .2, x + .04, .7, z, H.L(0xf2d040), 5); } });
  P("framboisiers", "Framboisiers", "🍓", 14, .7, .7, {}, function (g, H) { H.ell(g, .35, 1, .9, 1, 0, .35, 0, H.L(0x3a8a38)); dots(H, g, .38, .36, 9, H.L(0xd01848), .05); });
  P("vigne", "Treille de vigne", "🍇", 26, 1.4, .4, {}, function (g, H) { H.box(g, .06, 1.5, .06, -.65, 0, 0, H.WD); H.box(g, .06, 1.5, .06, .65, 0, 0, H.WD); H.box(g, 1.4, .05, .05, 0, 1.4, 0, H.WD); H.box(g, 1.4, .05, .05, 0, .7, 0, H.WD); for (var i = 0; i < 7; i++) { H.sph(g, .17, -.55 + i * .18, 1.2 - (i % 2) * .3, 0, H.L(0x3a8a3a)); } dots(H, g, .9, .3, 6, H.L(0x6a2a8a), .06); });
  P("rocaille", "Rocaille fleurie", "🪨", 18, 1, .8, {}, function (g, H) { H.ell(g, .3, 1.2, .7, 1, -.2, .2, 0, H.ST); H.ell(g, .22, 1.2, .7, 1, .25, .15, .1, H.ST); H.ell(g, .18, 1, .7, 1, .05, .12, -.2, H.ST); dots(H, g, .28, .35, 7, H.L(0xf870b0), .05); dots(H, g, .2, .3, 6, H.L(0xffe040), .04); });
  P("monstera", "Monstera", "🌿", 18, .6, .6, { both: 1 }, function (g, H) { H.cyl(g, .2, .15, .35, 0, 0, 0, H.L(0xe8e0d0), 8); for (var i = 0; i < 7; i++) { var a = i * .9, b = H.box(g, .4, .02, .3, Math.cos(a) * .3, .6 + (i % 3) * .25, Math.sin(a) * .3, H.L(0x2f8a40)); b.rotation.y = -a; b.rotation.z = .4; H.cyl(g, .012, .012, .4 + (i % 3) * .25, Math.cos(a) * .12, .35, Math.sin(a) * .12, H.L(0x3a7a38), 4); } });
  P("ficus", "Ficus", "🌳", 20, .7, .7, { both: 1 }, function (g, H) { H.cyl(g, .22, .17, .4, 0, 0, 0, H.L(0xb4602f), 8); H.cyl(g, .035, .04, .9, 0, .4, 0, H.L(0x6a4a2a), 5); crown(H, g, 1.5, .4, H.L(0x2f8a38)); });
  P("plante_grimpante", "Mur de lierre", "🌿", 14, 1.2, .3, {}, function (g, H) { H.box(g, 1.2, 1.4, .1, 0, 0, 0, H.ST); for (var i = 0; i < 14; i++) H.sph(g, .12, -.5 + (i % 7) * .17, .3 + Math.floor(i / 7) * .6 + (i % 3) * .2, .09, H.L(i % 2 ? 0x2f8a38 : 0x3a9a45)); });

  /* ================= ACCESSOIRES ================= */
  function A(id, name, em, price, w, d, o, fn) { it(id, name, em, "accessoires", price, w, d, o, fn); }
  A("banc_jardin", "Banc de jardin", "🪑", 14, 1.5, .5,{ seat: .45 }, function (g, H) { H.box(g, 1.5, .06, .45, 0, .42, 0, H.WD); H.box(g, 1.5, .4, .05, 0, .5, -.2, H.WD); [-1, 1].forEach(function (a) { H.box(g, .06, .42, .4, a * .65, 0, 0, H.L(0x2a2a30)); }); });
  A("banc_fer", "Banc en fer forgé", "🪑", 22, 1.5, .5,{ seat: .45 }, function (g, H) { var m = H.L(0x1c1c28); H.box(g, 1.5, .05, .45, 0, .42, 0, m); H.box(g, 1.5, .45, .04, 0, .5, -.2, m); [-1, 1].forEach(function (a) { H.box(g, .05, .42, .4, a * .68, 0, 0, m); H.sph(g, .06, a * .68, .95, -.2, m); }); });
  A("table_jardin", "Table de jardin", "🍽️", 16, 1.1, 1.1, { top: .72 }, function (g, H) { H.cyl(g, .55, .55, .05, 0, .68, 0, H.L(0xf4efe4), 12); H.cyl(g, .05, .07, .68, 0, 0, 0, H.L(0x2a2a30), 6); H.cyl(g, .3, .3, .04, 0, 0, 0, H.L(0x2a2a30), 8); });
  A("chaise_jardin", "Chaise de jardin", "🪑", 7, .5, .5,{ seat: .45 }, function (g, H) { var m = H.L(0xf4efe4); H.box(g, .45, .05, .45, 0, .4, 0, m); H.box(g, .45, .45, .04, 0, .45, -.2, m); H.four(function (a, b) { H.box(g, .04, .4, .04, a * .2, 0, b * .2, m); }); });
  A("parasol", "Parasol", "⛱️", 24, 1.4, 1.4, { }, function (g, H) { H.cyl(g, .03, .03, 2, 0, 0, 0, H.L(0xe8e0d0), 5); for (var i = 0; i < 8; i++) { var a = i / 8 * 6.2832, b = H.box(g, .7, .03, .35, Math.cos(a) * .35, 2.0, Math.sin(a) * .35, H.L(i % 2 ? 0xf4f0e8 : 0xd83a3a)); b.rotation.y = -a; b.rotation.z = Math.cos(a) * 0; } H.cone(g, .75, .35, 0, 2.0, 0, H.L(0xd83a3a), 8); });
  A("transat", "Transat", "🏖️", 18, .7, 1.3,{ seat: .3 }, function (g, H) { H.box(g, .6, .05, 1.2, 0, .25, 0, H.L(0x3a8ae0)); H.box(g, .6, .5, .05, 0, .3, -.55, H.L(0x3a8ae0)).rotation.x = -.6; H.four(function (a, b) { H.box(g, .04, .25, .04, a * .28, 0, b * .55, H.WD); }); });
  A("hamac_cadre", "Hamac sur pied", "🌴", 30, 2.2, .9, {}, function (g, H) { [-1, 1].forEach(function (a) { H.box(g, .08, 1.3, .08, a * 1, 0, 0, H.WD); H.box(g, .06, .06, .7, a * 1, 0, 0, H.WD); }); var h = H.box(g, 1.8, .06, .6, 0, .5, 0, H.L(0xe8a040)); H.an(g, function (t) { h.rotation.z = Math.sin(t * 1.2) * .04; }); });
  A("balancoire", "Balançoire", "🎠", 34, 1.6, .9, {}, function (g, H) { H.box(g, .08, 1.8, .08, -.7, 0, .3, H.WD).rotation.x = -.15; H.box(g, .08, 1.8, .08, -.7, 0, -.3, H.WD).rotation.x = .15; H.box(g, .08, 1.8, .08, .7, 0, .3, H.WD).rotation.x = -.15; H.box(g, .08, 1.8, .08, .7, 0, -.3, H.WD).rotation.x = .15; H.box(g, 1.6, .08, .08, 0, 1.75, 0, H.WD); var sw = H.grp(g, 0, 1.75, 0); H.box(sw, .02, 1.3, .02, -.2, -1.3, 0, H.L(0x5a4a3a)); H.box(sw, .02, 1.3, .02, .2, -1.3, 0, H.L(0x5a4a3a)); H.box(sw, .5, .05, .25, 0, -1.35, 0, H.L(0xd83a3a)); H.an(g, function (t) { sw.rotation.x = Math.sin(t * 1.6) * .45; }); });
  A("toboggan", "Toboggan", "🛝", 40, 1, 2, {}, function (g, H) { H.box(g, .8, .08, .6, 0, 1, -.7, H.L(0xf2d030)); H.box(g, .06, 1, .06, -.35, 0, -.9, H.WD); H.box(g, .06, 1, .06, .35, 0, -.9, H.WD); var s = H.box(g, .6, .06, 1.7, 0, .55, .3, H.L(0x3a8ae0)); s.rotation.x = .5; });
  A("bac_sable", "Bac à sable", "🏖️", 14, 1.2, 1.2, {}, function (g, H) { H.box(g, 1.2, .18, 1.2, 0, 0, 0, H.WD); H.box(g, 1.0, .19, 1.0, 0, 0, 0, H.L(0xe8d098)); H.cone(g, .12, .12, .2, .19, .1, H.L(0xe8d098), 8); H.cyl(g, .05, .04, .08, -.2, .19, -.1, H.L(0xd83a3a), 6); });
  A("trampoline", "Trampoline", "🤸", 40, 1.8, 1.8, {}, function (g, H) { H.cyl(g, .85, .85, .05, 0, .5, 0, H.L(0x2a2a40), 14); H.cyl(g, .75, .75, .02, 0, .54, 0, H.L(0x5a5a70), 14); for (var i = 0; i < 6; i++) H.box(g, .05, .5, .05, Math.cos(i * 1.05) * .85, 0, Math.sin(i * 1.05) * .85, H.L(0x7a7a88)); });
  A("piscine_gonflable", "Piscine gonflable", "🏊", 36, 1.8, 1.8, {}, function (g, H) { H.cyl(g, .85, .85, .3, 0, 0, 0, H.L(0xf070a8), 14); H.cyl(g, .72, .72, .26, 0, .06, 0, H.GL(0x4ab8ff, .85), 14); var c = H.sph(g, .07, .2, .32, .1, H.L(0xf2d030)); H.an(g, function (t) { c.position.x = Math.sin(t * .7) * .3; c.position.z = Math.cos(t * .5) * .3; }); });
  A("fontaine", "Fontaine en pierre", "⛲", 60, 1.4, 1.4, {}, function (g, H) { H.cyl(g, .7, .75, .35, 0, 0, 0, H.ST, 12); H.cyl(g, .6, .6, .06, 0, .33, 0, H.GL(0x4ab8ff, .85), 12); H.cyl(g, .09, .13, .75, 0, .35, 0, H.ST, 8); H.cyl(g, .3, .22, .1, 0, 1.0, 0, H.ST, 10); var d = []; for (var i = 0; i < 6; i++) d.push(H.sph(g, .04, 0, 1.1, 0, H.GL(0xbfe8ff, .8))); H.an(g, function (t) { d.forEach(function (m, j) { var u = (t * 1.2 + j / 6) % 1, a = j / 6 * 6.2832; m.position.set(Math.cos(a) * u * .5, 1.1 + Math.sin(u * 3.14) * .35 - u * .5, Math.sin(a) * u * .5); }); }); });
  A("fontaine_canard", "Fontaine à canard", "🦆", 80, 1.2, 1.2, {}, function (g, H) { H.cyl(g, .55, .6, .3, 0, 0, 0, H.ST, 10); H.cyl(g, .48, .48, .05, 0, .28, 0, H.GL(0x4ab8ff, .85), 10); H.ell(g, .18, 1, .85, 1.3, 0, .55, 0, H.L(0xf2d030)); H.sph(g, .11, 0, .75, .15, H.L(0xf2d030)); H.box(g, .1, .04, .1, 0, .73, .28, H.L(0xf08a20)); var w = H.sph(g, .05, 0, .65, .3, H.GL(0xbfe8ff, .8)); H.an(g, function (t) { w.position.y = .6 + (t * 1.5 % 1) * -.3; w.position.z = .3 + (t * 1.5 % 1) * .3; }); });
  A("bassin", "Bassin aux poissons", "🐟", 44, 2, 1.4, { flat: 1 }, function (g, H) { H.box(g, 2, .12, 1.4, 0, 0, 0, H.ST); H.box(g, 1.8, .13, 1.2, 0, 0, 0, H.GL(0x3a98e0, .85)); [[.5, .1, .16], [-.4, -.2, .13]].forEach(function (p) { H.cyl(g, p[2], p[2], .03, p[0], .13, p[1], H.L(0x3a9a48), 9); }); var k = H.box(g, .14, .05, .06, 0, .14, 0, H.L(0xf08a20)); H.an(g, function (t) { k.position.x = Math.cos(t * .6) * .6; k.position.z = Math.sin(t * .6) * .4; k.rotation.y = -t * .6; }); });
  A("etang", "Grand étang", "🌊", 70, 3, 2.2, { flat: 1 }, function (g, H) { H.cyl(g, 1.4, 1.45, .1, 0, 0, 0, H.ST, 14).scale.z = .75; var w = H.cyl(g, 1.3, 1.3, .11, 0, 0, 0, H.GL(0x2a88d8, .88), 14); w.scale.z = .72; [[.5, .2], [-.6, -.1], [.1, -.5]].forEach(function (p) { H.cyl(g, .18, .18, .03, p[0], .12, p[1], H.L(0x3a9a48), 8); H.sph(g, .05, p[0], .15, p[1], H.L(0xffd0e8)); }); var f1 = H.box(g, .16, .05, .07, 0, .13, 0, H.L(0xf0f0f0)), f2 = H.box(g, .16, .05, .07, 0, .13, 0, H.L(0xe03a20)); H.an(g, function (t) { f1.position.set(Math.cos(t * .5) * .8, .13, Math.sin(t * .5) * .5); f1.rotation.y = -t * .5; f2.position.set(Math.cos(t * .7 + 2) * .6, .13, Math.sin(t * .7 + 2) * .4); f2.rotation.y = -t * .7; }); });
  A("ponton", "Ponton en bois", "🪵", 20, .8, 2, { flat: 1 }, function (g, H) { for (var i = 0; i < 8; i++) H.box(g, .8, .05, .22, 0, .02, -.9 + i * .26, i % 2 ? H.WD : H.DK); [-1, 1].forEach(function (a) { for (var j = 0; j < 3; j++) H.box(g, .07, .35, .07, a * .4, 0, -.8 + j * .8, H.DK); }); });
  A("puits", "Puits en pierre", "🪣", 40, 1.1, 1.1, {}, function (g, H) { H.cyl(g, .5, .52, .7, 0, 0, 0, H.ST, 10); H.cyl(g, .38, .38, .02, 0, .68, 0, H.L(0x14283a), 10); [-1, 1].forEach(function (a) { H.box(g, .07, 1.1, .07, a * .45, .7, 0, H.WD); }); H.box(g, 1.1, .1, .07, 0, 1.75, 0, H.WD); H.cone(g, .85, .4, 0, 1.75, 0, H.L(0xa84a2a), 4).rotation.y = .78; H.cyl(g, .03, .03, .5, 0, 1.25, 0, H.L(0x7a5a3a), 4); });
  it("trophee_tour", "Trophée de la Tour des yoleyole", "🏆", "accessoires", 0, .8, .8, { trophy: 1, both: 1 }, function (g, H) {
    H.box(g, .6, .2, .6, 0, 0, 0, H.ST); H.cyl(g, .08, .12, .35, 0, .2, 0, H.L(0xc89a20), 8); H.cyl(g, .28, .12, .36, 0, .55, 0, H.L(0xffd24a), 10);
  });
  it("trophee_pixelanus", "Trophée des Pixelanus libérés", "🕷️", "accessoires", 0, .8, .8, { trophy: 1, both: 1 }, function (g, H) {
    /* socle de pierre + plaque doree + cloche de verre avec un aracnu pixelanus et sa nuee de petits points noirs */
    H.box(g, .74, .14, .74, 0, 0, 0, H.ST); H.cyl(g, .22, .27, .42, 0, .14, 0, H.L(0x2b2b34), 10); H.box(g, .34, .07, .03, 0, .24, .27, H.L(0xffd24a));
    H.cyl(g, .3, .3, .05, 0, .56, 0, H.L(0x3a2a1c), 12);
    var sp = H.grp(g, 0, .66, 0); H.sph(sp, .09, 0, .06, 0, H.L(0x1a1410)); H.sph(sp, .055, 0, .08, .11, H.L(0x2b1d14));
    for (var q = 0; q < 8; q++) { var s = q < 4 ? -1 : 1, k = q % 4, leg = H.box(sp, .22, .012, .012, s * .15, .06, -.08 + k * .07, H.L(0x1a1410)); leg.rotation.z = s * (.5 - k * .05); leg.rotation.y = (k - 1.5) * .22 * s; }
    var dots = []; for (var d = 0; d < 16; d++) dots.push([H.sph(g, .016, 0, .62, 0, H.L(0x050505)), Math.random() * 6.28, .12 + Math.random() * .14, .5 + Math.random() * 1.2]);
    H.sph(g, .3, 0, .98, 0, H.GL).scale.set(1, 1.15, 1);
    H.an(g, function (t) { dots.forEach(function (o) { o[0].position.set(Math.cos(t * o[3] + o[1]) * o[2], .58 + Math.abs(Math.sin(t * 2 + o[1])) * .05, Math.sin(t * o[3] + o[1]) * o[2]); }); sp.rotation.y = Math.sin(t * .7) * .6; });
  });

  /* ================= MEUBLES SUPPLEMENTAIRES (maison solo + maison multijoueur) ================= */
  it("fauteuil_club", "Fauteuil club en cuir", "🛋️", "sieges", 28, .9, .9, { indoor: 1, seat: .45 }, function (g, H) { var lc = H.L(0x6a3a22), ld = H.L(0x4a2616); H.box(g, .8, .3, .8, 0, .12, 0, lc); H.box(g, .8, .6, .2, 0, .4, -.32, lc); [-1, 1].forEach(function (a) { H.box(g, .16, .38, .8, a * .38, .12, 0, ld); }); H.box(g, .6, .1, .6, 0, .42, .06, H.L(0x7a4a2a)); [[-.34, -.34], [.34, -.34], [-.34, .34], [.34, .34]].forEach(function (p) { H.box(g, .06, .12, .06, p[0], 0, p[1], H.WD); }); });
  it("chaise_bureau", "Chaise de bureau", "💺", "sieges", 12, .55, .55, { indoor: 1, seat: .5 }, function (g, H) { var k = H.L(0x22222a); H.cyl(g, .03, .03, .35, 0, .06, 0, H.L(0x9a9aa8), 6); for (var i = 0; i < 5; i++) { var a = i / 5 * 6.283; H.box(g, .24, .03, .04, Math.cos(a) * .12, .03, Math.sin(a) * .12, k).rotation.y = -a; } H.box(g, .5, .08, .48, 0, .4, 0, k); H.box(g, .46, .5, .06, 0, .48, -.22, k); [-1, 1].forEach(function (a) { H.box(g, .05, .04, .3, a * .27, .56, 0, k); }); });
  it("banquette", "Banquette en velours", "🛋️", "sieges", 34, 2.2, .8, { indoor: 1, seat: .45 }, function (g, H) { var v = H.L(0x2a6a5a), v2 = H.L(0x1f5448); H.box(g, 2.1, .3, .75, 0, .12, 0, v); H.box(g, 2.1, .55, .2, 0, .4, -.28, v2); [-1, 1].forEach(function (a) { H.box(g, .12, .4, .75, a * 1.02, .12, 0, v2); }); [-.6, 0, .6].forEach(function (x) { H.box(g, .6, .12, .5, x, .42, .05, v); }); [-.95, .95].forEach(function (x) { H.box(g, .06, .12, .06, x, 0, .3, H.WD); }); });
  it("bureau_ecran", "Bureau avec écran", "🖥️", "tables", 26, 1.4, .7, { indoor: 1, top: .75 }, function (g, H) { H.box(g, 1.4, .05, .7, 0, .72, 0, H.WD); [-1, 1].forEach(function (a) { H.box(g, .05, .72, .6, a * .65, 0, 0, H.DK); }); H.box(g, 1.2, .35, .02, 0, .15, -.3, H.DK); H.box(g, .6, .36, .04, 0, .88, -.15, H.L(0x1c1c22)); H.box(g, .54, .3, .02, 0, .91, -.13, H.G(0x7fe8ff)); H.box(g, .1, .12, .08, 0, .77, -.15, H.L(0x1c1c22)); H.box(g, .4, .015, .14, 0, .775, .12, H.L(0x2a2a32)); H.box(g, .22, .1, .14, .4, .775, .04, H.L(0xe8e8e8)); });
  it("billard", "Table de billard", "🎱", "tables", 120, 2.3, 1.3, { indoor: 1, top: .85 }, function (g, H) { var f = H.L(0x1f7a3a); H.box(g, 2.2, .1, 1.2, 0, .72, 0, H.DK); H.box(g, 1.9, .03, .9, 0, .82, 0, f); [[0, .59], [0, -.59]].forEach(function (p) { H.box(g, 2.2, .08, .1, 0, .82, p[1], H.WD); }); [-1.05, 1.05].forEach(function (x) { H.box(g, .1, .08, 1.2, x, .82, 0, H.WD); }); [[-.95, -.5], [.95, -.5], [-.95, .5], [.95, .5]].forEach(function (p) { H.cyl(g, .09, .09, .72, p[0], 0, p[1], H.DK, 6); H.sph(g, .06, p[0] * 1.03, .84, p[1] * 1.1, H.L(0x050505)); }); [0xd9362b, 0xf2d030, 0x2f5ea8, 0xf4efe4, 0x7a3aa8].forEach(function (c, i) { H.sph(g, .035, -.2 + i * .12 + (i % 2) * .05, .87, (i % 3 - 1) * .1, H.L(c)); }); });
  it("pingpong", "Table de ping-pong", "🏓", "tables", 45, 2.0, 1.1, { indoor: 1, top: .76 }, function (g, H) { var b = H.L(0x2f5ea8); H.box(g, 1.9, .04, 1.05, 0, .72, 0, b); H.box(g, 1.9, .005, .02, 0, .765, 0, H.L(0xffffff)); H.box(g, .02, .005, 1.05, 0, .765, 0, H.L(0xffffff)); [[-.8, -.45], [.8, -.45], [-.8, .45], [.8, .45]].forEach(function (p) { H.box(g, .05, .72, .05, p[0], 0, p[1], H.L(0x22222a)); }); H.box(g, .02, .14, 1.15, 0, .765, 0, H.GL); H.box(g, .015, .015, 1.15, 0, .9, 0, H.L(0xffffff)); H.sph(g, .02, .3, .79, .2, H.L(0xffffff)); });

  /* ---- lampes de plafond : grosses sources de lumiere, gratuites, trois puissances au choix ---- */
  it("lampe_plafond_douce", "Lampe de plafond douce", "🔅", "lumiere", 0, .55, .55, { indoor: 1, ceil: 1, lamp: ["#ffe6b8", 1, 9, -.5] }, function (g, H) {
    H.cyl(g, .2, .22, .04, 0, -.04, 0, H.L(0x2a2a32), 10); H.cyl(g, .015, .015, .24, 0, -.28, 0, H.L(0x2a2a32), 5);
    H.sph(g, .17, 0, -.52, 0, H.G(0xffe6b8)); H.cyl(g, .06, .06, .04, 0, -.42, 0, H.L(0x2a2a32), 8);
  });
  it("lampe_plafond_chaude", "Lampe de plafond chaude", "🔆", "lumiere", 0, .7, .7, { indoor: 1, ceil: 1, lamp: ["#ffcf70", 1.25, 11, -.55] }, function (g, H) {
    H.cyl(g, .22, .24, .05, 0, -.05, 0, H.L(0x8a6a3a), 10); H.cyl(g, .02, .02, .26, 0, -.31, 0, H.L(0x8a6a3a), 5);
    H.cyl(g, .3, .42, .22, 0, -.67, 0, H.L(0xf0e6d0), 12); H.cyl(g, .07, .34, .03, 0, -.7, 0, H.L(0xd8b040), 12);
    H.sph(g, .11, 0, -.6, 0, H.G(0xffcf70));
  });
  it("lampe_plafond_eclatante", "Plafonnier éclatant", "💡", "lumiere", 0, 1, 1, { indoor: 1, ceil: 1, lamp: ["#fff4d8", 1.6, 14, -.6] }, function (g, H) {
    H.cyl(g, .26, .28, .05, 0, -.05, 0, H.L(0x3a3a44), 10); H.cyl(g, .025, .025, .2, 0, -.25, 0, H.L(0x3a3a44), 5);
    H.cyl(g, .46, .52, .08, 0, -.49, 0, H.L(0xe8e2d0), 16); H.cyl(g, .5, .5, .02, 0, -.59, 0, H.L(0xd8d2c0), 16);
    for (var i = 0; i < 3; i++) { var a = i * 2.0944; H.sph(g, .1, Math.cos(a) * .3, -.64, Math.sin(a) * .3, H.G(0xfff4d8)); }
    H.sph(g, .09, 0, -.66, 0, H.G(0xfff4d8));
  });
  it("table_verre", "Table basse en verre", "🪟", "tables", 22, 1, .6, { indoor: 1, top: .4 }, function (g, H) { H.box(g, 1, .03, .6, 0, .37, 0, H.GL); [[-.45, -.25], [.45, -.25], [-.45, .25], [.45, .25]].forEach(function (p) { H.cyl(g, .02, .02, .37, p[0], 0, p[1], H.L(0xc8c8d8), 5); }); H.box(g, .9, .02, .5, 0, .08, 0, H.L(0xc8c8d8)); });
  it("bibliotheque_haute", "Grande bibliothèque", "📚", "rangement", 40, 1.6, .4, { indoor: 1 }, function (g, H) { H.box(g, 1.6, 2.1, .06, 0, 0, -.17, H.DK); [-1, 1].forEach(function (a) { H.box(g, .06, 2.1, .38, a * .77, 0, 0, H.WD); }); for (var s = 0; s < 6; s++) { H.box(g, 1.5, .04, .36, 0, .02 + s * .4, 0, H.WD); if (s < 5) for (var b = 0; b < 12; b++) { var bh = .22 + ((b * 7 + s * 3) % 5) * .03; H.box(g, .09, bh, .24, -.68 + b * .115 + ((s % 2) ? .02 : 0), .06 + s * .4, 0, H.L([0xb02a2a, 0x2f5ea8, 0x3a8a3a, 0xf2d030, 0x7a3aa8, 0xe8dcb8][(b + s * 2) % 6])); } } H.box(g, 1.6, .05, .4, 0, 2.1, 0, H.WD); });
  it("armoire_double", "Armoire à deux portes", "🚪", "rangement", 32, 1.2, .6, { indoor: 1 }, function (g, H) { H.box(g, 1.2, 2, .6, 0, .08, 0, H.WD); [-1, 1].forEach(function (a) { H.box(g, .56, 1.84, .03, a * .29, .16, .31, H.DK); H.sph(g, .035, a * .1, 1.1, .34, H.L(0xe8b830)); }); H.box(g, 1.26, .06, .66, 0, 2.08, 0, H.DK); [[-.5, -.22], [.5, -.22], [-.5, .22], [.5, .22]].forEach(function (p) { H.box(g, .08, .08, .08, p[0], 0, p[1], H.DK); }); });
  it("vitrine", "Vitrine en verre", "🏺", "rangement", 48, .9, .4, { indoor: 1 }, function (g, H) { H.box(g, .9, .08, .4, 0, 0, 0, H.WD); H.box(g, .9, 1.7, .36, 0, .08, 0, H.GL); [[-.43, -.17], [.43, -.17], [-.43, .17], [.43, .17]].forEach(function (p) { H.box(g, .03, 1.7, .03, p[0], .08, p[1], H.WD); }); H.box(g, .9, .06, .4, 0, 1.78, 0, H.WD); [.5, .95, 1.4].forEach(function (y, i) { H.box(g, .84, .02, .34, 0, y, 0, H.GL); H.cyl(g, .07, .05, .16 + i * .03, -.2 + i * .15, y, 0, H.L([0xe8b830, 0x2f5ea8, 0xb02a2a][i]), 8); H.sph(g, .06, .2, y + .08, .02, H.L(0xf4efe4)); }); });
  it("frigo_us", "Réfrigérateur", "🧊", "cuisine", 36, .8, .75, { indoor: 1 }, function (g, H) { var w = H.L(0xe8eaf0); H.box(g, .78, 1.85, .72, 0, 0, 0, w); H.box(g, .74, .02, .02, 0, 1.0, .37, H.L(0x9a9aa8)); H.box(g, .04, .5, .04, -.28, 1.1, .39, H.L(0x9a9aa8)); H.box(g, .04, .6, .04, -.28, .3, .39, H.L(0x9a9aa8)); H.box(g, .3, .12, .01, .15, 1.6, .37, H.G(0x7fe8ff)); });
  it("ilot", "Îlot de cuisine", "🍳", "cuisine", 52, 1.6, .8, { indoor: 1, top: .92 }, function (g, H) { H.box(g, 1.5, .86, .7, 0, 0, 0, H.L(0xe8dcb8)); H.box(g, 1.6, .06, .8, 0, .86, 0, H.L(0x2a2a32)); [-1, 1].forEach(function (a) { H.box(g, .7, .5, .02, a * .37, .2, .36, H.L(0xc9a060)); H.sph(g, .02, a * .1, .45, .38, H.L(0x9a9aa8)); }); H.cyl(g, .12, .12, .05, .4, .92, .1, H.L(0x22222a), 10); H.cyl(g, .12, .12, .05, -.1, .92, -.1, H.L(0x22222a), 10); });
  it("piano_queue", "Piano à queue", "🎹", "deco", 140, 1.7, 1.5, { indoor: 1, top: .95 }, function (g, H) { var k = H.L(0x15151a); H.box(g, 1.5, .12, 1.3, 0, .72, 0, k); H.ell(g, .7, 1, .05, 1.05, .1, .78, -.1, k); [[-.6, .5], [.6, .5], [0, -.5]].forEach(function (p) { H.cyl(g, .05, .04, .72, p[0], 0, p[1], k, 6); }); H.box(g, 1.1, .05, .3, 0, .82, .55, H.L(0xf4efe4)); for (var i = 0; i < 9; i++) H.box(g, .05, .03, .17, -.46 + i * .115, .87, .5, k); H.box(g, 1.3, .08, .5, 0, .92, .72, k); H.box(g, .5, .05, .35, 0, .47, 1.05, k); H.box(g, .5, .35, .04, 0, .12, 1.2, k); });
  it("aquarium_deco", "Aquarium", "🐠", "deco", 60, 1.2, .5, { indoor: 1, lamp: ["#7fe8ff", .7, 5, .9] }, function (g, H) { H.box(g, 1.2, .5, .5, 0, 0, 0, H.WD); H.box(g, 1.1, .6, .4, 0, .5, 0, H.GL); H.box(g, 1.05, .08, .35, 0, .5, 0, H.L(0xe8dcb8)); [[-.3, .08, 0x3a8a3a], [.25, .1, 0x2a7a4a], [.4, .07, 0x3a8a3a]].forEach(function (p) { H.cone(g, .05, .3 * (p[1] * 10), p[0], .58, 0, H.L(p[2]), 5); }); H.box(g, 1.14, .04, .44, 0, 1.1, 0, H.DK); var fish = [0xff8a20, 0xffd24a, 0xff5a9a].map(function (c, i) { var f = H.ell(g, .06, 1.5, .8, .6, 0, .8, 0, H.L(c)); H.box(f, .03, .05, .01, -.07, -.02, 0, H.L(c)); return f; }); H.an(g, function (t) { fish.forEach(function (f, i) { var a = t * (.5 + i * .15) + i * 2; f.position.set(Math.sin(a) * .42, .78 + Math.sin(t * 1.3 + i) * .1 + i * .06, Math.cos(a * .8) * .1); f.rotation.y = Math.cos(a) > 0 ? 0 : 3.14; }); }); });
  it("cheminee_pierre", "Cheminée", "🔥", "deco", 70, 1.4, .5, { indoor: 1, lamp: ["#ff8a3a", 1.4, 8, .5] }, function (g, H) { H.box(g, 1.4, 1.1, .5, 0, 0, 0, H.ST); H.box(g, .8, .75, .1, 0, .08, .21, H.L(0x0a0a0c)); H.box(g, 1.55, .1, .62, 0, 1.1, 0, H.WD); H.box(g, 1.1, .6, .4, 0, 1.2, -.05, H.ST); H.box(g, .6, .12, .12, 0, .1, .15, H.L(0x4a2e17)); var fl = [0xff5a1e, 0xff8a1e, 0xffd24a].map(function (c, i) { return H.cone(g, .14 - i * .03, .38 - i * .08, (i - 1) * .12, .12, .15, H.G(c), 5); }); H.an(g, function (t) { fl.forEach(function (f, i) { f.scale.set(1, .85 + Math.sin(t * 9 + i * 2) * .25, 1); f.rotation.z = Math.sin(t * 6 + i) * .12; }); }); });
  it("miroir_pied", "Miroir sur pied", "🪞", "deco", 18, .6, .2, { indoor: 1 }, function (g, H) { H.box(g, .56, 1.5, .04, 0, .2, 0, H.WD); H.box(g, .46, 1.36, .02, 0, .27, .03, H.L(0xcfe8f4)); H.box(g, .46, .3, .015, -.0, 1.33, .045, H.L(0xffffff)); [-1, 1].forEach(function (a) { H.box(g, .05, .28, .22, a * .22, 0, 0, H.WD).rotation.x = 0; H.box(g, .04, .5, .04, a * .2, .15, -.1, H.WD).rotation.x = .35; }); });
  it("borne_arcade", "Borne d'arcade", "🕹️", "deco", 85, .7, .8, { indoor: 1, lamp: ["#7fa0ff", .8, 5, 1.2] }, function (g, H) { var k = H.L(0x2a2a8a); H.box(g, .66, 1.75, .7, 0, 0, 0, k); H.box(g, .6, .06, .45, 0, .85, .3, H.L(0x15151a)); H.cyl(g, .02, .02, .1, -.1, .9, .3, H.L(0x9a9aa8), 5); H.sph(g, .04, -.1, 1.02, .3, H.L(0xd9362b)); [.08, .2].forEach(function (x, i) { H.cyl(g, .03, .03, .02, x, .9, .3, H.L([0xf2d030, 0x3a8a3a][i]), 8); }); H.box(g, .54, .45, .04, 0, 1.0, .12, H.L(0x0a0a0c)); var sc = H.box(g, .48, .38, .02, 0, 1.03, .15, H.G(0x7fa0ff)); H.box(g, .6, .2, .1, 0, 1.55, .27, H.G(0xffd24a)); H.an(g, function (t) { sc.material = (Math.floor(t * 2) % 2) ? H.G(0xff5a9a) : H.G(0x7fe8ff); }); });
  it("lampe_lave", "Lampe à lave", "🫧", "lumiere", 12, .22, .22, { indoor: 1, small: 1, lamp: ["#ff5ae0", 1, 7, .45] }, function (g, H) { H.cyl(g, .06, .09, .1, 0, 0, 0, H.L(0x2a2a32), 8); H.cyl(g, .05, .07, .38, 0, .1, 0, H.GL, 8); H.cone(g, .04, .1, 0, .48, 0, H.L(0x2a2a32), 8); var bl = [0, 1, 2].map(function (i) { return H.sph(g, .035, 0, .2, 0, H.G(0xff5ae0)); }); H.an(g, function (t) { bl.forEach(function (b, i) { b.position.y = .2 + (Math.sin(t * .8 + i * 2.1) * .5 + .5) * .24; b.position.x = Math.sin(t * .5 + i) * .015; }); }); });
  it("cactus_geant", "Cactus géant", "🌵", "deco", 9, .5, .5, { indoor: 1 }, function (g, H) { var c = H.L(0x2f8a3a); H.cyl(g, .16, .2, .2, 0, 0, 0, H.L(0xb4602f), 8); H.cyl(g, .12, .13, 1.2, 0, .2, 0, c, 8); H.sph(g, .12, 0, 1.4, 0, c); [[-1, .7], [1, .95]].forEach(function (a) { H.cyl(g, .06, .06, .22, a[0] * .17, a[1] - .12, 0, c, 6).rotation.z = Math.PI / 2; H.cyl(g, .06, .06, .3, a[0] * .27, a[1] - .12, 0, c, 6); H.sph(g, .06, a[0] * .27, a[1] + .18, 0, c); }); H.sph(g, .03, .04, 1.52, .06, H.L(0xff5a9a)); });
  it("tableau_paysage", "Tableau « Collines »", "🖼️", "deco", 14, 1.1, .06, { indoor: 1, wall: 1, wy: 1.6 }, function (g, H) { H.box(g, 1.1, .8, .05, 0, 0, 0, H.WD); H.box(g, 1, .7, .02, 0, .05, .03, H.L(0x8fd0ff)); H.box(g, 1, .28, .02, 0, .05, .04, H.L(0x4fae3f)); H.box(g, .6, .2, .02, -.15, .24, .045, H.L(0x3f9a3a)); H.sph(g, .08, .32, .58, .05, H.G(0xfff0a0)); H.box(g, .12, .1, .02, .3, .28, .06, H.L(0xc9a060)); });
  it("parcelle", "Parcelle de potager", "🥕", "accessoires", 25, 2.6, 2.6, { farm: 1 }, function (g, H) {
    /* 9 carres de terre dans un cadre de bois. Les plantes viennent de YYFarm (touche F devant la parcelle pour planter, arroser, recolter) */
    var dry = H.L(0x7a5230), wet = H.L(0x4a3018), green = H.L(0x3a8a3a), green2 = H.L(0x5ab04a);
    H.box(g, 2.6, .14, .12, 0, 0, 1.24, H.WD); H.box(g, 2.6, .14, .12, 0, 0, -1.24, H.WD); H.box(g, .12, .14, 2.4, 1.24, 0, 0, H.WD); H.box(g, .12, .14, 2.4, -1.24, 0, 0, H.WD);
    H.box(g, 2.4, .08, 2.4, 0, 0, 0, H.L(0x5a3a1e));
    var cells = [];
    for (var i = 0; i < 9; i++) { var cx = ((i % 3) - 1) * .8, cz = (Math.floor(i / 3) - 1) * .8, soil = H.box(g, .72, .06, .72, cx, .08, cz, dry), pg = H.grp(g, cx, .14, cz); cells.push({ soil: soil, pg: pg, sig: "" }); }
    function plant(cell, c) {
      var pg = cell.pg; while (pg.children.length) pg.remove(pg.children[0]);
      if (!c || !c.stage) return;
      if (c.stage === 1) { H.cone(pg, .08, .18, 0, 0, 0, green2, 5); return; }
      if (c.stage === 2) { H.cyl(pg, .015, .015, .3, 0, 0, 0, green, 4); [0, 1, 2, 3].forEach(function (k) { H.sph(pg, .08, Math.cos(k * 1.57) * .1, .22 + k * .02, Math.sin(k * 1.57) * .1, green2).scale.set(1, .5, 1); }); return; }
      var k = c.c;
      if (k === "ble") { for (var q = 0; q < 7; q++) { var a = q * .9, x = Math.cos(a) * .2, z = Math.sin(a) * .2; H.cyl(pg, .012, .012, .55, x, 0, z, H.L(0xe0b030), 4); H.box(pg, .04, .12, .04, x, .5, z, H.L(0xf0d060)); } }
      else if (k === "carotte") { for (var q2 = 0; q2 < 5; q2++) { var a2 = q2 * 1.26; H.cone(pg, .07, .24, Math.cos(a2) * .15, .02, Math.sin(a2) * .15, H.L(0xff8a1e), 5).rotation.x = Math.PI; H.sph(pg, .07, Math.cos(a2) * .15, .3, Math.sin(a2) * .15, green).scale.set(1, 1.6, 1); } }
      else if (k === "tomate") { H.sph(pg, .22, 0, .28, 0, green).scale.set(1, .9, 1); [[.14, .3, .1], [-.12, .22, .14], [.02, .4, -.14]].forEach(function (p) { H.sph(pg, .07, p[0], p[1], p[2], H.L(0xd9362b)); }); }
      else if (k === "fraise") { H.sph(pg, .2, 0, .1, 0, green).scale.set(1, .5, 1); [[.12, .08, .12], [-.14, .08, .06], [.02, .08, -.16]].forEach(function (p) { H.sph(pg, .05, p[0], p[1], p[2], H.L(0xff3a5a)); }); }
      else if (k === "citrouille") { H.sph(pg, .3, 0, .22, 0, H.L(0xf08a20)).scale.set(1.15, .85, 1.15); H.cyl(pg, .03, .04, .12, 0, .42, 0, green, 5); H.sph(pg, .12, .3, .08, .1, green2).scale.set(1, .3, 1); }
      else { H.sph(pg, .22, 0, .28, 0, H.L(0x2a5a4a)).scale.set(1, .9, 1); [[.14, .32, .1], [-.12, .24, .14], [.02, .4, -.14], [.1, .2, -.1]].forEach(function (p) { H.sph(pg, .06, p[0], p[1], p[2], H.L(0x7a3aa8)); }); }
    }
    var last = -9;
    H.an(g, function (t) {
      if (t - last < 1.5) return; last = t; var o = g.parent, p = o && o.userData && o.userData.p, key = window.YYFarm && YYFarm.keyOf ? YYFarm.keyOf(p) : "x", cs = window.YYFarm ? YYFarm.cells(key) : [];
      cells.forEach(function (cell, i) { var c = cs[i] || { stage: 0 }, sig = c.stage + ":" + (c.c || "") + ":" + (c.wet ? 1 : 0); if (sig === cell.sig) return; cell.sig = sig; cell.soil.material = c.wet ? wet : dry; plant(cell, c); });
    });
  });
  A("statue_ange", "Statue d'ange", "👼", 70, .7, .7, {}, function (g, H) { H.box(g, .6, .5, .6, 0, 0, 0, H.ST); H.cyl(g, .13, .18, .8, 0, .5, 0, H.L(0xe8e8f0), 7); H.sph(g, .12, 0, 1.45, 0, H.L(0xe8e8f0)); [-1, 1].forEach(function (a) { H.ell(g, .22, .3, 1.5, 1, a * .22, 1.1, -.12, H.L(0xf4f4fa)); }); });
  A("statue_canard", "Canard de pierre", "🦆", 36, .6, .6, {}, function (g, H) { H.box(g, .5, .25, .5, 0, 0, 0, H.ST); H.ell(g, .2, 1, .85, 1.3, 0, .45, 0, H.L(0xb0b0b8)); H.sph(g, .12, 0, .68, .14, H.L(0xb0b0b8)); H.box(g, .1, .04, .1, 0, .66, .27, H.L(0x909098)); });
  A("nain_rouge", "Nain de jardin", "🧙", 14, .4, .4, {}, function (g, H) { H.cyl(g, .1, .14, .3, 0, 0, 0, H.L(0x2a5ac8), 7); H.sph(g, .1, 0, .38, 0, H.L(0xf0c8a0)); H.cone(g, .1, .3, 0, .4, 0, H.L(0xd02828), 7); H.cone(g, .08, .12, 0, .36, .08, H.L(0xf4f4f4), 6).rotation.x = Math.PI; });
  A("nain_pecheur", "Nain pêcheur", "🎣", 16, .5, .4, {}, function (g, H) { H.cyl(g, .1, .14, .3, 0, 0, 0, H.L(0x4a8a38), 7); H.sph(g, .1, 0, .38, 0, H.L(0xf0c8a0)); H.cone(g, .1, .28, 0, .4, 0, H.L(0x3a6ad8), 7); H.cyl(g, .008, .008, .7, .15, .1, .05, H.WD, 3).rotation.z = -.6; });
  A("boite_lettres", "Boîte aux lettres", "📮", 12, .4, .4, {}, function (g, H) { H.box(g, .06, .9, .06, 0, 0, 0, H.WD); H.box(g, .3, .22, .2, 0, .9, 0, H.L(0xd83a3a)); H.box(g, .06, .08, .1, .15, 1.0, 0, H.L(0xf2d030)); });
  A("barbecue", "Barbecue", "🍖", 26, .9, .7, {}, function (g, H) { H.cyl(g, .3, .22, .25, 0, .6, 0, H.L(0x1c1c22), 10); H.cyl(g, .28, .28, .02, 0, .85, 0, H.L(0x9a9aa8), 10); H.four(function (a, b) { H.box(g, .03, .6, .03, a * .2, 0, b * .2, H.L(0x1c1c22)); }); H.sph(g, .09, .1, .87, 0, H.G(0xff5a1a)); });
  A("feu_de_camp", "Feu de camp", "🔥", 22, .9, .9, { lamp: ["#ff8a30", 1.4, 9, .6] }, function (g, H) { for (var i = 0; i < 8; i++) H.sph(g, .09, Math.cos(i * .785) * .3, .05, Math.sin(i * .785) * .3, H.ST); for (i = 0; i < 4; i++) H.box(g, .08, .08, .55, 0, .08, 0, H.DK).rotation.y = i * .8; var f1 = H.cone(g, .22, .6, 0, .12, 0, H.G(0xff7a1a), 6), f2 = H.cone(g, .13, .4, 0, .12, 0, H.G(0xffd030), 6); H.an(g, function (t) { f1.scale.y = 1 + Math.sin(t * 12) * .15; f2.scale.y = 1 + Math.sin(t * 15 + 1) * .2; f1.rotation.y = t; }); });
  A("lanterne_jardin", "Lampadaire de jardin", "🏮", 16, .3, .3, { lamp: ["#ffe0a0", 1, 9, 1.5] }, function (g, H) { H.cyl(g, .05, .07, 1.5, 0, 0, 0, H.L(0x1c1c28), 6); H.box(g, .22, .28, .22, 0, 1.5, 0, H.G(0xffe8a0)); H.cone(g, .2, .15, 0, 1.78, 0, H.L(0x1c1c28), 4); });
  A("balise_solaire", "Balises solaires", "💡", 8, .3, .3, { small: 0, lamp: ["#c0ffd0", .45, 5, .3] }, function (g, H) { H.cyl(g, .02, .02, .35, 0, 0, 0, H.L(0x9a9aa8), 4); H.sph(g, .07, 0, .42, 0, H.G(0xd0ffe0)); });
  A("guirlande", "Guirlande lumineuse", "✨", 14, 1.8, .2, {}, function (g, H) { H.box(g, .05, 1.6, .05, -.85, 0, 0, H.WD); H.box(g, .05, 1.6, .05, .85, 0, 0, H.WD); var b = [], c = [0xff5a5a, 0xffd84a, 0x5ae0ff, 0x8aff7a, 0xff7ae0]; for (var i = 0; i < 12; i++) { var x = -.85 + i * .155; b.push(H.sph(g, .045, x, 1.45 - Math.sin(i / 11 * 3.14) * .25, 0, H.G(c[i % 5]))); } H.an(g, function (t) { b.forEach(function (m, j) { m.scale.setScalar(.8 + .3 * Math.sin(t * 4 + j)); }); }); });
  A("arche_roses", "Arche de roses", "🌹", 38, 1.4, .5, {}, function (g, H) { [-1, 1].forEach(function (a) { H.box(g, .07, 2, .07, a * .6, 0, 0, H.L(0xf4efe4)); dots(H, g, 1, .12, 7, H.L(0xd02a50), .06); }); for (var i = 0; i < 9; i++) { var a2 = i / 8 * Math.PI; H.sph(g, .07, Math.cos(a2) * .6, 2 + Math.sin(a2) * .35, 0, H.L(i % 2 ? 0xd02a50 : 0x3a8a3a)); } });
  A("pergola", "Pergola", "🏛️", 54, 2.2, 2.2, {}, function (g, H) { H.four(function (a, b) { H.box(g, .12, 2.1, .12, a * 1, 0, b * 1, H.L(0xf4efe4)); }); for (var i = 0; i < 6; i++) H.box(g, 2.3, .08, .1, 0, 2.1, -1 + i * .4, H.L(0xf4efe4)); [-1, 1].forEach(function (a) { H.box(g, .1, .12, 2.3, a * 1, 2.2, 0, H.L(0xf4efe4)); }); dots(H, g, 2.15, .8, 10, H.L(0x7a3ab8), .08); });
  A("tonnelle", "Tonnelle de jardin", "⛺", 60, 2.2, 2.2, {}, function (g, H) { H.four(function (a, b) { H.box(g, .08, 2, .08, a * 1, 0, b * 1, H.L(0xe8e0d0)); }); H.cone(g, 1.7, .8, 0, 2, 0, H.L(0x3a8a5a), 4).rotation.y = .78; H.cone(g, 1.4, .3, 0, 2.7, 0, H.L(0xe8e0d0), 4).rotation.y = .78; });
  A("epouvantail", "Épouvantail", "🎃", 20, .6, .6, {}, function (g, H) { H.cyl(g, .035, .035, 1.7, 0, 0, 0, H.WD, 4); H.box(g, 1.1, .05, .05, 0, 1.25, 0, H.WD); H.box(g, .3, .45, .15, 0, .85, 0, H.L(0x3a5ab8)); H.sph(g, .16, 0, 1.65, 0, H.L(0xe8d098)); H.cyl(g, .22, .22, .03, 0, 1.78, 0, H.L(0x5a3a22), 8); H.cyl(g, .12, .12, .2, 0, 1.8, 0, H.L(0x5a3a22), 8); H.box(g, .05, .05, .02, -.06, 1.67, .15, H.L(0x111111)); H.box(g, .05, .05, .02, .06, 1.67, .15, H.L(0x111111)); });
  A("nichoir", "Nichoir", "🏠", 12, .4, .4, {}, function (g, H) { H.box(g, .08, 1.5, .08, 0, 0, 0, H.WD); H.box(g, .3, .3, .25, 0, 1.5, 0, H.L(0xc8884a)); H.cone(g, .26, .2, 0, 1.8, 0, H.L(0x8a3a22), 4).rotation.y = .78; H.sph(g, .05, 0, 1.62, .13, H.L(0x111111)); });
  A("mangeoire", "Mangeoire à oiseaux", "🐦", 10, .4, .4, {}, function (g, H) { H.box(g, .06, 1.3, .06, 0, 0, 0, H.WD); H.box(g, .4, .05, .4, 0, 1.3, 0, H.WD); H.cone(g, .3, .18, 0, 1.55, 0, H.L(0x8a3a22), 4).rotation.y = .78; for (var i = 0; i < 4; i++) H.sph(g, .02, -.1 + i * .07, 1.36, 0, H.L(0xf2d030)); });
  A("arrosoir", "Arrosoir", "🚿", 7, .4, .3, { small: 1 }, function (g, H) { H.cyl(g, .1, .1, .2, 0, 0, 0, H.L(0x3a8ae0), 8); H.box(g, .22, .03, .03, .15, .12, 0, H.L(0x3a8ae0)).rotation.z = .6; H.cyl(g, .04, .04, .03, .27, .22, 0, H.L(0x2a6ac0), 6); H.box(g, .03, .15, .03, -.1, .2, 0, H.L(0x3a8ae0)); });
  A("brouette", "Brouette", "🛒", 14, .6, 1.1, {}, function (g, H) { H.box(g, .55, .25, .7, 0, .3, .1, H.L(0xd83a3a)); H.cyl(g, .16, .16, .06, 0, .16, -.45, H.L(0x1c1c22), 8).rotation.z = Math.PI / 2; H.box(g, .05, .05, .7, -.2, .3, .75, H.WD); H.box(g, .05, .05, .7, .2, .3, .75, H.WD); dots(H, g, .52, .22, 5, H.L(0x6a4a2a), .08); });
  A("barriere_blanche", "Barrière blanche", "🟫", 8, 1.6, .15, {}, function (g, H) { var m = H.L(0xf4f0e8); for (var i = 0; i < 9; i++) H.box(g, .1, .7 + (i % 2) * .02, .05, -.7 + i * .175, 0, 0, m); H.box(g, 1.6, .06, .05, 0, .2, .05, m); H.box(g, 1.6, .06, .05, 0, .5, .05, m); });
  A("portillon", "Portillon", "🚪", 12, 1, .15, {}, function (g, H) { var m = H.L(0xf4f0e8); H.box(g, .08, .9, .08, -.5, 0, 0, m); H.box(g, .08, .9, .08, .5, 0, 0, m); for (var i = 0; i < 6; i++) H.box(g, .1, .7, .04, -.38 + i * .15, 0, 0, m); H.box(g, .9, .06, .05, 0, .2, .04, m); H.box(g, .9, .06, .05, 0, .5, .04, m); });
  A("tipi", "Tipi pour enfants", "⛺", 36, 1.4, 1.4, {}, function (g, H) { H.cone(g, .7, 1.5, 0, 0, 0, H.L(0xe8d0a0), 6); H.cone(g, .5, 1.2, 0, .02, .01, H.L(0xc83a3a), 6).scale.set(.2, 1, .2); H.box(g, .3, .6, .02, 0, 0, .52, H.L(0x3a2a1a)); });
  A("cabane_arbre", "Cabane perchée", "🏡", 90, 1.6, 1.6, {}, function (g, H) { H.cyl(g, .18, .24, 1.8, -.5, 0, -.5, H.L(0x6a4527), 7); H.box(g, 1.5, .1, 1.5, 0, 1.8, 0, H.WD); H.box(g, 1.3, .9, 1.3, 0, 1.9, 0, H.L(0xc8884a)); H.cone(g, 1.1, .6, 0, 2.8, 0, H.L(0x8a3a22), 4).rotation.y = .78; H.box(g, .3, .4, .02, 0, 2.1, .66, H.L(0xbfe8ff)); for (var i = 0; i < 6; i++) H.box(g, .5, .04, .08, .6, i * .3, .4, H.WD); });
  A("serre", "Serre vitrée", "🏡", 100, 2, 1.4, {}, function (g, H) { H.box(g, 2, .15, 1.4, 0, 0, 0, H.ST); H.box(g, 1.9, .9, 1.3, 0, .15, 0, H.GL(0xbfe8ff, .4)); H.cone(g, 1.25, .55, 0, 1.05, 0, H.GL(0xbfe8ff, .45), 4).rotation.y = .78; for (var i = 0; i < 4; i++) H.box(g, .04, .95, .04, -.9 + i * .6, .15, .65, H.L(0xf4f0e8)); dots(H, g, .5, .5, 7, H.L(0x3a9a40), .15); });
  A("abri_jardin", "Abri de jardin", "🛖", 70, 1.6, 1.2, {}, function (g, H) { H.box(g, 1.6, 1.4, 1.2, 0, 0, 0, H.L(0x8a5a3a)); H.box(g, 1.8, .1, 1.4, 0, 1.4, 0, H.L(0x4a3a30)).rotation.x = .1; H.box(g, .5, 1, .04, 0, 0, .62, H.L(0x5a3a22)); H.sph(g, .03, .15, .5, .66, H.L(0xe8b830)); H.box(g, .4, .35, .04, -.55, .75, .62, H.L(0xbfe8ff)); });
  A("composteur", "Composteur", "♻️", 12, .8, .8, {}, function (g, H) { H.box(g, .8, .7, .8, 0, 0, 0, H.L(0x3a5a3a)); H.box(g, .84, .06, .84, 0, .7, 0, H.L(0x2a4a2a)); H.box(g, .3, .2, .02, 0, .15, .41, H.L(0x1a2a1a)); });
  A("tas_bois", "Tas de bûches", "🪵", 10, .9, .5, {}, function (g, H) { for (var r = 0; r < 3; r++) for (var i = 0; i < 4 - r; i++) H.cyl(g, .08, .08, .5, -.3 + i * .2 + r * .1, .08 + r * .15, 0, i % 2 ? H.WD : H.DK, 7).rotation.x = Math.PI / 2; });
  A("tonneau_pluie", "Tonneau récupérateur", "🛢️", 12, .7, .7, {}, function (g, H) { H.cyl(g, .3, .3, .85, 0, 0, 0, H.WD, 10); [.15, .6].forEach(function (y) { H.cyl(g, .32, .32, .05, 0, y, 0, H.L(0x7a7a88), 10); }); H.cyl(g, .27, .27, .02, 0, .85, 0, H.GL(0x3a8ae0, .8), 10); });
  A("mur_pierres", "Muret en pierres", "🧱", 14, 1.6, .4, {}, function (g, H) { for (var r = 0; r < 3; r++) for (var i = 0; i < 4; i++) H.box(g, .38, .2, .36, -.6 + i * .4 + (r % 2) * .2, r * .2, 0, r % 2 ? H.ST : H.L(0x8a8a94)); });
  A("rocher", "Gros rocher", "🪨", 10, .9, .8, {}, function (g, H) { H.ell(g, .45, 1.1, .75, 1, 0, .3, 0, H.ST); H.ell(g, .25, 1, .8, 1, .35, .15, .2, H.L(0x7a7a84)); H.ell(g, .15, 1, .7, 1, -.3, .1, .3, H.L(0x9a9aa4)); });
  A("cairn", "Cairn zen", "🪨", 8, .4, .4, {}, function (g, H) { [[.2, 0], [.15, .22], [.1, .4], [.06, .52]].forEach(function (p) { H.ell(g, p[0], 1.1, .6, 1, 0, p[1] + p[0] * .5, 0, H.ST); }); });
  A("jardin_zen", "Jardin zen", "☯️", 34, 1.6, 1.2, { flat: 1 }, function (g, H) { H.box(g, 1.6, .08, 1.2, 0, 0, 0, H.WD); H.box(g, 1.5, .1, 1.1, 0, 0, 0, H.L(0xe8e0cc)); for (var i = 0; i < 7; i++) H.box(g, 1.4, .02, .03, 0, .1, -.45 + i * .15, H.L(0xc8c0a8)); H.ell(g, .2, 1, .7, 1, .3, .2, 0, H.ST); H.ell(g, .12, 1, .7, 1, -.4, .15, .2, H.ST); });
  A("cadran_solaire", "Cadran solaire", "🕰️", 24, .5, .5, {}, function (g, H) { H.cyl(g, .12, .16, .7, 0, 0, 0, H.ST, 8); H.cyl(g, .28, .28, .05, 0, .7, 0, H.L(0xc8a040), 12); H.box(g, .02, .22, .22, 0, .75, 0, H.L(0x4a3a20)); });
  A("boule_miroir", "Boule miroir", "🔮", 22, .4, .4, {}, function (g, H) { H.cyl(g, .1, .14, .65, 0, 0, 0, H.ST, 8); var b = H.sph(g, .22, 0, .88, 0, H.G(0xcfe8ff)); H.an(g, function (t) { b.rotation.y = t; }); });
  A("totem", "Totem sculpté", "🗿", 44, .5, .5, {}, function (g, H) { var cs = [0xd83a3a, 0x3a8ae0, 0xf2d030, 0x3a9a40]; for (var i = 0; i < 4; i++) { H.box(g, .4, .45, .4, 0, i * .45, 0, H.L(cs[i])); H.box(g, .1, .08, .02, -.09, i * .45 + .25, .21, H.L(0x111111)); H.box(g, .1, .08, .02, .09, i * .45 + .25, .21, H.L(0x111111)); H.box(g, .18, .06, .02, 0, i * .45 + .1, .21, H.L(0xffffff)); } });
  A("moulin_vent", "Moulin à vent déco", "🌬️", 46, .8, .8, {}, function (g, H) { H.cone(g, .35, 1.6, 0, 0, 0, H.L(0xf4efe4), 8); H.cone(g, .38, .35, 0, 1.55, 0, H.L(0xa84a2a), 8); var bl = H.grp(g, 0, 1.3, .3); for (var i = 0; i < 4; i++) { var b = H.box(bl, .15, .9, .03, 0, 0, 0, H.L(0xe8e0d0)); b.position.set(Math.cos(i * 1.5708) * .5, Math.sin(i * 1.5708) * .5, 0); b.rotation.z = i * 1.5708; } H.an(g, function (t) { bl.rotation.z = t * 1.2; }); });
  A("girouette", "Girouette coq", "🐓", 18, .3, .3, {}, function (g, H) { H.cyl(g, .025, .025, 1.7, 0, 0, 0, H.L(0x2a2a30), 4); var cq = H.grp(g, 0, 1.75, 0); H.ell(cq, .12, 1.3, 1, .6, 0, .12, 0, H.L(0xd83a3a)); H.box(cq, .04, .1, .1, .15, .22, 0, H.L(0xd83a3a)); H.box(cq, .6, .02, .02, 0, 0, 0, H.L(0x2a2a30)); H.an(g, function (t) { cq.rotation.y = Math.sin(t * .6) * 1.2; }); });
  A("pot_geant", "Grand pot en terre", "🏺", 12, .6, .6, {}, function (g, H) { H.cyl(g, .3, .2, .55, 0, 0, 0, H.L(0xb4602f), 10); H.cyl(g, .33, .3, .08, 0, .55, 0, H.L(0xc4703f), 10); H.cyl(g, .27, .27, .02, 0, .6, 0, H.L(0x4a3020), 10); });
  A("sac_graines", "Sacs de graines", "🌰", 6, .6, .5, {}, function (g, H) { H.box(g, .35, .45, .22, -.12, 0, 0, H.L(0xd8b878)); H.box(g, .3, .38, .22, .2, 0, .08, H.L(0xe8d098)); H.cone(g, .1, .1, -.12, .45, 0, H.L(0xd8b878), 4); });
  A("mini_phare", "Phare de jardin", "🗼", 50, .6, .6, { lamp: ["#fff0b0", .9, 10, 2.4] }, function (g, H) { H.cone(g, .28, 2, 0, 0, 0, H.L(0xf4f0e8), 8); [.5, 1.1, 1.7].forEach(function (y) { H.cyl(g, .22 - y * .06, .22 - y * .06, .18, 0, y, 0, H.L(0xd83a3a), 8); }); H.cyl(g, .13, .13, .25, 0, 2, 0, H.G(0xfff0b0), 8); H.cone(g, .17, .2, 0, 2.25, 0, H.L(0xd83a3a), 8); });
  A("tente_igloo", "Igloo de neige", "❄️", 40, 1.6, 1.6, {}, function (g, H) { H.ell(g, .8, 1, .7, 1, 0, 0, 0, H.L(0xf4f8ff)); H.box(g, .4, .4, .5, 0, 0, .65, H.L(0xe8f0fa)); H.box(g, .25, .3, .02, 0, .02, .91, H.L(0x2a3a5a)); });

  /* ================= ANIMAUX ================= */
  function AN(id, name, em, price, w, d, o, fn) { it(id, name, em, "animaux", price, w, d, o || {}, fn); }
  function eyes(H, g, y, z, x, c) { [-1, 1].forEach(function (a) { H.sph(g, .02, a * x, y, z, H.L(c || 0x111111)); }); }
  function quad(H, g, s) {
    var L = H.L, bm = L(s.bc), hm = L(s.hc || s.bc), len = s.len || .5, bh = s.bh || .26, bw = s.bw || .24, lh = s.lh || .2, legs = [];
    H.box(g, bw, bh, len, 0, lh, 0, bm);
    if (s.belly) H.box(g, bw * .7, bh * .4, len * .6, 0, lh - .01, 0, L(s.belly));
    var hd = H.grp(g, 0, lh + bh * .9, len / 2); H.box(hd, bw * .85, bw * .85, bw * .9, 0, -.02, .06, hm); if (s.snout) H.box(hd, bw * .5, bw * .4, .1, 0, .0, .22, L(s.snout));
    if (s.nose) H.sph(hd, .02, 0, .05, s.snout ? .28 : .17, L(s.nose));
    eyes(H, hd, bw * .5, s.snout ? .16 : .12, bw * .28);
    if (s.ear === "up") [-1, 1].forEach(function (a) { H.cone(hd, .05, s.earh || .18, a * bw * .3, bw * .8, .02, L(s.ec || s.hc || s.bc), 4); });
    if (s.ear === "long") [-1, 1].forEach(function (a) { H.box(hd, .05, s.earh || .3, .04, a * bw * .25, bw * .8, .0, L(s.ec || s.bc)); });
    if (s.ear === "flop") [-1, 1].forEach(function (a) { H.box(hd, .04, .16, .1, a * bw * .48, bw * .4, .02, L(s.ec || 0x5a3a22)); });
    if (s.horn) [-1, 1].forEach(function (a) { H.cone(hd, .03, .12, a * bw * .3, bw * .8, 0, L(0xf4efe0), 4); });
    var tl = H.grp(g, 0, lh + bh * .8, -len / 2);
    if (s.tail === "puff") H.sph(tl, .07, 0, 0, -.04, L(s.tc || 0xffffff)); else if (s.tail === "long") H.box(tl, .05, .05, .35, 0, 0, -.18, L(s.tc || s.bc)); else if (s.tail === "curl") H.sph(tl, .05, 0, .05, -.04, L(s.bc)); else if (s.tail === "bush") H.ell(tl, .1, .8, .8, 2, 0, 0, -.2, L(s.tc || s.bc)); else if (s.tail === "wag") H.box(tl, .04, .04, .22, 0, 0, -.12, L(s.tc || s.bc));
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (p) { var l = H.grp(g, p[0] * bw * .35, lh, p[1] * len * .36); H.box(l, .07, lh, .07, 0, -lh, 0, L(s.lc || s.bc)); l.position.y = lh; legs.push(l); });
    if (s.spots) for (var i = 0; i < 4; i++) H.box(g, bw + .01, .08 + (i % 2) * .05, .1, 0, lh + .05 + (i % 2) * .08, -len * .3 + i * .17, L(s.spots));
    if (s.wool) { H.ell(g, len * .55, .55, .5, 1, 0, lh + bh * .5, 0, L(s.wool)); }
    H.an(g, function (t) {
      var m = s.move || "idle";
      if (m === "hop") { g.position.y = Math.max(0, Math.sin(t * 3 + (s.ph || 0))) * .12; hd.rotation.x = Math.sin(t * 3) * .1; }
      else if (m === "graze") { hd.rotation.x = .4 + Math.sin(t * 1.2 + (s.ph || 0)) * .35; }
      else { hd.rotation.y = Math.sin(t * .7 + (s.ph || 0)) * .4; tl.rotation.y = Math.sin(t * 5) * (s.tail === "wag" ? .8 : .25); }
      legs.forEach(function (l, i) { l.rotation.x = Math.sin(t * 2 + i * 1.6) * .06; });
    });
  }
  function bird(H, g, s) {
    var L = H.L, bm = L(s.bc), sz = s.sz || 1;
    H.ell(g, .17 * sz, 1, .9, 1.3, 0, .2 * sz + (s.leg || 0), 0, bm);
    var nk = H.grp(g, 0, .3 * sz + (s.leg || 0), .12 * sz); if (s.neck) H.cyl(nk, .04 * sz, .05 * sz, s.neck, 0, 0, 0, L(s.nc || s.bc), 5);
    var hd = H.grp(nk, 0, s.neck || 0, .03); H.sph(hd, .09 * sz, 0, .06 * sz, .02, L(s.hc || s.bc)); H.box(hd, .05 * sz, .03 * sz, .09 * sz, 0, .05 * sz, .12 * sz, L(s.beak || 0xf08a20)); eyes(H, hd, .09 * sz, .09 * sz, .05 * sz);
    if (s.crest) H.cone(hd, .03 * sz, .1 * sz, 0, .13 * sz, 0, L(s.crest), 4);
    if (s.leg) { [-1, 1].forEach(function (a) { H.box(g, .02, s.leg, .02, a * .06, 0, 0, L(s.lc || 0xf08a20)); }); }
    if (s.tailc) { H.box(g, .22 * sz, .24 * sz, .04, 0, .22 * sz + (s.leg || 0), -.2 * sz, L(s.tailc)).rotation.x = -.4; }
    if (s.fan) { for (var i = 0; i < 7; i++) { var f = H.box(g, .05, .5, .02, (i - 3) * .09, .25 + (s.leg || 0), -.22, L(i % 2 ? 0x2a9a8a : 0x3a6ad8)); f.rotation.z = (i - 3) * .22; H.sph(g, .035, (i - 3) * .12, .62 + (s.leg || 0) - Math.abs(i - 3) * .04, -.22, L(0x1a4a8a)); } }
    H.an(g, function (t) { var m = s.move || "peck"; if (m === "peck") { nk.rotation.x = Math.max(0, Math.sin(t * 2.4 + (s.ph || 0))) * .9; } else if (m === "bob") { g.rotation.z = Math.sin(t * 3 + (s.ph || 0)) * .08; hd.rotation.y = Math.sin(t) * .3; } else if (m === "glide") { g.position.y = Math.sin(t * 1.5) * .02; nk.rotation.x = Math.sin(t) * .1; } });
  }
  AN("canard", "Canard colvert", "🦆", 20, .5, .5, {}, function (g, H) { bird(H, g, { bc: 0xf2d030, hc: 0x2a8a50, neck: .08, move: "bob", sz: 1.1 }); });
  AN("canard_famille", "Maman canard et canetons", "🦆", 44, 1, .8, {}, function (g, H) { var m = H.grp(g, -.2, 0, 0); bird(H, m, { bc: 0xc89a5a, hc: 0x2a8a50, neck: .08, move: "bob", sz: 1.1 }); for (var i = 0; i < 3; i++) { var c = H.grp(g, .1 + i * .13, 0, -.1 - i * .12); bird(H, c, { bc: 0xf8e060, sz: .5, move: "bob", ph: i }); } });
  AN("poule", "Poule rousse", "🐔", 22, .5, .5, {}, function (g, H) { bird(H, g, { bc: 0xc0501e, hc: 0xc0501e, crest: 0xe02828, leg: .1, move: "peck", sz: 1, tailc: 0x8a3a14 }); });
  AN("coq", "Coq", "🐓", 28, .5, .5, {}, function (g, H) { bird(H, g, { bc: 0x8a3a1e, hc: 0xf4efe4, crest: 0xe02828, leg: .12, neck: .06, move: "bob", sz: 1.15, tailc: 0x2a8a50 }); });
  AN("poussins", "Poussins", "🐤", 14, .6, .6, {}, function (g, H) { for (var i = 0; i < 3; i++) { var c = H.grp(g, (i - 1) * .18, 0, (i % 2) * .12); bird(H, c, { bc: 0xf8e060, sz: .55, move: "peck", ph: i * 1.3 }); } });
  AN("cygne", "Cygne blanc", "🦢", 46, .6, .8, {}, function (g, H) { bird(H, g, { bc: 0xfaf8f4, neck: .35, sz: 1.3, beak: 0xf08a20, move: "glide" }); });
  AN("oie", "Oie", "🪿", 26, .6, .6, {}, function (g, H) { bird(H, g, { bc: 0xe8e4dc, neck: .22, leg: .05, sz: 1.2, move: "bob" }); });
  AN("flamant", "Flamant rose", "🦩", 52, .5, .5, {}, function (g, H) { bird(H, g, { bc: 0xf890a8, neck: .4, leg: .5, lc: 0xe86a88, sz: 1.2, beak: 0x2a2a2a, move: "glide" }); });
  AN("paon", "Paon", "🦚", 64, .8, .9, {}, function (g, H) { bird(H, g, { bc: 0x2a6ac8, hc: 0x1a4aa8, neck: .2, leg: .12, sz: 1.2, fan: 1, crest: 0x3ab8c8, move: "bob" }); });
  AN("pigeon", "Pigeon", "🕊️", 8, .3, .3, {}, function (g, H) { bird(H, g, { bc: 0x9a9aa8, hc: 0x7a7a98, leg: .06, sz: .7, move: "peck", beak: 0x5a5a5a }); });
  AN("perroquet", "Perroquet sur perchoir", "🦜", 40, .5, .5, {}, function (g, H) { H.cyl(g, .025, .025, 1, 0, 0, 0, H.WD, 4); H.cyl(g, .12, .14, .04, 0, 0, 0, H.WD, 6); H.box(g, .3, .03, .03, 0, 1, 0, H.WD); var b = H.grp(g, 0, 1.03, 0); bird(H, b, { bc: 0xe02828, hc: 0xe02828, sz: .9, tailc: 0x3a8ae0, beak: 0xf2e040, move: "bob" }); });
  AN("lapin_blanc", "Lapin blanc", "🐇", 24, .5, .5, {}, function (g, H) { quad(H, g, { bc: 0xf8f6f0, len: .38, bh: .22, bw: .2, lh: .08, ear: "long", earh: .3, tail: "puff", move: "hop", nose: 0xf090a0 }); });
  AN("lapin_gris", "Lapin gris", "🐰", 24, .5, .5, {}, function (g, H) { quad(H, g, { bc: 0x9a9088, len: .38, bh: .22, bw: .2, lh: .08, ear: "long", earh: .3, tail: "puff", move: "hop", ph: 1.5, nose: 0xf090a0 }); });
  AN("chat_roux", "Chat roux", "🐈", 30, .5, .7, {}, function (g, H) { quad(H, g, { bc: 0xe8892c, len: .5, bh: .2, bw: .17, lh: .16, ear: "up", tail: "long", tc: 0xe8892c, belly: 0xf8e0b0, nose: 0xf090a0 }); });
  AN("chat_noir", "Chat noir", "🐈‍⬛", 30, .5, .7, {}, function (g, H) { quad(H, g, { bc: 0x1c1c24, len: .5, bh: .2, bw: .17, lh: .16, ear: "up", tail: "long", ph: 2, nose: 0xf090a0 }); });
  AN("chat_gris", "Chat tigré", "🐱", 30, .5, .7, {}, function (g, H) { quad(H, g, { bc: 0x8a8a98, len: .5, bh: .2, bw: .17, lh: .16, ear: "up", tail: "long", spots: 0x5a5a68, ph: 1, nose: 0xf090a0 }); });
  AN("chien_dore", "Labrador", "🐕", 44, .5, .9, {}, function (g, H) { quad(H, g, { bc: 0xe8c068, len: .75, bh: .3, bw: .26, lh: .26, ear: "flop", ec: 0xc89a48, tail: "wag", snout: 0xe8c068, nose: 0x111111 }); });
  AN("chien_noir", "Berger noir", "🐕‍🦺", 44, .5, .9, {}, function (g, H) { quad(H, g, { bc: 0x2a2a32, hc: 0x2a2a32, len: .8, bh: .3, bw: .26, lh: .28, ear: "up", tail: "wag", snout: 0x5a4a3a, nose: 0x111111, belly: 0x8a6a3a }); });
  AN("chiot", "Chiot", "🐶", 34, .4, .5, {}, function (g, H) { quad(H, g, { bc: 0xf4e0b8, len: .4, bh: .2, bw: .2, lh: .12, ear: "flop", tail: "wag", snout: 0xf4e0b8, nose: 0x111111, spots: 0x8a5a2a }); });
  AN("mouton", "Mouton", "🐑", 36, .7, .9, {}, function (g, H) { quad(H, g, { bc: 0xf4f0e8, hc: 0x2a2a2a, len: .6, bh: .28, bw: .3, lh: .24, ear: "flop", ec: 0x2a2a2a, lc: 0x2a2a2a, wool: 0xf8f6f0, move: "graze" }); });
  AN("agneau", "Agneau", "🐑", 26, .5, .6, {}, function (g, H) { quad(H, g, { bc: 0xf8f6f0, hc: 0xe8e0d8, len: .38, bh: .2, bw: .2, lh: .16, ear: "flop", ec: 0xe8e0d8, wool: 0xfffffa, move: "hop", ph: 1 }); });
  AN("chevre", "Chèvre", "🐐", 40, .6, .9, {}, function (g, H) { quad(H, g, { bc: 0xe8e0d0, len: .65, bh: .28, bw: .22, lh: .3, ear: "flop", horn: 1, ec: 0xc8c0b0, tail: "puff", tc: 0xe8e0d0, move: "graze" }); });
  AN("vache", "Vache", "🐄", 66, .9, 1.5, {}, function (g, H) { quad(H, g, { bc: 0xf8f6f0, hc: 0xf8f6f0, len: 1.2, bh: .5, bw: .5, lh: .4, ear: "flop", ec: 0x2a2a2a, horn: 1, tail: "long", spots: 0x2a2a2a, snout: 0xf0a0a8, nose: 0x6a4a4a, move: "graze" }); });
  AN("cochon", "Cochon rose", "🐖", 46, .6, 1, {}, function (g, H) { quad(H, g, { bc: 0xf8a8b8, len: .75, bh: .36, bw: .36, lh: .18, ear: "flop", ec: 0xe888a0, tail: "curl", snout: 0xf090a8, nose: 0x8a4a5a, ph: .5 }); });
  AN("poney", "Poney", "🐴", 90, .7, 1.3, {}, function (g, H) { quad(H, g, { bc: 0x8a5a2e, len: 1, bh: .42, bw: .3, lh: .46, ear: "up", tail: "bush", tc: 0x2a1a0e, snout: 0x7a4a24, nose: 0x111111, move: "graze" }); });
  AN("ane", "Âne", "🫏", 60, .7, 1.2, {}, function (g, H) { quad(H, g, { bc: 0x8a8a92, len: .9, bh: .38, bw: .28, lh: .4, ear: "long", earh: .35, tail: "long", snout: 0xe8e0d0, nose: 0x111111, belly: 0xe8e0d0, move: "graze" }); });
  AN("renard", "Renard roux", "🦊", 52, .5, .8, {}, function (g, H) { quad(H, g, { bc: 0xe0702a, len: .55, bh: .2, bw: .17, lh: .18, ear: "up", ec: 0x2a1a1a, tail: "bush", tc: 0xf0803a, snout: 0xf4e8d8, nose: 0x111111, belly: 0xf4e8d8 }); });
  AN("ecureuil", "Écureuil", "🐿️", 22, .4, .4, {}, function (g, H) { quad(H, g, { bc: 0xb06a2a, len: .25, bh: .16, bw: .13, lh: .1, ear: "up", earh: .08, tail: "bush", tc: 0xc07a3a, belly: 0xf0e0c8, move: "hop", ph: 2 }); });
  AN("herisson", "Hérisson", "🦔", 20, .4, .4, {}, function (g, H) { quad(H, g, { bc: 0x6a4a2a, hc: 0xd8b888, len: .3, bh: .14, bw: .16, lh: .05, snout: 0xd8b888, nose: 0x111111 }); for (var i = 0; i < 12; i++) H.cone(g, .03, .1, Math.cos(i * 2.2) * .07, .15 + (i % 3) * .03, -.08 + Math.sin(i * 2.2) * .1, H.L(0x3a2a1a), 3).rotation.x = -.5; });
  AN("grenouille", "Grenouille", "🐸", 12, .3, .3, {}, function (g, H) { H.ell(g, .1, 1, .7, 1.2, 0, .1, 0, H.L(0x3aa84a)); [-1, 1].forEach(function (a) { H.sph(g, .035, a * .05, .2, .06, H.L(0xf4f4f4)); H.sph(g, .015, a * .05, .21, .09, H.L(0x111111)); H.box(g, .04, .03, .14, a * .09, 0, -.04, H.L(0x2a8a38)); }); H.an(g, function (t) { g.position.y = Math.max(0, Math.sin(t * 2.3)) * .1; }); });
  AN("tortue", "Tortue", "🐢", 26, .5, .6, {}, function (g, H) { H.ell(g, .2, 1.1, .6, 1.3, 0, .1, 0, H.L(0x5a7a38)); H.ell(g, .13, 1.1, .5, 1.3, 0, .17, 0, H.L(0x7a9a48)); H.sph(g, .06, 0, .09, .26, H.L(0x9ab868)); H.four(function (a, b) { H.box(g, .06, .05, .08, a * .15, 0, b * .13, H.L(0x9ab868)); }); H.an(g, function (t) { g.position.z = Math.sin(t * .2) * .1; }); });
  AN("papillons", "Papillons", "🦋", 14, .6, .6, { small: 0 }, function (g, H) { var bs = []; for (var i = 0; i < 3; i++) { var b = H.grp(g, 0, .6 + i * .15, 0), c = [0xf08a20, 0x3a8ae0, 0xe85aa8][i]; var w1 = H.box(b, .12, .01, .1, -.06, 0, 0, H.L(c)), w2 = H.box(b, .12, .01, .1, .06, 0, 0, H.L(c)); H.box(b, .02, .02, .1, 0, 0, 0, H.L(0x2a1a1a)); bs.push([b, w1, w2]); } H.an(g, function (t) { bs.forEach(function (q, i) { var a = t * (.6 + i * .2) + i * 2; q[0].position.set(Math.cos(a) * (.25 + i * .08), .6 + i * .15 + Math.sin(t * 2 + i) * .08, Math.sin(a) * (.25 + i * .08)); q[0].rotation.y = -a; var f = Math.sin(t * 18 + i) * .7; q[1].rotation.z = f; q[2].rotation.z = -f; }); }); });
  AN("libellule", "Libellule", "🪰", 14, .4, .4, {}, function (g, H) { var b = H.grp(g, 0, .7, 0); H.box(b, .02, .02, .22, 0, 0, 0, H.L(0x2ab8c8)); H.sph(b, .025, 0, 0, .12, H.L(0x2ab8c8)); var w = [H.box(b, .2, .005, .05, -.1, .02, .03, H.GL(0xdff4ff, .7)), H.box(b, .2, .005, .05, .1, .02, .03, H.GL(0xdff4ff, .7))]; H.an(g, function (t) { b.position.set(Math.cos(t * .8) * .3, .7 + Math.sin(t * 1.7) * .1, Math.sin(t * .8) * .3); b.rotation.y = -t * .8 + 1.57; w[0].rotation.z = Math.sin(t * 40) * .3; w[1].rotation.z = -Math.sin(t * 40) * .3; }); });
  AN("ruche", "Ruche et abeilles", "🐝", 36, .7, .7, {}, function (g, H) { H.box(g, .6, .1, .6, 0, .3, 0, H.WD); [0, 1, 2].forEach(function (i) { H.box(g, .5, .22, .5, 0, .4 + i * .22, 0, i % 2 ? H.L(0xf2d040) : H.L(0xe8c030)); }); H.box(g, .56, .06, .56, 0, 1.06, 0, H.WD); H.four(function (a, b) { H.box(g, .05, .3, .05, a * .25, 0, b * .25, H.WD); }); var bs = []; for (var i = 0; i < 4; i++) bs.push(H.sph(g, .025, 0, .9, 0, H.L(0xf2c820))); H.an(g, function (t) { bs.forEach(function (m, i) { m.position.set(Math.cos(t * 2 + i * 1.6) * (.4 + i * .08), .8 + Math.sin(t * 3 + i) * .15, Math.sin(t * 2 + i * 1.6) * (.4 + i * .08)); }); }); });
  AN("coccinelle", "Coccinelle géante", "🐞", 12, .3, .3, {}, function (g, H) { H.ell(g, .13, 1.1, .7, 1.2, 0, .1, 0, H.L(0xe02020)); for (var i = 0; i < 5; i++) H.sph(g, .02, Math.cos(i * 1.7) * .07, .17, Math.sin(i * 1.7) * .08, H.L(0x111111)); H.sph(g, .05, 0, .09, .14, H.L(0x111111)); H.an(g, function (t) { g.rotation.y = Math.sin(t * .5) * .6; }); });
  AN("escargot", "Escargot", "🐌", 8, .3, .3, {}, function (g, H) { H.box(g, .06, .05, .22, 0, 0, 0, H.L(0xc8b898)); H.sph(g, .09, 0, .12, -.04, H.L(0xa86a3a)); H.sph(g, .05, 0, .13, -.04, H.L(0xc8884a)); H.box(g, .01, .06, .01, -.015, .05, .12, H.L(0xc8b898)); H.box(g, .01, .06, .01, .015, .05, .12, H.L(0xc8b898)); H.an(g, function (t) { g.position.z = Math.sin(t * .3) * .12; }); });
  AN("koi", "Carpe koï", "🐟", 18, .5, .5, { flat: 1 }, function (g, H) { H.cyl(g, .28, .28, .06, 0, 0, 0, H.GL(0x3a98e0, .85), 12); var f = H.grp(g, 0, .06, 0); H.ell(f, .06, 1, .6, 2, 0, 0, 0, H.L(0xf4f0e8)); H.box(f, .02, .05, .06, 0, 0, -.12, H.L(0xe86a28)); H.sph(f, .025, 0, .02, .06, H.L(0xe03a20)); H.an(g, function (t) { f.position.set(Math.cos(t * .9) * .15, .06, Math.sin(t * .9) * .15); f.rotation.y = -t * .9; }); });
  AN("licorne", "Licorne", "🦄", 150, .7, 1.2, {}, function (g, H) { quad(H, g, { bc: 0xfaf6ff, len: .95, bh: .4, bw: .28, lh: .44, ear: "up", tail: "bush", tc: 0xe870c8, snout: 0xf4eefa, nose: 0xf090c0, move: "graze" }); var hd = g.children[g.children.length - 1]; H.cone(g, .03, .3, 0, .95, .62, H.G(0xffe070), 5).rotation.x = .4; H.box(g, .06, .3, .18, 0, .85, .15, H.L(0xe870c8)); });
  AN("dragonnet", "Bébé dragon", "🐉", 160, .6, .8, { lamp: ["#ff7a30", .6, 6, .5] }, function (g, H) { quad(H, g, { bc: 0x3aa860, len: .5, bh: .3, bw: .26, lh: .14, ear: "up", earh: .12, ec: 0xd8c050, tail: "long", belly: 0xe8d890, snout: 0x3aa860 }); [-1, 1].forEach(function (a) { H.box(g, .02, .25, .25, a * .15, .5, -.05, H.L(0x2a8848)).rotation.z = a * .6; }); var f = H.cone(g, .04, .14, 0, .32, .5, H.G(0xff8a30), 4); f.rotation.x = 1.57; H.an(g, function (t) { f.scale.y = 1 + Math.sin(t * 10) * .3; }); });
  AN("zglebeulp", "Petit zglebeulp", "👾", 120, .5, .5, {}, function (g, H) { var b = H.sph(g, .2, 0, .3, 0, H.L(0x9a6ad8)); b.scale.y = 1.2; H.sph(g, .06, -.07, .38, .17, H.L(0xffffff)); H.sph(g, .06, .07, .38, .17, H.L(0xffffff)); H.sph(g, .028, -.07, .38, .22, H.L(0x111111)); H.sph(g, .028, .07, .38, .22, H.L(0x111111)); [-1, 1].forEach(function (a) { H.cyl(g, .01, .01, .2, a * .1, .5, 0, H.L(0x7a4ab8), 3); H.sph(g, .035, a * .1, .72, 0, H.G(0xff7ae0)); }); H.an(g, function (t) { g.position.y = Math.abs(Math.sin(t * 2.4)) * .08; }); });


  /* ================= CONSTRUCTION (murets, cloisons, portes, escaliers) ================= */
  function K(id, name, em, price, w, d, o, fn) { it(id, name, em, "construction", price, w, d, o, fn); }
  function wallBlock(H, g, w, h, d, m, cap) { H.box(g, w, h, d, 0, 0, 0, m); if (cap) H.box(g, w + .06, .06, d + .06, 0, h, 0, cap); }
  K("muret_pierre", "Muret de pierre", "🧱", 12, 1.6, .35, {}, function (g, H) { for (var r = 0; r < 3; r++) for (var i = 0; i < 4; i++) H.box(g, .39, .2, .33, -.6 + i * .4 + (r % 2) * .2, r * .2, 0, r % 2 ? H.ST : H.L(0x8a8a94)); H.box(g, 1.64, .06, .39, 0, .6, 0, H.L(0xa8a8b2)); });
  K("muret_brique", "Muret de brique", "🧱", 14, 1.6, .35, {}, function (g, H) { for (var r = 0; r < 4; r++) for (var i = 0; i < 5; i++) H.box(g, .31, .15, .33, -.64 + i * .32 + (r % 2) * .16, r * .15, 0, H.L((r + i) % 3 ? 0xa8482e : 0x8f3a24)); H.box(g, 1.64, .06, .39, 0, .6, 0, H.L(0xd8c8b0)); });
  K("muret_blanc", "Muret blanc crépi", "⬜", 14, 1.6, .3, {}, function (g, H) { wallBlock(H, g, 1.6, .8, .26, H.L(0xf4efe4), H.L(0xc8604a)); });
  K("muret_haut", "Haut mur de pierre", "🏰", 24, 1.6, .4, {}, function (g, H) { for (var r = 0; r < 7; r++) for (var i = 0; i < 4; i++) H.box(g, .39, .2, .38, -.6 + i * .4 + (r % 2) * .2, r * .2, 0, (r + i) % 2 ? H.ST : H.L(0x7a7a86)); H.box(g, 1.64, .08, .44, 0, 1.4, 0, H.L(0x9a9aa6)); });
  K("muret_long", "Long muret (3,2 m)", "🧱", 22, 3.2, .35, {}, function (g, H) { for (var r = 0; r < 3; r++) for (var i = 0; i < 8; i++) H.box(g, .39, .2, .33, -1.4 + i * .4 + (r % 2) * .2, r * .2, 0, r % 2 ? H.ST : H.L(0x8a8a94)); H.box(g, 3.24, .06, .39, 0, .6, 0, H.L(0xa8a8b2)); });
  K("pilier_pierre", "Pilier de portail", "🗿", 10, .5, .5, {}, function (g, H) { H.box(g, .42, 1.5, .42, 0, 0, 0, H.ST); H.box(g, .52, .1, .52, 0, 1.5, 0, H.L(0xa8a8b2)); H.sph(g, .15, 0, 1.75, 0, H.L(0xa8a8b2)); });
  K("grille_fer", "Grille en fer forgé", "🚧", 18, 1.6, .12, {}, function (g, H) { var m = H.L(0x1c1c28); H.box(g, 1.6, .06, .08, 0, .1, 0, m); H.box(g, 1.6, .06, .08, 0, 1.0, 0, m); for (var i = 0; i < 12; i++) { H.box(g, .04, 1.1, .04, -.73 + i * .133, 0, 0, m); H.cone(g, .035, .1, -.73 + i * .133, 1.1, 0, m, 4); } });
  K("cloture_bois", "Clôture en bois", "🪵", 8, 1.6, .12, {}, function (g, H) { for (var i = 0; i < 9; i++) H.box(g, .12, .8 + (i % 2) * .05, .05, -.7 + i * .175, 0, 0, H.WD); H.box(g, 1.6, .06, .06, 0, .2, .04, H.DK); H.box(g, 1.6, .06, .06, 0, .55, .04, H.DK); });
  K("cloison_2m", "Cloison 2 m", "🧱", 8, 2, .16, { indoor: 1 }, function (g, H) { H.box(g, 2, 2.6, .12, 0, 0, 0, H.L(0xe8dcb8)); H.box(g, 2.02, .12, .16, 0, 0, 0, H.WD); H.box(g, 2.02, .08, .16, 0, 2.6, 0, H.WD); });
  K("cloison_4m", "Cloison 4 m", "🧱", 14, 4, .16, { indoor: 1 }, function (g, H) { H.box(g, 4, 2.6, .12, 0, 0, 0, H.L(0xe8dcb8)); H.box(g, 4.02, .12, .16, 0, 0, 0, H.WD); H.box(g, 4.02, .08, .16, 0, 2.6, 0, H.WD); });
  K("cloison_bois", "Cloison en lambris", "🪵", 12, 2, .16, { indoor: 1 }, function (g, H) { H.box(g, 2, 2.6, .12, 0, 0, 0, H.L(0x8a5a32)); for (var i = 0; i < 9; i++) H.box(g, .02, 2.5, .13, -.9 + i * .225, .05, 0, H.L(0x5a3a22)); H.box(g, 2.02, .08, .16, 0, 2.6, 0, H.DK); });
  K("cloison_vitree", "Cloison vitrée", "🪟", 18, 2, .16, { indoor: 1 }, function (g, H) { H.box(g, 1.9, 2.4, .05, 0, .1, 0, H.GL(0xbfe8ff, .4)); H.box(g, 2, .1, .12, 0, 0, 0, H.WD); H.box(g, 2, .1, .12, 0, 2.5, 0, H.WD); [-1, 1].forEach(function (a) { H.box(g, .08, 2.6, .12, a * .96, 0, 0, H.WD); }); H.box(g, .05, 2.4, .08, 0, .1, 0, H.WD); });
  K("claustra", "Claustra ajouré", "🎍", 16, 2, .16, { indoor: 1 }, function (g, H) { for (var i = 0; i < 9; i++) H.box(g, .06, 2.4, .1, -.9 + i * .225, .1, 0, H.WD); H.box(g, 2, .1, .12, 0, 0, 0, H.DK); H.box(g, 2, .1, .12, 0, 2.5, 0, H.DK); });
  K("cloison_briques", "Cloison de briques", "🧱", 16, 2, .2, { indoor: 1 }, function (g, H) { for (var r = 0; r < 13; r++) for (var i = 0; i < 6; i++) H.box(g, .33, .2, .16, -.83 + i * .333 + (r % 2) * .16, r * .2, 0, H.L((r + i) % 3 ? 0xa8482e : 0x8f3a24)); });
  function door(H, g, w, leafCol, glass, dbl) {
    var fm = H.L(0xf4efe4), n = dbl ? 2 : 1, i;
    H.box(g, .1, 2.2, .18, -w / 2 + .05, 0, 0, fm); H.box(g, .1, 2.2, .18, w / 2 - .05, 0, 0, fm); H.box(g, w, .1, .18, 0, 2.1, 0, fm);
    var leaves = [];
    for (i = 0; i < n; i++) {
      var lw = (w - .2) / n, side = dbl ? (i ? 1 : -1) : -1, piv = H.grp(g, side * (w / 2 - .1) * (dbl ? 1 : 1), 0, 0); if (!dbl) piv.position.x = -w / 2 + .1;
      var lf = H.box(piv, lw, 2.0, .06, side > 0 && dbl ? -lw / 2 : lw / 2, .02, 0, H.L(leafCol)); if (glass) H.box(piv, lw * .6, 1.0, .07, side > 0 && dbl ? -lw / 2 : lw / 2, .8, 0, H.GL(0xbfe8ff, .5));
      H.sph(piv, .04, side > 0 && dbl ? -lw + .12 : lw - .12, 1.0, .06, H.L(0xe8b830)); leaves.push([piv, side > 0 && dbl ? -1 : 1]);
    }
    H.an(g, function () { var t = g.userData.open ? 1.5 : 0; leaves.forEach(function (q) { q[0].rotation.y += (q[1] * t - q[0].rotation.y) * .15; }); });
  }
  K("porte_bois", "Porte en bois", "🚪", 14, 1, .2, { both: 1, door: 1 }, function (g, H) { door(H, g, 1, 0x7a4a2a, false, false); });
  K("porte_blanche", "Porte blanche", "🚪", 14, 1, .2, { both: 1, door: 1 }, function (g, H) { door(H, g, 1, 0xf4efe4, false, false); });
  K("porte_vitree", "Porte vitrée", "🚪", 20, 1, .2, { both: 1, door: 1 }, function (g, H) { door(H, g, 1, 0x3a5a8a, true, false); });
  K("porte_double", "Porte double", "🚪", 28, 2, .2, { both: 1, door: 1 }, function (g, H) { door(H, g, 2, 0x6a3a22, false, true); });
  K("portail_fer", "Portail de jardin", "⛩️", 30, 2, .2, { door: 1 }, function (g, H) { door(H, g, 2, 0x1c1c28, false, true); H.cone(g, .05, .14, -.95, 2.2, 0, H.L(0x1c1c28), 4); H.cone(g, .05, .14, .95, 2.2, 0, H.L(0x1c1c28), 4); });
  K("escalier_court", "Perron (3 marches)", "🪜", 14, 1.2, 1.2, { both: 1, ramp: .45 }, function (g, H) { for (var i = 0; i < 3; i++) H.box(g, 1.2, .15 * (i + 1), .4, 0, 0, .4 - i * .4, i % 2 ? H.ST : H.L(0x8a8a94)); });
  K("escalier_jardin", "Escalier de pierre", "🪜", 26, 1.2, 2.4, { both: 1, ramp: .9 }, function (g, H) { for (var i = 0; i < 6; i++) H.box(g, 1.2, .15 * (i + 1), .4, 0, 0, 1 - i * .4, i % 2 ? H.ST : H.L(0x8a8a94)); [-1, 1].forEach(function (a) { H.box(g, .08, .3, 2.4, a * .6, 0, 0, H.L(0x7a7a86)); }); });
  K("escalier_bois", "Escalier en bois", "🪜", 22, 1.1, 2.4, { both: 1, ramp: .9 }, function (g, H) { for (var i = 0; i < 6; i++) H.box(g, 1.1, .15 * (i + 1), .4, 0, 0, 1 - i * .4, i % 2 ? H.WD : H.DK); [-1, 1].forEach(function (a) { H.box(g, .05, .9, .05, a * .55, 0, 1.0, H.DK); H.box(g, .05, .05, 2.4, a * .55, .9, 0, H.DK); }); });
  K("plateforme_bois", "Plateforme en bois", "🟫", 20, 2, 2, { both: 1, plat: .45 }, function (g, H) { H.box(g, 2, .45, 2, 0, 0, 0, H.WD); H.box(g, 2.04, .05, 2.04, 0, .45, 0, H.DK); });
  K("terrasse_haute", "Terrasse surélevée", "🏞️", 40, 3, 3, { both: 1, plat: .9 }, function (g, H) { H.box(g, 3, .9, 3, 0, 0, 0, H.ST); H.box(g, 3.06, .06, 3.06, 0, .9, 0, H.L(0xa8a8b2)); });


  /* ================= COQUE DE LA MAISON : jardin extensible, murs exterieurs, toit, etage, escalier, porte, lumiere ================= */
  var F2 = 3.5;
  function stairCfg(s) {
    s = s || {}; var t = s.t === "l" ? "l" : "s", side = Math.max(0, Math.min(3, s.side | 0)), lim = t === "s" ? 5 - 2.55 : 5 - .8, c = isFinite(s.c) ? +s.c : (t === "s" ? -.1 : 0);
    return { t: t, side: side, flip: s.flip ? 1 : 0, c: Math.max(-lim, Math.min(lim, Math.round(c * 2) / 2 === c ? c : Math.round(c * 4) / 4)) };
  }
  function size(ext) { ext = Math.max(0, Math.min(5, ext | 0)); return { hw: 8 + 2 * ext, d: 12 + 4 * ext }; }
  function sm(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  var FORCE = null;
  function dayInfo() {
    var q = ""; try { q = location.search; } catch (e) {}
    var d = new Date(), h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
    var f = sm(7.5, 8.5, h) * (1 - sm(18.5, 19.5, h));
    if (/nuit=1/.test(q)) { f = 0; h = 0; } else if (/jour=1/.test(q)) { f = 1; h = 12; }
    if (FORCE !== null) { f = FORCE; h = FORCE ? 12 : 0; }
    return { f: f, h: h };
  }
  function shell(c, root, o) {
    var T = c.T, R = o.R, WH = o.WH, S = size(o.ext), f2 = !!o.floor2, Ht = f2 ? F2 + WH : WH, wallM = o.wallM, box = c.box, cyl = c.cyl, sph = c.sph, ps1 = c.ps1, rnd = c.rnd;
    var sh = { size: S, F2: F2, floor2: f2, R: R, WH: WH, Ht: Ht, windows: [] }, ext = new T.Group(); root.add(ext); sh.ext = ext;
    var lam = function (col) { return ps1(new T.MeshLambertMaterial({ color: col })); };
    var extM = ps1(new T.MeshLambertMaterial({ map: c.mkTex(32, function (g, s) { g.fillStyle = "#e6d8b2"; g.fillRect(0, 0, s, s); for (var i = 0; i < 90; i++) { g.fillStyle = i % 2 ? "rgba(120,90,50,.18)" : "rgba(255,255,255,.22)"; g.fillRect(Math.floor(Math.random() * s), Math.floor(Math.random() * s), 2, 1); } g.fillStyle = "rgba(90,60,40,.35)"; g.fillRect(0, s - 4, s, 4); }, 6, 3) }));
    function plane(w, h, cx, cy, cz, ry, m) { var ge = new T.PlaneGeometry(w, h), uv = ge.attributes.uv; for (var q = 0; q < uv.count; q++) { uv.setX(q, uv.getX(q) * w / (2 * R)); uv.setY(q, uv.getY(q) * h / WH); } var mm = new T.Mesh(ge, m || extM); mm.position.set(cx, cy, cz); mm.rotation.y = ry; ext.add(mm); return mm; }
    /* murs exterieurs (face dehors) */
    plane(2 * R, Ht, 0, Ht / 2, -R - .02, Math.PI); plane(2 * R, Ht, -R - .02, Ht / 2, 0, -Math.PI / 2); plane(2 * R, Ht, R + .02, Ht / 2, 0, Math.PI / 2);
    plane(R - 3.1, WH, (-R - 3.1) / 2, WH / 2, R + .02, 0); plane(R + 1.9, WH, (R - 1.9) / 2, WH / 2, R + .02, 0); plane(1.2, WH - 2.15, -2.5, 2.15 + (WH - 2.15) / 2, R + .02, 0);
    if (f2) plane(2 * R, Ht - WH, 0, WH + (Ht - WH) / 2, R + .02, 0);
    var glass = c.G(o.night ? 0x20305a : 0xbfe8ff), trim = c.L(0xf4efe4);
    function xwin(x, y, z, ry) { var g = new T.Group(); box(g, 1.7, 1.4, .08, 0, -.7, 0, trim); box(g, 1.5, 1.2, .1, 0, -.6, 0, glass); box(g, .05, 1.2, .12, 0, -.6, 0, trim); g.position.set(x, y, z); g.rotation.y = ry; ext.add(g);
      /* chaque fenetre est une source de lumiere : position du centre de la vitre + etage */ sh.windows.push({ x: x, y: y - .7, z: z, l: (y - .7) > F2 * .6 ? 1 : 0 }); }
    xwin(2, 1.9, -R - .05, Math.PI); xwin(-R - .05, 1.9, 1, -Math.PI / 2); xwin(R + .05, 1.9, -1.5, Math.PI / 2); xwin(5.5 - R, 1.9, R + .05, 0);
    box(ext, 2 * R + .3, .25, .1, 0, 0, -R - .1, c.ST); box(ext, .1, .25, 2 * R + .1, -R - .1, 0, 0, c.ST); box(ext, .1, .25, 2 * R + .1, R + .1, 0, 0, c.ST); box(ext, R - 2.9, .25, .1, (-R - 3.1) / 2, 0, R + .1, c.ST); box(ext, R + 1.7, .25, .1, (R - 1.9) / 2, 0, R + .1, c.ST);
    /* toit (masque en mode edition) : 4 pans avec tuiles, debord, sous-face (visible sous tous les angles) */
    var roof = new T.Group(), S0 = R + .7, RH = 2.8, rpos = [], ruv = [], k4, tileTex = c.mkTex(32, function (g, s) { g.fillStyle = "#a8442e"; g.fillRect(0, 0, s, s); for (var y = 0; y < s; y += 8) { g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(0, y, s, 1); for (var x = (y / 8 % 2) * 8; x < s; x += 16) g.fillRect(x, y, 1, 8); } for (var q = 0; q < 70; q++) { g.fillStyle = q % 2 ? "rgba(255,200,160,.18)" : "rgba(60,10,0,.2)"; g.fillRect(Math.floor(Math.random() * s), Math.floor(Math.random() * s), 2, 1); } }, 5, 3);
    var cs4 = [[-S0, -S0], [S0, -S0], [S0, S0], [-S0, S0]];
    for (k4 = 0; k4 < 4; k4++) {
      var pa = cs4[k4], pb = cs4[(k4 + 1) % 4], mx = (pa[0] + pb[0]) / 2, mz = (pa[1] + pb[1]) / 2, ex = pb[0] - pa[0], ez = pb[1] - pa[1], ax = -pa[0], az = -pa[1];
      var X = [ex, 0, ez], Y = [ax, RH, az], n = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
      if (n[0] * mx + n[2] * mz < 0) { var tmp2 = pa; pa = pb; pb = tmp2; }
      rpos.push(pa[0], 0, pa[1], pb[0], 0, pb[1], 0, RH, 0); ruv.push(0, 0, 1, 0, .5, 1);
    }
    var rg = new T.BufferGeometry(); rg.setAttribute("position", new T.Float32BufferAttribute(rpos, 3)); rg.setAttribute("uv", new T.Float32BufferAttribute(ruv, 2)); rg.computeVertexNormals();
    var rmat = ps1(new T.MeshLambertMaterial({ map: tileTex, side: T.DoubleSide })), rmesh = new T.Mesh(rg, rmat); rmesh.position.y = Ht + .02; roof.add(rmesh);
    var soff = new T.Mesh(new T.PlaneGeometry(2 * S0, 2 * S0), lam(0x6a4a2e)); soff.rotation.x = Math.PI / 2; soff.position.y = Ht + .03; roof.add(soff);
    [[0, -S0, 2 * S0, .12, .12], [0, S0, 2 * S0, .12, .12]].forEach(function (b) { box(roof, b[2], b[3], b[4], b[0], Ht - .02, b[1], lam(0xe8dcc0)); });
    [[-S0, 0], [S0, 0]].forEach(function (b) { box(roof, .12, .12, 2 * S0, b[0], Ht - .02, b[1], lam(0xe8dcc0)); });
    var chim = new T.Mesh(new T.BoxGeometry(.7, 2.2, .7), c.ST); chim.position.set(R * .45, Ht + 1.5, -R * .3); roof.add(chim); var chc = new T.Mesh(new T.BoxGeometry(.85, .12, .85), lam(0x7a7a86)); chc.position.set(R * .45, Ht + 2.65, -R * .3); roof.add(chc); root.add(roof); sh.roof = roof;

    /* porte d'entree (x = -2.5) : charniere a gauche */
    var door = new T.Group(); door.position.set(-3.1, 0, R - .05); var leaf = new T.Group(); door.add(leaf);
    box(leaf, 1.2, 2.1, .05, .6, 0, 0, c.DK); sph(leaf, .05, 1.0, 1.0, .05, c.G(0xffd34d)); sph(leaf, .05, 1.0, 1.0, -.05, c.G(0xffd34d)); root.add(door);
    sh.door = { open: true, ang: 1.5, toggle: function () { sh.door.open = !sh.door.open; return sh.door.open; }, pos: { x: -2.5, z: R + .2 } }; leaf.rotation.y = 1.5;
    /* etage + escalier / echelle (configurable : mur, sens, position) */
    var SC = stairCfg(o.stair), HOLE = null, slabG = null, stairG = new T.Group();
    root.add(stairG); sh.stairG = stairG; sh.hole = null; sh.ladder = null; sh.stair = SC; sh.hasCeil = !f2;
    var fm = null, stM = null, slabMat = null;
    function dirV(cf) { return cf.side < 2 ? (cf.flip ? [0, 1] : [0, -1]) : (cf.flip ? [-1, 0] : [1, 0]); }
    function wallP(cf) { return cf.side === 0 ? [-R, cf.c] : cf.side === 1 ? [R, cf.c] : cf.side === 2 ? [cf.c, -R] : [cf.c, R]; }
    function inwV(cf) { return cf.side === 0 ? [1, 0] : cf.side === 1 ? [-1, 0] : cf.side === 2 ? [0, 1] : [0, -1]; }
    function uv(x, z) { var cf = SC, u = dirV(cf), w = wallP(cf), iw = inwV(cf), m = [w[0] + iw[0] * .7, w[1] + iw[1] * .7], bx = m[0] - u[0] * 2.5, bz = m[1] - u[1] * 2.5, v = [-u[1], u[0]]; return { u: (x - bx) * u[0] + (z - bz) * u[1], v: (x - bx) * v[0] + (z - bz) * v[1] }; }
    function clearG(g) { while (g.children.length) g.remove(g.children[0]); }
    function buildStair(cf) {
      SC = stairCfg(cf); sh.stair = SC; clearG(slabG); clearG(stairG); sh.ladder = null;
      var u = dirV(SC), w = wallP(SC), iw = inwV(SC), x0, x1, z0, z1, i;
      if (SC.t === "s") {
        var m = [w[0] + iw[0] * .7, w[1] + iw[1] * .7], bx = m[0] - u[0] * 2.5, bz = m[1] - u[1] * 2.5, v = [-u[1], u[0]], xs = [], zs = [];
        [[0, -.7], [0, .7], [5, -.7], [5, .7]].forEach(function (q) { xs.push(bx + u[0] * q[0] + v[0] * q[1]); zs.push(bz + u[1] * q[0] + v[1] * q[1]); });
        x0 = Math.min.apply(null, xs); x1 = Math.max.apply(null, xs); z0 = Math.min.apply(null, zs); z1 = Math.max.apply(null, zs);
        var n = 14, dz = 4.4 / n;
        for (i = 0; i < n; i++) { var hh = F2 * (i + 1) / n, uu = (i + .5) * dz, cx = bx + u[0] * uu, cz = bz + u[1] * uu; box(stairG, u[1] !== 0 ? 1.2 : dz, hh, u[1] !== 0 ? dz : 1.2, cx, 0, cz, stM); }
        var side = (v[0] * iw[0] + v[1] * iw[1]) > 0 ? 1 : -1;
        for (i = 0; i < 4; i++) { var uu2 = 4.5 + i * .15, px = bx + u[0] * uu2 + v[0] * .65 * side, pz = bz + u[1] * uu2 + v[1] * .65 * side; box(stairG, .06, 1, .06, px, F2, pz, c.DK); }
        var ex = bx + u[0] * 4.8 + v[0] * .65 * side, ez = bz + u[1] * 4.8 + v[1] * .65 * side; box(stairG, u[1] !== 0 ? .05 : .8, .06, u[1] !== 0 ? .8 : .05, ex, F2 + .9, ez, c.DK);
      } else {
        var wa = iw[0] !== 0 ? [0, 1] : [1, 0], cxm = w[0] + iw[0] * .55, czm = w[1] + iw[1] * .55, hx = iw[0] !== 0 ? .55 : .5, hz = iw[0] !== 0 ? .5 : .55;
        x0 = cxm - hx; x1 = cxm + hx; z0 = czm - hz; z1 = czm + hz;
        var lx = w[0] + iw[0] * .12, lz = w[1] + iw[1] * .12, H2 = F2 + .9;
        [-1, 1].forEach(function (s) { box(stairG, .06, H2, .06, lx + wa[0] * .25 * s, 0, lz + wa[1] * .25 * s, c.DK); });
        for (i = 0; i < Math.floor(H2 / .3); i++) box(stairG, wa[0] ? .5 : .04, .04, wa[1] ? .5 : .04, lx, .25 + i * .3, lz, c.WD);
        sh.ladder = { bx: w[0] + iw[0] * .85, bz: w[1] + iw[1] * .85, tx: w[0] + iw[0] * 1.6, tz: w[1] + iw[1] * 1.6, iw: iw };
      }
      dezfight(stairG); merge(stairG, T);
      x0 = Math.max(-R, x0); x1 = Math.min(R, x1); z0 = Math.max(-R, z0); z1 = Math.min(R, z1); HOLE = sh.hole = { x0: x0, x1: x1, z0: z0, z1: z1 };
      function slab(a, b, cc, d) { if (b - a > .01 && d - cc > .01) box(slabG, b - a, .3, d - cc, (a + b) / 2, WH, (cc + d) / 2, slabMat); }
      slab(-R, x0, -R, R); slab(x1, R, -R, R); slab(x0, x1, -R, z0); slab(x0, x1, z1, R);
    }
    if (f2) {
      fm = ps1(new T.MeshLambertMaterial({ map: c.mkTex(64, c.floorT.parquet, 5, 5) }));
      stM = ps1(new T.MeshLambertMaterial({ map: c.mkTex(32, function (g, s) { g.fillStyle = "#b98a4e"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 6) { g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, i, s, 1); } }, 1, 1) }));
      slabMat = [fm, fm, fm, lam(0xbfae8a), fm, fm];
      var up = new T.Group(); root.add(up); sh.upper = up; slabG = new T.Group(); up.add(slabG);
      /* bande de mur entre le plafond du bas et le plancher du haut : plus aucun trou a cote de l'escalier */
      var band = new T.Group(); root.add(band); sh.band = band;
      [[0, -R, 0], [-R, 0, Math.PI / 2], [R, 0, -Math.PI / 2], [0, R, Math.PI]].forEach(function (w) { var ge = new T.PlaneGeometry(2 * R, F2 - WH + .02), uv2 = ge.attributes.uv; for (var q = 0; q < uv2.count; q++) uv2.setY(q, uv2.getY(q) * (F2 - WH) / WH); var m = new T.Mesh(ge, wallM); m.position.set(w[0], WH - .01 + (F2 - WH + .02) / 2, w[1]); m.rotation.y = w[2]; band.add(m); });
      [[0, -R, 0], [-R, 0, Math.PI / 2], [R, 0, -Math.PI / 2], [0, R, Math.PI]].forEach(function (w) { var m = new T.Mesh(new T.PlaneGeometry(2 * R, WH), wallM); m.position.set(w[0], F2 + WH / 2, w[1]); m.rotation.y = w[2]; up.add(m); });
      var ceil2 = new T.Mesh(new T.PlaneGeometry(2 * R, 2 * R), lam(0xbfae8a)); ceil2.rotation.x = Math.PI / 2; ceil2.position.y = Ht - .05; up.add(ceil2);
      var gl2 = c.G(o.night ? 0x20305a : 0xbfe8ff);
      [[2, -R + .03, 0], [-R + .03, 1, Math.PI / 2], [R - .03, -1.5, -Math.PI / 2], [-1.5, R - .03, Math.PI]].forEach(function (w) { var g = new T.Group(); box(g, 1.6, 1.3, .04, 0, -.65, 0, gl2); box(g, .06, 1.3, .06, 0, -.65, .02, c.WD); box(g, 1.7, .08, .08, 0, -.7, .03, c.WD); g.position.set(w[0], F2 + 1.9, w[1]); g.rotation.y = w[2]; up.add(g); });
      xwin(2, F2 + 1.9, -R - .05, Math.PI); xwin(-R - .05, F2 + 1.9, 1, -Math.PI / 2); xwin(R + .05, F2 + 1.9, -1.5, Math.PI / 2); xwin(-1.5, F2 + 1.9, R + .05, 0);
      buildStair(SC);
    }
    sh.setStair = function (cf) { if (f2) buildStair(cf); };
    dezfight(ext); if (f2) dezfight(sh.upper);
    merge(ext, T);
    sh.groundStatic = function (x, z, cy) {
      var best = 0;
      if (f2 && Math.abs(x) <= R && Math.abs(z) <= R) {
        var inHole = x > HOLE.x0 && x < HOLE.x1 && z > HOLE.z0 && z < HOLE.z1;
        if (!inHole) { if (F2 <= cy + .56) best = F2; }
        else if (SC.t === "s") { var q = uv(x, z); if (Math.abs(q.v) <= .65 && q.u >= 0 && q.u <= 5) { var y = F2 * Math.min(1, q.u / 4.4); if (y <= cy + .56 && y > best) best = y; } }
      }
      return best;
    };
    sh.blocked = function (x, z, gy) {
      if (!f2 || SC.t !== "s" || gy > F2 - .4) return false; var q = uv(x, z), av = Math.abs(q.v), h = F2 * Math.min(1, Math.max(0, q.u) / 4.4);
      if (av <= .95 && q.u > .45 && q.u <= 5 && h > gy + .56) return true;   /* masse des marches */
      return gy > .3 && av > .65 && av < 1.0 && q.u > .2 && q.u < 4.8;   /* garde-corps invisibles pendant la montee */
    };
    sh.avoid = function (p, hw, hd) {
      if (!f2 || !HOLE || !(p.x + hw > HOLE.x0 && p.x - hw < HOLE.x1 && p.z + hd > HOLE.z0 && p.z - hd < HOLE.z1)) return;
      var cands = [[HOLE.x1 + hw, p.z], [HOLE.x0 - hw, p.z], [p.x, HOLE.z1 + hd], [p.x, HOLE.z0 - hd]], best = null, bd = 1e9;
      cands.forEach(function (q) { if (Math.abs(q[0]) > R - hw + .001 || Math.abs(q[1]) > R - hd + .001) return; var d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < bd) { bd = d; best = q; } });
      if (best) { p.x = best[0]; p.z = best[1]; }
    };

    /* jardin */
    var gg = new T.Group(); root.add(gg); sh.garden = gg;
    var lawn = new T.Mesh(new T.PlaneGeometry(2 * S.hw + .6, S.d), ps1(new T.MeshLambertMaterial({ map: c.mkTex(64, c.floorT.gazon, 3 * S.hw / 4, 5 * S.d / 9) }))); lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, .004, R + S.d / 2); gg.add(lawn);
    var side = new T.Mesh(new T.PlaneGeometry(S.hw - R + .3, R * 2 + .0), lawn.material); side.visible = false;
    var path = new T.Mesh(new T.PlaneGeometry(1.3, Math.min(S.d - 1, 6)), ps1(new T.MeshLambertMaterial({ map: c.mkTex(64, c.floorT.pierre, 1, 4) }))); path.rotation.x = -Math.PI / 2; path.position.set(-2.5, .03, R + Math.min(S.d - 1, 6) / 2); gg.add(path);
    box(gg, 1.3, .06, .5, -2.5, 0, R + .25, c.ST);
    var post = ps1(new T.MeshLambertMaterial({ map: c.mkTex(32, function (g, s) { g.fillStyle = "#9a6a3a"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 4) { g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, i, s, 1); } }, 1, 1) })), z1 = R + S.d, i2;
    var nx = Math.round(S.hw), pn = 2 * S.hw + .2;
    for (i2 = 0; i2 <= nx; i2++) box(gg, .14, 1, .14, -S.hw - .1 + i2 * pn / nx, 0, z1, post);
    for (i2 = 0; i2 < S.d; i2++) { box(gg, .14, 1, .14, -S.hw - .1, 0, R + i2, post); box(gg, .14, 1, .14, S.hw + .1, 0, R + i2, post); }
    for (i2 = Math.ceil(R); i2 <= S.hw; i2++) { box(gg, .14, 1, .14, i2 + .1, 0, R, post); box(gg, .14, 1, .14, -i2 - .1, 0, R, post); }
    [.35, .72].forEach(function (y) { box(gg, pn, .08, .06, 0, y, z1, c.WD); [-1, 1].forEach(function (s) { box(gg, .06, .08, S.d, s * (S.hw + .1), y, R + S.d / 2, c.WD); box(gg, S.hw - R, .08, .06, s * (R + S.hw) / 2, y, R, c.WD); }); });
    var ntuft = Math.round(S.hw * S.d / 3);
    for (i2 = 0; i2 < ntuft; i2++) { var gx = (rnd() * 2 - 1) * (S.hw - .4), gz = R + .6 + rnd() * (S.d - 1.2); if (Math.abs(gx + 2.5) < .8 && gz < R + 6.3) continue; var tf = new T.Mesh(new T.ConeGeometry(.05, .22, 3), lam(rnd() < .5 ? 0x4a9a3a : 0x68b84c)); tf.position.set(gx, .11, gz); gg.add(tf); }
    dezfight(gg); merge(gg, T);
    /* passage porte et limites de marche */
    sh.okp = function (x, z, rad) {
      if (Math.abs(x) <= R - rad && z <= R - rad && z >= -R + rad) return true;
      if (sh.door.open && Math.abs(x + 2.5) <= .32 && z > R - rad - .02 && z <= R + .6) return true;
      return Math.abs(x) <= S.hw - rad && z >= R + .3 && z <= R + S.d - rad;
    };
    /* lumiere, jour / nuit (meme rythme que le mode multijoueur : nuit de 19 h a 8 h) */
    if (o.lights) {
      var scene = o.scene, hemi = new T.HemisphereLight(0xffffff, 0xb0a090, 1), amb = new T.AmbientLight(0xffffff, .4), sun = new T.DirectionalLight(0xfff2d0, .8);
      scene.add(hemi); scene.add(amb); scene.add(sun); sun.position.set(4, 8, 5);
      var starsG = new T.BufferGeometry(), sp = []; for (var q = 0; q < 220; q++) { var th = rnd() * 6.2832, ph = rnd() * 1.3 + .1; sp.push(Math.cos(th) * Math.cos(ph) * 70, Math.sin(ph) * 70 + 4, Math.sin(th) * Math.cos(ph) * 70); } starsG.setAttribute("position", new T.Float32BufferAttribute(sp, 3));
      var stars = new T.Points(starsG, new T.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0 })); scene.add(stars);
      var moon = new T.Mesh(new T.SphereGeometry(3, 8, 6), new T.MeshBasicMaterial({ color: 0xf4f4e0 })); scene.add(moon);
      var sunB = new T.Mesh(new T.SphereGeometry(3.4, 8, 6), new T.MeshBasicMaterial({ color: 0xfff0a0 })); scene.add(sunB);
      var flies = [], fg = new T.Group(); scene.add(fg);
      for (var fi = 0; fi < 26; fi++) { var fm2 = new T.Mesh(new T.SphereGeometry(.05, 4, 3), new T.MeshBasicMaterial({ color: 0xd8ff7a })); fm2.userData = { x: (rnd() * 2 - 1) * (S.hw - 1), z: R + 1 + rnd() * (S.d - 2), p: rnd() * 6.28, s: .4 + rnd() }; fg.add(fm2); flies.push(fm2); }
      var cD = new T.Color(0x8fd0ff), cN = new T.Color(0x14102a), cW = new T.Color(0xf0a070), tmp = new T.Color();
      sh.info = dayInfo(); sh.lights = { hemi: hemi, amb: amb, sun: sun }; sh.sunDir = new T.Vector3(4, 8, 5);
      var bgC = new T.Color(0x8fd0ff), hc1 = new T.Color(0x9a9ad0), hc2 = new T.Color(0xffffff), sc1 = new T.Color(0x8a9aff), sc2 = new T.Color(0xfff2d0); scene.background = bgC; sh.night = 0; var lastH = -9;
      sh.update = function (t, dt, cam) {
        if (t - lastH > .25) {   /* ciel et lumieres : 4 fois par seconde suffisent (et evite beaucoup de calculs) */
          lastH = t; var di = dayInfo(), f = di.f, a = Math.max(0, Math.min(1, (di.h - 7) / 12)) * Math.PI, warm = 1 - Math.abs(2 * f - 1); sh.info = di;
          tmp.copy(cN).lerp(cD, f); if (f > 0 && f < 1) tmp.lerp(cW, warm * .55); bgC.copy(tmp);
          hemi.intensity = .45 + .95 * f; hemi.color.copy(hc2).lerp(hc1, 1 - f); amb.intensity = .28 + .14 * f;
          sun.intensity = .22 + .7 * f; sun.color.copy(sc1).lerp(sc2, f).lerp(cW, warm * .5);
          sun.position.set(Math.cos(a) * 30, Math.max(6, Math.sin(a) * 30 + 6), 8); sh.sunDir.copy(sun.position);
          sunB.position.set(Math.cos(a) * 62, Math.sin(a) * 50 + 6, -30); sunB.visible = f > .08 && di.h >= 7 && di.h <= 19.5;
          moon.position.set(-Math.cos(a) * 60, 36, -35); moon.visible = f < .85;
          stars.material.opacity = Math.max(0, 1 - f * 1.6); stars.visible = stars.material.opacity > .02;
          sh.night = 1 - f; fg.visible = sh.night > .5;
        }
        if (fg.visible) flies.forEach(function (m) { var u = m.userData; m.position.set(u.x + Math.sin(t * u.s + u.p) * .8, .9 + Math.sin(t * 1.3 * u.s + u.p) * .3, u.z + Math.cos(t * u.s + u.p) * .8); });
        if (cam) { stars.position.x = cam.x; stars.position.z = cam.z; }
      };
    }
    sh.updateDoor = function () { var g = sh.door.open ? 1.5 : 0; leaf.rotation.y += (g - leaf.rotation.y) * .15; };
    return sh;
  }


  /* ---- anti z-fighting : ecarte d'au moins 1,5 cm deux faces de boites qui se superposent (fenetres, tapis, meubles, marches...) ---- */
  function dezfight(root, eps) {
    eps = eps || .015; var list = [];
    (function walk(o, off, rot) {
      var r = rot || (o.rotation && (Math.abs(o.rotation.x) > 1e-6 || Math.abs(o.rotation.y) > 1e-6 || Math.abs(o.rotation.z) > 1e-6)), p = o.position || { x: 0, y: 0, z: 0 }, self = [off[0] + p.x, off[1] + p.y, off[2] + p.z];
      if (o.geometry && o.geometry.type === "BoxGeometry" && !r && o.geometry.parameters) { var gp = o.geometry.parameters, sc = o.scale || { x: 1, y: 1, z: 1 }; list.push({ m: o, c: self.slice(), s: [gp.width * sc.x, gp.height * sc.y, gp.depth * sc.z], gp: [gp.width, gp.height, gp.depth] }); }
      if (o.children) o.children.forEach(function (ch) { walk(ch, self, r); });
    })(root, [0, 0, 0], false);
    var AX = ["x", "y", "z"], n = list.length, i, j, ax, sg;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
      var A = list[i], B = list[j];
      for (ax = 0; ax < 3; ax++) {
        var u = (ax + 1) % 3, v = (ax + 2) % 3;
        if (Math.min(A.c[u] + A.s[u] / 2, B.c[u] + B.s[u] / 2) - Math.max(A.c[u] - A.s[u] / 2, B.c[u] - B.s[u] / 2) <= .004) continue;
        if (Math.min(A.c[v] + A.s[v] / 2, B.c[v] + B.s[v] / 2) - Math.max(A.c[v] - A.s[v] / 2, B.c[v] - B.s[v] / 2) <= .004) continue;
        for (sg = -1; sg <= 1; sg += 2) {
          var fa = A.c[ax] + sg * A.s[ax] / 2, fb = B.c[ax] + sg * B.s[ax] / 2, d = (fb - fa) * sg;
          if (Math.abs(d) >= eps || (ax === 1 && sg < 0)) continue;
          var T2 = d >= 0 ? B : A, delta = eps - Math.abs(d), m = T2.m, key = ax * 2 + (sg > 0 ? 1 : 0); T2.g = T2.g || {}; if ((T2.g[key] || 0) + delta > .03) continue; T2.g[key] = (T2.g[key] || 0) + delta;
          T2.s[ax] += delta; T2.c[ax] += sg * delta / 2; m.scale[AX[ax]] = T2.s[ax] / T2.gp[ax]; m.position[AX[ax]] += sg * delta / 2;
        }
      }
    }
  }


  /* ---- performance : fusionne tous les petits blocs d'un objet qui partagent le meme materiau (1 seul appel de dessin au lieu de dizaines) ---- */
  function merge(g, T) {
    if (!g || !T || !T.BufferGeometry || (g.userData && g.userData.anim)) return;
    try { g.updateMatrixWorld(true); } catch (e) { return; }
    var inv = new T.Matrix4().copy(g.matrixWorld).invert(), list = [], by = {}, keys = [];
    g.traverse(function (o) { if (o.isMesh && o !== g && o.geometry && o.geometry.attributes && o.geometry.attributes.position && o.material && !Array.isArray(o.material) && !o.userData.noMerge) list.push(o); });
    if (list.length < 3) return;
    var mm = new T.Matrix4();
    list.forEach(function (o) {
      var geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); mm.multiplyMatrices(inv, o.matrixWorld); geo.applyMatrix4(mm);
      var k = o.material.uuid; if (!by[k]) { by[k] = { m: o.material, a: [], n: 0 }; keys.push(k); } by[k].a.push(geo); by[k].n += geo.attributes.position.count;
    });
    list.forEach(function (o) { if (o.parent) o.parent.remove(o); });
    keys.forEach(function (k) {
      var b = by[k], pos = new Float32Array(b.n * 3), nor = new Float32Array(b.n * 3), uv = new Float32Array(b.n * 2), off = 0;
      b.a.forEach(function (geo) {
        var n = geo.attributes.position.count; pos.set(geo.attributes.position.array, off * 3);
        if (geo.attributes.normal) nor.set(geo.attributes.normal.array, off * 3); if (geo.attributes.uv) uv.set(geo.attributes.uv.array, off * 2); off += n;
      });
      var bg = new T.BufferGeometry(); bg.setAttribute("position", new T.BufferAttribute(pos, 3)); bg.setAttribute("normal", new T.BufferAttribute(nor, 3)); bg.setAttribute("uv", new T.BufferAttribute(uv, 2));
      var me = new T.Mesh(bg, b.m); g.add(me);
    });
  }

  /* ================= EXPORT ================= */
  ITEMS.forEach(function (x) { if (!x.o.both && !x.o.indoor) x.o.garden = 1; });
  window.YYJardin = {
    GD: GD, CATS: CATS, CATS_B: CATS_B, ITEMS: ITEMS, F2: F2, dezfight: dezfight, merge: merge, stairCfg: stairCfg, size: size, shell: shell, dayInfo: dayInfo, force: function (v) { FORCE = v; },
    EXT_PRICES: [80, 140, 220, 320, 450], FLOOR2_PRICE: 500,
    attach: function (c, B) { var H = mk(c); ITEMS.forEach(function (x) { var f = BLD[x.id]; if (f) B[x.id] = function (g) { f(g, H); }; }); }
  };
})();
