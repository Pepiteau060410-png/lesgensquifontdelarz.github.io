/* =====================================================================
   GRAPHISMES DU LOBBY MULTIJOUEUR (style « paysage peint » a la Guild Wars 2, avec la pixelisation du site)
   Ciel degrade en paliers, nuages, soleil / lune lumineux, montagnes lointaines dans la brume, flore (arbres, buissons, fleurs, herbes),
   eau qui scintille, lucioles / pollen, lumiere douce (hemisphere), ombres pixelisees, halo (bloom), vignette et etalonnage des couleurs.
   Qualite : touche G (0 = rendu d'origine, 1 = moyen, 2 = eleve). Telephone : moyen par defaut. Adresse ?gfx=0 pour couper.
   Chaque bloc est protege : si l'un echoue, le reste du lobby fonctionne comme avant.
   ===================================================================== */
(function () {
  "use strict";
  var wv = null, KEY = "yyMpGfx", API = null, T = null, Q = 2, G = null, post = null, bloomCv = null, bloomCtx = null, vign = null, domeMat = null, dome = null, hemi = null, nightK = 0, tt = 0, shadowT = 0, sunGlare = null, moonGlare = null, clouds = [], wat2 = null, ffly = null, ffPos = null, flora = null, mounts = null, toastEl = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function safe(name, fn) { try { return fn(); } catch (e) { try { console.error("gfx " + name, e); } catch (x) {} return null; } }
  function pxTex(w, h, fn, rep) { var c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); var t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
  function toast(t) { if (!toastEl) { toastEl = document.createElement("div"); toastEl.style.cssText = "position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:60;padding:8px 14px;background:rgba(20,10,38,.92);border:2px solid #e0883a;color:#fff;font:700 13px 'Courier New',monospace;pointer-events:none;transition:opacity .4s;visibility:visible"; document.body.appendChild(toastEl); } toastEl.textContent = t; toastEl.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.style.opacity = 0; }, 2200); }

  function init(api) {
    API = api; T = api.THREE; wv = new T.Vector3(); var coarse = !!api.coarse, saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    Q = /[?&]gfx=0/.test(location.search) ? 0 : saved != null && /^[012]$/.test(saved) ? +saved : (coarse ? 1 : 2);
    G = new T.Group(); G.name = "gfx"; api.scene.add(G); if (api.skyObjs) api.skyObjs.userData.noSh = true;
    hemi = new T.HemisphereLight(0xbfe8ff, 0x6a8a4a, .45); api.scene.add(hemi);
    safe("ciel", buildSky); safe("flore", buildFlora); safe("eau", buildWater); safe("lucioles", buildFireflies); safe("post", buildPost);
    safe("ombres", function () { api.sun.shadow.mapSize.set(1024, 1024); var c = api.sun.shadow.camera; c.left = -50; c.right = 50; c.top = 50; c.bottom = -50; c.near = 1; c.far = 340; api.sun.shadow.bias = -.0009; api.scene.add(api.sun.target); });
    addEventListener("keydown", function (e) { if ((e.key === "g" || e.key === "G") && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea/i.test((document.activeElement || {}).tagName || "") && !coarse) { Q = (Q + 1) % 3; try { localStorage.setItem(KEY, String(Q)); } catch (x) {} apply(true); } });
    apply(false);
  }
  /* ---------- ciel : degrade lisse (sans paliers), soleil et lune lumineux, nuages ---------- */
  function buildSky() {
    domeMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color(0x3f86e0) }, hor: { value: new T.Color(0xcdeeff) }, bot: { value: new T.Color(0x9bd0a0) } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 top; uniform vec3 hor; uniform vec3 bot; varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c; if (h > 0.0) { float t = clamp(h, 0.0, 1.0); t = pow(t, 0.55); t = t * t * (3.0 - 2.0 * t); c = mix(hor, top, t); } else { float t = clamp(-h * 2.2, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t); c = mix(hor, bot, t); } c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); }" });
    dome = new T.Mesh(new T.SphereGeometry(232, 32, 24), domeMat); dome.renderOrder = -10; dome.frustumCulled = false; dome.userData.noSh = true; G.add(dome);
    function glare(col, size) { var t = pxTex(64, 64, function (g, w, h) { for (var r = 30; r > 0; r -= 3) { g.fillStyle = col; g.globalAlpha = Math.pow(1 - r / 31, 2.2) * .55 + .03; g.beginPath(); g.arc(w / 2, h / 2, r, 0, 6.283); g.fill(); } }); var s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, opacity: .6 })); s.scale.set(size, size, 1); s.renderOrder = -5; G.add(s); return s; }
    sunGlare = glare("#fff0a0", 120); moonGlare = glare("#b8c8ff", 80);
    var ct = pxTex(64, 32, function (g, w, h) { function blob(x, y, r) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); } blob(18, 20, 9); blob(30, 15, 12); blob(44, 19, 10); blob(26, 22, 9); blob(38, 23, 8); g.fillStyle = "#c8d8f0"; g.globalCompositeOperation = "source-atop"; g.fillRect(0, 21, w, 12); g.fillStyle = "#e6eefc"; g.fillRect(0, 17, w, 4); g.globalCompositeOperation = "source-over"; });
    for (var i = 0; i < 0; i++) { var sp = new T.Sprite(new T.SpriteMaterial({ map: ct, transparent: true, depthWrite: false, fog: false })); var a = rnd(0, 6.283), r = rnd(120, 215), w = rnd(50, 105); sp.scale.set(w, w * .5, 1); sp.position.set(Math.cos(a) * r, rnd(55, 120), Math.sin(a) * r); sp.userData = { a: a, r: r, y: sp.position.y, v: rnd(.0018, .005) }; sp.renderOrder = -8; G.add(sp); clouds.push(sp); }
  }
  /* ---------- montagnes lointaines dans la brume ---------- */
  function buildMountains() {
    mounts = new T.Group(); var cols = [0x4a6a5a, 0x546e62, 0x5c7a6c];
    for (var i = 0; i < 26; i++) {
      var a = i / 26 * 6.283 + rnd(-.1, .1), r = rnd(188, 212), h = rnd(38, 78), w = rnd(22, 38), m = new T.Mesh(new T.ConeGeometry(w, h, 5), API.flat(cols[i % 3])); m.position.set(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r); m.rotation.y = rnd(0, 6.28); mounts.add(m);
      if (h > 60) { var cap = new T.Mesh(new T.ConeGeometry(w * .34, h * .26, 5), API.flat(0xf4f8ff)); cap.position.set(m.position.x, h * .87 - 2, m.position.z); cap.rotation.y = m.rotation.y; mounts.add(cap); }
    }
    mounts.userData.noSh = true; G.add(mounts);
  }
  /* ---------- flore : arbres, buissons, fleurs, herbes (instancies) ---------- */
  function buildFlora() {
    var A = API, R1 = A.RM2 + 7, cir = A.circles, bxs = A.boxes;
    function free(x, z, r) {
      if (Math.abs(x) < 10 || Math.abs(z) < 10) return false;   /* chemins pavés */
      var d = Math.hypot(x, z); if (d < R1 || d > 168) return false; if (d > 112 && d < 160 && false) return false;
      for (var i = 0; i < cir.length; i++) { var c = cir[i]; if (Math.hypot(x - c.x, z - c.z) < c.r + r + .6) return false; }
      for (var j = 0; j < bxs.length; j++) { var b = bxs[j]; if (Math.abs(x - b.x) < b.hw + r + .6 && Math.abs(z - b.z) < b.hd + r + .6) return false; }
      return true;
    }
    function mk(geo, max, material) { var m = new T.InstancedMesh(geo, material || API.flat(0xffffff), max); m.frustumCulled = false; var o = { m: m, n: 0, max: max, d: new T.Object3D(), c: new T.Color() }; o.d.rotation.order = "YXZ"; G.add(m); return o; }
    function add(o, x, y, z, sx, sy, sz, ry, col, rx, rz) { if (o.n >= o.max) return; o.d.position.set(x, y, z); o.d.rotation.set(rx || 0, ry || 0, rz || 0); o.d.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); o.d.updateMatrix(); o.m.setMatrixAt(o.n, o.d.matrix); o.c.set(col); o.m.setColorAt(o.n, o.c); o.n++; }
    function tr(g, x, y, z) { g.translate(x, y, z); return g; }
    var TG = window.YYTrees ? YYTrees.geos(T, { low: false }) : null, trunk = null, branch = null, clump = null, tier = null, birch = null, bark = null;
    if (TG) {
      var bt = pxTex(16, 32, function (g, w, h) { g.fillStyle = "#8a6a48"; g.fillRect(0, 0, w, h); for (var q = 0; q < 70; q++) { g.fillStyle = Math.random() < .5 ? "#6a4a2c" : "#a07c58"; g.fillRect(Math.floor(Math.random() * w), Math.floor(Math.random() * h), 1 + Math.floor(Math.random() * 2), 2 + Math.floor(Math.random() * 6)); } }, true);
      bark = API.ps1 ? API.ps1(new T.MeshLambertMaterial({ map: bt, vertexColors: true })) : API.flat(0xffffff, { vertexColors: true });
      trunk = mk(TG.trunk, 160, bark); branch = mk(TG.branch, 800); clump = mk(TG.clump, 1800, API.flat(0xffffff, { vertexColors: true })); tier = mk(TG.tier, 900, API.flat(0xffffff, { vertexColors: true })); birch = mk(TG.birch, 60, API.flat(0xffffff, { vertexColors: true }));
    }
    var PARTS = { trunk: trunk, branch: branch, clump: clump, tier: tier, birch: birch };
    function plant(kind, x, z, s) { YYTrees.plan(kind, s, Math.random).forEach(function (p) { var o = PARTS[p.k]; if (o) add(o, x + p.x, p.y, z + p.z, p.sx, p.sy, p.sz, p.ry, p.col, p.rx, p.rz); }); }
    var tuft = mk(tr(new T.ConeGeometry(.16, .8, 3), 0, .4, 0), 700), fl = mk(new T.OctahedronGeometry(.17, 0), 320), stem = mk(tr(new T.CylinderGeometry(.02, .02, .4, 3), 0, .2, 0), 320);
    var GREEN = [0x3f9a3a, 0x4fae3f, 0x5cbb48, 0x68c04a, 0x2f8a4a], FL = [0xff6aa0, 0xffd24a, 0xffffff, 0xa06aff, 0xff7a4a, 0x6ac8ff];
    var i, n, x, z, a, r, s, tries = 0;
    if (TG) {
      for (n = 0; n < 40 && tries < 4000; tries++) { a = rnd(0, 6.283); r = rnd(R1, 166); x = Math.cos(a) * r; z = Math.sin(a) * r; s = rnd(1, 1.7); if (!free(x, z, .9 * s)) continue; n++; A.circ(x, z, .7 * s); var kr = Math.random(); plant(kr < .45 ? "oak" : kr < .8 ? "pine" : "birch", x, z, s); }
      for (n = 0, tries = 0; n < 150 && tries < 3000; tries++) { a = rnd(0, 6.283); r = rnd(R1 - 4, 166); x = Math.cos(a) * r; z = Math.sin(a) * r; if (!free(x, z, .6)) continue; n++; plant("bush", x, z, rnd(.8, 1.4)); }
    }
    for (n = 0, tries = 0; n < 130 && tries < 3000; tries++) { a = rnd(0, 6.283); r = rnd(R1 - 5, 164); x = Math.cos(a) * r; z = Math.sin(a) * r; if (!free(x, z, .3)) continue; n++; var fc = FL[Math.floor(Math.random() * FL.length)];   /* massif de fleurs */
      for (var q = 0; q < 3; q++) { var fx = x + rnd(-1, 1), fz = z + rnd(-1, 1); add(stem, fx, 0, fz, 1, rnd(.8, 1.4), 1, 0, 0x3a8a3a); add(fl, fx, .5, fz, 1, 1, 1, rnd(0, 6), fc); } }
    for (n = 0, tries = 0; n < 560 && tries < 5000; tries++) { a = rnd(0, 6.283); r = rnd(R1 - 6, 168); x = Math.cos(a) * r; z = Math.sin(a) * r; if (!free(x, z, .2)) continue; n++; s = rnd(.7, 1.6); add(tuft, x, 0, z, s, s, s, rnd(0, 6), GREEN[Math.floor(Math.random() * 5)]); }
    [trunk, branch, clump, tier, birch, tuft, fl, stem].forEach(function (o) { if (!o) return; o.m.count = o.n; o.m.instanceMatrix.needsUpdate = true; if (o.m.instanceColor) o.m.instanceColor.needsUpdate = true; });
    flora = G;
  }
  /* ---------- eau : reflets qui scintillent ---------- */
  function buildWater() {
    var tex = pxTex(64, 64, function (g, w, h) { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); for (var i = 0; i < 70; i++) { var x = Math.floor(Math.random() * w), y = Math.floor(Math.random() * h), l = 2 + Math.floor(Math.random() * 5); g.fillStyle = Math.random() < .3 ? "#ffffff" : "#8ad0ff"; g.fillRect(x, y, l, 1); } }, true);
    tex.repeat.set(14, 14); wat2 = new T.Mesh(new T.RingGeometry(API.RM1 - .1, API.RM2 + .1, 48), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); wat2.rotation.x = -Math.PI / 2; wat2.position.y = -.66; wat2.userData.noSh = true; G.add(wat2);
  }
  /* ---------- lucioles (nuit) / pollen (jour) ---------- */
  function buildFireflies() {
    var N = 240, pos = new Float32Array(N * 3), base = []; for (var i = 0; i < N; i++) { var a = rnd(0, 6.283), r = rnd(52, 150); base.push([Math.cos(a) * r, rnd(.8, 6), Math.sin(a) * r, rnd(0, 6.28), rnd(.4, 1.2)]); pos[i * 3] = base[i][0]; pos[i * 3 + 1] = base[i][1]; pos[i * 3 + 2] = base[i][2]; }
    var geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(pos, 3)); ffly = new T.Points(geo, new T.PointsMaterial({ color: 0xfff6c0, size: .28, transparent: true, opacity: .6, depthWrite: false })); ffly.frustumCulled = false; ffly.userData.base = base; ffPos = pos; G.add(ffly);
  }
  /* ---------- halo (bloom), vignette, etalonnage ---------- */
  function buildPost() {
    var cv = API.cv; vign = document.createElement("div"); vign.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 52%,rgba(18,8,40,.42) 100%);visibility:visible"; cv.parentNode.insertBefore(vign, cv.nextSibling);
    bloomCv = document.createElement("canvas"); bloomCv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;mix-blend-mode:screen;opacity:.28;filter:blur(8px) brightness(.68) contrast(2.2) saturate(1.2);visibility:visible"; cv.parentNode.insertBefore(bloomCv, cv.nextSibling); bloomCtx = bloomCv.getContext("2d");
  }
  function markShadows(root, force) {
    function skip(o) { for (var p = o; p; p = p.parent) if (p.userData && p.userData.noSh) return true; return false; }
    root.traverse(function (o) { if (!o.isMesh && !o.isInstancedMesh) return; var m = o.material; if (!m || m.isShaderMaterial || (m.isMeshBasicMaterial && m.transparent) || skip(o)) { o.castShadow = false; o.receiveShadow = false; return; } if (o.userData.gfxS && !force) return; o.userData.gfxS = 1; o.castShadow = Q >= 2; o.receiveShadow = Q >= 2 && !m.isMeshBasicMaterial; });
  }
  function apply(msg) {
    var A = API, hi = Q >= 2, on = Q >= 1;
    G.visible = on; hemi.visible = on; if (vign) vign.style.display = on ? "block" : "none"; if (bloomCv) bloomCv.style.display = hi ? "block" : "none";
    A.renderer.domElement.style.filter = on ? "contrast(1.05) saturate(1.12) brightness(.92)" : "";
    var wasS = A.renderer.shadowMap.enabled; A.renderer.shadowMap.enabled = hi; A.renderer.shadowMap.type = T.BasicShadowMap; A.renderer.shadowMap.needsUpdate = true; A.sun.castShadow = hi;
    markShadows(A.forest, true); markShadows(A.scene, true); A.scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; });
    if (!on) { try { A.applyTime(); } catch (e) {} }
    if (msg) toast("Graphismes : " + ["d'origine", "moyens", "élevés (ombres + halo)"][Q] + "  (touche G)");
  }
  function frame(dt, clock) {
    if (Q < 1 || !API) return; var A = API, cam = A.camera, night = A.getNight(); tt += dt; nightK += ((night ? 1 : 0) - nightK) * Math.min(1, dt * .8);
    /* lumieres adoucies */
    A.ambient.intensity = night ? .66 : .46; A.sun.intensity = night ? .5 : .8; hemi.intensity = night ? .26 : .38; hemi.color.setHex(night ? 0x6a74b8 : 0xbfe8ff); hemi.groundColor.setHex(night ? 0x1a1a3a : 0x6a8a4a);
    if (domeMat) { var u = domeMat.uniforms; u.top.value.setRGB(.25 - nightK * .22, .52 - nightK * .5, .88 - nightK * .72); u.hor.value.setRGB(.8 - nightK * .72, .93 - nightK * .84, 1 - nightK * .72); u.bot.value.setRGB(.6 - nightK * .55, .82 - nightK * .78, .63 - nightK * .5); dome.position.copy(cam.position); dome.position.y = 0; }
    if (sunGlare) { A.sunM.getWorldPosition(wv); sunGlare.position.copy(wv); sunGlare.visible = !night; var pul = 1 + Math.sin(tt * .8) * .03; sunGlare.scale.set(95 * pul, 95 * pul, 1); A.moonM.getWorldPosition(wv); moonGlare.position.copy(wv); moonGlare.visible = night; }
    clouds.forEach(function (c) { var d = c.userData; d.a += d.v * dt; c.position.set(cam.position.x + Math.cos(d.a) * d.r, d.y, cam.position.z + Math.sin(d.a) * d.r); c.material.color.setRGB(1 - nightK * .72, 1 - nightK * .72, 1 - nightK * .42); c.material.opacity = 1 - nightK * .6; });
    if (mounts) { mounts.position.set(cam.position.x * .97, 0, cam.position.z * .97); }
    if (wat2) { wat2.material.map.offset.set(tt * .02, tt * .013); wat2.material.opacity = .45 + Math.sin(tt * 1.7) * .12; }
    if (ffly) { var b = ffly.userData.base; for (var i = 0; i < b.length; i++) { var e = b[i]; ffPos[i * 3] = e[0] + Math.sin(tt * e[4] + e[3]) * 1.4; ffPos[i * 3 + 1] = e[1] + Math.sin(tt * e[4] * 1.3 + e[3] * 2) * .8; ffPos[i * 3 + 2] = e[2] + Math.cos(tt * e[4] * .9 + e[3]) * 1.4; } ffly.geometry.attributes.position.needsUpdate = true; ffly.material.color.setHex(night ? 0xd8ff7a : 0xfff6d8); ffly.material.opacity = night ? .95 : .35; ffly.material.blending = night ? T.AdditiveBlending : T.NormalBlending; ffly.material.size = night ? .38 : .2; }
    if (Q >= 2) {
      var sn = 3, tx = Math.round(cam.position.x / sn) * sn, tz = Math.round(cam.position.z / sn) * sn; A.sun.target.position.set(tx, 0, tz); A.sun.position.set(tx + 50, 99, tz + 36); A.sun.target.updateMatrixWorld();
      shadowT += dt; if (shadowT > 1) { shadowT = 0; markShadows(A.scene, false); }
    }
  }
  function postFrame() {
    if (Q < 2 || !bloomCtx || !API) return; var src = API.renderer.domElement, w = Math.max(40, Math.round(src.width / 3)), h = Math.max(30, Math.round(src.height / 3));
    if (bloomCv.width !== w || bloomCv.height !== h) { bloomCv.width = w; bloomCv.height = h; }
    bloomCtx.drawImage(src, 0, 0, w, h);
  }
  window.__mpGfxInit = init; window.__mpGfxFrame = frame; window.__mpGfxPost = postFrame;
})();
