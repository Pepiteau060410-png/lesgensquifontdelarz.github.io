/* ===== Le styliste du chateau d'Articleland : pseudo, apparence et particules du personnage multijoueur =====
   Le profil est garde dans la memoire du navigateur (cle "yyMpProfile") et envoye au site multijoueur par le bouton « Rejoindre ». */
(function () {
  "use strict";
  var KEY = "yyMpProfile";
  var CZ = window.__yyCosm, BODY = CZ.hex("colors"), BODY_N = CZ.names("colors"), SKIN = CZ.hex("skins"), SKIN_N = CZ.names("skins"), HATS = CZ.names("hats"), FX = CZ.names("fx"), GLS = CZ.names("glasses"), BKS = CZ.names("backs"), PTS = CZ.names("pets");
  var INTRO = "Bienvenue chez moi, mon chou ! Je suis le styliste du roi (le roi est toujours en reunion). Choisis ton pseudo, ton allure et tes effets : tout apparaitra dans le mode multijoueur.";
  var QUIPS = ["Oh, ca, c'est une audace. J'adore.", "Mmh... oui. Non. Oui !", "Darling, tu es magnifique. Presque.", "Les autres joueurs vont tomber par terre.", "Tres tendance au chateau, ca.", "Un peu plus de panache ? Non, c'est parfait.", "Le roi n'aurait jamais ose. C'est pour ca que c'est bien."];
  var prof = { n: "", c: 1, s: 0, h: 0, p: 0, g: 0, b: 0, k: 0, hr: 0, hc: 0, ey: 0, ec: 0, ac: 0, pw: 0 }, LK = window.YYAvatar ? YYAvatar.LOOK : { hair: ["Court"], hairC: { n: ["Brun"], h: ["#4a2f1a"] }, eye: ["Normaux"], eyeC: { n: ["Noir"], h: ["#1a1a22"] }, acc: [] };
  var host = null, ov = null, pv = null, raf = 0, oHtml = "", oBody = "", lastT = 0, RM = false, actx = null, lastFocus = null;

  function clampI(v, a, b) { v = v | 0; return v < a ? a : v > b ? b : v; }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (o && typeof o === "object") { var q = CZ.sanit(o); q.s = clampI(o.s, 0, SKIN.length - 1); q.c = clampI(o.c, 0, BODY.length - 1); return q; }
    } catch (e) {}
    return null;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prof)); return true; } catch (e) { return false; } }
  function beep(f, ms, v, type, to) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume();
      var t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
      g.gain.setValueAtTime(v || .04, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + ms / 1000 + .02);
    } catch (e) {}
  }

  /* ---------- apercu 2D du personnage (48 x 60 px logiques) ---------- */
  function rnd(i) { var x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); }
  function pcol(k, i, N) { return k === 1 ? (i % 3 ? "#ffd84a" : "#ffffff") : k === 2 ? (i % 2 ? "#ff7a1a" : "#ffd24a") : k === 3 ? "#ffffff" : k === 4 ? "#9fe6ff" : k === 5 ? "hsl(" + Math.round(i / N * 360) + ",100%,60%)" : (i % 3 ? "#fffdf6" : "#6a3a20"); }
  function ppos(k, i, N, t) {
    var s = rnd(i), a, r, y;
    if (k === 1) { a = t * 1.8 + s * 6.283; r = .8 + .25 * Math.sin(t * 2 + s * 9); return [Math.cos(a) * r, 1.1 + Math.sin(t * 1.3 + s * 20) * .9, Math.sin(a) * r]; }
    if (k === 2) { y = (t * .8 + s) % 1; r = .55 * (1 - y) + .1; a = s * 40 + t * 2; return [Math.cos(a) * r, .1 + y * 2.3, Math.sin(a) * r]; }
    if (k === 3) { y = (t * .45 + s) % 1; r = .5 + s * .8; a = s * 60 + t * .3; return [Math.cos(a) * r, 2.7 - y * 2.7, Math.sin(a) * r]; }
    if (k === 4) { y = (t * .35 + s) % 1; r = .5 + .3 * Math.sin(t + s * 9); a = s * 50 + t; return [Math.cos(a) * r, y * 2.6, Math.sin(a) * r]; }
    if (k === 5) { a = t * (i % 2 ? 1.4 : -1.1) + s * 6.283; r = .75 + (i % 2) * .25; return [Math.cos(a) * r, .3 + (i / N) * 2.1, Math.sin(a) * r]; }
    y = (t * .6 + s) % 1; r = .45 + s * .7; a = s * 70 + t * .5; return [Math.cos(a) * r, 2.7 - y * 2.7, Math.sin(a) * r];
  }
  function draw(t) { if (!pv) return; CZ.draw(pv.getContext("2d"), prof, t); }
  function loop(ts) { if (!host) return; draw(ts / 1000); if (!RM) raf = requestAnimationFrame(loop); }

  /* ---------- fenetre du styliste ---------- */
  var CSS = ":host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}" +
    "#ov{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(20,12,6,.72);font-family:'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif;color:#2a2118;-webkit-tap-highlight-color:transparent}" +
    "#box{width:min(700px,100%);max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;background:#f7f3ea;border:4px solid #2b1d14;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #2b1d14}" +
    "#hd{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px 10px;border-bottom:4px solid #2b1d14;background:#efdcbc}" +
    "#hd h2{margin:0;font:700 1.05rem Georgia,serif;letter-spacing:.08em;text-transform:uppercase;color:#a3241a}" +
    ".x{font:700 14px Georgia,serif;color:#2b1d14;background:#f4efe3;border:3px solid #2b1d14;padding:4px 10px;cursor:pointer;box-shadow:2px 2px 0 #2b1d14}.x:active{transform:translate(2px,2px);box-shadow:0 0 0 #2b1d14}" +
    "#bd{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:14px 16px 16px}" +
    "#top{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}" +
    "#pv{flex:none;display:block;width:168px;height:210px;margin:0 auto;border:3px solid #2b1d14;box-shadow:3px 3px 0 #2b1d14;image-rendering:pixelated;background:linear-gradient(#2c3a6a 0 86%,#3f5a3a 86%)}" +
    "#sty{flex:1;min-width:200px}.who{font:700 .8rem 'Courier New',monospace;letter-spacing:.1em;color:#a3241a;text-transform:uppercase}" +
    "#bub{margin-top:6px;padding:9px 12px;background:#fff;border:3px solid #2b1d14;box-shadow:3px 3px 0 #2b1d14;font-size:.95rem;line-height:1.4}" +
    ".l{display:block;margin:14px 0 6px;font:700 .8rem 'Courier New',monospace;letter-spacing:.1em;text-transform:uppercase;color:#a3241a}" +
    "#pseudo{width:100%;padding:8px 10px;font:700 1rem Georgia,serif;color:#2a2118;background:#fff;border:3px solid #2b1d14;box-shadow:inset 2px 2px 0 #d8cfbc}" +
    ".row{display:flex;flex-wrap:wrap;gap:10px}" +
    ".sw{width:34px;height:34px;padding:0;border:3px solid #2b1d14;cursor:pointer;box-shadow:2px 2px 0 #2b1d14}" +
    ".sw[aria-pressed=true]{box-shadow:0 0 0 3px #ffd24a,0 0 0 6px #2b1d14;transform:translateY(-2px)}" +
    ".chip{font:700 .85rem Georgia,serif;padding:7px 10px;background:#f4efe3;color:#2b1d14;border:3px solid #2b1d14;cursor:pointer;box-shadow:2px 2px 0 #2b1d14}" +
    ".chip[aria-pressed=true]{background:#ffd24a}.chip:active{transform:translate(2px,2px);box-shadow:0 0 0 #2b1d14}" +
    "#msg{min-height:1.5em;margin:12px 0 0;font:700 .85rem 'Courier New',monospace;color:#1f6a35}#msg.err{color:#a3241a}" +
    ".btns{display:flex;gap:10px;margin-top:10px}" +
    ".go,.back{flex:1;font:700 .95rem Georgia,serif;letter-spacing:.06em;text-transform:uppercase;padding:10px 12px;border:3px solid #2b1d14;cursor:pointer;box-shadow:3px 3px 0 #2b1d14}" +
    ".go{background:#d42a1e;color:#fff}.go:hover{background:#ff4a3a}.back{background:#f4efe3;color:#2b1d14}.back:hover{background:#ffd84a}.go:active,.back:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #2b1d14}" +
    ".chip[data-lock],.sw[data-lock]{opacity:.5;filter:grayscale(.7)}button:focus-visible,input:focus-visible{outline:3px dashed #111;outline-offset:3px}";

  var CATK = { c: "colors", s: "skins", h: "hats", g: "glasses", b: "backs", k: "pets", p: "fx" };
  function lockA(key, i) { if (!CATK[key]) return ""; return CZ.has(CATK[key], i) ? "" : ' data-lock="1"'; }
  function chips(id, list, cur, key) {
    return '<div class="row" id="' + id + '">' + list.map(function (n, i) { if (key === "p" && i === CZ.swarmIdx()) return ""; var l = lockA(key, i); return '<button type="button" class="chip" data-k="' + key + '" data-i="' + i + '"' + l + ' aria-pressed="' + (i === cur) + '">' + (l ? "\uD83D\uDD12 " : "") + n + "</button>"; }).join("") + "</div>";
  }
  function swatches(id, list, names, cur, key) {
    return '<div class="row" id="' + id + '">' + list.map(function (c, i) { var l = lockA(key, i); return '<button type="button" class="sw" data-k="' + key + '" data-i="' + i + '"' + l + ' style="background:' + c + '" aria-label="' + names[i] + (l ? " (verrouillé)" : "") + '" title="' + names[i] + (l ? " (à acheter)" : "") + '" aria-pressed="' + (i === cur) + '"></button>'; }).join("") + "</div>";
  }
  function accs() {
    return '<div class="row" id="sAc">' + LK.acc.map(function (n, i) { return '<button type="button" class="chip" data-t="' + i + '" aria-pressed="' + (((prof.ac | 0) >> i & 1) === 1) + '">' + n + "</button>"; }).join("") + "</div>";
  }
  function open() {
    if (host) return;
    RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    var s = load(); if (s) prof = s; else prof = { n: "", c: 1 + Math.floor(Math.random() * 6), s: 0, h: 0, p: 0, g: 0, b: 0, k: 0, hr: 0, hc: 0, ey: 0, ec: 0, ac: 0, pw: 0 };
    lastFocus = document.activeElement;
    host = document.createElement("div"); host.id = "stylist-host"; document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    oHtml = document.documentElement.style.overflow; oBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    root.innerHTML = "<style>" + CSS + "</style>" +
      '<div id="ov" role="dialog" aria-modal="true" aria-labelledby="ttl"><div id="box">' +
      '<div id="hd"><h2 id="ttl">Le styliste du chateau</h2><button type="button" class="x" id="x" aria-label="Fermer">\u2715\uFE0E</button></div>' +
      '<div id="bd"><div id="top"><canvas id="pv" width="48" height="60"></canvas>' +
      '<div id="sty"><div class="who">Le styliste du roi</div><div id="bub">' + INTRO + "</div>" +
      '<label class="l" for="pseudo">Pseudo</label><input id="pseudo" type="text" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Voyageur"></div></div>' +
      '<span class="l">Tenue</span>' + swatches("sC", BODY, BODY_N, prof.c, "c") +
      '<span class="l">Teint</span>' + swatches("sS", SKIN, SKIN_N, prof.s, "s") +
      '<span class="l">Cheveux</span>' + chips("sHr", LK.hair, prof.hr, "hr") + '<span class="l">Couleur des cheveux</span>' + swatches("sHc", LK.hairC.h, LK.hairC.n, prof.hc, "hc") + '<span class="l">Yeux</span>' + chips("sEy", LK.eye, prof.ey, "ey") + '<span class="l">Couleur des yeux</span>' + swatches("sEc", LK.eyeC.h, LK.eyeC.n, prof.ec, "ec") + '<span class="l">Accessoires (plusieurs possibles)</span>' + accs() +
      '<span class="l">Chapeau</span>' + chips("sH", HATS, prof.h, "h") + '<span class="l">Visage</span>' + chips("sG", GLS, prof.g, "g") + '<span class="l">Dos</span>' + chips("sB", BKS, prof.b, "b") + '<span class="l">Compagnon</span>' + chips("sK", PTS, prof.k, "k") +
      '<span class="l">Effet de particules</span>' + chips("sP", FX, prof.p, "p") +
      (CZ.swarmIdx() >= 0 ? '<span class="l">Calque (se combine avec l\'effet ci-dessus)</span><div class="row" id="sW"><button type="button" class="chip" data-k="pw" data-i="1"' + (CZ.has("fx", CZ.swarmIdx()) ? "" : ' data-lock="1"') + ' aria-pressed="' + (!!prof.pw) + '">' + (CZ.has("fx", CZ.swarmIdx()) ? "" : "\uD83D\uDD12 ") + FX[CZ.swarmIdx()] + '</button></div>' : '') +
      '<p id="msg" role="status"></p>' +
      '<div class="btns"><button type="button" class="go" id="ok">Enregistrer</button><button type="button" class="back" id="bk">Retour</button></div>' +
      "</div></div></div>";
    ov = root.getElementById("ov"); pv = root.getElementById("pv");
    var inp = root.getElementById("pseudo"), msg = root.getElementById("msg"), bub = root.getElementById("bub");
    inp.value = prof.n;
    function say() { bub.textContent = QUIPS[Math.floor(Math.random() * QUIPS.length)]; }
    function tell(t, err) { msg.textContent = t; msg.className = err ? "err" : ""; }
    root.getElementById("bd").addEventListener("click", function (e) {
      var tb = e.target.closest ? e.target.closest("[data-t]") : null;
      if (tb) { var bit = +tb.getAttribute("data-t"); prof.ac = (prof.ac | 0) ^ (1 << bit); tb.setAttribute("aria-pressed", ((prof.ac >> bit) & 1) ? "true" : "false"); beep(560 + bit * 30, 60, .04); say(); tell(""); if (RM) draw(0); return; }
      var b = e.target.closest ? e.target.closest("[data-k]") : null; if (!b) return;
      if (b.getAttribute("data-lock")) { var kk = b.getAttribute("data-k"), ii = +b.getAttribute("data-i"), dd = kk === "pw" ? { t: 1 } : kk === "p" && CZ.data && CZ.data.fx ? CZ.data.fx[ii - 7] : null; tell(dd && dd.t ? "Verrouillé : à gagner en libérant les aracnus pixelanus (affronte le Poe Toaster dans la grotte de la forêt)." : "Verrouillé : à acheter à la Boutique de style (Grand Marché, boutique 3).", true); beep(200, 120, .04); return; }
      var k = b.getAttribute("data-k"), i = +b.getAttribute("data-i");
      if (k === "pw") { prof.pw = prof.pw ? 0 : 1; b.setAttribute("aria-pressed", prof.pw ? "true" : "false"); beep(prof.pw ? 700 : 400, 70, .04); say(); tell(""); if (RM) draw(0); return; }
      prof[k] = i;
      [].forEach.call(b.parentNode.children, function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
      beep(520 + i * 40, 60, .04); say(); tell(""); if (RM) draw(0);
    });
    inp.addEventListener("input", function () { tell(""); });
    root.getElementById("ok").addEventListener("click", function () {
      prof.n = inp.value.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 16); inp.value = prof.n;
      if (save()) { beep(660, 90, .05); setTimeout(function () { beep(880, 140, .05); }, 90); tell("Style enregistre dans la memoire du navigateur ! Il sera envoye quand tu cliqueras sur Rejoindre."); bub.textContent = "Fabuleux. Va montrer ca aux autres joueurs !"; }
      else tell("Impossible d'enregistrer : la memoire du navigateur est bloquee.", true);
    });
    root.getElementById("x").addEventListener("click", close); root.getElementById("bk").addEventListener("click", close);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    ov.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); e.stopPropagation(); });
    beep(440, 80, .04); setTimeout(function () { beep(660, 120, .04); }, 80);
    draw(0); if (!RM) raf = requestAnimationFrame(loop);
    try { root.getElementById("x").focus({ preventScroll: true }); } catch (e) {}
  }
  function close() {
    if (!host) return; cancelAnimationFrame(raf); host.remove(); host = null; ov = null; pv = null;
    document.documentElement.style.overflow = oHtml; document.body.style.overflow = oBody; beep(330, 110, .04);
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) {}
  }
  window.__yyStylist = { open: open, close: close, profile: load };
})();
