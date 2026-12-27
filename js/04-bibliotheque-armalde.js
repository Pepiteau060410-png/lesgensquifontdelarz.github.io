/* Bibliotheque d'Armalde, integree */

/* ==========================================================================
   \u2605\u2605\u2605  SECTION A MODIFIER  \u2605\u2605\u2605
   ========================================================================== */
/* \u2605\u2605\u2605  FIN DE LA SECTION A MODIFIER  \u2605\u2605\u2605 ================================== */

/* Racine du site, deduite de l'emplacement de ce fichier : permet d'ouvrir les
   pages du dossier bibliotheque/ depuis n'importe quelle page du site. */
var YY_BIB_ROOT = (function () {
  var s = document.currentScript && document.currentScript.src;
  if (!s) {   /* filet de securite : on retrouve le script dans la page */
    var ss = document.getElementsByTagName("script"), i;
    for (i = 0; i < ss.length; i++) if (/04-bibliotheque-armalde\.js/.test(ss[i].src || "")) s = ss[i].src;
  }
  return s ? s.replace(/js\/[^/]*$/, "") : location.href.replace(/[^/]*([?#].*)?$/, "");
})();

window.__openBiblio = function (onClose, SAGE_IMG) {
  "use strict";
  if (document.getElementById("armalde-library")) return;
var TITLE = "Bibliotheque d'Armalde";
var ARMALDE_TEXT = "Bienvenue dans ma bibliotheque. Certains livres sont magiques et pourraient te teleporter a un endroit aleatoire du monde des Yole Yole si tu les ouvres. Prends garde ! D'autres contiennent des informations sur notre monde.";
var OPEN_IN_NEW_TAB = false;   /* (inutilise : les articles s'ouvrent dans un lecteur integre avec bouton retour) */
     /* true = l'article s'ouvre dans un nouvel onglet */
var ONLY_LINKS_IN = "";          /* optionnel : selecteur CSS qui contient les liens d'articles (ex. "#liste-articles") */
var EXCLUDE = ["/articles", "/panier", "/recommander", "/contact", "/signaler", "/confidentialite", "/rss", "/inscription", "/recuperer-mon-compte", "/connexion", "/commentaires", "/livre-d-or", "/forum", "/plan", "/rechercher", "/archives", "/mentions-legales", "/accueil", "/index"];
var FALLBACK_BOOKS = [   /* toujours affiches, les autres articles sont ajoutes automatiquement */
  { title: "Marre aux canards",      url: "https://lesgensquifontdelarz.blog4ever.com/marre-aux-canards" },
  { title: "S*x shop",               url: "https://lesgensquifontdelarz.blog4ever.com/sx-shop" },
  /* pages ecrites pour le site : un fichier HTML par livre, dans le dossier bibliotheque/ */
  { title: "Aracnus Pixelanus",      url: YY_BIB_ROOT + "bibliotheque/aracnus-pixelanus.html" }
];
  var oHtml = document.documentElement.style.overflow, oBody = document.body.style.overflow, alive = true, timers = [], onKey, onResize, onMsg;
  var CSS = `
  :host { all: initial; --ink: #2b1d14; }
  * { box-sizing: border-box; }
  #lib { position: fixed; inset: 0; z-index: 2147483647; background: #3a2414; font-family: 'Courier New', Courier, monospace; color: #000; line-height: normal; -webkit-tap-highlight-color: transparent; }
  #lib button { margin: 0; text-transform: none; }
  #scroll { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; scrollbar-color: #c7a874 #2e1d12; }
  #scroll::-webkit-scrollbar { width: 14px; } #scroll::-webkit-scrollbar-track { background: #2e1d12; }
  #scroll::-webkit-scrollbar-thumb { background: #c7a874; border: 3px solid var(--ink); }
  #wall { position: relative; background: repeating-linear-gradient(90deg, #4a3020 0 46px, #3e281a 46px 48px); }

  #head { position: relative; height: calc(var(--u) * 30); display: flex; align-items: center; justify-content: center; background: linear-gradient(#1d1008, #3a2414); border-bottom: 4px solid var(--ink); }
  #head h1 { margin: 0; width: 90%; text-align: center; font-size: clamp(1.7rem, 6vw, 4.2rem); letter-spacing: .06em; color: #ffd84a; text-transform: uppercase;
    text-shadow: 3px 0 var(--ink), -3px 0 var(--ink), 0 3px var(--ink), 0 -3px var(--ink), 3px 3px var(--ink), -3px 3px var(--ink), 3px -3px var(--ink), -3px -3px var(--ink), 6px 6px 0 #a3241a, 7px 7px 0 var(--ink); }
  .lamp { position: absolute; top: 0; left: var(--x); width: 3px; height: calc(var(--u) * 7); background: var(--ink); }
  .lamp::after { content: ""; position: absolute; left: -9px; top: 100%; width: 21px; height: 24px; background: #ffd84a; border: 3px solid var(--ink); box-shadow: 0 0 26px 10px rgba(255,200,90,.45); animation: flick 2.6s steps(2) infinite alternate; }
  @keyframes flick { to { box-shadow: 0 0 20px 6px rgba(255,200,90,.35); } }

  .sh { display: flex; justify-content: center; padding-top: calc(var(--u) * 3); }
  .bay { width: var(--bay); flex: none; margin-left: -3px; border: 3px solid var(--ink); border-bottom: 0; background: linear-gradient(#24150a, #32200f); box-shadow: inset 6px 0 0 rgba(0,0,0,.35), inset -6px 0 0 rgba(0,0,0,.35); }
  .bks { height: calc(var(--u) * 46); padding: 0 calc(var(--u) * 2); display: flex; align-items: flex-end; }
  .board { height: calc(var(--u) * 4); background: #9a6a3a; border-top: 3px solid var(--ink); box-shadow: inset 0 3px 0 #b98450, inset 0 -3px 0 #6e4524; margin: 0 -3px; border-left: 3px solid var(--ink); border-right: 3px solid var(--ink); }

  .bk { flex: none; position: relative; display: block; padding: 0; width: calc(var(--u) * var(--w)); height: calc(var(--u) * var(--h)); margin: 0 calc(var(--u) * .3) 0 0; background: var(--c);
    border: 3px solid var(--ink); border-bottom: 0; box-shadow: inset 3px 0 0 rgba(255,255,255,.22), inset -3px 0 0 rgba(0,0,0,.28); transform-origin: bottom left; font: inherit; }
  .bk::before, .bk::after { content: ""; position: absolute; left: 0; right: 0; height: calc(var(--u) * 1.6); background: var(--b, rgba(255,255,255,.3)); border-top: 3px solid var(--ink); border-bottom: 3px solid var(--ink); }
  .bk::before { top: calc(var(--u) * 4); } .bk::after { bottom: calc(var(--u) * 4); }
  .bk i { position: absolute; left: 18%; right: 18%; top: calc(50% - var(--u) * 3); height: calc(var(--u) * 6); background: #efdcbc; border: 3px solid #3a2615; }
  .bk.lean { transform: rotate(-9deg); margin-right: calc(var(--u) * 3); }

  .art { cursor: pointer; filter: drop-shadow(0 0 5px rgba(255,216,74,.55)); transition: transform .12s steps(3, end); }
  .art s { position: absolute; left: 50%; top: calc(var(--u) * -4); width: 3px; height: 3px; background: #fff6b8; box-shadow: 3px 0 #fff6b8, -3px 0 #fff6b8, 0 3px #fff6b8, 0 -3px #fff6b8; animation: tw 1.4s steps(2) infinite; }
  @keyframes tw { 50% { opacity: .15; } }
  .art:hover { transform: translateY(calc(var(--u) * -1.5)); }
  .art.sel, .art:focus-visible { transform: translateY(calc(var(--u) * -3)); z-index: 5; outline: 0; }
  .art:focus-visible { outline: 3px dashed #ffd84a; outline-offset: 4px; }
  .art.open { transform: translateY(calc(var(--u) * -4)) scale(1.3); }
  .sign { display: none; position: absolute; left: 50%; bottom: calc(100% + 14px); transform: translateX(-50%); width: max-content; max-width: min(70vw, 340px); isolation: isolate; z-index: 6;
    padding: 6px 14px; background: #efdcbc; color: #3a2615; border: 3px solid #3a2615; box-shadow: inset 0 -3px 0 #d9c196, 3px 3px 0 rgba(0,0,0,.25);
    font-weight: bold; font-size: clamp(.7rem, 1.7vw, .9rem); line-height: 1.25; letter-spacing: .06em; text-transform: uppercase; text-align: center; cursor: pointer; }
  .sign small { display: block; margin-top: 3px; font-size: .78em; color: #a3241a; letter-spacing: .04em; }
  .sign::before, .sign::after { content: ""; position: absolute; top: 6px; width: 15px; height: 100%; background: #c7a874; z-index: -1; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 45% 50%); }
  .sign::before { left: -17px; } .sign::after { right: -17px; transform: scaleX(-1); }
  .art.sel .sign, .art:focus-visible .sign { display: block; }

  #floor { height: calc(var(--u) * 18); border-top: 4px solid var(--ink); background: repeating-linear-gradient(90deg, #4a3020 0 calc(var(--u) * 20), #3a2416 calc(var(--u) * 20) calc(var(--u) * 20 + 3px)); }
  #floor div { width: min(60%, 520px); height: calc(var(--u) * 7); margin: calc(var(--u) * 4) auto 0; border: 3px solid var(--ink); background: repeating-linear-gradient(90deg, #a3241a 0 18px, #7a1a12 18px 24px); box-shadow: 4px 4px 0 rgba(0,0,0,.35); }

  #motes { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 4; }
  #motes b { position: absolute; bottom: -10px; width: 3px; height: 3px; background: rgba(255,230,160,.55); animation: up var(--d) linear infinite; animation-delay: var(--t); }
  @keyframes up { to { transform: translateY(-110vh); } }

  #snd { position: absolute; top: 12px; right: 28px; z-index: 12; width: 44px; height: 44px; border-radius: 50%; border: 3px solid var(--ink); background: #f4efe3; color: var(--ink); font-size: 20px; cursor: pointer; box-shadow: 3px 3px 0 var(--ink); display: flex; align-items: center; justify-content: center; }
  #snd:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 var(--ink); } #snd.off { background: #d9d0c0; color: #8a7a68; }

  #veil { position: absolute; inset: 0; z-index: 10; background: rgba(0,0,0,.5); opacity: 0; pointer-events: none; transition: opacity .4s; }
  #veil.on { opacity: 1; pointer-events: auto; }
  #arm { position: absolute; left: 0; right: 0; bottom: 0; z-index: 11; display: flex; align-items: flex-end; justify-content: center; gap: clamp(8px, 2vw, 24px); padding: 0 10px; pointer-events: none; opacity: 0; transform: translateY(40px); transition: opacity .5s, transform .5s; }
  #arm.on { opacity: 1; transform: none; } #arm.on #box { pointer-events: auto; }
  #armImg { flex: none; height: clamp(150px, 46vh, 330px); width: auto; image-rendering: pixelated; filter: drop-shadow(0 8px 0 rgba(0,0,0,.35)); transform-origin: bottom center; animation: breathe 3.2s ease-in-out infinite; }
  @keyframes breathe { 50% { transform: scaleY(1.015); } }
  #box { position: relative; width: min(560px, calc(100vw - 170px)); margin-bottom: clamp(14px, 6vh, 50px); padding: 18px 22px 16px; background: #f7f3ea; border: 4px solid var(--ink);
    box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 var(--ink); font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; cursor: pointer; }
  #box::before { content: ""; position: absolute; left: -13px; bottom: 34px; width: 18px; height: 18px; background: #f7f3ea; border-left: 4px solid var(--ink); border-bottom: 4px solid var(--ink); transform: rotate(45deg); }
  .nm { font: 700 15px Georgia, serif; letter-spacing: .12em; color: #1f4f9a; text-transform: uppercase; margin-bottom: 8px; }
  #tx { font-size: clamp(1rem, 2.4vw, 1.2rem); line-height: 1.6; color: #2a2118; }
  #tx .r { visibility: hidden; } #tx.typing .t::after { content: "\u258c"; margin-left: 2px; animation: blink 1s steps(2) infinite; }
  @keyframes blink { 50% { opacity: 0; } }
  .ac { display: flex; justify-content: flex-end; margin-top: 12px; }
  .pbtn { font-family: Georgia, 'Times New Roman', serif; font-size: 14px; letter-spacing: .05em; color: var(--ink); background: #f4efe3; border: 3px solid var(--ink); padding: 10px 18px; cursor: pointer; box-shadow: 3px 3px 0 var(--ink); }
  .pbtn:hover { background: #fffaf0; } .pbtn:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 var(--ink); }
  @media (max-width: 640px) {
    #armImg { height: clamp(110px, 24vh, 170px); }
    #box { width: calc(100vw - 120px); padding: 12px 14px; margin-bottom: 10px; } #tx { font-size: .92rem; line-height: 1.5; }
  }

  #lib { height: 100%; }
  #back { position: absolute; top: calc(12px + env(safe-area-inset-top)); left: calc(12px + env(safe-area-inset-left)); z-index: 12; }
  #snd { top: calc(12px + env(safe-area-inset-top)); right: calc(14px + env(safe-area-inset-right)); }
  #reader { position: absolute; inset: 0; z-index: 20; background: #1d1008; display: flex; flex-direction: column; }
  #reader[hidden] { display: none; }
  #rbar { flex: none; display: flex; gap: 10px; align-items: center; justify-content: space-between; padding: 8px 10px; padding-top: calc(8px + env(safe-area-inset-top)); background: #3a2414; border-bottom: 4px solid var(--ink); }
  #rext { color: #ffd84a; font: 700 12px Georgia, serif; text-decoration: underline; text-align: right; }
  #rframe { flex: 1; min-height: 0; width: 100%; border: 0; background: #fff; }
  #rerr { position: absolute; left: 0; right: 0; bottom: 0; top: 52px; z-index: 3; display: flex; flex-direction: column; gap: 12px; align-items: center; justify-content: center;
    padding: 22px 18px; text-align: center; background: #f4efe3; color: #2b1d14; font-family: 'Courier New', Courier, monospace; overflow-y: auto; }
  #rerr[hidden] { display: none; }
  #rerr p { margin: 0; font-size: 14px; line-height: 1.5; max-width: 470px; }
  #rerr code { display: block; margin-top: 6px; padding: 6px 8px; font-size: 12px; word-break: break-all; background: #efdcbc; border: 2px solid #2b1d14; }
  #rerr a { color: #1f4f9a; font-weight: 700; font-size: 13px; }
  .pbtn:focus-visible, #snd:focus-visible, #rext:focus-visible { outline: 3px dashed #ffd84a; outline-offset: 3px; }
  @media (max-width: 640px) {
    #head { padding-top: 56px; height: calc(var(--u) * 30 + 56px); } #head h1 { font-size: 1.45rem; }
    #back { font-size: 13px; padding: 9px 12px; }
  }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }`;

  var HTML = '<div id="lib"><div id="scroll"><div id="wall"></div></div><div id="motes"></div>' +
    '<button class="pbtn" id="back" aria-label="Retour">\u25c0\ufe0e Retour</button>' +
    '<div id="reader" hidden><div id="rbar"><button class="pbtn" id="rback">\u25c0\ufe0e Retour a la bibliotheque</button><a id="rext" target="_blank" rel="noopener">Ouvrir dans un onglet \u2197\ufe0e</a></div><iframe id="rframe" title="Article"></iframe>' +
    '<div id="rerr" hidden><p><b>La page du livre ne s\'est pas affichee.</b><br>Le navigateur n\'a pas trouve le fichier :</p>' +
    '<code id="rerrUrl"></code><p><a id="rerrLink" target="_blank" rel="noopener">Essayer de l\'ouvrir dans un onglet</a></p>' +
    '<p style="font-size:12px;color:#555">Verifie que le fichier se trouve bien dans le dossier bibliotheque/, a cote de index.html.</p></div></div>' +
    '<button id="snd" aria-label="Activer/desactiver le son" title="Son">\ud83d\udd0a</button><div id="veil"></div>' +
    '<div id="arm"><img id="armImg" alt="Armalde"><div id="box"><div class="nm">Armalde</div><div id="tx"><span class="t"></span><span class="r"></span></div>' +
    '<div class="ac"><button class="pbtn" id="ok" style="visibility:hidden">OK</button></div></div></div></div>';

  var PAL = ["#8c2f24", "#1f4f9a", "#2f6b3a", "#6b3f8f", "#b9822a", "#3d6f78", "#7a4a2a", "#a3552b", "#4b4f8a", "#5a7a2e"];
  var ART_PAL = ["#a3241a", "#1f4f9a", "#2f6b3a", "#6b3f8f"];
  var books = [], host, root, lib, scroll, wall, sel = null, actx = null, muted = false;

  function esc(s) { return String(s).replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">").replace(/"/g, "&quot;"); }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function shuffle(a, r) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function $(id) { return root.getElementById ? root.getElementById(id) : root.querySelector("#" + id); }

  /* ---------- liens d'articles de la page ---------- */
  function scan(doc, base) {
    var out = [], seen = {}, as = doc.querySelectorAll(ONLY_LINKS_IN ? ONLY_LINKS_IN + " a[href]" : "a[href]");
    for (var i = 0; i < as.length; i++) {
      var a = as[i], u;
      if (doc === document && host && host.contains(a)) continue;
      try { u = new URL(a.getAttribute("href"), base); } catch (e) { continue; }
      if (u.hostname !== location.hostname || !/^https?:$/.test(u.protocol)) continue;
      var p = u.pathname.replace(/\/+$/, "").toLowerCase();
      if (!p) continue;
      if (EXCLUDE.some(function (x) { return p === x || p.indexOf(x + "/") === 0; })) continue;
      if (seen[u.origin + p]) continue;
      var t = (a.textContent || a.title || "").replace(/\s+/g, " ").trim();
      if (!t) { try { t = decodeURIComponent(p.split("/").pop()).replace(/[-_]+/g, " "); } catch (e) { t = p; } }
      seen[u.origin + p] = 1; out.push({ title: t, url: u.href });
    }
    return out;
  }
  function norm(b) { try { return new URL(b.url).pathname.replace(/\/+$/, "").toLowerCase(); } catch (e) { return b.url; } }
  function merge(a, b) { var seen = {}, out = []; a.concat(b).forEach(function (x) { var k = norm(x); if (!seen[k]) { seen[k] = 1; out.push(x); } }); return out; }
  function loadList() {
    if (!window.fetch || !window.DOMParser) return;
    fetch(location.origin + "/articles", { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (h) {
      var m = merge(books, scan(new DOMParser().parseFromString(h, "text/html"), location.origin + "/"));
      if (key(m) !== key(books)) { books = m; build(); }
    }).catch(function () {});
  }
  function key(l) { return l.map(function (b) { return b.url; }).join("|"); }

  /* ---------- sons 8-bit ---------- */
  function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === "suspended") actx.resume(); return actx; }
  function beep(f, ms, v, type, to) {
    if (muted || !actx || actx.state !== "running") return; var t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || .06, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + ms / 1000 + .02);
  }
  var SFX = {
    pick: function () { beep(880, 70, .05); setTimeout(function () { beep(1320, 90, .05); }, 70); },
    open: function () { beep(523, 90, .06); setTimeout(function () { beep(659, 90, .06); }, 90); setTimeout(function () { beep(784, 160, .06); }, 180); },
    blip: function () { beep(300 + Math.random() * 60, 35, .025, "square"); }
  };

  /* ---------- construction de la bibliotheque ---------- */
  function bookHtml(o) {
    var st = "--w:" + o.w + ";--h:" + o.h + ";--c:" + o.c;
    if (o.art != null) {
      var t = esc(books[o.art].title);
      return '<button class="bk art" data-i="' + o.art + '" aria-label="' + t + '" style="' + st + ';--b:#ffd84a"><s></s><i></i><span class="sign">' + t + '<small>Clique encore pour ouvrir</small></span></button>';
    }
    return '<div class="bk' + (o.l ? " lean" : "") + '" style="' + st + '">' + (o.lab ? "<i></i>" : "") + "</div>";
  }
  function bayBooks(inner, r, art) {
    var list = [], x = 0, w, l;
    for (;;) {
      w = ri(r, 6, 12); l = r() < .1;
      if (x + w + (l ? 3 : .3) > inner - 1) break;
      list.push({ w: w, h: ri(r, 26, 38), c: PAL[ri(r, 0, PAL.length - 1)], l: l, lab: r() < .6 }); x += w + (l ? 3 : .3);
    }
    if (art != null) {
      list.splice(Math.floor(list.length * (.15 + .7 * r())), 0, { art: art, w: 14, h: 41, c: ART_PAL[art % 4] }); x += 14.3;
      for (var j = list.length - 1; x > inner - 1 && j >= 0; j--) if (list[j].art == null) { x -= list[j].w + (list[j].l ? 3 : .3); list.splice(j, 1); }
    }
    return list.map(bookHtml).join("");
  }
  function build() {
    sel = null;
    var W = scroll.clientWidth; if (!W) return; var u = W >= 1200 ? 5 : W >= 700 ? 4 : 3, n = Math.max(1, Math.round(W / (110 * u))), bay = W / n;
    lib.style.setProperty("--u", u + "px"); lib.style.setProperty("--bay", bay + "px");
    var R = Math.max(12, Math.ceil(books.length / n) + 4), rv = Math.min(R, Math.ceil((innerHeight - 30 * u) / (53 * u)) + 1);
    var r = rng(4012), vis = [], rest = [], at = {}, h = "", i, b;
    for (i = 0; i < R * n; i++) (i < rv * n ? vis : rest).push(i);
    var slots = shuffle(vis, r).concat(shuffle(rest, r));
    books.forEach(function (bk, k) { at[slots[k]] = k; });
    var inner = (bay - 6) / u - 4;
    h += '<div id="head"><div class="lamp" style="--x:12%"></div><div class="lamp" style="--x:88%"></div><h1>' + esc(TITLE) + "</h1></div>";
    for (i = 0; i < R; i++) {
      h += '<div class="sh">';
      for (b = 0; b < n; b++) h += '<div class="bay"><div class="bks">' + bayBooks(inner, r, at[i * n + b]) + '</div><div class="board"></div></div>';
      h += "</div>";
    }
    wall.innerHTML = h + '<div id="floor"><div></div></div>';
  }

  /* ---------- interaction : 1 clic = titre, 2 clics = ouvrir ---------- */
  function fitSign(b) {
    var s = b.querySelector(".sign"); s.style.marginLeft = "0";
    var r = s.getBoundingClientRect(), W = lib.clientWidth, d = 0;
    if (r.left < 30) d = 30 - r.left; else if (r.right > W - 30) d = W - 30 - r.right;
    s.style.marginLeft = d + "px";
    if (r.top < 10) scroll.scrollBy(0, r.top - 20);
  }
  var INTERNAL = {
    "/marre-aux-canards": { open: function (back) { window.__openMare(back); }, host: "marre-host", btn: "back", label: "\u25c0\ufe0e Retour a la bibliotheque" },
    "/sx-shop": { open: function (back) { window.__openDave(back); }, host: "dave-host", btn: "homeLink", label: "\u2190\ufe0e Retour a la bibliotheque" }
  };
  function showLib(on) { lib.style.display = on ? "" : "none"; if (on) build(); }
  /* adresse absolue d'une page de livre : resolue par rapport a la page du site,
     ce qui marche depuis n'importe quel dossier, en local comme sur un serveur */
  function bookURL(u) { try { return new URL(u, document.baseURI).href; } catch (e) { return u; } }
  var rAttente = "";
  /* verifie que le fichier existe vraiment : si le chemin est faux, on l'explique
     au lieu de laisser un cadre blanc (inutile en file://, non verifiable) */
  function verifierPage(url, rd, err) {
    if (!/^https?:/i.test(url) || typeof fetch !== "function") return;
    fetch(url, { cache: "no-store" }).then(function (r) {
      if (rAttente !== url || rd.hidden) return;
      err.hidden = r.ok ? true : false;
    }).catch(function () {
      if (rAttente === url && !rd.hidden) err.hidden = false;
    });
  }
  function openReader(bk) {
    var rd = $("reader"), fr = $("rframe"), err = $("rerr"), url = bookURL(bk.url);
    $("rext").href = url;
    $("rerrUrl").textContent = url; $("rerrLink").href = url;
    err.hidden = true; rAttente = url;
    fr.src = url; rd.hidden = false; $("rback").focus();
    verifierPage(url, rd, err);
  }
  function closeReader() {
    var rd = $("reader"); if (rd.hidden) return false;
    rAttente = ""; var err = $("rerr"); if (err) err.hidden = true;
    rd.hidden = true; $("rframe").src = "about:blank"; return true;
  }
  function openBook(b) {
    var bk = books[+b.getAttribute("data-i")], k = norm(bk), it = INTERNAL[k]; SFX.open(); b.classList.add("open");
    timers.push(setTimeout(function () {
      b.classList.remove("open");
      if (it && window[k === "/sx-shop" ? "__openDave" : "__openMare"]) {
        showLib(false);
        it.open(function () { if (alive) showLib(true); });
        var h = document.getElementById(it.host), btn = h && h.shadowRoot && h.shadowRoot.getElementById(it.btn);
        if (btn) btn.textContent = it.label;
      } else openReader(bk);
    }, 350));
  }
  function onWallClick(e) {
    var b = e.target.closest && e.target.closest(".art");
    if (!b) { if (sel) { sel.classList.remove("sel"); sel = null; } return; }
    if (b === sel) { openBook(b); return; }
    if (sel) sel.classList.remove("sel");
    sel = b; b.classList.add("sel"); SFX.pick(); fitSign(b);
  }

  /* ---------- Armalde ---------- */
  function talk() {
    var arm = $("arm"), veil = $("veil"), tx = $("tx"), t = tx.querySelector(".t"), r = tx.querySelector(".r"), ok = $("ok");
    var i = 0, timer = null, auto = null, closed = false;
    r.textContent = ARMALDE_TEXT; tx.className = "typing"; veil.classList.add("on"); arm.classList.add("on");
    function finish() {
      clearInterval(timer); t.textContent = ARMALDE_TEXT; r.textContent = ""; tx.className = "";
      ok.style.visibility = "visible"; clearTimeout(auto); auto = setTimeout(close, 9000);
    }
    function close() {
      if (closed) return; closed = true; clearInterval(timer); clearTimeout(auto);
      arm.classList.remove("on"); veil.classList.remove("on");
      timers.push(setTimeout(function () { arm.remove(); veil.remove(); }, 700));
    }
    timer = setInterval(function () {
      i++; t.textContent = ARMALDE_TEXT.slice(0, i); r.textContent = ARMALDE_TEXT.slice(i);
      if (i % 2 === 0) SFX.blip(); if (i >= ARMALDE_TEXT.length) finish();
    }, 32);
    $("box").addEventListener("click", function (e) { if (e.target === ok) return; if (tx.className) finish(); });
    ok.addEventListener("click", function () { ac(); close(); });
  }

  function closeLib() {
    if (!alive) return; alive = false; timers.forEach(clearTimeout);
    window.removeEventListener("resize", onResize); window.removeEventListener("orientationchange", onResize); window.removeEventListener("keydown", onKey);
    if (onMsg) window.removeEventListener("message", onMsg);
    try { if (actx) actx.close(); } catch (e) {}
    host.remove(); document.documentElement.style.overflow = oHtml; document.body.style.overflow = oBody;
    if (onClose) onClose();
  }

  /* ---------- demarrage ---------- */
  function init() {
    host = document.createElement("div"); host.id = "armalde-library"; document.body.appendChild(host);
    root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.innerHTML = "<style>" + CSS + "</style>" + HTML;
    lib = $("lib"); scroll = $("scroll"); wall = $("wall");
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    $("armImg").src = SAGE_IMG;
    var m = ""; for (var k = 0; k < 14; k++) m += '<b style="left:' + (k * 7.3 + 2) % 100 + '%;--d:' + (9 + (k * 5) % 8) + 's;--t:-' + (k * 1.7) % 9 + 's"></b>';
    $("motes").innerHTML = m;
    books = merge(FALLBACK_BOOKS, scan(document, location.href));
    build(); loadList();
    lib.addEventListener("pointerdown", ac, { passive: true });
    wall.addEventListener("click", onWallClick);
    $("snd").addEventListener("click", function () { muted = !muted; this.textContent = muted ? "\ud83d\udd07" : "\ud83d\udd0a"; this.classList.toggle("off", muted); });
    var rt; onResize = function () { clearTimeout(rt); rt = setTimeout(build, 200); }; window.addEventListener("resize", onResize); window.addEventListener("orientationchange", onResize);
    $("back").addEventListener("click", function () { ac(); SFX.pick(); closeLib(); });
    $("rback").addEventListener("click", function () { SFX.pick(); closeReader(); });
    /* les pages du dossier bibliotheque/ ferment le lecteur avec leur bouton retour */
    onMsg = function (e) {
      if (!e || !e.data) return;
      if (e.data.yy === "biblio-fermer") { SFX.pick(); closeReader(); }
    };
    window.addEventListener("message", onMsg);
    onKey = function (e) { if (e.key === "Escape") { if (!closeReader() && lib.style.display !== "none") closeLib(); } };
    window.addEventListener("keydown", onKey);
    timers.push(setTimeout(talk, 700));
  }
  init();
};
