/* =====================================================================
   ECRAN « AVEZ-VOUS PLUS DE 18 ANS ? » : une seule fois par ouverture d'onglet (sessionStorage), avant tout le reste.
   Oui -> le site se charge. Non -> « Voulez-vous gagner en maturite ? » (seul « Oui » est possible) -> une video
   se lance tout de suite, et le site s'ouvre normalement apres 20 secondes.
   ===================================================================== */
(function () {
  "use strict";
  var KEY = "yyAge18", VID = "Elhfsm8SyRg", WAIT = 20;
  /* logo « -18 » en pixel art (grille de 26 x 26 cases) */
  window.YYLogo18 = function (px) {
    var N = 26, C = 13, paths = { "#111": "", "#d42a1e": "", "#ffffff": "" }, F = { "-": ["000", "000", "111", "000", "000"], "1": ["010", "110", "010", "010", "111"], "8": ["111", "101", "111", "101", "111"] }, txt = {}, x, y, i, j;
    ["-", "1", "8"].forEach(function (c, n) { var ox = 7 + n * 4; for (j = 0; j < 5; j++) for (i = 0; i < 3; i++) if (F[c][j].charAt(i) === "1") txt[(ox + i) + "," + (10 + j)] = 1; });
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var r = Math.sqrt((x + .5 - C) * (x + .5 - C) + (y + .5 - C) * (y + .5 - C)), col = null;
      if (r <= 12.7) col = r > 11.6 ? "#111" : r > 9.4 ? "#d42a1e" : txt[x + "," + y] ? "#d42a1e" : "#ffffff";
      if (col) paths[col] += "M" + x + " " + y + "h1v1h-1z";
    }
    var s = ""; for (var k in paths) if (paths[k]) s += "<path fill='" + k + "' d='" + paths[k] + "'/>";
    return "<svg viewBox='0 0 " + N + " " + N + "' width='" + (px || 64) + "' height='" + (px || 64) + "' shape-rendering='crispEdges' style='image-rendering:pixelated;display:block' role='img' aria-label='Moins de 18 ans'>" + s + "</svg>";
  };
  /* ---- mort du joueur (enigme du dragon ratee) : le site est bloque 1 minute, sur toutes les pages ---- */
  var deathHost = null, deathTimer = 0;
  function deathUntil() { try { var o = JSON.parse(localStorage.getItem("yyDragon") || "null"); return o && o.deadUntil > 0 ? +o.deadUntil : 0; } catch (e) { return 0; } }
  function showDeath() {
    if (deathHost) return; var until = deathUntil(); if (until <= Date.now()) return;
    deathHost = document.createElement("div"); deathHost.id = "yy-death-host"; deathHost.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:block;background:#1a0000";
    var sh2 = deathHost.attachShadow ? deathHost.attachShadow({ mode: "open" }) : deathHost;
    sh2.innerHTML = "<style>:host{all:initial}#d{position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483647;background:#1a0000 repeating-conic-gradient(rgba(0,0,0,.35) 0 25%,transparent 0 50%) 0 0/4px 4px;display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Courier New',Courier,monospace;color:#2b1d14}" +
      ".box{position:relative;width:min(94vw,520px);padding:30px 22px 22px;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #d42a1e;text-align:center}" +
      ".tag{position:absolute;left:12px;top:-19px;padding:3px 12px;border:3px solid #111;background:#d42a1e;color:#fff;font-weight:700;font-size:14px;letter-spacing:.08em;text-transform:uppercase}" +
      "h1{margin:0 0 8px;font-size:clamp(20px,6vw,28px);letter-spacing:.06em;text-transform:uppercase}p{margin:8px 0;font-size:clamp(14px,3.8vw,16px);line-height:1.5}#t{font:900 clamp(34px,12vw,56px) 'Courier New',monospace;color:#d42a1e;text-shadow:3px 3px 0 #111;margin:10px 0}</style>" +
      "<div id='d'><div class='box'><div class='tag'>Fin de partie</div><h1>Tu es mort(e)</h1><p>Le dragon t'a réduit(e) en cendres.<br>Tu pourras revenir sur le site dans :</p><div id='t'>1:00</div><p style='font-size:12px;opacity:.7'>(Les cendres repoussent vite. Patience.)</p></div></div>";
    document.documentElement.appendChild(deathHost);
    var t = sh2.getElementById("t");
    function tick() { var left = Math.max(0, Math.ceil((deathUntil() - Date.now()) / 1000)); t.textContent = Math.floor(left / 60) + ":" + ("0" + (left % 60)).slice(-2); if (left <= 0) { clearInterval(deathTimer); deathHost.remove(); deathHost = null; try { dispatchEvent(new Event("yy-death-over")); } catch (e) {} } }
    tick(); deathTimer = setInterval(tick, 250);
  }
  ["keydown", "keyup", "keypress", "wheel", "touchstart", "mousedown", "pointerdown", "click", "contextmenu"].forEach(function (ev) {
    addEventListener(ev, function (e) { if (!deathHost || !deathHost.parentNode) return; e.stopImmediatePropagation(); try { e.preventDefault(); } catch (x) {} }, true);
  });
  window.__yyDeath = function (ms) { try { var o = JSON.parse(localStorage.getItem("yyDragon") || "null") || {}; o.deadUntil = Date.now() + (ms || 60000); localStorage.setItem("yyDragon", JSON.stringify(o)); } catch (e) {} showDeath(); };
  showDeath();
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}
  try {
  window.__yyAgeWait = true;
  var D = document, host = D.createElement("div"); host.id = "yy-age-host"; host.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:block";
  var sh = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
  sh.innerHTML = "<style>:host{all:initial}*{box-sizing:border-box}" +
    "#bg{position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483647;background:#1a110b repeating-conic-gradient(rgba(0,0,0,.28) 0 25%,transparent 0 50%) 0 0/4px 4px;display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Courier New',Courier,monospace;color:#2b1d14;-webkit-tap-highlight-color:transparent}" +
    "" +
    ".box{position:relative;width:min(94vw,560px);padding:32px 22px 22px;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111}" +
    ".tag{position:absolute;left:12px;top:-19px;display:flex;gap:8px;align-items:center;padding:3px 12px 3px 8px;border:3px solid #111;background:#ffd84a;font-weight:700;font-size:14px;letter-spacing:.08em;text-transform:uppercase}.tag svg{width:24px;height:24px}" +
    ".hd{display:flex;gap:16px;align-items:center}.hd svg{flex:none}h1{margin:0;font-size:clamp(17px,4.6vw,22px);line-height:1.25;letter-spacing:.04em;text-transform:uppercase}" +
    "p{margin:14px 0 16px;font-size:clamp(14px,3.8vw,17px);line-height:1.5}.row{display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end}" +
    ".btn{font:700 clamp(12px,3.4vw,14px)/1.2 'Courier New',Courier,monospace;letter-spacing:2px;text-transform:uppercase;color:#2b1d14;background:#f4efe3;border:3px solid #111;padding:12px 18px;min-width:110px;cursor:pointer;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111;outline:none}.btn:hover,.btn:focus-visible{background:#fffaf0}.btn:active{transform:translate(3px,3px);box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,1px 1px 0 #111}" +
    ".btn:disabled{cursor:not-allowed;color:#8a8478;background:#d8d2c4;box-shadow:inset 2px 2px 0 #e8e3d6,inset -2px -2px 0 #b8b1a0,4px 4px 0 #111;opacity:.85}.btn:disabled:active{transform:none}" +
    "#vid{position:fixed;inset:0;z-index:2147483647;background:#000;display:none;align-items:center;justify-content:center}#vid iframe{width:100%;height:100%;border:0}" +
    "#cd{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);padding:6px 12px;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;color:#2b1d14;font:700 13px 'Courier New',monospace;letter-spacing:1px;text-transform:uppercase;z-index:2147483647}</style>" +
    "<div id='bg'><div class='box' role='dialog' aria-modal='true' aria-labelledby='t'><div class='tag'>" + window.YYLogo18(24) + "Avertissement</div><div class='hd'>" + window.YYLogo18(72) + "<h1 id='t'>Avez-vous plus de 18 ans ?</h1></div><p id='p'>Ce site peut exposer à des images yoleyolesques.</p><div class='row' id='r'><button class='btn' id='yes'>Oui</button><button class='btn' id='no'>Non</button></div></div></div><div id='vid'></div>";
  host.style.background = "#1a110b"; D.documentElement.appendChild(host);
  setTimeout(function () { try { var bg = sh.getElementById("bg"), r = bg && bg.getBoundingClientRect(); if (!r || r.width < 50 || r.height < 50) open(); } catch (e) { open(); } }, 800);
  var $ = function (i) { return sh.getElementById(i); };
  /* tant que l'ecran est la : rien d'autre ne reagit, et il reste toujours au-dessus (meme de la pop-up de Frenegonde) */
  var evs = ["keydown", "keyup", "keypress", "wheel", "touchstart", "mousedown", "pointerdown", "click", "contextmenu"];
  evs.forEach(function (ev) {
    addEventListener(ev, function (e) {
      if (!host.parentNode) return; var path = e.composedPath ? e.composedPath() : []; if (path.indexOf(host) >= 0) return; if (path.some(function (n) { return n && n.id === "dilemme3d-host"; })) return;
      e.stopImmediatePropagation(); try { e.preventDefault(); } catch (x) {}
    }, true);
    host.addEventListener(ev, function (e) { e.stopPropagation(); });
  });
  var keep = 0;
  function open() { try { sessionStorage.setItem(KEY, "1"); } catch (e) {} clearInterval(keep); host.remove(); window.__yyAgeWait = false; try { dispatchEvent(new Event("yy-age-ok")); } catch (e) {} }
  try { $("yes").focus(); } catch (e) {}
  $("yes").onclick = open;
  var yt = null, ytReady = false, ytPlaying = false;
  function ytCmd(fn, args) { try { if (yt && yt.contentWindow) yt.contentWindow.postMessage(JSON.stringify({ event: "command", func: fn, args: args || [] }), "*"); } catch (e) {} }
  addEventListener("message", function (e) {
    if (typeof e.data !== "string" || e.origin.indexOf("youtube") < 0) return; var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    if (d.event === "onReady") ytReady = true;
    if (d.event === "infoDelivery" && d.info && d.info.playerState === 1) ytPlaying = true;
    if (d.event === "initialDelivery" || d.event === "onReady") { try { yt.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1 }), "*"); } catch (x) {} }
  });
  $("no").onclick = function () {
    $("t").textContent = "Voulez-vous gagner en maturité ?"; $("p").textContent = "Une seule réponse est possible.";
    $("r").innerHTML = "<button class='btn' id='y2'>Oui</button><button class='btn' id='n2' disabled aria-disabled='true'>Non</button>"; try { $("y2").focus(); } catch (e) {}
    /* la video est chargee des maintenant (cachee) : un seul clic suffit pour la lancer sans attente */
    var v = $("vid"); v.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;opacity:0;pointer-events:none;display:flex;z-index:2147483646";
    v.innerHTML = "<iframe id='ytf' src='https://www.youtube-nocookie.com/embed/" + VID + "?enablejsapi=1&controls=0&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&origin=" + encodeURIComponent(location.origin) + "' allow='autoplay; encrypted-media; picture-in-picture' referrerpolicy='strict-origin-when-cross-origin' title='Maturité'></iframe>";
    yt = $("ytf");
    yt.addEventListener("load", function () { try { yt.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1 }), "*"); } catch (x) {} });
    $("y2").onclick = function () {
      $("bg").style.display = "none"; v.style.cssText = "position:fixed;inset:0;display:flex;opacity:1;background:#000;z-index:2147483647";
      var cd = D.createElement("div"); cd.id = "cd"; sh.appendChild(cd); var left = WAIT; cd.textContent = "Le site s'ouvre dans " + left + " s";
      ytCmd("unMute"); ytCmd("setVolume", [100]); ytCmd("playVideo");
      var tries = 0, kick = setInterval(function () { if (ytPlaying || ++tries > 40) { clearInterval(kick); return; } ytCmd("playVideo"); }, 250);
      var iv = setInterval(function () { left--; cd.textContent = "Le site s'ouvre dans " + left + " s"; if (left <= 0) { clearInterval(iv); clearInterval(kick); v.innerHTML = ""; open(); } }, 1000);
    };
  };
  } catch (err) { try { sessionStorage.setItem(KEY, "1"); } catch (e) {} window.__yyAgeWait = false; try { var h0 = document.getElementById("yy-age-host"); if (h0) h0.remove(); dispatchEvent(new Event("yy-age-ok")); } catch (e) {} }
})();
