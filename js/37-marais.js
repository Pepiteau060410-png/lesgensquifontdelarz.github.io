/* LE MARAIS : au bout du chemin, tout a droite de la foret. window.__openMarais() */
(function () {
  "use strict";
  if (window.__openMarais) return;
  var D = document, O = "#1c1a12";
  function R(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }
  function B(x, y, w, h, c) { return R(x - 1, y - 1, w + 2, h + 2, O) + R(x, y, w, h, c); }
  function S(w, h, i) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges">' + i + '</svg>'; }
  function E(x, y, rx, ry, c) { var o = "", j, k; for (j = -ry; j <= ry; j++) { k = Math.round(rx * Math.sqrt(1 - j * j / (ry * ry + 1))); o += R(x - k, y + j, 2 * k, 1, c); } return o; }
  var seed; function g() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function moss(x, y, n) { var o = "", i; for (i = 0; i < n; i++) o += R(x + i * 3, y, 1, 4 + Math.floor(g() * 10), i % 2 ? "#9aae78" : "#7c9462"); return o; }
  /* cypres chauve : pied evase, racines et mousse pendante */
  function cypres() {
    var o = B(27, 20, 10, 48, "#6e5138") + B(23, 56, 18, 14, "#6e5138") + B(18, 66, 28, 6, "#5a4030") + B(12, 68, 4, 6, "#5a4030") + B(50, 66, 4, 8, "#5a4030") + R(31, 24, 1, 40, "#4a3426");
    [[32, 10, 14, 7], [18, 22, 14, 6], [46, 24, 15, 6], [32, 30, 12, 5]].forEach(function (c) { o += E(c[0], c[1], c[2] + 1, c[3] + 1, O) + E(c[0], c[1], c[2], c[3], "#4d6b3a") + E(c[0] - 3, c[1] - 2, c[2] - 6, c[3] - 3, "#6d8c4a") + moss(c[0] - c[2] + 2, c[1] + c[3] - 1, Math.floor(c[2] * .6)); });
    return S(64, 76, o);
  }
  function saule() {
    var o = B(28, 30, 8, 40, "#7a6040") + B(22, 68, 20, 4, "#7a6040") + E(32, 22, 27, 17, O) + E(32, 22, 26, 16, "#7d9a48") + E(26, 16, 14, 7, "#9cb85c"), x;
    for (x = 7; x < 58; x += 3) o += R(x, 26, 2, 14 + Math.floor(g() * 26), x % 2 ? "#7d9a48" : "#95b055");
    return S(64, 74, o);
  }
  function mort() { return S(40, 70, B(18, 14, 6, 54, "#80786a") + B(6, 24, 12, 3, "#80786a") + B(6, 12, 3, 12, "#80786a") + B(24, 34, 12, 3, "#80786a") + B(33, 22, 3, 12, "#80786a") + B(12, 66, 18, 3, "#6a6256") + E(21, 36, 2, 3, O) + moss(7, 27, 4) + moss(25, 37, 3)); }
  function roseaux() { var o = "", i, h; for (i = 1; i < 18; i += 3) { h = 10 + Math.floor(g() * 12); o += R(i, 24 - h, 1, h, "#5f7a34"); if (g() < .5) o += B(i - 1, 24 - h, 2, 6, "#7a4a26"); } return S(20, 24, o); }
  function nenu() { return S(20, 9, E(10, 5, 9, 3, "#3f7a3a") + E(9, 4, 6, 2, "#5a9a48") + R(10, 4, 9, 1, "#33503c") + (g() < .4 ? B(6, 1, 4, 3, "#f4b8d0") : "")); }
  function mare() { return S(80, 20, E(40, 10, 39, 9, "#3a3a24") + E(40, 10, 36, 7, "#33503c") + E(34, 8, 18, 2, "#4f7056")); }
  function grenouille(c) { return S(14, 11, B(3, 4, 8, 5, c) + B(1, 8, 3, 2, c) + B(10, 8, 3, 2, c) + B(3, 2, 3, 3, c) + B(8, 2, 3, 3, c) + R(4, 3, 1, 1, O) + R(9, 3, 1, 1, O) + R(5, 7, 4, 1, O) + R(5, 8, 4, 1, "#d8e8a0")); }
  function cabane() {
    var o = "", i;
    [14, 30, 52, 66].forEach(function (x) { o += B(x, 54, 4, 24, "#4a3426"); });
    o += B(12, 30, 60, 26, "#6a4c34"); for (i = 16; i < 70; i += 7) o += R(i, 30, 1, 26, "#4a3426");
    for (i = 0; i < 24; i++) o += R(40 - i * 1.6 - 4, 6 + i, i * 3.2 + 8, 1, i % 5 ? "#4a3a5a" : "#2e2440");
    o += B(54, 8, 7, 14, "#555058") + B(36, 38, 12, 18, "#2a1c12") + B(18, 36, 11, 10, "#ffd24a") + R(23, 36, 1, 10, O) + B(56, 36, 11, 10, "#b8ff6a") + B(8, 56, 68, 3, "#5a4030");
    return S(84, 78, o);
  }
  function chaudron() { return S(26, 26, E(13, 16, 11, 8, O) + E(13, 16, 10, 7, "#3a3a42") + B(3, 8, 20, 3, "#55555e") + E(13, 8, 8, 1, "#8aff4a") + '<g class="bu">' + R(9, 3, 3, 3, "#b8ff6a") + R(16, 1, 2, 2, "#b8ff6a") + '</g>' + R(6, 23, 3, 3, O) + R(17, 23, 3, 3, O)); }

  function transitionArt(couche) {
    var o = "", i, x, y;
    function caillou(x, y, s, clair) {
      var c = clair ? "#80786a" : "#514b40", hi = clair ? "#aaa28e" : "#6a6256";
      o += B(x + 2 * s, y, 8 * s, 3 * s, c) + B(x, y + 3 * s, 12 * s, 5 * s, c) + B(x + 3 * s, y + 8 * s, 7 * s, 2 * s, c) + R(x + 2 * s, y + 2 * s, 5 * s, s, hi);
    }
    function racine(x, y, n, c) {
      o += R(x, y, 2, n, c) + R(x - 3, y + n - 4, 5, 2, c) + R(x - 3, y + n - 2, 2, 5, c) + R(x + 2, y + Math.floor(n / 2), 4, 2, c) + R(x + 5, y + Math.floor(n / 2), 2, 6, c);
    }
    if (couche) {
      o += R(0, 0, 200, 8, "#3a4722") + R(0, 8, 200, 23, "#5a4030") + R(0, 31, 200, 24, "#6a4c34") + R(0, 55, 200, 23, "#4a3d30") + R(0, 78, 200, 22, "#302b25");
      for (i = 0; i < 34; i++) { x = (i * 37 + 11) % 196; y = 10 + (i * 19) % 82; o += R(x, y, 2 + i % 4, 2, i % 2 ? "#7a5a3c" : "#3a342b"); }
      [[12, 18, 1], [49, 45, 1], [92, 15, 1], [139, 52, 1], [169, 24, 1], [26, 76, 1], [111, 78, 1]].forEach(function (p) { caillou(p[0], p[1], p[2], true); });
      for (i = 0; i < 8; i++) o += R(i * 29 - 4, 2 + i % 3, 18, 3, i % 2 ? "#7c9446" : "#8ea654");
      o += B(5, 0, 5, 100, "#5a4030") + B(190, 0, 5, 100, "#5a4030") + B(5, 91, 190, 5, "#6a4c34") + R(8, 0, 2, 91, "#8a5a31") + R(188, 0, 2, 91, "#8a5a31");
    } else {
      o += R(0, 0, 200, 9, "#55692f") + R(0, 9, 200, 15, "#3a4722") + R(0, 24, 200, 28, "#2d2b1d") + R(0, 52, 200, 48, "#17130f") + R(28, 24, 144, 76, "#12110e");
      for (i = 0; i < 13; i++) { x = 5 + i * 16; racine(x, 8, 9 + (i * 7) % 20, i % 2 ? "#4a3426" : "#5a4030"); }
      for (i = 0; i < 18; i++) { x = (i * 43 + 7) % 194; y = 27 + (i * 17) % 59; o += R(x, y, 2 + i % 3, 2, i % 2 ? "#302b25" : "#3a342b"); }
      [[9, 38, 1], [169, 47, 1], [21, 74, 1], [153, 82, 1]].forEach(function (p) { caillou(p[0], p[1], p[2], false); });
      for (i = 0; i < 12; i++) o += R(i * 18, 4 + i % 3, 12, 3, i % 2 ? "#7c9446" : "#8ea654");
    }
    return '<svg viewBox="0 0 200 100" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">' + o + '</svg>';
  }

  function tuile(coul, base, amp) {   /* silhouettes lointaines, repetables */
    var o = "", x, h;
    for (x = 0; x < 400; x += 8) { h = base + Math.round(Math.sin(x * Math.PI / 100) * amp + Math.sin(x * Math.PI / 25) * 4); o += R(x, 100 - h, 8, h, coul); }
    for (x = 18; x < 390; x += 46) { h = base + 18 + (x % 3) * 9; o += R(x, 100 - h, 5, h, coul) + E(x + 2, 100 - h, 17, 7, coul) + E(x + 2, 94 - h, 10, 5, coul); }
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100" shape-rendering="crispEdges">' + o + '</svg>') + '")';
  }
  function sol(N) {
    var o = R(0, 6, N, 74, "#55692f"), x, y, i;
    for (x = 0; x < N; x += 6) o += R(x, 2 + Math.floor(g() * 4), 6, 6, "#7c9446");
    o += R(0, 34, N, 46, "#495a2a") + R(0, 58, N, 22, "#3a4722");
    for (i = 0; i < N / 5; i++) { x = Math.floor(g() * N); y = 9 + Math.floor(g() * 66); o += R(x, y, 1, 3, "#8ea654") + R(x + 2, y + 1, 1, 2, "#8ea654") + R(x + 9, y + 3, 5, 1, "#333d1e"); }
    return '<svg viewBox="0 0 ' + N + ' 80" preserveAspectRatio="none" shape-rendering="crispEdges" style="display:block;width:100%;height:100%">' + o + '</svg>';
  }

  var CSS = ':host{all:initial}.m{position:fixed;inset:0;overflow:hidden;background:linear-gradient(#7fb4b8 0,#cfe0b4 48%,#e8e6b0 62%,#55692f 62%);font-family:Georgia,serif;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}' +
    '.sc{position:absolute;inset:0;overflow:auto;scrollbar-width:none;touch-action:pan-x}.sc.at-end{touch-action:pan-y}.w{position:relative;height:100%;overflow:hidden}.it{position:absolute}.it svg{display:block;width:100%;height:auto}.ck{cursor:pointer}.far{filter:brightness(.75) saturate(.6);opacity:.65}' +
    '.fog{position:absolute;inset:40% 0 30% 0;pointer-events:none;background:linear-gradient(transparent,rgba(220,232,210,.4),transparent);z-index:90}' +
    '.fly{position:absolute;width:5px;height:5px;background:#f4ff8a;box-shadow:0 0 9px 4px rgba(220,255,100,.6);z-index:250;pointer-events:none;animation:f 5s ease-in-out infinite alternate}@keyframes f{50%{opacity:.2}to{transform:translate(30px,-24px)}}' +
    '.sorc{display:block;width:100%;height:auto;filter:drop-shadow(2px 3px 0 rgba(0,0,0,.35))}.jump{animation:j .6s}@keyframes j{50%{transform:translateY(-60%)}}.bu{animation:b 1.1s steps(3) infinite}@keyframes b{to{transform:translateY(-3px)}}' +
    '.sun{position:absolute;right:14%;top:13%;width:9vh;height:9vh;background:#fff2b8;border-radius:50%;box-shadow:0 0 0 2vh rgba(255,242,184,.35)}' +
    '.par{position:absolute;left:0;width:calc(100% + 1600px);bottom:36%;background-repeat:repeat-x;background-size:auto 100%;image-rendering:pixelated;pointer-events:none}.p1{height:34%}.p2{height:24%}.sol{position:absolute;left:0;bottom:0;width:100%;height:40%;z-index:5}' +
    /* cartouche, bouton, bulle et panneaux : memes styles que dans la foret */
    '.title{position:absolute;z-index:400;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);max-width:94%;text-align:center;pointer-events:none}' +
    '.title h1{display:inline-block;margin:0;background:#5a3a22;border:4px solid #2b1d14;box-shadow:inset 0 0 0 3px #8a5a31,4px 4px 0 rgba(0,0,0,.35);padding:5px 14px;color:#ffe9a8;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;font:700 clamp(11px,3vw,16px)/1.4 "Courier New",Courier,monospace}' +
    '@media(max-width:520px){.title{top:calc(62px + env(safe-area-inset-top))}}' +
    '.back{position:absolute;z-index:401;left:calc(14px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));font:14px Georgia,"Times New Roman",serif;color:#2b1d14;background:#f4efe3;border:3px solid #111;padding:8px 14px;cursor:pointer;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111}.back:active{transform:translate(3px,3px)}' +
    '.hint{position:absolute;z-index:390;left:50%;bottom:calc(5vh + env(safe-area-inset-bottom));transform:translateX(-50%);padding:8px 14px;background:#f7f3ea;border:3px solid #111;box-shadow:4px 4px 0 #111;font:700 12px "Courier New",monospace;letter-spacing:2px;text-transform:uppercase;color:#2b1d14;white-space:nowrap;pointer-events:none;transition:opacity .6s}' +
    '.sign{display:flex;flex-direction:column;align-items:center}.plank{padding:4px 14px;background:#efdcbc;color:#3a2615;border:3px solid #3a2615;font:700 clamp(.62rem,1.5vw,.82rem) Georgia,serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;box-shadow:3px 3px 0 rgba(0,0,0,.28)}.post{width:10px;background:linear-gradient(90deg,#8a5a31 70%,#5a3a22 70%);border:2px solid #2b1d14;border-top:0}' +
    '.dlg{position:absolute;z-index:410;left:50%;transform:translateX(-50%);bottom:calc(5vh + env(safe-area-inset-bottom));width:min(620px,92vw);box-sizing:border-box;background:#f7f3ea;color:#2a2118;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #111;padding:16px 22px;font-size:clamp(.95rem,2.3vw,1.15rem);line-height:1.5;display:none;cursor:pointer}.nm{font:700 15px Georgia,serif;letter-spacing:.12em;color:#a3241a;text-transform:uppercase;margin-bottom:6px}' +
    /* notification Gr1dr : meme cartouche pixel que les dialogues du marais */
    '.gr1dr{position:absolute;z-index:450;top:calc(72px + env(safe-area-inset-top));right:calc(14px + env(safe-area-inset-right));width:min(350px,calc(100vw - 28px));box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:12px 14px;background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111;color:#2a2118;font-family:Georgia,serif;opacity:0;transform:translateY(-18px);pointer-events:none;transition:opacity .18s steps(2,end),transform .18s steps(2,end)}.gr1dr.on{opacity:1;transform:translateY(0)}.gr1dr .logo{flex:0 0 46px;width:46px;height:46px;padding:4px;box-sizing:border-box;border:3px solid #111;background:#f7c900;box-shadow:2px 2px 0 #111}.gr1dr .logo svg{display:block;width:100%;height:100%;shape-rendering:crispEdges}.gr1dr .txt{min-width:0;flex:1}.gr1dr .head{display:flex;align-items:center;justify-content:space-between;gap:10px}.gr1dr strong{color:#a3241a;font:700 15px Georgia,serif;letter-spacing:.12em;text-transform:uppercase}.gr1dr time{color:#5a3a22;font:700 10px "Courier New",monospace;text-transform:uppercase;white-space:nowrap}.gr1dr p{margin:5px 0 0;color:#2a2118;font-size:13px;line-height:1.3}@media(max-width:520px){.gr1dr{top:calc(116px + env(safe-area-inset-top));right:14px}}@media(prefers-reduced-motion:reduce){.gr1dr{transition:none}}' +
    /* sous-sol : l'usine reste dans le marais et se devoile pendant le scroll vertical */
    '.m.deep .back,.m.deep .title,.m.deep .hint,.m.deep .dlg,.m.deep .gr1dr,.m.deep .fog{display:none}' +
    '.under{position:relative;background:#17130f;border-top:6px solid #2b1d14}.descent-void{position:relative;height:72vh;overflow:hidden;background:#17130f}.strata{position:relative;height:48vh;overflow:hidden;border-top:5px solid #2b1d14;border-bottom:6px solid #111;background:#4a3d30}.descent-void>svg,.strata>svg{position:absolute;inset:0;display:block;width:100%;height:100%;image-rendering:pixelated}.strata span{position:absolute;z-index:2;left:50%;bottom:12px;transform:translateX(-50%);padding:5px 12px;background:#efdcbc;border:3px solid #3a2615;box-shadow:3px 3px 0 rgba(0,0,0,.35);color:#3a2615;white-space:nowrap;font:700 10px "Courier New",monospace;letter-spacing:.1em;text-transform:uppercase}.factory-run{position:relative;height:330vh}.plant{position:sticky;top:0;height:100vh;overflow:hidden;background:linear-gradient(#30291f 0,#17130f 72%);color:#f7f3ea}.plant:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 78px,rgba(0,0,0,.2) 78px 82px),repeating-linear-gradient(0deg,transparent 0 54px,rgba(255,255,255,.025) 54px 56px);pointer-events:none}.plant-inner{position:absolute;inset:0;transform-origin:50% 45%;will-change:transform}.factory-title{position:absolute;z-index:5;top:calc(18px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(680px,88vw);text-align:center;pointer-events:none}.factory-title span{display:inline-block;padding:3px 9px;background:#2b1d14;border:2px solid #8a5a31;color:#ffe9a8;font:700 10px "Courier New",monospace;letter-spacing:.18em}.factory-title h2{margin:5px 0 0;padding:6px 12px;background:#5a3a22;border:4px solid #111;box-shadow:inset 0 0 0 3px #8a5a31,5px 5px 0 #111;color:#ffe9a8;font:700 clamp(18px,4vw,34px)/1.1 "Courier New",monospace;letter-spacing:.1em}.factory-title p{display:inline-block;margin:7px 0 0;padding:4px 9px;background:#f7f3ea;border:3px solid #111;color:#2b1d14;font:700 11px "Courier New",monospace;text-transform:uppercase}.pipe{position:absolute;background:#6b6252;border:4px solid #111;box-shadow:inset 4px 0 #9b9079}.pipe.a{left:4%;top:0;width:34px;height:31%}.pipe.b{right:5%;top:0;width:42px;height:25%}.pipe.c{left:4%;top:25%;width:18%;height:28px}.pipe:after{content:"";position:absolute;width:14px;height:14px;background:#b8ff6a;border:3px solid #111;right:4px;bottom:8px;box-shadow:0 0 12px #8aff4a}.belts{position:absolute;inset:24% -8% 18%;transform:rotate(-3deg)}.belt{position:absolute;left:0;width:116%;height:25%;background:#28241f;border:5px solid #0b0907;box-shadow:0 8px 0 #0b0907,inset 0 5px #51483b;overflow:hidden}.belt:nth-child(1){top:0}.belt:nth-child(2){top:36%;transform:rotate(5deg)}.belt:nth-child(3){top:72%}.belt:before,.belt:after{content:"";position:absolute;z-index:3;top:0;bottom:0;width:20px;background:repeating-linear-gradient(0deg,#111 0 12px,#776b58 12px 24px)}.belt:before{left:0}.belt:after{right:0}.track{display:flex;width:max-content;height:100%;animation:convoy 20s linear infinite}.belt:nth-child(2) .track{animation-direction:reverse;animation-duration:24s}.belt:nth-child(3) .track{animation-duration:28s}.belt-group{display:flex;align-items:center;gap:clamp(16px,3vw,42px);padding:0 clamp(12px,2vw,28px)}.unit{position:relative;display:flex;align-items:center;justify-content:center;width:clamp(62px,8vw,104px);height:100%;background:#3c352b;border-left:3px solid #17130f;border-right:3px solid #17130f}.unit img{display:block;width:auto;height:88%;image-rendering:pixelated;filter:drop-shadow(4px 4px 0 #111)}.unit b{position:absolute;left:3px;bottom:2px;color:#ffe9a8;font:700 8px "Courier New",monospace}.factory-footer{position:absolute;z-index:6;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(760px,90vw);padding:9px 14px;background:#f7f3ea;border:4px solid #111;box-shadow:inset 3px 3px #fff,inset -3px -3px #c9c1b2,6px 6px #111;color:#2b1d14;text-align:center}.factory-footer strong{display:block;color:#a3241a;font:700 13px "Courier New",monospace;letter-spacing:.1em}.factory-footer span{display:block;margin-top:4px;font:700 10px "Courier New",monospace}.surface{position:absolute;z-index:8;left:calc(14px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));padding:7px 10px;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px #111;color:#2b1d14;font:700 11px Georgia,serif;cursor:pointer}.deep-hint{position:absolute;z-index:7;right:14px;bottom:14px;color:#ffe9a8;font:700 10px "Courier New",monospace;letter-spacing:.08em}@keyframes convoy{to{transform:translateX(-50%)}}@media(max-width:520px){.factory-title{top:calc(62px + env(safe-area-inset-top))}.factory-title p{font-size:9px}.belts{inset:29% -12% 20%}.factory-footer{bottom:calc(12px + env(safe-area-inset-bottom))}.deep-hint{display:none}}@media(prefers-reduced-motion:reduce){.track{animation:none}}';

  var DIT = ["Tiens, un visiteur. Peu de gens poussent jusqu'au bout du chemin.", "Mes grenouilles ne sont pas d'anciens princes. Enfin, pas toutes.", "Les champignons rouges, je les mets dans la soupe. Toi, évite.", "La brume ? C'est moi. Ça éloigne les curieux les moins obstinés.", "Reviens quand tu veux. Le chaudron est toujours tiède."];

  function open() {
    if (D.getElementById("marais-host")) return;
    var host = D.createElement("div"); host.id = "marais-host"; host.style.cssText = "position:fixed;inset:0;z-index:2147483305";
    var sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + CSS + '</style><div class="m"><div class="sun"></div><div class="par p1"></div><div class="par p2"></div><div class="sc"><div class="w"></div><section class="under" aria-label="Usine à fesses souterraine"><div class="descent-void" aria-hidden="true"></div><div class="strata" aria-label="Couche de terre et de pierre"><span>TERRE · PIERRE · FONDATIONS</span></div><div class="factory-run"><div class="plant"><div class="plant-inner"></div><button class="surface" type="button">↑ La surface</button><div class="deep-hint">DESCENDRE POUR RÉVÉLER TOUTE L’USINE ↓</div></div></div></section></div><div class="fog"></div><button class="back" type="button">←︎ La forêt</button><div class="title"><h1>Le marais</h1></div><div class="gr1dr" role="status" aria-live="polite" aria-atomic="true"><div class="logo" aria-hidden="true"><svg viewBox="0 0 48 48"><path fill="#111" d="M7 5l8 5c5-3 13-3 18 0l8-5-2 14c1 3 1 7 0 11-2 9-8 14-15 14S11 39 9 30c-1-4-1-8 0-11L7 5z"/><path fill="#f7c900" d="M13 20c4-3 8-2 10 1-3 4-7 5-10-1zm22 0c-4-3-8-2-10 1 3 4 7 5 10-1zM19 32c3 2 7 2 10 0-1 5-9 5-10 0z"/></svg></div><div class="txt"><div class="head"><strong>Gr1dr</strong><time>maintenant</time></div><p>Nouveau message reçu</p></div></div><div class="hint">Fais défiler sur le côté</div><div class="dlg"><div class="nm"></div><div class="tx"></div></div></div>';
    D.body.appendChild(host);
    var sc = sh.querySelector(".sc"), w = sh.querySelector(".w"), dlg = sh.querySelector(".dlg"), timer = 0, n = 0;
    var gr1dr = sh.querySelector(".gr1dr"), grTimer = 0, grHide = 0, grAudio = null, grCount = 0;
    try { grAudio = new (window.AudioContext || window.webkitAudioContext)(); if (grAudio.state === "suspended") grAudio.resume(); } catch (e) {}
    host.addEventListener("pointerdown", function () { if (grAudio && grAudio.state === "suspended") grAudio.resume(); }, { once: true });
    /* Double note courte inspirée de l'alerte caractéristique de l'application. */
    function grSound() {
      try {
        grAudio = grAudio || new (window.AudioContext || window.webkitAudioContext)();
        if (grAudio.state === "suspended") grAudio.resume();
        [740, 520].forEach(function (freq, k) {
          var t = grAudio.currentTime + k * .16, o = grAudio.createOscillator(), gain = grAudio.createGain();
          o.type = "sine"; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * .82, t + .14);
          gain.gain.setValueAtTime(.0001, t); gain.gain.exponentialRampToValueAtTime(.16, t + .012); gain.gain.exponentialRampToValueAtTime(.0001, t + .15);
          o.connect(gain); gain.connect(grAudio.destination); o.start(t); o.stop(t + .17);
        });
      } catch (e) {}
    }
    function grNotify() {
      if (grCount >= 3) { clearInterval(grTimer); return; }
      grCount++; grSound(); gr1dr.classList.remove("on"); void gr1dr.offsetWidth; gr1dr.classList.add("on");
      clearTimeout(grHide); grHide = setTimeout(function () { gr1dr.classList.remove("on"); }, 4200);
      if (grCount >= 3) clearInterval(grTimer);
    }
    function close() {
      clearInterval(grTimer); clearTimeout(grHide); clearTimeout(timer);
      if (grAudio) { try { grAudio.close(); } catch (e) {} }
      host.remove();
    }
    window.__closeMarais = close;
    grTimer = setInterval(grNotify, 10000);
    var u = innerHeight / 200, W = Math.max(innerWidth * 2.5, innerHeight * 4), N = W / u, x, i;
    w.style.width = W + "px"; seed = 4242;
    var scene = sh.querySelector(".m"), under = sh.querySelector(".under"), factoryRun = sh.querySelector(".factory-run"), plant = sh.querySelector(".plant"), plantInner = sh.querySelector(".plant-inner");
    under.style.width = W + "px";
    sh.querySelectorAll(".descent-void,.strata,.plant").forEach(function (el) { el.style.width = innerWidth + "px"; el.style.marginLeft = Math.max(0, W - innerWidth) + "px"; });
    sh.querySelector(".descent-void").innerHTML = transitionArt(false);
    sh.querySelector(".strata").insertAdjacentHTML("afterbegin", transitionArt(true));
    var units = "";
    /* Image attendue : placez votre fichier statue.png dans le dossier img. */
    for (i = 0; i < 6; i++) units += '<div class="unit"><img src="img/statue.png" alt="Statue grecque sur le tapis roulant"><b>FS-' + (101 + i) + '</b></div>';
    var belts = "";
    for (i = 0; i < 3; i++) belts += '<div class="belt"><div class="track"><div class="belt-group">' + units + '</div><div class="belt-group">' + units + '</div></div></div>';
    plantInner.innerHTML = '<div class="pipe a"></div><div class="pipe b"></div><div class="pipe c"></div><header class="factory-title"><span>SOUS-SOL DU MARAIS · SECTEUR 01</span><h2>USINE À FESSES</h2><p>Production pour l’ensemble du site</p></header><div class="belts">' + belts + '</div><footer class="factory-footer"><strong>CHAÎNE D’EXPÉDITION · TOUS LES LIEUX DU SITE</strong><span>FORÊT · VILLAGE · MARCHÉ · MONTAGNES · PORT · MARAIS</span></footer>';
    sh.querySelector(".surface").onclick = function () { sc.scrollTo({ top: 0, behavior: "smooth" }); };
    var p1 = sh.querySelector(".p1"), p2 = sh.querySelector(".p2"), hint = sh.querySelector(".hint");
    p1.style.backgroundImage = tuile("#7fa08c", 30, 10); p2.style.backgroundImage = tuile("#5c7c58", 22, 8);
    var fond = D.createElement("div"); fond.className = "sol"; fond.innerHTML = sol(Math.round(N)); w.appendChild(fond);
    sc.addEventListener("scroll", function () {
      var l = sc.scrollLeft, m = Math.max(1, W - innerWidth), deep = sc.scrollTop > 4;
      if (sc.scrollTop > 0 && l < m) { sc.scrollLeft = m; l = m; }
      p1.style.transform = "translateX(" + (-l / m * 600) + "px)"; p2.style.transform = "translateX(" + (-l / m * 1500) + "px)";
      if (l > 40) hint.style.opacity = 0;
      if (l >= m - 3 && !deep) { hint.textContent = "↓ Descends sous le marais"; hint.style.opacity = 1; }
      else if (l < m - 3 && hint.textContent !== "Fais défiler sur le côté") hint.textContent = "Fais défiler sur le côté";
      sc.classList.toggle("at-end", l >= m - 3 || deep); scene.classList.toggle("deep", deep);
      var plantStart = innerHeight + factoryRun.offsetTop;
      var progress = Math.max(0, Math.min(1, (sc.scrollTop - plantStart) / Math.max(1, factoryRun.offsetHeight - innerHeight)));
      plantInner.style.transform = "scale(" + (1.16 - progress * .16) + ")";
    }, { passive: true });
    function say(t, qui) { dlg.querySelector(".nm").textContent = qui || "Le marais"; dlg.querySelector(".tx").textContent = t; hint.style.opacity = 0; dlg.style.display = "block"; clearTimeout(timer); timer = setTimeout(function () { dlg.style.display = "none"; }, 4500); }
    dlg.onclick = function () { dlg.style.display = "none"; };
    function put(html, xu, yu, wu, z, fn, cls) {
      var d = D.createElement("div"); d.className = "it" + (fn ? " ck" : "") + (cls ? " " + cls : ""); d.innerHTML = html;
      d.style.cssText = "left:" + xu * u + "px;bottom:" + yu * u + "px;width:" + wu * u + "px;z-index:" + z;
      if (fn) d.onclick = function () { fn(d); };
      w.appendChild(d); return d;
    }
    function arbre(xu, yu, k, z, cls) {
      var r = g(), node = null;
      put(r < .5 ? cypres() : r < .8 ? saule() : mort(), xu, yu, (r < .8 ? 64 : 40) * k, z, cls ? null : function (d) {
        var I = window.YYInv; if (!I || !I.destroyMode() || d.__stump) return;
        if (!node) node = { hp: 5, max: 5, need: "axe", tier: 1, name: "un arbre du marais", drops: [["bois", 2, 4, 1]] };
        var res = I.hitNode(node); if (res && res.done) { d.__stump = true; d.style.opacity = ".2"; setTimeout(function () { d.__stump = false; d.style.opacity = ""; node = null; }, 90000); }
      }, cls);
    }
    var hx = N - 130;   /* la cabane de la sorciere, au fond a droite */
    for (x = -10; x < N; x += 26 + g() * 22) arbre(x, 62 + g() * 10, .6, 10, "far");
    for (x = 20; x < N - 40; x += 62 + g() * 40) if (Math.abs(x - hx) > 90) arbre(x, 34 + g() * 14, .9 + g() * .35, 40);
    for (i = 0; i < N / 120; i++) {
      x = 40 + i * 120 + g() * 30;
      var py = 8 + g() * 10; put(mare(), x, py, 80, 100);
      put(nenu(), x + 10, py + 8, 18, 101); put(nenu(), x + 46, py + 4, 20, 102);
      put(grenouille(i % 3 ? "#5cae3a" : "#a8a832"), x + (i % 2 ? 14 : 50), py + (i % 2 ? 11 : 8), 12, 110, function (d) {
        d.classList.remove("jump"); void d.offsetWidth; d.classList.add("jump");
        say(["Coa.", "Croâ croâ.", "La grenouille t'observe, très sérieuse.", "Plouf ? Non, pas encore."][Math.floor(Math.random() * 4)]);
      });
      put(roseaux(), x - 6, py + 6, 20, 105); put(roseaux(), x + 70, py + 2, 22, 120);
    }
    var C = window.YYChampi;
    function champ(num, xu, yu, h, fn) { var wu = h * C.ratio(num); return put(C.html(num), xu - wu / 2, yu, wu, Math.round(200 - yu), fn); }
    /* les geants, au milieu des arbres */
    var GEANTS = [5, 37, 18, 46, 24, 31, 6, 2, 33, 40];
    for (i = 0, x = 130; x < N - 60; i++, x += 150 + g() * 50) if (Math.abs(x - hx) > 90) champ(GEANTS[i % GEANTS.length], x, 40 + g() * 12, 62 + g() * 24, function () { say("Un champignon plus haut que toi. Il a l'air de dormir."); });
    /* les petits, a ramasser : les 52 dessins, dans le desordre */
    for (i = 0; i < N / 24; i++) {
      var cx = 14 + g() * (N - 28); if (cx > hx - 64 && cx < hx + 12) continue;
      champ(1 + (i * 23) % 52, cx, 5 + g() * 30, 18 + g() * 9, function (d) {
      var I = window.YYInv; if (I) I.add("champignon", 1); n++; say("Champignon ramassé (" + n + ")."); d.style.display = "none";
      setTimeout(function () { d.style.display = ""; }, 60000);
    });
    }
    put('<div class="sign"><div class="plank">Cabane de la sorcière →</div><div class="post" style="height:' + Math.round(11 * u) + 'px"></div></div>', hx - 150, 20, 46, 180);
    for (i = 0; i < N / 18; i++) put(roseaux(), g() * N, 2 + g() * 48, 14 + g() * 8, 90);
    put(cabane(), hx, 34, 88, 80, function () { say("Une cabane sur pilotis. Ça sent la soupe et la vase."); });
    var k = 0, parle = function () { say(DIT[k++ % DIT.length], "La sorcière"); };
    put('<img class="sorc" src="img/sorciere-marais.png" alt="La sorciere du marais">', hx - 38, 20, 36, 140, parle); put(chaudron(), hx - 58, 20, 24, 141, parle);
    for (i = 0; i < 28; i++) { var f = D.createElement("div"); f.className = "fly"; f.style.cssText = "left:" + g() * W + "px;top:" + (30 + g() * 55) + "%;animation-delay:-" + g() * 5 + "s"; w.appendChild(f); }
    sc.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      var atEnd = sc.scrollLeft >= W - innerWidth - 3;
      if (sc.scrollTop > 0 || (atEnd && e.deltaY > 0)) sc.scrollTop += e.deltaY;
      else if (!atEnd || e.deltaY < 0) sc.scrollLeft += e.deltaY;
      e.preventDefault();
    }, { passive: false });
    var drag = null;
    sc.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" && sc.scrollTop === 0) drag = { x: e.clientX, l: sc.scrollLeft }; });
    sc.addEventListener("pointermove", function (e) { if (drag && e.buttons) sc.scrollLeft = drag.l - (e.clientX - drag.x); });
    sh.querySelector(".back").onclick = close;
  }
  window.__openMarais = open;
})();
