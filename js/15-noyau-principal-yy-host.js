(function () {
  "use strict";
  var host = document.getElementById("yy-host");
  if (host.parentNode !== document.body) document.body.appendChild(host);
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  root.innerHTML = `
  <style>
    :host, .yy-wrap, .yy-wrap * { box-sizing: border-box; }
    .yy-wrap {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      background: #ffffff; z-index: 2147483000;
      overflow-y: auto; overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      font-family: Georgia, 'Times New Roman', serif;
    }
    .yy-content { position: relative; width: 100%; }
    .yy-wrap.yy-night-home { overflow-y: hidden; }
    canvas { position: fixed; top: 0; left: 0; width: 100%; height: 100%; display: block; pointer-events: none; }
    .yy-hit { position: absolute; left: 50%; transform: translateX(-50%) scale(1); background: transparent; cursor: pointer; pointer-events: none;
      transition: transform .85s cubic-bezier(.6,0,.4,1), background-color .15s ease; }
    .yy-hit.yy-active { pointer-events: auto; }
    .yy-hit.yy-zoom { background: #fff; transform: translateX(-50%) scale(60); }
    /* perf : animations figees sur les ecrans caches */
    .yy-gare:not(.yy-show) *, .yy-ocean:not(.yy-show) *, .yy-ocean-intro:not(.yy-show) *, .yy-nid:not(.yy-show) * { animation-play-state: paused !important; }
    .yy-blank { position: fixed; inset: 0; background: #fff; z-index: 6; opacity: 0; pointer-events: none; transition: opacity .3s ease;
      overflow-y: auto; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; }
    .yy-blank.yy-show { opacity: 1; pointer-events: auto; }
    .yy-info { max-width: 660px; width: 88%; margin: 8vh auto 12vh;
      font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif;
      font-size: clamp(1rem, 2.4vw, 1.2rem); line-height: 1.95; letter-spacing: .015em; color: #2a2118;
      white-space: pre-line; font-weight: 400; }
    .yy-info.yy-typing::after { content: "\\258C"; margin-left: 2px; animation: yy-blink 1s steps(2) infinite; }
    @keyframes yy-blink { 50% { opacity: 0; } }

    /* ---------- Page Gare de Gertrude ---------- */
    .yy-gare { position: fixed; inset: 0; background: #fff; z-index: 7; opacity: 0; pointer-events: none; transition: opacity .4s ease;
      overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch; }
    .yy-gare { overscroll-behavior-y: none; }
    .yy-gare.yy-show { opacity: 1; pointer-events: auto; }
    /* ---- Gare : ciel pixel art, nuages, quai et carrelage ---- */
    .yy-gare { background: #f6f1e1; }
    .yy-gare-title-slot { background: linear-gradient(to bottom, #ffffff 0 25%, #fefefd 25% 50%, #fdfcf9 50% 75%, #fbf9f3 75% 100%); }
    .yy-bfly { position: absolute; width: 30px; pointer-events: none; z-index: 2; animation: yy-fly1 26s ease-in-out infinite alternate; }
    .yy-bfly.f2 { animation-name: yy-fly2; }
    .yy-bfly svg { width: 100%; height: auto; display: block; animation: yy-flap .35s steps(1, end) infinite; }
    @keyframes yy-flap { 0% { transform: scaleX(1); } 50% { transform: scaleX(.35); } 100% { transform: scaleX(1); } }
    @keyframes yy-fly1 { 0% { left: 8%; top: 62%; } 20% { left: 28%; top: 40%; } 40% { left: 46%; top: 58%; } 60% { left: 64%; top: 30%; } 80% { left: 82%; top: 50%; } 100% { left: 92%; top: 24%; } }
    @keyframes yy-fly2 { 0% { left: 90%; top: 70%; } 25% { left: 70%; top: 48%; } 50% { left: 50%; top: 72%; } 75% { left: 30%; top: 36%; } 100% { left: 6%; top: 56%; } }
    .yy-band { position: absolute; left: 0; right: 0; top: 0; height: 16px; z-index: 2; pointer-events: none; background: linear-gradient(to bottom, #ffd84a 0 10px, #2b1d14 10px 16px); }
    .yy-coin { position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); margin-bottom: 2px; background: #fff; border: 3px solid #2b1d14; padding: 1px 8px; font: bold 12px 'Courier New', monospace; color: #2b1d14; box-shadow: 3px 3px 0 rgba(0,0,0,.25); white-space: nowrap; opacity: 0; pointer-events: none; }
    .yy-coin.on { opacity: 1; }
    .yy-duck { position: absolute; left: -60px; top: 9px; width: clamp(34px, 9vw, 48px); transform: translateY(-100%); z-index: 6; pointer-events: auto; cursor: pointer; animation: yy-duckwalk 36s linear infinite; }
    .yy-duck-f { animation: yy-duckflip 36s linear infinite; }
    .yy-duck-f svg { width: 100%; height: auto; display: block; animation: yy-waddle .45s steps(1, end) infinite; }
    @keyframes yy-duckwalk { 0% { left: -60px; } 49% { left: 100%; } 50% { left: 100%; } 99% { left: -60px; } 100% { left: -60px; } }
    @media (max-width: 640px) { .yy-duck { width: clamp(46px, 13vw, 58px); } }
    @keyframes yy-duckflip { 0%, 49.9% { transform: scaleX(1); } 50%, 100% { transform: scaleX(-1); } }
    @keyframes yy-waddle { 0% { transform: translateY(0); } 50% { transform: translateY(-2px); } 100% { transform: translateY(0); } } }
        .yy-sky { position: absolute; left: 0; right: 0; pointer-events: none; image-rendering: pixelated; animation: yy-twk 3s ease-in-out infinite; }
    .yy-gare-dark .yy-sky { top: 35%; bottom: 0; -webkit-mask-image: linear-gradient(to bottom, transparent, #000 45%); mask-image: linear-gradient(to bottom, transparent, #000 45%); }
    .yy-club-zone .yy-sky { top: 0; height: 58%; }
    .yy-sky.k1 { background: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27400%27%20height%3D%27400%27%20shape-rendering%3D%27crispEdges%27%3E%3Crect%20x%3D%27155%27%20y%3D%27281%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%27155%27%20y%3D%27278%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27152%27%20y%3D%27281%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%2744%27%20y%3D%27170%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%27176%27%20y%3D%27227%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%27170%27%20y%3D%27260%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%27170%27%20y%3D%27257%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27167%27%20y%3D%27260%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%2762%27%20y%3D%27203%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%2F%3E%3Crect%20x%3D%27131%27%20y%3D%2774%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%27287%27%20y%3D%27155%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%27287%27%20y%3D%27152%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27284%27%20y%3D%27155%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27257%27%20y%3D%27191%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%27317%27%20y%3D%27332%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%2F%3E%3Crect%20x%3D%2756%27%20y%3D%27338%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%2756%27%20y%3D%27335%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%2753%27%20y%3D%27338%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27239%27%20y%3D%27170%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%2F%3E%3C%2Fsvg%3E") 70px 40px / 400px 400px repeat; animation-duration: 3s; animation-delay: 0s; }
    .yy-sky.k2 { background: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27400%27%20height%3D%27400%27%20shape-rendering%3D%27crispEdges%27%3E%3Crect%20x%3D%27119%27%20y%3D%27281%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%2F%3E%3Crect%20x%3D%27119%27%20y%3D%27278%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23ffffff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27116%27%20y%3D%27281%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27146%27%20y%3D%27302%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%27335%27%20y%3D%2741%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%27149%27%20y%3D%27296%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%27149%27%20y%3D%27293%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27146%27%20y%3D%27296%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27182%27%20y%3D%27104%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%2F%3E%3Crect%20x%3D%2747%27%20y%3D%27149%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%27347%27%20y%3D%27176%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%27347%27%20y%3D%27173%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23fff3c4%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27344%27%20y%3D%27176%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27119%27%20y%3D%27383%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%27323%27%20y%3D%27374%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%2759%27%20y%3D%27197%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%2759%27%20y%3D%27194%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23fff3c4%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%2756%27%20y%3D%27197%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%2777%27%20y%3D%27263%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3C%2Fsvg%3E") 140px 80px / 400px 400px repeat; animation-duration: 4.3s; animation-delay: -1.4s; }
    .yy-sky.k3 { background: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27400%27%20height%3D%27400%27%20shape-rendering%3D%27crispEdges%27%3E%3Crect%20x%3D%27356%27%20y%3D%27173%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%27356%27%20y%3D%27170%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23fff3c4%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27353%27%20y%3D%27173%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%2765%27%20y%3D%27101%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%27299%27%20y%3D%27362%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%2798%27%20y%3D%27383%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%2F%3E%3Crect%20x%3D%2798%27%20y%3D%27380%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23ffffff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%2795%27%20y%3D%27383%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27107%27%20y%3D%27176%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%2726%27%20y%3D%2741%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%2F%3E%3Crect%20x%3D%2789%27%20y%3D%27104%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%2789%27%20y%3D%27101%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23fff3c4%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%2786%27%20y%3D%27104%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27233%27%20y%3D%27146%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3Crect%20x%3D%27320%27%20y%3D%27326%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffffff%27%2F%3E%3Crect%20x%3D%27197%27%20y%3D%2774%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%2F%3E%3Crect%20x%3D%27197%27%20y%3D%2771%27%20width%3D%273%27%20height%3D%279%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27194%27%20y%3D%2774%27%20width%3D%279%27%20height%3D%273%27%20fill%3D%27%23dfe6ff%27%20opacity%3D%27.55%27%2F%3E%3Crect%20x%3D%27161%27%20y%3D%27173%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23fff3c4%27%2F%3E%3C%2Fsvg%3E") 210px 120px / 400px 400px repeat; animation-duration: 2.4s; animation-delay: -0.8s; }
    @keyframes yy-twk { 0%, 100% { opacity: 1; } 50% { opacity: .15; } }
    .yy-board-zone::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 150px; pointer-events: none; background: linear-gradient(to bottom, rgba(246,241,225,0), #f6f1e1); }
    .yy-board-zone { background-color: #f6f1e1;
      background-image: linear-gradient(45deg, #ece4cb 25%, transparent 25%, transparent 75%, #ece4cb 75%), linear-gradient(45deg, #ece4cb 25%, transparent 25%, transparent 75%, #ece4cb 75%);
      background-size: 16px 16px; background-position: 0 0, 8px 8px; }
    .yy-board-btn { box-shadow: 4px 4px 0 rgba(43,29,20,.35); }
    .yy-gare-inner { position: relative; width: 100%; }
    .yy-gare-title-slot { position: relative; width: 100%; height: 100vh; flex: none; }
    .yy-gare-title-slot canvas { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: block; pointer-events: none; }

    /* Zone assombrie sous le tableau */
    .yy-gare-dark { position: relative; width: 100%; height: 200vh; pointer-events: none;
      background: linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,.85) 65%, #000 100%); }

    /* Dracula's Club tout en bas */
    .yy-club-zone { position: relative; width: 100%; min-height: 100vh; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 40px; padding: 80px 20px 120px; background: #000; }
    .yy-club-wrap { position: relative; flex: 0 1 auto; }
    .yy-club-neon {
      position: absolute; left: 50%; top: 23.5%; transform: translate(-50%, -50%); z-index: 3; pointer-events: none; white-space: nowrap;
      font-family: 'Courier New', Courier, monospace; font-weight: bold;
      font-size: clamp(.78rem, 3.3vw, 1.7rem); letter-spacing: 2px; text-align: center;
      color: #ff5fd0; background: #14091c; border: 3px solid #ff5fd0; border-radius: 4px; padding: 6px 12px;
      box-shadow: 0 0 10px #ff29c4, inset 0 0 10px rgba(255,41,196,.45), 4px 4px 0 rgba(0,0,0,.6);
      text-shadow: 0 0 6px #ff5fd0, 0 0 14px #ff29c4, 0 0 28px #ff29c4;
      animation: yy-neon 1.8s ease-in-out infinite alternate;
    }
    @keyframes yy-neon {
      0% { text-shadow: 0 0 6px #ff5fd0, 0 0 14px #ff29c4, 0 0 28px #ff29c4, 0 0 48px #ff29c4, 0 0 80px #d100a0; }
      100% { text-shadow: 0 0 10px #ffb0e8, 0 0 22px #ff5fd0, 0 0 44px #ff29c4, 0 0 80px #ff29c4, 0 0 120px #d100a0; }
    }
    .yy-club-door {
      width: min(300px, 74vw);
      cursor: pointer;
      position: relative;
      image-rendering: pixelated;
      filter: drop-shadow(0 12px 18px rgba(0,0,0,.65));
      transition: transform .15s ease, filter .15s ease;
    }
    .yy-club-door svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; }
    .yy-club-door:hover { transform: scale(1.03); filter: drop-shadow(0 12px 18px rgba(0,0,0,.65)) drop-shadow(0 0 26px rgba(255,95,208,.5)); }
    .yy-club-door:active { transform: scale(.97); }

    /* ---------- Dracula's Club (page noire) ---------- */
    .yy-dclub { position: fixed; inset: 0; background: #000; z-index: 9; opacity: 0; pointer-events: none;
      transition: opacity .6s ease; display: flex; align-items: center; justify-content: center; }
    .yy-dclub.yy-show { opacity: 1; pointer-events: auto; }
    .yy-dclub-back {
      position: absolute; bottom: 6vh; left: 50%; transform: translateX(-50%);
      font-family: Georgia, 'Times New Roman', serif;
      font-weight: 400; font-size: 15px; letter-spacing: 2px;
      color: #ff5fd0; background: rgba(0,0,0,.4);
      border: 2px solid #ff5fd0;
      padding: 14px 30px; cursor: pointer;
      transition: background .15s ease, color .15s ease;
    }
    .yy-dclub-back:hover { background: #ff5fd0; color: #000; }


    /* ---------- Dracula's Club : ambiance (neon, projecteurs, boule a facettes, chauves-souris, piste) ---------- */
    .yy-dclub { overflow: hidden; background: radial-gradient(ellipse at 50% 0%, #1a0626 0%, #08020d 55%, #000 100%); }
    .yy-dc-fx { position: absolute; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
    .yy-dc-floor { position: absolute; left: -10%; right: -10%; bottom: 0; height: 34%;
      background:
        linear-gradient(90deg, rgba(255,95,208,.55) 2px, transparent 2px) 0 0 / 56px 56px,
        linear-gradient(0deg, rgba(95,200,255,.45) 2px, transparent 2px) 0 0 / 56px 56px,
        linear-gradient(to top, rgba(255,41,196,.30), rgba(0,0,0,0) 85%);
      transform: perspective(380px) rotateX(58deg); transform-origin: 50% 100%;
      -webkit-mask-image: linear-gradient(to top, #000 25%, transparent 100%); mask-image: linear-gradient(to top, #000 25%, transparent 100%);
      animation: yy-dc-floor 4s linear infinite; }
    @keyframes yy-dc-floor { 0% { background-position: 0 0, 0 0, 0 0; filter: hue-rotate(0deg); } 100% { background-position: 0 56px, 0 56px, 0 0; filter: hue-rotate(360deg); } }
    .yy-dc-beam { position: absolute; top: -6%; width: 34vmin; height: 120vmin; left: 50%; margin-left: -17vmin; transform-origin: 50% 0;
      background: linear-gradient(to bottom, rgba(255,255,255,.28), rgba(255,255,255,0) 85%);
      clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%); mix-blend-mode: screen; opacity: .55; }
    .yy-dc-beam.b1 { background: linear-gradient(to bottom, rgba(255,60,200,.55), rgba(255,60,200,0) 85%); animation: yy-dc-sweep1 7s ease-in-out infinite alternate; }
    .yy-dc-beam.b2 { background: linear-gradient(to bottom, rgba(70,200,255,.5), rgba(70,200,255,0) 85%); animation: yy-dc-sweep2 9s ease-in-out infinite alternate; }
    .yy-dc-beam.b3 { background: linear-gradient(to bottom, rgba(255,230,120,.4), rgba(255,230,120,0) 85%); animation: yy-dc-sweep1 11s ease-in-out infinite alternate-reverse; }
    @keyframes yy-dc-sweep1 { from { transform: rotate(-38deg); } to { transform: rotate(38deg); } }
    @keyframes yy-dc-sweep2 { from { transform: rotate(40deg); } to { transform: rotate(-32deg); } }
    .yy-dc-ball { position: absolute; top: 0; left: 50%; width: clamp(54px, 12vmin, 96px); transform: translateX(-50%); }
    .yy-dc-ball::before { content: ""; display: block; width: 2px; height: clamp(26px, 8vh, 70px); background: #8a7f99; margin: 0 auto; }
    .yy-dc-ball i { display: block; width: 100%; aspect-ratio: 1; border-radius: 50%;
      background: repeating-linear-gradient(0deg, rgba(0,0,0,.35) 0 2px, transparent 2px 9px), repeating-linear-gradient(90deg, rgba(0,0,0,.35) 0 2px, transparent 2px 9px),
        radial-gradient(circle at 35% 30%, #fff 0, #cfd6e6 25%, #7b84a0 60%, #2c3045 100%);
      box-shadow: 0 0 24px 6px rgba(255,255,255,.35), 0 0 60px 18px rgba(255,95,208,.35); animation: yy-dc-spin 6s linear infinite; background-size: 18px 18px, 18px 18px, 100% 100%; }
    @keyframes yy-dc-spin { to { background-position: 18px 0, 0 0, 0 0; } }
    .yy-dc-bat { position: absolute; left: -60px; width: clamp(22px, 4.5vmin, 38px); color: #1b0b26; filter: drop-shadow(0 0 6px #ff5fd0); animation: yy-dc-fly 14s linear infinite; }
    .yy-dc-bat svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; animation: yy-dc-flap .3s steps(1, end) infinite; }
    .yy-dc-bat.a1 { top: 22%; } .yy-dc-bat.a2 { top: 40%; animation-duration: 19s; animation-delay: -6s; } .yy-dc-bat.a3 { top: 14%; animation-duration: 11s; animation-delay: -3s; } .yy-dc-bat.a4 { top: 52%; animation-duration: 23s; animation-delay: -12s; }
    @keyframes yy-dc-fly { 0% { left: -60px; transform: translateY(0); } 25% { transform: translateY(26px); } 50% { transform: translateY(-14px); } 75% { transform: translateY(20px); } 100% { left: calc(100% + 60px); transform: translateY(0); } }
    @keyframes yy-dc-flap { 0% { transform: scaleY(1); } 50% { transform: scaleY(.45); } 100% { transform: scaleY(1); } }
    .yy-dc-title { position: absolute; left: 50%; top: clamp(96px, 20vh, 190px); transform: translateX(-50%); white-space: nowrap; z-index: 2;
      font-family: 'Courier New', Courier, monospace; font-weight: bold; font-size: clamp(.9rem, 4.4vw, 2rem); letter-spacing: 3px;
      color: #ff5fd0; background: #14091c; border: 3px solid #ff5fd0; border-radius: 4px; padding: 6px 14px;
      box-shadow: 0 0 12px #ff29c4, inset 0 0 12px rgba(255,41,196,.45); text-shadow: 0 0 6px #ff5fd0, 0 0 16px #ff29c4, 0 0 30px #ff29c4;
      animation: yy-neon 1.8s ease-in-out infinite alternate, yy-dc-flick 7s steps(1, end) infinite; }
    @keyframes yy-dc-flick { 0%, 91%, 95%, 100% { opacity: 1; } 92%, 94% { opacity: .35; } 93% { opacity: .8; } }
    .yy-dc-vig { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.75) 100%); }
    .yy-dclub-back { z-index: 40; max-width: 92vw; text-align: center; font-size: clamp(12px, 3.4vw, 15px); padding: 12px clamp(14px, 4vw, 30px); }
    @media (prefers-reduced-motion: reduce) { .yy-dc-fx *, .yy-dc-title { animation: none !important; } }

    /* ---------- Dracula's Club : jeux (DJ + bar) ---------- */
    .yy-dc-games { position: absolute; left: 50%; bottom: calc(6vh + 72px); transform: translateX(-50%); z-index: 40; display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; width: 94vw; }
    .yy-dc-gbtn { font-family: Georgia, 'Times New Roman', serif; font-size: clamp(12px, 3.4vw, 15px); letter-spacing: 1px; color: #ffe14f; background: rgba(0,0,0,.55); border: 2px solid #ffe14f; padding: 12px 18px; cursor: pointer; box-shadow: 0 0 12px rgba(255,225,79,.35); }
    .yy-dc-gbtn.b { color: #4fd8ff; border-color: #4fd8ff; box-shadow: 0 0 12px rgba(79,216,255,.35); }
    .yy-dc-gbtn:hover { background: #ffe14f; color: #000; } .yy-dc-gbtn.b:hover { background: #4fd8ff; }
    /* ---------- Dracula's Club : facade animee ---------- */
    .yy-club-door .yy-cb-n { animation: yy-cb-neon 1.8s ease-in-out infinite alternate; }
    .yy-club-door .yy-cb-b1 { animation: yy-cb-blink 1s steps(1, end) infinite; }
    .yy-club-door .yy-cb-b2 { animation: yy-cb-blink 1s steps(1, end) infinite -.5s; }
    .yy-club-door .yy-cb-f1 { animation: yy-cb-blink .5s steps(1, end) infinite; }
    .yy-club-door .yy-cb-f2 { animation: yy-cb-blink .5s steps(1, end) infinite -.25s; }
    .yy-club-door .yy-cb-g1 { animation: yy-cb-glass 3.2s ease-in-out infinite alternate; }
    .yy-club-door .yy-cb-g2 { animation: yy-cb-glass 3.2s ease-in-out infinite alternate -1.6s; }
    @keyframes yy-cb-neon { from { opacity: .6; } to { opacity: 1; } }
    @keyframes yy-cb-blink { 0% { opacity: 1; } 50% { opacity: .2; } }
    @keyframes yy-cb-glass { from { opacity: .7; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .yy-club-door [class^="yy-cb-"] { animation: none !important; } }
    /* ---------- Dracula's Club : interieur pixel art (canvas) ---------- */
    .yy-dc-cv { position: absolute; inset: 0; width: 100%; height: 100%; display: block; image-rendering: pixelated; image-rendering: crisp-edges; z-index: 0; }
    .yy-dc-beam, .yy-dc-floor, .yy-dc-ball, .yy-dc-bat { display: none !important; }
    .yy-dc-vig { background: radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%); }
    .yy-dc-title { z-index: 2; border-radius: 0; box-shadow: 0 0 0 3px #14091c, 0 0 14px #ff29c4, inset 0 0 12px rgba(255,41,196,.45); }

    /* ---------- Cuillere magique (dans le Dracula's Club) ---------- */
    .yy-spoon {
      position: absolute; width: 56px; cursor: pointer; image-rendering: pixelated;
      filter: drop-shadow(0 0 10px #ffe08a) drop-shadow(0 0 20px #ff5fd0);
      animation: yy-spoon-float 3s ease-in-out infinite;
      z-index: 30;
    }
    .yy-spoon svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; }
    @keyframes yy-spoon-float {
      0%, 100% { transform: translateY(0) rotate(-6deg); }
      50% { transform: translateY(-14px) rotate(6deg); }
    }
    .yy-spoon.yy-spoon-gone { display: none; }

    /* ---------- Dialogue de quete (cuillere / KaplouTch) ---------- */
    .yy-quest-dialog {
      position: fixed; left: 50%; bottom: 10vh; transform: translateX(-50%) translateY(20px); z-index: 220;
      width: min(640px, 90vw);
      background: #f7f3ea; border: 4px solid #111;
      box-shadow: inset 3px 3px 0 #ffffff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #111;
      padding: 22px 26px; opacity: 0; pointer-events: none;
      transition: opacity .35s ease, transform .35s ease;
      font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif;
    }
    .yy-quest-dialog.yy-show { opacity: 1; pointer-events: auto; transform: translateX(-50%) translateY(0); }
    .yy-quest-dialog .yy-kaplou-name { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; font-size: 15px;
      letter-spacing: .12em; color: #a3241a; text-transform: uppercase; margin-bottom: 8px; }
    .yy-quest-text { font-size: clamp(1rem, 2.4vw, 1.2rem); line-height: 1.6; color: #2a2118; white-space: pre-line; min-height: 3.2em; }
    .yy-quest-text.yy-typing::after { content: "\\258C"; margin-left: 2px; animation: yy-blink 1s steps(2) infinite; }
    .yy-quest-btns { display: flex; gap: 14px; margin-top: 16px; justify-content: flex-end; }
    .yy-quest-btns button {
      font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 14px; letter-spacing: .05em;
      color: #111; background: #f4efe3; border: 3px solid #111; padding: 10px 18px; cursor: pointer;
      box-shadow: 3px 3px 0 #111; transition: transform .08s steps(2, end), box-shadow .08s steps(2, end), background .12s steps(2, end);
    }
    .yy-quest-btns button:hover { background: #fffaf0; }
    .yy-quest-btns button:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 #111; }
    .yy-quest-btns .yy-quest-accept { border-color: #a3241a; color: #a3241a; }

    /* ---------- Page du parcours (controle de KaplouTch) ---------- */
    .yy-quest {
      position: fixed; inset: 0; z-index: 40; background: linear-gradient(to bottom, #cfe8ff 0%, #eaf6ff 60%, #d9c9a3 100%);
      opacity: 0; pointer-events: none; transition: opacity .5s ease; overflow: hidden;
    }
    .yy-quest.yy-show { opacity: 1; pointer-events: auto; }
    .yy-quest canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .yy-quest-hud {
      position: absolute; top: 14px; left: 50%; transform: translateX(-50%); z-index: 2;
      font-family: 'Courier New', Courier, monospace; font-weight: bold; font-size: clamp(11px, 2vw, 14px);
      letter-spacing: 1px; color: #111; background: rgba(255,255,255,.75); border: 2px solid #111;
      padding: 6px 14px; text-align: center; pointer-events: none;
    }
    .yy-quest-back {
      position: absolute; top: 14px; right: 14px; z-index: 3;
      font-family: Georgia, 'Times New Roman', serif; font-size: 13px; letter-spacing: 1px;
      color: #111; background: rgba(255,255,255,.85); border: 2px solid #111; padding: 8px 16px; cursor: pointer;
    }
    .yy-quest-back:hover { background: #111; color: #fff; }
    .yy-quest-pad {
      position: absolute; bottom: 18px; left: 0; width: 100%; display: none;
      justify-content: space-between; padding: 0 18px; z-index: 3; pointer-events: none;
    }
    @media (max-width: 640px) { .yy-quest-pad { display: flex; } }
    .yy-quest-pad button {
      pointer-events: auto; width: 62px; height: 62px; border-radius: 50%; border: 3px solid #111;
      background: rgba(255,255,255,.8); font-size: 22px; font-family: Georgia, serif; color: #111;
    }
    .yy-quest-side { display: flex; gap: 12px; }
    .yy-quest-msg {
      position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,.55); opacity: 0; pointer-events: none; transition: opacity .3s ease;
    }
    .yy-quest-msg.yy-show { opacity: 1; pointer-events: auto; }
    .yy-quest-msg-box {
      background: #f4efe3; border: 4px solid #111; padding: 26px 30px; text-align: center; max-width: min(480px, 84vw);
      box-shadow: inset 3px 3px 0 #ffffff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #111;
      font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif;
    }
    .yy-quest-msg-box p { font-size: 1.05rem; line-height: 1.6; color: #2a2118; margin: 0 0 16px; }
    .yy-quest-msg-box button {
      font-family: Georgia, 'Times New Roman', serif; font-size: 14px; letter-spacing: .05em;
      color: #a3241a; background: #f4efe3; border: 3px solid #a3241a; padding: 10px 20px; cursor: pointer;
    }

    .yy-board-zone { position: relative; min-height: 90vh; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 22px; padding: 60px 20px 120px; }
    .yy-board-frame {
      position: relative;
      width: min(780px, 92vw);
      display: flex; flex-direction: column; align-items: center; gap: 20px;
      padding: 34px 24px 38px;
      background: #f4efe3;
      border: 4px solid #111;
      box-shadow:
        0 0 0 4px #f4efe3,
        0 0 0 8px #111,
        10px 10px 0 0 #111;
      image-rendering: pixelated;
    }
    .yy-frame-corner { position: absolute; width: 12px; height: 12px; background: #a3241a; border: 2px solid #111; }
    .yy-frame-corner--tl { top: -10px; left: -10px; }
    .yy-frame-corner--tr { top: -10px; right: -10px; }
    .yy-frame-corner--bl { bottom: -10px; left: -10px; }
    .yy-frame-corner--br { bottom: -10px; right: -10px; }
    .yy-board-title { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: clamp(1.1rem, 2.6vw, 1.35rem);
      color: #111; letter-spacing: .18em; text-transform: uppercase; text-align: center; }
    .yy-board-sub { font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; font-style: italic;
      font-size: clamp(.85rem, 2vw, 1rem); color: #555; text-align: center; max-width: 540px; margin-top: -10px; letter-spacing: .02em; }
    .yy-board { position: relative; display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 22px; width: min(720px, 92vw); margin-top: 8px; }
    .yy-board-btn { position: relative; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 6px;
      padding: 18px 20px 18px 22px; background: #f4efe3; border: 3px solid #111;
      box-shadow: inset 3px 3px 0 #ffffff, inset -3px -3px 0 #c9c1b2, 6px 6px 0 #111;
      cursor: pointer; text-align: left; font-family: Georgia, 'Times New Roman', serif;
      transition: transform .08s steps(2, end), background .12s steps(2, end), box-shadow .08s steps(2, end); image-rendering: pixelated; }
    .yy-board-btn::before { content: ""; position: absolute; top: 4px; left: 4px; right: 4px; bottom: 4px;
      border: 1px dashed rgba(17,17,17,.35); pointer-events: none; }
    .yy-board-btn:hover { background: #fffaf0; }
    .yy-board-btn:active { transform: translate(3px, 3px);
      box-shadow: inset 3px 3px 0 #ffffff, inset -3px -3px 0 #c9c1b2, 3px 3px 0 #111; }
    .yy-board-btn .yy-board-line { font-family: 'Courier New', Courier, monospace; font-size: 11px; letter-spacing: 3px; color: #a3241a; text-transform: uppercase; }
    .yy-board-btn .yy-board-name { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: clamp(.95rem, 2vw, 1.1rem);
      letter-spacing: .06em; color: #111; line-height: 1.25; }
    .yy-board-btn .yy-board-note { font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; font-style: italic;
      font-size: .82rem; color: #555; letter-spacing: .01em; }

    .yy-kaplou { position: absolute; z-index: 20; width: 140px; cursor: pointer; image-rendering: pixelated;
      transition: transform .8s cubic-bezier(.6,0,.4,1), opacity .8s ease .35s; transform-origin: 50% 50%;
      filter: drop-shadow(0 8px 14px rgba(0,0,0,.25)); animation: yy-kaplou-bob 4s ease-in-out infinite; }
    @keyframes yy-kaplou-bob { 0%, 100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-10px) rotate(1deg); } }
    .yy-kaplou img { width: 100%; height: auto; display: block; pointer-events: none; }
    .yy-kaplou.yy-kaplou-zoom { animation: none; z-index: 200; transform: scale(18); opacity: 0; }

    /* Dracula : meme comportement que KaplouTch */
    .yy-dracula { position: absolute; z-index: 21; width: 150px; cursor: pointer; image-rendering: pixelated;
      transition: transform .8s cubic-bezier(.6,0,.4,1), opacity .8s ease .35s; transform-origin: 50% 50%;
      filter: drop-shadow(0 8px 14px rgba(0,0,0,.7)); animation: yy-dracula-bob 5s ease-in-out infinite; }
    @keyframes yy-dracula-bob { 0%, 100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-12px) rotate(1deg); } }
    .yy-dracula img { width: 100%; height: auto; display: block; pointer-events: none; }
    .yy-dracula.yy-dracula-zoom { animation: none; z-index: 200; transform: scale(18); opacity: 0; }

    .yy-joser { position: absolute; z-index: 6; cursor: pointer; image-rendering: pixelated; transition: transform .12s steps(2, end); filter: drop-shadow(0 3px 0 rgba(0,0,0,.25)); }
    .yy-joser:hover { transform: scale(1.08) rotate(-3deg); }
    .yy-joser-bub { position: absolute; left: 58%; bottom: 100%; margin-bottom: 14px; min-width: 34px; padding: 6px 8px; box-sizing: border-box; text-align: center; font-size: 22px; line-height: 1; cursor: pointer; image-rendering: auto;
      background: #fff; border: 3px solid #111; border-radius: 14px; box-shadow: 3px 3px 0 rgba(0,0,0,.25); animation: yyJbubBob 1.6s ease-in-out infinite; }
    .yy-joser-bub::before, .yy-joser-bub::after { content: ""; position: absolute; background: #fff; border: 2px solid #111; border-radius: 50%; }
    .yy-joser-bub::before { width: 9px; height: 9px; left: 6px; bottom: -13px; }
    .yy-joser-bub::after { width: 5px; height: 5px; left: 1px; bottom: -22px; }
    .yy-joser-bub:hover { background: #fff3c4; }
    @keyframes yyJbubBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
    .yy-joser img { width: 100%; height: auto; display: block; pointer-events: none; image-rendering: pixelated; }
    .yy-joser-btns { display: none; gap: 10px; margin-top: 12px; }
    .yy-joser-btns.yy-on { display: flex; }
    .yy-joser-btns button { font-family: Georgia, 'Times New Roman', serif; font-size: 15px; background: #f4efe3; color: #2a2118; border: 3px solid #111; padding: 8px 18px; cursor: pointer;
      box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #c9c1b2, 4px 4px 0 #111; }
    .yy-joser-btns button:active { transform: translate(2px, 2px); }
    .yy-kaplou-dialog, .yy-dracula-dialog {
      position: fixed; left: 50%; bottom: 10vh; transform: translateX(-50%) translateY(20px); z-index: 210;
      width: min(640px, 90vw);
      background: #f7f3ea; border: 4px solid #111;
      box-shadow: inset 3px 3px 0 #ffffff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #111;
      padding: 22px 26px; opacity: 0; pointer-events: none;
      transition: opacity .35s ease, transform .35s ease;
      font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; }
    .yy-kaplou-dialog.yy-show, .yy-dracula-dialog.yy-show { opacity: 1; pointer-events: auto; transform: translateX(-50%) translateY(0); }
    .yy-kaplou-dialog .yy-kaplou-name { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; font-size: 15px;
      letter-spacing: .12em; color: #a3241a; text-transform: uppercase; margin-bottom: 8px; }
    .yy-dracula-dialog .yy-dracula-name { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; font-size: 15px;
      letter-spacing: .12em; color: #7a0000; text-transform: uppercase; margin-bottom: 8px; }
    .yy-kaplou-dialog .yy-kaplou-text, .yy-dracula-dialog .yy-dracula-text {
      font-size: clamp(1rem, 2.4vw, 1.2rem); line-height: 1.6; color: #2a2118; white-space: pre-line; min-height: 1.6em; }
    .yy-kaplou-dialog .yy-kaplou-text.yy-typing::after,
    .yy-dracula-dialog .yy-dracula-text.yy-typing::after { content: "\\258C"; margin-left: 2px; animation: yy-blink 1s steps(2) infinite; }

    .yy-ocean-intro { position: fixed; inset: 0; z-index: 8; opacity: 0; pointer-events: none; transition: opacity .5s ease;
      overflow-y: auto; overflow-x: hidden; background: #ffffff; }
    .yy-ocean-intro.yy-show { opacity: 1; pointer-events: auto; }
    .yy-ocean-intro-text { max-width: 680px; width: 88%; margin: 14vh auto 30vh;
      font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif;
      font-size: clamp(1rem, 2.3vw, 1.18rem); line-height: 2; letter-spacing: .015em;
      white-space: pre-line; color: #123a63; transition: color .3s linear; font-weight: 400; }
    .yy-ocean-intro-text.yy-typing::after { content: "\\258C"; margin-left: 2px; animation: yy-blink 1s steps(2) infinite; }
    .yy-nid:not(.yy-show) *, .yy-quest:not(.yy-show) * { pointer-events: none !important; }
    .yy-ocean-skip { position: fixed; right: calc(16px + env(safe-area-inset-right)); bottom: calc(16px + env(safe-area-inset-bottom)); z-index: 3;
      font-family: 'Courier New', Courier, monospace; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; color: #2b1d14; background: #f4efe3;
      border: 3px solid #111; padding: 9px 14px; cursor: pointer; touch-action:pan-x pan-y;
      box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #c9c1b2, 4px 4px 0 #111; transition: opacity .3s ease; }
    .yy-ocean-skip:hover { background: #fffaf0; }
    .yy-ocean-skip:active { transform: translate(3px, 3px); box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #c9c1b2, 1px 1px 0 #111; }
    .yy-ocean-skip.yy-gone { opacity: 0; pointer-events: none; }
    .yy-ocean-dive-wrap { display: flex; justify-content: center; margin: 0 auto 22vh;
      opacity: 0; pointer-events: none; transition: opacity .6s ease; }
    .yy-ocean-dive-wrap.yy-ready { opacity: 1; pointer-events: auto; }
    .yy-ocean-dive { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 18px; letter-spacing: 5px;
      color: #2b1d14; background: #f4efe3; border: 4px solid #111; padding: 16px 48px; cursor: pointer; outline: none; touch-action:pan-x pan-y;
      text-transform: uppercase; box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #c9c1b2, 6px 6px 0 #111;
      transition: transform .12s ease, box-shadow .12s ease, background .2s ease; }
    .yy-ocean-dive:hover { background: #fffaf0; }
    .yy-ocean-dive:active { transform: translate(4px, 4px); box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #c9c1b2, 2px 2px 0 #111; }

    .yy-ocean { position: fixed; inset: 0; z-index: 9; opacity: 0; pointer-events: none; transition: opacity .8s ease;
      overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch; }
    .yy-ocean.yy-show { opacity: 1; pointer-events: auto; }
    .yy-ocean-inner { position: relative; width: 100%; min-height: 900vh;
      background: linear-gradient(to bottom, #bfe3fb 0%, #a5d3f5 6%, #86c4f0 16%, #5aa8e6 30%, #3d8fd0 46%,
        #14548f 62%, #082d55 76%, #02101f 90%, #000000 100%); }
    .yy-ocean-bottom { position: absolute; bottom: 8vh; left: 0; width: 100%; display: flex; justify-content: center; pointer-events: none; }
    .yy-ocean-bottom button { pointer-events: auto; }
    .yy-ocean-back { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 15px; letter-spacing: 2px;
      color: #ffffff; background: rgba(255,255,255,.08); border: 2px solid #ffffff; padding: 14px 30px; cursor: pointer;
      transition: background .15s ease, color .15s ease; }
    .yy-ocean-back:hover { background: #ffffff; color: #0b2a4a; }

    .yy-sign-overlay { display: flex; align-items: center; justify-content: center; background: #fdfaf1; z-index: 4; pointer-events: none; padding: 24px; }
    .yy-sign-overlay.yy-hidden { display: none; }
    .yy-sign-overlay--home { position: fixed; inset: 0; }
    .yy-sign-overlay--gare { position: absolute; inset: 0; }
    .yy-sign-panel { background: #f4efe3; border: 4px solid #111;
      box-shadow: inset 3px 3px 0 #ffffff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #111;
      padding: 28px 36px; max-width: min(560px, 86vw); text-align: center; image-rendering: pixelated; }
    .yy-sign-panel .yy-sign-post { width: 6px; height: 22px; background: #111; margin: 0 auto 6px; }
    .yy-sign-line { font-family: 'Courier New', Courier, monospace; font-weight: bold; letter-spacing: 2px;
      font-size: clamp(13px, 2.5vw, 18px); color: #111; line-height: 1.8; text-transform: uppercase; }
    @media (max-width: 480px) { .yy-sign-overlay { padding: 12px; } .yy-sign-panel { padding: 18px 16px; } .yy-sign-line { letter-spacing: 1px; } }

    .yy-nid { position: fixed; inset: 0; z-index: 9; opacity: 0; pointer-events: none; transition: opacity .5s ease;
      overflow: hidden;
      background:
        radial-gradient(circle at top left, #2c2c2c 0%, rgba(44,44,44,0) 42%),
        radial-gradient(circle at top right, #2c2c2c 0%, rgba(44,44,44,0) 42%),
        radial-gradient(circle at bottom left, #2c2c2c 0%, rgba(44,44,44,0) 42%),
        radial-gradient(circle at bottom right, #2c2c2c 0%, rgba(44,44,44,0) 42%), #f3efe6; }
    .yy-nid.yy-show { opacity: 1; pointer-events: auto; }
    .yy-nid canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; }
    .yy-nid-bottom { position: absolute; bottom: 6vh; left: 0; width: 100%; z-index: 2; display: flex; justify-content: center; pointer-events: none; }
    .yy-nid-bottom button { pointer-events: auto; }
    .yy-nid-back { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 15px; letter-spacing: 2px;
      color: #111; background: rgba(255,255,255,.75); border: 2px solid #111; padding: 14px 30px; cursor: pointer;
      transition: background .15s ease, color .15s ease; }
    .yy-nid-back:hover { background: #111; color: #fff; }
    /* [zglebeulp] boutons "Retour a la Gare de Gertrude" : meme langage que le reste du site (boite creme, bord noir, ombre pixel) */
    .yy-nid-back, .yy-dclub-back { font-family: 'Courier New', Courier, monospace; font-weight: 700; font-size: clamp(11px, 3.2vw, 13px); letter-spacing: 2px; text-transform: uppercase;
      color: #2b1d14; background: #f4efe3; border: 3px solid #111; padding: 11px clamp(12px, 4vw, 20px); touch-action:pan-x pan-y; transition: none;
      box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #c9c1b2, 4px 4px 0 #111; }
    .yy-nid-back:hover, .yy-dclub-back:hover { background: #fffaf0; color: #2b1d14; }
    .yy-nid-back:active { transform: translate(3px, 3px); box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #c9c1b2, 1px 1px 0 #111; }
    .yy-dclub-back:active { transform: translateX(-50%) translate(3px, 3px); box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #c9c1b2, 1px 1px 0 #111; }


    /* ---- Ocean : falaises du gouffre + maisons immergees (poulpes, poissons, meduses) ---- */
    .yy-ocean-cliffs { position: absolute; inset: 0; pointer-events: none; --cw: clamp(48px, 15vw, 150px); }
    .yy-cliff { position: absolute; top: 4%; bottom: 0; width: var(--cw); background-repeat: repeat-y; background-size: 100% auto; image-rendering: pixelated;
      -webkit-mask-image: linear-gradient(to bottom, transparent 0, rgba(0,0,0,.22) 4%, rgba(0,0,0,.55) 9%, #000 17%); mask-image: linear-gradient(to bottom, transparent 0, rgba(0,0,0,.22) 4%, rgba(0,0,0,.55) 9%, #000 17%); }
    .yy-cliff-l { left: 0; } .yy-cliff-r { right: 0; transform: scaleX(-1); }
    .yy-ohouse { position: absolute; pointer-events: auto; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action:pan-x pan-y; }
    .yy-ohouse svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; image-rendering: pixelated; overflow: visible; }
    .yy-ohouse.yy-hr svg { transform: scaleX(-1); }
    .yy-ohouse:hover svg { filter: brightness(1.12); }

    .yy-rays { position: absolute; left: 0; right: 0; top: 0; height: 46vh; pointer-events: none; opacity: .5;
      background: repeating-linear-gradient(105deg, rgba(255,255,255,0) 0, rgba(255,255,255,.34) 5%, rgba(255,255,255,0) 11%, rgba(255,255,255,0) 17%);
      -webkit-mask-image: linear-gradient(to bottom, #000, transparent); mask-image: linear-gradient(to bottom, #000, transparent); animation: yy-rays 14s ease-in-out infinite alternate; }
    @keyframes yy-rays { from { transform: translateX(-3%); opacity: .38; } to { transform: translateX(3%); opacity: .6; } }
    .yy-ob { position: absolute; pointer-events: none; image-rendering: pixelated; background-size: 100% 100%; animation: yy-ob-rise 14s linear infinite; opacity: 0; }
    @keyframes yy-ob-rise { 0% { transform: translate(0, 0); opacity: 0; } 8% { opacity: .85; } 50% { transform: translate(9px, -34vh); } 100% { transform: translate(-5px, -68vh); opacity: 0; } }
    .yy-deco { position: absolute; pointer-events: none; image-rendering: pixelated; }
    .yy-deco svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; overflow: visible; }
    .yy-sway { transform-origin: 50% 100%; animation: yy-sway 5s ease-in-out infinite alternate; }
    @keyframes yy-sway { from { transform: rotate(var(--lean-a, -6deg)); } to { transform: rotate(var(--lean-b, 7deg)); } }
    .yy-pulse { transform-origin: 50% 100%; animation: yy-pulse 3.4s ease-in-out infinite alternate; }
    @keyframes yy-pulse { from { transform: scaleY(.92); } to { transform: scaleY(1.06); } }
    .yy-glowp { animation: yy-glowp 3.8s ease-in-out infinite alternate; }
    @keyframes yy-glowp { from { opacity: .55; } to { opacity: 1; } }
    .yy-school { position: absolute; left: 0; width: 100%; pointer-events: none; height: 30px; overflow: visible; }
    .yy-school > div { position: absolute; top: 0; left: 0; width: 96px; animation: yy-school 46s linear infinite; }
    .yy-school svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; }
    @keyframes yy-school { from { transform: translateX(-130px); } to { transform: translateX(calc(100vw + 130px)); } }
    .yy-seabed { position: absolute; left: 0; right: 0; bottom: 0; height: 9vh; pointer-events: none; background-repeat: repeat-x; background-size: auto 100%; image-rendering: pixelated; }
    @media (prefers-reduced-motion: reduce) { .yy-rays, .yy-ob, .yy-sway, .yy-pulse, .yy-glowp, .yy-school > div { animation: none !important; } .yy-ob { opacity: .5; } }

    /* ---- Interieur d'une maison de poulpe ---- */
    .yy-oroom { position: fixed; inset: 0; z-index: 12; display: none; opacity: 0; transition: opacity .45s ease; overflow: hidden;
      background: linear-gradient(to bottom, #6b4a33 0, #6b4a33 66.6%, #4a3020 66.6%, #4a3020 100%); font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; -webkit-tap-highlight-color: transparent; }
    .yy-oroom.yy-on { display: block; } .yy-oroom.yy-show { opacity: 1; }
    .yy-or-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; shape-rendering: crispEdges; image-rendering: pixelated; }
    .yy-or-glow { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 30%, rgba(255,200,110,.14), rgba(6,3,2,.55) 80%); }
    .yy-or-octo { position: absolute; left: 50%; bottom: clamp(190px, 31vh, 300px); width: clamp(150px, 34vmin, 300px); transform: translateX(-50%); pointer-events: none; image-rendering: pixelated; animation: yy-or-bob 3.4s ease-in-out infinite alternate; filter: drop-shadow(0 6px 0 rgba(0,0,0,.28)); }
    .yy-or-octo svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; overflow: visible; }
    @keyframes yy-or-bob { from { transform: translateX(-50%) translateY(0); } to { transform: translateX(-50%) translateY(-6px); } }
    .yy-blink { animation: yy-blink2 5.5s steps(1) infinite; opacity: 0; } @keyframes yy-blink2 { 0%, 92% { opacity: 0; } 94%, 97% { opacity: 1; } 98%, 100% { opacity: 0; } }
    .yy-mouth-o { opacity: 0; } .yy-or-talk .yy-mouth-o { animation: yy-mouth .34s steps(1) infinite; } .yy-or-talk .yy-mouth-c { animation: yy-mouth2 .34s steps(1) infinite; }
    @keyframes yy-mouth { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } } @keyframes yy-mouth2 { 0%, 49% { opacity: 0; } 50%, 100% { opacity: 1; } }
    .yy-or-exit { position: absolute; left: calc(14px + env(safe-area-inset-left)); top: calc(14px + env(safe-area-inset-top)); z-index: 3; font-family: Georgia, serif; font-size: 14px; color: #2a2118; background: #f7f3ea; border: 3px solid #111; padding: 8px 14px; cursor: pointer;
      box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #c9c1b2, 4px 4px 0 #111; touch-action:pan-x pan-y; }
    .yy-or-exit:active { transform: translate(2px, 2px); }
    .yy-or-dlg { position: absolute; left: 50%; bottom: calc(14px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 3; width: min(680px, 94vw); background: #f7f3ea; border: 4px solid #111;
      box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #111; padding: 14px 20px 16px; color: #2a2118; }
    .yy-or-nm { font: 700 15px Georgia, serif; letter-spacing: .12em; text-transform: uppercase; color: #a3241a; margin-bottom: 6px; }
    .yy-or-tx { font-size: clamp(.98rem, 2.4vw, 1.18rem); line-height: 1.5; min-height: 3.1em; cursor: pointer; }
    .yy-or-btns { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .yy-or-btns button { font-family: Georgia, serif; font-size: 14px; color: #2a2118; background: #fff; border: 3px solid #111; padding: 7px 12px; cursor: pointer; text-align: left; box-shadow: 3px 3px 0 #111; touch-action:pan-x pan-y; }
    .yy-or-btns button:hover { background: #ffe9a8; } .yy-or-btns button:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #111; }
    .yy-or-btns button.yy-secret { border-color: #a3241a; color: #a3241a; }
    .yy-ohouse[data-kind="octo"]:hover::after { content: "entrer"; position: absolute; left: 50%; top: 4%; transform: translateX(-50%); font: 700 11px 'Courier New', monospace; letter-spacing: 2px; text-transform: uppercase; color: #fff; background: rgba(0,0,0,.55); padding: 2px 6px; pointer-events: none; }
    @media (prefers-reduced-motion: reduce) { .yy-or-octo, .yy-blink, .yy-or-talk .yy-mouth-o, .yy-or-talk .yy-mouth-c { animation: none !important; } }
    .yy-owin { animation: yy-owin 3.6s ease-in-out infinite; }
    @keyframes yy-owin { 0%, 100% { opacity: .78; } 50% { opacity: 1; } }
    .yy-t1 { animation: yy-tA 1.4s steps(1) infinite; } .yy-t2 { animation: yy-tB 1.4s steps(1) infinite; }
    @keyframes yy-tA { 0% { opacity: 1; } 50% { opacity: 0; } } @keyframes yy-tB { 0% { opacity: 0; } 50% { opacity: 1; } }
    .yy-bub { transform-box: fill-box; animation: yy-bub 4.2s ease-in infinite; }
    @keyframes yy-bub { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .85; } 100% { transform: translateY(-16px); opacity: 0; } }
    .yy-fishin { animation: yy-fishin 3.2s ease-in-out infinite alternate; }
    @keyframes yy-fishin { from { transform: translateX(-1.5px); } to { transform: translateX(1.5px); } }
    .yy-jellyin { animation: yy-jellyin 4s ease-in-out infinite alternate; }
    @keyframes yy-jellyin { from { transform: translateY(1px); } to { transform: translateY(-2px); } }
    .yy-osay { position: absolute; z-index: 5; max-width: min(240px, 56vw); padding: 8px 10px; pointer-events: none; font: 700 12px/1.35 'Courier New', Courier, monospace; color: #111; background: #f4efe3;
      border: 3px solid #111; box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #c9c1b2, 3px 3px 0 #111; animation: yy-osay-in .18s steps(3, end); }
    @keyframes yy-osay-in { from { opacity: 0; transform: translateY(6px); } }
    @media (prefers-reduced-motion: reduce) { .yy-owin, .yy-t1, .yy-t2, .yy-bub, .yy-fishin, .yy-jellyin { animation: none !important; } .yy-t2 { opacity: 0; } }
    .yy-jelly { position: absolute; pointer-events: none; image-rendering: pixelated; opacity: .95; }
    .yy-jelly svg { width: 100%; height: auto; display: block; image-rendering: pixelated; shape-rendering: crispEdges; }
    @keyframes yy-jelly-drift { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(6px, -18px) scale(1.02); } 100% { transform: translate(0, 0) scale(1); } }
    .yy-jelly { animation: yy-jelly-drift 9s ease-in-out infinite; }

    .yy-train-bar { position: absolute; left: 0; bottom: 0; width: 100%; height: 118px; z-index: 9; overflow-x: auto; overflow-y: hidden;
      -webkit-overflow-scrolling: touch; background: linear-gradient(to top, rgba(255,255,255,.97), rgba(255,255,255,0)); }
    .yy-train-bar.yy-hidden { display: none; }
    @media (max-width: 640px) { .yy-train-bar { height: 86px; } }
    .yy-train-scroll { position: absolute; bottom: 0; left: 0; height: 100%; transform: translateX(0); pointer-events: auto;
      transition: transform 1.6s cubic-bezier(.66, .05, .82, .35); }
    .yy-train-scroll.yy-noanim { transition: none !important; }
    .yy-train-svg { height: 100%; width: auto; display: block; shape-rendering: crispEdges; }
    .yy-spoke { opacity: 0; }
    .yy-train-scroll.yy-moving .yy-spoke { animation: yy-spoke-cycle .8s steps(1, end) infinite; }
    .yy-train-scroll.yy-moving.yy-depart .yy-spoke { animation-duration: .22s; }
    .yy-spoke.f1 { animation-delay: 0s; } .yy-spoke.f2 { animation-delay: .2s; }
    .yy-spoke.f3 { animation-delay: .4s; } .yy-spoke.f4 { animation-delay: .6s; }
    @keyframes yy-spoke-cycle { 0% { opacity: 1; } 24% { opacity: 1; } 25% { opacity: 0; } 100% { opacity: 0; } }
    .yy-smoke { transform-box: fill-box; transform-origin: 50% 50%; animation: yy-smoke 3.6s steps(6, end) infinite; }
    @keyframes yy-smoke { 0% { transform: translate(0,0) scale(1); opacity: 0; } 15% { opacity: .6; } 100% { transform: translate(-14px,-70px) scale(3); opacity: 0; } }
    .yy-wagon { cursor: pointer; }
    .yy-wagon rect { transition: fill .2s steps(3, end); }
    .yy-wagon:hover rect:first-of-type { fill: #f2ede2; }

    .yy-welcome { position: absolute; inset: 0; z-index: 200; display: none; align-items: center; justify-content: center; padding: 18px; background: rgba(255,255,255,.88); }
    .yy-welcome.yy-show { display: flex; }
    .yy-welcome-box { max-width: 520px; width: 100%; background: #fffaf0; color: #1b1b1b; border: 3px solid #111; box-shadow: 6px 6px 0 #111; padding: 26px 24px 20px; font-family: Georgia, 'Times New Roman', serif; }
    .yy-welcome-box h2 { margin: 0 0 12px; font-size: 1.35rem; letter-spacing: .02em; }
    .yy-welcome-box p { margin: 0 0 20px; font-size: 1.05rem; line-height: 1.55; }
    .yy-welcome-box s { text-decoration-thickness: 2px; }
    .yy-welcome-ok { display: block; margin-left: auto; font-family: Georgia, 'Times New Roman', serif; font-size: 15px; letter-spacing: .05em; padding: 8px 22px; background: #fff; color: #111; border: 2px solid #111; box-shadow: 3px 3px 0 #111; cursor: pointer; }
    .yy-welcome-ok:active { transform: translate(2px,2px); box-shadow: 1px 1px 0 #111; }
    .yy-flyer { position: fixed; left: 0; top: 0; width: 96px; height: 72px; margin: -36px 0 0 -48px; z-index: 50; pointer-events: none; display: none; }
    .yy-flyer svg, .yy-flyer img { position: absolute; right: 0; top: 0; width: 72px; height: auto; image-rendering: pixelated; shape-rendering: crispEdges; }
    .yy-flyer .yy-trail { position: absolute; right: 58px; top: 16px; width: 300px; height: 36px;
      background: linear-gradient(to bottom, #ff3b3b 0 16.66%, #ff9a1f 16.66% 33.33%, #ffe53b 33.33% 50%, #3bd34f 50% 66.66%, #2f8cff 66.66% 83.33%, #8a4dff 83.33% 100%);
      animation: yyTrailWave .36s steps(2, end) infinite alternate; }
    @keyframes yyTrailWave { from { transform: translateY(-3px); } to { transform: translateY(3px); } }

    /* ===== Halloween : meduse-canard cliquable ===== */
    .yy-flyer { pointer-events: auto; cursor: pointer; }
    .yy-flyer::before { content: ""; position: absolute; inset: -16px; }
    .yy-flyer .yy-trail { pointer-events: none; }

    /* ===== Halloween : citrouille sur la ligne jaune de la gare ===== */
    .yy-pump { position: absolute; left: 12%; top: 9px; width: 60px; transform: translateY(-100%); z-index: 4; padding: 0; margin: 0; border: 0;
      background: none; cursor: pointer; font: inherit; -webkit-tap-highlight-color: transparent; }
    .yy-pump svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; transform-origin: 50% 100%;
      filter: drop-shadow(0 3px 0 rgba(43,29,20,.3)); transition: transform .12s steps(3, end); }
    .yy-pump:hover svg, .yy-pump:focus-visible svg { transform: translateY(-4px) scale(1.06); }
    .yy-pump:focus-visible { outline: 3px dashed #2b1d14; outline-offset: 4px; }
    .yy-pump.yy-lit svg { animation: yy-pump-glow 1.4s steps(2, end) infinite alternate; }
    @keyframes yy-pump-glow {
      from { filter: drop-shadow(0 3px 0 rgba(43,29,20,.3)) drop-shadow(0 0 3px rgba(255,200,40,.45)); }
      to   { filter: drop-shadow(0 3px 0 rgba(43,29,20,.3)) drop-shadow(0 0 10px rgba(255,210,60,.95)); } }
    @media (max-width: 600px) { .yy-pump { width: 48px; left: 8%; } }

    /* ===== Halloween : atelier de decoupe ===== */
    .yy-carve { position: fixed; inset: 0; z-index: 2147483100; background: rgba(20,10,30,.74); display: none; align-items: center; justify-content: center;
      padding: 14px; overflow-y: auto; }
    .yy-carve.yy-show { display: flex; }
    .yy-carve-box { background: #f4efe3; border: 4px solid #2b1d14; box-shadow: 6px 6px 0 #2b1d14; padding: 16px 18px 18px; width: min(440px, 100%);
      max-height: 100%; overflow-y: auto; text-align: center; font-family: Georgia, 'Times New Roman', serif; color: #2b1d14; }
    .yy-carve-box h3 { margin: 0 0 4px; font-size: 1.25rem; letter-spacing: .05em; text-transform: uppercase; color: #c4560f; }
    .yy-carve-box p { margin: 0 0 10px; font-size: .88rem; line-height: 1.4; }
    .yy-carve-stage { background: #2a1a3a; border: 3px solid #2b1d14; padding: 8px; margin: 0 auto 12px; width: min(340px, 100%);
      touch-action: none; user-select: none; -webkit-user-select: none; }
    .yy-carve-stage svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; cursor: crosshair; touch-action: none; }
    .yy-carve-row { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 8px; }
    .yy-carve-btn { font-family: inherit; font-size: 14px; letter-spacing: .04em; color: #2b1d14; background: #fff; border: 3px solid #2b1d14;
      padding: 8px 12px; cursor: pointer; box-shadow: 3px 3px 0 #2b1d14; }
    .yy-carve-btn:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 #2b1d14; }
    .yy-carve-btn.ok { background: #ffd84a; font-weight: bold; }
    .yy-carve-btn.warn { background: #f7dcd6; color: #a3241a; border-color: #a3241a; box-shadow: 3px 3px 0 #a3241a; }
    .yy-toast { position: fixed; left: 50%; bottom: 8vh; transform: translateX(-50%); z-index: 2147483200; background: #f7f3ea; color: #2b1d14;
      border: 3px solid #2b1d14; box-shadow: 4px 4px 0 #2b1d14; padding: 8px 16px; font: bold 14px 'Courier New', monospace; max-width: 90vw; text-align: center;
      opacity: 0; pointer-events: none; transition: opacity .3s ease; }
    .yy-toast.yy-show { opacity: 1; }
    .yy-club-row { position: relative; display: flex; flex-wrap: nowrap; align-items: flex-end; justify-content: center; gap: 0; width: max-content; max-width: 100%; padding: 0 clamp(8px, 3vw, 28px) 34px; }
    .yy-club-zone { overflow: hidden; }
    .yy-club-row::after { content: ""; position: absolute; left: -100vw; right: -100vw; bottom: -120vh; height: calc(120vh + 60px); z-index: 0; -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 26px); mask-image: linear-gradient(to bottom, transparent 0, #000 26px); background: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%2772%27%20height%3D%2772%27%20shape-rendering%3D%27crispEdges%27%3E%3Crect%20x%3D%270%27%20y%3D%270%27%20width%3D%2772%27%20height%3D%2772%27%20fill%3D%27%231c4033%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2766%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2760%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%270%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2754%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2712%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2766%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2769%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2757%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2766%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2760%27%20y%3D%2733%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%2712%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2769%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%270%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2742%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2769%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2730%27%20y%3D%2736%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2712%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2763%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2754%27%20y%3D%2769%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%2325503f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2736%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2712%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2736%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2730%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2736%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2766%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2766%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2757%27%20y%3D%2769%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2754%27%20y%3D%2757%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2730%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2757%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2760%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2757%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2727%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2733%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23143025%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2754%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2766%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2727%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2754%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2754%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2757%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%270%27%20y%3D%2733%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2733%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2736%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2751%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2748%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2736%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2742%27%20y%3D%2763%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2766%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2727%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2754%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2712%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2745%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2742%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2763%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2769%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2766%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2739%27%20width%3D%273%27%20height%3D%276%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2742%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%232f6b4f%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2721%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2727%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2721%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%276%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%2736%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%2742%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%2712%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%2739%27%20y%3D%279%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2712%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23d9a0e8%27%2F%3E%3Crect%20x%3D%2730%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23d9a0e8%27%2F%3E%3Crect%20x%3D%2736%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23d9a0e8%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2718%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23d9a0e8%27%2F%3E%3Crect%20x%3D%2733%27%20y%3D%2715%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2745%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2712%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2718%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2751%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%239aa6e8%27%2F%3E%3Crect%20x%3D%2715%27%20y%3D%2748%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2724%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%273%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%279%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2730%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23e7ecff%27%2F%3E%3Crect%20x%3D%276%27%20y%3D%2727%27%20width%3D%273%27%20height%3D%273%27%20fill%3D%27%23ffd98a%27%2F%3E%3C%2Fsvg%3E") 0 0 / 72px 72px repeat; image-rendering: pixelated; }
    .yy-club-row::before { content: none; }
    .yy-club-row > * { position: relative; z-index: 1; }
    .yy-club-row .yy-club-door { width: min(300px, 44vw); }
    .yy-sage-house { width: min(300px, 46vw); flex: 0 1 auto; margin-left: clamp(-22px, -3vw, -8px); cursor: pointer; text-align: center; image-rendering: pixelated; filter: drop-shadow(0 10px 16px rgba(0,0,0,.65)); transition: transform .15s ease, filter .15s ease; }
    .yy-sage-house svg { width: 100%; height: auto; display: block; }
    .yy-sage-house:hover { transform: scale(1.03); filter: drop-shadow(0 10px 16px rgba(0,0,0,.65)) drop-shadow(0 0 22px rgba(255,214,120,.45)); }
    .yy-sage-house:active { transform: scale(.97); }
    .yy-sage-house { position: relative; }
    .yy-sage-signpost { position: absolute; right: -6px; bottom: -8px; display: flex; flex-direction: column; align-items: center; z-index: 3; }
    .yy-sage-board { position: relative; white-space: nowrap; text-align: center; font-family: Georgia, 'Times New Roman', serif; font-weight: 700;
      font-size: clamp(8px, 2.2vw, 13px); line-height: 1.25; letter-spacing: .04em; color: #f6ead0; text-shadow: 1px 1px 0 #3a2414;
      background: repeating-linear-gradient(180deg, #9a6a3a 0 5px, #8a5a2f 5px 7px); border: 3px solid #3a2414; padding: 5px 9px;
      box-shadow: 3px 3px 0 rgba(0,0,0,.55); transform: rotate(-2deg); }
    .yy-sage-board::before, .yy-sage-board::after { content: ""; position: absolute; top: 4px; width: 4px; height: 4px; background: #2a1a0e; border-radius: 50%; box-shadow: 0 0 0 1px #b9a07a; }
    .yy-sage-board::before { left: 4px; } .yy-sage-board::after { right: 4px; }
    .yy-sage-post { width: 8px; height: 22px; background: linear-gradient(90deg, #7a5430, #5a3c20); border: 2px solid #3a2414; border-top: 0; }
    /* ---- Maison d'Armalde : responsive ---- */
    /* Le panneau est dimensionne a partir de la largeur de la maison (--sage-w) : il garde les memes proportions
       sur tous les ecrans au lieu d'ecraser la porte sur petit telephone. */
    .yy-sage-house { --sage-w: min(300px, 46vw); width: var(--sage-w); -webkit-tap-highlight-color: transparent; }
    .yy-sage-signpost { font-size: clamp(8px, calc(var(--sage-w) * .047), 13px); right: calc(var(--sage-w) * -.02); bottom: calc(var(--sage-w) * -.027); }
    .yy-sage-board { font-size: inherit; padding: .4em .7em; border-width: max(2px, .23em); box-shadow: .23em .23em 0 rgba(0,0,0,.55); }
    .yy-sage-board::before, .yy-sage-board::after { top: .3em; width: .3em; height: .3em; }
    .yy-sage-board::before { left: .3em; } .yy-sage-board::after { right: .3em; }
    .yy-sage-post { width: max(5px, .62em); height: max(13px, 1.7em); }
    @media (hover: none) { .yy-sage-house:hover { transform: none; filter: drop-shadow(0 10px 16px rgba(0,0,0,.65)); } }
    /* Interieur : la boite de dialogue ne depasse jamais de l'ecran (defilement interne si besoin) */
    .yy-sage-dialog { max-height: calc(100vh - 20px); max-height: calc(100dvh - 20px); overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
    .yy-room-back { top: max(14px, env(safe-area-inset-top)); left: max(14px, env(safe-area-inset-left)); }
    @media (max-width: 640px) {
      .yy-club-zone { padding-left: 8px; padding-right: 8px; gap: 28px; }
      .yy-club-row { padding-left: 6px; padding-right: 6px; }
      .yy-club-row .yy-club-door { width: min(300px, 43vw); }
      .yy-sage-house { --sage-w: min(300px, 50vw); margin-left: -6px; }
      .yy-sage-dialog { width: calc(100vw - 16px); bottom: max(8px, env(safe-area-inset-bottom)); padding: 14px 14px 16px; gap: 10px; }
      .yy-sage-portrait { width: clamp(48px, 14vw, 90px); margin-bottom: 0; }
      .yy-sage-name { font-size: 13px; margin-bottom: 6px; }
      .yy-sage-text { font-size: .95rem; line-height: 1.5; }
      .yy-sage-btns { gap: 8px; margin-top: 10px; }
      .yy-sage-btns button { font-size: 13px; padding: 9px 12px; }
      .yy-room-back { font-size: 13px; padding: 8px 12px; }
    }
    @media (max-height: 480px) and (orientation: landscape) {
      .yy-sage-dialog { max-height: calc(100vh - 12px); max-height: calc(100dvh - 12px); bottom: 6px; padding: 10px 16px 12px; }
      .yy-sage-portrait { width: 64px; margin-bottom: 0; }
      .yy-sage-text { line-height: 1.4; min-height: 0; }
    }
    .yy-sage-veil { position: fixed; inset: 0; z-index: 205; background: rgba(0,0,0,.45); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
    .yy-sage-veil.yy-show { opacity: 1; pointer-events: auto; }
    .yy-sage-dialog { position: fixed; left: 50%; bottom: 6vh; transform: translateX(-50%) translateY(20px); z-index: 210; width: min(700px, 92vw);
      display: flex; gap: 20px; align-items: flex-end; background: #f7f3ea; border: 4px solid #111;
      box-shadow: inset 3px 3px 0 #ffffff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #111; padding: 20px 24px;
      opacity: 0; pointer-events: none; transition: opacity .35s ease, transform .35s ease;
      font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; }
    .yy-sage-dialog.yy-show { opacity: 1; pointer-events: auto; transform: translateX(-50%) translateY(0); }
    .yy-sage-portrait { width: clamp(70px, 16vw, 130px); height: auto; flex: none; align-self: flex-end; margin-bottom: -8px; image-rendering: pixelated; }
    .yy-sage-body { flex: 1; min-width: 0; }
    .yy-sage-skip { float: right; font-family: Georgia, 'Times New Roman', serif; font-size: 12px; letter-spacing: .05em; text-transform: none; color: #111; background: #f4efe3; border: 3px solid #111; padding: 4px 10px; cursor: pointer; box-shadow: 2px 2px 0 #111; margin-top: -4px; }
    .yy-sage-skip:active { transform: translate(2px,2px); box-shadow: 0 0 0 #111; }
    .yy-sage-text { cursor: pointer; }
    .yy-sage-name { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; font-size: 15px; letter-spacing: .12em; color: #1f4f9a; text-transform: uppercase; margin-bottom: 8px; }
    .yy-sage-text { font-size: clamp(.95rem, 2.3vw, 1.15rem); line-height: 1.6; color: #2a2118; min-height: 3.2em; }
    .yy-sage-text.yy-typing::after { content: "\\258C"; margin-left: 2px; animation: yy-blink 1s steps(2) infinite; }
    .yy-sage-btns { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; align-items: stretch; }
    .yy-sage-btns button { font-family: Georgia, 'Times New Roman', serif; font-size: 14px; letter-spacing: .03em; text-align: left; color: #111; background: #f4efe3;
      border: 3px solid #111; padding: 10px 16px; cursor: pointer; box-shadow: 3px 3px 0 #111; }
    .yy-sage-btns button:hover { background: #fffaf0; }
    .yy-sage-btns button:active { transform: translate(3px,3px); box-shadow: 1px 1px 0 #111; }
    .yy-sageroom { position: fixed; inset: 0; z-index: 9; opacity: 0; pointer-events: none; transition: opacity .45s ease;
      background: linear-gradient(to bottom, #3a2414 0, #6b4a33 40%); overflow: hidden; }
    .yy-sageroom.yy-show { opacity: 1; pointer-events: auto; }
    .yy-room-svg { position: absolute; left: 0; bottom: 0; width: 100%; height: 100%; image-rendering: pixelated; }
    .fa { animation: yyfl .7s steps(1) infinite; } .fb { animation: yyfl .7s steps(1) infinite; animation-delay: -.35s; } @keyframes yyfl { 0% { opacity: 1; } 50% { opacity: 0; } }
    .yy-room-svg-p { display: none; }
    .yy-sageroom.yy-portrait .yy-room-svg { display: none; }
    .yy-sageroom.yy-portrait .yy-room-svg-p { display: block; }
    .yy-sageroom.yy-portrait .yy-room-sage { height: min(40vh, 70vw); bottom: 5vh; }
    .yy-room-glow { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 18%, rgba(255,205,120,.28), rgba(0,0,0,.38) 75%); animation: yy-room-flick 3s ease-in-out infinite alternate; }
    @keyframes yy-room-flick { from { opacity: .85; } to { opacity: 1; } }
    .yy-room-sage { position: absolute; left: 50%; bottom: 7vh; height: min(46vh, 62vw); width: auto; transform: translateX(-50%); cursor: pointer;
      image-rendering: pixelated; filter: drop-shadow(0 8px 10px rgba(0,0,0,.55)); animation: yy-sage-breathe 3.2s ease-in-out infinite; }
    .yy-room-sage:hover { filter: drop-shadow(0 8px 10px rgba(0,0,0,.55)) drop-shadow(0 0 14px rgba(255,230,160,.8)); }
    @keyframes yy-sage-breathe { 0%,100% { transform: translateX(-50%) scaleY(1); } 50% { transform: translateX(-50%) scaleY(1.012); } }
    .yy-room-back { position: absolute; top: 14px; left: 14px; z-index: 3; font-family: Georgia, 'Times New Roman', serif; font-size: 14px; letter-spacing: .05em;
      color: #111; background: #f4efe3; border: 3px solid #111; padding: 9px 14px; cursor: pointer; box-shadow: 3px 3px 0 #111; }
    .yy-room-back:hover { background: #fffaf0; }
    .yy-room-back:active { transform: translate(3px,3px); box-shadow: 1px 1px 0 #111; }
    .yy-balloon-wrap { position: absolute; right: 14px; bottom: 12px; z-index: 10; display: none; pointer-events: none; }
    .yy-balloon-wrap.yy-hidden { display: none !important; }
    .yy-balloon-wrap.yy-fly { animation: yyBalloonFly 2.4s cubic-bezier(.4,0,.8,.6) forwards; }
    .yy-balloon-wrap.yy-fly .yy-balloon { animation: yyBalloonSway .5s ease-in-out infinite alternate; transform-origin: 50% 100%; }
    @keyframes yyBalloonFly { 0% { transform: translateY(0) scale(1); } 10% { transform: translateY(8px) scale(1.02, .97); } 30% { transform: translateY(-14vh) scale(1); } 100% { transform: translateY(-140vh) scale(.82); } }
    @keyframes yyBalloonIdle { 0%,100% { transform: translateY(0) rotate(-1.5deg); } 50% { transform: translateY(-6px) rotate(1.5deg); } }
    @keyframes yyFlame { 0%,100% { opacity: 1; } 50% { opacity: .35; } }
    .yy-balloon-wrap:not(.yy-fly) .yy-balloon { animation: yyBalloonIdle 3.2s ease-in-out infinite; transform-origin: 50% 90%; }
    .yy-balloon .yy-flame { animation: yyFlame .25s steps(2, end) infinite; }
    .yy-balloon-wrap.yy-fly .yy-flame { animation-duration: .1s; }
    @keyframes yyBalloonSway { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
    .yy-balloon { width: 124px; pointer-events: none; filter: drop-shadow(0 6px 10px rgba(0,0,0,.22)); }
    .yy-balloon svg { width: 100%; height: auto; display: block; image-rendering: pixelated; }
    .yy-balloon .yy-balloon-hotspot { pointer-events: auto; cursor: pointer; }
    .yy-balloon .yy-balloon-hotspot { -webkit-tap-highlight-color: transparent; outline: none; }

    @media (max-width: 640px) {
      .yy-train-bar { display: none !important; }
      .yy-balloon-wrap:not(.yy-hidden) { display: block; }
        .yy-balloon-wrap { bottom: calc(96px + env(safe-area-inset-bottom, 0px)); right: 10px; }
        .yy-balloon { width: clamp(84px, 28vw, 124px); }
      }
      /* telephone : les boutons des fenetres ne sortent jamais du cadre */
      .yy-clog .yy-mp-btns, .yy-mp-btns { flex-wrap: wrap; justify-content: center; }
      .yy-mp-btns button { min-width: 0; max-width: 100%; }
      @media (max-width: 640px) { .yy-clog .yy-mp-btns button { flex: 1 1 100%; } }
    /* ---------- Screamer Descartes ---------- */
    .yy-scream {
      position: fixed; inset: 0; z-index: 9000; display: flex; align-items: center; justify-content: center;
      background: #000; opacity: 0; pointer-events: none;
    }
    .yy-scream.yy-show { opacity: 1; animation: yy-scream-shake .06s linear infinite; }
    .yy-scream img { width: min(100vw, 100vh); height: auto; }
    @keyframes yy-scream-shake {
      0% { transform: translate(0,0); } 25% { transform: translate(-6px,4px); }
      50% { transform: translate(6px,-4px); } 75% { transform: translate(-4px,-6px); } 100% { transform: translate(0,0); }
    }

    /* ---------- Mode chaos ---------- */
    .yy-chaos { position: fixed; inset: 0; z-index: 8000; opacity: 0; pointer-events: none; background: #000; transition: opacity .4s ease; overflow: hidden; }
    .yy-chaos.yy-show { opacity: 1; }
    .yy-chaos-flash { position: absolute; inset: 0; background: #b3140c; opacity: 0;
      animation: yy-chaos-pulse 2.4s ease-in-out infinite; } /* pulsation plafonnee : pas de vrai strobe (epilepsie) */
    @keyframes yy-chaos-pulse { 0%, 100% { opacity: 0; } 50% { opacity: .22; } }
    .yy-chaos-smoke { position: absolute; width: 220px; height: 220px; border-radius: 50%;
      background: radial-gradient(circle, rgba(90,90,90,.55) 0%, rgba(60,60,60,0) 70%);
      filter: blur(4px); animation: yy-chaos-drift 11s ease-in-out infinite; }
    @keyframes yy-chaos-drift { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(40px,-60px) scale(1.3); } 100% { transform: translate(-20px,10px) scale(1); } }
    .yy-chaos-shape { position: absolute; opacity: .85; }
    .yy-chaos-cone, .yy-chaos-barrier { position: absolute; width: 60px; image-rendering: pixelated; opacity: .95; }
    .yy-chaos-cone svg, .yy-chaos-barrier svg { width: 100%; height: auto; display: block; shape-rendering: crispEdges; }
    .yy-chaos-popup {
      position: fixed; left: 50%; top: 50%; transform: translate(-50%,-50%) scale(.8); z-index: 8500;
      background: #111; color: #ff5a3c; border: 4px solid #ff5a3c; padding: 24px 34px;
      font-family: 'Courier New', Courier, monospace; font-weight: bold; font-size: clamp(16px, 4vw, 26px);
      letter-spacing: 2px; text-align: center; opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s;
      box-shadow: 0 0 30px rgba(255,90,60,.7);
    }
    .yy-chaos-popup.yy-show { opacity: 1; transform: translate(-50%,-50%) scale(1); }


    /* ===== Saisons : sapin, plante, palette ===== */
    .yy-pump[style*="display: none"] { display: none !important; }
    .yy-treebtn { width: 70px; left: 12%; } .yy-plantbtn { width: 58px; left: 12%; }
    .yy-jukebtn { width: 60px; left: auto; right: 12%; } .yy-jukebtn.yy-lit svg { animation: yy-tree-glow 1.1s steps(2, end) infinite alternate; }
    @media (max-width: 600px) { .yy-jukebtn { width: 48px; left: auto; right: 8%; } }
    @media (max-width: 600px) { .yy-treebtn { width: 56px; left: 8%; } .yy-plantbtn { width: 48px; left: 8%; } }
    .yy-treebtn.yy-lit svg { animation: yy-tree-glow 1.1s steps(2, end) infinite alternate; }
    @keyframes yy-tree-glow {
      from { filter: drop-shadow(0 3px 0 rgba(43,29,20,.3)) drop-shadow(0 0 3px rgba(255,80,80,.5)); }
      to   { filter: drop-shadow(0 3px 0 rgba(43,29,20,.3)) drop-shadow(0 0 10px rgba(255,220,90,.95)); } }
    .yy-pal { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 0 0 10px; }
    .yy-sw { width: 34px; height: 34px; border: 3px solid #2b1d14; cursor: pointer; padding: 0; font: bold 16px inherit; color: #2b1d14; background: #fff; box-shadow: 2px 2px 0 #2b1d14; }
    .yy-sw.yy-sel { outline: 3px solid #ffd84a; outline-offset: 2px; transform: translateY(-2px); }
    .yy-dstage { position: relative; background: #1b2a3a; }
    .yy-carve-btn.yy-water { background: #cfe8ff; border-color: #1d5fa8; color: #1d5fa8; box-shadow: 3px 3px 0 #1d5fa8; }
    .yy-drop { position: absolute; top: 4%; width: 8px; height: 12px; background: #4da3ff; border: 2px solid #1d5fa8; border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; opacity: 0; pointer-events: none; animation: yy-drop-fall .9s ease-in forwards; }
    @keyframes yy-drop-fall { 0% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(240px); } }
    /* ---------- Menu debug (159753 + fleches haut/bas/haut/bas) ---------- */
    .yy-debug { position: fixed; inset: 0; z-index: 9500; display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,.75); opacity: 0; pointer-events: none; transition: opacity .25s ease; }
    .yy-debug.yy-show { opacity: 1; pointer-events: auto; }
    .yy-debug-box { max-height: 92vh; overflow-y: auto; background: #f4efe3; border: 4px solid #111; padding: 22px 26px; min-width: min(360px, 86vw);
      box-shadow: inset 3px 3px 0 #ffffff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #111;
      font-family: 'Courier New', Courier, monospace; }
    .yy-debug-box h3 { margin: 0 0 14px; font-size: 14px; letter-spacing: 2px; color: #a3241a; text-transform: uppercase; }
    .yy-debug-box button { display: block; width: 100%; margin-bottom: 8px; text-align: left;
      font-family: inherit; font-size: 13px; color: #111; background: #fff; border: 2px solid #111;
      padding: 8px 12px; cursor: pointer; }
    .yy-debug-box button:hover { background: #ffe9a8; }
    .yy-debug-close { margin-top: 6px; text-align: right; font-size: 12px; color: #555; cursor: pointer; }

    /* ---- Nid : jeu « Tri PRONOTE » ---- */
    .yy-nid-bottom { flex-direction: column; align-items: center; gap: 10px; }
    .yy-nid-game { font: 700 15px 'Courier New', monospace; letter-spacing: .08em; color: #2b1d14; background: #ffd84a; border: 3px solid #2b1d14; padding: 12px 22px; cursor: pointer; box-shadow: 4px 4px 0 #2b1d14; touch-action:pan-x pan-y; }
    .yy-nid-game:active { transform: translate(3px,3px); box-shadow: 1px 1px 0 #2b1d14; }
    .yy-pn { position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column; font-family: 'Courier New', monospace; color: #fff; background: #14102a; }
    .yy-pn[hidden], .yy-pn-modal[hidden] { display: none; }
    .yy-pn-bg { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; pointer-events: none; }
    .yy-pn-top { position: relative; flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; padding-top: calc(10px + env(safe-area-inset-top)); }
    .yy-pn-title { font-weight: 700; letter-spacing: .12em; font-size: .95rem; text-align: center; color: #ffe08a; text-shadow: 2px 2px 0 #2b1d14; }
    .yy-pn-title span { display: block; font-size: .72rem; color: #d6f2ff; }
    .yy-pn-sueur { font-size: .68rem; color: #ffe08a; text-align: right; max-width: 30%; line-height: 1.25; }
    .yy-pn-btn { font: 700 13px 'Courier New', monospace; letter-spacing: .05em; color: #2b1d14; background: #f4efe3; border: 3px solid #2b1d14; padding: 8px 12px; cursor: pointer; box-shadow: 3px 3px 0 #2b1d14; touch-action:pan-x pan-y; }
    .yy-pn-btn:active { transform: translate(3px,3px); box-shadow: 0 0 0 #2b1d14; } .yy-pn-btn.yy-main { background: #ffd84a; }
    .yy-pn-btn:focus-visible, .yy-pn-card:focus-visible { outline: 3px dashed #ffe08a; outline-offset: 3px; }
    .yy-pn-sun { position: relative; flex: none; display: flex; align-items: center; gap: 10px; padding: 8px 14px 10px; }
    .yy-pn-track { position: relative; flex: 1; height: 14px; background: #120a1c; border: 3px solid #2b1d14; box-shadow: inset 0 0 0 2px #46395c; }
    .yy-pn-fill { height: 100%; width: 0; background: linear-gradient(90deg, #6a3f8a, #ff9a6a, #ffd84a); }
    .yy-pn-sunicon { position: absolute; top: -12px; width: 28px; height: 28px; background-size: 100% 100%; image-rendering: pixelated; }
    #pnTime { font-weight: 700; min-width: 3.2em; text-align: right; color: #ffe08a; }
    #pnTime.yy-late { color: #ff6a6a; animation: yy-pn-blink .5s steps(2) infinite; } @keyframes yy-pn-blink { 50% { opacity: .3; } }
    .yy-pn-scroll { position: relative; flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 12px calc(16px + env(safe-area-inset-bottom)); }
    .yy-pn-wrap { max-width: 860px; margin: 0 auto; }
    .yy-pn-note { margin: 4px 0 10px; padding: 8px 10px; font-size: .78rem; line-height: 1.4; color: #2b1d14; background: #efdcbc; border: 3px solid #2b1d14; box-shadow: 3px 3px 0 #2b1d14; }
    .yy-pn-cols { display: flex; flex-direction: column; gap: 14px; }
    @media (min-width: 760px) { .yy-pn-cols { flex-direction: row; align-items: flex-start; } .yy-pn-board { flex: 1.1; } .yy-pn-clues { flex: 1; } }
    .yy-pn-board { display: flex; flex-direction: column; gap: 6px; }
    .yy-pn-row { display: flex; align-items: stretch; gap: 8px; }
    .yy-pn-time { flex: none; width: 46px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: .85rem; color: #ffe08a; background: #120a1c; border: 3px solid #2b1d14; }
    .yy-pn-card { flex: 1; display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 4px 10px; text-align: left; font: 700 .95rem 'Courier New', monospace; color: #2b1d14; background: var(--c);
      border: 3px solid #2b1d14; box-shadow: inset 3px 3px 0 rgba(255,255,255,.55), inset -3px -3px 0 rgba(0,0,0,.18), 3px 3px 0 #2b1d14; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
    .yy-pn-card.yy-sel { transform: translateY(-3px); box-shadow: inset 3px 3px 0 rgba(255,255,255,.55), inset -3px -3px 0 rgba(0,0,0,.18), 0 0 0 3px #ffd84a, 3px 6px 0 #2b1d14; }
    .yy-pn-em { flex: none; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; font-size: .72rem; background: #2b1d14; color: #fff; }
    .yy-flash { animation: yy-pn-flash .32s steps(2, end); } @keyframes yy-pn-flash { 50% { filter: brightness(1.5); } }
    .yy-ghost { position: fixed; z-index: 30; pointer-events: none; opacity: .92; transform: rotate(-2deg); }
    .yy-pn-clues { background: rgba(20,10,40,.72); border: 3px solid #2b1d14; padding: 10px; box-shadow: 3px 3px 0 #2b1d14; }
    .yy-pn-h { font-weight: 700; letter-spacing: .14em; font-size: .75rem; color: #ffe08a; margin-bottom: 6px; }
    .yy-pn-clues ul { list-style: none; margin: 0 0 10px; padding: 0; }
    .yy-pn-clues li { display: flex; gap: 8px; align-items: flex-start; margin: 6px 0; font-size: .82rem; line-height: 1.35; color: #e6dff5; }
    .yy-pn-clues li.yy-ok { color: #b8f0a0; }
    .yy-pn-chk { flex: none; position: relative; width: 18px; height: 18px; border: 2px solid #8f82a8; background: #120a1c; }
    .yy-ok .yy-pn-chk { background: #2f9a4a; border-color: #b8f0a0; }
    .yy-ok .yy-pn-chk::after { content: ""; position: absolute; left: 2px; top: 7px; width: 2px; height: 2px; background: #fff; box-shadow: 2px 2px 0 #fff, 4px 0 0 #fff, 6px -2px 0 #fff, 8px -4px 0 #fff; }
    .yy-pn-hint { width: 100%; }
    .yy-pn-modal { position: absolute; inset: 0; z-index: 40; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(10,6,20,.6); }
    .yy-pn-box { width: min(420px, 100%); text-align: center; background: #f7f3ea; color: #2a2118; border: 4px solid #2b1d14; box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #2b1d14; padding: 18px; font-family: Georgia, serif; }
    .yy-pn-box h3 { margin: 0 0 8px; font-size: 1rem; letter-spacing: .08em; color: #a3241a; }
    .yy-pn-stars { font-size: 1.9rem; color: #e39a1c; letter-spacing: .1em; text-shadow: 2px 2px 0 #2b1d14; }
    .yy-pn-box p { margin: 8px 0 14px; font-size: .95rem; line-height: 1.45; }
    .yy-pn-mbtns { display: flex; flex-direction: column; gap: 8px; }
    @media (prefers-reduced-motion: reduce) { .yy-pn *, .yy-pn-btn { animation: none !important; } }
    /* ---- Bouton Espace rationnel (gare, fixe en haut a gauche) ---- */
    .yy-rat-btn { position: absolute; top: calc(12px + env(safe-area-inset-top)); right: calc(12px + env(safe-area-inset-right)); z-index: 9; width: 46px; height: 46px; padding: 0; border: 2px solid #111; border-radius: 0; background: #fff; color: #111; cursor: pointer; font: 400 italic 1.7rem/1 Georgia, 'Times New Roman', serif;
      background-image: linear-gradient(#d8d8d2 1px, transparent 1px), linear-gradient(90deg, #d8d8d2 1px, transparent 1px); background-size: 8px 8px; box-shadow: 3px 3px 0 #111; }
    .yy-rat-btn:hover { background-color: #111; color: #fff; background-image: none; }
    .yy-rat-btn:active { transform: translate(2px,2px); box-shadow: 1px 1px 0 #111; }
    .yy-rat-btn:focus-visible { outline: 3px dashed #111; outline-offset: 4px; }
    @media (max-width: 640px) { .yy-rat-btn { width: 42px; height: 42px; font-size: 1.5rem; } }
    /* ---- Journal des modifications : bouton rond pixel art + pop-up ---- */
    .yy-info-btn { position: fixed; top: calc(12px + env(safe-area-inset-top)); left: calc(12px + env(safe-area-inset-left)); z-index: 6; width: 48px; height: 48px; padding: 0; border: 0; cursor: pointer;
      background: var(--yy-info-img) center / 100% 100% no-repeat; image-rendering: pixelated; filter: drop-shadow(2px 3px 0 rgba(0,0,0,.35)); -webkit-tap-highlight-color: transparent; touch-action:pan-x pan-y; }
    .yy-info-btn:hover { background-image: var(--yy-info-img-h); transform: translateY(-2px); }
    .yy-info-btn:active { transform: translate(2px,2px); filter: drop-shadow(0 1px 0 rgba(0,0,0,.35)); }
    .yy-info-btn:focus-visible { outline: 3px dashed #111; outline-offset: 4px; }
    @media (max-width: 640px) { .yy-info-btn { width: 42px; height: 42px; } }
    .yy-clog { position: fixed; inset: 0; z-index: 210; display: none; align-items: center; justify-content: center; padding: 14px; background: rgba(20,12,6,.55); }
    .yy-clog.yy-show { display: flex; animation: yy-clog-in .2s steps(4, end); }
    @keyframes yy-clog-in { from { opacity: 0; } }
    .yy-clog-box { position: relative; width: min(560px, 100%); max-height: calc(100vh - 28px); max-height: calc(100dvh - 28px); display: flex; flex-direction: column; background: #f7f3ea; color: #2a2118; border: 4px solid #2b1d14;
      box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #c9c1b2, 8px 8px 0 #2b1d14; font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; }
    .yy-clog-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 18px 10px; border-bottom: 4px solid #2b1d14; background: #efdcbc; }
    .yy-clog-head h2 { margin: 0; font: 700 1.05rem Georgia, serif; letter-spacing: .08em; text-transform: uppercase; color: #a3241a; }
    .yy-clog-j { position: relative; }
    .yy-clog-j::after { content: ""; position: absolute; inset: -14px -12px; }
    .yy-clog-x { font: 700 14px Georgia, serif; color: #2b1d14; background: #f4efe3; border: 3px solid #2b1d14; padding: 4px 10px; cursor: pointer; box-shadow: 2px 2px 0 #2b1d14; }
    .yy-clog-x:active { transform: translate(2px,2px); box-shadow: 0 0 0 #2b1d14; }
    .yy-clog-body { overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding: 14px 18px 18px; }
    .yy-clog-ver { margin: 0 0 6px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font: 700 .95rem Georgia, serif; }
    .yy-clog-ver small { font: 12px 'Courier New', monospace; color: #8a7a68; }
    .yy-clog-tag { font: 700 .66rem 'Courier New', monospace; letter-spacing: .06em; background: #ffd24a; color: #2b1d14; border: 2px solid #2b1d14; padding: 1px 6px; }
    .yy-clog-body ul { list-style: none; margin: 0 0 18px; padding: 0; }
    .yy-clog-body li { position: relative; padding-left: 16px; margin: 5px 0; font-size: .95rem; line-height: 1.45; }
    .yy-clog-body li::before { content: ""; position: absolute; left: 2px; top: .55em; width: 6px; height: 6px; background: #a3241a; box-shadow: 2px 2px 0 #2b1d14; }
    .yy-clog-body li b { color: #1f4f9a; }
    .yy-clog-ver + ul { margin-bottom: 18px; } .yy-clog-body ul:last-child { margin-bottom: 0; }
    @media (prefers-reduced-motion: reduce) { .yy-clog.yy-show { animation: none; } }
    /* ---- Bouton multijoueur : rond rouge clignotant (pion) sous le bouton Infos + pop-up ---- */
    .yy-mp-btn { position: fixed; top: calc(12px + 48px + 10px + env(safe-area-inset-top)); left: calc(12px + env(safe-area-inset-left)); z-index: 6; width: 48px; height: 48px; padding: 0; border: 0; cursor: pointer;
      background: var(--yy-mp-img) center / 100% 100% no-repeat; image-rendering: pixelated; filter: drop-shadow(2px 3px 0 rgba(0,0,0,.35)); -webkit-tap-highlight-color: transparent; touch-action:pan-x pan-y;
      animation: yy-mp-blink 1.1s steps(1, end) infinite; }
    .yy-mp-btn:hover { background-image: var(--yy-mp-img-h); transform: translateY(-2px); }
    .yy-mp-btn:active { transform: translate(2px,2px); }
    .yy-mp-btn:focus-visible { outline: 3px dashed #111; outline-offset: 4px; }
    @keyframes yy-mp-blink {
      0%   { filter: drop-shadow(2px 3px 0 rgba(0,0,0,.35)) drop-shadow(0 0 7px rgba(255,40,30,.95)) brightness(1.25); }
      50%  { filter: drop-shadow(2px 3px 0 rgba(0,0,0,.35)) brightness(.7) saturate(.85); }
    }
    @media (max-width: 640px) { .yy-mp-btn { width: 42px; height: 42px; top: calc(12px + 42px + 10px + env(safe-area-inset-top)); } }
    .yy-mp-box { width: min(440px, 100%); }
    .yy-mp-body { padding: 16px 18px 18px; font-size: .98rem; line-height: 1.5; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
    .yy-mp-style { font: 700 .88rem 'Courier New', monospace; color: #1f4f9a; }
    .yy-mp-body p { margin: 0 0 10px; }
    .yy-mp-body p b { color: #a3241a; }
    .yy-mp-btns { display: flex; gap: 10px; margin-top: 16px; }
    .yy-mp-go, .yy-mp-back { flex: 1; font: 700 .95rem Georgia, serif; letter-spacing: .06em; text-transform: uppercase; text-align: center; text-decoration: none; padding: 10px 12px; border: 3px solid #2b1d14; cursor: pointer; box-shadow: 3px 3px 0 #2b1d14; }
    .yy-mp-go { background: #d42a1e; color: #fff; }
    .yy-mp-go:hover { background: #ff4a3a; }
    .yy-mp-back { background: #f4efe3; color: #2b1d14; }
    .yy-mp-back:hover { background: #ffd84a; }
    .yy-mp-go:active, .yy-mp-back:active { transform: translate(2px,2px); box-shadow: 1px 1px 0 #2b1d14; }
    .yy-mp-go:focus-visible, .yy-mp-back:focus-visible { outline: 3px dashed #111; outline-offset: 3px; }
    @media (prefers-reduced-motion: reduce) { .yy-mp-btn { animation: none; } }
    /* ---- Boutique de cookies au sucre du canard (gare, sous le tableau des destinations) ---- */
    .yy-sug-btn { position: relative; z-index: 2; display: flex; align-items: center; gap: 16px; width: min(780px, 92vw); min-height: 150px; margin-top: 30px; padding: 46px 22px 18px 20px; text-align: left; cursor: pointer;
      font-family: Georgia, 'Times New Roman', serif; color: #2b1d14; background: #fff3d6; border: 3px solid #111; image-rendering: pixelated; -webkit-tap-highlight-color: transparent;
      box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #e2cfa0, 6px 6px 0 #111; transition: transform .08s steps(2, end), background .12s steps(2, end), box-shadow .08s steps(2, end); }
    .yy-sug-btn:hover { background: #fffaf0; }
    .yy-sug-btn:active { transform: translate(3px, 3px); box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #e2cfa0, 3px 3px 0 #111; }
    .yy-sug-btn:focus-visible { outline: 3px dashed #111; outline-offset: 5px; }
    .yy-sug-awn { position: absolute; left: -6px; right: -6px; top: -14px; height: 34px; pointer-events: none; border: 3px solid #111; box-shadow: 0 4px 0 rgba(0,0,0,.3);
      background: repeating-linear-gradient(90deg, #f4a3c0 0 26px, #ffffff 26px 52px); }
    .yy-sug-awn::after { content: ""; position: absolute; left: -3px; right: -3px; bottom: -15px; height: 12px;
      background: radial-gradient(circle at 13px 0, #f4a3c0 0 12px, transparent 12.5px) 0 0 / 52px 12px repeat-x, radial-gradient(circle at 39px 0, #fff 0 12px, transparent 12.5px) 0 0 / 52px 12px repeat-x; }
    .yy-sug-duck { flex: none; line-height: 0; filter: drop-shadow(2px 2px 0 rgba(43,29,20,.55)); animation: yy-sug-bob 1.6s steps(2, end) infinite; }
    .yy-sug-txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
    .yy-sug-line { font: 11px 'Courier New', Courier, monospace; letter-spacing: 3px; text-transform: uppercase; color: #a3241a; }
    .yy-sug-name { font-size: clamp(1.05rem, 2.6vw, 1.35rem); letter-spacing: .06em; line-height: 1.25; color: #111; }
    .yy-sug-note { font: italic clamp(.85rem, 2vw, 1rem) 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; color: #6b3d1e; }
    .yy-sug-piles { flex: none; display: flex; align-items: flex-end; gap: 6px; line-height: 0; }
    .yy-sug-piles svg { filter: drop-shadow(1px 1px 0 rgba(43,29,20,.55)); }
    .yy-sug-piles svg:nth-child(2) { animation: yy-sug-bob 1.9s steps(2, end) infinite reverse; }
    @keyframes yy-sug-bob { 50% { transform: translateY(-3px); } }
    @media (max-width: 520px) { .yy-sug-piles { display: none; } .yy-sug-btn { gap: 12px; } }
    .yy-sg-box { width: min(460px, 100%); }
    .yy-sg-scene { position: relative; height: 250px; overflow: hidden; border-bottom: 4px solid #2b1d14; background: linear-gradient(#ffe6ef 0 66%, #c98f56 66% 100%); image-rendering: pixelated; }
    .yy-sg-awn { position: absolute; left: 0; right: 0; top: 0; height: 26px; border-bottom: 4px solid #2b1d14; background: repeating-linear-gradient(90deg, #f4a3c0 0 26px, #ffffff 26px 52px); }
    .yy-sg-bub { position: absolute; left: 50%; top: 40px; transform: translateX(-50%); max-width: 90%; padding: 7px 12px; text-align: center; font: 700 .95rem Georgia, serif; letter-spacing: .03em; color: #2b1d14; background: #fff; border: 3px solid #2b1d14; box-shadow: 3px 3px 0 #2b1d14; }
    .yy-sg-bub::after { content: ""; position: absolute; left: 50%; bottom: -12px; margin-left: -7px; width: 8px; height: 8px; background: #fff; border: 3px solid #2b1d14; border-top: 0; border-left: 0; transform: rotate(45deg) translate(-2px, -2px); }
    .yy-sg-bub.yy-pop { animation: yy-sg-pop .35s steps(4, end); }
    @keyframes yy-sg-pop { 0% { transform: translateX(-50%) scale(.7); } 60% { transform: translateX(-50%) scale(1.12); } }
    .yy-sg-duck { position: absolute; left: 50%; bottom: 74px; margin-left: -49px; line-height: 0; filter: drop-shadow(3px 3px 0 rgba(43,29,20,.45)); animation: yy-sug-bob 1.6s steps(2, end) infinite; }
    .yy-sg-duck.yy-hop { animation: yy-sg-hop .4s steps(5, end); }
    @keyframes yy-sg-hop { 50% { transform: translateY(-18px) rotate(-4deg); } }
    .yy-sg-counter { position: absolute; left: 0; right: 0; bottom: 0; height: 84px; background: #8a5a31; border-top: 4px solid #2b1d14; box-shadow: inset 0 4px 0 #b57a43; display: flex; align-items: flex-start; justify-content: center; }
    .yy-sg-piles { display: flex; gap: 22px; margin-top: -30px; line-height: 0; }
    .yy-sg-piles svg { filter: drop-shadow(2px 2px 0 rgba(43,29,20,.55)); }
    .yy-sg-body { padding: 14px 18px 18px; font-size: .95rem; line-height: 1.45; }
    .yy-sg-body p { margin: 0 0 6px; }
    .yy-sg-body small { color: #8a7a68; font: 12px 'Courier New', monospace; }
    .yy-sg-count { font: 700 .9rem 'Courier New', monospace; color: #a3241a; }
    @media (prefers-reduced-motion: reduce) { .yy-sug-duck, .yy-sug-piles svg, .yy-sg-duck, .yy-sg-bub.yy-pop { animation: none !important; } }
  </style>
  <div class="yy-wrap" id="yyWrap">
    <div class="yy-content" id="yyContent">
      <div class="yy-hit" id="yyHit"></div>
      <div class="yy-train-bar yy-hidden" id="yyTrainBar"><div class="yy-train-scroll" id="yyTrainScroll"></div></div>
      <div class="yy-balloon-wrap yy-hidden" id="yyBalloonWrap">
        <div class="yy-balloon" id="yyBalloon"></div>
      </div>
    </div>
    <canvas id="yyCanvas"></canvas>
    <button type="button" class="yy-info-btn" id="yyInfoBtn" aria-label="Journal des modifications" title="Journal des modifications"></button>
    <div class="yy-clog" id="yyClog" role="dialog" aria-modal="true" aria-labelledby="yyClogTitle"><div class="yy-clog-box">
      <div class="yy-clog-head"><h2 id="yyClogTitle"><span class="yy-clog-j" id="yyClogJ">J</span>ournal des modifications</h2><button type="button" class="yy-clog-x" id="yyClogX" aria-label="Fermer">✕︎</button></div>
      <div class="yy-clog-body">
        <div class="yy-clog-ver">Version 4.6 <span class="yy-clog-tag">NOUVEAU</span><small>21 décembre 2026</small></div>
        <ul>
          <li><b>La faille du sommet en pixel art</b> : la crevasse est redessinée en marches nettes de pixels, avec des rebords clairs côté neige, des gradins de roche et une lueur chaude tout au fond. Plus aucun dégradé lisse.</li>
          <li><b>Les mineurs ont quitté la ville</b> : ils ne traînent plus sur les rampes. Il ne reste que les lutins, le gardien du feu et les maisons.</li>
          <li><b>Les cosmétiques du bazar en multijoueur</b> : le casque champignon, le chapeau de lutin et la cape champignon achetés chez Mirliflore apparaissent maintenant aussi dans les parties à plusieurs, sur la tête et le dos de votre personnage.</li>
          <li><b>L'école de danse des lutins</b> : une nouvelle maison de bois, à l'écart dans la ville, avec parquet ciré, guirlande de fanions et fenêtre éclairée où l'on voit danser. En cliquant dessus, on apprend cinq danses : la danse du farfadet, celle de la luciole, celle du mineur, la ronde des champignons et la danse du brasier.</li>
          <li><b>Cinq nouvelles emotes</b> : chaque danse apprise ajoute une chorégraphie dans la palette d'emotes du multijoueur (touche I). Sauts et demi-tours du farfadet, balancement flottant de la luciole, rythme du pic du mineur, ronde sautillante des champignons, arabesques et pirouette finale du brasier. Les danses non apprises restent verrouillées et renvoient vers l'école.</li>
        </ul>
        <div class="yy-clog-ver">Version 4.5 <small>21 décembre 2026</small></div>
        <ul>
          <li><b>Le brasier de la ville réparé</b> : il ne s'affiche plus comme un rectangle de feu. Les flammes montent normalement autour des bûches, comme sur la page du rituel.</li>
          <li><b>Le pied de la montagne</b> : la maison et le panneau ont disparu, remplacés par une vraie forêt de sapins et d'arbres feuillus dans le style du reste du site.</li>
          <li><b>Une entrée plus discrète</b> : l'excroissance du sommet est remplacée par une simple faille dans la crête, avec des éboulis au pied et une lueur chaude qui en sort.</li>
          <li><b>Des montagnes au fond et des nuages qui bougent</b> : plusieurs chaînes se superposent derrière le massif, et les nuages dérivent lentement dans le ciel.</li>
          <li><b>Les lutins du joueur</b> : les deux images fournies sont placées au hasard sur les rampes de la ville, à des tailles variées. On peut leur parler en cliquant dessus.</li>
          <li><b>Des maisons dans le vide</b> : la partie centrale et sombre de la ville est habitée à son tour, avec des maisons posées sur des piliers de pierre, des lanternes suspendues et deux passerelles qui rejoignent les parois.</li>
          <li><b>Le bazar de Mirliflore</b> : une boutique au centre de la ville, sous un auvent à rayures. On y achète des babioles magiques (boussole des profondeurs, graine de luciole, caillou qui chante, clé de la ville basse, dé à coudre, plume de la montagne) et des cosmétiques exclusifs pour le multijoueur : casque champignon, chapeau de lutin et cape champignon, payés en Gertrudecoins.</li>
        </ul>
        <div class="yy-clog-ver">Version 4.4 <small>21 décembre 2026</small></div>
        <ul>
          <li><b>Une montagne d'un seul tenant</b> : les coupures en plein milieu ont disparu. Le pied, les pentes, la neige et le sommet forment un seul dessin continu, du bas de la page jusqu'en haut.</li>
          <li><b>Le style du site</b> : contours à l'encre sombre, palette et sapins alignés sur le reste du site, avec des couloirs de neige, des blocs de roche et un sentier qui serpente jusqu'au trou.</li>
          <li><b>Le vrai lutin, le vrai brasier</b> : dans la ville, le gardien du feu n'est plus une imitation, c'est l'image du Lutin des flammes, devant le même brasier animé que la page du rituel.</li>
          <li><b>Une ville plus grande</b> : davantage de maisons à flanc de falaise, avec des styles variés (toits à deux pans, toits plats, pointes, appentis), fenêtres à croisillons, portes, lanternes, étais et rampes en bois plus épaisses.</li>
          <li><b>Lutins et mineurs redessinés</b> : les habitants sont plus grands, mieux proportionnés et contourés comme les personnages du reste du site.</li>
        </ul>
        <div class="yy-clog-ver">Version 4.3 <small>21 décembre 2026</small></div>
        <ul>
          <li><b>On peut sortir du brasier</b> : un bouton « Sortir » en haut à droite ramène au site, même une fois le feu allumé. Le brasier lui-même est plus grand.</li>
          <li><b>Le Lutin des flammes parle des trois couches</b> : la couche Article, le monde souterrain supérieur des zglebeulps et le monde des yoleyole. Il s'étire légèrement de haut en bas pendant qu'il parle.</li>
          <li><b>La mongolfière orange</b> : au port, un peu plus à droite de celle de l'île, une mongolfière orange attend. Elle monte aux montagnes enneigées.</li>
          <li><b>Les montagnes enneigées</b> : une page qui se déroule du pied des montagnes jusqu'au sommet, dans le style de la forêt. Près du sommet, un trou dans la roche permet de descendre.</li>
          <li><b>La ville des lutins</b> : une ville souterraine qui se parcourt vers le bas, avec des maisons à flanc de falaise reliées par des rampes en biais, des lutins et des mineurs. Tout en bas, le brasier du Lutin du feu, qui explique qu'il vit ici et que la ville regorge de secrets et de richesses.</li>
        </ul>
        <div class="yy-clog-ver">Version 4.2 <small>21 décembre 2026</small></div>
        <ul>
          <li><b>Le brasier répond de nouveau</b> : cliquer sur le feu allumait rien et la boîte de dialogue ne passait pas à la ligne suivante. Les clics sont réparés, le rituel reste utilisable à la souris comme au doigt.</li>
          <li><b>Plus d'araignées pendant l'incendie</b> : les aracnus ne sont plus dessinés sur l'écran, et les petites flammes au-dessus de chaque bouton disparaissent aussi.</li>
          <li><b>Un seul grand brasier</b> : à la place, un énorme mur de flammes de pixels monte du bas de la page et couvre toute la largeur de l'écran.</li>
          <li><b>L'écran de la nuit pour les aracnus</b> : quand le site brûle, les nuages de points noirs qui forment les textes de l'accueil et de la gare s'effacent et laissent la fenêtre de la nuit, avec écrit « Les aracnus pixelanus fuient les flammes. » Tout revient à la normale une fois le feu éteint.</li>
        </ul>
        <div class="yy-clog-ver">Version 4.1 <small>21 décembre 2026</small></div>
        <ul>
          <li><b>Le Brasier des réalités</b> : après l'écran de vérification d'âge, le premier passage de la journée est accueilli par le Lutin des flammes. La page est noire : il faut l'aider à rallumer le grand brasier qui réchauffe toutes les couches de réalité. Trois stades de cinq clics, et le brasier est allumé pour la journée.</li>
          <li><b>Le 4e stade</b> : continuer à cliquer après l'allumage déclenche les avertissements du Lutin, puis embrase tout le site : un énorme brasier monte du bas de la page, et les nuages de points de l'accueil et de la gare laissent place à l'écran de la nuit, avec « Les aracnus pixelanus fuient les flammes. »</li>
          <li><b>Menu debug</b> (159753 ↑↓↑↓) : trois boutons pour remettre le compteur du jour à zéro, ouvrir la page du brasier tout de suite, ou embraser le site pour tester le 4e stade.</li>
        </ul>
        <div class="yy-clog-ver">Version 4.0 <small>21 décembre 2026</small></div>
        <ul>
          <li><b>Lampes de plafond gratuites</b> : trois modèles dans l'onglet Lumières du magasin de meubles (Lampe de plafond douce, Lampe de plafond chaude, Plafonnier éclatant). Ils sont gratuits et éclairent toute la pièce, du plus doux au plus lumineux. Une seule lampe de plafond suffit à éclairer une pièce sombre.</li>
          <li><b>Lumière des murs corrigée</b> : l'éclairage intérieur est maintenant homogène sur les quatre murs, le sol et le plafond, et plus aucune tache de lumière n'apparaît sur un mur au passage du jour à la nuit. Les vitres prennent aussi la teinte du jour et de la nuit.</li>
          <li><b>Pixelisation et détail identiques</b> entre la maison solo et celle du lobby multijoueur : les textures utilisent désormais le même filtrage dans les deux mondes.</li>
          <li><b>Maison identique dans les deux mondes</b> : le même éclairage de pièce (lampes et lumière du jour par les fenêtres) est appliqué à la maison solo et à la maison du lobby.</li>
          <li><b>Textures nettes dans la maison</b> : fini le flou, les textures du sol, des murs et du plafond sont à nouveau nettes, avec un rendu un peu plus pixelisé (comme le lobby), identique en solo et en multijoueur.</li>
          <li><b>Ping-pong jouable</b> : la caméra se place maintenant juste devant la table, du côté de la pièce, et la table occupe tout l'écran avec la balle bien visible (avant, la vue plongeait de trop loin et on ne voyait presque rien).</li>
        </ul>
        <div class="yy-clog-ver">Version 3.9<small>20 décembre 2026</small></div>
        <ul>
          <li><b>Billard et ping-pong jouables</b> dans la maison du lobby multijoueur : approche la table posée chez toi, appuie sur E puis joue. Au billard, ◀ ▶ pour viser, maintiens TIRER pour doser, relâche pour tirer (billes qui s'entrechoquent, bandes, poches). Au ping-pong, renvoie la balle avec FRAPPER et enchaîne les échanges. Le bouton Sortir (ou Échap) rend la main.</li>
          <li><b>Maison (intérieur)</b> : la pièce était trop sombre et quelques taches de lumière apparaissaient sur les murs ; l'éclairage intérieur est remonté et les fenêtres n'éclaboussent plus les murs.</li>
          <li><b>Maison (sauvegarde)</b> : un meuble posé mais absent du compteur de la maison (billard, ping-pong, etc.) disparaissait au rechargement. Il est désormais conservé et réinscrit tout seul.</li>
          <li><b>Maison (éclairage)</b> : les suspensions au plafond n'éclairaient rien et la lumière d'une lampe traversait les étages. Chaque lampe éclaire maintenant son propre étage, avec une portée plus douce et sans surexposition.</li>
          <li><b>Maison (fenêtres)</b> : les fenêtres sont des sources de lumière (fortes le jour, presque éteintes la nuit) ; le soleil n'éclaire plus l'intérieur à travers les murs, ni le plafond et le plancher de l'étage.</li>
          <li><b>Pixelisation identique</b> entre la maison solo et la maison du lobby multijoueur : même résolution interne, à mi-chemin entre les deux anciens réglages.</li>
          <li><b>Inventaire sur téléphone</b> : cinq appuis en moins de 0,75 seconde (au lieu de quatre en deux secondes) pour éviter les ouvertures involontaires.</li>
          <li><b>Arbres plus réalistes</b> (monde 3D et lobby multijoueur) : tronc évasé avec racines et écorce, branches qui partent du tronc, couronnes faites de plusieurs touffes irrégulières plus sombres dessous et plus claires dessus, pins à étages irréguliers, bouleaux à l'écorce marquée, buissons en touffes. Ils se coupent toujours à la hache.</li>
          <li><b>Lumière moins forte</b> dans le lobby et le monde 3D : lumière ambiante, soleil, halo et étalonnage baissés.</li>
          <li><b>Nuages supprimés</b> du lobby et du monde 3D.</li>
        </ul>
        <div class="yy-clog-ver">Version 3.8<small>20 décembre 2026</small></div>
        <ul>
          <li><b>Lobby multijoueur</b> : refonte graphique dans l'esprit d'un paysage peint à la Guild Wars 2, avec la pixelisation du site. Ciel dégradé en paliers qui change de jour comme de nuit, soleil et lune lumineux, nuages qui dérivent, montagnes lointaines dans la brume, forêt, buissons, massifs de fleurs et herbes autour de l'arène, eau qui scintille, lucioles et pollen, lumière douce (hémisphère), ombres pixelisées, halo lumineux (bloom), vignette et couleurs plus riches. Touche <b>G</b> : qualité 0 (d'origine) / 1 (moyenne) / 2 (élevée). Sur téléphone : moyenne par défaut.</li>
          <li><b>Correction importante (maison)</b> : six meubles de la version 3.7 portaient le même identifiant que des meubles existants (bureau, bibliothèque, armoire, frigo, aquarium, cheminée) et les transformaient en objets de jardin : ils étaient poussés dehors. Les nouveaux meubles sont renommés (bureau avec écran, bibliothèque haute, armoire double, frigo américain, aquarium décoratif, cheminée en pierre), tous les nouveaux meubles se posent bien à l\'intérieur, et les meubles déjà poussés dehors sont automatiquement remis dans la maison à l\'ouverture. Le trophée des pixelanus se pose dedans comme dehors.</li>
          <li><b>Mine</b> : le bouton du chemin de la mine est plus robuste (clic, toucher, message d'erreur explicite) et un bouton « Aller à la mine » existe aussi dans l'inventaire (touche E).</li>
        </ul>
        <div class="yy-clog-ver">Version 3.7<small>20 décembre 2026</small></div>
        <ul>
          <li><b>Potager</b> : pose une « Parcelle de potager » dans le jardin de ta maison (Jardinerie, onglet Accessoires), puis appuie sur F devant elle. 9 carrés de terre, 6 cultures (carotte, blé, tomate, fraise, citrouille, baie yoleyole). Les graines s'achètent par 5 au magasin d'outils du Grand Marché, la terre doit être arrosée pour que ça pousse (4 minutes par arrosage), et les récoltes se revendent ou se rangent dans le coffre. Les cultures continuent de pousser hors ligne.</li>
          <li><b>Atelier 3D</b> : un modélisateur de meubles brique par brique (onglet « Sur mesure » du magasin de meubles). Pose, gomme et peins en touchant les faces, vue qui tourne en glissant, zoom, symétrie, annuler / refaire et modèles de départ (chaise, table, canapé, lampe). Le meuble s'achète pour 1 GC les 5 briques (8 GC minimum) et se place ensuite comme les autres.</li>
          <li><b>Plus de meubles</b> : 19 nouveaux objets (fauteuil club, chaise de bureau, banquette, bureau avec écran, billard, ping-pong, table en verre, bibliothèque, armoire, vitrine, frigo, îlot de cuisine, piano à queue, aquarium animé, cheminée, miroir, borne d'arcade, lampe à lave, cactus, tableau).</li>
          <li><b>Monde 3D et multijoueur</b> : moins de pixelisation, surtout au loin (résolution de rendu plus élevée et textures lissées avec la distance).</li>
          <li><b>Mine</b> : le bouton « chemin de la mine » charge maintenant le module à la demande et affiche un message clair en cas de problème.</li>
        </ul>
        <div class="yy-clog-ver">Version 3.6<small>18 décembre 2026</small></div>
        <ul>
          <li><b>Nuée de pixelanus</b> : devient un calque qui se combine avec un autre effet de particules (chip « Calque » chez le styliste). Les points volent maintenant juste au-dessus du sol, ils ne disparaissent plus dans les tapis ni pendant la marche.</li>
          <li><b>Emotes</b> : le joueur ne peut plus bouger ni sauter pendant une emote (Échap l'annule).</li>
          <li><b>Coffre</b> : le coffre au trésor de ta maison s'ouvre (touche F) et permet de vider ton inventaire d'un clic (32 cases, partagé entre tes coffres).</li>
          <li><b>Lumières de la maison</b> : correction en solo et en multijoueur. Les 4 lampes les plus proches du joueur (et non de la caméra) sur le même étage éclairent la pièce, avec des fondus au lieu de sauts d'intensité.</li>
          <li><b>Poe Toaster</b> : combat beaucoup plus difficile. Plusieurs tartines en même temps, vitesses variables, tartines rapides et croûtonnées (2 coups), toucher dans le vide t'étourdit, et le Poe se protège par moments (toucher à ce moment-là est puni). 20 tartines à repousser, 5 vies.</li>
          <li><b>La mine</b> : nouveau décor dans le style du site (contours sombres, terre chaude, panneau MINE, galeries étayées, lueur de torche).</li>
        </ul>
        <div class="yy-clog-ver">Version 3.5<small>18 décembre 2026</small></div>
        <ul>
          <li><b>Inventaire</b> : 16 cases, piles de 32. Touche <b>E</b> sur le site principal, dans le monde 3D et en multijoueur (en 3D et en multijoueur, E ouvre l'inventaire quand il n'y a rien à utiliser à côté de toi). Sur téléphone : <b>4 appuis sur l'écran en moins de 2 secondes</b>. On y trouve le bouton <b>mode destruction de l'environnement</b> et on peut déplacer, fusionner et jeter les piles.</li>
          <li><b>Outils de Gertrude</b> : une nouvelle boutique du Grand Marché interdimensionnel (emplacement n° 7). Haches (bois, pierre, fer, diamant) et pioches (bois, pierre, fer, diamant, yoleyolite), achetées en Gertrudecoins. On peut aussi y <b>revendre</b> le bois, la pierre et les minerais.</li>
          <li><b>Récolte</b> : avec une hache et le mode destruction, coupe des arbres dans la forêt 2D et dans le monde 3D (ils repoussent). Avec une pioche, mine les rochers du monde 3D et la mine de la grotte : pierre, charbon, sucre, fer, or, diamant et yoleyolite (chaque minerai demande un niveau de pioche).</li>
          <li><b>La grotte de la gare a deux chemins</b> : le chemin du dragon, et le chemin de la <b>mine</b> (roche à creuser, minerais, filon renouvelable, ambiance sombre à la torche).</li>
          <li><b>Poe Toaster</b> : une animation de victoire (feux d'artifice, confettis, grille-pain qui saute, bannière VICTOIRE !) quand on libère les aracnus pixelanus.</li>
          <li><b>Multijoueur</b> : 8 emotes (salut, danse, rire, tristesse, applaudissements, cœur, réflexion, colère) avec une animation du personnage et une bulle au-dessus de la tête, accessibles par le bouton 😀 du chat ou la touche <b>I</b> ; un nouveau minijeu, la <b>chasse aux aracnus</b> (portail IV) dont le score est annoncé dans le chat ; la maison multijoueur utilise maintenant le même système de lumière que la maison solo (lampes qui éclairent la pièce).</li>
        </ul>
        <div class="yy-clog-ver">Version 3.0<small>28 novembre 2026</small></div>
        <ul>
          <li><b>Le grand marche interdimensionnel</b> : nouvelle destination de la gare. Une cite de pierre flottante style Rata Sum, en pixel art : terrasses, pyramides, cristaux tailles, colonnes, palmiers de l'ile des yoleyole, cubes 3D flottants, canards en toge, golems, gong, fontaines, orgue de cristal, sons et musique. 9 emplacements de boutiques a venir.</li>
          <li><b>La fabrique de cookies</b> : un nouveau batiment dans le village (a droite du chateau, et parmi les destinations de la gare). Au kiosque, clique pour cuire tes premiers cookies, puis achete la fabrique pour 1 000 cookies. Si tu en as deja une, tu peux y entrer.</li>
          <li>Dans la fabrique, un vrai cookie clicker : 11 batiments, plus de 70 ameliorations, cookies dores (frenesie, ruee de clics, coup de chance), plus de 60 succes, ascension avec pepites de sucre, production hors ligne et sauvegarde automatique (export / import).</li>
          <li><b>Cadef</b> : au port de Gertrude, un canard coince entre plusieurs dimensions (il est la deux fois sur trois). Clique sur lui : il t'explique son probleme et te propose d'entrer dans son palais infini (pour l'instant, un ecran blanc).</li>
          <li><b>Boucherie du canard</b> : une fois sur quatre, la boutique de la gare est une boucherie qui vend du jambon de cul. Le boucher fait un discours sur le terroir, et on peut y voir un hachoir a cul, une chaise a manivelle et une mini guillotine (clique dessus).</li>
          <li>Dans la boutique de cookies au sucre du canard (gare), un nouveau bouton mene directement a la fabrique de cookies du village.</li>
          <li><b>Telephone</b> : le zoom (pincement, double toucher, zoom au focus des champs) est bloque sur tout le site, y compris dans les jeux et les lieux integres.</li>
        </ul>
        <div class="yy-clog-ver">Version 2.9<small>14 novembre 2026</small></div>
        <ul>
          <li><b>Fungan</b> : une grande ville de champignons au crepuscule (porte, quartier des Cepes, marche aux spores, Grand'Place, mairie, bibliotheque mycologique, tour des spores, taverne). Chaque maison, tour, etal et habitant parle. On y va depuis la maison du mongolfier, en montgolfiere speciale violette. Le quartier du fond est en construction.</li>
          <li><b>Montgolfiere rouge</b> : dans la foret, le canard-cheval est remplace par une montgolfiere rouge (le meme ballon que celui du port) qui emmene a Articleland, avec un vrai decollage au-dessus de la foret.</li>
          <li><b>Chez le mongolfier</b> : en faisant defiler la foret vers la gauche, un petit chemin mene a sa cabane au toit en champignon. Un canard a champignon sur la tete, sa famille, et toutes les montgolfieres du monde. Il vient de Fungan.</li>
          <li><b>Grille-pain de la grotte</b> : quand les tartines mangent les aracnus, ils disparaissent pour de bon de l'accueil et de la gare. A la place, le meme ecran que la nuit : « Les aracnus pixelanus ont ete manges par les toasts. »</li>
          <li><b>Zglebeulps</b> : correctif en ligne. La fissure de l'accueil ne se cache plus a cause des elements ajoutes par l'hebergeur du site (bandeau de cookies, publicites).</li>
          <li><b>Telephone</b> : la maison du mongolfier reste visible a gauche de la foret, et les canards de sa maison sont plus grands.</li>
        </ul>
        <div class="yy-clog-ver">Version 2.8<small>6 novembre 2026</small></div>
        <ul>
          <li><b>Refonte du Nid</b> : le nid devient l'interieur d'une imprimante (gris, vert, noir) a parcourir en glissant : salle des jeux (consoles Tri PRONOTE et L'heure fragile, menu des jeux) et grand nid dans un bourrage papier avec la Reine endormie. Les Aracnus sont des nuages de points noirs. Ambiance tamisee, tete d'impression, barre de scanner, carte pour naviguer.</li>
          <li><b>Evenement aleatoire</b> : une visite sur trois, la fete peut se declencher au milieu du nid : boule a facettes qui descend, faisceaux, piste, confettis, musique 8 bits, Aracnus qui sautent. Impossible a provoquer soi-meme.</li>
          <li><b>Performance</b> : quand un ecran se superpose a un autre (espace rationnel sur la gare, etc.), l'ecran du dessous est decharge (cache et mis en pause) et remplace par un fond blanc.</li>
          <li><b>Nid des Aracnus</b> : nouveau mini-jeu <b>L'heure fragile</b> en 3 heures de reflexes (la sonnerie, l'aiguille fragile, survie en foret de mouchoirs), avec records sauvegardes.</li>
          <li><b>Optimisation</b> : fichier 4 fois plus leger (6 Mo -> 1,5 Mo, portraits recompresses), particules dessinees en un seul trace, animations figees sur les ecrans caches.</li>
          <li><b>Telephone</b> : la zone autour de la dynamic island prend la couleur de l'ecran en dessous (plus d'aplat), la foret ne se defile plus en dehors du decor.</li>
          <li><b>Articleland</b> : cliquer sur la gare mene directement a la gare, sans passer par la foret.</li>
          <li><b>Montgolfiere de l'accueil</b> : meme ballon que celui du port, qui flotte doucement, avec flamme et un decollage plus long.</li>
        </ul>
        <div class="yy-clog-ver">Version 2.7<small>31 octobre 2026</small></div>
        <ul>
          <li><b>Guide Gerard</b> : reste en bas a droite du port. Touchez-le, choisissez une destination, il vous montre sur quoi cliquer (fleche jaune ou bouton Gare qui clignote).</li>
          <li><b>Port</b> : montgolfiere du vol vers l'ile identique a celle du port, quai prolonge sous la montgolfiere (plus de terre), boutons et etiquettes retires : on explore en glissant.</li>
          <li><b>Le port de Gertrude</b> : l'ocean de meduses et l'ile des yoleyole sont regroupes en une seule destination. On parcourt le port en glissant : sous-marin (puits de meduses) a gauche, montgolfiere (ile) a droite.</li>
          <li><b>Office du tourisme</b> : Gerard, le seul employe, donne 9 guides de navigation a collecter (sauvegardes dans le navigateur).</li>
        </ul>
        <div class="yy-clog-ver">Version 2.6<small>30 octobre 2026</small></div>
        <ul>
          <li><b>La boutique du Pere Noel</b> : du 1er decembre au 1er janvier, le bouton de la revolution devient la boutique du Pere Noel (neige sur l'auvent, guirlandes qui clignotent, cadeaux, bonnet et cannes a sucre).</li>
          <li>Mais ce Pere Noel n'est pas tres net : il emprunte les jouets de Dave pour les « tester », cligne de l'oeil un peu trop souvent et prepare sa biere avec un grand trait de lait. Dialogue passable, scene en pixel art avec sapin, fenetre enneigee et caisses « 18+ ».</li>
          <li>Pour sortir : prendre le cadeau qu'il propose (ou le bouton Partir). Ensuite, il neige sur le site et ta souris laisse une traine de flocons et de bonbons, jusqu'au rafraichissement (ou au bouton « Arreter la neige »).</li>
          <li>Menu debug (159753↑︎↓︎↑︎↓︎) : deux nouveaux boutons pour forcer la boutique de Noel ou la neige.</li>
        </ul>
        <div class="yy-clog-ver">Version 2.5<small>26 octobre 2026</small></div>
        <ul>
          <li><b>DJ Dracula</b> : un jeu de rythme dans le Dracula's Club. Quatre pistes lumineuses, des notes qui tombent en musique, des combos, une salle a garder chaude. Rang final de C a S et record sauvegarde. Touches D F J K ou touche directement les pistes.</li>
          <li><b>Le Bar a sang</b> : tu es barman. Les clients (vampire, fantome, canard, citrouille) commandent des cocktails absurdes comme le « Nutella-Sang » ou la « Soupe de mouche glacee ». Ajoute les ingredients dans l'ordre : apres quelques clients, la recette disparait, retiens-la ! Trois clients furieux et c'est la porte.</li>
          <li>Les deux boutons sont en bas de l'ecran du club, au-dessus du bouton de retour.</li>
          <li>Correctif : les boutons de depart et de service etaient hors ecran sur telephone. Les cadres de jeu sont plus grands et les ecrans de depart et de fin s'affichent par-dessus le jeu.</li>
          <li>Aux platines, les bandes (pistes) sont plus larges : elles prennent toute la largeur de l'ecran, avec des notes plus grosses et une zone de frappe plus haute.</li>
        </ul>
        <div class="yy-clog-ver">Version 2.4<small>25 octobre 2026</small></div>
        <ul>
          <li><b>La Forge</b> : clique dessus dans Articleland pour defier le <b>forgeron</b> dans un duel en pixel art. Pare son marteau, esquive ses braises, frappe quand il se decouvre. Si tu gagnes, il te donne une <b>epee</b>.</li>
          <li>L'epee est <b>enregistree dans la memoire du navigateur</b> : tu la gardes meme si tu fermes le site.</li>
          <li>Avec l'epee, va voir <b>Mamie Momo</b> sur l'ile : tu pourras defier <b>Christophe Colomb</b> sur la plage (attention a ses feintes !).</li>
          <li>Le duel se joue avec trois gros boutons sur telephone, ou au clavier (A, Z, E / fleches).</li>
          <li>Correctif telephone : la gare ne se bloque plus pendant le defilement (la barre d'adresse qui bougeait declenchait une reconstruction).</li>
          <li>Correctif telephone : le jeu des tuyaux de Dove s'affiche beaucoup plus grand, avec des commandes plus compactes.</li>
        </ul>
        <div class="yy-clog-ver">Version 2.3<small>23 octobre 2026</small></div>
        <ul>
          <li><b>L'exterieur du Dracula's Club</b> est refait en pixel art : facade gothique en pierre avec pignon d'ardoises, gargouilles, vitraux qui scintillent, arche de neon rose autour de la grande porte, chauve-souris neon, torches, poteaux de velours et tapis rouge.</li>
          <li>L'enseigne a des ampoules qui clignotent, et le neon respire doucement.</li>
        </ul>
        <div class="yy-clog-ver">Version 2.2<small>23 octobre 2026</small></div>
        <ul>
          <li><b>L'interieur du Dracula's Club</b> est refait en pixel art : mur de briques et neons, piste de danse carrelee qui clignote, boule a facettes, projecteurs, chauves-souris.</li>
          <li>Dracula est aux platines sur l'estrade (enceintes qui pulsent, egaliseur, vinyles qui tournent), un bar avec bouteilles et tabourets, des tables a bougies, un cercueil, et des danseurs : vampires, fantomes, un canard et une citrouille.</li>
        </ul>
        <div class="yy-clog-ver">Version 2.1<small>23 octobre 2026</small></div>
        <ul>
          <li><b>L'Espace rationnel</b> : un petit bouton π en haut a droite de la gare (il suit le defilement de la page), avec un pop-up d'avertissement a l'entree, pour aider les personnes rationnelles qui s'egareraient ici.</li>
          <li>Formules mathematiques, figures geometriques parfaitement alignees, un Pythagore a manipuler et un cercle trigonometrique anime.</li>
          <li>On y decouvre que c'est le <b>dernier endroit rationnel</b> du site : <b>Descartes</b>, devenu fou a force de frequenter les Yole Yole, l'a cree lui-meme. Dialogue passable.</li>
        </ul>
        <div class="yy-clog-ver">Version 2.0<small>23 octobre 2026</small></div>
        <ul>
          <li><b>Le bouton de la revolution</b> : un nouveau stand dans le tableau des destinations de la gare, decore et anime (drapeaux rouges, etoiles, faucille et marteau, auvent de boutique).</li>
          <li>Clique dessus pour tomber sur <b>Lenine</b>, qui t'invite a faire la revolution sous acide, puis vomit des fleurs en abondance. Seule sortie : prendre le carton de LSD qu'il te propose.</li>
          <li>De retour sur le site, ta navigation est entravee par des effets psychedeliques et ta souris laisse une trainee de fleurs.</li>
          <li>Le stand n'apparait que les <b>jours pairs</b> de mai, octobre, janvier et mars. Le reste du temps : un simple bouton blanc vide, qui rappelle les dates d'arrivee de Lenine.</li>
          <li>Reviens 3 fois dans le stand le meme jour et Lenine se transforme tres epiquement en <b>Lenone</b>.</li>
          <li>Active le stand avec le menu de debug <b>159753↑︎↓︎↑︎↓︎</b>.</li>
        </ul>
        <div class="yy-clog-ver">Version 1.9<small>21 octobre 2026</small></div>
        <ul>
          <li><b>La plomberie de Dove</b> : un mini-jeu dans la Taverne de Dove. Les canalisations sont bouchees : dirige l'armee des Aracnus Nutellanus pour pousser les bouchons, colmater les fuites et faire couler l'eau jusqu'au verre de Dracula.</li>
          <li>8 niveaux de casse-tete, annulation des coups, controles au clavier, au doigt ou avec la croix directionnelle.</li>
          <li>Le bouton "Tuyaux" est en haut de l'ecran sur ordinateur et en bas a droite sur telephone.</li>
        </ul>
        <div class="yy-clog-ver">Version 1.8<small>21 octobre 2026</small></div>
        <ul>
          <li><b>Joser le cailloux</b> : une chance sur trois de le croiser dans Articleland et dans la gare, ou il se pose sur le haut de la Destination 3. Trois dialogues possibles, dont une invitation a visiter sa maison.</li>
          <li><b>La maison de Joser</b>, en pixel art comme celle d'Armalde : ambiance tamisee, lampe, bougie, bibliotheque pleine de livres, cadres, valise, tapis, et Joser sur la table.</li>
          <li>Un <b>globe interactif</b> : les pays visites sont en rouge (France, Italie, Angleterre, Pays de Galles, Espagne). Tourne-le, zoome (molette, pincement ou boutons) et clique sur un pays.</li>
          <li>L'<b>album photo</b> (le livre vert) est deja sur la table : il se remplira plus tard.</li>
          <li>Sur <b>telephone</b>, la maison a sa propre composition en hauteur. Sur <b>grand ecran</b>, la piece s'elargit (porte, cheminee, etageres, lampadaire) pour occuper tout l'ecran.</li>
          <li>La <b>maison d'Armalde</b> s'elargit aussi sur grand ecran : plus de bords vides, la piece se prolonge avec porte, cheminee, portemanteau et etageres.</li>
        </ul>
        <div class="yy-clog-ver">Version 1.7<small>20 octobre 2026</small></div>
        <ul>
          <li><b>L'Atelier de Dave</b>, un mini-jeu dans le sex shop : fabrique l'article commande par Dracula (taille, epaisseur, couleur et bonus comme poilu ou pointu).</li>
          <li>Plus ton article colle a la commande, plus tu gagnes de points. Attention aux bonus interdits !</li>
          <li>5 commandes par partie, un rang final et un record sauvegarde.</li>
        </ul>
        <div class="yy-clog-ver">Version 1.6<small>20 octobre 2026</small></div>
        <ul>
          <li>Un <b>premier mini-jeu dans le nid</b> des Aracnus pixelanus : <b>Tri PRONOTE</b>. Remets l'emploi du temps dans le bon ordre avant le lever du soleil !</li>
          <li>Touche une matiere puis une autre pour les echanger, ou fais-les glisser. Les indices se cochent tout seuls.</li>
          <li>Les niveaux montent en difficulte et tu recoltes de la <b>sueur d'Aracnus</b>.</li>
        </ul>
        <div class="yy-clog-ver">Version 1.5<small>20 octobre 2026</small></div>
        <ul>
          <li>Ce <b>journal des modifications</b>, juste ici.</li>
          <li>La <b>bibliotheque d'Armalde</b> est integree au jeu : plus de lien externe, et un bouton retour pour revenir a la maison du sage.</li>
          <li>Les livres « Marre aux canards » et « S*x shop » s'ouvrent dans le jeu, avec un bouton <b>Retour a la bibliotheque</b>.</li>
          <li>La <b>maison du vieux sage</b> est redessinee sur telephone, avec de grandes bibliotheques de chaque cote.</li>
          <li>Les fleches des boutons « Passer » restent des fleches (plus d'emojis) sur telephone.</li>
        </ul>
        <div class="yy-clog-ver">Version 1.4<small>20 octobre 2026</small></div>
        <ul>
          <li>Sur telephone, <b>glisse vers le cote</b> pour passer du village a l'hippodrome.</li>
          <li><b>Dave</b> a retrouve la parole : « Dracula m'a presque tout pris… ».</li>
          <li>Le canard de la gare est un peu plus gros sur telephone, et la zone blanche au scroll rapide a disparu.</li>
        </ul>
        <div class="yy-clog-ver">Version 1.3<small>20 octobre 2026</small></div>
        <ul>
          <li><b>Articleland</b> en pixel art : sol pave, fleurs, mare aux canards, papillons et ombres de nuages.</li>
          <li>Infobulles sur les batiments, dialogues avec portrait, fontaine a voeux, raccourcis clavier.</li>
          <li>L'interieur du <b>sex shop de Dave</b> en pixel art : neon, etageres en bois et sol carrele.</li>
        </ul>
      </div>
    </div></div>
    <button type="button" class="yy-mp-btn" id="yyMpBtn" aria-label="Mode multijoueur" title="Mode multijoueur"></button>
    <div class="yy-clog" id="yyMp" role="dialog" aria-modal="true" aria-labelledby="yyMpTitle"><div class="yy-clog-box yy-mp-box">
      <div class="yy-clog-head"><h2 id="yyMpTitle">Mode multijoueur</h2><button type="button" class="yy-clog-x" id="yyMpX" aria-label="Fermer">✕︎</button></div>
      <div class="yy-mp-body">
        <p>Ce bouton ouvre l'acces au <b>mode multijoueur</b> du jeu.</p>
        <p>On y retrouve plusieurs <b>minijeux jouables a plusieurs</b>, a faire entre amis (ou entre Yole Yole).</p>
        <p>Avant de rejoindre, passe voir le <b>styliste du chateau d'Articleland</b> : il te laisse choisir ton <b>pseudo</b>, l'<b>apparence</b> de ton personnage et des <b>effets de particules</b> autour de toi. Tout est garde dans la memoire de ton navigateur.</p>
        <p><small>Chemin : Gare, La foret, Articleland, puis le Chateau.</small></p>
        <p class="yy-mp-style" id="yyMpStyle"></p>
        <div class="yy-mp-btns">
          <a class="yy-mp-go" id="yyMpGo" href="multijoueur/index.html">Rejoindre</a>
          <button type="button" class="yy-mp-back" id="yyMpBack">Retour</button>
        </div>
      </div>
    </div></div>
    <div class="yy-clog" id="yySg" role="dialog" aria-modal="true" aria-labelledby="yySgTitle"><div class="yy-clog-box yy-sg-box">
      <div class="yy-clog-head"><h2 id="yySgTitle">Cookies au sucre</h2><button type="button" class="yy-clog-x" id="yySgX" aria-label="Fermer">✕︎</button></div>
      <div class="yy-sg-scene">
        <div class="yy-sg-awn"></div>
        <div class="yy-sg-bub" id="yySgBub">Duuuu SuuuUUUuuuCrrre</div>
        <div class="yy-sg-duck" id="yySgDuck"></div>
        <div class="yy-sg-counter"><div class="yy-sg-piles" id="yySgPiles"></div></div>
      </div>
      <div class="yy-sg-body">
        <p>Ici, un canard vend des cookies au sucre. Ce sont en fait des <b>tas de sucre avec des pepites de chocolat</b>.</p>
        <p><small>Prix : un tas de sucre par cookie. Le canard ne rend pas la monnaie.</small></p>
        <p class="yy-sg-count" id="yySgCount">Cookies achetes : 0</p>
        <div class="yy-mp-btns">
          <button type="button" class="yy-mp-go" id="yySgBuy">Acheter un cookie</button>
          <button type="button" class="yy-mp-go" id="yySgFactory">Aller a la fabrique de cookies</button>
          <button type="button" class="yy-mp-back" id="yySgBack">Retour</button>
        </div>
      </div>
    </div></div>
    <div class="yy-welcome" id="yyWelcome"><div class="yy-welcome-box">
      <h2>Bienvenue</h2>
      <p>Bienvenue sur le site des yole yole , se site permet aux Yole Yole et aux meduses/canards de cree un monde coherent pour leurs esprits parfaitement normaux , dans lequel il serais possible pour eux de conserver leurs art et <s>delires</s> reflexions.</p>
      <button class="yy-welcome-ok" id="yyWelcomeOk">OK</button>
    </div></div>
    <div class="yy-sign-overlay yy-sign-overlay--home yy-hidden" id="yyHomeSign">
      <div class="yy-sign-panel">
        <div class="yy-sign-post"></div>
        <div class="yy-sign-line">Les aracnus pixelanus</div>
        <div class="yy-sign-line">sont au nid.</div>
      </div>
    </div>
    <div class="yy-blank" id="yyBlank"><div class="yy-info" id="yyInfo"></div></div>

    <div class="yy-gare" id="yyGare">
      <button type="button" class="yy-rat-btn" id="yyRatBtn" aria-label="Espace rationnel" title="Espace rationnel">π</button>
      <div class="yy-gare-inner" id="yyGareInner">
        <div class="yy-gare-title-slot" id="yyGareTitleSlot">
          <canvas id="yyGareCanvas"></canvas><div class="yy-bfly f1" style="color:#ff7aa8;animation-duration:26s;animation-delay:-4s"><svg viewBox="0 0 9 6" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="1" y="0" width="3" height="3" fill="currentColor"/><rect x="2" y="3" width="2" height="2" fill="currentColor"/><rect x="5" y="0" width="3" height="3" fill="currentColor"/><rect x="5" y="3" width="2" height="2" fill="currentColor"/><rect x="2" y="1" width="1" height="1" fill="#fff"/><rect x="6" y="1" width="1" height="1" fill="#fff"/><rect x="4" y="0" width="1" height="5" fill="#2b1d14"/></svg></div><div class="yy-bfly f2" style="color:#ff9a2e;animation-duration:30s;animation-delay:-9s"><svg viewBox="0 0 9 6" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="1" y="0" width="3" height="3" fill="currentColor"/><rect x="2" y="3" width="2" height="2" fill="currentColor"/><rect x="5" y="0" width="3" height="3" fill="currentColor"/><rect x="5" y="3" width="2" height="2" fill="currentColor"/><rect x="2" y="1" width="1" height="1" fill="#fff"/><rect x="6" y="1" width="1" height="1" fill="#fff"/><rect x="4" y="0" width="1" height="5" fill="#2b1d14"/></svg></div><div class="yy-bfly f1" style="color:#5aa8ff;animation-duration:34s;animation-delay:-17s"><svg viewBox="0 0 9 6" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="1" y="0" width="3" height="3" fill="currentColor"/><rect x="2" y="3" width="2" height="2" fill="currentColor"/><rect x="5" y="0" width="3" height="3" fill="currentColor"/><rect x="5" y="3" width="2" height="2" fill="currentColor"/><rect x="2" y="1" width="1" height="1" fill="#fff"/><rect x="6" y="1" width="1" height="1" fill="#fff"/><rect x="4" y="0" width="1" height="5" fill="#2b1d14"/></svg></div><div class="yy-bfly f2" style="color:#ffd84a;animation-duration:24s;animation-delay:-2s"><svg viewBox="0 0 9 6" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="1" y="0" width="3" height="3" fill="currentColor"/><rect x="2" y="3" width="2" height="2" fill="currentColor"/><rect x="5" y="0" width="3" height="3" fill="currentColor"/><rect x="5" y="3" width="2" height="2" fill="currentColor"/><rect x="2" y="1" width="1" height="1" fill="#fff"/><rect x="6" y="1" width="1" height="1" fill="#fff"/><rect x="4" y="0" width="1" height="5" fill="#2b1d14"/></svg></div><div class="yy-bfly f1" style="color:#b07aff;animation-duration:28s;animation-delay:-12s"><svg viewBox="0 0 9 6" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="1" y="0" width="3" height="3" fill="currentColor"/><rect x="2" y="3" width="2" height="2" fill="currentColor"/><rect x="5" y="0" width="3" height="3" fill="currentColor"/><rect x="5" y="3" width="2" height="2" fill="currentColor"/><rect x="2" y="1" width="1" height="1" fill="#fff"/><rect x="6" y="1" width="1" height="1" fill="#fff"/><rect x="4" y="0" width="1" height="5" fill="#2b1d14"/></svg></div>
          <div class="yy-sign-overlay yy-sign-overlay--gare yy-hidden" id="yyGareSign">
            <div class="yy-sign-panel">
              <div class="yy-sign-post"></div>
              <div class="yy-sign-line">Les aracnus pixelanus</div>
              <div class="yy-sign-line">sont au nid.</div>
            </div>
          </div>
        </div>
        <div class="yy-board-zone" id="yyBoardZone"><div class="yy-band"></div><div class="yy-duck"><div class="yy-coin">Coin !</div><div class="yy-duck-f"><svg viewBox="0 0 15 14" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="6" y="0" width="1" height="1" fill="#2b1d14"/><rect x="7" y="0" width="1" height="1" fill="#2b1d14"/><rect x="8" y="0" width="1" height="1" fill="#2b1d14"/><rect x="5" y="1" width="1" height="1" fill="#2b1d14"/><rect x="6" y="1" width="1" height="1" fill="#52d16a"/><rect x="7" y="1" width="1" height="1" fill="#52d16a"/><rect x="8" y="1" width="1" height="1" fill="#52d16a"/><rect x="9" y="1" width="1" height="1" fill="#1f9a45"/><rect x="10" y="1" width="1" height="1" fill="#2b1d14"/><rect x="5" y="2" width="1" height="1" fill="#2b1d14"/><rect x="6" y="2" width="1" height="1" fill="#52d16a"/><rect x="7" y="2" width="1" height="1" fill="#111"/><rect x="8" y="2" width="1" height="1" fill="#52d16a"/><rect x="9" y="2" width="1" height="1" fill="#1f9a45"/><rect x="10" y="2" width="1" height="1" fill="#2b1d14"/><rect x="11" y="2" width="1" height="1" fill="#f58a1f"/><rect x="12" y="2" width="1" height="1" fill="#f58a1f"/><rect x="13" y="2" width="1" height="1" fill="#2b1d14"/><rect x="5" y="3" width="1" height="1" fill="#2b1d14"/><rect x="6" y="3" width="1" height="1" fill="#1f9a45"/><rect x="7" y="3" width="1" height="1" fill="#1f9a45"/><rect x="8" y="3" width="1" height="1" fill="#1f9a45"/><rect x="9" y="3" width="1" height="1" fill="#1f9a45"/><rect x="10" y="3" width="1" height="1" fill="#2b1d14"/><rect x="11" y="3" width="1" height="1" fill="#2b1d14"/><rect x="12" y="3" width="1" height="1" fill="#2b1d14"/><rect x="13" y="3" width="1" height="1" fill="#2b1d14"/><rect x="6" y="4" width="1" height="1" fill="#2b1d14"/><rect x="7" y="4" width="1" height="1" fill="#fff"/><rect x="8" y="4" width="1" height="1" fill="#fff"/><rect x="9" y="4" width="1" height="1" fill="#fff"/><rect x="10" y="4" width="1" height="1" fill="#2b1d14"/><rect x="2" y="5" width="1" height="1" fill="#2b1d14"/><rect x="3" y="5" width="1" height="1" fill="#2b1d14"/><rect x="5" y="5" width="1" height="1" fill="#2b1d14"/><rect x="6" y="5" width="1" height="1" fill="#ffd84a"/><rect x="7" y="5" width="1" height="1" fill="#ffd84a"/><rect x="8" y="5" width="1" height="1" fill="#ffd84a"/><rect x="9" y="5" width="1" height="1" fill="#ffd84a"/><rect x="10" y="5" width="1" height="1" fill="#ffd84a"/><rect x="11" y="5" width="1" height="1" fill="#2b1d14"/><rect x="1" y="6" width="1" height="1" fill="#2b1d14"/><rect x="2" y="6" width="1" height="1" fill="#fff"/><rect x="3" y="6" width="1" height="1" fill="#fff"/><rect x="4" y="6" width="1" height="1" fill="#2b1d14"/><rect x="5" y="6" width="1" height="1" fill="#2b1d14"/><rect x="6" y="6" width="1" height="1" fill="#ffd84a"/><rect x="7" y="6" width="1" height="1" fill="#ffd84a"/><rect x="8" y="6" width="1" height="1" fill="#ffd84a"/><rect x="9" y="6" width="1" height="1" fill="#ffd84a"/><rect x="10" y="6" width="1" height="1" fill="#ffd84a"/><rect x="11" y="6" width="1" height="1" fill="#ffd84a"/><rect x="12" y="6" width="1" height="1" fill="#2b1d14"/><rect x="0" y="7" width="1" height="1" fill="#2b1d14"/><rect x="1" y="7" width="1" height="1" fill="#fff"/><rect x="2" y="7" width="1" height="1" fill="#fff"/><rect x="3" y="7" width="1" height="1" fill="#fff"/><rect x="4" y="7" width="1" height="1" fill="#ffd84a"/><rect x="5" y="7" width="1" height="1" fill="#ffd84a"/><rect x="6" y="7" width="1" height="1" fill="#ffd84a"/><rect x="7" y="7" width="1" height="1" fill="#ffd84a"/><rect x="8" y="7" width="1" height="1" fill="#ffd84a"/><rect x="9" y="7" width="1" height="1" fill="#ffd84a"/><rect x="10" y="7" width="1" height="1" fill="#ffd84a"/><rect x="11" y="7" width="1" height="1" fill="#ffd84a"/><rect x="12" y="7" width="1" height="1" fill="#ffd84a"/><rect x="13" y="7" width="1" height="1" fill="#2b1d14"/><rect x="0" y="8" width="1" height="1" fill="#2b1d14"/><rect x="1" y="8" width="1" height="1" fill="#ffd84a"/><rect x="2" y="8" width="1" height="1" fill="#ffd84a"/><rect x="3" y="8" width="1" height="1" fill="#ffd84a"/><rect x="4" y="8" width="1" height="1" fill="#ffd84a"/><rect x="5" y="8" width="1" height="1" fill="#e3a31c"/><rect x="6" y="8" width="1" height="1" fill="#e3a31c"/><rect x="7" y="8" width="1" height="1" fill="#ffd84a"/><rect x="8" y="8" width="1" height="1" fill="#ffd84a"/><rect x="9" y="8" width="1" height="1" fill="#ffd84a"/><rect x="10" y="8" width="1" height="1" fill="#ffd84a"/><rect x="11" y="8" width="1" height="1" fill="#ffd84a"/><rect x="12" y="8" width="1" height="1" fill="#ffd84a"/><rect x="13" y="8" width="1" height="1" fill="#2b1d14"/><rect x="0" y="9" width="1" height="1" fill="#2b1d14"/><rect x="1" y="9" width="1" height="1" fill="#ffd84a"/><rect x="2" y="9" width="1" height="1" fill="#ffd84a"/><rect x="3" y="9" width="1" height="1" fill="#ffd84a"/><rect x="4" y="9" width="1" height="1" fill="#e3a31c"/><rect x="5" y="9" width="1" height="1" fill="#e3a31c"/><rect x="6" y="9" width="1" height="1" fill="#e3a31c"/><rect x="7" y="9" width="1" height="1" fill="#ffd84a"/><rect x="8" y="9" width="1" height="1" fill="#ffd84a"/><rect x="9" y="9" width="1" height="1" fill="#fff3a6"/><rect x="10" y="9" width="1" height="1" fill="#fff3a6"/><rect x="11" y="9" width="1" height="1" fill="#ffd84a"/><rect x="12" y="9" width="1" height="1" fill="#ffd84a"/><rect x="13" y="9" width="1" height="1" fill="#2b1d14"/><rect x="1" y="10" width="1" height="1" fill="#2b1d14"/><rect x="2" y="10" width="1" height="1" fill="#ffd84a"/><rect x="3" y="10" width="1" height="1" fill="#ffd84a"/><rect x="4" y="10" width="1" height="1" fill="#ffd84a"/><rect x="5" y="10" width="1" height="1" fill="#e3a31c"/><rect x="6" y="10" width="1" height="1" fill="#e3a31c"/><rect x="7" y="10" width="1" height="1" fill="#ffd84a"/><rect x="8" y="10" width="1" height="1" fill="#fff3a6"/><rect x="9" y="10" width="1" height="1" fill="#fff3a6"/><rect x="10" y="10" width="1" height="1" fill="#fff3a6"/><rect x="11" y="10" width="1" height="1" fill="#fff3a6"/><rect x="12" y="10" width="1" height="1" fill="#ffd84a"/><rect x="13" y="10" width="1" height="1" fill="#2b1d14"/><rect x="2" y="11" width="1" height="1" fill="#2b1d14"/><rect x="3" y="11" width="1" height="1" fill="#ffd84a"/><rect x="4" y="11" width="1" height="1" fill="#ffd84a"/><rect x="5" y="11" width="1" height="1" fill="#ffd84a"/><rect x="6" y="11" width="1" height="1" fill="#ffd84a"/><rect x="7" y="11" width="1" height="1" fill="#ffd84a"/><rect x="8" y="11" width="1" height="1" fill="#ffd84a"/><rect x="9" y="11" width="1" height="1" fill="#ffd84a"/><rect x="10" y="11" width="1" height="1" fill="#ffd84a"/><rect x="11" y="11" width="1" height="1" fill="#ffd84a"/><rect x="12" y="11" width="1" height="1" fill="#ffd84a"/><rect x="13" y="11" width="1" height="1" fill="#2b1d14"/><rect x="3" y="12" width="1" height="1" fill="#2b1d14"/><rect x="4" y="12" width="1" height="1" fill="#2b1d14"/><rect x="5" y="12" width="1" height="1" fill="#2b1d14"/><rect x="6" y="12" width="1" height="1" fill="#2b1d14"/><rect x="7" y="12" width="1" height="1" fill="#2b1d14"/><rect x="8" y="12" width="1" height="1" fill="#2b1d14"/><rect x="9" y="12" width="1" height="1" fill="#2b1d14"/><rect x="10" y="12" width="1" height="1" fill="#2b1d14"/><rect x="11" y="12" width="1" height="1" fill="#2b1d14"/><rect x="12" y="12" width="1" height="1" fill="#2b1d14"/><rect x="13" y="12" width="1" height="1" fill="#2b1d14"/><rect x="5" y="13" width="1" height="1" fill="#f58a1f"/><rect x="8" y="13" width="1" height="1" fill="#f58a1f"/></svg></div></div>
          <button class="yy-pump" id="yyPump" type="button" aria-label="Citrouille d'Halloween a tailler" title="Tailler la citrouille"></button>
          <div class="yy-board-frame">
            <span class="yy-frame-corner yy-frame-corner--tl"></span>
            <span class="yy-frame-corner yy-frame-corner--tr"></span>
            <span class="yy-frame-corner yy-frame-corner--bl"></span>
            <span class="yy-frame-corner yy-frame-corner--br"></span>
            <div class="yy-board-title">Tableau des destinations</div>
            <div class="yy-board-sub">Choisissez une destination sur le panneau ci-dessous.</div>
            <div class="yy-board" id="yyBoard"></div>
          </div>
          <button type="button" class="yy-sug-btn" id="yySugBtn" aria-label="Boutique de cookies au sucre du canard" title="Entrer dans la boutique">
            <span class="yy-sug-awn"></span>
            <span class="yy-sug-duck" id="yySugDuck"></span>
            <span class="yy-sug-txt">
              <span class="yy-sug-line">Boutique · ouvert tous les jours</span>
              <span class="yy-sug-name">Les cookies au sucre du canard</span>
              <span class="yy-sug-note">« Duuuu SuuuUUUuuuCrrre »</span>
            </span>
            <span class="yy-sug-piles" id="yySugPiles"></span>
          </button>
        </div>
        <div class="yy-gare-dark" id="yyGareDark"><div class="yy-sky k1"></div><div class="yy-sky k2"></div><div class="yy-sky k3"></div></div>
        <div class="yy-club-zone" id="yyClubZone"><div class="yy-sky k1"></div><div class="yy-sky k2"></div><div class="yy-sky k3"></div>
          <div class="yy-club-row">
            <div class="yy-club-wrap">
              <div class="yy-club-door" id="yyClubDoor" title="Entrer"></div>
              <div class="yy-club-neon">Dracula's Club</div>
            </div>
            <div class="yy-sage-house" id="yySageHouse" title="Frapper a la porte"><svg viewBox="0 0 208 160" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="128" y="8" width="8" height="8" fill="#555"/><rect x="136" y="8" width="8" height="8" fill="#555"/><rect x="120" y="16" width="8" height="8" fill="#555"/><rect x="128" y="16" width="8" height="8" fill="#777"/><rect x="136" y="16" width="8" height="8" fill="#777"/><rect x="112" y="24" width="8" height="8" fill="#555"/><rect x="120" y="24" width="8" height="8" fill="#777"/><rect x="128" y="24" width="8" height="8" fill="#777"/><rect x="48" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="56" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="64" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="72" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="80" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="88" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="96" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="104" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="112" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="120" y="32" width="8" height="8" fill="#777"/><rect x="128" y="32" width="8" height="8" fill="#777"/><rect x="136" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="144" y="32" width="8" height="8" fill="#7a2e2e"/><rect x="32" y="40" width="8" height="8" fill="#7a2e2e"/><rect x="40" y="40" width="8" height="8" fill="#7a2e2e"/><rect x="48" y="40" width="8" height="8" fill="#a84343"/><rect x="56" y="40" width="8" height="8" fill="#a84343"/><rect x="64" y="40" width="8" height="8" fill="#a84343"/><rect x="72" y="40" width="8" height="8" fill="#a84343"/><rect x="80" y="40" width="8" height="8" fill="#a84343"/><rect x="88" y="40" width="8" height="8" fill="#a84343"/><rect x="96" y="40" width="8" height="8" fill="#a84343"/><rect x="104" y="40" width="8" height="8" fill="#a84343"/><rect x="112" y="40" width="8" height="8" fill="#a84343"/><rect x="120" y="40" width="8" height="8" fill="#a84343"/><rect x="128" y="40" width="8" height="8" fill="#a84343"/><rect x="136" y="40" width="8" height="8" fill="#a84343"/><rect x="144" y="40" width="8" height="8" fill="#7a2e2e"/><rect x="152" y="40" width="8" height="8" fill="#7a2e2e"/><rect x="24" y="48" width="8" height="8" fill="#7a2e2e"/><rect x="32" y="48" width="8" height="8" fill="#a84343"/><rect x="40" y="48" width="8" height="8" fill="#a84343"/><rect x="48" y="48" width="8" height="8" fill="#a84343"/><rect x="56" y="48" width="8" height="8" fill="#a84343"/><rect x="64" y="48" width="8" height="8" fill="#a84343"/><rect x="72" y="48" width="8" height="8" fill="#7a2e2e"/><rect x="80" y="48" width="8" height="8" fill="#a84343"/><rect x="88" y="48" width="8" height="8" fill="#a84343"/><rect x="96" y="48" width="8" height="8" fill="#a84343"/><rect x="104" y="48" width="8" height="8" fill="#a84343"/><rect x="112" y="48" width="8" height="8" fill="#a84343"/><rect x="120" y="48" width="8" height="8" fill="#a84343"/><rect x="128" y="48" width="8" height="8" fill="#7a2e2e"/><rect x="136" y="48" width="8" height="8" fill="#a84343"/><rect x="144" y="48" width="8" height="8" fill="#a84343"/><rect x="152" y="48" width="8" height="8" fill="#a84343"/><rect x="160" y="48" width="8" height="8" fill="#7a2e2e"/><rect x="16" y="56" width="8" height="8" fill="#7a2e2e"/><rect x="24" y="56" width="8" height="8" fill="#a84343"/><rect x="32" y="56" width="8" height="8" fill="#a84343"/><rect x="40" y="56" width="8" height="8" fill="#7a2e2e"/><rect x="48" y="56" width="8" height="8" fill="#a84343"/><rect x="56" y="56" width="8" height="8" fill="#a84343"/><rect x="64" y="56" width="8" height="8" fill="#a84343"/><rect x="72" y="56" width="8" height="8" fill="#a84343"/><rect x="80" y="56" width="8" height="8" fill="#a84343"/><rect x="88" y="56" width="8" height="8" fill="#a84343"/><rect x="96" y="56" width="8" height="8" fill="#a84343"/><rect x="104" y="56" width="8" height="8" fill="#a84343"/><rect x="112" y="56" width="8" height="8" fill="#a84343"/><rect x="120" y="56" width="8" height="8" fill="#a84343"/><rect x="128" y="56" width="8" height="8" fill="#a84343"/><rect x="136" y="56" width="8" height="8" fill="#a84343"/><rect x="144" y="56" width="8" height="8" fill="#a84343"/><rect x="152" y="56" width="8" height="8" fill="#a84343"/><rect x="160" y="56" width="8" height="8" fill="#a84343"/><rect x="168" y="56" width="8" height="8" fill="#7a2e2e"/><rect x="8" y="64" width="8" height="8" fill="#7a2e2e"/><rect x="16" y="64" width="8" height="8" fill="#a84343"/><rect x="24" y="64" width="8" height="8" fill="#a84343"/><rect x="32" y="64" width="8" height="8" fill="#a84343"/><rect x="40" y="64" width="8" height="8" fill="#a84343"/><rect x="48" y="64" width="8" height="8" fill="#a84343"/><rect x="56" y="64" width="8" height="8" fill="#a84343"/><rect x="64" y="64" width="8" height="8" fill="#a84343"/><rect x="72" y="64" width="8" height="8" fill="#a84343"/><rect x="80" y="64" width="8" height="8" fill="#7a2e2e"/><rect x="88" y="64" width="8" height="8" fill="#a84343"/><rect x="96" y="64" width="8" height="8" fill="#a84343"/><rect x="104" y="64" width="8" height="8" fill="#a84343"/><rect x="112" y="64" width="8" height="8" fill="#a84343"/><rect x="120" y="64" width="8" height="8" fill="#a84343"/><rect x="128" y="64" width="8" height="8" fill="#a84343"/><rect x="136" y="64" width="8" height="8" fill="#a84343"/><rect x="144" y="64" width="8" height="8" fill="#a84343"/><rect x="152" y="64" width="8" height="8" fill="#7a2e2e"/><rect x="160" y="64" width="8" height="8" fill="#a84343"/><rect x="168" y="64" width="8" height="8" fill="#a84343"/><rect x="176" y="64" width="8" height="8" fill="#7a2e2e"/><rect x="0" y="72" width="8" height="8" fill="#7a2e2e"/><rect x="8" y="72" width="8" height="8" fill="#a84343"/><rect x="16" y="72" width="8" height="8" fill="#a84343"/><rect x="24" y="72" width="8" height="8" fill="#7a2e2e"/><rect x="32" y="72" width="8" height="8" fill="#a84343"/><rect x="40" y="72" width="8" height="8" fill="#a84343"/><rect x="48" y="72" width="8" height="8" fill="#a84343"/><rect x="56" y="72" width="8" height="8" fill="#a84343"/><rect x="64" y="72" width="8" height="8" fill="#a84343"/><rect x="72" y="72" width="8" height="8" fill="#a84343"/><rect x="80" y="72" width="8" height="8" fill="#a84343"/><rect x="88" y="72" width="8" height="8" fill="#a84343"/><rect x="96" y="72" width="8" height="8" fill="#a84343"/><rect x="104" y="72" width="8" height="8" fill="#a84343"/><rect x="112" y="72" width="8" height="8" fill="#a84343"/><rect x="120" y="72" width="8" height="8" fill="#7a2e2e"/><rect x="128" y="72" width="8" height="8" fill="#a84343"/><rect x="136" y="72" width="8" height="8" fill="#a84343"/><rect x="144" y="72" width="8" height="8" fill="#a84343"/><rect x="152" y="72" width="8" height="8" fill="#a84343"/><rect x="160" y="72" width="8" height="8" fill="#a84343"/><rect x="168" y="72" width="8" height="8" fill="#a84343"/><rect x="176" y="72" width="8" height="8" fill="#a84343"/><rect x="184" y="72" width="8" height="8" fill="#7a2e2e"/><rect x="0" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="8" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="16" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="24" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="32" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="40" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="48" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="56" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="64" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="72" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="80" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="88" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="96" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="104" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="112" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="120" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="128" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="136" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="144" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="152" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="160" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="168" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="176" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="184" y="80" width="8" height="8" fill="#3b2a1a"/><rect x="16" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="24" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="32" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="40" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="48" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="56" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="64" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="72" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="80" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="88" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="96" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="104" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="112" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="120" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="128" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="136" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="144" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="152" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="160" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="168" y="88" width="8" height="8" fill="#d9cfb8"/><rect x="16" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="24" y="96" width="8" height="8" fill="#8a6a3a"/><rect x="32" y="96" width="8" height="8" fill="#8a6a3a"/><rect x="40" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="48" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="56" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="64" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="72" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="80" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="88" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="96" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="104" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="112" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="120" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="128" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="136" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="144" y="96" width="8" height="8" fill="#8a6a3a"/><rect x="152" y="96" width="8" height="8" fill="#8a6a3a"/><rect x="160" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="168" y="96" width="8" height="8" fill="#d9cfb8"/><rect x="16" y="104" width="8" height="8" fill="#d9cfb8"/><rect x="24" y="104" width="8" height="8" fill="#8a6a3a"/><rect x="32" y="104" width="8" height="8" fill="#222"/><rect x="40" y="104" width="8" height="8" fill="#222"/><rect x="48" y="104" width="8" height="8" fill="#222"/><rect x="56" y="104" width="8" height="8" fill="#222"/><rect x="64" y="104" width="8" height="8" fill="#222"/><rect x="72" y="104" width="8" height="8" fill="#d9cfb8"/><rect x="80" y="104" width="8" height="8" fill="#d9cfb8"/><rect x="88" y="104" width="8" height="8" fill="#d9cfb8"/><rect x="96" y="104" width="8" height="8" fill="#3b2a1a"/><rect x="104" y="104" width="8" height="8" fill="#3b2a1a"/><rect x="112" y="104" width="8" height="8" fill="#3b2a1a"/><rect x="120" y="104" width="8" height="8" fill="#d9cfb8"/><rect x="128" y="104" width="8" height="8" fill="#d9cfb8"/><rect x="136" y="104" width="8" height="8" fill="#d9cfb8"/><rect x="144" y="104" width="8" height="8" fill="#8a6a3a"/><rect x="152" y="104" width="8" height="8" fill="#222"/><rect x="160" y="104" width="8" height="8" fill="#222"/><rect x="168" y="104" width="8" height="8" fill="#222"/><rect x="176" y="104" width="8" height="8" fill="#222"/><rect x="184" y="104" width="8" height="8" fill="#d9cfb8"/><rect x="16" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="24" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="32" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="40" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="48" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="56" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="64" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="72" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="80" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="88" y="112" width="8" height="8" fill="#3b2a1a"/><rect x="96" y="112" width="8" height="8" fill="#6b4a2a"/><rect x="104" y="112" width="8" height="8" fill="#6b4a2a"/><rect x="112" y="112" width="8" height="8" fill="#6b4a2a"/><rect x="120" y="112" width="8" height="8" fill="#3b2a1a"/><rect x="128" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="136" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="144" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="152" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="160" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="168" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="176" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="184" y="112" width="8" height="8" fill="#d9cfb8"/><rect x="16" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="24" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="32" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="40" y="120" width="8" height="8" fill="#f2d64b"/><rect x="48" y="120" width="8" height="8" fill="#f2d64b"/><rect x="56" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="64" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="72" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="80" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="88" y="120" width="8" height="8" fill="#3b2a1a"/><rect x="96" y="120" width="8" height="8" fill="#6b4a2a"/><rect x="104" y="120" width="8" height="8" fill="#6b4a2a"/><rect x="112" y="120" width="8" height="8" fill="#6b4a2a"/><rect x="120" y="120" width="8" height="8" fill="#3b2a1a"/><rect x="128" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="136" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="144" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="152" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="160" y="120" width="8" height="8" fill="#f2d64b"/><rect x="168" y="120" width="8" height="8" fill="#f2d64b"/><rect x="176" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="184" y="120" width="8" height="8" fill="#d9cfb8"/><rect x="16" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="24" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="32" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="40" y="128" width="8" height="8" fill="#f2d64b"/><rect x="48" y="128" width="8" height="8" fill="#f2d64b"/><rect x="56" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="64" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="72" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="80" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="88" y="128" width="8" height="8" fill="#3b2a1a"/><rect x="96" y="128" width="8" height="8" fill="#6b4a2a"/><rect x="104" y="128" width="8" height="8" fill="#6b4a2a"/><rect x="112" y="128" width="8" height="8" fill="#e0b43a"/><rect x="120" y="128" width="8" height="8" fill="#3b2a1a"/><rect x="128" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="136" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="144" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="152" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="160" y="128" width="8" height="8" fill="#f2d64b"/><rect x="168" y="128" width="8" height="8" fill="#f2d64b"/><rect x="176" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="184" y="128" width="8" height="8" fill="#d9cfb8"/><rect x="16" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="24" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="32" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="40" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="48" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="56" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="64" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="72" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="80" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="88" y="136" width="8" height="8" fill="#3b2a1a"/><rect x="96" y="136" width="8" height="8" fill="#6b4a2a"/><rect x="104" y="136" width="8" height="8" fill="#6b4a2a"/><rect x="112" y="136" width="8" height="8" fill="#6b4a2a"/><rect x="120" y="136" width="8" height="8" fill="#3b2a1a"/><rect x="128" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="136" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="144" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="152" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="160" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="168" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="176" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="184" y="136" width="8" height="8" fill="#d9cfb8"/><rect x="16" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="24" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="32" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="40" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="48" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="56" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="64" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="72" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="80" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="88" y="144" width="8" height="8" fill="#3b2a1a"/><rect x="96" y="144" width="8" height="8" fill="#6b4a2a"/><rect x="104" y="144" width="8" height="8" fill="#6b4a2a"/><rect x="112" y="144" width="8" height="8" fill="#6b4a2a"/><rect x="120" y="144" width="8" height="8" fill="#3b2a1a"/><rect x="128" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="136" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="144" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="152" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="160" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="168" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="176" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="184" y="144" width="8" height="8" fill="#d9cfb8"/><rect x="16" y="152" width="8" height="8" fill="#777"/><rect x="24" y="152" width="8" height="8" fill="#777"/><rect x="32" y="152" width="8" height="8" fill="#777"/><rect x="40" y="152" width="8" height="8" fill="#777"/><rect x="48" y="152" width="8" height="8" fill="#777"/><rect x="56" y="152" width="8" height="8" fill="#777"/><rect x="64" y="152" width="8" height="8" fill="#777"/><rect x="72" y="152" width="8" height="8" fill="#777"/><rect x="80" y="152" width="8" height="8" fill="#777"/><rect x="88" y="152" width="8" height="8" fill="#777"/><rect x="96" y="152" width="8" height="8" fill="#777"/><rect x="104" y="152" width="8" height="8" fill="#777"/><rect x="112" y="152" width="8" height="8" fill="#777"/><rect x="120" y="152" width="8" height="8" fill="#777"/><rect x="128" y="152" width="8" height="8" fill="#777"/><rect x="136" y="152" width="8" height="8" fill="#777"/><rect x="144" y="152" width="8" height="8" fill="#777"/><rect x="152" y="152" width="8" height="8" fill="#777"/><rect x="160" y="152" width="8" height="8" fill="#777"/><rect x="168" y="152" width="8" height="8" fill="#777"/><rect x="176" y="152" width="8" height="8" fill="#777"/><rect x="184" y="152" width="8" height="8" fill="#777"/></svg><div class="yy-sage-signpost"><div class="yy-sage-board">Maison du<br>vieux sage</div><div class="yy-sage-post"></div></div></div>
          </div>
        </div>
      </div>
    </div>

    <div class="yy-ocean-intro" id="yyOceanIntro">
      <div class="yy-ocean-intro-text" id="yyOceanIntroText"></div>
      <div class="yy-ocean-dive-wrap" id="yyOceanDiveWrap">
        <button class="yy-ocean-dive" id="yyOceanDive">Plonger</button>
      </div>
      <button class="yy-ocean-skip" id="yyOceanSkip" type="button">Passer le texte »</button>
    </div>

    <div class="yy-ocean" id="yyOcean">
      <div class="yy-ocean-inner" id="yyOceanInner">
        <div class="yy-ocean-bottom">
          <button class="yy-ocean-back" id="yyOceanBack">←︎ Retour au port</button>
        </div>
      </div>
    </div>

    <div class="yy-nid" id="yyNid">
      <canvas id="yyNidCanvas"></canvas>
      <div class="yy-nid-bottom">
        <button class="yy-nid-game" id="yyNidGame">JOUER : TRI PRONOTE</button>
        <button class="yy-nid-game" id="yyNidGame2">JOUER : L'HEURE FRAGILE</button>
        <button class="yy-nid-back" id="yyNidBack">←︎ Retour a la Gare de Gertrude</button>
      </div>
    </div>

    <!-- Dracula's Club : page noire -->
    <div class="yy-dclub" id="yyDClub">
      <canvas class="yy-dc-cv" id="yyDcCv" aria-hidden="true"></canvas>
      <div class="yy-dc-fx" aria-hidden="true">
        <div class="yy-dc-beam b1"></div><div class="yy-dc-beam b2"></div><div class="yy-dc-beam b3"></div>
        <div class="yy-dc-floor"></div>
        <div class="yy-dc-ball"><i></i></div>
        <div class="yy-dc-bat a1"><svg viewBox="0 0 11 5" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M0 0h2v1h1v1h1v1h3V2h1V1h1V0h2v2h-1v1h-2v1H8v1H3V4H2V3H1V2H0z"/><rect x="3" y="0" width="1" height="1" fill="currentColor"/><rect x="7" y="0" width="1" height="1" fill="currentColor"/><rect x="4" y="2" width="1" height="1" fill="#ff5fd0"/><rect x="6" y="2" width="1" height="1" fill="#ff5fd0"/></svg></div><div class="yy-dc-bat a2"><svg viewBox="0 0 11 5" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M0 0h2v1h1v1h1v1h3V2h1V1h1V0h2v2h-1v1h-2v1H8v1H3V4H2V3H1V2H0z"/><rect x="3" y="0" width="1" height="1" fill="currentColor"/><rect x="7" y="0" width="1" height="1" fill="currentColor"/><rect x="4" y="2" width="1" height="1" fill="#ff5fd0"/><rect x="6" y="2" width="1" height="1" fill="#ff5fd0"/></svg></div><div class="yy-dc-bat a3"><svg viewBox="0 0 11 5" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M0 0h2v1h1v1h1v1h3V2h1V1h1V0h2v2h-1v1h-2v1H8v1H3V4H2V3H1V2H0z"/><rect x="3" y="0" width="1" height="1" fill="currentColor"/><rect x="7" y="0" width="1" height="1" fill="currentColor"/><rect x="4" y="2" width="1" height="1" fill="#ff5fd0"/><rect x="6" y="2" width="1" height="1" fill="#ff5fd0"/></svg></div><div class="yy-dc-bat a4"><svg viewBox="0 0 11 5" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M0 0h2v1h1v1h1v1h3V2h1V1h1V0h2v2h-1v1h-2v1H8v1H3V4H2V3H1V2H0z"/><rect x="3" y="0" width="1" height="1" fill="currentColor"/><rect x="7" y="0" width="1" height="1" fill="currentColor"/><rect x="4" y="2" width="1" height="1" fill="#ff5fd0"/><rect x="6" y="2" width="1" height="1" fill="#ff5fd0"/></svg></div>
        <div class="yy-dc-vig"></div>
      </div>
      <div class="yy-dc-title" aria-hidden="true">Dracula's Club</div>
      <div class="yy-dc-games"><button type="button" class="yy-dc-gbtn" id="yyDcDj">Platines : DJ Dracula</button><button type="button" class="yy-dc-gbtn b" id="yyDcBar">Bar a sang</button></div>
      <button class="yy-dclub-back" id="yyDClubBack">←︎ Retour a la Gare de Gertrude</button>
      <div class="yy-spoon" id="yySpoon" title="Une cuillere brille dans le noir..."></div>
    </div>

    <div class="yy-kaplou-dialog" id="yyKaplouDialog">
      <div class="yy-kaplou-name">KaplouTch</div>
      <div class="yy-kaplou-text" id="yyKaplouText"></div>
      <div class="yy-joser-btns" id="yyKaplouBtns"><button type="button" data-a="yes">Oui, montre-moi</button><button type="button" data-a="no">Non merci</button></div>
    </div>

    <div class="yy-kaplou-dialog" id="yyJoserDialog">
      <div class="yy-kaplou-name">Joser</div>
      <div class="yy-kaplou-text" id="yyJoserText"></div>
      <div class="yy-joser-btns" id="yyJoserBtns"><button type="button" data-a="yes">Oui</button><button type="button" data-a="no">Non</button></div>
    </div>

    <div class="yy-dracula-dialog" id="yyDraculaDialog">
      <div class="yy-dracula-name">Dracula</div>
      <div class="yy-dracula-text" id="yyDraculaText"></div>
    </div>

    <div class="yy-sageroom" id="yySageRoom">
      <svg class="yy-room-svg" viewBox="0 0 240 200" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="0" y="0" width="240" height="150" fill="#6b4a33"/><rect x="0" y="0" width="1" height="150" fill="#5a3c28"/><rect x="12" y="0" width="1" height="150" fill="#5a3c28"/><rect x="24" y="0" width="1" height="150" fill="#5a3c28"/><rect x="36" y="0" width="1" height="150" fill="#5a3c28"/><rect x="48" y="0" width="1" height="150" fill="#5a3c28"/><rect x="60" y="0" width="1" height="150" fill="#5a3c28"/><rect x="72" y="0" width="1" height="150" fill="#5a3c28"/><rect x="84" y="0" width="1" height="150" fill="#5a3c28"/><rect x="96" y="0" width="1" height="150" fill="#5a3c28"/><rect x="108" y="0" width="1" height="150" fill="#5a3c28"/><rect x="120" y="0" width="1" height="150" fill="#5a3c28"/><rect x="132" y="0" width="1" height="150" fill="#5a3c28"/><rect x="144" y="0" width="1" height="150" fill="#5a3c28"/><rect x="156" y="0" width="1" height="150" fill="#5a3c28"/><rect x="168" y="0" width="1" height="150" fill="#5a3c28"/><rect x="180" y="0" width="1" height="150" fill="#5a3c28"/><rect x="192" y="0" width="1" height="150" fill="#5a3c28"/><rect x="204" y="0" width="1" height="150" fill="#5a3c28"/><rect x="216" y="0" width="1" height="150" fill="#5a3c28"/><rect x="228" y="0" width="1" height="150" fill="#5a3c28"/><rect x="6" y="0" width="2" height="150" fill="#74523a"/><rect x="30" y="0" width="2" height="150" fill="#74523a"/><rect x="54" y="0" width="2" height="150" fill="#74523a"/><rect x="78" y="0" width="2" height="150" fill="#74523a"/><rect x="102" y="0" width="2" height="150" fill="#74523a"/><rect x="126" y="0" width="2" height="150" fill="#74523a"/><rect x="150" y="0" width="2" height="150" fill="#74523a"/><rect x="174" y="0" width="2" height="150" fill="#74523a"/><rect x="198" y="0" width="2" height="150" fill="#74523a"/><rect x="222" y="0" width="2" height="150" fill="#74523a"/><rect x="0" y="0" width="240" height="6" fill="#3a2414"/><rect x="0" y="144" width="240" height="6" fill="#2e1d12"/><rect x="0" y="150" width="240" height="50" fill="#4a3020"/><rect x="0" y="150" width="240" height="2" fill="#3a2416"/><rect x="0" y="162" width="240" height="2" fill="#3a2416"/><rect x="0" y="175" width="240" height="2" fill="#3a2416"/><rect x="0" y="189" width="240" height="2" fill="#3a2416"/><rect x="30" y="150" width="2" height="12" fill="#3a2416"/><rect x="100" y="150" width="2" height="12" fill="#3a2416"/><rect x="170" y="150" width="2" height="12" fill="#3a2416"/><rect x="80" y="162" width="2" height="12" fill="#3a2416"/><rect x="150" y="162" width="2" height="12" fill="#3a2416"/><rect x="220" y="162" width="2" height="12" fill="#3a2416"/><rect x="10" y="175" width="2" height="12" fill="#3a2416"/><rect x="80" y="175" width="2" height="12" fill="#3a2416"/><rect x="150" y="175" width="2" height="12" fill="#3a2416"/><rect x="220" y="175" width="2" height="12" fill="#3a2416"/><rect x="120" y="189" width="2" height="12" fill="#3a2416"/><rect x="190" y="189" width="2" height="12" fill="#3a2416"/><rect x="8" y="14" width="68" height="132" fill="#3a2414"/><rect x="11" y="17" width="62" height="126" fill="#27170c"/><rect x="12" y="22" width="6" height="22" fill="#d9cfb8"/><rect x="19" y="24" width="4" height="20" fill="#b8643a"/><rect x="24" y="24" width="5" height="20" fill="#2f5f8a"/><rect x="30" y="22" width="4" height="22" fill="#2f5f8a"/><rect x="35" y="24" width="4" height="20" fill="#3f7a4a"/><rect x="40" y="18" width="4" height="26" fill="#8a2f2f"/><rect x="45" y="22" width="4" height="22" fill="#6a3f8a"/><rect x="50" y="20" width="4" height="24" fill="#c9a23a"/><rect x="51" y="23" width="2" height="1" fill="#f2e8c8"/><rect x="55" y="20" width="5" height="24" fill="#2f5f8a"/><rect x="61" y="24" width="4" height="20" fill="#3f7a4a"/><rect x="11" y="44" width="62" height="3" fill="#3a2414"/><rect x="12" y="51" width="7" height="24" fill="#44505c"/><rect x="20" y="51" width="7" height="24" fill="#6a3f8a"/><rect x="21" y="54" width="5" height="1" fill="#f2e8c8"/><rect x="28" y="53" width="5" height="22" fill="#2f5f8a"/><rect x="34" y="51" width="7" height="24" fill="#44505c"/><rect x="35" y="54" width="5" height="1" fill="#f2e8c8"/><rect x="42" y="55" width="4" height="20" fill="#d9cfb8"/><rect x="43" y="58" width="2" height="1" fill="#f2e8c8"/><rect x="47" y="53" width="6" height="22" fill="#44505c"/><rect x="54" y="51" width="4" height="24" fill="#b8643a"/><rect x="59" y="49" width="7" height="26" fill="#2f5f8a"/><rect x="11" y="75" width="62" height="3" fill="#3a2414"/><rect x="12" y="80" width="6" height="26" fill="#2f5f8a"/><rect x="13" y="83" width="4" height="1" fill="#f2e8c8"/><rect x="19" y="80" width="6" height="26" fill="#6a3f8a"/><rect x="26" y="86" width="6" height="20" fill="#44505c"/><rect x="27" y="89" width="4" height="1" fill="#f2e8c8"/><rect x="33" y="80" width="4" height="26" fill="#8a2f2f"/><rect x="34" y="83" width="2" height="1" fill="#f2e8c8"/><rect x="38" y="84" width="6" height="22" fill="#3f7a4a"/><rect x="39" y="87" width="4" height="1" fill="#f2e8c8"/><rect x="45" y="86" width="7" height="20" fill="#c9a23a"/><rect x="53" y="84" width="6" height="22" fill="#d9cfb8"/><rect x="60" y="80" width="6" height="26" fill="#b8643a"/><rect x="11" y="106" width="62" height="3" fill="#3a2414"/><rect x="12" y="115" width="7" height="22" fill="#c9a23a"/><rect x="13" y="118" width="5" height="1" fill="#f2e8c8"/><rect x="20" y="115" width="5" height="22" fill="#3f7a4a"/><rect x="21" y="118" width="3" height="1" fill="#f2e8c8"/><rect x="26" y="113" width="5" height="24" fill="#6a3f8a"/><rect x="27" y="116" width="3" height="1" fill="#f2e8c8"/><rect x="32" y="113" width="7" height="24" fill="#b8643a"/><rect x="40" y="111" width="4" height="26" fill="#d9cfb8"/><rect x="41" y="114" width="2" height="1" fill="#f2e8c8"/><rect x="45" y="117" width="7" height="20" fill="#44505c"/><rect x="53" y="115" width="4" height="22" fill="#2f5f8a"/><rect x="58" y="115" width="7" height="22" fill="#2f5f8a"/><rect x="59" y="118" width="5" height="1" fill="#f2e8c8"/><rect x="11" y="137" width="62" height="3" fill="#3a2414"/><rect x="164" y="14" width="68" height="132" fill="#3a2414"/><rect x="167" y="17" width="62" height="126" fill="#27170c"/><rect x="168" y="24" width="4" height="20" fill="#8a2f2f"/><rect x="173" y="20" width="4" height="24" fill="#8a2f2f"/><rect x="174" y="23" width="2" height="1" fill="#f2e8c8"/><rect x="178" y="18" width="5" height="26" fill="#c9a23a"/><rect x="184" y="20" width="6" height="24" fill="#44505c"/><rect x="185" y="23" width="4" height="1" fill="#f2e8c8"/><rect x="191" y="18" width="7" height="26" fill="#44505c"/><rect x="199" y="22" width="4" height="22" fill="#2f5f8a"/><rect x="204" y="18" width="6" height="26" fill="#c9a23a"/><rect x="211" y="20" width="5" height="24" fill="#c9a23a"/><rect x="217" y="20" width="4" height="24" fill="#2f5f8a"/><rect x="167" y="44" width="62" height="3" fill="#3a2414"/><rect x="168" y="51" width="6" height="24" fill="#c9a23a"/><rect x="169" y="54" width="4" height="1" fill="#f2e8c8"/><rect x="175" y="51" width="5" height="24" fill="#3f7a4a"/><rect x="181" y="53" width="5" height="22" fill="#d9cfb8"/><rect x="187" y="53" width="5" height="22" fill="#44505c"/><rect x="188" y="56" width="3" height="1" fill="#f2e8c8"/><rect x="193" y="55" width="4" height="20" fill="#6a3f8a"/><rect x="198" y="51" width="5" height="24" fill="#44505c"/><rect x="204" y="51" width="6" height="24" fill="#2f5f8a"/><rect x="205" y="54" width="4" height="1" fill="#f2e8c8"/><rect x="211" y="49" width="5" height="26" fill="#3f7a4a"/><rect x="212" y="52" width="3" height="1" fill="#f2e8c8"/><rect x="217" y="55" width="7" height="20" fill="#44505c"/><rect x="167" y="75" width="62" height="3" fill="#3a2414"/><rect x="168" y="86" width="6" height="20" fill="#2f5f8a"/><rect x="175" y="80" width="5" height="26" fill="#c9a23a"/><rect x="181" y="86" width="6" height="20" fill="#d9cfb8"/><rect x="188" y="84" width="4" height="22" fill="#c9a23a"/><rect x="193" y="84" width="4" height="22" fill="#44505c"/><rect x="198" y="80" width="5" height="26" fill="#b8643a"/><rect x="199" y="83" width="3" height="1" fill="#f2e8c8"/><rect x="204" y="86" width="5" height="20" fill="#8a2f2f"/><rect x="210" y="84" width="4" height="22" fill="#d9cfb8"/><rect x="215" y="84" width="5" height="22" fill="#8a2f2f"/><rect x="216" y="87" width="3" height="1" fill="#f2e8c8"/><rect x="221" y="84" width="6" height="22" fill="#b8643a"/><rect x="222" y="87" width="4" height="1" fill="#f2e8c8"/><rect x="167" y="106" width="62" height="3" fill="#3a2414"/><rect x="168" y="115" width="7" height="22" fill="#8a2f2f"/><rect x="176" y="111" width="6" height="26" fill="#d9cfb8"/><rect x="183" y="115" width="5" height="22" fill="#8a2f2f"/><rect x="189" y="117" width="5" height="20" fill="#c9a23a"/><rect x="190" y="120" width="3" height="1" fill="#f2e8c8"/><rect x="195" y="117" width="7" height="20" fill="#8a2f2f"/><rect x="196" y="120" width="5" height="1" fill="#f2e8c8"/><rect x="203" y="117" width="7" height="20" fill="#8a2f2f"/><rect x="204" y="120" width="5" height="1" fill="#f2e8c8"/><rect x="211" y="117" width="6" height="20" fill="#2f5f8a"/><rect x="218" y="117" width="4" height="20" fill="#44505c"/><rect x="219" y="120" width="2" height="1" fill="#f2e8c8"/><rect x="167" y="137" width="62" height="3" fill="#3a2414"/><rect x="100" y="22" width="40" height="58" fill="#3a2414"/><rect x="103" y="25" width="34" height="52" fill="#17244a"/><rect x="108" y="32" width="1" height="1" fill="#fff6c8"/><rect x="120" y="40" width="1" height="1" fill="#fff6c8"/><rect x="130" y="30" width="1" height="1" fill="#fff6c8"/><rect x="112" y="55" width="1" height="1" fill="#fff6c8"/><rect x="126" y="62" width="1" height="1" fill="#fff6c8"/><rect x="106" y="70" width="1" height="1" fill="#fff6c8"/><rect x="133" y="50" width="1" height="1" fill="#fff6c8"/><rect x="124" y="28" width="6" height="6" fill="#f4e9b0"/><rect x="126" y="28" width="4" height="6" fill="#17244a"/><rect x="127" y="29" width="1" height="1" fill="#f4e9b0"/><rect x="119" y="25" width="2" height="52" fill="#3a2414"/><rect x="103" y="49" width="34" height="2" fill="#3a2414"/><rect x="98" y="80" width="44" height="4" fill="#2e1d12"/><rect x="119" y="6" width="2" height="10" fill="#222"/><rect x="113" y="16" width="14" height="4" fill="#c9a23a"/><rect x="115" y="20" width="10" height="3" fill="#f2d64b"/><rect x="70" y="172" width="100" height="22" fill="#7a2626"/><rect x="73" y="175" width="94" height="16" fill="#a84343"/><rect x="76" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="84" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="92" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="100" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="108" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="116" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="124" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="132" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="140" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="148" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="156" y="181" width="4" height="4" fill="#e8d9ae"/><rect x="70" y="172" width="100" height="2" fill="#e8d9ae"/><rect x="70" y="192" width="100" height="2" fill="#e8d9ae"/><rect x="188" y="150" width="28" height="3" fill="#6b4a2a"/><rect x="190" y="153" width="3" height="24" fill="#3a2414"/><rect x="211" y="153" width="3" height="24" fill="#3a2414"/><rect x="199" y="140" width="4" height="10" fill="#f0e6c8"/><rect x="200" y="136" width="2" height="4" fill="#ffb43a"/><rect x="200" y="135" width="2" height="1" fill="#fff2a0"/></svg>
      <div class="yy-room-glow"></div>
      <img class="yy-room-sage" id="yyRoomSage" alt="Armalde" title="Parler a Armalde">
      <button class="yy-room-back" id="yyRoomBack">←︎ Sortir de la maison</button>
    </div>

    <div class="yy-sage-veil" id="yySageVeil"></div>
    <div class="yy-sage-dialog" id="yySageDialog">
      <img class="yy-sage-portrait" id="yySagePortrait" alt="Armalde">
      <div class="yy-sage-body">
        <div class="yy-sage-name">Armalde<button type="button" class="yy-sage-skip" id="yySageSkip" title="Passer le dialogue">Passer ▶︎▶︎</button></div>
        <div id="yySageTextWrap"></div>
        <div class="yy-sage-btns" id="yySageBtns"></div>
      </div>
    </div>

    <div class="yy-quest-dialog" id="yyQuestDialog">
      <div class="yy-kaplou-name">KaplouTch</div>
      <div class="yy-quest-text" id="yyQuestText"></div>
      <div class="yy-quest-btns">
        <button id="yyQuestDecline">Non merci</button>
        <button class="yy-quest-accept" id="yyQuestAccept">J'accepte !</button>
      </div>
    </div>

    <div class="yy-quest" id="yyQuest">
      <canvas id="yyQuestCanvas"></canvas>
      <div class="yy-quest-hud">FLECHES : bouger  •  ESPACE : sauter</div>
      <button class="yy-quest-back" id="yyQuestBack">←︎ Abandonner</button>
      <div class="yy-quest-pad">
        <div class="yy-quest-side">
          <button id="yyQuestLeft">◀︎</button>
          <button id="yyQuestRight">▶︎</button>
        </div>
        <button id="yyQuestJump">⤒</button>
      </div>
      <div class="yy-quest-msg" id="yyQuestMsg">
        <div class="yy-quest-msg-box">
          <p id="yyQuestMsgText"></p>
          <button id="yyQuestMsgBtn">Retour au club</button>
        </div>
      </div>
    </div>

    <!-- SCREAMER : [PERSO-IMAGE] remplacer le src par le data:image;base64,... de Descartes -->
    <div class="yy-scream" id="yyScream">
      <img id="yyScreamImg" src="" alt="">
    </div>

    <div class="yy-chaos" id="yyChaos">
      <div class="yy-chaos-flash"></div>
      <div id="yyChaosLayer" style="position:absolute; inset:0;"></div>
    </div>
    <div class="yy-chaos-popup" id="yyChaosPopup"></div>

    <div class="yy-debug" id="yyDebug">
      <div class="yy-debug-box">
        <h3>Menu debug</h3>
        <button id="yyDebugScream">Declencher le screamer</button>
        <button id="yyDebugChaos">Declencher le mode chaos</button>
        <button id="yyDebugPopup">Declencher une popup de chaos</button>
        <button id="yyDebugFlyer">Creature + musique</button>
        <button id="yyDebugRevo">Boutique de la revolution : forcer l'ouverture</button>
        <button id="yyDebugRevoOff">Boutique : date reelle + visites a zero</button>
        <button id="yyDebugAcid">Declencher l'effet psychedelique</button>
        <button id="yyDebugSanta">Boutique du Pere Noel : forcer l'ouverture</button>
        <button id="yyDebugSantaSnow">Declencher la neige du Pere Noel</button>
        <button id="yyDebugStop">Tout arreter</button>
        <button id="yyDebugDiag">Diagnostic multijoueur : ouvrir la page</button>
        <h3 style="margin-top:16px">Periode de l'annee (test)</h3>
        <button data-season="auto">Date reelle (automatique)</button>
        <button data-season="halloween">🎃 Halloween (1 oct →︎ 14 nov)</button>
        <button data-season="xmas">🎄 Noel (15 nov →︎ 15 jan)</button>
        <button data-season="plant">🌷 Plante (reste de l'annee)</button>
        <div id="yySeasonInfo" style="font-size:12px;color:#555;margin-bottom:6px"></div>
        <h3 style="margin-top:16px">Meteo et nuit (test)</h3>
        <button data-meteo="auto">Meteo du jour (automatique)</button>
        <button data-meteo="clair">Ciel clair</button>
        <button data-meteo="brouillard">Brouillard (lieux exterieurs)</button>
        <button data-meteo="tempete">Tempete au port</button>
        <button data-nuit="auto">Nuit selon l'heure</button>
        <button data-nuit="jour">Forcer le jour</button>
        <button data-nuit="nuit">Forcer la nuit</button>
        <div id="yyMeteoInfo" style="font-size:12px;color:#555;margin-bottom:6px"></div>
        <div class="yy-debug-close" id="yyDebugClose">fermer ✕</div>
      </div>
    </div>
  </div>`;

  var wrap = root.getElementById("yyWrap");
  var content = root.getElementById("yyContent");
  var hit = root.getElementById("yyHit");
  var blank = root.getElementById("yyBlank");
  var info = root.getElementById("yyInfo");
  var canvas = root.getElementById("yyCanvas");
  var ctx = canvas.getContext("2d");
  var trainBar = root.getElementById("yyTrainBar");
  var trainScroll = root.getElementById("yyTrainScroll");
  var balloonWrap = root.getElementById("yyBalloonWrap");
  var balloon = root.getElementById("yyBalloon");
  var gare = root.getElementById("yyGare");
  var ratBtn = root.getElementById("yyRatBtn");
  if (ratBtn) ratBtn.addEventListener("click", function () { if (window.__openRationnel) window.__openRationnel(); });
  var gareCanvas = root.getElementById("yyGareCanvas");
  var gareCtx = gareCanvas.getContext("2d");
  var gareTitleSlot = root.getElementById("yyGareTitleSlot");
  var gareInner = root.getElementById("yyGareInner");
  var gareDark = root.getElementById("yyGareDark");
  var clubZone = root.getElementById("yyClubZone");
  var clubDoor = root.getElementById("yyClubDoor");
  var board = root.getElementById("yyBoard");
  var oceanIntro = root.getElementById("yyOceanIntro");
  var oceanIntroText = root.getElementById("yyOceanIntroText");
  var oceanDiveWrap = root.getElementById("yyOceanDiveWrap");
  var oceanDive = root.getElementById("yyOceanDive");
  var oceanSkip = root.getElementById("yyOceanSkip");
  var oceanSkipFlag = false;
  var ocean = root.getElementById("yyOcean");
  var oceanBack = root.getElementById("yyOceanBack");
  var oceanInner = root.getElementById("yyOceanInner");
  var kaplouDialog = root.getElementById("yyKaplouDialog");
  var kaplouText = root.getElementById("yyKaplouText"), kaplouBtns = root.getElementById("yyKaplouBtns"), kaplouAsking = false;
  var joserDialog = root.getElementById("yyJoserDialog");
  var joserText = root.getElementById("yyJoserText");
  var joserBtns = root.getElementById("yyJoserBtns");
  var draculaDialog = root.getElementById("yyDraculaDialog");
  var draculaText = root.getElementById("yyDraculaText");
  var homeSign = root.getElementById("yyHomeSign");
  var gareSign = root.getElementById("yyGareSign");
  var nid = root.getElementById("yyNid");
  var nidCanvas = root.getElementById("yyNidCanvas");
  var nidCtx = nidCanvas.getContext("2d");
  var nidBack = root.getElementById("yyNidBack");
  var dclub = root.getElementById("yyDClub");
  var dclubBack = root.getElementById("yyDClubBack");
  var spoon = root.getElementById("yySpoon");
  root.getElementById("yyDcDj").addEventListener("click", function () { if (window.__yyClubGames) window.__yyClubGames.dj(); });
  root.getElementById("yyDcBar").addEventListener("click", function () { if (window.__yyClubGames) window.__yyClubGames.bar(); });
  var questDialog = root.getElementById("yyQuestDialog");
  var questText = root.getElementById("yyQuestText");
  var questAccept = root.getElementById("yyQuestAccept");
  var questDecline = root.getElementById("yyQuestDecline");
  var questPage = root.getElementById("yyQuest");
  var questCanvas = root.getElementById("yyQuestCanvas");
  var questCtx = questCanvas.getContext("2d");
  var questBack = root.getElementById("yyQuestBack");
  var questMsg = root.getElementById("yyQuestMsg");
  var questMsgText = root.getElementById("yyQuestMsgText");
  var questMsgBtn = root.getElementById("yyQuestMsgBtn");
  var questLeftBtn = root.getElementById("yyQuestLeft");
  var questRightBtn = root.getElementById("yyQuestRight");
  var questJumpBtn = root.getElementById("yyQuestJump");
  var screamEl = root.getElementById("yyScream");
  var screamImg = root.getElementById("yyScreamImg");
  var chaosEl = root.getElementById("yyChaos");
  var chaosLayer = root.getElementById("yyChaosLayer");
  var chaosPopup = root.getElementById("yyChaosPopup");
  var debugEl = root.getElementById("yyDebug");
  var debugScream = root.getElementById("yyDebugScream");
  var debugChaos = root.getElementById("yyDebugChaos");
  var debugPopup = root.getElementById("yyDebugPopup");
  var debugStop = root.getElementById("yyDebugStop");
  var debugFlyer = root.getElementById("yyDebugFlyer");
  var debugClose = root.getElementById("yyDebugClose");

  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var mobile = window.innerWidth < 640;
  var STEP = mobile ? 1.8 : 1.7;
  var VW = 0, VH = 0, ready = false;

  /* ============================================================
     BRUITAGES 8-BIT (Web Audio API)
     ============================================================ */
  var actx = null;
  function audioCtx() {
    if (actx) return actx;
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { actx = null; }
    return actx;
  }
  function resumeAudio() {
    var a = audioCtx();
    if (a && a.state === "suspended") a.resume();
  }
  window.addEventListener("pointerdown", resumeAudio, { once: false });
  window.addEventListener("keydown", resumeAudio, { once: false });

  // bip carre simple
  function beep(freq, durMs, vol, type, slideTo) {
    var a = audioCtx();
    if (!a) return;
    var t0 = a.currentTime;
    var osc = a.createOscillator();
    var g = a.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + durMs / 1000);
    var v = (vol == null ? 0.08 : vol);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(v, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
    osc.connect(g); g.connect(a.destination);
    osc.start(t0); osc.stop(t0 + durMs / 1000 + 0.02);
  }
  // petit bruit blanc (percussion / whoosh)
  function noise(durMs, vol, filterFreq) {
    var a = audioCtx();
    if (!a) return;
    var t0 = a.currentTime;
    var len = Math.max(1, Math.floor(a.sampleRate * durMs / 1000));
    var buf = a.createBuffer(1, len, a.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var src = a.createBufferSource();
    src.buffer = buf;
    var g = a.createGain();
    g.gain.setValueAtTime(vol == null ? 0.05 : vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
    var filt = a.createBiquadFilter();
    filt.type = "lowpass"; filt.frequency.value = filterFreq || 1200;
    src.connect(filt); filt.connect(g); g.connect(a.destination);
    src.start(t0); src.stop(t0 + durMs / 1000 + 0.02);
  }

  // Bibliotheque de sons "8-bit"
  var SFX = {
    click:     function () { beep(880, 60, 0.06, "square", 660); },
    hover:     function () { beep(1320, 30, 0.03, "square"); },
    page:      function () { beep(440, 90, 0.07, "square", 880); setTimeout(function () { beep(660, 90, 0.07, "square", 1320); }, 90); },
    back:      function () { beep(660, 80, 0.07, "square", 440); setTimeout(function () { beep(330, 110, 0.07, "square", 220); }, 80); },
    trainStart:function () { noise(280, 0.10, 900); beep(220, 120, 0.06, "sawtooth", 110); },
    trainChug: function () { for (var i = 0; i < 8; i++) { (function (i) { setTimeout(function () { beep(140 + (i % 2) * 20, 90, 0.05, "square", 90); }, i * 150); })(i); } },
    kaplou:    function () { beep(880, 80, 0.06, "square"); setTimeout(function () { beep(1200, 80, 0.06, "square"); }, 80); setTimeout(function () { beep(1600, 140, 0.06, "square", 400); }, 160); },
    dracula:   function () { // rire grave et lent, facon 8-bit
      var seq = [220, 196, 175, 165, 147, 131, 110];
      seq.forEach(function (f, i) { setTimeout(function () { beep(f, 140, 0.07, "square", f * 0.85); }, i * 140); });
    },
    door:      function () { noise(400, 0.10, 600); beep(160, 380, 0.05, "square", 80); },
    dive:      function () { beep(880, 200, 0.06, "square", 220); },
    nid:       function () { for (var i = 0; i < 6; i++) { (function (i) { setTimeout(function () { beep(700 + i * 120, 60, 0.04, "square"); }, i * 60); })(i); } },
    party:     function () {
      var notes = [523, 659, 784, 1047, 784, 659, 523, 659];
      notes.forEach(function (f, i) { setTimeout(function () { beep(f, 90, 0.06, "square"); }, i * 100); });
    },
    // cri sature facon screamer, ~5 secondes, volontairement agressif
    scream: function () {
      var a = audioCtx(); if (!a) return;
      var t0 = a.currentTime;
      var osc1 = a.createOscillator(), osc2 = a.createOscillator();
      var dist = a.createWaveShaper();
      var curve = new Float32Array(44100);
      for (var i = 0; i < 44100; i++) { var x = i / 22050 - 1; curve[i] = Math.tanh(x * 14); } // saturation
      dist.curve = curve; dist.oversample = "4x";
      var g = a.createGain();
      osc1.type = "sawtooth"; osc2.type = "square";
      osc1.frequency.setValueAtTime(140, t0);
      osc1.frequency.exponentialRampToValueAtTime(900, t0 + 0.4);
      osc1.frequency.linearRampToValueAtTime(220, t0 + 5);
      osc2.frequency.setValueAtTime(90, t0);
      osc2.frequency.linearRampToValueAtTime(260, t0 + 5);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.08);
      g.gain.setValueAtTime(0.5, t0 + 4.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 5);
      osc1.connect(dist); osc2.connect(dist); dist.connect(g); g.connect(a.destination);
      osc1.start(t0); osc2.start(t0); osc1.stop(t0 + 5); osc2.stop(t0 + 5);
    },
    explosion8: function () { noise(260, 0.14, 500); beep(90, 220, 0.09, "square", 40); },
    whistle:    function () {
      var a = audioCtx(); if (!a) return;
      var t0 = a.currentTime;
      beep(1800, 500, 0.045, "sine", 2600);
    }
  };

  // Hooke : tous les boutons ont un son de clic
  function attachClickSounds() {
    root.querySelectorAll("button, .yy-board-btn, .yy-club-door, .yy-balloon-hotspot").forEach(function (el) {
      if (el.__yySnd) return;
      el.__yySnd = true;
      el.addEventListener("pointerenter", function () { SFX.hover(); });
      el.addEventListener("click", function () { SFX.click(); });
    });
  }

  /* ============================================================
     JOUR / NUIT
     ============================================================ */
  var forceNight = false;
  function isNight() {
    if (forceNight) return true;
    var h = new Date().getHours();
    return h >= 20 || h < 8;
  }
  /* les Aracnus ont ete manges par les toasts du grille-pain de la grotte : meme ecran que la nuit (accueil + gare), avec un autre texte */
  var EATEN_KEY = "yy_aracnus_eaten_v1", aracnusEaten = false;
  try { aracnusEaten = localStorage.getItem(EATEN_KEY) === "1"; } catch (e) {}
  /* le brasier du jour : les aracnus fuient les flammes et le nid reprend le dessus */
  var aracnusFlee = false;
  function homeCovered() { return isNight() || aracnusEaten || aracnusFlee; }
  function updateSignTexts() {
    [homeSign, gareSign].forEach(function (sg) {
      if (!sg) return; var L = sg.querySelectorAll(".yy-sign-line"); if (L.length < 2) return;
      if (aracnusFlee) {
        L[1].textContent = "fuient les flammes."; if (L[2]) L[2].remove();
      } else if (aracnusEaten) {
        if (L.length < 3) { var n2 = document.createElement("div"); n2.className = "yy-sign-line"; L[1].parentNode.appendChild(n2); L = sg.querySelectorAll(".yy-sign-line"); }
        L[1].textContent = "ont été mangés"; L[2].textContent = "par les toasts.";
      } else { L[1].textContent = "sont au nid."; if (L[2]) L[2].remove(); }
    });
  }
  window.__aracnusFlee = function (v) {
    var n = v !== false;
    if (n === aracnusFlee) return;
    aracnusFlee = n;
    updateNightMode();
  };
  window.__aracnusEaten = function (v) {
    aracnusEaten = v !== false;
    try { if (aracnusEaten) localStorage.setItem(EATEN_KEY, "1"); else localStorage.removeItem(EATEN_KEY); } catch (e) {}
    updateNightMode();
  };
  function updateHomeSign() { homeSign.classList.toggle("yy-hidden", !homeCovered()); }
  function updateGareSign() { gareSign.classList.toggle("yy-hidden", !homeCovered()); }
  /* le soir la page d'accueil est masquee par le panneau blanc : inutile de scroller, le train est visible directement */
  function applyContentHeight() {
    if (!content) return;
    var n = homeCovered();
    wrap.classList.toggle("yy-night-home", n);
    content.style.height = n ? "100%" : (VH * PAGE_VH_MULT) + "px";
    if (n) wrap.scrollTop = 0;
  }
  function updateNightMode() { updateSignTexts(); updateHomeSign(); updateGareSign(); applyContentHeight(); }

  var NIGHT_TEST_CODE = ["ArrowUp", "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown"];
  var nightTestBuffer = [];
  window.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    nightTestBuffer.push(e.key);
    if (nightTestBuffer.length > NIGHT_TEST_CODE.length) nightTestBuffer.shift();
    if (nightTestBuffer.length === NIGHT_TEST_CODE.length &&
        nightTestBuffer.every(function (k, i) { return k === NIGHT_TEST_CODE[i]; })) {
      forceNight = !forceNight;
      nightTestBuffer = [];
      updateNightMode();
    }
  });

  /* ============================================================
     IMAGES (base64)
     ============================================================ */
  // KaplouTch (image deja dans ton fichier d'origine) :
  var KAPLOU_IMG = window.__KAPLOU_B64;
  // Dracula : a remplacer par ton base64 (ou une URL)
  var DRACULA_IMG = "data:image/webp;base64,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";

  /* ============================================================
     TEXTES
     ============================================================ */
  var TITLE = { text: "Bienvenue sur le site des yole yole", size: 46, atVH: 0.46 };
  var SUBTITLE = { text: "avec la contribution de 10216416324986530.06 aracnus pixelanus", size: 36, atVH: 1.9 };
  var CTA_TEXT = "Informations supplementaires sur les aracnus pixelanus";

  var INFO_TEXT = `ARACNUS PIXELANUS (araignee encre)
Cette espece d'araignee vit en groupe. Ils se nourrissent de sueur et de saletes (les acariens notamment).
Ces araignees sont nocturnas, la journee ellas se mettent sur une feuille dans la position qu'elles auront choisi dans la nuit.
Les oeufs sont stockes dans la poche "pixel".
Leurs nids se font dans les imprimantes ou directement sur les ecrans d’ordinateur.
La nuit , elles rentrent dans les
telephone afin de connaitre les
emplois du temps PRONOTE , ou des donne encyclopedique. La journee, elles dormant en reformant ce qu'elles ont vu dans la telephone.
Dans la premiere heure qui suit 
Leurs echosion leur renforcement de carapace ne s'est pas encore fait. Elles peuvent donc etre ecrasees tres facilement. Apres cette heure, les ecraser devient quasiment impossible. Elle peuvent egalement se deplacer en direct sur les ecrans mais sont limitees par leurs propres vitesses de deplacement.`;

  var OCEAN_TEXT = `OCEAN DE MEDUSES
Bienvenue dans l'ocean de meduses, une etendue sans horizon ou la lumiere decline a mesure que l'on s'enfonce.
Ici vivent les meduses translucides, qui derivent lentement entre deux eaux, pulsant au rythme des courants.
Plus on descend, plus l'eau devient sombre et froide : les couleurs s'effacent, les sons s'assourdissent.
On dit qu'au fond, la ou la lumiere ne parvient plus, se trouve un silence si profond qu'il en devient palpable.
Respirez calmement. Quand vous serez pret, vous pourrez plonger.`;

  var KAPLOU_TEXT = "здравствуйте, я Каплуч, и я ...";
  var DRACULA_LINES = ["ViEnS dAnS my CasTle", "Grrrrrrrrr"];

  function typeOut(el, text, onDone) {
    el.textContent = "";
    el.classList.add("yy-typing");
    var i = 0, tm = 0, done = false;
    function end() {                         /* affiche tout le texte d'un coup (utilise aussi par « Passer ») */
      if (done) return; done = true; clearTimeout(tm);
      el.textContent = text; el.classList.remove("yy-typing");
      if (onDone) onDone();
    }
    (function tick() {
      if (done) return;
      i++;
      el.textContent = text.slice(0, i);
      if (i >= text.length) { end(); return; }
      var ch = text[i - 1];
      var delay = 16 + Math.random() * 26;
      if (ch === "," ) delay += 90;
      if (ch === "." || ch === "\n") delay += 220;
      tm = setTimeout(tick, delay);
    })();
    return { finish: end, isDone: function () { return done; } };
  }

  var CTA_AT_VH = 3.3;
  var PAGE_VH_MULT = 5.2;
  var cta = { boxW: 0, boxH: 0, boxTop: 0, arrowY: 0, fontCss: 0, lineH: 0, lines: [] };

  function wrapAlways(context, text, maxWidth) {
    var words = text.split(" "), lines = [], line = words[0];
    for (var i = 1; i < words.length; i++) {
      var test = line + " " + words[i];
      if (context.measureText(test).width < maxWidth) line = test;
      else { lines.push(line); line = words[i]; }
    }
    lines.push(line);
    return lines;
  }
  function computeCtaLayout() {
    var scratch = document.createElement("canvas").getContext("2d");
    cta.fontCss = mobile ? 16 : 19;
    cta.boxW = Math.min(560, VW * 0.86);
    var padCss = mobile ? 20 : 26;
    scratch.font = "bold " + cta.fontCss + "px Georgia, 'Times New Roman', serif";
    cta.lines = wrapAlways(scratch, CTA_TEXT, cta.boxW - padCss * 2);
    cta.lineH = cta.fontCss * 1.4;
    cta.pad = padCss;
    cta.boxH = cta.lines.length * cta.lineH + padCss * 2;
    var arrowSize = mobile ? 30 : 36;
    var gap = 16;
    var total = arrowSize + gap + cta.boxH;
    var topOfBlock = VH * CTA_AT_VH - total / 2;
    cta.arrowSize = arrowSize;
    cta.arrowY = topOfBlock + arrowSize / 2;
    cta.boxTop = topOfBlock + arrowSize + gap;
  }

  /* Gare, telephone uniquement : la zone du titre (nuage de points) faisait toujours 100vh, ce qui laissait un grand
     vide blanc sous le texte. On la raccourcit pour qu'elle s'arrete un peu sous le cercle de lettres. */
  var gareSaved = 0; /* hauteur (px) retiree a cette zone sur telephone */
  function gareH() { return (gareTitleSlot && gareTitleSlot.clientHeight) || VH; }
  function fitGareSlot() {
    var h = 0;
    if (window.innerWidth < 640) {
      var fs = 32 * 1.15;                                                   /* taille des lettres sur mobile */
      var r = Math.max(Math.min(VW, VH) * 0.28, (16 * fs * 0.62) / (2 * Math.PI * 0.92)); /* rayon du cercle de texte */
      var cy = VH / 2 - VH * 0.02;                                          /* centre du cercle (inchange) */
      h = Math.round(Math.min(VH, cy + r + fs + Math.max(70, VH * 0.12)));
    }
    gareTitleSlot.style.height = h ? h + "px" : "";
    gareSaved = h ? Math.max(0, VH - h) : 0;
  }

  function resize() {
    VW = window.innerWidth; VH = window.innerHeight;
    canvas.width = Math.max(1, Math.round(VW * DPR));
    canvas.height = Math.max(1, Math.round(VH * DPR));
    canvas.style.width = VW + "px"; canvas.style.height = VH + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    applyContentHeight();

    computeCtaLayout();
    hit.style.top = cta.boxTop + "px";
    hit.style.width = cta.boxW + "px";
    hit.style.height = cta.boxH + "px";

    subDocY = VH * SUBTITLE.atVH;
    enterSubAt = subDocY - VH * 0.75;
    exitSubAt = enterSubAt - VH * 0.35;
    var ctaDocY = VH * CTA_AT_VH;
    enterCtaAt = ctaDocY - VH * 0.75;
    exitCtaAt = enterCtaAt - VH * 0.35;

    fitGareSlot();
    /* telephone : fond noir sous la zone claire (et en rebond), pour ne jamais voir de blanc quand on scrolle tres vite vers le bas */
    if (window.innerWidth < 640) {
      gare.style.backgroundColor = "#000"; gare.style.backgroundImage = "linear-gradient(#f6f1e1, #f6f1e1)"; gare.style.backgroundRepeat = "no-repeat";
      gare.style.backgroundAttachment = "local";
      var lightH = Math.round(VH * 2.8 - gareSaved + VH * 1.7);
      try { if (gareDark && gareInner) lightH = Math.max(lightH, Math.round(gareInner.offsetTop + gareDark.offsetTop + gareDark.offsetHeight + 4)); } catch (e) {}
      gare.style.backgroundSize = "100% " + lightH + "px";
    } else { gare.style.backgroundColor = gare.style.backgroundImage = gare.style.backgroundAttachment = gare.style.backgroundSize = gare.style.backgroundRepeat = ""; }
    var slotRect = gareTitleSlot.getBoundingClientRect();
    var slotW = Math.max(1, Math.round((slotRect.width || VW) * DPR));
    var slotH = Math.max(1, Math.round((slotRect.height || VH) * DPR));
    gareCanvas.width = slotW; gareCanvas.height = slotH;
    gareCanvas.style.width = (slotRect.width || VW) + "px";
    gareCanvas.style.height = (slotRect.height || VH) + "px";
    gareCtx.setTransform(DPR, 0, 0, DPR, 0, 0);

    nidCanvas.width = Math.max(1, Math.round(VW * DPR));
    nidCanvas.height = Math.max(1, Math.round(VH * DPR));
    nidCanvas.style.width = VW + "px"; nidCanvas.style.height = VH + "px";
    nidCtx.setTransform(DPR, 0, 0, DPR, 0, 0);

    ready = VW > 10 && VH > 10;
  }

  function getWrappedLines(context, text, maxWidth) {
    if (!mobile) return [text];
    var words = text.split(' ');
    var lines = []; var currentLine = words[0];
    for (var i = 1; i < words.length; i++) {
      var word = words[i];
      var width = context.measureText(currentLine + " " + word).width;
      if (width < maxWidth) currentLine += " " + word;
      else { lines.push(currentLine); currentLine = word; }
    }
    lines.push(currentLine); return lines;
  }

  function scanPoints(off, docCenterY) {
    var w = off.width, h = off.height;
    var data = off.getContext("2d").getImageData(0, 0, w, h).data;
    var pts = []; var s = Math.max(1, Math.round(STEP * DPR));
    for (var y = 0; y < h; y += s) {
      for (var x = 0; x < w; x += s) {
        if (data[(y * w + x) * 4 + 3] > 120) {
          pts.push({ x: x / DPR, y: y / DPR + (docCenterY - VH / 2) });
        }
      }
    }
    return pts;
  }

  function buildCtaPoints() {
    var docCenterY = VH * CTA_AT_VH;
    var w = Math.max(1, Math.round(VW * DPR));
    var h = Math.max(1, Math.round(VH * DPR));
    var off = document.createElement("canvas");
    off.width = w; off.height = h;
    var octx = off.getContext("2d");
    octx.fillStyle = "#fff"; octx.strokeStyle = "#fff";
    octx.textAlign = "center"; octx.textBaseline = "middle";
    var toLocal = function (docY) { return (docY - docCenterY + VH / 2) * DPR; };
    octx.font = "bold " + Math.round(cta.arrowSize * DPR) + "px Georgia, 'Times New Roman', serif";
    octx.fillText("\u2193\ufe0e", w / 2, toLocal(cta.arrowY));
    var boxWpx = cta.boxW * DPR, boxHpx = cta.boxH * DPR;
    octx.lineWidth = Math.max(2, Math.round(5 * DPR));
    octx.strokeRect(w / 2 - boxWpx / 2, toLocal(cta.boxTop), boxWpx, boxHpx);
    octx.font = "bold " + Math.round(cta.fontCss * DPR) + "px Georgia, 'Times New Roman', serif";
    var lineHpx = cta.lineH * DPR;
    var firstLineY = toLocal(cta.boxTop + cta.pad) + lineHpx / 2;
    for (var l = 0; l < cta.lines.length; l++) octx.fillText(cta.lines[l], w / 2, firstLineY + l * lineHpx);
    return scanPoints(off, docCenterY);
  }

  function samplePoints(text, fontPx, docCenterY) {
    var f = mobile ? Math.max(22, fontPx * 0.7) : fontPx;
    var w = Math.max(1, Math.round(VW * DPR));
    var h = Math.max(1, Math.round(VH * DPR));
    var off = document.createElement("canvas");
    off.width = w; off.height = h;
    var octx = off.getContext("2d");
    octx.font = "bold " + Math.round(f * DPR) + "px Georgia, 'Times New Roman', serif";
    octx.textAlign = "center"; octx.textBaseline = "middle"; octx.fillStyle = "#fff";
    var maxWidth = w * 0.88;
    var lines = getWrappedLines(octx, text, maxWidth);
    var lineHeight = f * DPR * 1.3;
    var totalHeight = lines.length * lineHeight;
    var startY = (h / 2) - (totalHeight / 2) + (lineHeight / 2);
    for (var l = 0; l < lines.length; l++) octx.fillText(lines[l], w / 2, startY + (l * lineHeight));
    return scanPoints(off, docCenterY);
  }

  function scatterPoint() { return { x: Math.random() * VW, y: Math.random() * (VH * PAGE_VH_MULT) }; }
  var MAX_DURATION = 4200;
  var particles = [];
  function assignTargets(targets) {
    while (particles.length < targets.length) {
      var s = scatterPoint();
      particles.push({ x: s.x, y: s.y, sx: s.x, sy: s.y, tx: s.x, ty: s.y,
        nextStepAt: 0, stepInterval: 70 + Math.random() * 110, settled: true });
    }
    var now = performance.now();
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.sx = p.x; p.sy = p.y;
      if (i < targets.length) { p.tx = targets[i].x; p.ty = targets[i].y; p.isText = true; }
      else { var f = scatterPoint(); p.tx = f.x; p.ty = f.y; p.isText = false; }
      p.t0 = now; p.dur = 1500 + Math.random() * (MAX_DURATION - 1500);
      p.nextStepAt = now; p.settled = false;
    }
  }

  var zoomed = false;
  var perfSusp = false, stepDead = false, gWas = false, gareLoopDead = false, nWas = false;
  function step() {
    if (zoomed || perfSusp) { stepDead = true; return; }
    stepDead = false;
    var scrollY = wrap.scrollTop || 0;
    ctx.clearRect(0, 0, VW, VH);
    ctx.fillStyle = "#111"; ctx.beginPath();
    var now = performance.now();
    var pendingText = 0;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (!p.settled) {
        var elapsed = now - p.t0;
        if (elapsed >= p.dur) { p.x = p.tx; p.y = p.ty; p.settled = true; }
        else if (now >= p.nextStepAt) {
          var prog = elapsed / p.dur;
          var ease = 1 - Math.pow(1 - prog, 3);
          var bx = p.sx + (p.tx - p.sx) * ease;
          var by = p.sy + (p.ty - p.sy) * ease;
          var jitter = (1 - ease) * (1 - ease) * 24;
          p.x = bx + (Math.random() * 2 - 1) * jitter;
          p.y = by + (Math.random() * 2 - 1) * jitter;
          p.nextStepAt = now + p.stepInterval;
        }
      }
      if (p.isText && !p.settled) pendingText++;
      var sy = p.y - scrollY;
      if (sy < -60 || sy > VH + 60) continue;
      ctx.moveTo(p.x + 1.3, sy); ctx.arc(p.x, sy, 1.3, 0, Math.PI * 2);
    }
    ctx.fill();
    if (pendingText === 0 && displayState === "assembling") displayState = "settled";
    checkScroll(scrollY);
    requestAnimationFrame(step);
  }

  var currentDisplay = "title";
  var displayState = "idle";
  function triggerTitle() {
    currentDisplay = "title"; displayState = "assembling";
    assignTargets(samplePoints(TITLE.text, TITLE.size, VH * TITLE.atVH));
  }
  function triggerSubtitle() {
    currentDisplay = "subtitle"; displayState = "assembling";
    assignTargets(samplePoints(SUBTITLE.text, SUBTITLE.size, VH * SUBTITLE.atVH));
  }
  function triggerCta() {
    currentDisplay = "cta"; displayState = "assembling";
    assignTargets(buildCtaPoints());
  }
  var subDocY = 0, enterSubAt = 0, exitSubAt = 0, enterCtaAt = 0, exitCtaAt = 0;
  function checkScroll(scrollY) {
    if (currentDisplay === "title" && scrollY > enterSubAt) {
      if (displayState === "settled") { triggerSubtitle(); SFX.page(); }
    } else if (currentDisplay === "subtitle") {
      if (scrollY < exitSubAt) { triggerTitle(); SFX.back(); }
      else if (scrollY > enterCtaAt && displayState === "settled") { triggerCta(); SFX.page(); }
    } else if (currentDisplay === "cta" && scrollY < exitCtaAt) {
      triggerSubtitle(); SFX.back();
    }
    hit.classList.toggle("yy-active", currentDisplay === "cta");
  }

  function openInfo() {
    if (zoomed) return;
    hit.classList.add("yy-zoom");
    SFX.click();
    setTimeout(function () {
      zoomed = true; blank.classList.add("yy-show"); canvas.style.display = "none";
      typeOut(info, INFO_TEXT);
    }, 800);
  }
  hit.addEventListener("click", function () { if (currentDisplay !== "cta") return; openInfo(); });

  /* ============================================================
     TRAIN (accueil desktop)
     ============================================================ */
  var SECTIONS = [
    { label: "Accueil", action: function () { goHome(); } },
    { label: "Gare de Gertrude", action: function () { gareDepuisAccueil(); } }
  ];

  /* ============================================================
     GARE : titre tournant
     ============================================================ */
  var GARE_TEXT = "Gare de Gertrude";
  var gareParticles = [];
  var gareRunning = false;
  var gareFrame = 0;
  var gareTotalFrames = 0;
  var gareHoldUntil = 0;
  var gareRadius = 0;
  var gareFontSize = 0;
  var gareTmp = document.createElement("canvas");
  var gareTmpCtx = gareTmp.getContext("2d");
  var GARE_STEPS = 36;
  var GARE_HOLD_MS = 1000;

  function sampleGarePoints(angle, radius, fontPx) {
    var w = Math.max(1, Math.round(VW * DPR));
    var h = Math.max(1, Math.round(VH * DPR));
    gareTmp.width = w; gareTmp.height = h;
    var octx = gareTmpCtx;
    octx.setTransform(DPR, 0, 0, DPR, 0, 0);
    octx.clearRect(0, 0, VW, VH);
    octx.fillStyle = "#fff";
    if (mobile) octx.font = "bold " + Math.round(fontPx * 1.15) + "px Georgia, 'Times New Roman', serif";
    else octx.font = "400 " + fontPx + "px Georgia, 'Times New Roman', serif";
    octx.textAlign = "center"; octx.textBaseline = "middle";
    var cx = VW / 2; var cy = VH / 2 - VH * 0.02;
    var full = GARE_TEXT; var widths = []; var totalW = 0;
    for (var i = 0; i < full.length; i++) {
      var cw = octx.measureText(full[i]).width;
      widths.push(cw); totalW += cw;
    }
    var r = radius; var circumference = 2 * Math.PI * r;
    if (totalW > circumference * 0.92) r = totalW / (2 * Math.PI * 0.92);
    var start = -Math.PI / 2 + angle; var acc = 0;
    for (var k = 0; k < full.length; k++) {
      var ch = full[k];
      if (ch === " ") { acc += widths[k]; continue; }
      var frac = (acc + widths[k] / 2) / totalW;
      var a = start + frac * Math.PI * 2;
      var x = cx + Math.cos(a) * r; var y = cy + Math.sin(a) * r;
      octx.save(); octx.translate(x, y); octx.rotate(a + Math.PI / 2); octx.fillText(ch, 0, 0); octx.restore();
      acc += widths[k];
    }
    var data = octx.getImageData(0, 0, w, h).data; var pts = [];
    var s = Math.max(1, Math.round(STEP * DPR));
    for (var yy = 0; yy < h; yy += s) for (var xx = 0; xx < w; xx += s)
      if (data[(yy * w + xx) * 4 + 3] > 120) pts.push({ x: xx / DPR, y: yy / DPR });
    return pts;
  }
  function initGareParticles(n) {
    gareParticles = [];
    for (var i = 0; i < n; i++) gareParticles.push({
      x: Math.random() * VW, y: Math.random() * gareH(), sx: 0, sy: 0, tx: 0, ty: 0,
      t0: 0, dur: 1, nextStepAt: 0, stepInterval: 70 + Math.random() * 110, settled: true });
  }
  function assignGareTargets(targets) {
    while (gareParticles.length < targets.length) gareParticles.push({
      x: Math.random() * VW, y: Math.random() * gareH(), sx: 0, sy: 0, tx: 0, ty: 0,
      t0: 0, dur: 1, nextStepAt: 0, stepInterval: 70 + Math.random() * 110, settled: true });
    var now = performance.now();
    for (var i = 0; i < gareParticles.length; i++) {
      var p = gareParticles[i];
      p.sx = p.x; p.sy = p.y;
      if (i < targets.length) { p.tx = targets[i].x; p.ty = targets[i].y; p.isText = true; }
      else { p.tx = Math.random() * VW; p.ty = Math.random() * gareH(); p.isText = false; }
      p.t0 = now; p.dur = 700 + Math.random() * 900;
      p.nextStepAt = now; p.settled = false;
    }
  }
  function gareStep() {
    if (!gareRunning) { gareLoopDead = true; return; }
    gareLoopDead = false;
    var now = performance.now();
    gareCtx.clearRect(0, 0, VW, VH);
    gareCtx.fillStyle = "#111"; gareCtx.beginPath();
    var pending = 0;
    for (var i = 0; i < gareParticles.length; i++) {
      var p = gareParticles[i];
      if (!p.settled) {
        var elapsed = now - p.t0;
        if (elapsed >= p.dur) { p.x = p.tx; p.y = p.ty; p.settled = true; }
        else if (now >= p.nextStepAt) {
          var prog = elapsed / p.dur; var ease = 1 - Math.pow(1 - prog, 3);
          var bx = p.sx + (p.tx - p.sx) * ease; var by = p.sy + (p.ty - p.sy) * ease;
          var jitter = (1 - ease) * (1 - ease) * 16;
          p.x = bx + (Math.random() * 2 - 1) * jitter; p.y = by + (Math.random() * 2 - 1) * jitter;
          p.nextStepAt = now + p.stepInterval;
        }
      }
      if (p.isText && !p.settled) pending++;
      gareCtx.moveTo(p.x + 1.3, p.y); gareCtx.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
    }
    gareCtx.fill();
    if (pending === 0 && now >= gareHoldUntil) {
      gareFrame = (gareFrame + 1) % gareTotalFrames;
      var angle = (gareFrame / gareTotalFrames) * Math.PI * 2;
      assignGareTargets(sampleGarePoints(angle, gareRadius, gareFontSize));
      gareHoldUntil = now + GARE_HOLD_MS;
    }
    requestAnimationFrame(gareStep);
  }

  function hideBottomNav() {
    trainBar.classList.add("yy-hidden");
    balloonWrap.classList.add("yy-hidden");
  }
  function showBottomNav() {
    if (mobile) { trainBar.classList.add("yy-hidden"); balloonWrap.classList.remove("yy-hidden"); }
    else { trainBar.classList.remove("yy-hidden"); balloonWrap.classList.add("yy-hidden"); }
  }

  /* ============================================================
     KAPLOUTCH
     ============================================================ */
  var kaplouEl = null; var kaplouDialogOpen = false;
  function removeKaplou() {
    removeJoser();
    if (kaplouEl && kaplouEl.parentNode) kaplouEl.parentNode.removeChild(kaplouEl);
    kaplouEl = null;
    kaplouDialog.classList.remove("yy-show");
    kaplouDialogOpen = false; kaplouAsking = false; kaplouBtns.classList.remove("yy-on");
    kaplouText.textContent = "";
  }
  var KAPLOU_SPICY = "здравствуйте, я Каплуч, и я ... хочу показать тебе кое-что острое. Veux-tu voir des choses épicées ?";
  function spawnKaplou() {
    removeKaplou();
    if (window.__YYASM && window.__YYASM.phase().state !== "none") return;
    if (Math.random() >= 0.5) return;
    var innerRect = gareInner.getBoundingClientRect();
    var size = mobile ? 110 : 150;
    // KaplouTch ne doit apparaitre que dans la partie blanche de la gare
    // (titre + tableau des destinations), jamais dans la zone sombre / le club.
    var whiteEnd = gareDark ? gareDark.offsetTop : (gareInner.scrollHeight || innerRect.height);
    var minY = VH * 0.95 - gareSaved;
    var maxY = Math.max(minY + 40, whiteEnd - size - 30);
    var el = document.createElement("div");
    el.className = "yy-kaplou";
    el.style.width = size + "px";
    var maxX = Math.max(0, innerRect.width - size - 20);
    var x = 20 + Math.random() * maxX;
    var y = minY + Math.random() * (maxY - minY);
    el.style.left = x + "px"; el.style.top = y + "px";
    var img = document.createElement("img");
    img.src = KAPLOU_IMG; img.alt = "KaplouTch"; img.draggable = false;
    el.appendChild(img);
    el.addEventListener("click", function (e) { e.stopPropagation(); openKaplouDialog(el); });
    gareInner.appendChild(el);
    kaplouEl = el;
  }
  function openKaplouDialog(el) {
    if (kaplouDialogOpen) return;
    kaplouDialogOpen = true;
    SFX.kaplou();
    el.classList.add("yy-kaplou-zoom");
    setTimeout(function () {
      var ask = Math.random() < 1 / 3;   /* une fois sur trois, il propose de montrer sa page « epicee » */
      kaplouDialog.classList.add("yy-show");
      typeOut(kaplouText, ask ? KAPLOU_SPICY : KAPLOU_TEXT, ask ? function () { kaplouAsking = true; kaplouBtns.classList.add("yy-on"); } : null);
    }, 450);
  }
  function kaplouClose() {
    kaplouDialogOpen = false; kaplouAsking = false; kaplouBtns.classList.remove("yy-on");
    kaplouDialog.classList.remove("yy-show");
    kaplouText.textContent = "";
    var el = kaplouEl;
    setTimeout(function () {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      if (el === kaplouEl) kaplouEl = null;
    }, 300);
  }
  kaplouDialog.addEventListener("click", function () { if (!kaplouDialogOpen || kaplouAsking) return; kaplouClose(); });
  kaplouBtns.addEventListener("click", function (e) {
    e.stopPropagation(); var b = e.target.closest ? e.target.closest("button") : null; if (!b) return;
    if (b.getAttribute("data-a") === "yes") { try { window.__openKaplouHub(); } catch (x) {} }
    kaplouClose();
  });

  /* ============================================================
     JOSER (le cailloux) : 1 chance sur 3, pose sur le haut du bouton « Destination 3 »
     ============================================================ */
  var JOSER_GARE_CHANCE = 1 / 3, JOSER_DEST_INDEX = 2;
  var joserEl = null, joserOpen = false, joserAsking = false;
  function placeJoser() {
    if (!joserEl) return;
    var btn = board.querySelector('.yy-board-btn[data-idx="' + JOSER_DEST_INDEX + '"]'); if (!btn) return;
    var w = mobile ? 58 : 76, h = Math.round(w * 15 / 29);
    joserEl.style.width = w + "px";
    joserEl.style.left = Math.round(btn.offsetLeft + btn.offsetWidth * 0.72 - w / 2) + "px";
    joserEl.style.top = Math.round(btn.offsetTop - h + 2) + "px";
  }
  function removeJoser() {
    if (joserEl && joserEl.parentNode) joserEl.parentNode.removeChild(joserEl);
    joserEl = null; joserOpen = false; joserAsking = false;
    joserDialog.classList.remove("yy-show"); joserBtns.classList.remove("yy-on"); joserText.textContent = "";
  }
  function spawnJoser() {
    removeJoser();
    if (window.__YYASM && window.__YYASM.phase().state !== "none") return;
    if (Math.random() >= JOSER_GARE_CHANCE) return;
    var el = document.createElement("div");
    el.className = "yy-joser";
    var img = document.createElement("img"); img.src = window.__JOSER_IMG; img.alt = "Joser"; img.draggable = false;
    el.appendChild(img);
    if (Math.random() < 0.5) {   /* une chance sur deux : bulle de pensee -> lance le jeu Cailloux */
      var bub = document.createElement("div"); bub.className = "yy-joser-bub"; bub.textContent = "\uD83E\uDEA8"; bub.title = "Cailloux";
      bub.addEventListener("click", function (e) { e.stopPropagation(); SFX.click(); if (window.__openCailloux) window.__openCailloux(); });
      el.appendChild(bub);
    }
    el.addEventListener("click", function (e) { e.stopPropagation(); openJoserDialog(); });
    board.appendChild(el); joserEl = el; placeJoser();
    setTimeout(placeJoser, 600); setTimeout(placeJoser, 1800);
  }
  function openJoserDialog() {
    if (joserOpen) return;
    joserOpen = true; SFX.click();
    var k = window.__JOSER_PICK();
    joserAsking = (k === 2);
    joserDialog.classList.add("yy-show"); joserBtns.classList.toggle("yy-on", joserAsking);
    typeOut(joserText, joserAsking ? "Salut ! Veux-tu acceder a ma maison ?" : window.__JOSER_LINES[k]);
  }
  function closeJoserDialog() {
    joserOpen = false; joserAsking = false;
    joserDialog.classList.remove("yy-show"); joserBtns.classList.remove("yy-on"); joserText.textContent = "";
  }
  joserDialog.addEventListener("click", function (e) {
    if (!joserOpen) return;
    var b = e.target.closest ? e.target.closest("button") : null;
    if (b) { var yes = b.getAttribute("data-a") === "yes"; closeJoserDialog(); if (yes && window.__openJoserHouse) window.__openJoserHouse(); return; }
    if (!joserAsking) closeJoserDialog();
  });
  window.addEventListener("resize", placeJoser);

  /* ============================================================
     DRACULA (uniquement dans le bas sombre de la gare)
     ============================================================ */
  var draculaEl = null; var draculaDialogOpen = false;
  var draculaSpawned = false;

  function removeDracula() {
    if (draculaEl && draculaEl.parentNode) draculaEl.parentNode.removeChild(draculaEl);
    draculaEl = null;
    draculaDialog.classList.remove("yy-show");
    draculaDialogOpen = false;
    draculaText.textContent = "";
  }

  // Dracula n'apparait que si on a scrolle assez bas dans la gare.
  function trySpawnDracula() {
    if (draculaSpawned) return;
    if (window.__YYASM && window.__YYASM.phase().state !== "none") return;
    if (Math.random() >= 1 / 3) { draculaSpawned = true; return; } // une chance sur trois
    draculaSpawned = true;

    var gareRect = gare.getBoundingClientRect();
    var totalH = gare.scrollHeight || gareInner.scrollHeight;

    // Zone d'apparition : dans la partie basse sombre
    // Le club commence apres le titre (100vh) + board (~90vh) + dark (200vh)
    var darkStart = VH * 1.9 + VH * 0.9 - gareSaved;
    var darkEnd = darkStart + VH * 2;
    var y = darkStart + Math.random() * Math.max(40, darkEnd - darkStart);

    var el = document.createElement("div");
    el.className = "yy-dracula";
    var size = mobile ? 110 : 150;
    el.style.width = size + "px";

    var maxX = Math.max(0, (gareRect.width || VW) - size - 20);
    var x = 20 + Math.random() * maxX;
    el.style.left = x + "px";
    el.style.top = y + "px";

    var img = document.createElement("img");
    img.src = DRACULA_IMG;
    img.alt = "Dracula";
    img.draggable = false;
    el.appendChild(img);

    el.addEventListener("click", function (e) {
      e.stopPropagation();
      openDraculaDialog(el);
    });

    gareInner.appendChild(el);
    draculaEl = el;
  }

  function openDraculaDialog(el) {
    if (draculaDialogOpen) return;
    draculaDialogOpen = true;
    SFX.dracula();
    el.classList.add("yy-dracula-zoom");
    var line = DRACULA_LINES[Math.floor(Math.random() * DRACULA_LINES.length)];
    setTimeout(function () {
      draculaDialog.classList.add("yy-show");
      typeOut(draculaText, line);
    }, 450);
  }
  draculaDialog.addEventListener("click", function () {
    if (!draculaDialogOpen) return;
    draculaDialogOpen = false;
    draculaDialog.classList.remove("yy-show");
    draculaText.textContent = "";
    var el = draculaEl;
    setTimeout(function () {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      if (el === draculaEl) draculaEl = null;
    }, 300);
  });

  // On regarde regulierement ou on en est dans le scroll de la gare :
  // - quand on entre dans la zone sombre, on tente de faire apparaitre Dracula
  // - on met a jour la luminosite generale de la page
  function updateGareScroll() {
    if (!gare.classList.contains("yy-show")) return;
    var scrollY = gare.scrollTop || 0;
    var darkStart = VH * 2.8 - gareSaved; // debut de la zone sombre
    if (scrollY >= darkStart - VH * 0.5) {
      trySpawnDracula();
    }
  }

  /* ============================================================
     OUVERTURE / FERMETURE DES PAGES
     ============================================================ */

  /* ============================================================
     PASSAGE SURPRISE A LA GARE (1 chance sur 2) + musique 4 s avant
     ============================================================ */
  var FLYER_CHANCE = 0.5;
  var FLYER_MUSIC_ID = "2yJgwwDcgV8";
  var FLYER_LEAD_MS = 4000;      /* la musique demarre 4 s avant que la creature soit visible */
  var FLYER_CROSS_MS = 6500;
  var FLYER_IMG = "";            /* optionnel : URL ou data: de ta propre image (sinon la creature pixel art ci-dessous) */
  var FLYER_SVG = '<svg viewBox="0 0 96 66" xmlns="http://www.w3.org/2000/svg"><rect x="24" y="0" width="6" height="6" fill="#6b3f8f"/><rect x="30" y="0" width="6" height="6" fill="#6b3f8f"/><rect x="36" y="0" width="6" height="6" fill="#6b3f8f"/><rect x="42" y="0" width="6" height="6" fill="#6b3f8f"/><rect x="48" y="0" width="6" height="6" fill="#6b3f8f"/><rect x="54" y="0" width="6" height="6" fill="#6b3f8f"/><rect x="18" y="6" width="6" height="6" fill="#6b3f8f"/><rect x="24" y="6" width="6" height="6" fill="#c9a7f0"/><rect x="30" y="6" width="6" height="6" fill="#c9a7f0"/><rect x="36" y="6" width="6" height="6" fill="#c9a7f0"/><rect x="42" y="6" width="6" height="6" fill="#c9a7f0"/><rect x="48" y="6" width="6" height="6" fill="#c9a7f0"/><rect x="54" y="6" width="6" height="6" fill="#c9a7f0"/><rect x="60" y="6" width="6" height="6" fill="#c9a7f0"/><rect x="66" y="6" width="6" height="6" fill="#6b3f8f"/><rect x="12" y="12" width="6" height="6" fill="#6b3f8f"/><rect x="18" y="12" width="6" height="6" fill="#c9a7f0"/><rect x="24" y="12" width="6" height="6" fill="#c9a7f0"/><rect x="30" y="12" width="6" height="6" fill="#c9a7f0"/><rect x="36" y="12" width="6" height="6" fill="#c9a7f0"/><rect x="42" y="12" width="6" height="6" fill="#c9a7f0"/><rect x="48" y="12" width="6" height="6" fill="#c9a7f0"/><rect x="54" y="12" width="6" height="6" fill="#c9a7f0"/><rect x="60" y="12" width="6" height="6" fill="#c9a7f0"/><rect x="66" y="12" width="6" height="6" fill="#c9a7f0"/><rect x="72" y="12" width="6" height="6" fill="#6b3f8f"/><rect x="6" y="18" width="6" height="6" fill="#6b3f8f"/><rect x="12" y="18" width="6" height="6" fill="#c9a7f0"/><rect x="18" y="18" width="6" height="6" fill="#c9a7f0"/><rect x="24" y="18" width="6" height="6" fill="#c9a7f0"/><rect x="30" y="18" width="6" height="6" fill="#ffffff"/><rect x="36" y="18" width="6" height="6" fill="#ffffff"/><rect x="42" y="18" width="6" height="6" fill="#c9a7f0"/><rect x="48" y="18" width="6" height="6" fill="#c9a7f0"/><rect x="54" y="18" width="6" height="6" fill="#ffffff"/><rect x="60" y="18" width="6" height="6" fill="#ffffff"/><rect x="66" y="18" width="6" height="6" fill="#c9a7f0"/><rect x="72" y="18" width="6" height="6" fill="#c9a7f0"/><rect x="78" y="18" width="6" height="6" fill="#6b3f8f"/><rect x="6" y="24" width="6" height="6" fill="#6b3f8f"/><rect x="12" y="24" width="6" height="6" fill="#c9a7f0"/><rect x="18" y="24" width="6" height="6" fill="#c9a7f0"/><rect x="24" y="24" width="6" height="6" fill="#c9a7f0"/><rect x="30" y="24" width="6" height="6" fill="#ffffff"/><rect x="36" y="24" width="6" height="6" fill="#222"/><rect x="42" y="24" width="6" height="6" fill="#c9a7f0"/><rect x="48" y="24" width="6" height="6" fill="#c9a7f0"/><rect x="54" y="24" width="6" height="6" fill="#ffffff"/><rect x="60" y="24" width="6" height="6" fill="#222"/><rect x="66" y="24" width="6" height="6" fill="#c9a7f0"/><rect x="72" y="24" width="6" height="6" fill="#c9a7f0"/><rect x="78" y="24" width="6" height="6" fill="#6b3f8f"/><rect x="6" y="30" width="6" height="6" fill="#6b3f8f"/><rect x="12" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="18" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="24" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="30" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="36" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="42" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="48" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="54" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="60" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="66" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="72" y="30" width="6" height="6" fill="#c9a7f0"/><rect x="78" y="30" width="6" height="6" fill="#6b3f8f"/><rect x="90" y="30" width="6" height="6" fill="#ffd23f"/><rect x="6" y="36" width="6" height="6" fill="#6b3f8f"/><rect x="12" y="36" width="6" height="6" fill="#c9a7f0"/><rect x="18" y="36" width="6" height="6" fill="#c9a7f0"/><rect x="24" y="36" width="6" height="6" fill="#ff9ec7"/><rect x="30" y="36" width="6" height="6" fill="#c9a7f0"/><rect x="36" y="36" width="6" height="6" fill="#c9a7f0"/><rect x="42" y="36" width="6" height="6" fill="#c9a7f0"/><rect x="48" y="36" width="6" height="6" fill="#c9a7f0"/><rect x="54" y="36" width="6" height="6" fill="#c9a7f0"/><rect x="60" y="36" width="6" height="6" fill="#c9a7f0"/><rect x="66" y="36" width="6" height="6" fill="#ff9ec7"/><rect x="72" y="36" width="6" height="6" fill="#c9a7f0"/><rect x="78" y="36" width="6" height="6" fill="#6b3f8f"/><rect x="84" y="36" width="6" height="6" fill="#ffd23f"/><rect x="90" y="36" width="6" height="6" fill="#ffd23f"/><rect x="6" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="12" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="18" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="24" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="30" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="36" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="42" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="48" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="54" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="60" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="66" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="72" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="78" y="42" width="6" height="6" fill="#6b3f8f"/><rect x="84" y="42" width="6" height="6" fill="#ffd23f"/><rect x="90" y="42" width="6" height="6" fill="#ff8c1a"/><rect x="12" y="48" width="6" height="6" fill="#9b72c9"/><rect x="24" y="48" width="6" height="6" fill="#9b72c9"/><rect x="36" y="48" width="6" height="6" fill="#9b72c9"/><rect x="48" y="48" width="6" height="6" fill="#9b72c9"/><rect x="60" y="48" width="6" height="6" fill="#9b72c9"/><rect x="72" y="48" width="6" height="6" fill="#9b72c9"/><rect x="6" y="54" width="6" height="6" fill="#9b72c9"/><rect x="18" y="54" width="6" height="6" fill="#9b72c9"/><rect x="30" y="54" width="6" height="6" fill="#9b72c9"/><rect x="42" y="54" width="6" height="6" fill="#9b72c9"/><rect x="54" y="54" width="6" height="6" fill="#9b72c9"/><rect x="66" y="54" width="6" height="6" fill="#9b72c9"/><rect x="78" y="54" width="6" height="6" fill="#9b72c9"/><rect x="12" y="60" width="6" height="6" fill="#9b72c9"/><rect x="24" y="60" width="6" height="6" fill="#9b72c9"/><rect x="36" y="60" width="6" height="6" fill="#9b72c9"/><rect x="48" y="60" width="6" height="6" fill="#9b72c9"/><rect x="60" y="60" width="6" height="6" fill="#9b72c9"/><rect x="72" y="60" width="6" height="6" fill="#9b72c9"/></svg>';
  var flyerBusy = false, flyerPlayer = null, flyerEl = null, flyerWatch = null, flyerTimer = null, flyerFallback = null, flyerMusicTimer = null, flyerMusicDone = false;
  var FLYER_MUSIC_MAX_MS = 20000;   /* la musique s'arrete au bout de 20 secondes */

  function flyerYT(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); cb(); };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      var s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
    }
  }
  function flyerStopAll() {
    clearInterval(flyerWatch); clearTimeout(flyerTimer); clearTimeout(flyerFallback); clearTimeout(flyerMusicTimer);
    if (flyerPlayer) { try { flyerPlayer.pauseVideo(); } catch (e) {} }
    if (flyerEl) { flyerEl.style.display = "none"; if (flyerEl.getAnimations) flyerEl.getAnimations().forEach(function (x) { x.cancel(); }); }
    flyerBusy = false;
  }
  window.__yyStopFlyer = flyerStopAll;

  function launchFlyer() {
    if (!flyerBusy) return;
    if (!flyerEl) {
      flyerEl = document.createElement("div"); flyerEl.className = "yy-flyer";
      flyerEl.innerHTML = '<div class="yy-trail"></div>' + (FLYER_IMG ? '<img alt="" src="' + FLYER_IMG + '">' : FLYER_SVG);
      (root.querySelector(".yy-wrap") || root).appendChild(flyerEl);
    }
    var vw = window.innerWidth, vh = window.innerHeight, m = 140;
    var edge = Math.floor(Math.random() * 4), sx, sy, ex, ey;
    var r1 = 0.15 + Math.random() * 0.7, r2 = 0.15 + Math.random() * 0.7;
    if (edge === 0)      { sx = -m; sy = vh * r1; ex = vw + m; ey = vh * r2; }
    else if (edge === 1) { sx = vw + m; sy = vh * r1; ex = -m; ey = vh * r2; }
    else if (edge === 2) { sx = vw * r1; sy = -m; ex = vw * r2; ey = vh + m; }
    else                 { sx = vw * r1; sy = vh + m; ex = vw * r2; ey = -m; }
    var ang = Math.atan2(ey - sy, ex - sx), flip = Math.abs(ang) > Math.PI / 2 ? " scaleY(-1)" : "";
    flyerEl.style.display = "block";
    var an = flyerEl.animate([
      { transform: "translate(" + sx + "px," + sy + "px) rotate(" + ang + "rad)" + flip },
      { transform: "translate(" + ex + "px," + ey + "px) rotate(" + ang + "rad)" + flip }
    ], { duration: FLYER_CROSS_MS, easing: "linear", fill: "forwards" });
    an.onfinish = function () { flyerEl.style.display = "none"; };
  }

  /* ---- musique de secours : petit morceau chiptune ORIGINAL, synthetise (aucun droit, aucun reseau) ---- */
  var synthCtx = null;
  function synthStop() { if (synthCtx) { try { synthCtx.close(); } catch (e) {} synthCtx = null; } }
  function synthStart() {
    synthStop();
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    var ctx = new AC(); synthCtx = ctx; try { ctx.resume(); } catch (e) {}
    var master = ctx.createGain(); master.gain.value = 0.11; master.connect(ctx.destination);
    var step = 60 / 150 / 2, t0 = ctx.currentTime + 0.05;
    var A = [72,0,76,79,76,0,72,74, 76,0,79,83,79,0,76,74, 77,0,81,84,81,0,77,76, 79,76,74,72,74,76,79,0];
    var B = [84,0,83,81,79,0,76,79, 81,0,79,76,74,0,72,74, 76,79,84,79,76,79,81,83, 84,0,0,0,79,0,0,0];
    var melody = A.concat(B, A);
    var roots = [48,48,53,55, 57,53,55,48, 48,48,53,55];
    var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
    function tone(type, freq, start, dur, vol) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, start); g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
      o.connect(g); g.connect(master); o.start(start); o.stop(start + dur + 0.02);
    }
    var nb = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate), d = nb.getChannelData(0);
    for (var k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
    melody.forEach(function (n, i) {
      var t = t0 + i * step, bar = Math.floor(i / 8);
      if (n) tone("square", hz(n), t, step * 0.9, 0.5);
      if (i % 2 === 0) tone("triangle", hz(roots[bar] + (i % 4 === 2 ? 7 : 0) - 12), t, step * 1.8, 0.9);
      if (i % 2 === 1) {
        var src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = nb;
        g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.04);
        src.connect(g); g.connect(master); src.start(t);
      }
    });
  }
  var flyerOnPlay = null, flyerUsingSynth = false;
  function flyerMusicStopOnly() {            /* coupe uniquement la musique (la creature continue sa route) */
    flyerMusicDone = true; flyerOnPlay = null; synthStop();
    if (flyerPlayer) { try { flyerPlayer.pauseVideo(); } catch (e) {} }
  }
  var _stopAllBase = flyerStopAll;
  flyerStopAll = function () { synthStop(); flyerOnPlay = null; _stopAllBase(); };
  window.__yyStopFlyer = flyerStopAll;

  function gareArrivalEvent(force) {
    if (force) flyerStopAll();
    else if (flyerBusy || Math.random() >= FLYER_CHANCE) return;
    flyerBusy = true; flyerUsingSynth = false; flyerMusicDone = false; clearTimeout(flyerMusicTimer);
    var started = false;
    function begin() {                       /* le son joue reellement : la creature suivra dans 4 s */
      if (started) return; started = true; clearTimeout(flyerFallback);
      clearTimeout(flyerMusicTimer); flyerMusicTimer = setTimeout(flyerMusicStopOnly, FLYER_MUSIC_MAX_MS);
      flyerTimer = setTimeout(launchFlyer, FLYER_LEAD_MS);
    }
    function useSynth() {                    /* YouTube bloque / muet : musique de secours */
      if (started || !flyerBusy) return;
      flyerUsingSynth = true;
      if (flyerPlayer) { try { flyerPlayer.pauseVideo(); } catch (e) {} }
      synthStart(); begin();
    }
    flyerOnPlay = function () { if (!flyerUsingSynth) begin(); };
    flyerFallback = setTimeout(useSynth, 2500);
    flyerYT(function () {
      if (!flyerBusy) return;
      if (flyerPlayer) { try { flyerPlayer.seekTo(0, true); flyerPlayer.playVideo(); } catch (e) {} return; }
      var h = document.createElement("div");
      h.style.cssText = "position:fixed;left:-400px;top:0;width:200px;height:200px;opacity:0;pointer-events:none;";
      h.innerHTML = '<div id="yyFlyerMusic"></div>'; document.body.appendChild(h);
      flyerPlayer = new YT.Player("yyFlyerMusic", { width: 200, height: 200, videoId: FLYER_MUSIC_ID,
        playerVars: { autoplay: 1, controls: 0, loop: 0, playsinline: 1, rel: 0, disablekb: 1, fs: 0 },
        events: {
          onReady: function (ev) { if (flyerBusy && !flyerMusicDone) { try { ev.target.playVideo(); } catch (e) {} } },
          onStateChange: function (ev) { if (ev.data === 1 && flyerMusicDone) { try { ev.target.pauseVideo(); } catch (e) {} return; } if (ev.data === 1 && flyerBusy && flyerOnPlay) flyerOnPlay(); },
          onError: function () { useSynth(); }
        } });
    });
    /* la musique s'arrete des qu'on quitte la gare */
    flyerWatch = setInterval(function () {
      if (!force && !gare.classList.contains("yy-show")) flyerStopAll();
    }, 300);
  }

  function gareDepuisAccueil() { if (window.__yyRentree) window.__yyRentree(openGare); else openGare(); }
  function openGare() {
    if (window.__yyButcher) window.__yyButcher.roll();
    gareArrivalEvent();
    hideBottomNav();
    blank.classList.remove("yy-show");
    zoomed = true;
    gare.classList.add("yy-show");
    gare.scrollTop = 0;
    setTimeout(function () { try { resize(); } catch (e) {} }, 500);
    gareRunning = true;
    gareFrame = 0;
    gareTotalFrames = GARE_STEPS;
    gareRadius = Math.min(VW, VH) * 0.28;
    gareFontSize = mobile ? 32 : 42;
    initGareParticles(mobile ? 900 : 2200);
    assignGareTargets(sampleGarePoints(0, gareRadius, gareFontSize));
    gareHoldUntil = performance.now() + GARE_HOLD_MS;
    gareStep();
    updateGareSign();

    // reset de Dracula a chaque ouverture
    removeDracula();
    draculaSpawned = false;
    gare.scrollTop = 0;
    updateGareScroll();

    SFX.page();

    // KaplouTch : une chance sur deux d'apparaitre a chaque ouverture
    setTimeout(function () { spawnKaplou(); spawnJoser(); }, 400);

    // Descartes (1 chance sur 5) et mode chaos (1 chance sur 10) : a CHAQUE arrivee en gare,
    // pas seulement au premier chargement de la page (train, retour d'ocean, retour du nid, etc.)
    if (Math.random() < 1 / 5) {
      setTimeout(triggerScream, 3000 + Math.random() * 9000);
    }
    if (Math.random() < 1 / 10) {
      setTimeout(startChaos, 2000 + Math.random() * 7000);
    }
  }

  function goHome() {
    hideBottomNav();
    removeKaplou();
    removeDracula();
    blank.classList.remove("yy-show");
    oceanIntro.classList.remove("yy-show");
    ocean.classList.remove("yy-show");
    gare.classList.remove("yy-show");
    nid.classList.remove("yy-show");
    dclub.classList.remove("yy-show");
    nidRunning = false;
    clearTimeout(nidLetterTimer);
    oceanIntroRunning = false;
    gareRunning = false;
    gareCtx.clearRect(0, 0, VW, VH);

    canvas.style.display = "block";
    hit.classList.remove("yy-zoom");
    zoomed = false;
    wrap.scrollTop = 0;
    currentDisplay = "title";
    displayState = "assembling";
    showBottomNav();
    updateHomeSign();

    requestAnimationFrame(step);
    assignTargets(samplePoints(TITLE.text, TITLE.size, VH * TITLE.atVH));
    SFX.back();
  }

  /* ============================================================
     TABLEAU DES DESTINATIONS
     ============================================================ */
  var DESTINATIONS = [
    { label: "Accueil", note: "revenir au debut", key: "home" },
    { label: "Le port", note: "montgolfiere · sous-marin · office du tourisme", key: "port" },
    { label: "Nid des Aracnus pixelanus", note: "n'entrez qu'a vos risques", key: "nid" },
    { label: "La foret", note: "montgolfiere rouge · chemin vers Articleland", key: "articland",
      url: "https://lesgensquifontdelarz.blog4ever.com/articles" },
    { label: "Le grand marché interdimensionnel", note: "canards en toge · cubes flottants · boutiques à perte de vue", key: "marche" },
    { label: "Le bouton de la revolution", note: "", key: "revo" }
  ];
  window.__yyRevoOnChange = function () {   /* le stand a change d'etat (menu debug) : on remplace juste son bouton */
    var old = board.querySelector('[data-key="revo"]'); if (!old || !window.__yyRevo) return;
    var tmp = document.createElement("div"); tmp.innerHTML = window.__yyRevo.buttonHTML(parseInt(old.getAttribute("data-idx"), 10));
    if (tmp.firstChild) old.parentNode.replaceChild(tmp.firstChild, old);
  };
  function buildBoard() {
    var html = "";
    if (window.__yyRevo && !root.getElementById("yyRevoStyle")) { var rst = document.createElement("style"); rst.id = "yyRevoStyle"; rst.textContent = window.__yyRevo.css; root.appendChild(rst); }
    DESTINATIONS.forEach(function (d, i) {
      if (d.key === "revo") { html += window.__yyRevo ? window.__yyRevo.buttonHTML(i) : ""; return; }
      html += '<button class="yy-board-btn" data-key="' + d.key + '" data-idx="' + i + '">' +
        '<span class="yy-board-line">Destination ' + (i + 1) + '</span>' +
        '<span class="yy-board-name">' + d.label + '</span>' +
        '<span class="yy-board-note">' + d.note + '</span></button>';
    });
    board.innerHTML = html;
    board.addEventListener("click", function (e) {
      var btn = e.target.closest(".yy-board-btn");
      if (!btn) return;
      var key = btn.getAttribute("data-key");
      if (key === "home") goHome();
      else if (key === "ocean") openOceanIntro();
      else if (key === "nid") { openNid(); if (window.__openNidWorld && window.__yyNidHooks) { window.__yyNidHooks.pause(); window.__openNidWorld(); } }
      else if (key === "port") { if (window.__openPort) window.__openPort(); }
      else if (key === "marche") { if (window.__openMarche) window.__openMarche(); }
      else if (key === "revo") { if (window.__yyRevo) window.__yyRevo.click(); }
      else if (key === "articland") {
        var d = DESTINATIONS[parseInt(btn.getAttribute("data-idx"), 10)];
        if (window.__openForest) window.__openForest({ from: "gare" }); else if (window.__showArticleland) window.__showArticleland();
      }
    });
  }

  /* ============================================================
     OCEAN
     ============================================================ */
  var oceanIntroRunning = false;
  var oceanIntroTyped = false;
  var oceanTypedTotal = 1;
  function openOceanIntro() {
    hideBottomNav();
    removeKaplou();
    removeDracula();
    oceanIntro.classList.add("yy-show");
    oceanIntro.scrollTop = 0;
    oceanIntroText.textContent = "";
    oceanDiveWrap.classList.remove("yy-ready");
    oceanIntroTyped = false;
    oceanSkipFlag = false;
    oceanSkip.classList.remove("yy-gone");
    oceanIntroRunning = true;
    oceanTypedTotal = Math.max(1, OCEAN_TEXT.length);
    oceanIntro.style.background = "#ffffff";
    typeOcean();
    SFX.page();
  }
  function typeOcean() {
    if (!oceanIntroRunning) return;
    oceanIntroText.classList.add("yy-typing");
    var i = 0;
    (function tick() {
      if (!oceanIntroRunning) return;
      i++;
      if (oceanSkipFlag) i = OCEAN_TEXT.length;
      oceanIntroText.textContent = OCEAN_TEXT.slice(0, i);
      var prog = i / oceanTypedTotal;
      var r = Math.round(255 + (11 - 255) * prog);
      var g = Math.round(255 + (42 - 255) * prog);
      var b = Math.round(255 + (74 - 255) * prog);
      oceanIntro.style.background = "rgb(" + r + "," + g + "," + b + ")";
      var tr = Math.round(18 + (225 - 18) * prog);
      var tg = Math.round(58 + (240 - 58) * prog);
      var tb = Math.round(99 + (255 - 99) * prog);
      oceanIntroText.style.color = "rgb(" + tr + "," + tg + "," + tb + ")";
      if (i >= OCEAN_TEXT.length) {
        oceanIntroText.classList.remove("yy-typing");
        oceanIntroTyped = true;
        oceanSkip.classList.add("yy-gone");
        oceanDiveWrap.classList.add("yy-ready");
        return;
      }
      var ch = OCEAN_TEXT[i - 1];
      var delay = 16 + Math.random() * 26;
      if (ch === ",") delay += 90;
      if (ch === "." || ch === "\n") delay += 220;
      setTimeout(tick, delay);
    })();
  }

  /* ============================================================
     OCEAN : falaises du gouffre et maisons immergees
     (partie 2 : poulpes surtout, poissons, meduses — la partie 3 ajoutera les maisons a sas des canards)
     ============================================================ */
  var OH = {
    R: function (x, y, w, h, c, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (extra || "") + '/>'; },
    rng: function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
    sprite: function (rows, pal, px, py, sc) {
      var out = "", r, c, k;
      for (r = 0; r < rows.length; r++) for (c = 0; c < rows[r].length; c++) { k = rows[r].charAt(c); if (k !== "." && pal[k]) out += OH.R(px + c * sc, py + r * sc, sc, sc, pal[k]); }
      return out;
    }
  };
  var OCTO_TOP = ["...111111...", "..11111111..", ".1111111111.", ".1221111221.", ".1231111321.", ".1111111111.", "111111111111"];
  var OCTO_A = ["11.11.11.11.", "1..11..11..1", ".1.1..1..1.1"];
  var OCTO_B = [".11.11.11.11", "..1.11.11.1.", ".1..1..1..1."];
  function octoSVG(col, x, y, sc) {
    var pal = { 1: col, 2: "#ffffff", 3: "#1c1030" };
    return OH.sprite(OCTO_TOP, pal, x, y, sc) +
      '<g class="yy-t1">' + OH.sprite(OCTO_A, pal, x, y + 7 * sc, sc) + '</g><g class="yy-t2">' + OH.sprite(OCTO_B, pal, x, y + 7 * sc, sc) + '</g>';
  }
  var FISH = ["....1111...", "1..11111111", "11111111231", "11111111111", "1..11111111", "....1111..."];
  function fishSVG(col, x, y, sc) { return OH.sprite(FISH, { 1: col, 2: "#ffffff", 3: "#1c1030" }, x, y, sc); }
  var JELLY = ["..111111..", ".11111111.", "1122222211", "1122222211", "1111111111", ".1.1.1.1.1", ".1.1.1.1.1", "..1.1.1.1."];
  function jellySmallSVG(col, x, y, sc) { return OH.sprite(JELLY, { 1: col, 2: "#ffffff" }, x, y, sc); }

  /* maison de pecheur en bois : facade arriere collee a la falaise (contrefort en pierre), pilotis en biais, hublots */
  function ohBrace(x1, y1, x2, y2, t, c) {
    var o = "", n = Math.abs(x2 - x1), i, x, y;
    for (i = 0; i <= n; i++) { x = x1 + i * (x2 > x1 ? 1 : -1); y = Math.round(y1 + (y2 - y1) * i / n); o += OH.R(x, y, 1, t, c); }
    return o;
  }
  function ohRing(cx, cy, r, w, col) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + w + '"/>'; }
  function ohPorthole(cx, cy, r, glowDelay) {
    return '<g class="yy-owin" style="animation-delay:-' + glowDelay + 's"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#ffd88a"/></g>' + ohRing(cx, cy, r + .2, 1, "#c9a23a") + OH.R(cx - r + 1, cy - r + 1, 1, 1, "rgba(255,255,255,.7)");
  }
  function woodHouse(o, seed) {
    var R = OH.R, g = OH.rng(seed), s = "", i, x, y, w, fl = o.floors || 1, Yd = fl === 2 ? 44 : 30, cx = 14, cy = Yd - 10, pr = 6, cid = "ohc" + seed, rc = ["#1d3550", "#223d5c", "#1a2e46", "#27445f"];
    /* contrefort de pierre taillee contre la falaise */
    s += R(-14, -4, 14, Yd + 26, "#1d3550");
    for (y = -4; y < Yd + 22; y += 6) {
      s += R(-14, y, 14, 1, "#0d1c2c");
      for (x = -14 + ((y / 6) % 2 ? 4 : 0); x < 0; x += 8) s += R(x, y, 1, 6, "#0d1c2c");
      for (x = -14; x < 0; x += 4) if (g() < .5) s += R(x + 1, y + 1, 3, 4, rc[Math.floor(g() * 4)]);
    }
    s += R(-14, -4, 14, 1, "#5e86a8", ' opacity=".5"') + R(-2, -4, 2, Yd + 26, "#0d1c2c", ' opacity=".55"');
    /* echelle de corde */
    s += R(40, Yd + 3, 1, 12, "#c9b27a") + R(43, Yd + 3, 1, 12, "#c9b27a");
    for (i = 0; i < 4; i++) s += R(40, Yd + 5 + i * 3, 4, 1, "#a8925a");
    /* pilotis en biais */
    s += ohBrace(0, Yd + 21, 36, Yd + 3, 3, "#5a3a1e") + ohBrace(0, Yd + 20, 36, Yd + 2, 1, "#8a5c34") + ohBrace(0, Yd + 12, 22, Yd + 3, 2, "#5a3a1e") + ohBrace(0, Yd + 11, 22, Yd + 2, 1, "#8a5c34");
    s += R(11, Yd + 12, 1, 3, "#3fae7a") + R(10, Yd + 14, 1, 2, "#2f9a68") + R(24, Yd + 15, 1, 3, "#3fae7a");
    [[-4, Yd + 18], [-4, Yd + 9]].forEach(function (q) { s += R(q[0], q[1], 6, 6, "#5d6d7e") + R(q[0], q[1], 6, 1, "#8fa0b2") + R(q[0] + 1, q[1] + 1, 1, 1, "#2a323c") + R(q[0] + 4, q[1] + 4, 1, 1, "#2a323c"); });
    /* ponton */
    s += R(0, Yd, 45, 3, "#8a5c34") + R(0, Yd, 45, 1, "#b08048") + R(0, Yd + 3, 45, 1, "#3a2410");
    for (x = 5; x < 45; x += 6) s += R(x, Yd + 1, 1, 2, "#5a3a1e");
    /* murs en planches (1 ou 2 etages) */
    var yt = 10;
    s += R(0, yt, 31, Yd - yt, o.wall);
    for (x = 0; x < 31; x += 3) { s += R(x, yt, 1, Yd - yt, o.wallD); if (g() < .45) s += R(x + 1, yt + 2 + Math.floor(g() * (Yd - yt - 8)), 1, 4, o.wallL); }
    s += R(30, yt, 1, Yd - yt, o.wallD) + R(0, Yd - 1, 31, 1, o.wallD);
    if (fl === 2) s += R(0, Yd - 21, 32, 2, "#5a3a1e") + R(0, Yd - 21, 32, 1, "#8a5c34");
    /* cheminee + toit (accole a la falaise) */
    s += R(21, -6, 4, 10, "#6b5a4a") + R(20, -7, 6, 2, "#8a7a68") + R(21, -6, 1, 10, "#8f7e6a");
    for (i = 0; i < 11; i++) {
      w = Math.round(6 + i * 3.4); var x0 = Math.max(-1, Math.round(15 - w / 2)), x1 = Math.round(15 + w / 2);
      s += R(x0, -1 + i, x1 - x0, 1, i % 2 ? o.roofD : o.roof) + R(x1 - 1, -1 + i, 1, 1, o.roofD) + (15 - w / 2 >= -1 ? R(x0, -1 + i, 1, 1, o.roofL) : "");
    }
    s += R(12, -1, 6, 1, o.roofL) + R(0, 10, 31, 1, "rgba(0,0,0,.32)");
    /* grand hublot (habitant) */
    s += '<defs><clipPath id="' + cid + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + (pr - 0.4) + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + cid + ')">' + R(cx - pr, cy - pr, pr * 2, pr * 2, o.bg) + '<g class="yy-owin" style="animation-delay:-' + (g() * 3).toFixed(2) + 's">' + R(cx - pr, cy - pr, pr * 2, pr * 2, o.glow, ' opacity=".42"') + '</g>' + o.inhabitant(cx, cy) + '</g>';
    s += ohRing(cx, cy, pr, 1.7, "#c9a23a") + ohRing(cx, cy, pr + 1.2, .6, "#6b4a12") + ohRing(cx, cy, pr - 1, .4, "rgba(255,255,255,.18)");
    s += R(cx - 4, cy - 4, 2, 1, "rgba(255,255,255,.7)") + R(cx - 4, cy - 3, 1, 1, "rgba(255,255,255,.6)");
    for (i = 0; i < 8; i++) { var an = i * Math.PI / 4 + .39; s += R(Math.round(cx + Math.cos(an) * (pr + 1.5) - .5), Math.round(cy + Math.sin(an) * (pr + 1.5) - .5), 1, 1, "#e8d9a0"); }
    /* petit hublot + porte */
    s += ohPorthole(3.8, Yd - 11, 1.8, (g() * 3).toFixed(2));
    s += R(23, Yd - 11, 6, 11, "#2a1a10") + R(23, Yd - 11, 6, 1, o.wallD) + R(27, Yd - 6, 1, 1, "#ffd24a") + R(24, Yd - 10, 1, 9, "#3a2410");
    /* etage : deux hublots + volets */
    if (fl === 2) {
      s += ohPorthole(8, 17, 2.8, (g() * 3).toFixed(2)) + ohPorthole(22, 17, 2.8, (g() * 3).toFixed(2));
      s += R(3, 14, 2, 7, o.wallD) + R(12, 14, 2, 7, o.wallD) + R(17, 14, 2, 7, o.wallD) + R(26, 14, 2, 7, o.wallD);
      s += R(5, 22, 20, 1, "#5a3a1e") + R(6, 21, 2, 1, "#e8584a") + R(11, 21, 2, 1, "#ffd24a") + R(17, 21, 2, 1, "#e8584a");
    }
    /* garde-corps + filet + tonneau + bouee + lanterne */
    s += R(32, Yd - 8, 13, 1, "#8a5c34") + R(32, Yd - 8, 1, 8, "#8a5c34") + R(44, Yd - 8, 1, 8, "#8a5c34");
    for (i = 0; i < 3; i++) s += R(34 + i * 3, Yd - 7, 1, 6, "#d8c8a0", ' opacity=".5"') + R(33, Yd - 6 + i * 2, 11, 1, "#d8c8a0", ' opacity=".5"');
    s += R(33, Yd - 6, 6, 6, "#8a5c34") + R(33, Yd - 4, 6, 1, "#3a2410") + R(33, Yd - 2, 6, 1, "#3a2410") + R(33, Yd - 6, 6, 1, "#b08048");
    s += ohRing(44, Yd - 11, 1.7, 1.2, "#e8584a") + R(42, Yd - 12, 1, 1, "#ffffff") + R(45, Yd - 11, 1, 1, "#ffffff");
    s += R(33, 9, 1, 3, "#222") + R(32, 12, 3, 4, "#4a3a1a") + '<g class="yy-owin">' + R(33, 13, 1, 2, "#ffe9a0") + R(31, 11, 5, 6, "rgba(255,216,138,.28)") + '</g>';
    s += '<circle class="yy-bub" cx="23" cy="-9" r="1.3" fill="none" stroke="#dff3ff" stroke-width=".7"/><circle class="yy-bub" style="animation-delay:-2.1s" cx="24.5" cy="-11" r="1" fill="none" stroke="#dff3ff" stroke-width=".7"/>';
    return s;
  }
  var WOOD = [
    { wall: "#a8743c", wallD: "#7a4e22", wallL: "#c9904f", roof: "#8a3a2a", roofD: "#6e2c1e", roofL: "#b05a44" },
    { wall: "#8f9a8a", wallD: "#5f6a5c", wallL: "#b4bfae", roof: "#2f5f6f", roofD: "#234a58", roofL: "#4a8498" },
    { wall: "#b86a4a", wallD: "#82432a", wallL: "#d98e6a", roof: "#4a4a5a", roofD: "#383846", roofL: "#6a6a7e" },
    { wall: "#7a8aa8", wallD: "#4f5e7c", wallL: "#a2b2cc", roof: "#5a4a7a", roofD: "#453860", roofL: "#7e6ea0" },
    { wall: "#c4a46a", wallD: "#8c6e3a", wallL: "#e0c48e", roof: "#4a5a3a", roofD: "#3a4a2c", roofL: "#6a7c52" }
  ];
  var OH_SAY = {
    octo: ["Blub blub.", "Un poulpe ferme sa porte avec tact.", "Le poulpe range ses chaussettes. Il en a huit paires.", "Chez les poulpes, on se serre... les tentacules.", "Quelqu'un fait la vaisselle a huit mains."],
    fish: ["Un poisson boude derriere sa vitre.", "Le poisson ouvre la bouche. Rien n'en sort. Normal.", "Chez le poisson, c'est tout en rond."],
    jelly: ["La meduse brille doucement. Elle lit.", "Une meduse fait la sieste dans sa bulle."]
  };
  /* ---- decors marins ---- */
  function kelpSVG(h, c1, c2, ph) {
    var R = OH.R, o = "", y, x, k = 0;
    for (y = h - 1; y >= 0; y--) {
      x = 5 + Math.round(2.2 * Math.sin(y / 4.2 + ph)); o += R(x, y, 2, 1, c1);
      if (y % 6 === 2 && y < h - 4) { k++; o += (k % 2 ? R(x - 3, y, 3, 1, c2) + R(x - 3, y - 1, 2, 1, c2) : R(x + 2, y, 3, 1, c2) + R(x + 3, y - 1, 2, 1, c2)); }
    }
    return '<svg viewBox="0 0 14 ' + h + '" xmlns="http://www.w3.org/2000/svg">' + o + '</svg>';
  }
  var CORAL = ["..1...1..1...1..", "..1...1..1...1..", "..11..1.11..11..", "...1.11.1..11...", "...11.1.1.11....", "....1.111.1.....", ".....11111......", "......111.......", "......111.......", "......111......."];
  var STAR = ["...1...", "..111..", "1111111", ".11111.", "..111..", ".11.11.", "11...11"];
  var ANEM = ["1..1..1..1..", "1..1.11..1.1", ".1.1.11.1.1.", "..111111111.", "...111111...", "...111111...", "..11111111.."];
  function spriteSVG(rows, col, col2) {
    var pal = { 1: col, 2: col2 || col };
    return '<svg viewBox="0 0 ' + rows[0].length + ' ' + rows.length + '" xmlns="http://www.w3.org/2000/svg">' + OH.sprite(rows, pal, 0, 0, 1) + '</svg>';
  }
  function glowSVG(c) {
    var R = OH.R, o = R(7, 8, 2, 12, "#1e5a52") + R(4, 11, 3, 1, "#1e5a52") + R(2, 8, 2, 4, "#1e5a52") + R(9, 12, 3, 1, "#1e5a52") + R(11, 9, 2, 4, "#1e5a52");
    o += '<g class="yy-glowp">' + R(6, 4, 4, 4, c) + R(1, 5, 3, 3, c) + R(11, 6, 3, 3, c) + R(7, 5, 2, 2, "#ffffff", ' opacity=".8"') + R(0, 3, 5, 6, c, ' opacity=".25"') + R(5, 2, 6, 7, c, ' opacity=".25"') + '</g>';
    return '<svg viewBox="0 0 16 20" xmlns="http://www.w3.org/2000/svg">' + o + '</svg>';
  }
  function schoolSVG(c) {
    var o = "", pos = [[0, 8], [14, 0], [16, 15], [30, 7], [44, 1], [46, 14], [60, 8]];
    pos.forEach(function (q) { o += '<g transform="translate(' + q[0] + ' ' + q[1] + ')">' + OH.sprite(FISH, { 1: c, 2: "#ffffff", 3: "#1c1030" }, 0, 0, 1) + '</g>'; });
    return '<svg viewBox="0 0 72 22" xmlns="http://www.w3.org/2000/svg">' + o + '</svg>';
  }
  function bubbleURI() {
    var g = ["..xxxx..", ".x....x.", "x.w....x", "x......x", "x......x", "x......x", ".x....x.", "..xxxx.."], o = "", r, c, k;
    for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) { k = g[r].charAt(c); if (k === "x") o += OH.R(c, r, 1, 1, "#ffffff", ' fill-opacity=".8"'); else if (k === "w") o += OH.R(c, r, 1, 1, "#ffffff"); }
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">' + o + '</svg>') + '")';
  }
  function seabedURI() {
    var g = OH.rng(5), R = OH.R, o = R(0, 10, 96, 6, "#050d18"), x;
    for (x = 0; x < 96; x += 2) o += R(x, 9 + Math.round(1.5 * Math.sin(x / 7)), 2, 2, "#0a1a2c");
    [[8, 6, 14], [40, 5, 18], [72, 7, 12]].forEach(function (r) { o += R(r[0], r[1], r[2], 10, "#0c1d30") + R(r[0] + 2, r[1] - 2, r[2] - 4, 3, "#0c1d30") + R(r[0] + 2, r[1], 3, 1, "#1b3550"); });
    for (x = 0; x < 96; x += 6) if (g() < .5) o += R(x, 12, 2, 1, "#1b3550");
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 16" shape-rendering="crispEdges" preserveAspectRatio="none">' + o + '</svg>') + '")';
  }
  function ohCliffTile() {
    var g = OH.rng(77), R = OH.R, W = 24, H = 48, s = "", y, x, c, edge = 16, cols = ["#1d3550", "#223d5c", "#1a2e46", "#27445f"], k;
    OH.edges = [];
    for (y = 0; y < H; y++) {
      edge = Math.max(12, Math.min(19, edge + Math.round((g() - .5) * 3)));
      if (y > H - 7) edge = Math.round(edge + (16 - edge) * (y - (H - 7)) / 6);
      OH.edges.push(edge);
      for (x = 0; x < edge; x += 3) { c = cols[Math.floor(g() * cols.length)]; s += R(x, y, Math.min(3, edge - x), 1, c); }
      s += R(edge - 2, y, 1, 1, "#5e86a8", ' opacity=".5"') + R(edge - 1, y, 1, 1, "#0d1c2c");
      if (g() < .14) { k = Math.floor(g() * (edge - 5)); s += R(k, y, 3, 1, "#3a6a8a", ' opacity=".55"'); }
    }
    return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" shape-rendering="crispEdges">' + s + '</svg>');
  }
  function buildOceanHouses() {
    if (oceanInner.querySelector(".yy-ocean-cliffs")) return;
    var layer = document.createElement("div"); layer.className = "yy-ocean-cliffs";
    oceanInner.insertBefore(layer, oceanInner.firstChild);
    var H = oceanInner.offsetHeight || window.innerHeight * 9, vw = window.innerWidth, tile = ohCliffTile(), rnd = Math.random, pick = function (a) { return a[Math.floor(rnd() * a.length)]; };
    var cliffs = {};
    ["l", "r"].forEach(function (sd) { var c = document.createElement("div"); c.className = "yy-cliff yy-cliff-" + sd; c.style.backgroundImage = 'url("' + tile + '")'; layer.appendChild(c); cliffs[sd] = c; });
    var cw = cliffs.l.offsetWidth || Math.max(48, Math.min(150, vw * .15)), cliffTop = H * .04, tilePx = cw * 2, ux = cw / 24;
    function edgeRow(y) { return Math.floor((((y - cliffTop) % tilePx) + tilePx) % tilePx / tilePx * 48); }
    function edgePx(y) { return OH.edges[edgeRow(y)] * ux; }
    function edgeMax(y0, y1) { var m = 0, y; for (y = y0; y <= y1; y += tilePx / 48) m = Math.max(m, edgePx(y)); return Math.max(m, edgePx(y1)); }
    function place(el, sd, wallPx, w, extra) { el.style[sd === "l" ? "left" : "right"] = (wallPx - extra) + "px"; }

    /* 1. rayons de lumiere, bulles, bancs de poissons (derriere tout) */
    var rays = document.createElement("div"); rays.className = "yy-rays"; layer.insertBefore(rays, cliffs.l);
    var bu = bubbleURI(), i, d;
    for (i = 0; i < 46; i++) {
      d = document.createElement("div"); d.className = "yy-ob"; var bs = 6 + Math.floor(rnd() * 3) * 5;
      d.style.cssText = "width:" + bs + "px;height:" + bs + "px;left:" + (3 + rnd() * 94) + "%;top:" + (8 + rnd() * 90) + "%;background-image:" + bu + ";animation-duration:" + (11 + rnd() * 12) + "s;animation-delay:-" + (rnd() * 20) + "s";
      layer.insertBefore(d, cliffs.l);
    }
    for (i = 0; i < 7; i++) {
      d = document.createElement("div"); d.className = "yy-school"; d.style.top = (14 + i * 12 + rnd() * 6) + "%";
      var inner = document.createElement("div"); inner.style.animationDuration = (38 + rnd() * 30) + "s"; inner.style.animationDelay = "-" + (rnd() * 40) + "s";
      if (i % 2) inner.style.animationDirection = "reverse";
      inner.innerHTML = schoolSVG(i % 3 === 0 ? "#cfe8ff" : (i % 3 === 1 ? "#ffd8a0" : "#9ad0e8")); d.appendChild(inner); layer.insertBefore(d, cliffs.l);
    }
    /* 2. decors accroches a la falaise */
    function deco(sd, y, html, w, cls, lean) {
      var e = document.createElement("div"); e.className = "yy-deco"; e.style.width = w + "px"; e.style.top = y + "px"; e.innerHTML = html;
      e.style[sd === "l" ? "left" : "right"] = (edgePx(y) - w * .45) + "px";
      if (cls) { var t = e.firstChild; t.classList.add(cls); if (lean) { t.style.setProperty("--lean-a", (-lean) + "deg"); t.style.setProperty("--lean-b", lean + "deg"); t.style.animationDuration = (4 + rnd() * 3) + "s"; t.style.animationDelay = "-" + (rnd() * 5) + "s"; } }
      if (sd === "r") e.firstChild.style.transform = "";
      layer.appendChild(e); return e;
    }
    for (i = 0; i < 26; i++) {
      var yy = H * (.09 + .88 * rnd()), sd = rnd() < .5 ? "l" : "r", depth = yy / H, kind = rnd();
      if (kind < .46) {
        var kh = 26 + Math.floor(rnd() * 34), c1 = depth < .45 ? "#4cc98a" : (depth < .7 ? "#2f9a68" : "#1f7a6a"), c2 = depth < .45 ? "#7be0a8" : (depth < .7 ? "#3fae7a" : "#2aa090");
        deco(sd, yy - kh * 2.4, kelpSVG(kh, c1, c2, rnd() * 6), kh * .5 * 2.4 * .8, "yy-sway", 5 + rnd() * 4);
      } else if (kind < .66) { deco(sd, yy, spriteSVG(CORAL, pick(["#ff7aa8", "#ff9a4a", "#e8584a", "#b67aff"])), 40 + rnd() * 20); }
      else if (kind < .8) { deco(sd, yy, spriteSVG(STAR, pick(["#ff9a4a", "#e8584a", "#f2c14e"])), 22 + rnd() * 8); }
      else if (kind < .9) { deco(sd, yy, spriteSVG(ANEM, pick(["#ff7aa8", "#b67aff", "#4fd1c5"])), 34 + rnd() * 10, "yy-pulse"); }
      else if (depth > .5) { deco(sd, yy - 40, glowSVG(pick(["#5fe8ff", "#b67aff", "#7affb4"])), 38 + rnd() * 10); }
    }
    for (i = 0; i < 6; i++) deco(i % 2 ? "r" : "l", H * (.55 + rnd() * .4) - 50, glowSVG(pick(["#5fe8ff", "#b67aff", "#7affb4"])), 40 + rnd() * 12);
    /* fond marin */
    var sb = document.createElement("div"); sb.className = "yy-seabed"; sb.style.backgroundImage = seabedURI(); layer.appendChild(sb);
    for (i = 0; i < 9; i++) {
      var kh2 = 34 + Math.floor(rnd() * 26), e2 = document.createElement("div"); e2.className = "yy-deco"; e2.style.width = (kh2 * 1.5) + "px"; e2.style.bottom = (4 + rnd() * 4) + "vh"; e2.style.left = (4 + rnd() * 88) + "%";
      e2.innerHTML = kelpSVG(kh2, "#1f7a6a", "#2aa090", rnd() * 6); var k2 = e2.firstChild; k2.classList.add("yy-sway"); k2.style.setProperty("--lean-a", "-6deg"); k2.style.setProperty("--lean-b", "7deg"); k2.style.animationDelay = "-" + (rnd() * 5) + "s"; layer.appendChild(e2);
    }
    /* 3. maisons : taille variable, facade arriere collee a la falaise ; 1 fois sur 2, une maison en face */
    var baseW = Math.max(vw < 520 ? 118 : 140, Math.min(vw < 520 ? 128 : 224, vw * .32));
    function makeHouse(sd, topPct, type, idx) {
      var seed = 101 + idx * 17, W = WOOD[(idx * 2 + (type === "octo" ? 0 : 1)) % WOOD.length], o = {}, k, fl = rnd() < .45 ? 2 : 1;
      for (k in W) o[k] = W[k]; o.floors = fl;
      if (type === "octo") { var col = pick(["#ff7aa8", "#ff9a4a", "#a67aff", "#4fd1c5", "#e8584a", "#f2c14e"]); o.bg = "#2a1608"; o.glow = "#ffbe6a"; o.inhabitant = function (cx, cy) { return octoSVG(col, cx - 6, cy - 5, 1); }; }
      else if (type === "fish") { var fc = pick(["#ffb347", "#7ad0ff", "#ff7a7a"]); o.bg = "#1d4f7a"; o.glow = "#9fd8ff"; o.inhabitant = function (cx, cy) { return '<g class="yy-fishin">' + fishSVG(fc, cx - 5.5, cy - 3, 1) + '</g>'; }; }
      else { var jc = pick(["#ff9ad0", "#8fe8ff", "#b69aff"]); o.bg = "#0e2a4a"; o.glow = jc; o.inhabitant = function (cx, cy) { return '<g class="yy-jellyin">' + jellySmallSVG(jc, cx - 5, cy - 4, 1) + '</g>'; }; }
      var vbH = (fl === 2 ? 44 : 30) + 30, wpx = baseW * (.84 + rnd() * .36), unit = wpx / 66, hpx = vbH * unit, topPx = H * topPct / 100;
      var wall = edgeMax(topPx, topPx + hpx), h = document.createElement("div");
      h.className = "yy-ohouse " + (sd === "l" ? "yy-hl" : "yy-hr"); h.setAttribute("data-kind", type);
      if (type === "octo") { h.setAttribute("data-col", col); h.setAttribute("data-pi", String(idx % OR_PERS.length)); }
      h.style.top = topPct + "%"; h.style.width = wpx + "px";
      h.style[sd === "l" ? "left" : "right"] = (wall - 14 * unit) + "px";
      h.innerHTML = '<svg viewBox="-14 -8 66 ' + vbH + '" xmlns="http://www.w3.org/2000/svg">' + woodHouse(o, seed) + '</svg>';
      layer.appendChild(h);
    }
    function type() { var r = rnd(); return r < .62 ? "octo" : (r < .81 ? "fish" : "jelly"); }
    var side = rnd() < .5 ? "l" : "r";
    for (i = 0; i < 12; i++) {
      var top = 22 + i * 6.3 + rnd() * 1.5, other = side === "l" ? "r" : "l", t1 = type();
      makeHouse(side, top, t1, i * 2);
      if (rnd() < .5) { var t2 = type(); makeHouse(other, top + (rnd() * 3 - 1), t2 === t1 && rnd() < .6 ? "octo" : t2, i * 2 + 1); side = rnd() < .5 ? "l" : "r"; }
      else side = other;
    }
    layer.addEventListener("click", function (e) {
      var h = e.target.closest(".yy-ohouse"); if (!h) return;
      if (h.getAttribute("data-kind") === "octo") { openORoom(h); return; }
      var old = layer.querySelector(".yy-osay"); if (old) old.remove();
      var list = OH_SAY[h.getAttribute("data-kind")] || OH_SAY.octo, b = document.createElement("div"); b.className = "yy-osay";
      b.textContent = list[Math.floor(Math.random() * list.length)];
      b.style.top = "calc(" + h.style.top + " - 44px)";
      if (h.classList.contains("yy-hl")) b.style.left = "calc(var(--cw) + 4px)"; else b.style.right = "calc(var(--cw) + 4px)";
      layer.appendChild(b); setTimeout(function () { if (b.parentNode) b.remove(); }, 2800);
      try { SFX.click(); } catch (x) {}
    });
  }

  /* ============================================================
     ENTRER CHEZ UN POULPE : interieur + conversation
     ============================================================ */
  var OR_PERS = [
    { n: "Octave", acc: 1, g: "Tiens, un visiteur ! Entrez, entrez, essuyez vos nageoires.", how: "Ca va comme un mardi : huit bras, zero idee.", tent: "Huit. Sept le mardi : il y en a une qui est en greve.", house: "Merci ! C'est moi qui l'ai clouee. Avec huit mains c'est rapide. Le plus dur, c'est de tenir le marteau.", abyss: "En bas, ca brille et ca chante. On evite d'y aller le dimanche, c'est le jour des chorales.", sec: "Je ne sais pas nager. Je marche au fond en faisant semblant." },
    { n: "Pieuvrine", acc: 3, g: "Oh, de la visite ! J'ai mis le the a infuser il y a trois jours, il doit etre parfait.", how: "Merveilleusement. J'ai tricote huit chaussettes. Il m'en manque neuf.", tent: "Huit, mais j'en perds toujours une dans le canape. On la retrouve toujours le lendemain.", house: "Les rideaux sont en algues. Ils ne ferment pas, mais ils sont tres jolis.", abyss: "Le gouffre ? Mon voisin dit qu'il n'a pas de fond. Moi je dis qu'il est timide.", sec: "Je suis la meilleure joueuse de belote de la falaise. Avec huit mains, personne ne s'en rend compte." },
    { n: "Tentacio", acc: 2, g: "Chut ! Je lisais. Enfin, je regardais le livre. Bonjour.", how: "Je suis dans une phase philosophique. Hier, j'ai pense a un nuage. Sous l'eau. C'est dur.", tent: "Huit. Mais seulement deux pensent. Les six autres font du bruit.", house: "Bonne acoustique. Quand je pleure, ca fait un echo. Tres pratique.", abyss: "Le gouffre est un trou qui s'ignore. Comme moi. Voila.", sec: "J'ai ecrit un roman. Il fait trois pages. Il s'appelle « Blub »." },
    { n: "Madame Ventouse", acc: 3, g: "Bonjour mon petit ! Vous avez mange ? Asseyez-vous, j'ai fait des cornichons de mer.", how: "Je ne me plains pas. Mais si je me plaignais, ce serait huit fois plus fort.", tent: "Huit, mon petit, comme toutes les grand-meres bien equipees.", house: "Ca sent le bois et le sel. C'est mon parfum. Je le vends pas.", abyss: "Autrefois, on y jetait des cailloux pour entendre. Maintenant on entend rien. Ca m'inquiete.", sec: "Je suis un peu la maire de la falaise. Mais ne le dites pas, le vrai maire est un crabe jaloux." },
    { n: "Poulpiquet", acc: 0, g: "Salut salut ! T'as vu mes biceps ? Huit fois plus de biceps que toi !", how: "Au top ! Je me muscle les bras. Un par un. Ca prend du temps.", tent: "Huit ! Et je compte les faire grossir un par un. Pour l'instant je suis dissymetrique.", house: "Cool hein ? J'ai fait la salle de sport dans la cave. Y'a pas de cave, mais j'y crois.", abyss: "Je suis descendu une fois. Y'avait un echo. Je l'ai bat. Il est revenu.", sec: "Je suis allergique a l'eau. Ouais. Ca complique tout." },
    { n: "Hulotte", acc: 1, g: "Mmh ? Ah. Un visiteur. Posez-vous la, entre le pot et l'autre pot.", how: "Fatigue. Je reve toute la nuit que je dors. Et le matin, je suis fatigue d'avoir dormi.", tent: "Huit. Je les range le soir. Ca prend une heure. C'est pour ca que je suis fatigue.", house: "Le hamac est la, si vous voulez vous allonger. Il est pas tres reglementaire.", abyss: "J'y pense le soir. Le gouffre m'attend. C'est lent, mais il est patient.", sec: "Entre nous, les poulpes n'ont pas d'os. C'est pour ca qu'on a l'air si detendus. On est juste... mous." }
  ];
  var OR = null;
  function orBuild() {
    if (OR) return OR;
    var R = OH.R, sv = "", i, x, y, jar, o = {};
    sv += R(0, 0, 240, 100, "#6b4a33");
    for (x = 0; x < 240; x += 12) sv += R(x, 0, 1, 100, "#5a3c28") + (x % 24 === 6 ? R(x + 6, 0, 2, 100, "#74523a") : "");
    sv += R(0, 0, 240, 6, "#3a2414") + R(0, 6, 240, 1, "#2e1d12") + R(0, 94, 240, 6, "#2e1d12") + R(0, 94, 240, 1, "#4a3020");
    sv += R(0, 100, 240, 50, "#4a3020") + R(0, 100, 240, 2, "#3a2416");
    for (y = 112, i = 0; y < 150; y += 12 + i, i++) { sv += R(0, y, 240, 1, "#3a2416"); for (x = (i * 41) % 60; x < 240; x += 60) sv += R(x, y - 11 - i, 1, 11 + i, "#3a2416"); }
    sv += '<defs><linearGradient id="orw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc4ec"/><stop offset=".55" stop-color="#2e78b8"/><stop offset="1" stop-color="#0c2c52"/></linearGradient>' +
      '<clipPath id="orc1"><circle cx="120" cy="46" r="23"/></clipPath><clipPath id="orc2"><circle cx="34" cy="50" r="14"/></clipPath><clipPath id="orc3"><circle cx="206" cy="50" r="14"/></clipPath></defs>';
    [[120, 46, 23, "orc1"], [34, 50, 14, "orc2"], [206, 50, 14, "orc3"]].forEach(function (q) {
      sv += '<g clip-path="url(#' + q[3] + ')"><rect x="' + (q[0] - q[2]) + '" y="' + (q[1] - q[2]) + '" width="' + q[2] * 2 + '" height="' + q[2] * 2 + '" fill="url(#orw)"/>' +
        '<g class="yy-jellyin" opacity=".55">' + OH.sprite(JELLY, { 1: "#0e2a4a", 2: "#1c4a7a" }, q[0] - 4, q[1] - 2, 1) + '</g>' +
        '<circle class="yy-bub" cx="' + (q[0] - 8) + '" cy="' + (q[1] + q[2] - 4) + '" r="1.3" fill="none" stroke="#dff3ff" stroke-width=".6"/><circle class="yy-bub" style="animation-delay:-2s" cx="' + (q[0] + 7) + '" cy="' + (q[1] + q[2] - 2) + '" r="1" fill="none" stroke="#dff3ff" stroke-width=".6"/></g>';
      sv += ohRing(q[0], q[1], q[2], 3, "#c9a23a") + ohRing(q[0], q[1], q[2] + 2, 1, "#6b4a12") + ohRing(q[0], q[1], q[2] - 2, .7, "rgba(255,255,255,.16)");
      for (i = 0; i < 12; i++) { var an = i * Math.PI / 6; sv += R(Math.round(q[0] + Math.cos(an) * (q[2] + 1) - .5), Math.round(q[1] + Math.sin(an) * (q[2] + 1) - .5), 1, 1, "#e8d9a0"); }
    });
    /* etageres a gauche et a droite */
    [[6, 66], [182, 66]].forEach(function (q, k) {
      sv += R(q[0], q[1], 52, 3, "#3a2414") + R(q[0], q[1], 52, 1, "#5a3c28") + R(q[0] + 4, q[1] + 3, 2, 4, "#2e1d12") + R(q[0] + 46, q[1] + 3, 2, 4, "#2e1d12");
      var cols = k ? ["#e8a860", "#7ad0a0", "#c9a23a"] : ["#7ad0a0", "#e8584a", "#8fe8ff"];
      for (i = 0; i < 3; i++) { jar = q[0] + 5 + i * 11; sv += R(jar, q[1] - 12, 8, 12, "rgba(200,235,255,.28)") + R(jar, q[1] - 12, 1, 12, "rgba(255,255,255,.4)") + R(jar + 1, q[1] - 6, 6, 5, cols[i], ' opacity=".8"') + R(jar + 1, q[1] - 14, 6, 2, "#a8743c"); }
      sv += R(q[0] + 40, q[1] - 7, 8, 7, k ? "#c0453a" : "#2f5f8a") + R(q[0] + 40, q[1] - 7, 8, 1, "#f2e8c8") + R(q[0] + 41, q[1] - 12, 6, 5, k ? "#2f5f8a" : "#3f7a4a");
    });
    /* lanternes */
    [76, 164].forEach(function (lx) { sv += R(lx, 7, 1, 14, "#222") + R(lx - 3, 21, 7, 2, "#4a3a1a") + R(lx - 3, 23, 7, 9, "#4a3a1a") + '<g class="yy-owin">' + R(lx - 2, 24, 5, 7, "#ffe9a0") + R(lx - 9, 18, 19, 20, "rgba(255,216,138,.2)") + '</g>' + R(lx - 3, 32, 7, 1, "#4a3a1a"); });
    /* hamac */
    sv += R(10, 74, 1, 8, "#5a3a1e") + R(54, 74, 1, 8, "#5a3a1e");
    for (x = 11; x < 54; x++) { y = 80 + Math.round(9 * Math.sin(Math.PI * (x - 11) / 43)); sv += R(x, y, 1, 3, "#c9b27a") + (x % 4 === 0 ? R(x, y, 1, 3, "#a8925a") : ""); }
    /* table + the */
    sv += R(188, 98, 44, 3, "#8a5c34") + R(188, 98, 44, 1, "#b08048") + R(192, 101, 3, 8, "#5a3a1e") + R(225, 101, 3, 8, "#5a3a1e");
    sv += R(194, 92, 9, 6, "#c9a23a") + R(195, 90, 7, 2, "#c9a23a") + R(203, 93, 3, 1, "#c9a23a") + R(205, 94, 1, 3, "#c9a23a") + R(212, 94, 4, 4, "#f4efe3") + R(218, 94, 4, 4, "#f4efe3") + R(224, 94, 4, 4, "#f4efe3");
    sv += '<circle class="yy-bub" cx="198" cy="88" r="1" fill="none" stroke="#dff3ff" stroke-width=".6"/>';
    /* tapis + plante */
    sv += R(62, 124, 116, 20, "#7a2626") + R(65, 127, 110, 14, "#a84343") + R(62, 124, 116, 2, "#e8d9ae") + R(62, 142, 116, 2, "#e8d9ae");
    for (x = 70; x < 170; x += 8) sv += R(x, 132, 4, 3, "#e8d9ae");
    sv += R(150, 84, 1, 12, "#3fae7a") + R(146, 82, 4, 3, "#2f9a68") + R(152, 80, 4, 4, "#3fae7a") + R(146, 94, 10, 6, "#b8643a");
    var wrap = document.createElement("div"); wrap.className = "yy-oroom"; wrap.id = "yyORoom"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-label", "Maison d'un poulpe");
    wrap.innerHTML = '<svg class="yy-or-svg" viewBox="0 0 240 150" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">' + sv + '</svg><div class="yy-or-glow"></div><div class="yy-or-octo" id="yyOrOcto"></div>' +
      '<button class="yy-or-exit" id="yyOrExit" type="button">←︎ Sortir de la maison</button>' +
      '<div class="yy-or-dlg"><div class="yy-or-nm" id="yyOrNm"></div><div class="yy-or-tx" id="yyOrTx"></div><div class="yy-or-btns" id="yyOrBtns"></div></div>';
    ocean.parentNode.appendChild(wrap);
    OR = { el: wrap, octo: wrap.querySelector("#yyOrOcto"), nm: wrap.querySelector("#yyOrNm"), tx: wrap.querySelector("#yyOrTx"), btns: wrap.querySelector("#yyOrBtns"), timer: 0, full: "", typing: false, done: {}, pers: null, open: false };
    wrap.querySelector("#yyOrExit").addEventListener("click", orClose);
    OR.tx.addEventListener("click", function () { if (OR.typing) orFinish(); });
    return OR;
  }
  function orBigOcto(col, acc) {
    var R = OH.R, a = "";
    if (acc === 1) a = R(1, 2, 4, 1, "#3a2a1a") + R(1, 5, 4, 1, "#3a2a1a") + R(1, 3, 1, 2, "#3a2a1a") + R(4, 3, 1, 2, "#3a2a1a") + R(7, 2, 4, 1, "#3a2a1a") + R(7, 5, 4, 1, "#3a2a1a") + R(7, 3, 1, 2, "#3a2a1a") + R(10, 3, 1, 2, "#3a2a1a") + R(5, 3, 2, 1, "#3a2a1a");
    else if (acc === 2) a = R(3, -3, 6, 3, "#1c1c24") + R(2, 0, 8, 1, "#1c1c24") + R(3, -1, 6, 1, "#a3241a");
    else if (acc === 3) a = R(3, 6, 2, 1, "#e8584a") + R(7, 6, 2, 1, "#e8584a") + R(5, 6, 2, 1, "#a02020");
    return '<svg viewBox="-1 -5 14 17" xmlns="http://www.w3.org/2000/svg">' + octoSVG(col, 0, 0, 1) +
      '<g class="yy-blink">' + R(2, 3, 2, 2, col) + R(8, 3, 2, 2, col) + R(2, 4, 2, 1, "#1c1030") + R(8, 4, 2, 1, "#1c1030") + '</g>' +
      '<g class="yy-mouth-c">' + R(5, 5, 2, 1, "#1c1030") + '</g><g class="yy-mouth-o">' + R(5, 5, 2, 2, "#1c1030") + R(5, 6, 2, 1, "#a8325a") + '</g>' + a + '</svg>';
  }
  function orSay(text, cb) {
    clearTimeout(OR.timer); OR.full = text; OR.typing = true; OR.tx.textContent = ""; OR.el.classList.add("yy-or-talk"); OR.btns.style.visibility = "hidden"; OR.cb = cb;
    var i = 0; (function tick() { i++; OR.tx.textContent = OR.full.slice(0, i); if (i >= OR.full.length) { orFinish(); return; } OR.timer = setTimeout(tick, 22); })();
  }
  function orFinish() { clearTimeout(OR.timer); OR.typing = false; OR.tx.textContent = OR.full; OR.el.classList.remove("yy-or-talk"); OR.btns.style.visibility = "visible"; if (OR.cb) { var f = OR.cb; OR.cb = null; f(); } }
  function orMenu() {
    var P = OR.pers, n = Object.keys(OR.done).length, list = [["how", "Comment allez-vous ?"], ["tent", "Combien avez-vous de tentacules ?"], ["house", "Quelle jolie maison !"], ["abyss", "Que pensez-vous du gouffre ?"]];
    if (n >= 3) list.push(["sec", "Vous avez un secret ?"]);
    OR.btns.innerHTML = "";
    list.forEach(function (q) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = q[1]; if (q[0] === "sec") b.className = "yy-secret";
      b.addEventListener("click", function () { if (OR.typing) return; OR.done[q[0]] = 1; try { SFX.click(); } catch (e) {} orSay(P[q[0]], orMenu); });
      OR.btns.appendChild(b);
    });
    var bye = document.createElement("button"); bye.type = "button"; bye.textContent = "Au revoir !"; bye.addEventListener("click", function () { if (OR.typing) return; orSay("Au revoir ! Revenez quand vous voulez. Ne claquez pas la porte, elle est en algues.", function () { setTimeout(orClose, 900); OR.btns.innerHTML = ""; }); });
    OR.btns.appendChild(bye);
  }
  function orKey(e) { if (e.key === "Escape") orClose(); }
  function openORoom(h) {
    orBuild(); var P = OR_PERS[(+h.getAttribute("data-pi") || 0) % OR_PERS.length];
    OR.pers = P; OR.done = {}; OR.nm.textContent = P.n; OR.octo.innerHTML = orBigOcto(h.getAttribute("data-col") || "#ff7aa8", P.acc);
    OR.el.classList.add("yy-on"); OR.open = true; try { SFX.click(); } catch (e) {}
    requestAnimationFrame(function () { OR.el.classList.add("yy-show"); });
    window.addEventListener("keydown", orKey, true);
    orSay(P.g, orMenu);
  }
  function orClose() {
    if (!OR || !OR.open) return; OR.open = false; clearTimeout(OR.timer); OR.typing = false; OR.cb = null;
    OR.el.classList.remove("yy-show"); window.removeEventListener("keydown", orKey, true);
    setTimeout(function () { if (!OR.open) OR.el.classList.remove("yy-on"); }, 450);
  }
  function buildJellies() {
    if (oceanInner.querySelectorAll(".yy-jelly").length > 0) return;
    var DARK = "#1c3a5e", MID = "#3a8fd6", LIGHT = "#7fc4ec", WHITE = "#eaf6ff";
    function jellySVG() {
      var px = 6;
      var grid = [
        "000111111111111100","001111111111111110","011222222222222211","112233222222222211",
        "112433322222222211","112443322222222211","112222222222222211","112222222222222211",
        "112222222222222211","112222222222222211","011222222222222110","001111111111111100",
        "000101101101101000","000101101101101000","001101101101101100","011001101101100110",
        "010001101101100010","100001101101100001","000001101101100000","000001101101100000",
        "000001101101100000","000000101101000000","000000101101000000","000000100001000000",
        "000000100001000000","000000000000000000"
      ];
      var cols = grid[0].length, rows = grid.length, W = cols * px, H = rows * px;
      function colorOf(ch){ if(ch==="1")return DARK; if(ch==="2")return MID; if(ch==="3")return LIGHT; if(ch==="4")return WHITE; return null; }
      var parts = [];
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var c = colorOf(grid[y][x]); if (!c) continue;
        parts.push('<rect x="' + (x*px) + '" y="' + (y*px) + '" width="' + px + '" height="' + px + '" fill="' + c + '"/>');
      }
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + parts.join("") + '</svg>';
    }
    var svg = jellySVG();
    var COUNT = 18;
    for (var i = 0; i < COUNT; i++) {
      var d = document.createElement("div"); d.className = "yy-jelly";
      var size = 42 + Math.random() * 70;
      d.style.width = size + "px"; d.style.height = (size*1.45) + "px";
      d.style.left = (4 + Math.random()*88) + "%";
      d.style.top = (6 + (i/COUNT)*88 + Math.random()*4) + "%";
      d.style.opacity = (0.85 - (i/COUNT)*0.35).toFixed(2);
      d.style.animationDelay = (Math.random()*8) + "s";
      d.style.animationDuration = (7 + Math.random()*6) + "s";
      d.innerHTML = svg; oceanInner.appendChild(d);
    }
  }
  function openOcean() {
    oceanSkip.classList.add("yy-gone");
    oceanIntro.classList.remove("yy-show");
    oceanIntroRunning = false;
    ocean.classList.add("yy-show");
    ocean.scrollTop = 0;
    hideBottomNav();
    buildJellies();
    buildOceanHouses();
    SFX.dive();
  }
  var oceanFromPort = false;
  window.__yyPortHooks = { ocean: function () { oceanFromPort = true; openOceanIntro(); } };
  function returnToGare() {
    if (typeof orClose === "function") orClose();
    ocean.classList.remove("yy-show");
    oceanIntro.classList.remove("yy-show");
    oceanIntroRunning = false;
    if (oceanFromPort) { oceanFromPort = false; openGare(); if (window.__openPort) window.__openPort(); return; }
    openGare();
  }
  oceanSkip.addEventListener("click", function () {
    if (!oceanIntroRunning || oceanIntroTyped) return;
    oceanSkipFlag = true;
    oceanIntroText.textContent = OCEAN_TEXT;
    oceanIntro.style.background = "rgb(11,42,74)";
    oceanIntroText.style.color = "rgb(225,240,255)";
    oceanIntroText.classList.remove("yy-typing");
    oceanIntroTyped = true;
    oceanSkip.classList.add("yy-gone");
    oceanDiveWrap.classList.add("yy-ready");
    try { SFX.click(); } catch (e) {}
  });
  oceanDive.addEventListener("click", function () { if (!oceanIntroTyped) return; openOcean(); });
  oceanBack.addEventListener("click", function () { returnToGare(); });

  /* ============================================================
     NID
     ============================================================ */
  var NID_WELCOME_TEXT = "bienvenue au nid";
  var NID_PARTY_TEXT = "les aracnus pixelanus font la fete";
  var NID_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var NID_PASTELS = ["#ffd6e8", "#d6f2ff", "#e6ffd6", "#fff3c9", "#e8d6ff", "#d6ffe9", "#ffe0cf", "#d6e6ff"];
  var nidParticles = [];
  var nidRunning = false;
  var nidRAFRunning = false;
  var nidLetterTimer = null;
  var nidRondeTimer = null;
  var nidPartyColorTimer = null;
  var nidParty = false;
  var nidMouse = { x: null, y: null };
  function nidBaseCount() { var base = mobile ? 260 : 620; return isNight() ? Math.round(base * 1.9) : base; }
  function nidRandomPoint() { return { x: Math.random() * VW, y: Math.random() * VH }; }
  function nidNewParticle() {
    var s = nidRandomPoint();
    return { x: s.x, y: s.y, x0: s.x, y0: s.y, tx: s.x, ty: s.y,
      t0: performance.now(), dur: 900 + Math.random() * 1700,
      follower: Math.random() < 0.22,
      foPhaseX: Math.random() * Math.PI * 2, foPhaseY: Math.random() * Math.PI * 2,
      foFreqX: 0.5 + Math.random() * 0.9, foFreqY: 0.5 + Math.random() * 0.9,
      foRadius: 14 + Math.random() * 46, foSpeed: 0.035 + Math.random() * 0.06,
      letterUntil: 0, partyText: false };
  }
  function nidSetCount(n) {
    while (nidParticles.length < n) nidParticles.push(nidNewParticle());
    if (nidParticles.length > n) nidParticles.length = n;
  }
  function nidWander(p, now) {
    var s = nidRandomPoint();
    p.x0 = p.x; p.y0 = p.y; p.tx = s.x; p.ty = s.y;
    p.t0 = now; p.dur = 700 + Math.random() * 1500;
  }
  function nidSampleText(text, cx, cy, fontPx) {
    var w = Math.max(1, Math.round(VW * DPR));
    var h = Math.max(1, Math.round(VH * DPR));
    var off = document.createElement("canvas");
    off.width = w; off.height = h;
    var octx = off.getContext("2d");
    octx.font = "bold " + Math.round(fontPx * DPR) + "px Georgia, 'Times New Roman', serif";
    octx.textAlign = "center"; octx.textBaseline = "middle"; octx.fillStyle = "#fff";
    octx.fillText(text, cx * DPR, cy * DPR);
    return scanPoints(off, VH / 2);
  }
  function nidPlayWelcome() {
    var now = performance.now();
    var pts = samplePoints(NID_WELCOME_TEXT, mobile ? 26 : 40, VH / 2);
    nidSetCount(Math.max(pts.length + 40, nidBaseCount()));
    for (var i = 0; i < nidParticles.length; i++) {
      var p = nidParticles[i];
      var s = nidRandomPoint();
      p.x = s.x; p.y = s.y; p.x0 = s.x; p.y0 = s.y;
      if (i < pts.length) { p.tx = pts[i].x; p.ty = pts[i].y; }
      else { var f = nidRandomPoint(); p.tx = f.x; p.ty = f.y; }
      p.t0 = now; p.dur = 900 + Math.random() * 900; p.letterUntil = 0;
    }
    setTimeout(function () {
      if (!nidRunning) return;
      var t2 = performance.now();
      for (var j = 0; j < nidParticles.length; j++) if (!nidParticles[j].follower) nidWander(nidParticles[j], t2);
    }, 2600);
  }
  function nidSpawnRandomLetter() {
    if (!nidRunning) return;
    var ch = NID_LETTERS[Math.floor(Math.random() * NID_LETTERS.length)];
    var fontPx = mobile ? 100 : 170;
    var margin = fontPx * 0.7;
    var cx = margin + Math.random() * (VW - margin * 2);
    var cy = margin + Math.random() * (VH - margin * 2);
    var pts = nidSampleText(ch, cx, cy, fontPx);
    var now = performance.now();
    if (pts.length) {
      var pool = [];
      for (var k = 0; k < nidParticles.length; k++) if (!nidParticles[k].follower && !nidParticles[k].letterUntil && !nidParticles[k].partyText) pool.push(nidParticles[k]);
      for (var i = 0; i < pts.length && pool.length; i++) {
        var idx = Math.floor(Math.random() * pool.length);
        var p = pool.splice(idx, 1)[0];
        p.x0 = p.x; p.y0 = p.y;
        p.tx = pts[i].x; p.ty = pts[i].y;
        p.t0 = now; p.dur = 650 + Math.random() * 400;
        p.letterUntil = now + 1900 + Math.random() * 900;
      }
    }
    nidLetterTimer = setTimeout(nidSpawnRandomLetter, 4200 + Math.random() * 4200);
  }
  function nidCyclePartyColor() { if (!nidRunning || !nidParty) return; nid.style.background = NID_PASTELS[Math.floor(Math.random() * NID_PASTELS.length)]; }
  function nidPlayPartyText() {
    if (!nidRunning || !nidParty) return;
    var now = performance.now();
    var pts = samplePoints(NID_PARTY_TEXT, mobile ? 19 : 30, VH / 2);
    var pool = [];
    for (var k = 0; k < nidParticles.length; k++) if (!nidParticles[k].follower) pool.push(nidParticles[k]);
    for (var i = 0; i < pts.length && pool.length; i++) {
      var idx = Math.floor(Math.random() * pool.length);
      var p = pool.splice(idx, 1)[0];
      p.x0 = p.x; p.y0 = p.y;
      p.tx = pts[i].x; p.ty = pts[i].y;
      p.t0 = now; p.dur = 900 + Math.random() * 700;
      p.letterUntil = 0; p.partyText = true;
    }
    setTimeout(function () {
      if (!nidRunning) return;
      var t2 = performance.now();
      for (var j = 0; j < nidParticles.length; j++) {
        if (nidParticles[j].partyText) {
          nidParticles[j].partyText = false;
          if (!nidParticles[j].follower) nidWander(nidParticles[j], t2);
        }
      }
      if (nidParty) nidPartyRing();
    }, 2600);
  }
  function nidPartyRing() {
    if (!nidRunning || !nidParty) return;
    var R = (mobile ? 42 : 74) + Math.random() * 44;
    var margin = R + 24;
    var cx = margin + Math.random() * Math.max(10, VW - margin * 2);
    var cy = margin + Math.random() * Math.max(10, VH - margin * 2);
    var count = 14 + Math.floor(Math.random() * 12);
    var now = performance.now();
    var pool = [];
    for (var k = 0; k < nidParticles.length; k++) {
      var pp = nidParticles[k];
      if (!pp.follower && !pp.letterUntil && !pp.partyText) pool.push(pp);
    }
    for (var i = 0; i < count && pool.length; i++) {
      var idx = Math.floor(Math.random() * pool.length);
      var p = pool.splice(idx, 1)[0];
      var a = (i / count) * Math.PI * 2;
      p.x0 = p.x; p.y0 = p.y;
      p.tx = cx + Math.cos(a) * R; p.ty = cy + Math.sin(a) * R;
      p.t0 = now; p.dur = 700 + Math.random() * 400;
      p.letterUntil = now + 1500 + Math.random() * 700;
    }
    nidRondeTimer = setTimeout(nidPartyRing, 2500 + Math.random() * 1700);
  }
  function nidStartParty() {
    nidParty = true; nidCyclePartyColor();
    clearInterval(nidPartyColorTimer);
    nidPartyColorTimer = setInterval(nidCyclePartyColor, 1000);
    setTimeout(function () { nidPlayPartyText(); }, 3000);
    SFX.party();
  }
  function nidStopParty() {
    nidParty = false;
    clearInterval(nidPartyColorTimer);
    clearTimeout(nidRondeTimer);
    nid.style.background = "";
    for (var i = 0; i < nidParticles.length; i++) nidParticles[i].partyText = false;
  }
  function nidStep() {
    if (!nidRunning) { nidRAFRunning = false; return; }
    nidRAFRunning = true;
    var now = performance.now(); var t = now / 1000;
    nidCtx.clearRect(0, 0, VW, VH);
    for (var i = 0; i < nidParticles.length; i++) {
      var p = nidParticles[i];
      if (p.follower && nidMouse.x !== null) {
        var ox = Math.sin(t * p.foFreqX + p.foPhaseX) * p.foRadius;
        var oy = Math.cos(t * p.foFreqY + p.foPhaseY) * p.foRadius;
        var dx = (nidMouse.x + ox) - p.x; var dy = (nidMouse.y + oy) - p.y;
        p.x += dx * p.foSpeed; p.y += dy * p.foSpeed;
        p.x += (Math.random() * 2 - 1) * 0.6; p.y += (Math.random() * 2 - 1) * 0.6;
      } else {
        if (p.letterUntil && now > p.letterUntil) { p.letterUntil = 0; nidWander(p, now); }
        var elapsed = now - p.t0;
        if (elapsed >= p.dur) {
          p.x = p.tx; p.y = p.ty;
          if (!p.letterUntil && !p.partyText) nidWander(p, now);
        } else {
          var prog = elapsed / p.dur;
          var ease = prog < .5 ? 2*prog*prog : 1 - Math.pow(-2*prog+2,2)/2;
          p.x = p.x0 + (p.tx - p.x0) * ease; p.y = p.y0 + (p.ty - p.y0) * ease;
          if (!p.letterUntil && !p.partyText) {
            p.x += (Math.random()*2-1) * 4.5; p.y += (Math.random()*2-1) * 4.5;
            if (Math.random() < 0.006) nidWander(p, now);
          }
        }
      }
      nidCtx.beginPath();
      if (p.partyText) {
        nidCtx.fillStyle = "#ff29c4"; nidCtx.shadowColor = "#ff7fe0"; nidCtx.shadowBlur = 9;
        nidCtx.arc(p.x, p.y, 1.7, 0, Math.PI * 2);
      } else {
        nidCtx.fillStyle = "#2b2b2b"; nidCtx.shadowBlur = 0;
        nidCtx.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
      }
      nidCtx.fill();
    }
    nidCtx.shadowBlur = 0;
    requestAnimationFrame(nidStep);
  }
  function openNid() {
    gareRunning = false;
    hideBottomNav(); removeKaplou(); removeDracula();
    gare.classList.remove("yy-show"); blank.classList.remove("yy-show");
    zoomed = true;
    nid.classList.add("yy-show");
    nidMouse.x = null; nidMouse.y = null;
    nidRunning = true;
    nidSetCount(nidBaseCount());
    nidPlayWelcome();
    if (!nidRAFRunning) nidStep();
    clearTimeout(nidLetterTimer);
    nidLetterTimer = setTimeout(nidSpawnRandomLetter, 5000 + Math.random() * 3000);
    nidStopParty();
    if (Math.random() < 1 / 3) nidStartParty();
    SFX.nid();
  }
  function closeNid() {
    nid.classList.remove("yy-show"); nidRunning = false;
    clearTimeout(nidLetterTimer); nidStopParty();
  }
  nid.addEventListener("mousemove", function (e) { nidMouse.x = e.clientX; nidMouse.y = e.clientY; });
  nid.addEventListener("touchmove", function (e) {
    if (e.touches && e.touches[0]) { nidMouse.x = e.touches[0].clientX; nidMouse.y = e.touches[0].clientY; }
  }, { passive: true });
  nidBack.addEventListener("click", function () { closeNid(); openGare(); });


  /* ============================================================
     NID : JEU « TRI PRONOTE »
     ============================================================ */
  /*PN_LOGIC_START*/
  var PN_SUBJ = [
    { n: "Maths", the: "les maths", pl: true, c: "#8fd0ff", e: "MA" }, { n: "Francais", the: "le francais", pl: false, c: "#ffb3c8", e: "FR" },
    { n: "EPS", the: "l'EPS", pl: false, c: "#b8f0a0", e: "EP" }, { n: "SVT", the: "les SVT", pl: true, c: "#a8e6b0", e: "SV" },
    { n: "Anglais", the: "l'anglais", pl: false, c: "#ffe08a", e: "AN" }, { n: "Histoire-geo", the: "l'histoire-geo", pl: false, c: "#ffcf9e", e: "HG" },
    { n: "Physique", the: "la physique", pl: false, c: "#c8b8ff", e: "PC" }, { n: "Techno", the: "la techno", pl: false, c: "#b0e0e8", e: "TE" },
    { n: "Musique", the: "la musique", pl: false, c: "#f5b8f0", e: "MU" }, { n: "Arts plastiques", the: "les arts plastiques", pl: true, c: "#ffd0d0", e: "AP" },
    { n: "Perm", the: "la perm", pl: false, c: "#e0e0e0", e: "PE" }, { n: "Latin", the: "le latin", pl: false, c: "#d8c8a0", e: "LA" }
  ];
  var PN_SLOTS = ["8h", "9h", "10h", "11h", "14h", "15h", "16h"];
  function pnRng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pnShuffle(arr, r) { var a = arr.slice(), i, j, t; for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pnCheck(c, pos) {
    switch (c.t) {
      case "pos": return pos[c.a] === c.i;
      case "notpos": return pos[c.a] !== c.i;
      case "before": return pos[c.a] < pos[c.b];
      case "adj": return pos[c.b] - pos[c.a] === 1;
      case "notadj": return Math.abs(pos[c.a] - pos[c.b]) > 1;
    }
    return false;
  }
  function pnCount(cons, n, limit) {
    var cnt = 0, pos = new Array(n), used = new Array(n);
    (function rec(slot) {
      if (cnt >= limit) return;
      if (slot === n) { for (var k = 0; k < cons.length; k++) if (!pnCheck(cons[k], pos)) return; cnt++; return; }
      for (var card = 0; card < n; card++) { if (used[card]) continue; used[card] = true; pos[card] = slot; rec(slot + 1); used[card] = false; }
    })(0);
    return cnt;
  }
  function pnSize(level) { return level <= 2 ? 4 : level <= 5 ? 5 : level <= 8 ? 6 : 7; }
  function pnTime(level, size) { return Math.round([0, 0, 0, 0, 70, 100, 130, 160][size] * (1 - Math.min(0.3, (level - 1) * 0.015))); }
  /* le puzzle : cards[i] est, par construction, la matiere du creneau i (solution = identite). Les indices sont tires de cette solution
     jusqu'a ce qu'elle soit la SEULE possible, puis on retire les indices inutiles. */
  function pnGen(level) {
    var r = pnRng(level * 7919 + 101), size = pnSize(level), cards = pnShuffle(PN_SUBJ, r).slice(0, size), all = [], i, j, k, clues = [], total;
    for (i = 0; i < size; i++) {
      all.push({ t: "pos", a: i, i: i, w: (i === 0 || i === size - 1) ? 1.3 : 0.5 });
      for (k = 0; k < size; k++) if (k !== i) all.push({ t: "notpos", a: i, i: k, w: 0.5 });
      for (j = i + 1; j < size; j++) {
        all.push({ t: "before", a: i, b: j, w: 1 });
        all.push(j === i + 1 ? { t: "adj", a: i, b: j, w: 1.5 } : { t: "notadj", a: i, b: j, w: 0.7 });
      }
    }
    while (pnCount(clues, size, 2) > 1) {
      total = 0; for (i = 0; i < all.length; i++) total += all[i].w;
      var pick = r() * total, acc = 0, idx = 0;
      for (i = 0; i < all.length; i++) { acc += all[i].w; if (pick <= acc) { idx = i; break; } }
      clues.push(all.splice(idx, 1)[0]);
    }
    pnShuffle(clues.slice(), r).forEach(function (c) { var rest = clues.filter(function (x) { return x !== c; }); if (rest.length && pnCount(rest, size, 2) === 1) clues = rest; });
    var scr; do { scr = pnShuffle(cards.map(function (c, n) { return n; }), r); } while (scr.every(function (c, n) { return c === n; }));
    return { level: level, size: size, cards: cards, clues: clues, slots: PN_SLOTS.slice(0, size), time: pnTime(level, size), scramble: scr };
  }
  function pnCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function pnText(c, cards, slots) {
    var a = cards[c.a], b = cards[c.b], be = a.pl ? "sont" : "est", nbe = a.pl ? "ne sont pas" : "n'est pas", pl = a.pl ? "nt" : "", last = cards.length - 1;
    switch (c.t) {
      case "pos": return c.i === 0 ? pnCap(a.the) + " ouvre" + pl + " la journee." : c.i === last ? pnCap(a.the) + " termine" + pl + " la journee." : pnCap(a.the) + " " + be + " a " + slots[c.i] + ".";
      case "notpos": return c.i === 0 ? pnCap(a.the) + " ne commence" + pl + " pas la journee." : c.i === last ? pnCap(a.the) + " ne termine" + pl + " pas la journee." : pnCap(a.the) + " " + nbe + " a " + slots[c.i] + ".";
      case "before": return pnCap(a.the) + " " + be + " avant " + b.the + ".";
      case "adj": return pnCap(a.the) + " " + be + " juste avant " + b.the + ".";
      case "notadj": return pnCap(a.the) + " et " + b.the + " ne sont jamais cote a cote.";
    }
    return "";
  }
  /*PN_LOGIC_END*/
  /* ---------- interface ---------- */
  var pnStore = { level: 1, sueur: 0 };
  try { var raw = window.localStorage.getItem("yyPronote"); if (raw) { var o = JSON.parse(raw); pnStore.level = Math.max(1, o.level | 0 || 1); pnStore.sueur = Math.max(0, o.sueur | 0); } } catch (e) {}
  function pnSave() { try { window.localStorage.setItem("yyPronote", JSON.stringify(pnStore)); } catch (e) {} }
  var pnOpen = false, pnPuz = null, pnOrder = [], pnSel = -1, pnLeft = 0, pnState = "idle", pnLast = 0, pnRaf = 0, pnHints = 0, pnTickSec = -1, pnDrag = null;
  var PN_SPIDER = [[".o...o.", "o.ooo.o", "..oeo..", ".o.o.o.", "o.....o"], ["o.....o", ".o.o.o.", "..oeo..", "o.ooo.o", ".o...o."]];
  var pnSpiders = [], pnStars = [], pnW = 0, pnH = 0, PNPX = 3;
  var pnEl, pnBgC, pnBgX;

  nid.insertAdjacentHTML("beforeend",
    '<div class="yy-pn" id="yyPn" hidden>' +
    '<canvas class="yy-pn-bg" id="pnBg"></canvas>' +
    '<div class="yy-pn-top"><button type="button" class="yy-pn-btn" id="pnQuit">\u25c0\ufe0e Nid</button><div class="yy-pn-title">TRI PRONOTE <span id="pnLvl"></span></div><div class="yy-pn-sueur" id="pnSueur"></div></div>' +
    '<div class="yy-pn-sun"><div class="yy-pn-track"><div class="yy-pn-fill" id="pnFill"></div><div class="yy-pn-sunicon" id="pnSun"></div></div><span id="pnTime">0:00</span></div>' +
    '<div class="yy-pn-scroll" id="pnScroll"><div class="yy-pn-wrap">' +
    '<p class="yy-pn-note" id="pnNote"></p>' +
    '<div class="yy-pn-cols"><div class="yy-pn-board" id="pnBoard"></div>' +
    '<div class="yy-pn-clues"><div class="yy-pn-h">INDICES</div><ul id="pnClues"></ul><button type="button" class="yy-pn-btn yy-pn-hint" id="pnHint">INDICE (- 8 s)</button></div></div>' +
    '</div></div>' +
    '<div class="yy-pn-modal" id="pnModal" hidden><div class="yy-pn-box"><h3 id="pnMTitle"></h3><div class="yy-pn-stars" id="pnMStars"></div><p id="pnMText"></p><div class="yy-pn-mbtns" id="pnMBtns"></div></div></div>' +
    '</div>');
  pnEl = root.getElementById("yyPn"); pnBgC = root.getElementById("pnBg"); pnBgX = pnBgC.getContext("2d");
  var pnBoard = root.getElementById("pnBoard"), pnClues = root.getElementById("pnClues"), pnModal = root.getElementById("pnModal");

  function pnSprite(draw) { var c = document.createElement("canvas"); c.width = 16; c.height = 16; var x = c.getContext("2d"); draw(function (a, b, w, h, col) { x.fillStyle = col; x.fillRect(a, b, w, h); }); return "url(" + c.toDataURL() + ")"; }
  root.getElementById("pnSun").style.backgroundImage = pnSprite(function (R) {
    var i, j, d; for (j = 0; j < 16; j++) for (i = 0; i < 16; i++) { d = Math.hypot(i - 7.5, j - 7.5); if (d <= 5.6) R(i, j, 1, 1, d > 4.6 ? "#e39a1c" : "#ffd84a"); }
    [[7, 0], [8, 0], [7, 15], [8, 15], [0, 7], [0, 8], [15, 7], [15, 8], [2, 2], [13, 2], [2, 13], [13, 13], [3, 3], [12, 3], [3, 12], [12, 12]].forEach(function (p) { R(p[0], p[1], 1, 1, "#ffb43a"); });
    R(5, 6, 2, 2, "#fff6c8");
  });
  function pnSfx(k) {
    if (k === "sel") beep(660, 60, .04, "square");
    else if (k === "swap") { beep(440, 50, .04, "square"); setTimeout(function () { beep(660, 70, .04, "square"); }, 60); }
    else if (k === "hint") beep(880, 140, .04, "triangle", 1320);
    else if (k === "tick") beep(1000, 30, .025, "square");
    else if (k === "win") [523, 659, 784, 1047].forEach(function (f, n) { setTimeout(function () { beep(f, 160, .05, "square"); }, n * 110); });
    else if (k === "lose") beep(320, 420, .05, "sawtooth", 90);
  }
  function pnFmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  var PN_NOTES = ["Notification PRONOTE : un Aracnus a mache la colonne du mardi.", "Alerte PRONOTE : l'emploi du temps de la 4B a ete avale par une imprimante.", "PRONOTE : « Votre planning a change » (c'est faux, c'est un Aracnus).", "Message de la vie scolaire : les cours se sont melanges pendant la nuit.", "Les Aracnus sont entres dans un telephone et ont tout range n'importe comment."];
  function pnUpdateTop() {
    root.getElementById("pnLvl").textContent = "NIV. " + pnPuz.level; root.getElementById("pnSueur").textContent = pnStore.sueur + " flacon" + (pnStore.sueur > 1 ? "s" : "") + " de sueur";
  }
  function pnPosMap() { var pos = []; pnOrder.forEach(function (card, slot) { pos[card] = slot; }); return pos; }
  function pnRenderClues() {
    var pos = pnPosMap(); pnClues.innerHTML = "";
    pnPuz.clues.forEach(function (c) { var li = document.createElement("li"), ok = pnCheck(c, pos); li.className = ok ? "yy-ok" : ""; li.innerHTML = '<span class="yy-pn-chk"></span><span></span>'; li.lastChild.textContent = pnText(c, pnPuz.cards, pnPuz.slots); pnClues.appendChild(li); });
  }
  function pnRender() {
    pnBoard.innerHTML = "";
    pnOrder.forEach(function (cardIdx, slot) {
      var sj = pnPuz.cards[cardIdx], row = document.createElement("div"), t = document.createElement("span"), b = document.createElement("button");
      row.className = "yy-pn-row"; row.setAttribute("data-slot", slot); t.className = "yy-pn-time"; t.textContent = pnPuz.slots[slot];
      b.type = "button"; b.className = "yy-pn-card" + (pnSel === slot ? " yy-sel" : ""); b.setAttribute("data-slot", slot); b.style.setProperty("--c", sj.c);
      b.innerHTML = '<span class="yy-pn-em"></span><span class="yy-pn-nm"></span>'; b.firstChild.textContent = sj.e; b.lastChild.textContent = sj.n;
      row.appendChild(t); row.appendChild(b); pnBoard.appendChild(row);
    });
    pnRenderClues();
  }
  function pnFlash(a, b) { [a, b].forEach(function (s) { var r = pnBoard.children[s]; if (r) { r.classList.add("yy-flash"); setTimeout(function () { r.classList.remove("yy-flash"); }, 320); } }); }
  function pnSwap(a, b) {
    var t = pnOrder[a]; pnOrder[a] = pnOrder[b]; pnOrder[b] = t; pnSel = -1; pnRender(); pnFlash(a, b); pnSfx("swap");
    if (pnOrder.every(function (c, n) { return c === n; })) pnWin();
  }
  function pnTap(slot) {
    if (pnState !== "play") return;
    if (pnSel === -1) { pnSel = slot; pnSfx("sel"); pnRender(); }
    else if (pnSel === slot) { pnSel = -1; pnRender(); }
    else pnSwap(pnSel, slot);
  }
  /* glisser-deposer (en plus du tap) */
  pnBoard.addEventListener("pointerdown", function (e) {
    var card = e.target.closest ? e.target.closest(".yy-pn-card") : null; if (!card || pnState !== "play") return;
    pnDrag = { slot: +card.getAttribute("data-slot"), x: e.clientX, y: e.clientY, moved: false, ghost: null, id: e.pointerId };
    try { card.setPointerCapture(e.pointerId); } catch (er) {}
  });
  pnBoard.addEventListener("pointermove", function (e) {
    if (!pnDrag || e.pointerId !== pnDrag.id) return;
    if (!pnDrag.moved && Math.hypot(e.clientX - pnDrag.x, e.clientY - pnDrag.y) > 9) {
      pnDrag.moved = true; var src = pnBoard.children[pnDrag.slot].lastChild, g = src.cloneNode(true), r = src.getBoundingClientRect();
      g.className += " yy-ghost"; g.style.width = r.width + "px"; g.style.height = r.height + "px"; g.style.left = r.left + "px"; g.style.top = r.top + "px"; pnEl.appendChild(g); pnDrag.ghost = g; pnDrag.dx = e.clientX - r.left; pnDrag.dy = e.clientY - r.top; src.style.opacity = ".35";
    }
    if (pnDrag.moved) { pnDrag.ghost.style.left = (e.clientX - pnDrag.dx) + "px"; pnDrag.ghost.style.top = (e.clientY - pnDrag.dy) + "px"; }
  });
  function pnDragEnd(e, cancel) {
    if (!pnDrag || e.pointerId !== pnDrag.id) return; var d = pnDrag; pnDrag = null;
    if (d.ghost) d.ghost.remove();
    if (!d.moved) { if (!cancel) pnTap(d.slot); return; }
    var target = -1, i, r; for (i = 0; i < pnBoard.children.length; i++) { r = pnBoard.children[i].getBoundingClientRect(); if (e.clientY >= r.top && e.clientY <= r.bottom) { target = i; break; } }
    pnRender(); if (!cancel && target > -1 && target !== d.slot) pnSwap(d.slot, target);
  }
  pnBoard.addEventListener("pointerup", function (e) { pnDragEnd(e, false); });
  pnBoard.addEventListener("pointercancel", function (e) { pnDragEnd(e, true); });
  root.getElementById("pnHint").addEventListener("click", function () {
    if (pnState !== "play") return; var s = -1, i; for (i = 0; i < pnOrder.length; i++) if (pnOrder[i] !== i) { s = i; break; }
    if (s < 0) return; pnLeft = Math.max(1, pnLeft - 8); pnHints++; pnSfx("hint"); pnSwap(s, pnOrder.indexOf(s));
  });

  function pnShowModal(title, stars, text, btns) {
    root.getElementById("pnMTitle").textContent = title; root.getElementById("pnMStars").textContent = stars; root.getElementById("pnMText").textContent = text;
    var box = root.getElementById("pnMBtns"); box.innerHTML = "";
    btns.forEach(function (b) { var el = document.createElement("button"); el.type = "button"; el.className = "yy-pn-btn" + (b.main ? " yy-main" : ""); el.textContent = b.t; el.addEventListener("click", b.f); box.appendChild(el); });
    pnModal.hidden = false; var f = box.querySelector("button"); if (f) f.focus();
  }
  function pnWin() {
    pnState = "won"; var ratio = pnLeft / pnPuz.time, stars = ratio > .55 ? 3 : ratio > .25 ? 2 : 1, gain = Math.max(1, stars - (pnHints > 1 ? 1 : 0));
    pnStore.sueur += gain; pnStore.level = Math.max(pnStore.level, pnPuz.level + 1); pnSave(); pnUpdateTop(); pnSfx("win");
    var s = ""; for (var i = 0; i < 3; i++) s += i < stars ? "\u2605\ufe0e" : "\u2606\ufe0e";
    pnShowModal("EMPLOI DU TEMPS REPARE !", s, "Il restait " + pnFmt(pnLeft) + " avant le lever du soleil. Les Aracnus t'offrent " + gain + " flacon" + (gain > 1 ? "s" : "") + " de sueur (ils ne savent pas dire merci).",
      [{ t: "NIVEAU SUIVANT", main: true, f: function () { pnStart(pnPuz.level + 1); } }, { t: "REJOUER", f: function () { pnStart(pnPuz.level); } }, { t: "QUITTER", f: pnClose }]);
  }
  function pnLose() {
    pnState = "lost"; pnSfx("lose");
    pnShowModal("LE SOLEIL SE LEVE…", "", "Les Aracnus ont fui avec l'emploi du temps. Il faudra tout recommencer (ils ont quand meme laisse un petit flacon de regrets).",
      [{ t: "REESSAYER", main: true, f: function () { pnStart(pnPuz.level); } }, { t: "QUITTER", f: pnClose }]);
  }
  function pnStart(level) {
    pnPuz = pnGen(level); pnOrder = pnPuz.scramble.slice(); pnSel = -1; pnLeft = pnPuz.time; pnHints = 0; pnTickSec = -1; pnState = "play"; pnModal.hidden = true;
    root.getElementById("pnNote").textContent = PN_NOTES[(level - 1) % PN_NOTES.length]; pnUpdateTop(); pnRender(); root.getElementById("pnScroll").scrollTop = 0; pnLast = performance.now();
  }
  function pnOpenGame() {
    pnOpen = true; nidRunning = false; pnEl.hidden = false; pnSizeBg(); pnStart(Math.max(1, pnStore.level)); cancelAnimationFrame(pnRaf); pnRaf = requestAnimationFrame(pnFrame);
  }
  function pnClose() {
    pnOpen = false; pnState = "idle"; pnEl.hidden = true; pnModal.hidden = true; cancelAnimationFrame(pnRaf);
    nidRunning = true;
    if (window.__yyNidHooks && window.__yyNidHooks.pnClosed) { nidRunning = false; window.__yyNidHooks.pnClosed(); }
    if (nidRunning && !nidRAFRunning) nidStep();
  }
  root.getElementById("pnQuit").addEventListener("click", pnClose);
  root.getElementById("yyNidGame").addEventListener("click", function () { SFX.click && SFX.click(); pnOpenGame(); });
  root.getElementById("yyNidGame2").addEventListener("click", function () { SFX.click && SFX.click(); if (window.__openHeure) window.__openHeure(); });
  window.addEventListener("keydown", function (e) { if (pnOpen && e.key === "Escape") pnClose(); });
  window.__yyPerf = {
    suspend: function () { if (perfSusp) return; perfSusp = true; gWas = gareRunning; if (gWas) gareRunning = false; nWas = nidRunning; if (nWas) nidRunning = false; },
    resume: function () {
      if (!perfSusp) return; perfSusp = false;
      if (gWas) { gWas = false; gareRunning = true; if (gareLoopDead) { gareLoopDead = false; gareStep(); } }
      if (nWas) { nWas = false; nidRunning = true; if (!nidRAFRunning) nidStep(); }
      if (!zoomed && stepDead) { stepDead = false; step(); }
    }
  };
  window.__yyNidHooks = {
    pronote: function () { SFX.click && SFX.click(); pnOpenGame(); },
    pause: function () { nidRunning = false; clearTimeout(nidLetterTimer); nidStopParty(); },
    back: function () { closeNid(); openGare(); },
    pnClosed: null
  };

  /* fond : ciel etoile qui devient aube + petits Aracnus qui se promenent (canvas basse resolution) */
  function pnSizeBg() {
    pnW = Math.ceil(window.innerWidth / PNPX); pnH = Math.ceil(window.innerHeight / PNPX); pnBgC.width = pnW; pnBgC.height = pnH;
    pnStars = []; var i; for (i = 0; i < Math.round(pnW * pnH / 260); i++) pnStars.push({ x: Math.random() * pnW, y: Math.random() * pnH * .8, p: Math.random() * 6 });
    pnSpiders = []; for (i = 0; i < 9; i++) pnSpiders.push({ x: Math.random() * pnW, y: pnH * .15 + Math.random() * pnH * .8, tx: Math.random() * pnW, ty: Math.random() * pnH, c: NID_PASTELS[i % NID_PASTELS.length], sp: .12 + Math.random() * .2 });
  }
  window.addEventListener("resize", function () { if (pnOpen) pnSizeBg(); });
  function pnLerp(a, b, t) { var A = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)], B = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)]; return "rgb(" + A.map(function (v, n) { return Math.round(v + (B[n] - v) * t); }).join(",") + ")"; }
  function pnFrame(ts) {
    if (!pnOpen) return;
    var dt = Math.min(.1, (ts - pnLast) / 1000); pnLast = ts;
    if (pnState === "play") {
      pnLeft -= dt; var sec = Math.ceil(pnLeft); if (sec <= 10 && sec !== pnTickSec && sec > 0) { pnTickSec = sec; pnSfx("tick"); }
      if (pnLeft <= 0) { pnLeft = 0; pnLose(); }
    }
    var p = 1 - pnLeft / pnPuz.time; if (pnState === "won") p = Math.min(p, .6);
    pnEl.style.background = "linear-gradient(" + pnLerp("#0e0b24", "#ff9a6a", p) + "," + pnLerp("#2a1a4a", "#ffe3a0", p) + ")";
    root.getElementById("pnFill").style.width = (p * 100) + "%"; root.getElementById("pnSun").style.left = "calc(" + (p * 100) + "% - 14px)"; root.getElementById("pnTime").textContent = pnFmt(pnLeft);
    root.getElementById("pnTime").className = pnLeft <= 10 && pnState === "play" ? "yy-late" : "";
    var x = pnBgX, t = ts / 1000, i, s, d; x.clearRect(0, 0, pnW, pnH);
    for (i = 0; i < pnStars.length; i++) { s = pnStars[i]; if (Math.sin(t * 2 + s.p) > -.3) { x.globalAlpha = Math.max(0, 1 - p * 1.4); x.fillStyle = "#fff6c8"; x.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); } }
    x.globalAlpha = 1;
    for (i = 0; i < pnSpiders.length; i++) {
      s = pnSpiders[i]; d = Math.hypot(s.tx - s.x, s.ty - s.y);
      if (d < 2) { s.tx = Math.random() * pnW; s.ty = pnH * .12 + Math.random() * pnH * .86; } else { s.x += (s.tx - s.x) / d * s.sp; s.y += (s.ty - s.y) / d * s.sp; }
      var spr = PN_SPIDER[Math.floor(t * 6 + i) % 2], r, c, ch;
      for (r = 0; r < spr.length; r++) for (c = 0; c < 7; c++) { ch = spr[r].charAt(c); if (ch === ".") continue; x.fillStyle = ch === "e" ? "#1a1020" : s.c; x.fillRect(Math.round(s.x) + c, Math.round(s.y) + r, 1, 1); }
    }
    pnRaf = requestAnimationFrame(pnFrame);
  }

  /* ============================================================
     MAISON DU VIEUX SAGE (a cote du Dracula's Club)
     ============================================================ */
  var SAGE_IMG = "data:image/png;base64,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";
  window.__YY_IMG_SAGE = SAGE_IMG; /* [zglebeulp] expose l'image du sage pour les portails */
  var SAGE_URL_LIBRARY = "https://lesgensquifontdelarz.blog4ever.com/bibliotheque-de-armalde";
  var SAGE_URL_POND = "https://lesgensquifontdelarz.blog4ever.com/marre-aux-canards";
  var sageHouse = root.getElementById("yySageHouse");
  var sageDialog = root.getElementById("yySageDialog");
  var sageVeil = root.getElementById("yySageVeil");
  var sageTextWrap = root.getElementById("yySageTextWrap");
  var sageBtns = root.getElementById("yySageBtns");
  var sageOpen = false, sageToken = 0, sageTimer = null, sagePending = null, sageSkipFn = null;
  root.getElementById("yySagePortrait").src = SAGE_IMG;
  var sageRoom = root.getElementById("yySageRoom");
  root.getElementById("yyRoomSage").src = SAGE_IMG;
  var roomSvg = sageRoom.querySelector(".yy-room-svg");
  /* Telephone (portrait etroit) : piece redessinee en hauteur, avec de grandes bibliotheques de chaque cote */
  (function buildPortraitRoom() {
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), h = "", seed = 77, i, j, x, y;
    function rnd() { seed = (seed * 1664525 + 1013904223) | 0; return ((seed >>> 8) & 0xffff) / 65536; }
    function R(a, b, w, hh, c) { h += '<rect x="' + a + '" y="' + b + '" width="' + w + '" height="' + hh + '" fill="' + c + '"/>'; }
    svg.setAttribute("class", "yy-room-svg yy-room-svg-p"); svg.setAttribute("viewBox", "0 0 100 216"); svg.setAttribute("preserveAspectRatio", "xMidYMax slice"); svg.setAttribute("shape-rendering", "crispEdges");
    R(0, 0, 100, 160, "#6b4a33");
    for (i = 6; i < 100; i += 12) { R(i, 0, 1, 160, "#5a3c28"); R(i + 2, 0, 1, 160, "#74523a"); }
    R(0, 0, 100, 6, "#3a2414"); R(0, 6, 100, 1, "#2b1d14");
    R(49, 7, 2, 10, "#2b1d14"); R(44, 17, 12, 4, "#c9a23a"); R(47, 21, 6, 2, "#ffe27a");
    /* fenetre etoilee */
    R(31, 40, 38, 44, "#2b1d14"); R(33, 42, 34, 40, "#4a2e1a");
    [[35, 44], [51, 44], [35, 63], [51, 63]].forEach(function (p) { R(p[0], p[1], 14, 17, "#17244a"); });
    R(54, 47, 1, 1, "#fff6c8"); R(40, 48, 1, 1, "#fff6c8"); R(42, 66, 1, 1, "#fff6c8"); R(57, 70, 1, 1, "#fff6c8"); R(38, 54, 1, 1, "#fff6c8"); R(58, 52, 2, 4, "#fff6c8"); R(59, 52, 1, 4, "#17244a");
    R(29, 84, 42, 3, "#4a2e1a"); R(29, 87, 42, 1, "#2b1d14");
    /* deux grandes bibliotheques */
    var COL = ["#2f5f8a", "#8a2f2f", "#2f7a4a", "#c9a23a", "#6a3f8a", "#44505c", "#b8643a", "#d9cfb8"];
    [3, 67].forEach(function (bx) {
      R(bx, 9, 30, 150, "#2b1d14"); R(bx + 1, 10, 28, 148, "#3a2414"); R(bx + 2, 11, 26, 146, "#24150a");
      for (j = 0; j < 6; j++) {
        var sy = 11 + j * 24 + 22; x = bx + 3;
        while (x < bx + 26) {
          var bw = 2 + Math.floor(rnd() * 3), bh = 12 + Math.floor(rnd() * 9), c = COL[Math.floor(rnd() * COL.length)];
          if (x + bw > bx + 27) break;
          R(x, sy - bh, bw, bh, c); if (rnd() < .5) R(x, sy - bh + 3, bw, 1, "#f2e8c8"); x += bw + (rnd() < .12 ? 2 : 0);
        }
        R(bx + 2, sy, 26, 2, "#4a2e1a"); R(bx + 2, sy + 2, 26, 1, "#2b1d14");
      }
    });
    /* sol, tapis, gueridon et bougie */
    R(0, 158, 100, 4, "#2e1d12"); R(0, 162, 100, 54, "#4a3020");
    for (y = 166; y < 216; y += 12) { R(0, y, 100, 1, "#3a2416"); for (x = ((y / 12) % 2) * 17 + 6; x < 100; x += 34) R(x, y, 1, 12, "#3a2416"); }
    R(18, 192, 64, 20, "#f2e8c8"); R(19, 193, 62, 18, "#8a2f2f"); R(22, 196, 56, 12, "#a3414a");
    for (x = 25; x < 76; x += 6) R(x, 201, 3, 2, "#e8d9ae");
    R(76, 172, 16, 2, "#5a3c28"); R(77, 174, 2, 14, "#3a2416"); R(89, 174, 2, 14, "#3a2416"); R(83, 164, 3, 8, "#f2e8c8"); R(83, 161, 3, 3, "#ff9a2a"); R(84, 160, 1, 1, "#ffe27a");
    svg.innerHTML = h; roomSvg.parentNode.insertBefore(svg, roomSvg.nextSibling);
  })();
  var sageExt = -1;
  function extendSageRoom(ex) {
    var old = roomSvg.querySelector(".yy-ext"); if (old) old.remove();
    roomSvg.setAttribute("viewBox", (-ex) + " 0 " + (240 + 2 * ex) + " 200");
    if (ex > 0 && window.__roomExt) {
      var g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "yy-ext");
      g.innerHTML = window.__roomExt(ex); roomSvg.insertBefore(g, roomSvg.firstChild);
    }
  }
  function fitSageRoom() {
    roomSvg.setAttribute("preserveAspectRatio", "xMidYMax meet");
    var ar = window.innerWidth / window.innerHeight, port = ar < 0.62;
    sageRoom.classList.toggle("yy-portrait", port);
    var ex = port ? 0 : Math.max(0, Math.min(170, Math.round((200 * ar - 240) / 2 / 4) * 4));
    if (ex !== sageExt) { sageExt = ex; extendSageRoom(ex); }
  }
  fitSageRoom(); window.addEventListener("resize", fitSageRoom); window.addEventListener("orientationchange", fitSageRoom);
  function enterSageHouse() { try { SFX.door(); } catch (e) {} sageRoom.classList.add("yy-show"); }
  function leaveSageHouse() { sageClose(); sageRoom.classList.remove("yy-show"); try { SFX.back(); } catch (e) {} }
  root.getElementById("yyRoomBack").addEventListener("click", leaveSageHouse);
  root.getElementById("yyRoomSage").addEventListener("click", function () { sageStart(); });

  function sageSay(text, choices, afterMs, afterFn) {
    var tok = ++sageToken;
    clearTimeout(sageTimer);
    sageBtns.innerHTML = "";
    var el = document.createElement("div");           /* un nouvel element a chaque replique : pas de chevauchement */
    el.className = "yy-sage-text";
    sageTextWrap.innerHTML = ""; sageTextWrap.appendChild(el);
    sagePending = null;
    var typer = typeOut(el, text, function () {
      if (tok !== sageToken) return;
      if (afterFn) sagePending = afterFn;
      if (choices) choices.forEach(function (c) {
        var b = document.createElement("button");
        b.textContent = c.label;
        b.addEventListener("click", function () { if (tok !== sageToken) return; try { SFX.click(); } catch (e) {} c.go(); });
        sageBtns.appendChild(b);
      });
      if (afterFn) sageTimer = setTimeout(function () { if (tok === sageToken) { sagePending = null; afterFn(); } }, afterMs || 0);
    });
    sageSkipFn = function () {                /* « Passer » : fin de la frappe, puis enchainement immediat */
      if (tok !== sageToken) return;
      if (!typer.isDone()) { typer.finish(); return; }
      if (sagePending) { var f = sagePending; sagePending = null; clearTimeout(sageTimer); sageToken++; f(); }
    };
  }
  root.getElementById("yySageSkip").addEventListener("click", function () { try { SFX.click(); } catch (e) {} if (sageSkipFn) sageSkipFn(); });
  sageTextWrap.addEventListener("click", function () { if (sageSkipFn) sageSkipFn(); });
  function sageClose() {
    sageToken++; clearTimeout(sageTimer); sagePending = null; sageSkipFn = null;
    sageOpen = false;
    sageDialog.classList.remove("yy-show"); sageVeil.classList.remove("yy-show");
    sageBtns.innerHTML = ""; sageTextWrap.innerHTML = "";
  }
  function sageGo(url) { window.location.href = url; }

  function sageStart() {
    if (sageOpen) return;
    sageOpen = true;
    sageVeil.classList.add("yy-show"); sageDialog.classList.add("yy-show");
    setTimeout(function () {
      sageSay("BonJouR MoN EnFanT ... kof kof ; je suis ... je ... Armalde-Moret-Jean-Charles-De-La-Croix-sanssix-et-duchateau-dubois-deLoubaresse . Mais.... tu peux m'appeler Armalde . qu'est ce qui t'amene en ces lieux ...", [
        { label: "je veux en savoir plus sur le monde des Yole Yole", go: sageLibrary },
        { label: "est t'il vrai qu'il est un monde ou les canards sont maitre?", go: sagePond }
      ]);
    }, 350);
  }
  function sageLibrary() {
    sageSay("Oui bien sur , je te laisse entrer dans ma bibliotheque,", null, 1400, function () {
      if (window.__openBiblio) {
        sageClose();
        if (window.__yyStopFlyer) { try { window.__yyStopFlyer(); } catch (e) {} }
        window.__openBiblio(function () { try { SFX.back(); } catch (e) {} }, SAGE_IMG);   /* retour : on retrouve la maison d'Armalde */
      } else sageGo(SAGE_URL_LIBRARY);
    });
  }
  function sagePond() {
    sageSay("Quelqu'un t'as parler de Gertrude n'est ce pas ...", null, 1300, function () {
      sageSay("si tu veux decouvrir gertrudelande il te faudras passer par plusieurs etapes , d'abord ... il faut aller a la marre aux canards ... je peux t'y conduire mais apres cela le voyage est long et sans retour , il te faudras bien du courage et tu devras quitter le monde merveilleux des yole yole ... est tu d'accord", [
        { label: "Oui", go: function () {
            sageClose();
            if (window.__yyStopFlyer) { try { window.__yyStopFlyer(); } catch (e) {} }
            if (window.__openMare) window.__openMare(function () { try { SFX.back(); } catch (e) {} });
            else sageGo(SAGE_URL_POND);
        } },
        { label: "Non", go: function () {
            leaveSageHouse();
            try { gare.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { gare.scrollTop = 0; }
            try { SFX.back(); } catch (e) {}
        } }
      ]);
    });
  }
  sageHouse.addEventListener("click", enterSageHouse);

  /* ============================================================
     DRACULA'S CLUB (porte + page noire)
     ============================================================ */
  clubDoor.addEventListener("click", function () {
    SFX.door();
    dclub.classList.add("yy-show");
  });
  dclubBack.addEventListener("click", function () {
    dclub.classList.remove("yy-show");
    gare.classList.add("yy-show"); // garantit le retour a la gare, meme apres le mini-jeu du cafe
    SFX.back();
  });

  /* ============================================================
     DRACULA'S CLUB : interieur en pixel art (canvas basse resolution)
     ============================================================ */
  (function () {
    var cv = root.getElementById("yyDcCv");
    if (!cv) return;
    var g = cv.getContext("2d");
    var W = 0, H = 0, floorY = 0, run = false, last = 0, T = 0, raf = 0;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var INK = "#0a0510";
    var NEON = ["#ff4fd0", "#4fd8ff", "#ffe14f", "#9b5cff"];

    function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function disc(cx, cy, r, c) {
      g.fillStyle = c;
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + r * .4) g.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
    }
    function mk(rows, pal, ink) {
      var w = rows[0].length, h = rows.length, c = document.createElement("canvas");
      c.width = w + 2; c.height = h + 2;
      var x = c.getContext("2d");
      function occ(a, b) { return a >= 0 && b >= 0 && a < w && b < h && rows[b][a] !== "."; }
      x.fillStyle = ink || INK;
      for (var b = -1; b <= h; b++) for (var a = -1; a <= w; a++)
        if (!occ(a, b) && (occ(a - 1, b) || occ(a + 1, b) || occ(a, b - 1) || occ(a, b + 1))) x.fillRect(a + 1, b + 1, 1, 1);
      for (b = 0; b < h; b++) for (a = 0; a < w; a++) { var ch = rows[b][a]; if (ch !== "." && pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(a + 1, b + 1, 1, 1); } }
      return c;
    }
    function blit(s, x, y) { g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height)); }

    /* ----- sprites ----- */
    var VAMP = mk([
      "..KKKKK..", "..KPPPK..", "..PEPEP..", "..PWPWP..", "...PPP...",
      ".RKKPKKR.", "RKKKRKKKR", "RKKKRKKKR", ".KKKRKKK.", ".KKK.KKK.", "..PP.PP..", "..KK.KK.."
    ], { K: "#241632", P: "#eadbc8", E: "#ff3050", W: "#ffffff", R: "#b81838" });
    var GHA = mk([
      "..WWWWW..", ".WWWWWWW.", "WWBWWWBWW", "WWBWWWBWW", "WWWWOWWWW", "WWWWWWWWW", "WWWWWWWWW", "WWWWWWWWW", "WWWWWWWWW", "WW.WW.WW."
    ], { W: "#e6f0ff", B: "#1a1a2e", O: "#3a3a5a" });
    var GHB = mk([
      "..WWWWW..", ".WWWWWWW.", "WWBWWWBWW", "WWBWWWBWW", "WWWWOWWWW", "WWWWWWWWW", "WWWWWWWWW", "WWWWWWWWW", "WWWWWWWWW", ".WW.WW.WW"
    ], { W: "#e6f0ff", B: "#1a1a2e", O: "#3a3a5a" });
    var DUCK = mk([
      "...YYY..", "..YYYYY.", "..YKYYOO", "..YYYYO.", ".YYYYY..", "YYYYYYY.", "YYYYYYY.", ".YYYYY..", "..O.O..."
    ], { Y: "#ffd83a", K: "#1a1a1a", O: "#ff8a1e" });
    var PUMP = mk([
      "....G....", "..OOGOO..", ".OOOOOOO.", "OKOOOOOKO", "OOOOOOOOO", "OKOKOKOKO", ".OOOOOOO.", "..OOOOO.."
    ], { O: "#ff8a1e", G: "#3a9a3a", K: "#2a1000" });
    var DRAC = mk([
      "...KKKKKK...", "..KKKKKKKK..", "..KPPPPPPK..", "..PPEPPEPP..", "..PPPPPPPP..", "..PPWPPWPP..",
      "...PPPPPP...", ".RRKKPPKKRR.", "RRRKKRRKKRRR", "RRRKKKKKKRRR", "RRKKKKKKKKRR", "RKKKKKKKKKKR"
    ], { K: "#1c1228", P: "#f0e4d2", E: "#ff2a4a", W: "#ffffff", R: "#c01a3c" });
    var BATA = mk(["K.....K", "KK.K.KK", ".KKKKK."], { K: "#2a1440" }, "#a03ab0");
    var BATB = mk(["..KKK..", "KKKKKKK", "K.K.K.K"], { K: "#2a1440" }, "#a03ab0");
    var BATN = mk(["P.....P", "PP.P.PP", "PPPPPPP", ".P.P.P."], { P: "#ff4fd0" }, "#7a1a6a");
    var COFFIN = mk([
      "...BBBB...", "..BBBBBB..", ".BBLBBLBB.", "BBBBBBBBBB", "BBBBHHBBBB", "BBBHHHHBBB", "BBBBHHBBBB", "BBBBBBBBBB",
      "BBLBBBBLBB", "BBBBBBBBBB", "BBBBBBBBBB", "BBLBBBBLBB", "BBBBBBBBBB", ".BBBBBBBB.", "..BBBBBB..", "...BBBB..."
    ], { B: "#4a2a1a", L: "#6a4026", H: "#ff3a5a" });

    function size() {
      var vw = dclub.clientWidth || window.innerWidth, vh = dclub.clientHeight || window.innerHeight;
      var PX = vw < 700 ? 3 : Math.max(3, Math.round(vw / 260));
      W = Math.ceil(vw / PX); H = Math.ceil(vh / PX);
      cv.width = W; cv.height = H;
      g.imageSmoothingEnabled = false;
      floorY = Math.round(H * 0.52);
    }

    function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0) / 4294967296; }

    function drawWall() {
      R(0, 0, W, floorY, "#1c0b2e");
      for (var y = 5, row = 0; y < floorY; y += 4, row++) {
        R(0, y + 3, W, 1, "#150822");
        for (var x = (row % 2 ? 4 : 0); x < W; x += 8) R(x, y, 1, 3, "#150822");
      }
      /* bandes neon verticales sur le mur */
      var n = Math.max(4, Math.round(W / 26));
      for (var i = 1; i < n; i++) {
        var sx = Math.round(i * W / n), c = NEON[(i + Math.floor(T * .6)) % 4];
        g.globalAlpha = .35 + .25 * Math.sin(T * 2 + i); R(sx, 9, 1, floorY - 16, c); g.globalAlpha = 1;
      }
      /* plafond / rampe de projecteurs */
      R(0, 0, W, 4, "#0e0518"); R(0, 4, W, 1, "#3a1760");
      var fl = (Math.sin(T * 9) > .96) ? .4 : 1;
      g.globalAlpha = fl; R(0, floorY - 3, W, 1, "#ff4fd0"); g.globalAlpha = 1;
      R(0, floorY - 2, W, 2, "#2a1245");
    }

    function drawFloor() {
      var fh = H - floorY, y = floorY, j = 0, cx = W / 2, step = Math.floor(T * 2.5);
      while (y < H) {
        var t = (y - floorY) / fh, rh = Math.max(3, Math.round(3 + t * 9)), tw = 5 + t * 22;
        R(0, y, W, rh, "#0c0614");
        for (var i = -Math.ceil(cx / tw) - 1; i <= Math.ceil((W - cx) / tw) + 1; i++) {
          var x = cx + i * tw, c = ((i + j) & 1) ? "#1f0d36" : "#2e1450";
          var hh = hash(i * 31 + j * 17 + step * 7);
          if (hh < .09) c = NEON[(i + j + step) & 3];
          R(x + 1, y + 1, Math.ceil(tw) - 1, rh - 1, c);
        }
        y += rh; j++;
      }
    }

    function drawBeams() {
      g.globalCompositeOperation = "lighter";
      var cols = ["#ff3ac8", "#38c8ff", "#ffe060"];
      for (var b = 0; b < 3; b++) {
        var sx = W * (.2 + b * .3), a = Math.sin(T * (.5 + b * .13) + b * 2.1) * .6;
        g.fillStyle = cols[b]; g.globalAlpha = .11;
        for (var y = 5; y < H; y++) {
          var cx = sx + Math.tan(a) * y, hw = 1 + y * .09;
          g.fillRect(Math.round(cx - hw), y, Math.round(hw * 2), 1);
        }
      }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      for (b = 0; b < 3; b++) { R(W * (.2 + b * .3) - 2, 4, 5, 2, "#2a2038"); R(W * (.2 + b * .3) - 1, 6, 3, 1, cols[b]); }
    }

    function drawSpot() {
      var cx = W / 2 + Math.sin(T * .9) * W * .3, cy = floorY + (H - floorY) * (.55 + Math.sin(T * 1.3) * .22), rx = 16, ry = 5;
      g.fillStyle = NEON[Math.floor(T * .5) % 4]; g.globalAlpha = .2;
      for (var dy = -ry; dy <= ry; dy++) {
        var w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry)));
        g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
      }
      g.globalAlpha = 1;
    }

    function drawBall() {
      var cx = Math.round(W / 2), cy = 13, r = 7;
      R(cx, 4, 1, cy - r - 4, "#8a7f99");
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        var f = (((dx + 8) >> 1) + ((dy + 8) >> 1) + Math.floor(T * 4)) % 3;
        var shade = (dx + dy) < -3 ? 0 : ((dx + dy) > 4 ? 2 : f);
        R(cx + dx, cy + dy, 1, 1, ["#ffffff", "#b4bfdc", "#5a6488"][shade]);
      }
      R(cx - r - 1, cy, 1, 1, INK);
      /* eclats */
      for (var i = 0; i < 16; i++) {
        var k = Math.floor(T * 3) + i * 13, hx = hash(k * 3 + i), hy = hash(k * 5 + i * 7);
        g.globalAlpha = .8; R(hx * W, 6 + hy * (H - 8), 1, 1, i % 2 ? "#ffffff" : "#ffa8ee"); g.globalAlpha = 1;
      }
    }

    function drawStage(pulse) {
      var sw = Math.max(44, Math.min(96, Math.round(W * .42))), sx = Math.round((W - sw) / 2), sy = floorY - 5;
      /* enceintes */
      [sx - 13, sx + sw + 3].forEach(function (bx) {
        var by = floorY - 17;
        R(bx, by, 10, 17, "#15101c"); R(bx, by, 10, 1, "#3a2a4c"); R(bx, by, 1, 17, "#3a2a4c");
        disc(bx + 5, by + 4, 1, "#2a2038"); disc(bx + 5, by + 11, 3 + (pulse > .5 ? 1 : 0), "#080510");
        disc(bx + 5, by + 11, 1, pulse > .5 ? "#ff4fd0" : "#4a2a5a");
      });
      /* estrade */
      R(sx, sy, sw, 5, "#1a1022"); R(sx, sy, sw, 1, "#7a4aa8");
      for (var x = sx + 2, k = 0; x < sx + sw - 2; x += 4, k++) R(x, sy + 3, 2, 1, NEON[(k + Math.floor(T * 3)) & 3]);
      /* Dracula */
      var cx = W / 2, bob = Math.round(Math.abs(Math.sin(T * 5)) * 1.2);
      blit(DRAC, cx, sy - 1 - bob + 2);
      /* casque */
      R(cx - 6, sy - 15 - bob + 4, 1, 2, "#4fd8ff"); R(cx + 5, sy - 15 - bob + 4, 1, 2, "#4fd8ff");
      /* bras qui scratchent */
      var sc = Math.round(Math.sin(T * 8) * 1.5);
      R(cx - 8, sy - 8, 3, 2, "#c01a3c"); R(cx + 5, sy - 8 + (sc > 0 ? 0 : 1), 3, 2, "#c01a3c");
      /* console */
      var bx2 = cx - 14;
      R(bx2, sy - 7, 28, 2, "#2a1a3a"); R(bx2, sy - 7, 28, 1, "#ff4fd0");
      R(bx2, sy - 5, 28, 5, "#150c20");
      for (var i = 0; i < 8; i++) {
        var h = 1 + Math.floor(3 * Math.abs(Math.sin(T * 5 + i * 1.3))), hx = bx2 + 2 + i * 3;
        for (var q = 0; q < h; q++) R(hx, sy - 1 - q, 2, 1, q < 2 ? "#3aff7a" : (q < 3 ? "#ffe14f" : "#ff3a3a"));
      }
      [-9, 9].forEach(function (o) {
        var dx = cx + o, ang = T * 5 + (o > 0 ? 1.5 : 0);
        disc(dx, sy - 8, 3, "#0a0510"); disc(dx, sy - 8, 2, "#2a2038");
        R(dx + Math.round(Math.cos(ang) * 2), sy - 8 + Math.round(Math.sin(ang) * 2), 1, 1, "#4fd8ff");
      });
      return { sx: sx, sw: sw };
    }

    function drawBar() {
      var bx = 3, bw = Math.max(26, Math.min(46, Math.round(W * .24))), cy = floorY + 6;
      /* etageres */
      var cols = ["#ff3050", "#3af0a0", "#4fb0ff", "#ffd040", "#c060ff", "#ff8030"];
      [floorY - 24, floorY - 13].forEach(function (sy, si) {
        R(bx + 1, sy + 6, bw - 2, 1, "#8a5a38"); R(bx + 1, sy + 7, bw - 2, 1, "#3a2010");
        for (var x = bx + 3, k = si * 3; x < bx + bw - 4; x += 4, k++) {
          var c = cols[k % 6];
          R(x, sy + 2, 2, 4, INK); R(x + .0, sy + 3, 2, 3, c); R(x, sy + 1, 1, 2, "#d8d8e8");
          if ((k + Math.floor(T * 2)) % 7 === 0) R(x + 1, sy + 3, 1, 1, "#ffffff");
        }
      });
      /* enseigne chauve-souris */
      g.globalAlpha = .75 + .25 * Math.sin(T * 4);
      blit(BATN, bx + bw / 2 + 1, floorY - 29 + 0);
      g.globalAlpha = 1;
      /* comptoir */
      R(bx, cy, bw, 2, "#9a6a40"); R(bx, cy, bw, 1, "#c89060");
      R(bx, cy + 2, bw, 9, "#4a2a18");
      for (var x2 = bx + 5; x2 < bx + bw; x2 += 6) R(x2, cy + 2, 1, 9, "#33190c");
      g.globalAlpha = .6 + .4 * Math.sin(T * 3); R(bx, cy + 2, bw, 1, "#4fd8ff"); g.globalAlpha = 1;
      R(bx + 1, cy + 10, bw - 2, 1, "#c8a040");
      /* verres + cocktail sang */
      R(bx + 4, cy - 4, 3, 4, "#d8e8f8"); R(bx + 5, cy - 3, 1, 2, "#e02040");
      R(bx + bw - 9, cy - 3, 2, 3, "#d8e8f8"); R(bx + bw - 5, cy - 6, 2, 6, "#2a6a3a");
      /* tabourets */
      for (var s = 0; s < 3; s++) {
        var sx = bx + 6 + s * Math.floor((bw - 8) / 2.2), sy = cy + 16;
        R(sx - 3, sy, 6, 2, "#c02040"); R(sx - 3, sy, 6, 1, "#ff5070");
        R(sx, sy + 2, 1, 6, "#8a8a98"); R(sx - 2, sy + 8, 5, 1, "#5a5a68");
      }
      return bx + bw;
    }

    function drawRight() {
      var tw = 16, xr = W - 4;
      /* cercueil debout contre le mur */
      blit(COFFIN, W - 22, floorY - 1);
      /* tables et bougies */
      [floorY + 10, floorY + 32].forEach(function (ty, ti) {
        if (ty + 14 > H) return;
        var cx = xr - tw / 2 - 2;
        R(cx - 7, ty + 4, 4, 5, "#7a1830"); R(cx - 7, ty + 4, 4, 1, "#c03050");
        R(cx + 4, ty + 4, 4, 5, "#7a1830"); R(cx + 4, ty + 4, 4, 1, "#c03050");
        R(cx - 5, ty, 11, 3, "#5a3420"); R(cx - 5, ty, 11, 1, "#8a5a38");
        R(cx, ty + 3, 1, 6, "#3a2010"); R(cx - 2, ty + 9, 5, 1, "#3a2010");
        R(cx - 1, ty - 3, 2, 3, "#f4ecd8");
        var fl = Math.floor(T * 7 + ti) % 3;
        R(cx - 1 + (fl === 1 ? 1 : 0), ty - 5, 1, 2, fl === 2 ? "#ffd040" : "#ff8a1e");
        g.globalAlpha = .18; disc(cx, ty - 3, 6, "#ffa040"); g.globalAlpha = 1;
      });
      return W - tw - 12;
    }

    var DANCERS = [
      { t: "vamp", f: .08, d: .20, p: 0 }, { t: "ghost", f: .30, d: .62, p: 1.1 }, { t: "duck", f: .48, d: .34, p: 2.2 },
      { t: "pump", f: .66, d: .75, p: 3.3 }, { t: "vamp", f: .88, d: .45, p: 4.4 }, { t: "ghost", f: .20, d: .88, p: 5.5 }
    ];
    function drawDancers(minX, maxX) {
      var list = DANCERS.map(function (d) {
        return { d: d, x: minX + (maxX - minX) * d.f, y: floorY + 12 + (H - floorY - 18) * d.d };
      }).sort(function (a, b) { return a.y - b.y; });
      list.forEach(function (o) {
        var d = o.d, hop = Math.round(Math.abs(Math.sin(T * 6 + d.p)) * 2), arms = Math.sin(T * 3 + d.p) > 0, sprite;
        R(o.x - 4, o.y - 1, 9, 2, "rgba(0,0,0,.38)");
        if (d.t === "vamp") sprite = VAMP; else if (d.t === "ghost") sprite = (Math.floor(T * 4 + d.p) & 1) ? GHA : GHB;
        else if (d.t === "duck") sprite = DUCK; else sprite = PUMP;
        blit(sprite, o.x, o.y - hop);
        if (arms && d.t === "vamp") { R(o.x - 6, o.y - 12 - hop, 2, 4, "#b81838"); R(o.x + 5, o.y - 12 - hop, 2, 4, "#b81838"); R(o.x - 6, o.y - 13 - hop, 2, 1, "#eadbc8"); R(o.x + 5, o.y - 13 - hop, 2, 1, "#eadbc8"); }
        if (arms && d.t === "ghost") { R(o.x - 6, o.y - 9 - hop, 2, 3, "#e6f0ff"); R(o.x + 5, o.y - 9 - hop, 2, 3, "#e6f0ff"); }
      });
    }

    function drawBats() {
      for (var i = 0; i < 3; i++) {
        var x = ((T * (7 + i * 3) + i * 60) % (W + 30)) - 15, y = 16 + i * 14 + Math.sin(T * 2 + i * 2) * 5;
        blit(((Math.floor(T * 6 + i) & 1) ? BATA : BATB), x, y);
      }
    }

    function draw() {
      var pulse = Math.pow(Math.max(0, 1 - ((T * 2) % 1) * 2.5), 2);
      drawWall();
      var minX = 14, maxX = W - 14;
      if (W >= 118) minX = 3 + Math.max(26, Math.min(46, Math.round(W * .24))) + 10;
      if (W >= 150) maxX = W - 40;
      drawFloor();
      drawSpot();
      drawBeams();
      drawStage(pulse);
      if (W >= 118) drawBar();
      if (W >= 150) drawRight();
      drawDancers(minX, Math.max(minX + 20, maxX));
      drawBall();
      drawBats();
    }

    function frame(ts) {
      if (!run) return;
      raf = requestAnimationFrame(frame);
      if (ts - last < 33) return;
      last = ts; T = ts / 1000; draw();
    }
    function start() { if (run) return; size(); if (reduce) { T = 0; draw(); return; } run = true; raf = requestAnimationFrame(frame); }
    function stop() { run = false; cancelAnimationFrame(raf); }
    function sync() { if (dclub.classList.contains("yy-show")) start(); else stop(); }
    new MutationObserver(sync).observe(dclub, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", function () { if (dclub.classList.contains("yy-show")) { size(); if (reduce) draw(); } });
    sync();
  })();

  /* ============================================================
     TRAIN SVG
     ============================================================ */
  function pixelWheel(cx, cy, r, color) {
    var p = Math.max(4, Math.round(r / 2.2));
    var rows = [[0,1,1,1,0],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0]];
    var out = '';
    for (var ry = 0; ry < 5; ry++) for (var rx = 0; rx < 5; rx++) {
      if (!rows[ry][rx]) continue;
      var x = cx + (rx - 2) * p - p / 2;
      var y = cy + (ry - 2) * p - p / 2;
      out += '<rect x="' + x + '" y="' + y + '" width="' + p + '" height="' + p + '" fill="' + (color || '#a3241a') + '"/>';
    }
    out += '<rect x="' + (cx - p/2) + '" y="' + (cy - p/2) + '" width="' + p + '" height="' + p + '" fill="#2a1210"/>';
    var d = p * 1.4;
    [[cx - p/2, cy - d - p/2, 'f1'],[cx + d - p/2, cy - p/2, 'f2'],[cx - p/2, cy + d - p/2, 'f3'],[cx - d - p/2, cy - p/2, 'f4']]
    .forEach(function (s) { out += '<rect class="yy-spoke ' + s[2] + '" x="' + s[0] + '" y="' + s[1] + '" width="' + p + '" height="' + p + '" fill="#fff"/>'; });
    return out;
  }
  function pixelPuff(cx, cy, size, delay, color) {
    return '<rect class="yy-smoke" x="' + (cx - size/2) + '" y="' + (cy - size/2) + '" width="' + size + '" height="' + size +
      '" fill="' + (color || '#c7c7c7') + '" opacity="0" style="animation-delay:' + delay + 's;"/>';
  }
  function buildTrainSVG() {
    var wagonW = 168, wagonGap = 26, wagonH = 66, roofOverhang = 10, roofH = 12, locoW = 212;
    var baseline = 128, svgH = 160;
    var totalW = 20 + SECTIONS.length * (wagonW + wagonGap) + locoW + 12;
    var p = [];
    p.push('<svg class="yy-train-svg" viewBox="0 0 ' + totalW + ' ' + svgH + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">');
    p.push('<line x1="0" y1="' + (baseline+24) + '" x2="' + totalW + '" y2="' + (baseline+24) + '" stroke="#3a3a3a" stroke-width="4"/>');
    for (var t = 6; t < totalW; t += 22) p.push('<rect x="' + t + '" y="' + (baseline+20) + '" width="10" height="6" fill="#3a3a3a"/>');
    var cursorX = 20;
    SECTIONS.forEach(function (sec, idx) {
      var wx = cursorX;
      if (idx > 0) p.push('<line x1="' + (wx - wagonGap) + '" y1="' + (baseline-14) + '" x2="' + wx + '" y2="' + (baseline-14) + '" stroke="#111" stroke-width="3"/>');
      p.push('<g class="yy-wagon" data-idx="' + idx + '">');
      p.push('<rect x="' + (wx - roofOverhang) + '" y="' + (baseline - wagonH - roofH) + '" width="' + (wagonW + roofOverhang*2) + '" height="' + roofH + '" fill="#161616"/>');
      p.push('<rect x="' + wx + '" y="' + (baseline - wagonH) + '" width="' + wagonW + '" height="' + wagonH + '" fill="#fff" stroke="#111" stroke-width="4"/>');
      p.push('<text x="' + (wx + wagonW/2) + '" y="' + (baseline - wagonH/2) + '" text-anchor="middle" dominant-baseline="middle" font-family="Georgia, serif" font-weight="400" letter-spacing="1" font-size="15" fill="#111">' + sec.label + '</text>');
      p.push(pixelWheel(wx + 32, baseline, 15, '#a3241a'));
      p.push(pixelWheel(wx + wagonW - 32, baseline, 15, '#a3241a'));
      p.push('</g>');
      cursorX += wagonW + wagonGap;
    });
    var lx = cursorX;
    p.push('<line x1="' + (lx - wagonGap) + '" y1="' + (baseline-14) + '" x2="' + lx + '" y2="' + (baseline-14) + '" stroke="#111" stroke-width="3"/>');
    p.push('<rect x="' + (lx + 8) + '" y="' + (baseline-64) + '" width="54" height="64" fill="#1c1c1c"/>');
    p.push('<rect x="' + (lx + 4) + '" y="' + (baseline-68) + '" width="62" height="8" fill="#111"/>');
    p.push('<rect x="' + (lx + 26) + '" y="' + (baseline-50) + '" width="20" height="18" fill="#dff1f5" stroke="#111" stroke-width="2"/>');
    p.push('<rect x="' + (lx + 52) + '" y="' + (baseline-46) + '" width="150" height="40" fill="#1c1c1c"/>');
    p.push('<rect x="' + (lx + 52) + '" y="' + (baseline-16) + '" width="150" height="6" fill="#8a2418"/>');
    p.push('<rect x="' + (lx + 168) + '" y="' + (baseline-58) + '" width="22" height="16" fill="#2b2b2b"/>');
    p.push('<rect x="' + (lx + 173) + '" y="' + (baseline-74) + '" width="12" height="18" fill="#161616"/>');
    p.push('<rect x="' + (lx + 198) + '" y="' + (baseline-18) + '" width="14" height="18" fill="#161616"/>');
    p.push(pixelPuff(lx+199, baseline-82, 16, 0, '#d6d6d6'));
    p.push(pixelPuff(lx+188, baseline-96, 20, 1.1, '#c2c2c2'));
    p.push(pixelPuff(lx+172, baseline-110, 24, 2.2, '#a8a8a8'));
    var wheelXs = [lx+62, lx+116, lx+168];
    p.push('<rect x="' + (wheelXs[0]-4) + '" y="' + (baseline-5) + '" width="' + (wheelXs[2]-wheelXs[0]+8) + '" height="5" fill="#7a1b12"/>');
    wheelXs.forEach(function (wx, i) { p.push(pixelWheel(wx, baseline, i === 1 ? 20 : 17, '#a3241a')); });
    p.push('</svg>');
    trainScroll.innerHTML = p.join("");
  }
  function departThenGo(idx) {
    if (trainScroll.classList.contains("yy-depart")) return;
    SFX.trainStart();
    trainScroll.classList.add("yy-depart", "yy-moving");
    trainScroll.style.transform = "translateX(120vw)";
    setTimeout(function () { SFX.trainChug(); }, 400);
    setTimeout(function () {
      SECTIONS[idx].action();
      trainScroll.classList.add("yy-noanim");
      trainScroll.classList.remove("yy-depart");
      trainScroll.style.transform = "translateX(-120vw)";
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        trainScroll.classList.remove("yy-noanim");
        trainScroll.style.transform = "translateX(0)";
      }); });
      setTimeout(function () { trainScroll.classList.remove("yy-moving"); }, 1650);
    }, 1600);
  }

  /* ============================================================
     MONGOLFIERE
     ============================================================ */
  var balloonFlying = false;
  function buildBalloon() {
    var o = "", ink = "#0a0510", cx = 25, cy = 23, rx = 19, ry = 22, y, x, w, st;
    function rect(x, y, w, h, f, cl) { o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (cl ? ' class="' + cl + '"' : '') + '/>'; }
    for (y = -ry; y <= ry; y++) { w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); rect(cx - w - 1, cy + y, w * 2 + 2, 1, ink); }
    for (y = -ry + 1; y <= ry - 1; y++) {
      w = Math.round((rx - 1) * Math.sqrt(1 - (y * y) / (ry * ry)));
      rect(cx - w, cy + y, w * 2, 1, "#4a90e2");
      for (st = -3; st <= 3; st++) { x = Math.round(cx + st * 5.1 - 1.5); if (Math.abs(st * 5.1) < w - 1) rect(x, cy + y, 3, 1, (st % 2) ? "#f5d33a" : "#3a76bd"); }
    }
    rect(cx - 1, cy - ry + 1, 2, ry * 2 - 2, "#111");
    for (y = -15; y <= -2; y++) rect(cx - 11 + Math.round(Math.abs(y + 9) * .2), cy + y, 3, 1, "#7fb4f0");
    for (y = 0; y < 8; y++) { rect(cx - 9 + Math.round(y * .3), cy + 20 + y, 1, 1, "#3a2a1a"); rect(cx + 8 - Math.round(y * .3), cy + 20 + y, 1, 1, "#3a2a1a"); }
    rect(cx, cy + 22, 1, 6, "#3a2a1a");
    rect(cx - 1, 51, 3, 3, "#ffb02e", "yy-flame"); rect(cx, 49, 1, 3, "#fff3a0", "yy-flame");
    var svg = '<svg viewBox="0 0 50 68" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + o;
    svg += '<g class="yy-balloon-hotspot" id="yyBalloonHotspot"><rect class="yy-balloon-basket-rect" x="0" y="0" width="50" height="68" fill="transparent"/>';
    svg += '<rect x="' + (cx - 10) + '" y="55" width="20" height="13" fill="' + ink + '"/><rect x="' + (cx - 9) + '" y="56" width="18" height="11" fill="#f39c2c"/><rect x="' + (cx - 9) + '" y="56" width="18" height="2" fill="#ffc060"/><rect x="' + (cx - 9) + '" y="62" width="18" height="1" fill="#c9761a"/><rect x="' + (cx - 3) + '" y="56" width="1" height="11" fill="#c9761a"/><rect x="' + (cx + 3) + '" y="56" width="1" height="11" fill="#c9761a"/>';
    svg += '</g></svg>';
    balloon.innerHTML = svg;
    var hotspot = root.getElementById("yyBalloonHotspot");
    hotspot.addEventListener("click", function (e) {
      e.stopPropagation();
      if (balloonFlying) return;
      balloonFlying = true;
      try { SFX.page(); } catch (er) {}
      balloonWrap.classList.add("yy-fly");
      setTimeout(function () {
        balloonWrap.classList.remove("yy-fly");
        balloonFlying = false;
        gareDepuisAccueil();
      }, 2400);
    });
  }

  /* ============================================================
     BATIMENT + PORTE DU DRACULA'S CLUB (pixel art)
     ============================================================ */
  function buildClubBuilding() {
    var px = 6, cols = 32, rows = 40;
    var INK = "#0b0710", STONE = "#3d2b52", STONE_D = "#2b1f3d", STONE_L = "#52396c", STONE_DD = "#1c1428",
        SLATE = "#2a1d3a", SLATE_D = "#180f24", WOOD = "#5c3a21", WOOD_D = "#3e2716", GOLD = "#e8b923",
        PINK = "#ff5fd0", PINK_D = "#c91fa0", CYAN = "#4fd8ff", PURPLE = "#8a3ae0", YEL = "#ffe14f", RED = "#b81838";
    var G = [], K = [];
    for (var yy = 0; yy < rows; yy++) { G.push(new Array(cols).fill(null)); K.push(new Array(cols).fill(null)); }
    function P(x, y, c, k) { if (x < 0 || y < 0 || x >= cols || y >= rows) return; G[y][x] = c; K[y][x] = k || null; }
    function RC(x, y, w, h, c, k) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) P(x + i, y + j, c, k); }
    function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0) / 4294967296; }

    /* sol pave */
    for (var y = 36; y < rows; y++) for (var x = 0; x < cols; x++) {
      var joint = (y % 2 === 0) || ((x + (y >> 1) * 2) % 5 === 0);
      P(x, y, joint ? "#15101c" : ((x + y) % 3 === 0 ? "#3a2f48" : "#2a2236"));
    }

    /* murs en pierre */
    for (y = 13; y < 36; y++) for (x = 2; x < 30; x++) {
      var mort = (y % 3 === 2) || ((x + ((y / 3 | 0) % 2) * 3) % 6 === 0);
      var c = mort ? STONE_D : (hash(x * 7 + y * 13) < .12 ? STONE_L : STONE);
      P(x, y, c);
    }
    for (y = 13; y < 36; y++) { P(2, y, INK); P(29, y, INK); }
    RC(2, 35, 28, 1, STONE_DD);
    /* contreforts */
    [3, 27].forEach(function (bx) { for (var yb = 14; yb < 36; yb++) { P(bx, yb, STONE_L); P(bx + 1 - (bx > 20 ? 2 : 0), yb, STONE); } });

    /* toit : pignon */
    for (y = 1; y <= 6; y++) {
      var w = Math.min(14, 1 + (y - 1) * 2);
      for (x = 16 - w; x < 16 + w; x++) {
        P(x, y, ((y + (x >> 1)) % 2) ? SLATE : SLATE_D);
      }
      P(16 - w, y, INK); P(15 + w, y, INK);
    }
    P(15, 0, GOLD); P(16, 0, GOLD); P(14, 1, INK); P(17, 1, INK);
    P(15, 1, PINK, "yy-cb-b1"); P(16, 1, PINK, "yy-cb-b2");
    /* pinacles */
    [3, 28].forEach(function (cx) {
      P(cx, 3, INK); RC(cx - 1, 4, 3, 3, STONE_L); P(cx - 1, 4, INK); P(cx + 1, 4, INK); P(cx - 1, 5, INK); P(cx + 1, 5, INK); P(cx, 2, GOLD);
    });

    /* panneau d'enseigne (le texte neon HTML se pose dessus) */
    RC(2, 7, 28, 6, INK); RC(3, 8, 26, 4, "#14091c");
    for (x = 3; x < 29; x += 2) {
      P(x, 7, PINK, ((x >> 1) % 2) ? "yy-cb-b1" : "yy-cb-b2");
      P(x, 12, PINK, ((x >> 1) % 2) ? "yy-cb-b2" : "yy-cb-b1");
    }

    /* fenetres cintrees, vitraux */
    var HW = [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2];
    var COLS = [PINK, CYAN, PURPLE, YEL];
    function win(cx, top) {
      HW.forEach(function (hw, i) { for (var xx = cx - hw - 1; xx <= cx + hw + 1; xx++) P(xx, top + i, INK); });
      HW.forEach(function (hw, i) {
        for (var xx = cx - hw; xx <= cx + hw; xx++) {
          var lead = (xx === cx) || (i === 4) || (i === 7);
          P(xx, top + i, lead ? INK : COLS[((i >> 1) + (xx - cx + 2)) % 4], lead ? null : ((i + xx) % 2 ? "yy-cb-g1" : "yy-cb-g2"));
        }
      });
      P(cx, top - 1, INK);
      RC(cx - 3, top + 11, 7, 1, STONE_L); RC(cx - 3, top + 12, 7, 1, STONE_DD);
    }
    win(8, 15); win(23, 15);

    /* chauve-souris neon au-dessus de la porte */
    var BAT = ["X.....X", "XX.X.XX", "XXXXXXX", ".X.X.X."];
    BAT.forEach(function (r, j) { for (var i = 0; i < 7; i++) if (r[i] === "X") P(12 + i, 15 + j, PINK, "yy-cb-n"); });

    /* porte ogivale + arche neon */
    var ARCH = [[15, 16], [14, 17], [13, 18], [12, 19], [11, 20]];
    ARCH.forEach(function (r, i) { for (var xx = r[0]; xx <= r[1]; xx++) P(xx, 20 + i, PINK, "yy-cb-n"); });
    for (y = 25; y < 36; y++) { RC(11, y, 10, 1, PINK, "yy-cb-n"); }
    var INNER = [[15, 16], [14, 17], [13, 18], [12, 19]];
    INNER.forEach(function (r, i) { for (var xx = r[0]; xx <= r[1]; xx++) P(xx, 21 + i, (xx + i) % 2 ? WOOD : WOOD_D); });
    for (y = 25; y < 36; y++) for (x = 12; x < 20; x++) P(x, y, (x % 2) ? WOOD : WOOD_D);
    for (y = 21; y < 36; y++) { P(15, y, INK); P(16, y, INK); }
    RC(12, 28, 8, 1, "#1a1a24"); RC(12, 33, 8, 1, "#1a1a24");
    [12, 14, 17, 19].forEach(function (xx) { P(xx, 28, GOLD); P(xx, 33, GOLD); });
    P(14, 30, GOLD); P(14, 31, GOLD); P(17, 30, GOLD); P(17, 31, GOLD);

    /* torches */
    [8, 23].forEach(function (tx) {
      RC(tx, 31, 1, 3, "#6a6a7a"); P(tx - 1, 31, "#6a6a7a"); P(tx + 1, 31, "#6a6a7a");
      P(tx, 30, "#ff8a1e"); P(tx - 1, 29, "#ff8a1e"); P(tx + 1, 29, "#ff8a1e"); P(tx, 29, "#ff8a1e");
      P(tx, 28, "#ff8a1e", "yy-cb-f1"); P(tx, 29, YEL, "yy-cb-f2"); P(tx, 30, YEL);
    });

    /* gargouilles */
    [[3, 13], [28, 13]].forEach(function (g) {
      P(g[0] - 1, g[1], INK); P(g[0], g[1], "#6a6a7a"); P(g[0] + 1, g[1], INK);
      P(g[0], g[1] + 1, INK); P(g[0] - 1, g[1] + 1, "#6a6a7a"); P(g[0] + 1, g[1] + 1, "#6a6a7a");
      P(g[0] - 1, g[1] + 1, RED); P(g[0] + 1, g[1] + 1, RED);
    });

    /* marches + tapis rouge */
    RC(9, 36, 14, 1, STONE_L); RC(8, 37, 16, 1, STONE); RC(7, 38, 18, 2, STONE_L);
    [[36, 13, 6], [37, 12, 8], [38, 11, 10], [39, 10, 12]].forEach(function (r) {
      RC(r[1], r[0], r[2], 1, RED); P(r[1], r[0], GOLD); P(r[1] + r[2] - 1, r[0], GOLD);
    });
    /* poteaux de velours */
    [7, 11, 20, 24].forEach(function (px2) {
      P(px2, 34, GOLD); P(px2, 35, GOLD); P(px2, 36, "#b88a14"); P(px2, 37, "#b88a14"); P(px2 - 1, 38, "#8a6410"); P(px2, 38, "#8a6410"); P(px2 + 1, 38, "#8a6410");
    });
    [[8, 10], [21, 23]].forEach(function (r) { for (var xx = r[0]; xx <= r[1]; xx++) P(xx, 35 + (xx === (r[0] + r[1]) / 2 ? 1 : 0), RED); });

    /* sortie en SVG (rectangles fusionnes) */
    var out = [];
    for (y = 0; y < rows; y++) {
      x = 0;
      while (x < cols) {
        var col = G[y][x], k = K[y][x];
        if (!col) { x++; continue; }
        var x2 = x + 1;
        while (x2 < cols && G[y][x2] === col && K[y][x2] === k) x2++;
        out.push('<rect' + (k ? ' class="' + k + '"' : '') + ' x="' + (x * px) + '" y="' + (y * px) + '" width="' + ((x2 - x) * px) + '" height="' + px + '" fill="' + col + '"/>');
        x = x2;
      }
    }
    clubDoor.innerHTML = '<svg viewBox="0 0 ' + (cols * px) + ' ' + (rows * px) + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + out.join("") + '</svg>';
  }

  /* ============================================================
     LA CUILLERE MAGIQUE + LA QUETE DU CAFE
     ============================================================ */
  var QUEST_TEXT = "Oh ! Une cuillere magique...\nSi tu la ramasses, tu pourras prendre le controle de mon corps !\nJ'ai un service a te demander : va me chercher une tasse de cafe.\nAttention, le chemin jusqu'a la machine est seme d'embuches...";
  var QUEST_WIN_TEXT = "Miam, merci ! Grace a toi j'ai enfin mon cafe. A charge de revanche !";
  var questAccepted = false;
  var questDialogOpen = false;

  function buildSpoon() {
    var px = 4, cells = [
      // manche
      [3,0],[3,1],[3,2],[3,3],[3,4],[3,5],
      // tete de la cuillere (petit ovale pixelise)
      [1,6],[2,6],[3,6],[4,6],[5,6],
      [0,7],[1,7],[2,7],[3,7],[4,7],[5,7],[6,7],
      [0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,8],
      [1,9],[2,9],[3,9],[4,9],[5,9]
    ];
    var GOLD = "#ffe08a", GOLD_D = "#e8b923", GLOW = "#ff9ede";
    var parts = [];
    cells.forEach(function (c, i) {
      var shade = (i % 5 === 0) ? GLOW : ((c[1] + c[0]) % 3 === 0 ? GOLD_D : GOLD);
      parts.push('<rect x="' + (c[0] * px) + '" y="' + (c[1] * px) + '" width="' + px + '" height="' + px + '" fill="' + shade + '"/>');
    });
    var svg = '<svg viewBox="0 0 28 44" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + parts.join("") + '</svg>';
    spoon.innerHTML = svg;
    spoon.style.left = (30 + Math.random() * 40) + "%";
    spoon.style.top = (30 + Math.random() * 35) + "%";
  }

  function openQuestDialog() {
    if (questDialogOpen || questAccepted) return;
    questDialogOpen = true;
    SFX.kaplou();
    questDialog.classList.add("yy-show");
    typeOut(questText, QUEST_TEXT);
  }
  spoon.addEventListener("click", function (e) {
    e.stopPropagation();
    openQuestDialog();
  });
  questDecline.addEventListener("click", function () {
    questDialogOpen = false;
    questDialog.classList.remove("yy-show");
    questText.textContent = "";
  });
  questAccept.addEventListener("click", function () {
    questDialogOpen = false;
    questAccepted = true;
    questDialog.classList.remove("yy-show");
    questText.textContent = "";
    spoon.classList.add("yy-spoon-gone");
    dclub.classList.remove("yy-show");
    startQuestGame();
  });

  /* ---------- Mini-jeu de plateforme : ramener le cafe a KaplouTch ---------- */
  var questRunning = false;
  var qKeys = { left: false, right: false, jump: false };
  var qPlayer, qPlatforms, qCoffee, qCanW, qCanH, qWon;

  function questLayout() {
    qCanW = questCanvas.clientWidth || VW;
    qCanH = questCanvas.clientHeight || VH;
    questCanvas.width = qCanW; questCanvas.height = qCanH;
    var n = 6, stepX = qCanW / (n + 1);
    qPlatforms = [{ x: 0, y: qCanH - 30, w: qCanW, h: 30 }]; // sol
    for (var i = 1; i <= n; i++) {
      var w = 90;
      var h = qCanH - 30 - (i % 2 === 0 ? 90 : 150) - (i * 6);
      qPlatforms.push({ x: i * stepX - w / 2, y: Math.max(70, h), w: w, h: 18 });
    }
    var last = qPlatforms[qPlatforms.length - 1];
    qCoffee = { x: last.x + last.w / 2 - 14, y: last.y - 34, w: 28, h: 34 };
  }

  function resetPlayer() {
    qPlayer = { x: 20, y: qCanH - 30 - 46, w: 40, h: 46, vx: 0, vy: 0, onGround: false };
  }

  function startQuestGame() {
    questLayout();
    resetPlayer();
    qWon = false;
    questRunning = true;
    questPage.classList.add("yy-show");
    questMsg.classList.remove("yy-show");
    requestAnimationFrame(questStep);
  }

  function stopQuestGame(backToClub) {
    questRunning = false;
    questPage.classList.remove("yy-show");
    if (backToClub) dclub.classList.add("yy-show");
  }

  window.addEventListener("keydown", function (e) {
    if (!questRunning) return;
    if (e.key === "ArrowLeft") qKeys.left = true;
    if (e.key === "ArrowRight") qKeys.right = true;
    if (e.key === " " || e.key === "ArrowUp") { qKeys.jump = true; e.preventDefault(); }
  });
  window.addEventListener("keyup", function (e) {
    if (e.key === "ArrowLeft") qKeys.left = false;
    if (e.key === "ArrowRight") qKeys.right = false;
    if (e.key === " " || e.key === "ArrowUp") qKeys.jump = false;
  });
  function padHold(btn, key) {
    btn.addEventListener("touchstart", function (e) { e.preventDefault(); qKeys[key] = true; });
    btn.addEventListener("touchend", function (e) { e.preventDefault(); qKeys[key] = false; });
    btn.addEventListener("mousedown", function () { qKeys[key] = true; });
    btn.addEventListener("mouseup", function () { qKeys[key] = false; });
    btn.addEventListener("mouseleave", function () { qKeys[key] = false; });
  }
  padHold(questLeftBtn, "left");
  padHold(questRightBtn, "right");
  padHold(questJumpBtn, "jump");

  questBack.addEventListener("click", function () { stopQuestGame(true); SFX.back(); });
  questMsgBtn.addEventListener("click", function () { stopQuestGame(true); });

  function questStep() {
    if (!questRunning) return;
    var GRAV = 0.6, SPEED = 3.4, JUMP = -11.5;

    if (qKeys.left) qPlayer.vx = -SPEED;
    else if (qKeys.right) qPlayer.vx = SPEED;
    else qPlayer.vx *= 0.7;

    if (qKeys.jump && qPlayer.onGround) { qPlayer.vy = JUMP; qPlayer.onGround = false; }

    qPlayer.vy += GRAV;
    qPlayer.x += qPlayer.vx;
    qPlayer.y += qPlayer.vy;
    qPlayer.x = Math.max(0, Math.min(qCanW - qPlayer.w, qPlayer.x));

    qPlayer.onGround = false;
    for (var i = 0; i < qPlatforms.length; i++) {
      var p = qPlatforms[i];
      var wasAbove = (qPlayer.y + qPlayer.h - qPlayer.vy) <= p.y;
      if (qPlayer.x + qPlayer.w > p.x && qPlayer.x < p.x + p.w &&
        qPlayer.y + qPlayer.h >= p.y && qPlayer.y + qPlayer.h <= p.y + p.h + 14 && wasAbove) {
        qPlayer.y = p.y - qPlayer.h;
        qPlayer.vy = 0;
        qPlayer.onGround = true;
      }
    }
    if (qPlayer.y > qCanH + 100) resetPlayer(); // tombe : on recommence

    if (!qWon &&
      qPlayer.x < qCoffee.x + qCoffee.w && qPlayer.x + qPlayer.w > qCoffee.x &&
      qPlayer.y < qCoffee.y + qCoffee.h && qPlayer.y + qPlayer.h > qCoffee.y) {
      qWon = true;
      questRunning = false;
      SFX.party();
      questMsgText.textContent = QUEST_WIN_TEXT;
      questMsg.classList.add("yy-show");
    }

    questCtx.clearRect(0, 0, qCanW, qCanH);
    questCtx.fillStyle = "#111";
    qPlatforms.forEach(function (p) { questCtx.fillRect(p.x, p.y, p.w, p.h); });
    // machine a cafe (rectangles pixel)
    questCtx.fillStyle = "#5c3a21";
    questCtx.fillRect(qCoffee.x - 4, qCoffee.y + 10, qCoffee.w + 8, qCoffee.h - 6);
    questCtx.fillStyle = "#fff";
    questCtx.fillRect(qCoffee.x + 4, qCoffee.y + 4, qCoffee.w - 8, 8);
    questCtx.fillStyle = "#3e2716";
    questCtx.fillRect(qCoffee.x + 6, qCoffee.y + 16, qCoffee.w - 12, qCoffee.h - 18);
    // joueur = KaplouTch (image deja utilisee dans la gare)
    var img = root.getElementById("yyQuestKaplouImg");
    if (!img) {
      img = document.createElement("img");
      img.id = "yyQuestKaplouImg";
      img.src = KAPLOU_IMG;
      img.style.display = "none";
      questPage.appendChild(img);
    }
    if (img.complete) questCtx.drawImage(img, qPlayer.x, qPlayer.y, qPlayer.w, qPlayer.h);
    else { questCtx.fillStyle = "#a3241a"; questCtx.fillRect(qPlayer.x, qPlayer.y, qPlayer.w, qPlayer.h); }

    requestAnimationFrame(questStep);
  }

  /* ============================================================
     SCREAMER DESCARTES (1 chance sur 5, au chargement)
     ============================================================ */
  // [PERSO-IMAGE] coller ici le data:image/...;base64,... de Descartes
  var DESCARTES_IMG = "data:image/png;base64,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";

  // prechargement : l'image est deja decodee par le navigateur avant le premier declenchement
  var _descartesPreload = new Image();
  _descartesPreload.src = DESCARTES_IMG;

  var screamActive = false;
  function triggerScream() {
    if (screamActive) return; // empeche un second declenchement de couper le premier en plein milieu
    screamActive = true;
    screamImg.src = DESCARTES_IMG;
    screamEl.classList.add("yy-show");
    SFX.scream();
    setTimeout(function () { screamEl.classList.remove("yy-show"); }, 3000); // reste affiche 3s, le son continue jusqu'a 5s
    setTimeout(function () { screamActive = false; }, 5200);
  }

  /* ============================================================
     MODE CHAOS (1 chance sur 10, au chargement)
     ============================================================ */
  // [PERSO-IMAGE] coller ici les data:image;base64,... du cone et de la barriere de chantier
  var CONE_IMG = "";
  var BARRIER_IMG = "";

  function coneSVG() {
    // pixel-art de secours si CONE_IMG n'est pas rempli
    var ORANGE = "#ff6a1a", ORANGE_D = "#c94f0e", WHITE = "#f4efe3", OUTLINE = "#1c1428";
    var cells = [], px = 4;
    function set(x, y, c) { cells.push({ x: x, y: y, c: c }); }
    for (var y = 0; y < 10; y++) {
      var hw = Math.floor(y * 0.7) + 1;
      for (var x = -hw; x <= hw; x++) set(6 + x, y, (y === 6 || y === 7) ? WHITE : ((x + y) % 2 === 0 ? ORANGE : ORANGE_D));
    }
    for (var bx = -7; bx <= 7; bx++) set(6 + bx, 10, OUTLINE);
    var parts = cells.map(function (c) { return '<rect x="' + (c.x * px) + '" y="' + (c.y * px) + '" width="' + px + '" height="' + px + '" fill="' + c.c + '"/>'; });
    return '<svg viewBox="0 0 56 44" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + parts.join("") + '</svg>';
  }
  function barrierSVG() {
    var ORANGE = "#ff6a1a", WHITE = "#f4efe3", OUTLINE = "#1c1428";
    var parts = [];
    parts.push('<rect x="0" y="6" width="56" height="20" fill="' + WHITE + '" stroke="' + OUTLINE + '" stroke-width="2"/>');
    for (var i = 0; i < 5; i++) {
      parts.push('<rect x="' + (i * 14 - 6) + '" y="4" width="10" height="24" fill="' + ORANGE + '" transform="skewX(-20)"/>');
    }
    parts.push('<rect x="2" y="30" width="6" height="12" fill="' + OUTLINE + '"/>');
    parts.push('<rect x="48" y="30" width="6" height="12" fill="' + OUTLINE + '"/>');
    return '<svg viewBox="0 0 56 44" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + parts.join("") + '</svg>';
  }

  var WARM_COLORS = ["#e8c9a0", "#d98a4f", "#c94f1a", "#f2b84b", "#b3140c"];
  function randShape() {
    var types = ["square", "rect", "triangle"]; // uniquement des formes anguleuses, comme demande
    var type = types[Math.floor(Math.random() * types.length)];
    var color = WARM_COLORS[Math.floor(Math.random() * WARM_COLORS.length)];
    var size = 24 + Math.random() * 70;
    var el = document.createElement("div");
    el.className = "yy-chaos-shape";
    if (type === "square") {
      el.style.width = size + "px"; el.style.height = size + "px"; el.style.background = color;
    } else if (type === "rect") {
      el.style.width = (size * 1.8) + "px"; el.style.height = (size * 0.6) + "px"; el.style.background = color;
    } else {
      el.style.width = "0"; el.style.height = "0";
      el.style.borderLeft = (size / 2) + "px solid transparent";
      el.style.borderRight = (size / 2) + "px solid transparent";
      el.style.borderBottom = size + "px solid " + color;
    }
    el.style.transform = "rotate(" + (Math.random() * 360) + "deg)";
    return el;
  }

  var chaosTimers = [];
  function clearChaosTimers() { chaosTimers.forEach(clearInterval); chaosTimers = []; }

  function populateChaos() {
    chaosLayer.innerHTML = "";
    var w = VW, h = VH;
    // empilement de formes geometriques, volontairement plus dense vers le bas de l'ecran
    var n = mobile ? 26 : 46;
    for (var i = 0; i < n; i++) {
      var yFrac = Math.pow(Math.random(), 0.5); // biaise vers le bas
      var el = randShape();
      el.style.left = (Math.random() * w) + "px";
      el.style.top = (yFrac * h) + "px";
      el.style.zIndex = String(Math.floor(yFrac * 50));
      chaosLayer.appendChild(el);
    }
    // fumee
    for (var s = 0; s < 7; s++) {
      var sm = document.createElement("div");
      sm.className = "yy-chaos-smoke";
      sm.style.left = (Math.random() * w) + "px";
      sm.style.top = (h * (0.3 + Math.random() * 0.6)) + "px";
      sm.style.animationDelay = (Math.random() * 6) + "s";
      chaosLayer.appendChild(sm);
    }
    // cones et barrieres de chantier, plus nombreux en bas
    var nCones = mobile ? 5 : 9;
    for (var c = 0; c < nCones; c++) {
      var yFrac2 = Math.pow(Math.random(), 0.45);
      var isCone = Math.random() < 0.6;
      var holder = document.createElement("div");
      holder.className = isCone ? "yy-chaos-cone" : "yy-chaos-barrier";
      var img = isCone ? CONE_IMG : BARRIER_IMG;
      holder.innerHTML = img ? ('<img src="' + img + '" style="width:100%;height:auto;display:block;">') : (isCone ? coneSVG() : barrierSVG());
      holder.style.left = (Math.random() * w) + "px";
      holder.style.top = (yFrac2 * h) + "px";
      holder.style.zIndex = String(Math.floor(yFrac2 * 50) + 1);
      chaosLayer.appendChild(holder);
    }
  }

  // [PERSO-TEXTE] message(s) affiches chaque minute en mode chaos (remplaces : pas de slogan politique deguise)
  var CHAOS_POPUP_TEXTS = ["Blocus", "ACAB", "Le site est en blocus"];

  function flashChaosPopup() {
    chaosPopup.textContent = CHAOS_POPUP_TEXTS[Math.floor(Math.random() * CHAOS_POPUP_TEXTS.length)];
    chaosPopup.classList.add("yy-show");
    SFX.explosion8();
    setTimeout(function () { chaosPopup.classList.remove("yy-show"); }, 1600);
  }

  function startChaos() {
    chaosEl.classList.add("yy-show");
    populateChaos();
    clearChaosTimers();
    chaosTimers.push(setInterval(SFX.explosion8, 2600));
    chaosTimers.push(setInterval(SFX.whistle, 4100));
    chaosTimers.push(setInterval(flashChaosPopup, 60000)); // toutes les minutes, en mode chaos uniquement
  }
  function stopChaos() {
    chaosEl.classList.remove("yy-show");
    clearChaosTimers();
    chaosPopup.classList.remove("yy-show");
  }

  /* ============================================================
     (Le declenchement aleatoire de Descartes et du mode chaos se fait
     maintenant dans openGare(), a chaque arrivee en gare — voir plus haut)
     ============================================================ */

  /* ============================================================
     MENU DEBUG : sequence 1 5 9 7 5 3 ↑︎ ↓︎ ↑︎ ↓︎
     ============================================================ */
  var DEBUG_CODE = ["1", "5", "9", "7", "5", "3", "ArrowUp", "ArrowDown", "ArrowUp", "ArrowDown"];
  var debugBuffer = [];
  window.addEventListener("keydown", function (e) {
    debugBuffer.push(e.key);
    if (debugBuffer.length > DEBUG_CODE.length) debugBuffer.shift();
    if (debugBuffer.length === DEBUG_CODE.length && debugBuffer.every(function (k, i) { return k === DEBUG_CODE[i]; })) {
      debugEl.classList.add("yy-show");
    }
  });
  debugScream.addEventListener("click", function () { debugEl.classList.remove("yy-show"); triggerScream(); });
  debugChaos.addEventListener("click", function () { debugEl.classList.remove("yy-show"); startChaos(); });
  debugPopup.addEventListener("click", function () { flashChaosPopup(); });
  debugFlyer.addEventListener("click", function () { debugEl.classList.remove("yy-show"); gareArrivalEvent(true); });
  root.getElementById("yyDebugRevo").addEventListener("click", function () { if (window.__yyRevo) window.__yyRevo.force(true); debugEl.classList.remove("yy-show"); });
  root.getElementById("yyDebugRevoOff").addEventListener("click", function () { if (window.__yyRevo) { window.__yyRevo.force(false); if (window.__yyRevo.forceXmas) window.__yyRevo.forceXmas(false); window.__yyRevo.resetVisits(); window.__yyRevo.stopAcid(); } debugEl.classList.remove("yy-show"); });
  root.getElementById("yyDebugSanta").addEventListener("click", function () { if (window.__yyRevo && window.__yyRevo.forceXmas) window.__yyRevo.forceXmas(true); debugEl.classList.remove("yy-show"); });
  root.getElementById("yyDebugSantaSnow").addEventListener("click", function () { debugEl.classList.remove("yy-show"); if (window.__yyRevo && window.__yyRevo.startSnow) window.__yyRevo.startSnow(); });
  root.getElementById("yyDebugAcid").addEventListener("click", function () { debugEl.classList.remove("yy-show"); if (window.__yyRevo) window.__yyRevo.startAcid(); });
  debugStop.addEventListener("click", function () { if (window.__yyRevo) window.__yyRevo.stopAcid(); flyerStopAll(); stopChaos(); screamEl.classList.remove("yy-show"); debugEl.classList.remove("yy-show"); });
  debugClose.addEventListener("click", function () { debugEl.classList.remove("yy-show"); });

  /* ---- Menu debug : ouvrir la page de diagnostic multijoueur ---- */
  var debugDiag = root.getElementById("yyDebugDiag");
  if (debugDiag) debugDiag.addEventListener("click", function () {
    debugEl.classList.remove("yy-show");
    var u;
    try { u = new URL("diagnostic-multijoueur.html", document.baseURI).href; }
    catch (e) { u = "diagnostic-multijoueur.html"; }
    window.location.href = u;
  });

  /* ---- 5 clics sur le « J » du journal des modifications : menu debug ---- */
  (function () {
    var lettre = root.getElementById("yyClogJ"), clics = 0, minuterie = 0;
    if (!lettre) return;
    lettre.style.cursor = "default";
    lettre.addEventListener("click", function (e) {
      e.stopPropagation();
      clearTimeout(minuterie);
      clics++;
      if (clics >= 5) {
        clics = 0;
        var journal = root.getElementById("yyClog");
        if (journal) journal.classList.remove("yy-show");
        debugEl.classList.add("yy-show");
        beep(880, 90, .06);
        return;
      }
      minuterie = setTimeout(function () { clics = 0; }, 2500);
    });
  })();

  /* ============================================================
     INIT
     ============================================================ */
  buildSpoon();
  buildTrainSVG();
  buildBoard();
  buildBalloon();
  buildClubBuilding();
  attachClickSounds();

  trainScroll.addEventListener("click", function (e) {
    var w = e.target.closest(".yy-wagon");
    if (w) departThenGo(parseInt(w.getAttribute("data-idx"), 10));
  });

  // scroll de la gare : Dracula n'apparait qu'en bas + assombrissement
  gare.addEventListener("scroll", updateGareScroll, { passive: true });

  function start() {
    resize();
    if (!ready) { requestAnimationFrame(start); return; }
    var initial = [];
    var n = mobile ? 1400 : 3600;
    for (var i = 0; i < n; i++) initial.push(scatterPoint());
    assignTargets(initial);
    for (i = 0; i < particles.length; i++) { particles[i].settled = true; particles[i].isText = false; }

    showBottomNav();
    updateNightMode();

    step();
    var seen = false;
    try { seen = localStorage.getItem("yyWelcomeSeen") === "1"; } catch (e) {}
    if (seen) { setTimeout(triggerTitle, 700); return; }
    var wel = root.getElementById("yyWelcome");
    wel.classList.add("yy-show");
    root.getElementById("yyWelcomeOk").addEventListener("click", function () {
      wel.classList.remove("yy-show");
      try { localStorage.setItem("yyWelcomeSeen", "1"); } catch (e) {}
      try { SFX.click(); } catch (e) {}
      setTimeout(triggerTitle, 500);
    });
  }


  /* ---- Journal des modifications : sprite du bouton rond (16x16, pixel art) + ouverture ---- */
  (function () {
    var btn = root.getElementById("yyInfoBtn"), clog = root.getElementById("yyClog"), lastFocus = null;
    function sprite(fill) {
      var c = document.createElement("canvas"); c.width = 16; c.height = 16; var x = c.getContext("2d"), i, j, d;
      function P(a, b, col) { x.fillStyle = col; x.fillRect(a, b, 1, 1); }
      for (j = 0; j < 16; j++) for (i = 0; i < 16; i++) {
        d = Math.sqrt((i - 7.5) * (i - 7.5) + (j - 7.5) * (j - 7.5));
        if (d <= 7.9) P(i, j, "#2b1d14");
        if (d <= 6.5) P(i, j, fill);
        if (d <= 6.5 && d > 5 && i + j < 14) P(i, j, "#ffffff");           /* reflet en haut a gauche */
        if (d <= 6.5 && d > 5 && i + j > 16) P(i, j, "#c9b99a");           /* ombre en bas a droite */
      }
      [[7, 3], [8, 3], [7, 4], [8, 4], [7, 6], [8, 6], [7, 7], [8, 7], [7, 8], [8, 8], [7, 9], [8, 9], [7, 10], [8, 10], [6, 6], [6, 11], [7, 11], [8, 11], [9, 11]].forEach(function (p) { P(p[0], p[1], "#2b1d14"); });
      return "url(" + c.toDataURL() + ")";
    }
    btn.style.setProperty("--yy-info-img", sprite("#f4efe3")); btn.style.setProperty("--yy-info-img-h", sprite("#ffd84a"));
    btn.style.backgroundImage = "var(--yy-info-img)";
    function openClog() { lastFocus = btn; clog.classList.add("yy-show"); try { SFX.click(); } catch (e) {} root.getElementById("yyClogX").focus(); }
    function closeClog() { if (!clog.classList.contains("yy-show")) return; clog.classList.remove("yy-show"); try { SFX.back(); } catch (e) {} if (lastFocus) lastFocus.focus(); }
    btn.addEventListener("click", openClog);
    /* 3 clics de suite en moins d'une minute sur ce bouton : fait apparaitre le bouton de sauvegarde (comme la touche P sur PC) */
    var infoClicks = [];
    btn.addEventListener("click", function () {
      var t = Date.now(); infoClicks.push(t); infoClicks = infoClicks.filter(function (x) { return t - x <= 60000; });
      if (infoClicks.length >= 3) { infoClicks = []; try { if (window.__yySauvegarde && window.__yySauvegarde.show) { window.__yySauvegarde.show(); closeClog(); try { SFX.click(); } catch (e) {} } } catch (e) {} }
    });
    root.getElementById("yyClogX").addEventListener("click", closeClog);
    clog.addEventListener("click", function (e) { if (e.target === clog) closeClog(); });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape") closeClog(); });
  })();
  /* ---- Bouton multijoueur : sprite rond rouge avec un pion + pop-up ---- */
  (function () {
    var btn = root.getElementById("yyMpBtn"), mp = root.getElementById("yyMp"), lastFocus = null;
    if (!btn || !mp) return;
    function sprite(fill, light, dark) {
      var c = document.createElement("canvas"); c.width = 16; c.height = 16; var x = c.getContext("2d"), i, j, d;
      function P(a, b, col) { x.fillStyle = col; x.fillRect(a, b, 1, 1); }
      for (j = 0; j < 16; j++) for (i = 0; i < 16; i++) {
        d = Math.sqrt((i - 7.5) * (i - 7.5) + (j - 7.5) * (j - 7.5));
        if (d <= 7.9) P(i, j, "#2b1d14");
        if (d <= 6.5) P(i, j, fill);
        if (d <= 6.5 && d > 5 && i + j < 14) P(i, j, light);
        if (d <= 6.5 && d > 5 && i + j > 16) P(i, j, dark);
      }
      var pawn = [[7,3],[8,3],[6,4],[7,4],[8,4],[9,4],[6,5],[7,5],[8,5],[9,5],[7,6],[8,6],[6,7],[7,7],[8,7],[9,7],[7,8],[8,8],[7,9],[8,9],[6,10],[7,10],[8,10],[9,10],[6,11],[7,11],[8,11],[9,11],[5,12],[6,12],[7,12],[8,12],[9,12],[10,12]];
      pawn.forEach(function (p) { P(p[0] + 1, p[1] + 1, "#5a0d08"); });   /* ombre */
      pawn.forEach(function (p) { P(p[0], p[1], "#ffffff"); });
      return "url(" + c.toDataURL() + ")";
    }
    btn.style.setProperty("--yy-mp-img", sprite("#d42a1e", "#ff8a7a", "#8f1810"));
    btn.style.setProperty("--yy-mp-img-h", sprite("#ff4a3a", "#ffb0a4", "#b8281c"));
    btn.style.backgroundImage = "var(--yy-mp-img)";
    var MP_URL = "multijoueur/index.html";
    function refreshMp() {   /* lit le profil du styliste (memoire du navigateur) : l'affiche et l'ajoute au lien Rejoindre */
      var raw = null, o = null, st = root.getElementById("yyMpStyle"), go = root.getElementById("yyMpGo");
      try { raw = localStorage.getItem("yyMpProfile"); o = raw ? JSON.parse(raw) : null; } catch (e) { raw = null; o = null; }
      var hh = ""; try { if (window.__yyHome && window.__yyHome.compact) hh = "yyh=" + encodeURIComponent(JSON.stringify(window.__yyHome.compact())); } catch (e) { hh = ""; }
      if (go) go.href = (raw && o && typeof o === "object") ? MP_URL + "#yyp=" + encodeURIComponent(raw) + (hh ? "&" + hh : "") : MP_URL + (hh ? "#" + hh : "");
      if (st) st.textContent = (o && typeof o === "object") ? "Ton personnage : " + (o.n ? o.n : "sans pseudo") + " (modifiable chez le styliste)" : "Ton personnage : pas encore de style. Passe voir le styliste !";
    }
    function openMp() { refreshMp(); lastFocus = btn; mp.classList.add("yy-show"); try { SFX.click(); } catch (e) {} root.getElementById("yyMpBack").focus(); }
    function closeMp() { if (!mp.classList.contains("yy-show")) return; mp.classList.remove("yy-show"); try { SFX.back(); } catch (e) {} if (lastFocus) lastFocus.focus(); }
    btn.addEventListener("click", openMp);
    root.getElementById("yyMpX").addEventListener("click", closeMp);
    root.getElementById("yyMpBack").addEventListener("click", closeMp);
    root.getElementById("yyMpGo").addEventListener("click", function () { refreshMp(); try { SFX.click(); } catch (e) {} });
    mp.addEventListener("click", function (e) { if (e.target === mp) closeMp(); });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMp(); });
  })();
  /* ---- Boutique de cookies au sucre du canard (gare) ---- */
  (function () {
    var btn = root.getElementById("yySugBtn"), sg = root.getElementById("yySg");
    if (!btn || !sg) return;
    var lastFocus = null, bought = 0, actx = null, LINE = "Duuuu SuuuUUUuuuCrrre";
    function grid(rows, pal, px, cls) {
      var h = rows.length, w = rows[0].length, o = "", x, y, c;
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) { c = pal[rows[y].charAt(x)]; if (c) o += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>'; }
      return '<svg class="' + (cls || "") + '" width="' + (w * px) + '" height="' + (h * px) + '" viewBox="0 0 ' + w + " " + h + '" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' + o + "</svg>";
    }
    var DUCK = ["....YYYY......", "...YYYYYY.....", "..YYYKYYYY....", "..YYYYYYOOO...", "..YYYYYYOOOO..", "...YYYYYY.....", "....YYYY......", "...YYYYYYYY...", "..YYYYYYYYYY..", ".YYYLYYYYYYYY.", ".YYLLYYYYYYYYY", "..YYYYYYYYYYY.", "...YYYYYYYYY..", "....OO..OO...."];
    var DPAL = { Y: "#ffd84a", O: "#f08a1c", K: "#2b1d14", L: "#ffe98a" };
    var PILE = ["......WW......", "....WWWWWW....", "...WWCWWWWW...", "..WWWWWWWCWW..", "..WCWWWWWWWWS.", ".WWWWWCWWWWWWS", ".WWWWWWWWCWWSS", "WWCWWWWWWWWWSS", "SSSSSSSSSSSSSS"];
    var PPAL = { W: "#fffdf6", S: "#d9d0bb", C: "#4a2a18" };
    btn.querySelector("#yySugDuck").innerHTML = grid(DUCK, DPAL, 4);
    btn.querySelector("#yySugPiles").innerHTML = grid(PILE, PPAL, 3) + grid(PILE, PPAL, 4) + grid(PILE, PPAL, 3);
    root.getElementById("yySgDuck").innerHTML = grid(DUCK, DPAL, 7);
    root.getElementById("yySgPiles").innerHTML = grid(PILE, PPAL, 6) + grid(PILE, PPAL, 8) + grid(PILE, PPAL, 6);
    function quack() {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume();
        [0, .16].forEach(function (dl) {
          var t = actx.currentTime + dl, o = actx.createOscillator(), g = actx.createGain();
          o.type = "sawtooth"; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(260, t + .12);
          g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .13);
          o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .14);
        });
      } catch (e) {}
    }
    var bub = root.getElementById("yySgBub"), duck = root.getElementById("yySgDuck"), cnt = root.getElementById("yySgCount");
    function say() {
      bub.textContent = LINE; bub.classList.remove("yy-pop"); void bub.offsetWidth; bub.classList.add("yy-pop");
      duck.classList.remove("yy-hop"); void duck.offsetWidth; duck.classList.add("yy-hop"); quack();
    }
    function openSg() { lastFocus = btn; sg.classList.add("yy-show"); say(); try { SFX.click(); } catch (e) {} root.getElementById("yySgBack").focus(); }
    function closeSg() { if (!sg.classList.contains("yy-show")) return; sg.classList.remove("yy-show"); try { SFX.back(); } catch (e) {} if (lastFocus) lastFocus.focus(); }
    btn.addEventListener("click", function () { if (window.__yyButcher && window.__yyButcher.active()) window.__yyButcher.open(); else openSg(); });
    root.getElementById("yySgBuy").addEventListener("click", function () { bought++; cnt.textContent = "Cookies achetes : " + bought; say(); });
    root.getElementById("yySgX").addEventListener("click", closeSg);
    root.getElementById("yySgBack").addEventListener("click", closeSg);
    root.getElementById("yySgFactory").addEventListener("click", function () { closeSg(); if (window.__yyGoFactory) window.__yyGoFactory(); else if (window.__openCookie) window.__openCookie(); });
    sg.addEventListener("click", function (e) { if (e.target === sg) closeSg(); });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSg(); });
  })();
  /* ---- Variante : la boutique du canard est parfois une boucherie (jambon de cul) ---- */
  (function () {
    var btn = root.getElementById("yySugBtn"), sg = root.getElementById("yySg");
    if (!btn || !sg) return;
    var CHANCE = .25, mode = "cookie", actx = null, idx = 0, bought = 0;
    function $(id) { return root.getElementById(id); }
    function R(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }
    function grid(rows, pal, px, cls) {
      var h = rows.length, w = rows[0].length, o = "", x, y, c;
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) { c = pal[rows[y].charAt(x)]; if (c) o += R(x, y, 1, 1, c); }
      return '<svg class="' + (cls || "") + '" width="' + (w * px) + '" height="' + (h * px) + '" viewBox="0 0 ' + w + " " + h + '" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' + o + "</svg>";
    }
    var K = "#2b1d14", S1 = "#c8ccd4", S2 = "#8a909c", S3 = "#5a606c", W1 = "#8a5a31", W2 = "#b57a43", PK = "#e98aa0", PD = "#c8566f";
    var BUTCHER = ["....WWWWW.......", "...WWWWWWW......", "...WWWWWWW......", "...WWWWWWW......", "...SSSSSSS......", "...YYYYYYY......", "..YYYYKYYYOOO...", "..YYYYYYYYOOOO..", "...YYYYYYYY.....", "....YYYYYY......", "..YYWWRWWYY.....", "..YYWRRRRWYY....", ".YYYWRWWRWYYY...", "..YYWRRRRWYY....", "...WWRWWRWW.....", "....WRRRRW......", "....OO..OO......", "...OOO..OOO....."];
    var BPAL = { W: "#fffdf6", S: "#b8bcc6", Y: "#ffd84a", O: "#f08a1c", K: K, R: "#c8312a" };
    var HAM = ["....PPPPPP....", "..PPPPPPPPPP..", ".PPPPDPPPPPPP.", "PPPPPPPPPPPPPP", "PPPDPPPPPPDPPP", "PPPPPPPPPPPPPP", ".RPPPPPPPPPPR.", "..RRRRRRRRRR..", "......WW......", ".....WWWW....."];
    var HPAL = { P: PK, D: PD, R: "#a8452f", W: "#fff8e8" };
    var G_GRIND = '<svg viewBox="0 0 30 30" width="100" height="100" shape-rendering="crispEdges" style="overflow:visible">' +
      R(4, 1, 22, 2, K) + R(5, 1, 20, 1, S1) + R(5, 2, 20, 1, S2) + R(5, 3, 20, 1, K) + R(6, 3, 18, 1, S1) + R(6, 4, 18, 1, K) + R(7, 4, 16, 1, S2) + R(7, 5, 16, 1, K) + R(8, 5, 14, 1, S1) + R(8, 6, 14, 1, K) + R(9, 6, 12, 1, S2) +
      R(9, 7, 14, 13, K) + R(10, 8, 12, 11, S1) + R(10, 8, 3, 11, S2) + R(19, 8, 3, 11, S3) + R(11, 9, 1, 1, K) + R(20, 9, 1, 1, K) + R(11, 17, 1, 1, K) + R(20, 17, 1, 1, K) + R(13, 11, 6, 4, S3) + R(14, 12, 4, 2, PK) +
      R(12, 20, 8, 3, K) + R(13, 20, 6, 2, S3) +
      '<g class="yy-bc-str">' + R(13, 23, 1, 4, PK) + R(15, 23, 1, 5, PK) + R(17, 23, 1, 3, PK) + R(19, 23, 1, 4, PK) + '</g>' +
      R(6, 27, 18, 3, K) + R(7, 27, 16, 2, W2) +
      '<g class="yy-bc-crk" style="transform-origin:9px 13px">' + R(2, 12, 8, 2, K) + R(3, 12, 6, 1, W2) + R(1, 8, 3, 9, K) + R(2, 9, 1, 7, W1) + '</g></svg>';
    var G_CHAIR = '<svg viewBox="0 0 30 30" width="96" height="96" shape-rendering="crispEdges" style="overflow:visible"><g class="yy-bc-cha">' +
      R(4, 1, 6, 2, K) + R(5, 3, 4, 15, K) + R(6, 3, 2, 14, W2) + R(5, 17, 19, 4, K) + R(6, 18, 17, 2, W2) + R(6, 21, 3, 8, K) + R(7, 21, 1, 8, W1) + R(20, 21, 3, 8, K) + R(21, 21, 1, 7, W1) + R(9, 25, 11, 2, K) + R(10, 25, 9, 1, W1) +
      R(23, 13, 6, 9, K) + R(24, 14, 4, 7, S2) + R(25, 16, 2, 3, S3) +
      '<g class="yy-bc-crk2" style="transform-origin:26px 18px">' + R(25, 10, 2, 9, K) + R(25, 11, 1, 7, W2) + R(23, 8, 6, 3, K) + R(24, 9, 4, 1, W1) + '</g></g></svg>';
    var G_GUIL = '<svg viewBox="0 0 24 30" width="78" height="98" shape-rendering="crispEdges" style="overflow:visible">' +
      R(3, 2, 3, 26, K) + R(4, 3, 1, 24, W2) + R(18, 2, 3, 26, K) + R(19, 3, 1, 24, W2) + R(2, 1, 20, 3, K) + R(3, 2, 18, 1, W2) + R(1, 26, 22, 3, K) + R(2, 27, 20, 1, W2) +
      R(7, 21, 10, 5, K) + R(8, 22, 8, 3, PK) + R(8, 22, 8, 1, "#f6b6c4") +
      '<g class="yy-bc-bld">' + R(6, 6, 12, 6, K) + R(7, 7, 10, 4, S1) + R(7, 10, 10, 1, S2) + R(8, 12, 8, 1, K) + R(9, 13, 6, 1, S2) + R(10, 14, 4, 1, K) + '</g></svg>';
    var duckHtml = grid(BUTCHER, BPAL, 6, "");

    /* ---- sons ---- */
    function tn(f, d, type, v, to, delay) {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume();
        var t = actx.currentTime + (delay || 0), o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + .02);
      } catch (e) {}
    }
    var SND = {
      talk: function () { for (var i = 0; i < 3; i++) tn(380 + Math.random() * 120, .07, "square", .035, 240, i * .09); },
      grind: function () { for (var i = 0; i < 9; i++) tn(85 + Math.random() * 30, .1, "sawtooth", .05, 55, i * .09); tn(1500, .05, "square", .02, 0, .1); tn(1500, .05, "square", .02, 0, .5); },
      creak: function () { tn(300, .35, "triangle", .04, 540); tn(540, .3, "triangle", .035, 260, .32); },
      thunk: function () { tn(2200, .12, "sawtooth", .03, 700); tn(140, .2, "square", .09, 45, .28); },
      buy: function () { tn(660, .08, "square", .04); tn(990, .1, "square", .04, 0, .07); }
    };

    /* ---- le discours du vendeur ---- */
    var SPEECH = [
      ["Bienvenue !", "Bienvenue chez moi, cher client. Vous tombez bien : on vient de sortir une fournee de jambon de cul."],
      ["Un savoir-faire.", "Le jambon de cul, ce n'est pas n'importe quel jambon. C'est un heritage. Un savoir-faire. Un derriere de caractere."],
      ["Plein air !", "Tout commence dans les prairies d'Articleland, ou nos betes grandissent en plein air, nourries au sucre et a la rosee de la gare."],
      ["Le terroir !", "Le terroir ici est unique : un sol argileux, un vent d'est qui sent le cafe, et la proximite du Nid des Aracnus, qui donne ce petit gout de sueur... noble."],
      ["Trente-six mois.", "Chaque piece est massee a la main, salee au sel de la Marre aux Canards, puis laissee trente-six mois au repos dans la cave de Dracula. On ne brusque pas un cul."],
      ["Le hachoir !", "Notre procede est artisanal : le hachoir a cul, ici a gauche. A manivelle. Zero electricite, zero scrupule."],
      ["Tranche fine !", "Au fond, la mini guillotine tranche le jambon si fin qu'on voit a travers. Un peu comme les promesses du maire."],
      ["Le confort !", "Et la chaise a manivelle ? On la monte, on la descend, on ne pose pas de questions. Le confort aussi, c'est un terroir."],
      ["AOC !", "Appellation Cul de Gertrude, label rouge, label bleu, label « ca va, merci ». Alors, je vous en mets une tranche ?"]
    ];
    var BUYQ = ["Une tranche de jambon de cul ! Encore tiede. C'est le terroir.", "Excellent choix. Ca ne se mange pas, ca se respecte.", "Je vous l'emballe dans du papier journal d'Articleland ?", "Le canard ne rend pas la monnaie. Le boucher non plus.", "Elle est fine, hein ? C'est la guillotine. Elle est jalouse."];
    var OBJQ = {
      grind: ["Le hachoir a cul. Fait main depuis 1887. On tourne, ca hache, on ne regarde pas dedans.", "Un tour de manivelle, et hop : du pate de cul. Fierte de la maison."],
      chair: ["La chaise a manivelle. Elle monte, elle descend. Elle etait la quand je suis arrive.", "Ne vous asseyez pas dessus. Enfin si. Mais ne tournez pas la manivelle tout seul."],
      guil: ["La mini guillotine. Elle tranche le jambon d'un coup sec. Et les cornichons. Surtout les cornichons.", "Tranche fine, tranche nette. Un metier, une passion, un clac."]
    };
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

    /* ---- la fenetre de la boucherie ---- */
    var css = document.createElement("style");
    css.textContent = "\
.yy-bch { background: #fff0ec !important; }\
.yy-bch .yy-sug-awn { background: repeating-linear-gradient(90deg, #c8312a 0 26px, #ffffff 26px 52px); }\
.yy-bch .yy-sug-awn::after { background: radial-gradient(circle at 13px 0, #c8312a 0 12px, transparent 12.5px) 0 0 / 52px 12px repeat-x, radial-gradient(circle at 39px 0, #fff 0 12px, transparent 12.5px) 0 0 / 52px 12px repeat-x; }\
.yy-bch .yy-sug-line { color: #c8312a; }\
.yy-bc-scene { height: 280px; background: linear-gradient(#cfc7b6 0 2px, transparent 2px) 0 0 / 24px 24px, linear-gradient(90deg, #cfc7b6 0 2px, #f4efe3 2px) 0 0 / 24px 24px; }\
.yy-bc-scene .yy-sg-awn { background: repeating-linear-gradient(90deg, #c8312a 0 26px, #ffffff 26px 52px); z-index: 3; }\
.yy-bc-rail { position: absolute; left: 0; right: 0; top: 26px; height: 6px; background: #5a606c; border-bottom: 3px solid #2b1d14; z-index: 1; }\
.yy-bc-hang { position: absolute; top: 32px; line-height: 0; transform-origin: 50% 0; animation: yy-bc-sway 2.4s steps(3, end) infinite alternate; }\
.yy-bc-hang::before { content: ''; display: block; width: 2px; height: 8px; margin: 0 auto; background: #2b1d14; }\
@keyframes yy-bc-sway { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }\
.yy-bc-scene .yy-sg-bub { left: 4%; top: 58px; transform: none; max-width: 58%; font-size: .85rem; z-index: 4; }\
.yy-bc-scene .yy-sg-bub.yy-pop { animation: yy-bc-pop .35s steps(4, end); }\
@keyframes yy-bc-pop { 0% { transform: scale(.7); } 60% { transform: scale(1.1); } }\
.yy-bc-scene .yy-sg-bub::after { left: 36px; }\
.yy-bc-duck { position: absolute; left: 33%; bottom: 82px; line-height: 0; filter: drop-shadow(3px 3px 0 rgba(43,29,20,.45)); animation: yy-sug-bob 1.6s steps(2, end) infinite; z-index: 1; }\
.yy-bc-duck.yy-hop { animation: yy-sg-hop .4s steps(5, end); }\
.yy-bc-counter { right: auto; width: 62%; border-right: 4px solid #2b1d14; justify-content: flex-end; padding-right: 10px; z-index: 2; }\
.yy-bc-counter .yy-sg-piles { gap: 8px; margin-top: -26px; }\
.yy-bc-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 36px; background: #9b6b45; border-top: 4px solid #2b1d14; }\
.yy-bc-shelf { position: absolute; left: 66%; right: 0; bottom: 138px; height: 8px; background: #8a5a31; border: 3px solid #2b1d14; border-right: 0; }\
.yy-bc-obj { position: absolute; display: flex; flex-direction: column; align-items: center; padding: 0; border: 0; background: none; cursor: pointer; line-height: 0; -webkit-tap-highlight-color: transparent; touch-action: pan-x pan-y; font-family: inherit; }\
.yy-bc-obj svg { filter: drop-shadow(2px 2px 0 rgba(43,29,20,.5)); }\
.yy-bc-obj:hover svg { filter: drop-shadow(2px 2px 0 rgba(43,29,20,.5)) brightness(1.12); }\
.yy-bc-obj:focus-visible { outline: 3px dashed #111; outline-offset: 3px; }\
.yy-bc-tag { display: block; margin-top: 3px; padding: 1px 5px; font: 700 10px 'Courier New', monospace; line-height: 1.3; color: #2b1d14; background: #fff; border: 2px solid #2b1d14; white-space: nowrap; }\
.yy-bc-guil { left: 69%; bottom: 150px; z-index: 1; }\
.yy-bc-grind { left: 1%; bottom: 80px; z-index: 3; }\
.yy-bc-chair { left: 67%; bottom: 26px; z-index: 3; }\
.yy-bc-crk.yy-on { animation: yy-bc-rot .9s steps(9, end); }\
.yy-bc-crk2.yy-on { animation: yy-bc-rot .9s steps(9, end); }\
@keyframes yy-bc-rot { to { transform: rotate(720deg); } }\
.yy-bc-str.yy-on { animation: yy-bc-drip .9s steps(6, end); transform-origin: 16px 23px; }\
@keyframes yy-bc-drip { 30% { transform: scaleY(1.5); } 70% { transform: scaleY(.8); } }\
.yy-bc-cha.yy-on { animation: yy-bc-lift 1.1s steps(6, end); }\
@keyframes yy-bc-lift { 35%, 65% { transform: translateY(-9px); } }\
.yy-bc-bld.yy-on { animation: yy-bc-fall .6s steps(6, end); }\
@keyframes yy-bc-fall { 0% { transform: translateY(0); } 40%, 60% { transform: translateY(8px); } 100% { transform: translateY(0); } }\
.yy-bc-line { min-height: 4.6em; margin: 0 0 6px; }\
.yy-bc-line b { color: #a3241a; }\
.yy-bc-box .yy-sg-body { max-height: 46vh; overflow-y: auto; overscroll-behavior: contain; }\
.yy-bc-box .yy-mp-btns { flex-wrap: wrap; }\
.yy-bc-box .yy-mp-btns button { flex: 1 1 130px; }";
    sg.parentNode.appendChild(css);
    var dlg = document.createElement("div");
    dlg.className = "yy-clog"; dlg.id = "yySgB"; dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-labelledby", "yySgBTitle");
    dlg.innerHTML = '<div class="yy-clog-box yy-sg-box yy-bc-box">' +
      '<div class="yy-clog-head"><h2 id="yySgBTitle">Boucherie du canard</h2><button type="button" class="yy-clog-x" id="yySgBX" aria-label="Fermer">✕︎</button></div>' +
      '<div class="yy-sg-scene yy-bc-scene"><div class="yy-sg-awn"></div><div class="yy-bc-rail"></div><div id="yyBcHams"></div>' +
      '<div class="yy-sg-bub" id="yyBcBub"></div>' +
      '<div class="yy-bc-shelf"></div>' +
      '<button type="button" class="yy-bc-obj yy-bc-guil" id="yyBcGuil" aria-label="Mini guillotine">' + G_GUIL + '<span class="yy-bc-tag">Mini guillotine</span></button>' +
      '<div class="yy-bc-duck" id="yyBcDuck"></div>' +
      '<button type="button" class="yy-bc-obj yy-bc-grind" id="yyBcGrind" aria-label="Hachoir a cul">' + G_GRIND + '<span class="yy-bc-tag">Hachoir a cul</span></button>' +
      '<div class="yy-bc-floor"></div>' +
      '<div class="yy-sg-counter yy-bc-counter"><div class="yy-sg-piles" id="yyBcPiles"></div></div>' +
      '<button type="button" class="yy-bc-obj yy-bc-chair" id="yyBcChair" aria-label="Chaise a manivelle">' + G_CHAIR + '<span class="yy-bc-tag">Chaise a manivelle</span></button></div>' +
      '<div class="yy-sg-body"><p class="yy-bc-line" id="yyBcLine"></p><p class="yy-sg-count" id="yyBcCount">Tranches achetees : 0</p>' +
      '<div class="yy-mp-btns"><button type="button" class="yy-mp-back" id="yyBcNext">Ecouter la suite</button><button type="button" class="yy-mp-go" id="yyBcBuy">Acheter une tranche</button><button type="button" class="yy-mp-back" id="yyBcBack">Retour</button></div></div></div>';
    sg.parentNode.insertBefore(dlg, sg.nextSibling);
    $("yyBcDuck").innerHTML = duckHtml;
    $("yyBcPiles").innerHTML = grid(HAM, HPAL, 4, "") + grid(HAM, HPAL, 5, "") + grid(HAM, HPAL, 4, "");
    (function () { var h = ""; [[70, 2], [82, 3], [92, 2]].forEach(function (p, i) { h += '<div class="yy-bc-hang" style="left:' + p[0] + '%;animation-delay:-' + i * .8 + 's">' + grid(HAM, HPAL, p[1], "") + "</div>"; }); $("yyBcHams").innerHTML = h; })();

    var bub = $("yyBcBub"), line = $("yyBcLine"), duck = $("yyBcDuck"), lastFocus = null;
    function bump() { duck.classList.remove("yy-hop"); void duck.offsetWidth; duck.classList.add("yy-hop"); bub.classList.remove("yy-pop"); void bub.offsetWidth; bub.classList.add("yy-pop"); SND.talk(); }
    function setLine(short, txt) { bub.textContent = short; line.innerHTML = ""; var b = document.createElement("b"); b.textContent = "Le boucher : "; line.appendChild(b); line.appendChild(document.createTextNode(txt)); bump(); }
    function speech() {
      var s = SPEECH[idx]; setLine(s[0], s[1]);
      $("yyBcNext").textContent = idx >= SPEECH.length - 1 ? "Reecouter depuis le debut" : "Ecouter la suite (" + (idx + 1) + "/" + SPEECH.length + ")";
    }
    function playOnce(el) { el.classList.remove("yy-on"); void el.getBoundingClientRect(); el.classList.add("yy-on"); }
    function openB() { lastFocus = btn; idx = 0; dlg.classList.add("yy-show"); speech(); try { SFX.click(); } catch (e) {} $("yyBcBack").focus(); }
    function closeB() { if (!dlg.classList.contains("yy-show")) return; dlg.classList.remove("yy-show"); try { SFX.back(); } catch (e) {} if (lastFocus) lastFocus.focus(); }
    $("yyBcNext").addEventListener("click", function () { idx = idx >= SPEECH.length - 1 ? 0 : idx + 1; speech(); });
    $("yyBcBuy").addEventListener("click", function () { bought++; $("yyBcCount").textContent = "Tranches achetees : " + bought; SND.buy(); setLine("Merci !", pick(BUYQ)); });
    $("yyBcGrind").addEventListener("click", function () { playOnce(dlg.querySelector(".yy-bc-crk")); playOnce(dlg.querySelector(".yy-bc-str")); SND.grind(); setLine("Hachez !", pick(OBJQ.grind)); });
    $("yyBcChair").addEventListener("click", function () { playOnce(dlg.querySelector(".yy-bc-crk2")); playOnce(dlg.querySelector(".yy-bc-cha")); SND.creak(); setLine("Creeeak.", pick(OBJQ.chair)); });
    $("yyBcGuil").addEventListener("click", function () { playOnce(dlg.querySelector(".yy-bc-bld")); SND.thunk(); setLine("Clac !", pick(OBJQ.guil)); });
    $("yyBcBack").addEventListener("click", closeB); $("yySgBX").addEventListener("click", closeB);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) closeB(); });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape") closeB(); });

    /* ---- l'enseigne : cookies ou boucherie ---- */
    var awnText = { line: btn.querySelector(".yy-sug-line"), name: btn.querySelector(".yy-sug-name"), note: btn.querySelector(".yy-sug-note") };
    var orig = { line: awnText.line.textContent, name: awnText.name.textContent, note: awnText.note.textContent, label: btn.getAttribute("aria-label"), title: btn.getAttribute("title"), duck: $("yySugDuck").innerHTML, piles: $("yySugPiles").innerHTML };
    function apply() {
      var b = mode === "butcher";
      btn.classList.toggle("yy-bch", b);
      if (b) {
        awnText.line.textContent = "Boucherie · charcuterie fine"; awnText.name.textContent = "Le jambon de cul du canard"; awnText.note.textContent = "« Affine trente-six mois, avec amour »";
        btn.setAttribute("aria-label", "Boucherie du canard : jambon de cul"); btn.setAttribute("title", "Entrer dans la boucherie");
        $("yySugDuck").innerHTML = grid(BUTCHER, BPAL, 4, ""); $("yySugPiles").innerHTML = grid(HAM, HPAL, 3, "") + grid(HAM, HPAL, 4, "") + grid(HAM, HPAL, 3, "");
      } else {
        awnText.line.textContent = orig.line; awnText.name.textContent = orig.name; awnText.note.textContent = orig.note;
        btn.setAttribute("aria-label", orig.label); btn.setAttribute("title", orig.title); $("yySugDuck").innerHTML = orig.duck; $("yySugPiles").innerHTML = orig.piles;
      }
    }
    function roll() { var m = Math.random() < CHANCE ? "butcher" : "cookie"; if (m !== mode) { mode = m; apply(); } }
    window.__yyButcher = { active: function () { return mode === "butcher"; }, open: openB, roll: roll, force: function (on) { mode = on ? "butcher" : "cookie"; apply(); } };
    roll();
  })();
  requestAnimationFrame(function () { requestAnimationFrame(start); });
  setInterval(updateNightMode, 60000);

  // favicon personnalise (KaplouTch), pose dans le <head> reel du document (hors Shadow DOM)
  (function setFavicon() {
    try {
      var link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.type = "image/png";
      link.href = KAPLOU_IMG;
    } catch (e) { /* pas grave si ca echoue, c'est juste cosmetique */ }
  })();

  var resizeTimer = null, lastRW = window.innerWidth, lastRH = window.innerHeight;
  window.addEventListener("resize", function () {
    /* telephone : la barre d'adresse qui apparait/disparait declenche un resize en plein scroll ; on ne reconstruit plus la gare (c'etait ce qui bloquait le defilement) */
    var coarse = window.matchMedia && matchMedia("(pointer: coarse)").matches;
    if (coarse && window.innerWidth === lastRW && Math.abs(window.innerHeight - lastRH) < 200) return;
    lastRW = window.innerWidth; lastRH = window.innerHeight;
    var wasMobile = mobile;
    mobile = window.innerWidth < 640;
    resize();
    if (wasMobile !== mobile) {
      if (gareRunning || ocean.classList.contains("yy-show") || oceanIntro.classList.contains("yy-show") ||
          blank.classList.contains("yy-show") || nid.classList.contains("yy-show")) hideBottomNav();
      else showBottomNav();
    }
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (gareRunning) return;
      if (ocean.classList.contains("yy-show")) return;
      if (nid.classList.contains("yy-show")) return;
      if (currentDisplay === "title") triggerTitle();
      else if (currentDisplay === "subtitle") triggerSubtitle();
      else if (currentDisplay === "cta") triggerCta();
    }, 150);
  });
  /* le canard de la gare dit « Coin ! » quand on clique dessus (simple bruitage, pas de musique) */
  (function () {
    var duck = root.querySelector(".yy-duck"), coin = root.querySelector(".yy-coin"), tm = 0;
    if (!duck || !coin) return;
    duck.addEventListener("click", function (e) {
      e.stopPropagation();
      beep(640, 70, .05, "sawtooth", 380); setTimeout(function () { beep(560, 90, .045, "sawtooth", 320); }, 95);
      coin.classList.add("on"); clearTimeout(tm); tm = setTimeout(function () { coin.classList.remove("on"); }, 900);
    });
  })();

  /* ============================================================
     SAISONS de la gare : citrouille (1 oct →︎ 14 nov), sapin de Noel decorable (15 nov →︎ 15 jan),
     plante a arroser avec fleurs (le reste de l'annee). Menu debug : forcer une periode.
     ============================================================ */
  (function () {
    var override = null;
    function realSeason() {
      var d = new Date(), v = (d.getMonth() + 1) * 100 + d.getDate();
      if (v >= 1001 && v <= 1114) return "halloween";
      if (v >= 1115 || v <= 115) return "xmas";
      return "plant";
    }
    function season() { return override || realSeason(); }
    window.__yySeason = season;

    var toastEl = null, toastTm = 0;
    function toast(msg) {
      if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "yy-toast"; root.appendChild(toastEl); }
      toastEl.textContent = msg; toastEl.classList.add("yy-show");
      clearTimeout(toastTm); toastTm = setTimeout(function () { toastEl.classList.remove("yy-show"); }, 2600);
    }
    function jingle(notes, gap, dur, vol) { notes.forEach(function (f, i) { setTimeout(function () { beep(f, dur, vol, "square"); }, i * gap); }); }
    function rect(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }
    function lsGet(k, d) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch (e) { return d; } }
    function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
    function clone(o) { return JSON.parse(JSON.stringify(o)); }

    /* ---------- Fenetre de decoration generique ---------- */
    function decorModal(cfg) {
      var modal = document.createElement("div"); modal.className = "yy-carve";
      var pal = cfg.colors.map(function (c, i) { return '<button type="button" class="yy-sw" data-c="' + i + '" style="background:' + c + '" aria-label="' + cfg.names[i] + '" title="' + cfg.names[i] + '"></button>'; }).join("") +
        '<button type="button" class="yy-sw yy-sw-erase" data-c="-1" aria-label="Gomme" title="Gomme">✕</button>';
      modal.innerHTML = '<div class="yy-carve-box" role="dialog" aria-label="' + cfg.title + '"><h3 style="color:' + cfg.accent + '">' + cfg.title + '</h3><p>' + cfg.hint + '</p>' +
        '<div class="yy-pal">' + pal + '</div><div class="yy-carve-stage yy-dstage"></div>' +
        '<div class="yy-carve-row yy-extra"></div>' +
        '<div class="yy-carve-row"><button type="button" class="yy-carve-btn" data-a="cancel">Annuler</button><button type="button" class="yy-carve-btn ok" data-a="ok">Valider</button></div></div>';
      root.appendChild(modal);
      var stage = modal.querySelector(".yy-dstage"), extra = modal.querySelector(".yy-extra");
      var work = null, tool = 0, painting = false, mode = "paint", last = null;
      cfg.extras.forEach(function (x) { var b = document.createElement("button"); b.type = "button"; b.className = "yy-carve-btn " + (x.cls || ""); b.setAttribute("data-x", x.id); b.textContent = x.label; extra.appendChild(b); });
      function redraw() { stage.innerHTML = cfg.render(work, true); var el = stage.querySelector("svg"); if (cfg.refreshExtra) cfg.refreshExtra(work, extra); return el; }
      function mark() { [].forEach.call(modal.querySelectorAll(".yy-sw"), function (b) { b.classList.toggle("yy-sel", +b.getAttribute("data-c") === tool); }); }
      function open() { work = clone(cfg.get()); tool = 0; mark(); redraw(); modal.classList.add("yy-show"); beep(520, 70, .05, "square", 700); }
      function close() { modal.classList.remove("yy-show"); painting = false; }
      modal.addEventListener("click", function (e) {
        e.stopPropagation();
        var sw = e.target.closest ? e.target.closest(".yy-sw") : null;
        if (sw) { tool = +sw.getAttribute("data-c"); mark(); beep(440 + (tool + 1) * 60, 40, .04); return; }
        var x = e.target.closest ? e.target.closest("button[data-x]") : null;
        if (x) { cfg.extras.forEach(function (d) { if (d.id === x.getAttribute("data-x")) d.fn(work, stage, toast); }); redraw(); return; }
        var b = e.target.closest ? e.target.closest("button[data-a]") : null; if (!b) return;
        if (b.getAttribute("data-a") === "cancel") { close(); beep(330, 90, .05, "square", 220); }
        else { cfg.set(clone(work)); var ok = lsSet(cfg.key, work); cfg.onChange(); close(); jingle([523, 659, 784, 1047], 80, 90, .06); toast(ok ? cfg.saved : cfg.saved + " (memoire du navigateur indisponible)"); }
      });
      modal.addEventListener("keydown", function (e) { e.stopPropagation(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("yy-show")) close(); });
      function cellAt(cx, cy) {
        var el = stage.querySelector("svg"); if (!el) return -1;
        var r = el.getBoundingClientRect(), x = Math.floor((cx - r.left) / r.width * cfg.W), y = Math.floor((cy - r.top) / r.height * cfg.H);
        return (x < 0 || y < 0 || x >= cfg.W || y >= cfg.H) ? -1 : y * cfg.W + x;
      }
      function paint(i) {
        if (i < 0 || !cfg.paintable(i, work)) return;
        var cur = work.cells[i];
        if (mode === "paint" && tool >= 0 && cur !== tool) { work.cells[i] = tool; redraw(); beep(300 + tool * 60, 35, .035, "square"); }
        else if (mode === "erase" && cur !== undefined) { delete work.cells[i]; redraw(); beep(180, 35, .03, "square"); }
      }
      stage.addEventListener("pointerdown", function (e) {
        e.preventDefault(); var i = cellAt(e.clientX, e.clientY);
        mode = (tool < 0 || (i >= 0 && work.cells[i] === tool)) ? "erase" : "paint";
        painting = true; last = { x: e.clientX, y: e.clientY };
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
        paint(i);
      });
      stage.addEventListener("pointermove", function (e) {
        if (!painting) return;
        var dx = e.clientX - last.x, dy = e.clientY - last.y, n = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / 6)), k;
        for (k = 1; k <= n; k++) paint(cellAt(last.x + dx * k / n, last.y + dy * k / n));
        last = { x: e.clientX, y: e.clientY };
      });
      stage.addEventListener("pointerup", function () { painting = false; });
      stage.addEventListener("pointercancel", function () { painting = false; });
      return { open: open };
    }

    /* ---------- Sapin de Noel ---------- */
    var TW = 15, TH = 19, TKEY = "yy_xmas_tree_v1";
    var TCOL = ["#e63946", "#ffd84a", "#4da3ff", "#ffffff", "#ff7ac8", "#b57bff"], TNAME = ["Rouge", "Or", "Bleu", "Blanc", "Rose", "Violet"];
    var HALF = [0, 0, 1, 2, 2, 3, 3, 2, 3, 4, 4, 3, 4, 5, 6, 6];
    function fol(x, y) { return y >= 2 && y <= 15 && Math.abs(x - 7) <= HALF[y]; }
    var tIn = {};
    (function () { for (var y = 2; y <= 15; y++) for (var x = 0; x < TW; x++) if (fol(x, y) && fol(x - 1, y) && fol(x + 1, y) && fol(x, y - 1) && fol(x, y + 1)) tIn[y * TW + x] = 1; })();
    var tree = lsGet(TKEY, { cells: {} }); if (!tree.cells) tree = { cells: {} };
    function treeSVG(d, grid) {
      var o = "", x, y, i;
      o += rect(7, 0, 1, 2, "#ffd84a") + rect(6, 1, 3, 1, "#ffd84a") + rect(7, 0, 1, 1, "#fff3a0");
      for (y = 2; y <= 15; y++) for (x = 0; x < TW; x++) {
        if (!fol(x, y)) continue; i = y * TW + x;
        if (!tIn[i]) { o += rect(x, y, 1, 1, "#14391b"); continue; }
        o += rect(x, y, 1, 1, d.cells[i] !== undefined ? TCOL[d.cells[i]] : ((x + y) % 3 === 0 ? "#277a31" : "#2f8a3a"));
      }
      for (y = 16; y <= 18; y++) o += rect(6, y, 3, 1, "#4a2e18") + rect(7, y, 1, 1, "#6b4423");
      if (grid) for (i in tIn) o += '<rect x="' + (i % TW) + '" y="' + Math.floor(i / TW) + '" width="1" height="1" fill="none" stroke="rgba(255,255,255,.14)" stroke-width=".05"/>';
      return '<svg viewBox="0 0 ' + TW + ' ' + TH + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + o + '</svg>';
    }

    /* ---------- Plante ---------- */
    var PW2 = 16, PH2 = 20, PLKEY = "yy_plant_v1";
    var FCOL = ["#e63946", "#ff7ac8", "#ffd84a", "#b57bff", "#4da3ff", "#ffffff", "#ff9a1f"], FNAME = ["Rouge", "Rose", "Jaune", "Violet", "Bleu", "Blanc", "Orange"];
    var RX = [1.8, 3.2, 4.8, 6.2], RY = [1.6, 3, 4.4, 5.6], CY = [12.6, 11.4, 10.2, 9.0];
    function leaf(x, y, s) { var dx = (x + .5 - 8) / RX[s], dy = (y + .5 - CY[s]) / RY[s]; return y <= 14 && dx * dx + dy * dy <= 1; }
    var plant = lsGet(PLKEY, { cells: {}, w: 0 }); if (!plant.cells) plant = { cells: {}, w: 0 };
    function stageOf(d) { return Math.max(0, Math.min(3, d.w | 0)); }
    function plantSVG(d, grid) {
      var s = stageOf(d), o = "", x, y, i, top = 15;
      for (y = 0; y <= 14; y++) for (x = 0; x < PW2; x++) if (leaf(x, y, s)) top = Math.min(top, y);
      for (y = top; y <= 14; y++) o += rect(7, y, 2, 1, "#2a6a2a");
      for (y = 0; y <= 14; y++) for (x = 0; x < PW2; x++) {
        if (!leaf(x, y, s)) continue; i = y * PW2 + x;
        if (d.cells[i] !== undefined) { o += rect(x, y, 1, 1, FCOL[d.cells[i]]) + rect(x + .33, y + .33, .34, .34, d.cells[i] === 2 ? "#c4560f" : "#ffd84a"); }
        else o += rect(x, y, 1, 1, (x + y) % 2 ? "#3fae4a" : "#2f8a3a");
      }
      o += rect(4, 15, 8, 1, "#4a2e18") + rect(3, 16, 10, 1, "#8a3d1c") + rect(3, 16, 10, .3, "#d9774a") + rect(4, 17, 8, 3, "#b5532a") + rect(5, 19, 6, 1, "#8a3d1c") + rect(4, 17, 1, 2, "#d9774a");
      if (grid) for (y = 0; y <= 14; y++) for (x = 0; x < PW2; x++) if (leaf(x, y, s)) o += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="none" stroke="rgba(43,29,20,.18)" stroke-width=".05"/>';
      return '<svg viewBox="0 0 ' + PW2 + ' ' + PH2 + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + o + '</svg>';
    }

    /* ---------- Boutons sur la ligne jaune ---------- */
    var zone = root.getElementById("yyBoardZone"), pumpBtn = root.getElementById("yyPump");
    function mk(cls, label) {
      var b = document.createElement("button"); b.type = "button"; b.className = "yy-pump " + cls; b.setAttribute("aria-label", label); b.title = label;
      if (zone) zone.insertBefore(b, pumpBtn ? pumpBtn.nextSibling : zone.firstChild); return b;
    }
    var treeBtn = mk("yy-treebtn", "Sapin de Noel a decorer"), plantBtn = mk("yy-plantbtn", "Plante a arroser et fleurir");
    function jukeSVG() {
      var D = "#2b1d14", R = "#d8382c", Y = "#ffd84a";
      return '<svg viewBox="0 0 14 20" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + rect(4, 0, 6, 1, D) + rect(2, 1, 10, 1, D) + rect(1, 2, 12, 16, D) + rect(3, 1, 8, 1, R) + rect(2, 2, 10, 15, R) + rect(3, 2, 8, 1, "#ff7a6b") +
        rect(2, 3, 1, 13, Y) + rect(11, 3, 1, 13, Y) + rect(3, 4, 8, 6, D) + rect(4, 5, 6, 4, "#ffe9a8") + rect(5, 6, 4, 2, "#7a4a2a") + rect(6, 6, 2, 2, D) +
        rect(3, 11, 8, 4, D) + rect(4, 12, 6, 2, "#7ad0ff") + rect(4, 15, 2, 1, Y) + rect(7, 15, 2, 1, "#52d16a") + rect(10, 15, 1, 1, "#ff5a5a") + rect(2, 18, 3, 1, D) + rect(9, 18, 3, 1, D) + '</svg>';
    }
    var jukeBtn = mk("yy-jukebtn", "Jukebox : jouer une playlist YouTube"); jukeBtn.innerHTML = jukeSVG();
    jukeBtn.addEventListener("click", function () { if (window.YYJukebox) { YYJukebox.open(); } else toast("Jukebox indisponible."); });
    if (window.YYJukebox) YYJukebox.onState = function (on) { jukeBtn.classList.toggle("yy-lit", !!on); };
    function renderBtns() {
      treeBtn.innerHTML = treeSVG(tree, false); treeBtn.classList.toggle("yy-lit", Object.keys(tree.cells).length > 0);
      plantBtn.innerHTML = plantSVG(plant, false);
    }
    function applySeason() {
      var s = season();
      if (pumpBtn) pumpBtn.style.display = s === "halloween" ? "" : "none";
      treeBtn.style.display = s === "xmas" ? "" : "none";
      plantBtn.style.display = s === "plant" ? "" : "none";
      var info = root.getElementById("yySeasonInfo");
      if (info) info.textContent = "Periode affichee : " + ({ halloween: "Halloween (1 oct →︎ 14 nov)", xmas: "Noel (15 nov →︎ 15 jan)", plant: "Plante (reste de l'annee)" })[s] + (override ? " — forcee" : " — date reelle");
      var dbg = root.getElementById("yyDebug");
      if (dbg) [].forEach.call(dbg.querySelectorAll("[data-season]"), function (b) { var v = b.getAttribute("data-season"); b.style.background = ((v === "auto" && !override) || v === override) ? "#ffe9a8" : ""; });
    }
    renderBtns(); applySeason(); setInterval(applySeason, 60000);

    var treeModal = decorModal({
      title: "Decore ton sapin", accent: "#2f8a3a", hint: "Choisis une couleur, puis clique ou glisse sur le sapin pour accrocher des boules. Reclique pour les enlever.",
      colors: TCOL, names: TNAME, W: TW, H: TH, key: TKEY, saved: "Sapin enregistre !",
      get: function () { return tree; }, set: function (d) { tree = d; }, onChange: renderBtns,
      render: treeSVG, paintable: function (i) { return !!tIn[i]; },
      extras: [
        { id: "rand", label: "Au hasard", fn: function (w) { w.cells = {}; for (var i in tIn) if (Math.random() < .22) w.cells[i] = Math.floor(Math.random() * TCOL.length); jingle([392, 523, 659], 70, 70, .05); } },
        { id: "reset", label: "Tout enlever", cls: "warn", fn: function (w) { w.cells = {}; beep(400, 140, .06, "square", 160); } }
      ]
    });
    var plantModal = decorModal({
      title: "Ta plante", accent: "#2f8a3a", hint: "Arrose-la pour la faire pousser (3 arrosages), puis choisis une couleur et clique sur les feuilles pour y faire eclore des fleurs.",
      colors: FCOL, names: FNAME, W: PW2, H: PH2, key: PLKEY, saved: "Plante enregistree !",
      get: function () { return plant; }, set: function (d) { plant = d; }, onChange: renderBtns,
      render: plantSVG, paintable: function (i, w) { var s = stageOf(w); return leaf(i % PW2, Math.floor(i / PW2), s); },
      refreshExtra: function (w, extra) { var b = extra.querySelector('[data-x="water"]'); if (b) b.textContent = "💧 Arroser (" + Math.min(3, w.w | 0) + "/3)"; },
      extras: [
        { id: "water", label: "💧 Arroser", cls: "yy-water", fn: function (w, stage, say) {
          for (var k = 0; k < 6; k++) { var d = document.createElement("i"); d.className = "yy-drop"; d.style.left = (30 + Math.random() * 40) + "%"; d.style.animationDelay = (k * 70) + "ms"; stage.appendChild(d); (function (e) { setTimeout(function () { e.remove(); }, 1100); })(d); }
          if ((w.w | 0) >= 3) { say("Elle a assez bu, elle est au maximum !"); beep(200, 120, .05, "square", 150); return; }
          w.w = (w.w | 0) + 1; jingle([660, 880, 990], 90, 80, .05); say(w.w >= 3 ? "Elle a atteint sa taille maximale !" : "Elle pousse un peu…");
        } },
        { id: "reset", label: "Tout enlever", cls: "warn", fn: function (w) { w.cells = {}; beep(400, 140, .06, "square", 160); } }
      ]
    });
    treeBtn.addEventListener("click", function (e) { e.stopPropagation(); treeModal.open(); });
    plantBtn.addEventListener("click", function (e) { e.stopPropagation(); plantModal.open(); });

    /* ---------- Menu debug : forcer une periode ---------- */
    var dbg = root.getElementById("yyDebug");
    if (dbg) dbg.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-season]") : null; if (!b) return;
      var v = b.getAttribute("data-season"); override = v === "auto" ? null : v; applySeason(); beep(600, 70, .05);
    });

    /* ---------- Menu debug : forcer la meteo et la nuit ---------- */
    var dbgM = root.getElementById("yyDebug");
    if (dbgM) dbgM.addEventListener("click", function (e) {
      var bm = e.target.closest ? e.target.closest("[data-meteo]") : null;
      var bn = e.target.closest ? e.target.closest("[data-nuit]") : null;
      if (!bm && !bn) return;
      if (!window.YYMeteo) return;
      if (bm) window.YYMeteo.force(bm.getAttribute("data-meteo"));
      if (bn) window.YYMeteo.forceNuit(bn.getAttribute("data-nuit"));
      beep(600, 70, .05); paintMeteo();
    });
    function paintMeteo() {
      var m = window.YYMeteo; if (!m) return;
      var st = m.state(), bx2 = root.getElementById("yyDebug");
      if (bx2) [].forEach.call(bx2.querySelectorAll("[data-meteo]"), function (b) { b.style.background = b.getAttribute("data-meteo") === st.force ? "#ffe9a8" : ""; });
      if (bx2) [].forEach.call(bx2.querySelectorAll("[data-nuit]"), function (b) { b.style.background = b.getAttribute("data-nuit") === st.forceNuit ? "#ffe9a8" : ""; });
      var inf = root.getElementById("yyMeteoInfo");
      if (inf) {
        var pl = m.place ? m.place() : null;
        var vu = pl ? (st.tempete ? "tempete" : st.brouillard ? "brouillard" : "ciel clair") : "rien (lieu couvert)";
        inf.textContent = "Meteo : " + (st.tempete ? "tempete" : st.brouillard ? "brouillard" : "ciel clair") + (st.force !== "auto" ? " (forcee)" : " (du jour)") + " — " + (st.nuit ? "nuit" : "jour") + (st.forceNuit !== "auto" ? " (forcee)" : " (selon l'heure)") + " — " + st.heure + " h" + " — ou : " + (pl || "interieur") + " (on voit : " + vu + ")";
      }
    }
    paintMeteo(); setInterval(paintMeteo, 30000);
  })();

  /* ============================================================
     HALLOWEEN : citrouille a tailler (sauvegardee dans le navigateur)
     + trainee arc-en-ciel apres un clic sur la meduse-canard volante
     ============================================================ */
  (function () {
    var toastEl = null, toastTm = 0;
    function toast(msg) {
      if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "yy-toast"; root.appendChild(toastEl); }
      toastEl.textContent = msg; toastEl.classList.add("yy-show");
      clearTimeout(toastTm); toastTm = setTimeout(function () { toastEl.classList.remove("yy-show"); }, 2600);
    }
    function jingle(notes, gap, dur, vol, type) {
      notes.forEach(function (f, i) { setTimeout(function () { beep(f, dur, vol, type || "square"); }, i * gap); });
    }

    /* ---------- Citrouille ---------- */
    var PW = 17, PH = 16, PKEY = "yy_pumpkin_carving_v1";
    var OUT = "#2b1d14", BASE = "#f58a1f", RIB = "#d96a10", HI = "#ffb347", GLOW = "#ffe14a";
    var bodyCell = {}, carvable = {};
    function inBody(x, y) {
      if (x < 0 || x >= PW || y < 3 || y > 15) return false;
      var dx = (x + .5 - PW / 2) / 8.4, dy = (y + .5 - 9.5) / 6.5;
      return dx * dx + dy * dy <= 1;
    }
    (function () {
      var x, y;
      for (y = 0; y < PH; y++) for (x = 0; x < PW; x++) if (inBody(x, y)) bodyCell[y * PW + x] = 1;
      for (y = 0; y < PH; y++) for (x = 0; x < PW; x++) {
        if (!bodyCell[y * PW + x]) continue;
        if (inBody(x - 1, y) && inBody(x + 1, y) && inBody(x, y - 1) && inBody(x, y + 1)) carvable[y * PW + x] = 1;
      }
    })();

    function rect(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }
    function pumpkinSVG(carved, grid) {
      var out = "", x, y, i, c;
      out += rect(7, 0, 4, 3, OUT) + rect(8, 0, 2, 3, "#6b4423") + rect(11, 1, 3, 1, "#2f8a3a") + rect(12, 2, 2, 1, "#2f8a3a");
      for (y = 0; y < PH; y++) for (x = 0; x < PW; x++) {
        i = y * PW + x;
        if (!bodyCell[i]) continue;
        if (!carvable[i]) { out += rect(x, y, 1, 1, OUT); continue; }
        if (carved[i]) { out += rect(x, y, 1, 1, GLOW); continue; }
        c = (x === 4 || x === 8 || x === 12) ? RIB : (x === 3 && y >= 6 && y <= 9 ? HI : BASE);
        out += rect(x, y, 1, 1, c);
      }
      if (grid) for (i in carvable) {
        out += '<rect x="' + (i % PW) + '" y="' + Math.floor(i / PW) + '" width="1" height="1" fill="none" stroke="rgba(43,29,20,.22)" stroke-width=".05"/>';
      }
      return '<svg viewBox="0 0 ' + PW + ' ' + PH + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + out + '</svg>';
    }

    function loadCarved() {
      var o = {};
      try {
        var raw = localStorage.getItem(PKEY);
        if (raw) JSON.parse(raw).forEach(function (i) { if (carvable[i]) o[i] = 1; });
      } catch (e) {}
      return o;
    }
    function saveCarved(o) {
      try {
        var keys = Object.keys(o);
        if (keys.length) localStorage.setItem(PKEY, JSON.stringify(keys.map(Number)));
        else localStorage.removeItem(PKEY);
        return true;
      } catch (e) { return false; }
    }
    function copy(o) { var n = {}; for (var k in o) n[k] = 1; return n; }

    var pumpBtn = root.getElementById("yyPump");
    var carved = loadCarved(), work = {};
    function renderBoardPumpkin() {
      if (!pumpBtn) return;
      pumpBtn.innerHTML = pumpkinSVG(carved, false);
      pumpBtn.classList.toggle("yy-lit", Object.keys(carved).length > 0);
    }
    renderBoardPumpkin();

    var modal = document.createElement("div");
    modal.className = "yy-carve";
    modal.innerHTML =
      '<div class="yy-carve-box" role="dialog" aria-label="Tailler la citrouille">' +
        '<h3>Taille ta citrouille</h3>' +
        '<p>Clique ou glisse sur la citrouille pour la creuser. Reclique sur un trou pour le reboucher.</p>' +
        '<div class="yy-carve-stage"></div>' +
        '<div class="yy-carve-row">' +
          '<button type="button" class="yy-carve-btn" data-a="face">Visage classique</button>' +
          '<button type="button" class="yy-carve-btn warn" data-a="reset">Remettre a neuf</button>' +
        '</div>' +
        '<div class="yy-carve-row">' +
          '<button type="button" class="yy-carve-btn" data-a="cancel">Annuler</button>' +
          '<button type="button" class="yy-carve-btn ok" data-a="ok">Valider</button>' +
        '</div>' +
      '</div>';
    root.appendChild(modal);
    var stage = modal.querySelector(".yy-carve-stage");

    function redraw() { stage.innerHTML = pumpkinSVG(work, true); }
    function openCarve() { work = copy(carved); redraw(); modal.classList.add("yy-show"); beep(520, 70, .05, "square", 700); }
    function closeCarve() { modal.classList.remove("yy-show"); painting = false; }

    var FACE = [[5,5],[4,6],[5,6],[6,6],[3,7],[4,7],[5,7],[6,7],[7,7],[11,5],[10,6],[11,6],[12,6],[9,7],[10,7],[11,7],[12,7],[13,7],
                [8,9],[7,10],[8,10],[9,10],
                [4,12],[5,12],[6,12],[7,12],[8,12],[9,12],[10,12],[11,12],[12,12],[5,13],[6,13],[8,13],[10,13],[11,13]];

    modal.addEventListener("click", function (e) {
      e.stopPropagation();
      var b = e.target.closest ? e.target.closest("button[data-a]") : null;
      if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "face") {
        work = {}; FACE.forEach(function (p) { var i = p[1] * PW + p[0]; if (carvable[i]) work[i] = 1; });
        redraw(); jingle([392, 330, 262], 70, 70, .05);
      } else if (a === "reset") {
        work = {}; redraw(); beep(400, 140, .06, "square", 160);
      } else if (a === "cancel") {
        closeCarve(); beep(330, 90, .05, "square", 220);
      } else if (a === "ok") {
        carved = copy(work);
        var saved = saveCarved(carved);
        renderBoardPumpkin(); closeCarve();
        jingle([523, 659, 784, 1047], 80, 90, .06);
        toast(saved ? (Object.keys(carved).length ? "Citrouille enregistree !" : "Citrouille remise a neuf !") : "Citrouille taillee (memoire du navigateur indisponible)");
      }
    });
    modal.addEventListener("keydown", function (e) { e.stopPropagation(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("yy-show")) closeCarve(); });

    var painting = false, mode = "carve", last = null;
    function cellAt(cx, cy) {
      var el = stage.querySelector("svg"); if (!el) return -1;
      var r = el.getBoundingClientRect();
      var x = Math.floor((cx - r.left) / r.width * PW), y = Math.floor((cy - r.top) / r.height * PH);
      if (x < 0 || y < 0 || x >= PW || y >= PH) return -1;
      return y * PW + x;
    }
    function paint(i) {
      if (i < 0 || !carvable[i]) return;
      var has = !!work[i];
      if (mode === "carve" && !has) { work[i] = 1; redraw(); beep(260 + Math.random() * 120, 35, .035, "square"); }
      else if (mode === "fill" && has) { delete work[i]; redraw(); beep(180, 35, .03, "square"); }
    }
    stage.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      var i = cellAt(e.clientX, e.clientY);
      mode = (i >= 0 && work[i]) ? "fill" : "carve";
      painting = true; last = { x: e.clientX, y: e.clientY };
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      paint(i);
    });
    stage.addEventListener("pointermove", function (e) {
      if (!painting) return;
      var dx = e.clientX - last.x, dy = e.clientY - last.y, n = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / 6)), k;
      for (k = 1; k <= n; k++) paint(cellAt(last.x + dx * k / n, last.y + dy * k / n));
      last = { x: e.clientX, y: e.clientY };
    });
    function stopPaint() { painting = false; }
    stage.addEventListener("pointerup", stopPaint);
    stage.addEventListener("pointercancel", stopPaint);

    if (pumpBtn) pumpBtn.addEventListener("click", function (e) { e.stopPropagation(); openCarve(); });

    /* ---------- Trainee arc-en-ciel (jusqu'a l'actualisation de la page) ---------- */
    var rbActive = false, cv = null, cx = null, pts = [], raf = 0, W = 0, H = 0;
    var COLORS = ["#ff3b3b", "#ff9a1f", "#ffe53b", "#3bd34f", "#2f8cff", "#8a4dff"], LIFE = 700, BAND = 4.5;
    function rbSize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function rbAdd(e) {
      if (!rbActive) return;
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (!raf) raf = requestAnimationFrame(rbDraw);
    }
    function rbDraw() {
      raf = 0;
      var now = performance.now(), i, c;
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      cx.clearRect(0, 0, W, H);
      if (pts.length < 2) { if (pts.length) raf = requestAnimationFrame(rbDraw); return; }
      cx.lineCap = "round"; cx.lineJoin = "round";
      for (i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy);
        if (len < .5) continue;
        var nx = -dy / len, ny = dx / len, k = Math.max(0, 1 - (now - b.t) / LIFE), bw = BAND * k;
        if (bw < .3) continue;
        for (c = 0; c < 6; c++) {
          var off = (c - 2.5) * bw;
          cx.strokeStyle = COLORS[c]; cx.lineWidth = bw + .8;
          cx.beginPath(); cx.moveTo(a.x + nx * off, a.y + ny * off); cx.lineTo(b.x + nx * off, b.y + ny * off); cx.stroke();
        }
      }
      raf = requestAnimationFrame(rbDraw);
    }
    function activateRainbow(e) {
      if (rbActive) return false;
      rbActive = true;
      cv = document.createElement("canvas");
      cv.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:2147483647;";
      document.body.appendChild(cv); cx = cv.getContext("2d"); rbSize();
      window.addEventListener("resize", rbSize);
      window.addEventListener("pointermove", rbAdd, { capture: true, passive: true });
      window.addEventListener("pointerdown", rbAdd, { capture: true, passive: true });
      rbAdd(e);
      return true;
    }
    root.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest || !t.closest(".yy-flyer")) return;
      e.stopPropagation(); e.preventDefault();
      if (activateRainbow(e)) { jingle([523, 659, 784, 1047, 1319], 70, 100, .06); toast("Trainee arc-en-ciel activee jusqu'a l'actualisation !"); }
      else beep(900, 60, .04, "square", 1300);
    }, true);
  })();

  /* ============================================================
     CHAUVES-SOURIS A LA PLACE DES PAPILLONS (periode d'Halloween)
     + ASSEMBLEE MONDIALE DES YOLEYOLE sur la gare (avant / pendant / apres)
     ============================================================ */
  (function () {
    var A = window.__YYASM; if (!A) return;

    /* images partagees avec l'ile des YoleYole */
    A.imgs.kaplou = KAPLOU_IMG; A.imgs.dracula = DRACULA_IMG; A.imgs.sage = SAGE_IMG;
    A.imgs.dave = window.__YY_IMG_DAVE || ""; A.imgs.dove = window.__YY_IMG_DOVE || "";
    A.yoleSVG = FLYER_SVG;
    var siteDuck = root.querySelector(".yy-duck-f svg");
    A.duckSVG = siteDuck ? siteDuck.outerHTML : "";

    /* ---------- canards : ceux du site + 2 canards en plus (jaune a echarpe, blanc a casquette) ---------- */
    var DUCK_ROWS = [
      "......DDD......", ".....DHHHD.....", ".....DHEHHDOO..", ".....DHHHHDDD..", "......DHHD.....",
      "....DDDBBDD....", "..DDBBBBBBBD...", ".DBBBBBBBBBBD..", "DBBBWWBBBBBBBD.", "DBBBWWWBBBBBBD.",
      ".DBBBBBBBBBBD..", "..DDBBBBBBBD...", "....DDOODOOD...", ".....OO.OO....."
    ];
    function myDuck(pal, extra) {
      var o = "", y, x, c;
      for (y = 0; y < DUCK_ROWS.length; y++) for (x = 0; x < 15; x++) {
        c = DUCK_ROWS[y].charAt(x); if (c === ".") continue;
        o += '<rect x="' + x + '" y="' + (y + 2) + '" width="1" height="1" fill="' + pal[c] + '"/>';
      }
      return '<svg viewBox="0 0 15 16" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' + o + (extra || "") + '</svg>';
    }
    var DUCK_SCARF = '<rect x="5" y="4" width="5" height="1" fill="#e63946"/><rect x="5" y="5" width="2" height="1" fill="#e63946"/><rect x="5" y="6" width="1" height="1" fill="#b3202c"/>';
    var DUCK_CAP = '<rect x="6" y="0" width="4" height="1" fill="#2d6bd6"/><rect x="5" y="1" width="6" height="1" fill="#2d6bd6"/><rect x="10" y="1" width="3" height="1" fill="#1d4a9c"/>';
    A.myDucks = [
      myDuck({ D: "#2b1d14", H: "#ffd84a", B: "#ffe27a", W: "#f0b82a", O: "#f58a1f", E: "#111" }, DUCK_SCARF),
      myDuck({ D: "#2b1d14", H: "#ffffff", B: "#f4f4f8", W: "#d6d6e4", O: "#f58a1f", E: "#111" }, DUCK_CAP)
    ];

    /* ---------- CSS ---------- */
    var st = document.createElement("style");
    st.textContent =
      ".yy-wrap.yy-asm-during .yy-duck, .yy-wrap.yy-asm-away #yyRoomSage { display: none !important; }" +
      ".yy-is-bat svg { animation: yy-batflap .24s steps(1, end) infinite !important; }" +
      "@keyframes yy-batflap { 0% { transform: scaleY(1); } 50% { transform: scaleY(.5) translateY(18%); } 100% { transform: scaleY(1); } }" +
      ".yy-asm-crowd { position: relative; z-index: 3; width: min(94%, 780px); margin: 14px auto 6px; text-align: center; font-family: 'Courier New', Courier, monospace; }" +
      ".yy-asm-banner { display: inline-block; max-width: 100%; background: #fffbe8; color: #2b1d14; border: 3px solid #111; box-shadow: 4px 4px 0 #111;" +
      "  padding: 8px 12px; font-size: clamp(11px, 3.1vw, 14px); line-height: 1.35; }" +
      ".yy-asm-banner b { color: #a3241a; }" +
      ".yy-asm-row { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 8px 10px; margin-top: 14px; }" +
      ".yy-asm-ch { width: clamp(50px, 14vw, 84px); display: flex; flex-direction: column; align-items: center; animation: yy-asm-bob 1.1s steps(2, end) infinite; }" +
      ".yy-asm-ch:nth-child(even) { animation-delay: -.5s; }" +
      ".yy-asm-ch img, .yy-asm-ch svg { width: 100%; height: clamp(50px, 14vw, 84px); object-fit: contain; display: block; image-rendering: pixelated; }" +
      ".yy-asm-ch span { margin-top: 3px; padding: 1px 5px; background: #111; color: #fff; font-size: 10px; letter-spacing: .5px; white-space: nowrap; }" +
      "@keyframes yy-asm-bob { 0% { transform: translateY(0); } 50% { transform: translateY(-4px); } 100% { transform: translateY(0); } }";
    root.appendChild(st);

    /* ---------- chauves-souris ---------- */
    var BAT_SVG = '<svg viewBox="0 0 11 5" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><path fill="currentColor" d="M0 0h2v1h1v1h1v1h3V2h1V1h1V0h2v2h-1v1h-2v1H8v1H3V4H2V3H1V2H0z"/><rect x="3" y="0" width="1" height="1" fill="currentColor"/><rect x="7" y="0" width="1" height="1" fill="currentColor"/><rect x="4" y="2" width="1" height="1" fill="#ff5fd0"/><rect x="6" y="2" width="1" height="1" fill="#ff5fd0"/></svg>';
    var BAT_COL = ["#2a1a3a", "#3b1f55", "#1d1430", "#4a2a6a", "#2f1b45"];
    var bflies = [].slice.call(root.querySelectorAll(".yy-bfly")), orig = bflies.map(function (b) { return { html: b.innerHTML, col: b.style.color, w: b.style.width }; });
    var batsOn = false;
    function setBats(on) {
      if (on === batsOn) return; batsOn = on;
      bflies.forEach(function (el, i) {
        if (on) { el.innerHTML = BAT_SVG; el.style.color = BAT_COL[i % BAT_COL.length]; el.style.width = "40px"; el.classList.add("yy-is-bat"); }
        else { el.innerHTML = orig[i].html; el.style.color = orig[i].col; el.style.width = orig[i].w; el.classList.remove("yy-is-bat"); }
      });
    }
    function checkBats() { setBats(typeof window.__yySeason === "function" && window.__yySeason() === "halloween"); }
    checkBats(); setInterval(checkBats, 600);

    /* ---------- pancartes + foule a la gare ---------- */
    var wrap = root.getElementById("yyWrap"), boardZone = root.getElementById("yyBoardZone");
    var clubWrap = root.querySelector(".yy-club-wrap");
    var sgnDuck = A.makeSign("", { css: "left:50%;top:-7px;transform:translate(-50%,-100%);" });
    var sgnKap = A.makeSign("", { css: "left:6%;bottom:30px;" });
    var sgnDra = A.makeSign("", { css: "left:50%;bottom:26px;transform:translateX(-50%);" });
    var sgnSage = A.makeSign("", { css: "left:50%;bottom:24%;transform:translateX(-50%);" });
    if (boardZone) boardZone.appendChild(sgnDuck);
    if (gareTitleSlot) gareTitleSlot.appendChild(sgnKap);
    if (clubWrap) clubWrap.appendChild(sgnDra);
    if (sageRoom) sageRoom.appendChild(sgnSage);
    var signs = [[sgnDuck, "ducks"], [sgnKap, "kaplou"], [sgnDra, "dracula"], [sgnSage, "sage"]];

    var crowd = document.createElement("div"); crowd.className = "yy-asm-crowd"; crowd.style.display = "none";
    var frame = root.querySelector(".yy-board-frame");
    if (boardZone && frame) boardZone.insertBefore(crowd, frame);

    function chHTML(inner, name) { return '<div class="yy-asm-ch">' + inner + '<span>' + name + '</span></div>'; }
    function buildCrowd(p) {
      var html = '<div class="yy-asm-banner">';
      if (p.state === "storm") html += "🌧️ <b>Assemblee mondiale des YoleYole annulee</b><br>La tempete ferme le port, personne ne part pour l'ile : tout le monde s'est refugie a la taverne d'Articleland.";
      else if (p.state === "during") html += "🏛️ <b>Assemblee mondiale des YoleYole en cours</b><br>Tous les personnages sont sur l'ile, dans le temple. Rendez-vous a l'ile des YoleYole !";
      else if (p.state === "before") html += "⏳ L'assemblee mondiale des YoleYole commence a <b>" + A.hlabel(p.hour) + "</b>.<br>Tout le monde attend a la gare avant de partir pour l'ile.";
      else html += "🚪 L'assemblee mondiale des YoleYole vient de se terminer.<br>Tout le monde est revenu a la gare.";
      html += "</div>";
      if (p.state !== "during" && p.state !== "storm") {
        html += '<div class="yy-asm-row">' +
          chHTML('<img alt="KaplouTch" src="' + A.imgs.kaplou + '">', "KaplouTch") +
          chHTML('<img alt="Dracula" src="' + A.imgs.dracula + '">', "Dracula") +
          chHTML('<img alt="Dave" src="' + A.imgs.dave + '">', "Dave") +
          chHTML('<img alt="Dove" src="' + A.imgs.dove + '">', "Dove") +
          chHTML('<img alt="Armalde" src="' + A.imgs.sage + '">', "Armalde") +
          chHTML(A.duckSVG, "canard") + chHTML(A.duckSVG, "canard") +
          chHTML(A.myDucks[0], "canard") + chHTML(A.myDucks[1], "canard") + '</div>';
      }
      crowd.innerHTML = html;
    }

    var lastKey = "";
    function apply(p) {
      var s = p.state, key = s + ":" + p.hour;
      wrap.classList.toggle("yy-asm-during", s === "during");
      wrap.classList.toggle("yy-asm-away", s !== "none");
      signs.forEach(function (x) { x[0].style.display = s === "none" ? "none" : ""; if (s !== "none") x[0]._set(A.signText(x[1], p)); });
      /* avant / apres : les personnages sont deja dans la foule, donc pas de pancarte sur la gare elle-meme */
      if (s !== "during") { sgnDuck.style.display = "none"; sgnKap.style.display = "none"; sgnDra.style.display = "none"; }
      if (s === "none") { crowd.style.display = "none"; crowd.innerHTML = ""; if (lastKey && lastKey.indexOf("none") !== 0) draculaSpawned = false; }
      else { crowd.style.display = ""; if (key !== lastKey) buildCrowd(p); removeKaplou(); removeDracula(); }
      lastKey = key;
    }
    A.onChange(apply); apply(A.phase());

    /* ---------- menu debug : tester avant / pendant / apres ---------- */
    var dbgBox = root.querySelector(".yy-debug-box"), dbgClose = root.getElementById("yyDebugClose");
    if (dbgBox && dbgClose) {
      var h3 = document.createElement("h3"); h3.style.marginTop = "16px"; h3.textContent = "Assemblee mondiale (test)";
      dbgBox.insertBefore(h3, dbgClose);
      [["before", "⏳ Avant (10 min avant l'assemblee)"], ["during", "🏛️ Pendant (assemblee en cours)"], ["after", "🚪 Apres (10 min apres)"], ["auto", "🕒 Heure reelle (automatique)"]].forEach(function (d) {
        var b = document.createElement("button"); b.setAttribute("data-asm", d[0]); b.textContent = d[1]; dbgBox.insertBefore(b, dbgClose);
      });
      var info = document.createElement("div"); info.style.cssText = "font-size:12px;color:#555;margin-bottom:6px"; dbgBox.insertBefore(info, dbgClose);
      function paint() {
        var f = A.forcedState(), p = A.phase();
        info.textContent = "Etat affiche : " + ({ none: "aucune assemblee", before: "avant", during: "pendant", after: "apres", storm: "annulee (tempete)" })[p.state] + (f ? " (force pour le test)" : " (heure reelle)") + " · assemblees a " + A.HOURS.map(A.hlabel).join(", ");
        [].forEach.call(dbgBox.querySelectorAll("[data-asm]"), function (b) { var v = b.getAttribute("data-asm"); b.style.background = ((v === "auto" && !f) || v === f) ? "#ffe9a8" : ""; });
      }
      dbgBox.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("[data-asm]") : null; if (!b) return;
        A.force(b.getAttribute("data-asm")); paint();
      });
      A.onChange(paint); paint();
    }
  })();

  window.__yyOpenGare = openGare;
})();
