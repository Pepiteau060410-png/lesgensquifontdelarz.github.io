/* Retour haptique (vibreur) du site des YoleYole.

   - Fonctionne sur les telephones qui savent vibrer (Android, Chrome).
   - Sur iPhone / Safari, navigator.vibrate n'existe pas : tout reste silencieux,
     sans aucune erreur dans la console.
   - Un seul point d'entree : un clic sur un bouton, un lien ou un controle du site
     fait une petite vibration courte (10 ms). Les vibrations trop rapprochees sont
     ignorees pour ne pas transformer un defilement en bourdonnement.
   - Reglages :
       window.YYVib.activer(false)  -> coupe le vibreur (memorise dans le navigateur)
       window.YYVib.activer(true)   -> le rallume
       window.YYVib.tap() / .ok() / .non() / .buzz([20, 40, 20]) pour les modules
   - Le site marche exactement pareil si ce fichier n'est pas charge. */
(function () {
  "use strict";
  if (window.YYVib) return;

  var CLE = "yy_vibre";
  var supporte = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
  var dernier = 0;

  function actif() {
    try { return localStorage.getItem(CLE) !== "0"; } catch (e) { return true; }
  }

  function buzz(motif) {
    if (!supporte || !actif()) return false;
    try { return navigator.vibrate(motif); } catch (e) { return false; }
  }

  /* elements qui meritent une vibration */
  var SEL = 'button,a,[role="button"],input,select,textarea,summary,label,.bk,.art,.pbtn,[data-vibre]';

  function cliquable(chemin) {
    var i, el;
    for (i = 0; i < chemin.length; i++) {
      el = chemin[i];
      if (!el || el.nodeType !== 1) continue;
      if (el.matches && el.matches(SEL)) return el;
    }
    /* les boutons du site sont parfois de simples div : on regarde le curseur */
    for (i = 0; i < chemin.length && i < 6; i++) {
      el = chemin[i];
      if (!el || el.nodeType !== 1) continue;
      try { if (getComputedStyle(el).cursor === "pointer") return el; } catch (e) {}
    }
    return null;
  }

  document.addEventListener("click", function (e) {
    var chemin = (e.composedPath && e.composedPath()) || [e.target];
    var c = cliquable(chemin);
    if (!c) return;
    if (c.disabled || c.getAttribute("aria-disabled") === "true") return;
    if (c.closest && c.closest('[aria-hidden="true"]')) return;
    var t = Date.now();
    if (t - dernier < 40) return;
    dernier = t;
    buzz(10);
  }, true);

  window.YYVib = {
    dispo: function () { return supporte; },
    actif: actif,
    activer: function (on) {
      try { localStorage.setItem(CLE, on ? "1" : "0"); } catch (e) {}
      return actif();
    },
    tap: function () { return buzz(10); },
    ok: function () { return buzz([12, 45, 18]); },
    non: function () { return buzz([30, 55, 30]); },
    buzz: buzz
  };
})();
