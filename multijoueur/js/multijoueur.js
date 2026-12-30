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
  var night = (function () { var q = location.search; if (/nuit=1/.test(q)) return true; if (/jour=1/.test(q)) return false; var h = new Date().getHours(); return h >= 19 || h < 8; })();

  /* ---------- rendu PS1 ---------- */
  var cv = $("c"), renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(1);
  /* meme resolution interne que la maison solo (js/30-maison-meubles.js) : un seul juste milieu pour les deux mondes */
  var LOWH = innerWidth < 760 ? 300 : 360, RW = 320, RH = 240, U = { res: { value: new THREE.Vector2(160, 120) } };
  var scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xbfe8ff, .018);
  var camera = new THREE.PerspectiveCamera(70, 16 / 9, .25, 260); camera.rotation.order = "YXZ";
  var houseZoom = 0;   /* la maison est un peu plus pixelisee que le lobby, comme en solo */
  function resize() { var w = innerWidth, h = innerHeight, LH = Math.round(LOWH * (houseZoom ? .86 : 1)); RH = LH; RW = Math.max(160, Math.round(LH * w / h)); renderer.setSize(RW, RH, false); camera.aspect = w / h; camera.updateProjectionMatrix(); U.res.value.set(RW / 2, RH / 2); }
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
  var ambient = new THREE.AmbientLight(0xffffff, .8); scene.add(ambient);
  var sun = new THREE.DirectionalLight(0xfff0c0, .75); sun.position.set(40, 80, 30); scene.add(sun);
  var forest = new THREE.Group(); scene.add(forest);
  var skyObjs = new THREE.Group(); scene.add(skyObjs);

  /* ---------- helpers ---------- */
  var circles = [], boxes = [];
  function circ(x, z, r) { circles.push({ x: x, z: z, r: r }); }
  function box(x, z, hw, hd) { boxes.push({ x: x, z: z, hw: hw, hd: hd }); }
  var INSTS = [];
  function inst(geo, material, max) {
    var m = new THREE.InstancedMesh(geo, material, max); var n = 0; m.frustumCulled = false; var d = new THREE.Object3D(), c = new THREE.Color(); forest.add(m);
    var o = {
      add: function (x, y, z, sx, sy, sz, ry, col) { if (n >= max) return; d.position.set(x, y, z); d.rotation.set(0, ry || 0, 0); d.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); d.updateMatrix(); m.setMatrixAt(n, d.matrix); c.set(col == null ? 0xffffff : col); m.setColorAt(n, c); n++; },
      done: function () { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    };
    INSTS.push(o); return o;
  }
  function trans(g, x, y, z) { g.translate(x, y, z); return g; }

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
  TEX.marble = mkTex(64, function (g, s) { g.fillStyle = "#757a92"; g.fillRect(0, 0, s, s); spk(g, s, 260, "rgba(80,90,130,.25)", "rgba(255,255,255,.6)"); g.fillStyle = "rgba(150,160,200,.5)"; g.fillRect(0, 0, s, 1); g.fillRect(0, s / 2, s, 1); g.fillRect(0, 0, 1, s); g.fillRect(s / 2, 0, 1, s); for (var i = 0; i < 6; i++) { g.fillStyle = "rgba(140,150,190,.25)"; var x = Math.floor(R() * s), y = Math.floor(R() * s); g.fillRect(x, y, 8 + Math.floor(R() * 10), 1); } });
  TEX.wstone = mkTex(64, function (g, s) { g.fillStyle = "#d9d9e4"; g.fillRect(0, 0, s, s); for (var y = 0; y < s; y += 8) for (var x = (y / 8 % 2) * 8; x < s + 8; x += 16) { var l = 205 + Math.floor(R() * 36); g.fillStyle = "rgb(" + l + "," + l + "," + (l + 10 > 255 ? 255 : l + 10) + ")"; g.fillRect(x + 1, y + 1, 14, 6); } spk(g, s, 120, "rgba(100,110,160,.18)", "rgba(255,255,255,.5)"); });
  TEX.mosaic = mkTex(64, function (g, s) { for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#e8dcc0" : "#3a2a5a"; g.fillRect(x * 8, y * 8, 8, 8); } spk(g, s, 120, "rgba(0,0,0,.18)", "rgba(255,255,255,.25)"); });
  TEX.carpet = mkTex(32, function (g, s) { g.fillStyle = "#7a1a2a"; g.fillRect(0, 0, s, s); g.fillStyle = "#c9a24a"; g.fillRect(0, 0, 3, s); g.fillRect(s - 3, 0, 3, s); spk(g, s, 60, "#5a1020", "#9a2a3a"); });
  var WIN_PALE = glow(0xcfe6ff), WIN_GOLD = glow(0xffd070), GOLD = flat(0xe0b04a, { emissive: 0x4a3410 }), GLOWC = glow(0x7ae0ff);
  var FREN_IMG = "data:image/png;base64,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", KAP_IMG = "data:image/webp;base64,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";
  /* ---------- sons ---------- */
  var AC = null, master = null, soundOn = true, windG = null, revIn = null, noiseBuf = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function initAudio() {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .5;
      var comp = AC.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 24; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .2;
      master.connect(comp); comp.connect(AC.destination);
      /* reverbération : réponse impulsionnelle générée */
      var rl = Math.floor(AC.sampleRate * 1.8), ib = AC.createBuffer(2, rl, AC.sampleRate), ch, i;
      for (ch = 0; ch < 2; ch++) { var cd = ib.getChannelData(ch); for (i = 0; i < rl; i++) cd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rl, 2.8); }
      revIn = AC.createConvolver(); revIn.buffer = ib; var rg = AC.createGain(); rg.gain.value = .45; revIn.connect(rg); rg.connect(master);
      /* bruit blanc partagé par tous les effets */
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); var nd = noiseBuf.getChannelData(0); for (i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      /* vent : bruit brun, filtre et volume modulés lentement */
      var len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0), last = 0; for (i = 0; i < len; i++) { last = (last + (Math.random() * 2 - 1) * .05) * .985; d[i] = last * 3; }
      var src = AC.createBufferSource(); src.buffer = buf; src.loop = true; var f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 600; windG = AC.createGain(); windG.gain.value = .22; src.connect(f); f.connect(windG); windG.connect(master); src.start();
      var l1 = AC.createOscillator(), l1g = AC.createGain(); l1.frequency.value = .07; l1g.gain.value = 240; l1.connect(l1g); l1g.connect(f.frequency); l1.start();
      var l2 = AC.createOscillator(), l2g = AC.createGain(); l2.frequency.value = .11; l2g.gain.value = .05; l2.connect(l2g); l2g.connect(windG.gain); l2.start();
    } catch (e) {}
  }
  function route(n, pan, rev) {
    var dst = master;
    if (pan && AC.createStereoPanner) { var p = AC.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(master); dst = p; }
    n.connect(dst);
    if (rev && revIn) { var s = AC.createGain(); s.gain.value = rev; n.connect(s); s.connect(revIn); }
  }
  /* tone(fréquence, durée, forme, volume, délai, {to: fréquence finale, pan, rev, a: attaque}) */
  function tone(f, d, type, v, when, o) {
    if (!AC || !soundOn) return; o = o || {};
    var t = AC.currentTime + (when || 0), os = AC.createOscillator(), g = AC.createGain();
    os.type = type || "triangle"; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v || .1, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    os.connect(g); route(g, o.pan, o.rev); os.start(t); os.stop(t + d + .03);
  }
  /* noise(durée, type de filtre, fréquence départ, fréquence fin, volume, délai, {q, pan, rev, a}) */
  function noise(d, ftype, f0, f1, v, when, o) {
    if (!AC || !soundOn || !noiseBuf) return; o = o || {};
    var t = AC.currentTime + (when || 0), s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; s.loop = true; fl.type = ftype || "bandpass"; fl.Q.value = o.q || 1;
    fl.frequency.setValueAtTime(f0, t); if (f1) fl.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v || .1, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(fl); fl.connect(g); route(g, o.pan, o.rev); s.start(t, Math.random() * 1.5); s.stop(t + d + .03);
  }
  /* position sonore : panoramique + volume selon la caméra */
  function spat(x, z) {
    var dx = x - camera.position.x, dz = z - camera.position.z, d = Math.hypot(dx, dz) || 1;
    return { pan: (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d * Math.min(1, d / 3), vol: Math.max(.25, 1 / (1 + d * .06)) };
  }
  function SP(p) { return p ? spat(p.x, p.z) : { pan: 0, vol: 1 }; }
  var sfx = {
    click: function () { tone(1100, .04, "square", .025, 0, { to: 700 }); },
    open: function () { tone(520, .07, "triangle", .05); tone(780, .1, "triangle", .045, .06, { rev: .2 }); },
    close: function () { tone(700, .06, "triangle", .04, 0, { to: 450 }); },
    step: function () { noise(.06, "lowpass", rnd(700, 1100), 250, .09); tone(rnd(60, 85), .08, "sine", .1); },
    jump: function () { tone(230, .16, "sine", .07, 0, { to: 520 }); noise(.1, "bandpass", 800, 1800, .03); },
    land: function (v) { v = v || 1; tone(95, .14, "sine", .11 * v, 0, { to: 45 }); noise(.1, "lowpass", 700, 200, .09 * v); },
    pad: function () { tone(200, .4, "sine", .09, 0, { to: 900, rev: .2 }); tone(400, .35, "triangle", .05, .04, { to: 1500 }); noise(.15, "bandpass", 600, 3000, .03); },
    portal: function () { noise(.9, "bandpass", 300, 3200, .08, 0, { q: 2, rev: .4, a: .2 }); [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, .5, "sine", .035, i * .07, { rev: .35 }); }); },
    alarm: function () { [330, 330, 440].forEach(function (f, i) { tone(f, .28, "sawtooth", .045, i * .22, { rev: .3 }); tone(f * 1.5, .28, "square", .015, i * .22); }); },
    count: function (n) { tone(n <= 1 ? 880 : 660, .14, "square", .05); },
    go: function () { tone(990, .4, "square", .06, 0, { rev: .2 }); tone(1320, .4, "triangle", .05); tone(1980, .5, "sine", .03, .05, { rev: .3 }); },
    welcome: function () { tone(523, .2, "triangle", .06, 0, { rev: .3 }); tone(659, .3, "triangle", .06, .15, { rev: .3 }); tone(784, .5, "triangle", .06, .3, { rev: .3 }); },
    /* --- duel --- */
    swing: function (p) { var s = SP(p); noise(.22, "bandpass", 450, 2600, .13 * s.vol, 0, { q: 1.3, pan: s.pan, a: .04 }); tone(200, .2, "sawtooth", .025 * s.vol, 0, { to: 80, pan: s.pan }); },
    clang: function (s, heavy) { var b = heavy ? 520 : 1050; [1, 2.32, 4.25, 6.63].forEach(function (m, i) { tone(b * m, (heavy ? .7 : .5) - i * .08, "sine", .1 * s.vol / (1 + i * .7), 0, { pan: s.pan, rev: .25 }); }); noise(.07, "highpass", 3500, 6000, .11 * s.vol, 0, { pan: s.pan }); },
    hit: function (p) { var s = SP(p); sfx.clang(s, false); tone(150, .2, "sine", .18 * s.vol, 0, { to: 50, pan: s.pan }); noise(.16, "lowpass", 1400, 200, .15 * s.vol, 0, { pan: s.pan }); },
    block: function (p) { var s = SP(p); sfx.clang(s, true); tone(110, .12, "sine", .1 * s.vol, 0, { to: 60, pan: s.pan }); },
    hurt: function () { tone(75, .4, "sine", .22, 0, { to: 30 }); noise(.25, "lowpass", 1600, 150, .18); sfx.clang({ pan: 0, vol: .7 }, false); tone(260, .25, "sawtooth", .04, .05, { to: 120 }); },
    guard: function () { tone(1900, .07, "sine", .04, 0, { to: 2600, rev: .15 }); noise(.05, "highpass", 4000, 7000, .04); },
    ko: function () { tone(330, .9, "sawtooth", .07, 0, { to: 70, rev: .4 }); tone(60, .8, "sine", .2, 0, { to: 28, rev: .3 }); noise(.6, "lowpass", 900, 100, .14); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .35, "triangle", .07, i * .12, { rev: .3 }); tone(f * 2, .3, "square", .018, i * .12); }); [523, 659, 784, 1047].forEach(function (f) { tone(f, 1, "triangle", .045, .55, { rev: .4 }); }); },
    lose: function () { [392, 370, 330, 294].forEach(function (f, i) { tone(f, .4, "triangle", .06, i * .16, { rev: .3 }); }); },
    fall: function () { tone(500, .7, "sine", .07, 0, { to: 90 }); },
    crack: function (x, z) { var s = spat(x, z); noise(.08, "bandpass", rnd(1500, 3500), 900, .1 * s.vol, 0, { q: 3, pan: s.pan }); tone(rnd(120, 200), .1, "square", .03 * s.vol, 0, { to: 60, pan: s.pan }); },
    chat: function () { tone(1175, .08, "sine", .05); tone(1568, .16, "sine", .04, .07, { rev: .15 }); },
    whistle: function (x, z) { var s = spat(x, z); tone(500, .8, "sine", .035 * s.vol, 0, { to: 2000, pan: s.pan }); noise(.8, "bandpass", 800, 3500, .012 * s.vol, 0, { q: 4, pan: s.pan }); },
    boom: function (x, z) { var s = spat(x, z); tone(rnd(55, 85), .8, "sine", .16 * s.vol, 0, { to: 26, pan: s.pan, rev: .35 }); noise(.5, "lowpass", 2000, 200, .16 * s.vol, 0, { pan: s.pan, rev: .3 }); for (var i = 0; i < 6; i++) noise(.04, "highpass", rnd(3500, 7000), 0, .05 * s.vol, .12 + i * rnd(.05, .12), { pan: s.pan }); }
  };
  function chirp() {
    var i;
    if (night) { for (i = 0; i < 4; i++) tone(rnd(3900, 4300), .03, "sine", .012, i * .07, { pan: rnd(-.8, .8) }); return; }
    var b = rnd(2200, 3600), pan = rnd(-.9, .9), n = 2 + Math.floor(Math.random() * 3);
    for (i = 0; i < n; i++) tone(b * (1 + (i % 2) * .18), .08, "sine", .03, i * .1, { to: b * (1.1 + (i % 2) * .25), pan: pan, rev: .15 });
  }
  function step() { sfx.step(); }
  setInterval(function () { if (started && soundOn && AC && !CR.active && Math.random() < .55) chirp(); }, 2600);
  document.addEventListener("pointerdown", function (e) { if (e.target && e.target.closest && e.target.closest("button") && e.target.id !== "chBtn") sfx.click(); }, true);
  /* ---------- dialogues ---------- */
  var dlgOn = false, dlgKeys = [];
  function nA(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/«\s?/g, "\"").replace(/\s?»/g, "\""); }
  function showDlg(title, text, buttons, pic) {
    var pi = $("dpic"); if (pic) { pi.src = pic; pi.style.display = "block"; } else pi.style.display = "none";
    $("dt").textContent = nA(title); $("dp").textContent = nA(text); var b = $("db"); b.innerHTML = ""; dlgKeys = [];
    (buttons || [{ l: "OK", f: function () {} }]).forEach(function (bt, i) { var e = document.createElement("button"); e.textContent = (i + 1) + ". " + nA(bt.l); e.onclick = function () { bt.f(); }; b.appendChild(e); dlgKeys.push(bt); });
    $("dlg").style.display = "flex"; dlgOn = true; $("prompt").style.display = "none"; if (document.pointerLockElement) document.exitPointerLock();
    sfx.open();
  }
  function hideDlg() { var wasOn = dlgOn; if (wasOn) sfx.close(); $("dlg").style.display = "none"; dlgOn = false; if (!coarse && started && !cutscene) lock(); }
  function say(title, list) { showDlg(title, typeof list === "string" ? list : pick(list), [{ l: "OK", f: hideDlg }]); }

  /* ===================== LOBBY MINIJEUX : L'ARENE DE GERTRUDE ===================== */
  // Cycle jour/nuit local conservé.
  var zone = "lobby", inCave = false, cutscene = null, started = false, yaw = 0, pitch = 0;
  var RA = 26, RO = 41, RM1 = 50, RM2 = 62, PI = Math.PI, castleGlow = [], portals = [], flames = [], SPOTS = [], near = null;
  function spot(x, z, r, l, f) { SPOTS.push({ x: x, z: z, r: r, l: l, f: f }); }
  function nearest() { var best = null, bd = 1e9, p = camera.position; SPOTS.forEach(function (s) { if (s.y && jy < s.y - .6) return; var d = Math.hypot(s.x - p.x, s.z - p.z); if (d < s.r && d < bd) { bd = d; best = s; } }); return best; }
  function interact() { if (HS.game) return; if(CR.active&&!dlgOn)return; if (cutscene) return; if (dlgOn) { if (dlgKeys[0]) dlgKeys[0].f(); return; } if (near) near.f(); }
  $("prompt").onclick = interact; $("act").onclick = interact;
  function rtx(t) { var e = $("rtx"); e.textContent = nA(t); e.style.opacity = 1; clearTimeout(rtx._t); rtx._t = setTimeout(function () { e.style.opacity = 0; }, 2800); }
  function M(g, m, x, y, z, p) { var o = new THREE.Mesh(g, m); o.position.set(x, y, z); (p || forest).add(o); return o; }
  function bx(w, h, d, m, x, y, z, p) { return M(new THREE.BoxGeometry(w, h, d), m, x, y, z, p); }
  function cy(a, b, h, s, m, x, y, z, p) { return M(new THREE.CylinderGeometry(a, b, h, s), m, x, y, z, p); }
  function cn(r, h, s, m, x, y, z, p) { return M(new THREE.ConeGeometry(r, h, s), m, x, y, z, p); }
  function W(th, lx, lz) { return [lx * Math.cos(th) + lz * Math.sin(th), -lx * Math.sin(th) + lz * Math.cos(th)]; }
  function ws(a, b, c) { return mat("wstone", a, b, c); }
  var DS = { side: THREE.DoubleSide }, MARB = flat(0xe8e4f0), H = -PI / 2;

  /* collisions : douves, murs de l'arene */
  var plats = [], gfloor = 0;
  function floorAt(x, z, j) { var f = 0; for (var q = 0; q < plats.length; q++) { var b = plats[q]; if (Math.abs(x - b.x) < b.hw + .3 && Math.abs(z - b.z) < b.hd + .3 && b.top <= j + .4 && b.top > f) f = b.top; } return f; }
  function platHit(x, z, j) { for (var q = 0; q < plats.length; q++) { var b = plats[q]; if (Math.abs(x - b.x) < b.hw + .4 && Math.abs(z - b.z) < b.hd + .4 && j < b.top - .35) return true; } return false; }
  function wallHit(x, z) {
    var r = Math.hypot(x, z);
    if (r > RM1 - .4 && r < RM2 + .4) return !(Math.abs(x) < 3.5 || Math.abs(z) < 3.5);
    if (r > RA - .5 && r < RO + 1.2) return !(Math.abs(x) < 4.2 || Math.abs(z) < 4.2);
    return false;
  }
  var obbs = [];
  function obb(gx, gz, th, lx, lz, hw, hd) { var q = W(th, lx, lz); obbs.push({ x: gx + q[0], z: gz + q[1], c: Math.cos(th), s: Math.sin(th), hw: hw, hd: hd }); }
  function collides(x, z) {
    var r = .5, i; if (wallHit(x, z)) return true;
    for (i = 0; i < obbs.length; i++) { var o = obbs[i], dx = x - o.x, dz = z - o.z, lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; if (Math.abs(lx) < o.hw + r && Math.abs(lz) < o.hd + r) return true; }
    for (i = 0; i < circles.length; i++) { var c = circles[i], dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < (c.r + r) * (c.r + r)) return true; }
    for (i = 0; i < boxes.length; i++) { var b = boxes[i]; if (Math.abs(x - b.x) < b.hw + r && Math.abs(z - b.z) < b.hd + r) return true; }
    return false;
  }
  function unstick() {
    var p = camera.position; if (!collides(p.x, p.z) && !platHit(p.x, p.z, jy)) return;
    for (var r = .4; r <= 20; r += .4) for (var a = 0; a < 6.2832; a += .35) { var nx = p.x + Math.cos(a) * r, nz = p.z + Math.sin(a) * r; if (!collides(nx, nz) && !platHit(nx, nz, jy)) { p.x = nx; p.z = nz; return; } }
  }

  /* ---------- sol, douves, sable ---------- */
  var gr = M(new THREE.CircleGeometry(RM1, 48), mat("pave", 44, 44), 0, 0, 0); gr.rotation.x = H;
  var lawn = M(new THREE.RingGeometry(RM2 - .2, 170, 48, 1), mat("grass", 85, 85), 0, 0, 0); lawn.rotation.x = H;
  var wat = M(new THREE.RingGeometry(RM1 - .1, RM2 + .1, 48), flat(0x2d6fc0, { emissive: 0x0c2c5a }), 0, -.7, 0); wat.rotation.x = H;
  var bed = M(new THREE.RingGeometry(RM1 - .1, RM2 + .1, 48), flat(0x10182a), 0, -1.8, 0); bed.rotation.x = H;
  M(new THREE.CylinderGeometry(RM1, RM1, 1.8, 48, 1, true), mat("stonew", 40, 1, DS), 0, -.9, 0);
  M(new THREE.CylinderGeometry(RM2, RM2, 1.8, 48, 1, true), mat("stonew", 48, 1, DS), 0, -.9, 0);
  var sand = M(new THREE.CircleGeometry(RA, 40), mat("dirt", 16, 16, Object.assign({ color: 0xf2dca0 }, OV)), 0, .02, 0); sand.rotation.x = H;
  var mos = M(new THREE.CircleGeometry(11, 32), mat("mosaic", 8, 8, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 0, .05, 0); mos.rotation.x = H;
  var gring = M(new THREE.RingGeometry(10.6, 11.4, 32), GOLD, 0, .07, 0); gring.rotation.x = H;
  for (var k = 0; k < 4; k++) { var cg = new THREE.Group(); cg.rotation.y = k * PI / 2; forest.add(cg); var cp = M(new THREE.PlaneGeometry(5, 14), mat("carpet", 1, 3, { polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), 0, .08, 19, cg); cp.rotation.x = H; }

  /* ---------- gradins (amphitheatre) ---------- */
  var pr = [new THREE.Vector2(RA, 0)], i, a;
  for (i = 0; i < 12; i++) pr.push(new THREE.Vector2(RA + i, 1.2 * (i + 1)), new THREE.Vector2(RA + i + 1, 1.2 * (i + 1)));
  pr.push(new THREE.Vector2(RA + 12, 0));
  for (k = 0; k < 4; k++) {
    M(new THREE.LatheGeometry(pr, 12, k * PI / 2 + .2, PI / 2 - .4), mat("wstone", 8, 2, { side: THREE.DoubleSide, color: 0xf0e0c8 }), 0, 0, 0);
    M(new THREE.CylinderGeometry(40, 40, 22, 14, 1, true, k * PI / 2 + .2, PI / 2 - .4), mat("stonew", 12, 4, { side: THREE.DoubleSide, color: 0xe8dcc8 }), 0, 11, 0);
  }
  [7.5, 15, 22].forEach(function (y) { var t = M(new THREE.TorusGeometry(40.3, .3, 4, 48), y > 20 ? GOLD : MARB, 0, y, 0); t.rotation.x = PI / 2; });
  var iArch = inst(new THREE.PlaneGeometry(2.6, 4.4), glow(0xffffff), 200), iArc2 = inst(trans(new THREE.CircleGeometry(1.3, 8, 0, PI), 0, 2.2, 0), glow(0xffffff), 200), iPil = inst(trans(new THREE.BoxGeometry(1.4, 22, 1.4), 0, 11, 0), flat(0xffffff), 80);
  var iTor = inst(trans(new THREE.ConeGeometry(.5, 1.7, 5), 0, .85, 0), glow(0xffffff), 60), iTP = inst(trans(new THREE.CylinderGeometry(.2, .26, 1.4, 5), 0, .7, 0), flat(0xffffff), 60);
  for (i = 0; i < 56; i++) {
    a = (i + .5) * PI * 2 / 56; var ax = a % (PI / 2), sx = Math.sin(a), cz = Math.cos(a);
    if (ax > .24 && ax < PI / 2 - .24) { [3.3, 10.6, 17.9].forEach(function (y, row) { var col = R() < (row ? .55 : .3) ? 0xffc060 : 0x241636; iArch.add(sx * 40.15, y, cz * 40.15, 1, 1, 1, a, col); iArc2.add(sx * 40.15, y, cz * 40.15, 1, 1, 1, a, col); }); }
    a = i * PI * 2 / 56; ax = a % (PI / 2); if (ax > .2 && ax < PI / 2 - .2) iPil.add(Math.sin(a) * 40.3, 0, Math.cos(a) * 40.3, 1, 1, 1, a, 0xe8dcc8);
  }
  for (i = 0; i < 40; i++) { a = i * PI * 2 / 40; ax = a % (PI / 2); if (ax < .24 || ax > PI / 2 - .24) continue; iTP.add(Math.sin(a) * 39.2, 22, Math.cos(a) * 39.2, 1, 1, 1, 0, 0xe0b04a); iTor.add(Math.sin(a) * 39.2, 23.4, Math.cos(a) * 39.2, 1, 1, 1, 0, 0xffa030); }

  /* ---------- 4 grandes portes de l'arene ---------- */
  var GN = ["PORTE DE GERTRUDE", "PORTE DES MINIJEUX", "PORTE DE FRENEGONDE", "PORTE DES CANARDS"];
  for (k = 0; k < 4; k++) {
    var gg = new THREE.Group(); gg.rotation.y = k * PI / 2; forest.add(gg);
    [-1, 1].forEach(function (s) {
      bx(3.2, 15.5, 16, ws(2, 3), s * 6.4, 7.75, 33.5, gg); cy(.6, .7, 10.5, 8, GOLD, s * 4.8, 5.25, 41.6, gg);
      bx(2.4, 6.6, .12, flat(0x9a1a2a), s * 6.4, 10.5, 41.6, gg);
    });
    bx(16, 7, 4, ws(4, 2), 0, 18.5, 39.5, gg);
    var tg = M(new THREE.TorusGeometry(4.8, .45, 5, 12, PI), GOLD, 0, 10, 41.6, gg);
    bx(9, 1.3, .12, label(GN[k], 256, 40, "#c9a24a", "#3a1a0a", 17), 0, 18.5, 41.6, gg);
  }

  /* ---------- 4 ponts sur les douves + portiques ---------- */
  var BN = ["PONT DU SUD", "PONT DE L'EST", "PONT DU NORD", "PONT DE L'OUEST"], BQ = [
    "Un pont de pierre blanche sur des douves pleines d'eau bleue. Aucun troll dessous. Enfin, je crois.",
    "Les gardes-corps sont dorés. Certains disent que ça sert à éviter de tomber. D'autres, à être vus.",
    "Ce pont mène aux châteaux. Il ne grince pas, ce qui est suspect pour un pont médiéval.",
    "On dit qu'un canard a un jour traversé ce pont en moins de trois heures. Record toujours invaincu."];
  for (k = 0; k < 4; k++) {
    var th = k * PI / 2, bg = new THREE.Group(); bg.rotation.y = th; forest.add(bg);
    bx(9.4, 1.1, 24, ws(3, 6), 0, -.52, 56, bg);
    [-1, 1].forEach(function (s) {
      bx(.9, 1.5, 24, ws(1, 6), s * 4.5, .75, 56, bg);
      for (var z = 46; z <= 66; z += 4) { bx(1.2, 2.4, 1.2, ws(1, 1), s * 4.5, 1.2, z, bg); M(new THREE.IcosahedronGeometry(.5, 0), (z % 8 === 2) ? WIN_GOLD : GOLD, s * 4.5, 2.9, z, bg); }
      bx(2.4, 15, 3.4, ws(1, 4), s * 5.9, 7.5, 69, bg); cn(2.1, 4.4, 4, GOLD, s * 5.9, 17.2, 69, bg); bx(.5, 1.6, .5, GOLD, s * 5.9, 20.2, 69, bg);
      var q = W(th, s * 5.9, 69); box(q[0], q[1], k % 2 ? 1.7 : 1.2, k % 2 ? 1.2 : 1.7);
    });
    [47, 56, 65].forEach(function (z) { bx(10, 5, 2.2, mat("stonew", 3, 1), 0, -3, z, bg); });
    bx(14, 3, 3.4, ws(3, 1), 0, 13.5, 69, bg);
    bx(9, 1.3, .12, label(BN[k], 256, 40, "#c9a24a", "#3a1a0a", 17), 0, 13.5, 70.8, bg);
    var bp = W(th, 0, 56); (function (n, qq) { spot(bp[0], bp[1], 9, n, function () { say(n, qq); }); })(BN[k], BQ[k]);
  }

  /* ---------- estrade centrale + Frenegonde ---------- */
  cy(6.4, 6.8, .6, 24, MARB, 0, .3, 0); cy(5, 5.4, .6, 24, mat("marble", 4, 1), 0, .9, 0); cy(3.8, 4.2, .6, 24, MARB, 0, 1.5, 0);
  var dr = M(new THREE.RingGeometry(3.9, 4.3, 24), GOLD, 0, 1.82, 0); dr.rotation.x = H;
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (s) { cy(.5, .35, 1.4, 6, GOLD, s[0] * 2.6, 2.5, s[1] * 2.6); var fl = cn(.45, 1.1, 5, glow(0xff9a30), s[0] * 2.6, 3.7, s[1] * 2.6); flames.push(fl); });
  circ(0, 0, 6.5);
  var fren = null;
  (function () {
    var tx = new THREE.TextureLoader().load(FREN_IMG); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestFilter;
    fren = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.8), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .35, side: THREE.DoubleSide })); fren.position.set(0, 4.75, 0); forest.add(fren);
    var sh = new THREE.Mesh(new THREE.CircleGeometry(1.4, 8), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .25 })); sh.rotation.x = H; sh.position.set(0, 1.84, 0); forest.add(sh);
    spot(0, 0, 11, "Frenegonde", function () { frenTalk(true); });
  })();

  /* ---------- 8 portails vers les minijeux (tous scelles pour l'instant) ---------- */
  var PQ = ["Un voile de lumière tremble. Aucun minijeu n'est encore relié à ce portail.", "Le portail murmure : « Bientôt ». C'est tout ce qu'il sait dire.", "Rien derrière. Pas même un canard. Les minijeux arrivent.", "Le cadre est prêt, la lumière aussi. Il manque juste le jeu.", "Ce portail attend son minijeu avec une patience quasi religieuse.", "Tu approches la main : ça fait un petit bzzz. Pas encore ouvert.", "Chantier en cours. Merci de ne pas nourrir le portail.", "Réservé à un futur minijeu. Premier arrivé, premier servi."];
  var RN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"], PC = [0xff4a5a, 0x4ab0ff, 0xffd24a, 0xb06aff, 0x4aff9a, 0xff8a3a, 0xff6ac8, 0x7affea];
  for (i = 0; i < 8; i++) {
    a = (22.5 + i * 45) * PI / 180; var px = Math.sin(a) * 18, pz = Math.cos(a) * 18, pg = new THREE.Group(); pg.position.set(px, 0, pz); pg.rotation.y = Math.atan2(-px, -pz); forest.add(pg);
    var gm = new THREE.MeshBasicMaterial({ color: PC[i], side: THREE.DoubleSide }); ps1(gm); var gc = new THREE.Color(PC[i]);
    bx(8, .5, 3, ws(2, 1), 0, .25, 0, pg); [-1, 1].forEach(function (s) { cy(.75, .9, 7.6, 8, ws(1, 3), s * 2.9, 4.3, 0, pg); bx(2, .6, 2, GOLD, s * 2.9, 8.4, 0, pg); cy(.5, .5, 1.2, 6, WIN_GOLD, s * 2.9, 9.4, 0, pg); });
    M(new THREE.TorusGeometry(2.9, .5, 5, 12, PI), GOLD, 0, 8.2, 0, pg); bx(5.8, 7.6, .2, gm, 0, 4.3, 0, pg); M(new THREE.CircleGeometry(2.9, 12, 0, PI), gm, 0, 8.1, 0, pg);
    var rg = M(new THREE.TorusGeometry(1.9, .14, 4, 10), glow(0xffffff), 0, 5.2, .3, pg); portals.push({ m: gm, c: gc, r: rg, o: i });
    bx(4, .9, .14, label(i===0?"I - DALLES FRIABLES":i===1?"II - DUEL":i===2?"III - MONDE 3D":i===3?"IV - CHASSE":i===4?"V - MAISON":i===5?"VI - BATTLE ROYALE":i===6?"VII - LA TOUR":"PORTAIL " + RN[i], 192, 36, "#2a1a3a", "#ffd24a", 17), 0, 11.1, 0, pg);
    obb(px, pz, pg.rotation.y, 0, 0, 4.1, 1.6); (function (n, q) { spot(px, pz, 8.5, n===0?"Dalles friables":n===1?"Duel à l’épée":n===2?"Monde 3D (forêt, Articleland, port, île…)":n===3?"Chasse aux aracnus (minijeu)":n===4?"Maison (inviter le lobby)":n===5?"Battle royale (minijeu)":n===6?"La Tour des yoleyole":"Portail " + RN[n], function () { if(n===5&&BR)BR.portal();else if(n===0)crumblePortal();else if(n===1)duPortal();else if(n===2)world3dPortal();else if(n===3)chassePortal();else if(n===4)housePortal();else if(n===6)towerPortal();else say("Portail " + RN[n], q); }); })(i, PQ[i]);
  }

  /* ---------- chateaux & cathedrales ---------- */
  function lmGroup(gx, gz) { var g = new THREE.Group(); g.position.set(gx, 0, gz); g.rotation.y = Math.atan2(-gx, -gz); forest.add(g); return g; }
  function gem(g, x, y, z) { var m = M(new THREE.IcosahedronGeometry(1.4, 0), GLOWC, x, y, z, g); castleGlow.push(m); }
  function castle(gx, gz, roofC, name, lines) {
    var g = lmGroup(gx, gz), th = g.rotation.y, rf = flat(roofC), i, p;
    bx(46, 2, 36, ws(10, 1), 0, 1, 0, g); bx(24, 22, 16, ws(5, 5), 0, 13, -2, g); bx(15, 9, 10, ws(3, 2), 0, 28.5, -2, g);
    for (i = -11; i <= 11; i += 2.75) { bx(1.4, 1.7, 1.4, ws(1, 1), i, 25.3, 6, g); bx(1.4, 1.7, 1.4, ws(1, 1), i, 25.3, -10, g); }
    [[-16, -12], [16, -12], [-16, 12], [16, 12]].forEach(function (t) {
      cy(3.8, 4.2, 30, 10, ws(3, 5), t[0], 16, t[1], g); cn(5.2, 12, 10, rf, t[0], 37, t[1], g); M(new THREE.IcosahedronGeometry(.8, 0), GOLD, t[0], 43.6, t[1], g); cy(3.5, 3.5, .8, 10, GOLD, t[0], 31.4, t[1], g);
      for (var w = 0; w < 3; w++) bx(1, 2.8, .1, WIN_GOLD, t[0], 10 + w * 8, t[1] + (t[1] > 0 ? 4.1 : -4.1), g);
    });
    bx(26, 10, 2.4, ws(6, 2), 0, 6, 12, g); bx(26, 10, 2.4, ws(6, 2), 0, 6, -12, g); bx(2.4, 10, 24, ws(2, 6), -16, 6, 0, g); bx(2.4, 10, 24, ws(2, 6), 16, 6, 0, g);
    bx(12, 18, 7, ws(3, 4), 0, 11, 15, g); bx(4.6, 7.4, .2, glow(0x120a24), 0, 4.7, 18.6, g); bx(6.2, .8, .4, GOLD, 0, 8.7, 18.7, g);
    [-1, 1].forEach(function (s) { cy(2, 2.2, 24, 8, ws(2, 4), s * 7.5, 13, 16, g); cn(3, 7, 8, rf, s * 7.5, 28.5, 16, g); bx(2.6, 9, .12, flat(0x9a1a2a), s * 9.4, 12, 18.65, g); });
    cy(3.8, 4.2, 22, 10, ws(3, 5), 0, 42, -2, g); cn(5.4, 17, 10, rf, 0, 61.5, -2, g); gem(g, 0, 72, -2); cy(4.3, 4.3, .8, 10, GOLD, 0, 53, -2, g);
    for (i = -9; i <= 9; i += 3) for (var r = 0; r < 2; r++) { bx(1.2, 3.2, .1, WIN_GOLD, i, 8 + r * 8, 6.1, g); }
    for (i = -1; i <= 1; i += 2) M(new THREE.SphereGeometry(2.2, 8, 6, 0, PI * 2, 0, PI / 2), GOLD, i * 4, 33, -2, g);
    obb(gx, gz, th, 0, 0, 23, 19);
    p = W(th, 0, 34); spot(gx + p[0], gz + p[1], 17, name, function () { say(name, lines); });
  }
  function cathedral(gx, gz, name, lines) {
    var g = lmGroup(gx, gz), th = g.rotation.y, slate = flat(0x3a4a8a), i, p, WC = [0x7ad0ff, 0xff6a4a, 0xffd070, 0xb67aff];
    bx(32, 1.6, 48, ws(8, 8), 0, .8, 0, g); bx(16, 26, 36, ws(4, 6), 0, 14.6, 0, g); bx(36, 20, 10, ws(8, 4), 0, 11.6, -2, g);
    var r1 = cn(1, 1, 4, slate, 0, 32.6, 0, g); r1.rotation.y = PI / 4; r1.scale.set(12, 10, 26);
    var r2 = cn(1, 1, 4, slate, 0, 25.3, -2, g); r2.rotation.y = PI / 4; r2.scale.set(25, 8, 7);
    [-1, 1].forEach(function (s) {
      bx(7, 44, 7, ws(2, 8), s * 6.4, 23.6, 20, g); cn(5.4, 21, 8, slate, s * 6.4, 56.2, 20, g); M(new THREE.IcosahedronGeometry(.9, 0), GOLD, s * 6.4, 67.2, 20, g); bx(.3, 2.6, .3, GOLD, s * 6.4, 69, 20, g);
      for (var w = 0; w < 3; w++) bx(1.4, 5, .1, glow(WC[w]), s * 6.4, 14 + w * 11, 23.55, g);
      for (var b = -2; b <= 2; b++) {
        bx(1.6, 16, 1.6, ws(1, 3), s * 10.8, 9.6, b * 7.5, g); cn(1, 3, 4, ws(1, 1), s * 10.8, 19.1, b * 7.5, g);
        var st = bx(.9, .9, 5.4, ws(1, 1), s * 9.4, 19.8, b * 7.5, g); st.geometry = new THREE.BoxGeometry(5.4, .9, .9); st.rotation.z = -s * 1.0;
        bx(1.8, 6.4, .1, glow(WC[(b + 2 + (s > 0 ? 1 : 0)) % 4]), s * 8.06, 17, b * 6.2, g).rotation.y = s * PI / 2;
      }
    });
    bx(5.4, 9, .2, glow(0x120a24), 0, 5.2, 18.1, g); M(new THREE.CircleGeometry(2.7, 10, 0, PI), glow(0x120a24), 0, 9.7, 18.1, g); bx(7, .7, .5, GOLD, 0, 13, 18.3, g);
    M(new THREE.CircleGeometry(2.4, 12), glow(0xffb040), 0, 22, 18.12, g); M(new THREE.TorusGeometry(2.6, .25, 4, 12), GOLD, 0, 22, 18.2, g);
    cy(4.6, 5.2, 8, 8, ws(3, 2), 0, 37, -2, g); cn(5, 24, 8, slate, 0, 53, -2, g); gem(g, 0, 66.5, -2); bx(.3, 2.4, .3, GOLD, 0, 68.5, -2, g);
    obb(gx, gz, th, 0, 0, 16, 24);
    p = W(th, 0, 36); spot(gx + p[0], gz + p[1], 18, name, function () { say(name, lines); });
  }
  var LMR = 96, LM = [[45, "c", 0xc23447], [135, "k"], [225, "c", 0x2a6ab8], [315, "k"]];
  castle(Math.sin(PI / 4) * LMR, Math.cos(PI / 4) * LMR, 0xc23447, "Château d'Argent", ["Un château blanc et rouge, bien trop grand pour un lobby. Gertrude a dit « discret ». Personne n'a compris le mot.", "Les tours sont si hautes que les nuages demandent la permission.", "Il n'y a personne dedans. Les minijeux, eux, n'ont pas encore trouvé le courage d'y emménager."]);
  castle(Math.sin(5 * PI / 4) * LMR, Math.cos(5 * PI / 4) * LMR, 0x2a6ab8, "Château d'Azur", ["Le château d'Azur est bleu parce que le rouge était déjà pris.", "On dit qu'une salle du trône secrète contient un trône secret. C'est un tabouret.", "Les gargouilles sont en grève. Elles refusent de cracher sans minijeu."]);
  cathedral(Math.sin(3 * PI / 4) * LMR, Math.cos(3 * PI / 4) * LMR, "Cathédrale Saint-Gertrude", ["Vitraux, flèches, arcs-boutants. La cathédrale a tout, sauf des fidèles.", "Sur la façade, la rosace s'allume au crépuscule. Elle est un peu vaniteuse.", "Une messe y a lieu à chaque minijeu gagné. Donc jamais, pour l'instant."]);
  cathedral(Math.sin(7 * PI / 4) * LMR, Math.cos(7 * PI / 4) * LMR, "Cathédrale de la Grande Coïncidence", ["On y est entré par hasard. On en est sorti par hasard. Le hasard, ici, est très organisé.", "La flèche centrale est visible depuis l'arène. Pratique pour se retrouver.", "Les cloches ne sonnent jamais : elles attendent le premier vainqueur."]);

  /* cypres */
  var iCy = inst(trans(new THREE.ConeGeometry(1, 1, 6), 0, .5, 0), flat(0xffffff), 160), iCT = inst(trans(new THREE.CylinderGeometry(.25, .35, 1, 5), 0, .5, 0), flat(0x5a3a22), 160), cN = 0, ct = 0, cyps = [];
  while (cN < 120 && ct++ < 3000) {
    var tx2 = rr(-128, 128), tz2 = rr(-128, 128), tr = Math.hypot(tx2, tz2); if (tr < 80 || tr > 113 || Math.abs(tx2) < 9 || Math.abs(tz2) < 9 || (tx2 > 6 && tx2 < 48 && tz2 > 78 && tz2 < 114)) continue;
    var okc = true; for (i = 0; i < 4; i++) { var la = [45, 135, 225, 315][i] * PI / 180; if (Math.hypot(tx2 - Math.sin(la) * LMR, tz2 - Math.cos(la) * LMR) < 32) okc = false; } if (!okc) continue;
    iCT.add(tx2, 0, tz2, 1, 2.2, 1, 0); iCy.add(tx2, 1.8, tz2, 1.5, rr(7, 11), 1.5, 0, [0x2f7a30, 0x256a2e, 0x348a38][cN % 3]); circ(tx2, tz2, .9); cyps.push([tx2, tz2]); cN++;
  }

  /* ---------- chemins pavés, lampadaires, grilles, maisons-remparts (style du hub) ---------- */
  var WIN_OFF = glow(0x6a7a9a), OVP = function (f) { return { polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f }; };
  var pv0 = M(new THREE.RingGeometry(118, 156, 48, 1), mat("pave", 130, 130, OVP(-2)), 0, .02, 0); pv0.rotation.x = H;
  var pv1 = M(new THREE.RingGeometry(71.5, 77, 64, 1), mat("pave", 64, 64, OVP(-3)), 0, .03, 0); pv1.rotation.x = H;
  var iLP = inst(trans(new THREE.CylinderGeometry(.14, .18, 4.4, 5), 0, 2.2, 0), flat(0xffffff), 160), iLL = inst(trans(new THREE.BoxGeometry(.8, .6, .8), 0, 4.7, 0), glow(0xffffff), 160);
  function lamp(x, z) { iLP.add(x, 0, z, 1, 1, 1, 0, 0x2a2a38); iLL.add(x, 0, z, 1, 1, 1, 0, 0xffd070); circ(x, z, .35); }
  for (i = 0; i < 40; i++) { a = i * PI * 2 / 40 + .1; ax = a % (PI / 2); if (ax < .12 || ax > PI / 2 - .12) continue; lamp(Math.sin(a) * 71, Math.cos(a) * 71); }
  for (k = 0; k < 4; k++) {
    var th2 = k * PI / 2, rg2 = new THREE.Group(); rg2.rotation.y = th2; forest.add(rg2);
    var rd = M(new THREE.PlaneGeometry(9, 50), mat("pave", 4, 21, OVP(-4)), 0, .04, 96, rg2); rd.rotation.x = H;
    [-1, 1].forEach(function (s) {
      for (var z = 82; z <= 116; z += 11) { var q = W(th2, s * 5.4, z); lamp(q[0], q[1]); }
      bx(1.4, 10, 1.4, ws(1, 3), s * 4, 5, 121, rg2); cn(1.1, 3, 6, GOLD, s * 4, 11.6, 121, rg2);
    });
    for (var b = -3.4; b <= 3.4; b += .8) bx(.12, 8, .12, GOLD, b, 4, 121, rg2);
    bx(9, .5, .6, GOLD, 0, 8.2, 121, rg2);
    var gp = W(th2, 0, 113); spot(gp[0], gp[1], 7, "Grille fermée", function () { say("La grille", ["Une haute grille dorée, fermée à clef. De l'autre côté, les rues montent vers la ville... mais personne n'y a jamais mis le pied.", "Ici, seule l'arène est réelle. Le reste de la ville n'est que le décor d'une idée de Gertrude.", "La grille est verrouillée. Le cadenas, lui, est en chocolat : c'est symbolique."]); });
  }
  var iWin = inst(new THREE.PlaneGeometry(1, 1.5), glow(0xffffff), 3200), HT = flat(0x2a2030), HB = { wstone: [ws(2, 5), ws(3, 5)], daub: [mat("daub", 2, 5), mat("daub", 3, 5)] };
  var HR = [0x2f7a9a, 0x3a5aa8, 0x2a8a7a, 0x6a4aa8, 0x8a3a5a].map(function (c) { return flat(c); });
  function house(x, z, w, d, h, tex, rc, spire) {
    var th = Math.atan2(-x, -z), g = new THREE.Group(), B2 = HB[tex]; g.position.set(x, 0, z); g.rotation.y = th; forest.add(g);
    var body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [B2[0], B2[0], HT, HT, B2[1], B2[1]]); body.position.y = h / 2; g.add(body);
    var rgp = new THREE.Group(), rcn = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), HR[rc]); rcn.rotation.y = PI / 4; rgp.add(rcn); var rh = h * .5 + 5;
    rgp.scale.set((w / 2 + .8) * Math.SQRT2, rh, (d / 2 + .8) * Math.SQRT2); rgp.position.y = h + rh / 2 - .02; g.add(rgp);
    if (spire) cn(.9, 7, 5, GOLD, 0, h + rh + 3.5, 0, g);
    var n = Math.max(1, Math.floor(w / 3.6)), rows = Math.max(1, Math.floor(h / 6));
    for (var r = 0; r < rows; r++) for (var i2 = 0; i2 < n; i2++) { var q = W(th, -w / 2 + (i2 + .5) * w / n, d / 2 + .05); iWin.add(x + q[0], 3 + r * 5.4, z + q[1], 1, 1, 1, th, R() < .65 ? 0xffd070 : 0x6a7a9a); }
  }
  [[130, 22], [146, 30]].forEach(function (rw, ri) {
    for (var a2 = 0; a2 < PI * 2; a2 += (ri ? 12 : 10) / rw[0] * (1 + (R() - .5) * .2)) {
      var ax3 = a2 % (PI / 2); if (ax3 < .11 || ax3 > PI / 2 - .11) continue;
      var hh = 12 + R() * rw[1] + ri * 4; house(Math.sin(a2) * rw[0], Math.cos(a2) * rw[0], 8 + R() * 3, 8 + R() * 3, hh, R() < .7 ? "wstone" : "daub", Math.floor(R() * 5), ri === 0 && hh > 24);
    }
  });

  /* ---------- parcours de saut : plateformes ---------- */
  var PK = [[14, 86, 1.6, .8], [18.5, 88.5, 1.4, 1.5], [23, 86, 1.4, 2.2], [27.5, 88.5, 1.3, 2.9], [32, 86.5, 1.3, 3.5], [35.5, 91, 1.2, 4.2], [32, 95.5, 1.2, 4.9], [27.5, 97.5, 1.2, 5.6], [23, 95, 1.1, 6.3], [19, 98.5, 1.1, 7], [15, 102.5, 1.1, 7.7], [20, 106, 1.1, 8.4], [25, 105.5, 1.1, 9], [31, 102, 2.4, 9.8]];
  PK.forEach(function (c, n) {
    var x = c[0], z = c[1], hw = c[2], t = c[3], col = PC[n % 8];
    bx(hw * 2, t, hw * 2, ws(1, Math.max(1, t / 2)), x, t / 2, z); bx(hw * 2 + .3, .3, hw * 2 + .3, flat(col, { emissive: col }), x, t - .15, z);
    plats.push({ x: x, z: z, hw: hw + .1, hd: hw + .1, top: t });
  });
  var pkPole = bx(.2, 3, .2, flat(0x5a3a22), 10, 1.5, 82), pkSign = bx(3.4, .8, .12, label("PARCOURS DE SAUT", 256, 40, "#2a1a3a", "#ffd24a", 15), 10, 3.2, 82); pkSign.rotation.y = Math.atan2(-10, -82); circ(10, 82, .35);
  spot(11, 85, 6, "Parcours de saut", function () { say("Parcours de saut", ["Grimpe de plateforme en plateforme jusqu'au trophée doré, tout en haut. Courir (Maj) donne de l'élan, et en l'air tu gardes ta vitesse : inutile de rester appuyé sur Z.", "Si tu tombes, ce n'est pas grave : le sol est juste en dessous. Seul ton orgueil a une marge de chute limitée."]); });
  var trophy = M(new THREE.IcosahedronGeometry(1.2, 0), GOLD, 31, 9.8 + 2.4, 102); castleGlow.push(trophy); cy(.7, 1, 1.1, 8, GOLD, 31, 9.8 + .55, 102);
  spot(31, 102, 3.4, "Trophée du parcours", function () { rtx("★ PARCOURS TERMINÉ ★"); finale(); say("Trophée", ["Bravo, tu as grimpé tout en haut ! Frenegonde a été prévenue. Elle prétend avoir tout vu depuis le début.", "Un trophée en or massif. Enfin, en or de lobby, ce qui est un or très honorable."]); });
  SPOTS[SPOTS.length - 1].y = 9.8;

  /* ---------- tremplin (petit jump) + parcelles de terre fleuries ---------- */
  var JP = { x: 9.9, z: 9.9 }, jpPad, jpArrow, jpRing;
  (function () {
    cy(2, 2.2, .3, 14, flat(0x2a2a38), JP.x, .15, JP.z); jpPad = cy(1.55, 1.55, .2, 14, glow(0x4aff9a), JP.x, .4, JP.z);
    jpRing = M(new THREE.TorusGeometry(1.75, .13, 4, 14), GOLD, JP.x, .42, JP.z); jpRing.rotation.x = PI / 2;
    jpArrow = cn(.55, 1.1, 4, glow(0xffffff), JP.x, 1.5, JP.z);
    var pole = bx(.18, 2.4, .18, flat(0x5a3a22), JP.x - 2.6, 1.2, JP.z); var sg2 = bx(1.9, .55, .1, label("SAUT !", 128, 32, "#2a1a3a", "#ffd24a", 16), JP.x - 2.6, 2.6, JP.z); sg2.rotation.y = Math.atan2(-(JP.x - 2.6), -JP.z); circ(JP.x - 2.6, JP.z, .3);
  })();
  var FCOL = [0xff8ab0, 0xffd24a, 0xffffff, 0xb67aff, 0xff6a4a, 0x7ad0ff], iFS = inst(trans(new THREE.CylinderGeometry(.04, .04, .4, 3), 0, .2, 0), flat(0x3f9a3a), 1500), iFF = inst(new THREE.IcosahedronGeometry(.17, 0), glow(0xffffff), 1500), nFl = 0;
  function fl1(x, z) { if (nFl >= 1500) return; nFl++; var s = .9 + R() * .7; iFS.add(x, 0, z, 1, s, 1, 0); iFF.add(x, .42 * s + .06, z, s, s, s, R() * 6, FCOL[Math.floor(R() * 6)]); }
  function lawnOK(x, z, pad) {
    var r = Math.hypot(x, z), q; if (x > 8 - pad && x < 46 + pad && z > 80 - pad && z < 112 + pad) return false; if (r < 66 + pad || r > 114 - pad) return false; if (r > 70 - pad && r < 78.5 + pad) return false;
    if (Math.abs(x) < 7 + pad || Math.abs(z) < 7 + pad) return false;
    for (q = 0; q < 4; q++) { var la = [45, 135, 225, 315][q] * PI / 180; if (Math.hypot(x - Math.sin(la) * LMR, z - Math.cos(la) * LMR) < 34 + pad) return false; }
    for (q = 0; q < cyps.length; q++) if (Math.hypot(x - cyps[q][0], z - cyps[q][1]) < 1.8 + pad) return false;
    return true;
  }
  var plots = 0, pt = 0;
  while (plots < 28 && pt++ < 4000) {
    var qx = rr(-112, 112), qz = rr(-112, 112), qr = 2.6 + R() * 1.6; if (!lawnOK(qx, qz, qr + 1)) continue;
    var pl = M(new THREE.CircleGeometry(qr, 10), mat("dirt", 2, 2, OVP(-3)), qx, .03, qz); pl.rotation.x = H; plots++;
    for (var f = 0; f < 24; f++) { var fa = R() * 6.283, fr = Math.sqrt(R()) * (qr - .5); fl1(qx + Math.cos(fa) * fr, qz + Math.sin(fa) * fr); }
  }
  var gt = 0; while (nFl < 1400 && gt++ < 6000) { var gx2 = rr(-112, 112), gz2 = rr(-112, 112); if (lawnOK(gx2, gz2, .5)) fl1(gx2, gz2); }

  /* ---------- ciel ---------- */
  var sunM = new THREE.Mesh(new THREE.SphereGeometry(9, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff2a0, fog: false })); sunM.position.set(90, 100, -170); skyObjs.add(sunM);
  var moonM = new THREE.Mesh(new THREE.SphereGeometry(8, 10, 8), new THREE.MeshBasicMaterial({ color: 0xeee6c8, fog: false })); moonM.position.set(-100, 110, -150); skyObjs.add(moonM);
  var sg = new THREE.BufferGeometry(), sp = []; for (i = 0; i < 500; i++) { var sa = R() * 6.28, se = .1 + R() * 1.4; sp.push(Math.cos(sa) * Math.cos(se) * 220, Math.sin(se) * 220, Math.sin(sa) * Math.cos(se) * 220); }
  sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); var stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false })); skyObjs.add(stars);
  function applyTime() {
    var c = night ? 0x0b0a24 : 0x8fd0ff; scene.background = new THREE.Color(c); scene.fog.color.setHex(night ? 0x0b0a24 : 0xbfe8ff); scene.fog.density = night ? .0085 : .006;
    ambient.color.setHex(night ? 0x6a74b8 : 0xffffff); ambient.intensity = night ? .95 : .85; sun.color.setHex(night ? 0x9fb0e8 : 0xfff0c0); sun.intensity = night ? .6 : .75;
    sunM.visible = !night; moonM.visible = night; stars.visible = night;
  }

  /* ---------- feux d'artifice ---------- */
  var FWN = 2600, fwP = new Float32Array(FWN * 3), fwC = new Float32Array(FWN * 3), fwV = new Float32Array(FWN * 3), fwB = new Float32Array(FWN * 3), fwL = new Float32Array(FWN), fwM = new Float32Array(FWN), fwI = 0, rk = [], fwT = 3;
  for (i = 0; i < FWN; i++) fwP[i * 3 + 1] = -999;
  var fwG = new THREE.BufferGeometry(); fwG.setAttribute("position", new THREE.BufferAttribute(fwP, 3)); fwG.setAttribute("color", new THREE.BufferAttribute(fwC, 3));
  var fwPts = new THREE.Points(fwG, new THREE.PointsMaterial({ size: 3, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: false })); fwPts.frustumCulled = false; scene.add(fwPts);
  var FWC = [[1, .3, .3], [.3, .8, 1], [1, .85, .3], [.8, .4, 1], [.4, 1, .5], [1, 1, 1], [1, .5, .8]];
  function emit(x, y, z, vx, vy, vz, c, l) { var j = fwI++ % FWN; fwP[j * 3] = x; fwP[j * 3 + 1] = y; fwP[j * 3 + 2] = z; fwV[j * 3] = vx; fwV[j * 3 + 1] = vy; fwV[j * 3 + 2] = vz; fwB[j * 3] = c[0]; fwB[j * 3 + 1] = c[1]; fwB[j * 3 + 2] = c[2]; fwL[j] = l; fwM[j] = l; }
  function burst(x, y, z) {
    var c = pick(FWC), kd = Math.floor(Math.random() * 3), n = 80, ph = Math.random() * PI, j, a2, b2, s;
    if (kd === 2) c = [1, .8, .35];
    for (j = 0; j < n; j++) {
      a2 = Math.random() * 6.283; b2 = Math.acos(2 * Math.random() - 1); s = kd === 2 ? 7 + Math.random() * 4 : 15 + Math.random() * 4;
      if (kd === 1) { a2 = j / n * 6.283; emit(x, y, z, Math.cos(a2) * 17 * Math.cos(ph), Math.sin(a2) * 17, Math.cos(a2) * 17 * Math.sin(ph), c, 1.9); }
      else emit(x, y, z, s * Math.sin(b2) * Math.cos(a2), s * Math.cos(b2), s * Math.sin(b2) * Math.sin(a2), c, kd === 2 ? 3.2 : 2);
    }
    sfx.boom(x, z);
  }
  function launch(d) { setTimeout(function () { var a2 = Math.random() * 6.283, r2 = 12 + Math.random() * 62; rk.push({ x: Math.cos(a2) * r2, y: 1, z: Math.sin(a2) * r2, vy: 34 + Math.random() * 8, ty: 40 + Math.random() * 28 }); sfx.whistle(Math.cos(a2) * r2, Math.sin(a2) * r2); }, d || 0); }
  function finale() { for (var q = 0; q < 14; q++) launch(q * 320); }
  function fwUpdate(dt) {
    var j, q;
    for (q = rk.length - 1; q >= 0; q--) { var r3 = rk[q]; r3.y += r3.vy * dt; r3.vy *= .996; emit(r3.x, r3.y, r3.z, (Math.random() - .5) * 2, -5, (Math.random() - .5) * 2, [1, .75, .4], .45); if (r3.y >= r3.ty) { burst(r3.x, r3.y, r3.z); rk.splice(q, 1); } }
    for (j = 0; j < FWN; j++) {
      if (fwL[j] > 0) {
        fwL[j] -= dt; fwP[j * 3] += fwV[j * 3] * dt; fwP[j * 3 + 1] += fwV[j * 3 + 1] * dt; fwP[j * 3 + 2] += fwV[j * 3 + 2] * dt; fwV[j * 3 + 1] -= 8 * dt; fwV[j * 3] *= .985; fwV[j * 3 + 2] *= .985;
        var f = Math.max(0, Math.min(1, fwL[j] / fwM[j] * 1.6)); fwC[j * 3] = fwB[j * 3] * f; fwC[j * 3 + 1] = fwB[j * 3 + 1] * f; fwC[j * 3 + 2] = fwB[j * 3 + 2] * f;
        if (fwL[j] <= 0) fwP[j * 3 + 1] = -999;
      }
    }
    fwG.attributes.position.needsUpdate = true; fwG.attributes.color.needsUpdate = true;
  }

  /* ---------- mouettes (comme au port) & montgolfieres qui volent ---------- */
  var gulls = [], skyBals = [];
  for (i = 0; i < 9; i++) {
    var gg = new THREE.Group(), gb = new THREE.Mesh(new THREE.BoxGeometry(.5, .25, .9), flat(0xffffff)); gg.add(gb);
    var gk = new THREE.Mesh(new THREE.BoxGeometry(.12, .1, .3), flat(0xf08a1e)); gk.position.set(0, 0, .55); gg.add(gk);
    var wl = new THREE.Mesh(new THREE.BoxGeometry(1.2, .06, .45), flat(0xf0f0f4)); wl.position.x = -.85; var wr = wl.clone(); wr.position.x = .85; gg.add(wl); gg.add(wr);
    gg.scale.setScalar(1.6); scene.add(gg); gulls.push({ g: gg, wl: wl, wr: wr, a: R() * 6, r: rr(14, 70), y: rr(26, 50), s: rr(.1, .22) * (i % 2 ? 1 : -1) });
  }
  [[null, 34, 40, .035], [0x7aa8ff, 52, 58, -.028], [0xffe066, 70, 36, .022], [0x9affb0, 90, 48, -.018], [0xff9ad0, 44, 62, .03], [null, 108, 54, -.015]].forEach(function (c, j) {
    var b = balloonObj("stripes", c[0]); b.scale.setScalar(1.5); forest.add(b); skyBals.push({ g: b, a: R() * 6.28, r: c[1], y: c[2], s: c[3], p: j });
  });
  setInterval(function () { if (started && soundOn && !night && AC) { var b = rr(1300, 1700); tone(b, .18, "sawtooth", .012); tone(b * .8, .22, "sawtooth", .012, .12); } }, 4500);

  /* ---------- Frenegonde : presentation du mode minijeux ---------- */
  var FREN_INTRO = [
    "Bienvenue, voyageur ! C'est moi, Frenegonde. Regarde-moi ces feux d'artifice : ils sont pour toi. Enfin, pour tout le monde. Mais surtout pour toi.",
    "Tu es dans le lobby du mode MINIJEUX : l'Arène de Gertrude. C'est ici que l'on se retrouve avant chaque épreuve. Les Romains auraient adoré. Ils auraient demandé des lions, mais on n'en a pas.",
    "Autour de l'arène : des ponts sur les douves, des châteaux, des cathédrales... Gertrude n'a jamais su faire petit.",
    "Et ces huit portails, autour de l'estrade ? Chacun mènera à un minijeu. Pour l'instant, aucun n'est ouvert : les minijeux arrivent bientôt. Mais reviens souvent, la construction ne dort jamais.",
    "Promène-toi, explore, traverse les ponts. Si tu as besoin de moi, je serai sur l'estrade. Bonne visite !"
  ];
  var FREN_AFTER = ["Les portails sont encore vides. Mais regarde comme ils brillent : ça compte.", "Les châteaux et les cathédrales sont ouverts à la contemplation. Pas à la visite. Question d'assurance.", "Le mode minijeux est tout neuf. Chaque jour, on y ajoute des choses.", "Tu veux un feu d'artifice ? Je peux arranger ça. Je connais quelqu'un."];
  function frenTalk(short, i) {
    i = i || 0;
    if (short) { showDlg("Frenegonde", pick(FREN_AFTER), [{ l: "Un feu d'artifice !", f: function () { hideDlg(); finale(); } }, { l: "Merci, Frenegonde", f: hideDlg }], FREN_IMG); return; }
    var last = i >= FREN_INTRO.length - 1;
    showDlg("Frenegonde", FREN_INTRO[i], [{ l: last ? "Merci, Frenegonde" : "Suite ▶︎", f: function () { if (last) { hideDlg(); } else frenTalk(false, i + 1); } }].concat(last ? [] : [{ l: "Passer", f: hideDlg }]), FREN_IMG);
  }
  var introT = 0, intro = false;
  var skipB = document.createElement("button"); skipB.textContent = "Passer l'intro ▶"; skipB.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9;display:none;background:#4a2f1a;color:#fff;border:2px solid #e0883a;padding:9px 16px;font:inherit;font-size:14px;cursor:pointer;letter-spacing:.05em"; document.body.appendChild(skipB);
  function skipIntro() { if (!cutscene || !cutscene.intro) return; cutscene = null; intro = false; pitch = .1; yaw = 0; skipB.style.display = "none"; frenTalk(false); }
  skipB.onclick = skipIntro;
  addEventListener("keydown", function (e) { if (cutscene && cutscene.intro && [" ", "enter", "e", "escape"].indexOf(e.key.toLowerCase()) >= 0) { e.preventDefault(); skipIntro(); } });
  function startIntro() { intro = true; introT = 0; cutscene = { intro: 1 }; skipB.style.display = "block"; for (var q = 0; q < 16; q++) launch(q * 330); setTimeout(function () { rtx("★ BIENVENUE DANS LE MODE MINIJEUX ★"); sfx.welcome(); }, 600); }

  /* ---------- controles (moteur d'origine) ---------- */
  /* ---------- controles ---------- */
  var started = false, yaw = 0, pitch = 0, keys = {}, joy = { x: 0, y: 0 };
  if (window.YYJukebox) YYJukebox.onOpen = function () { for (var k in keys) keys[k] = false; joy.x = joy.y = 0; };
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
    var k = e.key.toLowerCase();
    if (window.YYInv && YYInv.isOpen()) { if (k === "e" || k === "escape") YYInv.close(); return; }
    keys[k] = true;
    if (!started) return;
    if (!dlgOn && !cutscene && !godMenu) { godBuf.push(k); if (godBuf.length > 10) godBuf.shift(); if (godBuf.join(",") === "1,5,9,7,5,3,arrowup,arrowdown,arrowup,arrowdown") { godBuf = []; godOpen(); return; } }
    if (k === "escape" && emoUntil > performance.now()) { emoCancel(); return; }
    if (godMenu) { if (k === "escape") godClose(); return; }
    if (k === " " && !dlgOn && !cutscene && !godFly) jumpNow();
    if (dlgOn && /^[1-4]$/.test(k)) { var b = dlgKeys[+k - 1]; if (b) b.f(); return; }
    if (k === "e") { if (dlgOn || near) interact(); else if (window.YYInv) YYInv.toggle(); } else if (dlgOn && k === "enter") interact(); else if (k === "i") emoToggle();
    if (k === "m") { soundOn = !soundOn; if (master) master.gain.value = soundOn ? .5 : 0; }
    if (k === "n" && !inCave) { night = !night; applyTime(); }
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].indexOf(k) >= 0) e.preventDefault();
  });
  addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });
  addEventListener("yyinv", function (e) { if (e.detail && e.detail.type === "open") { for (var kk in keys) keys[kk] = false; joy.x = joy.y = 0; } });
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
  function jumpNow() { if(emoUntil>performance.now())return; if(CR.active&&CR.kind==='duel')return; if(CR.active&&(CR.phase!=="play"||CR.out[crId()]||CR.spectator))return; if (jy <= .001 && !cutscene && !dlgOn && !godMenu) { vy = godHigh ? 11 : 6.2; sfx.jump(); } }
  $("jump").addEventListener("pointerdown", function (e) { e.preventDefault(); if (started && !godFly) jumpNow(); });
  function godOpen() { if(CR.active)return;
    godOn = true; godMenu = true; for (var k in keys) keys[k] = false;
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
    $("prompt").style.display = "none"; godBuild(); $("god").style.display = "flex"; $("godtag").style.display = "block";
  }
  function godClose() { godMenu = false; $("god").style.display = "none"; for (var k in keys) keys[k] = false; if (!coarse && started) lock(); }
  function godOff() { godOn = godFly = godClip = godHigh = false; godSpd = 1; $("godtag").style.display = "none"; godClose(); }

  var _st = $("start").onclick; $("start").onclick = function () { _st(); startIntro(); mpStart(); };
  camera.position.set(0, 1.7, 22); yaw = 0; pitch = .25;
  function godTp(x, z) { jy = godFly ? 3 : 0; vy = 0; camera.position.set(x, 1.7 + jy, z); unstick(); godClose(); }
  function godBuild() {
    $("gfly").checked = godFly; $("gclip").checked = godClip; $("ghigh").checked = godHigh; $("gspd").value = godSpd; $("gspv").textContent = "x" + godSpd;
    $("gfly").onchange = function () { godFly = this.checked; vy = 0; };
    $("gclip").onchange = function () { godClip = this.checked; };
    $("ghigh").onchange = function () { godHigh = this.checked; };
    $("gspd").oninput = function () { godSpd = +this.value; $("gspv").textContent = "x" + godSpd; };
    $("gday").onclick = function () { night = false; applyTime(); }; $("gnight").onclick = function () { night = true; applyTime(); };
    $("gclose").onclick = godClose; $("goff").onclick = godOff;
    var box2 = $("gtp"); box2.innerHTML = "";
    var h = document.createElement("div"); h.className = "row"; h.innerHTML = "<b style='color:#ffd84a'></b>"; h.firstChild.textContent = "Lobby minijeux"; box2.appendChild(h); h.appendChild(document.createElement("br"));
    function mk(label, fn, cls) { var b = document.createElement("button"); b.textContent = nA(label); if (cls) b.className = cls; b.onclick = fn; h.appendChild(b); }
    mk("Arrivée", function () { godTp(0, 22); }, "arr"); mk("Feux d'artifice", function () { godClose(); finale(); }, "arr");
    SPOTS.forEach(function (sp) { mk(sp.l, function () { godTp(sp.x, sp.z); }); });
  }

  /* ===================== MULTIJOUEUR P2P (WebRTC / PeerJS) =====================
     - Le premier arrivé réserve l'identifiant fixe HOST_ID sur le serveur de rencontre PeerJS : il devient hôte.
     - Les suivants échouent à le réserver ("unavailable-id") et se connectent à l'hôte.
     - Si l'hôte part, chaque client retente de réserver HOST_ID : le premier qui y arrive devient le nouvel hôte,
       les autres se reconnectent à lui. Aucune autre donnée n'est stockée côté serveur. */
  var HOST_BASE = "yoleyole3d-minijeux-lobby-v2-host";
  /* Plusieurs identifiants d'hote, essayes dans l'ordre. Un ancien onglet
     laisse ouvert (telephone verrouille, page en arriere-plan chez un autre
     joueur) peut garder le premier identifiant reserve sans repondre : les
     autres cherchaient alors un hote muet et restaient bloques sur
     "connexion...". Apres plusieurs echecs, tout le monde passe au suivant et
     les joueurs se retrouvent quand meme. */
  var HOST_IDS = [HOST_BASE, HOST_BASE + "-b", HOST_BASE + "-c"];
  var HOST_ID = HOST_IDS[0];
  function hostSuivant() {
    var i = HOST_IDS.indexOf(HOST_ID);
    HOST_ID = HOST_IDS[(i + 1) % HOST_IDS.length];
    if (MP) MP.rate = 0;
    return HOST_ID;
  }
  /* couche reseau commune (serveurs de rencontre, STUN, nouvelles tentatives) : voir shared/reseau-peer.js */
  var PK = window.YYPeerNet || null;
  function nouveauPeer(id) { return PK ? PK.create(id) : (id ? new Peer(id) : new Peer()); }
  function attendre() { return PK ? PK.delay() : 4000 + Math.random() * 2000; }
  function signaler(err) { if (PK) PK.report(err); if (PK && err && err.type && PK.grave(err.type)) MP.cause = err.type; }
  function reussi() { if (PK) PK.ok(); }
  /* cosmetiques achetables (boutique de style du Grand Marche) : memes donnees et memes indices que le site principal */
  var COSM = {"hats":[{"n":"Chapeau de cowboy","p":12,"b":[[0.95,0.05,0.95,0,2.095,0,"#8a5a31",0],[0.5,0.28,0.5,0,2.26,0,"#7a4a25",0],[0.52,0.06,0.52,0,2.15,0,"#2b1d14",0]]},{"n":"Chapeau de sorcier","p":28,"b":[[0.8,0.06,0.8,0,2.1,0,"#4a2a8a",0],[0.55,0.2,0.55,0,2.23,0,"#5a34a8",0],[0.4,0.2,0.4,0,2.43,0,"#5a34a8",0],[0.26,0.2,0.26,0,2.63,0,"#5a34a8",0],[0.12,0.18,0.12,0.04,2.82,0,"#5a34a8",0],[0.07,0.07,0.02,0,2.225,-0.28,"#ffe600",0],[0.05,0.05,0.02,0.1,2.395,-0.2,"#ffe600",0]]},{"n":"Toque de chef","p":10,"b":[[0.52,0.12,0.52,0,2.13,0,"#ffffff",0],[0.66,0.3,0.66,0,2.34,0,"#f4f4f4",0]]},{"n":"Casque viking","p":24,"b":[[0.62,0.22,0.62,0,2.16,0,"#9a9aa8",0],[0.64,0.05,0.64,0,2.155,0,"#c0c0cc",0],[0.1,0.14,0.1,-0.36,2.18,0,"#f4efe3",0],[0.09,0.2,0.09,-0.42,2.35,0,"#f4efe3",0.3],[0.1,0.14,0.1,0.36,2.18,0,"#f4efe3",0],[0.09,0.2,0.09,0.42,2.35,0,"#f4efe3",-0.3]]},{"n":"Casque de chevalier","p":30,"b":[[0.64,0.3,0.64,0,2.18,0,"#b8b8c8",0],[0.06,0.3,0.04,0,1.93,-0.33,"#9a9aa8",0],[0.1,0.14,0.3,0,2.4,0.04,"#d9362b",0],[0.1,0.1,0.5,0,2.32,0.1,"#d9362b",0]]},{"n":"Tricorne de pirate","p":22,"b":[[0.9,0.08,0.7,0,2.11,0,"#1a1a1a",0],[0.5,0.2,0.5,0,2.25,0,"#1a1a1a",0],[0.12,0.1,0.02,0,2.26,-0.26,"#ffffff",0],[0.2,0.18,0.7,-0.4,2.2,0,"#1a1a1a",0],[0.2,0.18,0.7,0.4,2.2,0,"#1a1a1a",0]]},{"n":"Béret rouge","p":9,"b":[[0.7,0.1,0.7,0.05,2.12,0,"#c0392b",0],[0.5,0.06,0.5,0.05,2.2,0,"#c0392b",0],[0.06,0.1,0.06,0.05,2.28,0,"#8a1c1c",0]]},{"n":"Chapeau de paille","p":11,"b":[[1.0,0.04,1.0,0,2.09,0,"#e8c870",0],[0.55,0.22,0.55,0,2.22,0,"#f2d890",0],[0.57,0.06,0.57,0,2.14,0,"#d9362b",0]]},{"n":"Casque de mineur","p":14,"b":[[0.64,0.2,0.64,0,2.15,0,"#f2c030",0],[0.66,0.05,0.66,0,2.075,0,"#d9a010",0],[0.14,0.12,0.1,0,2.17,-0.34,"#ffffaa",0]]},{"n":"Chapeau de fête","p":8,"b":[[0.4,0.12,0.4,0,2.13,0,"#ff4ac8",0],[0.3,0.12,0.3,0,2.25,0,"#4ab0ff",0],[0.2,0.12,0.2,0,2.37,0,"#ff4ac8",0],[0.1,0.12,0.1,0,2.49,0,"#ffe600",0],[0.14,0.14,0.14,0,2.62,0,"#ffffff",0]]},{"n":"Couronne de fleurs","p":16,"b":[[0.1,0.1,0.1,-0.25,2.12,-0.3,"#ff6ac8",0],[0.1,0.1,0.1,-0.25,2.12,0.3,"#ffe600",0],[0.1,0.1,0.1,0,2.12,-0.3,"#ffe600",0],[0.1,0.1,0.1,0,2.12,0.3,"#ff4a5a",0],[0.1,0.1,0.1,0.25,2.12,-0.3,"#ff4a5a",0],[0.1,0.1,0.1,0.25,2.12,0.3,"#ffffff",0],[0.1,0.1,0.1,-0.3,2.12,-0.15,"#ff4a5a",0],[0.1,0.1,0.1,0.3,2.12,-0.15,"#ff6ac8",0],[0.1,0.1,0.1,-0.3,2.12,0.15,"#ffffff",0],[0.1,0.1,0.1,0.3,2.12,0.15,"#ffe600",0],[0.55,0.04,0.55,0,2.07,0,"#3a8a3a",0]]},{"n":"Halo d'ange","p":26,"b":[[0.8,0.04,0.08,0,2.37,-0.4,"#ffe600",0],[0.8,0.04,0.08,0,2.37,0.4,"#ffe600",0],[0.08,0.04,0.8,-0.4,2.37,0,"#ffe600",0],[0.08,0.04,0.8,0.4,2.37,0,"#ffe600",0]]},{"n":"Cornes de diable","p":18,"b":[[0.1,0.3,0.1,-0.2,2.22,0,"#d9362b",0.25],[0.07,0.14,0.07,-0.29,2.42,0,"#8a1c1c",0.4],[0.1,0.3,0.1,0.2,2.22,0,"#d9362b",-0.25],[0.07,0.14,0.07,0.29,2.42,0,"#8a1c1c",-0.4]]},{"n":"Oreilles de chat","p":13,"b":[[0.18,0.22,0.08,-0.2,2.18,0,"#2b2b3a",0],[0.1,0.12,0.04,-0.2,2.15,-0.03,"#ff9ac8",0],[0.18,0.22,0.08,0.2,2.18,0,"#2b2b3a",0],[0.1,0.12,0.04,0.2,2.15,-0.03,"#ff9ac8",0]]},{"n":"Oreilles de lapin","p":15,"b":[[0.12,0.5,0.08,-0.15,2.32,0,"#ffffff",0],[0.06,0.4,0.04,-0.15,2.3,-0.03,"#ffb0c8",0],[0.12,0.5,0.08,0.15,2.32,0,"#ffffff",0],[0.06,0.4,0.04,0.15,2.3,-0.03,"#ffb0c8",0]]},{"n":"Pot de fleur","p":14,"b":[[0.4,0.22,0.4,0,2.18,0,"#b4602f",0],[0.46,0.06,0.46,0,2.3,0,"#c8703a",0],[0.34,0.04,0.34,0,2.35,0,"#4a2f1a",0],[0.04,0.2,0.04,0,2.45,0,"#3a8a3a",0],[0.22,0.04,0.22,0,2.57,0,"#ff6ac8",0],[0.08,0.06,0.08,0,2.58,0,"#ffe600",0]]},{"n":"Canard sur la tête","p":20,"b":[[0.4,0.2,0.5,0,2.17,0,"#f2d030",0],[0.2,0.2,0.2,0,2.37,-0.15,"#f2d030",0],[0.14,0.06,0.12,0,2.34,-0.3,"#f08a20",0],[0.04,0.04,0.02,-0.06,2.39,-0.25,"#000000",0],[0.04,0.04,0.02,0.06,2.39,-0.25,"#000000",0],[0.1,0.12,0.1,0,2.28,0.28,"#f2d030",0]]},{"n":"Antennes extraterrestres","p":12,"b":[[0.04,0.3,0.04,-0.15,2.22,0,"#3a8a3a",0],[0.12,0.12,0.12,-0.15,2.43,0,"#7affb0",0],[0.04,0.3,0.04,0.15,2.22,0,"#3a8a3a",0],[0.12,0.12,0.12,0.15,2.43,0,"#7affb0",0]]},{"n":"Couronne de cristal","p":34,"b":[[0.6,0.06,0.6,0,2.1,0,"#9fe6ff",0],[0.1,0.25,0.1,-0.24,2.255,-0.24,"#cfeaff",0],[0.1,0.25,0.1,0.24,2.255,-0.24,"#cfeaff",0],[0.1,0.25,0.1,-0.24,2.255,0.24,"#cfeaff",0],[0.1,0.25,0.1,0.24,2.255,0.24,"#cfeaff",0],[0.12,0.38,0.12,0,2.32,0,"#e8fbff",0]]},{"n":"Antenne de robot","p":17,"b":[[0.6,0.18,0.6,0,2.16,0,"#9a9aa8",0],[0.04,0.25,0.04,0,2.375,0,"#c0c0cc",0],[0.1,0.1,0.1,0,2.55,0,"#ff3a3a",0]]},{"n":"Cookie géant","p":25,"b":[[0.7,0.14,0.7,0,2.14,0,"#c4965a",0],[0.62,0.1,0.62,0,2.26,0,"#b88548",0],[0.1,0.05,0.1,-0.18,2.325,-0.1,"#4a2f1a",0],[0.1,0.05,0.1,0.15,2.325,-0.2,"#4a2f1a",0],[0.1,0.05,0.1,0.05,2.325,0.15,"#4a2f1a",0],[0.1,0.05,0.1,-0.2,2.325,0.2,"#4a2f1a",0],[0.1,0.05,0.1,0.22,2.325,0.12,"#4a2f1a",0],[0.1,0.05,0.1,0,2.325,-0.02,"#4a2f1a",0]]},{"n":"Bonnet du Père Noël","p":15,"b":[[0.6,0.1,0.6,0,2.12,0,"#ffffff",0],[0.5,0.2,0.5,0,2.27,0,"#d9362b",0],[0.36,0.2,0.36,0.05,2.47,0,"#d9362b",0],[0.22,0.14,0.22,0.18,2.62,0,"#d9362b",0],[0.14,0.14,0.14,0.26,2.54,0,"#ffffff",0]]},{"n":"Corne de licorne","p":32,"b":[[0.12,0.14,0.12,0,2.14,-0.1,"#ffd24a",0],[0.09,0.14,0.09,0,2.28,-0.1,"#ffe680",0],[0.06,0.12,0.06,0,2.41,-0.1,"#fff2b0",0],[0.5,0.1,0.1,0,2.12,0.15,"#ff6ac8",0],[0.4,0.1,0.1,0,2.22,0.25,"#b06aff",0],[0.3,0.1,0.1,0,2.32,0.3,"#4ab0ff",0],[0.1,0.14,0.08,-0.22,2.14,0,"#ffffff",0],[0.1,0.14,0.08,0.22,2.14,0,"#ffffff",0]]},{"n":"Bonnet de laine","p":7,"b":[[0.6,0.28,0.6,0,2.16,0,"#3aa86a",0],[0.62,0.1,0.62,0,2.07,0,"#ffffff",0],[0.14,0.14,0.14,0,2.37,0,"#ffffff",0]]},{"n":"Couronne impériale","p":60,"b":[[0.66,0.14,0.66,0,2.14,0,"#ffd24a",0],[0.66,0.04,0.66,0,2.19,0,"#e8a010",0],[0.1,0.22,0.1,-0.28,2.32,-0.28,"#ffd24a",0],[0.1,0.22,0.1,0,2.32,-0.28,"#ffd24a",0],[0.1,0.22,0.1,0.28,2.32,-0.28,"#ffd24a",0],[0.1,0.22,0.1,-0.28,2.32,0.28,"#ffd24a",0],[0.1,0.22,0.1,0,2.32,0.28,"#ffd24a",0],[0.1,0.22,0.1,0.28,2.32,0.28,"#ffd24a",0],[0.1,0.22,0.1,-0.28,2.32,0,"#ffd24a",0],[0.1,0.22,0.1,0.28,2.32,0,"#ffd24a",0],[0.08,0.08,0.02,-0.15,2.14,-0.33,"#ff2a5a",0],[0.08,0.08,0.02,0.15,2.14,-0.33,"#2a6aff",0],[0.1,0.1,0.02,0,2.15,-0.33,"#2aff7a",0]]},{"n":"Bandeau de ninja","p":9,"b":[[0.6,0.1,0.6,0,1.98,0,"#d9362b",0],[0.08,0.3,0.05,0.1,1.8,0.33,"#d9362b",0],[0.08,0.26,0.05,-0.1,1.73,0.33,"#d9362b",0]]},{"n":"Chapeau melon","p":13,"b":[[0.8,0.05,0.8,0,2.095,0,"#1a1a1a",0],[0.5,0.26,0.5,0,2.25,0,"#2a2a2a",0],[0.52,0.06,0.52,0,2.15,0,"#d9362b",0]]},{"n":"Casque champignon","p":34,"b":[[0.9,0.08,0.9,0,2.12,0,"#c0392b",0],[0.74,0.14,0.74,0,2.24,0,"#c0392b",0],[0.56,0.14,0.56,0,2.36,0,"#d04a38",0],[0.34,0.12,0.34,0,2.47,0,"#e05a44",0],[0.2,0.09,0.2,-0.3,2.2,-0.28,"#f7f1e0",0],[0.16,0.09,0.16,0.28,2.3,-0.24,"#f7f1e0",0],[0.13,0.08,0.13,0.04,2.3,-0.34,"#f7f1e0",0],[0.11,0.07,0.11,-0.24,2.36,0.26,"#f2e8d5",0]]},{"n":"Chapeau de lutin","p":22,"b":[[0.62,0.08,0.62,0,2.12,0,"#2f6b3a",0],[0.5,0.13,0.5,0,2.21,0,"#2f6b3a",0],[0.4,0.13,0.4,0,2.33,0,"#357a42",0],[0.3,0.12,0.3,0,2.45,0,"#2f6b3a",0],[0.18,0.11,0.18,0,2.56,0,"#357a42",0],[0.11,0.11,0.11,0,2.67,0,"#ffd84a",0]]}],"glasses":[{"n":"Lunettes rondes","p":6,"b":[[0.16,0.16,0.02,-0.12,1.85,-0.365,"#1a1a1a",0],[0.1,0.1,0.02,-0.12,1.85,-0.375,"#cfeaff",0],[0.02,0.02,0.5,-0.28,1.86,-0.1,"#1a1a1a",0],[0.16,0.16,0.02,0.12,1.85,-0.365,"#1a1a1a",0],[0.1,0.1,0.02,0.12,1.85,-0.375,"#cfeaff",0],[0.02,0.02,0.5,0.28,1.86,-0.1,"#1a1a1a",0],[0.1,0.03,0.02,0,1.895,-0.365,"#1a1a1a",0]]},{"n":"Lunettes de soleil","p":8,"b":[[0.2,0.12,0.02,-0.12,1.85,-0.365,"#000000",0],[0.02,0.03,0.5,-0.28,1.885,-0.1,"#000000",0],[0.2,0.12,0.02,0.12,1.85,-0.365,"#000000",0],[0.02,0.03,0.5,0.28,1.885,-0.1,"#000000",0],[0.08,0.04,0.02,0,1.9,-0.365,"#000000",0]]},{"n":"Lunettes cœur","p":10,"b":[[0.2,0.1,0.02,-0.12,1.87,-0.365,"#ff4a9a",0],[0.12,0.06,0.02,-0.12,1.8,-0.365,"#ff4a9a",0],[0.05,0.05,0.02,-0.12,1.765,-0.365,"#ff4a9a",0],[0.2,0.1,0.02,0.12,1.87,-0.365,"#ff4a9a",0],[0.12,0.06,0.02,0.12,1.8,-0.365,"#ff4a9a",0],[0.05,0.05,0.02,0.12,1.765,-0.365,"#ff4a9a",0],[0.06,0.03,0.02,0,1.895,-0.365,"#ff4a9a",0]]},{"n":"Lunettes 3D","p":9,"b":[[0.5,0.14,0.02,0,1.85,-0.355,"#f4efe3",0],[0.18,0.1,0.02,-0.12,1.85,-0.365,"#ff2a2a",0],[0.18,0.1,0.02,0.12,1.85,-0.365,"#2a6aff",0]]},{"n":"Monocle doré","p":14,"b":[[0.17,0.02,0.02,0.12,1.96,-0.365,"#ffd24a",0],[0.17,0.02,0.02,0.12,1.78,-0.365,"#ffd24a",0],[0.02,0.2,0.02,0.2,1.87,-0.365,"#ffd24a",0],[0.02,0.2,0.02,0.04,1.87,-0.365,"#ffd24a",0],[0.02,0.3,0.02,0.2,1.65,-0.365,"#ffd24a",0]]},{"n":"Masque de héros","p":16,"b":[[0.58,0.16,0.02,0,1.85,-0.355,"#2a5aff",0],[0.14,0.08,0.02,-0.12,1.85,-0.365,"#ffffff",0],[0.14,0.08,0.02,0.12,1.85,-0.365,"#ffffff",0],[0.12,0.08,0.02,0.3,1.82,-0.3,"#2a5aff",0]]},{"n":"Cache-œil de pirate","p":7,"b":[[0.17,0.15,0.02,0.12,1.845,-0.365,"#1a1a1a",0],[0.6,0.03,0.02,0,1.945,-0.345,"#1a1a1a",0],[0.6,0.03,0.58,0,1.985,0,"#1a1a1a",0]]},{"n":"Lunettes de piscine","p":8,"b":[[0.2,0.14,0.05,-0.12,1.85,-0.365,"#7affea",0],[0.2,0.14,0.05,0.12,1.85,-0.365,"#7affea",0],[0.58,0.04,0.58,0,1.92,0,"#2a8aaa",0]]},{"n":"Nez de Groucho","p":15,"b":[[0.1,0.16,0.1,0,1.78,-0.38,"#e8b898",0],[0.3,0.08,0.04,0,1.72,-0.36,"#2b1d14",0],[0.18,0.12,0.02,-0.12,1.86,-0.365,"#1a1a1a",0],[0.14,0.08,0.02,-0.12,1.86,-0.375,"#cfeaff",0],[0.18,0.12,0.02,0.12,1.86,-0.365,"#1a1a1a",0],[0.14,0.08,0.02,0.12,1.86,-0.375,"#cfeaff",0]]},{"n":"Visière cyber","p":24,"b":[[0.54,0.14,0.03,0,1.85,-0.355,"#1a1a2a",0],[0.46,0.07,0.03,0,1.835,-0.365,"#00f0ff",0]]},{"n":"Masque de ninja","p":11,"b":[[0.6,0.2,0.74,0,1.87,0,"#1a1a2a",0],[0.4,0.06,0.02,0,1.85,-0.375,"#f0c8a0",0],[0.08,0.08,0.02,-0.1,1.86,-0.38,"#000000",0],[0.08,0.08,0.02,0.1,1.86,-0.38,"#000000",0]]},{"n":"Barbe du Père Noël","p":18,"b":[[0.5,0.3,0.12,0,1.55,-0.3,"#ffffff",0],[0.4,0.2,0.1,0,1.35,-0.3,"#f4f4f4",0],[0.4,0.08,0.06,0,1.72,-0.36,"#ffffff",0]]},{"n":"Moustache fine","p":5,"b":[[0.34,0.05,0.03,0,1.705,-0.36,"#2b1d14",0],[0.05,0.06,0.03,-0.19,1.73,-0.36,"#2b1d14",0],[0.05,0.06,0.03,0.19,1.73,-0.36,"#2b1d14",0]]},{"n":"Nez de clown","p":6,"b":[[0.12,0.12,0.12,0,1.76,-0.38,"#ff2a2a",0],[0.1,0.1,0.02,-0.2,1.69,-0.36,"#ff6a6a",0],[0.1,0.1,0.02,0.2,1.69,-0.36,"#ff6a6a",0]]},{"n":"Écran LED","p":22,"b":[[0.54,0.14,0.03,0,1.85,-0.355,"#0a0a14",0],[0.05,0.05,0.02,-0.2,1.825,-0.375,"#4aff9a",0],[0.05,0.05,0.02,-0.1,1.855,-0.375,"#4aff9a",0],[0.05,0.05,0.02,0.0,1.825,-0.375,"#4aff9a",0],[0.05,0.05,0.02,0.10000000000000003,1.855,-0.375,"#4aff9a",0],[0.05,0.05,0.02,0.2,1.825,-0.375,"#4aff9a",0]]}],"backs":[{"n":"Cape rouge","p":20,"b":[[0.8,1.0,0.05,0,0.95,0.31,"#c0392b",0],[0.9,0.1,0.12,0,1.45,0.25,"#8a1c1c",0],[0.1,0.1,0.02,0,1.43,-0.26,"#ffd24a",0]]},{"n":"Cape royale","p":45,"b":[[0.85,1.1,0.05,0,0.9,0.31,"#5a2a8a",0],[0.85,0.12,0.06,0,0.41,0.31,"#f4efe3",0],[0.85,0.1,0.06,0,0.67,0.31,"#f4efe3",0],[1.0,0.14,0.5,0,1.45,0.02,"#f4efe3",0]]},{"n":"Ailes d'ange","p":50,"b":[[0.7,0.1,0.06,-0.6,1.4,0.32,"#ffffff",0],[0.55,0.1,0.06,-0.55,1.28,0.32,"#e8f0ff",0],[0.4,0.1,0.06,-0.5,1.16,0.32,"#ffffff",0],[0.25,0.1,0.06,-0.43,1.04,0.32,"#e8f0ff",0],[0.1,0.5,0.06,-0.3,1.2,0.31,"#e8f0ff",0],[0.7,0.1,0.06,0.6,1.4,0.32,"#ffffff",0],[0.55,0.1,0.06,0.55,1.28,0.32,"#e8f0ff",0],[0.4,0.1,0.06,0.5,1.16,0.32,"#ffffff",0],[0.25,0.1,0.06,0.43,1.04,0.32,"#e8f0ff",0],[0.1,0.5,0.06,0.3,1.2,0.31,"#e8f0ff",0]]},{"n":"Ailes de démon","p":50,"b":[[0.7,0.1,0.06,-0.6,1.4,0.32,"#8a1c1c",0],[0.55,0.1,0.06,-0.55,1.28,0.32,"#2b2b3a",0],[0.4,0.1,0.06,-0.5,1.16,0.32,"#8a1c1c",0],[0.25,0.1,0.06,-0.43,1.04,0.32,"#2b2b3a",0],[0.1,0.5,0.06,-0.3,1.2,0.31,"#2b2b3a",0],[0.7,0.1,0.06,0.6,1.4,0.32,"#8a1c1c",0],[0.55,0.1,0.06,0.55,1.28,0.32,"#2b2b3a",0],[0.4,0.1,0.06,0.5,1.16,0.32,"#8a1c1c",0],[0.25,0.1,0.06,0.43,1.04,0.32,"#2b2b3a",0],[0.1,0.5,0.06,0.3,1.2,0.31,"#2b2b3a",0]]},{"n":"Ailes de papillon","p":42,"b":[[0.6,0.5,0.04,-0.55,1.25,0.32,"#ff6ac8",-0.25],[0.45,0.4,0.04,-0.5,0.75,0.32,"#b06aff",0.2],[0.2,0.2,0.05,-0.55,1.25,0.33,"#ffe600",0],[0.6,0.5,0.04,0.55,1.25,0.32,"#ff6ac8",0.25],[0.45,0.4,0.04,0.5,0.75,0.32,"#b06aff",-0.2],[0.2,0.2,0.05,0.55,1.25,0.33,"#ffe600",0]]},{"n":"Sac à dos","p":18,"b":[[0.5,0.7,0.25,0,0.95,0.37,"#8a5a31",0],[0.5,0.2,0.27,0,1.2,0.37,"#6a4527",0],[0.08,0.7,0.03,-0.2,1.05,-0.26,"#6a4527",0],[0.08,0.7,0.03,0.2,1.05,-0.26,"#6a4527",0]]},{"n":"Jetpack","p":55,"b":[[0.2,0.7,0.2,-0.18,1.05,0.35,"#9a9aa8",0],[0.14,0.25,0.14,-0.18,0.575,0.35,"#ff9a3a",0],[0.07,0.2,0.07,-0.18,0.38,0.35,"#ffe600",0],[0.2,0.7,0.2,0.18,1.05,0.35,"#9a9aa8",0],[0.14,0.25,0.14,0.18,0.575,0.35,"#ff9a3a",0],[0.07,0.2,0.07,0.18,0.38,0.35,"#ffe600",0],[0.5,0.1,0.2,0,1.45,0.35,"#5a5a64",0]]},{"n":"Carapace de tortue","p":30,"b":[[0.7,0.6,0.25,0,1.0,0.38,"#3a8a3a",0],[0.22,0.22,0.03,0,1.01,0.52,"#2f6a28",0],[0.22,0.22,0.03,-0.2,0.71,0.52,"#2f6a28",0],[0.22,0.22,0.03,0.2,0.71,0.52,"#2f6a28",0]]},{"n":"Guitare","p":28,"b":[[0.42,0.4,0.08,0,0.65,0.32,"#c4651a",0],[0.12,0.12,0.02,0,0.64,0.37,"#1a1a1a",0],[0.07,0.7,0.06,0,1.2,0.32,"#6a4527",0],[0.14,0.15,0.06,0,1.625,0.32,"#4a2f1a",0]]},{"n":"Épée géante","p":35,"b":[[0.1,1.3,0.03,0,0.9,0.33,"#d8e0f0",0.6],[0.3,0.06,0.05,-0.06,0.43,0.33,"#ffd24a",0.6]]},{"n":"Queue de renard","p":22,"b":[[0.2,0.2,0.5,0,0.45,0.5,"#e87a1a",0],[0.2,0.2,0.2,0,0.5,0.85,"#ffffff",0]]},{"n":"Bouée canard","p":16,"b":[[1.0,0.2,0.14,0,0.65,-0.38,"#ffd24a",0],[1.0,0.2,0.14,0,0.65,0.38,"#ffd24a",0],[0.14,0.2,0.9,-0.5,0.65,0,"#ffd24a",0],[0.14,0.2,0.9,0.5,0.65,0,"#ffd24a",0],[0.2,0.1,0.02,0,0.67,-0.46,"#d9362b",0]]},{"n":"Ailes de dragon","p":65,"b":[[0.1,0.9,0.06,-0.3,1.0,0.33,"#2a8a3a",0],[0.55,0.7,0.03,-0.65,0.95,0.33,"#3aa84a",-0.1],[0.08,0.2,0.06,-0.95,1.35,0.33,"#8a1c1c",0],[0.1,0.9,0.06,0.3,1.0,0.33,"#2a8a3a",0],[0.55,0.7,0.03,0.65,0.95,0.33,"#3aa84a",0.1],[0.08,0.2,0.06,0.95,1.35,0.33,"#8a1c1c",0]]},{"n":"Cape étoilée","p":38,"b":[[0.8,1.0,0.05,0,0.95,0.31,"#1a2a6a",0],[0.06,0.06,0.02,-0.25,1.23,0.34,"#ffe600",0],[0.06,0.06,0.02,0.2,1.03,0.34,"#ffe600",0],[0.06,0.06,0.02,-0.1,0.83,0.34,"#ffe600",0],[0.06,0.06,0.02,0.28,0.63,0.34,"#ffe600",0],[0.06,0.06,0.02,-0.28,0.53,0.34,"#ffe600",0],[0.06,0.06,0.02,0.0,1.33,0.34,"#ffe600",0]]},{"n":"Cape champignon","p":30,"b":[[0.72,0.26,0.06,0,1.44,0.32,"#c0392b",0],[0.52,0.18,0.06,0,1.63,0.32,"#d04a38",0],[0.3,0.14,0.06,0,1.75,0.32,"#e05a44",0],[0.26,0.44,0.06,0,1.12,0.32,"#efe3c8",0],[0.16,0.09,0.05,-0.22,1.5,0.31,"#f7f1e0",0],[0.12,0.09,0.05,0.22,1.36,0.31,"#f7f1e0",0]]}],"pets":[{"n":"Petit canard","p":30,"b":[[0.3,0.2,0.4,0,0.15,0,"#f2d030",0],[0.18,0.18,0.18,0,0.29,-0.18,"#f2d030",0],[0.12,0.05,0.1,0,0.285,-0.3,"#f08a20",0],[0.04,0.04,0.02,-0.05,0.32,-0.28,"#000000",0],[0.04,0.04,0.02,0.05,0.32,-0.28,"#000000",0],[0.08,0.1,0.08,0,0.2,0.22,"#f2d030",0]]},{"n":"Chat noir","p":40,"b":[[0.26,0.24,0.5,0,0.17,0,"#1a1a1a",0],[0.24,0.22,0.22,0,0.31,-0.3,"#1a1a1a",0],[0.07,0.1,0.06,-0.08,0.45,-0.3,"#1a1a1a",0],[0.07,0.1,0.06,0.08,0.45,-0.3,"#1a1a1a",0],[0.04,0.04,0.02,-0.06,0.32,-0.42,"#7affb0",0],[0.04,0.04,0.02,0.06,0.32,-0.42,"#7affb0",0],[0.06,0.4,0.06,0,0.35,0.28,"#1a1a1a",0]]},{"n":"Chien roux","p":45,"b":[[0.3,0.28,0.5,0,0.24,0,"#c4651a",0],[0.26,0.24,0.26,0,0.4,-0.3,"#c4651a",0],[0.1,0.16,0.06,-0.15,0.36,-0.3,"#8a4a12",0],[0.1,0.16,0.06,0.15,0.36,-0.3,"#8a4a12",0],[0.1,0.08,0.1,0,0.32,-0.46,"#2b1d14",0],[0.07,0.2,0.07,0,0.35,0.3,"#c4651a",0.5],[0.08,0.1,0.08,-0.1,0.05,-0.18,"#8a4a12",0],[0.08,0.1,0.08,0.1,0.05,-0.18,"#8a4a12",0],[0.08,0.1,0.08,-0.1,0.05,0.18,"#8a4a12",0],[0.08,0.1,0.08,0.1,0.05,0.18,"#8a4a12",0]]},{"n":"Slime vert","p":25,"b":[[0.42,0.3,0.42,0,0.15,0,"#5adf6a",0],[0.32,0.14,0.32,0,0.37,0,"#7aff8a",0],[0.06,0.08,0.02,-0.1,0.22,-0.22,"#000000",0],[0.06,0.08,0.02,0.1,0.22,-0.22,"#000000",0]]},{"n":"Fantôme","p":35,"b":[[0.4,0.5,0.3,0,0.4,0,"#f4f4ff",0],[0.1,0.1,0.3,-0.15,0.1,0,"#f4f4ff",0],[0.1,0.1,0.3,0.15,0.1,0,"#f4f4ff",0],[0.08,0.1,0.02,-0.09,0.51,-0.16,"#1a1a2a",0],[0.08,0.1,0.02,0.09,0.51,-0.16,"#1a1a2a",0]]},{"n":"Mini robot","p":50,"b":[[0.3,0.3,0.3,0,0.27,0,"#9a9aa8",0],[0.22,0.2,0.22,0,0.52,0,"#c0c0cc",0],[0.05,0.05,0.02,-0.06,0.525,-0.12,"#4aff9a",0],[0.05,0.05,0.02,0.06,0.525,-0.12,"#4aff9a",0],[0.03,0.14,0.03,0,0.69,0,"#5a5a64",0],[0.08,0.08,0.34,-0.0,0.04,0,"#2b2b3a",0],[0.1,0.1,0.1,0,0.79,0,"#ff3a3a",0]]},{"n":"Méduse lumineuse","p":48,"b":[[0.4,0.2,0.4,0,0.6,0,"#b06aff",0],[0.3,0.1,0.3,0,0.75,0,"#d8a0ff",0],[0.05,0.4,0.05,-0.12,0.3,-0.12,"#d8a0ff",0],[0.05,0.4,0.05,0.12,0.3,-0.12,"#d8a0ff",0],[0.05,0.4,0.05,-0.12,0.3,0.12,"#d8a0ff",0],[0.05,0.4,0.05,0.12,0.3,0.12,"#d8a0ff",0],[0.05,0.4,0.05,0,0.3,0,"#d8a0ff",0]]},{"n":"Dragonneau","p":70,"b":[[0.28,0.26,0.5,0,0.19,0,"#3aa84a",0],[0.24,0.22,0.24,0,0.35,-0.3,"#3aa84a",0],[0.06,0.12,0.06,-0.08,0.5,-0.3,"#8a1c1c",0],[0.06,0.12,0.06,0.08,0.5,-0.3,"#8a1c1c",0],[0.3,0.04,0.2,-0.2,0.32,0.05,"#2a8a3a",0.3],[0.3,0.04,0.2,0.2,0.32,0.05,"#2a8a3a",-0.3],[0.08,0.08,0.4,0,0.14,0.4,"#3aa84a",0],[0.04,0.04,0.02,-0.05,0.36,-0.43,"#ffe600",0],[0.04,0.04,0.02,0.05,0.36,-0.43,"#ffe600",0]]},{"n":"Lapin blanc","p":32,"b":[[0.28,0.26,0.36,0,0.18,0,"#ffffff",0],[0.2,0.2,0.2,0,0.32,-0.18,"#ffffff",0],[0.06,0.24,0.04,-0.06,0.52,-0.18,"#ffffff",0],[0.06,0.24,0.04,0.06,0.52,-0.18,"#ffffff",0],[0.04,0.04,0.02,-0.05,0.32,-0.28,"#ff4a5a",0],[0.04,0.04,0.02,0.05,0.32,-0.28,"#ff4a5a",0],[0.1,0.1,0.1,0,0.15,0.22,"#f4efe3",0]]},{"n":"Cookie vivant","p":36,"b":[[0.4,0.4,0.1,0,0.2,0,"#c4965a",0],[0.08,0.08,0.02,-0.08,0.3,-0.06,"#ffffff",0],[0.08,0.08,0.02,0.08,0.3,-0.06,"#ffffff",0],[0.04,0.04,0.02,-0.08,0.28,-0.07,"#000000",0],[0.04,0.04,0.02,0.08,0.28,-0.07,"#000000",0],[0.1,0.04,0.02,0,0.14,-0.06,"#4a2f1a",0],[0.07,0.07,0.02,0.12,0.115,-0.06,"#4a2f1a",0],[0.07,0.07,0.02,-0.13,0.055,-0.06,"#4a2f1a",0]]},{"n":"Cristal flottant","p":58,"b":[[0.2,0.45,0.2,0,0.725,0,"#ff5ae0",0.0],[0.3,0.2,0.3,0,0.72,0,"#ff8aea",0],[0.12,0.12,0.12,0,1.04,0,"#ffc8f4",0],[0.12,0.12,0.12,0,0.41,0,"#d02ab0",0]]},{"n":"Champignon marcheur","p":28,"b":[[0.14,0.2,0.14,0,0.1,0,"#f4efe3",0],[0.42,0.14,0.42,0,0.27,0,"#d9362b",0],[0.1,0.04,0.1,-0.1,0.36,-0.08,"#ffffff",0],[0.1,0.04,0.1,0.1,0.36,0.06,"#ffffff",0],[0.04,0.04,0.02,-0.04,0.12,-0.08,"#000000",0],[0.04,0.04,0.02,0.04,0.12,-0.08,"#000000",0]]}],"fx":[{"n":"Cœurs","p":20,"m":"up","c":["#ff4a9a","#ff8ac8","#ff2a5a"],"z":0.2,"a":0},{"n":"Feuilles d'automne","p":16,"m":"down","c":["#d9362b","#f08a20","#e8b830","#8a5a31"],"z":0.17,"a":0},{"n":"Étoiles en orbite","p":28,"m":"orbit","c":["#ffe600","#ffffff"],"z":0.2,"a":1},{"n":"Fumée","p":14,"m":"up","c":["#5a5a64","#8a8a94","#2b2b3a"],"z":0.24,"a":0},{"n":"Pétales de cerisier","p":22,"m":"down","c":["#ffb0c8","#ff8ac8","#ffffff"],"z":0.15,"a":0},{"n":"Éclairs","p":32,"m":"flick","c":["#fff2a0","#7affea","#ffffff"],"z":0.2,"a":1},{"n":"Âmes errantes","p":34,"m":"spiral","c":["#7affea","#cfffff"],"z":0.2,"a":1},{"n":"Pièces d'or","p":30,"m":"down","c":["#ffd24a","#e8b830"],"z":0.17,"a":0},{"n":"Galaxie","p":45,"m":"orbit","c":["#b06aff","#4ab0ff","#ff6ac8","#ffffff"],"z":0.18,"a":1},{"n":"Confettis","p":18,"m":"down","c":["#ff4a5a","#4ab0ff","#ffd24a","#4aff9a","#ff6ac8"],"z":0.16,"a":0},{"n":"Lucioles","p":26,"m":"flick","c":["#d8ff2a","#a8ff4a"],"z":0.16,"a":1},{"n":"Pluie de cookies","p":24,"m":"down","c":["#c4965a","#4a2f1a"],"z":0.22,"a":0},{"n":"Nuée de pixelanus","p":0,"m":"swarm","c":["#050505","#14100e","#000000","#2b1d14"],"z":0.075,"a":0,"t":1,"N":150}],"colors":[{"n":"Or","p":6,"c":"#e8b830"},{"n":"Argent","p":6,"c":"#c0c0d0"},{"n":"Bordeaux","p":6,"c":"#7a1530"},{"n":"Bleu nuit","p":6,"c":"#1a2a6a"},{"n":"Rose fluo","p":6,"c":"#ff2ad0"},{"n":"Citron","p":6,"c":"#d8ff2a"},{"n":"Cuivre","p":6,"c":"#b4602f"},{"n":"Lavande","p":6,"c":"#b8a0e8"},{"n":"Cyan néon","p":6,"c":"#00f0ff"},{"n":"Corail","p":6,"c":"#ff7a6a"},{"n":"Olive","p":6,"c":"#6a7a2a"},{"n":"Sable","p":6,"c":"#d8c090"}],"skins":[{"n":"Bleu","p":8,"c":"#4a8fff"},{"n":"Rose","p":8,"c":"#ff9ac8"},{"n":"Orange","p":8,"c":"#ff8a3a"},{"n":"Pierre","p":8,"c":"#9a9aa8"},{"n":"Doré","p":8,"c":"#ffd24a"},{"n":"Rouge","p":8,"c":"#d42a1e"},{"n":"Fantôme","p":8,"c":"#f4f4ff"},{"n":"Ébène","p":8,"c":"#3a2a22"},{"n":"Cyan","p":8,"c":"#7affea"}]};
  function hexInt(h) { return parseInt(String(h).slice(1), 16); }
  var MPFREEN = { hats: 6, fx: 7 };
  var MPCOL = [0xff4a5a, 0x4ab0ff, 0xffd24a, 0xb06aff, 0x4aff9a, 0xff8a3a, 0xff6ac8, 0x7affea, 0xffffff, 0x2b2b3a, 0x8a5a31, 0x78cc58].concat(COSM.colors.map(function (x) { return hexInt(x.c); }));
  var MPSKIN = [0xf0c8a0, 0xffe0c8, 0xd9a066, 0x8d5524, 0x78cc58, 0xb8a0e8].concat(COSM.skins.map(function (x) { return hexInt(x.c); }));   /* teints (memes indices que chez le styliste d'Articleland) */
  var MP = { peer: null, role: "solo", hostConn: null, conns: {}, me: null, others: {}, lastHostMsg: 0, retryT: null, joinT: null, essais: 0, cause: null, rate: 0, name: "Voyageur-" + Math.floor(1000 + Math.random() * 9000), col: MPCOL[Math.floor(Math.random() * MPCOL.length)], on: false };
  MP.st = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];   /* [teint, chapeau, effet, visage, dos, compagnon] */
  function mpClamp(v, a, b) { v = v | 0; return v < a ? a : v > b ? b : v; }
  function swIdx() { for (var j = 0; j < COSM.fx.length; j++) if (COSM.fx[j].t && COSM.fx[j].m === "swarm") return MPFREEN.fx + j; return -1; }
  function mpSt(a) { a = Array.isArray(a) ? a : []; if (a[2] != null && (a[2] | 0) === swIdx() && swIdx() >= 0) { a = a.slice(); a[2] = 0; a[11] = 1; } return [mpClamp(a[0], 0, MPSKIN.length - 1), mpClamp(a[1], 0, MPFREEN.hats - 1 + COSM.hats.length), mpClamp(a[2], 0, MPFREEN.fx - 1 + COSM.fx.length), mpClamp(a[3], 0, COSM.glasses.length), mpClamp(a[4], 0, COSM.backs.length), mpClamp(a[5], 0, COSM.pets.length), mpClamp(a[6], 0, YYAvatar.LOOK.hair.length - 1), mpClamp(a[7], 0, YYAvatar.LOOK.hairC.h.length - 1), mpClamp(a[8], 0, YYAvatar.LOOK.eye.length - 1), mpClamp(a[9], 0, YYAvatar.LOOK.eyeC.h.length - 1), mpClamp(a[10], 0, (1 << YYAvatar.LOOK.acc.length) - 1), mpClamp(a[11], 0, 1)]; }
  /* profil du joueur : { n: pseudo, c: couleur de tenue, s: teint, h: chapeau, p: effet de particules }
     - vient du site principal (styliste du chateau d'Articleland) via l'adresse (#yyp=...), puis est garde dans la memoire du navigateur */
  (function () {
    var prof = null, fromHash = false, raw = null, m;
    try { m = /[#&]yyp=([^&]*)/.exec(location.hash || ""); if (m) { raw = decodeURIComponent(m[1]); fromHash = true; } } catch (e) {}
    if (raw == null) { try { raw = localStorage.getItem("yyMpProfile"); } catch (e) {} }
    try { prof = raw ? JSON.parse(raw) : null; } catch (e) { prof = null; }
    if (!prof || typeof prof !== "object") return;
    var n = String(prof.n == null ? "" : prof.n).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 16);
    var clean = { n: n, c: mpClamp(prof.c, 0, MPCOL.length - 1) }; var sv = mpSt([prof.s, prof.h, prof.p, prof.g, prof.b, prof.k, prof.hr, prof.hc, prof.ey, prof.ec, prof.ac, prof.pw]); clean.s = sv[0]; clean.h = sv[1]; clean.p = sv[2]; clean.g = sv[3]; clean.b = sv[4]; clean.k = sv[5]; clean.hr = sv[6]; clean.hc = sv[7]; clean.ey = sv[8]; clean.ec = sv[9]; clean.ac = sv[10]; clean.pw = sv[11];
    if (n) MP.name = n;
    MP.col = MPCOL[clean.c]; MP.st = sv; MP.styled = true;
    if (fromHash) {
      try { localStorage.setItem("yyMpProfile", JSON.stringify(clean)); } catch (e) {}
    }
  })();
  var mpEl = document.createElement("div");
  mpEl.style.cssText = "position:fixed;left:10px;top:44px;font-size:12px;color:#9fe6ee;text-shadow:1px 1px 0 #000;pointer-events:none;z-index:5;line-height:1.5";
  document.body.appendChild(mpEl);
  function mpStatus() {
    var n = Object.keys(MP.others).length + 1, t;
    if (MP.role === "host") t = "MULTI · hôte · " + n + " joueur" + (n > 1 ? "s" : "");
    else if (MP.role === "client") t = "MULTI · connecté · " + n + " joueur" + (n > 1 ? "s" : "");
    else t = MP.on ? "MULTI · connexion…" : "SOLO";
    var alerte = PK ? PK.souci() : "";
    /* on affiche la cause, meme pendant les tentatives suivantes : sinon
       l'ecran reste sur "connexion..." sans aucune explication */
    var cause = "";
    if (MP.role === "solo" && MP.cause) cause = " · reseau: " + (PK ? PK.describe(MP.cause) : MP.cause);
    else if (MP.err && MP.role === "solo" && (!PK || PK.grave(MP.err) || MP.essais >= 3)) cause = " · " + (PK ? PK.describe(MP.err) : MP.err) + (MP.essais >= 2 ? " (essai " + (MP.essais + 1) + ")" : "");
    /* tentative en cours : numero et etat ICE, detail apres un echec */
    if (MP.on && MP.role === "solo" && MP.num) cause = " · essai " + MP.num + (MP.diag ? " (ice " + MP.diag.etatIce + ")" : "") + cause + (MP.detail ? " · " + MP.detail : "");
    mpEl.textContent = nA(t + " · " + MP.name + (MP.styled ? " · style charge" : "") + (alerte ? " · " + alerte : "") + cause);
  }
  var _fin = finale;
  finale = function () { _fin(); mpSendFx(); };

  /* ---------- chapeaux ---------- */
  var _mpm = {};
  function mpMat(c) { return _mpm[c] || (_mpm[c] = flat(c)); }
  function mpBoxes(g, list) {
    (list || []).forEach(function (b) { var m = new THREE.Mesh(new THREE.BoxGeometry(b[0], b[1], b[2]), mpMat(b[6])); m.position.set(b[3], b[4], b[5]); if (b[7]) m.rotation.z = b[7]; g.add(m); });
  }
  function fxPos(d, i, N, t, s) {
    var a, r, y, m = d.m, q;
    if (m === "up") { y = (t * .4 + s) % 1; r = .45 + .3 * Math.sin(t + s * 9); a = s * 50 + t * .7; return [Math.cos(a) * r, y * 2.6, Math.sin(a) * r]; }
    if (m === "down") { y = (t * .45 + s) % 1; r = .5 + s * .8; a = s * 60 + t * .3; return [Math.cos(a) * r, 2.7 - y * 2.7, Math.sin(a) * r]; }
    if (m === "orbit") { a = t * (i % 2 ? 1.3 : -1) + s * 6.283; r = .7 + (i % 3) * .18; return [Math.cos(a) * r, .3 + (i / N) * 2.1, Math.sin(a) * r]; }
    if (m === "swarm") { a = s * 6.283 + t * (.5 + s * 1.3) * (i % 2 ? 1 : -1); r = .22 + ((s * 7.31) % 1) * 1.05 + .1 * Math.sin(t * 2.6 + s * 40); return [Math.cos(a) * r, .085 + .025 * Math.abs(Math.sin(t * 5 + s * 50)), Math.sin(a) * r]; }
  if (m === "spiral") { y = (t * .35 + s) % 1; a = y * 14 + s * 6.283; r = .3 + .5 * y; return [Math.cos(a) * r, y * 2.7, Math.sin(a) * r]; }
    q = Math.floor(t * 8 + s * 30); a = s * 6.283 + q * 1.7; r = .4 + ((q * .37 + s) % 1) * .5; y = ((q * .53 + s) % 1) * 2.6; return [Math.cos(a) * r, y, Math.sin(a) * r];
  }
  function mpHat(g, h) {
    if (h >= MPFREEN.hats) { var hd = COSM.hats[h - MPFREEN.hats]; if (hd) mpBoxes(g, hd.b); return; }
    function box(w, hh, d, x, y, z, c) { var b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), flat(c)); b.position.set(x, y, z); g.add(b); return b; }
    if (h === 1) { box(.85, .06, .85, 0, 2.1, 0, 0x1a1a1a); box(.5, .55, .5, 0, 2.4, 0, 0x1a1a1a); box(.52, .1, .52, 0, 2.2, 0, 0xd9362b); }
    else if (h === 2) { box(.62, .16, .62, 0, 2.14, 0, 0xffd24a); [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]].forEach(function (q) { box(.1, .2, .1, q[0], 2.32, q[1], 0xffd24a); }); box(.1, .1, .1, 0, 2.2, -.32, 0xd9362b); }
    else if (h === 3) { var c1 = box(.1, .34, .1, -.2, 2.22, 0, 0xe04040); c1.rotation.z = .35; var c2 = box(.1, .34, .1, .2, 2.22, 0, 0xe04040); c2.rotation.z = -.35; }
    else if (h === 4) { box(.62, .26, .62, 0, 2.15, 0, 0x4a8fff); box(.66, .08, .66, 0, 2.05, 0, 0xffffff); box(.14, .14, .14, 0, 2.38, 0, 0xffffff); }
    else if (h === 5) { box(.6, .2, .6, 0, 2.15, 0, 0xd9362b); box(.6, .05, .3, 0, 2.07, -.4, 0x9c1a15); }
  }
  /* ---------- effets de particules autour du joueur ---------- */
  function mkFx(k) {
    if (!k) return null;
    var fd = k >= MPFREEN.fx ? COSM.fx[k - MPFREEN.fx] : null, N = (fd && fd.N) || (k === 5 ? 36 : 28), pos = new Float32Array(N * 3), col = new Float32Array(N * 3), sd = [], i, cc = new THREE.Color();
    if (k >= MPFREEN.fx && !fd) return null;
    for (i = 0; i < N; i++) {
      sd.push(Math.random());
      if (fd) { cc.set(fd.c[i % fd.c.length]); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; continue; }
      if (k === 1) cc.setHex(i % 3 ? 0xffd84a : 0xffffff); else if (k === 2) cc.setHex(i % 2 ? 0xff7a1a : 0xffd24a); else if (k === 3) cc.setHex(0xffffff);
      else if (k === 4) cc.setHex(0x9fe6ff); else if (k === 5) cc.setHSL(i / N, 1, .6); else cc.setHex(i % 3 ? 0xfffdf6 : 0x6a3a20);
      col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    var geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    var mt = new THREE.PointsMaterial({ size: fd ? fd.z : (k === 3 || k === 6) ? .13 : .17, vertexColors: true, transparent: true, depthWrite: false, blending: fd ? (fd.a ? THREE.AdditiveBlending : THREE.NormalBlending) : k === 6 ? THREE.NormalBlending : THREE.AdditiveBlending });
    var pts = new THREE.Points(geo, mt); pts.frustumCulled = false;
    return { k: k, N: N, sd: sd, pos: pos, geo: geo, pts: pts, d: fd };
  }
  function updFx(f, t) {
    var i, s, a, y, r, p = f.pos, k = f.k, c, sn;
    for (i = 0; i < f.N; i++) {
      s = f.sd[i];
      if (f.d) { c = fxPos(f.d, i, f.N, t, s); p[i * 3] = c[0]; p[i * 3 + 1] = c[1]; p[i * 3 + 2] = c[2]; continue; }
      if (k === 1) { a = t * 1.8 + s * 6.283; r = .8 + .25 * Math.sin(t * 2 + s * 9); p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = 1.1 + Math.sin(t * 1.3 + s * 20) * .9; p[i * 3 + 2] = Math.sin(a) * r; }
      else if (k === 2) { y = (t * .8 + s) % 1; r = .55 * (1 - y) + .1; a = s * 40 + t * 2; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = .1 + y * 2.3; p[i * 3 + 2] = Math.sin(a) * r; }
      else if (k === 3) { y = (t * .45 + s) % 1; r = .5 + s * .8; a = s * 60 + t * .3; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = 2.7 - y * 2.7; p[i * 3 + 2] = Math.sin(a) * r; }
      else if (k === 4) { y = (t * .35 + s) % 1; r = .5 + .3 * Math.sin(t + s * 9); a = s * 50 + t; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = y * 2.6; p[i * 3 + 2] = Math.sin(a) * r; }
      else if (k === 5) { a = t * (i % 2 ? 1.4 : -1.1) + s * 6.283; r = .75 + (i % 2) * .25; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = .3 + (i / f.N) * 2.1; p[i * 3 + 2] = Math.sin(a) * r; }
      else { y = (t * .6 + s) % 1; r = .45 + s * .7; a = s * 70 + t * .5; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = 2.7 - y * 2.7; p[i * 3 + 2] = Math.sin(a) * r; }
    }
    f.geo.attributes.position.needsUpdate = true;
  }
  function mkAvatar(name, col, st) {
    st = mpSt(st);
    var hs = 0; String(name || "").split("").forEach(function (ch) { hs = (hs * 31 + ch.charCodeAt(0)) | 0; });
    var g = YYAvatar.build(THREE, { col: col, skin: MPSKIN[st[0]], hair: [0x4a2f1a, 0x1a1a22, 0xc8a040, 0xa84a2a, 0x7a7a8a][Math.abs(hs) % 5], look: st[6] || st[7] || st[8] || st[9] || st[10] ? { hr: st[6], hc: st[7], ey: st[8], ec: st[9], ac: st[10] } : { hr: Math.abs(hs) % 5 === 2 ? 2 : 0, hc: [0, 1, 2, 3, 4][Math.abs(hs) % 5], ey: 0, ec: 0, ac: 0 }, mat: flat }), top = g.userData.av.top;
    mpHat(top, st[1]);
    if (st[3]) mpBoxes(top, COSM.glasses[st[3] - 1].b);
    if (st[4]) mpBoxes(top, COSM.backs[st[4] - 1].b);
    if (st[5]) { var pg = new THREE.Group(); mpBoxes(pg, COSM.pets[st[5] - 1].b); pg.position.set(.95, 0, .2); g.add(pg); g.userData.pet = pg; }
    var tag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .42), label(nA(name), 256, 40, "#2a1a3a", "#ffd24a", 16)); tag.position.y = 2.9; tag.material.side = THREE.DoubleSide; g.add(tag);
    g.userData.tag = tag; if (st[2]) { g.userData.fx = mkFx(st[2]); g.add(g.userData.fx.pts); } if (st[11] && swIdx() >= 0) { g.userData.fx2 = mkFx(swIdx()); if (g.userData.fx2) g.add(g.userData.fx2.pts); } scene.add(g); return g;
  }
  function mkAvatarSafe(name, col, st) {
    try { return mkAvatar(name, col, st); } catch (e) { try { console.error("avatar", e); } catch (x) {} return mkAvatar(name, col, [0, 0, 0]); }
  }
  function mpUpsert(id, name, col, x, y, z, yaw, st, sit) {
    var o = MP.others[id];
    if (!o) { o = MP.others[id] = { id: id, name: name, col: col, x: x, y: y, z: z, yaw: yaw, g: mkAvatarSafe(name, col, st) }; o.g.position.set(x, y, z); mpStatus(); }
    o.tx = x; o.ty = y; o.tz = z; o.tyaw = yaw; o.sit = sit ? 1 : 0; o.seen = performance.now();
  }
  function mpRemove(id) { var o = MP.others[id]; if (!o) return; scene.remove(o.g); delete MP.others[id]; mpStatus(); }
  function mpClearAll() { Object.keys(MP.others).forEach(mpRemove); }
  function mpSafeSend(c, d) { try { if (c && c.open) c.send(d); } catch (e) {} }
  function mpMe() { var sit = (HS.active && HS.sit) ? 1 : 0, y = camera.position.y - 1.7; if (sit) y = HS.sit.y - (HS.sit.o.userData.def.seat || .45); return [camera.position.x, +y.toFixed(2), camera.position.z, yaw, sit]; }
  function mpSendFx() { var d = { t: "fx" }; if (MP.role === "client") mpSafeSend(MP.hostConn, d); else if (MP.role === "host") Object.keys(MP.conns).forEach(function (k) { mpSafeSend(MP.conns[k].c, d); }); }
  function mpDestroyPeer() { try { if (MP.peer) MP.peer.destroy(); } catch (e) {} MP.peer = null; MP.hostConn = null; MP.conns = {}; }

  /* --- devenir hôte, sinon rejoindre --- */
  function mpTryHost() {
    clearTimeout(MP.retryT); mpDestroyPeer(); mpClearAll();
    var pr, settled = false, garde;
    MP.err = null; MP.cause = null; MP.detail = ""; MP.diag = null; MP.num = (MP.num || 0) + 1;
    try { pr = nouveauPeer(HOST_ID); } catch (e) { MP.retryT = setTimeout(mpTryHost, PK ? PK.delay() : 4000); return; }
    MP.peer = pr; MP.role = "solo"; mpStatus();
    /* garde-fou : si le serveur de rencontre ne repond ni par un succes ni par
       une erreur, on ne reste pas bloque indefiniment */
    garde = setTimeout(function () {
      if (settled) return; settled = true;
      MP.err = MP.err || "network"; MP.essais++; mpStatus();
      try { pr.destroy(); } catch (e) {}
      MP.retryT = setTimeout(mpTryHost, attendre());
    }, 25000);
    pr.on("open", function () { settled = true; clearTimeout(garde); MP.num = 0; MP.err = null; MP.cause = null; MP.essais = 0; MP.role = "host"; MP.me = HOST_ID; reussi(); mpStatus(); rtx("Vous êtes l'hôte de la partie"); });
    pr.on("connection", mpOnClient);
    pr.on("disconnected", function () { if (settled && !pr.destroyed) setTimeout(function () { if (!pr.destroyed && pr.disconnected) { try { pr.reconnect(); } catch (e) {} } }, 1500); });
    pr.on("error", function (err) {
      MP.err = (err && err.type) || "inconnue"; signaler(err); try { console.warn("PeerJS (hote)", err); } catch (x) {} mpStatus();
      if (settled) return;
      clearTimeout(garde); settled = true;
      if (err && err.type === "unavailable-id") { MP.joinT = setTimeout(mpJoin, 100 + Math.random() * 400); }
      else { MP.essais++; MP.retryT = setTimeout(mpTryHost, attendre()); }
    });
  }
  function mpJoin() {
    mpDestroyPeer(); mpClearAll(); var pr, done = false, c, garde;
    try { pr = nouveauPeer(); } catch (e) { MP.retryT = setTimeout(mpTryHost, PK ? PK.delay() : 4000); return; }
    MP.peer = pr; MP.role = "solo"; MP.err = null; mpStatus();
    var ouvert = false, diag = null;
    function fail(delay) {
      if (done) return; done = true; clearTimeout(garde);
      /* Deux echecs tres differents se ressemblaient :
         - l'hote ne repond pas du tout (aucune reponse a l'offre) : un ancien
           onglet du site, reste ouvert ailleurs, garde l'identifiant sans
           traiter les messages ;
         - l'hote repond mais le lien direct ne passe pas (reseau ferme).
         On regarde donc si une reponse est arrivee avant de conclure. */
      var muet = false;
      try {
        var pc = c && c.peerConnection;
        muet = !!(pc && !pc.remoteDescription && pc.signalingState === "have-local-offer");
      } catch (e) { muet = false; }
      if (muet) { MP.err = "hote-muet"; signaler({ type: "hote-muet" }); }
      else if (ouvert && !MP.err) { MP.err = "webrtc"; signaler({ type: "webrtc" }); }
      if (diag) MP.detail = diag.fin();
      MP.essais++; MP.role = "solo";
      /* hote muet : deux essais suffisent pour changer de salon ; lien direct
         impossible : on insiste un peu plus avant de basculer */
      MP.rate = (MP.rate || 0) + (muet ? 2 : 1);
      if (MP.rate >= 4) { hostSuivant(); rtx(muet ? "Lobby precedent muet : bascule sur un autre salon" : "Lobby precedent injoignable : bascule sur un autre salon"); }
      mpStatus(); clearTimeout(MP.retryT); MP.retryT = setTimeout(mpTryHost, delay != null ? delay : attendre());
    }
    /* garde-fou : si le pair ne s'ouvre jamais (serveur muet, reseau qui
       filtre), on relance au lieu de rester sur "connexion..." pour toujours */
    garde = setTimeout(function () { if (!ouvert && !done) { MP.err = MP.err || "network"; fail(); } }, 25000);
    pr.on("open", function (id) {
      ouvert = true; clearTimeout(garde); MP.me = id; reussi(); c = pr.connect(HOST_ID, { reliable: true });
      if (PK && PK.suivre) { diag = MP.diag = PK.suivre(c, MP.num); try { if (c.peerConnection) c.peerConnection.addEventListener("iceconnectionstatechange", function () { if (!done) mpStatus(); }); } catch (e) {} }
      var to = setTimeout(function () { if (!done && !(c && c.open)) fail(); }, 15000);   /* un relais peut etre plus long qu'un lien direct */
      c.on("open", function () {
        clearTimeout(to); if (diag) diag.ouvert(); MP.num = 0; MP.detail = ""; MP.err = null; MP.cause = null; MP.essais = 0; MP.role = "client"; MP.hostConn = c; MP.lastHostMsg = performance.now(); mpSafeSend(c, { t: "hi", name: MP.name, col: MP.col, st: MP.st }); mpStatus();
      });
      c.on("data", function (d) { MP.lastHostMsg = performance.now(); mpOnHostData(d); });
      c.on("close", function () { if (MP.role === "client") mpHostLost(); else fail(); });
      c.on("error", function () { if (MP.role === "client") mpHostLost(); else fail(); });
    });
    pr.on("error", function (err) { MP.err = (err && err.type) || "inconnue"; signaler(err); try { console.warn("PeerJS (client)", err); } catch (x) {} mpStatus(); if (err && err.type === "peer-unavailable") fail(); else if (!MP.hostConn) fail(attendre()); });
    pr.on("disconnected", function () { if (done || MP.role === "client") return; });
  }
  function mpHostLost() { MP.role = "solo"; mpClearAll(); mpStatus(); rtx("Hôte perdu… migration en cours"); clearTimeout(MP.retryT); MP.retryT = setTimeout(mpTryHost, 200 + Math.random() * 1300); }

  /* --- côté hôte --- */
  function mpOnClient(c) {
    if (Object.keys(MP.conns).length >= 14) { try { c.on("open", function () { c.close(); }); } catch (e) {} return; }
    c.on("data", function (d) {
      var e = MP.conns[c.peer];
      if (d && d.t === "hi") { MP.conns[c.peer] = { c: c, name: String(d.name || "?").replace(/[\u0000-\u001f<>]/g, "").slice(0, 20), col: d.col | 0, st: mpSt(d.st), seen: performance.now() }; mpUpsert(c.peer, MP.conns[c.peer].name, MP.conns[c.peer].col, 0, 0, 22, 0, MP.conns[c.peer].st); mpStatus(); chSys(MP.conns[c.peer].name + ' a rejoint le lobby'); if (HSS) mpSafeSend(c, { t: "hsinv", o: HSS.o, n: HSS.n, h: HSS.h }); }
      else if (d && d.t === "hsreq" && e) { hsHostOpen(c.peer, e.name, d.h); }
      else if (d && d.t === "hsend" && e) { hsHostClose(c.peer); }
      else if (d && d.t === "pos" && e) { e.seen = performance.now(); mpUpsert(c.peer, e.name, e.col, +d.x || 0, +d.y || 0, +d.z || 0, +d.yaw || 0, e.st, d.s | 0); }
      else if(d && d.t==='crrequest' && e && !CR.active){crLaunch(d.kind);}
      else if(d && d.t==='duhit' && e){duHit(c.peer,d.rid);}
      else if(BR && d && typeof d.t==='string' && d.t.slice(0,2)==='br' && e){BR.onClient(c.peer,d);}
      else if(d && d.t==='dublock' && e){duBlock(c.peer,d.rid,!!d.on);}
      else if(d && d.t==='chat' && e){chRecv(c.peer,e,d.m);}
      else if(d && d.t==='emo' && e){var _ei=d.e|0,_n=performance.now();if(_ei>=0&&_ei<8&&_n-(e.emT||0)>600){e.emT=_n;emoShow(c.peer,_ei);Object.keys(MP.conns).forEach(function(k2){if(k2!==c.peer)mpSafeSend(MP.conns[k2].c,{t:'emoi',id:c.peer,e:_ei});});}}
      else if(d && d.t==='crfallen' && e && CR.active && CR.phase==='play' && d.rid===CR.rid && CR.ids.indexOf(c.peer)>=0){CR.out[c.peer]=true;}
      else if(d && d.t==='crready' && e && CR.active && d.rid===CR.rid && CR.ids.indexOf(c.peer)>=0){CR.ready[c.peer]=true;}
      else if (d && d.t === "fx" && e) { _fin(); Object.keys(MP.conns).forEach(function (k) { if (k !== c.peer) mpSafeSend(MP.conns[k].c, { t: "fx" }); }); }
    });
    function gone() { var nm = MP.conns[c.peer] && MP.conns[c.peer].name; delete MP.conns[c.peer]; mpRemove(c.peer); if (nm) chSys(nm + ' est parti'); }
    c.on("close", gone); c.on("error", gone);
  }
  /* --- côté client --- */
  function mpOnHostData(d) {
    if (!d) return;
    MP.rate = 0;   /* l'hote repond : ce n'est pas un hote muet, on remet le compteur a zero */
    if (d.t === "st") {
      var seen = {};
      d.p.forEach(function (q) { if (q[0] === MP.me) return; seen[q[0]] = 1; mpUpsert(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8]); });
      Object.keys(MP.others).forEach(function (k) { if (!seen[k]) mpRemove(k); });
      hsRecvState(d.hs);
    } else if(d.t==='hsinv'){hsRecvInv(d);}
      else if(d.t==='crstate'){crReceive(d);}
      else if(d.t==='chatm'){chRecvHost(d);}
      else if(BR&&typeof d.t==='string'&&d.t.slice(0,2)==='br'){BR.onHost(d);}
      else if(d.t==='emoi'){emoShow(d.id,d.e|0);}
      else if(d.t==='crcancel'&&CR.active&&d.rid===CR.rid){crReturn();rtx(d.m||'Manche annulée : un joueur ne répond pas');}
      else if (d.t === "fx") _fin();
  }

  /* --- surveillance de l'hote : il doit rester inscrit sur le serveur de
     rencontre, sinon les autres joueurs cherchent un hote qui n'existe plus
     (et restent bloquees sur "connexion...") --- */
  setInterval(function () {
    if (!MP.on || MP.role !== "host" || !MP.peer) return;
    var pr = MP.peer;
    /* hote seul sur un salon de secours (voir HOST_IDS) : on revient au salon
       principal au bout de 45 s, pour ne pas rester isole dans son coin */
    if (HOST_ID !== HOST_BASE && !Object.keys(MP.conns).length) {
      if (!MP.seul) MP.seul = Date.now();
      else if (Date.now() - MP.seul > 45000) { HOST_ID = HOST_BASE; MP.seul = 0; mpTryHost(); return; }
    } else MP.seul = 0;
    if (pr.destroyed) { mpTryHost(); return; }
    if (pr.disconnected) { try { pr.reconnect(); } catch (e) {} return; }
    if (!pr.open) { try { pr.reconnect(); } catch (e) {} }
  }, 8000);

  /* --- horloge réseau : 10 Hz (setInterval, tient même onglet en arrière-plan) --- */
  setInterval(function () {
    if (!MP.on) return;
    var m = mpMe(), now = performance.now();
    if (MP.role === "client") {
      mpSafeSend(MP.hostConn, { t: "pos", x: m[0], y: m[1], z: m[2], yaw: m[3], s: m[4] });
      if (now - MP.lastHostMsg > 8000) mpHostLost();
    } else if (MP.role === "host") {
      var list = [[HOST_ID, MP.name, MP.col, m[0], m[1], m[2], m[3], MP.st, m[4]]];
      Object.keys(MP.conns).forEach(function (k) { var e = MP.conns[k], o = MP.others[k]; if (now - e.seen > 10000) { try { e.c.close(); } catch (x) {} delete MP.conns[k]; mpRemove(k); } else if (o) list.push([k, e.name, e.col, o.tx, o.ty, o.tz, o.tyaw, e.st, o.sit | 0]); });
      hsHostCheck();
      Object.keys(MP.conns).forEach(function (k) { mpSafeSend(MP.conns[k].c, { t: "st", p: list, hs: HSS ? HSS.o : 0 }); });
    }
  }, 100);
  /* --- rendu des joueurs distants (appelé à chaque image) --- */
  var selfAv = null;
  function toggleSelf() {
    if (!selfAv) { selfAv = mkAvatar(MP.name, MP.col, MP.st); selfAv.visible = false; }
    selfAv.visible = !selfAv.visible; rtx(selfAv.visible ? "Miroir : vous vous voyez (V pour quitter)" : "Miroir désactivé");
  }
  addEventListener("keydown", function (e) { if (e.key && e.key.toLowerCase() === "v" && started && !dlgOn && !godMenu && !cutscene) toggleSelf(); });
  function mpFrame(dt) {
    var k = Math.min(1, dt * 10), cp = camera.position, tt = performance.now() / 1000;
    if (selfAv && selfAv.visible) {   /* miroir : on se voit devant soi (touche V) */
      selfAv.position.set(cp.x - Math.sin(yaw) * 2.8, cp.y - 1.7, cp.z - Math.cos(yaw) * 2.8); selfAv.rotation.y = yaw + Math.PI;
      selfAv.userData.tag.rotation.y = Math.atan2(cp.x - selfAv.position.x, cp.z - selfAv.position.z) - selfAv.rotation.y;
      var ls = selfAv.userData.ls || (selfAv.userData.ls = { x: cp.x, y: cp.y, z: cp.z }), sdt = Math.max(dt, .001), ssp = Math.hypot(cp.x - ls.x, cp.z - ls.z) / sdt, sit0 = (HS.active && HS.sit) ? 1 : 0;
      YYAvatar.animate(selfAv, dt, Math.min(ssp, 9), Math.abs(cp.y - ls.y) / sdt > 2.2 && !sit0, sit0); ls.x = cp.x; ls.y = cp.y; ls.z = cp.z;
      var sfx = selfAv.userData.fx2; if (sfx) sfx.pts.position.z += (Math.min(.9, ssp * .12) - sfx.pts.position.z) * Math.min(1, dt * 3);
      if (selfAv.userData.fx) updFx(selfAv.userData.fx, tt); if (selfAv.userData.fx2) updFx(selfAv.userData.fx2, tt);
      if (selfAv.userData.pet) selfAv.userData.pet.position.y = Math.abs(Math.sin(tt * 4)) * .05;
    }
    Object.keys(MP.others).forEach(function (id) {
      var o = MP.others[id], g = o.g, ox = g.position.x, oy = g.position.y, oz = g.position.z;
      g.position.x += (o.tx - g.position.x) * k; g.position.y += (o.ty - g.position.y) * k; g.position.z += (o.tz - g.position.z) * k;
      var dy = o.tyaw - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); g.rotation.y += dy * k;
      g.userData.tag.rotation.y = Math.atan2(cp.x - g.position.x, cp.z - g.position.z) - g.rotation.y;
      if (g.userData.fx) updFx(g.userData.fx, tt); if (g.userData.fx2) updFx(g.userData.fx2, tt);
      if (g.userData.pet) g.userData.pet.position.y = Math.abs(Math.sin(tt * 4 + o.tx)) * .05;
      var sdt = Math.max(dt, .001), vsp = Math.hypot(g.position.x - ox, g.position.z - oz) / sdt, vy = (g.position.y - oy) / sdt;
      o.sp = (o.sp || 0) + (vsp - (o.sp || 0)) * Math.min(1, dt * 8);
      YYAvatar.animate(g, dt, Math.min(o.sp * 1.15, 9), Math.abs(vy) > 2.4 && !o.sit, o.sit);
      var fxo = g.userData.fx2; if (fxo) fxo.pts.position.z += (Math.min(.9, o.sp * .12) - fxo.pts.position.z) * Math.min(1, dt * 3);   /* la nuee traine derriere quand on marche */
    });
  }
  function mpStart() {
    if (MP.on) return; MP.on = true;
    if (typeof Peer === "undefined") { MP.on = false; mpEl.textContent = "SOLO (multijoueur indisponible : PeerJS non chargé)"; return; }
    mpStatus(); mpTryHost();
    /* telephone : ecran rallume ou reseau retrouve -> on retente tout de suite */
    if (PK) PK.resume(function () { if (!MP.peer || MP.peer.destroyed || MP.peer.disconnected) mpTryHost(); });
  }
  addEventListener("beforeunload", function () { mpDestroyPeer(); });
  mpStatus();

