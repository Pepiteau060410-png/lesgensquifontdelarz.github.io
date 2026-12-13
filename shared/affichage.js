/* =====================================================================
   AFFICHAGE : pas de zoom (double-tape, pincement) et pas de mode sombre force par le navigateur.
   A charger en tout premier dans <head> de chaque page.
   ===================================================================== */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  function meta(name, content) { var m = d.querySelector('meta[name="' + name + '"]'); if (!m) { m = d.createElement("meta"); m.name = name; (d.head || root).appendChild(m); } m.setAttribute("content", content); }
  /* 1) l'apparence claire est la seule apparence : le navigateur ne doit pas inverser les couleurs */
  meta("color-scheme", "only light"); meta("supported-color-schemes", "light"); root.style.colorScheme = "only light";
  /* 2) fenetre d'affichage verrouillee */
  var BASE = "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover", vp = d.querySelector('meta[name="viewport"]');
  if (!vp) { vp = d.createElement("meta"); vp.name = "viewport"; (d.head || root).appendChild(vp); } vp.setAttribute("content", BASE);
  /* 3) styles de base, places AVANT les autres pour que les regles de la page gagnent */
  var s = d.createElement("style");
  s.textContent = ":root{color-scheme:only light;forced-color-adjust:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}" +
    "@media (prefers-color-scheme:dark){:root{color-scheme:only light}}@media (forced-colors:active){*{forced-color-adjust:none}}" +
    ":where(*){touch-action:pan-x pan-y;-webkit-tap-highlight-color:transparent}:where(img,svg){-webkit-user-drag:none}";
  (d.head || root).insertBefore(s, (d.head || root).firstChild);
  /* 4) pincement et double-tape */
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (ev) { d.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
  d.addEventListener("wheel", function (e) { if (e.ctrlKey) e.preventDefault(); }, { passive: false, capture: true });
  var last = 0, RX = /^(BUTTON|A|INPUT|TEXTAREA|SELECT|LABEL|CANVAS|SUMMARY|VIDEO|IFRAME)$/, TX = /^(HTML|BODY|P|H[1-6]|IMG|LI|B|I|EM|STRONG|SMALL)$/;
  d.addEventListener("touchend", function (e) {
    var n = Date.now(), t = e.composedPath ? e.composedPath()[0] : e.target, ok = !!(t && TX.test(t.tagName || "")), el = t;
    while (ok && el && el.nodeType === 1) { if (RX.test(el.tagName) || (el.getAttribute && el.getAttribute("role") === "button")) ok = false; el = el.parentNode || el.host; }
    if (ok && n - last < 350 && e.cancelable && e.touches.length === 0) e.preventDefault();
    last = n;
  }, { passive: false, capture: true });
  d.addEventListener("dblclick", function (e) { var t = e.composedPath ? e.composedPath()[0] : e.target; if (!(t && RX.test(t.tagName || ""))) e.preventDefault(); }, true);
  /* 5) filet de securite : si la page a quand meme zoome (certains navigateurs), on la remet a l'echelle */
  var busy = false;
  function reset() { var vv = window.visualViewport; if (!vv || busy || vv.scale <= 1.01) return; busy = true; vp.setAttribute("content", BASE.replace("maximum-scale=1", "maximum-scale=1.0001")); setTimeout(function () { vp.setAttribute("content", BASE); busy = false; }, 150); }
  if (window.visualViewport) { visualViewport.addEventListener("resize", reset); visualViewport.addEventListener("scroll", reset); }
  d.addEventListener("touchend", function () { setTimeout(reset, 60); }, true);
})();
