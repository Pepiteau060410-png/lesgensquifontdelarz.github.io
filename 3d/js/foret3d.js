(function () {
  "use strict";
  var errEl = document.getElementById("err");
  if (typeof THREE === "undefined") { errEl.textContent = "Impossible de charger three.js (connexion requise)."; return; }
  var $ = function (id) { return document.getElementById(id); };
  var coarse = false; try { coarse = matchMedia("(pointer: coarse)").matches; } catch (e) {}
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = rng(2026);
  function rr(a, b) { return a + R() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- heure : jour / nuit ---------- */
  var night = (function () { var q = location.search; if (/nuit=1/.test(q)) return true; if (/jour=1/.test(q)) return false; var h = new Date().getHours(); return h >= 20 || h < 8; })();

  /* ---------- rendu PS1 ---------- */
  var cv = $("c"), renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(1);
  var LOWH = innerWidth < 760 ? 320 : 440, RW = 320, RH = 240, U = { res: { value: new THREE.Vector2(160, 120) } };
  var scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xbfe8ff, .018);
  var camera = new THREE.PerspectiveCamera(70, 16 / 9, .25, 260); camera.rotation.order = "YXZ";
  function resize() { var w = innerWidth, h = innerHeight; RH = LOWH; RW = Math.max(160, Math.round(LOWH * w / h)); renderer.setSize(RW, RH, false); camera.aspect = w / h; camera.updateProjectionMatrix(); U.res.value.set(RW / 2, RH / 2); }
  addEventListener("resize", resize); resize();
  function ps1(mat) {
    mat.onBeforeCompile = function (sh) { sh.uniforms.uRes = U.res; sh.vertexShader = "uniform vec2 uRes;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n if (gl_Position.w > 2.0) gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uRes + .5) / uRes * gl_Position.w;"); };
    return mat;
  }

  /* ---------- textures ---------- */
  function mkTex(size, draw) {
    var c = document.createElement("canvas"); c.width = c.height = size; var g = c.getContext("2d"); draw(g, size);
    var t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function spk(g, s, n, a, b) { for (var i = 0; i < n; i++) { g.fillStyle = R() < .5 ? a : b; g.fillRect(Math.floor(R() * s), Math.floor(R() * s), 1 + (R() < .3 ? 1 : 0), 1 + (R() < .2 ? 1 : 0)); } }
  var TEX = {
    grass: mkTex(64, function (g, s) { g.fillStyle = "#4a9a3a"; g.fillRect(0, 0, s, s); spk(g, s, 420, "#3a8230", "#68b84c"); spk(g, s, 40, "#8ad060", "#2f6a28"); }),
    dirt: mkTex(64, function (g, s) { g.fillStyle = "#a47a44"; g.fillRect(0, 0, s, s); spk(g, s, 300, "#8a6a3a", "#c4965a"); spk(g, s, 60, "#6a4a28", "#d8ac70"); }),
    bark: mkTex(32, function (g, s) { g.fillStyle = "#7a4e2a"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 3) { g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(i, 0, 1, s); } spk(g, s, 60, "#5a3a22", "#9a6a3a"); }),
    wood: mkTex(32, function (g, s) { g.fillStyle = "#9a6a3a"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 4) { g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, i, s, 1); } spk(g, s, 50, "#6a4527", "#c4965a"); }),
    plank: mkTex(32, function (g, s) { g.fillStyle = "#b98a4e"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 8) { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, i, s, 1); } spk(g, s, 40, "#8a5c35", "#d8ac70"); }),
    rock: mkTex(32, function (g, s) { g.fillStyle = "#8a8a94"; g.fillRect(0, 0, s, s); spk(g, s, 160, "#6a6a74", "#a8a8b2"); }),
    thatch: mkTex(32, function (g, s) { g.fillStyle = "#c9a060"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 4) { g.fillStyle = "rgba(90,58,30,.45)"; g.fillRect(0, i, s, 1); } spk(g, s, 80, "#a47a3a", "#e8c880"); }),
    daub: mkTex(32, function (g, s) { g.fillStyle = "#e0d2ae"; g.fillRect(0, 0, s, s); spk(g, s, 80, "#c8b890", "#f2e8cc"); g.fillStyle = "#7a4e2a"; g.fillRect(0, 0, s, 3); g.fillRect(0, s - 3, s, 3); g.fillRect(0, 0, 3, s); g.fillRect(s - 3, 0, 3, s); }),
    stripes: mkTex(64, function (g, s) { var cols = ["#d9362b", "#a8231b", "#d9362b", "#f0d9a2"]; for (var i = 0; i < 8; i++) { g.fillStyle = cols[i % 4 === 3 ? 3 : i % 2]; g.fillRect(i * 8, 0, 8, s); } g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(0, s - 8, s, 8); spk(g, s, 60, "rgba(0,0,0,.2)", "rgba(255,255,255,.12)"); }),
    spore: mkTex(64, function (g, s) { g.fillStyle = "#7a3aa8"; g.fillRect(0, 0, s, s); for (var i = 0; i < 18; i++) { g.fillStyle = "#e8c8ff"; var x = Math.floor(R() * s), y = Math.floor(R() * s); g.fillRect(x, y, 4, 4); } })
  };
  TEX.pave = mkTex(64, function (g, s) { g.fillStyle = "#9a948a"; g.fillRect(0, 0, s, s); for (var y = 0; y < s; y += 8) for (var x = (y / 8 % 2) * 4; x < s + 4; x += 8) { var l = 150 + Math.floor(R() * 40); g.fillStyle = "rgb(" + l + "," + (l - 6) + "," + (l - 16) + ")"; g.fillRect(x + 1, y + 1, 6, 6); } spk(g, s, 150, "rgba(0,0,0,.25)", "rgba(255,255,255,.2)"); });
  TEX.brick = mkTex(64, function (g, s) { g.fillStyle = "#6a3a30"; g.fillRect(0, 0, s, s); for (var y = 0; y < s; y += 8) for (var x = (y / 8 % 2) * 8; x < s + 8; x += 16) { var l = 120 + Math.floor(R() * 40); g.fillStyle = "rgb(" + l + "," + (l * .45 | 0) + "," + (l * .35 | 0) + ")"; g.fillRect(x + 1, y + 1, 14, 6); } });
  TEX.stonew = mkTex(64, function (g, s) { g.fillStyle = "#7a7680"; g.fillRect(0, 0, s, s); for (var y = 0; y < s; y += 8) for (var x = (y / 8 % 2) * 8; x < s + 8; x += 16) { var l = 120 + Math.floor(R() * 40); g.fillStyle = "rgb(" + l + "," + (l - 3) + "," + (l + 6) + ")"; g.fillRect(x + 1, y + 1, 14, 6); } spk(g, s, 200, "rgba(0,0,0,.25)", "rgba(255,255,255,.12)"); });
  TEX.redwood = mkTex(32, function (g, s) { g.fillStyle = "#a8381e"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 4) { g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(i, 0, 1, s); } spk(g, s, 60, "#7a2814", "#c8583a"); });
  TEX.wood2 = mkTex(32, function (g, s) { g.fillStyle = "#c9a066"; g.fillRect(0, 0, s, s); g.fillStyle = "#6a4527"; g.fillRect(0, 0, s, 3); g.fillRect(0, 15, s, 2); g.fillRect(0, s - 3, s, 3); g.fillRect(0, 0, 3, s); g.fillRect(s - 3, 0, 3, s); spk(g, s, 60, "#a47a44", "#e0b878"); });
  TEX.pink = mkTex(32, function (g, s) { g.fillStyle = "#e07ab0"; g.fillRect(0, 0, s, s); g.fillStyle = "#f4a8cc"; for (var i = 0; i < s; i += 8) g.fillRect(i, 0, 4, s); spk(g, s, 40, "#c85a96", "#ffc8e0"); });
  TEX.tile = mkTex(64, function (g, s) { g.fillStyle = "#8a3a2a"; g.fillRect(0, 0, s, s); for (var y = 0; y < s; y += 8) for (var x = (y / 8 % 2) * 4; x < s + 4; x += 8) { var l = 130 + Math.floor(R() * 40); g.fillStyle = "rgb(" + l + "," + (l * .4 | 0) + "," + (l * .3 | 0) + ")"; g.fillRect(x, y, 7, 7); } });
  TEX.slate = mkTex(64, function (g, s) { g.fillStyle = "#4a4a58"; g.fillRect(0, 0, s, s); for (var y = 0; y < s; y += 6) for (var x = (y / 6 % 2) * 5; x < s + 5; x += 10) { var l = 70 + Math.floor(R() * 26); g.fillStyle = "rgb(" + l + "," + l + "," + (l + 12) + ")"; g.fillRect(x, y, 9, 5); } });
  function mat(name, rx, ry, extra) { var t = TEX[name].clone(); t.needsUpdate = true; t.repeat.set(rx || 1, ry || 1); return ps1(new THREE.MeshLambertMaterial(Object.assign({ map: t }, extra || {}))); }
  var OV = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
  function flat(c, extra) { return ps1(new THREE.MeshLambertMaterial(Object.assign({ color: c }, extra || {}))); }
  function glow(c) { return ps1(new THREE.MeshBasicMaterial({ color: c })); }
  function label(text, w, h, bg, fg, font) {
    var c = document.createElement("canvas"); c.width = w; c.height = h; var g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = "#5a3a22"; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = fg; g.font = "bold " + (font || 22) + "px Courier New"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 1);
    var t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return ps1(new THREE.MeshBasicMaterial({ map: t }));
  }

  /* ---------- eclairage ---------- */
  var ambient = new THREE.AmbientLight(0xffffff, .66); scene.add(ambient);
  var sun = new THREE.DirectionalLight(0xfff0c0, .75); sun.position.set(40, 80, 30); scene.add(sun);
  var forest = new THREE.Group(); scene.add(forest);
  var skyObjs = new THREE.Group(); scene.add(skyObjs);

  /* ---------- helpers ---------- */
  var circles = [], boxes = [];
  function circ(x, z, r) { circles.push({ x: x, z: z, r: r }); }
  function box(x, z, hw, hd) { boxes.push({ x: x, z: z, hw: hw, hd: hd }); }
  var INSTS = [], INST_REC = null, TREES = [], ROCKS = [];
  function inst(geo, material, max) {
    var m = new THREE.InstancedMesh(geo, material, max); var n = 0, mats = []; m.frustumCulled = false; var d = new THREE.Object3D(), c = new THREE.Color(); d.rotation.order = "YXZ"; forest.add(m);
    var o = {
      add: function (x, y, z, sx, sy, sz, ry, col, rx, rz) { if (n >= max) return -1; d.position.set(x, y, z); d.rotation.set(rx || 0, ry || 0, rz || 0); d.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); d.updateMatrix(); m.setMatrixAt(n, d.matrix); mats[n] = d.matrix.clone(); c.set(col == null ? 0xffffff : col); m.setColorAt(n, c); var idx = n; n++; if (INST_REC) INST_REC.push([o, idx]); return idx; },
      hide: function (i) { if (i < 0) return; var z = new THREE.Matrix4().makeScale(0, 0, 0); m.setMatrixAt(i, z); m.instanceMatrix.needsUpdate = true; },
      show: function (i) { if (i < 0 || !mats[i]) return; m.setMatrixAt(i, mats[i]); m.instanceMatrix.needsUpdate = true; },
      done: function () { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    };
    INSTS.push(o); return o;
  }
  function trans(g, x, y, z) { g.translate(x, y, z); return g; }

  /* ---------- zones & chemins ---------- */
  var P = {
    start: { x: 0, z: 34 }, clear: { x: 0, z: -4, r: 13 }, pond: { x: 32, z: 8, r: 8 }, ring: { x: 20, z: -26 }, grotto: { x: 58, z: -44 },
    hut: { x: -62, z: -14 }, squirrel: { x: -24, z: -26 }, log: { x: -14, z: 14 }
  };
  var PATHS = [
    [[0, 36], [0, 8]], [[0, 8], [0, -2]], [[8, -2], [26, -6], [44, -22], [54, -38], [57, -42]],
    [[-8, -3], [-28, -6], [-44, -10], [-54, -12]]
  ];
  function dSeg(px, pz, ax, az, bx, bz) { var dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); var cx = ax + t * dx, cz = az + t * dz; return Math.hypot(px - cx, pz - cz); }
  function pathDist(x, z) { var m = 99; PATHS.forEach(function (p) { for (var i = 0; i < p.length - 1; i++) m = Math.min(m, dSeg(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1])); }); return m; }
  function free(x, z, pad) {
    pad = pad || 0;
    if (pathDist(x, z) < 3.4 + pad) return false;
    if (Math.hypot(x - P.clear.x, z - P.clear.z) < P.clear.r + pad) return false;
    if (Math.hypot(x - P.pond.x, z - P.pond.z) < P.pond.r + 2 + pad) return false;
    if (Math.hypot(x - P.ring.x, z - P.ring.z) < 9 + pad) return false;
    if (Math.hypot(x - P.grotto.x, z - P.grotto.z) < 14 + pad) return false;
    if (Math.hypot(x - P.hut.x, z - P.hut.z) < 16 + pad) return false;
    if (Math.hypot(x - P.start.x, z - P.start.z) < 5) return false;
    return true;
  }

  /* ---------- sol ---------- */
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520, 52, 52), mat("grass", 130, 130)); ground.rotation.x = -Math.PI / 2; forest.add(ground);
  PATHS.forEach(function (p) {
    for (var i = 0; i < p.length - 1; i++) {
      var a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), seg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, L + 1.2), mat("dirt", 1, Math.max(1, L / 4), OV));
            seg.rotation.set(-Math.PI / 2, 0, 0); var grp = new THREE.Group(); grp.add(seg); grp.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI; grp.position.set((a[0] + b[0]) / 2, .08, (a[1] + b[1]) / 2); forest.add(grp);
    }
  });
  var clearing = new THREE.Mesh(new THREE.CircleGeometry(P.clear.r - 1, 14), mat("dirt", 4, 4, OV)); clearing.rotation.x = -Math.PI / 2; clearing.position.set(P.clear.x, .06, P.clear.z); forest.add(clearing);
  var clearGrass = new THREE.Mesh(new THREE.CircleGeometry(P.clear.r - 3.5, 12), mat("grass", 4, 4, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); clearGrass.rotation.x = -Math.PI / 2; clearGrass.position.set(P.clear.x, .1, P.clear.z); forest.add(clearGrass);

  /* ---------- vegetation instanciee ---------- */
  var GREENS = [0x4fae3f, 0x5cbb48, 0x3f9a3a, 0x68c04a], AUT = [0xe0883a, 0xd9a03a];
  var TG = window.YYTrees ? YYTrees.geos(THREE, { low: true }) : null;
  var trunkG = trans(new THREE.CylinderGeometry(.28, .45, 1, 6), 0, .5, 0);
  var barkM = mat("bark", 1, 2); if (TG) barkM.vertexColors = true;
  var iTrunk = inst(TG ? TG.trunk : trunkG, barkM, 760);
  var iBranch = inst(TG ? TG.branch : trunkG, flat(0xffffff), 3200);
  var iOakC = inst(TG ? TG.clump : new THREE.IcosahedronGeometry(1, 0), TG ? flat(0xffffff, { vertexColors: true }) : flat(0xffffff), 7200);
  var iPineC = inst(TG ? TG.tier : trans(new THREE.ConeGeometry(1, 1, 6), 0, .5, 0), TG ? flat(0xffffff, { vertexColors: true }) : flat(0xffffff), 5200);
  var iPineT = iTrunk;
  var iBirT = inst(TG ? TG.birch : trunkG, TG ? flat(0xffffff, { vertexColors: true }) : flat(0xe8e4dc), 260);
  var iBush = inst(new THREE.IcosahedronGeometry(1, 0), flat(0xffffff), 260);
  var iTuft = inst(trans(new THREE.ConeGeometry(.16, .8, 3), 0, .4, 0), flat(0xffffff), 1800);
  var iFlow = inst(new THREE.IcosahedronGeometry(.13, 0), glow(0xffffff), 360);
  var iStem = inst(trans(new THREE.CylinderGeometry(.04, .04, .4, 3), 0, .2, 0), flat(0x3f9a3a), 360);
  var iMStem = inst(trans(new THREE.CylinderGeometry(.18, .24, .5, 6), 0, .25, 0), flat(0xf2e8cc), 200);
  var iMCap = inst(trans(new THREE.SphereGeometry(.55, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0, .45, 0), flat(0xffffff), 200);
  var iRock = inst(trans(new THREE.DodecahedronGeometry(.8, 0), 0, .3, 0), mat("rock", 1, 1), 90);

  var PARTS = { trunk: iTrunk, branch: iBranch, clump: iOakC, tier: iPineC, birch: iBirT };
  function plantTree(kind, x, z, s, rad) {
    if (TG) { YYTrees.plan(kind, s, R).forEach(function (p) { PARTS[p.k].add(x + p.x, p.y, z + p.z, p.sx, p.sy, p.sz, p.ry, p.col, p.rx, p.rz); }); circ(x, z, rad * s); return; }
    if (kind === "oak") { var th = 3.2 * s; iTrunk.add(x, 0, z, s, th, s, R() * 6); circ(x, z, .7 * s); var col = R() < .12 ? AUT[Math.floor(R() * 2)] : GREENS[Math.floor(R() * 4)]; iOakC.add(x, th + 1.2 * s, z, 2.9 * s, 2.3 * s, 2.9 * s, R() * 6, col); iOakC.add(x + rr(-1.4, 1.4) * s, th + .4 * s, z + rr(-1.4, 1.4) * s, 2 * s, 1.6 * s, 2 * s, R() * 6, col); }
    else if (kind === "pine") { iPineT.add(x, 0, z, .7 * s, 2 * s, .7 * s); circ(x, z, .6 * s); var c = [0x2f7a30, 0x256a2e, 0x348a38][Math.floor(R() * 3)]; iPineC.add(x, 1.4 * s, z, 2.6 * s, 3.2 * s, 2.6 * s, R() * 6, c); iPineC.add(x, 3.4 * s, z, 2 * s, 2.8 * s, 2 * s, R() * 6, c); }
    else { iBirT.add(x, 0, z, .5 * s, 4.4 * s, .5 * s); circ(x, z, .45 * s); iOakC.add(x, 4.4 * s, z, 1.7 * s, 1.9 * s, 1.7 * s, R() * 6, 0x9ad05a); }
  }
  function oak(x, z, s) { plantTree("oak", x, z, s, .7); }
  function pine(x, z, s) { plantTree("pine", x, z, s, .6); }
  function birch(x, z, s) { plantTree("birch", x, z, s, .45); }
  /* arbres recoltables : on memorise les instances de chaque arbre (voir la hache de l'inventaire) */
  (function () {
    function wrapT(fn, kind) { return function (x, z, s) { var rec = { x: x, z: z, s: s, kind: kind, parts: [], hp: null, cut: false }; INST_REC = rec.parts; try { fn(x, z, s); } finally { INST_REC = null; } TREES.push(rec); }; }
    oak = wrapT(oak, "oak"); pine = wrapT(pine, "pine"); birch = wrapT(birch, "birch");
  })();
  var N = 0, tries = 0;
  while (N < 300 && tries++ < 4000) {
    var x = rr(-95, 95), z = rr(-95, 95), r = R(); if (!free(x, z, 1.5)) continue;
    // arbres proches de la clairiere un peu plus clairsemes pour garder la vue
    if (r < .5) oak(x, z, rr(.9, 1.45)); else if (r < .8) pine(x, z, rr(.9, 1.4)); else birch(x, z, rr(.85, 1.3)); N++;
  }
  // mur d'arbres epais autour du monde
  for (var a = 0; a < 140; a++) { var an = a / 140 * Math.PI * 2, rad = 100 + R() * 8; var tx = Math.cos(an) * rad, tz = Math.sin(an) * rad; if (R() < .5) oak(tx, tz, rr(1.3, 1.8)); else pine(tx, tz, rr(1.3, 1.8)); }
  var BN = 0; tries = 0; while (BN < 150 && tries++ < 3000) { var bx = rr(-90, 90), bz = rr(-90, 90); if (!free(bx, bz, 0)) continue; iBush.add(bx, .35, bz, rr(.8, 1.4), rr(.6, .9), rr(.8, 1.4), R() * 6, GREENS[Math.floor(R() * 4)]); BN++; }
  tries = 0; var TN = 0; while (TN < 1000 && tries++ < 6000) { var gx = rr(-96, 96), gz = rr(-96, 96); if (pathDist(gx, gz) < 2) continue; iTuft.add(gx, 0, gz, rr(.7, 1.4), rr(.6, 1.5), rr(.7, 1.4), R() * 6, GREENS[Math.floor(R() * 4)] + 0x101010); TN++; }
  var FC = [0xff8ab0, 0xffd24a, 0xffffff, 0xb67aff, 0xff6a4a, 0x7ad0ff];
  tries = 0; var FN = 0; while (FN < 190 && tries++ < 3000) { var fx = rr(-90, 90), fz = rr(-90, 90); if (pathDist(fx, fz) < 2 || Math.hypot(fx - P.pond.x, fz - P.pond.z) < P.pond.r) continue; iStem.add(fx, 0, fz, 1, rr(.8, 1.3), 1, 0, 0xffffff); iFlow.add(fx, .45, fz, 1, 1, 1, 0, FC[Math.floor(R() * 6)]); FN++; }
  tries = 0; var MN = 0; while (MN < 60 && tries++ < 3000) { var mx = rr(-90, 90), mz = rr(-90, 90); if (pathDist(mx, mz) < 2.5 || Math.hypot(mx - P.pond.x, mz - P.pond.z) < P.pond.r) continue; var ms = rr(.8, 1.5); iMStem.add(mx, 0, mz, ms, ms, ms, 0); iMCap.add(mx, 0, mz, ms, ms, ms, 0, R() < .6 ? 0xd9362b : 0xe8a030); MN++; }
  tries = 0; var RN = 0; while (RN < 55 && tries++ < 3000) { var kx = rr(-90, 90), kz = rr(-90, 90); if (!free(kx, kz, 0)) continue; var ks = rr(.7, 1.8); ROCKS.push({ x: kx, z: kz, s: ks, i: iRock.add(kx, 0, kz, ks, ks * rr(.6, 1), ks, R() * 6), iRock: iRock, hp: null }); circ(kx, kz, .8 * ks); RN++; }
  // cercle de champignons
  for (var q = 0; q < 9; q++) { var qa = q / 9 * Math.PI * 2, qx = P.ring.x + Math.cos(qa) * 5.5, qz = P.ring.z + Math.sin(qa) * 5.5, qs = 1.5 + (q % 2) * .5; iMStem.add(qx, 0, qz, qs, qs, qs, 0); iMCap.add(qx, 0, qz, qs, qs, qs, 0, q % 3 ? 0xd9362b : 0xffffff); }
  // souches & troncs
  (function () {
    function stump(x, z) { var s = new THREE.Mesh(new THREE.CylinderGeometry(.7, .85, .8, 7), mat("bark", 2, 1)); s.position.set(x, .4, z); forest.add(s); var t = new THREE.Mesh(new THREE.CircleGeometry(.7, 7), flat(0xc4965a)); t.rotation.x = -Math.PI / 2; t.position.set(x, .81, z); forest.add(t); circ(x, z, .9); }
    function logM(x, z, ry) { var l = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 4, 7), mat("bark", 3, 1)); l.rotation.z = Math.PI / 2; l.rotation.y = ry; l.position.set(x, .5, z); forest.add(l); }
    stump(-32, 30); stump(40, 38); stump(-20, -52); stump(12, 48); stump(70, 10);
    logM(P.log.x, P.log.z, .3); logM(-44, 26, 1.2); logM(30, -58, .5);
  })();

  /* ---------- panneaux ---------- */
  function sign(text, x, z, ry) {
    var g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0;
    var post = new THREE.Mesh(new THREE.BoxGeometry(.25, 2.8, .25), mat("wood", 1, 2)); post.position.y = 1.4; g.add(post);
    var pl = new THREE.Mesh(new THREE.BoxGeometry(2.6, .9, .14), [flat(0x7a4e2a), flat(0x7a4e2a), flat(0x7a4e2a), flat(0x7a4e2a), label(text, 128, 48, "#d8ac70", "#3a2412", 16), label(text, 128, 48, "#d8ac70", "#3a2412", 16)]); pl.position.set(0, 2.4, 0); g.add(pl);
    forest.add(g); circ(x, z, .4);
  }

  /* ---------- montgolfiere ---------- */
  function balloonObj(texName, bodyCol) {
    var g = new THREE.Group();
    var env = new THREE.Mesh(new THREE.SphereGeometry(4.2, 12, 9), mat(texName, 3, 1, bodyCol ? { color: bodyCol } : {})); env.scale.y = 1.25; env.position.y = 9.5; g.add(env);
    var skirt = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.2, 1.3, 12), mat(texName, 3, 1)); skirt.position.y = 4.2; g.add(skirt);
    var basket = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 2.2), mat("plank", 2, 1)); basket.position.y = .7 + 0; g.add(basket);
    var rim = new THREE.Mesh(new THREE.BoxGeometry(2.5, .2, 2.5), mat("wood", 2, 1)); rim.position.y = 1.4; g.add(rim);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { var rp = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 3.3, 3), flat(0x4a3320)); rp.position.set(c[0] * 1.0, 3.05, c[1] * 1.0); rp.rotation.z = -c[0] * .28; rp.rotation.x = c[1] * .28; g.add(rp); });
    var fl = new THREE.Mesh(new THREE.ConeGeometry(.35, 1, 5), glow(0xffa030)); fl.position.y = 3.4; g.add(fl); g.userData.flame = fl;
    return g;
  }
  var balloon = balloonObj("stripes"); balloon.position.set(P.clear.x, 0, P.clear.z - 1); forest.add(balloon); box(balloon.position.x, balloon.position.z, 1.4, 1.4);
  [[-2.4, 1.6, .8], [2.6, 1.8, .9], [-2.8, -1.2, .7]].forEach(function (s) { var sk = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 0), flat(0xc9a066)); sk.scale.set(1, 1.1, .9); sk.position.set(balloon.position.x + s[0], .6, balloon.position.z + s[1]); forest.add(sk); circ(sk.position.x, sk.position.z, .8); });
  sign("Articleland >", P.clear.x - 6, P.clear.z + 5, .5);

  /* ---------- mare ---------- */
  var pond = new THREE.Mesh(new THREE.CircleGeometry(P.pond.r, 14), flat(0x3a86c8, { emissive: 0x0a2a4a, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); pond.rotation.x = -Math.PI / 2; pond.position.set(P.pond.x, .12, P.pond.z); forest.add(pond);
  var shore = new THREE.Mesh(new THREE.RingGeometry(P.pond.r - .2, P.pond.r + 1.2, 14), mat("dirt", 4, 1, OV)); shore.rotation.x = -Math.PI / 2; shore.position.set(P.pond.x, .09, P.pond.z); forest.add(shore);
  var ripples = []; for (var rp = 0; rp < 3; rp++) { var rg = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 12), new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: .5, side: THREE.DoubleSide })); rg.rotation.x = -Math.PI / 2; forest.add(rg); ripples.push({ m: rg, t: rp * 1.2, x: P.pond.x + rr(-3, 3), z: P.pond.z + rr(-3, 3) }); }
  circ(P.pond.x, P.pond.z, P.pond.r - 1);
  for (var l = 0; l < 6; l++) { var la = l / 6 * Math.PI * 2 + .3, lp = new THREE.Mesh(new THREE.CircleGeometry(.7, 6), flat(0x3f9a3a)); lp.rotation.x = -Math.PI / 2; lp.position.set(P.pond.x + Math.cos(la) * rr(2, 5.5), .16, P.pond.z + Math.sin(la) * rr(2, 5.5)); forest.add(lp); }
  // grenouille
  var frog = new THREE.Group();
  (function () {
    var b = new THREE.Mesh(new THREE.BoxGeometry(.8, .5, .9), flat(0x4fae3f)); b.position.y = .3; frog.add(b);
    var h = new THREE.Mesh(new THREE.BoxGeometry(.7, .4, .5), flat(0x5cbb48)); h.position.set(0, .5, .5); frog.add(h);
    [-.22, .22].forEach(function (x) { var e = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .2), flat(0xffffff)); e.position.set(x, .78, .5); frog.add(e); var p = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1), flat(0x000000)); p.position.set(x, .78, .62); frog.add(p); });
    frog.position.set(P.pond.x - P.pond.r - .3, 0, P.pond.z + 1); frog.rotation.y = 1.2; forest.add(frog);
  })();

  /* ---------- grotte (entree) ---------- */
  (function () {
    var g = new THREE.Group(); g.position.set(P.grotto.x, 0, P.grotto.z); g.rotation.y = Math.atan2(P.clear.x - P.grotto.x, P.clear.z - P.grotto.z);
    var rm = mat("rock", 2, 2);
    [[0, 3, 0, 7.5, 5.5, 6], [-5.5, 2, 1, 4.5, 3.8, 4.5], [5.6, 2, .5, 4.8, 4, 4.8], [-2.4, 6, -1, 4.4, 3, 4], [2.8, 6.4, -.6, 3.6, 2.6, 3.6]].forEach(function (b) {
      var m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rm); m.position.set(b[0], b[1], b[2]); m.scale.set(b[3], b[4], b[5]); g.add(m);
    });
    var hole = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.2), glow(0x050308)); hole.position.set(0, 2.1, 5.2); g.add(hole);
    var arch = new THREE.Mesh(new THREE.CircleGeometry(1.7, 8, 0, Math.PI), glow(0x050308)); arch.position.set(0, 4.2, 5.2); g.add(arch);
    var eyes = new THREE.Group(); [-.35, .35].forEach(function (x) { var e = new THREE.Mesh(new THREE.PlaneGeometry(.25, .14), glow(0xffd24a)); e.position.set(x, 1.6, 5.25); eyes.add(e); }); g.add(eyes); g.userData.eyes = eyes; P.eyes = eyes;
    forest.add(g); circ(P.grotto.x, P.grotto.z, 6.5);
    var gx = P.grotto.x + Math.sin(g.rotation.y) * 8, gz = P.grotto.z + Math.cos(g.rotation.y) * 8; P.grottoDoor = { x: gx, z: gz };
    sign("Grotte", gx + 3.5 * Math.cos(g.rotation.y), gz - 3.5 * Math.sin(g.rotation.y), g.rotation.y);
  })();

  /* ---------- cabane du mongolfier ---------- */
  var hutG = new THREE.Group(); hutG.position.set(P.hut.x, 0, P.hut.z); hutG.rotation.y = Math.PI / 2;   // porte vers +x
  (function () {
    var w = 7.5, d = 6, h = 3.6;
    var body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat("daub", 2, 1), mat("daub", 2, 1), flat(0x3a2a1a), flat(0x3a2a1a), mat("daub", 2, 1), mat("daub", 2, 1)]); body.position.y = h / 2; hutG.add(body);
    var roof = new THREE.Group(), rc = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), mat("thatch", 3, 1)); rc.rotation.y = Math.PI / 4; roof.add(rc); roof.scale.set((w / 2 + .9) * Math.SQRT2, 3.6, (d / 2 + .9) * Math.SQRT2); roof.position.y = h + 1.8; hutG.add(roof);
    var door = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.2), flat(0x5a3a22)); door.position.set(0, 1.1, d / 2 + .03); hutG.add(door);
    var win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glow(0xffd070)); win.position.set(-2.3, 2, d / 2 + .03); hutG.add(win); hutG.userData.win = win;
    var ch = new THREE.Mesh(new THREE.BoxGeometry(.9, 2.4, .9), mat("rock", 1, 2)); ch.position.set(2, h + 2.2, -1); hutG.add(ch);
    // rondins de montgolfiere sur le toit : une corde et un petit ballon decoratif
    var small = new THREE.Mesh(new THREE.SphereGeometry(.9, 8, 6), mat("stripes", 2, 1)); small.position.set(-2.6, h + 3.4, 0); small.scale.y = 1.2; hutG.add(small);
    forest.add(hutG); box(P.hut.x, P.hut.z, 3.1, 3.9);
  })();
  sign("Chez le mongolfier", -46, -6.5, -.4);
  var smoke = []; for (var sm = 0; sm < 8; sm++) { var s = new THREE.Mesh(new THREE.BoxGeometry(.6, .6, .6), flat(0xdddddd, { transparent: true, opacity: .6 })); forest.add(s); smoke.push({ m: s, t: sm / 8 }); }

  /* ---------- canards ---------- */
  function duck(opt) {
    var g = new THREE.Group(), s = opt.s || 1, yel = opt.col || 0xf2d23a;
    var body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1, .9), flat(yel)); body.position.y = 1; g.add(body);
    var tail = new THREE.Mesh(new THREE.BoxGeometry(.5, .35, .5), flat(yel)); tail.position.set(0, 1.3, -.6); g.add(tail);
    var wing = new THREE.Mesh(new THREE.BoxGeometry(.2, .6, .7), flat(opt.wing || 0xd8b020)); wing.position.set(.6, 1, 0); g.add(wing); var w2 = wing.clone(); w2.position.x = -.6; g.add(w2);
    var head = new THREE.Mesh(new THREE.BoxGeometry(.8, .75, .8), flat(yel)); head.position.set(0, 1.95, .2); g.add(head);
    var beak = new THREE.Mesh(new THREE.BoxGeometry(.6, .18, .45), flat(0xf08a1e)); beak.position.set(0, 1.85, .78); g.add(beak);
    [-.22, .22].forEach(function (x) { var e = new THREE.Mesh(new THREE.BoxGeometry(.12, .16, .08), flat(0x111111)); e.position.set(x, 2.1, .62); g.add(e); });
    [-.28, .28].forEach(function (x) { var f = new THREE.Mesh(new THREE.BoxGeometry(.3, .12, .5), flat(0xf08a1e)); f.position.set(x, .08, .1); g.add(f); var l = new THREE.Mesh(new THREE.BoxGeometry(.12, .5, .12), flat(0xf08a1e)); l.position.set(x, .35, .02); g.add(l); });
    if (opt.cap) {
      var st = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, .4, 6), flat(0xf2e8cc)); st.position.set(0, 2.5, .2); g.add(st);
      var cp = new THREE.Mesh(new THREE.SphereGeometry(.8, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), flat(0xd9362b)); cp.position.set(0, 2.6, .2); g.add(cp);
      for (var i = 0; i < 5; i++) { var sp = new THREE.Mesh(new THREE.BoxGeometry(.18, .06, .18), flat(0xffffff)); var an = i / 5 * Math.PI * 2; sp.position.set(Math.cos(an) * .5, 2.95 - Math.abs(Math.cos(an)) * .2, .2 + Math.sin(an) * .5); g.add(sp); }
    }
    if (opt.shawl) { var sh = new THREE.Mesh(new THREE.BoxGeometry(1.3, .4, 1.1), flat(0x7a4a9a)); sh.position.set(0, 1.45, 0); g.add(sh); var bun = new THREE.Mesh(new THREE.IcosahedronGeometry(.28, 0), flat(0xdddddd)); bun.position.set(0, 2.5, .05); g.add(bun); [-.22, .22].forEach(function (x) { var gl = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .05), flat(0x222222)); gl.position.set(x, 2.1, .66); g.add(gl); }); }
    g.scale.setScalar(s); g.position.set(opt.x, 0, opt.z); g.rotation.y = opt.ry || 0; forest.add(g); circ(opt.x, opt.z, .8 * s);
    return g;
  }
  var NPC = {
    mg: duck({ x: -53, z: -11.5, cap: true, s: 1.35, ry: 1.6 }), kid1: duck({ x: -52, z: -8, s: .62, ry: 1.2 }), kid2: duck({ x: -50.5, z: -16.2, s: .55, ry: 2 }),
    gm: duck({ x: -57, z: -7.2, s: 1.1, shawl: true, col: 0xe8dca0, ry: 1.9 })
  };
  var SQ = new THREE.Group();   // ecureuil
  (function () {
    var b = new THREE.Mesh(new THREE.BoxGeometry(.5, .6, .8), flat(0xb8622a)); b.position.y = .5; SQ.add(b);
    var h = new THREE.Mesh(new THREE.BoxGeometry(.45, .45, .45), flat(0xc87438)); h.position.set(0, .9, .35); SQ.add(h);
    var t = new THREE.Mesh(new THREE.BoxGeometry(.3, 1, .35), flat(0xd8864a)); t.position.set(0, 1, -.6); t.rotation.x = -.4; SQ.add(t); SQ.userData.tail = t;
    var nut = new THREE.Mesh(new THREE.IcosahedronGeometry(.16, 0), flat(0x7a4e2a)); nut.position.set(0, .7, .62); SQ.add(nut);
    // son arbre : un grand chene
    oak(P.squirrel.x, P.squirrel.z, 1.7);
    var br = new THREE.Mesh(new THREE.BoxGeometry(2.6, .3, .3), mat("bark", 2, 1)); br.position.set(P.squirrel.x + 1.3, 4.6, P.squirrel.z); forest.add(br);
    SQ.position.set(P.squirrel.x + 2.2, 4.75, P.squirrel.z); SQ.rotation.y = 1.3; SQ.scale.setScalar(1.1); forest.add(SQ);
  })();
  var snail = new THREE.Group();
  (function () {
    var b = new THREE.Mesh(new THREE.BoxGeometry(.9, .22, .3), flat(0xcdbd8a)); b.position.y = .12; snail.add(b);
    var sh = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 0), flat(0xb8622a)); sh.position.set(-.1, .45, 0); snail.add(sh);
    [-.1, .1].forEach(function (z) { var e = new THREE.Mesh(new THREE.BoxGeometry(.05, .3, .05), flat(0x999999)); e.position.set(.45, .35, z); snail.add(e); });
    snail.position.set(P.log.x - 1, 1.05, P.log.z); forest.add(snail);
  })();

  /* ---------- ciel, soleil, nuages, etoiles ---------- */
  var sunM = new THREE.Mesh(new THREE.SphereGeometry(9, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff2a0, fog: false })); sunM.position.set(90, 120, -150); skyObjs.add(sunM);
  var moonM = new THREE.Mesh(new THREE.SphereGeometry(9, 10, 8), new THREE.MeshBasicMaterial({ color: 0xeee6c8, fog: false })); moonM.position.set(-90, 120, -150); skyObjs.add(moonM);
  var starsG = new THREE.BufferGeometry(), sp = []; for (var st = 0; st < 400; st++) { var sa = R() * 6.28, se = .12 + R() * 1.3; sp.push(Math.cos(sa) * Math.cos(se) * 230, Math.sin(se) * 230, Math.sin(sa) * Math.cos(se) * 230); }
  starsG.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); var stars = new THREE.Points(starsG, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false })); skyObjs.add(stars);
  var clouds = []; for (var c = 0; c < 0; c++) {
    var cg = new THREE.Group(), cm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    for (var k = 0; k < 4; k++) { var cb = new THREE.Mesh(new THREE.BoxGeometry(rr(14, 24), rr(4, 7), rr(8, 12)), cm); cb.position.set(k * 10 - 15, rr(-1, 1), rr(-3, 3)); cg.add(cb); }
    cg.position.set(rr(-200, 200), rr(60, 85), rr(-200, 40)); skyObjs.add(cg); clouds.push({ g: cg, v: rr(.8, 2), m: cm });
  }
  var flies = [], flyG = new THREE.BufferGeometry(), fp = new Float32Array(90 * 3); for (var fl = 0; fl < 90; fl++) { var fo = { x: rr(-40, 60), y: rr(.6, 3.5), z: rr(-40, 40), p: R() * 6, s: rr(.3, 1) }; flies.push(fo); fp[fl * 3] = fo.x; fp[fl * 3 + 1] = fo.y; fp[fl * 3 + 2] = fo.z; }
  flyG.setAttribute("position", new THREE.BufferAttribute(fp, 3)); var flyP = new THREE.Points(flyG, new THREE.PointsMaterial({ color: 0xfff08a, size: 3, sizeAttenuation: false, fog: false })); forest.add(flyP);
  var birds = []; for (var b = 0; b < 5; b++) { var bg = new THREE.Group(), bb = new THREE.Mesh(new THREE.BoxGeometry(.7, .25, .3), flat(0x1a1a22)), bw = new THREE.Mesh(new THREE.BoxGeometry(.15, .05, 1.4), flat(0x1a1a22)); bg.add(bb); bg.add(bw); scene.add(bg); birds.push({ g: bg, w: bw, a: R() * 6, r: rr(30, 70), y: rr(24, 40), s: rr(.12, .22) }); }

  function applyTime() {
    var fogC = night ? 0x0d1326 : 0xbfe8ff;
    scene.background = new THREE.Color(night ? 0x0a1022 : 0x8fd0ff); scene.fog.color.setHex(night ? 0x0a1022 : 0xbfe8ff); scene.fog.density = night ? .03 : .016;
    ambient.color.setHex(night ? 0x4a5a9a : 0xffffff); ambient.intensity = night ? .66 : .66; sun.color.setHex(night ? 0x8fa0d8 : 0xffe9b8); sun.intensity = night ? .5 : .66;
    sunM.visible = !night; moonM.visible = night; stars.visible = night; flyP.visible = night || /lucioles=1/.test(location.search);
    clouds.forEach(function (c) { c.m.color.setHex(night ? 0x2a3050 : 0xffffff); });
    hutG.userData.win.material.color.setHex(night ? 0xffd070 : 0xc8a050);
    if (zone === "hub") { scene.fog.density = night ? .0105 : .0075; }
    if (zone === "port" || zone === "isle") { var pcol = night ? 0x0b1a3a : 0x9fd8ff; scene.background = new THREE.Color(pcol); scene.fog.color.setHex(pcol); scene.fog.density = night ? .011 : .006; }
    if (zone === "museum") { scene.background = new THREE.Color(0x14101c); scene.fog.color.setHex(0x14101c); scene.fog.density = .016; ambient.color.setHex(0xffe6c0); ambient.intensity = 1.05; sun.intensity = .15; }
    skyObjs.visible = !(inCave || zone === "museum");
  }

  /* ---------- grotte interieure (salle a part) ---------- */
  var cave = new THREE.Group(), CZ = -500; cave.position.set(0, 0, CZ); cave.visible = false; scene.add(cave);
  var caveLight = new THREE.PointLight(0xffa040, 1.4, 26, 1.6); caveLight.position.set(0, 3, CZ + 1); scene.add(caveLight); caveLight.visible = false;
  var toaster = new THREE.Group(), headMat, bat;
  (function () {
    var rm = mat("rock", 5, 2), fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 28), mat("rock", 6, 7)); fl.rotation.x = -Math.PI / 2; cave.add(fl);
    var ce = new THREE.Mesh(new THREE.PlaneGeometry(24, 28), flat(0x1a1620)); ce.rotation.x = Math.PI / 2; ce.position.y = 7; cave.add(ce);
    [[0, -14, 24, 0], [0, 14, 24, Math.PI], [-12, 0, 28, Math.PI / 2], [12, 0, 28, -Math.PI / 2]].forEach(function (w) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w[2], 7), rm); m.position.set(w[0], 3.5, w[1]); m.rotation.y = w[3]; cave.add(m); });
    for (var i = 0; i < 22; i++) { var s = new THREE.Mesh(new THREE.ConeGeometry(rr(.3, .8), rr(1, 2.6), 5), rm); s.rotation.x = Math.PI; s.position.set(rr(-11, 11), 6.2, rr(-13, 13)); cave.add(s); }
    var tb = new THREE.Mesh(new THREE.BoxGeometry(4.4, .3, 2.2), mat("plank", 3, 1)); tb.position.set(0, 1.3, -2); cave.add(tb);
    [[-2, -1.2], [2, -1.2], [-2, -2.8], [2, -2.8]].forEach(function (l) { var lg = new THREE.Mesh(new THREE.BoxGeometry(.3, 1.3, .3), mat("wood", 1, 2)); lg.position.set(l[0], .65, l[1]); cave.add(lg); });
    var body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.3, 1.6), flat(0xb9bcc4)); body.position.set(0, .65, 0); toaster.add(body);
    var slot = new THREE.Mesh(new THREE.BoxGeometry(2, .05, .3), flat(0x2a1c10)); slot.position.set(-.3, 1.32, 0); toaster.add(slot);
    var lever = new THREE.Mesh(new THREE.BoxGeometry(.2, .55, .3), flat(0xc0392b)); lever.position.set(1.5, .7, 0); toaster.add(lever);
    var hc = document.createElement("canvas"); hc.width = hc.height = 64; var hg = hc.getContext("2d"); hg.fillStyle = "#f0d9a2"; hg.fillRect(0, 0, 64, 64); hg.fillStyle = "#1d1620"; hg.fillRect(0, 0, 64, 12); hg.fillRect(14, 26, 10, 8); hg.fillRect(40, 26, 10, 8); hg.fillStyle = "#fff"; hg.fillRect(16, 27, 6, 6); hg.fillRect(42, 27, 6, 6); hg.fillStyle = "#1d1620"; hg.fillRect(18, 28, 3, 4); hg.fillRect(44, 28, 3, 4); hg.fillRect(26, 48, 14, 3); hg.fillStyle = "#7a4a4a"; hg.fillRect(28, 49, 10, 2);
    var ht = new THREE.CanvasTexture(hc); ht.magFilter = THREE.NearestFilter; headMat = ps1(new THREE.MeshBasicMaterial({ map: ht }));
    var skin = flat(0xe8cf9a), head = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), [skin, skin, skin, skin, headMat, skin]); head.position.set(0, 2, 0); toaster.add(head);
    var plate = new THREE.Mesh(new THREE.BoxGeometry(1.3, .3, .05), label("E. A. Poe", 96, 24, "#c9a24a", "#2a1c10", 12)); plate.position.set(0, .35, .83); toaster.add(plate);
    toaster.position.set(0, 1.45, -2); cave.add(toaster);
    var door = new THREE.Mesh(new THREE.PlaneGeometry(3, 4.4), glow(0x9fd6a0)); door.position.set(0, 2.2, 13.9); door.rotation.y = Math.PI; cave.add(door);
    [-5, 5].forEach(function (x) { var eg = new THREE.Group(); [-.4, .4].forEach(function (o) { var e = new THREE.Mesh(new THREE.PlaneGeometry(.35, .18), glow(0xffd24a)); e.position.set(x + o, 1.8, -13.9); eg.add(e); }); cave.add(eg); });
    bat = new THREE.Mesh(new THREE.BoxGeometry(.6, .15, .3), flat(0x111111)); cave.add(bat);
    var cd = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .4, 5), flat(0xf2e8cc)); cd.position.set(1.6, 1.65, -1.6); cave.add(cd); var cf = new THREE.Mesh(new THREE.ConeGeometry(.1, .3, 4), glow(0xffc060)); cf.position.set(1.6, 2, -1.6); cave.add(cf);
  })();

  /* =====================================================================
     ARTICLELAND (village) — situe loin au sud-ouest du monde, meme groupe
     ===================================================================== */
  var ZA = -1000, ART_SPOTS = [], LOOKERS = [], spinners = [], artWalk = [];
  function aspot(x, z, r, l, f) { ART_SPOTS.push({ x: x, z: z + ZA, r: r, l: l, f: f }); }
  function put(g, x, z, ry) { g.position.set(x, 0, z + ZA); if (ry) g.rotation.y = ry; forest.add(g); return g; }
  function acirc(x, z, r) { circ(x, z + ZA, r); }
  function abox(x, z, hw, hd, ry) { var sw = Math.abs(Math.sin(ry || 0)) > .7; box(x, z + ZA, sw ? hd : hw, sw ? hw : hd); }
  var WIN_ON = glow(0xffd070), WIN_OFF = glow(0x6a7a9a);
  function ribbon(ax, az, bx, bz, w, tex, y) {
    var L = Math.hypot(bx - ax, bz - az), m = new THREE.Mesh(new THREE.PlaneGeometry(w, L + .5), mat(tex, Math.max(1, w / 3), Math.max(1, L / 3), OV)); m.rotation.x = -Math.PI / 2;
    var g = new THREE.Group(); g.add(m); g.rotation.y = Math.atan2(bx - ax, bz - az) + Math.PI; g.position.set((ax + bx) / 2, y || .08, (az + bz) / 2 + ZA); forest.add(g);
  }
  function windowsOn(g, w, d, h, lit) {
    var n = Math.max(1, Math.floor(w / 3.2));
    for (var i = 0; i < n; i++) for (var f = 0; f < (h > 6 ? 2 : 1); f++) {
      [1, -1].forEach(function (sd) { var m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.2), (R() < lit) ? WIN_ON : WIN_OFF); m.position.set(-w / 2 + (i + .5) * w / n, 2.4 + f * 3, sd * (d / 2 + .04)); if (sd < 0) m.rotation.y = Math.PI; if (!(sd > 0 && i === Math.floor(n / 2) && f === 0 && n % 2 === 1)) g.add(m); });
    }
  }
  function planksign(g, text, x, y, z, w) {
    var pl = new THREE.Mesh(new THREE.BoxGeometry(w || 3.2, .9, .14), [flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), label(text, 192, 48, "#d8ac70", "#3a2412", 17), label(text, 192, 48, "#d8ac70", "#3a2412", 17)]); pl.position.set(x, y, z); g.add(pl); return pl;
  }
  function bld(o) {
    var g = new THREE.Group(), w = o.w, d = o.d, h = o.h, sides = mat(o.wall, Math.max(1, w / 4), Math.max(1, h / 4)), top = flat(0x2a2020);
    var body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat(o.wall, d / 4, h / 4), mat(o.wall, d / 4, h / 4), top, top, sides, sides]); body.position.y = h / 2; g.add(body);
    var rg = new THREE.Group(), rc = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), mat(o.roof || "tile", 3, 1)); rc.rotation.y = Math.PI / 4; rg.add(rc);
    rg.scale.set((w / 2 + .9) * Math.SQRT2, o.rh || 3.2, (d / 2 + .9) * Math.SQRT2); rg.position.y = h + (o.rh || 3.2) / 2 - .02; g.add(rg);
    windowsOn(g, w, d, h, o.lit == null ? .6 : o.lit);
    var door = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.4), flat(o.door || 0x4a2f1a)); door.position.set(0, 1.2, d / 2 + .05); g.add(door);
    if (o.chimney !== false) { var ch = new THREE.Mesh(new THREE.BoxGeometry(1, 3, 1), mat("stonew", 1, 2)); ch.position.set(w / 4, h + 2.2, -d / 4); g.add(ch); }
    if (o.sign) planksign(g, o.sign, 0, h * .62 + .6, d / 2 + .15, Math.min(w - .6, 4.4));
    put(g, o.x, o.z, o.ry); abox(o.x, o.z, w / 2 + .3, d / 2 + .3, o.ry); return g;
  }
  function human(o) {
    var g = new THREE.Group(), s = o.s || 1, skin = flat(o.skin || 0xf0c8a0), shirt = flat(o.shirt || 0x4a6aa8), pants = flat(o.pants || 0x3a3a4a);
    [-.22, .22].forEach(function (x) { var l = new THREE.Mesh(new THREE.BoxGeometry(.34, .9, .34), pants); l.position.set(x, .45, 0); g.add(l); });
    var t = new THREE.Mesh(new THREE.BoxGeometry(.95, 1.05, .5), shirt); t.position.y = 1.4; g.add(t);
    [-.64, .64].forEach(function (x) { var a = new THREE.Mesh(new THREE.BoxGeometry(.28, .95, .28), shirt); a.position.set(x, 1.35, 0); g.add(a); var hd = new THREE.Mesh(new THREE.BoxGeometry(.26, .26, .26), skin); hd.position.set(x, .8, 0); g.add(hd); });
    var hd2 = new THREE.Mesh(new THREE.BoxGeometry(.66, .66, .62), skin); hd2.position.y = 2.25; g.add(hd2);
    [-.16, .16].forEach(function (x) { var e = new THREE.Mesh(new THREE.BoxGeometry(.1, .12, .06), flat(0x111111)); e.position.set(x, 2.3, .33); g.add(e); });
    if (o.hat === "sombrero") { var br = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, .07, 10), flat(0xe0b03a)); br.position.y = 2.62; g.add(br); var cr = new THREE.Mesh(new THREE.ConeGeometry(.45, .55, 8), flat(0xf2c94c)); cr.position.y = 2.95; g.add(cr); }
    if (o.hat === "cap") { var cp = new THREE.Mesh(new THREE.BoxGeometry(.72, .22, .72), flat(o.hatc || 0xd63384)); cp.position.y = 2.65; g.add(cp); }
    if (o.hat === "hair") { var hr = new THREE.Mesh(new THREE.BoxGeometry(.72, .2, .68), flat(o.hatc || 0x4a2f1a)); hr.position.y = 2.65; g.add(hr); }
    if (o.apron) { var ap = new THREE.Mesh(new THREE.BoxGeometry(.8, .95, .05), flat(0x2a1c10)); ap.position.set(0, 1.2, .28); g.add(ap); }
    g.scale.setScalar(s); put(g, o.x, o.z, o.ry); LOOKERS.push(g); acirc(o.x, o.z, .8 * s); return g;
  }
  function horse(x, z, ry, col, mane) {
    var g = new THREE.Group(), m = flat(col), body = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 2.2), m); body.position.y = 1.5; g.add(body);
    [[-.35, -.85], [.35, -.85], [-.35, .85], [.35, .85]].forEach(function (p) { var l = new THREE.Mesh(new THREE.BoxGeometry(.25, 1.1, .25), m); l.position.set(p[0], .55, p[1]); g.add(l); });
    var neck = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.1, .6), m); neck.position.set(0, 2.2, 1.0); neck.rotation.x = -.3; g.add(neck);
    var head = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, 1), m); head.position.set(0, 2.75, 1.45); g.add(head);
    var mn = new THREE.Mesh(new THREE.BoxGeometry(.12, .9, .3), flat(mane)); mn.position.set(0, 2.45, .75); g.add(mn);
    var tl = new THREE.Mesh(new THREE.BoxGeometry(.14, .9, .14), flat(mane)); tl.position.set(0, 1.4, -1.2); tl.rotation.x = .3; g.add(tl);
    put(g, x, z, ry); acirc(x, z, 1.1); return g;
  }

  /* --- sol --- */
  var aGround = new THREE.Mesh(new THREE.PlaneGeometry(320, 320, 32, 32), mat("grass", 80, 80)); aGround.rotation.x = -Math.PI / 2; aGround.position.set(0, 0, ZA); forest.add(aGround);
  var plaza = new THREE.Mesh(new THREE.CircleGeometry(14, 16), mat("pave", 5, 5, OV)); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .08, ZA); forest.add(plaza);
  ribbon(0, -48, 0, 44, 6.5, "pave"); ribbon(-34, -4, 34, -4, 6.5, "pave"); ribbon(-34, 38, -6, 38, 4, "dirt"); ribbon(-34, 38, -14, 10, 3.2, "dirt");
  ribbon(34, -4, 62, 26, 4, "dirt"); ribbon(0, 36, 0, 44, 8, "pave");

  /* --- batiments --- */
  bld({ x: -28, z: -4, w: 10, d: 8, h: 6, ry: Math.PI / 2, wall: "wood2", roof: "tile", sign: "Taverne de Dove", lit: .9 });
  bld({ x: 28, z: -4, w: 9, d: 8, h: 5, ry: -Math.PI / 2, wall: "stonew", roof: "slate", sign: "Forge", lit: .3, door: 0x1a1210 });
  bld({ x: -18, z: -26, w: 8, d: 7, h: 5, ry: 0, wall: "pink", roof: "tile", sign: "Boutique de Dave", door: 0x7a2a5a, lit: .9 });
  bld({ x: 18, z: -26, w: 8, d: 7, h: 5, ry: 0, wall: "daub", roof: "thatch", sign: "Maison", lit: .6 });
  // grange
  (function () { var g = bld({ x: 50, z: 0, w: 11, d: 14, h: 5.5, ry: -Math.PI / 2, wall: "redwood", roof: "slate", rh: 3.6, chimney: false, lit: 0, sign: "Grange" }); var x1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, .06), mat("daub", 1, 1)); x1.position.set(0, 1.9, 7.1); g.add(x1); })();
  // gare
  (function () {
    bld({ x: 0, z: 44, w: 22, d: 8, h: 6, ry: Math.PI, wall: "brick", roof: "slate", sign: "GARE", lit: .8, chimney: false, rh: 2.6 });
    var cl = new THREE.Mesh(new THREE.CircleGeometry(1.1, 10), glow(0xf2e8cc)); cl.position.set(0, 7.6, -4.1); cl.rotation.y = Math.PI; var gg = new THREE.Group(); forest.add(gg); gg.position.set(0, 0, 44 + ZA); gg.rotation.y = Math.PI; var cl2 = new THREE.Mesh(new THREE.CircleGeometry(1.1, 10), glow(0xf2e8cc)); cl2.position.set(0, 7.6, 4.2); gg.add(cl2); var h1 = new THREE.Mesh(new THREE.BoxGeometry(.1, .7, .05), glow(0x222222)); h1.position.set(0, 7.75, 4.25); gg.add(h1);
    var pf = new THREE.Mesh(new THREE.BoxGeometry(40, .5, 5), mat("pave", 8, 1)); pf.position.set(0, .25, 50 + ZA); forest.add(pf);
    [53.4, 56.6].forEach(function (z) { var rl = new THREE.Mesh(new THREE.BoxGeometry(70, .22, .22), flat(0x555560)); rl.position.set(0, .3, z + ZA); forest.add(rl); });
    for (var i = -34; i < 36; i += 2.2) { var sl = new THREE.Mesh(new THREE.BoxGeometry(.5, .15, 4.6), mat("wood", 1, 1)); sl.position.set(i, .15, 55 + ZA); forest.add(sl); }
    var lo = new THREE.Group(), bd = new THREE.Mesh(new THREE.BoxGeometry(7, 2.4, 2.8), flat(0x1c1c24)); bd.position.y = 2; lo.add(bd); var cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 2.8), flat(0x8c1b2a)); cab.position.set(-3.2, 3.5, 0); lo.add(cab); var ch = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 1.6, 6), flat(0x111111)); ch.position.set(2.6, 3.8, 0); lo.add(ch); var rd = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, .6, 6), flat(0x8c1b2a)); rd.position.set(2.6, 4.8, 0); lo.add(rd);
    [-2.6, 0, 2.6].forEach(function (x) { [-1.5, 1.5].forEach(function (z) { var w = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .25, 8), flat(0x3a3a44)); w.rotation.x = Math.PI / 2; w.position.set(x, .6, z); lo.add(w); }); });
    put(lo, -22, 55); acirc(-22, 55, 3.6); box(-22, 55 + ZA, 3.8, 1.8);
    aspot(0, 37, 6, "Gare", function () { showDlg("La gare d'Articleland", "Tableau des départs : une seule ligne. Destination : LE HUB. « Le train traverse les couches du monde. Ne regardez pas par la fenêtre. »", [{ l: "Monter dans le train", f: function () { hideDlg(); rideTrain(); } }, { l: "Pas maintenant", f: hideDlg }]); });
    aspot(-22, 49, 5, "Locomotive", function () { say("Locomotive", ["Une locomotive noire et rouge. Elle fait « tchou » quand personne ne la regarde.", "Elle attend le prochain départ. Depuis très longtemps."]); });
  })();
  // eglise
  (function () {
    var g = new THREE.Group(), nave = new THREE.Mesh(new THREE.BoxGeometry(8, 8, 14), mat("stonew", 2, 2)); nave.position.y = 4; g.add(nave);
    var rg = new THREE.Group(), rc = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), mat("slate", 3, 1)); rc.rotation.y = Math.PI / 4; rg.add(rc); rg.scale.set(5.8 * Math.SQRT2, 4, 9 * Math.SQRT2); rg.position.y = 10; g.add(rg);
    var tw = new THREE.Mesh(new THREE.BoxGeometry(5, 16, 5), mat("stonew", 1, 3)); tw.position.set(0, 8, 9.5); g.add(tw);
    var sp = new THREE.Mesh(new THREE.ConeGeometry(3.6, 8, 4), mat("slate", 2, 2)); sp.rotation.y = Math.PI / 4; sp.position.set(0, 20, 9.5); g.add(sp);
    var cr1 = new THREE.Mesh(new THREE.BoxGeometry(.2, 1.8, .2), flat(0xe8c050)); cr1.position.set(0, 25, 9.5); g.add(cr1); var cr2 = new THREE.Mesh(new THREE.BoxGeometry(1, .2, .2), flat(0xe8c050)); cr2.position.set(0, 25.2, 9.5); g.add(cr2);
    var dr = new THREE.Mesh(new THREE.PlaneGeometry(2, 3.4), flat(0x4a2f1a)); dr.position.set(0, 1.7, 12.04); g.add(dr);
    var bl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), glow(0x0a0612)); bl.position.set(0, 14, 12.04); g.add(bl);
    var colors = [0xc23447, 0x3a86c8, 0xe8c050]; for (var i = 0; i < 3; i++) [-1, 1].forEach(function (sd) { var w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.4), glow(colors[i])); w.position.set(sd * 4.04, 4.2, -4 + i * 3.6); w.rotation.y = sd * Math.PI / 2; g.add(w); });
    put(g, -44, -28); abox(-44, -28, 4.4, 7.4, 0); abox(-44, -18.5, 2.8, 2.8, 0);
    aspot(-44, -14, 6, "Église", function () { tone(196, 3, "sine", .1); tone(294, 3, "sine", .06); tone(392, 2.5, "sine", .04); say("L'église", ["Les cloches sonnent trois coups. Ding. Dong. Ding.", "Le curé n'est pas là. Mais la cloche sonne quand même. Personne ne s'en inquiète."]); });
  })();
  // chateau
  (function () {
    var g = new THREE.Group(), keep = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 11), mat("stonew", 4, 4)); keep.position.y = 8; g.add(keep);
    for (var i = -7; i <= 7; i += 2) { [-5, 5].forEach(function (z) { var c = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), mat("stonew", 1, 1)); c.position.set(i, 16.6, z); g.add(c); }); }
    [[-10, -6], [10, -6], [-10, 8], [10, 8]].forEach(function (p) {
      var t = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 20, 8), mat("stonew", 3, 4)); t.position.set(p[0], 10, p[1]); g.add(t);
      var c = new THREE.Mesh(new THREE.ConeGeometry(4, 6, 8), mat("tile", 3, 1)); c.position.set(p[0], 23, p[1]); g.add(c);
      var fp = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.6, .12), flat(0x5a3a22)); fp.position.set(p[0], 27.2, p[1]); g.add(fp); var fl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1), new THREE.MeshBasicMaterial({ color: 0xc23447, side: THREE.DoubleSide })); fl.position.set(p[0] + 1, 27.9, p[1]); g.add(fl);
      acirc(p[0] - 0, p[1] - 58, 3.4);
    });
    [[-5.2, 10.5], [5.2, 10.5]].forEach(function (p) { var wl = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 1.4), mat("stonew", 2, 2)); wl.position.set(p[0] - 0, 3.5, 8.5); g.add(wl); });
    var gate = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), glow(0x1a1210)); gate.position.set(0, 3, 5.55); g.add(gate); var ga = new THREE.Mesh(new THREE.CircleGeometry(2, 8, 0, Math.PI), glow(0x1a1210)); ga.position.set(0, 6, 5.55); g.add(ga);
    for (var j = 0; j < 4; j++) { var wn = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.6), glow(R() < .5 ? 0xffd070 : 0x6a7a9a)); wn.position.set(-6 + j * 4, 11, 5.55); g.add(wn); }
    put(g, 0, -58); abox(0, -58, 8.3, 5.8, 0);
    aspot(0, -48, 7, "Château", function () { say("Le château", ["Un grand château de pierre. Le pont-levis est levé, mais un panneau dit « Sonner si besoin ». Il n'y a pas de sonnette.", "Quelqu'un vit là-dedans. Les fenêtres allumées changent de place la nuit."]); });
  })();
  // moulin
  (function () {
    var g = new THREE.Group(), t = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.4, 10, 8), mat("daub", 3, 3)); t.position.y = 5; g.add(t);
    var c = new THREE.Mesh(new THREE.ConeGeometry(3.2, 3.6, 8), mat("thatch", 3, 1)); c.position.y = 11.8; g.add(c);
    var dr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.2), flat(0x4a2f1a)); dr.position.set(0, 1.1, 3.4); g.add(dr);
    var bl = new THREE.Group(); for (var i = 0; i < 4; i++) { var arm = new THREE.Group(), bm = new THREE.Mesh(new THREE.BoxGeometry(.3, 8, .15), mat("wood", 1, 2)); bm.position.y = 4.2; arm.add(bm); var sail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5, .08), flat(0xeee4c8)); sail.position.set(.95, 5, .1); arm.add(sail); arm.rotation.z = i * Math.PI / 2; bl.add(arm); }
    bl.position.set(0, 9.4, 3.9); g.add(bl); spinners.push(bl); put(g, 48, -34); acirc(48, -34, 3.6);
    aspot(48, -29, 6, "Moulin", function () { say("Le moulin", ["Les ailes tournent. Il n'y a pas de blé. Il y a seulement du vent, et il est très bien moulu.", "Le meunier a dit : « Je moule tout ce qui passe. » Ça inclut les rumeurs."]); });
  })();
  // forge : forge ouverte, enclume, forgeron
  (function () {
    var g = new THREE.Group(), an = new THREE.Mesh(new THREE.BoxGeometry(1.4, .7, .8), flat(0x2a2a32)); an.position.set(0, 1, 0); g.add(an); var ab = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, .8, 6), mat("bark", 1, 1)); ab.position.y = .4; g.add(ab);
    var fu = new THREE.Mesh(new THREE.BoxGeometry(2, 1.4, 1.4), mat("stonew", 1, 1)); fu.position.set(0, .7, -3); g.add(fu); var emb = new THREE.Mesh(new THREE.BoxGeometry(1.4, .1, .9), glow(0xff6a20)); emb.position.set(0, 1.45, -3); g.add(emb); g.userData.emb = emb;
    put(g, 21.5, -4, 0); window.__forgeEmb = emb; acirc(21.5, -4, .9);
    human({ x: 19.5, z: -1.8, ry: -1.2, shirt: 0x6a3a22, pants: 0x2a2020, hat: "hair", hatc: 0x111111, apron: true, s: 1.2, skin: 0xd8a070 });
    aspot(19.5, -1.8, 5, "Le forgeron", function () { say("Le forgeron", ["Tu veux me défier ? Un jour, petit. Mon marteau est prêt, mais le duel n'est pas encore en 3D.", "Clang ! Clang ! Ça, c'est le bruit de quelqu'un qui travaille. Pas de quelqu'un qui discute."]); tone(660, .12, "square", .08); tone(500, .2, "square", .06, .15); });
  })();
  // dave / dove
  human({ x: -18, z: -20.8, ry: 0, shirt: 0xd63384, pants: 0x3a2a4a, hat: "cap", hatc: 0xd63384, s: 1.1 });
  aspot(-18, -20.8, 5, "Dave", function () { say("Dave", ["Dracula m'a presque tout pris, il ne me reste que 1 seul article.", "Entre, regarde, ne touche pas. Surtout ne touche pas. Je dis ça pour toi."]); });
  human({ x: -21.8, z: -4, ry: 1.57, shirt: 0xe8dca0, pants: 0x4a3020, hat: "hair", hatc: 0xaa4a22, apron: true, s: 1.1 });
  aspot(-21.8, -4, 5, "Dove", function () { say("Dove", ["Bienvenue à la Taverne de Dove ! Ici, on sert à boire, on raconte des histoires, et on joue aux tuyaux. (Le jeu des tuyaux arrive bientôt en 3D.)", "Une chope ? C'est la maison qui offre. Enfin non. Mais c'est l'intention."]); });
  [[-23.2, -7.2], [-23.4, -.8]].forEach(function (p) { var b = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.1, 8), mat("wood", 2, 1)); b.position.set(p[0], .55, p[1] + ZA); forest.add(b); circ(p[0], p[1] + ZA, .8); });
  // fontaine
  (function () {
    var g = new THREE.Group(), base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 1, 10), mat("stonew", 3, 1)); base.position.y = .5; g.add(base);
    var w = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, .1, 10), flat(0x3a86c8, { emissive: 0x0a2a4a })); w.position.y = 1.02; g.add(w);
    var col = new THREE.Mesh(new THREE.CylinderGeometry(.5, .7, 3, 7), mat("stonew", 1, 2)); col.position.y = 2.5; g.add(col); var bw = new THREE.Mesh(new THREE.CylinderGeometry(1.5, .8, .6, 8), mat("stonew", 2, 1)); bw.position.y = 4; g.add(bw);
    var sp = new THREE.Mesh(new THREE.CylinderGeometry(.08, .35, 1.4, 5), new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: .7 })); sp.position.y = 4.9; g.add(sp); g.userData.sp = sp; window.__fsp = sp;
    put(g, 0, 0); acirc(0, 0, 3.9);
    var coins = 0; aspot(0, 0, 7, "Fontaine à vœux", function () { coins++; tone(1200, .12, "sine", .08); tone(1600, .2, "sine", .06, .08); if (coins === 7) say("Fontaine", ["Plouf. La fontaine te rend une pièce.", "Elle est un peu mouillée. « Maintenant, laisse-moi tranquille », dit-elle."]); else if (coins === 21) say("Fontaine", "Vingt et une pièces ! La fontaine ouvre un compte épargne à ton nom."); else say("Fontaine", "Tu lances une pièce (" + coins + "). Plouf. Tu fais un vœu. Il est secret. Et un peu gênant."); });
  })();
  // mare aux canards
  (function () {
    var cx = -40, cz = 22, pnd = new THREE.Mesh(new THREE.CircleGeometry(9, 14), flat(0x3a86c8, { emissive: 0x0a2a4a, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); pnd.rotation.x = -Math.PI / 2; pnd.position.set(cx, .12, cz + ZA); forest.add(pnd);
    var sh = new THREE.Mesh(new THREE.RingGeometry(8.8, 10.2, 14), mat("dirt", 4, 1, OV)); sh.rotation.x = -Math.PI / 2; sh.position.set(cx, .09, cz + ZA); forest.add(sh); circ(cx, cz + ZA, 8);
    var mum = duck({ x: cx + 3, z: cz + ZA - 2, s: 1.3, ry: 2.4, col: 0xf2d23a }); mum.position.y = .1; var d1 = duck({ x: cx - 3, z: cz + ZA + 3, s: .6, ry: 1 }), d2 = duck({ x: cx - 1, z: cz + ZA + 4.5, s: .55, ry: 1.3 }); LOOKERS.push(mum);
    aspot(cx, cz, 12, "Mère Canard", function () { say("Mère Canard", ["Coin coin. (Traduction : « Gertrude voit tout. »)", "Si tu cherches la vraie mare, prends la montgolfière depuis l'île des Yoleyole.", "Coin. (Elle te regarde d'un air maternel et légèrement inquiet.)"]); });
  })();
  // hippodrome + ecurie + Pedro
  (function () {
    var tx = 74, tz = 40, trk = new THREE.Mesh(new THREE.CircleGeometry(1, 20), mat("dirt", 6, 3, OV)); trk.rotation.x = -Math.PI / 2; trk.scale.set(20, 12, 1); trk.position.set(tx, .08, tz + ZA); forest.add(trk);
    var inf = new THREE.Mesh(new THREE.CircleGeometry(1, 20), mat("grass", 4, 2, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); inf.rotation.x = -Math.PI / 2; inf.scale.set(13, 5.5, 1); inf.position.set(tx, .1, tz + ZA); forest.add(inf);
    for (var i = 0; i < 40; i++) { var a = i / 40 * Math.PI * 2, px = tx + Math.cos(a) * 21.5, pz = tz + Math.sin(a) * 13.5; var po = new THREE.Mesh(new THREE.BoxGeometry(.25, 1.6, .25), mat("wood", 1, 1)); po.position.set(px, .8, pz + ZA); forest.add(po); var a2 = (i + 1) / 40 * Math.PI * 2, nx = tx + Math.cos(a2) * 21.5, nz = tz + Math.sin(a2) * 13.5; var rl = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(nx - px, nz - pz), .15, .12), mat("plank", 3, 1)); rl.position.set((px + nx) / 2, 1.2, (pz + nz) / 2 + ZA); rl.rotation.y = -Math.atan2(nz - pz, nx - px); forest.add(rl); }
    var fl = new THREE.Mesh(new THREE.BoxGeometry(.1, 3.4, .1), flat(0xdddddd)); fl.position.set(tx + 16, 1.7, tz + 9 + ZA); forest.add(fl); var fg = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.2), new THREE.MeshBasicMaterial({ color: 0xeeeeee, side: THREE.DoubleSide })); fg.position.set(tx + 17, 3, tz + 9 + ZA); forest.add(fg);
    bld({ x: 52, z: 24, w: 10, d: 8, h: 4.6, ry: Math.PI / 2 + .4, wall: "redwood", roof: "thatch", sign: "Écurie", lit: .5, chimney: false });
    var hs = [["Tornade", 0x7a4a2a, 0x111111, 1], ["Biscotte", 0xd8b070, 0xf2e8cc, 2], ["Éclair", 0x2a2a30, 0xeeeeee, 3]];
    var hq = { "Tornade": "Tornade est rapide, mais Biscotte a meilleur caractère.", "Biscotte": "Biscotte mâche une carotte. Elle te regarde comme on regarde un cavalier médiocre.", "Éclair": "Éclair adore les carottes. Ne lui dis pas que c'est du pixel art." };
    hs.forEach(function (h, i) { var hx = 58 + i * 3.4, hz = 32 + (i % 2) * 2; horse(hx, hz, 2.2 + i * .3, h[1], h[2]); aspot(hx, hz, 3.2, h[0], function () { tone(500, .15, "sawtooth", .05); tone(380, .2, "sawtooth", .04, .12); say(h[0], hq[h[0]]); }); });
    human({ x: 55, z: 36, ry: 2.8, shirt: 0xc23447, pants: 0x2a2a3a, hat: "sombrero", s: 1.15, skin: 0xd8a070 });
    var PQ = ["¡Hola amigo ! Ici, les chevaux sont mieux coiffés que moi.", "Tornade est rapide, mais Biscotte a meilleur caractère.", "Un bon cavalier, ça martèle le bouton comme un fou !", "Ma mère disait : « Pedro, sois poli avec les chevaux. » Elle parlait de moi.", "Si le bot gagne, c'est qu'il a triché. Si je gagne, c'est du talent.", "Tu as vu la mare, au village ? Les canards me regardent de travers.", "Chaque cheval a son caractère. Éclair, lui, a surtout un caractère de cochon."];
    aspot(55, 36, 4, "Pedro", function () { say("Pedro", ["¡Buenos días, amigo ! Bienvenue à l'hippodrome d'Articleland !"].concat(PQ)); });
    aspot(tx - 14, tz, 8, "Hippodrome", function () { say("L'hippodrome", "Une grande piste ovale, une clôture blanche et un drapeau. La course en 3D arrive bientôt. En attendant, Pedro raconte des histoires."); });
  })();
  // montgolfiere de retour
  var artBalloon = balloonObj("stripes");
  (function () {
    var pad = new THREE.Mesh(new THREE.CircleGeometry(6, 12), mat("dirt", 3, 3, OV)); pad.rotation.x = -Math.PI / 2; pad.position.set(-34, .09, 40 + ZA); forest.add(pad);
    put(artBalloon, -34, 40); box(-34, 40 + ZA, 1.4, 1.4);
    aspot(-34, 40, 6, "Montgolfière rouge (retour à la forêt)", function () { showDlg("La montgolfière rouge", "La nacelle est amarrée au bord du village. Une étiquette : « Prochain départ : la forêt. Montez, on s'occupe du reste. »", [{ l: "Monter à bord", f: function () { hideDlg(); startRide("forest", artBalloon); } }, { l: "Pas maintenant", f: hideDlg }]); });
    var sg = new THREE.Group(); planksign(sg, "Forêt <", 0, 2.4, 0, 2.8); var pp = new THREE.Mesh(new THREE.BoxGeometry(.25, 2.8, .25), mat("wood", 1, 2)); pp.position.y = 1.4; sg.add(pp); put(sg, -28.5, 33, .7); circ(-28.5, 33 + ZA, .4);
  })();
  // personnages rares : Joser (1/3) et KaplouTch (1/2)
  if (Math.random() < 1 / 3 || /joser=1/.test(location.search)) (function () {
    var g = new THREE.Group(), r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), mat("rock", 1, 1)); r.position.y = 1.1; r.scale.set(1.2, 1, 1); g.add(r);
    [-.35, .35].forEach(function (x) { var e = new THREE.Mesh(new THREE.BoxGeometry(.25, .28, .1), glow(0xffffff)); e.position.set(x, 1.4, .95); g.add(e); var p = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .1), glow(0x111111)); p.position.set(x, 1.4, 1.02); g.add(p); });
    put(g, 24, 14, -.5); acirc(24, 14, 1.4); LOOKERS.push(g);
    var JL = ["Good morning ! Je suis Joser, je suis un cailloux.", "CoincoinGertrude est la clef pour gertrudelande.", "Salut ! Veux-tu accéder à ma maison ? (Elle n'est pas encore en 3D. C'est un cailloux, il comprendra.)"];
    aspot(24, 14, 4, "Joser (un cailloux)", function () { say("Joser", JL); });
  })();
  // vegetation du village
  (function () {
    var keep = [[-28, -4, 9], [28, -4, 9], [-18, -26, 8], [18, -26, 8], [50, 0, 11], [0, 44, 16], [-44, -28, 11], [0, -58, 18], [48, -34, 6], [0, 0, 16], [-40, 22, 13], [74, 40, 26], [52, 24, 9], [-34, 40, 9], [22, -64, 3]];
    function ok(x, z) { if (Math.abs(x) < 4.5 && z > -50 && z < 46) return false; if (Math.abs(z + 4) < 4.5 && Math.abs(x) < 36) return false; for (var i = 0; i < keep.length; i++) if (Math.hypot(x - keep[i][0], z - keep[i][1]) < keep[i][2]) return false; return true; }
    var n = 0, t = 0; while (n < 130 && t++ < 3000) { var x = rr(-95, 95), z = rr(-70, 85); if (!ok(x, z)) continue; var r = R(); if (r < .45) oak(x, z + ZA, rr(.9, 1.4)); else if (r < .75) pine(x, z + ZA, rr(.9, 1.3)); else birch(x, z + ZA, rr(.85, 1.2)); n++; }
    for (var a = 0; a < 90; a++) { var an = a / 90 * Math.PI * 2, rad = 100 + R() * 8; if (R() < .5) oak(Math.cos(an) * rad, Math.sin(an) * rad + ZA, rr(1.3, 1.8)); else pine(Math.cos(an) * rad, Math.sin(an) * rad + ZA, rr(1.3, 1.8)); }
    n = 0; t = 0; while (n < 500 && t++ < 5000) { var gx = rr(-98, 98), gz = rr(-98, 98); if (!ok(gx, gz)) continue; iTuft.add(gx, 0, gz + ZA, rr(.7, 1.4), rr(.6, 1.5), rr(.7, 1.4), R() * 6, GREENS[Math.floor(R() * 4)] + 0x101010); n++; }
    n = 0; t = 0; while (n < 140 && t++ < 3000) { var fx = rr(-90, 90), fz = rr(-90, 90); if (!ok(fx, fz)) continue; iStem.add(fx, 0, fz + ZA, 1, rr(.8, 1.3), 1, 0, 0xffffff); iFlow.add(fx, .45, fz + ZA, 1, 1, 1, 0, FC[Math.floor(R() * 6)]); n++; }
    n = 0; t = 0; while (n < 50 && t++ < 3000) { var bx = rr(-90, 90), bz = rr(-90, 90); if (!ok(bx, bz)) continue; iBush.add(bx, .35, bz + ZA, rr(.8, 1.4), rr(.6, .9), rr(.8, 1.4), R() * 6, GREENS[Math.floor(R() * 4)]); n++; }
    // lampadaires & bancs sur les rues
    for (var l = -40; l <= 40; l += 16) [-4.2, 4.2].forEach(function (x) { if (Math.abs(l) < 8) return; var p = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, 3.4, 5), mat("wood", 1, 2)); p.position.set(x, 1.7, l + ZA); forest.add(p); var f = new THREE.Mesh(new THREE.BoxGeometry(.28, .36, .28), glow(0xffc060)); f.position.set(x, 3.5, l + ZA); forest.add(f); });
  })();
  // papillons
  var bflies = []; for (var bf = 0; bf < 8; bf++) { var bg = new THREE.Group(), wa = new THREE.Mesh(new THREE.PlaneGeometry(.5, .35), new THREE.MeshBasicMaterial({ color: [0xff8ab0, 0xffd24a, 0x7ad0ff, 0xb67aff][bf % 4], side: THREE.DoubleSide })); wa.rotation.x = Math.PI / 2; bg.add(wa); forest.add(bg); bflies.push({ g: bg, w: wa, x: rr(-30, 30), z: rr(-20, 30), p: R() * 6, s: rr(.3, .7) }); }

  /* =====================================================================
     LE HUB  (coeur de la realite) + MUSEE SUPREME + Frenegonde
     ===================================================================== */
  var ZH = -2000, ZM = -3000, HUB_SPOTS = [], MUS_SPOTS = [], hubBalloons = [], HUBR = 28.5;
  var FREN_IMG = "data:image/png;base64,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", KAP_IMG = "data:image/webp;base64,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";
  function hspot(x, z, r, l, f) { HUB_SPOTS.push({ x: x, z: z + ZH, r: r, l: l, f: f }); }
  function mspot(x, z, r, l, f) { MUS_SPOTS.push({ x: x, z: z + ZM, r: r, l: l, f: f }); }
  function hput(g, x, z, ry) { g.position.set(x, 0, z + ZH); if (ry) g.rotation.y = ry; forest.add(g); return g; }
  function mput(g, x, y, z, ry) { g.position.set(x, y, z + ZM); if (ry) g.rotation.y = ry; forest.add(g); return g; }
  TEX.marble = mkTex(64, function (g, s) { g.fillStyle = "#757a92"; g.fillRect(0, 0, s, s); spk(g, s, 260, "rgba(80,90,130,.25)", "rgba(255,255,255,.6)"); g.fillStyle = "rgba(150,160,200,.5)"; g.fillRect(0, 0, s, 1); g.fillRect(0, s / 2, s, 1); g.fillRect(0, 0, 1, s); g.fillRect(s / 2, 0, 1, s); for (var i = 0; i < 6; i++) { g.fillStyle = "rgba(140,150,190,.25)"; var x = Math.floor(R() * s), y = Math.floor(R() * s); g.fillRect(x, y, 8 + Math.floor(R() * 10), 1); } });
  TEX.wstone = mkTex(64, function (g, s) { g.fillStyle = "#d9d9e4"; g.fillRect(0, 0, s, s); for (var y = 0; y < s; y += 8) for (var x = (y / 8 % 2) * 8; x < s + 8; x += 16) { var l = 205 + Math.floor(R() * 36); g.fillStyle = "rgb(" + l + "," + l + "," + (l + 10 > 255 ? 255 : l + 10) + ")"; g.fillRect(x + 1, y + 1, 14, 6); } spk(g, s, 120, "rgba(100,110,160,.18)", "rgba(255,255,255,.5)"); });
  TEX.mosaic = mkTex(64, function (g, s) { for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#e8dcc0" : "#3a2a5a"; g.fillRect(x * 8, y * 8, 8, 8); } spk(g, s, 120, "rgba(0,0,0,.18)", "rgba(255,255,255,.25)"); });
  TEX.carpet = mkTex(32, function (g, s) { g.fillStyle = "#7a1a2a"; g.fillRect(0, 0, s, s); g.fillStyle = "#c9a24a"; g.fillRect(0, 0, 3, s); g.fillRect(s - 3, 0, 3, s); spk(g, s, 60, "#5a1020", "#9a2a3a"); });
  var WIN_PALE = glow(0xcfe6ff), WIN_GOLD = glow(0xffd070), GOLD = flat(0xe0b04a, { emissive: 0x4a3410 }), GLOWC = glow(0x7ae0ff);

  /* --- sol --- */
  var hGround = new THREE.Mesh(new THREE.PlaneGeometry(420, 420, 36, 36), mat("pave", 105, 105)); hGround.rotation.x = -Math.PI / 2; hGround.position.set(0, -.02, ZH); forest.add(hGround);
  var hPlaza = new THREE.Mesh(new THREE.CircleGeometry(31, 36), mat("marble", 15, 15, OV)); hPlaza.rotation.x = -Math.PI / 2; hPlaza.position.set(0, .06, ZH); forest.add(hPlaza);
  [[8, 8.8], [16, 16.6], [26, 27]].forEach(function (r) { var rg = new THREE.Mesh(new THREE.RingGeometry(r[0], r[1], 48), flat(0xe0b04a, { emissive: 0x3a2808, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); rg.rotation.x = -Math.PI / 2; rg.position.set(0, .1, ZH); forest.add(rg); });
  for (var sa = 0; sa < 8; sa++) { var ln = new THREE.Mesh(new THREE.PlaneGeometry(.5, 18), flat(0xe0b04a, { emissive: 0x3a2808, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); ln.rotation.x = -Math.PI / 2; ln.rotation.z = sa * Math.PI / 8; ln.position.set(0, .11, ZH); forest.add(ln); }

  /* --- grand chateau blanc : style cathedrale de Milan, tres elance --- */
  var castleGlow = [];
  function pinnacle(g, x, z, h, th, wTop) { var sh = new THREE.Mesh(new THREE.BoxGeometry(th, h, th), mat("wstone", 1, Math.max(1, h / 6))); sh.position.set(x, h / 2, z); g.add(sh); var sp = new THREE.Mesh(new THREE.ConeGeometry(th * .75, th * (wTop || 7), 6), mat("wstone", 1, 2)); sp.position.set(x, h + th * (wTop || 7) / 2, z); g.add(sp); var tip = new THREE.Mesh(new THREE.IcosahedronGeometry(th * .28, 0), GLOWC); tip.position.set(x, h + th * (wTop || 7) + th * .2, z); g.add(tip); castleGlow.push(tip); }
  function pointedWin(g, x, y, z, w, h, mt) { var rc = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); rc.position.set(x, y, z); g.add(rc); var tr = new THREE.Mesh(new THREE.CircleGeometry(w * .62, 3), mt); tr.rotation.z = Math.PI / 2; tr.scale.set(1, 1.4, 1); tr.position.set(x, y + h / 2 + w * .22, z); g.add(tr); }
  (function castle() {
    var g = new THREE.Group(), CZ0 = -48;
    var wm = function (rx, ry) { return mat("wstone", rx, ry); };
    var plinth = new THREE.Mesh(new THREE.BoxGeometry(64, 2.4, 40), wm(12, 1)); plinth.position.set(0, 1.2, CZ0); g.add(plinth);
    var steps = new THREE.Mesh(new THREE.BoxGeometry(34, 1.2, 6), wm(6, 1)); steps.position.set(0, .6, CZ0 + 22.5); g.add(steps);
    var hall = new THREE.Mesh(new THREE.BoxGeometry(40, 30, 24), wm(8, 6)); hall.position.set(0, 17.4, CZ0); g.add(hall);
    // facade : rangees de contreforts et pinacles tres fins
    for (var i = -9; i <= 9; i++) { var x = i * 2.1, k = Math.abs(i), h = 31 + (9 - k) * 1.6 + (i % 2 ? 0 : 3); pinnacle(g, x, CZ0 + 12.3, h, .9, 8 + (9 - k) * .5); }
    // fenetres gothiques en lancette sur la facade
    for (var w = -8; w <= 8; w++) if (Math.abs(w) > 1) { var wx = w * 2.1 + 1.05; pointedWin(g, wx, 16, CZ0 + 12.1, 1.1, 8, (w % 2) ? WIN_PALE : WIN_GOLD); pointedWin(g, wx, 26, CZ0 + 12.1, .9, 3.6, WIN_PALE); }
    var portal = new THREE.Mesh(new THREE.PlaneGeometry(6, 10), glow(0x120a24)); portal.position.set(0, 7.4, CZ0 + 12.15); g.add(portal); var pa = new THREE.Mesh(new THREE.CircleGeometry(3.4, 3), glow(0x120a24)); pa.rotation.z = Math.PI / 2; pa.scale.set(1, 1.7, 1); pa.position.set(0, 14.6, CZ0 + 12.15); g.add(pa);
    var frame = new THREE.Mesh(new THREE.BoxGeometry(7, .5, .5), GOLD); frame.position.set(0, 2.9, CZ0 + 12.4); g.add(frame);
    var rose = new THREE.Mesh(new THREE.CircleGeometry(3.4, 12), glow(0xffd070)); rose.position.set(0, 24, CZ0 + 12.2); g.add(rose); var rose2 = new THREE.Mesh(new THREE.CircleGeometry(1.6, 10), glow(0x7ab8ff)); rose2.position.set(0, 24, CZ0 + 12.25); g.add(rose2);
    // tour centrale colossale + fleche vertigineuse
    var ct = new THREE.Mesh(new THREE.BoxGeometry(10, 46, 10), wm(2, 10)); ct.position.set(0, 23, CZ0 - 2); g.add(ct);
    var cs = new THREE.Mesh(new THREE.ConeGeometry(5.6, 74, 8), wm(2, 8)); cs.position.set(0, 83, CZ0 - 2); g.add(cs);
    var cg = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 0), GLOWC); cg.position.set(0, 122, CZ0 - 2); g.add(cg); castleGlow.push(cg);
    for (var ring = 0; ring < 4; ring++) { var rr2 = new THREE.Mesh(new THREE.TorusGeometry(4.4 - ring * .8, .18, 4, 8), GOLD); rr2.rotation.x = Math.PI / 2; rr2.position.set(0, 52 + ring * 9, CZ0 - 2); g.add(rr2); }
    pointedWin(g, 0, 38, CZ0 + 3.1, 1.4, 6, WIN_PALE);
    // tours laterales
    [[-14, 2], [14, 2], [-20, -10], [20, -10]].forEach(function (p, i) {
      var th = i < 2 ? 36 : 30, tw = i < 2 ? 6 : 5, t = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw), wm(1, 6)); t.position.set(p[0], th / 2 + 2, CZ0 + p[1]); g.add(t);
      var sp = new THREE.Mesh(new THREE.ConeGeometry(tw * .62, i < 2 ? 40 : 30, 8), wm(1, 6)); sp.position.set(p[0], th + 2 + (i < 2 ? 20 : 15), CZ0 + p[1]); g.add(sp);
      var tp = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 0), GLOWC); tp.position.set(p[0], th + 2 + (i < 2 ? 41 : 31), CZ0 + p[1]); g.add(tp); castleGlow.push(tp);
      pointedWin(g, p[0], th * .6, CZ0 + p[1] + tw / 2 + .05, .9, 5, WIN_GOLD);
      [-1, 1].forEach(function (sx) { var m = new THREE.Mesh(new THREE.ConeGeometry(.5, 5, 5), wm(1, 1)); m.position.set(p[0] + sx * (tw / 2 - .4), th + 4.5, CZ0 + p[1] + tw / 2 - .4); g.add(m); });
    });
    // pinacles flanquant le toit + arcs-boutants volants
    for (var side = -1; side <= 1; side += 2) for (var j = 0; j < 5; j++) {
      var zz = CZ0 + 8 - j * 5, px = side * 24.5; pinnacle(g, px, zz, 22 + (j % 2) * 4, 1.4, 7);
      var fb = new THREE.Mesh(new THREE.BoxGeometry(5.2, .9, .9), wm(2, 1)); fb.position.set(side * 22.1, 24, zz); fb.rotation.z = -side * .38; g.add(fb);
      var wn = new THREE.Mesh(new THREE.BoxGeometry(.2, 6, .2), flat(0xb8b8d0)); wn.position.set(side * 20.2, 28, zz);
      pointedWin(g, side * 20.15, 18, zz, 1.1, 7, WIN_PALE); g.children[g.children.length - 1].rotation.y = side * Math.PI / 2; g.children[g.children.length - 2].rotation.y = side * Math.PI / 2;
    }
    // statues dorees le long du toit
    for (var q = -7; q <= 7; q++) { var st = new THREE.Mesh(new THREE.BoxGeometry(.6, 1.6, .6), GOLD); st.position.set(q * 2.4, 32.2 + (q % 2) * .3, CZ0 + 10.6); g.add(st); }
    hput(g, 0, 0);
    hspot(0, -29, 8, "Le Grand Château Blanc", function () { say("Le Grand Château Blanc", ["Mille flèches de marbre blanc montent vers un ciel qui ne les atteint jamais. La plus haute porte un cristal qui bleuit la nuit.", "Les portes sont closes. Une plaque dorée : « Ouvert quand Gertrude le décide. Personne ne sait quand. »", "On dit que ses fondations descendent plus bas que les couches du monde 2D."]); });
  })();

  /* --- ville imposante autour de la place (on n'y entre pas) --- */
  (function city() {
    function hb(x, z, w, d, h, tex, roofTex, roofCol) {
      var g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat(tex, d / 4, h / 4), mat(tex, d / 4, h / 4), flat(0x2a2030), flat(0x2a2030), mat(tex, w / 4, h / 4), mat(tex, w / 4, h / 4)]); body.position.y = h / 2; g.add(body);
      var rg = new THREE.Group(), rc = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), roofCol != null ? flat(roofCol) : mat(roofTex, 3, 1)); rc.rotation.y = Math.PI / 4; rg.add(rc); var rh = h * .5 + 5; rg.scale.set((w / 2 + .8) * Math.SQRT2, rh, (d / 2 + .8) * Math.SQRT2); rg.position.y = h + rh / 2 - .02; g.add(rg);
      var n = Math.max(1, Math.floor(w / 3.6)), rows = Math.max(1, Math.floor(h / 6));
      for (var r = 0; r < rows; r++) for (var i = 0; i < n; i++) { var wm2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.5), R() < .65 ? WIN_GOLD : WIN_OFF); wm2.position.set(-w / 2 + (i + .5) * w / n, 3 + r * 5.4, d / 2 + .05); g.add(wm2); }
      return g;
    }
    var roofs = [0x2f7a9a, 0x3a5aa8, 0x2a8a7a, 0x6a4aa8, 0x8a3a5a];
    [[40, 22], [52, 28], [66, 36]].forEach(function (rw, ri) {
      var step = (rw[0] === 40 ? 9 : 11) / rw[0]; var skip = [Math.PI / 2, -Math.PI / 2 + 0, 0, Math.PI];  // rues vers E, O, S ; N = chateau
      for (var a = 0; a < Math.PI * 2; a += step * (1 + (R() - .5) * .2)) {
        var dN = Math.abs(Math.atan2(Math.sin(a - (-Math.PI / 2)), Math.cos(a - (-Math.PI / 2)))); if (dN < .62) continue;  // zone du chateau
        var inStreet = false; [0, Math.PI, Math.PI / 2].forEach(function (s) { var d = Math.abs(Math.atan2(Math.sin(a - s), Math.cos(a - s))); if (d < .13 + (ri ? .03 : 0)) inStreet = true; }); if (inStreet) continue;
        var x = Math.cos(a) * rw[0], z = Math.sin(a) * rw[0], w = 8 + R() * 3, d = 8 + R() * 3, h = 12 + R() * rw[1] + ri * 4;
        var g = hb(0, 0, w, d, h, R() < .7 ? "wstone" : "daub", "tile", roofs[Math.floor(R() * roofs.length)]); g.rotation.y = Math.atan2(-x, -z); hput(g, x, z);
        if (ri === 0 && h > 20) { var sp = new THREE.Mesh(new THREE.ConeGeometry(.9, 7, 5), GOLD); sp.position.set(0, h + h * .5 + 8, 0); g.add(sp); }
      }
    });
    // grilles fermees au bout des rues
    [[0, "est"], [Math.PI, "ouest"], [Math.PI / 2, "sud"]].forEach(function (s) {
      var a = s[0], gx = Math.cos(a) * 33, gz = Math.sin(a) * 33, g = new THREE.Group();
      [-4, 4].forEach(function (o) { var p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 10, 1.4), mat("wstone", 1, 3)); p.position.set(o, 5, 0); g.add(p); var c = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3, 6), GOLD); c.position.set(o, 11.6, 0); g.add(c); });
      for (var b = -3.4; b <= 3.4; b += .8) { var bar = new THREE.Mesh(new THREE.BoxGeometry(.12, 8, .12), GOLD); bar.position.set(b, 4, 0); g.add(bar); }
      var ar = new THREE.Mesh(new THREE.BoxGeometry(9, .5, .6), GOLD); ar.position.set(0, 8.2, 0); g.add(ar);
      g.rotation.y = -a + Math.PI / 2; hput(g, gx, gz);
      hspot(Math.cos(a) * 28, Math.sin(a) * 28, 4.5, "Grille fermée", function () { say("La grille", ["Une haute grille dorée, fermée à clef. De l'autre côté, la rue monte vers la ville... mais personne n'y a jamais mis le pied.", "On dit qu'ici, seule la place est réelle. Le reste de la ville n'est que le décor d'une idée."]); });
    });
  })();

  /* --- statue de Gertrude au centre --- */
  var gertrude = null;
  (function () {
    var ped = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 3.6, 8), mat("wstone", 3, 1)); ped.position.set(0, 1.8 + .12, ZH + 4); forest.add(ped);
    var tp = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, .5, 8), GOLD); tp.position.set(0, 3.8, ZH + 4); forest.add(tp);
    gertrude = duck({ x: 0, z: ZH + 4, s: 3.6, ry: 0, col: 0xffd24a, wing: 0xe0a020, cap: false }); gertrude.position.y = 4; circ(0, ZH + 4, 4.2);
    var crown = new THREE.Mesh(new THREE.ConeGeometry(.5, .5, 5), GOLD); crown.position.set(0, 2.7, .2); gertrude.add(crown);
    var plate = new THREE.Mesh(new THREE.BoxGeometry(3.4, .8, .1), label("GERTRUDE", 128, 32, "#e0b04a", "#3a2412", 16)); plate.position.set(0, 1.9, ZH + 7.9); forest.add(plate);
    hspot(0, 4, 6.5, "Statue de Gertrude", function () { say("Statue de Gertrude", ["Un grand canard en or, couronné, sur un piédestal. La plaque dit : « GERTRUDE — Grand Zglebeulp suprême. »", "Le canard te regarde. Tu as l'impression qu'il connaît le prix de ta dernière baguette."]); });
  })();

  /* --- quai d'arrivee du train --- */
  (function () {
    var g = new THREE.Group(), pf = new THREE.Mesh(new THREE.BoxGeometry(14, .5, 5), mat("pave", 3, 1)); pf.position.y = .3; g.add(pf);
    var pl = new THREE.Mesh(new THREE.BoxGeometry(.3, 4, .3), mat("wood", 1, 2)); pl.position.set(-5, 2.2, 0); g.add(pl); planksign(g, "Quai — Articleland", -5, 4.4, .18, 4);
    var sg = new THREE.Mesh(new THREE.BoxGeometry(5, .3, 5), mat("wstone", 2, 2)); sg.position.set(0, 4.6, -1); sg.scale.set(2.6, 1, 1); g.add(sg);
    hput(g, 0, 33, Math.PI);
    hspot(0, 26.5, 5, "Quai du train", function () { say("Quai", ["Le train d'Articleland vient de repartir. Il ne s'arrête ici que pour déposer des voyageurs.", "Pour aller ailleurs, il faut une montgolfière. Elles attendent autour de la place."]); });
  })();

  /* --- montgolfieres de destination --- */
  (function () {
    var DESTS = [
      { a: -2.6, name: "Forêt", tex: "stripes", col: 0x6fcf6a, go: function () { startRide("forest", hubBalloons[0]); } },
      { a: -1.95, name: "Articleland", tex: "stripes", col: null, go: function () { startRide("art", hubBalloons[1]); } },
      { a: -1.3, name: "Fungan", tex: "spore", col: null, go: function () { startRide("fungan", hubBalloons[2]); } },
      { a: 0.3, name: "Île des Yoleyole", tex: "stripes", col: 0x7ab8ff, go: null },
      { a: 0.95, name: "Port de Gertrude", tex: "stripes", col: 0xe0b04a, go: function () { startRide("port", hubBalloons[4]); } }
    ];
    var R2 = 21;
    DESTS.forEach(function (d, i) {
      var b = balloonObj(d.tex, d.col), bx = Math.cos(d.a + Math.PI) * R2 * 0 + 0;
      var ang = [-2.55, -2.0, -1.45, 1.35, 1.9][i], x = Math.cos(ang) * 22, z = Math.sin(ang) * 22 + 2; if (i >= 3) { x = Math.cos(ang) * 22; z = Math.sin(ang) * 22; }
      hput(b, x, z, ang + Math.PI / 2); b.scale.setScalar(.9); hubBalloons.push(b); box(x, z + ZH, 1.5, 1.5);
      var sg = new THREE.Group(); planksign(sg, d.name, 0, 2.4, 0, 3.6); var pp = new THREE.Mesh(new THREE.BoxGeometry(.25, 2.8, .25), mat("wood", 1, 2)); pp.position.y = 1.4; sg.add(pp); hput(sg, x + Math.cos(ang + Math.PI / 2) * 3.4, z + Math.sin(ang + Math.PI / 2) * 3.4, -ang - Math.PI / 2 + Math.PI);
      hspot(x, z, 5.5, "Montgolfière : " + d.name, function () {
        if (d.go) showDlg("Montgolfière — " + d.name, d.name === "Fungan" ? "La montgolfière spéciale à spores. « Pour Fungan, la grande ville. N'oubliez pas de ne pas respirer trop fort. »" : "Une montgolfière amarrée au bord de la place. Étiquette : « Départ immédiat pour " + d.name + ". »", [{ l: "Monter à bord", f: function () { hideDlg(); d.go(); } }, { l: "Pas maintenant", f: hideDlg }]);
        else say("Montgolfière — " + d.name, "« " + d.name + " existe sur le site 2D, mais pas encore en 3D. Revenez bientôt : le pilote est en retard, comme toujours. »");
      });
    });
  })();

  /* --- Musee supreme (facade) --- */
  (function () {
    var g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(16, 11, 12), mat("wstone", 4, 3)); body.position.y = 5.5; g.add(body);
    var ped = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 3), mat("wstone", 2, 1)); ped.rotation.z = 0; ped.rotation.y = Math.PI / 2; var pg = new THREE.Group(); pg.add(ped); pg.scale.set(9.4, 3.2, 1); pg.position.set(0, 12.6, 6.1); g.add(pg);
    var pr = new THREE.Mesh(new THREE.BoxGeometry(17, .8, 1.2), mat("wstone", 4, 1)); pr.position.set(0, 11.4, 6.2); g.add(pr);
    for (var i = -3; i <= 3; i += 2) { var c = new THREE.Mesh(new THREE.CylinderGeometry(.55, .65, 10, 8), mat("wstone", 1, 3)); c.position.set(i * 2.2, 5.2, 6.8); g.add(c); }
    var dr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6), glow(0x2a1a3a)); dr.position.set(0, 3, 6.08); g.add(dr);
    planksign(g, "MUSÉE SUPRÊME", 0, 9.6, 7.5, 7.4);
    var gl = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 0), GLOWC); gl.position.set(0, 15.2, 6.1); g.add(gl); castleGlow.push(gl);
    var ry = Math.atan2(-22, -1); hput(g, 22, 2, -Math.PI / 2 - .12); box(22, 2 + ZH, 6.4, 8.6);
    hspot(15.2, 2, 5, "Musée suprême — entrer", function () { showDlg("Le Musée suprême", "Un grand bâtiment à colonnes. L'entrée est gratuite pour qui a déjà traversé une faille.", [{ l: "Entrer", f: function () { hideDlg(); enterMuseum(); } }, { l: "Plus tard", f: hideDlg }]); });
  })();

  /* --- Frenegonde (2D dans le monde 3D) --- */
  var fren = null, frenMet = false; try { frenMet = localStorage.getItem("yy3d_fren_met_v1") === "1"; } catch (e) {}
  (function () {
    var tx = new THREE.TextureLoader().load(FREN_IMG); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestFilter;
    fren = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.8), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .35, side: THREE.DoubleSide })); fren.position.set(0, 2.8 + .15, ZH + 15);
    forest.add(fren); circ(0, ZH + 15, .8);
    var sh = new THREE.Mesh(new THREE.CircleGeometry(1.4, 8), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .25 })); sh.rotation.x = -Math.PI / 2; sh.position.set(0, .14, ZH + 15); forest.add(sh);
    hspot(0, 15, 6, "Frenegonde", function () { frenTalk(frenMet); });
  })();
  var FREN_INTRO = [
    "Salut, c'est Frenegonde. Tu te souviens de moi ?",
    "Comme tu le vois, le monde 3D est bien différent du monde 2D. Le hub n'existe pas dans le monde 2D, mais ici, il existe.",
    "C'est normal : nous sommes dans le cœur de la réalité, à la croisée des couches interdimensionnelles. Ce lieu est une création du Zglebeulps suprême (ou Gertrude, si tu préfères).",
    "Il y a des choses nouvelles que l'on peut faire ici, et que l'on ne peut pas faire ailleurs dans le monde 2D ! Par exemple, on peut visiter le musée suprême. Mais tu pourras voir par toi-même."
  ];
  var FREN_AFTER = ["Les montgolfières autour de la place t'emmènent un peu partout. Choisis bien : certaines destinations sont encore en construction.", "Le musée suprême, c'est le grand bâtiment à colonnes, à droite. Prends ton temps. Rien n'y est jamais vraiment à sa place.", "Tu vois cette statue ? C'est Gertrude. Ne la regarde pas trop longtemps : elle se souvient des regards.", "Le monde 3D est jeune, tu sais. Chaque jour, on y ajoute des choses. Reviens souvent."];
  function frenTalk(short, i) {
    i = i || 0; var L = short ? [pick(FREN_AFTER)] : FREN_INTRO, last = i >= L.length - 1;
    showDlg("Frenegonde", L[i], [{ l: last ? "Merci, Frenegonde" : "Suite ▶︎", f: function () { if (last) { frenMet = true; try { localStorage.setItem("yy3d_fren_met_v1", "1"); } catch (e) {} hideDlg(); } else frenTalk(short, i + 1); } }], FREN_IMG);
  }

  /* --- Maison d'Armalde (hub, cote ouest) : bibliotheque-tourelle, livres flottants, Armalde devant sa porte --- */
  var ARMALDE_IMG = "data:image/png;base64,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";
  var armalde = null, armMet = false, armBooks = [], armSign = null; try { armMet = localStorage.getItem("yy3d_arm_met_v1") === "1"; } catch (e) {}
  (function armaldeHouse() {
    var HX = -22.5, HZ = 4, th = Math.atan2(-HX, -HZ), CT = Math.cos(th), ST = Math.sin(th);
    function w(lx, lz) { return [HX + lx * CT + lz * ST, HZ - lx * ST + lz * CT]; }      // repere de la maison -> repere du hub
    function walls(bw, bh, bd, tex) { var a = mat(tex, bd / 4, bh / 4), b = mat(tex, bw / 4, bh / 4), t = flat(0x2a2030); return [a, a, t, t, b, b]; }
    function B(bw, bh, bd, m, x, y, z) { var o = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m); o.position.set(x, y, z); g.add(o); return o; }
    var g = new THREE.Group(), BLUE = flat(0x3a6ab8), BLUE2 = flat(0x2c4f94), DARK = flat(0x4a2f1a), WOODD = flat(0x3a2412);
    // soubassement, rez-de-chaussee en pierre, etage a colombages en encorbellement
    B(11.2, .6, 9.2, mat("wstone", 3, 1), 0, .3, 0);
    B(9.6, 3.8, 7.6, walls(9.6, 3.8, 7.6, "stonew"), 0, .6 + 1.9, 0);
    B(10.2, 3.4, 8.2, walls(10.2, 3.4, 8.2, "daub"), 0, .6 + 3.8 + 1.7, 0);
    B(10.4, .3, 8.4, WOODD, 0, 4.55, 0);                                              // poutre de l'encorbellement
    // toit en pyramide bleu + lucarne
    var rg = new THREE.Group(), rc = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), BLUE); rc.rotation.y = Math.PI / 4; rg.add(rc);
    rg.scale.set((10.2 / 2 + .9) * Math.SQRT2, 4.8, (8.2 / 2 + .9) * Math.SQRT2); rg.position.y = 7.8 + 2.4 - .02; g.add(rg);
    // grande tourelle ronde (derriere a gauche) + chapeau pointu de sage
    var tw = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 11.6, 8), mat("wstone", 3, 3)); tw.position.set(-4.4, 5.8, -3.1); g.add(tw);
    var hat = new THREE.Mesh(new THREE.ConeGeometry(2.45, 4.6, 8), BLUE2); hat.position.set(-4.4, 11.6 + 2.3, -3.1); g.add(hat);
    var star = new THREE.Mesh(new THREE.IcosahedronGeometry(.55, 0), GOLD); star.position.set(-4.4, 11.6 + 4.9, -3.1); g.add(star); castleGlow.push(star);
    pointedWin(g, -4.4, 5.6, -1.18, 1, 2.6, WIN_GOLD); pointedWin(g, -4.4, 9.4, -1.22, .9, 2, WIN_PALE);
    // cheminee tordue
    B(1.1, 4.2, 1.1, mat("stonew", 1, 2), 3.3, 7.8 + 2.0, -2.2); var ch2 = B(.95, 1.8, .95, mat("stonew", 1, 1), 3.45, 7.8 + 4.9, -2.2); ch2.rotation.z = .2;
    // porte en ogive + poignee doree
    pointedWin(g, 0, .6 + 1.3, 3.84, 1.8, 2.6, DARK); B(.22, .22, .12, GOLD, .6, 1.9, 3.9);
    // fenetres en lancette (rez-de-chaussee et etage) + oculus sous le pignon
    [-3.1, 3.1].forEach(function (x) { pointedWin(g, x, 3.0, 3.84, 1.2, 1.7, WIN_GOLD); pointedWin(g, x * 1.02, 6.3, 4.14, 1.3, 1.9, x < 0 ? WIN_PALE : WIN_GOLD); });
    var oc = new THREE.Mesh(new THREE.CircleGeometry(1.05, 10), WIN_GOLD); oc.position.set(0, 6.6, 4.13); g.add(oc);
    B(2.2, .12, .08, WOODD, 0, 6.6, 4.16); B(.12, 2.2, .08, WOODD, 0, 6.6, 4.16);
    // lanternes de part et d'autre de la porte
    [-1.9, 1.9].forEach(function (x) { B(.16, 2.2, .16, WOODD, x, .6 + 1.1, 4.3); B(.42, .52, .42, glow(0xffd070), x, .6 + 2.45, 4.3); B(.56, .1, .56, WOODD, x, .6 + 2.76, 4.3); });
    // tapis rouge, buis taillés, piles de livres
    var cp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.6), mat("carpet", 1, 1.4, OV)); cp.rotation.x = -Math.PI / 2; cp.position.set(0, .1, 6.4); g.add(cp);
    [-4.5, 4.5].forEach(function (x) {
      var pot = new THREE.Mesh(new THREE.CylinderGeometry(.55, .4, .7, 6), mat("tile", 1, 1)); pot.position.set(x, .6 + .35, 3.9); g.add(pot);
      var bx = new THREE.Mesh(new THREE.IcosahedronGeometry(.85, 0), flat(0x4a9a3a)); bx.position.set(x, .6 + 1.4, 3.9); g.add(bx);
    });
    var BK = [0xb83a3a, 0x3a6ab8, 0x3aa86a, 0xe0b04a, 0x7a4aa8, 0xd9362b];
    [[-3.2, 6.4, 5], [3.4, 6.1, 4]].forEach(function (s, si) { for (var k = 0; k < s[2]; k++) { var bk = new THREE.Mesh(new THREE.BoxGeometry(1.15 - k * .06, .24, .8), flat(BK[(k + si * 2) % BK.length])); bk.position.set(s[0] + (k % 2 ? .06 : -.05), .1 + k * .25 + .12, s[1]); bk.rotation.y = (k - 2) * .16; g.add(bk); } });
    // enseigne sur deux poteaux, devant la maison
    [-3.9, 3.9].forEach(function (x) { B(.26, 2.6, .26, mat("wood", 1, 2), x, 1.3, 8.4); });
    armSign = B(8.4, .95, .16, [WOODD, WOODD, WOODD, WOODD, label("BIBLIOTHÈQUE D'ARMALDE", 384, 48, "#d8ac70", "#3a2412", 19), label("BIBLIOTHÈQUE D'ARMALDE", 384, 48, "#d8ac70", "#3a2412", 19)], 0, 2.6, 8.4);
    // livres flottants autour de la tourelle
    for (var i = 0; i < 7; i++) {
      var pv = new THREE.Group(); pv.position.set(-4.4, 12.4 + i * .72, -3.1); g.add(pv);
      var bk2 = new THREE.Group(), cov = new THREE.Mesh(new THREE.BoxGeometry(.78, .16, .56), flat(BK[i % BK.length])), pg = new THREE.Mesh(new THREE.BoxGeometry(.7, .12, .5), flat(0xf2e8cc)); pg.position.y = 0; bk2.add(cov); bk2.add(pg);
      bk2.position.set(3.4 + (i % 3) * .45, 0, 0); pv.add(bk2); armBooks.push({ p: pv, b: bk2, i: i });
    }
    hput(g, HX, HZ, th); box(HX, HZ + ZH, 5.5, 6.3);

    // Armalde lui-meme (son portrait pixel-art, comme Frenegonde)
    var ap = w(-3.6, 7.8), tx = new THREE.TextureLoader().load(ARMALDE_IMG); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestFilter;
    armalde = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 4.7), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .35, side: THREE.DoubleSide }));
    armalde.position.set(ap[0], 2.35 + .15, ap[1] + ZH); forest.add(armalde); circ(ap[0], ap[1] + ZH, .8);
    var sh = new THREE.Mesh(new THREE.CircleGeometry(1.2, 8), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .25 })); sh.rotation.x = -Math.PI / 2; sh.position.set(ap[0], .14, ap[1] + ZH); forest.add(sh);
    hspot(ap[0], ap[1], 5.2, "Armalde", function () { armTalk(armMet); });
    var dp = w(0, 7.2); hspot(dp[0], dp[1], 3.6, "Maison d'Armalde — frapper", function () { say("La porte d'Armalde", ["La porte est fermée. Un papier est cloué dessus : « De retour dans cinq minutes. » (Le papier a l'air d'avoir quelques années.)", "Tu frappes. Derrière toi, une voix : « C'est moi qui suis dehors. La maison est vide, elle est juste très bien rangée. »", "La porte ne s'ouvre pas. Mais les livres flottants, là-haut, ont l'air de te regarder."]); });
    var bp = w(-3.2, 6.4); hspot(bp[0], bp[1], 3.2, "Pile de livres", function () { say("Pile de livres", ["Sur le dessus : « Comment ne pas respirer à Fungan (guide pratique) ». En dessous : « Les canards, une conspiration en trois tomes ».", "Un livre est ouvert à une page où il est écrit : « Ne pas ouvrir ce livre. » Tu ne l'ouvres pas. Ce n'est pas par sagesse.", "« Gertrude : biographie non autorisée » — le livre est attaché avec une chaîne. Il a l'air content d'être attaché."]); });
  })();
  var ARM_INTRO = [
    "Ah. Un visiteur. Je suis Armalde. Oui, celui de la bibliothèque. Ma maison n'existe pas dans le monde 2D : ici, elle a le droit d'avoir une vraie porte.",
    "Dans le monde 2D, mes livres dorment sur des étagères bien plates. Certains te téléportent au hasard si tu les ouvres. Ici, ils flottent autour de ma tour, et ils me cognent la tête.",
    "Les informations cruciales sont dans *un livre*. Je l'ai écrit, puis je l'ai caché. J'ai eu peur de ce que j'avais compris. Je ne te dirai pas où il est : pas ici, pas dans cet état.",
    "Va voir dans le monde 2D. Il y a des moments où je suis… plus bavard. Le monde sait quand. Reviens me le dire, et nous parlerons."
  ];
  var ARM_AFTER = ["Entre si tu veux. Enfin non, la porte est fermée. Mais l'intention compte.", "Mes livres flottent autour de la tour. Ne les attrape pas : ils mordent un peu.", "Tu cherches le livre ? Ce n'est pas ici. Pas en 3D, du moins.", "Frenegonde dit que je dérange. C'est faux. Je suis seulement placé là où les gens passent."];
  function armTalk(short, i) {
    i = i || 0; var L = short ? [pick(ARM_AFTER)] : ARM_INTRO, last = i >= L.length - 1;
    showDlg("Armalde", L[i], [{ l: last ? "Merci, Armalde" : "Suite ▶︎", f: function () { if (last) { armMet = true; try { localStorage.setItem("yy3d_arm_met_v1", "1"); } catch (e) {} hideDlg(); } else armTalk(short, i + 1); } }], ARMALDE_IMG);
  }
  FREN_AFTER.push("La maison à tourelle bleue, à gauche de la place, c'est celle d'Armalde. Il dit qu'il n'aime pas être dérangé. Il se place pourtant exactement là où l'on passe.");
  function armAnim(dt) {
    if (zone !== "hub") return;
    if (armalde) armalde.rotation.y = Math.atan2(camera.position.x - armalde.position.x, camera.position.z - armalde.position.z);
    armBooks.forEach(function (o) { o.p.rotation.y += dt * (.45 + o.i * .06); o.b.position.y = Math.sin(clock * 1.6 + o.i * 1.3) * .35; o.b.rotation.z = Math.sin(clock * 1.2 + o.i) * .35; o.b.rotation.x = .3; });
  }

  /* --- Musee supreme : interieur --- */
  var musLights = [];
  (function () {
    var W = 28, D = 38, g = new THREE.Group();
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat("mosaic", 7, 9)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, ZM); forest.add(fl);
    var cr = new THREE.Mesh(new THREE.PlaneGeometry(4, D - 2), mat("carpet", 1, 12, OV)); cr.rotation.x = -Math.PI / 2; cr.position.set(0, .06, ZM); forest.add(cr);
    var ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), flat(0x1e1530)); ce.rotation.x = Math.PI / 2; ce.position.set(0, 14, ZM); forest.add(ce);
    [[0, -D / 2, W, 0], [0, D / 2, W, Math.PI], [-W / 2, 0, D, Math.PI / 2], [W / 2, 0, D, -Math.PI / 2]].forEach(function (w) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w[2], 14), mat("wstone", w[2] / 4, 3)); m.position.set(w[0], 7, w[1] + ZM); m.rotation.y = w[3]; forest.add(m); var tr = new THREE.Mesh(new THREE.PlaneGeometry(w[2], .6), flat(0xc9a24a, { emissive: 0x3a2808 })); tr.position.set(w[0], 3.2, w[1] + ZM); tr.rotation.y = w[3]; tr.translateZ(.05); forest.add(tr); });
    for (var i = -1; i <= 1; i += 2) for (var j = -2; j <= 2; j++) { var co = new THREE.Mesh(new THREE.CylinderGeometry(.6, .7, 14, 8), mat("wstone", 1, 3)); co.position.set(i * 6.2, 7, j * 7 + ZM); forest.add(co); circ(i * 6.2, j * 7 + ZM, .9); }
    for (var k = 0; k < 4; k++) { var ch = new THREE.Mesh(new THREE.IcosahedronGeometry(.7, 0), glow(0xffd070)); ch.position.set(0, 11, -12 + k * 8 + ZM); forest.add(ch); musLights.push(ch); }
    var ex = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6), glow(0x9fd6a0)); ex.position.set(0, 3, D / 2 - .06 + ZM); ex.rotation.y = Math.PI; forest.add(ex);
    mspot(0, D / 2 - 3, 4.5, "Sortir du musée", function () { leaveMuseum(); });
    function pedestal(x, z, h) { var p = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, 2.6), mat("wstone", 1, 1)); p.position.set(x, h / 2, z + ZM); forest.add(p); circ(x, z + ZM, 1.9); return p; }
    function plaque(x, z, text, ry) { var pl = new THREE.Mesh(new THREE.BoxGeometry(2.2, .5, .08), label(text, 160, 28, "#e0b04a", "#3a2412", 14)); pl.position.set(x, 1.1, z + ZM); pl.rotation.y = ry || 0; forest.add(pl); }
    function frame(x, y, z, ry, w, h, matr) { var f = new THREE.Mesh(new THREE.BoxGeometry(w + .6, h + .6, .2), GOLD); f.position.set(x, y, z + ZM); f.rotation.y = ry; forest.add(f); var im = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matr); im.position.set(0, 0, .12); f.add(im); return f; }
    var spin = [];
    // 1 : montgolfiere miniature
    pedestal(-9, -10, 1.2); var mb = balloonObj("stripes"); mb.scale.setScalar(.22); mb.position.set(-9, 1.9, -10 + ZM); forest.add(mb); spin.push(mb); plaque(-9, -8.6, "Montgolfière rouge");
    mspot(-9, -10, 4.5, "Montgolfière rouge (maquette)", function () { say("Montgolfière rouge", ["Maquette à l'échelle 1/50. L'original est amarré dans la clairière. Celle-ci ne décolle pas : elle regarde les visiteurs.", "Légende : la première montgolfière du monde fut gonflée avec un « coin ! » bien placé."]); });
    // 2 : grille-pain
    pedestal(9, -10, 1.2); var tmini = new THREE.Group(), tb = new THREE.Mesh(new THREE.BoxGeometry(1.8, .8, 1), flat(0xb9bcc4)); tb.position.y = .4; tmini.add(tb); var th = new THREE.Mesh(new THREE.BoxGeometry(.8, .8, .8), flat(0xe8cf9a)); th.position.y = 1.2; tmini.add(th); [-.2, .2].forEach(function (x) { var e = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .05), flat(0x111111)); e.position.set(x, 1.3, .42); tmini.add(e); }); tmini.position.set(9, 1.2, -10 + ZM); forest.add(tmini); spin.push(tmini); plaque(9, -8.6, "E. A. Poe, grille-pain");
    mspot(9, -10, 4.5, "Grille-pain à tête humaine", function () { say("E. A. Poe", ["Grille-pain à tête humaine, modèle Corbeau. Prêté par la grotte. A mangé trois aracnus avant d'être exposé.", "La plaque : « Ne pas nourrir. Ne pas insulter. Ne pas lui demander son avis sur les lundis. »"]); });
    // 3 : Joser
    pedestal(-9, 4, 1.2); var jr = new THREE.Group(), jm = new THREE.Mesh(new THREE.DodecahedronGeometry(.9, 0), mat("rock", 1, 1)); jm.position.y = .9; jr.add(jm); [-.28, .28].forEach(function (x) { var e = new THREE.Mesh(new THREE.BoxGeometry(.2, .22, .08), glow(0xffffff)); e.position.set(x, 1.1, .82); jr.add(e); var p = new THREE.Mesh(new THREE.BoxGeometry(.08, .1, .08), glow(0x111111)); p.position.set(x, 1.1, .88); jr.add(p); }); jr.position.set(-9, 1.2, 4 + ZM); forest.add(jr); plaque(-9, 5.4, "Joser, un cailloux");
    mspot(-9, 4, 4.5, "Joser (un cailloux)", function () { say("Joser", ["Good morning ! Je suis Joser, je suis un cailloux. (Il est en vitrine, mais il répond.)", "CoincoinGertrude est la clef pour gertrudelande."]); });
    // 4 : champignon du mongolfier
    pedestal(9, 4, 1.2); var mu = new THREE.Group(), ms = new THREE.Mesh(new THREE.CylinderGeometry(.25, .32, .9, 7), flat(0xf2e8cc)); ms.position.y = .45; mu.add(ms); var mc = new THREE.Mesh(new THREE.SphereGeometry(.95, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), flat(0xd9362b)); mc.position.y = .9; mu.add(mc); for (var q = 0; q < 6; q++) { var sp = new THREE.Mesh(new THREE.BoxGeometry(.2, .06, .2), flat(0xffffff)); var an = q / 6 * 6.28; sp.position.set(Math.cos(an) * .55, 1.45 - Math.abs(Math.cos(an)) * .3, Math.sin(an) * .55); mu.add(sp); } mu.position.set(9, 1.2, 4 + ZM); forest.add(mu); spin.push(mu); plaque(9, 5.4, "Le champignon");
    mspot(9, 4, 4.5, "Champignon du mongolfier", function () { say("Le champignon", ["Le champignon qui pousse sur la tête du mongolfier. Il est là depuis avant le mongolfier. Personne ne sait lequel porte l'autre.", "Étiquette : « Ne tombe jamais. »"]); });
    // 5 : cadres au mur : Kaploutch et Frenegonde
    var kt = new THREE.TextureLoader().load(KAP_IMG); kt.magFilter = THREE.NearestFilter; kt.minFilter = THREE.NearestFilter; var km = new THREE.MeshBasicMaterial({ map: kt, transparent: true });
    var ft = new THREE.TextureLoader().load(FREN_IMG); ft.magFilter = THREE.NearestFilter; ft.minFilter = THREE.NearestFilter; var fm = new THREE.MeshBasicMaterial({ map: ft, transparent: true });
    var bgm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flat(0x2a1a3a)); 
    var f1 = frame(-W / 2 + .3, 6, 0, Math.PI / 2, 5, 5, km); f1.children[0].position.z = .12; var f1b = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), flat(0xd8c8a8)); f1b.position.set(0, 0, .11); f1.add(f1b); f1.children[0].renderOrder = 2;
    plaque(-W / 2 + .5, 0, "KaplouTch, tache de café", Math.PI / 2); mspot(-W / 2 + 3, 0, 5, "Cadre : KaplouTch", function () { say("KaplouTch", ["« Tache de café, huile sur sol. » Elle a des yeux et une bouteille de vodka, c'est sa période bleue. (Elle n'est pas bleue.)", "Ne pas essuyer. Elle commence toujours ses phrases, mais ne les termine jamais."]); });
    var f2 = frame(W / 2 - .3, 6, 0, -Math.PI / 2, 5, 5, fm); var f2b = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), flat(0x6a4a9a)); f2b.position.set(0, 0, .11); f2.add(f2b); f2.children[0].position.z = .13;
    plaque(W / 2 - .5, 0, "Frenegonde, portrait", -Math.PI / 2); mspot(W / 2 - 3, 0, 5, "Cadre : Frenegonde", function () { say("Frenegonde", ["Portrait de Frenegonde, vieille dame à bâton, en robe de nuit étoilée. Technique : pixel par pixel, très patiemment.", "Étiquette : « Le modèle, qui s'est déplacé, a trouvé la ressemblance flatteuse. »"]); });
    // 6 : Gertrude doree au fond
    var gp = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 2.4, 8), mat("wstone", 3, 1)); gp.position.set(0, 1.2, -16 + ZM); forest.add(gp); circ(0, -16 + ZM, 3);
    var gd = duck({ x: 0, z: -16 + ZM, s: 2.4, ry: 0, col: 0xffd24a, wing: 0xe0a020 }); gd.position.y = 2.4;
    mspot(0, -14, 6, "Gertrude (grande statue)", function () { say("Gertrude", ["Le Zglebeulps suprême, en or. L'original est invisible : celle-ci est un portrait.", "Cartel : « Créatrice du hub, du musée, et d'une partie de ton mal de crâne. »"]); });
    // pancarte d'accueil
    var wl = new THREE.Mesh(new THREE.BoxGeometry(6, 1.2, .1), label("MUSÉE SUPRÊME — ENTRÉE LIBRE", 256, 32, "#e0b04a", "#3a2412", 14)); wl.position.set(0, 9, -D / 2 + .15 + ZM); forest.add(wl);
    window.__musSpin = spin;
  })();

  /* --- KaplouTch : une tache de cafe (comme sur le site 2D) --- */
  if (Math.random() < .5 || /kaplou=1/.test(location.search)) (function () {
    var tx = new THREE.TextureLoader().load(KAP_IMG); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestFilter;
    var st = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .3, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
    st.rotation.x = -Math.PI / 2; st.rotation.z = .5; st.position.set(-22, .16, 14 + ZA); forest.add(st);
    aspot(-22, 14, 3.6, "KaplouTch (une tache de café)", function () { tone(330, .15, "square", .06); say("KaplouTch", ["здравствуйте, я Каплуч, и я ...", "(Une tache de café avec une bouteille de vodka. Elle ne termine jamais ses phrases. Personne ne sait pourquoi.)"]); });
  })();

  /* ---------- collisions ---------- */
  /* garde-fou : si le joueur se retrouve dans un obstacle (teleportation, sortie de lieu...), on le repousse vers l'espace libre le plus proche */
  function unstick() {
    var p = camera.position;
    if (!collides(p.x, p.z)) return;
    for (var r = .4; r <= 16; r += .4) for (var a = 0; a < 6.2832; a += .35) {
      var nx = p.x + Math.cos(a) * r, nz = p.z + Math.sin(a) * r;
      if (zone === "hub" && Math.hypot(nx, nz - ZH) > HUBR - .3) continue;
      if (zone === "museum" && (Math.abs(nx) > 12.3 || Math.abs(nz - ZM) > 17.1)) continue;
      if (!collides(nx, nz)) { p.x = nx; p.z = nz; return; }
    }
  }
  function collides(x, z) {
    var r = .5, i;
    for (i = 0; i < circles.length; i++) { var c = circles[i], dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < (c.r + r) * (c.r + r)) return true; }
    for (i = 0; i < boxes.length; i++) { var b = boxes[i]; if (Math.abs(x - b.x) < b.hw + r && Math.abs(z - b.z) < b.hd + r) return true; }
    return false;
  }

  /* ---------- sons ---------- */
  var AC = null, master = null, soundOn = true, windG = null;
  function initAudio() {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination);
      var len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0), last = 0; for (var i = 0; i < len; i++) { last = (last + (Math.random() * 2 - 1) * .05) * .985; d[i] = last * 3; }
      var src = AC.createBufferSource(); src.buffer = buf; src.loop = true; var f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 600; windG = AC.createGain(); windG.gain.value = .22; src.connect(f); f.connect(windG); windG.connect(master); src.start();
      setInterval(function () { if (soundOn && !inCave) chirp(); }, 2600);
    } catch (e) {}
  }
  function tone(f, d, type, v, when) { if (!AC || !soundOn) return; var t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || "triangle"; o.frequency.value = f; g.gain.setValueAtTime(v || .1, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d); }
  function chirp() { if (night) { tone(rr(3000, 3600), .06, "sine", .02); return; } var b = rr(2400, 3800); tone(b, .07, "sine", .035); tone(b * 1.2, .07, "sine", .03, .09); if (Math.random() < .5) tone(b * .9, .08, "sine", .03, .2); }
  function step() { tone(rr(70, 100), .08, "triangle", .06); }

  /* ================= LE PORT DE GERTRUDE (zone "port") =================
     Meme port que sur le site 2D : ponton + sous-marin (puits de meduses) a gauche,
     office du tourisme de Gerard au milieu, montgolfiere (ile des Yoleyole) a droite. */
  var ZP = -4000, PORT_SPOTS = [], portBobs = [], portGulls = [], portJellies = [], portProp = null, PSTART = { x: 22, z: 7 }, pWaterMat = null, endBack = "forest";
  function pspot(x, z, r, l, f) { PORT_SPOTS.push({ x: x, z: z + ZP, r: r, l: l, f: f }); }
  function pput(g, x, y, z, ry) { g.position.set(x, y, z + ZP); if (ry) g.rotation.y = ry; forest.add(g); return g; }
  function pcirc(x, z, r) { circ(x, z + ZP, r); }
  function pbox(x, z, hw, hd) { box(x, z + ZP, hw, hd); }
  /* zone ou l'on peut marcher : quai en pierre + ponton en bois */
  function portOK(x, z) { z -= ZP; return (x > -15.8 && x < 61.4 && z > -11.4 && z < 8.4) || (x > -59.4 && x <= -15.8 && z > -3 && z < 3); }
  function psign(text, x, z, ry, pw) {
    var g = new THREE.Group(), post = new THREE.Mesh(new THREE.BoxGeometry(.25, 3, .25), mat("wood", 1, 2)); post.position.y = 1.5; g.add(post);
    var bw = pw / 40, bd = new THREE.Mesh(new THREE.BoxGeometry(bw, 1, .14), [flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), label(text, pw, 40, "#d8ac70", "#3a2412", 15), label(text, pw, 40, "#d8ac70", "#3a2412", 15)]); bd.position.y = 2.6; g.add(bd);
    pput(g, x, 0, z, ry); pcirc(x, z, .4);
  }

  TEX.water = mkTex(64, function (g, s) { g.fillStyle = "#3a86c8"; g.fillRect(0, 0, s, s); spk(g, s, 170, "#2f72b0", "#5aa6e8"); for (var i = 0; i < 14; i++) { g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(Math.floor(R() * s), Math.floor(R() * s), 4 + Math.floor(R() * 6), 1); } });
  TEX.bystripes = mkTex(64, function (g, s) { for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f5d33a" : "#3a76bd"; g.fillRect(i * 8, 0, 8, s); } });

  var balIle = null, balHub = null;
  (function () {
    var R_keep = R; R = rng(4242); var i;
    /* mer + fond */
    pWaterMat = mat("water", 110, 110, { transparent: true, opacity: .8 });
    var sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), pWaterMat); sea.rotation.x = -Math.PI / 2; sea.renderOrder = 1; pput(sea, 0, -.7, 0);
    var bed = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), flat(0x0c2a4a)); bed.rotation.x = -Math.PI / 2; pput(bed, 0, -9, 0);
    /* brume sombre cote puits de meduses (a gauche) */
    var mist = new THREE.Mesh(new THREE.CircleGeometry(60, 24), flat(0x1a1050, { transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); mist.rotation.x = -Math.PI / 2; mist.renderOrder = 2; pput(mist, -105, -.66, -5);
    var jc = [0x7af0ff, 0xff9af0, 0xb09aff];
    for (i = 0; i < 9; i++) {
      var jg = new THREE.Group(), jb = new THREE.Mesh(new THREE.SphereGeometry(.9, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), glow(jc[i % 3])); jg.add(jb);
      for (var t = -1; t <= 1; t++) { var te = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.2, .08), glow(jc[i % 3])); te.position.set(t * .4, -.6, 0); jg.add(te); }
      jg.scale.setScalar(rr(1, 1.8)); var jy = -1.6 - R() * 1.6; pput(jg, rr(-125, -72), jy, rr(-45, 30)); portJellies.push({ g: jg, y: jy, p: R() * 6 });
    }
    /* quai en pierre */
    var qm = function (rx, ry) { return mat("stonew", rx, ry); };
    var quay = new THREE.Mesh(new THREE.BoxGeometry(78, 4, 21), [qm(5, 1), qm(5, 1), mat("pave", 20, 5), flat(0x3a3a48), qm(20, 1), qm(20, 1)]); pput(quay, 23, -2, -1.5);
    /* ponton en bois + pilotis */
    var pont = new THREE.Mesh(new THREE.BoxGeometry(44, .5, 7), [mat("wood", 4, 1), mat("wood", 4, 1), mat("plank", 22, 3), flat(0x4a2f1b), mat("wood", 22, 1), mat("wood", 22, 1)]); pput(pont, -38, -.25, 0);
    for (i = -58; i <= -18; i += 5) [-3.8, 3.8].forEach(function (z) { var pl = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, 4, 6), mat("wood", 1, 2)); pput(pl, i, -1.5, z); });
    /* bollards + lampadaires */
    [-8, 8, 30, 46, 56].forEach(function (x) { var b = new THREE.Mesh(new THREE.CylinderGeometry(.28, .34, .7, 7), flat(0x2a2a38)); pput(b, x, .35, 8.3); pcirc(x, 8.3, .4); });
    [-2, 36].forEach(function (x) {
      var pole = new THREE.Mesh(new THREE.BoxGeometry(.18, 4.4, .18), flat(0x2a2a38)); pput(pole, x, 2.2, 7.6); pcirc(x, 7.6, .35);
      var lamp = new THREE.Mesh(new THREE.BoxGeometry(.8, .55, .8), glow(0xfff3a0)); pput(lamp, x, 4.6, 7.6);
      var cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, .18, 1.1), flat(0x2a2a38)); pput(cap, x, 4.98, 7.6);
    });
    /* caisses et tonneaux */
    [[-10, -9.4, 1.5], [-10.2, -7.3, 1.1], [-7.8, -9.4, 1.2]].forEach(function (c) { var cb = new THREE.Mesh(new THREE.BoxGeometry(c[2], c[2], c[2]), mat("wood2", 1, 1)); pput(cb, c[0], c[2] / 2, c[1], c[0] * .3); pbox(c[0], c[1], c[2] / 2, c[2] / 2); });
    [[48, -9.6], [50.2, -9.9], [58, -9.5]].forEach(function (c) { var br = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.1, 8), mat("wood", 2, 1)); pput(br, c[0], .55, c[1]); pcirc(c[0], c[1], .7); });
    pspot(-9, -8.4, 4.5, "Caisses", function () { say("Les caisses", ["Des caisses marquées « FRAGILE (les canards) ». Elles ne contiennent probablement pas de canards.", "Une caisse porte l'étiquette « Ne pas ouvrir avant 2019 ». Elle est ouverte depuis 2019.", "Ça sent le poisson, le bois mouillé et une très légère pointe de sardine."]); });

    /* barques amarrees */
    function boat(x, z, col, len, sail) {
      var g = new THREE.Group(), hl = new THREE.Mesh(new THREE.BoxGeometry(len, .7, len * .38), flat(col)); hl.position.y = .15; g.add(hl);
      var rm = new THREE.Mesh(new THREE.BoxGeometry(len + .04, .12, len * .38 + .04), flat(0xffffff)); rm.position.y = .55; g.add(rm);
      var bw = new THREE.Mesh(new THREE.BoxGeometry(len * .3, .5, len * .3), flat(0x9a6a3a)); bw.position.set(-len * .12, .45, 0); g.add(bw);
      var mst = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, len * .9, 5), flat(0x2b1d14)); mst.position.set(len * .12, len * .45, 0); g.add(mst);
      if (sail) { var sl = new THREE.Mesh(new THREE.PlaneGeometry(len * .42, len * .6), flat(0xf4f4f8, { side: THREE.DoubleSide })); sl.position.set(len * .12, len * .52, .05); g.add(sl); }
      pput(g, x, -.45, z, 0); portBobs.push({ g: g, y: -.45, p: x, a: .08 });
    }
    boat(6, 14.5, 0xc0392b, 5.2, true); boat(44, 14, 0x2f6fd0, 4, false);

    /* sous-marin jaune amarre au bout du ponton */
    var sub = new THREE.Group(), SUBC = flat(0xf2c230);
    var hull = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), SUBC); hull.scale.set(6, 2.2, 2.2); sub.add(hull);
    var tw = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 1.7), SUBC); tw.position.set(-.6, 2.3, 0); sub.add(tw);
    var twt = new THREE.Mesh(new THREE.BoxGeometry(2.7, .2, 1.8), flat(0xffe58a)); twt.position.set(-.6, 3.25, 0); sub.add(twt);
    var peri = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 2.2, 5), flat(0x8a8a98)); peri.position.set(-.1, 4.2, 0); sub.add(peri);
    var plamp = new THREE.Mesh(new THREE.BoxGeometry(.28, .28, .28), glow(0xc01a2a)); plamp.position.set(-.1, 5.4, 0); sub.add(plamp);
    [-3.2, -1.2, .8, 2.8].forEach(function (x) {
      var rz = 2.2 * Math.sqrt(1 - (x / 6) * (x / 6));
      [1, -1].forEach(function (sd) { var ph = new THREE.Mesh(new THREE.SphereGeometry(.42, 6, 5), glow(0x4fb8e8)); ph.position.set(x, .35, sd * rz * .93); ph.scale.z = .5; sub.add(ph); });
    });
    var fin = new THREE.Mesh(new THREE.BoxGeometry(.25, 1.7, .2), SUBC); fin.position.set(5.5, 1.1, 0); sub.add(fin);
    var fin2 = new THREE.Mesh(new THREE.BoxGeometry(.25, .2, 2.2), SUBC); fin2.position.set(5.5, .2, 0); sub.add(fin2);
    portProp = new THREE.Group(); portProp.position.set(6.3, 0, 0);
    [[.14, 1.7, .3], [.14, .3, 1.7]].forEach(function (d) { portProp.add(new THREE.Mesh(new THREE.BoxGeometry(d[0], d[1], d[2]), flat(0x8a8a98))); }); sub.add(portProp);
    pput(sub, -55, -.35, -8.4, 0); portBobs.push({ g: sub, y: -.35, p: 2, a: .1 });
    pspot(-55, -1, 6.5, "Sous-marin", subAsk);
    psign("< SOUS-MARIN : puits de meduses", -9, 5.4, .25, 320);

    /* office du tourisme (Gerard) */
    var OX = 22, OZ = -6.5, ow = 12, od = 7, oh = 6.5, og = new THREE.Group();
    var body = new THREE.Mesh(new THREE.BoxGeometry(ow, oh, od), [mat("daub", 2, 2), mat("daub", 2, 2), flat(0x2a2020), flat(0x2a2020), mat("daub", 3, 2), mat("daub", 3, 2)]); body.position.y = oh / 2; og.add(body);
    for (i = 0; i < 4; i++) { var pil = new THREE.Mesh(new THREE.BoxGeometry(.3, oh, .3), flat(0xc9a86a)); pil.position.set(-ow / 2 + 1 + i * 3.3 + (i > 1 ? .8 : 0) - .4, oh / 2, od / 2 + .02); if (i === 0 || i === 3) og.add(pil); }
    var rg = new THREE.Group(), rc = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), flat(0x3aa3a3)); rc.rotation.y = Math.PI / 4; rg.add(rc); rg.scale.set((ow / 2 + .9) * Math.SQRT2, 3.4, (od / 2 + .9) * Math.SQRT2); rg.position.y = oh + 1.7 - .02; og.add(rg);
    var aw = new THREE.Mesh(new THREE.BoxGeometry(ow + .6, .2, 2.4), mat("stripes", 6, 1)); aw.position.set(0, 4.5, od / 2 + 1.1); aw.rotation.x = .25; og.add(aw);
    var win = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2), glow(0xcfeaff)); win.position.set(-2.8, 2.5, od / 2 + .09); og.add(win);
    var wfr = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.5, .1), flat(0x2b1d14)); wfr.position.set(-2.8, 2.5, od / 2 + .0); og.add(wfr);
    var dr = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.7), flat(0x7a4a2a)); dr.position.set(3, 1.35, od / 2 + .06); og.add(dr);
    var kn = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .1), glow(0xffd84a)); kn.position.set(3.55, 1.3, od / 2 + .12); og.add(kn);
    var plate = new THREE.Mesh(new THREE.BoxGeometry(7, 1, .14), [flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), label("OFFICE DU TOURISME", 256, 40, "#d8ac70", "#3a2412", 17), label("OFFICE DU TOURISME", 256, 40, "#d8ac70", "#3a2412", 17)]); plate.position.set(0, 5.65, od / 2 + .1); og.add(plate);
    var bc = [0xff4a4a, 0xffe14f, 0x4fd8ff, 0x5aff7a];
    for (i = 0; i < 13; i++) { var fx = -6.4 + i * 1.07, fl = new THREE.Mesh(new THREE.ConeGeometry(.32, .6, 3), flat(bc[i % 4], { side: THREE.DoubleSide })); fl.rotation.z = Math.PI; fl.position.set(fx, 6.2 - Math.sin(i / 12 * Math.PI) * .45, od / 2 + 1.1); og.add(fl); }
    var ipole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 1.6, 5), flat(0x2a2a38)); ipole.position.set(0, oh + 3.2, 0); og.add(ipole);
    var isg = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, .25), [flat(0x2a6ad8), flat(0x2a6ad8), flat(0x2a6ad8), flat(0x2a6ad8), label("i", 64, 64, "#2a6ad8", "#ffffff", 50), label("i", 64, 64, "#2a6ad8", "#ffffff", 50)]); isg.position.set(0, oh + 4.6, 0); og.add(isg);
    /* presentoir de brochures */
    var rk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, .6), mat("wood", 1, 2)); rk.position.set(7.4, 1.1, od / 2 + 1); og.add(rk);
    [0xff7a7a, 0x7ae0ff, 0xffe066, 0xa0f08a].forEach(function (c, k) { var br = new THREE.Mesh(new THREE.BoxGeometry(1, .3, .1), flat(c)); br.position.set(7.4, .55 + k * .45, od / 2 + 1.32); og.add(br); });
    pput(og, OX, 0, OZ, 0); pbox(OX, OZ, ow / 2 + .3, od / 2 + .3); pcirc(OX + 7.4, OZ + od / 2 + 1, .9);
    /* Gerard, le seul employe : un canard en gilet bleu */
    var ger = duck({ x: 26.5, z: ZP - 0.8, s: 1.25, ry: 0, col: 0xffd83a, wing: 0xe0b020 });
    var vest = new THREE.Mesh(new THREE.BoxGeometry(1.16, .62, .96), flat(0x2a6ad8)); vest.position.y = .95; ger.add(vest);
    var vbt = new THREE.Mesh(new THREE.BoxGeometry(.22, .22, .05), flat(0xffffff)); vbt.position.set(0, .95, .5); ger.add(vbt);
    LOOKERS.push(ger);
    pspot(25, 0, 6.2, "Gerard — office du tourisme", gerardTalk);

    /* montgolfiere bleue et jaune : ile des Yoleyole */
    balIle = balloonObj("bystripes"); pput(balIle, 52, 0, -2, -.5); pbox(52, -2, 1.4, 1.4);
    [[-3.2, 1.2], [3.2, 1.4]].forEach(function (c) { var sk = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 0), flat(0xc9a066)); sk.scale.set(1, 1.1, .9); pput(sk, 52 + c[0], .6, -2 + c[1]); pcirc(52 + c[0], -2 + c[1], .8); });
    pspot(52, -2, 6.2, "Montgolfière de l'île", ileAsk);
    psign("MONTGOLFIERE : ile >", 41, 5.4, -.25, 280);

    /* montgolfiere rouge : retour au Hub */
    balHub = balloonObj("stripes"); pput(balHub, 4, 0, 3, .4); pbox(4, 3, 1.4, 1.4);
    pspot(4, 3, 6.2, "Montgolfière du retour", hubAsk);

    /* panneau de bienvenue */
    psign("PORT DE GERTRUDE", 14, 6.2, .15, 240);

    /* ile lointaine avec phare */
    var isl = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), flat(0x3a8a4a)); isl.scale.set(26, 6, 18); pput(isl, 120, -.7, -100);
    var lh = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 2, 14, 8), flat(0xe8e8f0)); pput(lh, 118, 9, -100);
    var lhr = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 2, 8), flat(0xc23447)); pput(lhr, 118, 12, -100);
    var lhc = new THREE.Mesh(new THREE.ConeGeometry(1.8, 2, 8), flat(0xc23447)); pput(lhc, 118, 17, -100);
    var lhl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.4), glow(0xfff3a0)); pput(lhl, 118, 15.2, -100);
    var ptr = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 8, 5), mat("bark", 1, 2)); pput(ptr, 132, 5, -96);
    var pcr = new THREE.Mesh(new THREE.IcosahedronGeometry(3, 0), flat(0x2a7a3a)); pcr.scale.y = .6; pput(pcr, 132, 9.5, -96);

    /* mouettes */
    for (i = 0; i < 7; i++) {
      var gg = new THREE.Group(), gb = new THREE.Mesh(new THREE.BoxGeometry(.5, .25, .9), flat(0xffffff)); gg.add(gb);
      var gk = new THREE.Mesh(new THREE.BoxGeometry(.12, .1, .3), flat(0xf08a1e)); gk.position.set(0, 0, .55); gg.add(gk);
      var wl = new THREE.Mesh(new THREE.BoxGeometry(1.2, .06, .45), flat(0xf0f0f4)); wl.position.x = -.85; var wr = wl.clone(); wr.position.x = .85; gg.add(wl); gg.add(wr);
      gg.scale.setScalar(1.3); gg.visible = false; scene.add(gg); portGulls.push({ g: gg, wl: wl, wr: wr, a: R() * 6, r: rr(14, 46), y: rr(9, 20), s: rr(.1, .22) * (i % 2 ? 1 : -1) });
    }
    R = R_keep;
  })();

  /* ---- dialogues du port ---- */
  var PQUIPS = ["Un guide ? Gratuit. Les informations exactes, elles, sont en supplément.", "Je ne suis pas paresseux, je suis en pause depuis 2019.", "Les mouettes sont comprises dans le forfait. Les crottes de mouette, non.", "Perdu ? C'est normal, c'est un labyrinthe. C'est prévu au contrat.", "Si un guide dit n'importe quoi, c'est qu'il est de la maison.", "Gertrude voit tout. Moi, je vois surtout l'heure de la fermeture."];
  var GUIDES = [
    { id: "port", t: "Le Port de Gertrude", x: "Un port sans bateau en partance, mais avec beaucoup de mouettes. Au bout du ponton, à gauche : le sous-marin. A droite : la montgolfière bleue et jaune. Au milieu : moi. Pour naviguer, marchez (ZQSD ou joystick) et appuyez sur E devant ce qui vous intéresse." },
    { id: "puits", t: "Le puits de méduses", x: "Prenez le sous-marin, tout à gauche du port. La lumière décline, l'eau s'épaissit et les méduses commencent à vous regarder. Fortement déconseillé aux claustrophobes, conseillé aux curieux. Gilet de sauvetage inutile mais rassurant." },
    { id: "ile", t: "L'île des Yoleyole", x: "Prenez la montgolfière, tout à droite du port. Sur l'île : des danseuses, le temple blanc (assemblée mondiale à 10h, 17h et 22h) et Mamie Momo, ancienne amie de Christophe Colomb, pour rester poli. Elle apprécie beaucoup les visiteurs armés. Enfin, on dit ça." },
    { id: "nid", t: "Le Nid des Aracnus", x: "A la gare, tableau des destinations, « Nid des Aracnus pixelanus ». On y répare des emplois du temps avant le lever du soleil (jeu Tri PRONOTE) en récoltant de la sueur d'Aracnus. L'office décline toute responsabilité en cas de cours absurdes." },
    { id: "articland", t: "Articland et son village", x: "A la gare, « Accéder au monde incroyable d'Articland ». Un village avec une taverne (jeu des tuyaux), une forge dont le forgeron donne une épée à ceux qui le battent, un hippodrome, une fontaine à voeux, et un commerce de Dave que l'office ne recommande pas." },
    { id: "club", t: "Dracula's Club", x: "Tout en bas de la gare, après le noir complet. Deux jeux : DJ Dracula (rythme) et le Bar à sang (cocktails absurdes). Les canards sont tolérés, les pigeons non. A côté, la maison du vieux sage Armalde." },
    { id: "rationnel", t: "L'Espace rationnel", x: "Dans la gare, un petit bouton pi en haut à droite. Selon Descartes, c'est le dernier endroit rationnel du site, et il le sait mieux que quiconque, puisqu'il l'a construit après avoir perdu la raison. L'office ne garantit rien au sujet de Descartes." },
    { id: "boutique", t: "La boutique changeante", x: "Dans le tableau de la gare, un bouton qui change selon les jours et les saisons. Parfois vide, parfois rouge, parfois enneigé. Revenez souvent, et n'acceptez pas de cadeau d'un inconnu : c'est le conseil officiel de l'office." },
    { id: "gens", t: "Les gens du coin", x: "Armalde (vieux sage), Dave (commerce douteux), Dracula (DJ et patron), Joser (un cailloux qui voyage, une chance sur trois de le croiser à la gare ou dans Articland), KaplouTch, Mamie Momo... Ne leur dites pas que c'est moi qui vous ai envoyé." }
  ];
  var gerSeen = false; try { gerSeen = localStorage.getItem("yy_office_seen_v1") === "1"; } catch (e) {}
  function gdGot() { try { var a = JSON.parse(localStorage.getItem("yy_guides_v1")); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function gdSave(a) { try { localStorage.setItem("yy_guides_v1", JSON.stringify(a)); } catch (e) {} }
  function gerardTalk() {
    var got = gdGot(), line = gerSeen ? pick(PQUIPS) : "Bienvenue à l'office du tourisme de Gertrude ! Je suis Gerard, le seul employé. Les guides sont gratuits, les informations exactes sont en supplément.", btns = [];
    gerSeen = true; try { localStorage.setItem("yy_office_seen_v1", "1"); } catch (e) {}
    if (got.length < GUIDES.length) btns.push({ l: "Prendre un guide (" + got.length + "/" + GUIDES.length + ")", f: gerardGive });
    else btns.push({ l: "Relire un guide", f: gerardReread });
    btns.push({ l: "Au revoir", f: hideDlg });
    showDlg("Gerard — office du tourisme", line, btns);
  }
  function guideCard(g, n) {
    tone(784, .1, "triangle", .06); tone(1175, .16, "triangle", .05, .08);
    showDlg("Guide : " + g.t, g.x + "  [" + n + "/" + GUIDES.length + "]", [{ l: "Merci Gerard", f: gerardTalk }, { l: "Fermer", f: hideDlg }]);
  }
  function gerardGive() {
    var got = gdGot(), g = null; for (var i = 0; i < GUIDES.length; i++) if (got.indexOf(GUIDES[i].id) < 0) { g = GUIDES[i]; break; }
    if (!g) { gerardReread(); return; }
    got.push(g.id); gdSave(got); guideCard(g, got.length);
  }
  function gerardReread() { var g = pick(GUIDES); guideCard(g, gdGot().length); }
  function subAsk() {
    showDlg("Le sous-marin", "Un petit sous-marin jaune, très sérieux, qui sent un peu la sardine. Destination : le puits de méduses. Plongée abyssale, lumière en baisse.", [{ l: "Embarquer", f: function () { hideDlg(); subDive(); } }, { l: "Rester au port", f: hideDlg }]);
  }
  function subDive() {
    cutscene = { train: true, t: 0 }; if (document.pointerLockElement) document.exitPointerLock(); $("prompt").style.display = "none";
    rtx("Plongée..."); tone(220, .8, "sine", .08); tone(147, 1.2, "sine", .07, .4); $("fade").style.opacity = 1;
    setTimeout(function () {
      endBack = "port"; $("eb").textContent = "Retour au port"; $("eh").textContent = "LE PUITS DE MÉDUSES";
      $("ep").textContent = "L'eau s'épaissit, la lumière décline, les méduses commencent à vous regarder. Le puits de méduses existe sur le site 2D, mais pas encore en 3D : c'est un prochain chantier."; $("end").style.display = "flex";
    }, 2300);
  }
  function ileAsk() {
    showDlg("La montgolfière", "Le grand ballon bleu et jaune, retenu par deux cordes. Destination : l'île des Yoleyole, ses danseuses, son temple blanc et Mamie Momo.", [{ l: "Embarquer", f: function () { hideDlg(); startRide("ile", balIle); } }, { l: "Rester au port", f: hideDlg }]);
  }
  function hubAsk() {
    showDlg("La montgolfière rouge", "Une montgolfière rouge, amarrée au bout du quai. Étiquette : « Retour au Hub. Mouettes non comprises. »", [{ l: "Monter à bord", f: function () { hideDlg(); startRide("hub", balHub); } }, { l: "Pas maintenant", f: hideDlg }]);
  }
  function portAnim(dt) {
    var on = zone === "port";
    portGulls.forEach(function (b) { b.g.visible = on; });
    if (!on) return;
    var m = pWaterMat.map; m.offset.x += dt * .012; m.offset.y += dt * .007;
    portBobs.forEach(function (o) { o.g.position.y = o.y + Math.sin(clock * 1.1 + o.p) * o.a; o.g.rotation.z = Math.sin(clock * .9 + o.p) * .025; });
    if (portProp) portProp.rotation.x += dt * 7;
    portGulls.forEach(function (b) { b.a += b.s * dt; b.g.position.set(15 + Math.cos(b.a) * b.r, b.y + Math.sin(b.a * 3) * 1.2, ZP + Math.sin(b.a) * b.r); b.g.rotation.y = (b.s < 0 ? Math.PI : 0) - b.a; b.wl.rotation.z = Math.sin(clock * 9 + b.a * 5) * .6; b.wr.rotation.z = -b.wl.rotation.z; });
    portJellies.forEach(function (j) { j.g.position.y = j.y + Math.sin(clock * 1.2 + j.p) * .4; });
  }

  /* ================= L'ILE DES YOLEYOLE (zone "isle") =================
     Memes elements que sur le site 2D : temple blanc (assemblees a 10h, 17h, 22h), Mamie Momo,
     danseuses hawaiennes, Yoleyole, mare aux canards, plage de Christophe Colomb. */
  var ZI = -5000, ISLE_SPOTS = [], ISLR = 41, ISTART = { x: 18, z: 24, yaw: .49 }, isleSprites = [], isleWalkers = [], isleBobs = [], isleCrowd = [], isleTags = [], isleDoorMat = null, isleWater = null, isleFlame = [], isleCrab = null, isleState = "", balIsleBack = null;
  function ispot(x, z, r, l, f) { var s = { x: x, z: z + ZI, r: r, l: l, f: f, r0: r }; ISLE_SPOTS.push(s); return s; }
  function iput(g, x, y, z, ry) { g.position.set(x, y, z + ZI); if (ry) g.rotation.y = ry; forest.add(g); return g; }
  function icirc(x, z, r) { circ(x, z + ZI, r); }
  function ibox(x, z, hw, hd) { box(x, z + ZI, hw, hd); }

  /* ---- assemblee mondiale (memes horaires que le site 2D) ---- */
  var A_HOURS = [10, 17, 22], A_DUR = 15, A_LEAD = 10, A_TAIL = 10;
  function asmNow() { var d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; }
  function asmPhase() {
    var f = /assemblee=(during|before|after)/.exec(location.search); if (f) return { state: f[1], hour: 17, rem: 5, forced: f[1] };
    var m = asmNow(), i, s;
    for (i = 0; i < A_HOURS.length; i++) {
      s = A_HOURS[i] * 60;
      if (m >= s - A_LEAD && m < s) return { state: "before", hour: A_HOURS[i], rem: s - m };
      if (m >= s && m < s + A_DUR) return { state: "during", hour: A_HOURS[i], rem: s + A_DUR - m };
      if (m >= s + A_DUR && m < s + A_DUR + A_TAIL) return { state: "after", hour: A_HOURS[i], rem: s + A_DUR + A_TAIL - m };
    }
    var nh = A_HOURS[0], diff; for (i = 0; i < A_HOURS.length; i++) if (A_HOURS[i] * 60 > m) { nh = A_HOURS[i]; break; }
    diff = nh * 60 - m; if (diff <= 0) diff += 1440; return { state: "none", hour: nh, rem: diff };
  }
  function asmRem(r) { if (r < 1) return Math.max(1, Math.ceil(r * 60)) + " s"; if (r < 60) return Math.ceil(r) + " min"; var h = Math.floor(r / 60), mm = Math.round(r - h * 60); return h + " h " + (mm < 10 ? "0" : "") + mm; }
  function asmStatusOf(h) {
    var p = asmPhase(); if (p.forced) return h === p.hour ? (p.state === "during" ? "EN COURS" : p.state === "before" ? "à venir" : "terminée") : (h < p.hour ? "terminée" : "à venir");
    var m = asmNow(); return m >= h * 60 + A_DUR ? "terminée" : (m >= h * 60 ? "EN COURS" : "à venir");
  }
  function asmLine(p) {
    if (p.state === "during") return "Assemblée mondiale en cours, fin dans " + asmRem(p.rem) + ". Tous les personnages sont dans le temple.";
    if (p.state === "before") return "L'assemblée de " + p.hour + "h00 commence dans " + asmRem(p.rem) + ". Les personnages attendent encore à la gare.";
    if (p.state === "after") return "L'assemblée de " + p.hour + "h00 est terminée. Tout le monde est reparti vers la gare.";
    return "Prochaine assemblée mondiale : " + p.hour + "h00 (dans " + asmRem(p.rem) + ").";
  }

  /* ---- sprites pixel-art (mêmes grilles que le site 2D) ---- */
  function gridTex(rows, pal) {
    var w = rows[0].length, h = rows.length, c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2; var x = c.getContext("2d");
    function occ(a, b) { return a >= 0 && b >= 0 && a < w && b < h && rows[b].charAt(a) !== "." && !!pal[rows[b].charAt(a)]; }
    x.fillStyle = "#0a0510";
    for (var b = -1; b <= h; b++) for (var a = -1; a <= w; a++) if (!occ(a, b) && (occ(a - 1, b) || occ(a + 1, b) || occ(a, b - 1) || occ(a, b + 1))) x.fillRect(a + 1, b + 1, 1, 1);
    for (b = 0; b < h; b++) for (a = 0; a < w; a++) { var ch = rows[b].charAt(a); if (ch !== "." && pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(a + 1, b + 1, 1, 1); } }
    var t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.userData = { w: w + 2, h: h + 2 }; return t;
  }
  function spriteAt(tex, x, z, u) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(tex.userData.w * u, tex.userData.h * u), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
    var g = new THREE.Group(); m.position.y = tex.userData.h * u / 2; g.add(m); iput(g, x, 0, z); isleSprites.push(g); return { g: g, m: m, u: u };
  }
  function nameTag(text) {
    var c = document.createElement("canvas"); c.width = 128; c.height = 32; var g = c.getContext("2d"); g.fillStyle = "#111"; g.fillRect(0, 0, 128, 32); g.fillStyle = "#fff"; g.font = "bold 18px Courier New"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 64, 17);
    var t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true })); s.scale.set(3, .75, 1); return s;
  }

  var YOLE_ROWS = ["....bbbbbb......", "...bdddddddb....", "..bdddddddddb...", ".bdddhhddhhddb..", ".bdddhaddhaddb..", ".bdddddddddddb.g", ".bddfddddddfdbgg", ".bbbbbbbbbbbbbge", "..c.c.c.c.c.c...", ".c.c.c.c.c.c.c..", "..c.c.c.c.c.c..."];
  var YPALS = [
    { a: "#222", b: "#6b3f8f", c: "#9b72c9", d: "#c9a7f0", e: "#ff8c1a", f: "#ff9ec7", g: "#ffd23f", h: "#fff" },
    { a: "#222", b: "#1f6f7a", c: "#4fb6c4", d: "#9fe6ee", e: "#ff8c1a", f: "#ff9ec7", g: "#ffd23f", h: "#fff" },
    { a: "#222", b: "#9b2f6a", c: "#e05ca0", d: "#ffb3d9", e: "#ff8c1a", f: "#fff3a6", g: "#ffd23f", h: "#fff" },
    { a: "#222", b: "#2f2f2f", c: "#8a4dff", d: "#ffffff", e: "#ff8c1a", f: "#ff9ec7", g: "#ffd23f", h: "#fff", q: "#ff3b3b", r: "#ff9a1f", s: "#ffe53b", t: "#3bd34f", u: "#2f8cff", v: "#8a4dff" }
  ];
  var DANCE_BASE = ["....hhhh....", "...hhhhhh...", "..hfhhhhhh..", "..hhssssh...", "..hseseh....", "...hssssh...", "....ssss....", "...llllll...", ".sslllllls..", "ss.cccccc.ss", "s..cccccc..s", "....ssss....", "...gggggg...", "..gGggGgggg.", "..ggGgggGgg.", ".gGggggGgggg", ".ggGggggggg.", "...ss..ss...", "...ss..ss...", "..sss..sss.."];
  var DLOOKS = [
    { h: "#1b1b24", s: "#e8b07a", f: "#ff4f8b", l: "#ff6a2f", c: "#8a5a2b", g: "#3fae4a", G: "#2a8236" },
    { h: "#3a2414", s: "#c98d5a", f: "#ffd84a", l: "#ff4f8b", c: "#ff4f8b", g: "#58c25a", G: "#2f8a3a" },
    { h: "#7a2d12", s: "#f0c49a", f: "#ff7a3a", l: "#ffd84a", c: "#2d9cdb", g: "#35a85a", G: "#237a3e" },
    { h: "#1b1b24", s: "#b97a4a", f: "#ffffff", l: "#b57bff", c: "#b57bff", g: "#4fbf4a", G: "#2b8a2e" },
    { h: "#d9a441", s: "#f4cfa6", f: "#e63946", l: "#ff4f8b", c: "#e63946", g: "#3fae4a", G: "#2a8236" },
    { h: "#2b1d14", s: "#a96a3c", f: "#ff4fd0", l: "#4da3ff", c: "#ffd84a", g: "#45b34a", G: "#2c8a35" }];
  var MOMO_ROWS = ["....wwwwww....", "...wwwwwwww...", "..wwwwwwwwww..", "..wwssssssww..", "..wkkskkskw...", "..wssssssssw..", "...wssrrssw...", "....wssssw....", "....bbbbbb....", "...bbbbbbbb...", "..sbbbbbbbbs..", "..sbbbbbbbbsc.", "..bbbbbbbbbbc.", "..bbBBBBBBbbc.", ".bbbbbbbbbbbc.", ".bbbbbbbbbbbc.", "bbbbbbbbbbbbc.", "bbbbbbbbbbbbc.", "..ssss.ssss.c.", "..kkkk.kkkk.c."];

  (function () {
    var R_keep = R; R = rng(777); var i;
    /* mer, fond, sable, herbe */
    isleWater = mat("water", 110, 110, { transparent: true, opacity: .8 });
    var sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), isleWater); sea.rotation.x = -Math.PI / 2; sea.renderOrder = 1; iput(sea, 0, -.7, 0);
    var bed = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), flat(0x0c2a4a)); bed.rotation.x = -Math.PI / 2; iput(bed, 0, -9, 0);
    var sand = new THREE.Mesh(new THREE.CylinderGeometry(44, 49, 4, 30), flat(0xd9bf6a)); iput(sand, 0, -2, 0);
    var grass = new THREE.Mesh(new THREE.CircleGeometry(34, 30), mat("grass", 12, 12, OV)); grass.rotation.x = -Math.PI / 2; iput(grass, 0, .03, 0);
    var shore = new THREE.Mesh(new THREE.RingGeometry(33.5, 36.5, 30), flat(0xe8d68a, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); shore.rotation.x = -Math.PI / 2; iput(shore, 0, .02, 0);

    /* temple blanc (tour de Babel) */
    var TX = 0, TZ = -10, WH = flat(0xf6f6f2), BAND = flat(0xc4c4d4), PURP = flat(0x4a3a6e), tiers = [[24, 5], [19.4, 4.2], [14.8, 3.8], [10.2, 3.4], [6.6, 3], [3.4, 2.6]], ty = 0, tg = new THREE.Group();
    tiers.forEach(function (t, k) {
      var w = t[0], h = t[1], bd = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), WH); bd.position.y = ty + h / 2; tg.add(bd);
      var bn = new THREE.Mesh(new THREE.BoxGeometry(w + .3, .4, w + .3), BAND); bn.position.y = ty + .2; tg.add(bn);
      var tp = new THREE.Mesh(new THREE.BoxGeometry(w + .2, .25, w + .2), flat(0xffffff)); tp.position.y = ty + h + .02; tg.add(tp);
      if (k < 4) {
        var n = Math.max(2, Math.floor(w / 5)); for (var sd = 0; sd < 4; sd++) { var sg = new THREE.Group(); sg.rotation.y = sd * Math.PI / 2; for (var q = 0; q < n; q++) { if (k === 0 && sd === 0 && Math.abs(q - (n - 1) / 2) < .6) continue; var wn = new THREE.Mesh(new THREE.PlaneGeometry(1, Math.min(2, h * .5)), PURP); wn.position.set(-w / 2 + (q + .5) * w / n, ty + h * .58, w / 2 + .04); sg.add(wn); } tg.add(sg); }
      }
      ty += h + .25;
    });
    var sp = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 3.4, 5), GOLD); sp.position.y = ty + 1.7; tg.add(sp);
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .85), flat(0xe63946, { side: THREE.DoubleSide })); fl.position.set(.8, ty + 3, 0); tg.add(fl);
    var fr = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.2, .4), GOLD); fr.position.set(0, 2.6, 12.05); tg.add(fr);
    isleDoorMat = flat(0x4a3a6e); var dr = new THREE.Mesh(new THREE.PlaneGeometry(3, 4.8), isleDoorMat); dr.position.set(0, 2.5, 12.3); tg.add(dr);
    [[11, .25, 3.2, 14.6], [6, .5, 4.8, 13.4]].forEach(function (s) { var st = new THREE.Mesh(new THREE.BoxGeometry(s[0] + s[2] * 0 + 8, s[1], s[2]), WH); st.position.set(0, s[1] / 2, s[3]); tg.add(st); });
    iput(tg, TX, 0, TZ); ibox(TX, TZ, 12.4, 12.4);
    pspotTemple();
    function pspotTemple() { ispot(0, 8, 8, "Temple des assemblées mondiales", templeInfo); }
    var tl = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1, .14), [flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), label("TEMPLE - ASSEMBLEES", 256, 40, "#d8ac70", "#3a2412", 16), label("TEMPLE - ASSEMBLEES", 256, 40, "#d8ac70", "#3a2412", 16)]); tl.position.set(0, 7.3, 9.85); tg.add(tl);

    /* tikis (torches) autour du temple */
    [[-9, 4], [9, 4], [-16, -4], [16, -4]].forEach(function (c) {
      var tk = new THREE.Group(), ps = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, 3, 5), mat("bark", 1, 2)); ps.position.y = 1.5; tk.add(ps);
      var hd = new THREE.Mesh(new THREE.BoxGeometry(.9, .9, .6), flat(0x5a3a22)); hd.position.y = 3.2; tk.add(hd);
      [-.2, .2].forEach(function (x) { var e = new THREE.Mesh(new THREE.BoxGeometry(.14, .14, .05), glow(0xffd84a)); e.position.set(x, 3.3, .32); tk.add(e); });
      var fm = new THREE.Mesh(new THREE.ConeGeometry(.3, .8, 5), glow(0xffa030)); fm.position.y = 4.05; tk.add(fm); isleFlame.push(fm);
      iput(tk, c[0], 0, c[1]); icirc(c[0], c[1], .4);
    });

    /* palmiers, buissons fleuris, rochers */
    for (i = 0; i < 14; i++) {
      var a = i / 14 * Math.PI * 2 + rr(-.12, .12), rad = rr(35, 40), px = Math.cos(a) * rad, pz = Math.sin(a) * rad;
      if (px > 14 && px < 32 && pz > 12 && pz < 28) continue;
      var pg = new THREE.Group(), tr = new THREE.Mesh(new THREE.CylinderGeometry(.32, .5, 7.5, 5), mat("bark", 1, 3)); tr.position.y = 3.75; pg.add(tr);
      for (var lf = 0; lf < 6; lf++) { var la = lf / 6 * Math.PI * 2, lv = new THREE.Mesh(new THREE.BoxGeometry(4.2, .12, 1.1), flat(lf % 2 ? 0x2f9a3f : 0x3fb04a)); lv.position.set(Math.cos(la) * 1.9, 7.4, Math.sin(la) * 1.9); lv.rotation.y = -la; lv.rotation.z = Math.cos(0) * -.45; var lg = new THREE.Group(); lg.add(lv); pg.add(lg); lv.rotation.z = -.4; }
      var nut = new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 0), flat(0x6b4423)); nut.position.set(.3, 7, .3); pg.add(nut);
      iput(pg, px, 0, pz, rr(0, 6)); icirc(px, pz, .8);
    }
    for (i = 0; i < 16; i++) {
      var ba = rr(0, 6.28), br = rr(16, 31), bx = Math.cos(ba) * br, bz = Math.sin(ba) * br;
      if (Math.abs(bx) < 15 && bz > -24 && bz < 9) continue; if (Math.hypot(bx + 22, bz + 14) < 9) continue; if (Math.hypot(bx - 20, bz - 21) < 8) continue;
      var bg = new THREE.Group(), bs = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), flat(0x3fae4a)); bs.scale.y = .8; bs.position.y = .8; bg.add(bs);
      for (var fk = 0; fk < 4; fk++) { var fw = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), flat(fk % 2 ? 0xff7aa8 : 0xff4f6e)); fw.position.set(rr(-.9, .9), rr(.8, 1.5), rr(-.9, .9)); bg.add(fw); }
      iput(bg, bx, 0, bz); icirc(bx, bz, 1.2);
    }
    for (i = 0; i < 9; i++) {
      var ra = rr(0, 6.28), rrr = i < 5 ? rr(38, 43) : rr(20, 33), rx = Math.cos(ra) * rrr, rz = Math.sin(ra) * rrr;
      if (Math.abs(rx) < 15 && rz > -24 && rz < 9) continue; if (Math.hypot(rx + 22, rz + 14) < 9) continue; if (Math.hypot(rx - 20, rz - 21) < 8) continue;
      var rk = new THREE.Mesh(new THREE.IcosahedronGeometry(rr(.8, 1.6), 0), flat(0xa9a9b0)); rk.scale.y = .7; iput(rk, rx, .5, rz, rr(0, 6)); icirc(rx, rz, 1.1);
    }

    /* mare aux canards */
    var pdx = -22, pdz = -14;
    var pd = new THREE.Mesh(new THREE.CircleGeometry(6, 16), flat(0x3a86c8, { emissive: 0x0a2a4a, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); pd.rotation.x = -Math.PI / 2; iput(pd, pdx, .06, pdz);
    var pr = new THREE.Mesh(new THREE.RingGeometry(5.8, 7, 16), flat(0xc9a060, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); pr.rotation.x = -Math.PI / 2; iput(pr, pdx, .05, pdz);
    icirc(pdx, pdz, 5);
    [[-1.5, 1, .8, 1], [1.8, -1.2, .6, 2.2], [.2, 2.4, .55, 4]].forEach(function (d) { var dk = duck({ x: pdx + d[0], z: ZI + pdz + d[1], s: d[2], ry: d[3] }); circles.pop(); dk.position.y = .08; isleBobs.push({ g: dk, y: .08, p: d[3], a: .05 }); });
    ispot(pdx, pdz + 5, 6, "Mare aux canards", function () { say("La mare aux canards", ["Une mare miniature, avec de vrais canards miniatures. Ils ne sont pas du tout les mêmes que ceux de la forêt. Si, un peu.", "Coin. (Traduction : « Colomb n'a jamais su nager comme il le dit. »)", "L'eau est tiède. Les canards la jugent aussi."]); });

    /* banc + plage */
    var bn = new THREE.Group(), bs2 = new THREE.Mesh(new THREE.BoxGeometry(3, .25, 1), mat("plank", 2, 1)); bs2.position.y = .8; bn.add(bs2);
    var bk2 = new THREE.Mesh(new THREE.BoxGeometry(3, .9, .15), mat("plank", 2, 1)); bk2.position.set(0, 1.3, -.45); bn.add(bk2);
    [-1.2, 1.2].forEach(function (x) { var lg = new THREE.Mesh(new THREE.BoxGeometry(.2, .8, .8), mat("wood", 1, 1)); lg.position.set(x, .4, 0); bn.add(lg); });
    iput(bn, -9, 0, 14, .4); ibox(-9, 14, 1.7, .7);
    var cr = new THREE.Group(), cb = new THREE.Mesh(new THREE.BoxGeometry(.9, .4, .6), flat(0xe8452c)); cb.position.y = .25; cr.add(cb);
    [-.55, .55].forEach(function (x) { var cl = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), flat(0xe8452c)); cl.position.set(x, .5, .3); cr.add(cl); var ce = new THREE.Mesh(new THREE.BoxGeometry(.1, .15, .1), glow(0xffffff)); ce.position.set(x * .4, .55, .25); cr.add(ce); });
    iput(cr, 38, 0, -8); isleCrab = { g: cr, x: 38, z: -8, p: 0 };
    ispot(38, -8, 4, "Crabe", function () { say("Le crabe", ["Il avance de côté. Il pense que c'est la bonne direction.", "Clic clic. (Il demande si tu as vu Colomb.)", "Un crabe rouge. Il a des opinions sur les canards."]); });
    var sb = new THREE.Group(), sh2 = new THREE.Mesh(new THREE.BoxGeometry(5, .7, 1.8), flat(0x9a6a38)); sh2.position.y = .15; sb.add(sh2);
    var sm = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 4.5, 5), flat(0x2b1d14)); sm.position.y = 2.4; sb.add(sm);
    var ss = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3), flat(0xfffbe8, { side: THREE.DoubleSide })); ss.position.set(0, 2.6, 0); sb.add(ss);
    var sf = new THREE.Mesh(new THREE.BoxGeometry(.8, .5, .05), flat(0xe63946)); sf.position.set(0, 4.5, 0); sb.add(sf);
    iput(sb, 58, -.45, -4, 1.2); isleBobs.push({ g: sb, y: -.45, p: 1, a: .1 });

    /* sprites : Mamie Momo, danseuses, Yoleyole */
    var momoT = gridTex(MOMO_ROWS, { w: "#f4f4f8", s: "#e8b88a", k: "#2b1d14", r: "#c0392b", b: "#2f6fd0", B: "#1d4a9c", c: "#8a5a2b" });
    var momo = spriteAt(momoT, -14, 8, .15); icirc(-14, 8, .9);
    ispot(-14, 8, 5, "Mamie Momo", function () { momoTalk(0); });
    var shM = new THREE.Mesh(new THREE.CircleGeometry(.9, 8), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .25 })); shM.rotation.x = -Math.PI / 2; iput(shM, -14, .06, 8);

    var danceFrames = DLOOKS.map(function (L) {
      L.e = "#111";
      return [0, 1].map(function (f) {
        var rows = DANCE_BASE.map(function (r, j) {
          function shift(row, d) { return d > 0 ? "." + row.slice(0, row.length - 1) : row.slice(1) + "."; }
          if (j >= 12 && j <= 16) return shift(r, ((j + f) % 2) ? 1 : -1);
          if (j === 8) return f ? ".s.llllll.s." : r; if (j === 9) return f ? "s..cccccc..s" : r; if (j === 10) return f ? "...cccccc..." : r;
          return r;
        });
        return gridTex(rows, L);
      });
    });
    var dpos = [[-6, 20], [-2, 22], [3, 21], [8, 23], [-10, 24], [12, 19]];
    DLOOKS.forEach(function (L, k) { var d = spriteAt(danceFrames[k][0], dpos[k][0], dpos[k][1], .14); isleWalkers.push({ s: d, frames: danceFrames[k], kind: "dancer", st: "dance", t: Math.random() * 3, w: 3 + Math.random() * 3, tx: 0, tz: 0, x: dpos[k][0], z: dpos[k][1], sp: .8, spot: ispot(dpos[k][0], dpos[k][1], 3.2, "Danseuse hawaïenne", function () { say("La danseuse", ["Hula ! Elle ne s'arrête que pour boire et pour l'assemblée.", "Elle te propose de danser. Tu déclines poliment, ton dos aussi.", "Les fleurs, c'est elle qui les cueille. Les buissons, eux, ne sont pas d'accord."]); }) }); });
    var yoleFrames = YPALS.map(function (P, vi) {
      return [0, 1].map(function (f) {
        var rows = YOLE_ROWS.map(function (r, j) { var rr2 = r; if (j >= 8 && f) rr2 = (j % 2) ? "." + r.slice(0, 15) : r.slice(1) + "."; if (vi === 3 && j >= 1 && j <= 6) rr2 = rr2.replace(/d/g, String.fromCharCode(112 + j)); return rr2; });
        return gridTex(rows, P);
      });
    });
    for (i = 0; i < 8; i++) {
      var yx = rr(-26, 26), yz = rr(10, 28); if (Math.hypot(yx, yz) > 30) { yx *= .6; yz *= .6; }
      var y1 = spriteAt(yoleFrames[i % 4][0], yx, yz, .17);
      isleWalkers.push({ s: y1, frames: yoleFrames[i % 4], kind: "yole", st: "idle", t: 0, w: rr(1, 5), tx: 0, tz: 0, x: yx, z: yz, sp: .55, spot: ispot(yx, yz, 3, "Yoleyole", function () { say("Un Yoleyole", ["Un peuple tranquille et civilisé. Maître du monde, avec les canards.", "Il te regarde avec de grands yeux. Il ne dit rien. Il a déjà tout dit.", "Il y en a des violets, des bleus, des roses et des arc-en-ciel. Le plus rare chante.", "Les Yoleyole contrôlent le monde conjointement avec les canards. Les canards, eux, contrôlent le pain."]); }) });
    }

    /* Christophe Colomb, sur la plage */
    var col = human({ x: 33, z: 6 + ZI - ZA, ry: -1.3, shirt: 0xc23447, pants: 0x4a3020, hat: "hair", hatc: 0x1a1a22, s: 1.15, skin: 0xe0b088 });
    var brim = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .08, 3), flat(0x1a1a22)); brim.position.y = 2.72; col.add(brim);
    var plu = new THREE.Mesh(new THREE.BoxGeometry(.1, .5, .1), flat(0xffffff)); plu.position.set(.5, 3.05, 0); plu.rotation.z = -.5; col.add(plu);
    ispot(33, 6, 5, "Christophe Colomb", function () { say("Christophe Colomb", ["Un Yoleyole armé ?! Non ? Ah. Je suis Christophe Colomb, découvreur du monde... et de cette île. Momo m'a jeté à la mer, mais j'ai nagé.", "Le duel à l'épée existe sur le site 2D (avec l'épée du forgeron d'Articleland). Pas encore ici : mes feintes sont en répétition."]); });

    /* montgolfiere de retour vers le port */
    balIsleBack = balloonObj("bystripes"); iput(balIsleBack, 24, 0, 20, -.6); ibox(24, 20, 1.4, 1.4);
    ispot(24, 20, 6.2, "Montgolfière du retour", function () {
      showDlg("La montgolfière", "Le grand ballon bleu et jaune, retenu par deux cordes. Destination : le port de Gertrude, son sous-marin et Gerard.", [{ l: "Embarquer", f: function () { hideDlg(); startRide("port", balIsleBack); } }, { l: "Rester sur l'île", f: hideDlg }]);
    });
    (function () {
      var g = new THREE.Group(), post = new THREE.Mesh(new THREE.BoxGeometry(.25, 3, .25), mat("wood", 1, 2)); post.position.y = 1.5; g.add(post);
      var bd = new THREE.Mesh(new THREE.BoxGeometry(6, 1, .14), [flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), flat(0x5a3a22), label("ILE DES YOLEYOLE", 256, 40, "#d8ac70", "#3a2412", 17), label("ILE DES YOLEYOLE", 256, 40, "#d8ac70", "#3a2412", 17)]); bd.position.y = 2.6; g.add(bd);
      iput(g, 12, 0, 24, .3); icirc(12, 24, .4);
    })();

    /* assemblee : la foule devant le temple (visible seulement pendant) */
    var crowd = [["KaplouTch", "kap"], ["Dracula", "h"], ["Dave", "h"], ["Dove", "h"], ["Armalde", "arm"], ["canard", "d"], ["canard", "d"], ["canard", "d"], ["canard", "d"]], cx0 = -14.4, cstep = 3.6;
    crowd.forEach(function (c, k) {
      var x = cx0 + k * cstep, z = 10 + (k % 2) * 2.2, g = null;
      if (c[0] === "KaplouTch") { var tx = new THREE.TextureLoader().load(KAP_IMG); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestFilter; g = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .3, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); g.rotation.x = -Math.PI / 2; g.rotation.z = .5; iput(g, x, .16, z); }
      else if (c[0] === "Armalde") { var at = new THREE.TextureLoader().load(ARMALDE_IMG); at.magFilter = THREE.NearestFilter; at.minFilter = THREE.NearestFilter; var am = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 4.7), new THREE.MeshBasicMaterial({ map: at, transparent: true, alphaTest: .35, side: THREE.DoubleSide })); am.position.y = 2.35; g = new THREE.Group(); g.add(am); iput(g, x, .15, z); isleSprites.push(g); }
      else if (c[0] === "canard") { g = duck({ x: x, z: ZI + z, s: .95, ry: 0 }); circles.pop(); }
      else if (c[0] === "Dracula") { g = human({ x: x, z: z + ZI - ZA, ry: 0, shirt: 0x1a1a22, pants: 0x111118, hat: "hair", hatc: 0x111111, s: 1.1, skin: 0xe8e8f0 }); circles.pop(); var cp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, .1), flat(0x8a1020)); cp.position.set(0, 1.4, -.34); g.add(cp); }
      else if (c[0] === "Dave") { g = human({ x: x, z: z + ZI - ZA, ry: 0, shirt: 0xd63384, pants: 0x3a2a4a, hat: "cap", hatc: 0xd63384, s: 1.1 }); circles.pop(); }
      else { g = human({ x: x, z: z + ZI - ZA, ry: 0, shirt: 0xe8dca0, pants: 0x4a3020, hat: "hair", hatc: 0xaa4a22, apron: true, s: 1.1 }); circles.pop(); }
      var tag = nameTag(c[0]); tag.position.set(x, 4.4, z + ZI); forest.add(tag); isleTags.push(tag);
      var sp2 = ispot(x, z, 2.8, c[0] === "canard" ? "Canard" : c[0], (function (nm) { return function () { say(nm === "canard" ? "Un canard" : nm, nm === "canard" ? ["Coin. (Il est en pleine assemblée. Il prend des notes.)", "Il n'écoute pas vraiment. Il attend la fin pour le pain."] : ["« Chut, l'assemblée mondiale est en cours. »", "Il est là pour diriger le monde, avec les Yoleyole et les canards."]); }; })(c[0]));
      isleCrowd.push({ g: g, tag: tag, spot: sp2 });
    });
    R = R_keep;
  })();

  /* ---- dialogues de l'ile ---- */
  var MOMO_STORY = [
    "Ah, te voilà, petit. Moi, c'est Mamie Momo. Assieds-toi, je vais te parler des Yole Yole.",
    "Les Yole Yole sont un peuple tranquille et civilisé. Ils sont les maîtres du monde, qu'ils contrôlent conjointement avec les canards.",
    "Mais un jour, Critophe Colomb a débarqué sur l'île. Mon ex. Oui, oui, mon ex.",
    "Et que s'est-il mis à faire ? A draguer les Yole Yole ! Tous ! Sans exception, sous mes yeux !",
    "Ça m'a énervée. Alors je l'ai attrapé par le col et je l'ai jeté dans la mer, ce navigateur de pacotille. Plouf !",
    "Depuis, l'île est tranquille. Et chaque jour à 10h, 17h et 22h, la grande assemblée se tient dans le temple blanc, là-bas. Va voir le bâtiment pour les horaires."
  ];
  function momoTalk(i) {
    var last = i >= MOMO_STORY.length - 1;
    showDlg("Mamie Momo", MOMO_STORY[i], [{ l: last ? "Merci, Momo" : "Suite ▶︎", f: function () { if (last) hideDlg(); else momoTalk(i + 1); } }]);
  }
  function templeInfo() {
    var p = asmPhase(), rows = A_HOURS.map(function (h) { return h + "h00  -  durée : 15 minutes  -  " + asmStatusOf(h).toUpperCase(); }).join("\n");
    showDlg("Temple des assemblées mondiales", asmLine(p) + "\n\n" + rows + "\n\nLes Yole Yole et les canards se réunissent ici pour diriger le monde. Pendant l'assemblée, KaplouTch, Dracula, les canards, Dave, Dove et le vieux sage sont tous dans le temple. 10 minutes avant et après, on les trouve tous à la gare.", [{ l: "Fermer", f: hideDlg }]);
  }
  function isleAnim(dt) {
    var on = zone === "isle";
    if (!on) return;
    var m = isleWater.map; m.offset.x += dt * .012; m.offset.y += dt * .007;
    isleBobs.forEach(function (o) { o.g.position.y = o.y + Math.sin(clock * 1.1 + o.p) * o.a; });
    isleFlame.forEach(function (f, k) { f.scale.y = .8 + Math.sin(clock * 14 + k) * .25; });
    if (isleCrab) { isleCrab.g.position.x = isleCrab.x + Math.sin(clock * .6) * 2.5; isleCrab.g.position.z = ZI + isleCrab.z; isleCrab.g.rotation.y = Math.cos(clock * .6) > 0 ? 0 : 3.14; }
    /* assemblee */
    var p = asmPhase(), during = p.state === "during";
    if (isleState !== p.state) {
      isleState = p.state;
      isleCrowd.forEach(function (c) { c.g.visible = during; c.tag.visible = during; c.spot.r = during ? c.spot.r0 : 0; });
      isleDoorMat.color.setHex(during ? 0xfff3a0 : 0x4a3a6e);
    }
    /* sprites face a la camera */
    var cp = camera.position;
    isleSprites.forEach(function (g) { g.rotation.y = Math.atan2(cp.x - g.position.x, cp.z - g.position.z); });
    var fr = Math.floor(clock * 3.2) % 2;
    isleWalkers.forEach(function (w) {
      w.t += dt;
      if (w.st === "idle" || w.st === "dance") { if (w.t > w.w) { w.t = 0; w.w = 2 + Math.random() * 5; var r0 = Math.random(); if (w.kind === "dancer" && r0 < .45) { w.st = "dance"; } else { var a2 = Math.random() * 6.28, rd = 8 + Math.random() * 20, nx = Math.cos(a2) * rd, nz = Math.sin(a2) * rd + 4; if (Math.abs(nx) < 15 && nz < 8) nz = 10 + Math.random() * 14; if (Math.hypot(nx + 22, nz + 14) < 8) { nx = 0; nz = 20; } w.tx = nx; w.tz = nz; w.st = "go"; } } }
      else { var dx = w.tx - w.x, dz = w.tz - w.z, d = Math.hypot(dx, dz); if (d < .6) { w.st = "idle"; w.t = 0; w.w = 2 + Math.random() * 6; } else { w.x += dx / d * w.sp * dt; w.z += dz / d * w.sp * dt; } }
      var hop = w.st === "dance" ? Math.abs(Math.sin(clock * 6 + w.x)) * .3 : (w.st === "go" ? Math.abs(Math.sin(clock * 8 + w.x)) * .12 : 0);
      w.s.g.position.set(w.x, hop, w.z + ZI); w.spot.x = w.x; w.spot.z = w.z + ZI;
      w.s.m.material.map = w.frames[(w.st === "idle") ? 0 : fr];
    });
  }

  /* ---------- dialogues ---------- */
  var dlgOn = false, dlgKeys = [];
  function nA(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/«\s?/g, "\"").replace(/\s?»/g, "\""); }
  function showDlg(title, text, buttons, pic) {
    var pi = $("dpic"); if (pic) { pi.src = pic; pi.style.display = "block"; } else pi.style.display = "none";
    $("dt").textContent = nA(title); $("dp").textContent = nA(text); var b = $("db"); b.innerHTML = ""; dlgKeys = [];
    (buttons || [{ l: "OK", f: function () {} }]).forEach(function (bt, i) { var e = document.createElement("button"); e.textContent = (i + 1) + ". " + nA(bt.l); e.onclick = function () { bt.f(); }; b.appendChild(e); dlgKeys.push(bt); });
    $("dlg").style.display = "flex"; dlgOn = true; $("prompt").style.display = "none"; if (document.pointerLockElement) document.exitPointerLock();
    tone(440, .08, "square", .04);
  }
  function hideDlg() { $("dlg").style.display = "none"; dlgOn = false; if (!coarse && started && !cutscene) lock(); }
  function say(title, list) { showDlg(title, typeof list === "string" ? list : pick(list), [{ l: "OK", f: hideDlg }]); }

  var MG_LINES = [
    "Coin ! Entre, entre, ne touche pas aux cordes. Enfin si, un peu, mais doucement.",
    "Je suis le mongolfier. Avec ma famille, on s'occupe de toutes les montgolfières du monde. Toutes. Celle de la clairière, celle du port, celle de la mare... même celles que personne n'a jamais vues.",
    "Le champignon sur ma tête ? Il était là avant moi. Je ne sais plus si c'est lui qui me porte ou moi qui le porte. En tout cas, il ne tombe jamais.",
    "Moi, je viens de Fungan. Une grande ville. Très grande. Mais ça, c'est une autre histoire... je te la raconterai plus tard."
  ];
  var MG_KIDS = [["Un petit canard", "Papa dit toujours « coin » avant de décoller. C'est la check-list."], ["Un petit canard", "Moi, je gonfle les ballons. Mon frère les dégonfle. On est très complémentaires."], ["La mamie canard", "Mon mari raconte toujours la même histoire sur Fungan. Moi, je la connais par cœur. Elle est plus longue qu'il ne le dit."]];
  var fnKnown = false; try { fnKnown = localStorage.getItem("yy_fungan_known_v1") === "1"; } catch (e) {}
  function mgTalk(i) {
    var last = i >= MG_LINES.length - 1, btns = [];
    if (last) { fnKnown = true; try { localStorage.setItem("yy_fungan_known_v1", "1"); } catch (e) {} }
    btns.push({ l: last ? "Au revoir" : "Suite ▶︎", f: function () { if (last) hideDlg(); else mgTalk(i + 1); } });
    if (last || fnKnown) btns.push({ l: "Embarquer pour Fungan", f: function () { askFungan(); } });
    showDlg("Le mongolfier", MG_LINES[i], btns);
  }
  function askFungan() {
    showDlg("Le mongolfier", "Fungan ? Mais bien sûr ! Pas dans n'importe quel ballon, cela dit : il te faut la montgolfière spéciale, celle à spores. Monte, accroche-toi, et ne respire pas trop fort.", [{ l: "Monter à bord", f: function () { hideDlg(); startRide("fungan"); } }, { l: "Pas maintenant", f: hideDlg }]);
  }
  function askArticle() {
    showDlg("La montgolfière rouge", "Une grande montgolfière rouge, amarrée au milieu de la clairière. Sur la nacelle, une étiquette : « Prochain départ : Articleland. Montez, on s'occupe du reste. »", [{ l: "Monter à bord", f: function () { hideDlg(); startRide("art", balloon); } }, { l: "Pas maintenant", f: hideDlg }]);
  }

  /* ---------- toaster ---------- */
  var TOAST_FAIL = ["Le grille-pain fait « bzzz ». La tête soupire : « Nevermore. » Tu n'as pas osé demander quoi.", "Une tartine remonte à moitié, regarde le plafond, puis redescend.", "La tête ferme un œil. Le levier tremble. Tu retiens ton souffle. Rien.", "Ça sent le pain brûlé et le vieux papier.", "Tic... tic... tic... La résistance rougit, hésite, se ravise.", "Le grille-pain murmure quelque chose de sombre à propos des corbeaux et des lundis."];
  var toastTries = 0, eaten = false; try { eaten = localStorage.getItem("yy_aracnus_eaten_v1") === "1"; } catch (e) {}
  var shakeT = 0;
  function toasterUse() {
    if (eaten) { tone(110, .2, "square", .05); say("Le grille-pain", "Le grille-pain est vide. Tout le monde est déjà dehors."); return; }
    toastTries++; shakeT = .5; var boom = Math.random() < .3 || toastTries >= 6;
    if (!boom) { tone(95, .38, "sawtooth", .05); say("Le grille-pain", TOAST_FAIL); return; }
    toastTries = 0; eaten = true; try { localStorage.setItem("yy_aracnus_eaten_v1", "1"); } catch (e) {}
    tone(1568, .9, "sine", .12); tone(2093, .9, "sine", .1, .12);
    say("DING !", "La tête ouvre grand les yeux. Des tartines à visage humain jaillissent du grille-pain. Elles ont faim d'aracnus pixelanus.");
  }

  /* ---------- interactions ---------- */
  var SPOTS = [
    { x: balloon.position.x, z: balloon.position.z, r: 6, l: "Montgolfière rouge", f: askArticle },
    { x: P.pond.x - P.pond.r + .5, z: P.pond.z + 1, r: 4.5, l: "Grenouille", f: function () { say("La grenouille", ["Coa.", "La grenouille te regarde. Elle juge.", "Une grenouille. Pas un canard. Pas un cheval. Juste une grenouille."]); } },
    { x: P.ring.x, z: P.ring.z, r: 8, l: "Cercle de champignons", f: function () { say("Cercle de champignons", ["Neuf champignons en cercle. On dit qu'il ne faut pas s'y endormir. On dit aussi qu'il ne faut pas y chanter. Dans le doute, tu restes poli.", "Les champignons ne disent rien. Mais ils écoutent."]); } },
    { x: P.grottoDoor.x, z: P.grottoDoor.z, r: 5, l: "Entrer dans la grotte", f: function () { enterCave(); } },
    { x: P.squirrel.x + 2, z: P.squirrel.z + 2, r: 6, l: "Écureuil", f: function () { say("L'écureuil", ["Tchic-tchic.", "L'écureuil cache une noisette. Il oublie toujours où.", "Il y a un écureuil, dans l'arbre. Il te juge aussi."]); } },
    { x: P.log.x - 1, z: P.log.z, r: 3.5, l: "Escargot", f: function () { say("L'escargot", ["Il avance. Lentement. Mais il avance.", "Un escargot. Il est presque arrivé. Depuis hier."]); } },
    { x: -53, z: -11.5, r: 5, l: "Le mongolfier", f: function () { mgTalk(0); } },
    { x: -52, z: -8, r: 3, l: "Petit canard", f: function () { var k = MG_KIDS[Math.floor(Math.random() * 2)]; say(k[0], k[1]); } },
    { x: -50.5, z: -16.2, r: 3, l: "Petit canard", f: function () { var k = MG_KIDS[Math.floor(Math.random() * 2)]; say(k[0], k[1]); } },
    { x: -57, z: -7.2, r: 3.5, l: "La mamie canard", f: function () { say(MG_KIDS[2][0], MG_KIDS[2][1]); } }
  ];
  /* ---------- quetes : des "ouvertures" cachees en 3D (voir shared/quetes.js) ---------- */
  function qfind(id, title, txt) { return function () { say(title, txt); try { if (window.YYQuest) YYQuest.found(id); } catch (e) {} }; }
  SPOTS.push({ x: P.squirrel.x - 2.5, z: P.squirrel.z - 2, r: 3.4, l: "Plante aux feuilles carrées", f: qfind("salvia", "Une plante étrange", "Au pied de l'arbre de l'écureuil pousse une plante aux feuilles carrées. Elle sent le thé et le bois mouillé. Tu en mâches une. Lentement.") });
  SPOTS.push({ x: P.ring.x + 3.2, z: P.ring.z + 3.2, r: 3.4, l: "Champignons qui brillent", f: qfind("psilocybine", "Des champignons qui brillent", "Hors du cercle, trois champignons brillent faiblement. Ils ont l'air de savoir quelque chose. Tu en goûtes un. Ça n'a pas le goût de ce que ça sait.") });
  PORT_SPOTS.push({ x: PSTART.x - 2.5, z: PSTART.z - 2 + ZP, r: 5, l: "Bocal lumineux", f: qfind("meduse", "Un bocal lumineux", "À fleur de quai flotte un bocal qui brille d'un bleu abyssal : un reste du puits de méduses. Tu bois. Tu deviens un peu transparent.") });
  ISLE_SPOTS.push({ x: ISTART.x + 3, z: ISTART.z - 3 + ZI, r: 5, l: "Coupe de nectar", f: qfind("nectar", "Une coupe de nectar", "Une danseuse a oublié sa coupe sur un rocher. Ça sent la fleur de frangipanier et le jus de coco. Tu bois. Tes hanches ont soudain un avis.") });
  /* ---------- la maison dans le monde 3D + multijoueur ---------- */
  (function () {
    var hx = 7, hz = 30, g = new THREE.Group(); g.position.set(hx, 0, hz); g.rotation.y = -.35; forest.add(g);
    function pb(w, h, d, x, y, z, c) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(c)); m.position.set(x, y + h / 2, z); g.add(m); return m; }
    pb(4.2, 2.6, 3.2, 0, 0, 0, 0xe8dcb8); pb(4.4, .25, .3, 0, 2.6, 1.55, 0x8a5a31); pb(.9, 1.7, .12, -.9, 0, 1.62, 0x6a4527); pb(1.1, .9, .12, 1.0, 1.0, 1.62, 0xbfe8ff); pb(1.3, .12, .2, 1.0, .85, 1.7, 0xf4efe4);
    var rf = new THREE.Mesh(new THREE.ConeGeometry(3.7, 1.9, 4), flat(0x9a3a28)); rf.rotation.y = Math.PI / 4; rf.position.y = 3.55; g.add(rf); pb(.5, 1.4, .5, 1.1, 2.6, -.6, 0x8a8a94);
    var sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .5), label("MA MAISON", 192, 36, "#2a1a3a", "#ffd24a", 17)); sg.position.set(0, 3.1, 1.66); sg.material.side = THREE.DoubleSide; g.add(sg);
    circ(hx, hz, 3.2);
    function houseDlg() {
      var btns = [{ l: "Entrer chez moi", f: function () { hideDlg(); if (window.__yyHome) window.__yyHome.open(); else say("Ma maison", "La maison n'a pas pu se charger."); } }];
      if (window.YYNet3D) btns.push({ l: "Joueurs connectés / visiter une maison", f: function () { hideDlg(); setTimeout(function () { YYNet3D.list(); }, 50); } });
      btns.push({ l: "Fermer", f: hideDlg });
      showDlg("Ma maison", "Ta maison d'Articleland, avec son jardin, son étage et tous tes meubles. Tu peux la meubler ici aussi, et rendre visite à celle des autres joueurs connectés.", btns);
    }
    SPOTS.push({ x: hx, z: hz + 3.5, r: 5.5, l: "Ma maison", f: houseDlg });
    setInterval(function () { if (houseBusy() && document.pointerLockElement) { try { document.exitPointerLock(); } catch (e) {} } }, 300);
    function startNet() {
      if (!window.YYNet3D || window.__yyNetOn) return; window.__yyNetOn = true; var b = document.getElementById("yyMpBtn"); if (b) b.remove();
      YYNet3D.start({ T: THREE, scene: scene, camera: camera, getYaw: function () { return yaw; }, getZone: function () { return inCave ? "cave" : zone; }, mat: flat, label: label, showDlg: showDlg, hideDlg: hideDlg });
    }
    if (window.YYNet3D) {
      if (/[?&]mp=1/.test(location.search)) startNet();
      else { var mb = document.createElement("button"); mb.id = "yyMpBtn"; mb.type = "button"; mb.textContent = "👥 Jouer en multijoueur"; mb.style.cssText = "position:fixed;right:10px;top:8px;z-index:40;padding:6px 10px;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;color:#2b1d14;font:700 13px 'Courier New',monospace;cursor:pointer"; mb.onclick = startNet; document.body.appendChild(mb); }
    }
  })();
  var CAVE_SPOTS = [
    { x: 0, z: CZ - 1, r: 5, l: "Grille-pain à tête humaine", f: toasterUse },
    { x: -5, z: CZ - 12.5, r: 4, l: "Des yeux dans le noir", f: function () { say("Les yeux jaunes", "Deux yeux jaunes clignent dans le noir. Une voix : « Ne touche pas au grille-pain. Ou touche-le. Ce serait drôle. »"); } },
    { x: 5, z: CZ - 12.5, r: 4, l: "Des yeux dans le noir", f: function () { say("Les yeux jaunes", "Les yeux jaunes se ferment doucement. Ce n'était peut-être pas des yeux."); } },
    { x: 0, z: CZ + 12.5, r: 4, l: "Sortir de la grotte", f: function () { leaveCave(); } }
  ];
  var near = null, cardOpen = false, zone = "forest";
  function setZone(z) { zone = z; try { if (window.YYQuest) { var qz = { port: "port", isle: "ile", forest: "forest" }[z]; if (qz) YYQuest.scene(qz); if (z === "hub" || z === "museum") YYQuest.flag("hub3d"); } } catch (e) {} try { document.getElementById("zlab").textContent = { forest: "LA FORÊT", art: "ARTICLELAND", hub: "LE HUB", port: "LE PORT DE GERTRUDE", isle: "L'ÎLE DES YOLEYOLE", museum: "LE MUSÉE SUPRÊME" }[z] || ""; } catch (e) {} applyTime(); }
  function nearest() { var arr = inCave ? CAVE_SPOTS : zone === "art" ? ART_SPOTS : zone === "hub" ? HUB_SPOTS : zone === "port" ? PORT_SPOTS : zone === "isle" ? ISLE_SPOTS : zone === "museum" ? MUS_SPOTS : SPOTS, best = null, bd = 1e9, p = camera.position; arr.forEach(function (s) { var d = Math.hypot(s.x - p.x, s.z - p.z); if (d < s.r && d < bd) { bd = d; best = s; } }); return best; }
  function houseBusy() { return !!(window.__yyHome && window.__yyHome.isOpen && window.__yyHome.isOpen()) || !!(window.YYInv && YYInv.isOpen()); }
  /* ---------- recolte : arbres (hache) et rochers (pioche), en mode destruction de l'environnement ---------- */
  function harvest() {
    if (!window.YYInv || !YYInv.destroyMode() || cutscene) return false;
    var px = camera.position.x, pz = camera.position.z, fx = -Math.sin(yaw), fz = -Math.cos(yaw), best = null, bd = 99, i, o, d, dot, L;
    function consider(o, kind, reach) { if (o.cut) return; d = Math.hypot(o.x - px, o.z - pz); if (d > reach || d >= bd) return; dot = d < .01 ? 1 : ((o.x - px) * fx + (o.z - pz) * fz) / d; if (dot < .35) return; bd = d; best = { o: o, kind: kind }; }
    for (i = 0; i < TREES.length; i++) consider(TREES[i], "tree", 3.6 + TREES[i].s * .6);
    for (i = 0; i < ROCKS.length; i++) consider(ROCKS[i], "rock", 3.2 + ROCKS[i].s * .5);
    if (!best) { YYInv.toast("Rien à couper ou à miner devant toi. Approche-toi d'un arbre ou d'un rocher."); return true; }
    var o2 = best.o, node;
    if (best.kind === "tree") { if (!o2.node) o2.node = { hp: 5, max: 5, need: "axe", tier: 1, name: "un arbre", drops: [["bois", 2, 4, 1]] }; node = o2.node; }
    else {
      if (!o2.node) { var pt = YYInv.tier("pick"); o2.node = { hp: 4, max: 4, need: "pick", tier: 1, name: "un rocher", drops: [["pierre", 2, 4, 1], ["charbon", 1, 2, .35], ["sucre", 1, 2, .12], ["fer", 1, 1, pt >= 2 ? .22 : 0], ["or", 1, 1, pt >= 3 ? .1 : 0], ["diamant", 1, 1, pt >= 3 ? .05 : 0]] }; }
      node = o2.node;
    }
    var r = YYInv.hitNode(node);
    if (r && r.done) {
      o2.cut = true;
      if (best.kind === "tree") { o2.parts.forEach(function (p) { p[0].hide(p[1]); }); setTimeout(function () { o2.parts.forEach(function (p) { p[0].show(p[1]); }); o2.cut = false; o2.node = null; }, 180000); }
      else { o2.iRock.hide(o2.i); setTimeout(function () { o2.iRock.show(o2.i); o2.cut = false; o2.node = null; }, 240000); }
    }
    return true;
  }
  addEventListener("mousedown", function (e) { if (e.button === 0 && document.pointerLockElement && window.YYInv && YYInv.destroyMode() && !houseBusy() && started && !dlgOn) harvest(); });
  function interact() { if (cutscene || houseBusy()) return; if (dlgOn) { if (dlgKeys[0]) dlgKeys[0].f(); return; } if (window.YYInv && YYInv.destroyMode() && harvest()) return; if (near) near.f(); }
  $("prompt").onclick = interact; $("act").onclick = interact;

  /* ---------- grotte : transition ---------- */
  var inCave = false, saved = { x: 0, z: 0, yaw: 0 };
  function fadeTo(f, cb) { var fe = $("fade"); fe.style.opacity = 1; setTimeout(function () { cb(); fe.style.opacity = 0; }, 700); }
  function enterCave() { fadeTo(1, function () { saved.x = camera.position.x; saved.z = camera.position.z; saved.yaw = yaw; inCave = true; forest.visible = false; skyObjs.visible = false; cave.visible = true; caveLight.visible = true; scene.background = new THREE.Color(0x050308); scene.fog.color.setHex(0x050308); scene.fog.density = .05; ambient.intensity = .35; ambient.color.setHex(0x6a5a8a); sun.intensity = 0; camera.position.set(0, 1.7, CZ + 9); yaw = 0; pitch = 0; tone(196, .5, "sine", .06); tone(147, .7, "sine", .05, .22); setTimeout(function () { say("La grotte", "Il fait noir... Au milieu de la grotte, sur une table bancale, un grille-pain à tête humaine te regarde. La plaque dit : « E. A. Poe, modèle Corbeau »."); }, 900); }); }
  function leaveCave() { fadeTo(1, function () { inCave = false; forest.visible = true; skyObjs.visible = true; cave.visible = false; caveLight.visible = false; applyTime(); camera.position.set(saved.x, 1.7, saved.z); yaw = saved.yaw + Math.PI; pitch = 0; }); }

  /* ---------- trajet en montgolfiere / train ---------- */
  var cutscene = null, DESTX = { art: 50, forest: -45, fungan: -60, ile: 60, hub: 0, port: -50 }, DLAB = { art: "Articleland", forest: "la forêt", fungan: "Fungan", ile: "l'île des Yoleyole", hub: "le Hub", port: "le port de Gertrude" };
  function startRide(dest, tgt) {
    var tmp = false;
    if (!tgt) { tgt = balloonObj("spore"); tgt.position.copy(balloon.position); forest.add(tgt); balloon.visible = false; tmp = true; }
    cutscene = { dest: dest, t: 0, b: tgt, tmp: tmp, ox: tgt.position.x, oy: tgt.position.y, oz: tgt.position.z, rot: tgt.rotation.y, sc: tgt.scale.x };
    if (document.pointerLockElement) document.exitPointerLock();
    $("prompt").style.display = "none"; rtx(dest === "fungan" ? "Montgolfière spéciale !" : "Montgolfière !");
    tone(392, .2, "triangle", .08); tone(523, .25, "triangle", .08, .15);
    setTimeout(function () { rtx("Cap sur " + DLAB[dest] + "..."); }, 3500);
  }
  function rtx(t) { var e = $("rtx"); e.textContent = nA(t); e.style.opacity = 1; clearTimeout(rtx._t); rtx._t = setTimeout(function () { e.style.opacity = 0; }, 2400); }
  function endRide() {
    var cs = cutscene, k = cs.dest; $("fade").style.opacity = 1;
    setTimeout(function () {
      if (cs.tmp) { forest.remove(cs.b); balloon.visible = true; } else { cs.b.position.set(cs.ox, cs.oy, cs.oz); }
      if (windG) windG.gain.value = .22;
      if (k === "port" || k === "hub") { if (k === "port") { setZone("port"); camera.position.set(PSTART.x, 1.7, ZP + PSTART.z); } else { setZone("hub"); camera.position.set(-6, 1.7, ZH + 15); } yaw = 0; pitch = 0; cutscene = null; $("fade").style.opacity = 0; rtx(k === "port" ? "Bienvenue au port de Gertrude !" : "Le Hub — cœur de la réalité"); tone(523, .2, "triangle", .06); tone(659, .3, "triangle", .06, .15); if (!coarse) lock(); return; }
      if (k === "ile") { setZone("isle"); camera.position.set(ISTART.x, 1.7, ZI + ISTART.z); yaw = ISTART.yaw; pitch = 0; cutscene = null; $("fade").style.opacity = 0; rtx("Bienvenue sur l'île des Yoleyole !"); tone(523, .2, "triangle", .06); tone(659, .3, "triangle", .06, .15); tone(784, .4, "triangle", .06, .3); setTimeout(function () { if (zone === "isle") rtx(asmLine(asmPhase())); }, 3000); if (!coarse) lock(); return; }
      if (k === "fungan") { endBack = "forest"; $("eb").textContent = "Redescendre dans la forêt"; $("eh").textContent = "FUNGAN"; $("ep").textContent = "La grande ville de champignons apparaît à l'horizon, derrière les nuages de spores. Elle n'existe pas encore en 3D : c'est le prochain chantier."; $("end").style.display = "flex"; return; }
      if (k === "art") { setZone("art"); camera.position.set(-34, 1.7, ZA + 33); yaw = -2.3; pitch = 0; }
      else { setZone("forest"); camera.position.set(0, 1.7, 8); yaw = 0; pitch = 0; }
      cutscene = null; $("fade").style.opacity = 0;
      rtx(k === "art" ? "Bienvenue à Articleland !" : "De retour dans la forêt."); tone(523, .2, "triangle", .06); tone(659, .3, "triangle", .06, .15);
      if (!coarse) lock();
    }, 1300);
  }
  function rideTrain() {
    cutscene = { train: true, t: 0 }; if (document.pointerLockElement) document.exitPointerLock(); $("prompt").style.display = "none";
    rtx("Tchou tchou..."); tone(110, .5, "sawtooth", .06); tone(110, .5, "sawtooth", .06, .5); tone(110, .5, "sawtooth", .06, 1);
    setTimeout(function () { $("fade").style.opacity = 1; }, 1500);
    setTimeout(function () { rtx("Le train traverse les couches du monde..."); tone(220, .4, "sawtooth", .05); tone(165, .4, "sawtooth", .05, .6); }, 2600);
    setTimeout(function () {
      setZone("hub"); camera.position.set(0, 1.7, ZH + 25); yaw = 0; pitch = 0; cutscene = null; $("fade").style.opacity = 0; rtx("Le Hub — cœur de la réalité");
      tone(392, .3, "triangle", .07); tone(523, .3, "triangle", .07, .2); tone(784, .6, "triangle", .07, .4);
      if (!coarse) lock(); if (!frenMet) setTimeout(function () { if (!dlgOn && zone === "hub") frenTalk(false); }, 2800);
    }, 5200);
  }
  function enterMuseum() { fadeTo(1, function () { saved.x = camera.position.x; saved.z = camera.position.z; saved.yaw = yaw; setZone("museum"); camera.position.set(0, 1.7, ZM + 15); yaw = 0; pitch = 0; rtx("Musée suprême"); tone(330, .4, "sine", .05); tone(494, .5, "sine", .05, .25); }); }
  function leaveMuseum() { fadeTo(1, function () { setZone("hub"); camera.position.set(11.5, 1.7, ZH + 2); yaw = 1.57; pitch = 0; unstick(); }); }
  $("eb").onclick = function () { $("end").style.display = "none"; if (endBack === "port") { camera.position.set(PSTART.x, 1.7, ZP + PSTART.z); yaw = 0; pitch = 0; setZone("port"); } else { camera.position.set(0, 1.7, 8); yaw = 0; pitch = 0; setZone("forest"); } if (cutscene && cutscene.tmp) { forest.remove(cutscene.b); balloon.visible = true; } cutscene = null; $("fade").style.opacity = 0; if (!coarse) lock(); };

  /* ---------- controles ---------- */
  var started = false, yaw = 0, pitch = 0, keys = {}, joy = { x: 0, y: 0 };
  camera.position.set(P.start.x, 1.7, P.start.z);
  function lock() { try { var p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  $("start").onclick = function () {
    $("title").style.display = "none"; started = true; if (!AC) initAudio(); else if (AC.state === "suspended") AC.resume();
    if (coarse) { $("stick").style.display = "block"; $("act").style.display = "block"; $("jump").style.display = "block"; $("hint").textContent = "Joystick : marcher · glisser à droite : regarder · E : parler · ▲ : sauter"; } else lock();
  };
  cv.addEventListener("click", function () { if (started && !coarse && !dlgOn && !godMenu && !cutscene && !document.pointerLockElement) lock(); });
  document.addEventListener("mousemove", function (e) { if (!started || dlgOn || godMenu || cutscene) return; if (document.pointerLockElement === cv && Math.abs(e.movementX) < 250 && Math.abs(e.movementY) < 250) { yaw -= e.movementX * .0023; pitch -= e.movementY * .0023; pitch = Math.max(-1.3, Math.min(1.3, pitch)); } });
  var dragId = null, dragX = 0, dragY = 0;
  cv.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" || !started || dlgOn || godMenu || cutscene) return; if (e.clientX > innerWidth * .4) { dragId = e.pointerId; dragX = e.clientX; dragY = e.clientY; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener("pointermove", function (e) { if (e.pointerId !== dragId) return; yaw -= (e.clientX - dragX) * .005; pitch -= (e.clientY - dragY) * .005; pitch = Math.max(-1.3, Math.min(1.3, pitch)); dragX = e.clientX; dragY = e.clientY; });
  cv.addEventListener("pointerup", function (e) { if (e.pointerId === dragId) dragId = null; });
  addEventListener("keydown", function (e) {
    if (window.YYInv && YYInv.isOpen()) { var kk0 = e.key.toLowerCase(); if (kk0 === "e" || kk0 === "escape") YYInv.close(); return; }
    if (houseBusy() || window.__yyJukeOpen || window.__yyQuestOpen) return;
    var k = e.key.toLowerCase(); keys[k] = true;
    if (!started) return;
    if (!dlgOn && !cutscene && !godMenu) { godBuf.push(k); if (godBuf.length > 10) godBuf.shift(); if (godBuf.join(",") === "1,5,9,7,5,3,arrowup,arrowdown,arrowup,arrowdown") { godBuf = []; godOpen(); return; } }
    if (godMenu) { if (k === "escape") godClose(); return; }
    if (k === " " && !dlgOn && !cutscene && !godFly) jumpNow();
    if (dlgOn && /^[1-4]$/.test(k)) { var b = dlgKeys[+k - 1]; if (b) b.f(); return; }
    if (k === "e") { if (dlgOn || near) interact(); else if (window.YYInv) YYInv.toggle(); } else if (dlgOn && k === "enter") interact(); else if (k === "f" && window.YYInv && YYInv.destroyMode()) harvest();
    if (k === "m") { soundOn = !soundOn; if (master) master.gain.value = soundOn ? .5 : 0; }
    if (k === "n" && !inCave) { night = !night; applyTime(); }
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].indexOf(k) >= 0) e.preventDefault();
  });
  addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });
  (function () {
    var st = $("stick"), kn = $("knob"), id = null, cx = 0, cy = 0;
    function set(e) { var dx = e.clientX - cx, dy = e.clientY - cy, m = Math.min(1, Math.hypot(dx, dy) / 45), a = Math.atan2(dy, dx); joy.x = Math.cos(a) * m; joy.y = Math.sin(a) * m; kn.style.transform = "translate(" + joy.x * 35 + "px," + joy.y * 35 + "px)"; }
    st.addEventListener("pointerdown", function (e) { id = e.pointerId; st.setPointerCapture(id); var r = st.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; set(e); });
    st.addEventListener("pointermove", function (e) { if (e.pointerId === id) set(e); });
    function end(e) { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; kn.style.transform = ""; }
    st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
  })();

  /* ---------- saut + mode dieu ---------- */
  var jy = 0, vy = 0, godOn = false, godMenu = false, godFly = false, godClip = false, godHigh = false, godSpd = 1, godBuf = [];
  function jumpNow() { if (jy <= .001 && !cutscene && !dlgOn && !godMenu) { vy = godHigh ? 11 : 6.2; tone(260, .09, "square", .04); } }
  $("jump").addEventListener("pointerdown", function (e) { e.preventDefault(); if (started && !godFly) jumpNow(); });
  function godOpen() {
    godOn = true; godMenu = true; for (var k in keys) keys[k] = false;
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
    $("prompt").style.display = "none"; godBuild(); $("god").style.display = "flex"; $("godtag").style.display = "block";
  }
  function godClose() { godMenu = false; $("god").style.display = "none"; for (var k in keys) keys[k] = false; if (!coarse && started) lock(); }
  function godOff() { godOn = godFly = godClip = godHigh = false; godSpd = 1; $("godtag").style.display = "none"; godClose(); }
  function godTp(zn, x, z) {
    if (inCave) { inCave = false; forest.visible = true; skyObjs.visible = true; cave.visible = false; caveLight.visible = false; }
    setZone(zn); jy = godFly ? 3 : 0; vy = 0; camera.position.set(x, 1.7 + jy, z); unstick(); godClose();
  }
  function godBuild() {
    $("gfly").checked = godFly; $("gclip").checked = godClip; $("ghigh").checked = godHigh; $("gspd").value = godSpd; $("gspv").textContent = "x" + godSpd;
    $("gfly").onchange = function () { godFly = this.checked; vy = 0; };
    $("gclip").onchange = function () { godClip = this.checked; };
    $("ghigh").onchange = function () { godHigh = this.checked; };
    $("gspd").oninput = function () { godSpd = +this.value; $("gspv").textContent = "x" + godSpd; };
    $("gday").onclick = function () { if (inCave) return; night = false; applyTime(); };
    $("gnight").onclick = function () { if (inCave) return; night = true; applyTime(); };
    $("gclose").onclick = godClose; $("goff").onclick = godOff;
    var GZ = [
      ["La forêt", "forest", SPOTS, { x: 0, z: 8 }], ["Articleland", "art", ART_SPOTS, { x: -34, z: ZA + 33 }], ["Le Hub", "hub", HUB_SPOTS, { x: 0, z: ZH + 25 }],
      ["Le Musée suprême", "museum", MUS_SPOTS, { x: 0, z: ZM + 15 }], ["Le port de Gertrude", "port", PORT_SPOTS, { x: PSTART.x, z: ZP + PSTART.z }], ["L'île des Yoleyole", "isle", ISLE_SPOTS, { x: ISTART.x, z: ZI + ISTART.z }]
    ], box = $("gtp"); box.innerHTML = "";
    GZ.forEach(function (g) {
      var h = document.createElement("div"); h.className = "row"; h.innerHTML = "<b style='color:#ffd84a'></b>"; h.firstChild.textContent = nA(g[0]); box.appendChild(h);
      var seen = {}, mk = function (label, fn, cls) { var b = document.createElement("button"); b.textContent = nA(label); if (cls) b.className = cls; b.onclick = fn; h.appendChild(b); };
      h.appendChild(document.createElement("br"));
      mk("Arrivée", function () { godTp(g[1], g[3].x, g[3].z); }, "arr");
      if (g[1] === "forest") mk("La grotte", function () { godClose(); enterCave(); }, "arr");
      g[2].forEach(function (sp) { if (seen[sp.l] || /^(Yoleyole|Danseuse hawaïenne)$/.test(sp.l)) return; seen[sp.l] = 1; mk(sp.l, function () { godTp(g[1], sp.x, sp.z); }); });
    });
  }

  /* ---------- boucle ---------- */
  var last = performance.now(), walkT = 0, stepT = 0, clock = 0;
  INSTS.forEach(function (o) { o.done(); });
  applyTime();
  try { if (window.__yyLumInit) __yyLumInit({ THREE: THREE, scene: scene, camera: camera, renderer: renderer, cv: cv, sun: sun, ambient: ambient, sunM: sunM, moonM: moonM, skyObjs: skyObjs, applyTime: applyTime, getNight: function () { return night; }, zone: function () { return zone; }, inCave: function () { return inCave; }, coarse: coarse }); } catch (e) { try { console.error("lum init", e); } catch (x) {} }
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    var p = camera.position;
    if (cutscene) {
      jy = 0; vy = 0; var cs = cutscene; cs.t += dt; if (cs.train) { p.y = 1.7 + Math.sin(clock * 38) * .015; p.x += Math.sin(clock * 29) * .0008; } else { var b = cs.b, e = Math.max(0, cs.t - 1.2), h = Math.min(1, e / 7); h = h * h * (3 - 2 * h);
      b.position.set(cs.ox + Math.sin(clock * .5) * 1 + h * DESTX[cs.dest], cs.oy + h * 85, cs.oz - h * 60);
      p.set(b.position.x, b.position.y + 2.7, b.position.z); yaw += (Math.atan2(b.position.x - cs.ox, b.position.z - cs.oz) * -1 - yaw) * dt * .3 + dt * .05; pitch += (-.1 - pitch) * dt;
      if (windG) windG.gain.value = .22 + h * .35; if (cs.t > 9.4 && !cs.ended) { cs.ended = true; endRide(); }
      b.userData.flame.scale.y = .8 + Math.sin(clock * 20) * .2; }
    } else if (started && !dlgOn && !godMenu && !window.__yyFrozen && !houseBusy()) {
      var mx = 0, mz = 0;
      if (keys["z"] || keys["w"] || keys["arrowup"]) mz -= 1; if (keys["s"] || keys["arrowdown"]) mz += 1;
      if (keys["q"] || keys["a"] || keys["arrowleft"]) mx -= 1; if (keys["d"] || keys["arrowright"]) mx += 1;
      mx += joy.x; mz += joy.y; var m = Math.hypot(mx, mz); if (m > 1) { mx /= m; mz /= m; }
      var sp = (keys["shift"] ? 9 : 5) * dt * (godOn ? godSpd : 1), c = Math.cos(yaw), s = Math.sin(yaw), vx = (mx * c + mz * s) * sp, vz = (-mx * s + mz * c) * sp;
      if (godFly) { vx *= Math.cos(pitch); vz *= Math.cos(pitch); }
      if (inCave) { var nx = Math.max(-10.5, Math.min(10.5, p.x + vx)), nz = Math.max(CZ - 12.5, Math.min(CZ + 13, p.z + vz)); if (Math.abs(nx) > 2.6 || nz > CZ + 1 || nz < CZ - 3.6) { p.x = nx; } else if (Math.abs(nx) <= 2.6 && nz <= CZ + 1 && nz >= CZ - 3.6) { /* table */ } if (!(Math.abs(p.x) < 2.7 && nz < CZ + .2 && nz > CZ - 3.8)) p.z = nz; }
      else { var zc = zone === "art" ? ZA : zone === "hub" ? ZH : zone === "museum" ? ZM : zone === "port" ? ZP : zone === "isle" ? ZI : 0, nx2 = Math.max(-97, Math.min(97, p.x + vx)), nz2 = Math.max(zc - 97, Math.min(zc + 97, p.z + vz)); if (godOn && godClip) { nx2 = p.x + vx; nz2 = p.z + vz; } else if (zone === "hub") { var rx = nx2, rz = nz2 - ZH, rd = Math.hypot(rx, rz); if (rd > HUBR) { rx *= HUBR / rd; rz *= HUBR / rd; } nx2 = rx; nz2 = rz + ZH; }
        else if (zone === "museum") { nx2 = Math.max(-12.6, Math.min(12.6, nx2)); nz2 = Math.max(ZM - 17.4, Math.min(ZM + 17.4, nz2)); }
        else if (zone === "port") { nx2 = portOK(nx2, p.z) ? nx2 : p.x; nz2 = portOK(p.x, nz2) ? nz2 : p.z; }
        else if (zone === "isle") { var ix = nx2, iz = nz2 - ZI, idd = Math.hypot(ix, iz); if (idd > ISLR) { ix *= ISLR / idd; iz *= ISLR / idd; } nx2 = ix; nz2 = iz + ZI; }
        if (godOn && godClip) { p.x = nx2; p.z = nz2; } else { if (collides(p.x, p.z)) unstick(); if (!collides(nx2, p.z)) p.x = nx2; if (!collides(p.x, nz2)) p.z = nz2; } }
      if (m > .1 && jy <= 0) { walkT += dt * (keys["shift"] ? 11 : 8); stepT += dt * (keys["shift"] ? 11 : 8); if (stepT > Math.PI) { stepT = 0; step(); } }
      if (godFly) { var upk = (keys[" "] ? 1 : 0) - (keys["c"] ? 1 : 0); jy += upk * 7 * godSpd * dt - mz * Math.sin(pitch) * sp; jy = Math.max(0, Math.min(400, jy)); vy = 0; p.y = 1.7 + jy; }
      else { vy -= 18 * dt; jy += vy * dt; if (jy <= 0) { if (vy < -4) tone(110, .08, "triangle", .06); jy = 0; vy = 0; } p.y = 1.7 + jy + (jy <= 0 ? Math.sin(walkT) * (m > .1 ? .06 : 0) : 0); }
      near = nearest(); $("prompt").style.display = near ? "block" : "none"; if (near) $("prompt").textContent = (coarse ? "Touchez E : " : "[E] ") + nA(near.l);
    }
    camera.rotation.y = yaw; camera.rotation.x = pitch;
    skyObjs.position.set(camera.position.x, 0, camera.position.z);
    if (window.__musSpin) window.__musSpin.forEach(function (o) { o.rotation.y += dt * .6; }); if (fren) { fren.rotation.y = Math.atan2(camera.position.x - fren.position.x, camera.position.z - fren.position.z); }
    castleGlow.forEach(function (c, i) { c.rotation.y += dt; c.scale.setScalar(1 + Math.sin(clock * 2 + i) * .15); }); if (gertrude) gertrude.rotation.y = Math.sin(clock * .3) * .5; armAnim(dt);
    spinners.forEach(function (sp) { sp.rotation.z += dt * .8; });
    if (window.__fsp) window.__fsp.scale.y = 1 + Math.sin(clock * 6) * .15;
    if (window.__forgeEmb) window.__forgeEmb.material.color.setHex(Math.sin(clock * 9) > 0 ? 0xff6a20 : 0xffa040);
    bflies.forEach(function (b2) { b2.g.position.set(b2.x + Math.sin(clock * b2.s + b2.p) * 6, 1.4 + Math.sin(clock * b2.s * 2 + b2.p) * .6, ZA + b2.z + Math.cos(clock * b2.s + b2.p) * 6); b2.w.scale.x = .4 + Math.abs(Math.sin(clock * 12 + b2.p)); });
    artBalloon.userData.flame.scale.y = .8 + Math.sin(clock * 18) * .2; if (!cutscene) artBalloon.position.y = Math.sin(clock * .8 + 1) * .12;
    // animations
    var bal = balloon; if (!cutscene) bal.position.y = Math.sin(clock * .8) * .12; bal.userData.flame.scale.y = .8 + Math.sin(clock * 18) * .2;
    frog.position.y = Math.max(0, Math.sin(clock * 2.2)) * .3 * (Math.sin(clock * .4) > .6 ? 1 : 0);
    SQ.userData.tail.rotation.z = Math.sin(clock * 3) * .4; SQ.rotation.y = 1.3 + Math.sin(clock * .7) * .3;
    snail.position.x = P.log.x - 1.6 + ((clock * .03) % 1) * 3.2;
    ripples.forEach(function (r) { r.t += dt * .6; if (r.t > 1.6) { r.t = 0; r.x = P.pond.x + rr(-3, 3); r.z = P.pond.z + rr(-3, 3); } var sc = .3 + r.t * 2; r.m.scale.set(sc, sc, sc); r.m.position.set(r.x, .2, r.z); r.m.material.opacity = Math.max(0, .5 - r.t * .32); });
    smoke.forEach(function (s) { s.t += dt * .25; if (s.t > 1) s.t -= 1; var a = hutG.rotation.y; var lx = 2 + s.t * 1.5, lz = -1; s.m.position.set(P.hut.x + lx * Math.cos(a) + lz * Math.sin(a), 6.3 + s.t * 5, P.hut.z - lx * Math.sin(a) + lz * Math.cos(a)); s.m.scale.setScalar(.6 + s.t * 1.6); s.m.material.opacity = .6 * (1 - s.t); });
    [NPC.mg, NPC.kid1, NPC.kid2, NPC.gm].concat(LOOKERS).forEach(function (d, i) { var dx = camera.position.x - d.position.x, dz = camera.position.z - d.position.z; if (dx * dx + dz * dz < 400) { var t = Math.atan2(dx, dz), df = t - d.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); d.rotation.y += df * dt * 2; } d.position.y = Math.abs(Math.sin(clock * 2 + i * 1.7)) * .06; });
    clouds.forEach(function (c) { c.g.position.x += c.v * dt; if (c.g.position.x > 230) c.g.position.x = -230; });
    birds.forEach(function (b) { b.a += b.s * dt; b.g.position.set(Math.cos(b.a) * b.r, b.y + Math.sin(b.a * 3) * 1.5, Math.sin(b.a) * b.r); b.g.rotation.y = -b.a; b.w.rotation.x = Math.sin(clock * 10 + b.a) * .7; b.g.visible = !night && !inCave && zone === "forest"; });
    if (flyP.visible) { var pa = flyG.attributes.position; for (var i = 0; i < flies.length; i++) { var f = flies[i]; pa.array[i * 3] = f.x + Math.sin(clock * f.s + f.p) * 1.6; pa.array[i * 3 + 1] = f.y + Math.sin(clock * f.s * 1.7 + f.p) * .5; pa.array[i * 3 + 2] = f.z + Math.cos(clock * f.s + f.p) * 1.6; } pa.needsUpdate = true; }
    if (inCave) { caveLight.intensity = 1.3 + Math.sin(clock * 11) * .15 + (Math.random() - .5) * .25; bat.position.set(Math.cos(clock * 1.3) * 8, 4.5 + Math.sin(clock * 3) * .6, CZ - 4 + Math.sin(clock * 1.3) * 7 + 0); bat.rotation.y = -clock * 1.3; shakeT = Math.max(0, shakeT - dt); toaster.position.x = Math.sin(clock * 60) * .05 * (shakeT > 0 ? 1 : 0); toaster.children[4].rotation.z = Math.sin(clock * 1.2) * .06; }
    P.eyes.visible = (Math.sin(clock * .7) > -.9);
    portAnim(dt); isleAnim(dt);
    if (window.__yyLumFrame) { try { __yyLumFrame(dt); } catch (e) { window.__yyLumFrame = null; try { console.error("lum", e); } catch (x) {} } }
    renderer.render(scene, camera);
    if (window.__yyLumPost) { try { __yyLumPost(); } catch (e) { window.__yyLumPost = null; } }
  }
  requestAnimationFrame(frame);
  window.__yy3d = { go: function (z) { setZone(z); camera.position.set(0, 1.7, z === "art" ? ZA + 28 : z === "hub" ? ZH + 25 : z === "museum" ? ZM + 15 : z === "port" ? ZP + PSTART.z : z === "isle" ? ZI + ISTART.z : 30); }, train: rideTrain, scene: scene, camera: camera, setYaw: function (y, p) { yaw = y; pitch = p || 0; }, tp: function (x, z) { camera.position.x = x; camera.position.z = z; }, night: function (n) { night = n; applyTime(); }, start: function () { $("start").click(); }, enterCave: enterCave, ride: startRide };
})();
