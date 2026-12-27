/* ============================================================================
   NOUVEL AN sur le site des YoleYole
   ----------------------------------------------------------------------------
   Periode : du 27 decembre au 5 janvier (5 jours avant et 5 jours apres le 1er janvier).

   Ce que fait ce module pendant la periode :
     1. des feux d'artifice quand on arrive sur le site (page d'accueil) ;
     2. un encadre avec le compte a rebours jusqu'a la nouvelle annee sur l'accueil ;
     3. des confettis a chaque changement de page, et des feux d'artifice +
        confettis a chaque fois qu'on appuie sur un bouton du site.

   Hors periode il ne fait rien du tout (aucun element ajoute, aucun calcul visible).

   Test hors periode : menu debug du site (159753 puis haut / bas / haut / bas),
   section « Nouvel An (test) ». On peut aussi appeler depuis la console :
     __YYNouvelAn.forcer("on")    -> force la periode
     __YYNouvelAn.forcer("off")   -> desactive completement
     __YYNouvelAn.forcer("")      -> retour a la date reelle
     __YYNouvelAn.rejouer()       -> rejoue feux d'artifice + confettis
   ============================================================================ */
(function () {
  "use strict";
  if (window.__YYNouvelAn) return;

  var CLE = "yy_nouvel_an";        /* "on" = force, "off" = coupe, vide = date reelle */
  var CLE_FERME = "yy_na_ferme";   /* compte a rebours masque pour la session */

  /* ou est-on ? (l'accueil = racine du site) */
  var src = (document.currentScript && document.currentScript.src) || "";
  var racine = src.replace(/shared\/nouvel-an\.js[^/]*$/i, "");
  var page = location.href.split("#")[0].split("?")[0];
  var accueil = false;
  try {
    accueil = racine ? (page === racine || page === racine + "index.html")
                     : (/\/index\.html$/.test(location.pathname) || /\/$/.test(location.pathname));
  } catch (e) {}

  var dansCadre = false;
  try { dansCadre = window.top !== window; } catch (e) { dansCadre = true; }

  var calme = false;
  try { calme = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}

  var hote = null, ombre = null, tic = null, infoEl = null, boiteEl = null;
  var enCours = 0;   /* animations en cours : evite de saturer si on clique vite */

  /* ---------------------------------------------------------------- periode */
  function reel(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, j = d.getDate();
    return (m === 12 && j >= 27) || (m === 1 && j <= 5);
  }
  function force() {
    try { var v = localStorage.getItem(CLE); return (v === "on" || v === "off") ? v : ""; } catch (e) { return ""; }
  }
  function actif() {
    var f = force();
    return f === "on" ? true : (f === "off" ? false : reel());
  }
  function ferme() { try { return sessionStorage.getItem(CLE_FERME) === "1"; } catch (e) { return false; } }

  /* ----------------------------------------------------- petites animations */
  function toile(z) {
    var c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:" + z + ";";
    document.body.appendChild(c);
    return c;
  }

  function boucle(c, duree, dessine, prepare) {
    enCours++;
    var ctx = c.getContext("2d"), dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1)), W = 0, H = 0;
    function taille() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.max(1, Math.floor(W * dpr)); c.height = Math.max(1, Math.floor(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    taille();
    window.addEventListener("resize", taille);
    var debut = performance.now(), etat = prepare ? prepare(W, H) : null;
    function image(maintenant) {
      var t = maintenant - debut;
      if (t > duree) {
        enCours--;
        window.removeEventListener("resize", taille);
        if (c.parentNode) c.parentNode.removeChild(c);
        return;
      }
      ctx.clearRect(0, 0, W, H);
      dessine(ctx, t, duree, etat, W, H);
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  }

  var COUL = ["#ffd84a", "#ff6b6b", "#7bd4ff", "#b8f0a0", "#ff9ad5", "#fff6b8", "#ffb347"];

  /* feux d'artifice */
  function feux(duree) {
    if (calme || dansCadre || !document.body) return;
    if (enCours > 6) return;
    duree = duree || 7000;
    var c = toile(2147483001);   /* au-dessus de l'interface du site, sous ses pop-up */
    var etat = { parts: [], faits: 0 };

    function explosion(st, W, H) {
      var cx = W * (0.18 + Math.random() * 0.64);
      var cy = H * (0.14 + Math.random() * 0.38);
      var coul = COUL[Math.floor(Math.random() * COUL.length)];
      var n = 38 + Math.floor(Math.random() * 30);
      for (var k = 0; k < n; k++) {
        var a = (Math.PI * 2 * k) / n + Math.random() * 0.22;
        var v = 2.9 + Math.random() * 3.6;
        st.parts.push({
          x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          c: Math.random() < 0.78 ? coul : COUL[Math.floor(Math.random() * COUL.length)],
          taille: 3 + Math.round(Math.random() * 2),
          vie: 46 + Math.random() * 36, vie0: 82
        });
      }
    }

    boucle(c, duree, function (ctx, t, total, st, W, H) {
      var voulu = Math.min(7, 1 + Math.floor(t / 520));
      while (st.faits < voulu) { st.faits++; explosion(st, W, H); }
      var i, p;
      for (i = 0; i < st.parts.length; i++) {
        p = st.parts[i];
        if (p.vie <= 0) continue;
        p.vy += 0.05;
        p.vx *= 0.982; p.vy *= 0.982;
        p.x += p.vx; p.y += p.vy;
        p.vie -= 1;
        if (p.vie <= 0) continue;
        ctx.globalAlpha = Math.max(0, p.vie / p.vie0);
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, p.taille, p.taille);
      }
      ctx.globalAlpha = 1;
    }, function () { return etat; });
  }

  /* confettis */
  function fete(duree) {
    if (calme || dansCadre || !document.body) return;
    if (enCours > 6) return;
    duree = duree || 6500;
    var c = toile(2147483001);
    boucle(c, duree, function (ctx, t, total, etat, W, H) {
      var i, p, fin = total - 620;
      for (i = 0; i < etat.parts.length; i++) {
        p = etat.parts[i];
        var age = t - p.retard;
        if (age < 0) continue;
        p.x += p.vx + Math.sin((age + p.phase) / 240) * 0.7;
        p.y += p.vy;
        p.r += p.vr;
        if (p.y > H + 30) continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.globalAlpha = t > fin ? Math.max(0, (total - t) / (total - fin)) : 1;
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }, function (W, H) {
      var parts = [], i;
      var n = Math.min(110, Math.round(W / 4));
      for (i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W, y: -30 - Math.random() * H * 0.8,
          vx: (Math.random() - 0.5) * 1.6, vy: 1.05 + Math.random() * 1.9,
          w: 5 + Math.random() * 6, h: 8 + Math.random() * 8,
          r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.14,
          c: COUL[Math.floor(Math.random() * COUL.length)],
          retard: Math.random() * 900, phase: Math.random() * 600
        });
      }
      return { parts: parts };
    });
  }

  /* ----------------------------------------------------- compte a rebours */
  function cibleNouvelleAnnee() {
    var n = new Date();
    if (n.getMonth() === 0 && n.getDate() <= 5) return null;   /* deja passe */
    return new Date(n.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
  }

  function deux(n) { return (n < 10 ? "0" : "") + n; }

  function texteCompte() {
    var cible = cibleNouvelleAnnee();
    if (!cible) {
      return { titre: "BONNE ANNEE " + new Date().getFullYear() + " !", valeur: "Que la fete continue", passe: true };
    }
    var reste = Math.max(0, cible.getTime() - Date.now());
    var s = Math.floor(reste / 1000);
    var j = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), mi = Math.floor((s % 3600) / 60), se = s % 60;
    return {
      titre: "NOUVELLE ANNEE " + cible.getFullYear(),
      valeur: (j > 0 ? j + " j " : "") + deux(h) + ":" + deux(mi) + ":" + deux(se),
      passe: false
    };
  }

  function creerBoite() {
    if (hote || dansCadre) return;
    hote = document.createElement("div");
    hote.id = "yy-nouvel-an";
    document.body.appendChild(hote);
    ombre = hote.attachShadow ? hote.attachShadow({ mode: "open" }) : hote;
    ombre.innerHTML =
      "<style>" +
      ":host{all:initial}" +
      "*{box-sizing:border-box}" +
      "#b{position:fixed;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);" +
      "z-index:2147483002;display:flex;align-items:center;gap:10px;max-width:min(88vw,330px);padding:6px 10px 7px 12px;" +
      "background:#f4efe3;color:#2b1d14;border:3px solid #2b1d14;font-family:'Courier New',Courier,monospace;" +
      "box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #2b1d14;-webkit-tap-highlight-color:transparent;" +
      "animation:yy-na-in .35s steps(4,end)}" +
      "@keyframes yy-na-in{from{opacity:0;transform:translateX(-50%) translateY(-10px)}}" +
      "#t{display:block;font-size:10px;letter-spacing:.14em;color:#8a4a24;text-transform:uppercase;white-space:nowrap}" +
      "#v{display:block;font-size:16px;font-weight:700;letter-spacing:.06em;color:#a3241a;white-space:nowrap}" +
      "#x{flex:none;width:24px;height:24px;padding:0;font:700 12px/1 'Courier New',monospace;color:#2b1d14;" +
      "background:#efdcbc;border:2px solid #2b1d14;cursor:pointer;box-shadow:2px 2px 0 #2b1d14;-webkit-tap-highlight-color:transparent}" +
      "#x:active{transform:translate(2px,2px);box-shadow:none}" +
      "@media (max-width:420px){#v{font-size:15px}#t{font-size:9px}}" +
      "@media (prefers-reduced-motion:reduce){#b{animation:none}}" +
      "</style>" +
      "<div id=\"b\" role=\"status\" aria-live=\"polite\"><div><span id=\"t\"></span><span id=\"v\"></span></div>" +
      "<button id=\"x\" type=\"button\" aria-label=\"Masquer le compte a rebours\">\u2715</button></div>";

    var fermer = ombre.getElementById ? ombre.getElementById("x") : ombre.querySelector("#x");
    if (fermer) fermer.addEventListener("click", function () {
      try { sessionStorage.setItem(CLE_FERME, "1"); } catch (e) {}
      if (window.YYVib) window.YYVib.tap();
      retirerBoite();
    });

    maj();
    if (tic) clearInterval(tic);
    tic = setInterval(maj, 1000);
  }

  function maj() {
    if (!ombre) return;
    var t = texteCompte();
    var e1 = ombre.getElementById ? ombre.getElementById("t") : ombre.querySelector("#t");
    var e2 = ombre.getElementById ? ombre.getElementById("v") : ombre.querySelector("#v");
    if (e1) e1.textContent = t.titre;
    if (e2) { e2.textContent = t.valeur; e2.style.color = t.passe ? "#2f6b3a" : "#a3241a"; }
    /* la boite change de largeur : on la recentre */
  }

  function retirerBoite() {
    if (tic) { clearInterval(tic); tic = null; }
    if (hote && hote.parentNode) hote.parentNode.removeChild(hote);
    hote = null; ombre = null;
  }

  /* ---------------------------------------------------- etat global de la page */
  function appliquer() {
    if (actif() && accueil && !dansCadre && !ferme()) creerBoite();
    else retirerBoite();
    peindre();
  }

  /* --------------------------------------------------------- menu debug */
  function trouverDebug() {
    var found = null;
    (function scan(root) {
      if (!root || found) return;
      var d = null;
      try { d = root.querySelector && root.querySelector("#yyDebug"); } catch (e) {}
      if (d) { found = d; return; }
      var all = root.querySelectorAll ? root.querySelectorAll("*") : [];
      for (var i = 0; i < all.length && !found; i++) if (all[i].shadowRoot) scan(all[i].shadowRoot);
    })(document);
    return found;
  }

  function peindre() {
    if (!infoEl) return;
    var f = force(), a = actif();
    infoEl.textContent = (a ? "Periode affichee : ACTIVE" : "Periode affichee : inactive") +
      (f === "on" ? " (forcee pour le test)" : f === "off" ? " (desactivee pour le test)" : " (date reelle)") +
      " · la periode va du 27 decembre au 5 janvier";
    if (!boiteEl) return;
    [].forEach.call(boiteEl.querySelectorAll("[data-na]"), function (b) {
      var v = b.getAttribute("data-na");
      var sel = (v === "auto" && !f) || v === f;
      b.style.background = sel ? "#ffe9a8" : "";
    });
  }

  function menuDebug() {
    var d = trouverDebug();
    if (!d || d.getAttribute("data-na-menu") === "1") return;
    var box = d.querySelector(".yy-debug-box");
    if (!box) return;
    d.setAttribute("data-na-menu", "1");
    var avant = box.querySelector("#yyDebugClose");
    var h = document.createElement("h3");
    h.style.marginTop = "16px";
    h.textContent = "Nouvel An (test)";
    box.insertBefore(h, avant);
    [["on", "Forcer la periode du Nouvel An"], ["off", "Desactiver le Nouvel An"],
     ["auto", "Date reelle (automatique)"], ["fx", "Rejouer feux d'artifice + confettis"]].forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-na", p[0]);
      b.textContent = p[1];
      box.insertBefore(b, avant);
    });
    infoEl = document.createElement("div");
    infoEl.style.cssText = "font-size:12px;color:#555;margin-bottom:6px";
    box.insertBefore(infoEl, avant);
    boiteEl = box;
    box.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-na]") : null;
      if (!b) return;
      var v = b.getAttribute("data-na");
      if (v === "fx") rejouer();
      else forcer(v === "auto" ? "" : v);
    });
    peindre();
  }

  /* ------------------------------------------------------------- actions */
  function forcer(v) {
    try {
      if (v) localStorage.setItem(CLE, v); else localStorage.removeItem(CLE);
      sessionStorage.removeItem(CLE_FERME);
    } catch (e) {}
    appliquer();
    if (actif() && !dansCadre) { feux(2600); fete(2400); }
  }

  function rejouer() {
    feux(6500);
    fete(6000);
    appliquer();
  }

  /* clic sur un bouton ou un lien : feux d'artifice + confettis a chaque fois */
  var SEL = 'button,a,[role="button"],input,select,textarea,summary,label,[data-vibre]';
  var dernierClic = 0;

  function interactif(chemin) {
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
    if (!actif() || dansCadre || calme) return;
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var chemin = (e.composedPath && e.composedPath()) || [e.target];

    /* 1. la fete a chaque appui sur un bouton */
    if (interactif(chemin)) {
      var maintenant = Date.now();
      if (maintenant - dernierClic > 120) {
        dernierClic = maintenant;
        feux(3200);
        fete(2800);
      }
    }

    /* 2. si c'est un lien du site : la fete demarre, puis on change de page */
    if (e.defaultPrevented) return;
    var a = null, i;
    for (i = 0; i < chemin.length; i++) {
      var el = chemin[i];
      if (el && el.tagName === "A" && el.href) { a = el; break; }
    }
    if (!a) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;
    var brut = a.getAttribute("href") || "";
    if (!brut || brut.charAt(0) === "#" || /^(javascript|mailto|tel):/i.test(brut)) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin) return;
    if (u.href === location.href) return;
    e.preventDefault();
    if (window.YYVib) window.YYVib.tap();
    setTimeout(function () { location.href = u.href; }, 640);
  }, true);

  /* ------------------------------------------------------------------ API */
  window.__YYNouvelAn = {
    actif: actif,
    reel: reel,
    force: force,
    forcer: forcer,
    rejouer: rejouer,
    texte: texteCompte,
    periode: function () { return { debut: "27 decembre", fin: "5 janvier", actif: actif(), force: force() }; }
  };

  /* ------------------------------------------------------------- demarrage */
  function demarrer() {
    appliquer();
    if (actif() && !dansCadre) {
      if (accueil) feux(8000);
      fete(7000);
    }
    menuDebug();
    setTimeout(menuDebug, 900);
    setTimeout(menuDebug, 2600);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer);
  else demarrer();
})();
