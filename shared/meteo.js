/* =====================================================================
   METEO DU SITE : brouillard, tempete, nuit
   ---------------------------------------------------------------------
   Un seul etat par jour, tire a partir de la date : le meme jour donne
   toujours le meme temps, et tout le monde voit la meme chose.

     - brouillard : partout. 1 chance sur 5 les mois ordinaires, jamais
       en ete (juin, juillet, aout), 1 chance sur 2,5 en decembre et
       janvier. Ciel gris, couleurs ternes, assombrissement general.
       Impossible de decoller en montgolfiere sans une lampe de brume
       (en vente au Grand Marche interdimensionnel, donnee au pilote).
     - tempete : au port seulement, 1 chance sur 20. La mer deborde sur
       le quai, le vent fait tanguer la vue, rien n'est possible.
     - nuit : de 19 h a 8 h, comme le reste du site.

   Le rendu passe par un voile pose sur toute la page (aucune scene a
   modifier) : desaturation, teinte froide et assombrissement pour le
   brouillard, multiplication bleu nuit pour la nuit, pluie et eclairs
   pour la tempete.

   API : window.YYMeteo
     .state()                 { brouillard, tempete, nuit, heure, force }
     .brouillard() .tempete() .nuit()
     .volPossible()           { ok, raison: "tempete" | "lampe" | null }
     .volPrendre()            consomme une lampe de brume (si brouillard)
     .volRefus(raison)        explique pourquoi on ne decolle pas
     .lampe()                 nombre de lampes dans l'inventaire
     .force("auto"|"clair"|"brouillard"|"tempete")
     .forceNuit("auto"|"nuit"|"jour")
     .refresh()               recalcule et reaffiche
     .label()                 texte court pour la gazette
   Sauvegarde des forcages : localStorage["yyMeteoForce_v1"],
   localStorage["yyMeteoNuit_v1"] (menu debug).
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYMeteo) return;
  var D = document;
  var FKEY = "yyMeteoForce_v1", NKEY = "yyMeteoNuit_v1";
  var FOG_ORDINARY = 1 / 5, FOG_COLD = 1 / 2.5, STORM = 1 / 20;
  var NIGHT_FROM = 19, NIGHT_TO = 8;
  var LAMP_ID = "lampe", LAMP_PRICE = 1;   /* en Gertrudecoins */

  /* ---------- petits outils ---------- */
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function mul(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function dayKey(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function fogChance(m) { if (m >= 5 && m <= 7) return 0; if (m === 11 || m === 0) return FOG_COLD; return FOG_ORDINARY; }
  function seeded(d) { return mul((d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate()) * 2654435761); }
  var dayCache = { k: null, v: null };
  function nature(d) {
    var k = dayKey(d);
    if (dayCache.k === k) return dayCache.v;
    var R = seeded(d), fog = R() < fogChance(d.getMonth()), storm = R() < STORM;
    dayCache = { k: k, v: { fog: fog, storm: storm } };
    return dayCache.v;
  }

  /* ---------- etat ---------- */
  function force() { var f = ls(FKEY); return f === "clair" || f === "brouillard" || f === "tempete" ? f : "auto"; }
  function forceNuit() { var f = ls(NKEY); return f === "nuit" || f === "jour" ? f : "auto"; }
  function state(d) {
    d = d || new Date();
    var n = nature(d), f = force(), nf = forceNuit(), h = d.getHours();
    var br = f === "brouillard" || (f === "auto" && n.fog);
    var te = f === "tempete" || (f === "auto" && n.storm);
    var nu = nf === "nuit" ? true : nf === "jour" ? false : (h >= NIGHT_FROM || h < NIGHT_TO);
    return { brouillard: br, tempete: te, nuit: nu, heure: h, force: f, forceNuit: nf };
  }
  function brouillard() { return state().brouillard; }
  function tempete() { return state().tempete; }
  function nuit() { return state().nuit; }
  function label() {
    var s = state();
    if (s.tempete) return "tempete sur le port";
    if (s.brouillard) return "brouillard dans les lieux en exterieur";
    if (s.nuit) return "nuit claire";
    return "ciel degage";
  }

  /* ---------- le voile ---------- */
  var CSS = "" +
    /* le voile vit dans le "top layer" (popover manuel) : certaines scenes du site
       montent jusqu'a z-index 2147483647, aucun z-index ne peut passer au-dessus. */
    "#yyMeteo{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;border:0;padding:0;background:transparent;pointer-events:none;z-index:2147483646;overflow:hidden;contain:layout style}" +
    "#yyMeteo:popover-open{display:block}@supports(mix-blend-mode:multiply){#yyMeteo{isolation:auto}}" +
    /* petites fenetres du module */
    ".yyM-ov{position:fixed;inset:0;z-index:2147483647;pointer-events:auto;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(10,14,30,.55);font-family:Georgia,'Times New Roman',serif;color:#2a2118}" +
    ".yyM-bx{width:min(400px,100%);max-height:100%;overflow-y:auto;background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #111;padding:16px}" +
    ".yyM-bx h3{margin:0 0 8px;font-size:17px;letter-spacing:.05em;text-transform:uppercase;color:#a3241a}" +
    ".yyM-bx p{margin:0 0 10px;font-size:14px;line-height:1.5}" +
    ".yyM-bx .yyM-row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px}" +
    ".yyM-bx button{font:700 13px 'Courier New',monospace;letter-spacing:.03em;color:#2b1d14;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:9px 12px;cursor:pointer;min-height:42px}" +
    ".yyM-bx button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}.yyM-bx button.y{background:#ffd84a}" +
    ".yyM-bx .yyM-prix{font:700 13px 'Courier New',monospace;letter-spacing:.04em;color:#2b1d14;background:#e8e2d4;border:2px solid #b9ad98;padding:6px 8px;margin:6px 0}" +
    ".yyM-bx .yyM-msg{font-size:13px;line-height:1.4;color:#7a2a1a;min-height:1.2em;margin-top:6px}" +
    ".yyM-tst{position:fixed;pointer-events:none;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483647;max-width:min(420px,92vw);background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,5px 5px 0 #111;padding:9px 12px;font:13px/1.4 Georgia,serif;color:#2b1d14;animation:yyMIn .2s ease-out}" +
    "@keyframes yyMIn{from{transform:translate(-50%,-10px);opacity:0}to{transform:translate(-50%,0);opacity:1}}";

  var ov = null, styleEl = null;
  function build() {
    if (ov || !D.body) return;
    if (!styleEl) { styleEl = D.createElement("style"); styleEl.id = "yyMeteoStyle"; styleEl.textContent = CSS; (D.head || D.documentElement).appendChild(styleEl); }
    ov = D.createElement("div"); ov.id = "yyMeteo"; ov.setAttribute("aria-hidden", "true");
    try { ov.setAttribute("popover", "manual"); } catch (e) {}
    ov.innerHTML = "";   /* le voile ne sert plus qu'aux fenetres du module */
    D.body.appendChild(ov);
    refresh();
  }
  /* ---------- ou sommes-nous ? ----------
     La meteo ne s'applique qu'aux lieux en exterieur : le port, la foret,
     Fungan, Articleland, le marais, le grand marche interdimensionnel et la
     montagne. L'accueil, la gare, les maisons et les autres lieux couverts
     gardent leur ciel a eux. */
  var OUT = {
    "port-host": "port", "forest-host": "foret", "articleland-host": "articleland",
    "marais-host": "marais", "marre-host": "marais", "marche-host": "marche", "mont-host": "montagnes",
    "ile-host": "ile"
  };
  function hostOf(el) { while (el) { if (el.id && OUT[el.id]) return el.id; el = el.parentElement || null; } return null; }
  function place() {
    var w = window.innerWidth || 0, h = window.innerHeight || 0, pts = [[.5, .28], [.22, .2], [.78, .2], [.5, .5]], i, el, id;
    for (i = 0; i < pts.length; i++) {
      el = null;
      try { el = D.elementFromPoint(Math.round(w * pts[i][0]), Math.round(h * pts[i][1])); } catch (e) {}
      id = el && hostOf(el);
      if (id) return OUT[id];
    }
    /* rien de touche (scene en pointer-events:none) : on prend l'hote exterieur
       le plus haut dans la page, c'est-a-dire le dernier ajoute */
    var kids = D.body ? D.body.children : [], ww = w * .3, hh = h * .3;
    for (i = kids.length - 1; i >= 0; i--) {
      var k = kids[i], ik = k.id;
      if (!ik || !OUT[ik] || !k.getClientRects().length) continue;
      var r = k.getBoundingClientRect();
      if (r.width > ww && r.height > hh) return OUT[ik];   /* un vrai decor plein ecran, pas un reste */
    }
    return null;
  }
  /* ---------- la meteo dessinee dans les decors ----------
     Rien n'est filtre par-dessus la page : chaque lieu en exterieur change son
     propre ciel et assombrit ses propres dessins, sous ses fenetres et ses
     choix. Les boites de dialogue gardent donc leurs couleurs, et l'effet est
     deja la quand on entre : il ne depend que du jour et de l'heure. */

  /* le champ d'etoiles : des points de 1 ou 2 px, toujours les memes */
  function starBg() {
    var r = 7, o = [], i, x, y, sz;
    function nx() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    for (i = 0; i < 88; i++) {
      x = (nx() * 100).toFixed(1); y = (nx() * 96).toFixed(1); sz = nx() < .18 ? 2 : 1;
      o.push("radial-gradient(" + sz + "px " + sz + "px at " + x + "% " + y + "%,#fff,transparent)");
    }
    return o.join(",");
  }
  var STARS = starBg();

  /* bancs de brume : poses dans le decor, au-dessus des dessins et sous les
     fenetres, donc ils cachent une partie de l'image sans toucher aux choix */
  function fogLayer(z) {
    return ".yyMF{position:absolute;inset:0;overflow:hidden;pointer-events:none;display:none;z-index:" + z + "}" +
      ":host([data-yym-brume]) .yyMF{display:block}" +
      ".yyMF i{position:absolute;display:block;border-radius:50%;filter:blur(18px);" +
      "background:radial-gradient(closest-side,rgba(241,244,248,.86),rgba(236,240,245,.5) 48%,rgba(236,240,245,0) 76%);" +
      "animation:yyMFm linear infinite}" +
      ".yyMF i:nth-child(1){width:70%;height:22%;top:4%;animation-duration:74s;animation-delay:-10s;opacity:.7}" +
      ".yyMF i:nth-child(2){width:52%;height:15%;top:24%;animation-duration:52s;animation-delay:-30s;opacity:.54}" +
      ".yyMF i:nth-child(3){width:84%;height:18%;top:42%;animation-duration:91s;animation-delay:-48s;opacity:.4}" +
      ".yyMF i:nth-child(4){width:40%;height:12%;top:60%;animation-duration:41s;animation-delay:-18s;opacity:.32}" +
      "@keyframes yyMFm{from{transform:translateX(-85%)}to{transform:translateX(185%)}}";
  }
  var FOG_HTML = '<div class="yyMF"><i></i><i></i><i></i><i></i></div>';

  /* ce que chaque decor devient la nuit et dans la brume */
  function sceneCss(id) {
    var css = "", dim = "";
    if (id === "forest-host") {
      css += ":host([data-yym-nuit]) .fo{background:linear-gradient(to bottom,#03050c 0,#050a16 40%,#070d1c 62%,#0a1420 62%)}" +
        ":host([data-yym-nuit]) .fo:before{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;background-image:" + STARS + ";background-repeat:no-repeat;background-size:100% 100%;" +
        "-webkit-mask-image:linear-gradient(#000 0 36%,rgba(0,0,0,.45) 50%,transparent 62%);mask-image:linear-gradient(#000 0 36%,rgba(0,0,0,.45) 50%,transparent 62%)}" +
        ":host([data-yym-brume]) .fo{background:linear-gradient(to bottom,#a6adb8 0,#b8bec7 40%,#c3c8ce 62%,#6d7a62 62%)}" +
        ":host([data-yym-nuit]) .fo-sun,:host([data-yym-brume]) .fo-sun,:host([data-yym-nuit]) .fo-beams,:host([data-yym-brume]) .fo-beams{display:none}" +
        ":host([data-yym-nuit]) .fo-layer,:host([data-yym-nuit]) .fo-ground,:host([data-yym-nuit]) .fo-it,:host([data-yym-nuit]) .fo-front,:host([data-yym-nuit]) .fo-cloud{filter:brightness(.34) saturate(.72)}" +
        ":host([data-yym-brume]) .fo-layer,:host([data-yym-brume]) .fo-ground,:host([data-yym-brume]) .fo-it,:host([data-yym-brume]) .fo-front,:host([data-yym-brume]) .fo-cloud{filter:brightness(.9) saturate(.55)}" +
        /* le voyage en montgolfiere vers Fungan et Articleland a son propre ciel */
        ":host([data-yym-nuit]) .fo-ride{background:linear-gradient(to bottom,#03050c 0,#060b18 45%,#08101e 45%)}" +
        ":host([data-yym-nuit]) .fo-ride:before{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;background-image:" + STARS + ";background-repeat:no-repeat;background-size:100% 100%;" +
        "-webkit-mask-image:linear-gradient(#000 0 30%,rgba(0,0,0,.5) 40%,transparent 45%);mask-image:linear-gradient(#000 0 30%,rgba(0,0,0,.5) 40%,transparent 45%)}" +
        ":host([data-yym-nuit]) .fo-rl,:host([data-yym-nuit]) .fo-rdb{filter:brightness(.4) saturate(.7)}" +
        ":host([data-yym-brume]) .fo-ride{background:linear-gradient(to bottom,#a6adb8 0,#bcc2cb 45%,#6d7a62 45%)}" +
        ":host([data-yym-brume]) .fo-rl,:host([data-yym-brume]) .fo-rdb{filter:brightness(.9) saturate(.5)}" +
        fogLayer(3);
      return css + nuitBrume(id);
    }
    if (id === "marais-host") {
      css += ":host([data-yym-nuit]) .m{background:linear-gradient(#04060e 0,#060b18 48%,#080e1c 62%,#0a1420 62%)}" +
        ":host([data-yym-nuit]) .m:before{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;background-image:" + STARS + ";background-repeat:no-repeat;background-size:100% 100%;" +
        "-webkit-mask-image:linear-gradient(#000 0 34%,rgba(0,0,0,.45) 48%,transparent 62%);mask-image:linear-gradient(#000 0 34%,rgba(0,0,0,.45) 48%,transparent 62%)}" +
        ":host([data-yym-brume]) .m{background:linear-gradient(#a6adb8 0,#b8bec7 40%,#c3c8ce 62%,#5e6a52 62%)}" +
        ":host([data-yym-nuit]) .sun,:host([data-yym-brume]) .sun{display:none}" +
        ":host([data-yym-nuit]) .fog{display:none}" +
        ":host([data-yym-nuit]) .par,:host([data-yym-nuit]) .it,:host([data-yym-nuit]) .sol{filter:brightness(.34) saturate(.72)}" +
        ":host([data-yym-brume]) .par,:host([data-yym-brume]) .it,:host([data-yym-brume]) .sol{filter:brightness(.9) saturate(.55)}" +
        fogLayer(95);
      return css + nuitBrume(id);
    }
    if (id === "mont-host") {
      css += ":host([data-yym-nuit]) .mn-world{background:linear-gradient(to top,#0b1622 0%,#091320 14%,#070e1b 38%,#050a14 62%,#03060e 84%,#02040a 100%)}" +
        ":host([data-yym-nuit]) .mn-world:before{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;background-image:" + STARS + ";background-repeat:no-repeat;background-size:100% 100%;" +
        "-webkit-mask-image:linear-gradient(#000 0 30%,rgba(0,0,0,.4) 44%,transparent 56%);mask-image:linear-gradient(#000 0 30%,rgba(0,0,0,.4) 44%,transparent 56%)}" +
        ":host([data-yym-brume]) .mn-world{background:linear-gradient(to top,#c9cfd7 0%,#c3c9d1 14%,#bac0c9 38%,#afb6c0 62%,#a6aeba 84%,#9ea6b2 100%)}" +
        ":host([data-yym-nuit]) .mn-world svg{filter:brightness(.36) saturate(.72)}" +
        ":host([data-yym-brume]) .mn-world svg{filter:brightness(.92) saturate(.5)}" +
        fogLayer(3);
      return css + nuitBrume(id);
    }
    if (id === "articleland-host") {
      css += ":host([data-yym-nuit]) #vsky{background:linear-gradient(to bottom,#03050c 0,#050a16 55%,#070d1c 100%)}" +
        ":host([data-yym-nuit]) #vsky:after{content:'';position:absolute;inset:0;background-image:" + STARS + ";background-repeat:no-repeat;background-size:100% 100%;" +
        "-webkit-mask-image:linear-gradient(#000 0 45%,rgba(0,0,0,.4) 62%,transparent 80%);mask-image:linear-gradient(#000 0 45%,rgba(0,0,0,.4) 62%,transparent 80%)}" +
        ":host([data-yym-brume]) #vsky{background:linear-gradient(to bottom,#a6adb8 0,#bcc2cb 60%,#c8cdd3 100%)}" +
        ":host([data-yym-nuit]) #sky,:host([data-yym-nuit]) #sky2,:host([data-yym-brume]) #sky,:host([data-yym-brume]) #sky2{display:none}" +
        ":host([data-yym-nuit]) #vsun,:host([data-yym-brume]) #vsun{display:none}" +
        ":host([data-yym-nuit]) #bg,:host([data-yym-nuit]) #bg2,:host([data-yym-nuit]) #parFar,:host([data-yym-nuit]) #parMid,:host([data-yym-nuit]) .deco,:host([data-yym-nuit]) .bld .art{filter:brightness(.36) saturate(.74)}" +
        ":host([data-yym-brume]) #bg,:host([data-yym-brume]) #bg2,:host([data-yym-brume]) #parFar,:host([data-yym-brume]) #parMid,:host([data-yym-brume]) .deco,:host([data-yym-brume]) .bld .art{filter:brightness(.92) saturate(.55)}" +
        fogLayer(4);
      return css + nuitBrume(id);
    }
    if (id === "ile-host") {
      /* l'ile dessine son propre ciel dans son canvas : ici on s'occupe du
         voyage en montgolfiere, du sable et du filtre de brume */
      css += ":host([data-yym-nuit]) .fly{background:linear-gradient(#03050c 0,#060b18 55%,#091220 70%)}" +
        ":host([data-yym-nuit]) .fly:before{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;background-image:" + STARS + ";background-repeat:no-repeat;background-size:100% 100%;" +
        "-webkit-mask-image:linear-gradient(#000 0 42%,rgba(0,0,0,.45) 62%,transparent 80%);mask-image:linear-gradient(#000 0 42%,rgba(0,0,0,.45) 62%,transparent 80%)}" +
        ":host([data-yym-brume]) .fly{background:linear-gradient(#a6adb8 0,#b8bec7 55%,#c3c8ce 70%)}" +
        ":host([data-yym-nuit]) .f-sun,:host([data-yym-brume]) .f-sun{display:none}" +
        ":host([data-yym-nuit]) .f-sea,:host([data-yym-nuit]) .f-isle,:host([data-yym-nuit]) .f-cloud{filter:brightness(.36) saturate(.7)}" +
        ":host([data-yym-brume]) .f-sea,:host([data-yym-brume]) .f-isle,:host([data-yym-brume]) .f-cloud{filter:brightness(.9) saturate(.5)}" +
        ":host([data-yym-brume]) #ic{filter:brightness(.9) saturate(.52)}" +
        fogLayer(3);
      return css + nuitBrume(id);
    }
    if (id === "marche-host") {
      /* le marche a deja son propre ciel et ses etoiles : on l'assombrit seulement */
      css += ":host([data-yym-nuit]) #skyc{filter:brightness(.24) saturate(.78)!important}:host([data-yym-nuit]) #world{filter:brightness(.36) saturate(.85)!important}" +
        ":host([data-yym-brume]) #skyc{filter:brightness(.92) saturate(.45)!important}:host([data-yym-brume]) #world{filter:brightness(.9) saturate(.55)!important}";
      return css + nuitBrume(id);
    }
    return css + nuitBrume(id);
  }
  /* la nuit et le brouillard ensemble : un ciel de nuit gris et bas, sans
     etoiles, et des couleurs entre les deux. Les selecteurs a deux attributs
     l'emportent sur ceux qui n'en ont qu'un, quel que soit l'ordre. */
  function nuitBrume(id) {
    var d = ":host([data-yym-nuit][data-yym-brume]) ";
    if (id === "forest-host") return d + ".fo{background:linear-gradient(to bottom,#141922 0,#181e27 40%,#1c222a 62%,#131a17 62%)}" +
      d + ".fo:before{display:none}" +
      d + ".fo-layer," + d + ".fo-ground," + d + ".fo-it," + d + ".fo-front," + d + ".fo-cloud{filter:brightness(.46) saturate(.6)}" +
      d + ".fo-ride{background:linear-gradient(to bottom,#141922 0,#1a2029 45%,#131a17 45%)}" +
      d + ".fo-rl," + d + ".fo-rdb{filter:brightness(.5) saturate(.55)}";
    if (id === "marais-host") return d + ".m{background:linear-gradient(#141922 0,#181e27 48%,#1c222a 62%,#131a17 62%)}" +
      d + ".m:before{display:none}" +
      d + ".par," + d + ".it," + d + ".sol{filter:brightness(.46) saturate(.6)}";
    if (id === "mont-host") return d + ".mn-world{background:linear-gradient(to top,#161b23 0%,#171c24 14%,#161b23 38%,#141922 62%,#12171e 84%,#0f141a 100%)}" +
      d + ".mn-world:before{display:none}" +
      d + ".mn-world svg{filter:brightness(.48) saturate(.6)}";
    if (id === "articleland-host") return d + "#vsky{background:linear-gradient(to bottom,#151a22 0,#1a1f27 55%,#1e232b 100%)}" +
      d + "#vsky:after{display:none}" +
      d + "#bg," + d + "#bg2," + d + "#parFar," + d + "#parMid," + d + ".deco," + d + ".bld .art{filter:brightness(.48) saturate(.62)}";
    if (id === "marche-host") return d + "#skyc{filter:brightness(.42) saturate(.5)!important}" + d + "#world{filter:brightness(.5) saturate(.52)!important}";
    if (id === "ile-host") return d + ".fly{background:linear-gradient(#181d25 0,#1c222a 55%,#20262e 70%)}" + d + ".fly:before{display:none}" +
      d + ".f-sea," + d + ".f-isle," + d + ".f-cloud{filter:brightness(.5) saturate(.55)}";
    return "";
  }
  var DECORS = ["forest-host", "marais-host", "mont-host", "articleland-host", "marche-host", "ile-host"];
  var FOG_IN = { "forest-host": ".fo", "marais-host": ".m", "mont-host": ".mn", "articleland-host": "#world", "ile-host": ".isle" };
  function decorReady(h) {
    if (!h.shadowRoot) return;
    var sr = h.shadowRoot;
    if (sr.querySelector("style[data-yym-meteo]")) return;
    var st = D.createElement("style");
    st.setAttribute("data-yym-meteo", "1");
    st.textContent = sceneCss(h.id);
    sr.insertBefore(st, sr.firstChild);
    var bin = FOG_IN[h.id], box = bin ? sr.querySelector(bin) : null;
    if (box && !box.querySelector(".yyMF")) box.insertAdjacentHTML("beforeend", FOG_HTML);
  }
  /* la meteo s'applique a tous les decors en exterieur, ouverts ou non :
     l'effet est donc deja en place des qu'on entre, sans delai. */
  function applyMeteo() {
    var st = state(), i, h;
    for (i = 0; i < DECORS.length; i++) {
      h = D.getElementById(DECORS[i]); if (!h) continue;
      decorReady(h);
      if (st.nuit) h.setAttribute("data-yym-nuit", "1"); else h.removeAttribute("data-yym-nuit");
      if (st.brouillard) h.setAttribute("data-yym-brume", "1"); else h.removeAttribute("data-yym-brume");
    }
  }
  function armDecors() {
    var i, h;
    for (i = 0; i < DECORS.length; i++) {
      h = D.getElementById(DECORS[i]);
      if (!h || !h.shadowRoot || h.__yyWatch) continue;
      h.__yyWatch = 1;
      try {
        new MutationObserver(function () { setTimeout(applyMeteo, 30); })
          .observe(h.shadowRoot, { childList: true });
      } catch (e) {}
    }
  }
  function veilOpen() { try { return ov.matches(":popover-open"); } catch (e) { return false; } }
  function showVeil() { try { if (!veilOpen()) ov.showPopover(); } catch (e) {} }
  function hideVeil() { try { if (veilOpen()) ov.hidePopover(); } catch (e) {} }
  function paint(e) {
    /* plus de filtre sur la page : les decors se peignent eux-memes la meteo */
    if (!ov.querySelector(".yyM-ov") && !ov.querySelector(".yyM-tst")) hideVeil();
  }
  /* un decor qui s'ouvre apres coup doit recevoir la meteo tout de suite */
  var bodyWatch = false;
  function armBody() {
    if (bodyWatch || !D.body) return;
    bodyWatch = true;
    try { new MutationObserver(function () { setTimeout(applyMeteo, 30); }).observe(D.body, { childList: true }); } catch (e) {}
  }
  function refresh() {
    if (!ov) return;
    applyMeteo(); armDecors(); armBody();
    var e = state();
    paint(e);
    try { window.dispatchEvent(new CustomEvent("yymeteo", { detail: e })); } catch (err) {}
  }

  /* ---------- petites fenetres ---------- */
  var panel = null;
  function closePanel() { if (panel && panel.parentNode) panel.parentNode.removeChild(panel); panel = null; }
  function openPanel(html) {
    closePanel();
    panel = D.createElement("div"); panel.className = "yyM-ov"; panel.innerHTML = '<div class="yyM-bx">' + html + '</div>';
    if (ov) { showVeil(); ov.appendChild(panel); } else D.body.appendChild(panel);
    var bx = panel.querySelector(".yyM-bx");
    panel.addEventListener("pointerdown", function (e) { if (e.target === panel) closePanel(); });
    return bx;
  }
  function toast(txt) {
    if (window.YYQuest && window.YYQuest.toast) { try { window.YYQuest.toast(txt, "tro", 5200); return; } catch (e) {} }
    var t = D.createElement("div"); t.className = "yyM-tst"; t.textContent = txt;
    if (ov) { showVeil(); ov.appendChild(t); } else D.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 5200);
  }

  /* ---------- la lampe de brume ---------- */
  function lampe() { try { return window.YYInv ? window.YYInv.count(LAMP_ID) : 0; } catch (e) { return 0; } }
  function coins() {
    var o = null; try { o = JSON.parse(ls("yyGertrudeCoin")); } catch (e) {}
    var gc = o && isFinite(o.gc) && o.gc > 0 ? Math.floor(o.gc) : 0, y = o && isFinite(o.yole) && o.yole > 0 ? Math.floor(o.yole) : 0;
    return { gc: gc, yole: y };
  }
  function writeCoins(w) { lset("yyGertrudeCoin", JSON.stringify({ gc: w.gc, yole: w.yole })); }

  function volPossible() {
    var s = state();
    if (s.tempete) return { ok: false, raison: "tempete" };
    if (s.brouillard && lampe() < 1) return { ok: false, raison: "lampe" };
    return { ok: true, raison: null };
  }
  function volRefus(raison) {
    if (raison === "tempete") {
      var b1 = openPanel('<h3>La tempete</h3><p>Aucun ballon ne decolle par ce temps. Le pilote tient les cordes a deux mains et vous conseille de revenir quand la mer se sera calmee.</p><p>Le port est ferme jusqu\'a nouvel ordre, ce qui est une facon polie de dire qu\'il est inonde.</p><div class="yyM-row"><button id="yyMok" class="y" type="button">Attendre</button></div>');
      b1.querySelector("#yyMok").onclick = closePanel;
      return;
    }
    var b2 = openPanel('<h3>Brouillard</h3><p>Le pilote refuse de decoller : on ne voit pas le bout de la nacelle, et il tient a ses ballons.</p><p>Il lui faut une <b>lampe de brume</b>, en vente au <b>Grand Marche interdimensionnel</b>. Achetez-la, revenez, et donnez-la au moment de monter : il l\'accrochera a la nacelle.</p><div class="yyM-row"><button id="yyMok" class="y" type="button">Fermer</button></div>');
    b2.querySelector("#yyMok").onclick = closePanel;
  }
  function volPrendre() {
    if (!brouillard()) return true;
    if (!window.YYInv || lampe() < 1) return false;
    window.YYInv.remove(LAMP_ID, 1);
    toast("Vous donnez une lampe de brume au pilote. Il l'accroche a la nacelle et accepte de decoller.");
    return true;
  }

  /* ---------- le bazar des brumes (Grand Marche) ---------- */
  function bazar() {
    var c = coins(), n = lampe();
    var bx = openPanel('<h3>Le Bazar des Brumes</h3><p>« Une lampe pour les jours sans visibilite. Elle eclaire peu, mais elle rassure les pilotes, ce qui revient au meme. »</p>' +
      '<div class="yyM-prix">Lampe de brume : ' + LAMP_PRICE + ' Gertrudecoin' + (LAMP_PRICE > 1 ? "s" : "") + '</div>' +
      '<p style="font-size:13px;color:#555">Votre bourse : ' + c.gc + ' Gertrudecoin' + (c.gc > 1 ? "s" : "") + ' et ' + c.yole + ' yole' + (c.yole > 1 ? "s" : "") + '. Vous en avez ' + n + ' sur vous.</p>' +
      '<div class="yyM-msg" id="yyMmsg"></div><div class="yyM-row"><button id="yyMx" type="button">Sortir</button><button id="yyMbuy" class="y" type="button">Acheter une lampe</button></div>');
    var msg = bx.querySelector("#yyMmsg");
    bx.querySelector("#yyMx").onclick = closePanel;
    bx.querySelector("#yyMbuy").onclick = function () {
      var w = coins();
      if (w.gc < LAMP_PRICE) { msg.textContent = "Il vous manque des Gertrudecoins. Le bureau de change du marche accepte les cookies."; return; }
      if (!window.YYInv) { msg.textContent = "L'inventaire n'est pas disponible ici."; return; }
      if (window.YYInv.room(LAMP_ID) < 1 && lampe() >= 32) { msg.textContent = "Votre inventaire est plein."; return; }
      w.gc -= LAMP_PRICE; writeCoins(w);
      window.YYInv.add(LAMP_ID, 1);
      msg.textContent = "Achetee. Une lampe de brume de plus.";
      var b = bx.querySelector("#yyMbuy"); if (b) b.textContent = "Acheter une autre lampe";
      var p = bx.querySelector(".yyM-prix"); if (p) p.textContent = "Lampe de brume : " + LAMP_PRICE + " Gertrudecoin" + (LAMP_PRICE > 1 ? "s" : "");
      var bal = bx.querySelectorAll("p")[1];
      if (bal) bal.textContent = "Votre bourse : " + w.gc + " Gertrudecoin" + (w.gc > 1 ? "s" : "") + " et " + w.yole + " yole" + (w.yole > 1 ? "s" : "") + ". Vous en avez " + lampe() + " sur vous.";
    };
  }
  function registerShop() {
    var shops = window.__marcheShops = window.__marcheShops || [];
    if (shops[7] && shops[7].yyMeteo) return;
    shops[7] = { name: "Le Bazar des Brumes", note: "lampes pour les jours sans visibilite", onClick: bazar, yyMeteo: true };
  }

  /* ---------- API ---------- */
  window.YYMeteo = {
    state: state, brouillard: brouillard, tempete: tempete, nuit: nuit, label: label,
    volPossible: volPossible, volRefus: volRefus, volPrendre: volPrendre,
    lampe: lampe, bazar: bazar, refresh: refresh,
    place: place, appliquer: refresh,
    force: function (v) { lset(FKEY, v && v !== "auto" ? v : null); refresh(); return state().force; },
    forceNuit: function (v) { lset(NKEY, v && v !== "auto" ? v : null); refresh(); return state().forceNuit; },
    price: LAMP_PRICE
  };

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", function () { build(); registerShop(); });
  else { build(); registerShop(); }
  setInterval(refresh, 60000);   /* le passage jour/nuit se fait tout seul */
  /* un decor construit plus tard (premiere ouverture) est repris tout de suite */
  try {
    new MutationObserver(function () { applyMeteo(); armDecors(); })
      .observe(D.body, { childList: true });
  } catch (e) {}
})();