var HC={chaise:{w:.5,d:.5},
tabouret:{w:.4,d:.4},
pouf:{w:.6,d:.6},
banc:{w:1.5,d:.45},
fauteuil:{w:.9,d:.85},
canape:{w:2,d:.9},
trone:{w:.9,d:.9},
table_basse:{w:1,d:.6, top: .4 },
chevet:{w:.45,d:.4, top: .5 },
table_ronde:{w:1,d:1, top: .7 },
bureau:{w:1.4,d:.7, top: .77 },
table_manger:{w:1.6,d:.9, top: .77 },
lit_simple:{w:1,d:2, top: .5 },
lit_double:{w:1.7,d:2, top: .5 },
hamac:{w:2,d:.8},
tonneau:{w:.7,d:.7, top: .8 },
coffre:{w:.9,d:.5, top: .5 },
etagere:{w:1,d:.3},
commode:{w:1.1,d:.5, top: .8 },
armoire:{w:1.2,d:.6},
bibliotheque:{w:1.4,d:.35},
cuisiniere:{w:.8,d:.7, top: .9 },
frigo:{w:.7,d:.7},
cheminee:{w:1.6,d:.6, lamp: ["#ff9a3a", 1.2, 9, .5] },
canard:{w:.3,d:.3, small: 1 },
plante:{w:.4,d:.4, small: 1 },
globe:{w:.4,d:.4, small: 1 },
tele:{w:.8,d:.6, small: 1 },
tapis_rond:{w:2,d:2, flat: 1 },
tapis_rouge:{w:2.4,d:1.5, flat: 1 },
grande_plante:{w:.6,d:.6},
tableau:{w:.9,d:.06, wall: 1, wy: 1.8 },
horloge:{w:.5,d:.08, wall: 1, wy: 2.2 },
miroir:{w:.7,d:.06, wall: 1, wy: 1.6 },
aquarium:{w:1,d:.5},
statue:{w:.6,d:.6},
jukebox:{w:.8,d:.55},
piano:{w:1.5,d:.7},
cristal:{w:.5,d:.5, spin: 1, lamp: ["#ff5ae0", 1, 7, 1] },
bougeoir:{w:.2,d:.2, small: 1, lamp: ["#ffcf70", .6, 5, .3] },
lanterne:{w:.25,d:.25, small: 1, lamp: ["#ffb347", .9, 6, .2] },
lampe_table:{w:.3,d:.3, small: 1, lamp: ["#ffe9a8", .9, 7, .5] },
lampadaire:{w:.4,d:.4, lamp: ["#ffe9a8", 1.1, 9, 1.8] },
chandelier:{w:.9,d:.9, ceil: 1, lamp: ["#ffcf70", 1.1, 10, -.6] }};
(window.YYJardin ? YYJardin.ITEMS : []).forEach(function (x) { var o = { w: x.w, d: x.d }; for (var k in x.o) o[k] = x.o[k]; HC[x.id] = o; });
[["chaise", .45], ["tabouret", .45], ["pouf", .4], ["banc", .45], ["fauteuil", .45], ["canape", .45], ["trone", .5], ["lit_simple", .5], ["lit_double", .5], ["hamac", .4]].forEach(function (s) { if (HC[s[0]]) HC[s[0]].seat = s[1]; });
if (HC.jukebox) HC.jukebox.juke = 1;

  /* ===================== MAISON (portail V) : inviter le lobby chez soi =====================
     - La maison vient du site principal (Articleland > Maison), transmise par le lien Rejoindre (#yyh=...) puis gardee
       dans la memoire du navigateur (cle "yyMpHome").
     - Le premier joueur qui ouvre le portail V devient proprietaire : l'hote relaie l'invitation a tout le lobby.
       Les autres entrent dans SA maison. La maison ferme quand son proprietaire part.
     - La piece est construite a (HX, 0, HZ), tres loin du lobby : les positions des joueurs sont deja synchronisees. */
  var HX = -400, HZ = 0, HR = 5, HWH = 3.2, HGD = window.YYJardin ? YYJardin.GD : 9;
  var HS = { active: false, ses: null, owner: null, t0: 0, room: null, ret: null, god: null };
  var HSS = null;   /* session cote hote : { o, n, h } */
  var HOME = { data: null };
  var HFLOORS = { parquet: 1, damier: 1, pierre: 1, mousse: 1, violet: 1, carreaux: 1, gazon: 1 };
  var HWALLS = { creme: "#e8dcb8", bleu: "#7fb2e0", rose: "#f0a0c0", menthe: "#9adcb0", canari: "#f2d84a", nuit: "#4a3a7a", brique: "#b0553a", bois: "#6a4527" };
  function hsSan(o) {
    var H = { floor: "parquet", wall: "creme", placed: [], ext: 0, floor2: false };
    if (o && typeof o === "object") {
      if (HFLOORS[o.floor]) H.floor = o.floor;
      if (HWALLS[o.wall]) H.wall = o.wall;
      H.ext = Math.max(0, Math.min(5, Math.floor(o.ext) || 0)); H.floor2 = !!o.floor2; H.stair = window.YYJardin ? YYJardin.stairCfg(o.stair) : null;
      var SZ = window.YYJardin ? YYJardin.size(H.ext) : { hw: 8, d: 12 };
      if (Array.isArray(o.placed)) o.placed.slice(0, 400).forEach(function (p) {
        if (p && typeof p.id === "string" && HC.hasOwnProperty(p.id) && isFinite(p.x) && isFinite(p.z)) H.placed.push({ id: p.id, x: Math.max(-SZ.hw, Math.min(SZ.hw, +p.x)), z: Math.max(-HR, Math.min(HR + SZ.d, +p.z)), r: ((Math.floor(p.r) || 0) % 4 + 4) % 4, l: (H.floor2 && p.l === 1 && !HC[p.id].garden) ? 1 : 0 });
      });
    }
    return H;
  }
  /* maison d'Articleland : lue en direct dans la memoire du navigateur (cle "yyMaison", si le lobby est sur le meme site),
     sinon recue via le lien Rejoindre (#yyh=...) et gardee dans "yyMpHome" */
  function homeFromMaison() {
    var o = null; try { o = JSON.parse(localStorage.getItem("yyMaison")); } catch (e) {}
    if (!o || typeof o !== "object") return null;
    var H = hsSan(o), owned = (o.owned && typeof o.owned === "object") ? o.owned : null, cnt = {};
    if (owned) H.placed = H.placed.filter(function (p) { cnt[p.id] = (cnt[p.id] || 0) + 1; return cnt[p.id] <= (owned[p.id] | 0); });
    return H;
  }
  function homeRefresh() {
    var d = homeFromMaison();
    if (d) { HOME.data = d; HOME.saved = true; HOME.src = "Articleland"; try { localStorage.setItem("yyMpHome", JSON.stringify(d)); } catch (e) {} }
    return HOME.data;
  }
  (function () {
    var raw = null, m, fromHash = false;
    try { m = /[#&]yyh=([^&]*)/.exec(location.hash || ""); if (m) { raw = decodeURIComponent(m[1]); fromHash = true; } } catch (e) {}
    if (raw == null) { try { raw = localStorage.getItem("yyMpHome"); } catch (e) {} }
    var o = null; try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    HOME.data = hsSan(o); HOME.saved = !!(o && typeof o === "object");
    if (fromHash && HOME.saved) { try { localStorage.setItem("yyMpHome", JSON.stringify(HOME.data)); } catch (e) {} }
    homeRefresh();
    if (/[#&](yyp|yyh)=/.test(location.hash || "")) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
  })();

  /* ---------- construction de la piece (3D) ---------- */
  function hsBuild(data) {
    var T = THREE, R = HR, WH = HWH, root = new T.Group(), matC = {}, texs = [], objs = [], colliders = [], anims = [];
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function mkTex(size, fn, rx, ry) {
      var c = document.createElement("canvas"); c.width = c.height = size; var g = c.getContext("2d"); fn(g, size);
      var t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestMipmapNearestFilter; t.anisotropy = 1; t.wrapS = t.wrapT = T.RepeatWrapping; if (rx) t.repeat.set(rx, ry || rx); texs.push(t); return t;   /* textures nettes, comme le lobby */
    }
    function spk(g, s, n, a, b) { for (var i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? a : b; g.fillRect(Math.floor(rnd() * s), Math.floor(rnd() * s), 1 + (rnd() < .3 ? 1 : 0), 1 + (rnd() < .2 ? 1 : 0)); } }
    function L(col) { var k = "L" + col; return matC[k] || (matC[k] = ps1(new T.MeshLambertMaterial({ color: col }))); }
    function G(col) { var k = "G" + col; return matC[k] || (matC[k] = ps1(new T.MeshBasicMaterial({ color: col }))); }
    function GL(col, op) { var k = "X" + col; return matC[k] || (matC[k] = ps1(new T.MeshLambertMaterial({ color: col, transparent: true, opacity: op || .45 }))); }
    var TX = {
      wood: mkTex(32, function (g, s) { g.fillStyle = "#9a6a3a"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 4) { g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, i, s, 1); } spk(g, s, 50, "#6a4527", "#c4965a"); }),
      dark: mkTex(32, function (g, s) { g.fillStyle = "#5a3a22"; g.fillRect(0, 0, s, s); for (var i = 0; i < s; i += 4) { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, i, s, 1); } spk(g, s, 40, "#3a2412", "#7a5230"); }),
      stone: mkTex(32, function (g, s) { g.fillStyle = "#8a8a94"; g.fillRect(0, 0, s, s); spk(g, s, 160, "#6a6a74", "#a8a8b2"); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 0, s, 1); g.fillRect(0, 16, s, 1); g.fillRect(0, 0, 1, 16); g.fillRect(16, 16, 1, 16); })
    };
    var WD = ps1(new T.MeshLambertMaterial({ map: TX.wood })), DK = ps1(new T.MeshLambertMaterial({ map: TX.dark })), ST = ps1(new T.MeshLambertMaterial({ map: TX.stone }));
    matC.WD = WD; matC.DK = DK; matC.ST = ST;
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

    function box(g, w, h, d, x, y, z, m) { var s = new T.Mesh(new T.BoxGeometry(w, h, d), m); s.position.set(x, y + h / 2, z); g.add(s); return s; }
    function cyl(g, rt, rb, h, x, y, z, m, seg) { var s = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 8), m); s.position.set(x, y + h / 2, z); g.add(s); return s; }
    function cylZ(g, r, dp, x, y, z, m) { var ge = new T.CylinderGeometry(r, r, dp, 14); ge.rotateX(Math.PI / 2); var s = new T.Mesh(ge, m); s.position.set(x, y, z); g.add(s); return s; }
    function sph(g, r, x, y, z, m) { var s = new T.Mesh(new T.SphereGeometry(r, 8, 6), m); s.position.set(x, y, z); g.add(s); return s; }
    function four(f) { f(-1, -1); f(1, -1); f(-1, 1); f(1, 1); }
    var B = {}, C = { red: L(0xb02a2a), red2: L(0x8a1c1c), pink: L(0xe87aa8), blue: L(0x2f5ea8), blue2: L(0x244a86), white: L(0xf4efe4), black: L(0x1c1c22), gray: L(0x5a5a64), gold: G(0xe8b830), goldL: L(0xe8b830), green: L(0x3a8a3a), terra: L(0xb4602f), yellow: L(0xf2d030), orange: L(0xf08a20), purple: L(0x7a3aa8), metal: L(0x9a9aa8), cream: L(0xe8dcb8), tan: L(0xc9a060), glow: G(0xffe9a8), glowO: G(0xff9a3a), glowP: G(0xff5ae0), screen: G(0x7fe8ff), brown: L(0x6a4527) };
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
    if (window.YYJardin) YYJardin.attach({ T: T, box: box, cyl: cyl, cylZ: cylZ, sph: sph, four: four, L: L, G: G, GL: GL, C: C, WD: WD, DK: DK, ST: ST, rnd: rnd, mkTex: mkTex, ps1: ps1 }, B);



    /* sol, murs, plafond */
    var fm = mkTex(64, floorT[data.floor], 5, 5), floorM = new T.Mesh(new T.PlaneGeometry(2 * R, 2 * R), ps1(new T.MeshLambertMaterial({ map: fm }))); floorM.rotation.x = -Math.PI / 2; root.add(floorM);
    var wallM = ps1(new T.MeshLambertMaterial({ map: wallTex(data.wall, HWALLS[data.wall]) }));
    [[0, -R, 0], [-R, 0, Math.PI / 2], [R, 0, -Math.PI / 2]].forEach(function (w) { var m = new T.Mesh(new T.PlaneGeometry(2 * R, WH), wallM); m.position.set(w[0], WH / 2, w[1]); m.rotation.y = w[2]; root.add(m); });
    function wallPiece(w, h, cx, cy) { var ge = new T.PlaneGeometry(w, h), uv = ge.attributes.uv; for (var q = 0; q < uv.count; q++) { uv.setX(q, uv.getX(q) * w / (2 * R)); uv.setY(q, uv.getY(q) * h / WH); } var m = new T.Mesh(ge, wallM); m.position.set(cx, cy, R); m.rotation.y = Math.PI; root.add(m); }
    wallPiece(R - 3.1, WH, (-R - 3.1) / 2, WH / 2); wallPiece(R + 1.9, WH, (R - 1.9) / 2, WH / 2); wallPiece(1.2, WH - 2.15, -2.5, 2.15 + (WH - 2.15) / 2);
    var ceil = new T.Mesh(new T.PlaneGeometry(2 * R, 2 * R), ps1(new T.MeshLambertMaterial({ map: mkTex(32, function (g, q) { g.fillStyle = "#bfae8a"; g.fillRect(0, 0, q, q); spk(g, q, 70, "#a8976f", "#d0c19c"); g.fillStyle = "rgba(90,60,30,.25)"; g.fillRect(0, 0, q, 1); g.fillRect(0, q / 2, q, 1); }, 5, 5) }))); ceil.rotation.x = Math.PI / 2; ceil.position.y = WH - .05; root.add(ceil);
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (b) { box(root, b[0] ? .3 : 2 * R, .1, b[0] ? 2 * R : .3, b[0] * (R - .15), WH - .1, b[1] * (R - .15), WD); });
    var gnd = new T.Mesh(new T.PlaneGeometry(80, 80), ps1(new T.MeshLambertMaterial({ map: mkTex(64, floorT.gazon, 30, 30) }))); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -.4; root.add(gnd);
    var winM = ps1(new T.MeshBasicMaterial({ color: 0xbfe8ff })), winDay = new T.Color(0xbfe8ff), winNight = new T.Color(0x20305a);
    function win(x, z, ry) { var g = new T.Group(); box(g, 1.6, 1.3, .04, 0, -.65, 0, winM); box(g, .06, 1.3, .06, 0, -.65, .02, WD); box(g, 1.6, .06, .06, 0, -.03, .02, WD); box(g, 1.7, .08, .08, 0, -.7, .03, WD); g.position.set(x, 1.9, z); g.rotation.y = ry; root.add(g); }
    win(2, -R + .03, 0); win(-R + .03, 1, Math.PI / 2); win(R - .03, -1.5, -Math.PI / 2);
    (function () { box(root, .1, 2.2, .3, -3.1, 0, R - .05, WD); box(root, .1, 2.2, .3, -1.9, 0, R - .05, WD); box(root, 1.3, .1, .3, -2.5, 2.15, R - .05, WD); })();
    box(root, 2 * R, .15, .1, 0, 0, -R + .06, WD); box(root, R - 3.1, .15, .1, (-R - 3.1) / 2, 0, R - .06, WD); box(root, R + 1.9, .15, .1, (R - 1.9) / 2, 0, R - .06, WD); box(root, .1, .15, 2 * R, -R + .06, 0, 0, WD); box(root, .1, .15, 2 * R, R - .06, 0, 0, WD);
    var shell = YYJardin.shell({ T: T, box: box, cyl: cyl, sph: sph, L: L, G: G, GL: GL, ps1: ps1, mkTex: mkTex, rnd: rnd, floorT: floorT, WD: WD, DK: DK, ST: ST }, root, { R: R, WH: WH, ext: data.ext | 0, floor2: !!data.floor2, stair: data.stair, night: night, wallM: wallM, lights: false });
    var SZ = shell.size, F2 = YYJardin.F2; if (data.floor2) ceil.visible = false; YYJardin.dezfight(root);

    /* meubles */
    function localOf(o, x, z) { var p = o.userData.p, dx = x - p.x, dz = z - p.z, c = Math.cos(-p.r * Math.PI / 2), s2 = Math.sin(-p.r * Math.PI / 2); return [dx * c + dz * s2, -dx * s2 + dz * c]; }
    function surface(x, z, ex, lv) { var y = 0; objs.forEach(function (o) { var d = o.userData.def; if (o === ex || d.wall || d.ceil || d.small || d.flat || !(d.top > 0) || (o.userData.p.l | 0) !== lv) return; var l = localOf(o, x, z); if (Math.abs(l[0]) <= d.w / 2 && Math.abs(l[1]) <= d.d / 2) y = Math.max(y, d.top); }); return y; }
    function layout(o) {
      var p = o.userData.p, d = o.userData.def, y = 0, lv = (!d.garden && data.floor2 && p.l === 1) ? 1 : 0, base = lv * F2; p.l = lv;
      if (d.wall) { if (Math.abs(p.x) > Math.abs(p.z)) { p.x = p.x < 0 ? -R + d.d / 2 + .05 : R - d.d / 2 - .05; p.r = p.x < 0 ? 1 : 3; p.z = Math.max(-R + .6, Math.min(R - .6, p.z)); } else { p.z = p.z < 0 ? -R + d.d / 2 + .05 : R - d.d / 2 - .05; p.r = p.z < 0 ? 0 : 2; p.x = Math.max(-R + .6, Math.min(R - .6, p.x)); } y = d.wy || 1.5; }
      else {
        var odd = p.r % 2, hw = (odd ? d.d : d.w) / 2 + .05, hd = (odd ? d.w : d.d) / 2 + .05, out = lv === 0 && (d.garden || (d.both && p.z > R));
        if (out) { p.x = Math.max(-SZ.hw + hw, Math.min(SZ.hw - hw, p.x)); p.z = Math.max(R + .3 + hd, Math.min(R + SZ.d - .2 - hd, p.z)); }
        else { p.x = Math.max(-R + hw, Math.min(R - hw, p.x)); p.z = Math.max(-R + hd, Math.min(R - hd, p.z)); if (lv === 1) shell.avoid(p, hw, hd); }
        p.x = Math.round(p.x * 4) / 4; p.z = Math.round(p.z * 4) / 4;
        if (d.ceil) y = WH; else if (d.flat) y = .01; else if (d.small) y = surface(p.x, p.z, o, lv);
      }
      o.position.set(p.x, y + base, p.z); o.rotation.y = p.r * Math.PI / 2;
    }
    var shadowM = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .3, depthWrite: false });
    data.placed.forEach(function (q) {
      var d = HC[q.id]; if (!d || !B[q.id]) return; var p = { id: q.id, x: q.x, z: q.z, r: q.r, l: q.l | 0 }, o = new T.Group(), g = new T.Group();
      try { B[q.id](g); YYJardin.dezfight(g); YYJardin.merge(g, T); } catch (e) { return; }
      o.add(g); o.userData = { p: p, def: d, inner: g };
      if (d.garden && !d.flat && !d.ramp && !d.plat && !d.small && !d.door) { var sd = new T.Mesh(new T.CircleGeometry(Math.max(d.w, d.d) * .7 + .12, 10), shadowM); sd.rotation.x = -Math.PI / 2; sd.position.y = .06; o.add(sd); }
      root.add(o); objs.push(o); layout(o);
    });
    objs.forEach(layout);
    objs.forEach(function (o) { var d = o.userData.def, a = o.userData.inner.userData.anim; if (a) anims.push(a); if (!(d.wall || d.ceil || d.small || d.flat || d.ramp)) colliders.push(o); });
    anims.push(function () { shell.updateDoor(); });
    function hsPlayGame(kind, o) {
      if (HS.game || HS.sit || HS.climb || !window.YYMiniGames) return;
      var p = o.userData.p, d = o.userData.def, sv = { x: camera.position.x, y: camera.position.y, z: camera.position.z, yaw: yaw, pitch: pitch };
      HS.game = window.YYMiniGames.open({
        T: T, scene: scene, kind: kind === "billard" ? "billard" : "pingpong",
        table: { x: HX + p.x, y: (p.l | 0) * F2 + Math.max(.5, d.top || .8), z: HZ + p.z, rotY: p.r * Math.PI / 2, w: d.w, d: d.d },
        center: [HX, HZ],
        onExit: function () { HS.game = null; camera.position.set(sv.x, sv.y, sv.z); yaw = sv.yaw; pitch = sv.pitch; }
      });
    }
    /* lumieres interieures : remplissage homogene, identique a la maison solo (les lampes ponctuelles faisaient des taches aleatoires sur un seul mur) */
    var fillL = new T.AmbientLight(0xffe6b8, 0); scene.add(fillL);
    var fillD = new T.AmbientLight(0xd8ecff, 0); scene.add(fillD);
    var lv0 = new T.Vector3();
    function lampsTick(t, cam, nf, dt, gy) {   /* identique a la maison solo : une grande source douce et homogene par piece, plus forte la nuit */
      var cands = []; objs.forEach(function (o) { var d = o.userData.def; if (d && d.lamp && o.visible) { o.getWorldPosition(lv0); if (Math.abs((o.userData.p.l | 0) * F2 - (gy || 0)) > 1.9) return;   /* meme etage que le joueur (cf. maison solo) */ cands.push([Math.hypot(lv0.x - cam.x, lv0.z - cam.z), o]); } });
      cands.sort(function (p1, p2) { return p1[0] - p2[0]; });
      var kf = Math.min(1, (dt || .016) * 3.5), lmp = cands[0], lampI = 0, lampC = 0xffe6b8;
      if (lmp) { var ld0 = lmp[1].userData.def.lamp, fall = 1 / (1 + lmp[0] * .07); lampI = ld0[1] * (.55 + (nf || 0) * .75) * fall * .22; lampC = ld0[0]; }
      fillL.color.set(lampC); fillL.intensity += (lampI - fillL.intensity) * kf;
      fillD.intensity += ((1 - (nf || 0)) * .12 - fillD.intensity) * kf;   /* la lumiere du jour entre par les fenetres */
      winM.color.copy(winNight).lerp(winDay, 1 - (nf || 0));
    }
    function groundAt(x, z, cy) {
      var best = shell.groundStatic(x, z, cy);
      objs.forEach(function (o) {
        var d = o.userData.def, p = o.userData.p; if (!(d.ramp || d.plat)) return;
        var l = localOf(o, x, z); if (Math.abs(l[0]) > d.w / 2 || Math.abs(l[1]) > d.d / 2) return;
        var b = (p.l | 0) * F2, y = d.plat ? b + d.plat : b + d.ramp * Math.max(0, Math.min(1, (d.d / 2 - l[1]) / d.d));
        if (y <= cy + .56 && y > best) best = y;
      });
      return best;
    }
    function pick(lx, lz, yw, gy) {
      var fx = -Math.sin(yw), fz = -Math.cos(yw), best = null, bd = 1.8;
      objs.forEach(function (o) {
        var d = o.userData.def, p = o.userData.p; if (!(d.seat || d.door || d.juke)) return; if (Math.abs((p.l | 0) * F2 - gy) > 1.6) return;
        var dx = p.x - lx, dz = p.z - lz, dist = Math.hypot(dx, dz) - (d.w > 1.5 ? .6 : 0); if (dist > bd) return; if (dist > .6 && (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1) < .25) return;
        bd = dist; best = { o: o, d: d, l: d.door ? (o.userData.inner.userData.open ? "Fermer la porte" : "Ouvrir la porte") : d.juke ? "Utiliser le jukebox" : "S'asseoir" };
      });
      var jd = 9;
      objs.forEach(function (o) {
        var p = o.userData.p, id = p && p.id; if (id !== "billard" && id !== "pingpong") return;
        if (Math.abs((p.l | 0) * F2 - gy) > 1.6) return;
        var dx = p.x - lx, dz = p.z - lz, dist = Math.hypot(dx, dz); if (dist > 2.7 || dist > jd) return;
        if (dist > 1 && (dx * fx + dz * fz) / (dist || 1) < .2) return;
        jd = dist; bd = -1; best = { o: o, d: o.userData.def, jeu: id, l: id === "billard" ? "Jouer au billard" : "Jouer au ping-pong" };
      });
      var dxd = -2.5 - lx, dzd = R - lz; if (!best && Math.abs(gy) < 1 && Math.hypot(dxd, dzd) < 1.8 && Math.hypot(dxd, dzd) < bd) best = { front: true, l: shell.door.open ? "Fermer la porte" : "Ouvrir la porte" };
      var ld = shell.ladder; if (ld && !HS.climb) { if (gy < 1 && Math.hypot(lx - ld.bx, lz - ld.bz) < 1.3) best = { ladder: true, up: true, l: "Monter à l'échelle" }; else if (gy > F2 - .7 && Math.hypot(lx - ld.tx, lz - ld.tz) < 1.3) best = { ladder: true, up: false, l: "Descendre l'échelle" }; }
      if (!best) return null;
      if (best.ladder) { best.x = lx; best.z = lz; best.f = function () { hsClimbStart(best.up, lx, lz, gy); }; return best; }
      if (best.front) { best.f = function () { shell.door.toggle(); }; best.x = -2.5; best.z = R; }
      else { best.x = best.o.userData.p.x; best.z = best.o.userData.p.z; if (best.jeu) best.f = function () { hsPlayGame(best.jeu, best.o); }; else if (best.d.door) best.f = function () { var g = best.o.userData.inner; g.userData.open = !g.userData.open; }; else if (best.d.juke) best.f = function () { if (window.YYJukebox) YYJukebox.open(); }; else best.f = function () { hsSitDown(best.o, lx, lz); }; }
      return best;
    }
    root.position.set(HX, 0, HZ);
    return {
      group: root, colliders: colliders, shell: shell, okp: shell.okp, ground: groundAt, pick: pick, localOf: localOf,
      anim: function (t) { anims.forEach(function (a) { a(t); }); }, lamps: lampsTick,
      hit: function (lx, lz, rad, gy) {   /* coordonnees locales a la piece */
        gy = gy || 0;
        for (var i = 0; i < colliders.length; i++) {
          var o = colliders[i], p = o.userData.p, d = o.userData.def, b = (p.l | 0) * F2;
          if (Math.abs(b - gy) > 1.6) continue; if (d.door && o.userData.inner.userData.open) continue; if (d.plat && b + d.plat <= gy + .56) continue;
          var l = localOf(o, lx, lz);
          if (Math.abs(l[0]) < d.w / 2 + rad && Math.abs(l[1]) < d.d / 2 + rad) return true;
        }
        return false;
      },
      dispose: function () {
        scene.remove(fillL); scene.remove(fillD); scene.remove(root);
        root.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
        Object.keys(matC).forEach(function (k) { try { matC[k].dispose(); } catch (e) {} });
        texs.forEach(function (t) { try { t.dispose(); } catch (e) {} });
      }
    };
  }

  /* ---------- session, invitations, deplacements ---------- */
  var hsBan = document.createElement("div"); hsBan.id = "hsBan";
  hsBan.style.cssText = "position:fixed;left:50%;top:74px;transform:translateX(-50%);background:#181025ee;color:#fff;border:2px solid #4aff9a;padding:8px 12px;z-index:9;display:none;font:14px monospace;text-align:center;max-width:92vw";
  document.body.appendChild(hsBan);
  var hsBanT = 0;
  function hsHideBan() { hsBan.style.display = "none"; clearTimeout(hsBanT); }
  function hsShowBan(ses) {
    if (!ses || HS.active || CR.active) return;
    hsBan.innerHTML = ""; var s = document.createElement("span"); s.textContent = nA("🏠 " + ses.n + " vous invite dans sa maison "); hsBan.appendChild(s);
    var b1 = document.createElement("button"), b2 = document.createElement("button");
    [b1, b2].forEach(function (b) { b.style.cssText = "font:inherit;margin:0 3px;padding:3px 8px;cursor:pointer;background:#ffd24a;border:2px solid #2a1a3a"; });
    b1.textContent = "Rejoindre"; b1.onclick = function () { hsHideBan(); if (HS.ses && !HS.active && !CR.active) hsEnter(HS.ses); };
    b2.textContent = "×"; b2.title = "Ignorer"; b2.onclick = hsHideBan;
    hsBan.appendChild(b1); hsBan.appendChild(b2); hsBan.style.display = "block"; sfx.chat();
    clearTimeout(hsBanT); hsBanT = setTimeout(hsHideBan, 60000);
  }
  function hsAll(d, except) { Object.keys(MP.conns).forEach(function (k) { if (k !== except) mpSafeSend(MP.conns[k].c, d); }); }
  /* hote : ouverture / fermeture d'une session */
  function hsHostOpen(owner, name, house) {
    if (HSS && HSS.o !== owner) { var e = MP.conns[owner]; if (e) mpSafeSend(e.c, { t: "hsinv", o: HSS.o, n: HSS.n, h: HSS.h }); return; }
    HSS = { o: owner, n: String(name || "?").replace(/[\u0000-\u001f<>]/g, "").slice(0, 20), h: hsSan(house) };
    HS.ses = HSS; hsAll({ t: "hsinv", o: HSS.o, n: HSS.n, h: HSS.h }, owner);
    if (owner !== HOST_ID) hsShowBan(HSS);
  }
  function hsHostClose(owner) {
    if (!HSS || HSS.o !== owner) return;
    HSS = null; HS.ses = null; hsHideBan();
    if (HS.active && HS.owner !== HOST_ID) hsExit("La maison a fermé : son propriétaire est parti");
  }
  function hsHostCheck() {   /* appele toutes les 100 ms par l'hote */
    if (HSS && HSS.o !== HOST_ID && !MP.conns[HSS.o]) hsHostClose(HSS.o);
    if (!HSS && HS.ses && !HS.active) { HS.ses = null; hsHideBan(); }
    if (!HSS && HS.active && performance.now() - HS.t0 > 2500) hsExit("La maison a fermé");
  }
  /* client : reception */
  function hsRecvInv(d) {
    if (!d || typeof d.o !== "string") return;
    var ses = { o: d.o, n: String(d.n || "?").replace(/[\u0000-\u001f<>]/g, "").slice(0, 20), h: hsSan(d.h) };
    if (HS.active && HS.owner === crId() && d.o !== crId()) { HS.ses = ses; hsExit("Une autre maison était déjà ouverte"); hsShowBan(ses); return; }
    HS.ses = ses; if (!HS.active) hsShowBan(ses);
  }
  function hsRecvState(owner) {   /* champ hs des paquets 'st' envoyes par l'hote */
    if (owner) { if (HS.active && owner !== HS.owner && performance.now() - HS.t0 > 2500) hsExit("La maison a fermé"); return; }
    if (HS.ses && !HS.active) { HS.ses = null; hsHideBan(); }
    if (HS.active && performance.now() - HS.t0 > 2500) hsExit("La maison a fermé : son propriétaire est parti");
  }

  /* entrer / sortir */
  function hsEnter(ses) {
    if (HS.active || CR.active || !ses) return;
    hideDlg(); hsHideBan(); sfx.portal();
    var p = camera.position; HS.ret = { x: p.x, z: p.z, yaw: yaw };
    try { HS.room = hsBuild(ses.h); } catch (e) { try { console.error("maison", e); } catch (x) {} rtx("Impossible de construire la maison"); return; }
    scene.add(HS.room.group);
    HS.active = true; HS.owner = ses.o; HS.ses = ses; HS.t0 = performance.now(); HS.near = null; HS.gy = 0; HS.sit = null; HS.climb = null; houseZoom = 1; resize();
    HS.god = { on: godOn, fly: godFly, clip: godClip, high: godHigh, spd: godSpd }; godOn = godFly = godClip = godHigh = false; godSpd = 1; $("godtag").style.display = "none";
    var sx = HX - 2.5, sz = HZ + HR - 1.3, found = false;
    for (var dz = 0; dz < 6 && !found; dz += .5) for (var dx = 0; dx < 6 && !found; dx += .5) [[1, 1], [-1, 1], [1, -1]].forEach(function (sg) { var tx = -2.5 + dx * sg[0], tz = HR - 1.3 - dz * sg[1]; if (!found && Math.abs(tx) < HR - .6 && Math.abs(tz) < HR - .6 && !HS.room.hit(tx, tz, .4)) { found = true; sx = HX + tx; sz = HZ + tz; } });
    if (ses.o !== crId()) { var jx = sx - HX + (Math.random() - .5) * 1.4, jz = sz - HZ + (Math.random() - .5) * 1.4; if (Math.abs(jx) < HR - .6 && Math.abs(jz) < HR - .6 && !HS.room.hit(jx, jz, .4)) { sx = HX + jx; sz = HZ + jz; } }
    p.set(sx, 1.7, sz); jy = vy = hvx = hvz = 0; gfloor = 0; yaw = 0; pitch = .05; for (var k in keys) keys[k] = false; joy.x = joy.y = 0;
    $("zlab").textContent = nA("MAISON DE " + ses.n.toUpperCase());
    rtx("Bienvenue chez " + ses.n);
    HS.spot = { x: HX - 2.5, z: HZ + HR - .6, r: 1.0, l: "Sortir de la maison", f: function () { hsExit(); } };
  }
  function hsExit(msg) {
    if (!HS.active) return;
    var wasOwner = HS.owner === crId();
    if (HS.game) { try { HS.game.close(); } catch (e) {} HS.game = null; }
    HS.active = false; HS.near = null; HS.sit = null; HS.climb = null; HS.gy = 0; houseZoom = 0; resize();
    if (HS.room) { HS.room.dispose(); HS.room = null; }
    if (HS.god) { godOn = HS.god.on; godFly = HS.god.fly; godClip = HS.god.clip; godHigh = HS.god.high; godSpd = HS.god.spd; $("godtag").style.display = godOn ? "block" : "none"; HS.god = null; }
    var a = (22.5 + 4 * 45) * PI / 180, p = camera.position;
    p.set(Math.sin(a) * 14, 1.7, Math.cos(a) * 14); yaw = a; jy = vy = hvx = hvz = 0; gfloor = 0; pitch = .1; unstick();
    for (var k in keys) keys[k] = false; joy.x = joy.y = 0; $("prompt").style.display = "none";
    $("zlab").textContent = "LOBBY MINIJEUX · L'ARÈNE DE GERTRUDE";
    if (wasOwner) { HS.ses = null; if (MP.role === "host") { HSS = null; } else if (MP.role === "client") mpSafeSend(MP.hostConn, { t: "hsend" }); }
    hsHideBan(); sfx.portal(); if (msg) rtx(msg);
  }
  function hsOpenOwn() {
    hideDlg(); homeRefresh();
    if (MP.on && MP.role === "solo") rtx("Connexion multijoueur en cours : seul(e) pour l'instant");
    var ses = { o: crId(), n: MP.name, h: HOME.data };
    if (MP.role === "host") { hsHostOpen(HOST_ID, MP.name, HOME.data); ses = HSS || ses; }
    else if (MP.role === "client") mpSafeSend(MP.hostConn, { t: "hsreq", h: HOME.data });
    hsEnter(ses);
    var n = Object.keys(MP.others).length; if (n) setTimeout(function () { rtx(n + " joueur" + (n > 1 ? "s" : "") + " invité" + (n > 1 ? "s" : "") + " dans votre maison"); }, 1500);
  }
  function chassePortal() {
    if (CR.active || HS.active) return;
    showDlg("Portail IV — La chasse aux aracnus", "Un minijeu de 30 secondes : des aracnus pixelanus sortent de leurs terriers, touche-les avant qu'ils rentrent ! Les dorés valent 5 points, les tartines à tête humaine font perdre 3 points. Ton score est annoncé dans le chat du lobby.", [{ l: "Jouer", f: function () { hideDlg(); if (window.__chasseAracnus) window.__chasseAracnus(); } }, { l: "Retour", f: hideDlg }]);
  }
  function towerPortal() {
    if (CR.active || HS.active) return;
    showDlg("Portail VII — La Tour des yoleyole", "Grimpe la tour, esquive les obstacles et pousse tes adversaires. Tous ceux qui sont dans la tour se voient.", [{ l: "Entrer dans la tour", f: function () { hideDlg(); sfx.portal(); try { sessionStorage.setItem("yyTourId", JSON.stringify({ n: MP.name, c: MP.col })); } catch (e) {} setTimeout(function () { location.href = "../tour/index.html?mp=1"; }, 300); } }, { l: "Retour", f: hideDlg }]);
  }
  function world3dPortal() {
    if (CR.active || HS.active) return;
    showDlg("Portail III — Monde 3D", "Le grand monde 3D : la forêt, la ville d'Articleland, le port de Gertrude, l'île des Yoleyole, le hub d'Armalde et le Musée suprême. Tu y retrouves les autres joueurs connectés, tu peux y ouvrir ta maison et rendre visite à celle des autres.", [{ l: "Entrer dans le monde 3D", f: function () { hideDlg(); sfx.portal(); setTimeout(function () { location.href = "../3d/index.html?mp=1"; }, 300); } }, { l: "Retour", f: hideDlg }]);
  }
  function housePortal() {
    if (CR.active || HS.active) return;
    var ses = HS.ses, me = crId();
    if (ses && ses.o !== me) { showDlg("Portail V — Maison de " + ses.n, ses.n + " a ouvert sa maison. Voulez-vous y entrer ?", [{ l: "Entrer", f: function () { hideDlg(); hsEnter(ses); } }, { l: "Retour", f: hideDlg }]); return; }
    homeRefresh(); var n = HOME.data.placed.length, others = Object.keys(MP.others).length;
    showDlg("Portail V — Ma maison", "Ouvre ta maison (celle d'Articleland, enregistrée dans ce navigateur) et invite " + (others ? "les " + others + " autre" + (others > 1 ? "s" : "") + " joueur" + (others > 1 ? "s" : "") + " du lobby" : "les joueurs du lobby") + ". Premier arrivé : c'est ta maison qui est visitée.\n" + (HOME.saved ? (n ? n + " meuble" + (n > 1 ? "s" : "") + " à montrer." : "Ta maison est encore vide.") : "Aucune maison enregistrée : va dans Articleland > Maison, puis clique sur « Rejoindre » ; en attendant, tu invites dans une pièce vide."), [{ l: "Inviter le lobby", f: hsOpenOwn }, { l: "Retour", f: hideDlg }]);
  }
  function hsSitDown(o, lx, lz) {
    var p = o.userData.p, d = o.userData.def, c0 = Math.cos(-p.r * PI / 2), s0 = Math.sin(-p.r * PI / 2), dx = lx - p.x, dz = lz - p.z, ll = dx * c0 + dz * s0, a2 = p.r * PI / 2;
    ll = Math.max(-d.w / 2 + .3, Math.min(d.w / 2 - .3, d.w > 1.2 ? ll : 0));
    camera.position.x = HX + p.x + ll * Math.cos(a2); camera.position.z = HZ + p.z - ll * Math.sin(a2); yaw = a2 + PI; pitch = -.05; jy = vy = 0;
    HS.sit = { o: o, y: (p.l | 0) * YYJardin.F2 + (d.seat || .45) };
  }
  function hsStand() {
    if (!HS.sit || !HS.room) return; var p = HS.sit.o.userData.p, d = HS.sit.o.userData.def, a2 = p.r * PI / 2, off = d.d / 2 + .55, tx = p.x + Math.sin(a2) * off, tz = p.z + Math.cos(a2) * off;
    if (HS.room.okp(tx, tz, .3) && !HS.room.hit(tx, tz, .3, HS.gy || 0)) { camera.position.x = HX + tx; camera.position.z = HZ + tz; } HS.sit = null;
  }
  function hsClimbStart(up, lx, lz, gy) {
    var ld = HS.room.shell.ladder; if (!ld) return; HS.sit = null;
    HS.climb = { t: 0, from: gy, to: up ? YYJardin.F2 : 0, x0: lx, z0: lz, x1: up ? ld.bx : ld.tx, z1: up ? ld.bz : ld.tz, xe: up ? ld.tx : ld.bx, ze: up ? ld.tz : ld.bz, yaw: Math.atan2(ld.iw[0], ld.iw[1]) };
  }
  function hsFrame(dt) {
    if (HS.game) {
      var gc = HS.game.tick(dt);
      if (gc) { camera.position.set(gc.x, gc.y, gc.z); yaw = gc.yaw; pitch = gc.pitch; }
      try { HS.room.anim(clock); HS.room.lamps(clock, camera.position, night ? 1 : 0, dt, HS.gy || 0); } catch (e) {}
      HS.near = null; near = null; $("prompt").style.display = "none";
      return;
    }
    var p = camera.position, R = HR, rad = .35, mx = joy.x, mz = joy.y, room = HS.room;
    if (keys.z || keys.w || keys.arrowup) mz--; if (keys.s || keys.arrowdown) mz++; if (keys.q || keys.a || keys.arrowleft) mx--; if (keys.d || keys.arrowright) mx++;
    if (dlgOn || godMenu || HS.climb) { mx = 0; mz = 0; }
    if (HS.sit && (mx || mz)) hsStand();
    var len = Math.max(1, Math.hypot(mx, mz)), sp = (keys.shift ? 6 : 3.6) * dt, c = Math.cos(yaw), s = Math.sin(yaw), gy = HS.gy || 0;
    if (!HS.sit) {
      var nx = p.x + (mx * c + mz * s) / len * sp, nz = p.z + (-mx * s + mz * c) / len * sp;
      var stuck = room.hit(p.x - HX, p.z - HZ, rad, gy), bNow = room.shell.blocked(p.x - HX, p.z - HZ, gy);   /* deja coince dans un meuble : on laisse sortir */
      var ok = function (x, z) { var lx = x - HX, lz = z - HZ; if (!room.okp(lx, lz, rad) || (!bNow && room.shell.blocked(lx, lz, gy))) return false; if (room.ground(lx, lz, gy) - gy > .56) return false; return stuck || !room.hit(lx, lz, rad, gy); };
      if (ok(nx, nz)) { p.x = nx; p.z = nz; } else if (ok(nx, p.z)) p.x = nx; else if (ok(p.x, nz)) p.z = nz;
    }
    if (!dlgOn && (mx || mz) && jy <= .001) { walkT += dt * 8; stepT += dt * 8; if (stepT > PI) { stepT = 0; step(); } }
    if (HS.climb) {
      var cl = HS.climb; cl.t += dt; var kk = Math.min(1, cl.t / 1.5), k1 = Math.min(1, kk * 3);
      p.x = HX + cl.x0 + (cl.x1 - cl.x0) * k1; p.z = HZ + cl.z0 + (cl.z1 - cl.z0) * k1; gy = cl.from + (cl.to - cl.from) * Math.max(0, Math.min(1, (kk - .2) / .8));
      yaw += Math.atan2(Math.sin(cl.yaw - yaw), Math.cos(cl.yaw - yaw)) * Math.min(1, dt * 6);
      if (kk >= 1) { p.x = HX + cl.xe; p.z = HZ + cl.ze; gy = cl.to; HS.climb = null; }
    }
    var lx1 = p.x - HX, lz1 = p.z - HZ, tg = HS.climb ? gy : HS.sit ? HS.sit.y : room.ground(lx1, lz1, gy);
    gy += (tg - gy) * Math.min(1, dt * (tg > gy ? 12 : 8)); if (Math.abs(tg - gy) < .002) gy = tg; HS.gy = gy;
    if (HS.sit) { jy = vy = 0; } else {
      vy -= 18 * dt; jy += vy * dt; if (jy <= 0) { if (vy < -4) sfx.land(Math.min(1.5, -vy / 9)); jy = 0; vy = 0; }
      var inH = Math.abs(lx1) < R && Math.abs(lz1) < R, ceilY = (gy > 1 ? YYJardin.F2 + HWH : HWH) - .3; if (inH && gy + jy + 1.7 > ceilY) { jy = ceilY - 1.7 - gy; vy = Math.min(vy, 0); }
    }
    p.y = HS.sit ? gy + .8 : gy + 1.7 + jy; room.anim(clock); try { room.lamps(clock, p, night ? 1 : 0, dt, HS.gy || 0); } catch (e) {}
    var cand = HS.sit ? { x: lx1, z: lz1, l: "Se lever", f: hsStand } : room.pick(lx1, lz1, yaw, gy), near1 = cand ? { x: HX + cand.x, z: HZ + cand.z, r: 99, l: cand.l, f: cand.f } : null;
    var sp2 = HS.spot, d = Math.hypot(sp2.x - p.x, sp2.z - p.z); HS.near = (!HS.sit && d < sp2.r) ? sp2 : near1; near = HS.near;
    $("prompt").style.display = (HS.near && !dlgOn) ? "block" : "none"; if (HS.near) $("prompt").textContent = (coarse ? "Touchez E : " : "[E] ") + nA(HS.near.l);
  }

  /* Dalles friables : annonce -> teleportation -> acquittements -> decompte -> manche. */
  var BR=null;var CR={active:false,phase:'',rid:'',ids:[],ready:{},out:{},tiles:[],group:null,auth:false,elapsed:0};
  var crHUD=document.createElement('div');crHUD.style.cssText='position:fixed;bottom:14px;left:50%;transform:translateX(-50%);background:#181025ee;color:white;border:2px solid #ffd24a;padding:12px;z-index:9;text-align:center;display:none';document.body.appendChild(crHUD);
  var crPopup=document.createElement('div');crPopup.style.cssText='position:fixed;inset:0;background:#100820cc;z-index:20;display:none;align-items:center;justify-content:center;pointer-events:none';
  var crBox=document.createElement('div');crBox.style.cssText='max-width:520px;margin:20px;padding:28px;background:#291c3f;border:3px solid #ffd24a;text-align:center;color:white;font:18px monospace;line-height:1.6';crPopup.appendChild(crBox);document.body.appendChild(crPopup);
  function crId(){return MP.role==='client'?MP.me:HOST_ID;}
  function crSend(d){if(MP.role==='host')Object.keys(MP.conns).forEach(function(id){mpSafeSend(MP.conns[id].c,d);});}
  function crPacket(){return {t:'crstate',kind:CR.kind,du:CR.du,rid:CR.rid,phase:CR.phase,ids:CR.ids,ready:Object.keys(CR.ready),out:Object.keys(CR.out),remaining:Math.max(0,CR.deadline-performance.now()),elapsed:CR.elapsed,br:CR.kind==='br'&&BR?BR.packet():undefined,lv:CR.tiles.map(function(t){return Math.round(t.life*1000);})};}
  function crClear(){if(!CR.group)return;scene.remove(CR.group);var gs=new Set(),ms=new Set();CR.group.traverse(function(o){if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);});gs.forEach(function(g){g.dispose();});ms.forEach(function(m){m.dispose();});CR.group=null;CR.tiles=[];}
  function crBegin(d,auth){
    if(HS.active)hsExit();
    if(CR.active)crReturn();
    hideDlg();godMenu=false;$('god').style.display='none';
    CR.saved={on:godOn,fly:godFly,clip:godClip,high:godHigh,spd:godSpd};godOn=godFly=godClip=godHigh=false;godSpd=1;$('godtag').style.display='none';
    CR.kind=d.kind==='duel'?'duel':d.kind==='br'&&BR?'br':'tiles';CR.du=d.du||null;CR.duLocal=0;
    CR._ph='';CR.active=true;CR.resultShown=false;CR.auth=auth;CR.rid=d.rid;CR.ids=d.ids.slice();CR.ready={};CR.out={};CR.phase='announce';CR.elapsed=0;CR.last=performance.now();CR.deadline=performance.now()+4000;
    cutscene=null;near=null;for(var k in keys)keys[k]=false;joy.x=joy.y=0;$('prompt').style.display='none';
    crPopup.style.display='flex';crBox.textContent='Un minijeu est lancé ! Les dalles friables : reste le dernier sur la plateforme. Téléportation automatique dans quelques secondes…';crHUD.style.display='block';
    if(CR.kind==='br')crBox.textContent='Un battle royale est lancé ! Largage sur une île flottante : ramasse des armes, reste dans la zone, sois le dernier debout. Téléportation automatique…';
    if(CR.kind==='duel'){crBox.textContent='Un duel à l’épée est lancé ! Deux combattants dans l’arène, les autres en tribune. Téléportation automatique…';if(auth)CR.du={pair:CR.ids.slice(0,2),queue:CR.ids.slice(2),hp:{},round:1,until:0,hits:{},cd:{},sw:{},blk:{}};if(auth)CR.du.pair.forEach(function(id){CR.du.hp[id]=100;});}
  }
  function crLaunch(kind){
    kind=kind==='duel'?'duel':kind==='br'?'br':'tiles';
    if(CR.active)return;
    if(kind==='br'&&!BR){rtx('Battle royale indisponible');return;}
    if(MP.role==='client'){mpSafeSend(MP.hostConn,{t:'crrequest',kind:kind});rtx('Demande envoyée à l’hôte');return;}
    if(MP.on&&MP.role!=='host'){rtx('Connexion multijoueur en cours…');return;}
    if(kind==='duel'&&Object.keys(MP.conns).length<1){rtx('Le duel nécessite au moins deux joueurs connectés');return;}
    var d={t:'crstate',kind:kind,rid:Date.now().toString(36),ids:[crId()].concat(Object.keys(MP.conns)),phase:'announce'};crBegin(d,true);crSend(crPacket());
  }
  function crumblePortal(){showDlg('Portail I — Dalles friables','Le lancement avertit les joueurs du hub, puis les téléporte avant le compte à rebours. Une plaque tient 4,5 secondes sous les pieds.',[{l:'Lancer pour tous',f:function(){hideDlg();crLaunch();}},{l:'Retour',f:hideDlg}]);}
  function crTeleport(){
    sfx.portal();
    if(CR.kind==='duel'){duTeleport();return;}
    if(CR.kind==='br'){crClear();BR.teleport();return;}
    crClear();CR.group=new THREE.Group();scene.add(CR.group);var geo=new THREE.BoxGeometry(2.94,.55,2.94);
    for(var z=-5;z<=5;z++)for(var x=-5;x<=5;x++){var m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0x39d45c}));m.position.set(400+x*3,29.725,z*3);CR.group.add(m);CR.tiles.push({x:400+x*3,z:z*3,life:1,mesh:m});}
    var i=CR.ids.indexOf(crId());CR.spectator=i<0;i=Math.max(0,i);camera.position.set(400+(i%5-2)*6,31.7,(Math.floor(i/5)-1)*6);jy=30;vy=hvx=hvz=0;gfloor=30;yaw=0;pitch=.35;
    CR.phase='loading';crBox.textContent='Téléportation effectuée ! En attente de l’arrivée des autres joueurs…';
    if(CR.auth)CR.ready[crId()]=true;else mpSafeSend(MP.hostConn,{t:'crready',rid:CR.rid});
  }
  function crAt(x,z){var cx=Math.round((x-400)/3),cz=Math.round(z/3);if(cx<-5||cx>5||cz<-5||cz>5)return null;var t=CR.tiles[(cz+5)*11+cx+5];return t&&t.life>0?t:null;}
  function crPlayers(){var a=[{id:crId(),x:camera.position.x,z:camera.position.z,y:jy}];Object.keys(MP.others).forEach(function(id){var o=MP.others[id];a.push({id:id,x:o.tx,z:o.tz,y:o.ty});});return a.filter(function(p){return CR.ids.indexOf(p.id)>=0;});}
  function crFinish(w){CR.phase='over';crEndSnd(w);crPopup.style.display='none';hideDlg();showDlg(w===crId()?'Victoire !':'Manche terminée',(CR.kind==='duel'?'Champion du tournoi : ':'Dernier survivant : ')+(w?(w===crId()?MP.name:(MP.others[w]?MP.others[w].name:'un joueur')):'aucun')+'\nDurée : '+Math.floor(CR.elapsed)+' s.',[{l:'Retour au lobby',f:crReturn}]);}
  function crReturn(){if(BR)BR.cleanup();duCleanup();duButton.style.display='none';duSword.visible=false;hideDlg();CR.active=false;CR.phase='';crClear();crPopup.style.display='none';crHUD.style.display='none';if(CR.saved){godOn=CR.saved.on;godFly=CR.saved.fly;godClip=CR.saved.clip;godHigh=CR.saved.high;godSpd=CR.saved.spd;$('godtag').style.display=godOn?'block':'none';}camera.position.set(0,1.7,22);jy=vy=hvx=hvz=0;gfloor=0;pitch=.2;yaw=0;for(var k in keys)keys[k]=false;joy.x=joy.y=0;}
  function crReceive(d){
    if(!d||!Array.isArray(d.ids))return;
    if(d.rid!==CR.rid){if(d.phase!=='announce')return;crBegin(d,false);}
    if(!CR.active)return;CR.last=performance.now();CR.ids=d.ids;CR.elapsed=d.elapsed||0;CR.ready={};(d.ready||[]).forEach(function(id){CR.ready[id]=true;});var wasOut=CR.out[crId()];CR.out={};if(wasOut)CR.out[crId()]=true;(d.out||[]).forEach(function(id){CR.out[id]=true;});
    if(CR.kind==='duel'&&d.du)CR.du=d.du;
    if(d.phase!=='announce'&&!CR.group)crTeleport();
    if(CR.kind==='br'&&BR&&d.br)BR.receive(d.br);
    if(CR.kind==='duel'&&CR.group&&CR.duLocal!==CR.du.round)duPlace();
    CR.phase=d.phase;CR.deadline=performance.now()+(d.remaining||0);
    if(d.lv&&CR.tiles.length===d.lv.length)CR.tiles.forEach(function(t,i){t.life=Math.min(t.life,d.lv[i]/1000);});
    if(CR.phase==='over'&&!CR.resultShown){CR.resultShown=true;crFinish(d.winner);}
  }
  var crNet=setInterval(function(){
    if(!CR.active)return;
    if(!CR.auth){if(MP.role!=='client'||performance.now()-CR.last>12000){crReturn();rtx('Hôte déconnecté : retour au lobby');}else if(CR.phase==='loading')mpSafeSend(MP.hostConn,{t:'crready',rid:CR.rid});return;}
    if(MP.on&&MP.role!=='host'){crReturn();return;}
    var now=performance.now();
    if(CR.kind==='duel'&&CR.phase==='play')duHostTick();
    if(CR.kind==='br'&&BR&&CR.phase==='play')BR.hostTick();
    CR.ids=CR.ids.filter(function(id){return id===crId()||!!MP.conns[id];});
    if(CR.phase==='announce'&&now>=CR.deadline){crTeleport();CR.deadline=now+15000;}
    if(CR.phase==='loading'){
      if(now>=CR.deadline){crSend({t:'crcancel',rid:CR.rid});crReturn();rtx('Manche annulée : un joueur ne répond pas');return;}
      if(CR.ids.every(function(id){return !!CR.ready[id];})){CR.phase='countdown';CR.deadline=now+5000;}
    }
    if(CR.phase==='countdown'&&now>=CR.deadline){CR.phase='play';CR.elapsed=0;}
    var d=crPacket();if(CR.phase==='over')d.winner=CR.winner;crSend(d);
  },100);
  function crFrame(dt){
    if(CR.kind==='duel'){duFrame(dt);return;}
    if(CR.kind==='br'&&BR){BR.frame(dt);return;}
    crHUD.textContent=CR.phase==='announce'?'Une manche va commencer':CR.phase==='loading'?'Arrivées : '+Object.keys(CR.ready).length+'/'+CR.ids.length:CR.phase==='countdown'?'Départ dans '+Math.max(1,Math.ceil((CR.deadline-performance.now())/1000)):'';
    if(CR.phase==='countdown'){crBox.textContent='Tout le monde est arrivé ! Départ dans '+Math.max(1,Math.ceil((CR.deadline-performance.now())/1000));return;}
    if(CR.phase!=='play')return;crPopup.style.display='none';CR.elapsed+=dt;
    var p=camera.position,dead=CR.out[crId()]||CR.spectator,mx=joy.x,mz=joy.y;
    if(keys.z||keys.w||keys.arrowup)mz--;if(keys.s||keys.arrowdown)mz++;if(keys.q||keys.a||keys.arrowleft)mx--;if(keys.d||keys.arrowright)mx++;
    if(dlgOn||dead){mx=0;mz=0;}var len=Math.max(1,Math.hypot(mx,mz)),speed=keys.shift?8:5.5,c=Math.cos(yaw),sn=Math.sin(yaw);
    p.x+=(mx*c+mz*sn)/len*speed*dt;p.z+=(-mx*sn+mz*c)/len*speed*dt;
    if(CR.auth){var occupied=new Set();crPlayers().forEach(function(pl){if(CR.out[pl.id]||Math.abs(pl.y-30)>.12)return;var t=crAt(pl.x,pl.z);if(t)occupied.add(t);});occupied.forEach(function(t){t.life=Math.max(0,t.life-dt/4.5);});}
    var prev=jy;vy-=18*dt;jy+=vy*dt;var tile=crAt(p.x,p.z);gfloor=tile?30:-100;if(tile&&prev>=30&&jy<=30){jy=30;vy=0;}p.y=jy+1.7;
    if(jy<20){if(!CR.out[crId()])sfx.fall();CR.out[crId()]=true;if(!CR.auth)mpSafeSend(MP.hostConn,{t:'crfallen',rid:CR.rid});}
    if(dead){p.set(400,57,22);jy=55;vy=0;}
    CR.tiles.forEach(function(t){if(t.mesh.visible&&t.life<=0)crCrack(t);t.mesh.visible=t.life>0;t.mesh.material.color.setHSL(t.life*.33,.8,.48);});
    if(CR.auth){crPlayers().forEach(function(pl){if(pl.y<20)CR.out[pl.id]=true;});}
    var alive=CR.ids.filter(function(id){return !CR.out[id];});crHUD.textContent=(dead?'Spectateur · ':'')+'Survivants : '+alive.length+'/'+CR.ids.length+' · '+Math.floor(CR.elapsed)+' s';
    if(CR.auth&&((CR.ids.length>1&&alive.length<=1)||(CR.ids.length===1&&alive.length===0))){CR.winner=alive.length?alive[0]:null;crFinish(CR.winner);var d=crPacket();d.winner=CR.winner;crSend(d);}
  }


  /* Portail II : tournoi de duels. Dégâts, parades et rotations décidés uniquement par l'hôte. */
  var DU_DMG = 25, DU_BLK = 6, DU_CD = 650, DU_SW = .32;
  (function () {
    var s = document.createElement('style');
    s.textContent = '\
#duHud{position:fixed;top:10px;left:50%;transform:translateX(-50%);width:min(720px,94vw);display:none;z-index:9;pointer-events:none;font:13px "Courier New",monospace;color:#fff;text-shadow:1px 1px 0 #000;visibility:visible}\
#duHud .row{display:flex;align-items:center;gap:8px}\
#duHud .side{flex:1;min-width:0}\
#duHud .nm{display:flex;justify-content:space-between;margin-bottom:2px;letter-spacing:.04em}\
#duHud .bar{position:relative;height:16px;background:#1a1028;border:2px solid #ffd24a;box-shadow:0 0 0 2px #000;overflow:hidden}\
#duHud .bar i{position:absolute;top:0;bottom:0;left:0;width:100%}\
#duHud .R .bar i{left:auto;right:0}\
#duHud .R .nm{flex-direction:row-reverse}\
#duHud .gh{background:#fff;opacity:.55;transition:width .9s .35s ease-out}\
#duHud .fl{transition:width .22s,background .25s}\
#duHud .vs{font-size:22px;color:#ffd24a}\
#duHud .rd{text-align:center;font-size:11px;opacity:.75;margin-top:4px}\
#duBan{position:fixed;left:0;right:0;top:24%;text-align:center;z-index:11;pointer-events:none;display:none;font-family:"Courier New",monospace;text-shadow:3px 3px 0 #000,0 0 18px rgba(0,0,0,.5);visibility:visible}\
#duBan .big{font-size:clamp(40px,12vw,110px);letter-spacing:.12em;font-weight:bold}\
#duBan .sm{font-size:clamp(14px,3.4vw,22px);margin-top:6px}\
#duVig{position:fixed;inset:0;pointer-events:none;z-index:8;opacity:0;visibility:visible}';
    document.head.appendChild(s);
  })();
  var duButton = document.createElement('button'); duButton.textContent = '⚔ Frapper'; duButton.style.cssText = 'position:fixed;right:24px;bottom:128px;z-index:12;padding:16px;background:#542342;color:white;border:3px solid #ffd24a;font:16px monospace;display:none;touch-action:none;visibility:visible'; document.body.appendChild(duButton);
  var duBlockBtn = document.createElement('button'); duBlockBtn.textContent = '🛡 Parer'; duBlockBtn.style.cssText = 'position:fixed;right:24px;bottom:196px;z-index:12;padding:16px;background:#23375a;color:white;border:3px solid #9fe6ee;font:16px monospace;display:none;touch-action:none;visibility:visible'; document.body.appendChild(duBlockBtn);
  duButton.onpointerdown = function (e) { e.preventDefault(); duAttack(); };
  duBlockBtn.onpointerdown = function (e) { e.preventDefault(); duSetBlock(true); };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { duBlockBtn.addEventListener(ev, function () { duSetBlock(false); }); });

  var duHud = document.createElement('div'); duHud.id = 'duHud';
  duHud.innerHTML = '<div class="row"><div class="side L"><div class="nm"><b></b><span></span></div><div class="bar"><i class="gh"></i><i class="fl"></i></div></div><div class="vs">⚔</div><div class="side R"><div class="nm"><b></b><span></span></div><div class="bar"><i class="gh"></i><i class="fl"></i></div></div></div><div class="rd"></div>';
  document.body.appendChild(duHud);
  var duBan = document.createElement('div'); duBan.id = 'duBan'; duBan.innerHTML = '<div class="big"></div><div class="sm"></div>'; document.body.appendChild(duBan);
  var duBanBig = duBan.firstChild, duBanSm = duBan.lastChild, duBanT = 0, duBanCd = false;
  var duVig = document.createElement('div'); duVig.id = 'duVig'; document.body.appendChild(duVig);
  var duSide = [0, 1].map(function (i) { var s = duHud.querySelectorAll('.side')[i]; return { b: s.querySelector('b'), sp: s.querySelector('span'), fl: s.querySelector('.fl'), gh: s.querySelector('.gh'), key: '' }; });
  var duRd = duHud.querySelector('.rd');

  function duSay(big, sm, ms, col) {
    duBan.style.display = 'block'; duBanBig.textContent = big; duBanSm.textContent = sm || ''; duBan.style.color = col || '#fff';
    duBanBig.style.transition = 'none'; duBanBig.style.transform = 'scale(1.7)'; void duBanBig.offsetWidth; duBanBig.style.transition = 'transform .25s ease-out'; duBanBig.style.transform = 'scale(1)';
    clearTimeout(duBanT); if (ms) duBanT = setTimeout(function () { duBan.style.display = 'none'; }, ms);
  }
  function duFlash(col, a) {
    duVig.style.transition = 'none'; duVig.style.background = 'radial-gradient(ellipse at center,rgba(0,0,0,0) 35%,' + col + ' 100%)'; duVig.style.opacity = a;
    void duVig.offsetWidth; duVig.style.transition = 'opacity .5s ease-out'; duVig.style.opacity = 0;
  }
  function duHitmark() { var c = $('cross'); c.style.background = '#ff4a4a'; c.style.transform = 'scale(2.6)'; setTimeout(function () { c.style.background = ''; c.style.transform = ''; }, 160); }

  /* --- épée (partagée entre la vue à la première personne et les avatars) --- */
  var SWG = {
    bl: new THREE.BoxGeometry(.075, .78, .022), fu: new THREE.BoxGeometry(.02, .66, .026), tp: new THREE.ConeGeometry(.053, .14, 4),
    gd: new THREE.BoxGeometry(.32, .05, .08), ge: new THREE.BoxGeometry(.05, .09, .1), gr: new THREE.BoxGeometry(.055, .22, .055), pm: new THREE.BoxGeometry(.09, .07, .09)
  };
  SWG.tp.rotateY(Math.PI / 4); SWG.tp.scale(1, 1, .3);
  var SWM = { bl: new THREE.MeshBasicMaterial({ color: 0xe8f2ff }), fu: new THREE.MeshBasicMaterial({ color: 0x9db4d0 }), gd: new THREE.MeshBasicMaterial({ color: 0xffc34a }), gr: new THREE.MeshBasicMaterial({ color: 0x704529 }) };
  function mkSword() {
    var g = new THREE.Group(), m;
    m = new THREE.Mesh(SWG.bl, SWM.bl); m.position.y = .43; g.add(m);
    m = new THREE.Mesh(SWG.fu, SWM.fu); m.position.y = .4; g.add(m);
    m = new THREE.Mesh(SWG.tp, SWM.bl); m.position.y = .89; g.add(m);
    m = new THREE.Mesh(SWG.gd, SWM.gd); m.position.y = .01; g.add(m);
    m = new THREE.Mesh(SWG.ge, SWM.gd); m.position.set(-.16, .02, 0); g.add(m);
    m = new THREE.Mesh(SWG.ge, SWM.gd); m.position.set(.16, .02, 0); g.add(m);
    m = new THREE.Mesh(SWG.gr, SWM.gr); m.position.y = -.13; g.add(m);
    m = new THREE.Mesh(SWG.pm, SWM.gd); m.position.y = -.27; g.add(m);
    return g;
  }
  var duSword = mkSword(); camera.add(duSword); scene.add(camera); duSword.position.set(.48, -.4, -.85); duSword.visible = false;
  var duArc = new THREE.Mesh(new THREE.RingGeometry(.5, .58, 20, 1, 0, Math.PI * .6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false }));
  duArc.position.set(0, 0, -1.1); duArc.renderOrder = 998; camera.add(duArc);

  var duSwing = 0, duLast = 0, duBlk = false, duBlkT = 0, duShake = 0, duShX = 0, duShY = 0, duShZ = 0, duKB = { x: 0, z: 0 }, duStepT = 0;
  var duSeenRid = '', duSeenFx = 0, duSeenSw = {}, duPh = '', duFlames = [];

  /* --- étincelles --- */
  var DU_SPK_H = [0xff5a3a, 0xffd24a, 0xffffff], DU_SPK_B = [0xfff2a0, 0xffffff, 0xffc34a];
  var duFxG = new THREE.Group(); scene.add(duFxG);
  var DU_SPG = new THREE.BoxGeometry(.07, .07, .07), DU_SP = [];
  (function () { for (var i = 0; i < 48; i++) { var m = new THREE.Mesh(DU_SPG, new THREE.MeshBasicMaterial({ color: 0xffffff })); m.visible = false; duFxG.add(m); DU_SP.push({ m: m, vx: 0, vy: 0, vz: 0, life: 0 }); } })();
  function duSpark(x, y, z, n, cols, sp) {
    for (var i = 0, k = 0; i < DU_SP.length && k < n; i++) {
      var s = DU_SP[i]; if (s.life > 0) continue; k++;
      s.life = .35 + Math.random() * .4; s.m.visible = true; s.m.position.set(x, y, z);
      var a = Math.random() * 6.283; s.vx = Math.cos(a) * sp * (.4 + Math.random()); s.vz = Math.sin(a) * sp * (.4 + Math.random()); s.vy = (Math.random() * 1.2 - .1) * sp + 2;
      s.m.material.color.setHex(cols[(Math.random() * cols.length) | 0]); s.m.scale.setScalar(1);
    }
  }
  function duSparksUpdate(dt) {
    DU_SP.forEach(function (s) {
      if (s.life <= 0) return; s.life -= dt; if (s.life <= 0) { s.m.visible = false; return; }
      s.vy -= 14 * dt; var p = s.m.position; p.x += s.vx * dt; p.y += s.vy * dt; p.z += s.vz * dt;
      if (p.y < 30.05 && s.vy < 0 && Math.abs(p.x - 500) < 13 && Math.abs(p.z) < 13) { p.y = 30.05; s.vy *= -.35; }
      s.m.scale.setScalar(Math.min(1, s.life * 3));
    });
  }

  /* --- animation : courbe d'un coup (armement, coupe, retour) --- */
  function duCurve(sw) {
    if (sw < 0) return 0; if (sw < .22) return -(sw / .22) * .55;
    if (sw < .6) { var u = (sw - .22) / .38, e = u * u * (3 - 2 * u); return -.55 + e * 2.3; }
    return 1.75 * (1 - (sw - .6) / .4);
  }
  function duThrust(sw) { return sw >= .22 && sw < .6 ? Math.sin((sw - .22) / .38 * Math.PI) : 0; }
  function duPose(dt) {
    duBlkT += ((duBlk ? 1 : 0) - duBlkT) * Math.min(1, dt * 14);
    var t = performance.now() / 1000, sw = duSwing > 0 ? 1 - duSwing / DU_SW : -1, a = duCurve(sw), th = duThrust(sw), b = duBlkT;
    var rz = -.15 + a + Math.sin(t * 1.7) * .02, rx = -.9 * th, px = .48 - a * .12, py = -.4 + Math.sin(t * 2.1) * .008, pz = -.85 - .25 * th;
    rz = rz * (1 - b) + 1.25 * b; rx = rx * (1 - b) - .5 * b; px = px * (1 - b) + .05 * b; py = py * (1 - b) - .28 * b; pz = pz * (1 - b) - .75 * b;
    duSword.rotation.set(rx, 0, rz); duSword.position.set(px, py, pz);
    duArc.material.opacity = sw > .2 && sw < .65 ? Math.sin((sw - .2) / .45 * Math.PI) * .6 : 0;
    duArc.rotation.z = .3 + sw * 1.4; duArc.scale.setScalar(.9 + sw * .3);
  }
  function duAv(id) {
    var o = MP.others[id]; if (!o) return null;
    if (!o.duSw) { o.duSw = mkSword(); o.duSw.scale.setScalar(1.15); o.g.add(o.duSw); o.g.rotation.order = 'YXZ'; o.duBk = 0; o.duSwT = 0; o.duLie = 0; }
    return o;
  }
  function duAvClean(o) { if (o.duSw) { o.g.remove(o.duSw); o.duSw = null; } o.g.rotation.x = 0; o.g.rotation.order = 'XYZ'; }
  function duAvPose(o, dt, blocking) {
    o.duSwT = Math.max(0, o.duSwT - dt); o.duBk += ((blocking ? 1 : 0) - o.duBk) * Math.min(1, dt * 12);
    var sw = o.duSwT > 0 ? 1 - o.duSwT / DU_SW : -1, a = duCurve(sw), th = duThrust(sw), b = o.duBk;
    var rx = -.45 - a * 1.15, rz = -.2, px = .58, py = 1.05, pz = -.4 - th * .25;
    rx = rx * (1 - b) - .3 * b; rz = rz * (1 - b) + 1.4 * b; px = px * (1 - b) + .15 * b; py = py * (1 - b) + 1.25 * b; pz = pz * (1 - b) - .55 * b;
    o.duSw.rotation.set(rx, 0, rz); o.duSw.position.set(px, py, pz);
  }
  function duAvatars(d, dt) {
    d.pair.forEach(function (id) {
      if (id === crId()) return; var o = duAv(id); if (!o) return;
      duAvPose(o, dt, !!(d.blk && d.blk[id]));
      var lose = d.until && d.winner && d.winner !== id && (d.hp[id] || 0) <= 0;
      o.duLie += ((lose ? 1.45 : 0) - o.duLie) * Math.min(1, dt * 6); o.g.rotation.x = o.duLie;
    });
    Object.keys(MP.others).forEach(function (id) { var o = MP.others[id]; if (o.duSw && d.pair.indexOf(id) < 0) duAvClean(o); });
  }
  function duCleanup() {
    duBlk = false; duBlkT = 0; duSwing = 0; duShake = duShX = duShY = duShZ = 0; duKB.x = duKB.z = 0; duSeenRid = ''; duPh = ''; duBanCd = false;
    duHud.style.display = 'none'; duBan.style.display = 'none'; duBlockBtn.style.display = 'none'; duArc.material.opacity = 0;
    DU_SP.forEach(function (s) { s.life = 0; s.m.visible = false; });
    Object.keys(MP.others).forEach(function (id) { duAvClean(MP.others[id]); });
    var c = $('cross'); if (c) { c.style.background = ''; c.style.transform = ''; }
  }

  function duPortal() { showDlg('Portail II — Duel à l’épée', 'Deux combattants, 100 points de vie, 25 dégâts par coup. Approche-toi et vise ton adversaire. Frappe : clic, F ou bouton ⚔. Pare : clic droit, G ou bouton 🛡 (les coups parés ne font que 6 dégâts, mais tu avances lentement). Le vainqueur récupère ses points de vie et affronte le suivant ; les autres regardent depuis la tribune. Minimum : 2 joueurs.', [{ l: 'Lancer pour tous', f: function () { hideDlg(); crLaunch('duel'); } }, { l: 'Retour', f: hideDlg }]); }
  function duName(id) { return id === crId() ? MP.name : MP.others[id] ? MP.others[id].name : 'Joueur'; }
  function duPos(id) { if (id === crId()) return { x: camera.position.x, z: camera.position.z, y: jy, yaw: yaw }; var o = MP.others[id]; return o ? { x: o.tx, z: o.tz, y: o.ty, yaw: o.tyaw } : null; }
  function duPlace() {
    var i = CR.du.pair.indexOf(crId()); CR.spectator = i < 0; CR.duLocal = CR.du.round;
    if (i < 0) { var n = Math.max(0, CR.ids.indexOf(crId())); camera.position.set(488 + (n % 5) * 3, 36.7, 15); jy = 35; yaw = 0; pitch = .45; }
    else { camera.position.set(i === 0 ? 496 : 504, 31.7, 0); jy = 30; yaw = i === 0 ? -Math.PI / 2 : Math.PI / 2; pitch = .1; }
    vy = hvx = hvz = 0; gfloor = jy; for (var k in keys) keys[k] = false; joy.x = joy.y = 0;
    duBlk = false; duBlkT = 0; duSwing = 0; duKB.x = duKB.z = 0;
  }
  function duTeleport() {
    crClear(); CR.group = new THREE.Group(); scene.add(CR.group); duFlames = [];
    function box(w, h, d, x, y, z, color, basic) { var o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), basic ? new THREE.MeshBasicMaterial({ color: color }) : new THREE.MeshLambertMaterial({ color: color })); o.position.set(x, y, z); CR.group.add(o); return o; }
    box(25, 1, 25, 500, 29.5, 0, 0x806458); box(28, 1, 6, 500, 34.5, 15, 0x42334e); box(28, 1, 6, 500, 35.5, 19.5, 0x4a3a58);
    [-1, 1].forEach(function (v) { box(25, 1.4, .4, 500, 30.7, v * 12.3, 0xc6ab76); box(.4, 1.4, 25, 500 + v * 12.3, 30.7, 0, 0xc6ab76); });
    /* damier */
    for (var gx = 0; gx < 5; gx++) for (var gz = 0; gz < 5; gz++) if ((gx + gz) % 2 === 0) box(4.8, .02, 4.8, 500 + (gx - 2) * 5, 30.01, (gz - 2) * 5, 0x6e5348, true);
    /* cercle central et marques de départ */
    var ring = new THREE.Mesh(new THREE.RingGeometry(3.1, 3.4, 40), new THREE.MeshBasicMaterial({ color: 0xffd24a, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(500, 30.04, 0); CR.group.add(ring);
    [[496, 0xff4a5a], [504, 0x4ab0ff]].forEach(function (p) { var r = new THREE.Mesh(new THREE.RingGeometry(.5, .8, 20), new THREE.MeshBasicMaterial({ color: p[1], side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(p[0], 30.05, 0); CR.group.add(r); });
    /* piliers et torches */
    [[-12.3, -12.3], [12.3, -12.3], [-12.3, 12.3], [12.3, 12.3]].forEach(function (p, i) {
      box(.9, 5, .9, 500 + p[0], 32.5, p[1], 0x9a8a72); box(1.2, .3, 1.2, 500 + p[0], 35.1, p[1], 0xc6ab76);
      var f = box(.4, .7, .4, 500 + p[0], 35.6, p[1], 0xffa030, true); duFlames.push(f);
      box(.2, .35, .2, 500 + p[0], 35.5, p[1], 0xffe070, true);
    });
    /* bannières rouge et bleue au fond de l'arène */
    box(3, 6, .15, 496, 34, -12.4, 0xc03040); box(3, 6, .15, 504, 34, -12.4, 0x3070c0);
    duPlace(); CR.phase = 'loading'; crBox.textContent = 'Bienvenue dans l’arène de duel ! En attente des autres joueurs…';
    if (CR.auth) CR.ready[crId()] = true; else mpSafeSend(MP.hostConn, { t: 'crready', rid: CR.rid });
  }

  function duCan() { return CR.active && CR.kind === 'duel' && CR.phase === 'play' && !CR.spectator && !dlgOn && !!CR.du && CR.du.until <= Date.now(); }
  function duAttack() {
    if (!duCan() || duBlk || duSwing > 0 || performance.now() - duLast < DU_CD) return;
    duLast = performance.now(); duSwing = DU_SW; sfx.swing();
    if (CR.auth) duHit(crId(), CR.rid); else mpSafeSend(MP.hostConn, { t: 'duhit', rid: CR.rid });
  }
  function duSetBlock(on) {
    on = !!on && duCan() && duSwing <= 0; if (on === duBlk) return; duBlk = on; if (on) sfx.guard();
    if (CR.auth) duBlock(crId(), CR.rid, on); else mpSafeSend(MP.hostConn, { t: 'dublock', rid: CR.rid, on: on });
  }
  function duBlock(id, rid, on) {
    if (!CR.auth || !CR.active || CR.kind !== 'duel' || rid !== CR.rid || !CR.du) return;
    var d = CR.du; if (d.pair.indexOf(id) < 0) return; d.blk = d.blk || {}; d.blk[id] = !!on && !d.until;
  }
  addEventListener('keydown', function (e) { var k = (e.key || '').toLowerCase(); if (k === 'f') duAttack(); else if (k === 'g' && !e.repeat) duSetBlock(true); });
  addEventListener('keyup', function (e) { if ((e.key || '').toLowerCase() === 'g') duSetBlock(false); });
  addEventListener('mousedown', function (e) { if (!document.pointerLockElement) return; if (e.button === 0) duAttack(); else if (e.button === 2) duSetBlock(true); });
  addEventListener('mouseup', function (e) { if (e.button === 2) duSetBlock(false); });
  addEventListener('contextmenu', function (e) { if (CR.active && CR.kind === 'duel') e.preventDefault(); });
  addEventListener('blur', function () { duSetBlock(false); });

  function duHit(id, rid) {
    if (!CR.auth || !CR.active || CR.kind !== 'duel' || CR.phase !== 'play' || rid !== CR.rid || CR.du.until > Date.now()) return;
    var d = CR.du, idx = d.pair.indexOf(id); if (idx < 0 || d.hp[id] <= 0) return;
    var now = Date.now(); if (now - (d.cd[id] || 0) < DU_CD) return; d.cd[id] = now;
    d.sw = d.sw || {}; d.sw[id] = (d.sw[id] || 0) + 1;
    var target = d.pair[1 - idx], a = duPos(id), b = duPos(target);
    if (a && b) {
      var dx = b.x - a.x, dz = b.z - a.z, dist = Math.hypot(dx, dz), ok = true;
      if (Math.abs(a.y - 30) > .6 || Math.abs(b.y - 30) > .6 || dist > 2.8) ok = false;
      if (ok && dist > .2 && (-Math.sin(a.yaw) * dx - Math.cos(a.yaw) * dz) / dist < .45) ok = false;
      if (ok) {
        var blocked = !!(d.blk && d.blk[target]) && dist > .2 && (Math.sin(b.yaw) * dx + Math.cos(b.yaw) * dz) / dist > .3;
        var dmg = blocked ? DU_BLK : DU_DMG;
        d.hp[target] = Math.max(0, d.hp[target] - dmg); d.hits[target] = now;
        d.fx = { n: (d.fx ? d.fx.n : 0) + 1, k: d.hp[target] === 0 ? 'ko' : blocked ? 'block' : 'hit', by: id, to: target, dmg: dmg };
        if (d.hp[target] === 0) { d.winner = id; d.until = now + 3500; if (d.blk) d.blk = {}; }
      }
    }
    crSend(crPacket());
  }
  function duHostTick() {
    var d = CR.du; if (!d) return;
    var connected = function (id) { return id === crId() || !!MP.conns[id]; }; d.queue = d.queue.filter(connected);
    if (!d.until) { var live = d.pair.filter(connected); if (live.length < 2) { d.winner = live[0] || null; d.until = Date.now() + 2000; } }
    if (d.until && Date.now() >= d.until) {
      var w = d.winner; if (!connected(w)) w = null;
      if (!w) w = d.queue.shift() || null;
      if (w && d.queue.length) { d.pair = [w, d.queue.shift()]; d.round++; d.hp = {}; d.pair.forEach(function (id) { d.hp[id] = 100; }); d.cd = {}; d.blk = {}; d.until = 0; d.winner = null; duPlace(); CR.phase = 'countdown'; CR.deadline = performance.now() + 5000; }
      else { CR.winner = w; CR.resultShown = true; crFinish(w); }
    }
  }

  /* --- événements synchronisés (coups, parades, K.O.) vus par tout le monde --- */
  function duFxEvent(d, f) {
    var me = crId(), tp = duPos(f.to), ap = duPos(f.by); if (!tp) return;
    var hx = tp.x, hz = tp.z; if (ap) { var dx = ap.x - tp.x, dz = ap.z - tp.z, l = Math.hypot(dx, dz) || 1; hx += dx / l * .5; hz += dz / l * .5; }
    var blk = f.k === 'block';
    duSpark(hx, (tp.y || 30) + 1.3, hz, blk ? 18 : 12, blk ? DU_SPK_B : DU_SPK_H, blk ? 6 : 5);
    if (f.to === me) {
      duShake = Math.min(1.2, duShake + (blk ? .35 : .9)); duFlash(blk ? 'rgba(80,140,255,.55)' : 'rgba(220,20,20,.7)', 1);
      if (ap) { var ex = tp.x - ap.x, ez = tp.z - ap.z, el = Math.hypot(ex, ez) || 1, kb = blk ? 3 : 7; duKB.x += ex / el * kb; duKB.z += ez / el * kb; }
      if (blk) sfx.block(); else sfx.hurt();
    } else {
      if (blk) sfx.block(tp); else sfx.hit(tp);
      if (f.by === me) { duShake = Math.min(1, duShake + .25); duHitmark(); }
    }
    if (f.k === 'ko') {
      sfx.ko(); duSay('K.O. !', duName(f.by) + ' remporte le duel', 3200, f.by === me ? '#ffd24a' : '#ff6a5a');
      try { [0, 1, 2].forEach(function (i) { setTimeout(function () { burst(500 + (Math.random() - .5) * 14, 44 + Math.random() * 8, (Math.random() - .5) * 14); }, i * 350); }); } catch (e) {}
    }
  }
  function duEvents(d) {
    if (duSeenRid !== CR.rid) { duSeenRid = CR.rid; duSeenFx = d.fx ? d.fx.n : 0; duSeenSw = {}; Object.keys(d.sw || {}).forEach(function (k) { duSeenSw[k] = d.sw[k]; }); }
    if (d.fx && d.fx.n > duSeenFx) { duSeenFx = d.fx.n; duFxEvent(d, d.fx); }
    d.pair.forEach(function (id) {
      var c = (d.sw && d.sw[id]) || 0;
      if (c > (duSeenSw[id] || 0)) { duSeenSw[id] = c; if (id !== crId()) { var o = duAv(id); if (o) o.duSwT = DU_SW; sfx.swing(duPos(id)); } }
    });
  }
  function duHudUpdate(d) {
    duHud.style.display = 'block';
    [0, 1].forEach(function (i) {
      var s = duSide[i], id = d.pair[i], hp = Math.max(0, Math.min(100, d.hp[id] || 0)), key = id + '|' + hp + '|' + (id === crId());
      if (s.key === key) return; s.key = key;
      s.b.textContent = duName(id) + (id === crId() ? ' (toi)' : ''); s.sp.textContent = hp + ' PV';
      s.fl.style.width = hp + '%'; s.gh.style.width = hp + '%';
      s.fl.style.background = hp > 50 ? 'linear-gradient(#5cff7a,#1fa83a)' : hp > 25 ? 'linear-gradient(#ffe060,#d9a010)' : 'linear-gradient(#ff7060,#c0201a)';
    });
    duRd.textContent = 'Duel ' + d.round + (d.queue && d.queue.length ? ' · ' + d.queue.length + ' en attente' : '');
  }

  function duFrame(dt) {
    if (!CR.du) return;
    var d = CR.du, me = crId(), ph = CR.phase, playing = ph === 'play', fighter = d.pair.indexOf(me) >= 0, tt = performance.now() / 1000;
    if (ph !== duPh) { if (ph === 'play') duSay('COMBAT !', '', 900, '#ffd24a'); duPh = ph; }
    if (ph === 'countdown') {
      var rem = Math.max(.01, (CR.deadline - performance.now()) / 1000), n = Math.ceil(rem);
      duBan.style.display = 'block'; duBanBig.style.transition = 'none'; duBanBig.textContent = n; duBanBig.style.transform = 'scale(' + (1 + (rem - Math.floor(rem)) * .35) + ')';
      duBanSm.textContent = duName(d.pair[0]) + '  ⚔  ' + duName(d.pair[1]); duBan.style.color = n <= 3 ? '#ffd24a' : '#fff'; duBanCd = true;
    } else if (duBanCd) { duBanCd = false; if (ph !== 'play') duBan.style.display = 'none'; }
    duEvents(d); duSparksUpdate(dt);
    duFlames.forEach(function (f, i) { f.scale.y = .8 + Math.sin(tt * 14 + i * 2) * .3; });
    duShake = Math.max(0, duShake - dt * 2.4); duShX = (Math.sin(tt * 71) + Math.sin(tt * 43)) * .018 * duShake; duShY = Math.sin(tt * 57) * .02 * duShake; duShZ = Math.sin(tt * 37) * .035 * duShake;
    duAvatars(d, dt);
    var show = playing && fighter; duButton.style.display = show ? 'block' : 'none'; duBlockBtn.style.display = show ? 'block' : 'none';
    if (!playing || d.until || !fighter || dlgOn) { if (duBlk) duSetBlock(false); }
    duSword.visible = fighter && (ph === 'countdown' || playing);
    if (duSword.visible) { duSwing = Math.max(0, duSwing - dt); duPose(dt); } else duArc.material.opacity = 0;
    if (ph === 'announce') { duHud.style.display = 'none'; crHUD.textContent = 'DUEL · Téléportation imminente'; return; }
    if (ph === 'loading') { duHud.style.display = 'none'; crHUD.textContent = 'Arrivées : ' + Object.keys(CR.ready).length + '/' + CR.ids.length; return; }
    duHudUpdate(d);
    if (ph === 'countdown') { crPopup.style.display = 'none'; crHUD.textContent = 'Duel ' + d.round + ' · Prépare-toi'; return; }
    if (!playing) return;
    crPopup.style.display = 'none'; CR.elapsed += dt;
    if (fighter && !d.until && !dlgOn) {
      var mx = joy.x, mz = joy.y; if (keys.z || keys.w || keys.arrowup) mz--; if (keys.s || keys.arrowdown) mz++; if (keys.q || keys.a || keys.arrowleft) mx--; if (keys.d || keys.arrowright) mx++;
      var nn = Math.max(1, Math.hypot(mx, mz)), v = (duBlk ? 2.6 : 5) * dt, c = Math.cos(yaw), sn = Math.sin(yaw), mv = Math.hypot(mx, mz) > .1;
      camera.position.x = Math.max(488.5, Math.min(511.5, camera.position.x + (mx * c + mz * sn) / nn * v + duKB.x * dt));
      camera.position.z = Math.max(-11.5, Math.min(11.5, camera.position.z + (-mx * sn + mz * c) / nn * v + duKB.z * dt));
      duKB.x *= Math.max(0, 1 - dt * 8); duKB.z *= Math.max(0, 1 - dt * 8);
      if (mv) { duStepT += dt * (duBlk ? 5 : 8); if (duStepT > PI) { duStepT = 0; sfx.step(); } }
      jy = 30; camera.position.y = 31.7 + (mv ? Math.abs(Math.sin(duStepT)) * .05 : 0); vy = 0;
    } else if (fighter && d.until && d.winner !== me) { camera.position.y += (30.45 - camera.position.y) * Math.min(1, dt * 3); }
    crHUD.textContent = (fighter ? '' : 'Spectateur · ') + 'Duel ' + d.round + (d.until ? ' · ' + duName(d.winner) + ' remporte ce duel !' : fighter ? ' · Clic / F : frapper · Clic droit / G : parer' : ' · Tribune');
  }

  /* ---------- chat (bouton en bas à droite, Entrée pour écrire) ---------- */
  (function () {
    var s = document.createElement('style');
    s.textContent = '\
#chBtn{position:fixed;right:6px;bottom:6px;width:26px;height:26px;padding:0;margin:0;border-radius:50%;background:rgba(20,10,38,.55);color:#fff;border:1px solid rgba(255,216,74,.55);font-size:12px;line-height:24px;text-align:center;cursor:pointer;opacity:.55;z-index:31;display:none;visibility:visible;touch-action:manipulation;transition:opacity .2s,transform .2s}\
#chBtn:hover,#chBtn.on{opacity:1;transform:scale(1.12)}\
#chBtn.new{opacity:1;border-color:#ff4a5a;box-shadow:0 0 8px #ff4a5a;animation:chPulse 1s infinite}\
@keyframes chPulse{50%{transform:scale(1.25)}}\
#chBox{position:fixed;right:6px;bottom:38px;width:min(320px,calc(100vw - 12px));height:min(300px,52vh);display:none;flex-direction:column;background:rgba(20,10,38,.94);border:2px solid #e0883a;box-shadow:0 0 0 2px #000;z-index:31;font:13px "Courier New",monospace;color:#fff;visibility:visible}\
#chBox .chh{display:flex;justify-content:space-between;align-items:center;padding:4px 8px;background:#2a1a3a;color:#ffd24a;letter-spacing:.1em;font-size:12px}\
#chBox .chx{cursor:pointer;padding:0 4px;font-size:16px;line-height:1}\
#chBox .chl{flex:1;overflow-y:auto;padding:6px 8px;-webkit-user-select:text;user-select:text;touch-action:pan-y}\
#chBox .chf{display:flex;gap:4px;padding:5px;border-top:1px solid #4a3a6e}\
#chBox input{flex:1;min-width:0;background:#0c0618;color:#fff;border:1px solid #6a4527;padding:6px;font:inherit;outline:none;-webkit-user-select:text;user-select:text}\
#chBox input:focus{border-color:#ffd24a}\
#chBox .chs{background:#4a2f1a;color:#fff;border:1px solid #e0883a;padding:0 10px;font:inherit;cursor:pointer}\
.chm{margin:2px 0;line-height:1.35;word-break:break-word}\
.chm.sys{color:#9a8fb8;font-style:italic;font-size:12px}\
.chm.me b{color:#9fe6ee}\
#chFeed{position:fixed;right:6px;bottom:38px;width:min(300px,calc(100vw - 12px));display:flex;flex-direction:column;gap:2px;pointer-events:none;z-index:30;font:12px "Courier New",monospace;color:#fff;text-shadow:1px 1px 0 #000;visibility:visible}\
#chFeed .chm{background:rgba(10,5,20,.55);padding:3px 6px;margin:0;animation:chIn .25s ease-out}\
@keyframes chIn{from{opacity:0;transform:translateX(12px)}}';
    document.head.appendChild(s);
  })();
  var CH = { open: false, last: 0 };
  var chBtn = document.createElement('button'); chBtn.id = 'chBtn'; chBtn.textContent = '💬'; chBtn.title = 'Chat (Entrée)'; chBtn.style.visibility = 'visible';
  var chBox = document.createElement('div'); chBox.id = 'chBox'; chBox.style.visibility = 'visible';
  chBox.innerHTML = '<div class="chh"><span>CHAT</span><span class="chx" title="Fermer">×</span></div><div class="chl"></div><div class="chf"><input maxlength="140" placeholder="Écris un message…" autocomplete="off"><button class="chs">↵</button></div>';
  var chFeed = document.createElement('div'); chFeed.id = 'chFeed'; chFeed.style.visibility = 'visible';
  document.body.appendChild(chBtn); document.body.appendChild(chBox); document.body.appendChild(chFeed);
  var chList = chBox.querySelector('.chl'), chIn = chBox.querySelector('input');
  function chClean(t) { return String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 140); }
  function chCol(c) {
    var h = ('000000' + ((c | 0) & 0xffffff).toString(16)).slice(-6), r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return (.299 * r + .587 * g + .114 * b) < 90 ? '#cfc6ff' : '#' + h;
  }
  function chMk(m) {
    var d = document.createElement('div'); d.className = 'chm' + (m.kind ? ' ' + m.kind : '');
    if (m.kind === 'sys') { d.textContent = '• ' + m.text; return d; }
    var b = document.createElement('b'); b.textContent = m.name + ' :'; b.style.color = chCol(m.col); d.appendChild(b); d.appendChild(document.createTextNode(' ' + m.text)); return d;
  }
  function chAdd(name, col, text, kind) {
    if (!text) return;
    var m = { name: name, col: col, text: text, kind: kind };
    chList.appendChild(chMk(m)); while (chList.childNodes.length > 120) chList.removeChild(chList.firstChild); chList.scrollTop = chList.scrollHeight;
    if (!CH.open) {
      var f = chMk(m); chFeed.appendChild(f); while (chFeed.childNodes.length > 4) chFeed.removeChild(chFeed.firstChild);
      setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 8000);
      if (kind !== 'sys' && kind !== 'me') chBtn.classList.add('new');
    }
    if (kind !== 'me' && kind !== 'sys') sfx.chat();
  }
  function chRelay(except, packet) { if (MP.role !== 'host') return; Object.keys(MP.conns).forEach(function (k) { if (k !== except) mpSafeSend(MP.conns[k].c, packet); }); }
  function chSys(text) { chAdd(null, 0, text, 'sys'); chRelay(null, { t: 'chatm', sys: 1, m: text }); }
  function chRecv(id, e, raw) {
    var now = performance.now(); if (now - (e.chT || 0) < 500) return; e.chT = now;
    var t = chClean(raw); if (!t) return;
    chAdd(e.name, e.col, t); chRelay(id, { t: 'chatm', n: e.name, c: e.col, m: t });
  }
  function chRecvHost(d) {
    if (d.sys) chAdd(null, 0, chClean(d.m), 'sys');
    else chAdd(chClean(d.n).slice(0, 20) || '?', d.c | 0, chClean(d.m));
  }
  function chSend() {
    var t = chClean(chIn.value); chIn.value = ''; if (!t) return false;
    var now = performance.now(); if (now - CH.last < 700) return true; CH.last = now;
    chAdd(MP.name, MP.col, t, 'me');
    if (MP.role === 'client') mpSafeSend(MP.hostConn, { t: 'chat', m: t });
    else if (MP.role === 'host') chRelay(null, { t: 'chatm', n: MP.name, c: MP.col, m: t });
    else chAdd(null, 0, 'Personne ne peut te lire : tu es seul pour l’instant.', 'sys');
    return true;
  }
  function chOpen(focus) {
    CH.open = true; chBox.style.display = 'flex'; chBtn.classList.add('on'); chBtn.classList.remove('new'); chFeed.innerHTML = '';
    for (var k in keys) keys[k] = false; joy.x = joy.y = 0; duSetBlock(false);
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
    chList.scrollTop = chList.scrollHeight; if (focus) setTimeout(function () { chIn.focus(); }, 0);
  }
  function chClose() {
    CH.open = false; chBox.style.display = 'none'; chBtn.classList.remove('on'); chIn.blur();
    if (!coarse && started && !dlgOn && !godMenu && !cutscene) lock();
  }
  chBtn.onclick = function () { if (CH.open) chClose(); else chOpen(true); };
  chBox.querySelector('.chx').onclick = chClose;
  chBox.querySelector('.chs').onclick = function () { chSend(); chIn.focus(); };
  /* ---- emotes (8) : bouton 😀 dans le chat ou touche I ---- */
  function chPost(text) { var t = chClean(text); if (!t) return; chAdd(MP.name, MP.col, t, 'me'); if (MP.role === 'client') mpSafeSend(MP.hostConn, { t: 'chat', m: t }); else if (MP.role === 'host') chRelay(null, { t: 'chatm', n: MP.name, c: MP.col, m: t }); }
  function danceLocked(i) {
    var D = YYAvatar.DANCES, D0 = YYAvatar.DANCE0 | 0, k, o = null;
    if (!D || i < D0) return false;
    k = D[i - D0] && D[i - D0][2];
    if (!k) return false;
    try { o = JSON.parse(localStorage.getItem('yyDances')); } catch (e) {}
    return !(o && o[k]);
  }
  var emoTip = null, emoTipT = 0;
  function emoToast(msg) {
    if (!emoTip) {
      emoTip = document.createElement('div'); emoTip.id = 'emoTip';
      emoTip.style.cssText = 'position:fixed;left:50%;bottom:170px;transform:translateX(-50%);max-width:80vw;padding:8px 12px;background:rgba(20,10,38,.96);border:2px solid #e0883a;color:#ffe9b8;font:13px "Courier New",monospace;text-align:center;z-index:46;display:none;pointer-events:none';
      document.body.appendChild(emoTip);
    }
    emoTip.textContent = msg; emoTip.style.display = 'block';
    clearTimeout(emoTipT); emoTipT = setTimeout(function () { emoTip.style.display = 'none'; }, 2800);
  }
  var emoBox = document.createElement('div'); emoBox.id = 'emoBox'; emoBox.style.visibility = 'visible';
  (function () {
    var s = document.createElement('style');
    s.textContent = '#emoBox{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);display:none;grid-template-columns:repeat(4,1fr);gap:6px;padding:8px;background:rgba(20,10,38,.95);border:2px solid #e0883a;box-shadow:0 0 0 2px #000;z-index:45;touch-action:manipulation}#emoBox.on{display:grid}#emoBox button{width:64px;height:58px;font:12px "Courier New",monospace;color:#fff;background:#2a1a3a;border:2px solid #6a4527;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:2px}#emoBox button span{font-size:26px;line-height:1}#emoBox button:hover,#emoBox button:active{background:#4a2f1a;border-color:#ffd24a}@media (max-width:520px){#emoBox button{width:56px;height:52px}}';
    document.head.appendChild(s);
    YYAvatar.EMO.forEach(function (x, i) {
      var b = document.createElement('button'), lk = danceLocked(i);
      b.type = 'button';
      b.innerHTML = '<span>' + (lk ? '🔒' : x[0]) + '</span>' + x[1];
      if (i >= (YYAvatar.DANCE0 | 0)) b.title = lk ? 'Danse non apprise : elle s\'enseigne à la ville des lutins' : 'Danse apprise';
      b.onclick = function (ev) {
        ev.stopPropagation();
        if (lk) { emoToast('Cette danse s\'apprend à l\'école de danse, dans la ville des lutins.'); return; }
        emoSend(i); emoToggle(false);
      };
      emoBox.appendChild(b);
    });
    document.body.appendChild(emoBox);
    var eb = document.createElement('span'); eb.className = 'chx'; eb.textContent = '😀'; eb.title = 'Emotes (touche I)'; eb.style.marginRight = '6px'; eb.onclick = function () { emoToggle(); };
    var hh = chBox.querySelector('.chh'); hh.insertBefore(eb, hh.lastChild);
  })();
  function emoToggle(v) { var on = v == null ? !emoBox.classList.contains('on') : !!v; if (on) { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} } emoBox.classList.toggle('on', on); if (!on && !CH.open && !coarse && started && !dlgOn && !godMenu && !cutscene) lock(); }
  var emoLast = 0, emoUntil = 0;
  function emoCancel() { emoUntil = 0; if (selfAv) YYAvatar.emoteStop(selfAv); }
  function emoSend(i) {
    var now = performance.now(); if (now - emoLast < 700) return;
    if (danceLocked(i)) { emoToast('Cette danse s\'apprend à l\'école de danse, dans la ville des lutins.'); return; }
    emoLast = now;
    emoUntil = now + Math.round((YYAvatar.emoDur ? YYAvatar.emoDur(i) : (i === 1 ? 4 : 2.8)) * 1000);
    for (var kq2 in keys) keys[kq2] = false; joy.x = joy.y = 0;
    if (selfAv) YYAvatar.emote(selfAv, i); else try { rtx(YYAvatar.EMO[i][0] + ' ' + YYAvatar.EMO[i][1]); } catch (e) {}
    if (MP.role === 'client') mpSafeSend(MP.hostConn, { t: 'emo', e: i });
    else if (MP.role === 'host') Object.keys(MP.conns).forEach(function (k) { mpSafeSend(MP.conns[k].c, { t: 'emoi', id: HOST_ID, e: i }); });
    try { sfx.chat(); } catch (e) {}
  }
  function emoShow(id, i) { var o = MP.others[id]; if (o && o.g && i >= 0 && i < YYAvatar.EMO.length) YYAvatar.emote(o.g, i); }
  window.__chasseDone = function (s, best) { chPost('🕷 a fait ' + s + ' point' + (s > 1 ? 's' : '') + ' à la Chasse aux aracnus (record : ' + best + ') !'); };

  ['keydown', 'keyup', 'keypress'].forEach(function (ev) { chIn.addEventListener(ev, function (e) { e.stopPropagation(); }); });
  chIn.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); if (!chSend()) chClose(); }
    else if (e.key === 'Escape') { e.preventDefault(); chClose(); }
  });
  addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && started && !dlgOn && !godMenu && !cutscene && document.activeElement !== chIn) { e.preventDefault(); if (!CH.open) chOpen(true); else chIn.focus(); }
  });
  var _st2 = $('start').onclick; $('start').onclick = function () { _st2(); chBtn.style.display = 'block'; };
  (function () { var c = document.querySelector('#title .ctl'); if (c) c.textContent += ' · Entrée : chat · G / clic droit : parer au duel'; })();

  /* --- sons des manches (compte à rebours, départ, chutes, fin) --- */
  function crSnd() {
    var ph = CR.phase;
    if (ph !== CR._ph) { if (ph === 'play') sfx.go(); else if (ph === 'announce') sfx.alarm(); CR._ph = ph; CR._bs = 0; }
    if (ph === 'countdown') { var s = Math.max(1, Math.ceil((CR.deadline - performance.now()) / 1000)); if (s !== CR._bs) { CR._bs = s; sfx.count(s); } }
  }
  function crCrack(t) { var n = performance.now(); if (n - (CR._ck || 0) > 90) { CR._ck = n; sfx.crack(t.x, t.z); } }
  function crEndSnd(w) { if (w && w === crId()) sfx.win(); else sfx.lose(); }

  /* ---------- portail VI : battle royale (js/battleroyale.js) ---------- */
  BR = window.YYBR ? YYBR.create({ flat: flat, ps1: ps1, THREE: THREE, scene: scene, camera: camera, CR: CR, MP: MP, crId: crId, crSend: crSend, crLaunch: crLaunch, crFinish: crFinish, crReturn: crReturn, crHUD: crHUD, crBox: crBox, crPopup: crPopup, mpSafeSend: mpSafeSend, sfx: sfx, tone: tone, noise: noise, spat: spat, rtx: rtx, showDlg: showDlg, hideDlg: hideDlg, keys: keys, joy: joy, coarse: coarse, duPos: duPos, duName: duName,
    pose: function (x, j, z, yw, pt) { camera.position.set(x, j + 1.7, z); jy = j; vy = hvx = hvz = 0; gfloor = j; yaw = yw; pitch = pt; for (var k in keys) keys[k] = false; joy.x = joy.y = 0; },
    S: { get yaw() { return yaw; }, set yaw(v) { yaw = v; }, get pitch() { return pitch; }, set pitch(v) { pitch = v; }, get jy() { return jy; }, set jy(v) { jy = v; }, get vy() { return vy; }, set vy(v) { vy = v; }, set gfloor(v) { gfloor = v; }, get dlgOn() { return dlgOn; } } }) : null;

  /* ---------- boucle ---------- */
  var hvx = 0, hvz = 0;
  function jumpNow() { if (emoUntil > performance.now()) return; if (CR.active && CR.kind === "duel") return; if (jy <= gfloor + .001 && !cutscene && !dlgOn && !godMenu) { vy = godHigh ? 11 : 6.8; sfx.jump(); } }
  var last = performance.now(), walkT = 0, stepT = 0, clock = 0;
  INSTS.forEach(function (o) { o.done(); });
  applyTime();
  setInterval(function(){if(/[?&](jour|nuit)=1/.test(location.search))return;var h=new Date().getHours(),n=h<8||h>=19;if(n!==night){night=n;applyTime();}},10000);
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    var p = camera.position;
    if (emoUntil > performance.now()) { for (var kq in keys) keys[kq] = false; joy.x = joy.y = 0; }   /* pas de deplacement pendant une emote */
    if (CR.active) { crSnd(); crFrame(dt); } else if (HS.active && HS.room && !cutscene) { hsFrame(dt); } else if (cutscene && cutscene.intro) {
      introT += dt; pitch += ((introT < 4.5 ? .42 : .08) - pitch) * dt * 1.2; yaw = Math.sin(introT * .5) * .25; p.set(0, 1.7, 22);
      if (introT > 6.5 && !dlgOn) skipIntro();
    } else if (started && !dlgOn && !godMenu) {
      var mx = 0, mz = 0;
      if (keys["z"] || keys["w"] || keys["arrowup"]) mz -= 1; if (keys["s"] || keys["arrowdown"]) mz += 1;
      if (keys["q"] || keys["a"] || keys["arrowleft"]) mx -= 1; if (keys["d"] || keys["arrowright"]) mx += 1;
      mx += joy.x; mz += joy.y; var m = Math.hypot(mx, mz); if (m > 1) { mx /= m; mz /= m; }
      var sp = (keys["shift"] ? 9 : 5) * dt * (godOn ? godSpd : 1), c = Math.cos(yaw), s = Math.sin(yaw), vx = (mx * c + mz * s) * sp, vz = (-mx * s + mz * c) * sp;
      if (godFly) { vx *= Math.cos(pitch); vz *= Math.cos(pitch); }
      gfloor = floorAt(p.x, p.z, jy); var onG = godFly || jy <= gfloor + .001, wvx = dt > 0 ? vx / dt : 0, wvz = dt > 0 ? vz / dt : 0;
      if (onG) { hvx = wvx; hvz = wvz; } else { var k2 = Math.min(1, dt * (m > .1 ? 3 : 0)), dr = 1 - dt * .12; hvx += (wvx - hvx) * k2; hvz += (wvz - hvz) * k2; hvx *= dr; hvz *= dr; }
      var nx2 = p.x + hvx * dt, nz2 = p.z + hvz * dt;
      if (!(godOn && godClip)) { var rr2 = Math.hypot(nx2, nz2); if (rr2 > 118) { nx2 *= 118 / rr2; nz2 *= 118 / rr2; } }
      if (godOn && godClip) { p.x = nx2; p.z = nz2; } else { if (collides(p.x, p.z) || platHit(p.x, p.z, jy)) unstick(); if (!collides(nx2, p.z) && !platHit(nx2, p.z, jy)) p.x = nx2; else hvx = 0; if (!collides(p.x, nz2) && !platHit(p.x, nz2, jy)) p.z = nz2; else hvz = 0; }
      if (m > .1 && onG) { walkT += dt * (keys["shift"] ? 11 : 8); stepT += dt * (keys["shift"] ? 11 : 8); if (stepT > PI) { stepT = 0; step(); } }
      if (!godFly && jy <= .001 && Math.hypot(p.x - JP.x, p.z - JP.z) < 1.9) { vy = 15; jy = .01; sfx.pad(); }
      if (godFly) { var upk = (keys[" "] ? 1 : 0) - (keys["c"] ? 1 : 0); jy += upk * 7 * godSpd * dt - mz * Math.sin(pitch) * sp; jy = Math.max(0, Math.min(400, jy)); vy = 0; p.y = 1.7 + jy; }
      else { vy -= 18 * dt; var pj = jy; jy += vy * dt; var fl2 = floorAt(p.x, p.z, pj); if (jy <= fl2) { if (vy < -4) sfx.land(Math.min(1.5, -vy / 9)); jy = fl2; vy = 0; } p.y = 1.7 + jy + (jy <= fl2 + .001 ? Math.sin(walkT) * (m > .1 ? .06 : 0) : 0); }
      near = nearest(); $("prompt").style.display = near ? "block" : "none"; if (near) $("prompt").textContent = (coarse ? "Touchez E : " : "[E] ") + nA(near.l);
    }
    camera.rotation.y = yaw + duShY; camera.rotation.x = pitch + duShX; camera.rotation.z = duShZ;
    skyObjs.position.set(p.x, 0, p.z);
    fren.rotation.y = Math.atan2(p.x - fren.position.x, p.z - fren.position.z); fren.position.y = 4.75 + Math.sin(clock * 1.5) * .12;
    castleGlow.forEach(function (g2, i2) { g2.rotation.y += dt; g2.scale.setScalar(1 + Math.sin(clock * 2 + i2) * .15); });
    flames.forEach(function (f2, i2) { f2.scale.set(1, .8 + Math.sin(clock * 14 + i2 * 2) * .3, 1); });
    portals.forEach(function (pt) { var v = .55 + .3 * Math.sin(clock * 1.6 + pt.o); pt.m.color.copy(pt.c).multiplyScalar(v); pt.r.rotation.z = clock * (1 + pt.o * .1); pt.r.material.color.copy(pt.c); });
    if (started) { fwT -= dt; if (fwT < 0) { launch(0); if (Math.random() < .4) launch(250); fwT = 1.3 + Math.random() * 2.2; } }
    gulls.forEach(function (b) { b.a += b.s * dt; b.g.position.set(Math.cos(b.a) * b.r, b.y + Math.sin(b.a * 3) * 1.2, Math.sin(b.a) * b.r); b.g.rotation.y = (b.s < 0 ? PI : 0) - b.a; b.wl.rotation.z = Math.sin(clock * 9 + b.a * 5) * .6; b.wr.rotation.z = -b.wl.rotation.z; });
    skyBals.forEach(function (b) { b.a += b.s * dt; b.g.position.set(Math.cos(b.a) * b.r, b.y + Math.sin(clock * .6 + b.p) * 1.5, Math.sin(b.a) * b.r); b.g.rotation.y = -b.a * .5 + Math.sin(clock * .3 + b.p) * .2; b.g.userData.flame.scale.y = .8 + Math.sin(clock * 18 + b.p) * .2; });
    jpArrow.position.y = 1.5 + Math.abs(Math.sin(clock * 3)) * .6; jpArrow.rotation.y += dt * 2; jpPad.material.color.setHex(Math.sin(clock * 4) > 0 ? 0x4aff9a : 0xb8ffd8); jpRing.rotation.z += dt;
    fwUpdate(dt);
    mpFrame(dt);
    if (window.__mpGfxFrame) { try { __mpGfxFrame(dt, clock); } catch (e) { window.__mpGfxFrame = null; try { console.error("gfx", e); } catch (x) {} } }
    renderer.render(scene, camera);
    if (window.__mpGfxPost) { try { __mpGfxPost(); } catch (e) { window.__mpGfxPost = null; } }
  }
  try { if (window.__mpGfxInit) __mpGfxInit({ THREE: THREE, scene: scene, camera: camera, renderer: renderer, cv: cv, forest: forest, skyObjs: skyObjs, sun: sun, ambient: ambient, sunM: sunM, moonM: moonM, wat: wat, circles: circles, boxes: boxes, circ: circ, ps1: ps1, flat: flat, glow: glow, applyTime: applyTime, getNight: function () { return night; }, RM1: RM1, RM2: RM2, RA: RA, coarse: coarse }); } catch (e) { try { console.error("gfx init", e); } catch (x) {} }
  requestAnimationFrame(frame);
  window.__yy3d = { scene: scene, camera: camera, tp: function (x, z) { camera.position.x = x; camera.position.z = z; }, night: function (n) { night = n; applyTime(); }, start: function () { $("start").click(); }, finale: finale };
})();
