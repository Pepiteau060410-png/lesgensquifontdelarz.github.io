/* ===== Duel : combat de la forge (forgeron) et de la plage (Christophe Colomb) ===== */
(function () {
  if (window.__yyDuel) return;
  var LW = 160, LH = 100, INK = "#0a0510", GY = 84;
  function hasSword() { try { return localStorage.getItem("yy_epee_v1") === "1"; } catch (e) { return false; } }
  function setSword() { try { localStorage.setItem("yy_epee_v1", "1"); } catch (e) {} }
  function colombBeaten() { try { return localStorage.getItem("yy_colomb_v1") === "1"; } catch (e) { return false; } }
  function setColomb() { try { localStorage.setItem("yy_colomb_v1", "1"); } catch (e) {} }

  var AC = null;
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} return AC; }
  function beep(f, d, type, v, slide) {
    var a = ac(); if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
      o.type = type || "square"; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.linearRampToValueAtTime(slide, t + d / 1000);
      g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d / 1000);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d / 1000 + .03);
    } catch (e) {}
  }
  var SFX = {
    swing: function () { beep(420, 110, "sawtooth", .03, 180); },
    hit: function () { beep(160, 140, "square", .07, 70); },
    clang: function () { beep(1250, 90, "square", .05); setTimeout(function () { beep(820, 130, "triangle", .05); }, 40); },
    hurt: function () { beep(220, 260, "sawtooth", .07, 80); },
    dodge: function () { beep(600, 120, "triangle", .04, 900); },
    tele: function () { beep(520, 90, "square", .03); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { beep(f, 160, "square", .06); }, i * 130); }); },
    lose: function () { [330, 262, 196].forEach(function (f, i) { setTimeout(function () { beep(f, 240, "sawtooth", .06); }, i * 200); }); },
    tick: function () { beep(660, 80, "square", .04); }
  };

  function mk(rows, pal) {
    var w = rows[0].length, h = rows.length, c = document.createElement("canvas");
    c.width = w + 2; c.height = h + 2;
    var x = c.getContext("2d");
    function occ(a, b) { return a >= 0 && b >= 0 && a < w && b < h && rows[b][a] !== "."; }
    x.fillStyle = INK;
    for (var b = -1; b <= h; b++) for (var a = -1; a <= w; a++)
      if (!occ(a, b) && (occ(a - 1, b) || occ(a + 1, b) || occ(a, b - 1) || occ(a, b + 1))) x.fillRect(a + 1, b + 1, 1, 1);
    for (b = 0; b < h; b++) for (a = 0; a < w; a++) { var ch = rows[b][a]; if (ch !== "." && pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(a + 1, b + 1, 1, 1); } }
    return c;
  }
  var HERO = mk([
    "..RRRR...", ".RRRRRR..", "..SSSSS..", "..SKSKS..", "..SSSSS..", "...SSS...",
    ".BBBBBBB.", "SBBBBBBBS", ".BBBBBBB.", "BBBGGGBBB", "..BB.BB..", "..DD.DD..", ".DDD.DDD."
  ], { R: "#d83a3a", S: "#f0c8a0", K: "#1a1a1a", B: "#3a6ad8", G: "#e8c040", D: "#3a2a20" });
  var SMITH = mk([
    "....SSSSSS....", "...SSSSSSSS...", "...SKSSSSKS...", "...SSSSSSSS...",
    "..DDDDDDDDDD..", "..DDDDDDDDDD..", "...DDDDDDDD...", "SSAAAAAAAAAASS",
    "SSAAAAAAAAAASS", "SSAAAGGAAAAASS", "SSAAAAAAAAAASS", "..AAAAAAAAAA..",
    "..AAAAAAAAAA..", "..AAAAAAAAAA..", "..PPPPPPPPPP..", "..PPPP..PPPP..",
    "..PPPP..PPPP..", "..PPPP..PPPP..", ".BBBBB..BBBBB."
  ], { S: "#e0a878", K: "#1a1a1a", D: "#b04a28", A: "#6a4326", G: "#e8c040", P: "#3a3a4a", B: "#241a14" });
  var COLOMB = mk([
    "...RRRRR...", "..RRRRRRR..", "..HSSSSSH..", "..HSKSKSH..", "..HSSSSSH..", "..HHSSSHH..",
    "...WWWWW...", ".NNWWWWWNN.", "SNNNGNGNNNS", ".NNNNNNNNN.", ".NNNNNNNNN.", "..NNNNNNN..",
    "..EE...EE..", "..EE...EE..", ".DDD...DDD."
  ], { R: "#c0282a", H: "#e8e4d8", S: "#f0c8a0", K: "#1a1a1a", W: "#f4f4f4", N: "#2a3a8a", G: "#e8c040", E: "#a02030", D: "#2a1a10" });

  function build(host, foeId, onClose) {
    var sh = host.attachShadow({ mode: "open" });
    var smith = foeId === "smith";
    var CFG = smith ? {
      name: "Le Forgeron", hp: 6, idle: [850, 1450], armor: .3,
      atks: [{ id: "high", tele: 780, label: "Marteau !" }, { id: "low", tele: 680, label: "Braises !" }]
    } : {
      name: "Christophe Colomb", hp: 12, idle: [600, 1100], armor: .25,
      atks: [{ id: "high", tele: 580, label: "Estoc !" }, { id: "low", tele: 540, label: "Balayage !" }, { id: "feint", tele: 620, label: "Les Indes !" }]
    };
    var PHP = 5, DMG = hasSword() || !smith ? 2 : 1;
    sh.innerHTML = '<style>' +
      ':host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}' +
      '.wrap{position:fixed;inset:0;z-index:2147483647;height:100dvh;background:#120a14;color:#f4efe3;font-family:"Courier New",Courier,monospace;display:flex;flex-direction:column;align-items:center;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;overflow:hidden}' +
      '.top{width:100%;max-width:900px;display:flex;align-items:center;gap:10px;padding:calc(8px + env(safe-area-inset-top)) 10px 6px}' +
      'button{font:700 13px "Courier New",monospace;letter-spacing:.04em;color:#2b1d14;background:#f4efe3;border:3px solid #0a0510;box-shadow:3px 3px 0 #0a0510;padding:8px 12px;cursor:pointer;touch-action:pan-x pan-y;min-height:42px}' +
      'button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #0a0510}button.y{background:#ffd84a}button:focus-visible{outline:3px dashed #ffd84a;outline-offset:2px}' +
      '.bars{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:10px;min-width:0}.b{min-width:0}.b span{display:block;font-size:11px;letter-spacing:.08em;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.b.r{text-align:right}' +
      '.b i{display:flex;gap:2px;height:12px}.b.r i{flex-direction:row-reverse}.b i s{flex:1;background:#2a1a2e;border:2px solid #0a0510;display:block}.b i s.on{background:#e83a3a}.b.r i s.on{background:#ff9a2a}' +
      '.arena{position:relative;width:min(100vw,calc((100dvh - 250px) * 1.6),900px);aspect-ratio:8/5;border:4px solid #0a0510;box-shadow:0 0 0 3px #3a2a40;background:#000;flex:none}' +
      'canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated;display:block}' +
      '#fx{position:absolute;inset:0;pointer-events:none;overflow:hidden}' +
      '.ft{position:absolute;transform:translate(-50%,-50%);font-weight:700;font-size:clamp(13px,3.6vw,26px);letter-spacing:.06em;color:#fff;text-shadow:2px 0 #0a0510,-2px 0 #0a0510,0 2px #0a0510,0 -2px #0a0510;white-space:nowrap;animation:fl .9s ease-out forwards}' +
      '@keyframes fl{from{opacity:1;margin-top:0}to{opacity:0;margin-top:-34px}}' +
      '#cd{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:clamp(34px,12vw,90px);color:#ffd84a;text-shadow:4px 0 #0a0510,-4px 0 #0a0510,0 4px #0a0510,0 -4px #0a0510,6px 6px 0 #a3241a;pointer-events:none}' +
      '.panel{width:100%;max-width:900px;padding:10px 10px calc(10px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;flex:1;min-height:0;justify-content:flex-start}' +
      '.say{background:#f7f3ea;color:#2a2118;border:4px solid #0a0510;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,5px 5px 0 #0a0510;padding:12px 14px;font-family:Georgia,serif;font-size:clamp(14px,3.8vw,17px);line-height:1.5}' +
      '.say b{display:block;font:700 12px "Courier New",monospace;letter-spacing:.14em;color:#a3241a;text-transform:uppercase;margin-bottom:4px}' +
      '.row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}' +
      '.ctl{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}' +
      '.ctl button{font-size:clamp(13px,3.6vw,17px);padding:14px 4px;min-height:64px;line-height:1.2}.ctl small{display:block;font-weight:400;font-size:10px;opacity:.7;margin-top:2px}' +
      '#ba{background:#ff8a6a}#bg{background:#7ad0ff}#bd{background:#9af08a}' +
      '.hint{font-size:11px;opacity:.65;text-align:center}' +
      '</style>' +
      '<div class="wrap" role="dialog" aria-modal="true" aria-label="Duel">' +
        '<div class="top"><button id="quit" type="button">←︎ Quitter</button><div class="bars"><div class="b"><span>TOI</span><i id="hp"></i></div><div class="b r"><span id="fn"></span><i id="ehp"></i></div></div></div>' +
        '<div class="arena" id="ar"><canvas id="cv" width="' + LW + '" height="' + LH + '"></canvas><div id="fx"></div><div id="cd"></div></div>' +
        '<div class="panel" id="panel"></div>' +
      '</div>';
    var $ = function (id) { return sh.getElementById(id); };
    var cv = $("cv"), g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    var panel = $("panel"), fx = $("fx");
    $("fn").textContent = CFG.name.toUpperCase();

    var oH = document.documentElement.style.overflow, oB = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";

    function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function blit(s, x, y) { g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height)); }
    function line(x0, y0, x1, y1, c, t) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
      g.fillStyle = c;
      for (;;) { g.fillRect(x0, y0, t || 1, t || 1); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    }
    function disc(cx, cy, r, c) { g.fillStyle = c; for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r * .5) g.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1); }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    /* ---- decor ---- */
    var bg = document.createElement("canvas"); bg.width = LW; bg.height = LH;
    (function () {
      var o = g; g = bg.getContext("2d");
      var x, y;
      if (smith) {
        R(0, 0, LW, 64, "#2a1c1c");
        for (y = 0; y < 64; y += 4) { R(0, y + 3, LW, 1, "#1a1010"); for (x = (y / 4 % 2) ? 4 : 0; x < LW; x += 8) R(x, y, 1, 3, "#1a1010"); }
        R(0, 0, LW, 6, "#1c120e"); R(0, 6, LW, 1, "#0a0505");
        for (x = 20; x < LW; x += 40) R(x, 0, 4, 12, "#1c120e");
        R(4, 14, 42, 50, "#4a3a44"); R(4, 14, 42, 2, "#6a5a64"); R(10, 28, 30, 36, "#0a0505"); R(12, 26, 26, 2, "#6a5a64");
        R(66, 12, 2, 20, "#8a8a98"); R(65, 11, 4, 2, "#e8c040"); R(64, 30, 6, 2, "#6a4326");
        R(80, 14, 2, 22, "#8a8a98"); R(79, 13, 4, 2, "#e8c040"); R(78, 34, 6, 2, "#6a4326");
        R(94, 12, 2, 18, "#b0b0c0"); R(93, 11, 4, 2, "#e8c040"); R(92, 28, 6, 2, "#6a4326");
        R(112, 14, 14, 16, "#6a4326"); R(114, 16, 10, 12, "#a83a2a"); R(118, 18, 2, 8, "#e8c040");
        R(0, 64, LW, 36, "#4a3020");
        for (y = 66; y < LH; y += 6) R(0, y, LW, 1, "#2a1810");
        for (x = 0; x < LW; x += 20) R(x + ((y = 0) || 0), 64, 1, 36, "#2a1810");
        R(0, 64, LW, 2, "#2a1810");
        R(70, 62, 20, 4, "#2a2a34"); R(66, 58, 28, 5, "#5a5a68"); R(68, 58, 24, 1, "#8a8a98"); R(88, 60, 10, 2, "#5a5a68");
        R(138, 54, 14, 16, "#5a3a22"); R(138, 58, 14, 1, "#2a1810"); R(138, 66, 14, 1, "#2a1810"); R(139, 52, 12, 3, "#2a6a9a");
      } else {
        for (y = 0; y < 56; y++) { var t = y / 56; R(0, y, LW, 1, "rgb(" + Math.round(70 + 180 * t) + "," + Math.round(40 + 110 * t) + "," + Math.round(120 - 20 * t) + ")"); }
        disc(112, 52, 11, "#ffe8a0"); disc(112, 52, 8, "#fff4c8");
        for (y = 50; y < 74; y++) { var t2 = (y - 50) / 24; R(0, y, LW, 1, "rgb(" + Math.round(60 - 30 * t2) + "," + Math.round(110 - 40 * t2) + "," + Math.round(170 - 40 * t2) + ")"); }
        for (x = 0; x < LW; x += 6) { R(x + (x * 7 % 5), 52 + (x * 3 % 20), 4, 1, "#ffe8a0"); R(x + 2, 60 + (x * 5 % 12), 3, 1, "#8ac0e8"); }
        R(100, 51, 24, 1, "#fff0b0");
        /* caravelle */
        R(24, 50, 28, 5, "#3a2418"); R(22, 49, 4, 2, "#3a2418"); R(26, 55, 22, 1, "#241410");
        R(37, 32, 2, 18, "#2a1a10"); R(30, 36, 16, 10, "#f0e8d0"); R(36, 38, 4, 6, "#c02a2a"); R(34, 40, 8, 2, "#c02a2a");
        R(16, 40, 2, 10, "#2a1a10"); R(12, 41, 10, 6, "#e8e0c8");
        R(0, 74, LW, 26, "#e8cf8a");
        for (x = 0; x < LW; x += 7) { R(x, 76 + (x * 11 % 20), 2, 1, "#c8a85a"); R(x + 3, 84 + (x * 7 % 14), 1, 1, "#fff0c0"); }
        R(0, 72, LW, 2, "#fff"); R(0, 74, LW, 1, "#bfe6f4");
        R(8, 52, 3, 28, "#6a4a2a"); R(9, 60, 1, 10, "#4a3018");
        for (var i = 0; i < 5; i++) { line(9, 52, 9 - 12 + i * 6, 46 + (i % 2) * 4, "#2a7a3a", 2); }
        line(9, 52, 22, 50, "#2a7a3a", 2); line(9, 52, 2, 58, "#1a5a2a", 2);
      }
      g = o;
    })();

    /* ---- etat ---- */
    var S = { phase: "intro", now: 0, shake: 0, flash: 0, parts: [], t0: performance.now(), cd: 0, raf: 0, alive: true };
    var P = { hp: PHP, st: "idle", t0: 0, dur: 0, did: false };
    var E = { hp: CFG.hp, st: "idle", t0: 0, dur: 0, atk: null, armor: false, fall: 0, say: "" };
    var timers = [];
    function later(fn, ms) { var t = setTimeout(function () { if (S.alive) fn(); }, ms); timers.push(t); }
    function now() { return performance.now(); }

    function hud() {
      var h = "", i;
      for (i = 0; i < PHP; i++) h += '<s class="' + (i < P.hp ? "on" : "") + '"></s>';
      $("hp").innerHTML = h;
      h = ""; for (i = 0; i < CFG.hp; i++) h += '<s class="' + (i < E.hp ? "on" : "") + '"></s>';
      $("ehp").innerHTML = h;
    }
    function ftext(txt, xp, yp, col) {
      var d = document.createElement("div"); d.className = "ft"; d.textContent = txt;
      d.style.left = xp + "%"; d.style.top = yp + "%"; if (col) d.style.color = col;
      fx.appendChild(d); setTimeout(function () { d.remove(); }, 950);
    }
    function sparks(x, y, n, cols) {
      for (var i = 0; i < n; i++) S.parts.push({ x: x, y: y, vx: rnd(-1.8, 1.8), vy: -rnd(.4, 2.2), l: rnd(14, 30), c: cols[i % cols.length] });
    }

    /* ---- textes ---- */
    function lines() {
      if (smith) {
        if (hasSword()) return { intro: "Tiens, le porteur d'epee ! Un duel amical pour t'echauffer ? Tu es plus fort qu'avant, mais moi aussi.", win: "Pas mal du tout ! L'epee reste a toi, bien sur. Mamie Momo aura besoin de toi.", lose: "Haha ! Il faut manger de la soupe de mouches pour tenir contre mon marteau.", btnWin: "Fini" };
        return { intro: "Une epee ? Je n'en vends pas : je les donne... a ceux qui me battent. Pare quand je leve le marteau, esquive quand je balaie les braises. Et ne cogne pas n'importe quand !", win: "Bien joue, petit ! Voila ton epee, forgee sur l'enclume de la gare. Va la montrer a Mamie Momo : elle a un vieux compte a regler avec un navigateur.", lose: "Haha ! Reviens quand tu auras mange ta soupe de mouches.", btnWin: "Prendre l'epee" };
      }
      if (colombBeaten()) return { intro: "Encore toi ?! Je t'avais dit que j'avais decouvert cette ile ! En garde, brigand a epee !", win: "Plouf ! Pour la deuxieme fois... Les Indes etaient pourtant par la !", lose: "Hahaha ! Les Indes, c'est pour moi !", btnWin: "Fini" };
      return { intro: "Un Yole Yole arme ! Je suis Christophe Colomb, decouvreur du monde... et de cette ile. Momo m'a jete a la mer, mais j'ai nage. En garde ! (Attention a mes feintes : quand je montre les Indes, ne bouge pas.)", win: "Aaaah ! Moi qui voulais seulement les Indes ! (Il retombe a la mer. Plouf.) Mamie Momo sera fiere de toi.", lose: "Hahaha ! Ca, c'est pour avoir doute que la Terre est ronde !", btnWin: "Fini" };
    }
    var TX = lines();

    /* ---- panneaux ---- */
    function showIntro() {
      S.phase = "intro";
      panel.innerHTML = '<div class="say"><b>' + CFG.name + '</b>' + TX.intro + '</div><div class="row"><button id="go" class="y" type="button">Combattre</button><button id="no" type="button">Partir</button></div>';
      $("go").onclick = startFight; $("no").onclick = close; $("go").focus();
    }
    function showControls() {
      panel.innerHTML = '<div class="ctl"><button id="ba" type="button">ATTAQUER<small>A / Espace</small></button><button id="bg" type="button">PARER<small>Z / Haut</small></button><button id="bd" type="button">ESQUIVER<small>E / Bas</small></button></div><div class="hint">' + (smith ? "Pare le marteau. Esquive les braises (balayage bas)." : "Pare l'estoc, esquive le balayage, ne bouge pas sur la feinte.") + '</div>';
      [["ba", "attack"], ["bg", "guard"], ["bd", "dodge"]].forEach(function (b) {
        $(b[0]).addEventListener("pointerdown", function (e) { e.preventDefault(); act(b[1]); });
      });
    }
    function showEnd(win) {
      S.phase = win ? "win" : "lose";
      var txt = win ? TX.win : TX.lose;
      var extra = "";
      if (win && smith && !hasSword()) extra = '<div class="say" style="text-align:center;font-weight:700">Epee obtenue ! Elle est gardee dans la memoire de ton navigateur.</div>';
      panel.innerHTML = extra + '<div class="say"><b>' + CFG.name + '</b>' + txt + '</div><div class="row">' +
        (win ? '<button id="ok" class="y" type="button">' + TX.btnWin + '</button>' : '<button id="again" class="y" type="button">Reessayer</button><button id="no" type="button">Partir</button>') + '</div>';
      if (win) { $("ok").onclick = function () { if (smith && !hasSword()) { setSword(); } if (!smith) setColomb(); close(); }; $("ok").focus(); }
      else { $("again").onclick = reset; $("no").onclick = close; $("again").focus(); }
      if (win) { /* enregistre des maintenant : meme si on ferme l'onglet */ if (smith) setSword(); else setColomb(); }
    }

    /* ---- flux ---- */
    function reset() {
      P.hp = PHP; P.st = "idle"; P.did = false; E.hp = CFG.hp; E.st = "idle"; E.fall = 0; E.atk = null; S.parts = []; hud();
      startFight();
    }
    function startFight() {
      S.phase = "count"; panel.innerHTML = ""; showControls(); hud();
      P.st = "idle"; E.st = "idle"; E.fall = 0;
      var n = 3; $("cd").textContent = n; SFX.tick();
      (function step() {
        n--;
        if (n > 0) { $("cd").textContent = n; SFX.tick(); later(step, 600); }
        else { $("cd").textContent = "EN GARDE !"; SFX.clang(); later(function () { $("cd").textContent = ""; S.phase = "fight"; E.st = "idle"; E.t0 = now(); E.dur = rnd(CFG.idle[0], CFG.idle[1]); }, 550); }
      })();
    }

    /* ---- actions du joueur ---- */
    function act(a) {
      ac();
      if (S.phase !== "fight" || P.st !== "idle") return;
      P.t0 = now(); P.did = false;
      if (a === "attack") { P.st = "atk"; P.dur = 400; SFX.swing(); }
      else if (a === "guard") { P.st = "guard"; P.dur = 380; SFX.tick(); }
      else { P.st = "dodge"; P.dur = 400; SFX.dodge(); }
    }
    function playerHit() {
      var dmg = DMG, tele = E.st === "tele";
      E.hp = Math.max(0, E.hp - dmg); hud(); SFX.hit(); S.flash = 3;
      sparks(E.x - 6, GY - 14, 8, ["#fff", "#ffd84a", "#ff8a1e"]);
      ftext("TOUCHE !", 66, 40, "#ffd84a");
      if (E.hp <= 0) { win(); return; }
      if (tele && !E.armor) { E.st = "recover"; E.t0 = now(); E.dur = 700; }
      else if (E.st === "idle") { E.st = "recover"; E.t0 = now(); E.dur = 380; }
    }
    function win() {
      if (S.phase === "win") return;
      S.phase = "win"; E.st = "dead"; E.t0 = now(); SFX.win();
      later(function () { showEnd(true); }, 1500);
    }
    function lose() {
      S.phase = "lose"; SFX.lose();
      later(function () { showEnd(false); }, 1300);
    }

    /* ---- ennemi ---- */
    function pickAtk() {
      var f = 1 - .25 * (1 - E.hp / CFG.hp), a = CFG.atks[Math.floor(Math.random() * CFG.atks.length)];
      E.atk = { id: a.id, tele: a.tele * f, label: a.label };
      E.armor = a.id === "high" && Math.random() < CFG.armor;
    }
    function resolveStrike() {
      var a = E.atk;
      if (a.id === "feint") {
        E.st = "recover"; E.t0 = now(); E.dur = 650;
        if (P.st === "guard" || P.st === "dodge") { P.st = "dupe"; P.t0 = now(); P.dur = 550; ftext("FEINTE !", 30, 40, "#ffb0b0"); }
        else ftext("Rien du tout...", 66, 36, "#fff");
        return;
      }
      if (P.st === "dodge") { ftext("ESQUIVE !", 30, 40, "#9af08a"); SFX.dodge(); E.st = "recover"; E.t0 = now(); E.dur = 720; return; }
      if (P.st === "guard" && a.id === "high") {
        ftext("PARE !", 30, 40, "#7ad0ff"); SFX.clang(); S.flash = 2; sparks(E.x - 14, GY - 18, 14, ["#fff", "#7ad0ff"]);
        E.st = "stun"; E.t0 = now(); E.dur = 1050; return;
      }
      /* touche */
      P.hp--; hud(); SFX.hurt(); S.shake = 8; S.flash = 3;
      sparks(P.x, GY - 12, 10, ["#fff", "#ff5a5a"]);
      ftext(a.id === "low" && P.st === "guard" ? "ESQUIVE, PAS PARE !" : "AIE !", 30, 40, "#ff7a7a");
      E.st = "recover"; E.t0 = now(); E.dur = 520;
      if (P.hp <= 0) { P.st = "hurt"; lose(); return; }
      P.st = "hurt"; P.t0 = now(); P.dur = 520;
    }

    P.x = 40; E.x = 118;
    function update(t) {
      if (S.phase === "fight" || S.phase === "count") {
        /* joueur */
        if (P.st !== "idle" && P.st !== "recov") {
          var d = t - P.t0;
          if (P.st === "atk" && !P.did && d >= 130 && S.phase === "fight") { P.did = true; if (E.st !== "dead") playerHit(); }
          if (d >= P.dur) {
            if (P.st === "guard") { P.st = "recov"; P.t0 = t; P.dur = 240; }
            else if (P.st === "dodge") { P.st = "recov"; P.t0 = t; P.dur = 280; }
            else { P.st = "idle"; }
          }
        } else if (P.st === "recov" && t - P.t0 >= P.dur) P.st = "idle";
        if (P.st === "recov" && t - P.t0 >= P.dur) P.st = "idle";
      }
      if (S.phase === "fight") {
        var d2 = t - E.t0;
        if (E.st === "idle" && d2 >= E.dur) { pickAtk(); E.st = "tele"; E.t0 = t; SFX.tele(); if (E.armor) ftext("!!", 74, 22, "#ff5a5a"); else ftext(E.atk.label, 74, 22, "#fff"); }
        else if (E.st === "tele" && d2 >= E.atk.tele) resolveStrike();
        else if ((E.st === "recover" || E.st === "stun") && d2 >= E.dur) { E.st = "idle"; E.t0 = t; E.dur = rnd(CFG.idle[0], CFG.idle[1]) * (1 - .25 * (1 - E.hp / CFG.hp)); }
      }
      for (var i = S.parts.length - 1; i >= 0; i--) { var p = S.parts[i]; p.x += p.vx; p.y += p.vy; p.vy += .12; p.l--; if (p.l <= 0) S.parts.splice(i, 1); }
    }

    /* ---- dessin ---- */
    function sword(x, y, pose, dir) {
      /* dir = +1 vers la droite, -1 vers la gauche */
      var BL = "#dfe8f4", ED = "#8aa0b8";
      var tip;
      if (pose === "up") tip = [x, y - 15]; else if (pose === "slash") tip = [x + dir * 16, y + 3]; else if (pose === "raise") tip = [x - dir * 3, y - 14];
      else if (pose === "low") tip = [x - dir * 14, y + 2]; else if (pose === "point") tip = [x + dir * 17, y - 1]; else tip = [x + dir * 9, y - 9];
      line(x, y, tip[0], tip[1], INK, 3); line(x, y, tip[0], tip[1], BL, 1);
      R(x - 1, y - 1, 3, 3, "#e8c040");
    }
    function hammer(x, y, pose) {
      var HD = "#8a8a98";
      if (pose === "up") { R(x, y - 14, 2, 14, "#6a4326"); R(x - 3, y - 20, 9, 6, INK); R(x - 2, y - 19, 7, 4, HD); }
      else if (pose === "sweep") { R(x - 16, y + 4, 16, 2, "#6a4326"); R(x - 22, y + 1, 7, 8, INK); R(x - 21, y + 2, 5, 6, HD); }
      else if (pose === "back") { R(x + 2, y + 2, 14, 2, "#6a4326"); R(x + 15, y - 1, 7, 8, INK); R(x + 16, y, 5, 6, HD); }
      else if (pose === "down") { line(x, y, x - 10, y + 10, "#6a4326", 2); R(x - 16, y + 8, 8, 6, INK); R(x - 15, y + 9, 6, 4, HD); }
      else { R(x - 3, y + 3, 2, 9, "#6a4326"); R(x - 6, y + 10, 8, 5, INK); R(x - 5, y + 11, 6, 3, HD); }
    }
    function drawFire(t) {
      if (!smith) return;
      for (var i = 0; i < 9; i++) {
        var fh = 8 + Math.round(Math.abs(Math.sin(t / 130 + i * 1.7)) * 12), fx2 = 13 + i * 3;
        R(fx2, 62 - fh, 3, fh, "#e8541a"); R(fx2, 62 - Math.round(fh * .7), 3, Math.round(fh * .7), "#ff9a2a"); R(fx2, 62 - Math.round(fh * .35), 3, Math.round(fh * .35), "#ffe14f");
      }
      g.globalAlpha = .1 + .04 * Math.sin(t / 90); R(0, 0, LW, LH, "#ff7a1a"); g.globalAlpha = 1;
    }
    function drawHero(t) {
      var bob = P.st === "idle" ? Math.round(Math.sin(t / 220)) : 0, x = P.x, y = GY, ox = 0, oy = 0, d = t - P.t0;
      if (P.st === "dodge") { ox = -9; oy = -10 + Math.round(Math.abs(Math.sin(Math.min(1, d / 400) * Math.PI)) * -2); }
      else if (P.st === "hurt") ox = -3;
      if (P.st === "hurt" && Math.floor(t / 60) % 2 && S.phase !== "lose") return;
      R(x - 6, GY - 1, 13, 2, "rgba(0,0,0,.35)");
      blit(HERO, x + ox, y + oy + bob);
      var hx = x + ox + 5, hy = y + oy - 8 + bob;
      var armed = DMG >= 2 && (hasSword() || !smith);
      if (P.st === "atk") {
        var k = d < 130 ? "raise" : (d < 260 ? "slash" : "idle");
        if (armed) sword(hx, hy, k === "idle" ? "idle" : k, 1);
        else if (k === "slash") { R(hx, hy - 1, 10, 3, INK); R(hx + 1, hy, 8, 1, "#f0c8a0"); R(hx + 9, hy - 1, 3, 3, "#f0c8a0"); }
      } else if (P.st === "guard") {
        if (armed) sword(hx + 2, hy + 1, "up", 1); else { R(hx - 1, hy - 8, 4, 9, INK); R(hx, hy - 7, 2, 7, "#f0c8a0"); }
        g.globalAlpha = .35; R(hx + 3, hy - 14, 3, 16, "#7ad0ff"); g.globalAlpha = 1;
      } else if (armed) sword(hx, hy, "idle", 1);
    }
    function drawFoe(t) {
      var x = E.x, y = GY, d = t - E.t0, bob = (E.st === "idle" || E.st === "recover") ? Math.round(Math.sin(t / 260)) : 0;
      R(x - 9, GY - 1, 19, 2, "rgba(0,0,0,.35)");
      var spr = smith ? SMITH : COLOMB;
      var lean = (E.st === "tele") ? 2 : 0;
      if (E.st === "dead") {
        var k = Math.min(1, d / 600);
        g.save(); g.translate(Math.round(x + 4 * k), GY); g.rotate(k * Math.PI / 2); g.drawImage(spr, Math.round(-spr.width / 2), -spr.height); g.restore();
        return;
      }
      if (S.flash > 0 && E.hp < CFG.hp && S.flash % 2 === 1) g.globalAlpha = .6;
      blit(spr, x + lean, y + bob); g.globalAlpha = 1;
      var hx = x - 6, hy = y - (smith ? 11 : 7) + bob;
      var a = E.atk, tele = E.st === "tele", st = E.st;
      if (smith) {
        if (tele && a.id === "high") hammer(hx, hy, "up");
        else if (tele && a.id === "low") { hammer(hx + 4, hy, "back"); R(x - 12, GY - 3, 3, 2, "#ff9a2a"); }
        else if (st === "recover" && E.atk && E.atk.id === "low") hammer(hx, hy, "sweep");
        else if (st === "recover" && E.atk && E.atk.id === "high") hammer(hx, hy, "down");
        else hammer(hx, hy, "idle");
      } else {
        if (tele && a.id === "high") sword(hx + 2, hy, "raise", -1);
        else if (tele && a.id === "low") sword(hx + 6, hy + 3, "low", 1);
        else if (tele && a.id === "feint") { sword(hx + 6, hy + 4, "idle", 1); R(hx - 14, hy - 1, 14, 2, INK); R(hx - 13, hy, 12, 1, "#f0c8a0"); R(x - 40, 20, 58, 12, "#fff"); R(x - 41, 21, 60, 10, "#fff"); R(x - 39, 21, 56, 10, INK); R(x - 38, 22, 54, 8, "#fff8e0"); }
        else if (st === "recover" && E.atk && E.atk.id === "low") sword(hx, hy + 6, "slash", -1);
        else if (st === "recover" && E.atk && E.atk.id === "high") sword(hx, hy, "slash", -1);
        else sword(hx + 1, hy + 1, "idle", -1);
      }
      if (st === "stun") for (var i = 0; i < 3; i++) { var an = t / 200 + i * 2.1; R(x - 2 + Math.cos(an) * 7, y - (smith ? 29 : 24) + Math.sin(an) * 2, 2, 2, "#ffd84a"); }
      if (tele) { var fl = Math.floor(t / 80) % 2; R(x - 1, y - (smith ? 32 : 26), 2, 6, E.armor ? "#ff3a3a" : (fl ? "#fff" : "#ffd84a")); R(x - 1, y - (smith ? 24 : 18), 2, 2, E.armor ? "#ff3a3a" : (fl ? "#fff" : "#ffd84a")); }
    }
    function draw(t) {
      var sx = 0, sy = 0;
      if (S.shake > 0) { sx = Math.round(rnd(-1.5, 1.5)); sy = Math.round(rnd(-1, 1)); S.shake--; }
      g.save(); g.translate(sx, sy);
      g.drawImage(bg, 0, 0);
      drawFire(t);
      drawHero(t);
      drawFoe(t);
      for (var i = 0; i < S.parts.length; i++) { var p = S.parts[i]; R(p.x, p.y, 2, 2, p.c); }
      g.restore();
      if (S.flash > 0) { g.globalAlpha = .18 * S.flash; R(0, 0, LW, LH, "#fff"); g.globalAlpha = 1; S.shakeTick = (S.shakeTick || 0) + 1; if (S.shakeTick % 3 === 0) S.flash--; }
      /* ecran de victoire / defaite */
      if (S.phase === "lose") { g.globalAlpha = .35; R(0, 0, LW, LH, "#300"); g.globalAlpha = 1; }
    }
    var lastF = 0;
    function frame(ts) {
      if (!S.alive) return;
      S.raf = requestAnimationFrame(frame);
      var t = now();
      update(t); draw(t);
    }

    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
      var k = e.key;
      if (k === "a" || k === "A" || k === " " || k === "ArrowRight") { e.preventDefault(); act("attack"); }
      else if (k === "z" || k === "Z" || k === "ArrowUp" || k === "w" || k === "W") { e.preventDefault(); act("guard"); }
      else if (k === "e" || k === "E" || k === "ArrowDown" || k === "s" || k === "S") { e.preventDefault(); act("dodge"); }
    }
    document.addEventListener("keydown", onKey, true);
    $("quit").onclick = close;

    function close() {
      if (!S.alive) return; S.alive = false; cancelAnimationFrame(S.raf);
      timers.forEach(clearTimeout); document.removeEventListener("keydown", onKey, true);
      host.remove(); document.documentElement.style.overflow = oH; document.body.style.overflow = oB;
      if (onClose) try { onClose(); } catch (e) {}
    }

    hud(); showIntro(); S.raf = requestAnimationFrame(frame);
  }

  window.__yyDuel = {
    open: function (foe, onClose) {
      if (document.getElementById("duel-host")) return;
      var host = document.createElement("div"); host.id = "duel-host"; document.body.appendChild(host);
      build(host, foe === "colomb" ? "colomb" : "smith", onClose);
    },
    hasSword: hasSword, colombBeaten: colombBeaten
  };
})();
