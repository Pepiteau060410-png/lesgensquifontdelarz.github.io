/* =====================================================================
   ASSEMBLEE MONDIALE DES YOLEYOLE : horaires et etats
   - 10h00, 17h00 et 22h00, chaque assemblee dure 15 minutes
   - 10 minutes avant et 10 minutes apres : tous les personnages sont a la gare
   - pendant : tous les personnages sont a l'assemblee (pancartes dans leurs lieux)
   - window.__YYASM.force("before" | "during" | "after" | null) sert aux tests
     (menu debug : 159753 puis fleches haut/bas/haut/bas)
   ===================================================================== */
(function () {
  "use strict";
  var HOURS = [10, 17, 22];            /* ★ heures des assemblees */
  var DUR = 15, LEAD = 10, TAIL = 10;  /* ★ minutes : duree, avant, apres */
  var NAMES = { kaplou: "KaplouTch", dracula: "Dracula", ducks: "canards", dave: "Dave", dove: "Dove", sage: "Armalde" };
  var forced = null, lastKey = "", listeners = [];

  /* la tempete, au port, annule l'assemblee du jour */
  function storm() { try { return !!(window.YYMeteo && window.YYMeteo.tempete()); } catch (e) { return false; } }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; }
  function nextHour(m) {
    for (var i = 0; i < HOURS.length; i++) if (HOURS[i] * 60 > m) return HOURS[i];
    return HOURS[0];
  }
  function compute() {
    var m = nowMin(), i, s, r;
    if (forced) {
      var el = (Date.now() - forced.at) / 60000, tot = forced.state === "during" ? DUR : (forced.state === "before" ? LEAD : TAIL);
      r = { state: forced.state, hour: forced.hour, rem: Math.max(0, tot - el), forced: true };
      return storm() && r.state !== "none" ? { state: "storm", hour: r.hour, rem: r.rem, forced: true } : r;
    }
    for (i = 0; i < HOURS.length; i++) {
      s = HOURS[i] * 60;
      if (m >= s - LEAD && m < s) r = { state: "before", hour: HOURS[i], rem: s - m };
      else if (m >= s && m < s + DUR) r = { state: "during", hour: HOURS[i], rem: s + DUR - m };
      else if (m >= s + DUR && m < s + DUR + TAIL) r = { state: "after", hour: HOURS[i], rem: s + DUR + TAIL - m };
      if (r) break;
    }
    if (r) { if (storm()) r = { state: "storm", hour: r.hour, rem: r.rem }; return r; }
    var nh = nextHour(m), diff = nh * 60 - m; if (diff <= 0) diff += 1440;
    return { state: "none", hour: nh, rem: diff };
  }
  function tick() {
    var p = compute(), key = p.state + ":" + p.hour;
    if (key !== lastKey) { lastKey = key; listeners.slice().forEach(function (f) { try { f(p); } catch (e) {} }); }
  }
  setInterval(tick, 1000);

  function hlabel(h) { return h + "h00"; }
  function fmtRem(r) {
    if (r < 1) return Math.max(1, Math.ceil(r * 60)) + " s";
    if (r < 60) return Math.ceil(r) + " min";
    var h = Math.floor(r / 60), mm = Math.round(r - h * 60);
    return h + " h " + (mm < 10 ? "0" : "") + mm;
  }
  /* statut d'une assemblee donnee, pour la popup du temple */
  function statusOf(h) {
    var p = compute();
    if (p.hour === h && p.state === "storm") return "annulee";
    if (p.hour === h && p.state === "during") return "cours";
    if (p.hour === h && p.state === "after") return "finie";
    if (p.hour === h && p.state === "before") return "venir";
    var m = nowMin();
    if (forced) return h < p.hour ? "finie" : "venir";
    return m >= h * 60 + DUR ? "finie" : (m >= h * 60 ? "cours" : "venir");
  }
  /* texte des pancartes selon l'etat */
  function signText(key, p) {
    p = p || compute();
    var n = NAMES[key] || key, plural = key === "ducks";
    if (p.state === "storm") return "Assemblee mondiale des YoleYole annulee par la tempete : " + (plural ? "les canards sont" : n + " est") + " a la taverne d'Articleland";
    if (p.state === "during") return "Assemblee mondiale des YoleYole en cours, " + n + (plural ? " absents" : " absent");
    if (p.state === "before") return (plural ? "Les canards attendent" : n + " attend") + " a la gare : assemblee mondiale des YoleYole a " + hlabel(p.hour);
    if (p.state === "after") return "Assemblee mondiale des YoleYole terminee, " + (plural ? "les canards sont" : n + " est") + " a la gare";
    return "";
  }
  /* pancarte en bois, autonome (styles en ligne : marche dans n'importe quel shadow DOM) */
  function makeSign(text, o) {
    o = o || {};
    var d = document.createElement("div");
    d.className = "yy-asm-sign";
    d.style.cssText = (o.stat ? "position:relative;margin:16px auto 24px;max-width:min(86vw,360px);" : "position:absolute;max-width:min(78vw,230px);") +
      "box-sizing:border-box;padding:6px 10px;text-align:center;background:linear-gradient(#cf9a5c,#a9753f);border:3px solid #3a2414;" +
      "box-shadow:3px 3px 0 rgba(0,0,0,.45);color:#2b1d14;font:italic 700 clamp(10px,2.8vw,13px)/1.25 Georgia,'Times New Roman',serif;z-index:8;" + (o.css || "");
    var t = document.createElement("span"); d.appendChild(t);
    var post = document.createElement("i");
    post.style.cssText = "position:absolute;left:50%;top:100%;width:7px;height:16px;margin-left:-3.5px;box-sizing:border-box;" +
      "background:linear-gradient(90deg,#7a5430,#5a3c20);border:2px solid #3a2414;border-top:0;";
    d.appendChild(post);
    d._set = function (s) { t.textContent = s; };
    d._set(text || "");
    return d;
  }
  function byId(root, id) { return root.getElementById ? root.getElementById(id) : root.querySelector("#" + id); }

  var API = {
    HOURS: HOURS, DUR: DUR, LEAD: LEAD, TAIL: TAIL, NAMES: NAMES,
    imgs: {}, yoleSVG: "", duckSVG: "",
    phase: compute, hlabel: hlabel, tempete: storm, fmtRem: fmtRem, statusOf: statusOf, signText: signText, makeSign: makeSign,
    force: function (state) {
      forced = state && state !== "auto" ? { state: state, at: Date.now(), hour: nextHour(nowMin()) } : null;
      lastKey = ""; tick();
    },
    forcedState: function () { return forced ? forced.state : null; },
    onChange: function (f) { listeners.push(f); return function () { var i = listeners.indexOf(f); if (i >= 0) listeners.splice(i, 1); }; },
    /* --- boutique de Dave : Dave est absent (assemblee) ou a la gare --- */
    decorateDave: function (shopRoot, daveFloat, grid) {
      var p = compute(); if (p.state === "none") return;
      if (daveFloat) daveFloat.style.display = "none";
      var sign = makeSign(signText("dave", p), { stat: true });
      if (grid && grid.parentNode) grid.parentNode.insertBefore(sign, grid);
    },
    /* --- taverne : Dove (et ses visiteurs) sont absents --- */
    decorateTavern: function (tavRoot, tav) {
      var p = compute(); if (p.state === "none") return;
      ["dove", "kap", "drac"].forEach(function (id) { var e = byId(tavRoot, id); if (e) e.style.display = "none"; });
      tav.appendChild(makeSign(signText("dove", p), { css: "left:50%;bottom:32%;transform:translateX(-50%);z-index:9;" }));
    }
  };
  window.__YYASM = API;
})();
