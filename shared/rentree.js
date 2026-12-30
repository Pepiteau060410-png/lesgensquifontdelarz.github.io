/* Ecran de rentree : s'affiche en allant de l'accueil a la gare aux dates ci-dessous (chaque annee).
   Test a tout moment : ajouter ?rentree=1 a l'adresse. */
(function () {
  "use strict";
  var DATES = ["1/9", "2/9", "2/11", "4/1", "1/3", "26/4", "10/5"];   /* jour/mois */
  var TEXTE = "C'est la rentrée ; mais ne vous pendez pas, il y a le LSD";
  function actif() { var d = new Date(); return /[?&]rentree=1/.test(location.search) || DATES.indexOf(d.getDate() + "/" + (d.getMonth() + 1)) >= 0; }
  var ouvert = false;
  window.__yyRentree = function (suite, force) {
    if (ouvert) return;
    if (!force && !actif()) return suite();
    ouvert = true;
    var css = "#yyr{position:fixed;inset:0;z-index:2147483000;background:#000;color:#39ff6a;font:700 clamp(14px,2.6vw,19px)/1.7 'Courier New',monospace;overflow:auto;display:flex;padding:14px;text-shadow:0 0 6px #1a9a3a}" +
      "#yyr .b{margin:auto;width:min(640px,100%);border:4px solid #39ff6a;box-shadow:0 0 0 4px #000,0 0 0 6px #1a7a30,8px 8px 0 6px #0a2a12;background:#020a04;text-align:center}" +
      "#yyr .t{background:#39ff6a;color:#000;text-shadow:none;text-align:left;padding:4px 10px;font-size:13px}" +
      "#yyr .p{width:110px;margin:0 auto;transform-origin:top center;animation:yyrb 3s ease-in-out infinite}#yyr img{display:block;width:100%;height:min(430px,52vh);object-fit:contain;object-position:top;image-rendering:pixelated}" +
      "#yyr .m{padding:8px 16px;min-height:3.6em}#yyr .m:after{content:'█';animation:yyrc 1s steps(1) infinite}" +
      "#yyr button{font:inherit;background:#000;color:#39ff6a;border:3px solid #39ff6a;padding:8px 14px;margin:6px 0 16px;cursor:pointer}#yyr button:hover,#yyr button:focus{background:#39ff6a;color:#000;text-shadow:none}" +
      "#yyr:after{content:'';position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(transparent 0 2px,rgba(0,0,0,.35) 3px)}" +
      "@keyframes yyrb{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}@keyframes yyrc{50%{opacity:0}}@media(prefers-reduced-motion:reduce){#yyr .p{animation:none}}";
    var el = document.createElement("div"); el.id = "yyr"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", TEXTE);
    el.innerHTML = "<style>" + css + "</style><div class='b'><div class='t'>GERTRUDE-OS&gt; rentree.exe</div><div class='p'><img src='img/rentree.png' alt='Personnage qui se balance au bout d’une corde'></div><div class='m'></div><button type='button'>[ FERMER ] aller à la gare</button></div>";
    document.body.appendChild(el);
    var m = el.querySelector(".m"), i = 0, tape = setInterval(function () { m.textContent = "> " + TEXTE.slice(0, ++i); if (i >= TEXTE.length) clearInterval(tape); }, 35);
    function fermer() { clearInterval(tape); document.removeEventListener("keydown", touche, true); el.remove(); ouvert = false; suite(); }
    function touche(e) { e.stopPropagation(); if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); fermer(); } }
    document.addEventListener("keydown", touche, true);
    var b = el.querySelector("button"); b.onclick = fermer; b.focus();
  };
  /* menu debug du site (159753 puis haut / bas / haut / bas) : bouton pour afficher l'ecran */
  function chercher(racine) {
    var d = racine.querySelector("#yyDebug"); if (d) return d;
    var tous = racine.querySelectorAll("*");
    for (var i = 0; i < tous.length; i++) if (tous[i].shadowRoot && (d = chercher(tous[i].shadowRoot))) return d;
    return null;
  }
  var essais = 0, iv = setInterval(function () {
    if (++essais > 120) return clearInterval(iv);
    var d = chercher(document), box = d && d.querySelector(".yy-debug-box"), fin = box && box.querySelector("#yyDebugClose");
    if (!fin) return;
    clearInterval(iv);
    var b = document.createElement("button"); b.type = "button"; b.textContent = "Afficher l'ecran de rentree";
    b.addEventListener("click", function () { d.classList.remove("yy-show"); window.__yyRentree(function () { if (window.__yyOpenGare) window.__yyOpenGare(); }, true); });
    box.insertBefore(b, fin);
  }, 900);
})();
