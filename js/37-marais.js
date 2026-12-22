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
  function sorciere() { return S(30, 40, B(10, 22, 10, 14, "#3a2a52") + B(7, 32, 16, 6, "#3a2a52") + B(11, 13, 8, 8, "#9ec46a") + R(12, 15, 2, 2, O) + R(17, 15, 2, 2, O) + R(19, 17, 3, 2, "#7aa04c") + R(12, 19, 5, 1, O) + B(9, 16, 2, 10, "#d8d8d0") + B(5, 11, 20, 2, "#231a36") + B(10, 7, 11, 4, "#231a36") + B(13, 3, 6, 4, "#231a36") + B(17, 1, 5, 2, "#231a36") + R(10, 9, 11, 2, "#b8462f") + B(23, 10, 2, 28, "#8a5a31") + B(21, 36, 6, 3, "#c9a060") + B(20, 24, 4, 3, "#9ec46a")); }
  function chaudron() { return S(26, 26, E(13, 16, 11, 8, O) + E(13, 16, 10, 7, "#3a3a42") + B(3, 8, 20, 3, "#55555e") + E(13, 8, 8, 1, "#8aff4a") + '<g class="bu">' + R(9, 3, 3, 3, "#b8ff6a") + R(16, 1, 2, 2, "#b8ff6a") + '</g>' + R(6, 23, 3, 3, O) + R(17, 23, 3, 3, O)); }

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
    '.sc{position:absolute;inset:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x}.w{position:relative;height:100%;overflow:hidden}.it{position:absolute}.it svg{display:block;width:100%;height:auto}.ck{cursor:pointer}.far{filter:brightness(.75) saturate(.6);opacity:.65}' +
    '.fog{position:absolute;inset:40% 0 30% 0;pointer-events:none;background:linear-gradient(transparent,rgba(220,232,210,.4),transparent);z-index:90}' +
    '.fly{position:absolute;width:5px;height:5px;background:#f4ff8a;box-shadow:0 0 9px 4px rgba(220,255,100,.6);z-index:250;pointer-events:none;animation:f 5s ease-in-out infinite alternate}@keyframes f{50%{opacity:.2}to{transform:translate(30px,-24px)}}' +
    '.jump{animation:j .6s}@keyframes j{50%{transform:translateY(-60%)}}.bu{animation:b 1.1s steps(3) infinite}@keyframes b{to{transform:translateY(-3px)}}' +
    '.sun{position:absolute;right:14%;top:13%;width:9vh;height:9vh;background:#fff2b8;border-radius:50%;box-shadow:0 0 0 2vh rgba(255,242,184,.35)}' +
    '.par{position:absolute;left:0;width:calc(100% + 1600px);bottom:36%;background-repeat:repeat-x;background-size:auto 100%;image-rendering:pixelated;pointer-events:none}.p1{height:34%}.p2{height:24%}.sol{position:absolute;left:0;bottom:0;width:100%;height:40%;z-index:5}' +
    /* cartouche, bouton, bulle et panneaux : memes styles que dans la foret */
    '.title{position:absolute;z-index:400;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);max-width:94%;text-align:center;pointer-events:none}' +
    '.title h1{display:inline-block;margin:0;background:#5a3a22;border:4px solid #2b1d14;box-shadow:inset 0 0 0 3px #8a5a31,4px 4px 0 rgba(0,0,0,.35);padding:5px 14px;color:#ffe9a8;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;font:700 clamp(11px,3vw,16px)/1.4 "Courier New",Courier,monospace}' +
    '@media(max-width:520px){.title{top:calc(62px + env(safe-area-inset-top))}}' +
    '.back{position:absolute;z-index:401;left:calc(14px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));font:14px Georgia,"Times New Roman",serif;color:#2b1d14;background:#f4efe3;border:3px solid #111;padding:8px 14px;cursor:pointer;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111}.back:active{transform:translate(3px,3px)}' +
    '.hint{position:absolute;z-index:390;left:50%;bottom:calc(5vh + env(safe-area-inset-bottom));transform:translateX(-50%);padding:8px 14px;background:#f7f3ea;border:3px solid #111;box-shadow:4px 4px 0 #111;font:700 12px "Courier New",monospace;letter-spacing:2px;text-transform:uppercase;color:#2b1d14;white-space:nowrap;pointer-events:none;transition:opacity .6s}' +
    '.sign{display:flex;flex-direction:column;align-items:center}.plank{padding:4px 14px;background:#efdcbc;color:#3a2615;border:3px solid #3a2615;font:700 clamp(.62rem,1.5vw,.82rem) Georgia,serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;box-shadow:3px 3px 0 rgba(0,0,0,.28)}.post{width:10px;background:linear-gradient(90deg,#8a5a31 70%,#5a3a22 70%);border:2px solid #2b1d14;border-top:0}' +
    '.dlg{position:absolute;z-index:410;left:50%;transform:translateX(-50%);bottom:calc(5vh + env(safe-area-inset-bottom));width:min(620px,92vw);box-sizing:border-box;background:#f7f3ea;color:#2a2118;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,8px 8px 0 #111;padding:16px 22px;font-size:clamp(.95rem,2.3vw,1.15rem);line-height:1.5;display:none;cursor:pointer}.nm{font:700 15px Georgia,serif;letter-spacing:.12em;color:#a3241a;text-transform:uppercase;margin-bottom:6px}';

  var DIT = ["Tiens, un visiteur. Peu de gens poussent jusqu'au bout du chemin.", "Mes grenouilles ne sont pas d'anciens princes. Enfin, pas toutes.", "Les champignons rouges, je les mets dans la soupe. Toi, évite.", "La brume ? C'est moi. Ça éloigne les curieux les moins obstinés.", "Reviens quand tu veux. Le chaudron est toujours tiède."];

  function open() {
    if (D.getElementById("marais-host")) return;
    var host = D.createElement("div"); host.id = "marais-host"; host.style.cssText = "position:fixed;inset:0;z-index:2147483305";
    var sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + CSS + '</style><div class="m"><div class="sun"></div><div class="par p1"></div><div class="par p2"></div><div class="sc"><div class="w"></div></div><div class="fog"></div><button class="back" type="button">←︎ La forêt</button><div class="title"><h1>Le marais</h1></div><div class="hint">Fais défiler sur le côté</div><div class="dlg"><div class="nm"></div><div class="tx"></div></div></div>';
    D.body.appendChild(host);
    var sc = sh.querySelector(".sc"), w = sh.querySelector(".w"), dlg = sh.querySelector(".dlg"), timer = 0, n = 0;
    var u = innerHeight / 200, W = Math.max(innerWidth * 2.5, innerHeight * 4), N = W / u, x, i;
    w.style.width = W + "px"; seed = 4242;
    var p1 = sh.querySelector(".p1"), p2 = sh.querySelector(".p2"), hint = sh.querySelector(".hint");
    p1.style.backgroundImage = tuile("#7fa08c", 30, 10); p2.style.backgroundImage = tuile("#5c7c58", 22, 8);
    var fond = D.createElement("div"); fond.className = "sol"; fond.innerHTML = sol(Math.round(N)); w.appendChild(fond);
    sc.addEventListener("scroll", function () { var l = sc.scrollLeft, m = Math.max(1, W - innerWidth); p1.style.transform = "translateX(" + (-l / m * 600) + "px)"; p2.style.transform = "translateX(" + (-l / m * 1500) + "px)"; if (l > 40) hint.style.opacity = 0; }, { passive: true });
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
    put(sorciere(), hx - 22, 22, 28, 140, parle); put(chaudron(), hx - 46, 20, 24, 141, parle);
    for (i = 0; i < 28; i++) { var f = D.createElement("div"); f.className = "fly"; f.style.cssText = "left:" + g() * W + "px;top:" + (30 + g() * 55) + "%;animation-delay:-" + g() * 5 + "s"; w.appendChild(f); }
    sc.addEventListener("wheel", function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { sc.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    var drag = null;
    sc.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") drag = { x: e.clientX, l: sc.scrollLeft }; });
    sc.addEventListener("pointermove", function (e) { if (drag && e.buttons) sc.scrollLeft = drag.l - (e.clientX - drag.x); });
    sh.querySelector(".back").onclick = function () { host.remove(); };
  }
  window.__openMarais = open;
})();
