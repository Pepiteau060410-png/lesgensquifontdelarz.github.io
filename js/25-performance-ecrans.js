/* ===== performance : un seul ecran actif. Quand un module plein ecran s'ouvre, les ecrans du dessous sont caches et mis en pause, remplaces par du blanc ===== */
(function () {
  "use strict";
  var IDS = { "club-game-host": 1, "dave-host": 1, "duel-host": 1, "heure-host": 1, "ile-host": 1, "nidw-host": 1, "port-host": 1, "rat-host": 1, "revo-host": 1, "santa-host": 1, "marre-host": 1, "taverne-host": 1 };
  var BASE = ["yy-host", "articleland-host"], tracked = [], sus = false, white = null;
  var styleObs = new MutationObserver(function () { recompute(); });
  function recompute() {
    var any = false, keep = [];
    tracked.forEach(function (n) { if (n.isConnected) { keep.push(n); if (n.style.display !== "none") any = true; } });
    tracked = keep; apply(any);
  }
  function apply(on) {
    if (on === sus) return; sus = on;
    BASE.forEach(function (id) { var e = document.getElementById(id); if (e) e.style.visibility = on ? "hidden" : ""; });
    if (on) { if (!white) { white = document.createElement("div"); white.style.cssText = "position:fixed;inset:0;background:#fff;z-index:2147482000;pointer-events:none"; } document.body.appendChild(white); }
    else if (white && white.parentNode) white.parentNode.removeChild(white);
    var P = window.__yyPerf; if (P) { try { on ? P.suspend() : P.resume(); } catch (e) {} }
  }
  function track(n) { if (n && n.id && IDS[n.id] && tracked.indexOf(n) < 0) { tracked.push(n); styleObs.observe(n, { attributes: true, attributeFilter: ["style"] }); } }
  new MutationObserver(function (ms) { ms.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) track(m.addedNodes[i]); }); recompute(); }).observe(document.body, { childList: true });
  Object.keys(IDS).forEach(function (id) { track(document.getElementById(id)); }); recompute();
})();
