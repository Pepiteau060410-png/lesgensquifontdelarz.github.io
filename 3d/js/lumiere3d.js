/* =====================================================================
   LUMIERE DU MONDE 3D = meme systeme que le lobby multijoueur (multijoueur/js/graphismes.js)
   Lumiere hemisphere douce, intensites jour / nuit adoucies, ombres pixelisees du soleil (qui suit le joueur), halo du soleil / de la lune,
   halo lumineux (bloom), vignette et etalonnage des couleurs.
   Seuls les lieux en exterieur sont concernes : le musee et la grotte gardent leur eclairage d'origine.
   Qualite : touche G (0 = rendu d'origine, 1 = moyen, 2 = eleve avec ombres + halo). Telephone : moyen par defaut. Adresse ?gfx=0 pour couper.
   Chaque bloc est protege : si l'un echoue, le monde fonctionne comme avant.
   ===================================================================== */
(function () {
  "use strict";
  var wv = null, KEY = "yyMpGfx", API = null, T = null, Q = 2, G = null, hemi = null, vign = null, bloomCv = null, bloomCtx = null, sunGlare = null, moonGlare = null, tt = 0, shadowT = 0, toastEl = null, wasIn = true;
  function safe(name, fn) { try { return fn(); } catch (e) { try { console.error("lum " + name, e); } catch (x) {} return null; } }
  function pxTex(w, h, fn) { var c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); var t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; return t; }
  function toast(t) { if (!toastEl) { toastEl = document.createElement("div"); toastEl.style.cssText = "position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:60;padding:8px 14px;background:#f4efe3;border:3px solid #111;box-shadow:4px 4px 0 #111;color:#2b1d14;font:700 13px 'Courier New',monospace;pointer-events:none;transition:opacity .4s"; document.body.appendChild(toastEl); } toastEl.textContent = t; toastEl.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.style.opacity = 0; }, 2200); }
  function outdoors() { return !API.inCave() && API.zone() !== "museum"; }

  function init(api) {
    API = api; T = api.THREE; wv = new T.Vector3(); var coarse = !!api.coarse, saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    Q = /[?&]gfx=0/.test(location.search) ? 0 : saved != null && /^[012]$/.test(saved) ? +saved : (coarse ? 1 : 2);
    G = new T.Group(); G.name = "lum"; api.scene.add(G);
    hemi = new T.HemisphereLight(0xbfe8ff, 0x6a8a4a, .45); api.scene.add(hemi);
    safe("halo", buildGlare); safe("post", buildPost);
    safe("ombres", function () { api.sun.shadow.mapSize.set(1024, 1024); var c = api.sun.shadow.camera; c.left = -50; c.right = 50; c.top = 50; c.bottom = -50; c.near = 1; c.far = 340; api.sun.shadow.bias = -.0009; api.scene.add(api.sun.target); });
    addEventListener("keydown", function (e) { if ((e.key === "g" || e.key === "G") && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea/i.test((document.activeElement || {}).tagName || "") && !coarse) { Q = (Q + 1) % 3; try { localStorage.setItem(KEY, String(Q)); } catch (x) {} apply(true); } });
    apply(false);
  }
  /* ---------- halo du soleil et de la lune ---------- */
  function buildGlare() {
    function glare(col, size) { var t = pxTex(64, 64, function (g, w, h) { for (var r = 30; r > 0; r -= 3) { g.fillStyle = col; g.globalAlpha = Math.pow(1 - r / 31, 2.2) * .55 + .03; g.beginPath(); g.arc(w / 2, h / 2, r, 0, 6.283); g.fill(); } }); var s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, opacity: .6 })); s.scale.set(size, size, 1); s.renderOrder = -5; s.userData.noSh = true; G.add(s); return s; }
    sunGlare = glare("#fff0a0", 120); moonGlare = glare("#b8c8ff", 80);
  }
  /* ---------- halo (bloom), vignette, etalonnage ---------- */
  function buildPost() {
    var cv = API.cv; vign = document.createElement("div"); vign.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 52%,rgba(18,8,40,.42) 100%)"; cv.parentNode.insertBefore(vign, cv.nextSibling);
    bloomCv = document.createElement("canvas"); bloomCv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;mix-blend-mode:screen;opacity:.28;filter:blur(8px) brightness(.68) contrast(2.2) saturate(1.2)"; cv.parentNode.insertBefore(bloomCv, cv.nextSibling); bloomCtx = bloomCv.getContext("2d");
  }
  function markShadows(root, force) {
    function skip(o) { for (var p = o; p; p = p.parent) if (p.userData && p.userData.noSh) return true; return false; }
    root.traverse(function (o) { if (!o.isMesh && !o.isInstancedMesh) return; var m = o.material; if (!m || Array.isArray(m) || m.isShaderMaterial || (m.isMeshBasicMaterial && m.transparent) || skip(o)) { o.castShadow = false; o.receiveShadow = false; return; } if (o.userData.gfxS && !force) return; o.userData.gfxS = 1; o.castShadow = Q >= 2; o.receiveShadow = Q >= 2 && !m.isMeshBasicMaterial; });
  }
  function apply(msg) {
    var A = API, hi = Q >= 2, on = Q >= 1;
    G.visible = on; hemi.visible = on; if (vign) vign.style.display = on ? "block" : "none"; if (bloomCv) bloomCv.style.display = hi ? "block" : "none";
    A.renderer.domElement.style.filter = on ? "contrast(1.05) saturate(1.12) brightness(.92)" : "";
    A.renderer.shadowMap.enabled = hi; A.renderer.shadowMap.type = T.BasicShadowMap; A.renderer.shadowMap.needsUpdate = true; A.sun.castShadow = hi;
    markShadows(A.scene, true); A.scene.traverse(function (o) { if (o.material && !Array.isArray(o.material)) o.material.needsUpdate = true; });
    if (!on) { try { A.applyTime(); } catch (e) {} }
    if (msg) toast("Lumière : " + ["d'origine", "moyenne", "élevée (ombres + halo)"][Q] + "  (touche G)");
  }
  function frame(dt) {
    if (Q < 1 || !API) return; var A = API, cam = A.camera, night = A.getNight(), out = outdoors(); tt += dt;
    hemi.visible = out;
    if (out) {
      /* lumieres adoucies (identiques au lobby) */
      A.ambient.intensity = night ? .66 : .46; A.sun.intensity = night ? .5 : .8; hemi.intensity = night ? .26 : .38; hemi.color.setHex(night ? 0x6a74b8 : 0xbfe8ff); hemi.groundColor.setHex(night ? 0x1a1a3a : 0x6a8a4a);
    }
    var sky = out && A.skyObjs.visible;
    if (sunGlare) { sunGlare.visible = sky && !night; moonGlare.visible = sky && night; if (sky) { A.sunM.getWorldPosition(wv); var pul = 1 + Math.sin(tt * .8) * .03; sunGlare.position.copy(wv); sunGlare.scale.set(95 * pul, 95 * pul, 1); A.moonM.getWorldPosition(wv); moonGlare.position.copy(wv); } }
    if (Q >= 2 && out) {
      var sn = 3, tx = Math.round(cam.position.x / sn) * sn, tz = Math.round(cam.position.z / sn) * sn; A.sun.target.position.set(tx, 0, tz); A.sun.position.set(tx + 50, 99, tz + 36); A.sun.target.updateMatrixWorld();
      shadowT += dt; if (shadowT > 1) { shadowT = 0; markShadows(A.scene, false); }
    }
    if (out !== wasIn) { wasIn = out; if (Q >= 2) markShadows(A.scene, false); }
  }
  function postFrame() {
    if (Q < 2 || !bloomCtx || !API) return; var src = API.renderer.domElement, w = Math.max(40, Math.round(src.width / 3)), h = Math.max(30, Math.round(src.height / 3));
    if (bloomCv.width !== w || bloomCv.height !== h) { bloomCv.width = w; bloomCv.height = h; }
    bloomCtx.drawImage(src, 0, 0, w, h);
  }
  window.__yyLumInit = init; window.__yyLumFrame = frame; window.__yyLumPost = postFrame;
})();
