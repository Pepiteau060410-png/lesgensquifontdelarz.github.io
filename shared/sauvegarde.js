/* Sauvegarde portable : le navigateur garde les donnees par ADRESSE (hors ligne / en ligne = deux memoires differentes).
   Ce module exporte / importe toute la memoire du site (maison, coins, styliste, jeux...) sous forme de fichier ou de code. */
(function () {
  "use strict";
  if (window.__yySauvegarde) return;
  var TAG = "YYSAVE1:";
  function dump() { var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); o[k] = localStorage.getItem(k); } } catch (e) {} return o; }
  function toCode(o) { return TAG + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
  function fromCode(s) {
    s = String(s || "").trim(); if (s.indexOf(TAG) === 0) s = s.slice(TAG.length);
    try { return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { try { return JSON.parse(s); } catch (e2) { return null; } }
  }
  function apply(o) {
    if (!o || typeof o !== "object") return -1; var n = 0;
    Object.keys(o).forEach(function (k) { if (typeof o[k] === "string") { try { localStorage.setItem(k, o[k]); n++; } catch (e) {} } });
    return n;
  }
  var pos = window.__yySavePos || "left:10px;bottom:10px";
  var host = document.createElement("div"); host.style.cssText = "position:fixed;z-index:2147483645;" + pos;
  var sh = host.attachShadow({ mode: "open" });
  sh.innerHTML = "<style>*{box-sizing:border-box;font-family:'Courier New',monospace}button{cursor:pointer}" +
    "#o{width:34px;height:34px;border-radius:50%;border:3px solid #2b1d14;background:#ffd34d;font-size:16px;opacity:.55;padding:0}#o:hover{opacity:1}" +
    "#p{display:none;position:fixed;inset:0;background:rgba(10,6,20,.82);align-items:center;justify-content:center;padding:10px}#p.on{display:flex}" +
    "#b{width:min(520px,100%);max-height:100%;overflow:auto;background:#2b1d14;color:#ffe9b8;border:4px solid #ffd34d;box-shadow:6px 6px 0 #ff00c8;padding:14px}" +
    "h2{margin:0 0 6px;font-size:18px;text-align:center}p{font-size:13px;line-height:1.45;margin:6px 0}" +
    "textarea{width:100%;height:90px;background:#1a110b;color:#ffe9b8;border:2px solid #7a5a2a;font-size:11px}" +
    ".bt{background:#ffd34d;color:#2b1d14;border:3px solid #2b1d14;box-shadow:3px 3px 0 #ff00c8;padding:7px 10px;margin:4px 4px 0 0;font-size:13px}" +
    "#m{min-height:18px;color:#8dffb0;font-size:13px}</style>" +
    "<button id='o' title='Sauvegarde (exporter / importer ma progression)'>💾</button>" +
    "<div id='p'><div id='b'><h2>💾 Ma sauvegarde</h2>" +
    "<p>Ta progression (maison, jardin, Gertrudecoins, apparence…) est gardée <b>dans ce navigateur, pour cette adresse précise</b>. Le site en ligne et ta copie hors ligne ont donc chacun leur propre mémoire : exporte ici, importe là-bas.</p>" +
    "<button class='bt' id='dl'>⬇ Télécharger le fichier</button><button class='bt' id='cp'>📋 Copier le code</button>" +
    "<p>Importer : colle un code ci-dessous ou charge un fichier.</p><textarea id='ta' placeholder='Colle ici ton code de sauvegarde…'></textarea>" +
    "<button class='bt' id='ap'>✔ Appliquer le code</button><button class='bt' id='fl'>📂 Charger un fichier</button><input type='file' id='fi' accept='.json,.txt' style='display:none'>" +
    "<p id='m'></p><button class='bt' id='x'>Fermer</button></div></div>";
  function $(i) { return sh.getElementById(i); }
  function msg(t) { $("m").textContent = t; }
  $("o").onclick = function () { $("p").classList.add("on"); $("ta").value = ""; msg(""); };
  $("x").onclick = function () { $("p").classList.remove("on"); };
  $("dl").onclick = function () { var b = new Blob([toCode(dump())], { type: "text/plain" }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "sauvegarde-articleland.json"; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 500); msg("Fichier téléchargé."); };
  $("cp").onclick = function () { var c = toCode(dump()); $("ta").value = c; try { navigator.clipboard.writeText(c).then(function () { msg("Code copié !"); }, function () { $("ta").select(); msg("Copie le code affiché."); }); } catch (e) { $("ta").select(); msg("Copie le code affiché."); } };
  function doApply(txt) { var n = apply(fromCode(txt)); if (n < 0) { msg("Code invalide."); return; } msg(n + " élément(s) importé(s). Rechargement…"); setTimeout(function () { location.reload(); }, 900); }
  $("ap").onclick = function () { doApply($("ta").value); };
  $("fl").onclick = function () { $("fi").click(); };
  $("fi").onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { doApply(r.result); }; r.readAsText(f); };
  ["pointerdown", "keydown", "keyup", "touchstart", "wheel"].forEach(function (ev) { host.addEventListener(ev, function (e) { e.stopPropagation(); }); });
  host.style.display = "none"; (document.body || document.documentElement).appendChild(host);
  addEventListener("keydown", function (e) { if (e.key !== "p" && e.key !== "P") return; if (e.ctrlKey || e.metaKey || e.altKey) return; var t = e.target, tag = t && t.tagName ? t.tagName.toLowerCase() : ""; if (tag === "input" || tag === "textarea" || (t && t.isContentEditable)) return; if (sh.activeElement && /textarea|input/i.test(sh.activeElement.tagName)) return; if (host.style.display === "none") host.style.display = ""; else { sh.getElementById("p").classList.remove("on"); host.style.display = "none"; } }, true);
  window.__yySauvegarde = { show: function () { host.style.display = ""; }, hide: function () { sh.getElementById("p").classList.remove("on"); host.style.display = "none"; }, dump: dump, toCode: toCode, apply: apply };
})();
