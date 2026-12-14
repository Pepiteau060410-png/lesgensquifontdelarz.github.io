/* =====================================================================
   JUKEBOX : colle le lien d'une playlist YouTube et joue-la en arriere-plan (sur toute la page).
   window.YYJukebox.open()  : ouvre le panneau   |  .play(url) / .stop() / .isPlaying()
   Le lecteur est un lecteur YouTube cache ; la musique continue quand on ferme le panneau.
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYJukebox) return;
  var KEY = "yyJukebox", host = null, sh = null, player = null, apiState = 0, pending = null, tick = 0, wrap = null, badge = null, vol = 70, shuffle = false, last = "";
  try { var sv = JSON.parse(localStorage.getItem(KEY) || "{}"); if (sv.vol >= 0) vol = sv.vol; if (sv.url) last = sv.url; shuffle = !!sv.shuffle; } catch (e) {}
  function save(u) { try { localStorage.setItem(KEY, JSON.stringify({ url: u != null ? u : last, vol: vol, shuffle: shuffle })); } catch (e) {} }
  var API = { onOpen: null, onClose: null, onState: null };

  function parse(s) {
    s = String(s || "").trim(); if (!s) return null;
    var m = /[?&]list=([A-Za-z0-9_-]{10,})/.exec(s); if (m) { var v = /[?&]v=([A-Za-z0-9_-]{11})/.exec(s); return { list: m[1], video: v ? v[1] : null }; }
    if (/^(PL|UU|LL|FL|OL|RD)[A-Za-z0-9_-]{10,}$/.test(s)) return { list: s };
    var v2 = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/.exec(s); if (v2) return { video: v2[1] };
    return null;
  }
  function loadApi(cb) {
    if (window.YT && window.YT.Player) return cb();
    if (apiState === 0) {
      apiState = 1; var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { apiState = 2; try { prev && prev(); } catch (e) {} while (pending && pending.length) pending.shift()(); };
      var s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = function () { apiState = 0; status("Impossible de charger YouTube (connexion requise)."); }; document.head.appendChild(s);
    }
    (pending = pending || []).push(cb);
  }
  function ensureWrap() {
    if (wrap) return wrap; wrap = document.createElement("div"); wrap.id = "yyJukePlayer";
    wrap.style.cssText = "position:fixed;left:-480px;top:0;width:240px;height:240px;opacity:.02;pointer-events:none;overflow:hidden;z-index:-1"; wrap.innerHTML = "<div id='yyJukeFrame'></div>";
    (document.body || document.documentElement).appendChild(wrap); return wrap;
  }
  function stateChanged(on) { try { API.onState && API.onState(!!on); } catch (e) {} if (badge) badge.style.display = on ? "" : "none"; }
  function title() { try { var d = player && player.getVideoData && player.getVideoData(); return d && d.title ? d.title : ""; } catch (e) { return ""; } }
  function status(t) { if (sh) { var e = sh.getElementById("st"); if (e) e.textContent = t; } }
  function ui() {
    if (!sh) return; var ps = -1; try { ps = player && player.getPlayerState ? player.getPlayerState() : -1; } catch (e) {}
    var t = title(), idx = ""; try { var pl = player.getPlaylist && player.getPlaylist(); if (pl && pl.length) idx = " (" + (player.getPlaylistIndex() + 1) + "/" + pl.length + ")"; } catch (e) {}
    sh.getElementById("np").textContent = player ? (ps === 1 ? "▶︎ " : ps === 2 ? "⏸ " : ps === 3 ? "… " : "") + (t || "Chargement…") + idx : "Aucune musique.";
    sh.getElementById("pp").textContent = ps === 1 ? "⏸" : "▶︎";
  }
  function play(url) {
    var p = parse(url); if (!p) { status("Lien non reconnu : colle un lien de playlist YouTube (avec « list= »)."); return false; }
    last = url; save(url); status("Chargement de la playlist…"); ensureWrap();
    loadApi(function () {
      try { if (player && player.destroy) player.destroy(); } catch (e) {} player = null;
      wrap.innerHTML = "<div id='yyJukeFrame'></div>";
      var vars = { autoplay: 1, controls: 0, playsinline: 1, rel: 0, modestbranding: 1 }; if (/^https?:/.test(location.protocol)) vars.origin = location.origin;
      var cfg = { height: "240", width: "240", playerVars: vars, events: {
        onReady: function (e) { try { e.target.setVolume(vol); if (p.list) { e.target.setLoop(true); if (shuffle) e.target.setShuffle(true); } e.target.playVideo(); } catch (x) {} status("Lecture en arrière-plan. Tu peux fermer ce panneau."); },
        onStateChange: function (e) { var on = e.data === 1 || e.data === 3; stateChanged(on || e.data === 2); ui(); if (e.data === 0 && !p.list) { try { e.target.playVideo(); } catch (x) {} } },
        onError: function (e) { var c = e.data; status(c === 101 || c === 150 ? "Cette vidéo n'autorise pas la lecture ici : passage à la suivante." : c === 100 ? "Vidéo introuvable : passage à la suivante." : "Erreur de lecture (" + c + ")."); try { if (p.list) player.nextVideo(); } catch (x) {} }
      } };
      if (p.list) { vars.listType = "playlist"; vars.list = p.list; if (p.video) cfg.videoId = p.video; } else cfg.videoId = p.video;
      try { player = new YT.Player("yyJukeFrame", cfg); } catch (e) { status("Lecteur YouTube indisponible."); }
      stateChanged(true); ui();
    });
    return true;
  }
  function stop() { try { if (player && player.destroy) player.destroy(); } catch (e) {} player = null; if (wrap) wrap.innerHTML = "<div id='yyJukeFrame'></div>"; stateChanged(false); ui(); status("Musique arrêtée."); }
  function cmd(c) {
    if (!player) { if (c === "pp" && last) play(last); return; }
    try {
      if (c === "pp") { var ps = player.getPlayerState(); if (ps === 1 || ps === 3) player.pauseVideo(); else player.playVideo(); }
      else if (c === "next") player.nextVideo(); else if (c === "prev") player.previousVideo();
      else if (c === "shuf") { shuffle = !shuffle; save(); player.setShuffle(shuffle); status(shuffle ? "Lecture aléatoire activée." : "Lecture aléatoire désactivée."); }
    } catch (e) {} setTimeout(ui, 250);
  }
  var CSS = ":host{all:initial}*{box-sizing:border-box}#bg{position:fixed;inset:0;z-index:2147483647;background:rgba(20,14,10,.72);display:none;align-items:center;justify-content:center;padding:12px;font-family:'Courier New',Courier,monospace;color:#2b1d14}#bg.on{display:flex}" +
    "#bx{width:min(480px,100%);max-height:100%;overflow:auto;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111;padding:16px}h2{margin:0 0 6px;text-align:center;font-size:20px;letter-spacing:.1em;text-transform:uppercase}p{margin:6px 0;font-size:13px;line-height:1.45}" +
    "input[type=text]{width:100%;padding:9px;font:inherit;font-size:14px;border:3px solid #111;background:#fffaf0;color:#2b1d14}.row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;align-items:center}" +
    "button{font:700 13px/1.2 'Courier New',Courier,monospace;letter-spacing:1px;text-transform:uppercase;background:#f4efe3;color:#2b1d14;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111;padding:9px 12px;cursor:pointer}button:hover{background:#fffaf0}button:active{transform:translate(3px,3px);box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,1px 1px 0 #111}button.go{background:#ffd84a}" +
    "#np{min-height:38px;padding:8px;background:#2b1d14;color:#ffe9b8;border:3px solid #111;font-size:13px;word-break:break-word}#st{min-height:18px;color:#1a6a3a;font-weight:700;font-size:13px}input[type=range]{flex:1;min-width:120px;accent-color:#d8382c}" +
    "#badge{position:fixed;right:10px;bottom:10px;display:none;z-index:2147483646;width:40px;height:40px;padding:0;font-size:18px;border-radius:50%}";
  function build() {
    if (host) return; host = document.createElement("div"); host.id = "yyJukeHost"; sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + CSS + "</style><button id='badge' title='Jukebox : musique en cours'>🎵</button><div id='bg'><div id='bx'><h2>🎵 Jukebox</h2>" +
      "<p>Colle le lien d'une <b>playlist YouTube</b> (celui qui contient « list= ») : elle se joue en arrière-plan pendant que tu explores le site.</p>" +
      "<input type='text' id='in' placeholder='https://www.youtube.com/playlist?list=…' autocomplete='off'>" +
      "<div class='row'><button class='go' id='go'>▶︎ Lancer</button><button id='pa'>📋 Coller</button><button id='sp'>⏹ Arrêter</button></div>" +
      "<div id='np'>Aucune musique.</div><div class='row'><button id='prev'>⏮︎</button><button id='pp'>▶︎</button><button id='next'>⏭︎</button><button id='shuf'>🔀</button></div>" +
      "<div class='row'><span>🔊</span><input type='range' id='vo' min='0' max='100'></div><p id='st'></p><div class='row'><button id='x'>Fermer</button></div></div></div>";
    var $ = function (i) { return sh.getElementById(i); };
    $("in").value = last; $("vo").value = vol;
    $("go").onclick = function () { play($("in").value); };
    $("pa").onclick = function () { try { navigator.clipboard.readText().then(function (t) { $("in").value = t; play(t); }, function () { status("Colle le lien avec Ctrl+V dans le champ."); }); } catch (e) { status("Colle le lien avec Ctrl+V dans le champ."); } };
    $("sp").onclick = stop; $("x").onclick = close;
    $("pp").onclick = function () { cmd("pp"); }; $("next").onclick = function () { cmd("next"); }; $("prev").onclick = function () { cmd("prev"); }; $("shuf").onclick = function () { cmd("shuf"); };
    $("vo").oninput = function () { vol = +this.value; save(); try { player && player.setVolume(vol); } catch (e) {} };
    $("badge").onclick = open; $("bg").addEventListener("pointerdown", function (e) { if (e.target === $("bg")) close(); });
    $("in").addEventListener("keydown", function (e) { if (e.key === "Enter") play($("in").value); });
    badge = $("badge");
    ["keydown", "keyup", "keypress", "pointerdown", "wheel", "touchstart"].forEach(function (ev) { host.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    host.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    (document.body || document.documentElement).appendChild(host);
  }
  function open() { build(); sh.getElementById("bg").classList.add("on"); window.__yyJukeOpen = true; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} try { API.onOpen && API.onOpen(); } catch (e) {} ui(); clearInterval(tick); tick = setInterval(ui, 1000); setTimeout(function () { var i = sh.getElementById("in"); i && i.focus(); }, 50); }
  function close() { if (!sh) return; sh.getElementById("bg").classList.remove("on"); window.__yyJukeOpen = false; clearInterval(tick); try { API.onClose && API.onClose(); } catch (e) {} }
  API.open = open; API.close = close; API.play = play; API.stop = stop; API.isPlaying = function () { try { return !!player && player.getPlayerState() === 1; } catch (e) { return false; } };
  window.YYJukebox = API; build();
})();
