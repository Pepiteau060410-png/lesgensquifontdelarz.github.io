/* =====================================================================
   LUMIERE DE LA MAISON = meme rendu que le lobby multijoueur (multijoueur/js/graphismes.js)
   Ciel en degrade lisse (sans paliers), lumieres adoucies (plus de surexposition), ombres pixelisees du soleil (qui suit le joueur),
   halo lumineux (bloom), vignette et etalonnage des couleurs.
   YYLum.attach({ T, renderer, scene, camera, cv, host, hemi, amb, sun, dir(), night() }) -> { frame(dt, tx, tz), post(), dispose() }
     hemi / amb / sun : les lumieres de la scene   dir() : direction du soleil (vecteur)   night() : 0 (jour) a 1 (nuit)
   Qualite : memes reglages que le lobby (cle "yyMpGfx" : 0 = sans effet, 1 = moyen, 2 = ombres + halo). Adresse ?gfx=0 pour couper.
   ===================================================================== */
(function () {
  "use strict";
  function attach(o) {
    var T = o.T, renderer = o.renderer, scene = o.scene, camera = o.camera, cv = o.cv, hemi = o.hemi, amb = o.amb, sun = o.sun, saved = null, coarse = false, Q = 2;
    try { saved = localStorage.getItem("yyMpGfx"); } catch (e) {}
    try { coarse = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches); } catch (e) {}
    Q = /[?&]gfx=0/.test(location.search) ? 0 : saved != null && /^[012]$/.test(saved) ? +saved : (coarse ? 1 : 2);
    if (Q < 1) return { frame: function () {}, post: function () {}, dispose: function () {} };
    var hi = Q >= 2, nk = 0, insk = 0, shadowT = 0, dome, domeMat, vign, bloomCv, bloomCtx, fogC = new T.Color(), cA = new T.Color(), cB = new T.Color();
    /* ciel : degrade lisse + bruit leger anti-bandes (identique au lobby) */
    domeMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color(0x3f86e0) }, hor: { value: new T.Color(0xcdeeff) }, bot: { value: new T.Color(0x9bd0a0) } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 top; uniform vec3 hor; uniform vec3 bot; varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c; if (h > 0.0) { float t = clamp(h, 0.0, 1.0); t = pow(t, 0.55); t = t * t * (3.0 - 2.0 * t); c = mix(hor, top, t); } else { float t = clamp(-h * 2.2, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t); c = mix(hor, bot, t); } c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); }" });
    dome = new T.Mesh(new T.SphereGeometry(120, 32, 24), domeMat); dome.renderOrder = -10; dome.frustumCulled = false; dome.userData.noSh = true; scene.add(dome);
    scene.background = null; scene.fog = new T.Fog(0xcdeeff, 75, 135);
    /* vignette, halo, etalonnage */
    cv.style.filter = "contrast(1.05) saturate(1.12) brightness(.94)";
    vign = document.createElement("div"); vign.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:1;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 55%,rgba(18,8,40,.38) 100%)"; cv.parentNode.insertBefore(vign, cv.nextSibling);
    if (hi) { bloomCv = document.createElement("canvas"); bloomCv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;mix-blend-mode:screen;opacity:.26;filter:blur(8px) brightness(.68) contrast(2.2) saturate(1.2)"; cv.parentNode.insertBefore(bloomCv, cv.nextSibling); bloomCtx = bloomCv.getContext("2d"); }
    /* ombres du soleil */
    if (hi) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.BasicShadowMap; sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); var sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 160; sun.shadow.bias = -.0008; sun.shadow.normalBias = .03; scene.add(sun.target); }
    function mark(root, force) {
      function skip(x) { for (var p = x; p; p = p.parent) if (p.userData && p.userData.noSh) return true; return false; }
      root.traverse(function (m) { if (!(m.isMesh || m.isInstancedMesh)) return; var mt = m.material; if (!mt || Array.isArray(mt) || mt.isShaderMaterial || mt.transparent || skip(m)) { m.castShadow = false; m.receiveShadow = false; return; } if (m.userData.lumS && !force) return; m.userData.lumS = 1; m.castShadow = hi; m.receiveShadow = hi && !mt.isMeshBasicMaterial; });
    }
    if (hi) mark(scene, true);
    function frame(dt, tx, tz) {
      var n = o.night(); nk += (n - nk) * Math.min(1, dt * 3); if (Math.abs(n - nk) < .002) nk = n;
      /* interieur de la maison : le soleil ne traverse plus les murs ni le toit (plus d'eclairage injustifie au plafond et au plancher de l'etage) */
      var ins = o.inside ? o.inside() : 0; insk += (ins - insk) * Math.min(1, dt * 2.5); if (Math.abs(ins - insk) < .002) insk = ins;
      /* lumieres adoucies : memes valeurs que le lobby (jour .46 / .8 / .38, nuit .66 / .5 / .26) */
      amb.intensity = (.46 + .2 * nk) * (1 - (.06 + .38 * nk) * insk); sun.intensity = (.8 - .3 * nk) * (1 - .9 * insk); hemi.intensity = (.38 - .12 * nk) * (1 - (.05 + .32 * nk) * insk); hemi.color.setRGB(.75 - nk * .35, .91 - nk * .5, 1 - nk * .18); hemi.groundColor.setRGB(.42 - nk * .35, .54 - nk * .44, .29 - nk * .1);
      var u = domeMat.uniforms; u.top.value.setRGB(.25 - nk * .22, .52 - nk * .5, .88 - nk * .72); u.hor.value.setRGB(.8 - nk * .72, .93 - nk * .84, 1 - nk * .72); u.bot.value.setRGB(.6 - nk * .55, .82 - nk * .78, .63 - nk * .5);
      dome.position.copy(camera.position); dome.position.y = 0; scene.fog.color.copy(u.hor.value);
      if (hi) {
        var d = o.dir(), sn = 2, X = Math.round(tx / sn) * sn, Z = Math.round(tz / sn) * sn; sun.target.position.set(X, 0, Z); sun.position.set(X + d.x, d.y, Z + d.z); sun.target.updateMatrixWorld();
        shadowT += dt; if (shadowT > 1) { shadowT = 0; mark(scene, false); }
      }
    }
    function post() {
      if (!bloomCtx) return; var w = Math.max(40, Math.round(cv.width / 3)), h = Math.max(30, Math.round(cv.height / 3));
      if (bloomCv.width !== w || bloomCv.height !== h) { bloomCv.width = w; bloomCv.height = h; } bloomCtx.drawImage(cv, 0, 0, w, h);
    }
    return { frame: frame, post: post, remark: function () { if (hi) mark(scene, false); }, dispose: function () { try { scene.remove(dome); } catch (e) {} } };
  }
  window.YYLum = { attach: attach };
})();
