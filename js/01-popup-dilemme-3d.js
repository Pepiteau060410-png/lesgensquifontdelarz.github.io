(function () {
  "use strict";
  var UNE_FOIS_PAR_SESSION = true;   /* true : la pop-up ne s'affiche qu'une fois par visite ; false : a chaque chargement */
  var URL_3D = "3d/index.html";                 /* plus tard : mets ici l'adresse de la version 3D, ex. "3d.html". null = pour l'instant, retour a l'accueil */
  var TROUBADOUR_IMG = null;         /* plus tard : l'image du troubadour (adresse ou data:image/png;base64,...). null = petit dessin provisoire */
  var CLE = "yy_dilemme3d";

  var WITCH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAAB3CAMAAADLlbUpAAADAFBMVEWxrqvZ2dPar6To6eXc4+KusKurkKW03NLJdVKoqKOwjcC93L7qbhvhrDvOvrjJs8nwwDDFwLz14bsAAAB8RZT7+/jGxcVSGm9lJYWBRpX81Jv3l1FzOI1bIneNNwrX19THw7Tr6ehhHYL51qb5yI/Juc1iJHvvpmt2RXVxKAj0tXhxOXO6ubfr49etqax5NBCqRg1eG4Hum2nMuq6ESXGmiLLyuYhPGFNhHXm2WSiLLAWFWJO1hm/SllLPqJACAQGYQhGtmbN6VomTVS3NaSrSmHGXeKaydk7niE2lOQe1Uxi2ZDCxeW3ZpHXRtZVeIoGKVXCKZ5GRcpvRh1THimrGqc/l29TWdjXax+P2yHGSVlWWlpTxzKq5pcXPekXluE3o2etIMzFoHASoam/Ml4fapzf51GlWGQqXZWetaVKvmJHRljZUKSlzZlCJRkyMg3aMioecg6iupZnWo07mdCdoi2yUSi6NdlSseYvJiTD1yFZJDWZOlpRZpoxqKFVxNyx3Q0ttlHNpnYqYc2OMiYWzkni5ncK9uMDGi4zS0s7spk82NjZLC01OEjVcJUhaWE1XV1VzKS12OVRzc25otpKVpJeN1bKwTSKlfLW8hVbLWhjEXCXonovlsz5IDDpPRFVKS0hUWE1amnlkGkx3RzRkXFRpWE13XX1qfFR9fnp3cWtzoX5wppCDO1ONa0WRY6WYgnmPhYKQhpSWlZOVta2mV1aoaZC0pJ6/wrzKYh7InYXKqanbskrYu+jIwp3tgjbnrIH85Xf85Yn88d329+/19u80A0Y+LjMqaYkgeYM6oJdVIRheM2pZRTxZQD5WSl9SUlFdgVxRjHp5MAh9QBxnQDNpRTpyR0FuUEpgW1V6XUNrXHV9Zll/alxramh9Yoh/f316gVllgYB46siNGwKLYT2EY1aAal6CY4+Sd5aEgVmYgXGNjY2YiJqbjIWfi6OYk2iZmZaSkI2SqqiesJyDx5mF2Jme2sKI57aF7tShWXW0cD+3gSSqgnGsjHWiioT7mWkbAAABAHRSTlOnae+V6mfn//8u/////y4u/57/AP///////////////v7///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////9w/////1b//////yqP//8u//////////////9C/7////8uUf//v////////0AuRnD////P///P////////////WM//////////Wf/P////Xv+/zy5wnv/Pj8//Lo///////17PO7//cI+/z7//Xo//////////////QHCjP42+kgAAEKRJREFUeNqtmgV4G0mWgD2wdLR721UNahRLFtiyzMx2TDHGjp3EYYYJwzDD7szs7DDdMvPeMvMxMzMzM7xXVd1qtaTY+T7Xl7httfT+elivqlUn3cBYy+dsW7qxUbfZN4Ypzcq2/LC8xYChjzzzHF4ppTL7R+nWAi7eeee9DT8EgLBMs1mUb98YYiPAfffde681dVDC2ctZattwkbfUB6cuX5QuWemiLFPbAeFbDZj5zHOn8NqQlvlABrvz/t/YEsDl5/7j4vEv319sSK+m0/uHhv7kjHzZsjota2QmtyWAP/rJn7izwRqy0umh9N3vfbDoZNNp61Pv2zoTffwX7vxFOyxTEaJwOXIk3dt9bssAkLlMri3ks2xIW0NbmcmUhmmYA2QHL6+jdl/HyMwWAfIgVqaO7CDAmekFXWSezr10iwByNMQGXmJNLBUY4NyWaACTj0ajsVgoVB8DRDQ0NsM8vmU+oLQXJ84G0yGZo7QI6fa7WwZ4vh6nX18PNsLRugv9LW+6XmwYpsziKDyUQzdHo7tkBsg9egOAj1xnnbGjb45GuYvxHwUARKsj2/QGAP9yPROhZXgYhfpm4NcozUWj+qYXHgZ45tl8LfnfDkX7+lxE36kYKjGSTMaKkBc3bRLw/f96x73/XAuQ6wwBoGOEA/bFmgAwOZ4MOQB4dJOAW1/34/c9W1OD50OnfjPUGmOZxmOJWpMAKFK6tjnAyIPPfPTdfzBZywXJUH0Sc4BnA2J2wcVyvgAlanOAPd0ffffFv1yukchFtP7LLExDesjNubGi4xaMTQCWL1+8PLlQPUizxVCoNdkJEdrRA1mcxL8go8cgTuUw9Bdv24wP/nd8bKyGAvQLDs55esiyYjxSwQ3jRdldnzcHkMYnJ4f/p3fXahWA7OCEo0P9/QBIovxWAMCqYAsC3QzgZFLXrSbdqpQP64y8MBJN8ukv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";
  var $h = null, R = null, audio = null, typing = null, step = 0, scene = 0, busy = false, done = false;

  function wait(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }
  function ac() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === "suspended") audio.resume(); } catch (e) {} return audio; }
  function tone(f, ms, type, v, to) {
    var a = ac(); if (!a) return;
    try { var t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
      g.gain.setValueAtTime(v || .03, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + ms / 1000 + .02); } catch (e) {}
  }

  /* ---------- pixel art en SVG (net, sans lissage) ---------- */
  function px(w, h, cells) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + cells.map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="' + c[2] + '" height="' + c[3] + '" fill="' + c[4] + '"/>'; }).join("") + '</svg>'; }
  function pill(a, b, hi) {
    return px(16, 8, [[3, 0, 10, 8, "#111"], [1, 1, 14, 6, "#111"], [0, 2, 16, 4, "#111"], [3, 1, 5, 6, a], [1, 2, 7, 4, a], [8, 1, 5, 6, b], [8, 2, 7, 4, b], [3, 1, 9, 1, hi], [2, 2, 1, 1, hi], [8, 1, 1, 6, "#111"]]);
  }
  var ICON = px(16, 12, [[0, 2, 7, 7, "#111"], [1, 3, 5, 5, "#fff"], [8, 0, 8, 2, "#111"], [8, 0, 8, 1, "#b6ff00"], [8, 2, 2, 8, "#111"], [9, 3, 6, 7, "#111"], [9, 3, 5, 6, "#ffd84a"], [14, 2, 2, 8, "#111"], [11, 5, 1, 1, "#111"]]);

  var TROUB = px(24, 24, [
    [1, 7, 2, 2, "#111"], [2, 8, 6, 6, "#111"], [3, 9, 5, 4, "#f2c9a0"], [4, 10, 2, 2, "#e59a88"],          /* grande oreille gauche */
    [21, 7, 2, 2, "#111"], [16, 8, 6, 6, "#111"], [16, 9, 5, 4, "#f2c9a0"], [18, 10, 2, 2, "#e59a88"],     /* grande oreille droite */
    [7, 9, 11, 10, "#111"], [8, 9, 9, 9, "#f2c9a0"],                                                       /* visage */
    [1, 2, 6, 3, "#111"], [2, 3, 5, 1, "#c0392b"], [6, 3, 13, 5, "#111"], [7, 4, 11, 3, "#c0392b"], [5, 7, 15, 2, "#111"], [6, 7, 13, 1, "#8e1f15"],   /* chapeau mou */
    [17, 0, 2, 5, "#111"], [17, 1, 1, 3, "#ffd84a"], [18, 0, 1, 2, "#ffd84a"],                           /* plume */
    [10, 11, 2, 2, "#111"], [14, 11, 2, 2, "#111"], [10, 11, 1, 1, "#fff"], [14, 11, 1, 1, "#fff"],        /* yeux */
    [11, 12, 4, 8, "#111"], [12, 12, 2, 7, "#f2c9a0"], [12, 18, 2, 1, "#e59a88"],                         /* long nez */
    [9, 14, 2, 1, "#f4a0a0"], [15, 14, 2, 1, "#f4a0a0"], [9, 16, 1, 1, "#111"], [16, 16, 1, 1, "#111"],
    [5, 19, 15, 5, "#111"], [6, 20, 13, 4, "#3a7d44"], [10, 19, 5, 1, "#fff"],                             /* tunique */
    [2, 20, 4, 4, "#111"], [3, 21, 2, 2, "#f2c9a0"], [19, 20, 4, 4, "#111"], [20, 21, 2, 2, "#f2c9a0"]    /* mains accrochees au bord */
  ]);
  function troubadour() { return "<div class='troub'>" + (TROUBADOUR_IMG ? "<img alt='' src='" + TROUBADOUR_IMG + "'>" : TROUB) + "</div>"; }

  var CSS = [
    ":host{all:initial}", "*{box-sizing:border-box}",
    "#r{position:fixed;inset:0;font-family:'Courier New',Courier,monospace;color:#2b1d14;-webkit-tap-highlight-color:transparent}",
    ".bd{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,14,10,.62);touch-action:none}",
    ".bd::before{content:'';position:absolute;inset:0;background:repeating-conic-gradient(rgba(0,0,0,.18) 0 25%,transparent 0 50%) 0 0/4px 4px;pointer-events:none}",
    "@keyframes fi{from{opacity:0}to{opacity:1}}",
    ".box{position:relative;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111}",
    ".pop{width:min(94vw,560px);padding:30px 22px 20px}",
    ".wrap{position:relative}.troub{position:absolute;right:clamp(14px,6vw,40px);bottom:100%;margin-bottom:-6px;width:clamp(64px,20vw,104px);z-index:3;pointer-events:none;transform-origin:50% 100%;animation:peek 2.6s steps(4,end) infinite}",
    ".troub svg,.troub img{width:100%;height:auto;display:block;image-rendering:pixelated}@keyframes peek{50%{transform:translateY(-3px) rotate(2deg)}}",
    ".pin{max-height:calc(92vh - 90px);overflow:auto}",
    ".tag{position:absolute;left:12px;top:-19px;display:flex;gap:8px;align-items:center;padding:3px 12px 3px 8px;border:3px solid #111;background:#ffd84a;font-weight:700;font-size:14px;letter-spacing:.08em;text-transform:uppercase}",
    ".tag svg{width:24px;height:18px}",
    ".pop p{margin:0 0 12px;font-size:clamp(14px,3.8vw,17px);line-height:1.5}",
    ".row{display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end;margin-top:16px}",
    ".btn{font:700 clamp(12px,3.4vw,14px)/1.2 'Courier New',Courier,monospace;letter-spacing:2px;text-transform:uppercase;color:#2b1d14;background:#f4efe3;border:3px solid #111;padding:12px 16px;cursor:pointer;touch-action:pan-x pan-y;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111}",
    ".btn{outline:none}.btn:hover,.btn:focus-visible{background:#fffaf0}",
    ".btn:active{transform:translate(3px,3px);box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,1px 1px 0 #111}",
    ".btn.go{background:#ffd84a}.btn.go:hover{background:#ffe27a}",
    /* piece sombre */
    ".room{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:14px;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));background:radial-gradient(ellipse at 50% 38%,#2a1646 0,#0d0716 55%,#050309 100%);overflow:hidden;animation:fi .5s steps(5,end)}",
    ".room::before{content:'';position:absolute;inset:0;background:radial-gradient(#fff 1px,transparent 1.5px) 0 0/83px 83px,radial-gradient(#b99bff 1px,transparent 1.5px) 31px 47px/131px 131px;opacity:.22;pointer-events:none}",
    ".room::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 2px,transparent 2px 4px);pointer-events:none}",
    ".stage{position:relative;z-index:1;flex:1;min-height:0;width:min(96vw,760px);display:flex;align-items:flex-end;justify-content:center;gap:clamp(8px,4vw,40px)}",
    ".witch{height:min(62vh,420px);max-width:46%;image-rendering:pixelated;object-fit:contain;filter:drop-shadow(0 0 16px rgba(170,100,255,.55));animation:bob 2.4s steps(4,end) infinite}",
    ".witch.talk{animation:talk .3s steps(2,end) infinite}",
    "@keyframes bob{50%{transform:translateY(-6px)}}@keyframes talk{50%{transform:translateY(-4px) scaleY(1.02)}}",
    ".side{display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;flex:1;min-width:0;max-width:50%}.side.on{display:flex;animation:fi .6s steps(6,end)}",
    ".sw{perspective:760px;width:min(34vw,200px);height:min(34vw,200px);display:flex;align-items:center;justify-content:center}",
    ".stack{position:relative;width:62%;height:62%;transform-style:preserve-3d;transform:rotateX(62deg) rotateZ(-38deg);animation:flip 7s ease-in-out infinite}",
    "@keyframes flip{0%,14%{transform:rotateX(62deg) rotateZ(-38deg)}40%,56%{transform:rotateX(242deg) rotateZ(-38deg)}82%,100%{transform:rotateX(422deg) rotateZ(-38deg)}}",
    ".ly{position:absolute;inset:0;border:4px solid #111;image-rendering:pixelated}",
    ".ly.a{transform:translateZ(46px);background:#f4efe3 repeating-linear-gradient(0deg,transparent 0 9px,#9b917d 9px 11px)}",
    ".ly.b{transform:translateZ(0);background:radial-gradient(#ffe600 1px,transparent 1.6px) 0 0/16px 16px,repeating-conic-gradient(#1a0033 0 25%,#2b0052 0 50%) 0 0/22px 22px}",
    ".ly.c{transform:translateZ(-46px);background:radial-gradient(#ff5aa8 3px,transparent 3.5px) 0 0/22px 22px,radial-gradient(#4aa3ff 3px,transparent 3.5px) 11px 11px/22px 22px,#fdfaf1}",
    ".leg{list-style:none;margin:0;padding:0;font-size:clamp(10px,2.8vw,13px);line-height:1.35;color:#f4efe3;text-shadow:1px 1px 0 #000}",
    ".leg li{display:flex;gap:8px;align-items:center;margin:3px 0}.leg i{flex:none;width:14px;height:14px;border:2px solid #fff}",
    ".cap{font-weight:700;font-size:clamp(12px,3.4vw,16px);color:#ffd84a;letter-spacing:.15em;text-shadow:2px 0 #f0f,-2px 0 #0ff;animation:bl .8s steps(2,end) infinite}@keyframes bl{50%{opacity:.35}}",
    ".dlg{position:relative;z-index:2;width:min(96vw,720px);padding:26px 18px 14px}",
    ".dlg .tag{background:#c9a3ff}",
    ".tx{min-height:5.6em;font-size:clamp(14px,3.8vw,18px);line-height:1.5;word-break:break-word}",
    ".nx{position:absolute;right:14px;bottom:8px;font-size:13px;animation:bl .9s steps(2,end) infinite}",
    ".pills{display:none;gap:14px;justify-content:center;flex-wrap:wrap;margin-top:12px}.pills.on{display:flex}",
    ".pl{display:flex;align-items:center;gap:10px;padding:10px 14px}.pl svg{width:48px;height:24px;flex:none}.pl small{display:block;font-size:.8em;opacity:.7;letter-spacing:1px}",
    ".pl.r{background:#ffd9d4}.pl.b{background:#d6e6ff}",
    /* retournement + psychedelique */
    ".big .witch,.big .dlg,.big .leg,.big .cap{opacity:0;transition:opacity .8s steps(6,end)}.big .side{max-width:100%;flex:1}.big .sw{width:min(70vw,420px);height:min(70vw,420px);transition:width .8s,height .8s}.big .stack{animation-duration:1.6s}",
    "#cv{position:absolute;inset:0;width:100%;height:100%;display:none;background:#000}#cv.on{display:block}",
    "#fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}",
    "@media (prefers-reduced-motion:reduce){.stack,.witch,.cap{animation:none!important}}"
  ].join("\n");

  var LIGNES = [
    { t: "Bonjour jeune voyageur\n(ou peut-etre pas si jeune, j'en sais rien)" },
    { t: "Je suis : Frenegonde Lothaire de Berthe Saint-Gisele du Pont Pepin Martel.\nMais tu peux m'appeler Frenegonde." },
    { t: "Je suis la femme d'Armalde. Il prefere rester dans sa maison a la gare, et depuis qu'il prend du LSD il en sait beaucoup trop... mais c'est une autre histoire." },
    { t: "Je ne sais pas s'il t'a deja parle des zglebeulps, mais pour faire simple, ils ont acces a une autre dimension ; car oui, il y en a 3 !" },
    { t: "Je sais que tout cela semble obscur, mais un jour, si tu le croises, le zglebeulp supreme t'apprendra des choses sur ce monde incroyable." },
    { t: "Pour faire simple, il y a 3 dimensions (3 couches de realite qui se superposent), et quand on les retourne on decouvre... LA 3D !!!", schema: true },
    { t: "Prends la pilule rouge pour decouvrir le monde sous ce nouvel angle.\nMais si tu preferes la 2D (c'est un monde plus confortable), prends la pilule bleue.", schema: true, choix: true }
  ];

  function el(sel) { return R.querySelector(sel); }
  function fermer(marquer) { if (done) return; done = true; if (typing) typing.skip = null; if (marquer !== false && UNE_FOIS_PAR_SESSION) store(CLE, "1"); if ($h && $h.parentNode) $h.parentNode.removeChild($h); $h = R = null; document.removeEventListener("keydown", touches, true); }

  function monter() {
    if ($h) return; done = false; step = 0; scene = 1; busy = false;
    $h = document.createElement("div"); $h.id = "dilemme3d-host";
    $h.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:block;";
    R = $h.attachShadow({ mode: "open" });
    R.innerHTML = "<style>" + CSS + "</style><div id='r'></div>";
    R = R.getElementById("r");
    popup(); (document.documentElement || document.body).appendChild($h);   /* enfant de <html>, apres <body> : toujours au-dessus de tout le site */
    document.addEventListener("keydown", touches, true);
  }

  function popup() {
    scene = 1;
    R.innerHTML = "<div class='bd'><div class='wrap'>" + troubadour() + "<div class='box pop' role='dialog' aria-modal='true' aria-labelledby='tt'><div class='tag' id='tt'>" + ICON + "Annonce</div><div class='pin'>" +
      "<p><b>Le site fait face a un grand dilemme.</b></p>" +
      "<p>Une version 3D des differents lieux, explorable, est en developpement, mais faute de savoir comment l'integrer pour le moment, vous etes actuellement sur la version 2D du site.</p>" +
      "<p>Bientot, vous pourrez choisir quelle version du site vous voulez explorer.</p>" +
      "<div class='row'><button class='btn' id='frene' type='button'>En parler avec Frenegonde</button><button class='btn go' id='ok' type='button'>Compris</button></div></div></div></div></div>";
    el("#ok").onclick = function () { ac(); tone(660, 80, "square", .03); fermer(); };
    el("#frene").onclick = function () { ac(); tone(110, 500, "sawtooth", .04, 55); piece(); };
    setTimeout(function () { var b = el("#ok"); if (b) b.focus(); }, 30);
  }

  /* ---------- la piece sombre ---------- */
  function piece() {
    scene = 2; step = 0;
    R.innerHTML = "<div class='room'><div class='stage'><img class='witch' id='w' alt='Frenegonde, une vieille sorciere aux longs cheveux blancs' src='" + WITCH + "'>" +
      "<div class='side' id='side'><div class='cap'>ON LES RETOURNE...</div><div class='sw'><div class='stack'><div class='ly a'></div><div class='ly b'></div><div class='ly c'></div></div></div>" +
      "<ul class='leg'><li><i style='background:#f4efe3'></i>le monde des articles</li><li><i style='background:#2b0052'></i>le monde souterrain superieur</li><li><i style='background:#ff9ac8'></i>le monde des yoleyole</li></ul></div></div>" +
      "<div class='box dlg' role='dialog' aria-live='polite'><div class='tag'>Frenegonde</div><div class='tx' id='tx'></div><div class='nx' id='nx'>Suite ></div>" +
      "<div class='pills' id='pills'><button class='btn pl r' id='rouge' type='button'>" + pill("#e02424", "#ff7a6b", "#ffd0c8") + "<span>Pilule rouge<small>(3D)</small></span></button>" +
      "<button class='btn pl b' id='bleue' type='button'>" + pill("#2458e0", "#6bb0ff", "#cfe4ff") + "<span>Pilule bleue<small>(2D)</small></span></button></div></div>" +
      "<canvas id='cv'></canvas><div id='fl'></div></div>";
    el(".dlg").addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".btn")) return; avancer(); });
    el("#rouge").onclick = rouge; el("#bleue").onclick = bleue;
    parler(0);
  }
  function parler(i) {
    step = i; var L = LIGNES[i], tx = el("#tx"), w = el("#w"), nx = el("#nx"), pills = el("#pills"), side = el("#side");
    nx.style.display = "none"; pills.classList.remove("on"); w.classList.add("talk");
    if (L.schema) side.classList.add("on");
    var n = 0, txt = L.t, ready = false, tm;
    function fin() { ready = true; w.classList.remove("talk"); tx.textContent = txt; if (L.choix) { pills.classList.add("on"); var b = el("#rouge"); b && b.focus(); } else nx.style.display = ""; }
    function tic() { if (!R || scene !== 2) return; n++; tx.textContent = txt.slice(0, n); if (txt.charAt(n - 1) !== " " && n % 2) tone(150 + Math.random() * 60, 40, "triangle", .035); if (n >= txt.length) fin(); else tm = setTimeout(tic, 24 + Math.random() * 20); }
    typing = { skip: function () { clearTimeout(tm); if (!ready) fin(); }, ready: function () { return ready; } };
    tic();
  }
  function avancer() {
    if (busy || scene !== 2 || !typing) return;
    if (!typing.ready()) { typing.skip(); return; }
    if (step < LIGNES.length - 1) parler(step + 1);
  }

  /* ---------- pilule bleue : on reste en 2D ---------- */
  function bleue() {
    if (busy) return; busy = true; ac(); el("#pills").classList.remove("on"); el("#nx").style.display = "none";
    tone(330, 160, "triangle", .04); setTimeout(function () { tone(247, 260, "triangle", .04); }, 160);
    var tx = el("#tx"), t = "Sage choix. La 2D est un monde plus confortable. A bientot, voyageur.", n = 0;
    (function tic() { if (!R) return; n++; tx.textContent = t.slice(0, n); if (n % 2) tone(150 + Math.random() * 60, 40, "triangle", .035); if (n < t.length) setTimeout(tic, 26); else setTimeout(function () { if (R) { R.parentNode && (R.style.transition = "opacity .6s", R.style.opacity = "0"); } setTimeout(fermer, 650); }, 1300); })();
  }

  /* ---------- pilule rouge : retournement, puis motifs psychedeliques ---------- */
  function rouge() {
    if (busy) return; busy = true; scene = 3; ac(); el("#pills").classList.remove("on"); el("#nx").style.display = "none";
    var room = el(".room"); room.classList.add("big"); el("#side").classList.add("on");
    var a = ac(); if (a) { try { var t = a.currentTime, o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(50, t); o.frequency.exponentialRampToValueAtTime(1500, t + 9.6); f.type = "lowpass"; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(7000, t + 9.6);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + 8); g.gain.exponentialRampToValueAtTime(.0001, t + 9.8); o.connect(f); f.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 10); } catch (e) {} }
    var reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(function () { if (!R) return; if (reduit) return sortie(); psyche(); }, 2200);
  }
  function psyche() {
    var cv = el("#cv"), g = cv.getContext("2d"), W, H, t0 = performance.now(), DUR = 8200;
    function taille() { W = cv.width = Math.ceil(innerWidth / 2); H = cv.height = Math.ceil(innerHeight / 2); }
    taille(); cv.classList.add("on"); g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    function poly(r, n, rot) { g.beginPath(); for (var i = 0; i <= n; i++) { var a = rot + i / n * 6.2832; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
    function frame(now) {
      if (!R) return; var t = (now - t0) / 1000, k = Math.min(1, t / (DUR / 1000)), maxR = Math.hypot(W, H) / 2, i, j;
      g.globalCompositeOperation = "source-over"; g.fillStyle = "rgba(0,0,0," + (.22 - k * .1) + ")"; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2, H / 2); g.rotate(t * .25 * (1 + k * 4)); g.globalCompositeOperation = "lighter";
      var flow = (t * (1.2 + k * 3)) % 1;
      for (i = 0; i < 24; i++) {
        var p = (i + flow) / 24, r = Math.pow(p, 2.2) * maxR * 1.2, n = 3 + ((i + Math.floor(t * 1.3)) % 6);
        g.save(); g.rotate((i % 2 ? 1 : -1) * t * (.6 + k) + i * .21); poly(r, n, 0); g.lineWidth = 1 + p * 14; g.strokeStyle = "hsl(" + ((i * 31 + t * 150) % 360) + ",100%," + (48 + p * 14) + "%)"; g.stroke();
        if (i % 3 === 0) { g.fillStyle = "hsla(" + ((i * 57 + t * 90) % 360) + ",100%,50%,.07)"; g.fill(); } g.restore();
      }
      for (j = 0; j < 56; j++) {
        var a = j / 56 * 6.2832 + t * .8, rr = (Math.sin(t * 1.3 + j * .9) * .5 + .5) * maxR * .95, s = 3 + (Math.sin(t * 3 + j) + 1) * 6 * (1 + k);
        g.fillStyle = "hsl(" + ((j * 13 + t * 200) % 360) + ",100%,60%)"; g.fillRect(Math.cos(a) * rr - s / 2, Math.sin(a) * rr - s / 2, s, s);
      }
      g.restore(); g.globalCompositeOperation = "source-over";
      if (Math.random() < .12 + k * .5) { var y = Math.random() * H, hh = 4 + Math.random() * 40; g.drawImage(cv, 0, y, W, hh, (Math.random() - .5) * 50 * (1 + k), y, W, hh); }
      if (t * 1000 > DUR - 500) { el("#fl").style.opacity = String(Math.min(1, (t * 1000 - (DUR - 500)) / 500)); }
      if (t * 1000 >= DUR) return sortie();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function sortie() {
    var f = el("#fl"); if (f) f.style.opacity = "1";
    tone(140, 900, "sine", .25, 30);
    setTimeout(function () {
      if (UNE_FOIS_PAR_SESSION) store(CLE, "1"); else store(CLE + "_skip", "1");
      if (URL_3D) location.href = URL_3D; else location.href = location.href.split("#")[0];   /* pour l'instant : retour a l'accueil */
    }, 450);
  }

  /* ---------- clavier : Entree/Espace = suite, Echap = fermer, Tab reste dans la pop-up ---------- */
  function touches(e) {
    if (!R) return;
    if (e.key === "Tab") {
      var bs = [].slice.call(R.querySelectorAll("button")).filter(function (b) { return b.offsetParent !== null; }); if (!bs.length) return;
      var cur = R.getRootNode().activeElement, i = bs.indexOf(cur); e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); return;
    }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (scene === 1) fermer(); else if (scene === 2 && !busy) bleue(); return; }
    if ((e.key === "Enter" || e.key === " ") && scene === 2) { var ae = R.getRootNode().activeElement; if (ae && ae.tagName === "BUTTON") return; e.preventDefault(); e.stopPropagation(); avancer(); }
  }

  window.__dilemme3D = { show: function () { done = false; wait(function () { apresAge(monter); }); }, close: fermer };

  /* ---------- demarrage ---------- */
  if (store(CLE + "_skip")) { store(CLE + "_skip", null); return; }          /* on revient de la pilule rouge : pas de boucle */
  if (UNE_FOIS_PAR_SESSION && store(CLE)) return;
  /* attend que l'ecran « plus de 18 ans » ait disparu (on regarde la page elle-meme : aucune course possible) */
  function apresAge(fn) { if (!document.getElementById("yy-age-host")) { fn(); return; } var iv = setInterval(function () { if (!document.getElementById("yy-age-host")) { clearInterval(iv); fn(); } }, 150); }
  wait(function () { apresAge(monter); });
})();
