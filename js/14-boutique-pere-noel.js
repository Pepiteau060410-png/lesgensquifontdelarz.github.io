/* ===== La boutique du Pere Noel (periode de Noel) : remplace le bouton de la revolution ===== */
(function () {
  "use strict";
  var FORCE = false;
  function realXmas() { var d = new Date(), m = d.getMonth() + 1; return m === 12 || (m === 1 && d.getDate() === 1); }
  function isXmas() { return FORCE || realXmas(); }

  /* ---------- petit pixel art en SVG pour le bouton ---------- */
  function gridSVG(rows, pal, size, cls) {
    var h = rows.length, w = rows[0].length, o = "", x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var c = pal[rows[y][x]]; if (c) o += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>'; }
    return '<svg class="yy-santa-ic ' + (cls || "") + '" width="' + size + '" height="' + Math.round(size * h / w) + '" viewBox="0 0 ' + w + " " + h + '" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' + o + "</svg>";
  }
  var GIFT = ["....RR.RR....", "...RRRRRRR...", "....RR.RR....", "YYYYYYGYYYYYY", "YWWWWWGWWWWWY", "YWWWWWGWWWWWY", "YWWWWWGWWWWWY", "YWWWWWGWWWWWY", "YYYYYYYYYYYYY"];
  var GIFT_PAL = { R: "#d8473a", Y: "#b3201a", W: "#e0534a", G: "#ffd84a" };
  var HAT = ["......WW....", ".....WWWW...", "....RRWW....", "...RRRRR....", "..RRRRRRR...", ".RRRRRRRRR..", "WWWWWWWWWWW.", "WWWWWWWWWWW."];
  var HAT_PAL = { R: "#d02a20", W: "#fff" };
  var CANE = ["..WWW.", ".WRRW.", "WR..W.", "WR....", "RW....", "WR....", "RW....", "WR...."];
  var CANE_PAL = { W: "#fff", R: "#d02a20" };

  var CSS = "" +
    ".yy-board-btn.yy-santa { overflow: visible; background: repeating-linear-gradient(135deg, #b3201a 0 18px, #a31b16 18px 36px) !important; border-color: #2b1d14; padding-top: 34px; min-height: 130px;" +
    "  box-shadow: inset 3px 3px 0 #d8473a, inset -3px -3px 0 #6e130f, 6px 6px 0 #111 !important; }" +
    ".yy-board-btn.yy-santa::before { border: 2px dotted #fff !important; }" +
    ".yy-board-btn.yy-santa:hover { background: repeating-linear-gradient(135deg, #c4281f 0 18px, #b21f19 18px 36px) !important; }" +
    ".yy-santa .yy-board-line { color: #ffe9a8 !important; text-shadow: 1px 1px 0 #2b1d14; }" +
    ".yy-santa .yy-board-name { color: #fff !important; font-weight: 700; letter-spacing: .08em !important; text-shadow: 2px 2px 0 #2b1d14; position: relative; z-index: 2; }" +
    ".yy-santa .yy-board-note { color: #ffe9a8 !important; font-style: italic; text-shadow: 1px 1px 0 #2b1d14; position: relative; z-index: 2; }" +
    ".yy-santa-snow { position: absolute; left: -6px; right: -6px; top: -14px; height: 28px; z-index: 3; pointer-events: none; background: #fff; border: 3px solid #111; border-bottom-width: 4px; box-shadow: 0 4px 0 rgba(0,0,0,.3); }" +
    ".yy-santa-snow::after { content: ''; position: absolute; left: -3px; right: -3px; bottom: -14px; height: 12px; background: radial-gradient(circle at 9px 0, #fff 0 9px, transparent 9.5px) 0 0 / 26px 12px repeat-x; }" +
    ".yy-santa-snow::before { content: ''; position: absolute; inset: 4px 0 0; background: radial-gradient(circle, #cfe6ff 0 2px, transparent 2.5px) 0 0 / 22px 12px; opacity: .9; animation: yySantaTw 1.6s steps(2, end) infinite; }" +
    ".yy-santa-lights { position: absolute; left: 4px; right: 4px; bottom: -9px; height: 12px; z-index: 3; pointer-events: none; border-top: 2px solid #1d4f33;" +
    "  background: radial-gradient(circle at 6px 6px, #ff4a4a 0 4px, transparent 4.5px) 0 0 / 48px 12px repeat-x, radial-gradient(circle at 18px 6px, #5aff7a 0 4px, transparent 4.5px) 0 0 / 48px 12px repeat-x, radial-gradient(circle at 30px 6px, #ffe14f 0 4px, transparent 4.5px) 0 0 / 48px 12px repeat-x, radial-gradient(circle at 42px 6px, #4fd8ff 0 4px, transparent 4.5px) 0 0 / 48px 12px repeat-x;" +
    "  animation: yySantaBulbs 1s steps(2, end) infinite; }" +
    ".yy-santa-ic { position: absolute; z-index: 3; pointer-events: none; filter: drop-shadow(1px 1px 0 #2b1d14); }" +
    ".yy-santa-ic.a { right: 12px; bottom: 12px; animation: yySantaBob 1.8s steps(3, end) infinite; }" +
    ".yy-santa-ic.b { right: 54px; bottom: 14px; }" +
    ".yy-santa-ic.c { left: 12px; bottom: 12px; animation: yySantaBob 2.2s steps(3, end) infinite reverse; }" +
    "@keyframes yySantaTw { 50% { opacity: .35; } }" +
    "@keyframes yySantaBulbs { 50% { filter: brightness(.55) saturate(.8); } }" +
    "@keyframes yySantaBob { 50% { transform: translateY(-3px) rotate(4deg); } }" +
    "@media (prefers-reduced-motion: reduce) { .yy-santa-snow::before, .yy-santa-lights, .yy-santa-ic { animation: none !important; } }";

  function buttonHTML(idx) {
    return '<button class="yy-board-btn yy-santa" data-key="revo" data-idx="' + idx + '">' +
      '<span class="yy-santa-snow"></span><span class="yy-santa-lights"></span>' +
      '<span class="yy-board-line">Destination ' + (idx + 1) + ' · ouvert pour les fetes</span>' +
      '<span class="yy-board-name">La boutique du Pere Noel</span>' +
      '<span class="yy-board-note">Ho ho ho... entrez, entrez, ne soyez pas timide</span>' +
      gridSVG(GIFT, GIFT_PAL, 38, "a") + gridSVG(HAT, HAT_PAL, 32, "b") + gridSVG(CANE, CANE_PAL, 18, "c") + '</button>';
  }

  /* ---------- sons ---------- */
  var actx = null;
  function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === "suspended") { try { actx.resume(); } catch (e) {} } return actx; }
  function beep(f, ms, v, type, to, delay) {
    var a = actx; if (!a || a.state !== "running") return; var t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + ms / 1000);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v == null ? .06 : v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + ms / 1000 + .02);
  }
  function noise(ms, v, ff, to) {
    var a = actx; if (!a || a.state !== "running") return; var t = a.currentTime, n = Math.floor(a.sampleRate * ms / 1000), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0), i;
    for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(); s.buffer = b; var g = a.createGain(); g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000);
    var f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(ff || 1200, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + ms / 1000 + .02);
  }
  var SX = {
    talk: function () { beep(95 + Math.random() * 40, 38, .035, "square"); },
    hoho: function () { [0, .22, .44].forEach(function (d) { beep(130, 160, .06, "sawtooth", 95, d); }); },
    burp: function () { noise(500, .12, 500, 90); beep(80, 420, .06, "sawtooth", 40); },
    bzz: function () { beep(110, 420, .035, "sawtooth"); beep(116, 420, .03, "square"); },
    glug: function () { [0, .1, .2].forEach(function (d) { beep(200, 70, .04, "sine", 120, d); }); },
    jingle: function () { [1047, 1319, 1568, 2093, 1568, 2093].forEach(function (f, i) { beep(f, 150, .04, "triangle", null, i * .09); }); },
    take: function () { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { beep(f, 160, .05, "triangle", null, i * .08); }); },
    click: function () { beep(880, 50, .04, "square", 660); }
  };

  var LINES = [
    { t: "Ho ho ho... entre, mon petit. Ferme la porte, il y a des courants d'air. Et des regards.", ev: "hoho" },
    { t: "Bienvenue dans ma boutique de Noel. Tout est en stock : chaussettes, chocolats... et une petite selection de jouets que Dave a oublies sur son comptoir." },
    { t: "Oh, ne fais pas cette tete. Je les teste. Pour la qualite. C'est du travail serieux. Hmmm... bzzzzz... oui, tres serieux.", ev: "toy" },
    { t: "Tiens, tu veux une biere ? Je la prepare moi-meme : une pinte de blonde, et un grand trait de lait. Ca arrondit les angles. Glou glou... AAAH.", ev: "sip" },
    { t: "Le lait, c'est pour les os. La biere, c'est pour... le reste. Surtout ne dis rien a Mere Noel. Ni a Dave. Ho ho ho." },
    { t: "Bon, assez parle. Personne ne sort de ma boutique sans un cadeau. Prends cette boite, et ne l'ouvre surtout pas devant Dave. (Cadeau fictif, 100 % pixel. Contenu : des bonbons. Oui, des bonbons.)", ev: "offer" }
  ];
  var LINES_BACK = { t: "Ho ho ho... te revoila, toi. Je savais bien que tu ne resisterais pas. Entre, entre.", ev: "hoho" };

  var sceneOpen = false;
  function openScene(onClose) {
    if (sceneOpen || document.getElementById("santa-host")) return;
    sceneOpen = true; ac();
    var host = document.createElement("div"); host.id = "santa-host"; document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    var oHtml = document.documentElement.style.overflow, oBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    var seen = false; try { seen = localStorage.getItem("yy_santa_seen_v1") === "1"; localStorage.setItem("yy_santa_seen_v1", "1"); } catch (e) {}
    var lines = LINES.slice(); if (seen) lines[0] = LINES_BACK;
    root.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}' +
      '#rv{position:fixed;inset:0;z-index:2147483647;overflow:hidden;background:#1d4f33;font-family:"Courier New",Courier,monospace;height:100dvh;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}' +
      '#cv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:block}' +
      '#sign{position:absolute;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:3;text-align:center;pointer-events:none;background:#5a3a22;border:4px solid #2b1d14;box-shadow:inset 0 0 0 3px #8a5a31,4px 4px 0 rgba(0,0,0,.4);padding:6px 16px;max-width:94vw}' +
      '#sign b{display:block;color:#fff;font-size:clamp(.8rem,3.4vw,1.6rem);letter-spacing:.14em;text-shadow:2px 2px 0 #2b1d14;white-space:nowrap}#sign i{display:block;color:#ffe9a8;font-style:normal;font-size:clamp(.5rem,1.9vw,.8rem);letter-spacing:.1em;margin-top:2px}' +
      '#leave{position:absolute;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));z-index:9}' +
      '#dlg{position:absolute;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:8;width:min(94vw,700px);background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111;padding:12px 18px;font-family:"Palatino Linotype",Palatino,Georgia,serif}' +
      '#nm{font-family:Georgia,serif;font-weight:700;font-size:14px;letter-spacing:.14em;color:#a3241a;text-transform:uppercase;margin-bottom:4px}#tx{font-size:clamp(.92rem,2.6vw,1.12rem);line-height:1.5;color:#2a2118;min-height:4.4em}' +
      '#tx.ty::after{content:"\\258C";margin-left:2px;animation:bl 1s steps(2) infinite}@keyframes bl{50%{opacity:0}}' +
      '.row{display:flex;gap:10px;justify-content:flex-end;margin-top:8px}.btn{font-family:Georgia,serif;font-size:14px;letter-spacing:.04em;color:#111;background:#f4efe3;border:3px solid #111;padding:8px 14px;cursor:pointer;box-shadow:3px 3px 0 #111;min-height:40px;touch-action:pan-x pan-y}.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}.btn.red{background:#ffd84a}' +
      '#gift{position:absolute;z-index:7;background:none;border:0;padding:0;cursor:pointer}#gift:focus-visible{outline:3px dashed #ffd84a;outline-offset:6px}' +
      '#hint{position:absolute;left:50%;transform:translateX(-50%);top:calc(70px + env(safe-area-inset-top));z-index:7;background:#fffbe8;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:6px 12px;font-weight:bold;font-size:clamp(11px,3vw,14px);text-align:center;max-width:92vw;animation:bob 1s ease-in-out infinite alternate}@keyframes bob{to{transform:translateX(-50%) translateY(5px)}}' +
      '#fade{position:absolute;inset:0;z-index:20;background:#fff;opacity:0;pointer-events:none;transition:opacity 1.2s ease}#fade.on{opacity:1}' +
      '</style>' +
      '<div id="rv"><canvas id="cv"></canvas><div id="sign"><b>BOUTIQUE DU PERE NOEL</b><i>jouets, chocolats et autres surprises</i></div><button class="btn" id="leave" type="button">←︎ Partir</button>' +
      '<div id="dlg"><div id="nm">PERE NOEL</div><div id="tx"></div><div class="row"><button class="btn" id="skip" type="button">Passer ▶︎▶︎</button><button class="btn red" id="next" type="button">Suite ▶︎</button></div></div>' +
      '<button id="gift" hidden aria-label="Prendre le cadeau du Pere Noel"></button><div id="hint" hidden>Clique sur le cadeau pour sortir !</div><div id="fade"></div></div>';
    var $ = function (id) { return root.getElementById ? root.getElementById(id) : root.querySelector("#" + id); };
    var cv = $("cv"), c = cv.getContext("2d"), txEl = $("tx"), nextB = $("next"), skipB = $("skip"), giftB = $("gift"), hintEl = $("hint"), fadeEl = $("fade");
    c.imageSmoothingEnabled = false;
    var PX = 4, LW = 0, LH = 0, u = 2, cx0 = 0, fy = 0, counterTop = 0, counterBot = 0, T = 0, alive = true, raf = 0;
    var st = { mouth: 0, sip: 0, toy: 0, wink: 0, foam: 0, offer: false, taken: false, giftX: 0, giftY: 0 };
    var li = 0, typing = false, tmr = 0, curText = "", busy = false, flakes = [], confetti = [];
    function R(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function disc(x, y, r, col) { c.fillStyle = col; for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r * .5) c.fillRect(Math.round(x + dx), Math.round(y + dy), 1, 1); }
    var bgc = document.createElement("canvas"), fgc = document.createElement("canvas");
    var DIG = { "1": ["010", "110", "010", "010", "111"], "8": ["111", "101", "111", "101", "111"] };
    function digit(x, y, ch, col) { var g = DIG[ch]; for (var j = 0; j < 5; j++) for (var i = 0; i < 3; i++) if (g[j][i] === "1") R(x + i, y + j, 1, 1, col); }
    function gift(x, y, w, h, body, rib) { R(x - 1, y - 1, w + 2, h + 2, "#2b1d14"); R(x, y, w, h, body); R(x + Math.round(w / 2) - 1, y, 2, h, rib); R(x, y + Math.round(h / 3), w, 2, rib); R(x + Math.round(w / 2) - 3, y - 3, 3, 3, rib); R(x + Math.round(w / 2) + 1, y - 3, 3, 3, rib); }
    function build() {
      PX = Math.max(2, Math.round(innerHeight / 200)); LW = Math.ceil(innerWidth / PX); LH = Math.ceil(innerHeight / PX);
      cv.width = LW; cv.height = LH; u = LH >= 170 ? 2 : 1; cx0 = Math.round(LW / 2); fy = Math.round(LH * .66); counterTop = fy - 12 * u; counterBot = fy + 6 * u;
      bgc.width = LW; bgc.height = LH; fgc.width = LW; fgc.height = LH;
      var o = c, x, y, j, floorY = fy - 4 * u;
      c = bgc.getContext("2d");
      R(0, 0, LW, floorY, "#1d4f33");
      for (x = 0; x < LW; x += 14) R(x, 0, 7, floorY, "#1a4a2f");
      for (y = 6; y < floorY - 10; y += 22) for (x = (y / 22 & 1) ? 7 : 0; x < LW; x += 14) { R(x + 5, y + 2, 1, 4, "#c0392b"); R(x + 4, y + 3, 3, 1, "#c0392b"); R(x + 5, y + 3, 1, 1, "#ffd84a"); }
      R(0, floorY - 9 * u, LW, 3, "#2b1d14"); R(0, floorY - 9 * u + 3, LW, floorY - (floorY - 9 * u) - 3, "#5a3a22");
      for (x = 0; x < LW; x += 10) R(x, floorY - 9 * u + 3, 1, floorY - (floorY - 9 * u) - 3, "#4a2f1b");
      R(0, floorY - 9 * u + 3, LW, 1, "#8a5a31");
      for (y = floorY; y < LH; y += 8) for (x = 0; x < LW + 8; x += 8) R(x, y, 8, 8, ((x / 8 + (y - floorY) / 8) & 1) ? "#8a5a31" : "#7a4a25");
      R(0, floorY, LW, 2, "#2b1d14");
      /* etageres : cadeaux + caisses "Dave 18+" */
      [[LW * .04, LW * .27, 0], [LW * .73, LW * .96, 1]].forEach(function (sh, si) {
        for (j = 0; j < 2; j++) {
          var sy = Math.round(fy - (46 - j * 17) * u * .92), sx0 = Math.round(sh[0]), sw = Math.round(sh[1] - sh[0]);
          R(sx0, sy + 11, sw, 2, "#2b1d14"); R(sx0, sy + 12, sw, 1, "#8a5a31");
          var xx = sx0 + 2, k = si + j;
          while (xx < sx0 + sw - 12) {
            if ((k + j) % 3 === 2) { /* caisse de Dave, discretement empruntee */
              R(xx - 1, sy, 15, 12, "#2b1d14"); R(xx, sy + 1, 13, 10, "#e8589a"); R(xx, sy + 1, 13, 2, "#ff8fc2");
              R(xx + 1, sy + 4, 6, 5, "#ffe14f"); digit(xx + 2, sy + 4 + 0, "1", "#2b1d14"); digit(xx + 5, sy + 4, "8", "#2b1d14");
              R(xx + 9, sy + 5, 3, 3, "#ffffff55".length ? "#c2185b" : "#c2185b"); xx += 17;
            } else { var cols = [["#d8473a", "#ffd84a"], ["#3a8a4a", "#fff"], ["#3a6ad8", "#ffd84a"], ["#ffd84a", "#d8473a"]][(k * 3 + si) % 4]; gift(xx, sy + 2, 10, 9, cols[0], cols[1]); xx += 13; }
            k++;
          }
        }
        R(sx0, 5 + (u === 1 ? 0 : 2), 0, 0, "#000");
      });
      /* panneau suspendu */
      var px0 = Math.round(LW * .5 - 33), py0 = 12 + 12 * u; R(px0, py0, 66, 11, "#2b1d14"); R(px0 + 1, py0 + 1, 64, 9, "#e8589a"); R(px0 + 6, py0, 1, -6, "#8a5a31");
      /* fenetre enneigee */
      var wx = Math.round(LW * .06), wy = Math.round(LH * .14), ww = Math.round(Math.min(LW * .2, 44 * u)), wh = Math.round(ww * .9);
      st.win = { x: wx, y: wy, w: ww, h: wh };
      R(wx - 2, wy - 2, ww + 4, wh + 4, "#2b1d14"); R(wx, wy, ww, wh, "#0e1a3a"); R(wx + ww / 2 - 1, wy, 2, wh, "#5a3a22"); R(wx, wy + wh / 2 - 1, ww, 2, "#5a3a22");
      disc(wx + ww * .75, wy + wh * .25, 4, "#fff6c8");
      for (j = 0; j < 16; j++) R(wx + (j * 37 % ww), wy + (j * 53 % wh), 1, 1, "#fff");
      R(wx, wy + wh - 5, ww, 5, "#fff"); R(wx - 3, wy + wh, ww + 6, 3, "#c9d8e8");
      /* sapin */
      var tx = Math.min(LW - 22 * u, Math.round(LW * .86)), ty = fy - 2;
      st.tree = { x: tx, y: ty, u: u };
      c = fgc.getContext("2d");
      var cw = Math.round(Math.min(LW * .62, 150 * u)), cxl = cx0 - Math.round(cw / 2);
      R(cxl - 2, counterTop - 2, cw + 4, counterBot - counterTop + 4, "#2b1d14"); R(cxl, counterTop, cw, 4, "#c98d5a"); R(cxl, counterTop + 4, cw, counterBot - counterTop - 4, "#6b4423");
      for (x = cxl + 6; x < cxl + cw - 4; x += 14) { R(x, counterTop + 8, 10, counterBot - counterTop - 12, "#5a3a22"); R(x + 1, counterTop + 9, 8, 1, "#8a5a31"); }
      R(cxl, counterBot - 2, cw, 2, "#2b1d14");
      R(cxl + 2, counterTop + 4, cw - 4, 3, "#c0261d");  /* chemin de table rouge */
      for (x = cxl + 6; x < cxl + cw - 4; x += 8) R(x, counterTop + 7, 3, 2, "#fff");
      /* cannes a sucre sur le comptoir */
      [[cxl + 6, 0], [cxl + 12, 1]].forEach(function (cn) { var bx = cn[0], by = counterTop - 9; for (var q = 0; q < 9; q++) R(bx, by + q, 2, 1, q % 2 ? "#fff" : "#d02a20"); R(bx, by - 1, 4, 1, "#d02a20"); R(bx + 2, by, 2, 1, "#fff"); });
      /* pot de lait + assiette de cookies */
      R(cxl + cw - 24, counterTop - 11, 8, 11, "#2b1d14"); R(cxl + cw - 23, counterTop - 10, 6, 10, "#fff"); R(cxl + cw - 24, counterTop - 11, 8, 2, "#dfe6ee"); R(cxl + cw - 16, counterTop - 8, 3, 5, "#2b1d14"); R(cxl + cw - 18, counterTop - 6, 1, 1, "#2b1d14");
      R(cxl + cw - 40, counterTop - 3, 14, 3, "#e8e8f0"); disc(cxl + cw - 37, counterTop - 5, 2, "#7a4a2a"); disc(cxl + cw - 31, counterTop - 5, 2, "#7a4a2a"); R(cxl + cw - 37, counterTop - 5, 1, 1, "#2b1d14");
      c = o;
      var gw = 15, gx = cx0 + 26 * u; if (gx + gw + 6 > LW) gx = Math.max(4, Math.min(cx0 - Math.round(gw / 2), LW - gw - 6));
      giftB.style.left = (gx - 3) * PX + "px"; giftB.style.top = (counterTop - 18) * PX + "px"; giftB.style.width = (gw + 6) * PX + "px"; giftB.style.height = 20 * PX + "px";
      st.giftX = gx; st.giftY = counterTop;
      flakes = []; for (j = 0; j < 34; j++) flakes.push({ x: Math.random() * LW, y: Math.random() * LH, s: .15 + Math.random() * .35, p: Math.random() * 6 });
    }

    function drawTree(t) {
      var tr = st.tree, tx = tr.x, ty = tr.y, k = tr.u, y, i;
      R(tx - 2 * k, ty - 6 * k, 4 * k, 6 * k, "#5a3a22");
      for (i = 0; i < 4; i++) { var w = (16 - i * 3) * k, yy = ty - (6 + i * 7) * k; R(tx - w, yy - 7 * k, w * 2, 7 * k, "#1a5a2a"); R(tx - w + 2, yy - 7 * k, w * 2 - 4, 2 * k, "#2f8a45"); R(tx - w, yy - 1, w * 2, 1, "#0f3a1a"); }
      var cols = ["#ff4a4a", "#ffe14f", "#4fd8ff", "#ff7ad0"];
      for (i = 0; i < 12; i++) { var lx = tx + ((i * 53 % 25) - 12) * k * .8, ly = ty - (8 + (i * 31 % 24)) * k; if (((t / 400 + i) | 0) % 2) R(lx, ly, 2, 2, cols[i % 4]); else R(lx, ly, 2, 2, "#2b1d14"); }
      var sy = ty - 34 * k; R(tx - 2, sy - 4, 4, 4, "#ffd84a"); R(tx - 1, sy - 6, 2, 2, "#ffd84a"); R(tx - 5, sy - 3, 10, 1, "#ffd84a");
      R(tx - 6 * k, ty, 12 * k, 3, "#8a2a1a");
    }
    function drawSanta(t) {
      var k = u, cx = cx0, bob = Math.round(Math.sin(t / 420) * .6), body = fy;
      var talk = st.mouth > 0 ? (Math.floor(t / 90) % 2) : 0;
      /* estrade */
      R(cx - 22 * k, fy - 2, 44 * k, 8 * k, "#2b1d14"); R(cx - 22 * k + 2, fy, 44 * k - 4, 8 * k - 4, "#8a5a31"); R(cx - 22 * k + 2, fy, 44 * k - 4, 3, "#a8733f");
      /* corps */
      R(cx - 12 * k, body - 26 * k + bob, 24 * k, 26 * k, "#2b1d14"); R(cx - 11 * k, body - 25 * k + bob, 22 * k, 25 * k, "#c0261d"); R(cx - 11 * k, body - 25 * k + bob, 3 * k, 25 * k, "#e2483a"); R(cx + 8 * k, body - 25 * k + bob, 3 * k, 25 * k, "#8e1d15");
      R(cx - 2, body - 24 * k + bob, 4, 24 * k, "#fff");   /* fourrure du manteau */
      /* tete */
      R(cx - 8 * k, body - 40 * k + bob, 16 * k, 14 * k, "#2b1d14"); R(cx - 7 * k, body - 39 * k + bob, 14 * k, 12 * k, "#f2b49a");
      R(cx - 6 * k, body - 33 * k + bob, 3 * k, 2 * k, "#ff8f9a"); R(cx + 3 * k, body - 33 * k + bob, 3 * k, 2 * k, "#ff8f9a");  /* joues */
      /* yeux mi-clos, sourcil leve, clin d'oeil */
      var ey = body - 36 * k + bob, wink = st.wink > 0;
      R(cx - 5 * k, ey, 3 * k, k, "#fff"); R(cx - 4 * k, ey, k, k, "#1a1a1a"); R(cx - 5 * k, ey - 1, 3 * k, 1, "#8a4a3a");
      if (wink) R(cx + 2 * k, ey, 3 * k, 1, "#2b1d14"); else { R(cx + 2 * k, ey, 3 * k, k, "#fff"); R(cx + 3 * k, ey, k, k, "#1a1a1a"); R(cx + 2 * k, ey - 1, 3 * k, 1, "#8a4a3a"); }
      R(cx - 6 * k, ey - 3 * k, 4 * k, k, "#e8e8f0"); R(cx - 6 * k, ey - 3 * k - 1, k, 1, "#e8e8f0");  /* sourcil gauche leve */
      R(cx + 2 * k, ey - 2 * k, 4 * k, k, "#e8e8f0");
      R(cx - k, body - 33 * k + bob, 3 * k, 3 * k, "#e2483a");  /* nez rouge */
      /* barbe + moustache */
      R(cx - 9 * k, body - 31 * k + bob, 18 * k, 12 * k, "#2b1d14"); R(cx - 8 * k, body - 30 * k + bob, 16 * k, 11 * k, "#fff");
      for (var q = 0; q < 6; q++) { R(cx - 8 * k + q * 3 * k, body - 19 * k + bob, 2 * k, 2 * k, "#fff"); }
      R(cx - 7 * k, body - 31 * k + bob, 14 * k, 3 * k, "#fff"); R(cx - 7 * k, body - 29 * k + bob, 14 * k, 1, "#dfe6ee");
      R(cx - 2 * k, body - 27 * k + bob, 4 * k, (1 + talk) * k, "#5a1a1a");
      if (st.foam > 0) { R(cx - 6 * k, body - 29 * k + bob, 12 * k, 2 * k, "#fff"); R(cx - 6 * k, body - 29 * k + bob + 2 * k, 12 * k, 1, "#dfe6ee"); }
      /* bonnet */
      R(cx - 9 * k, body - 48 * k + bob, 18 * k, 10 * k, "#2b1d14"); R(cx - 8 * k, body - 47 * k + bob, 16 * k, 9 * k, "#d02a20");
      R(cx - 8 * k, body - 47 * k + bob, 3 * k, 9 * k, "#e2483a");
      R(cx + 2 * k, body - 52 * k + bob, 10 * k, 5 * k, "#2b1d14"); R(cx + 3 * k, body - 51 * k + bob, 8 * k, 4 * k, "#d02a20");
      disc(cx + 12 * k, body - 49 * k + bob + Math.round(Math.sin(t / 300)), 2 * k, "#fff");
      R(cx - 10 * k, body - 41 * k + bob, 20 * k, 3 * k, "#2b1d14"); R(cx - 9 * k, body - 40 * k + bob, 18 * k, 2 * k, "#fff");
      /* bras gauche : jouet censure qui vibre */
      var jig = st.toy > 0 ? Math.round(Math.sin(t / 25) * 1.2) : 0, tx2 = cx - 17 * k + jig, ty2 = counterTop - 12 * k;
      R(cx - 14 * k, counterTop - 18 * k, 4 * k, 14 * k, "#c0261d"); R(cx - 14 * k, counterTop - 6 * k, 4 * k, 2 * k, "#fff");
      R(tx2, ty2, 9, 9, "#2b1d14");
      for (var my = 0; my < 3; my++) for (var mx = 0; mx < 3; mx++) R(tx2 + 1 + mx * 3, ty2 + 1 + my * 3, 3, 3, ((mx + my) & 1) ? "#c9c9d6" : "#f08ab8");
      if (st.toy > 0) { for (var b = 0; b < 3; b++) R(tx2 - 3 + b * 5, ty2 - 3 - ((t / 90 + b) % 3 | 0), 1, 2, "#fff"); }
      /* bras droit : pinte biere + lait */
      var up = st.sip > 0 ? Math.min(1, st.sip / 18) : 0, hx = cx + 14 * k - Math.round(up * 8 * k), hy = counterTop - 14 * k - Math.round(up * 14 * k);
      R(cx + 10 * k, counterTop - 18 * k - Math.round(up * 8 * k), 4 * k, 14 * k, "#c0261d");
      R(hx - 1, hy - 1, 9, 13, "#2b1d14"); R(hx, hy, 7, 11, "#e8a020"); R(hx, hy, 7, 4, "#fff"); R(hx + 4, hy + 3, 2, 6, "#fff8ec"); R(hx + 1, hy + 5, 2, 5, "#c07810"); R(hx + 7, hy + 3, 3, 5, "#2b1d14"); R(hx + 8, hy + 4, 1, 3, "#fff");
    }
    function frame(ts) {
      if (!alive) return; raf = requestAnimationFrame(frame); T = ts;
      c.drawImage(bgc, 0, 0);
      /* fenetre : neige */
      var w = st.win; c.save(); c.beginPath(); c.rect(w.x, w.y, w.w, w.h); c.clip();
      flakes.forEach(function (f) { f.y += f.s; f.x += Math.sin(ts / 700 + f.p) * .15; if (f.y > LH) { f.y = -2; f.x = Math.random() * LW; } if (f.x > w.x && f.x < w.x + w.w) R(f.x, f.y, 1, 1, "#fff"); });
      c.restore();
      /* guirlande lumineuse */
      var gl = ["#ff4a4a", "#5aff7a", "#ffe14f", "#4fd8ff"];
      for (var x = 0; x < LW; x += 3) { var yy = 4 + Math.round(Math.sin(x / 11) * 3 + 3); R(x, yy, 3, 1, "#0f3a1a"); if (x % 9 === 0) R(x, yy + 1, 2, 2, (((ts / 350) | 0) + x / 9) % 2 ? gl[(x / 9) % 4] : "#2b1d14"); }
      drawTree(ts);
      drawSanta(ts);
      c.drawImage(fgc, 0, 0);
      /* cadeau a prendre */
      if (st.offer && !st.taken) { var bob = Math.round(Math.sin(ts / 250) * 1.5); c.globalAlpha = .25 + .15 * Math.sin(ts / 200); R(st.giftX - 4, st.giftY - 22 + bob, 24, 26, "#fff3a0"); c.globalAlpha = 1; gift(st.giftX, st.giftY - 13 + bob, 15, 12, "#d8473a", "#ffd84a"); }
      else if (st.taken) { /* vide */ }
      confetti.forEach(function (f) { f.x += f.vx; f.y += f.vy; f.vy += .08; f.l--; R(f.x, f.y, 2, 2, f.c); }); confetti = confetti.filter(function (f) { return f.l > 0; });
      if (st.mouth > 0) st.mouth--; if (st.sip > 0) st.sip--; if (st.toy > 0) st.toy--; if (st.foam > 0) st.foam--; if (st.wink > 0) st.wink--;
      if (Math.floor(ts / 3200) !== st.lastWink) { st.lastWink = Math.floor(ts / 3200); if (Math.random() < .7) st.wink = 24; }
    }

    function typeLine(text, done) {
      clearTimeout(tmr); typing = true; curText = text; txEl.classList.add("ty"); var i = 0; txEl.textContent = "";
      (function tick() {
        if (!alive) return; i++; txEl.textContent = text.slice(0, i); var ch = text.charAt(i - 1);
        if (ch !== " ") { st.mouth = 6; if (i % 2) SX.talk(); }
        if (i >= text.length) { typing = false; txEl.classList.remove("ty"); if (done) done(); return; }
        tmr = setTimeout(tick, 22 + (ch === "," ? 80 : 0) + (ch === "." || ch === "!" || ch === "?" ? 160 : 0));
      })();
    }
    function runEvent(ev) {
      if (ev === "hoho") SX.hoho();
      else if (ev === "toy") { st.toy = 200; SX.bzz(); setTimeout(SX.bzz, 500); }
      else if (ev === "sip") { st.sip = 160; setTimeout(SX.glug, 200); setTimeout(function () { st.foam = 220; }, 900); setTimeout(SX.burp, 1500); }
      else if (ev === "offer") offer();
    }
    function showLine() {
      var l = lines[li]; busy = true; nextB.hidden = true;
      if (l.ev) runEvent(l.ev);
      typeLine(l.t, function () { busy = false; if (!st.offer) { nextB.hidden = false; } });
    }
    function offer() {
      st.offer = true; nextB.hidden = true; skipB.hidden = true; giftB.hidden = false; hintEl.hidden = false; SX.jingle();
      try { giftB.focus({ preventScroll: true }); } catch (e) {}
    }
    nextB.addEventListener("click", function () { SX.click(); if (typing) { clearTimeout(tmr); typing = false; txEl.classList.remove("ty"); txEl.textContent = curText; busy = false; if (!st.offer) nextB.hidden = false; return; } if (li < lines.length - 1) { li++; showLine(); } });
    skipB.addEventListener("click", function () { SX.click(); clearTimeout(tmr); typing = false; li = lines.length - 1; showLine(); });
    giftB.addEventListener("click", function () {
      if (st.taken) return; st.taken = true; SX.take(); hintEl.hidden = true; giftB.hidden = true;
      for (var i = 0; i < 40; i++) confetti.push({ x: st.giftX + 7, y: st.giftY - 8, vx: (Math.random() - .5) * 3.2, vy: -Math.random() * 2.4 - .6, l: 40 + Math.random() * 40, c: ["#ff4a4a", "#5aff7a", "#ffe14f", "#4fd8ff", "#fff"][i % 5] });
      txEl.textContent = "Ho ho ho ! Joyeux Noel. Et file avant que Dave rentre !";
      setTimeout(function () { fadeEl.classList.add("on"); }, 700);
      setTimeout(function () { closeScene(true); }, 2000);
    });
    $("leave").addEventListener("click", function () { SX.click(); closeScene(false); });
    function onKey(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeScene(false); } }
    document.addEventListener("keydown", onKey, true);
    function onRes() { build(); }
    window.addEventListener("resize", onRes);
    function closeScene(took) {
      if (!alive) return; alive = false; cancelAnimationFrame(raf); clearTimeout(tmr);
      document.removeEventListener("keydown", onKey, true); window.removeEventListener("resize", onRes);
      host.remove(); sceneOpen = false;
      document.documentElement.style.overflow = oHtml; document.body.style.overflow = oBody;
      if (took) startSnow();
      if (onClose) try { onClose(); } catch (e) {}
    }
    build(); li = 0; showLine(); raf = requestAnimationFrame(frame);
  }

  /* ---------- apres le cadeau : neige + traine de flocons (jusqu'au rafraichissement) ---------- */
  var snow = null;
  function startSnow() {
    if (snow) return;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cv = document.createElement("canvas"); cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000"; document.body.appendChild(cv);
    var g = cv.getContext("2d"), W = 0, H = 0, flakes = [], trail = [], alive = true, raf = 0, mx = -99, my = -99;
    function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; var n = reduce ? 40 : Math.min(160, Math.round(W / 7)); flakes = []; for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, s: 40 + Math.random() * 70, r: 2 + Math.floor(Math.random() * 3), p: Math.random() * 6 }); }
    size(); window.addEventListener("resize", size);
    var CL = ["#fff", "#d02a20", "#5aff7a", "#fff", "#ffd84a"];
    function move(e) { if (!alive) return; var x = e.clientX, y = e.clientY; if (Math.hypot(x - mx, y - my) < 10) return; mx = x; my = y; trail.push({ x: x, y: y, l: 1, c: CL[Math.floor(Math.random() * 5)], s: 4 + Math.floor(Math.random() * 3) * 2 }); if (trail.length > 70) trail.shift(); }
    window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerdown", move, { passive: true });
    var last = 0;
    function tick(ts) {
      if (!alive) return; raf = requestAnimationFrame(tick); var dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
      g.clearRect(0, 0, W, H);
      flakes.forEach(function (f) { f.y += f.s * dt; f.x += Math.sin(ts / 900 + f.p) * 18 * dt; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(Math.round(f.x), Math.round(f.y), f.r, f.r); });
      for (var i = trail.length - 1; i >= 0; i--) { var t = trail[i]; t.l -= dt * 1.4; if (t.l <= 0) { trail.splice(i, 1); continue; } g.globalAlpha = t.l; g.fillStyle = t.c; g.fillRect(Math.round(t.x - t.s / 2), Math.round(t.y - t.s / 2), t.s, t.s); g.fillStyle = "#fff"; g.fillRect(Math.round(t.x - 1), Math.round(t.y - t.s / 2 - 2), 2, 2); g.globalAlpha = 1; }
    }
    var btn = document.createElement("button"); btn.textContent = "Arreter la neige"; btn.style.cssText = "position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:2147483001;font:700 12px 'Courier New',monospace;color:#2b1d14;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:8px 12px;cursor:pointer"; document.body.appendChild(btn);
    function stop() { alive = false; cancelAnimationFrame(raf); window.removeEventListener("resize", size); window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", move); cv.remove(); btn.remove(); snow = null; }
    btn.addEventListener("click", stop);
    snow = { stop: stop }; raf = requestAnimationFrame(tick);
  }
  function stopSnow() { if (snow) snow.stop(); }

  /* ---------- branchement sur le bouton de la revolution ---------- */
  var R0 = window.__yyRevo;
  if (R0) {
    var bh = R0.buttonHTML, cl = R0.click, sa = R0.stopAcid;
    R0.css = R0.css + CSS;
    R0.buttonHTML = function (i) { return isXmas() ? buttonHTML(i) : bh(i); };
    R0.click = function () { if (isXmas()) { ac(); openScene(); } else cl(); };
    R0.stopAcid = function () { sa(); stopSnow(); };
    R0.forceXmas = function (v) { FORCE = !!v; if (window.__yyRevoOnChange) window.__yyRevoOnChange(); };
    R0.isXmas = isXmas; R0.startSnow = startSnow; R0.openSanta = openScene;
  }
})();
