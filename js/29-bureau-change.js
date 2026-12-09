/* =====================================================================
   BUREAU DE CHANGE (1ere boutique du Grand Marche) : cookies -> Gertrudecoins
   1000 cookies = 50 yole (20 cookies = 1 yole) ; 100 yole = 1 Gertrudecoin (reste conserve)
   Solde enregistre dans localStorage["yyGertrudeCoin"] = {gc, yole}
   API : window.__yyGC.get() / window.__yyGC.open()
   ===================================================================== */
(function () {
  "use strict";
  var KEY = "yyGertrudeCoin", RKEY = "yyGertrudeRest", COOKIES_PER_YOLE = 20, YOLE_PER_GC = 100, host = null, sh = null;
  function readRest() { try { var r = parseInt(localStorage.getItem(RKEY), 10); return r > 0 && r < COOKIES_PER_YOLE ? r : 0; } catch (e) { return 0; } }
  function writeRest(r) { try { localStorage.setItem(RKEY, String(r)); } catch (e) {} }
  function read() {
    var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    var gc = o && isFinite(o.gc) && o.gc > 0 ? Math.floor(o.gc) : 0, y = o && isFinite(o.yole) && o.yole > 0 ? Math.floor(o.yole) : 0;
    return { gc: gc, yole: y };
  }
  function write(w) { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {} }
  function cookies() {
    var c = window.__yyCookie;
    if (c && c.getCookies) return Math.floor(c.getCookies());
    var o = null; try { o = JSON.parse(localStorage.getItem("yyCookie")); } catch (e) {}
    return o && isFinite(o.cookies) && o.cookies > 0 ? Math.floor(o.cookies) : 0;
  }
  function spend(n) {
    var c = window.__yyCookie;
    if (c && c.spendCookies) return c.spendCookies(n);
    var o = null; try { o = JSON.parse(localStorage.getItem("yyCookie")); } catch (e) {}
    if (!o || !(o.cookies >= n)) return false;
    o.cookies -= n; try { localStorage.setItem("yyCookie", JSON.stringify(o)); } catch (e) { return false; }
    return true;
  }
  function nf(n) { return Math.floor(n).toLocaleString("fr-FR"); }
  function exchange(n) {
    n = Math.floor(n);
    if (!(n > 0)) return "Entre un nombre de cookies valide.";
    if (n > cookies()) return "Tu n'as pas assez de cookies.";
    if (!spend(n)) return "Echange impossible.";
    var w = read(), credit = readRest() + n, gainY = Math.floor(credit / COOKIES_PER_YOLE), total = w.yole + gainY, g = Math.floor(total / YOLE_PER_GC);
    writeRest(credit - gainY * COOKIES_PER_YOLE); w.gc += g; w.yole = total - g * YOLE_PER_GC; write(w);
    return nf(n) + " cookie(s) echange(s) : +" + nf(gainY) + " yole" + (g ? ", +" + nf(g) + " Gertrudecoin(s)" : "") + ".";
  }
  var CSS = ":host{all:initial}*{box-sizing:border-box}#bg{position:fixed;inset:0;z-index:2147483647;background:rgba(10,6,20,.8);display:flex;align-items:center;justify-content:center;font-family:'Courier New',monospace;padding:12px}" +
    "#bx{width:min(420px,100%);background:#2b1d14;color:#ffe9b8;border:4px solid #ffd34d;box-shadow:6px 6px 0 #ff00c8;padding:16px;max-height:100%;overflow:auto}" +
    "h2{margin:0 0 4px;font-size:20px;text-align:center}p{margin:6px 0;font-size:14px;line-height:1.4}.rate{text-align:center;color:#ffd34d}" +
    ".bal{display:flex;justify-content:space-around;margin:10px 0;padding:8px;background:#1a110b;border:2px solid #7a5a2a;text-align:center}.bal b{display:block;font-size:20px;color:#fff}" +
    ".row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}button,input{font:inherit;font-size:16px}button{background:#ffd34d;color:#2b1d14;border:3px solid #2b1d14;box-shadow:3px 3px 0 #ff00c8;padding:8px 10px;cursor:pointer;flex:1}" +
    "button:active{transform:translate(3px,3px);box-shadow:none}button:disabled{opacity:.4}input{flex:2;min-width:0;padding:8px;border:3px solid #7a5a2a;background:#fff8e4;color:#2b1d14}#msg{min-height:20px;text-align:center;color:#8dffb0}#x{background:#ff6b6b}";
  function render() {
    var w = read(), ck = cookies();
    sh.getElementById("ck").textContent = nf(ck); sh.getElementById("gc").textContent = nf(w.gc); sh.getElementById("yo").textContent = w.yole;
    [].forEach.call(sh.querySelectorAll("[data-n]"), function (b) { var n = b.getAttribute("data-n"); b.disabled = (n === "max" ? ck < 1 : ck < +n); });
  }
  function msg(m) { sh.getElementById("msg").textContent = m; render(); }
  function open() {
    if (host) return;
    host = document.createElement("div"); host.id = "change-host"; document.body.appendChild(host);
    sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + CSS + "</style><div id='bg'><div id='bx'><h2>Bureau de change</h2><p class='rate'>1 000 cookies = 50 yole<br>100 yole = 1 Gertrudecoin<br>(2 000 cookies = 1 Gertrudecoin)</p>" +
      "<div class='bal'><div>Cookies<b id='ck'>0</b></div><div>Gertrudecoins<b id='gc'>0</b></div><div>Yole en reserve<b id='yo'>0</b></div></div>" +
      "<div class='row'><button data-n='100'>100</button><button data-n='1000'>1 000</button><button data-n='10000'>10 000</button><button data-n='100000'>100 000</button><button data-n='max'>Tout</button></div>" +
      "<div class='row'><input id='in' type='number' min='1' step='1' placeholder='Nombre de cookies'><button id='go'>Echanger</button></div><p id='msg'></p><div class='row'><button id='x'>Fermer</button></div></div></div>";
    [].forEach.call(sh.querySelectorAll("[data-n]"), function (b) { b.onclick = function () { var n = b.getAttribute("data-n"); msg(exchange(n === "max" ? cookies() : +n)); }; });
    sh.getElementById("go").onclick = function () { msg(exchange(+sh.getElementById("in").value)); sh.getElementById("in").value = ""; };
    sh.getElementById("x").onclick = close;
    sh.getElementById("bg").addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    render();
  }
  function close() { if (host) { host.remove(); host = null; sh = null; } }
  window.__yyGC = { get: read, open: open, close: close };
  var shops = window.__marcheShops = window.__marcheShops || [];
  shops[0] = { name: "Bureau de change", note: "cookies \u2192 Gertrudecoins", onClick: function () { open(); } };
})();
