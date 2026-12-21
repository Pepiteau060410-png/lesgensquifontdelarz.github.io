/* =====================================================================
   ARBRES PLUS REALISTES (monde 3D + lobby multijoueur)
   Tronc evase avec racines et ecorce, branches qui partent du tronc, couronne faite de plusieurs touffes irregulieres degradees
   (plus sombres dessous, plus claires dessus), pins a etages ragged, bouleaux a ecorce marquee. Tout reste en peu de polygones (style du site).
   API : YYTrees.geos(THREE, {low:bool}) -> { trunk, branch, clump, tier, birch }
         YYTrees.plan(kind, s, rnd) -> [{ k, x, y, z, sx, sy, sz, ry, rx, rz, col }]   (kind : "oak" | "pine" | "birch" | "bush")
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYTrees) return;
  function hash(x, y, z) { var h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); }
  function lumpy(T, geo, amp) { var p = geo.attributes.position, v = new T.Vector3(); for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var k = 1 + (hash(v.x * 13.1, v.y * 7.7, v.z * 11.3) - .5) * amp; v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } p.needsUpdate = true; geo.computeVertexNormals(); return geo; }
  function shadeY(T, geo, lo, hi, jit) { geo.computeBoundingBox(); var bb = geo.boundingBox, p = geo.attributes.position, c = new Float32Array(p.count * 3); for (var i = 0; i < p.count; i++) { var t = (p.getY(i) - bb.min.y) / Math.max(.0001, bb.max.y - bb.min.y), k = (lo + (hi - lo) * t) * (1 - (jit || 0) / 2 + (jit || 0) * hash(p.getX(i) * 9.1, p.getY(i) * 5.3, p.getZ(i) * 7.9)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = Math.min(1.15, k); } geo.setAttribute("color", new T.BufferAttribute(c, 3)); return geo; }
  function trunkGeo(T, segs, birch) {
    var g = new T.CylinderGeometry(.2, .46, 1, 7, segs, false), p = g.attributes.position, v = new T.Vector3(), c = new Float32Array(p.count * 3);
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); var t = v.y + .5, ang = Math.atan2(v.z, v.x), fl = 1 + Math.max(0, 1 - t / .2) * (.45 + .35 * Math.sin(ang * 5 + 1.3)), r = Math.hypot(v.x, v.z) * (birch ? .8 : 1) * fl, bend = Math.sin(t * 3.1) * .05;
      p.setXYZ(i, Math.cos(ang) * r + bend, v.y + .5, Math.sin(ang) * r);
      var band = birch ? (hash(Math.floor(t * 18), 3.1, 1.7) > .72 ? .22 : 1) : (.86 + .14 * hash(Math.floor(ang * 3), Math.floor(t * 9), 2.2));
      c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = band;
    }
    p.needsUpdate = true; g.setAttribute("color", new T.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
  }
  function geos(T, o) {
    o = o || {};
    var clump = lumpy(T, new T.IcosahedronGeometry(1, o.low ? 0 : 1), o.low ? .5 : .42); shadeY(T, clump, .58, 1.08, .12);
    var tier = new T.ConeGeometry(1, 1, 9, 1); tier.translate(0, .5, 0); lumpy(T, tier, .22); shadeY(T, tier, .5, 1.1, .1);
    var branch = new T.CylinderGeometry(.04, .09, 1, 5); branch.translate(0, .5, 0);
    return { trunk: trunkGeo(T, 5, false), birch: trunkGeo(T, 14, true), branch: branch, clump: clump, tier: tier };
  }
  function mix(c, k) { var r = (c >> 16 & 255) * k, g = (c >> 8 & 255) * k, b = (c & 255) * k; r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b)); return (r << 16) | (g << 8) | b; }
  var OAKG = [0x4a9a3a, 0x58a844, 0x3f8a36, 0x66b04a, 0x4f9e44], PINEG = [0x2a6e30, 0x23602a, 0x2f7a36, 0x1f5a2e], BIRG = [0x8fcf5a, 0xa4dc66, 0x7cc04e], AUT = [0xd9883a, 0xc9742a, 0xe0a040], BARK = 0x7a5a3c;
  function plan(kind, s, R) {
    var P = [], i, th, a;
    function clump(x, y, z, r, col) { P.push({ k: "clump", x: x, y: y, z: z, sx: r * (.9 + R() * .25), sy: r * (.72 + R() * .22), sz: r * (.9 + R() * .25), ry: R() * 6.28, rx: 0, rz: 0, col: mix(col, .88 + R() * .24) }); }
    if (kind === "oak") {
      th = (2.5 + R() * 1.0) * s; var aut = R() < .12, base = aut ? AUT[Math.floor(R() * 3)] : OAKG[Math.floor(R() * 5)], sw = s * (.9 + R() * .25);
      P.push({ k: "trunk", x: 0, y: 0, z: 0, sx: sw, sy: th, sz: sw, ry: R() * 6.28, rx: 0, rz: 0, col: mix(BARK, .8 + R() * .4) });
      var nb = 3 + Math.floor(R() * 3); a = R() * 6.28;
      for (i = 0; i < nb; i++) {
        var ang = a + i / nb * 6.283 + R() * .6, len = (1.3 + R() * .9) * s, tilt = .75 + R() * .5, y0 = th * (.55 + R() * .3), ex = Math.sin(tilt) * len * Math.cos(ang), ez = Math.sin(tilt) * len * Math.sin(ang), ey = y0 + Math.cos(tilt) * len;
        P.push({ k: "branch", x: 0, y: y0, z: 0, sx: s * .9, sy: len, sz: s * .9, ry: -ang, rx: 0, rz: -tilt, col: mix(BARK, .7) });
        clump(ex, ey + .35 * s, ez, (1.15 + R() * .7) * s, base);
      }
      clump(0, th + .95 * s, 0, (1.9 + R() * .5) * s, base);
      for (i = 0; i < 4; i++) { var aa = i / 4 * 6.283 + R(), rr = (.9 + R() * .8) * s; clump(Math.cos(aa) * rr, th + (.1 + R() * 1.3) * s, Math.sin(aa) * rr, (1.2 + R() * .7) * s, base); }
    } else if (kind === "pine") {
      th = (4.4 + R() * 1.6) * s; var pg = PINEG[Math.floor(R() * 4)], n = 6 + Math.floor(R() * 2);
      P.push({ k: "trunk", x: 0, y: 0, z: 0, sx: s * .62, sy: th, sz: s * .62, ry: R() * 6.28, rx: 0, rz: 0, col: mix(BARK, .62) });
      for (i = 0; i < n; i++) { var f = i / (n - 1), y = th * .2 + f * th * .86, rad = (2.5 - f * 2.0) * s * (.9 + R() * .2), h = (2.1 - f * .9) * s; P.push({ k: "tier", x: (R() - .5) * .25 * s, y: y, z: (R() - .5) * .25 * s, sx: rad, sy: h, sz: rad, ry: R() * 6.28, rx: 0, rz: 0, col: mix(pg, .85 + R() * .3) }); }
    } else if (kind === "birch") {
      th = (3.4 + R() * 1.1) * s; var bg = BIRG[Math.floor(R() * 3)];
      P.push({ k: "birch", x: 0, y: 0, z: 0, sx: s * .62, sy: th, sz: s * .62, ry: R() * 6.28, rx: 0, rz: 0, col: 0xece6da });
      for (i = 0; i < 4; i++) { var an = R() * 6.283, ln = (1 + R() * .8) * s, tl = .5 + R() * .4, yy = th * (.5 + R() * .4); P.push({ k: "branch", x: 0, y: yy, z: 0, sx: s * .6, sy: ln, sz: s * .6, ry: -an, rx: 0, rz: -tl, col: 0xe6dfd2 }); clump(Math.sin(tl) * ln * Math.cos(an), yy + Math.cos(tl) * ln, Math.sin(tl) * ln * Math.sin(an), (.75 + R() * .4) * s, bg); }
      clump(0, th + .35 * s, 0, (1.0 + R() * .3) * s, bg); for (i = 0; i < 3; i++) { var a2 = R() * 6.283; clump(Math.cos(a2) * .6 * s, th - (.2 + R() * .9) * s, Math.sin(a2) * .6 * s, (.8 + R() * .35) * s, bg); }
    } else {   /* buisson */
      var bc = OAKG[Math.floor(R() * 5)]; for (i = 0; i < 3 + Math.floor(R() * 2); i++) { var ab = R() * 6.283, rb = R() * .35 * s; clump(Math.cos(ab) * rb, .22 * s + R() * .15 * s, Math.sin(ab) * rb, (.45 + R() * .3) * s, bc); }
    }
    return P;
  }
  window.YYTrees = { geos: geos, plan: plan };
})();
