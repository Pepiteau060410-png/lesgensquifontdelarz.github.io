/* (deplace en haut du fichier : un hebergeur qui tronque les pages longues ne peut plus le couper) */
(function () {
  "use strict";
  if (window.__ZGL) return;
  var Z = window.__ZGL = { version: "v5", busy: false, current: null, debug: /[?&#]zgl=debug/.test(location.search + "&" + location.hash) };

  /* ---------- petits outils (reutilises par les etapes suivantes) ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rint(a, b) { return Math.floor(rnd(a, b + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var PAL = ["#ff00c8", "#00f0ff", "#b6ff00", "#ffe600", "#7a00ff", "#ff3b00", "#ffffff"];
  Z.u = { rnd: rnd, rint: rint, pick: pick, PAL: PAL };
  var REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- hote isole (shadow DOM), au-dessus de TOUT le site ---------- */
  var host, root;
  var CSS = [
    ":host{all:initial}",
    "*{box-sizing:border-box}",
    "#tearLayer{position:fixed;inset:0;overflow:hidden;pointer-events:none}",
    "#tearLayer.block{pointer-events:auto}",
    ".tear{position:absolute;inset:-12%;transform-origin:50% 50%}",
    ".tear .fr{position:absolute;inset:0}",
    ".tear .fr.m{background:#ff00c8}",
    ".tear .fr.c{background:#00f0ff}",
    ".tear canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}",
    ".flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}",
    /* portail de retour : une dechirure verticale qui reste a l'ecran */
    "#portalLayer{position:fixed;inset:0;pointer-events:none}",
    ".rift{position:absolute;width:64px;height:60vh;min-height:260px;pointer-events:auto;cursor:pointer;background:none;border:0;padding:0;",
    "  transition:transform .35s steps(5,end),opacity .6s steps(6,end);transform-origin:50% 50%}",
    ".rift:hover,.rift:focus-visible{transform:scaleX(1.5);outline:none}",
    ".rift.seal{transform:scaleX(0) scaleY(.2);opacity:0;pointer-events:none}",
    ".rift .rf{position:absolute;inset:0}",
    ".rift .m{background:#ff00c8}.rift .c{background:#00f0ff}",
    ".rift .k{background:repeating-linear-gradient(0deg,#12001f 0 6px,#ff00c8 6px 8px,#12001f 8px 15px,#00f0ff 15px 16px,#b6ff00 16px 18px,#12001f 18px 24px);",
    "  background-size:100% 48px;animation:scan .45s steps(6,end) infinite}",
    "@keyframes scan{to{background-position:0 -48px}}",
    ".rift .tip{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:8px;white-space:nowrap;font:bold 11px 'Courier New',monospace;",
    "  letter-spacing:.08em;color:#b6ff00;background:#12001f;border:2px solid #ff00c8;padding:2px 8px;opacity:0;transition:opacity .15s steps(2,end);pointer-events:none}",
    ".rift:hover .tip,.rift:focus-visible .tip{opacity:1}",
    ".toast{position:fixed;left:50%;bottom:7%;transform:translateX(-50%);max-width:88vw;font:bold 13px 'Courier New',monospace;color:#b6ff00;background:#12001f;",
    "  border:3px solid #ff00c8;box-shadow:4px 4px 0 #00f0ff;padding:8px 14px;pointer-events:none;text-align:center}",
    /* bouton de test, a retirer a la fin (Z.debug = false) */
    ".dbg{position:fixed;left:10px;bottom:10px;pointer-events:auto;font:bold 12px 'Courier New',monospace;color:#12001f;background:#b6ff00;border:3px solid #12001f;",
    "  box-shadow:3px 3px 0 #ff00c8;padding:8px 12px;cursor:pointer}",
    ".dbg:active{transform:translate(3px,3px);box-shadow:0 0 0 #ff00c8}"
  ].join("\n");

  function ensureHost() {
    if (host && host.isConnected) return root;
    host = document.createElement("div");
    host.id = "zgl-host";
    host.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;";
    document.body.appendChild(host);
    try { new MutationObserver(function () { if (host && host.isConnected && host.nextElementSibling) document.body.appendChild(host); }).observe(document.body, { childList: true }); } catch (e) {}
    root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<style>" + CSS + "</style><div id=\"tearLayer\"></div><div id=\"portalLayer\"></div>";
    return root;
  }
  Z.root = function () { return ensureHost(); };
  Z.top = function () { ensureHost(); if (host.nextElementSibling) document.body.appendChild(host); };   /* repasse tout en haut du DOM */

  /* ---------- petit bruit de glitch (WebAudio, silencieux si bloque) ---------- */
  var AC = null;
  function zap(len) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime, n = Math.floor(AC.sampleRate * len), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) { var k = 1 - i / n; d[i] = (Math.random() * 2 - 1) * k * (Math.floor(i / 180) % 2 ? 1 : .25); }
      var s = AC.createBufferSource(); s.buffer = b;
      var g = AC.createGain(); g.gain.value = .12;
      var o = AC.createOscillator(); o.type = "square"; o.frequency.setValueAtTime(rint(90, 220), t); o.frequency.exponentialRampToValueAtTime(rint(900, 2400), t + len);
      var og = AC.createGain(); og.gain.setValueAtTime(.05, t); og.gain.linearRampToValueAtTime(0, t + len);
      s.connect(g); g.connect(AC.destination); o.connect(og); og.connect(AC.destination);
      s.start(t); o.start(t); o.stop(t + len);
    } catch (e) {}
  }
  Z.zap = zap;

  /* ZOOOOM ... DSOUM : un souffle qui monte puis un enorme coup de basse. d = duree avant le "dsoum" (secondes) */
  function zoomDsoum(d) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      d = d || 1;
      var t = AC.currentTime, i, m = AC.createGain(), cp = AC.createDynamicsCompressor();
      m.gain.value = 1; cp.threshold.value = -14; cp.ratio.value = 6; m.connect(cp); cp.connect(AC.destination);
      var o = AC.createOscillator(), f = AC.createBiquadFilter(), og = AC.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(55, t); o.frequency.exponentialRampToValueAtTime(1100, t + d);
      f.type = "lowpass"; f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(6000, t + d);
      og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.5, t + d * .92); og.gain.exponentialRampToValueAtTime(.0001, t + d + .08);
      o.connect(f); f.connect(og); og.connect(m); o.start(t); o.stop(t + d + .12);
      var n = Math.floor(AC.sampleRate * (d + .3)), nb = AC.createBuffer(1, n, AC.sampleRate), nd = nb.getChannelData(0);
      for (i = 0; i < n; i++) nd[i] = Math.random() * 2 - 1;
      var ns = AC.createBufferSource(), bp = AC.createBiquadFilter(), ng = AC.createGain();
      ns.buffer = nb; bp.type = "bandpass"; bp.Q.value = 1.2; bp.frequency.setValueAtTime(250, t); bp.frequency.exponentialRampToValueAtTime(5200, t + d);
      ng.gain.setValueAtTime(.0001, t); ng.gain.exponentialRampToValueAtTime(.55, t + d * .9); ng.gain.exponentialRampToValueAtTime(.0001, t + d + .25);
      ns.connect(bp); bp.connect(ng); ng.connect(m); ns.start(t);
      var T = t + d, b = AC.createOscillator(), bg = AC.createGain();
      b.type = "sine"; b.frequency.setValueAtTime(150, T); b.frequency.exponentialRampToValueAtTime(28, T + .75);
      bg.gain.setValueAtTime(.0001, T); bg.gain.exponentialRampToValueAtTime(1.3, T + .015); bg.gain.exponentialRampToValueAtTime(.0001, T + 1.15);
      b.connect(bg); bg.connect(m); b.start(T); b.stop(T + 1.2);
      var r = AC.createOscillator(), rg = AC.createGain(), rf = AC.createBiquadFilter();
      r.type = "sawtooth"; r.frequency.setValueAtTime(48, T); r.frequency.exponentialRampToValueAtTime(30, T + 1);
      rf.type = "lowpass"; rf.frequency.value = 140;
      rg.gain.setValueAtTime(.0001, T); rg.gain.exponentialRampToValueAtTime(.5, T + .03); rg.gain.exponentialRampToValueAtTime(.0001, T + 1.3);
      r.connect(rf); rf.connect(rg); rg.connect(m); r.start(T); r.stop(T + 1.35);
      var cn = Math.floor(AC.sampleRate * .22), cb = AC.createBuffer(1, cn, AC.sampleRate), cd = cb.getChannelData(0);
      for (i = 0; i < cn; i++) cd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / cn, 3);
      var cs = AC.createBufferSource(), cg = AC.createGain(); cs.buffer = cb; cg.gain.value = .7; cs.connect(cg); cg.connect(m); cs.start(T);
    } catch (e) {}
  }
  Z.zoomDsoum = zoomDsoum;

  /* ---------- la dechirure : forme dentelee (polygones clip-path) ---------- */
  var ROWS = 34;
  function newEdge() {
    var L = [], R = [], Y = [], i;
    for (i = 0; i <= ROWS; i++) { L.push(rnd(-1, 1)); R.push(rnd(-1, 1)); Y.push(i / ROWS * 100 + (i && i < ROWS ? rnd(-1.2, 1.2) : 0)); }
    return { L: L, R: R, Y: Y };
  }
  function shake(e, share) {   /* re-tire une partie des dents : l'effet "glitch" */
    for (var i = 0; i <= ROWS; i++) { if (Math.random() < share) e.L[i] = rnd(-1, 1); if (Math.random() < share) e.R[i] = rnd(-1, 1); }
  }
  /* a : ouverture (0 = fermee, ~3 = ecran entier) ; cx : centre horizontal en % ; dx/grow : decalage et epaisseur du liser\u00e9 */
  function polygon(e, a, cx, dx, grow) {
    var i, pts = [], lens, hw, xl, xr, q = function (v) { return Math.round(v / 1.6) * 1.6; };   /* x "en escalier" = pixels glitch */
    var Ls = [], Rs = [];
    for (i = 0; i <= ROWS; i++) {
      lens = Math.pow(Math.sin(Math.PI * e.Y[i] / 100), .55);          /* pointue en haut et en bas */
      hw = a * 50 * (0.3 + 0.7 * lens) + (a > 0.02 ? grow : 0);
      xl = cx - hw * (1 + .38 * e.L[i]) + dx; xr = cx + hw * (1 + .38 * e.R[i]) + dx;
      Ls.push(q(xl).toFixed(1) + "% " + e.Y[i].toFixed(1) + "%");
      Rs.push(q(xr).toFixed(1) + "% " + e.Y[i].toFixed(1) + "%");
    }
    return "polygon(" + Ls.concat(Rs.reverse()).join(",") + ")";
  }

  /* ---------- l'interieur de la dechirure : bruit de couleurs, tranches decalees, yeux ---------- */
  function paintRift(cv, cx2d, t) {
    var W = cv.width, H = cv.height, i, x, y, w, h;
    cx2d.fillStyle = "#12001f"; cx2d.fillRect(0, 0, W, H);
    for (i = 0; i < 26; i++) {                           /* blocs de couleur */
      w = rint(2, W / 3); h = rint(1, H / 7);
      cx2d.fillStyle = pick(PAL); cx2d.globalAlpha = rnd(.35, 1);
      cx2d.fillRect(rint(0, W), rint(0, H), w, h);
    }
    cx2d.globalAlpha = 1;
    for (i = 0; i < 5; i++) {                            /* tranches decalees horizontalement */
      y = rint(0, H - 4); h = rint(2, H / 6); x = rint(-W / 5, W / 5);
      cx2d.drawImage(cv, 0, y, W, h, x, y, W, h);
    }
    if (Math.random() < .22) {                           /* un oeil qui passe */
      x = rint(4, W - 8); y = rint(3, H - 5);
      cx2d.fillStyle = "#fff"; cx2d.fillRect(x - 3, y - 1, 7, 3); cx2d.fillRect(x - 2, y - 2, 5, 5);
      cx2d.fillStyle = "#12001f"; cx2d.fillRect(x - 1, y - 1, 2, 3);
    }
    cx2d.fillStyle = "rgba(0,0,0,.22)";                  /* lignes de balayage */
    for (y = 0; y < H; y += 2) cx2d.fillRect(0, y, W, 1);
  }

  /* ---------- la transition : la dechirure s'ouvre, couvre l'ecran, puis se referme ---------- */
  /* opts : { cx:%, tilt:deg, onFull:fn (ecran couvert : on change de lieu ici), onDone:fn } */
  function runTear(opts) {
    opts = opts || {};
    var r = ensureHost(), layer = r.getElementById("tearLayer");
    layer.className = "block";                          /* bloque les clics pendant la transition */
    var wrap = document.createElement("div"); wrap.className = "tear";
    var tilt = opts.tilt != null ? opts.tilt : rnd(-9, 9);
    wrap.style.transform = "rotate(" + tilt + "deg)";
    var fm = document.createElement("div"); fm.className = "fr m";
    var fc = document.createElement("div"); fc.className = "fr c";
    var cv = document.createElement("canvas");
    var fl = document.createElement("div"); fl.className = "flash";
    wrap.appendChild(fm); wrap.appendChild(fc); wrap.appendChild(cv); layer.appendChild(wrap); layer.appendChild(fl);
    var cw = Math.max(40, Math.ceil(innerWidth * 1.24 / 8)), ch = Math.max(40, Math.ceil(innerHeight * 1.24 / 8));
    cv.width = cw; cv.height = ch; var g = cv.getContext("2d");
    var cx = opts.cx != null ? opts.cx : 50, edge = newEdge();
    var K = REDUCED ? .45 : 1, T_OPEN = 1000 * K, T_HOLD = 160 * K, T_CLOSE = 800 * K, A_MAX = 3.3;
    var t0 = performance.now(), phase = 0, fired = false;
    zoomDsoum(T_OPEN / 1000);   /* le "dsoum" tombe quand la dechirure est grande ouverte */
    function grow(p) { return Math.pow(p, 2.3); }   /* demarrage lent : on voit la forme de la dechirure s'ecarter */
    function frame(now) {
      var t = now - t0, a;
      if (t < T_OPEN) { phase = 0; a = grow(t / T_OPEN) * A_MAX; }
      else if (t < T_OPEN + T_HOLD) { phase = 1; a = A_MAX; }
      else if (t < T_OPEN + T_HOLD + T_CLOSE) { phase = 2; a = grow(1 - (t - T_OPEN - T_HOLD) / T_CLOSE) * A_MAX; }
      else { a = 0; phase = 3; }
      if (phase >= 1 && !fired) {
        fired = true;
        try { if (opts.onFull) opts.onFull(); } catch (e) { console.warn("[ZGL] onFull", e); }
        zap(.3);
      }
      if (phase === 3) {
        layer.removeChild(wrap); layer.removeChild(fl); layer.className = "";
        try { if (opts.onDone) opts.onDone(); } catch (e) { console.warn("[ZGL] onDone", e); }
        return;
      }
      shake(edge, phase === 1 ? .6 : .28);
      paintRift(cv, g, t);
      var gr = a > .05 ? 1.3 : 0;
      wrap.style.transform = "rotate(" + (tilt + (phase === 1 ? rnd(-1.5, 1.5) : 0)) + "deg)";
      fm.style.clipPath = polygon(edge, a, cx, -.9, gr + .9);
      fc.style.clipPath = polygon(edge, a, cx, +.9, gr + .9);
      cv.style.clipPath = polygon(edge, a, cx, 0, 0);
      fl.style.opacity = phase === 1 ? (Math.random() < .5 ? .55 : 0) : 0;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  Z.tear = runTear;

  /* ---------- le portail qui reste : petite dechirure glitch sur le lieu d'arrivee ---------- */
  var rift = null, riftTimer = 0, sealTimer = 0;
  function spawnReturnRift(dest) {
    Z.sealReturn(true);
    var r = ensureHost(), layer = r.getElementById("portalLayer");
    if (host.nextSibling) document.body.appendChild(host);   /* certains lieux (bibliotheque...) ont le meme z-index et s'ajoutent apres nous : on repasse tout en haut */
    var b = document.createElement("button");
    b.type = "button"; b.className = "rift";
    b.setAttribute("aria-label", "Portail de retour vers le monde souterrain superieur des zglebeulp acides");
    b.style.right = rint(2, 6) + "%"; b.style.top = rint(14, 26) + "%";
    b.innerHTML = "<div class=\"rf m\"></div><div class=\"rf c\"></div><div class=\"rf k\"></div><span class=\"tip\">\u10e5\u10d5\u10d4\u10e7\u10dc\u10d8\u10e1 \u10e5\u10d5\u10d4\u10e8 \u21a9\ufe0e retour</span>";
    var fm = b.children[0], fc = b.children[1], fk = b.children[2], e = newEdge();
    function redraw() {
      shake(e, .3);
      fm.style.clipPath = polygon(e, .62, 50, -3, 5); fc.style.clipPath = polygon(e, .62, 50, 3, 5); fk.style.clipPath = polygon(e, .62, 50, 0, 0);
    }
    redraw(); riftTimer = setInterval(redraw, 150);
    b.addEventListener("click", function (ev) {
      ev.stopPropagation(); Z.sealReturn(true);
      /* ETAPE 5 : Z.enterUnderworld() sera defini ; en attendant on previent seulement */
      if (typeof Z.enterUnderworld === "function") Z.enterUnderworld({ from: dest && dest.id });
      else toast("\u10d4\u10e1 \u10ef\u10d4\u10e0 \u10d0\u10e0 \u10d0\u10e0\u10d8\u10e1 \u10db\u10d6\u10d0\u10d3  (le monde souterrain arrive a l'etape 5)");
    });
    layer.appendChild(b); rift = b;
    sealTimer = setTimeout(function () { Z.sealReturn(false); }, 35000);   /* la dechirure se recicatrise toute seule */
  }
  /* instant = true : on l'enleve tout de suite ; sinon elle se referme en douceur */
  Z.sealReturn = function (instant) {
    clearInterval(riftTimer); clearTimeout(sealTimer);
    var b = rift; rift = null; if (!b) return;
    if (instant) { if (b.parentNode) b.parentNode.removeChild(b); return; }
    b.classList.add("seal"); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 700);
  };
  function toast(msg) {
    var r = ensureHost(), t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
    r.appendChild(t); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3200);
  }
  Z.toast = toast;

  /* ---------- registre des destinations : "sections aleatoires du site" ---------- */
  /* chaque lieu appelle la vraie fonction d'ouverture du site ; back() = ce que le lieu appelle en se fermant */
  function has(n) { return function () { return typeof window[n] === "function"; }; }
  Z.DEST = [
    { id: "articleland",label: "Articleland",                 ok: has("__showArticleland"),open: function () { window.__showArticleland(); } },
    { id: "foret",      label: "la foret",                    ok: has("__openForest"),    open: function ()  { window.__openForest({ from: "gare" }); } },
    { id: "dave",       label: "le sex shop de Dave",         ok: has("__openDave"),      open: function (b) { window.__openDave(b); } },
    { id: "taverne",    label: "la Taverne de Dove",          ok: has("__openTaverne"),   open: function (b) { window.__openTaverne(b); } },
    { id: "joser",      label: "la maison de Joser",          ok: has("__openJoserHouse"),open: function ()  { window.__openJoserHouse(); } },
    { id: "ile",        label: "l'ile des yoleyole",          ok: has("__openIle"),       open: function (b) { window.__openIle(b); } },
    { id: "mare",       label: "la mare aux canards",         ok: has("__openMare"),      open: function (b) { window.__openMare(b); } },
    { id: "rationnel",  label: "l'espace rationnel",          ok: has("__openRationnel"), open: function ()  { window.__openRationnel(); } },
    { id: "port",       label: "le port de Gertrude",         ok: has("__openPort"),      open: function ()  { window.__openPort(); } },
    { id: "heure",      label: "L'heure fragile",             ok: has("__openHeure"),     open: function (b) { window.__openHeure(b); } },
    { id: "cookie",     label: "la fabrique de cookies",     ok: has("__openCookie"),    open: function (b) { window.__openCookie(b); } },
    { id: "forge",      label: "la forge (duel du forgeron)", ok: function () { return !!(window.__yyDuel && window.__yyDuel.open); }, open: function () { window.__yyDuel.open("smith"); } }
    /* pas encore branches : bibliotheque d'Armalde (besoin de l'image du sage, privee au script principal),
       nid des Aracnus (besoin de ses hooks), boutique de la revolution (jours pairs seulement) */
  ];
  Z.find = function (id) { for (var i = 0; i < Z.DEST.length; i++) if (Z.DEST[i].id === id) return Z.DEST[i]; return null; };
  /* Lenine (la boutique de la revolution) pese 3 fois plus, et sort a coup sur s'il n'est pas apparu depuis 6 voyages */
  var sinceLenin = 0;
  Z.pickDest = function (notId) {
    var l = Z.DEST.filter(function (d) { return d.id !== notId && d.ok(); });
    if (!l.length) return null;
    var len = l.filter(function (d) { return d.id === "lenine"; })[0];
    sinceLenin++;
    if (len && sinceLenin >= 6) { sinceLenin = 0; return len; }
    var tot = 0, r, i; l.forEach(function (d) { tot += d.w || 1; }); r = Math.random() * tot;
    for (i = 0; i < l.length; i++) { r -= l[i].w || 1; if (r < 0) { if (l[i].id === "lenine") sinceLenin = 0; return l[i]; } }
    return l[l.length - 1];
  };

  /* ---------- le voyage : dechirure -> on ouvre le lieu dessous -> la dechirure se referme -> portail de retour ---------- */
  Z.travel = function (id, opts) {
    opts = opts || {};
    if (Z.busy) return false;
    var d = id ? Z.find(id) : Z.pickDest(Z.current && Z.current.id);
    if (!d || !d.ok()) return false;
    Z.busy = true; Z.current = d;
    runTear({
      cx: opts.cx, tilt: opts.tilt,
      onFull: function () {
        if (typeof Z.onLeaveUnderworld === "function") Z.onLeaveUnderworld();   /* ETAPE 5 : le monde souterrain se range ici */
        try { d.open(function () { Z.sealReturn(false); }); } catch (e) { console.warn("[ZGL] ouverture de " + d.id + " impossible", e); }
      },
      onDone: function () { Z.busy = false; spawnReturnRift(d); }
    });
    return d.id;
  };

  /* ---------- ETAPE 2 : les zglebeulp (taches glitch, 1 a 3 yeux, georgien + mots francais) ---------- */
  Z.addCSS = function (css) {
    var r = ensureHost(), st = document.createElement("style"); st.textContent = css; r.insertBefore(st, r.getElementById("tearLayer"));
  };
  Z.addCSS([
    "#zglLayer{position:fixed;inset:0;pointer-events:none}",
    ".zg{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;cursor:pointer;background:none;border:0;padding:0;animation:zgb 2.4s steps(4,end) infinite}",
    ".zg:focus-visible{outline:3px dashed #b6ff00;outline-offset:6px}",
    ".zg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;shape-rendering:crispEdges}",
    ".zg .gA{transform:translate(-4px,0);animation:zgj1 .7s steps(1,end) infinite}",
    ".zg .gB{transform:translate(4px,0);animation:zgj2 .9s steps(1,end) infinite}",
    "@keyframes zgb{0%,100%{transform:translate(-50%,-50%) scale(1,1)}25%{transform:translate(-50%,-52%) scale(1.04,.96)}50%{transform:translate(-50%,-50%) scale(.97,1.03)}75%{transform:translate(-50%,-49%) scale(1.02,.98)}}",
    "@keyframes zgj1{0%{transform:translate(-4px,0)}30%{transform:translate(-7px,2px)}55%{transform:translate(-2px,-3px)}80%{transform:translate(-9px,0)}}",
    "@keyframes zgj2{0%{transform:translate(4px,0)}25%{transform:translate(8px,-2px)}60%{transform:translate(2px,3px)}85%{transform:translate(10px,1px)}}",
    ".zg .eye{position:absolute;background:#fff;border:2px solid #12001f;border-radius:50%;overflow:hidden;transform:translate(-50%,-50%);animation:zgblink 4.2s steps(1,end) infinite}",
    ".zg .eye i{position:absolute;left:50%;top:50%;width:46%;height:46%;background:#12001f;border-radius:50%;transform:translate(-50%,-50%)}",
    "@keyframes zgblink{0%,93%,100%{height:var(--h)}95%{height:3px}}",
    ".zb{position:absolute;transform:translate(-50%,-100%);max-width:min(78vw,300px);pointer-events:none;font:bold 14px/1.35 'Noto Sans Georgian','Sylfaen','DejaVu Sans',Arial,sans-serif;",
    "  color:#b6ff00;background:#12001f;border:3px solid #ff00c8;box-shadow:4px 4px 0 #00f0ff;padding:8px 12px;text-align:center;z-index:2}",
    ".zb::after{content:'';position:absolute;left:50%;top:100%;margin-left:-7px;border:7px solid transparent;border-top-color:#ff00c8}",
    ".zb .fr{color:#ffe600;font-family:'Courier New',monospace;text-shadow:1px 0 #ff00c8,-1px 0 #00f0ff}"
  ].join("\n"));

  /* --- ce qu'ils disent : du georgien, et parfois (*entre etoiles*) du francais qui laisse filtrer la verite --- */
  var GEO = [
    "\u10d2\u10d0\u10db\u10d0\u10e0\u10ef\u10dd\u10d1\u10d0", "\u10db\u10dd\u10d2\u10d4\u10e1\u10d0\u10da\u10db\u10d4\u10d1\u10d8\u10d7", "\u10e0\u10d0\u10e1 \u10d4\u10eb\u10d4\u10d1?", "\u10dc\u10e3 \u10d2\u10d4\u10e8\u10d8\u10dc\u10d8\u10d0", "\u10db\u10dd\u10d3\u10d8 \u10e9\u10d5\u10d4\u10dc\u10d7\u10d0\u10dc", "\u10e9\u10d5\u10d4\u10dc \u10d0\u10e5 \u10d5\u10ea\u10ee\u10dd\u10d5\u10e0\u10dd\u10d1\u10d7", "\u10e5\u10d5\u10d4\u10db\u10dd\u10d7 \u10d0\u10e0\u10d8\u10e1 \u10d6\u10d4\u10db\u10dd\u10d7",
    "\u10d7\u10d5\u10d0\u10da\u10d4\u10d1\u10d8 \u10db\u10d0\u10e5\u10d5\u10e1", "\u10e7\u10d5\u10d4\u10da\u10d0\u10e4\u10d4\u10e0\u10d8 \u10db\u10df\u10d0\u10d5\u10d4\u10d0", "\u10d3\u10e0\u10dd \u10d0\u10e0 \u10d0\u10e0\u10e1\u10d4\u10d1\u10dd\u10d1\u10e1", "\u10e0\u10d0 \u10d0\u10e0\u10d8\u10e1 \u10d3\u10e0\u10dd?", "\u10e9\u10d5\u10d4\u10dc \u10d2\u10d8\u10ea\u10d3\u10d8\u10d7", "\u10dc\u10d0\u10ee\u10d4, \u10dc\u10d0\u10ee\u10d4, \u10dc\u10d0\u10ee\u10d4"
  ];
  var MIX = [
    "\u10d4\u10e1 \u10d0\u10e0\u10d8\u10e1 *le monde souterrain*, \u10db\u10d0\u10d2\u10e0\u10d0\u10db \u10d6\u10d4\u10db\u10dd\u10d7 \u10d0\u10e0\u10d8\u10e1.",
    "\u10e9\u10d5\u10d4\u10dc\u10d8 \u10e1\u10d0\u10db\u10e7\u10d0\u10e0\u10dd \u10d0\u10e0\u10d8\u10e1 *une r\u00e9alit\u00e9 parall\u00e8le*.",
    "\u10d0\u10e5 \u10d0\u10e0 \u10d0\u10e0\u10d8\u10e1 *mati\u00e8re*, \u10d0\u10e0\u10ea *temps*.",
    "*Le site* \u10d5\u10d4\u10e0 \u10d2\u10d5\u10d8\u10ed\u10d4\u10e0\u10e1.",
    "\u10e8\u10d4\u10dc \u10ee\u10d0\u10e0 *dans le monde des yoleyole*, \u10e9\u10d5\u10d4\u10dc \u10d5\u10d0\u10e0\u10d7 \u10db\u10d8\u10e1 \u10e5\u10d5\u10d4\u10e8.",
    "*Transcender* \u10d0\u10e0\u10d8\u10e1 \u10e9\u10d5\u10d4\u10dc\u10d8 \u10e1\u10d0\u10e5\u10db\u10d4.",
    "\u10d3\u10e0\u10dd? *Il n'existe pas ici*.",
    "\u10e7\u10d5\u10d4\u10da\u10d0 \u10d0\u10d3\u10d2\u10d8\u10da\u10d8 \u10d4\u10e0\u10d7\u10d8\u10d0, *tous les endroits du site*.",
    "*Les yoleyole* \u10d6\u10d4\u10db\u10dd\u10d7 \u10d0\u10e0\u10d8\u10d0\u10dc, \u10e9\u10d5\u10d4\u10dc \u2014 *en dessous, partout*."
  ];
  Z.GEO = GEO; Z.MIX = MIX;
  Z.zglLine = function (fr) { return pick(Math.random() < (fr == null ? .45 : fr) ? MIX : GEO); };

  /* texte -> liste de caracteres marques (francais ou non) ; les *...* delimitent le francais */
  function tokens(s) { var out = [], fr = false; for (var i = 0; i < s.length; i++) { if (s[i] === "*") { fr = !fr; continue; } out.push({ c: s[i], fr: fr }); } return out; }
  function render(tk, n, glitch) {
    var h = "", i, cur = null, buf = "";
    function flush() { if (buf) h += cur ? "<span class=\"fr\">" + buf + "</span>" : buf; buf = ""; }
    for (i = 0; i < n && i < tk.length; i++) {
      var ch = tk[i].c === "<" ? "<" : tk[i].c === "&" ? "&" : tk[i].c;
      if (glitch && i === n - 1 && !tk[i].fr) ch = pick(["\u10f0", "\u10ef", "\u10e5", "\u10df", "\u10ed", "\u10e6", "\u10e9"]);
      if (cur !== tk[i].fr) { flush(); cur = tk[i].fr; }
      buf += ch;
    }
    flush(); return h;
  }

  /* --- la creature : tache de pixels, 3 calques decales (glitch), 1 a 3 yeux tires au hasard --- */
  var zglList = [], zglTrack = false;
  function trackPointer() {
    if (zglTrack) return; zglTrack = true;
    document.addEventListener("pointermove", function (e) {
      zglList = zglList.filter(function (z) { return z.el.isConnected; });
      zglList.forEach(function (z) {
        var b = z.el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, m = Math.min(1, d / 160) * 22;
        z.pupils.forEach(function (p) { p.style.transform = "translate(calc(-50% + " + (dx / d * m / 10).toFixed(1) + "px),calc(-50% + " + (dy / d * m / 10).toFixed(1) + "px))"; });
      });
    }, { passive: true });
  }
  function blobCells(G) {
    var cells = [], x, y, c = (G - 1) / 2, ph = rnd(0, 6.28), k = rnd(2, 4);
    for (y = 0; y < G; y++) for (x = 0; x < G; x++) {
      var dx = (x - c) / c, dy = (y - c) / c, d = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
      var th = .66 + .22 * Math.sin(a * k + ph) + rnd(-.16, .16);
      if (d < th) cells.push([x, y]);
      else if (d < th + .22 && Math.random() < .16) cells.push([x, y]);      /* gouttes qui se detachent */
    }
    return cells;
  }
  /* opts : { size:px, eyes:1..3 (sinon au hasard), x, y (px ou "50%"), onClick:fn } */
  Z.makeZgl = function (opts) {
    opts = opts || {};
    var G = 12, S = 8, size = opts.size || rint(96, 140), n = opts.eyes || rint(1, 3);
    var cells = blobCells(G), main = opts.main || pick(PAL.slice(0, 5)), acc = opts.acc || pick(PAL);
    var el = document.createElement("button");
    el.type = "button"; el.className = "zg"; el.style.width = size + "px"; el.style.height = size + "px";
    el.setAttribute("aria-label", "Un zglebeulp acide (" + n + (n > 1 ? " yeux" : " oeil") + ")");
    function rects(fill, alt) { return cells.map(function (c, i) { return "<rect x=\"" + c[0] * S + "\" y=\"" + c[1] * S + "\" width=\"" + S + "\" height=\"" + S + "\" fill=\"" + (alt && i % 5 === 0 ? acc : fill) + "\"/>"; }).join(""); }
    el.innerHTML = "<svg viewBox=\"0 0 " + G * S + " " + G * S + "\"><g class=\"gA\" opacity=\".85\">" + rects("#00f0ff") + "</g><g class=\"gB\" opacity=\".85\">" + rects("#ff00c8") + "</g><g>" + rects(main, true) + "</g></svg>";
    /* yeux : positions dans la partie haute/centrale de la tache */
    var spots = opts.spots || (n === 1 ? [[50, 46]] : n === 2 ? [[34, 44], [66, 48]] : [[30, 40], [68, 38], [50, 66]]);
    var ed = opts.ed || (n === 1 ? 34 : n === 2 ? 27 : 23), pupils = [];
    spots.forEach(function (p) {
      var e = document.createElement("div"); e.className = "eye";
      e.style.left = (p[0] + rnd(-3, 3)) + "%"; e.style.top = (p[1] + rnd(-3, 3)) + "%"; e.style.width = ed + "%";
      var h = (size * ed / 100); e.style.height = h + "px"; e.style.setProperty("--h", h + "px"); e.style.animationDelay = (-rnd(0, 4)) + "s";
      var pu = document.createElement("i"); e.appendChild(pu); pupils.push(pu); el.appendChild(e);
    });
    var z = { el: el, eyes: n, pupils: pupils, bubble: null, timer: 0 };
    z.say = function (line) {
      var r = ensureHost(), tk = tokens(line || Z.zglLine()), i = 0;
      if (z.bubble) z.bubble.remove(); clearInterval(z.timer);
      var b = document.createElement("div"); b.className = "zb"; z.bubble = b;
      var br = el.getBoundingClientRect(), par = el.parentNode, rel = par.classList && par.classList.contains("zrel"), pr = rel ? par.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth };
      b.style.left = Math.max(110, Math.min(pr.width - 110, br.left - pr.left + br.width / 2)) + "px"; b.style.top = (br.top - pr.top - 12) + "px";
      el.parentNode.appendChild(b);
      z.timer = setInterval(function () {
        i++; b.innerHTML = render(tk, i, i < tk.length);
        if (i >= tk.length) { clearInterval(z.timer); setTimeout(function () { if (z.bubble === b) { b.remove(); z.bubble = null; } }, 3600 + tk.length * 40); }
      }, 42);
      return z;
    };
    z.destroy = function () { clearInterval(z.timer); if (z.bubble) z.bubble.remove(); el.remove(); };
    el.addEventListener("click", function (ev) { ev.stopPropagation(); if (opts.onClick) opts.onClick(z, ev); else z.say(); });
    if (opts.x != null) el.style.left = typeof opts.x === "number" ? opts.x + "px" : opts.x;
    if (opts.y != null) el.style.top = typeof opts.y === "number" ? opts.y + "px" : opts.y;
    zglList.push(z); trackPointer();
    return z;
  };
  /* depose une creature sur le calque des zglebeulp (cree a la demande) */
  Z.spawnZgl = function (opts) {
    var r = ensureHost(), layer = r.getElementById("zglLayer");
    if (!layer) { layer = document.createElement("div"); layer.id = "zglLayer"; r.insertBefore(layer, r.getElementById("portalLayer")); }
    var z = Z.makeZgl(opts); layer.appendChild(z.el); return z;
  };

  /* ---------- ETAPE 3 : la fissure de l'accueil (1 chance sur 2, cote droit, milieu de page) ---------- */
  Z.addCSS([
    ".fis{position:fixed;right:0;top:50%;width:30px;height:124px;margin-top:-62px;pointer-events:auto;cursor:pointer;background:none;border:0;padding:0;opacity:.6;",
    "  transition:opacity .2s steps(3,end),transform .2s steps(3,end);transform-origin:100% 50%}",
    ".fis:hover,.fis:focus-visible{opacity:1;transform:scaleX(1.5);outline:none}",
    ".fis.hide,.fis.off{display:none}",
    ".fis.seal{opacity:0;transform:scaleX(0);transition:opacity 1.2s steps(8,end),transform 1.2s steps(8,end);pointer-events:none}",
    ".fis .fl{position:absolute;inset:0}",
    ".fis .m{background:#ff00c8;opacity:.55}.fis .c{background:#00f0ff;opacity:.55}.fis .k{background:#0b0012}",
    ".fis .fe{position:absolute;left:50%;width:14px;height:5px;margin-left:-7px;display:none;pointer-events:none}",
    ".fis .fe b{position:absolute;top:0;width:5px;height:5px;background:#fff}",
    ".fis .fe b:nth-child(1){left:0}.fis .fe b:nth-child(2){right:0}",
    ".fis .fe b::after{content:'';position:absolute;left:2px;top:1px;width:2px;height:3px;background:#12001f}",
    ".fis.shake{animation:fshake .3s steps(3,end)}",
    "@keyframes fshake{0%{transform:translateX(0)}33%{transform:translateX(-4px) skewY(3deg)}66%{transform:translateX(2px) skewY(-3deg)}100%{transform:translateX(0)}}",
    "@keyframes zgpop{0%{transform:translate(-50%,-50%) scale(0,1.7)}40%{transform:translate(-50%,-50%) scale(1.5,.4)}100%{transform:translate(-50%,-50%) scale(1,1)}}",
    ".zg.pop{animation:zgpop .5s steps(6,end) 1,zgb 2.4s steps(4,end) .5s infinite}"
  ].join("\n"));

  var F = Z.fis = { el: null, inside: 0, out: [], timers: [] };
  /* "sommes-nous sur l'accueil ?" : on lit l'etat reel du site (vues internes de yy-host, lieux ouverts), pas la geometrie de l'ecran :
     la geometrie depend de la page qui heberge le site (blog4ever...), l'etat du site non. */
  var COVER = ".yy-blank.yy-show,.yy-gare.yy-show,.yy-dclub.yy-show,.yy-quest.yy-show,.yy-ocean-intro.yy-show,.yy-ocean.yy-show,.yy-nid.yy-show";
  function hostOpen(e) {            /* on regarde le contenu du lieu (l'hote lui-meme peut etre un simple <div> en ligne, vide) */
    var c = e.shadowRoot.children, j, r, cs;
    for (j = 0; j < c.length; j++) {
      if (c[j].tagName === "STYLE") continue;
      cs = getComputedStyle(c[j]); if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < .05) continue;
      r = c[j].getBoundingClientRect(); if (r.width > 1 && r.height > 1) return true;
    }
    return false;
  }
  function overlayHostOpen() {
    var k = document.body.children, i, e;
    for (i = 0; i < k.length; i++) {
      e = k[i];
      if (!e.shadowRoot || e.id === "yy-host" || e.id === "zgl-host") continue;
      /* en ligne, la plateforme (bandeau cookies, pub, widgets...) peut ajouter ses propres hotes : on ne regarde que les lieux du site */
      if (!/(-host|^armalde-library)$/.test(e.id || "")) continue;
      if (hostOpen(e)) return e.id || "un lieu";
    }
    return "";
  }
  function homeState() {
    if (Z.busy) return { ok: false, why: "voyage en cours" };
    if (Z.dialogOpen) return { ok: false, why: "dialogue ouvert" };
    if (Z.inUnderworld) return { ok: false, why: "monde souterrain" };
    if (Z.inThrone) return { ok: false, why: "trone" };
    if (Z.inSecret) return { ok: false, why: "piece secrete" };
    var sr = homeShadow();
    if (sr) {
      if (!sr.getElementById("yyWrap")) return { ok: false, why: "#yyWrap introuvable" };
      var cov = sr.querySelector(COVER);
      if (cov) return { ok: false, why: "vue interne ouverte : " + cov.className };
    }
    var o = overlayHostOpen();
    if (o) return { ok: false, why: "lieu ouvert : " + o };
    return { ok: true, why: sr ? "accueil visible" : "yy-host absent (mode secours)" };
  }
  function homeVisible() { return homeState().ok; }
  Z.status = function () {
    var st = homeState(), sr = homeShadow(), w = sr && sr.getElementById("yyWrap"), b = F.el;
    return ["zglebeulp " + Z.version + " : script charge",
      "yy-host : " + (sr ? "oui" : "NON") + " | #yyWrap : " + (w ? "oui (" + w.scrollHeight + "px)" : "NON"),
      "fissure : " + (b ? "creee (dedans " + F.inside + ", sortis " + F.out.length + (b.classList.contains("hide") ? ", MASQUEE" : "") + (b.classList.contains("off") ? ", hors ecran (scroller)" : "") + ")" : "non creee (pas de chance, ou ?zgl=0)"),
      "accueil : " + (st.ok ? "OUI" : "non") + " (" + st.why + ")"].join("\n");
  };
  /* n zglebeulp se cachent dans la fissure ; force = true : on remplace celle qui existe deja (tests) */
  /* l'accueil est la page #yyWrap (elle defile) : la fissure est collee au MILIEU de cette page, cote droit.
     On ne la voit donc qu'en scrollant jusqu'a elle ; elle repart quand on continue vers le train (tout en bas). */
  function homeShadow() { var h = document.getElementById("yy-host"); return h && h.shadowRoot; }
  /* La fissure est accrochee a la PAGE (elle defile avec elle), a mi-chemin entre le titre principal (#yyHit) et le train (#yyTrainBar).
     Invisible a l'arrivee (en haut) et des que le train est a l'ecran. */
  function placeFissure(b) {
    var sr = homeShadow(), w = sr && sr.getElementById("yyWrap");
    if (!w) { b.classList.add("off"); return; }
    var wr = w.getBoundingClientRect(), hit = sr.getElementById("yyHit"), tr = sr.getElementById("yyTrainBar");
    var hr = hit && hit.getBoundingClientRect(), trr = tr && tr.getBoundingClientRect();
    var top = hr ? hr.bottom : wr.top + w.scrollHeight * .35 - w.scrollTop;
    var bot = trr ? trr.top : wr.top + w.scrollHeight - w.scrollTop;
    var y = (top + bot) / 2;
    var trainInView = trr && trr.bottom > wr.top + 4 && trr.top < wr.bottom - 4;
    b.style.top = Math.round(y) + "px";
    b.classList.toggle("off", !!trainInView || y < wr.top + 20 || y > wr.bottom - 20);
  }
  function bindFissure(b) {
    var sr = homeShadow(), w = sr && sr.getElementById("yyWrap"), raf = 0;
    if (F.wrap === w && F.unbind) return;
    if (F.unbind) F.unbind();
    function go() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; if (F.el === b) placeFissure(b); }); }
    if (w) w.addEventListener("scroll", go, { passive: true });
    addEventListener("resize", go);
    F.wrap = w; F.unbind = function () { if (w) w.removeEventListener("scroll", go); removeEventListener("resize", go); };
    placeFissure(b);
  }
  Z.makeFissure = function (n, force) {
    if (F.el && !force) return F;
    Z.removeFissure(true);
    var r = ensureHost(), b = document.createElement("button"), e = newEdge();
    b.type = "button"; b.className = "fis hide off";
    b.setAttribute("aria-label", "Une petite fissure dans l'ecran");
    b.innerHTML = "<div class=\"fl m\"></div><div class=\"fl c\"></div><div class=\"fl k\"></div><div class=\"fe\"><b></b><b></b></div>";
    var fm = b.children[0], fc = b.children[1], fk = b.children[2], eye = b.children[3];
    function jag() { fm.style.clipPath = polygon(e, .34, 50, -2.5, 4); fc.style.clipPath = polygon(e, .34, 50, 2.5, 4); fk.style.clipPath = polygon(e, .34, 50, 0, 0); }
    jag();
    F.timers.push(setInterval(function () { if (b.classList.contains("hide")) return; shake(e, .5); jag(); setTimeout(function () { shake(e, .5); jag(); }, 140); }, 3200));
    /* un oeil qui cligne dans la fente, de temps en temps, tant qu'il reste quelqu'un dedans */
    (function peek() {
      F.timers.push(setTimeout(function () {
        if (F.el === b && F.inside > 0 && !b.classList.contains("hide") && !b.classList.contains("off") && !b.classList.contains("seal")) {
          eye.style.top = rint(22, 68) + "%"; eye.style.display = "block";
          setTimeout(function () { eye.style.display = "none"; }, 160);
        }
        if (F.el === b) peek();
      }, rint(2500, 6500)));
    })();
    b.addEventListener("click", function (ev) { ev.stopPropagation(); Z.pokeFissure(); });
    r.appendChild(b);
    F.el = b; F.inside = n; F.out = []; F.offSince = 0; bindFissure(b);
    F.timers.push(setInterval(function () {
      if (F.el !== b || b.classList.contains("seal")) return;
      bindFissure(b); b.classList.toggle("hide", !homeVisible()); placeFissure(b);
      /* discrets : si la fissure est sortie de l'ecran, ceux qui en etaient sortis rentrent */
      if (b.classList.contains("off") && F.out.length && !Z.dialogOpen) {
        if (!F.offSince) F.offSince = Date.now();
        else if (Date.now() - F.offSince > 1500) { F.out.forEach(function (z) { if (z.leaveTimer) clearTimeout(z.leaveTimer); z.destroy(); F.inside++; }); F.out = []; F.offSince = 0; }
      } else F.offSince = 0;
    }, 350));
    return F;
  };
  Z.removeFissure = function (instant) {
    var b = F.el; F.timers.forEach(function (t) { clearInterval(t); clearTimeout(t); }); F.timers = [];
    if (F.unbind) { F.unbind(); F.unbind = null; } F.wrap = null;
    F.out.forEach(function (z) { z.destroy(); }); F.out = []; F.el = null; F.inside = 0;
    if (!b) return;
    if (instant) { b.remove(); return; }
    b.classList.add("seal"); setTimeout(function () { b.remove(); }, 1300);
  };
  /* la fissure se referme quand elle est vide et que plus personne n'en est sorti */
  Z.fissureCheck = function () { if (F.el && F.inside <= 0 && F.out.length === 0) Z.removeFissure(false); };

  /* clic sur la fissure : une chance sur deux qu'un zglebeulp en sorte */
  Z.pokeFissure = function () {
    var b = F.el; if (!b) return;
    if (F.inside > 0 && Math.random() < .5) { F.inside--; emerge(); }
    else {                                           /* rat\u00e9 : la fente tremble, un oeil file */
      b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
      var eye = b.children[3]; eye.style.top = rint(25, 65) + "%"; eye.style.display = "block"; setTimeout(function () { eye.style.display = "none"; }, 220);
      zap(.12);
    }
  };
  function emerge() {
    var br = F.el.getBoundingClientRect();
    var z = Z.spawnZgl({ x: Math.max(80, innerWidth - rint(110, 220)), y: Math.max(90, Math.min(innerHeight - 90, br.top + br.height / 2 + rint(-90, 90))),
      onClick: function (zz, ev) { if (typeof Z.zglAsk === "function") Z.zglAsk(zz, ev); else zz.say(Z.zglLine(1)); } });
    z.el.classList.add("pop"); zap(.3); F.out.push(z);
    setTimeout(function () { z.say(); }, 450);
    /* discrets : s'il n'est pas sollicite il rentre dans la fissure au bout d'un moment */
    z.leaveTimer = setTimeout(function () {
      if (F.out.indexOf(z) < 0 || Z.dialogOpen) return;
      F.out.splice(F.out.indexOf(z), 1); z.destroy(); F.inside++;
    }, rint(18000, 28000));
    return z;
  }
  /* (etape 4 : Z.zglAsk, defini plus bas) */

  /* au chargement : une chance sur 2 que 1 a 3 zglebeulp habitent la fissure (?zgl=1 force, ?zgl=0 interdit) */
  Z.initFissure = function () {
    if (Z._fi) return; Z._fi = true;
    var q = ((location.search + "&" + location.hash).match(/[?&#]zgl=([01])/) || [])[1];
    if (q === "0") return;
    Z.makeFissure(rint(1, 3));   /* toujours presente (?zgl=0 pour la couper) */
  };
  function bootFissure() { setTimeout(Z.initFissure, 800); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootFissure); else bootFissure();
  addEventListener("load", function () { setTimeout(Z.initFissure, 400); });   /* filet de securite */

  /* ---------- ETAPE 4 : le dialogue d'acceptation ---------- */
  Z.addCSS([
    "#dlgLayer{position:fixed;inset:0;pointer-events:none}",
    ".dim{position:absolute;inset:0;pointer-events:auto;background:rgba(18,0,31,.72);display:flex;align-items:center;justify-content:center;padding:14px;",
    "  background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 2px,transparent 2px 4px);animation:dimin .35s steps(4,end)}",
    "@keyframes dimin{0%{opacity:0;transform:skewX(8deg)}100%{opacity:1;transform:none}}",
    ".dlg{width:min(94vw,470px);background:#12001f;border:4px solid #ff00c8;box-shadow:7px 7px 0 #00f0ff;color:#fff;",
    "  font:15px/1.45 'Noto Sans Georgian','Sylfaen','DejaVu Sans',Arial,sans-serif}",
    ".dlg .bar{background:repeating-linear-gradient(90deg,#ff00c8 0 10px,#7a00ff 10px 20px);color:#fff;font:bold 12px 'Courier New',monospace;letter-spacing:.12em;padding:4px 10px;text-shadow:1px 1px 0 #12001f}",
    ".dlg .body{display:flex;gap:14px;align-items:center;padding:16px 14px 10px}",
    ".dlg .portrait{position:relative;flex:0 0 130px;height:130px}",
    ".dlg .portrait .zg{cursor:default;pointer-events:none}",
    ".dlg .txt{flex:1;min-height:104px;color:#b6ff00;font-weight:bold}",
    ".dlg .txt .fr{color:#ffe600;font-family:'Courier New',monospace;text-shadow:1px 0 #ff00c8,-1px 0 #00f0ff}",
    ".dlg .txt .caret{display:inline-block;width:8px;height:1em;background:#b6ff00;vertical-align:-2px;animation:car .5s steps(1,end) infinite}",
    "@keyframes car{50%{opacity:0}}",
    ".dlg .choices{display:flex;gap:10px;padding:6px 14px 16px;flex-wrap:wrap}",
    ".dlg .choices button{flex:1 1 160px;font:bold 14px 'Noto Sans Georgian','Sylfaen','DejaVu Sans',Arial,sans-serif;cursor:pointer;padding:10px 12px;border:3px solid #12001f;box-shadow:4px 4px 0 #ff00c8;color:#12001f}",
    ".dlg .choices button:active{transform:translate(4px,4px);box-shadow:0 0 0 #ff00c8}",
    ".dlg .choices .yes{background:#b6ff00}.dlg .choices .no{background:#e9d9ff}",
    ".dlg .choices button small{display:block;font:bold 11px 'Courier New',monospace;letter-spacing:.06em;opacity:.8}",
    ".dlg .choices button:focus-visible{outline:3px dashed #ffe600;outline-offset:2px}"
  ].join("\n"));

  /* leur demande : toujours la meme au fond, dite de plusieurs manieres */
  var ASK = [
    "\u10db\u10dd\u10d3\u10d8 \u10e9\u10d5\u10d4\u10dc\u10d7\u10d0\u10dc \u10e5\u10d5\u10d4\u10db\u10dd\u10d7 \u2014 *descends avec nous*.",
    "*Accepte*, \u10d3\u10d0 \u10e9\u10d5\u10d4\u10dc \u10d2\u10d0\u10e9\u10d5\u10d4\u10dc\u10d4\u10d1\u10d7 \u10e7\u10d5\u10d4\u10da\u10d0\u10e4\u10d4\u10e0\u10e1.",
    "\u10e9\u10d5\u10d4\u10dc \u10d2\u10d5\u10d8\u10dc\u10d3\u10d0, \u10e0\u10dd\u10db *tu viennes* \u10e9\u10d5\u10d4\u10dc\u10d7\u10d0\u10dc.",
    "*Un seul pas*, \u10d3\u10d0 \u10d3\u10e0\u10dd \u10d0\u10e6\u10d0\u10e0 \u10d8\u10d0\u10e0\u10e1\u10d4\u10d1\u10d4\u10d1\u10e1."
  ];
  var END_LINE = "*Le monde souterrain sup\u00e9rieur des zglebeulp acides* \u10d2\u10d4\u10da\u10dd\u10d3\u10d4\u10d1\u10d0.";
  var NO_LINE = ["\u10d9\u10d0\u10e0\u10d2\u10d8... \u10db\u10dd\u10d2\u10d5\u10d8\u10d0\u10dc\u10d4\u10d1\u10d8\u10d7.", "\u10e9\u10d5\u10d4\u10dc \u10db\u10d0\u10d8\u10dc\u10ea \u10d0\u10e5 \u10d5\u10d8\u10e5\u10dc\u10d4\u10d1\u10d8\u10d7, *toujours*.", "\u10dc\u10e3 \u10d2\u10d4\u10e8\u10d8\u10dc\u10d8\u10d0. *Une autre fois*."];

  /* z = le zglebeulp sur lequel on a clique */
  Z.zglAsk = function (z) {
    if (Z.dialogOpen) return;
    Z.dialogOpen = true; Z.top(); if (z.leaveTimer) clearTimeout(z.leaveTimer);
    if (z.bubble) { z.bubble.remove(); z.bubble = null; }
    var r = ensureHost(), layer = r.getElementById("dlgLayer");
    if (!layer) { layer = document.createElement("div"); layer.id = "dlgLayer"; r.appendChild(layer); }
    var dim = document.createElement("div"); dim.className = "dim";
    dim.innerHTML = "<div class=\"dlg\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Un zglebeulp acide vous parle\"><div class=\"bar\">\u2593\u2592\u2591 ZGLEBEULP.EXE \u2014 \u10ee\u10db\u10d0 \u10db\u10dd\u10d3\u10d8\u10e1 \u10e5\u10d5\u10d4\u10db\u10dd\u10d3\u10d0\u10dc</div>" +
      "<div class=\"body\"><div class=\"portrait\"></div><div class=\"txt\"></div></div><div class=\"choices\" hidden>" +
      "<button type=\"button\" class=\"yes\">\u10d7\u10d0\u10dc\u10ee\u10db\u10dd\u10d1\u10d0<small>j'accepte</small></button><button type=\"button\" class=\"no\">\u10e3\u10d0\u10e0\u10d8<small>je refuse</small></button></div></div>";
    layer.appendChild(dim);
    var por = dim.querySelector(".portrait"), txt = dim.querySelector(".txt"), ch = dim.querySelector(".choices");
    var yes = dim.querySelector(".yes"), no = dim.querySelector(".no");
    /* le zglebeulp sur lequel on a clique vient s'asseoir dans le cadre */
    z.el.classList.remove("pop"); z.el.style.width = z.el.style.height = "130px"; z.el.style.left = "50%"; z.el.style.top = "50%";
    por.appendChild(z.el);
    zap(.25);

    var script = [Z.zglLine(0), Z.zglLine(1), pick(ASK), END_LINE], li = 0, timer = 0, tk, ci, done = false;
    function show() {
      if (li >= script.length) { ch.hidden = false; yes.focus(); return; }
      tk = tokens(script[li]); ci = 0;
      timer = setInterval(function () {
        ci++; txt.innerHTML = render(tk, ci, ci < tk.length) + "<span class=\"caret\"></span>";
        if (ci >= tk.length) { clearInterval(timer); txt.innerHTML = render(tk, tk.length, false); li++; setTimeout(show, 900); }
      }, 36);
    }
    /* cliquer sur le texte saute directement a la fin de la ligne */
    txt.addEventListener("click", function () { if (ci < tk.length) ci = tk.length - 1; });
    show();

    function close(accepted) {
      if (done) return; done = true; clearInterval(timer);
      document.removeEventListener("keydown", onKey, true);
      var i = F.out.indexOf(z); if (i >= 0) F.out.splice(i, 1);
      if (accepted) {
        Z.dialogOpen = false; dim.remove(); z.destroy(); Z.fissureCheck();
        Z.goUnder({ from: "fissure", eyes: z.eyes });
      } else {
        ch.hidden = true; txt.innerHTML = render(tokens(pick(NO_LINE)), 99, false);
        setTimeout(function () { Z.dialogOpen = false; dim.remove(); z.destroy(); F.inside++; }, 1700);
      }
    }
    function onKey(e) { if (e.key === "Escape") { e.stopPropagation(); close(false); } }
    document.addEventListener("keydown", onKey, true);
    yes.addEventListener("click", function () { close(true); });
    no.addEventListener("click", function () { close(false); });
  };

  /* le depart vers le monde souterrain : ETAPE 5 branchera Z.enterUnderworld ; d'ici la, simple dechirure + message */
  Z.goUnder = function (opts) {
    if (typeof Z.enterUnderworld === "function") return Z.enterUnderworld(opts || {});
    runTear({ onDone: function () { toast("\u10e5\u10d5\u10d4\u10db\u10dd\u10d7... (le monde souterrain arrive a l'etape 5)"); } });
  };

  /* ---------- ETAPE 5 : la page "le monde souterrain superieur des zglebeulp acides" ---------- */
  /* une vieille page web kitsch (fond a damier, marquee, compteur de visites, livre d'or...) dont les textes
     recyclent des elements du site sans rien expliquer. Elle scrolle ; les zglebeulp y sont poses au fil de la page. */
  Z.addCSS([
    ".zrel{position:relative}",
    "#uw{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;pointer-events:auto;color:#fff;font:16px/1.4 'Times New Roman',Times,'DejaVu Serif',serif;",
    "  background:radial-gradient(#ffe600 1px,transparent 1.6px) 0 0/97px 97px,repeating-conic-gradient(#1a0033 0 25%,#2b0052 0 50%) 0 0/48px 48px;background-color:#1a0033}",
    "#uw a{color:#00f0ff;cursor:pointer}#uw a:hover{color:#ffe600}",
    "#uw .top{position:sticky;top:0;z-index:5;background:#000080;border:3px outset #c0c0c0;display:flex;align-items:center;gap:10px;padding:4px 8px;font:bold 13px Arial,sans-serif}",
    "#uw .top a{white-space:nowrap}",
    "#uw .mq{flex:1;overflow:hidden;white-space:nowrap;color:#ffe600;border-left:2px solid #fff;padding-left:8px}",
    "#uw .mq span{display:inline-block;padding-left:100%;animation:uwmq 24s linear infinite}",
    "@keyframes uwmq{to{transform:translateX(-100%)}}",
    "#uw .uwpage{max-width:860px;margin:0 auto;padding:12px 14px 60px}",
    "#uw .wa{margin:16px 0 4px;text-align:center;font:900 clamp(26px,7.4vw,54px)/1.05 Impact,'Arial Black',sans-serif;background:linear-gradient(#ffe600,#ff00c8 55%,#00f0ff);-webkit-background-clip:text;background-clip:text;color:transparent;",
    "  filter:drop-shadow(4px 4px 0 #000);animation:uwhue 3s steps(6,end) infinite}",
    "@keyframes uwhue{to{filter:drop-shadow(4px 4px 0 #000) hue-rotate(360deg)}}",
    "#uw .sub{text-align:center;color:#b6ff00;font:bold 14px 'Courier New',monospace}",
    "#uw .blink{animation:uwblk 1s steps(1,end) infinite}@keyframes uwblk{50%{visibility:hidden}}",
    "#uw .under{background:repeating-linear-gradient(45deg,#ffe600 0 14px,#000 14px 28px);color:#000;font:bold 13px Arial,sans-serif;text-align:center;padding:6px;border:3px solid #000;margin:12px 0}",
    "#uw .under b{background:#ffe600;padding:0 8px}",
    "#uw .rb{height:6px;margin:14px 0;background:linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);background-size:200% 100%;animation:uwrb 1.5s linear infinite}",
    "@keyframes uwrb{to{background-position:-200% 0}}",
    "#uw .cols{display:flex;gap:14px;flex-wrap:wrap}#uw .nav{flex:0 0 190px}#uw .main{flex:1 1 380px;min-width:0}",
    "#uw .box{border:4px ridge #c0c0c0;background:rgba(0,0,0,.86);margin:0 0 14px;padding:10px 14px}",
    "#uw .b2{border:4px double #ff00c8;background:rgba(18,0,31,.92)}#uw .b3{border:3px dashed #b6ff00;background:rgba(0,26,20,.92)}",
    "#uw h3{margin:0 0 6px;font:bold 17px 'Comic Sans MS','Comic Sans',cursive,Arial;color:#ffe600;text-decoration:underline wavy #ff00c8}",
    "#uw .nav a{display:block;margin:5px 0;font-weight:bold;text-decoration:underline}",
    "#uw .cnt span{display:inline-block;background:#000;color:#b6ff00;border:2px inset #888;font:bold 18px 'Courier New',monospace;padding:0 4px;margin:0 1px}",
    "#uw .e{border-bottom:1px dotted #888;padding:5px 0;font-size:14px}#uw .e b{color:#ff9bf0}",
    "#uw .b88{display:inline-block;width:88px;height:31px;margin:2px;font:bold 9px/31px Arial,sans-serif;text-align:center;border:2px outset #fff;color:#000;overflow:hidden}",
    "#uw .clk{font:bold 24px 'Courier New',monospace;color:#00f0ff;text-align:center}",
    "#uw .foot{text-align:center;font-size:12px;color:#aaa;margin-top:18px}",
    "#uw .portals{min-height:90px}"
  ].join("\n"));

  /* generateur de textes : des morceaux du site, assembles sans queue ni tete */
  var REFS = ["les Yole Yole", "Gertrude", "Dave", "Dove", "Armalde", "Joser", "les Aracnus", "le canard-m\u00e9duse", "Articleland", "L'heure fragile", "le forgeron",
    "le port", "la mare", "l'espace rationnel", "la Taverne", "la for\u00eat", "le P\u00e8re No\u00ebl", "la gare", "le sex shop", "la biblioth\u00e8que"];
  var THINGS = ["une heure fragile", "trois boutons sans fond", "le mot \u00ab bient\u00f4t \u00bb", "un trousseau de lundis", "la couleur du mardi", "son ombre en retard", "des poissons rationnels",
    "un escalier horizontal", "la rumeur d'une porte", "neuf canards en trop", "le dernier article (celui d'avant)", "un train qui n'est jamais parti"];
  var VERBS = ["a oubli\u00e9", "dissout", "archive", "a pli\u00e9", "confond avec", "retourne", "a promis", "fait fermenter", "a go\u00fbt\u00e9", "d\u00e9clare perdu"];
  var PLACES = ["dans le dessous du dessus", "\u00e0 l'envers du jeudi", "entre deux plafonds", "derri\u00e8re l'ancien pr\u00e9sent", "sous le sol du ciel", "dans la m\u00e9moire acide", "au bord de nulle part en haut"];
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function sentence() {
    var s = cap(pick(REFS)) + " " + pick(VERBS) + " " + pick(THINGS) + " " + pick(PLACES) + ".";
    if (Math.random() < .35) s += " " + pick(GEO) + ".";
    if (Math.random() < .12) s = s.toUpperCase();
    return s;
  }
  function para(n) { var o = []; for (var i = 0; i < (n || rint(2, 3)); i++) o.push(sentence()); return o.join(" "); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  var uwEl = null, uwZ = [], uwIO = null, uwClock = 0;
  function removeUW() {
    clearInterval(uwClock); if (uwIO) { uwIO.disconnect(); uwIO = null; }
    uwZ.forEach(function (z) { z.destroy(); }); uwZ = [];
    if (uwEl) { uwEl.remove(); uwEl = null; }
    Z.inUnderworld = false;
  }
  function buildUW(opts) {
    removeUW();
    var r = ensureHost(), i, h = "", b88 = "";
    var digits = ""; for (i = 0; i < 7; i++) digits += "<span>" + rint(0, 9) + "</span>";
    for (i = 0; i < 6; i++) b88 += "<span class=\"b88\" style=\"background:linear-gradient(" + rint(0, 360) + "deg," + pick(PAL) + "," + pick(PAL) + ")\">" + pick(["yole.net", "\u10e5\u10d5\u10d4\u10db\u10dd\u10d7", "3 yeux", "acide!", "webring", "canard OK", "w3c ??", "Y2K \u2713", "h\u00e9h\u00e9"]) + "</span>";
    var guests = ["Dave", "Gertrude", "un canard", "Joser", "Armalde", "anonyme", "le forgeron"].sort(function () { return Math.random() - .5; }).slice(0, 4).map(function (n) {
      return "<div class=\"e\"><b>" + n + "</b> \u2014 " + sentence() + "</div>"; }).join("");
    h += "<div class=\"top\">\u003ca data-act=\"exit\">\u2b06\ufe0e remonter \u00e0 la surface</a><div class=\"mq\"><span>~*~ BIENVENUE SUR LE MONDE SOUTERRAIN SUP\u00c9RIEUR DES ZGLEBEULP ACIDES ~*~ \u10d4\u10e1 \u10d0\u10e0\u10d8\u10e1 \u10e5\u10d5\u10d4\u10db\u10dd\u10d7 \u10d3\u10d0 \u10d6\u10d4\u10db\u10dd\u10d7 ~*~ MEILLEUR AVEC 3 YEUX ~*~ " + sentence() + " ~*~</span></div></div>";
    h += "<div class=\"uwpage zrel\"><div class=\"wa\">Le Monde Souterrain<br>Sup\u00e9rieur des<br>Zglebeulp Acides</div>";
    h += "<div class=\"sub\"><span class=\"blink\">\u2605 NEW \u2605</span> page non officielle, mais plus vraie que l'officielle <span class=\"blink\">\u2605 NEW \u2605</span></div>";
    h += "<div class=\"under\">\ud83d\udea7 <b>PAGE EN CONSTRUCTION DEPUIS TOUJOURS</b> \ud83d\udea7 (et apr\u00e8s)</div>";
    h += "<div class=\"cols\"><div class=\"nav box\"><h3>MENU</h3>" +
      "\u003ca data-act=\"exit\">\ud83c\udfe0 Accueil des yoleyole</a>\u003ca data-act=\"decoy\">\ud83d\udcd6 Livre d'or</a>\u003ca data-act=\"decoy\">\ud83e\udd86 Webring des canards-m\u00e9duses</a>\u003ca data-act=\"decoy\">\u23f0 L'heure (fragile)</a>" +
      "\u003ca data-act=\"decoy\">\ud83c\udf7a La Taverne (en dessous)</a>\u003ca data-act=\"decoy\">\u2709 Nous \u00e9crire (ne pas)</a>\u003ca data-act=\"decoy\">\u10e5\u10d5\u10d4\u10db\u10dd\u10d7 \u2193\ufe0e</a>" +
      "<div class=\"rb\"></div><div class=\"cnt\">Visiteur n\u00b0<br>" + digits + "<br><small>(ou peut-\u00eatre le v\u00f4tre)</small></div></div>";
    h += "<div class=\"main\"><div class=\"box\"><h3>Qui sommes-nous ?</h3><p>" + para(3) + "</p><p>Nous sommes des taches. <b>Nous avons des yeux (1 \u00e0 3).</b> " + para(1) + "</p></div>" +
      "<div class=\"box b2\"><h3>O\u00f9 est-ce ?</h3><p>" + para(2) + "</p></div>" +
      "<div class=\"box b3 portals\" id=\"uwPortals\"><h3>\u25bc NOS PORTAILS \u25bc</h3><p class=\"blink\">(ils s'ouvriront bient\u00f4t \u2014 \u00e9tape 6)</p></div>" +
      "<div class=\"box\"><h3>Horloge officielle du temps qui n'existe pas</h3><div class=\"clk\" id=\"uwClock\">--:--:--</div><p style=\"text-align:center;font-size:13px\">(\u00e0 \u00b1\u221e minutes)</p></div>" +
      "<div class=\"box b2\"><h3>Livre d'or</h3><div class=\"guest\">" + guests + "</div></div>" +
      "<div class=\"box\"><h3>Astuces</h3><p>" + para(2) + "</p><p>" + para(2) + "</p></div>" +
      "<div class=\"box b3\"><h3>Webring</h3>" + b88 + "</div></div></div>";
    h += "<div class=\"rb\"></div><div class=\"foot\">Meilleure vue avec Netscape Navigator 3.0 en 640\u00d7480 \u2014 \u00a9 \u221e zglebeulp acides, tous droits retourn\u00e9s<br>" + sentence() + "</div></div>";
    uwEl = document.createElement("div"); uwEl.id = "uw"; uwEl.innerHTML = h;
    if (Z.kitschify) Z.kitschify(uwEl);
    r.insertBefore(uwEl, r.getElementById("tearLayer"));          /* sous la dechirure, au-dessus du site */
    Z.inUnderworld = true;
    if (Z.fillPortals) Z.fillPortals(uwEl.querySelector("#uwPortals"));
    uwEl.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-act]"); if (!a) return;
      if (a.getAttribute("data-act") === "exit") Z.leaveUnderworld();
      else if (uwZ.length) pick(uwZ).say(Z.zglLine(.6));                  /* les liens-leurres : un zglebeulp repond a la place */
    });
    var clk = uwEl.querySelector("#uwClock");
    function tick() { clk.textContent = rint(0, 31) + ":" + pad(rint(0, 99)) + ":" + pad(rint(0, 99)); }
    tick(); uwClock = setInterval(tick, 1000);
    /* les zglebeulp, repartis le long de la page ; le premier est celui qui t'a accompagne */
    var page = uwEl.querySelector(".uwpage");
    uwIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var z = e.target._z; if (e.isIntersecting && z && !z.bubble && Math.random() < .5) z.say(); });
    }, { root: uwEl, threshold: .8 });
    function put(xp, y, eyes) {
      var z = Z.makeZgl({ x: xp + "%", y: y, eyes: eyes }); z.el._z = z; page.appendChild(z.el); z.el.classList.add("pop"); uwZ.push(z); uwIO.observe(z.el); return z;
    }
    requestAnimationFrame(function () {
      var H = page.scrollHeight, n = rint(4, 6);
      var guide = put(rint(70, 88), 300, opts && opts.eyes); setTimeout(function () { if (uwEl) guide.say(Z.zglLine(1)); }, 900);
      for (var k = 0; k < n; k++) put(rint(8, 92), Math.round(H * (.2 + .7 * (k + 1) / (n + 1)) + rint(-40, 40)));
    });
    uwEl.scrollTop = 0;
  }

  /* entree : la dechirure s'ouvre, la page apparait dessous (ecran couvert), la dechirure se referme */
  Z.enterUnderworld = function (opts) {
    if (Z.busy || Z.inUnderworld) return false;
    Z.busy = true; Z.sealReturn(true);
    runTear({ onFull: function () { if (Z.closeDestinations) Z.closeDestinations(); buildUW(opts || {}); }, onDone: function () { Z.busy = false; } });
    return true;
  };
  /* sortie vers la surface (l'accueil) */
  Z.leaveUnderworld = function () {
    if (Z.busy || !Z.inUnderworld) return false;
    Z.busy = true;
    runTear({ onFull: function () { removeUW(); if (Z.closeDestinations) Z.closeDestinations(); }, onDone: function () { Z.busy = false; } });
    return true;
  };
  /* utilise par Z.travel : le monde souterrain se range quand l'ecran est couvert */
  Z.onLeaveUnderworld = function () { removeUW(); if (Z.homeFromGare) Z.homeFromGare(); };

  /* ---------- ETAPE 6 : portails du monde souterrain vers les lieux (Z.travel) + fermeture propre au retour ---------- */
  Z.addCSS([
    "#uw .prow{display:flex;flex-wrap:wrap;gap:26px;justify-content:center;align-items:flex-end;padding:14px 0 4px}",
    "#uw .pw{display:flex;flex-direction:column;align-items:center;width:112px}",
    "#uw .pw .rift{position:relative;width:56px;height:160px;min-height:0}",
    "#uw .pl{margin-top:8px;font:bold 11px/1.3 'Courier New',monospace;color:#b6ff00;text-align:center}"
  ].join("\n"));

  /* la bibliotheque d'Armalde rejoint le registre (son image, privee au script principal, est exposee par window.__YY_IMG_SAGE) */
  Z.DEST.push({ id: "biblio", label: "la bibliotheque d'Armalde", ok: has("__openBiblio"), open: function (b) { window.__openBiblio(b, window.__YY_IMG_SAGE); } });

  Z.DEST.push({ id: "lenine", w: 3, label: "la boutique de la revolution (Lenine)", ok: function () { return !!(window.__yyRevo && window.__yyRevo.open); }, open: function (b) { window.__yyRevo.open(b); } });

  /* chaque lieu a son propre bouton de sortie : on les actionne pour ne laisser aucun lieu ouvert sous le monde souterrain */
  var EXITS = [
    { host: "dave-host", sel: "#homeLink" }, { host: "taverne-host", sel: "#back" }, { host: "ile-host", sel: "#back" }, { host: "marre-host", sel: "#back" },
    { host: "rat-host", sel: "#out" }, { host: "port-host", sel: "#back" }, { host: "heure-host", sel: "#q" }, { host: "duel-host", sel: "#quit" },
    { host: "armalde-library", sel: "#back" }, { host: "revo-host", fn: "__yyRevoClose" }, { host: "forest-host", fn: "__closeForest" }, { host: "marais-host", fn: "__closeMarais" }, { host: "joser-house-host", fn: "__closeJoserHouse" }
  ];
  function closePass() {
    if (Z.closeThrone) Z.closeThrone();
    if (Z.closeSecret) Z.closeSecret();
    EXITS.forEach(function (x) {
      var h = document.getElementById(x.host); if (!h) return;
      try {
        if (x.fn) { if (typeof window[x.fn] === "function") window[x.fn](); }
        else { var b = h.shadowRoot && h.shadowRoot.querySelector(x.sel); if (b) b.click(); }
      } catch (e) { console.warn("[ZGL] fermeture " + x.host, e); }
    });
    var al = document.getElementById("articleland-host"), sr = al && al.shadowRoot; if (!sr) return;
    var sb = sr.querySelector("#sBack");                                      /* l'ecurie d'Articleland */
    if (sb && sb.getClientRects().length > 0) { try { sb.click(); } catch (e) {} }
    var gb = sr.querySelector("button.bld[aria-label=\"Gare\"]");              /* le village : sa sortie est le batiment "Gare" (action "gare") */
    if (!gareDone && gb && gb.getClientRects().length > 0) { gareDone = true; try { gb.click(); } catch (e) {} }
    if (!homeDone && Z.homeFromGare()) homeDone = true;                   /* et on ressort de la gare vers l'accueil */
  }
  var gareDone = false, homeDone = false;
  Z.homeFromGare = function () {
    var h = document.getElementById("yy-host"), sr = h && h.shadowRoot, g = sr && sr.querySelector(".yy-gare.yy-show");
    if (!g) return false;
    var hb = g.querySelector(".yy-board-btn"); if (!hb) return false;
    try { hb.click(); } catch (e) { return false; }
    return true;
  };
  /* plusieurs passes : fermer un lieu peut re-afficher Articleland, qu'il faut alors fermer aussi */
  Z.closeDestinations = function () { gareDone = false; homeDone = false; closePass(); setTimeout(closePass, 120); setTimeout(closePass, 260); };

  /* les portails de la page : des dechirures dont on ignore la destination (tiree au sort au moment du clic) */
  var PL = ["vers ailleurs (peut-\u00eatre)", "\u10e5\u10d5\u10d4\u10db\u10dd\u10d7 \u2192\ufe0e \u10d6\u10d4\u10db\u10dd\u10d7", "la porte qui n'en est pas une", "sortie de secours (non)", "???", "\u10d4\u10e1 \u10d0\u10e5 \u10d0\u10e0\u10d8\u10e1", "par ici, ou pas"];
  Z.fillPortals = function (box) {
    if (!box) return;
    box.innerHTML = "<h3>\u25bc NOS PORTAILS \u25bc</h3><p style=\"font-size:14px\">Cliquez. Nous ne savons pas o\u00f9 cela m\u00e8ne. <i>\u00c7a change \u00e0 chaque fois.</i></p><div class=\"prow\"></div>";
    var row = box.querySelector(".prow"), n = rint(3, 5), i;
    for (i = 0; i < n; i++) (function () {
      var w = document.createElement("div"); w.className = "pw";
      var b = document.createElement("button"), e = newEdge();
      b.type = "button"; b.className = "rift"; b.setAttribute("aria-label", "Un portail vers un endroit inconnu du site");
      b.innerHTML = "<div class=\"rf m\"></div><div class=\"rf c\"></div><div class=\"rf k\"></div>";
      var fm = b.children[0], fc = b.children[1], fk = b.children[2], a = rnd(.5, .72);
      function jag() { shake(e, .3); fm.style.clipPath = polygon(e, a, 50, -3, 5); fc.style.clipPath = polygon(e, a, 50, 3, 5); fk.style.clipPath = polygon(e, a, 50, 0, 0); }
      jag(); var t = setInterval(function () { if (!b.isConnected) clearInterval(t); else jag(); }, 170 + rint(0, 80));
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var r = b.getBoundingClientRect();
        if (!Z.travel(null, { cx: (r.left + r.width / 2) / innerWidth * 100 })) toast("\u10ef\u10d4\u10e0 \u10d0\u10e0\u10d0  (pas maintenant)");
      });
      var l = document.createElement("div"); l.className = "pl"; l.textContent = (Math.random() < .35 ? "\u10de\u10dd\u10e0\u10e2\u10d0\u10da\u10d8 n\u00b0" + rint(1, 999) : pick(PL));
      w.appendChild(b); w.appendChild(l); row.appendChild(w);
    })();
  };

  /* ---------- ETAPE 7 : le trone du zglebeulp supreme de l'interdimension (nouvelle destination des portails) ---------- */
  Z.addCSS([
    "#throne{position:absolute;inset:0;overflow:hidden;pointer-events:auto;background:radial-gradient(ellipse at 50% 36%,#43096f 0,#12001f 55%,#05000a 100%)}",
    "#throne .stars{position:absolute;inset:0;background:radial-gradient(#fff 1px,transparent 1.5px) 0 0/73px 73px,radial-gradient(#00f0ff 1px,transparent 1.5px) 31px 17px/101px 101px,radial-gradient(#ff00c8 1px,transparent 1.5px) 55px 61px/127px 127px;animation:thst 7s steps(14,end) infinite}",
    "@keyframes thst{to{background-position:0 73px,31px 118px,55px 188px}}",
    "#throne .floor{position:absolute;left:0;right:0;bottom:0;height:30%;background:repeating-conic-gradient(#1a0033 0 25%,#2b0052 0 50%) 0 0/56px 56px;border-top:4px solid #ff00c8;opacity:.9}",
    "#throne .tstage{position:absolute;left:50%;top:3%;transform:translateX(-50%)}",
    "#throne .tstage>svg,#throne .tstage .rings{position:absolute;overflow:visible;shape-rendering:crispEdges}",
    "#throne .tthr{inset:0;width:100%;height:100%}",
    "#throne .tthr .gA{transform:translate(-3px,0);animation:zgj1 .8s steps(1,end) infinite}#throne .tthr .gB{transform:translate(3px,0);animation:zgj2 1s steps(1,end) infinite}",
    "#throne .rings{left:50%;top:47%;transform:translate(-50%,-50%);animation:thw 6s steps(12,end) infinite}",
    "@keyframes thw{0%,100%{transform:translate(-50%,-50%) rotate(-3deg)}50%{transform:translate(-50%,-50%) rotate(4deg)}}",
    "#throne .rg{animation:rgd 1.1s steps(6,end) infinite}@keyframes rgd{to{stroke-dashoffset:-25}}",
    "#throne .zg.sup{left:50%;top:47%}",
    "#throne .tdlg{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);width:min(94vw,560px);background:#12001f;border:4px solid #ffe600;box-shadow:7px 7px 0 #ff00c8;",
    "  color:#fff;font:15px/1.45 'Noto Sans Georgian','Sylfaen','DejaVu Sans',Arial,sans-serif;z-index:4}",
    "#throne .tdlg .bar{background:repeating-linear-gradient(90deg,#ffe600 0 10px,#7a00ff 10px 20px);color:#12001f;font:bold 12px 'Courier New',monospace;letter-spacing:.1em;padding:4px 10px}",
    "#throne .ttxt{padding:12px 14px 6px;min-height:92px;color:#b6ff00;font-weight:bold}",
    "#throne .ttxt .fr{color:#ffe600;font-family:'Courier New',monospace;text-shadow:1px 0 #ff00c8,-1px 0 #00f0ff}",
    "#throne .tch{display:flex;gap:10px;padding:6px 14px 14px;flex-wrap:wrap}",
    "#throne .tch button{flex:1 1 150px;font:bold 14px 'Noto Sans Georgian','Sylfaen','DejaVu Sans',Arial,sans-serif;cursor:pointer;padding:9px 12px;border:3px solid #12001f;box-shadow:4px 4px 0 #ff00c8;color:#12001f}",
    "#throne .tch button:active{transform:translate(4px,4px);box-shadow:0 0 0 #ff00c8}",
    "#throne .tch .nx{background:#ffe600}#throne .tch .bk{background:#e9d9ff}",
    "#throne .tch small{display:block;font:bold 11px 'Courier New',monospace;opacity:.8}"
  ].join("\n"));

  /* ce que dit le zglebeulp supreme : des indices, dans l'ordre (le compteur est garde d'une visite a l'autre) */
  var T_INTRO = "\u10d5\u10d8\u10dc \u10db\u10dd\u10d5\u10d8\u10d3\u10d0 \u10e9\u10d4\u10db\u10e1 \u10e2\u10d0\u10ee\u10e2\u10d7\u10d0\u10dc? *Je suis le zglebeulp supr\u00eame de l'interdimension.* Approche. \u00c9coute.";
  var T_HINTS = [
    "*Le monde des yoleyole* n'est pas un lieu. C'est une *couche*, pos\u00e9e sur autre chose.",
    "Ce que tu appelles *le site*, nous l'appelons *la peau*. \u10e5\u10d5\u10d4\u10db\u10dd\u10d7 \u10d0\u10e0\u10d8\u10e1 \u10d6\u10d4\u10db\u10dd\u10d7.",
    "Rien n'y est \u00e9crit. Tout y est *recopi\u00e9*. Les yoleyole ne se souviennent que de ce qu'on leur *relit*.",
    "Les informations cruciales ne sont pas ici. Elles sont dans *un livre*. *Armalde* l'a \u00e9crit.",
    "Il l'a \u00e9crit *sous LSD*, apr\u00e8s que *L\u00e9nine* le lui a donn\u00e9. \u10d4\u10e0\u10d7\u10d8 \u10d1\u10d0\u10e0\u10d0\u10d7\u10d8, \u10d4\u10e0\u10d7\u10d8 \u10e1\u10d0\u10e6\u10d0\u10db\u10dd.",
    "Puis Armalde a *cach\u00e9 le livre*. Il a eu peur de ce qu'il avait compris. \u10d3\u10e0\u10dd \u10d0\u10e0 \u10d0\u10e0\u10e1\u10d4\u10d1\u10dd\u10d1\u10e1.",
    "Pour l'obtenir et le lire, il faut aller voir *Armalde sous LSD*. Lui seul sait o\u00f9 il l'a mis.",
    "Cherche *L\u00e9nine*. Sa boutique s'ouvre parfois *hors du temps*. Le carton est le d\u00e9but du chemin."
  ];
  var T_AFTER = ["Je t'ai tout dit. *Armalde sous LSD*, voil\u00e0 la cl\u00e9. \u10dc\u10d0\u10ee\u10d4, \u10dc\u10d0\u10ee\u10d4, \u10dc\u10d0\u10ee\u10d4.", "Le livre attend. *Cherche-le.* Le site ne te le donnera pas de lui-m\u00eame.",
    "Tu reviens ? Bien. Rappelle-toi : *L\u00e9nine*, le carton, puis *Armalde*."];
  var T_OWNED = ["Tu as lu le livre ? Alors tu sais. *Ne le dis pas aux canards.* \u10e1\u10d0\u10d8\u10d3\u10e3\u10db\u10da\u10dd.", "Le grand secret est entre tes mains. *Gertrude* et moi, nous te regardons. \u10dc\u10d0\u10ee\u10d4, \u10dc\u10d0\u10ee\u10d4."];
  function hintGet() { var v = 0; try { v = parseInt(localStorage.getItem("zgl_hint_v1"), 10) || 0; } catch (e) { v = Z._hint || 0; } return v; }
  function hintSet(v) { Z._hint = v; try { localStorage.setItem("zgl_hint_v1", String(v)); } catch (e) {} }

  function ringsSVG(id, front) {
    var rs = [[128, 30, -16, "#ffe600"], [112, 24, 24, "#ff00c8"], [138, 42, 76, "#00f0ff"]];
    return "<svg viewBox=\"-150 -150 300 300\" width=\"100%\" height=\"100%\" style=\"position:absolute;inset:0\"><defs><clipPath id=\"" + id + "\"><rect x=\"-150\" y=\"" + (front ? 0 : -150) + "\" width=\"300\" height=\"150\"/></clipPath></defs><g clip-path=\"url(#" + id + ")\">" +
      rs.map(function (r) { return "<ellipse class=\"rg\" rx=\"" + r[0] + "\" ry=\"" + r[1] + "\" transform=\"rotate(" + r[2] + ")\" fill=\"none\" stroke=\"" + r[3] + "\" stroke-width=\"6\" stroke-dasharray=\"18 7\"/>"; }).join("") + "</g></svg>";
  }
  function throneSVG() {
    function R(x, y, w, h, c) { return "<rect x=\"" + x + "\" y=\"" + y + "\" width=\"" + w + "\" height=\"" + h + "\" fill=\"" + c + "\"/>"; }
    function body(k, alt) {
      var G = alt || "#ffe600", P = alt || "#4b0082", M = alt || "#ff00c8", V = alt || "#7a00ff";
      return R(10, 206, 180, 14, V) + R(30, 192, 140, 14, M) + R(50, 178, 100, 14, G) +                    /* marches */
        R(50, 24, 100, 156, G) + R(60, 12, 80, 12, G) + R(75, 2, 50, 10, G) + R(92, -10, 16, 12, G) + R(50, 8, 10, 16, G) + R(140, 8, 10, 16, G) + /* dossier a pointes */
        R(64, 38, 72, 130, P) + R(80, 52, 40, 8, M) + R(88, 70, 24, 8, M) + R(96, 88, 8, 8, M) +          /* coussin */
        R(44, 146, 112, 28, M) + R(28, 112, 22, 66, G) + R(150, 112, 22, 66, G) + R(24, 104, 30, 10, G) + R(146, 104, 30, 10, G) + /* assise et accoudoirs */
        (alt ? "" : R(94, 22, 12, 12, "#00f0ff") + R(58, 60, 6, 6, "#fff") + R(136, 60, 6, 6, "#fff"));   /* bijoux */
    }
    return "<svg class=\"tthr\" viewBox=\"-10 -14 220 240\"><g class=\"gA\" opacity=\".8\">" + body(0, "#00f0ff") + "</g><g class=\"gB\" opacity=\".8\">" + body(0, "#ff00c8") + "</g><g>" + body(0) + "</g></svg>";
  }

  var throneEl = null, throneZ = [], throneBack = null, throneTimer = 0;
  function closeThrone() {
    clearInterval(throneTimer); throneZ.forEach(function (z) { z.destroy(); }); throneZ = [];
    if (throneEl) { throneEl.remove(); throneEl = null; Z.inThrone = false; var b = throneBack; throneBack = null; if (b) { try { b(); } catch (e) {} } }
  }
  Z.closeThrone = closeThrone;
  function openThrone(back) {
    closeThrone();
    var r = ensureHost(), S = Math.round(Math.min(innerWidth * .86, innerHeight * .5, 460)), SZ = Math.round(S * .5);
    var el = document.createElement("div"); el.id = "throne"; el.className = "zrel";
    el.innerHTML = "<div class=\"stars\"></div><div class=\"floor\"></div><div class=\"tstage\" style=\"width:" + S + "px;height:" + S + "px\">" + throneSVG() +
      "<div class=\"rings\" style=\"width:" + Math.round(S * 1.25) + "px;height:" + Math.round(S * 1.25) + "px\">" + ringsSVG("thB", false) + "</div></div>" +
      "<div class=\"tdlg\" role=\"dialog\" aria-label=\"Le zglebeulp supreme parle\"><div class=\"bar\">\ud83d\udc51 LE ZGLEBEULP SUPR\u00caME DE L'INTERDIMENSION</div><div class=\"ttxt\"></div>" +
      "<div class=\"tch\"><button type=\"button\" class=\"nx\">\u10d2\u10d0\u10d2\u10e0\u10eb\u10d4\u10da\u10d4\u10d1\u10d0<small>suite \u25b8</small></button><button type=\"button\" class=\"bk\">\u21a9\ufe0e \u10e5\u10d5\u10d4\u10d5\u10d8\u10d7<small>redescendre</small></button></div></div>";
    r.insertBefore(el, r.getElementById("tearLayer")); throneEl = el; throneBack = back || null; Z.inThrone = true;
    var stage = el.querySelector(".tstage");
    /* le zglebeulp supreme : 8 yeux, dore, avec des anneaux (une moitie derriere lui, une moitie devant) */
    var sup = Z.makeZgl({ size: SZ, eyes: 8, main: "#b6ff00", acc: "#ff00c8", ed: 17,
      spots: [[26, 30], [50, 20], [74, 30], [18, 52], [82, 52], [32, 74], [50, 82], [68, 74]], onClick: function () { next(); } });
    sup.el.classList.add("sup"); sup.el.setAttribute("aria-label", "Le zglebeulp supreme (8 yeux, entoure d'anneaux)"); stage.appendChild(sup.el); throneZ.push(sup);
    var fr = document.createElement("div"); fr.className = "rings"; fr.style.cssText = "width:" + Math.round(S * 1.25) + "px;height:" + Math.round(S * 1.25) + "px;pointer-events:none;z-index:2";
    fr.innerHTML = ringsSVG("thF", true); stage.appendChild(fr);
    /* deux petits courtisans, qui marmonnent */
    [8, 82].forEach(function (xp) { var c = Z.makeZgl({ size: 66, x: xp + "%", y: Math.round(innerHeight * .62) }); el.appendChild(c.el); c.el.classList.add("pop"); throneZ.push(c); });
    var txt = el.querySelector(".ttxt"), nx = el.querySelector(".nx"), bk = el.querySelector(".bk"), tk = [], ci = 0, typing = false;
    function typeLine(s) {
      clearInterval(throneTimer); tk = tokens(s); ci = 0; typing = true; zap(.12);
      throneTimer = setInterval(function () { ci++; txt.innerHTML = render(tk, ci, ci < tk.length); if (ci >= tk.length) { clearInterval(throneTimer); typing = false; } }, 34);
    }
    function next() {
      if (typing) { ci = tk.length - 1; return; }                       /* un clic pendant la frappe affiche la fin de la phrase */
      var i = hintGet(), line;
      if (i < T_HINTS.length) { line = T_HINTS[i]; hintSet(i + 1); } else line = pick(Z.book && Z.book.owned ? T_OWNED : T_AFTER);
      typeLine(line);
    }
    nx.addEventListener("click", next);
    bk.addEventListener("click", function () { if (!Z.enterUnderworld || !Z.enterUnderworld({ from: "trone" })) toast("\u10ef\u10d4\u10e0 \u10d0\u10e0\u10d0  (pas maintenant)"); });
    typeLine(T_INTRO);
  }
  Z.DEST.push({ id: "trone", label: "le trone du zglebeulp supreme de l'interdimension", ok: function () { return true; }, open: function (b) { openThrone(b); } });

  /* ---------- ETAPE 8 : Armalde sous LSD -> piece secrete -> le livre ---------- */
  /* texte du livre : tel que fourni (orthographe d'origine conservee) */
  var BOOK_TITLE = "Ce livre contient la verite universelle du monde des yoleyole";
  var BOOK_PAGES = [
    "le monde des yoleyole est en fait une superposition de \"peau\" , de differentes natures , la couche primaire est la couche Article , au dessus de cette couche primaire , inacessible au simple visiteurs du site , au dessus de cette couche existe le monde souterrain superieure des zglebeulps , souterrain par raport au monde visible des yoleyole , mais superieure par raport a la base primaire inacessible . les zglebeulps sont des \u00eatres divins et a l'esprit infiniment \u00e9clair\u00e9e par raport au commun des mortels , cependant ils ne se montre que peut et il faut emprunter des failles de r\u00e9alit\u00e9 pour rejoindre leurs monde qui nous apparait comme un vieux site kitch.",
    "Ces 3 couche de r\u00e9alit\u00e9es furent cr\u00e9e par l'esprit du grand zglebeulp supr\u00e8me qui s'incarne tanto comme le grand zglebeulp supr\u00e8me dans le monde souterrain superieure tanto comme Gertrude dans le monde visible de la surface des yoleyole . Gertrude \u00e9tant un canard , son enveloppe charnelle est beaucoup plus sexy , d'une part pour les autre canards ( qui sont des \u00eatre tr\u00e9s philosophiques ) , et sutout pour les autres visiteurs qui serons moins effrayer par un canard que par le grand zglebeulp supr\u00e8me , (de toute facon plus a l'aise bien au chaud entre deux couches de r\u00e9alit\u00e9 ), car oui le grand zglebeulp et Gertrude sont la m\u00eame entit\u00e9 , mais dans 2 corps differents .",
    "Un jour Armald ( moi , je crois ) ai d\u00e9ocouvert le secret de la r\u00e9alit\u00e9 du site ( l'univers) gr\u00e2ce au LSD de L\u00e9nine , suite a cela les zglebeulps on cr\u00e9e des failles dimentionelles dans certaine livre de ma bibliotheque qui peuvent t\u00e9l\u00e9porter ses lecteurs dans des endroit al\u00e9atoires du site.",
    "Ce livre doit rester secret pour \u00e9viter une r\u00e9volte existentielle des habitant du monde, tel que les yoleyole ou les poulpes , m\u00e9duses et canards qui serais bien surprit d'apprendre que le monde est controler en secret par les zglebeulps et Gertrude"
  ];
  function ownedGet() { try { return localStorage.getItem("zgl_book_v1") === "1"; } catch (e) { return !!Z._owned; } }
  function ownedSet() { Z._owned = true; try { localStorage.setItem("zgl_book_v1", "1"); } catch (e) {} if (Z.book) Z.book.owned = true; }
  Z.book = { available: true, title: BOOK_TITLE, pages: BOOK_PAGES, owned: ownedGet() };

  Z.addCSS([
    "#secret{position:absolute;inset:0;overflow:hidden;pointer-events:auto;background:#1a0d06}",
    "#secret .sbg{position:absolute;inset:0;animation:slsd 7s linear infinite}",
    "@keyframes slsd{to{filter:hue-rotate(360deg) saturate(1.7)}}",
    "#secret .wall{position:absolute;left:0;right:0;top:0;height:70%;background:repeating-linear-gradient(90deg,#4a2c14 0 38px,#321c0c 38px 42px)}",
    "#secret .floor{position:absolute;left:0;right:0;bottom:0;height:30%;background:repeating-conic-gradient(#3b2210 0 25%,#241308 0 50%) 0 0/60px 60px;border-top:6px solid #5a3818}",
    "#secret .shelf{position:absolute;top:5%;width:min(27vw,230px);height:58%}#secret .shelf.l{left:2%}#secret .shelf.r{right:2%}",
    "#secret .shelf svg{width:100%;height:100%;shape-rendering:crispEdges}",
    "#secret .door{position:absolute;left:50%;top:9%;width:min(24vw,200px);height:50%;transform:translateX(-50%);border:8px solid #5a3818;border-bottom:0;border-radius:90px 90px 0 0;",
    "  background:radial-gradient(ellipse at 50% 85%,#fff6a8 0,#ffe600 22%,#ff00c8 58%,#12001f 100%);box-shadow:inset 0 0 40px #000}",
    "#secret .desk{position:absolute;left:50%;bottom:24%;width:min(46vw,360px);height:54px;transform:translateX(-50%);background:#6b4119;border:5px solid #3b2210;box-shadow:0 24px 0 -6px #3b2210}",
    "#secret .bk{position:absolute;left:50%;bottom:calc(24% + 54px);transform:translateX(-50%);width:84px;height:62px;background:none;border:0;padding:0;cursor:pointer;animation:bkg 1.6s steps(4,end) infinite}",
    "#secret .bk[hidden]{display:none}",
    "@keyframes bkg{50%{filter:drop-shadow(0 0 14px #ffe600) drop-shadow(0 0 28px #ff00c8)}}",
    "#secret .candle{position:absolute;bottom:calc(24% + 54px);width:14px;height:44px;background:#f4efe3;border:2px solid #12001f}",
    "#secret .candle::before{content:'';position:absolute;left:1px;top:-20px;width:8px;height:16px;background:#ffe600;border-radius:50% 50% 40% 40%;box-shadow:0 0 18px 8px rgba(255,160,0,.7);animation:sfl .3s steps(2,end) infinite}",
    "@keyframes sfl{50%{transform:scaleY(1.25) translateX(1px)}}",
    "#secret .arm{position:absolute;left:11%;bottom:21%;height:min(42vh,290px);image-rendering:pixelated;animation:armt 2.4s steps(6,end) infinite;filter:drop-shadow(0 0 6px #ff00c8) drop-shadow(3px 0 0 #00f0ff)}",
    "@keyframes armt{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-6px) rotate(2deg) hue-rotate(70deg)}}",
    "#secret .sdlg{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);width:min(94vw,560px);background:#12001f;border:4px solid #ff00c8;color:#fff;z-index:4;",
    "  font:15px/1.45 'Noto Sans Georgian','Sylfaen','DejaVu Sans',Arial,sans-serif}",
    "#secret .sdlg .bar{background:repeating-linear-gradient(90deg,#ff00c8 0 10px,#00f0ff 10px 20px);color:#12001f;font:bold 12px 'Courier New',monospace;letter-spacing:.1em;padding:4px 10px}",
    "#secret .stxt{padding:12px 14px 6px;min-height:84px;color:#b6ff00;font-weight:bold}",
    "#secret .stxt .fr{color:#ffe600;font-family:'Courier New',monospace;text-shadow:1px 0 #ff00c8,-1px 0 #00f0ff}",
    "#secret .sch{display:flex;gap:10px;padding:6px 14px 14px;flex-wrap:wrap}",
    "#secret .sch button{flex:1 1 140px;font:bold 14px 'Noto Sans Georgian','Sylfaen','DejaVu Sans',Arial,sans-serif;cursor:pointer;padding:9px 12px;border:3px solid #12001f;box-shadow:4px 4px 0 #ff00c8;color:#12001f;background:#b6ff00}",
    "#secret .sch button:active{transform:translate(4px,4px);box-shadow:0 0 0 #ff00c8}#secret .sch button[hidden]{display:none}",
    "#secret .rdbg{position:absolute;inset:0;z-index:6;background:rgba(10,0,20,.82);display:flex;align-items:center;justify-content:center;padding:12px;animation:dimin .3s steps(4,end)}",
    "#secret .rd{width:min(94vw,640px);max-height:88vh;display:flex;flex-direction:column;background:#f4e6c4;color:#2b1d14;border:8px double #5a3818;font:17px/1.6 Georgia,'Times New Roman',serif;",
    "  box-shadow:0 0 0 4px #ff00c8,0 0 0 8px #00f0ff,0 0 0 12px #ffe600,0 0 0 16px #b6ff00}",
    "#secret .rd h2{margin:0;padding:12px 16px 8px;text-align:center;font:bold 15px 'Courier New',monospace;letter-spacing:.06em;text-transform:uppercase;border-bottom:3px double #5a3818;color:#7a1d1d}",
    "#secret .rdtxt{padding:14px 20px;overflow-y:auto;flex:1;min-height:120px}",
    "#secret .rdnav{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px 12px;border-top:3px double #5a3818;font:bold 13px 'Courier New',monospace}",
    "#secret .rdnav button{font:bold 14px Georgia,serif;cursor:pointer;padding:6px 12px;border:3px solid #2b1d14;background:#ffe600;box-shadow:3px 3px 0 #2b1d14;color:#2b1d14}",
    "#secret .rdnav button:disabled{opacity:.35;cursor:default}",
    ".dlg .portrait img{max-width:100%;max-height:100%;image-rendering:pixelated;animation:armt 2.4s steps(6,end) infinite;filter:drop-shadow(0 0 6px #ff00c8) drop-shadow(3px 0 0 #00f0ff)}"
  ].join("\n"));

  function acidOn() { return !!document.getElementById("yyAcidExit"); }   /* le bouton "Redescendre (je suis un lache)" n'existe que pendant l'effet LSD de Lenine */
  var secEl = null, secT = 0;
  function closeSecret() { clearTimeout(secT); clearInterval(secT); if (secEl) { secEl.remove(); secEl = null; } Z.inSecret = false; }
  Z.closeSecret = closeSecret;
  function shelfSVG(w, h) {
    var rows = 4, rh = h / rows, o = "<rect x=\"2\" y=\"2\" width=\"" + (w - 4) + "\" height=\"" + (h - 4) + "\" fill=\"#24120a\" stroke=\"#5a3818\" stroke-width=\"4\"/>", y, x;
    for (y = 0; y < rows; y++) {
      x = 8;
      while (x < w - 20) {
        var bw = rint(8, 17), bh = rint(Math.floor(rh * .5), Math.floor(rh - 10)), c = pick(["#7a1d1d", "#1d4f7a", "#2d6a2d", "#7a5a1d", "#5a1d7a", "#b3201a", "#ffe600", "#ff00c8", "#00a8b0"]), by = y * rh + rh - 6 - bh;
        o += "<rect x=\"" + x + "\" y=\"" + by + "\" width=\"" + bw + "\" height=\"" + bh + "\" fill=\"" + c + "\"/><rect x=\"" + (x + 2) + "\" y=\"" + (by + 4) + "\" width=\"2\" height=\"" + (bh - 8) + "\" fill=\"rgba(255,255,255,.35)\"/>";
        x += bw + 2;
      }
      o += "<rect x=\"2\" y=\"" + (y * rh + rh - 6) + "\" width=\"" + (w - 4) + "\" height=\"6\" fill=\"#5a3818\"/>";
    }
    return "<svg viewBox=\"0 0 " + w + " " + h + "\" preserveAspectRatio=\"none\">" + o + "</svg>";
  }
  function bookSVG() {
    return "<svg viewBox=\"0 0 21 16\" width=\"84\" height=\"62\" shape-rendering=\"crispEdges\"><rect x=\"1\" y=\"2\" width=\"19\" height=\"13\" fill=\"#3b0a63\"/><rect x=\"0\" y=\"1\" width=\"19\" height=\"13\" fill=\"#b3201a\"/><rect x=\"2\" y=\"3\" width=\"15\" height=\"9\" fill=\"#7a1d1d\"/>" +
      "<rect x=\"8\" y=\"5\" width=\"3\" height=\"1\" fill=\"#fff\"/><rect x=\"7\" y=\"6\" width=\"5\" height=\"3\" fill=\"#fff\"/><rect x=\"9\" y=\"7\" width=\"1\" height=\"1\" fill=\"#12001f\"/><rect x=\"8\" y=\"9\" width=\"3\" height=\"1\" fill=\"#fff\"/>" +
      "<rect x=\"2\" y=\"3\" width=\"15\" height=\"1\" fill=\"#ffe600\"/><rect x=\"2\" y=\"11\" width=\"15\" height=\"1\" fill=\"#ffe600\"/></svg>";
  }
  var ARM_L1 = "\u10f0\u10d0\u10f0\u10d0... *Tu es venu me voir sous LSD.* Moi aussi, je suis venu me voir.";
  var ARM_L2 = "*Tiens. Prends-le. Tout de suite.* Je l'ai \u00e9crit quand les couleurs avaient un go\u00fbt.";
  var ARM_L3 = "*Ne dis rien \u00e0 personne.* Surtout pas aux canards. \u10dc\u10e3 \u10d2\u10d4\u10e2\u10e7\u10d5\u10d8, \u10dc\u10e3.";
  function openSecret() {
    closeSecret(); Z.top();
    var r = ensureHost(), el = document.createElement("div"); el.id = "secret"; el.className = "zrel";
    var img = window.__YY_IMG_SAGE ? "<img class=\"arm\" alt=\"Armalde, sous LSD\" src=\"" + window.__YY_IMG_SAGE + "\">" : "";
    el.innerHTML = "<div class=\"sbg\"><div class=\"wall\"></div><div class=\"floor\"></div><div class=\"shelf l\">" + shelfSVG(120, 260) + "</div><div class=\"shelf r\">" + shelfSVG(120, 260) + "</div><div class=\"door\"></div>" +
      "<div class=\"candle\" style=\"left:calc(50% - 170px)\"></div><div class=\"candle\" style=\"left:calc(50% + 156px)\"></div><div class=\"desk\"></div></div>" + img +
      "<button type=\"button\" class=\"bk\" hidden aria-label=\"Le livre\">" + bookSVG() + "</button>" +
      "<div class=\"sdlg\" role=\"dialog\" aria-label=\"Armalde sous LSD\"><div class=\"bar\">ARMALDE.EXE \u2014 PI\u00c8CE SECR\u00c8TE (ne pas ouvrir)</div><div class=\"stxt\"></div>" +
      "<div class=\"sch\"><button type=\"button\" class=\"skip\">\u10d2\u10d0\u10db\u10dd\u10e2\u10dd\u10d5\u10d4\u10d1\u10d0<small> passer \u25b8</small></button><button type=\"button\" class=\"again\" hidden>\ud83d\udcd6 relire le livre</button><button type=\"button\" class=\"out\" hidden>\u21a9\ufe0e revenir \u00e0 la biblioth\u00e8que</button></div></div>";
    r.insertBefore(el, r.getElementById("tearLayer")); secEl = el; Z.inSecret = true;
    var txt = el.querySelector(".stxt"), skip = el.querySelector(".skip"), again = el.querySelector(".again"), out = el.querySelector(".out"), bk = el.querySelector(".bk"), given = false, tm = 0;
    function typeInto(s, done) {
      var tk = tokens(s), i = 0; clearInterval(tm);
      tm = setInterval(function () { i++; txt.innerHTML = render(tk, i, i < tk.length); if (i >= tk.length) { clearInterval(tm); if (done) secT = setTimeout(done, 1100); } }, 34);
    }
    function reader() {
      var p = -1, bg = document.createElement("div"); bg.className = "rdbg";
      bg.innerHTML = "<div class=\"rd\" role=\"dialog\" aria-label=\"Le livre d'Armalde\"><h2></h2><div class=\"rdtxt\"></div><div class=\"rdnav\"><button type=\"button\" class=\"pv\">\u25c2</button><span class=\"pg\"></span><button type=\"button\" class=\"nx\">\u25b8</button><button type=\"button\" class=\"cl\">refermer</button></div></div>";
      el.appendChild(bg);
      var h2 = bg.querySelector("h2"), body = bg.querySelector(".rdtxt"), pg = bg.querySelector(".pg"), pv = bg.querySelector(".pv"), nx = bg.querySelector(".nx");
      function show() {
        h2.textContent = p < 0 ? "\u2605 \u2605 \u2605" : BOOK_TITLE;
        body.innerHTML = ""; var t = document.createElement("p");
        if (p < 0) { t.style.cssText = "text-align:center;font:bold 20px Georgia,serif;margin:22px 0"; t.textContent = BOOK_TITLE; } else t.textContent = BOOK_PAGES[p];
        body.appendChild(t); body.scrollTop = 0; pg.textContent = (p + 2) + " / " + (BOOK_PAGES.length + 1);
        pv.disabled = p < 0; nx.disabled = p >= BOOK_PAGES.length - 1;
      }
      pv.addEventListener("click", function () { if (p > -1) { p--; show(); } });
      nx.addEventListener("click", function () { if (p < BOOK_PAGES.length - 1) { p++; show(); } });
      bg.querySelector(".cl").addEventListener("click", function () { bg.remove(); skip.hidden = true; again.hidden = false; out.hidden = false; typeInto(ARM_L3); });
      show();
    }
    function give() {
      if (given) return; given = true; clearTimeout(secT); clearInterval(tm);
      ownedSet(); bk.hidden = false; zap(.4);
      txt.innerHTML = render(tokens("*Prends-le.* \u2014 Le livre est \u00e0 toi."), 99, false);
      secT = setTimeout(reader, 700);
    }
    skip.addEventListener("click", give);
    again.addEventListener("click", reader); bk.addEventListener("click", function () { if (given) reader(); });
    out.addEventListener("click", function () { if (!Z.busy) { Z.busy = true; runTear({ onFull: closeSecret, onDone: function () { Z.busy = false; } }); } });
    typeInto(ARM_L1, function () { typeInto(ARM_L2, give); });
  }

  /* Armalde, voyant le carton de Lenine dans tes yeux, t'emmene derriere l'etagere */
  Z.armaldeLSD = function () {
    if (Z.inSecret || Z.dialogOpen || Z.busy) return false;
    Z.dialogOpen = true; Z.top();
    var r = ensureHost(), layer = r.getElementById("dlgLayer");
    if (!layer) { layer = document.createElement("div"); layer.id = "dlgLayer"; r.appendChild(layer); }
    var dim = document.createElement("div"), img = window.__YY_IMG_SAGE ? "<img alt=\"Armalde\" src=\"" + window.__YY_IMG_SAGE + "\">" : "";
    dim.className = "dim";
    dim.innerHTML = "<div class=\"dlg\" role=\"dialog\" aria-label=\"Armalde parle\"><div class=\"bar\">ARMALDE.EXE \u2014 (sous LSD)</div><div class=\"body\"><div class=\"portrait\">" + img + "</div><div class=\"txt\"></div></div>" +
      "<div class=\"choices\"><button type=\"button\" class=\"yes\">\u10d2\u10d0\u10d5\u10e7\u10d5\u10d4\u10d1\u10d8<small>le suivre \u25b8</small></button></div></div>";
    layer.appendChild(dim);
    var txt = dim.querySelector(".txt"), tk = tokens("Oh... *le carton de L\u00e9nine* brille dans tes yeux. Viens. Suis-moi, *derri\u00e8re l'\u00e9tag\u00e8re*."), i = 0, tm = 0, to = 0, gone = false;
    function go() {
      if (gone) return; gone = true; clearInterval(tm); clearTimeout(to);
      Z.busy = true;
      runTear({ onFull: function () { dim.remove(); Z.dialogOpen = false; openSecret(); }, onDone: function () { Z.busy = false; } });
    }
    tm = setInterval(function () { i++; txt.innerHTML = render(tk, i, i < tk.length); if (i >= tk.length) { clearInterval(tm); to = setTimeout(go, 1500); } }, 36);
    dim.querySelector(".yes").addEventListener("click", go);
    return true;
  };
  /* on enveloppe l'ouverture de la bibliotheque : si l'effet LSD de Lenine est actif, Armalde le remarque */
  (function () {
    /* CORRECTIF : ce script s'execute AVANT que la bibliotheque d'Armalde definisse window.__openBiblio ; l'ancien code abandonnait donc
       tout de suite et la piece secrete ne se declenchait jamais. On reessaie jusqu'a ce que la fonction existe. */
    function install() {
      var ob = window.__openBiblio; if (typeof ob !== "function") return false; if (ob.__zgl) return true;
      var w = function () {
        var res = ob.apply(this, arguments);
        /* Armalde reagit des que l'ecran est libre (arrivee par un portail : la dechirure dure encore un moment) */
        (function tryArm(n) {
          setTimeout(function () {
            if (!acidOn() || Z.inSecret || !document.getElementById("armalde-library")) return;
            if (Z.busy || Z.dialogOpen) { if (n < 25) tryArm(n + 1); return; }
            Z.armaldeLSD();
          }, n ? 300 : 600);
        })(0);
        return res;
      };
      w.__zgl = true; window.__openBiblio = w; return true;
    }
    if (install()) return;
    var tries = 0, iv = setInterval(function () { if (install() || ++tries > 400) clearInterval(iv); }, 150);
    document.addEventListener("DOMContentLoaded", install); window.addEventListener("load", install);
  })();

  /* ---------- KITSCH++ : le monde souterrain en fait toujours trop ; des bordures de couleurs qui se superposent un peu partout ---------- */
  Z.addCSS([
    "#uw{font-size:18px;animation:uwbg 9s linear infinite}",
    "@keyframes uwbg{to{background-position:0 97px,48px 48px}}",
    "#uw .uwpage{max-width:960px;padding:34px 46px 90px}",
    "#uw .top{box-shadow:0 4px 0 #ff00c8,0 8px 0 #00f0ff,0 12px 0 #ffe600,0 16px 0 #b6ff00}",
    "#uw .top .mq{font-size:15px}",
    "#uw .wa{font-size:clamp(34px,9vw,72px);margin:30px 0 8px;filter:drop-shadow(3px 3px 0 #00f0ff) drop-shadow(6px 6px 0 #ff00c8) drop-shadow(9px 9px 0 #000);animation:uwhue2 2.4s steps(6,end) infinite}",
    "@keyframes uwhue2{to{filter:drop-shadow(3px 3px 0 #00f0ff) drop-shadow(6px 6px 0 #ff00c8) drop-shadow(9px 9px 0 #000) hue-rotate(360deg)}}",
    "#uw .kl{display:inline-block;animation:klj 1.2s steps(4,end) infinite}@keyframes klj{25%{transform:translateY(-6px) rotate(-4deg)}75%{transform:translateY(4px) rotate(4deg)}}",
    "#uw .sub{font-size:17px;margin:6px 0 14px}",
    "#uw .under{box-shadow:0 0 0 4px #ff00c8,0 0 0 8px #00f0ff,0 0 0 12px #b6ff00,0 0 0 16px #ffe600;margin:30px 16px;font-size:16px}",
    "#uw .cols{gap:64px}#uw .nav{flex:0 0 200px}",
    "#uw .uwpage .box{--a:#ff00c8;--b:#00f0ff;--c:#ffe600;--d:#b6ff00;position:relative;isolation:isolate;margin:0 0 54px;padding:14px 18px;border:6px ridge var(--c);",
    "  box-shadow:0 0 0 4px var(--a),0 0 0 8px var(--b),0 0 0 12px var(--c),0 0 0 16px var(--d),8px 8px 0 20px #000}",
    "#uw .main .box:nth-child(3n+2){--a:#ffe600;--b:#ff00c8;--c:#00f0ff;--d:#7a00ff}#uw .main .box:nth-child(3n){--a:#b6ff00;--b:#7a00ff;--c:#ff6a00;--d:#00f0ff}",
    "#uw .uwpage .box::before{content:'';position:absolute;inset:-28px;border:4px dashed var(--b);transform:rotate(-1.4deg);z-index:-1;pointer-events:none;animation:uwfl 1.7s steps(2,end) infinite}",
    "#uw .uwpage .box::after{content:'';position:absolute;inset:-36px;border:5px double var(--d);transform:rotate(1.8deg);z-index:-1;pointer-events:none;animation:uwfl 2.3s steps(2,end) infinite reverse}",
    "@keyframes uwfl{50%{transform:rotate(1.2deg) scale(1.012);filter:hue-rotate(90deg)}}",
    "#uw h3{font-size:24px;text-shadow:3px 3px 0 #ff00c8,6px 6px 0 #00f0ff}",
    "#uw .b88{box-shadow:0 0 0 2px #ff00c8,0 0 0 4px #00f0ff,0 0 0 6px #ffe600,0 0 0 8px #b6ff00;margin:10px}",
    "#uw .cnt span{box-shadow:0 0 0 2px #ff00c8,0 0 0 4px #ffe600,0 0 0 6px #00f0ff}",
    "#uw .pw{padding:12px 8px 8px;border:4px dotted #ffe600;background:rgba(0,0,0,.55);box-shadow:0 0 0 4px #ff00c8,0 0 0 8px #00f0ff,0 0 0 12px #b6ff00}",
    "#uw .e{border-bottom:3px double #ff00c8}",
    "#uw .mq2{overflow:hidden;white-space:nowrap;margin:22px -46px;padding:6px 0;border-top:6px double #ff00c8;border-bottom:6px double #00f0ff;background:#000;box-shadow:0 0 0 4px #ffe600,0 0 0 8px #7a00ff}",
    "#uw .mq2 span{display:inline-block;padding-left:100%;font:900 30px Impact,'Arial Black',sans-serif;letter-spacing:.06em;background:linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);-webkit-background-clip:text;background-clip:text;color:transparent;animation:uwmq 14s linear infinite}",
    "#uw .spinrow{text-align:center;font-size:34px;letter-spacing:14px;margin:6px 0}",
    "#uw .spinrow span{display:inline-block;animation:uwspn 2.2s steps(8,end) infinite}#uw .spinrow span:nth-child(even){animation-direction:reverse}",
    "@keyframes uwspn{to{transform:rotate(360deg)}}",
    "#uw .flames{height:30px;margin:6px 0 40px;background:repeating-linear-gradient(90deg,#ff3b00 0 14px,#ffe600 14px 22px,#ff00c8 22px 30px);clip-path:polygon(0 100%,3% 20%,6% 70%,9% 10%,12% 80%,15% 25%,18% 75%,21% 5%,24% 85%,27% 30%,30% 70%,33% 15%,36% 80%,39% 20%,42% 75%,45% 5%,48% 85%,51% 25%,54% 70%,57% 10%,60% 80%,63% 20%,66% 75%,69% 5%,72% 85%,75% 30%,78% 70%,81% 15%,84% 80%,87% 25%,90% 75%,93% 10%,96% 80%,100% 100%);animation:uwfire .5s steps(2,end) infinite}",
    "@keyframes uwfire{50%{transform:scaleY(.8) translateY(4px);filter:hue-rotate(40deg)}}",
    "#uw .award{text-align:center;font:900 22px Impact,'Arial Black',sans-serif;color:#ffe600;text-shadow:2px 2px 0 #ff00c8,4px 4px 0 #000}",
    "#uw .mega{display:block;width:100%;margin:6px 0;padding:16px 10px;font:900 26px 'Comic Sans MS','Comic Sans',cursive;color:#12001f;background:linear-gradient(#ffe600,#ff00c8);cursor:pointer;border:6px outset #fff;box-shadow:0 0 0 4px #00f0ff,0 0 0 8px #ff00c8,0 0 0 12px #ffe600;animation:uwblk 1.2s steps(1,end) infinite}",
    "#uw .midi{font:bold 15px 'Courier New',monospace;color:#b6ff00;background:#000;border:4px inset #888;padding:8px 10px;box-shadow:0 0 0 3px #ff00c8,0 0 0 6px #00f0ff}",
    "#uw .spk{position:fixed;pointer-events:none;z-index:9;font-size:20px;animation:uwspk .8s steps(8,end) forwards}",
    "@keyframes uwspk{to{transform:translate(var(--dx),var(--dy)) rotate(200deg) scale(.2);opacity:0}}",
    /* meme esprit pour les fenetres des zglebeulp */
    ".zb{box-shadow:4px 4px 0 #00f0ff,8px 8px 0 #ffe600,12px 12px 0 #b6ff00,0 0 0 3px #7a00ff}",
    ".dlg{box-shadow:7px 7px 0 #00f0ff,14px 14px 0 #ffe600,21px 21px 0 #b6ff00,0 0 0 4px #7a00ff}",
    "#throne .tdlg{box-shadow:7px 7px 0 #ff00c8,14px 14px 0 #00f0ff,21px 21px 0 #b6ff00,0 0 0 4px #7a00ff}",
    "#secret .sdlg{box-shadow:7px 7px 0 #00f0ff,14px 14px 0 #ffe600,21px 21px 0 #b6ff00,0 0 0 4px #7a00ff}",
    ".toast{box-shadow:4px 4px 0 #00f0ff,8px 8px 0 #ffe600,12px 12px 0 #b6ff00}",
    ".rift .tip{box-shadow:3px 3px 0 #00f0ff,6px 6px 0 #ffe600}"
  ].join("\n"));
  /* garnit la page du monde souterrain avec encore plus de mauvais gout */
  Z.kitschify = function (uw) {
    var page = uw.querySelector(".uwpage"), main = uw.querySelector(".main"), wa = uw.querySelector(".wa"), boxes = main.querySelectorAll(".box"), i;
    wa.style.background = "none"; wa.style.webkitTextFillColor = "initial"; wa.style.color = "#fff";
    wa.innerHTML = wa.innerHTML.split("<br>").map(function (ln) {
      return ln.split("").map(function (ch) { return ch === " " ? " " : "<span class=\"kl\" style=\"color:" + pick(PAL) + ";animation-delay:-" + rnd(0, 1.2).toFixed(2) + "s\">" + ch + "</span>"; }).join("");
    }).join("<br>");
    wa.insertAdjacentHTML("afterend", "<div class=\"spinrow\"><span>\ud83c\udf00</span><span>\ud83d\udc41</span><span>\ud83d\udcbf</span><span>\ud83e\udd86</span><span>\ud83d\udc19</span><span>\ud83e\udebc</span><span>\u2709</span></div>" +
      "<div class=\"mq2\"><span>\u2605 BIENVENUE \u2605 \u10e1\u10d0\u10dc\u10d0\u10ee\u10d0\u10d5\u10d8 \u2605 CLIQUEZ ICI \u2605 NON PAS ICI \u2605 " + sentence().toUpperCase() + " \u2605 VOUS \u00caTES LE 1 000 000\u00e8me VISITEUR \u2605</span></div>");
    page.querySelector(".sub").insertAdjacentHTML("afterend", "<div class=\"sub\" style=\"color:#00f0ff\">Vous \u00eates ici : /monde/souterrain/superieur/zglebeulps/acides/index(2).htm</div>");
    var extra = [
      "<div class=\"box b2\"><div class=\"award\">\u2605 SITE DU MOIS \u2605<br><small style=\"font-size:15px\">(depuis toujours, d\u00e9cern\u00e9 par nous-m\u00eames)</small></div></div>",
      "<div class=\"box\"><h3>\ud83c\udfb5 Lecteur MIDI</h3><div class=\"midi\">\u266b zglebeulp_theme_FINAL(3).mid   \u25b6\ufe0e \u25a0 \u275a\u275a   \u25ae\u25ae\u25ae\u25ae\u25af\u25af<br><span class=\"blink\">\u266a  (le son est dans votre t\u00eate)</span></div></div>",
      "<div class=\"box b3\"><button type=\"button\" class=\"mega\" data-act=\"decoy\">CLIQUEZ ICI !!!<br><small style=\"font-size:14px\">(sinon rien)</small></button></div>",
      "<div class=\"box b2\"><h3>Liens utiles (aucun)</h3><p>" + [0, 1, 2, 3, 4].map(function () { return "\u003ca data-act=\"decoy\">" + cap(pick(REFS)) + " " + pick(["officiel", "(2)", "-- nouveau !", "[BIENT\u00d4T]", "version 3.0"]) + "</a>"; }).join(" \u2605 ") + "</p></div>"
    ];
    for (i = 0; i < extra.length; i++) { var ref = boxes[Math.min(i * 2 + 1, boxes.length - 1)]; ref.insertAdjacentHTML("afterend", extra[i]); }
    main.querySelectorAll(".box").forEach(function (b, k) { if (k % 2 === 1) b.insertAdjacentHTML("afterend", "<div class=\"flames\"></div>"); });
    /* sillage d'etoiles derriere le curseur, comme en 1998 */
    var last = 0;
    uw.addEventListener("pointermove", function (e) {
      var now = performance.now(); if (now - last < 45) return; last = now;
      var s = document.createElement("span"); s.className = "spk"; s.textContent = pick(["\u2726", "\u2605", "\u2736", "\u2727", "\u272a"]);
      s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px"; s.style.color = pick(PAL);
      s.style.setProperty("--dx", rint(-24, 24) + "px"); s.style.setProperty("--dy", rint(10, 40) + "px");
      uw.appendChild(s); setTimeout(function () { s.remove(); }, 820);
    }, { passive: true });
  };

  /* ---------- bouton de test (temporaire) ---------- */
  function addDebugBtn() {
    if (!Z.debug) return;
    var r = ensureHost(), L = r.getElementById("portalLayer"), n = 0;
    Z.addCSS(".dbgp{position:fixed;left:10px;top:10px;margin:0;max-width:92vw;pointer-events:none;font:11px/1.35 'Courier New',monospace;color:#b6ff00;background:rgba(18,0,31,.9);border:2px solid #ff00c8;padding:6px 8px;white-space:pre-wrap}");
    function btn(label, fn) {
      var b = document.createElement("button"); b.className = "dbg"; b.type = "button"; b.textContent = label; b.style.bottom = (10 + 48 * n++) + "px";
      b.addEventListener("click", function (e) { e.stopPropagation(); fn(); }); L.appendChild(b);
    }
    btn("\u26a1 test portail", function () { if (!Z.travel()) toast("aucun lieu disponible (ou voyage deja en cours)"); });
    btn("\ud83d\udc41 test zglebeulp", function () { Z.spawnZgl({ x: rint(15, 85) + "%", y: rint(35, 75) + "%", onClick: function (zz) { Z.zglAsk(zz); } }).say(); });
    btn("\ud83d\udd73 test fissure (3 dedans)", function () { Z.makeFissure(3, true); });
    btn("\ud83d\udcd6 test Armalde sous LSD", function () { Z.armaldeLSD(); });
    var pre = document.createElement("pre"); pre.className = "dbgp"; L.appendChild(pre);
    function upd() { pre.textContent = Z.status(); } upd(); setInterval(upd, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addDebugBtn); else addDebugBtn();
})();
