(function () {
  "use strict";
  if (window.__openMarche) return;

  /* ============================================================
     FEUILLE DE STYLE (pixel art, shadow DOM)
     ============================================================ */
  var CSS = [
":host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}",
"#mk{position:fixed;inset:0;height:100dvh;z-index:2147483647;overflow-y:auto;overflow-x:hidden;background:#1d1540;font-family:'Courier New',Courier,monospace;color:#2b1d14;-webkit-tap-highlight-color:transparent;line-height:normal;overscroll-behavior:contain;--n:0}",
"canvas{display:block;image-rendering:pixelated;image-rendering:crisp-edges}",
".fx{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none}",
"#skyc{z-index:0}#fogc{z-index:3}#spk{z-index:4}",
"#world{position:relative;z-index:2;width:100%;overflow:hidden}",
"#mid{position:absolute;left:0;top:0;width:100%;pointer-events:none}",
".o{position:absolute;width:var(--w);height:var(--h);margin-left:calc(var(--w) / -2)}",
".s{background-repeat:no-repeat;background-size:100% 100%;image-rendering:pixelated}",
".a2{background-size:200% 100%}.a3{background-size:300% 100%}",
"@keyframes f2{0%{background-position:0 0}50%{background-position:100% 0}}",
"@keyframes f3{0%{background-position:0 0}25%{background-position:50% 0}50%{background-position:100% 0}75%{background-position:50% 0}}",
"@keyframes pl{50%{filter:brightness(1.45)}}@keyframes hv{50%{translate:0 calc(var(--p)*-2)}}@keyframes rot{to{transform:rotate(360deg)}}",
/* titre : dalle de pierre gravee */
".slab{position:absolute;left:50%;translate:-50% 0;top:62px;width:min(94vw,860px);padding:calc(var(--p)*3) calc(var(--p)*5);border:calc(var(--p)*1) solid #1f1536;box-shadow:0 0 0 calc(var(--p)*1) #f6cf56,0 calc(var(--p)*3) 0 calc(var(--p)*1) #1f1536,0 0 40px rgba(130,220,255,.55);background-size:calc(var(--p)*24) calc(var(--p)*12);text-align:center;pointer-events:none}",
".tt{margin:0;font-size:clamp(1.15rem,5vw,3rem);letter-spacing:.07em;text-transform:uppercase;color:#ffd84a;text-shadow:3px 0 #1f1536,-3px 0 #1f1536,0 3px #1f1536,0 -3px #1f1536,3px 3px #1f1536,-3px -3px #1f1536,3px -3px #1f1536,-3px 3px #1f1536,6px 6px 0 #a3241a}",
".sb{margin:6px 0 0;font:italic 700 clamp(.78rem,2.4vw,1rem) Georgia,serif;color:#2b1d14;letter-spacing:.05em}",
".hint{position:absolute;left:0;right:0;text-align:center;color:#fff;font-weight:bold;letter-spacing:.2em;font-size:13px;text-shadow:2px 2px 0 #1f1536;animation:hb 1.4s ease-in-out infinite;transition:opacity .4s;pointer-events:none;z-index:9}",
"@keyframes hb{50%{translate:0 10px}}",
/* portail */
".gate{position:absolute;z-index:4;cursor:pointer;translate:-50% 0;filter:drop-shadow(0 0 14px #8be9ff)}.gate:hover{filter:drop-shadow(0 0 24px #fff) brightness(1.12)}.gate canvas{width:100%;height:100%}",
/* boutiques */
".st{position:absolute;z-index:3;cursor:pointer;transition:opacity .7s,transform .7s}",
".st.rv{opacity:0;transform:translateY(40px)}.st.rv.on{opacity:1;transform:none}.st:hover{filter:brightness(1.1)}",
".dr{position:absolute;pointer-events:none;background:radial-gradient(ellipse at 50% 100%,#fff6b0,hsl(var(--hu),90%,62%) 45%,hsl(var(--hu),70%,22%));animation:pl 2.4s ease-in-out infinite;clip-path:polygon(0 18%,12% 6%,30% 0,70% 0,88% 6%,100% 18%,100% 100%,0 100%)}",
".sg{position:absolute;left:50%;translate:-50% 0;z-index:2;background:#efdcbc;border:3px solid #3a2615;padding:3px 8px;font-size:11px;font-weight:bold;text-align:center;white-space:nowrap;box-shadow:3px 3px 0 #1f1536,inset 0 -3px 0 #d3bb92;color:#2b1d14}",
".sg small{display:block;font-weight:normal;font-size:9px;letter-spacing:.08em;text-transform:uppercase}",
/* cubes 3D */
".cw{position:absolute;z-index:6;width:var(--s);height:var(--s);perspective:560px;cursor:pointer;animation:fl var(--d) ease-in-out infinite;filter:drop-shadow(0 0 10px hsla(var(--hu),100%,70%,.9))}",
"@keyframes fl{50%{translate:0 -18px}}",
".cb{position:absolute;inset:0;transform-style:preserve-3d;animation:sp var(--t) linear infinite}.cb.fast{animation-duration:.8s}",
"@keyframes sp{from{transform:rotateX(-24deg) rotateY(0)}to{transform:rotateX(-24deg) rotateY(360deg)}}",
".f{position:absolute;inset:0;background-size:100% 100%;image-rendering:pixelated}",
".f1{transform:translateZ(calc(var(--s)/2))}.f2{transform:rotateY(180deg) translateZ(calc(var(--s)/2))}.f3{transform:rotateY(90deg) translateZ(calc(var(--s)/2))}.f4{transform:rotateY(-90deg) translateZ(calc(var(--s)/2))}.f5{transform:rotateX(90deg) translateZ(calc(var(--s)/2))}.f6{transform:rotateX(-90deg) translateZ(calc(var(--s)/2))}",
/* decors interactifs */
".x{z-index:4;cursor:pointer;animation:pl 3.4s ease-in-out infinite;animation-delay:var(--dl,0s)}.x:hover{filter:brightness(1.35)}.x.ping{animation:pg .6s ease-out}@keyframes pg{30%{filter:brightness(2.2) drop-shadow(0 0 10px #fff);transform:scale(1.08)}}",
".pal{z-index:4;cursor:pointer;transform-origin:50% 100%;animation:f3 3s steps(1) infinite;animation-delay:var(--dl,0s)}.pal.sh{animation-duration:.4s}",
".lm{z-index:4;cursor:pointer;animation:f2 .5s steps(1) infinite;animation-delay:var(--dl,0s)}",
".lm::after{content:'';position:absolute;left:50%;top:6%;width:calc(var(--p)*16);height:calc(var(--p)*16);translate:-50% -35%;border-radius:50%;background:radial-gradient(rgba(255,230,140,.7),transparent 70%);opacity:calc(.12 + var(--n)*.9);pointer-events:none;animation:pl 1s steps(2) infinite}",
".gg2{z-index:4;cursor:pointer;transform-origin:50% 8%}.gg2.ring{animation:gs 1.8s ease-out}@keyframes gs{8%{transform:rotate(-5deg)}20%{transform:rotate(4deg)}35%{transform:rotate(-3deg)}55%{transform:rotate(2deg)}75%{transform:rotate(-1deg)}}",
".fo{z-index:4;cursor:pointer}.jt{position:absolute;bottom:56%;width:calc(var(--p)*2);height:calc(var(--p)*14);background:repeating-linear-gradient(0deg,#fff 0 var(--p),#9be8ff var(--p) calc(var(--p)*2));transform-origin:50% 100%;animation:jt 1s steps(4) infinite;opacity:.95}.fo.big .jt{animation-duration:.2s}",
"@keyframes jt{50%{transform:scaleY(.62)}}",
".dp{position:absolute;bottom:60%;width:var(--p);height:var(--p);background:#d8f6ff;animation:dpa var(--d) linear infinite;animation-delay:var(--dl)}",
"@keyframes dpa{0%{translate:0 0;animation-timing-function:cubic-bezier(.2,.7,.4,1)}50%{translate:calc(var(--dx)/2) calc(var(--p)*-13);animation-timing-function:cubic-bezier(.6,0,.8,.3)}100%{translate:var(--dx) 0}}",
".wf{position:absolute;z-index:1;width:calc(var(--p)*5);opacity:.88;background:repeating-linear-gradient(180deg,#f2feff 0 var(--p),#a4e6fb var(--p) calc(var(--p)*3),#62c0ec calc(var(--p)*3) calc(var(--p)*5));background-size:100% calc(var(--p)*5);animation:fall .45s steps(5) infinite;-webkit-mask:linear-gradient(#000 78%,transparent);mask:linear-gradient(#000 78%,transparent);box-shadow:inset var(--p) 0 0 rgba(255,255,255,.5),inset calc(var(--p)*-1) 0 0 rgba(40,110,190,.45)}",
"@keyframes fall{to{background-position:0 calc(var(--p)*5)}}",
".wp{position:absolute;left:0;top:0;z-index:7;width:calc(var(--p)*7);height:calc(var(--p)*7);cursor:pointer;image-rendering:pixelated;background-size:100% 100%;filter:drop-shadow(0 0 8px #7ff3ff)}.wp::after{content:'';position:absolute;inset:-14px}",
".coco{position:absolute;z-index:8;width:calc(var(--p)*3);height:calc(var(--p)*3);margin-left:calc(var(--p)*-1.5);background:#6b4423;border:calc(var(--p)*.7) solid #1f1536;box-shadow:inset calc(var(--p)*.7) calc(var(--p)*.7) 0 #a5703a;animation:cf .95s cubic-bezier(.5,0,.9,.6) forwards;pointer-events:none}",
"@keyframes cf{0%{translate:0 0}72%{translate:0 var(--fall)}82%{translate:calc(var(--p)*2) calc(var(--fall) - var(--p)*5)}92%{translate:calc(var(--p)*3) var(--fall);opacity:1}100%{translate:calc(var(--p)*3) var(--fall);opacity:0}}",
/* personnages */
".dk{position:absolute;left:0;z-index:5;width:var(--w);height:var(--h);cursor:pointer}",
".dk::after{content:'';position:absolute;left:14%;right:14%;bottom:calc(var(--p)*-1);height:var(--p);background:rgba(25,12,50,.38)}",
".fl{position:absolute;inset:0}.sp{width:100%;height:100%;transform-origin:50% 100%}",
".dk.walk .sp{animation:f2 .42s steps(1) infinite}.dk.wave .sp{animation:f2 .85s steps(1) infinite}",
".dk.hop .sp{animation:hp .5s ease-out}@keyframes hp{40%{transform:translateY(-26px) rotate(-8deg)}}",
".dk.gl .sp{filter:none}.dk.big{z-index:6}",
".bub{position:absolute;left:50%;bottom:100%;translate:-50% -4px;z-index:9;width:max-content;max-width:190px;text-align:center;background:#fff;border:3px solid #1f1536;padding:2px 8px;font:bold 12px 'Courier New',monospace;color:#2b1d14;box-shadow:3px 3px 0 rgba(0,0,0,.28);opacity:0;pointer-events:none;transition:opacity .2s}.bub.on{opacity:1}",
".bn{position:absolute;left:50%;translate:-50% 0;z-index:7;background:#efdcbc;border:3px solid #3a2615;padding:8px 18px;font-weight:bold;text-align:center;box-shadow:3px 3px 0 #1f1536;white-space:nowrap}.bn small{display:block;font-weight:normal;font-size:11px}",
".endw{position:absolute;left:0;right:0;text-align:center;z-index:9}",
/* interface */
".pbtn{font-family:Georgia,'Times New Roman',serif;font-size:14px;letter-spacing:.05em;color:#2b1d14;background:#f4efe3;border:3px solid #2b1d14;padding:10px 18px;min-height:44px;cursor:pointer;box-shadow:3px 3px 0 #2b1d14}.pbtn:hover{background:#fffaf0}.pbtn:active{transform:translate(3px,3px);box-shadow:1px 1px 0 #2b1d14}",
"#back{position:fixed;top:calc(12px + env(safe-area-inset-top));left:calc(12px + env(safe-area-inset-left));z-index:30}",
"#up{position:fixed;right:24px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:24}",
"#mus{position:fixed;top:calc(12px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));z-index:30;width:44px;height:44px;border-radius:50%;border:3px solid #2b1d14;background:#f4efe3;font-size:20px;cursor:pointer;box-shadow:3px 3px 0 #2b1d14}#mus.off{background:#d9d0c0}",
"#gg{position:fixed;right:8px;top:50%;translate:0 -50%;width:8px;height:140px;border:2px solid #1f1536;background:rgba(255,255,255,.25);z-index:20}#gf{display:block;width:100%;height:0;background:#ffd84a}",
"#tt{position:fixed;top:calc(64px + env(safe-area-inset-top));left:50%;translate:-50% 0;z-index:30;max-width:90vw;text-align:center;background:#fff;border:3px solid #1f1536;box-shadow:4px 4px 0 rgba(0,0,0,.3);padding:6px 12px;font:bold 13px 'Courier New',monospace;opacity:0;pointer-events:none;transition:opacity .25s}#tt.on{opacity:1}",
"#dg{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));translate:-50% 0;width:min(580px,94vw);z-index:25;background:#f7f3ea;border:4px solid #2b1d14;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #2b1d14;padding:12px 18px;font-family:'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif}",
"#dn{font:700 14px Georgia,serif;letter-spacing:.12em;color:#a3241a;text-transform:uppercase;margin-bottom:5px}#dt{font-size:clamp(.9rem,2.3vw,1.1rem);line-height:1.5;min-height:3em;color:#2a2118}#dt.ty::after{content:'▌';margin-left:2px;animation:bl 1s steps(2) infinite}@keyframes bl{50%{opacity:0}}#dg .row{margin-top:8px;text-align:right}",
"#fl{position:fixed;inset:0;z-index:35;background:radial-gradient(circle,#fff,#a78bfa 60%,#22d3ee);opacity:0;pointer-events:none;transition:opacity .5s}#fl.on{opacity:.85;transition:none}",
"#fade{position:fixed;inset:0;z-index:40;background:#fff;opacity:0;pointer-events:none;transition:opacity .45s steps(5)}#fade.on{opacity:1}",
"#world.shake{animation:shk .5s linear}@keyframes shk{20%{translate:3px 2px}40%{translate:-3px -2px}60%{translate:2px -2px}80%{translate:-2px 2px}}",
"@media(prefers-reduced-motion:reduce){.cb,.cw,.x,.pal,.lm,.jt,.dp,.wf,.hint,.dr{animation:none!important}}"
  ].join("\n");

  /* ============================================================
     DONNEES : dialogues, repliques, glyphes
     ============================================================ */
  var LINES = ["Coin !", "Bienvenue au marché !", "Un cube ? Cliquez dessus, il chante.", "Ave, voyageur !", "Ma toge est tissée en lin de nénuphar.", "Ce marché existe dans sept dimensions.", "Attention aux cubes, ils tournent.", "Les cristaux de la place sonnent juste : touchez-les !", "Les boutiques ouvrent bientôt !", "Ce palmier a fait le voyage depuis l'île des yoleyole.", "Par Gertrude, quelle foule !", "Coin coin… (en latin : Quackus quackus)", "Le gong ? Ne le touchez pas. Enfin… si.", "Pierres brutes, pierres taillées !", "Fraîches, mes pyramides ! Sorties du four !"];
  var INTRO = [
    ["Consul Quackus", "Coin ! Bienvenue, voyageur, au Grand Marché Interdimensionnel ! Ici, les dimensions font leurs courses."],
    ["Consul Quackus", "Faites défiler vers le bas : la cité descend à perte de vue, terrasse après terrasse. Touchez tout : cubes, cristaux, palmiers, fontaines et même le gong !"],
    ["Consul Quackus", "Et si le portail vous tente, touchez-le : il change de dimension. Quant aux boutiques, les marchands arrivent bientôt. Coin !"]
  ];
  var GLY = [
    ["...#...", "..#.#..", ".#...#.", "#..#..#", ".#...#.", "..#.#..", "...#..."],
    ["#######", "#.....#", "#.###.#", "#.#.#.#", "#.###.#", "#.....#", "#######"],
    ["...#...", "...#...", "#######", "...#...", ".#.#.#.", "..###..", "...#..."],
    ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#"],
    ["..###..", ".#...#.", "#..#..#", "#.###.#", "#..#..#", ".#...#.", "..###.."],
    ["#.#.#.#", ".#####.", "#.###.#", "..###..", "#.###.#", ".#####.", "#.#.#.#"]
  ];

  /* ============================================================
     PALETTES
     ============================================================ */
  var INK = "#1f1536";
  var PS = ["#ece8f7", "#c9c2e2", "#a69dca", "#7f76ab", "#575083"];   /* pierre lavande */
  var PW = ["#fff2cf", "#efd9a0", "#d7b676", "#ac8a52", "#7e5f33"];   /* gres chaud */
  var PD = ["#b9b2d6", "#8d85b8", "#6b6397", "#4c4577", "#34305a"];   /* pierre sombre */
  var GD = ["#fff6b8", "#f6cf56", "#b98a2c"];
  var SAND = ["#f7e6b0", "#e8cd88", "#cdaa62"];
  var TOGA = [["#ffffff", "#d6d0e6"], ["#d3b8ff", "#9068e8"], ["#a8f0e4", "#3fb6a6"], ["#ffb8a8", "#d8503f"], ["#ffe9a0", "#d9a62e"]];
  function cpal(h) { return ["hsl(" + h + ",95%,87%)", "hsl(" + h + ",85%,64%)", "hsl(" + h + ",75%,43%)", "#ffffff"]; }
  function RN(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ============================================================
     OUVERTURE
     ============================================================ */
  window.__openMarche = function (onClose) {
    if (document.getElementById("marche-host")) return;
    var S = innerWidth >= 1000 ? 4 : 3;
    var alive = 1, raf = 0, tyT = 0, schT = 0, musT = 0, typing = 0, dim = 0, dimC = 0, lastSc = -1, lastSkyKey = "", sayT = 200, on = true, A = null, master = null, bus = null, amb = 0, iStep = 0, curTxt = "";
    var oH = document.documentElement.style.overflow, oB = document.body.style.overflow;
    var host = document.createElement("div"); host.id = "marche-host"; document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    var $ = function (i) { return root.querySelector("#" + i); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); }, pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    var SHOPS = window.__marcheShops || [];

    /* ---------- sons (Web Audio) ---------- */
    function ac() {
      if (!A) {
        try {
          A = new (window.AudioContext || window.webkitAudioContext)(); master = A.createGain(); master.gain.value = .55; master.connect(A.destination);
          bus = A.createGain(); bus.connect(master);
          var dl = A.createDelay(1), fb = A.createGain(), wet = A.createGain(); dl.delayTime.value = .34; fb.gain.value = .36; wet.gain.value = .3; bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(master);
        } catch (e) {}
      }
      if (A && A.state === "suspended") { try { A.resume(); } catch (e) {} } return A;
    }
    function ok() { return A && A.state === "running" && on; }
    function tone(f, ms, v, ty, to, dl, dest) { if (!ok()) return; var t = A.currentTime + (dl || 0), o = A.createOscillator(), g = A.createGain(); o.type = ty || "square"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + ms / 1000); g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g); g.connect(dest || bus); o.start(t); o.stop(t + ms / 1000 + .02); }
    function nz(ms, v, ff, sweep, ty) { if (!ok()) return; var t = A.currentTime, n = Math.floor(A.sampleRate * ms / 1000), b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; f.type = ty || "lowpass"; f.frequency.setValueAtTime(ff, t); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + ms / 1000); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + ms / 1000 + .02); }
    var PEN = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568];
    function chime(i, v) { var f = PEN[((Math.floor(i) % 9) + 9) % 9]; v = v || .06; tone(f, 700, v, "sine"); tone(f * 2, 420, v * .35, "triangle", 0, .02); }
    function quack(p, v) { v = v || .05; tone(640 * p, 70, v, "sawtooth", 380 * p); tone(560 * p, 90, v * .9, "sawtooth", 320 * p, .095); }
    function whoosh() { nz(1100, .12, 300, 5000); tone(180, 1100, .05, "sine", 1400); }
    function gong() { [1, 2.01, 2.76, 4.07, 5.4].forEach(function (m, i) { tone(98 * m, 3200 - i * 400, .09 / (i + 1), "sine", 0, i * .004); }); nz(500, .08, 900, 200); }
    function thud() { tone(150, 140, .12, "sine", 55); nz(100, .05, 500); }
    function splash() { nz(300, .09, 3500, 900, "bandpass"); tone(700, 200, .03, "sine", 200); }
    function grom() { tone(90, 260, .09, "square", 55); tone(70, 300, .08, "sawtooth", 45, .18); nz(260, .06, 400, 120); }
    function bell() { var f = pick([880, 1174.7, 1318.5]); tone(f, 1400, .035, "sine"); tone(f * 2.76, 700, .015, "sine"); }
    function gull() { tone(1500, 240, .02, "sine", 900); tone(1700, 200, .018, "sine", 1000, .2); }
    function ambient() {
      if (amb || !ac()) return; amb = 1;
      var n = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = n.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      function bed(fr, q, vol, ty, lfo) { var s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), o = A.createOscillator(), og = A.createGain(); s.buffer = n; s.loop = true; f.type = ty; f.frequency.value = fr; f.Q.value = q; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(); o.frequency.value = lfo; og.gain.value = vol * .6; o.connect(og); og.connect(g.gain); o.start(); }
      bed(520, .7, .05, "bandpass", .11);    /* murmure de la foule */
      bed(3400, .5, .013, "highpass", .07);  /* cascades */
      bed(900, .4, .02, "bandpass", .045);   /* vent dans les palmes */
      bed(170, .9, .03, "lowpass", .05);
      [110, 164.8, 220.4].forEach(function (f) { var o = A.createOscillator(), g = A.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.value = .02; o.connect(g); g.connect(master); o.start(); });
    }
    /* musique generative douce (pentatonique) */
    var CH = [[110, [220, 261.6, 329.6, 440, 523.3, 659.3]], [87.3, [174.6, 220, 261.6, 349.2, 440, 523.3]], [130.8, [261.6, 329.6, 392, 523.3, 659.3, 784]], [98, [196, 246.9, 293.7, 392, 493.9, 587.3]]];
    var mStep = 0, mIdx = 2;
    function music() {
      if (!alive) return;
      if (ok()) {
        var bar = CH[(mStep >> 4) & 3], b = mStep & 15;
        if (b === 0) { tone(bar[0], 2400, .05, "triangle"); tone(bar[0] * 2, 2000, .012, "sine"); }
        if (b === 8) tone(bar[0] * 1.5, 1200, .03, "triangle");
        if (b % 2 === 0 && Math.random() < .78) { mIdx = Math.max(0, Math.min(5, mIdx + pick([-1, 1, 1, 2, -2, 0]))); tone(bar[1][mIdx], 520, .024, "triangle"); }
        if (b === 12 && Math.random() < .5) tone(bar[1][5] * 2, 900, .012, "sine");
      }
      mStep++; musT = setTimeout(music, 300);
    }
    function sched() {
      if (!alive) return;
      if (ok()) { var r = Math.random(); if (r < .3) chime(rnd(0, 9), .025); else if (r < .6) quack(rnd(.6, 1.3), .016); else if (r < .75) bell(); else if (r < .88) gull(); else nz(200, .02, 2500); }
      schT = setTimeout(sched, rnd(2600, 6500));
    }

    /* ============================================================
       OUTILS DE DESSIN PIXEL ART
       ============================================================ */
    var c = null;
    function R(x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
    function P(x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
    function cv(w, h) { var e = document.createElement("canvas"); e.width = Math.max(1, Math.ceil(w)); e.height = Math.max(1, Math.ceil(h)); return e; }
    function outline(e) {
      var x = e.getContext("2d"), w = e.width, h = e.height, d = x.getImageData(0, 0, w, h), a = d.data, o = new Uint8Array(w * h), i, j, p;
      for (i = 0; i < w * h; i++) o[i] = a[i * 4 + 3] > 10 ? 1 : 0;
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
        if (o[j * w + i]) continue;
        if ((i > 0 && o[j * w + i - 1]) || (i < w - 1 && o[j * w + i + 1]) || (j > 0 && o[(j - 1) * w + i]) || (j < h - 1 && o[(j + 1) * w + i])) { p = (j * w + i) * 4; a[p] = 31; a[p + 1] = 21; a[p + 2] = 54; a[p + 3] = 255; }
      }
      x.putImageData(d, 0, 0);
    }
    /* cree un sprite (w x h utiles) avec 1px de marge et un contour d'encre */
    function mk(w, h, fn, ol) { var e = cv(w + 2, h + 2), o = c; c = e.getContext("2d"); c.translate(1, 1); fn(); c = o; if (ol !== false) outline(e); return e; }
    function sheet(fr) { var w = fr[0].width, e = cv(w * fr.length, fr[0].height), x = e.getContext("2d"); fr.forEach(function (f, i) { x.drawImage(f, i * w, 0); }); return e; }
    function tint(src, col, a) { var e = cv(src.width, src.height), x = e.getContext("2d"); x.drawImage(src, 0, 0); x.globalCompositeOperation = "source-atop"; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, e.width, e.height); return e; }

    /* registre de sprites -> classes CSS (une seule fois dans la feuille de style) */
    var DYN = [], kc = 0, KC = {};
    function K(e, key, n) {
      if (key && KC[key]) return KC[key];
      var id = "k" + (++kc); DYN.push("." + id + "{background-image:url(" + e.toDataURL() + ")}");
      var o = { c: id + (n === 2 ? " a2" : n === 3 ? " a3" : ""), w: e.width / (n || 1), h: e.height, id: id };
      if (key) KC[key] = o; return o;
    }

    /* ---- pierre appareillee (briques decalees) ---- */
    function stone(x, y, w, h, sd, p) {
      var r = RN(sd), yy, row = 0, bx, bw, x0, x1, ch, t, col;
      R(x, y, w, h, p[2]);
      for (yy = 0; yy < h; yy += 4, row++) {
        ch = Math.min(4, h - yy); bx = -((row % 2) * 4 + ((r() * 3) | 0));
        while (bx < w) {
          bw = 7 + ((r() * 5) | 0); x0 = Math.max(0, bx); x1 = Math.min(w, bx + bw);
          if (x1 > x0) {
            t = r(); col = t < .3 ? p[1] : t < .82 ? p[2] : p[3];
            R(x + x0, y + yy, x1 - x0, ch, col); R(x + x0, y + yy, x1 - x0, 1, p[0]);
            if (ch > 2) R(x + x0, y + yy + ch - 1, x1 - x0, 1, p[4]);
            if (bx >= 0) R(x + bx, y + yy, 1, ch, p[4]);
            if (r() < .4) P(x + x0 + ((r() * (x1 - x0)) | 0), y + yy + 1 + ((r() * 2) | 0), p[4]);
            if (r() < .3) P(x + x0 + ((r() * (x1 - x0)) | 0), y + yy + 1, p[0]);
          }
          bx += bw;
        }
      }
    }
    /* ---- cristal taille (pointe en haut, ou en bas si fl) ---- */
    function crys(x, yb, h, hue, fl) {
      var k = cpal(hue), w = Math.max(3, Math.round(h * .38)), ts = Math.round(h * .66), j, cw, y, x0;
      for (j = 0; j < h; j++) {
        cw = j < ts ? w : Math.max(1, Math.round(w * (h - j) / (h - ts)));
        y = fl ? yb + j : yb - 1 - j; x0 = x - (cw >> 1);
        R(x0, y, cw, 1, k[1]);
        if (cw >= 3) { P(x0, y, k[0]); P(x0 + cw - 1, y, k[2]); if (cw >= 5) { P(x0 + 1, y, k[0]); P(x0 + cw - 2, y, k[2]); } } else if (cw === 2) P(x0 + 1, y, k[2]);
        if (j === 0) R(x0, y, cw, 1, k[2]);
      }
      P(x - (w >> 2) - 1, fl ? yb + Math.round(h * .3) : yb - 1 - Math.round(h * .5), k[3]);
      P(x - (w >> 2) - 1, fl ? yb + Math.round(h * .3) + 1 : yb - Math.round(h * .5), k[0]);
    }
    function diamond(x, cy, r, hue) {
      var k = cpal(hue), dy, hf;
      for (dy = -r - 1; dy <= r + 1; dy++) { hf = r + 1 - Math.abs(dy); R(x - hf, cy + dy, hf * 2 + 1, 1, INK); }
      for (dy = -r; dy <= r; dy++) { hf = r - Math.abs(dy); R(x - hf, cy + dy, hf, 1, k[1]); R(x, cy + dy, hf + 1, 1, k[2]); }
      P(x - 1, cy - 1, k[3]); P(x, cy - r, k[0]);
    }
    function column(x, yb, h, p, hue) {
      R(x - 5, yb - 3, 10, 3, p[2]); R(x - 5, yb - 3, 10, 1, p[0]); R(x - 5, yb - 1, 10, 1, p[3]);
      R(x - 3, yb - h + 3, 6, h - 6, p[1]);
      R(x - 3, yb - h + 3, 1, h - 6, p[0]); R(x - 1, yb - h + 3, 1, h - 6, p[2]); R(x + 1, yb - h + 3, 1, h - 6, p[2]); R(x + 2, yb - h + 3, 1, h - 6, p[3]);
      R(x - 3, yb - h + 6, 6, 1, p[3]); R(x - 3, yb - 6, 6, 1, p[3]);
      R(x - 5, yb - h, 10, 3, p[2]); R(x - 5, yb - h, 10, 1, p[0]); R(x - 4, yb - h + 2, 8, 1, p[3]);
      if (hue != null && h > 16) diamond(x, yb - Math.round(h / 2), 2, hue);
    }
    function pyramid(x, yb, w, h, p, stepped, hue) {
      var hw = w / 2, j, half, n = Math.ceil(h / 4), y, r = RN((w * 7 + h) | 0);
      for (j = 0; j < h; j++) {
        half = Math.round(stepped ? hw * (Math.floor(j / 4) + 1) / n : hw * (j + 1) / h); y = yb - h + j;
        R(x - half, y, half, 1, p[1]); R(x, y, half, 1, p[3]);
        if (stepped && j % 4 === 0) { R(x - half, y, half, 1, p[0]); R(x, y, half, 1, p[2]); }
        else if (!stepped && j % 3 === 0) { R(x - half, y, half, 1, p[2]); R(x, y, half, 1, p[4]); }
        if (r() < .5) P(x - 1 - ((r() * half) | 0), y, p[2]); if (r() < .5) P(x + ((r() * half) | 0), y, p[4]);
      }
      R(x, yb - h, 1, h, p[4]); R(x - hw, yb - 1, w, 1, p[4]);
      if (hue != null) diamond(x, Math.round(yb - h * .38), Math.max(2, Math.round(h / 9)), hue);
    }
    function obelisk(x, yb, h, p, hue) {
      var j, hw; R(x - 4, yb - 3, 8, 3, p[2]); R(x - 4, yb - 3, 8, 1, p[0]);
      for (j = 0; j < h - 8; j++) { hw = 2 + Math.round(1.4 * (1 - j / (h - 8))); R(x - hw, yb - 3 - j - 1, hw, 1, p[1]); R(x, yb - 3 - j - 1, hw, 1, p[3]); }
      for (j = 0; j < 5; j++) { R(x - (2 - Math.floor(j / 2)), yb - h + 4 - j, (2 - Math.floor(j / 2)) * 2, 1, j % 2 ? GD[1] : GD[0]); }
      R(x, yb - h + 2, 1, 2, GD[1]); if (hue != null) diamond(x, yb - Math.round(h * .45), 2, hue);
    }
    function ziggurat(x, yb, w, h, p, hue) {
      pyramid(x, yb, w, h, p, true, null);
      var j; for (j = 0; j < h; j++) { R(x - 3, yb - h + j, 6, 1, j % 3 === 0 ? p[0] : p[1]); } R(x - 3, yb - h, 1, h, p[3]); R(x + 2, yb - h, 1, h, p[3]);
      R(x - 6, yb - h - 4, 12, 4, p[2]); R(x - 6, yb - h - 4, 12, 1, p[0]); R(x - 4, yb - h - 3, 8, 3, "#120a24"); diamond(x, yb - h - 7, 3, hue);
    }
    function colonnade(x0, x1, yb, n, h, p, hue) {
      var i, x, st = (x1 - x0) / (n - 1);
      for (i = 0; i < n; i++) column(Math.round(x0 + st * i), yb, h, p, null);
      R(x0 - 6, yb - h - 4, x1 - x0 + 12, 4, p[2]); R(x0 - 6, yb - h - 4, x1 - x0 + 12, 1, p[0]); R(x0 - 6, yb - h - 1, x1 - x0 + 12, 1, p[4]); R(x0 - 6, yb - h - 3, x1 - x0 + 12, 1, GD[1]);
      for (i = 0; i < n - 1; i++) { x = Math.round(x0 + st * i + st / 2); crys(x, yb - h, 7, hue + i * 35, 1); R(x - 1, yb - h, 3, 1, GD[1]); }
      crys(Math.round((x0 + x1) / 2), yb - h - 4, 10, hue, 0);
    }
    /* roche suspendue sous une terrasse */
    function under(x0, x1, y, depth, sd, p) {
      var r = RN(sd), n = x1 - x0, i, j, u, e, d, col, ph = r() * 6, bot = [];
      for (i = 0; i < n; i++) {
        u = i / Math.max(1, n - 1); e = Math.pow(Math.abs(u * 2 - 1), 1.7);
        d = depth * (1 - e) * (.7 + .3 * Math.sin(u * 11 + ph) * .5 + .15 * Math.sin(u * 27 + ph * 2)) + (r() < .16 ? 2 + r() * 6 : 0) - 1; if (d < 1) d = 1;
        d = Math.round(d); bot.push(d);
        for (j = 0; j < d; j++) {
          col = (j + (i >> 2)) % 9 < 3 ? p[3] : (j + (i >> 3)) % 7 < 2 ? p[2] : p[3];
          if (j > d * .62) col = p[4]; if (j < 2) col = p[3];
          if ((i + j) % 11 === 0 && r() < .3) col = p[2];
          P(x0 + i, y + j, col);
        }
      }
      return bot;
    }
    function palmCv(h, sway) {
      var W = (Math.round(h * .95) | 1) + 2, H = h + 4, topX = 0, topY = 7, cxp = Math.round(W / 2) + 1, o = { top: null };
      var k = mk(W + 2, H + 1, function () {
        var y, t, off, a, tt, len = h * .46, px, py;
        for (y = H; y > topY; y--) {
          t = (H - y) / (H - topY); off = Math.round(Math.sin(t * 2.4) * h * .05 + sway * t * t * 2); topX = cxp + off;
          R(topX - 1, y, 3, 1, y % 3 === 0 ? "#6b4423" : "#8a5a31"); R(topX - 1, y, 1, 1, "#5a3a22"); if (y % 4 === 0) R(topX - 1, y, 3, 1, "#5a3a22");
        }
        [-170, -140, -110, -70, -40, -10, 168].forEach(function (an, n) {
          a = an * Math.PI / 180;
          for (tt = 0; tt <= 1.001; tt += .05) {
            px = topX + Math.cos(a) * tt * len + sway * tt * tt * 2; py = topY + Math.sin(a) * tt * len * .5 + tt * tt * len * .32;
            R(px, py, 2, 1, n % 2 ? "#2f9a3f" : "#3fb04a"); R(px, py + 1, 1, 1, "#1f6f30"); if (tt > .25 && tt < .95 && Math.round(tt * 20) % 2) R(px, py + 2, 1, 1, "#1f7a30");
          }
        });
        R(topX - 2, topY, 4, 3, "#1f6f30"); R(topX - 1, topY + 1, 2, 2, "#6b4423"); R(topX - 3, topY + 2, 2, 2, "#5a3a22"); R(topX + 1, topY + 2, 2, 2, "#5a3a22");
      });
      return k;
    }

    /* ============================================================
       SPRITES (tous dessines au pixel, une seule fois a l'ouverture)
       ============================================================ */
    function mkDuck(v, acc, fr) {
      var p = TOGA[v % 5], bob = fr ? -1 : 0, Y = "#ffd84a", Yd = "#e8b02a", OR = "#ff9a2e", i;
      return mk(18, 20, function () {
        if (acc === 4) R(1, 10 + bob, 3, 8, "#c23a2b");
        if (acc === 2) { R(0, 12 + bob, 4, 5, "#a5703a"); R(0, 12 + bob, 4, 1, "#c98e52"); P(1, 14 + bob, "#6b4423"); P(2, 15 + bob, "#6b4423"); }
        R(2, 11 + bob, 2, 2, Y); P(1, 11 + bob, Yd);
        /* toge */
        R(4, 10 + bob, 7, 1, p[0]); R(3, 11 + bob, 9, 5, p[0]); R(4, 16 + bob, 7, 1, p[0]); R(4, 17 + bob, 7, 1, GD[1]);
        R(10, 11 + bob, 2, 5, p[1]); R(9, 16 + bob, 2, 1, p[1]); R(4, 17 + bob, 7, 1, GD[1]); P(4, 17 + bob, GD[0]);
        for (i = 0; i < 6; i++) P(4 + i, 11 + i + bob, GD[1]);
        P(6, 14 + bob, p[1]); P(5, 15 + bob, p[1]); P(8, 12 + bob, p[1]);
        /* tete */
        R(9, 2 + bob, 3, 1, Y); R(8, 3 + bob, 5, 1, Y); R(7, 4 + bob, 6, 2, Y); R(8, 6 + bob, 5, 1, Y); R(9, 7 + bob, 3, 1, Yd); R(8, 8 + bob, 3, 2, Y);
        R(12, 6 + bob, 1, 1, Yd); P(8, 5 + bob, Yd);
        R(13, 4 + bob, 2, 1, OR); R(13, 5 + bob, 3, 1, OR); R(13, 6 + bob, 2, 1, "#d9701a"); P(11, 4 + bob, INK);
        /* couronne / accessoire de tete */
        if (acc === 1) { R(8, 1 + bob, 5, 2, "#b9b2d6"); R(9, 0 + bob, 3, 1, "#d8503f"); P(8, 3 + bob, "#8d85b8"); }
        else if (acc === 4) { R(8, 1 + bob, 5, 1, GD[1]); P(8, 0 + bob, GD[0]); P(10, 0 + bob, GD[0]); P(12, 0 + bob, GD[0]); P(9, 2 + bob, "#d8503f"); }
        else if (acc === 2) { R(6, 2 + bob, 8, 1, "#e8cd88"); R(9, 1 + bob, 3, 1, "#e8cd88"); P(9, 0 + bob, "#d7b676"); }
        else { for (i = 8; i < 13; i++) P(i, 1 + bob, i % 2 ? "#52d16a" : "#2f9a4a"); P(7, 2 + bob, "#52d16a"); P(7, 3 + bob, "#2f9a4a"); P(12, 2 + bob, "#ff6a6a"); }
        if (acc === 1) { R(16, 2, 1, 17, "#8a5a31"); R(16, 0, 1, 3, "#e6e6f0"); P(15, 12 + bob, Y); P(14, 12 + bob, Y); }
        if (acc === 3) { R(12, 12 + bob, 4, 2, "#f4ecd0"); P(12, 12 + bob, "#c9a55c"); P(15, 13 + bob, "#c9a55c"); P(11, 12 + bob, Y); }
        /* pattes */
        P(5, 18, OR); P(10, 18, OR); R(4, 19, 3, 1, OR);
        if (fr) { R(9, 18, 3, 1, OR); } else { R(9, 19, 3, 1, OR); }
      });
    }
    function duckSp(v, acc) { return K(sheet([mkDuck(v, acc, 0), mkDuck(v, acc, 1)]), "d" + v + "_" + acc, 2); }
    function mkGolem(fr) {
      return mk(16, 20, function () {
        var l = fr ? 1 : 0;
        R(5, 1, 7, 6, PS[2]); R(5, 1, 7, 1, PS[0]); R(5, 6, 7, 1, PS[4]); R(5, 2, 1, 4, PS[1]); R(8, 3, 3, 1, "#7ff3ff"); P(9, 3, "#ffffff"); R(7, 7, 3, 1, PS[4]);
        R(3, 8, 11, 7, PS[1]); R(3, 8, 11, 1, PS[0]); R(3, 14, 11, 1, PS[4]); R(12, 9, 2, 5, PS[3]); R(8, 10, 1, 3, "#7ff3ff"); R(7, 11, 3, 1, "#7ff3ff");
        crys(4, 8, 5, 200); crys(13, 8, 5, 300);
        R(0, 9, 3, 6, PS[3]); R(0, 9, 3, 1, PS[1]); R(14, 9, 2, 5, PS[3]);
        R(4, 15, 4, 5 - l, PS[3]); R(10, 15, 4, 4 + l, PS[3]); R(4, 19 - l, 4, 1, PS[4]); R(10, 18 + l, 4, 1, PS[4]);
      });
    }
    function mkShop(v, hu) {
      var k = cpal(hu), i, j, hf, dy, rx = 26, ry = 20, xr2, ac = "hsl(" + hu + ",78%,54%)", ad = "hsl(" + hu + ",70%,38%)", al = "hsl(" + hu + ",85%,68%)";
      return mk(64, 66, function () {
        c.translate(0, 8);
        var pal = v === 1 ? PW : PS;
        if (v === 0) { pyramid(32, 31, 54, 24, PW, true, hu); crys(32, 7, 11, hu, 0); }
        else if (v === 1) {
          for (j = 0; j < 14; j++) { hf = Math.round(31 * (j + 1) / 14); R(32 - hf, 16 + j, hf, 1, PW[1]); R(32, 16 + j, hf, 1, PW[3]); if (j % 4 === 0) R(32 - hf, 16 + j, hf * 2, 1, PW[0]); }
          R(0, 29, 64, 3, PW[2]); R(0, 29, 64, 1, PW[0]); R(0, 31, 64, 1, GD[1]); diamond(32, 24, 3, hu); crys(32, 16, 8, hu, 0); crys(3, 29, 6, hu + 40, 0); crys(61, 29, 6, hu - 40, 0);
        } else {
          for (j = 9; j < 31; j++) {
            dy = 31 - j; hf = Math.round(rx * Math.sqrt(Math.max(0, 1 - Math.pow(dy / ry, 2)))); if (hf < 1) continue;
            R(32 - hf, j, hf, 1, PS[1]); R(32, j, hf, 1, PS[3]); if (j % 3 === 0) { R(32 - hf, j, hf, 1, PS[2]); R(32, j, hf, 1, PS[4]); }
            for (i = -2; i <= 2; i++) { if (!i) continue; xr2 = Math.round(32 + i * 6 * Math.sqrt(Math.max(0, 1 - Math.pow(dy / ry, 2)))); if (Math.abs(xr2 - 32) < hf) P(xr2, j, k[1]); }
          }
          crys(32, 11, 12, hu, 0); crys(26, 14, 7, hu + 40, 0); crys(38, 14, 7, hu - 40, 0);
        }
        stone(4, 31, 56, 27, 11 + v, pal);
        R(4, 31, 56, 1, GD[1]);
        if (v === 1) { column(10, 58, 27, PW, hu); column(21, 58, 27, PW, hu); column(43, 58, 27, PW, hu); column(54, 58, 27, PW, hu); }
        else { for (j = 0; j < 2; j++) { var wx = j ? 49 : 9; R(wx - 1, 40, 8, 10, INK); R(wx, 41, 6, 8, k[1]); R(wx, 41, 3, 4, k[0]); R(wx + 3, 41, 1, 8, INK); R(wx, 44, 6, 1, INK); R(wx - 1, 50, 8, 1, GD[1]); } }
        /* porte */
        R(26, 38, 12, 20, GD[1]); R(27, 38, 10, 20, "#120a24"); R(28, 36, 8, 2, "#120a24"); R(27, 37, 1, 1, "#120a24"); R(36, 37, 1, 1, "#120a24"); R(27, 36, 10, 1, GD[1]); R(28, 35, 8, 1, GD[0]);
        R(24, 55, 16, 3, PS[0]); R(24, 55, 16, 1, "#fff"); R(25, 57, 14, 1, PS[3]);
        /* auvent */
        var a0 = v === 1 ? 20 : 2, a1 = v === 1 ? 44 : 62;
        for (i = a0; i < a1; i++) {
          var cl = (((i - a0) >> 2) & 1) ? "#fff7e0" : ac, cs = (((i - a0) >> 2) & 1) ? "#e3d6b4" : ad;
          R(i, 33, 1, 1, ((i - a0) >> 2) & 1 ? "#ffffff" : al); R(i, 34, 1, 3, cl); R(i, 37, 1, 1, cs); if ((i - a0) % 4 < 2) R(i, 38, 1, 1, cs); else P(i, 38, INK);
        }
        R(a0, 32, a1 - a0, 1, GD[1]);
      });
    }
    function mkGong() {
      return mk(26, 30, function () {
        var j, hw;
        R(1, 3, 3, 27, "#8a5a31"); R(22, 3, 3, 27, "#8a5a31"); R(1, 3, 1, 27, "#b9824a"); R(22, 3, 1, 27, "#b9824a");
        R(0, 1, 26, 3, "#a5703a"); R(0, 1, 26, 1, "#c98e52"); R(0, 28, 6, 2, "#6b4423"); R(20, 28, 6, 2, "#6b4423");
        R(8, 4, 1, 4, INK); R(17, 4, 1, 4, INK);
        for (j = -8; j <= 8; j++) { hw = Math.round(Math.sqrt(64 - j * j)); R(13 - hw, 16 + j, hw, 1, "#e0a53a"); R(13, 16 + j, hw, 1, "#b8791f"); }
        R(9, 11, 3, 1, "#fff0a8"); R(13 - 3, 15, 6, 2, "#f6cf56"); R(11, 14, 4, 4, "#8a5a1a"); R(12, 15, 2, 2, "#f6cf56");
      });
    }
    function mkFountain() {
      return mk(44, 30, function () {
        var j, hw;
        for (j = 0; j < 10; j++) { hw = 22 - Math.round(Math.pow(Math.abs(j - 4) / 5, 2) * 3); R(22 - hw, 16 + j, hw * 2, 1, PS[j < 2 ? 0 : j < 6 ? 1 : 3]); }
        stone(4, 19, 36, 7, 5, PS); R(2, 15, 40, 3, PS[0]); R(2, 17, 40, 1, PS[3]); R(5, 15, 34, 2, "#62c0ec"); R(8, 15, 6, 1, "#c2f1ff"); R(26, 16, 5, 1, "#c2f1ff");
        R(20, 5, 4, 10, PS[1]); R(20, 5, 1, 10, PS[0]); R(23, 5, 1, 10, PS[3]); R(16, 4, 12, 3, PS[2]); R(16, 4, 12, 1, PS[0]); R(18, 6, 8, 1, "#62c0ec");
        crys(22, 4, 6, 190, 0);
      });
    }
    function mkLamp(fr) {
      return mk(10, 22, function () {
        R(3, 9, 4, 13, PS[2]); R(3, 9, 1, 13, PS[0]); R(6, 9, 1, 13, PS[4]); R(1, 6, 8, 3, PS[3]); R(1, 6, 8, 1, PS[0]); R(2, 21, 6, 1, PS[4]);
        if (!fr) { R(3, 3, 4, 3, "#ff9a2e"); R(4, 1, 2, 3, "#ffd84a"); P(5, 0, "#fff0a8"); R(4, 4, 2, 2, "#fff6c8"); }
        else { R(2, 4, 5, 2, "#ff9a2e"); R(4, 2, 3, 3, "#ffd84a"); P(6, 0, "#fff0a8"); P(3, 3, "#ffd84a"); R(4, 4, 2, 2, "#fff6c8"); }
      });
    }
    function mkPed(hu, ch) {
      var H = ch + 13;
      return mk(18, H, function () {
        R(1, H - 3, 16, 3, PS[2]); R(1, H - 3, 16, 1, PS[0]); R(2, H - 3, 1, 3, PS[0]);
        stone(3, H - 9, 12, 6, 7, PS); R(2, H - 11, 14, 2, PS[0]); R(2, H - 10, 14, 1, PS[3]);
        R(7, H - 12, 4, 1, GD[1]); crys(9, H - 11, ch, hu, 0);
      });
    }
    function mkStatue() {
      var d = mkDuck(0, 4, 0), e = mk(44, 62, function () {
        stone(4, 46, 36, 14, 3, PS); R(2, 44, 40, 3, PS[0]); R(2, 46, 40, 1, PS[3]); R(0, 58, 44, 4, PS[2]); R(0, 58, 44, 1, PS[0]);
        R(14, 40, 16, 4, GD[1]); R(14, 40, 16, 1, GD[0]);
        c.imageSmoothingEnabled = false; c.drawImage(d, 0, 0, d.width, d.height, 3, 1, d.width * 2, d.height * 2);
      }, false), x = e.getContext("2d"), im = x.getImageData(0, 0, e.width, 44 * 1 + 4), a = im.data, i, l, col;
      for (i = 0; i < a.length; i += 4) {
        if (a[i + 3] < 10) continue; l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255;
        col = l > .86 ? [236, 232, 247] : l > .66 ? [201, 194, 226] : l > .42 ? [166, 157, 202] : l > .22 ? [127, 118, 171] : [87, 80, 131];
        a[i] = col[0]; a[i + 1] = col[1]; a[i + 2] = col[2];
      }
      x.putImageData(im, 0, 0); outline(e); return e;
    }
    function mkWisp() {
      var e = cv(7, 7), o = c; c = e.getContext("2d");
      R(3, 0, 1, 7, "#9defff"); R(0, 3, 7, 1, "#9defff"); R(2, 2, 3, 3, "#c8f8ff"); R(3, 3, 1, 1, "#ffffff"); R(1, 1, 1, 1, "#4fd0f0"); R(5, 1, 1, 1, "#4fd0f0"); R(1, 5, 1, 1, "#4fd0f0"); R(5, 5, 1, 1, "#4fd0f0");
      c = o; return e;
    }
    function mkCoco() { return mk(3, 3, function () { R(0, 0, 3, 3, "#6b4423"); P(0, 0, "#a5703a"); }); }
    function faceCls(hu, g) {
      var key = "f" + hu + "_" + g; if (KC[key]) return KC[key].c;
      var k = cpal(hu), e = cv(16, 16), o = c, r = RN(hu * 13 + g * 7 + 1), i, rr, cc; c = e.getContext("2d");
      R(0, 0, 16, 16, PS[3]); R(0, 0, 16, 1, PS[0]); R(0, 0, 1, 16, PS[0]); R(15, 0, 1, 16, PS[4]); R(0, 15, 16, 1, PS[4]); R(1, 1, 14, 14, PS[2]);
      for (i = 0; i < 26; i++) P(1 + ((r() * 14) | 0), 1 + ((r() * 14) | 0), r() < .5 ? PS[1] : PS[3]);
      R(3, 3, 11, 11, PS[4]); R(4, 4, 9, 9, "#251a48");
      [[1, 1], [13, 1], [1, 13], [13, 13]].forEach(function (q) { R(q[0], q[1], 2, 2, GD[1]); P(q[0], q[1], GD[0]); });
      for (rr = 0; rr < 7; rr++) for (cc = 0; cc < 7; cc++) if (GLY[g][rr].charAt(cc) === "#") { P(5 + cc, 5 + rr, k[1]); }
      for (rr = 0; rr < 7; rr++) for (cc = 0; cc < 7; cc++) if (GLY[g][rr].charAt(cc) === "#" && (cc + rr) % 3 === 0) P(5 + cc, 5 + rr, k[0]);
      c = o; return K(e, key).c;
    }
    function mkTile() { var e = cv(24, 12), o = c; c = e.getContext("2d"); stone(0, 0, 24, 12, 77, PS); c = o; return K(e, "tile").c; }

    /* ---- nuages pixel art ---- */
    function mkCloud(w, h, sd) {
      var e = cv(w, h), o = c, r = RN(sd), n = Math.max(3, Math.round(w / 11)), i, j, cx, cy, rr, hw, x = null, d, a, t, y, px, im, col;
      c = e.getContext("2d");
      for (i = 0; i < n; i++) {
        rr = Math.round(h * (.28 + r() * .24)); cx = Math.round(rr + (w - 2 * rr) * (i / (n - 1))); cy = Math.round(h * .66 - rr * (.25 + r() * .7));
        for (j = -rr; j <= rr; j++) { y = cy + j; if (y > h - 2 || y < 0) continue; hw = Math.round(Math.sqrt(rr * rr - j * j)); R(cx - hw, y, hw * 2, 1, "#fff"); }
      }
      R(2, h - 3, w - 4, 2, "#fff");
      im = c.getImageData(0, 0, w, h); d = im.data;
      for (y = 0; y < h; y++) for (px = 0; px < w; px++) {
        a = (y * w + px) * 4; if (d[a + 3] < 10) continue;
        t = y / h + (((px + y) & 1) ? .05 : -.05);
        col = t < .42 ? [255, 255, 255] : t < .68 ? [226, 236, 252] : t < .86 ? [190, 204, 238] : [160, 174, 222];
        d[a] = col[0]; d[a + 1] = col[1]; d[a + 2] = col[2];
      }
      c.putImageData(im, 0, 0); c = o; return e;
    }
    /* ---- iles flottantes lointaines (pyramide / palmiers / cristaux / ruines) ---- */
    function mkIsle(w, kind, sd, hu) {
      var palm = kind === 1 ? palmCv(22, 0) : null, y = 36;
      return mk(w, 76, function () {
        under(2, w - 2, y + 2, 34, sd, PD); R(0, y, w, 3, PS[1]); R(0, y, w, 1, PS[0]); R(0, y + 2, w, 1, PS[4]);
        if (kind === 0) { pyramid(w / 2, y, Math.min(w - 8, 46), 30, PS, true, hu); crys(w / 2, y - 31, 9, hu, 0); }
        else if (kind === 1) { R(w / 2 - 12, y - 1, 24, 2, SAND[1]); c.drawImage(palm, Math.round(w / 2 - palm.width / 2 - 8), y - palm.height + 1); c.drawImage(palm, Math.round(w / 2 - palm.width / 2 + 8), y - palm.height + 5); crys(w / 2 + 14, y, 10, hu, 0); }
        else if (kind === 2) { crys(w / 2, y, 26, hu, 0); crys(w / 2 - 9, y, 15, hu + 40, 0); crys(w / 2 + 10, y, 18, hu - 30, 0); }
        else { column(w / 2 - 12, y, 22, PW, null); column(w / 2 + 2, y, 16, PW, null); column(w / 2 + 14, y, 24, PW, hu); R(w / 2 - 17, y - 26, 38, 3, PW[2]); R(w / 2 - 17, y - 26, 38, 1, PW[0]); }
      });
    }

    /* ============================================================
       MISE EN PAGE : terrasses flottantes, de haut en bas
       ============================================================ */
    var WW = innerWidth, WH = innerHeight, Wp = Math.ceil(WW / S);
    function qy(v) { return Math.round(v / S) * S; }
    var PY = qy(Math.max(600, Math.min(820, WH - 70))), N = 9, Y0 = PY + qy(840), DY = qy(700), YE = Y0 + (N - 1) * DY + qy(820), HW = YE + qy(560);
    var HU = [190, 270, 45, 320, 150, 20, 230, 100, 290];
    var TERR = [{ id: "pv", y: PY, xl: .02, xr: .98, side: 0, kind: "pv", hue: 270, sd: 5 }];
    (function () { for (var i = 0; i < N; i++) TERR.push({ id: i, y: Y0 + i * DY, xl: i % 2 ? .1 : .02, xr: i % 2 ? .98 : .9, side: i % 2 ? 1 : -1, kind: i % 4, hue: HU[i], sd: 31 + i * 17 }); })();
    TERR.push({ id: "end", y: YE, xl: .05, xr: .95, side: 0, kind: "end", hue: 190, sd: 91 });

    var midc, mcx;
    function paintMid() {
      Wp = Math.ceil(box.clientWidth / S); var Hp = Math.ceil(HW / S);
      midc.width = Wp; midc.height = Hp; midc.style.height = (Hp * S) + "px"; mcx = midc.getContext("2d"); c = mcx; c.clearRect(0, 0, Wp, Hp);
      TERR.forEach(drawTerrace);
      outline(midc); c = null;
    }
    function drawTerrace(t) {
      var yA = Math.round(t.y / S), x0 = Math.round(t.xl * Wp), x1 = Math.round(t.xr * Wp), wd = x1 - x0, side = t.side, wide = Wp > 240, hu = t.hue, cxm = Math.round(Wp / 2), i, j, r = RN(t.sd), glow = cpal(hu)[1], FW = 10, UD = t.kind === "pv" || t.kind === "end" ? 44 : 34;
      var other = Math.round(side < 0 ? x0 + wd * .76 : x0 + wd * .24);
      /* --- decor de fond --- */
      if (t.kind === "pv") {
        var zw = Math.min(118, Math.round(Wp * .74));
        ziggurat(cxm, yA, zw, 66, PS, 270);
        if (wide) {
          colonnade(Math.round(Wp * .08), Math.round(Wp * .24), yA, 4, 32, PS, 190); colonnade(Math.round(Wp * .76), Math.round(Wp * .92), yA, 4, 32, PS, 320);
          obelisk(Math.round(Wp * .035), yA, 50, PW, 45); obelisk(Math.round(Wp * .965), yA, 50, PW, 45);
          pyramid(Math.round(Wp * .31), yA, 36, 24, PW, false, 150); pyramid(Math.round(Wp * .69), yA, 36, 24, PW, false, 150);
        } else { column(5, yA, 34, PS, 190); column(Wp - 6, yA, 34, PS, 320); }
      } else if (t.kind === "end") {
        ziggurat(cxm, yA, Math.min(130, Math.round(Wp * .8)), 54, PD, 190);
        if (wide) { colonnade(Math.round(Wp * .08), Math.round(Wp * .26), yA, 4, 30, PS, 100); colonnade(Math.round(Wp * .74), Math.round(Wp * .92), yA, 4, 30, PS, 20); }
      } else {
        var k = t.kind;
        if (k === 0) { pyramid(other, yA, 60, 42, PS, true, hu); if (wide) pyramid(other + (side < 0 ? 34 : -34), yA, 30, 18, PW, false, hu + 60); }
        else if (k === 1) { colonnade(other - 26, other + 26, yA, 4, 32, PS, hu); }
        else if (k === 2) { obelisk(other - 15, yA, 46, PW, hu); obelisk(other + 15, yA, 38, PW, hu + 90); R(other - 22, yA - 3, 44, 3, PS[2]); R(other - 22, yA - 3, 44, 1, PS[0]); }
        else { ziggurat(other, yA, 66, 40, PS, hu); }
        if (wide) {
          var mid = Math.round(x0 + wd * .5); if (k % 2) pyramid(mid, yA, 34, 22, PW, false, hu + 120); else obelisk(mid, yA, 30, PS, hu + 120);
        }
      }
      /* --- plate-forme --- */
      var bot = under(x0 + 3, x1 - 3, yA + FW, UD, t.sd, PD);
      stone(x0, yA + 3, wd, FW - 3, t.sd + 1, PS); R(x0, yA + 3, wd, 1, GD[1]); R(x0, yA + 4, wd, 1, GD[0]);
      R(x0, yA, wd, 3, PS[1]); R(x0, yA, wd, 1, PS[0]); R(x0, yA + 2, wd, 1, PS[2]);
      for (i = x0 + 6; i < x1; i += 9) R(i, yA + 1, 1, 2, PS[3]);
      for (i = x0 + 10; i < x1 - 10; i += 14) { R(i, yA + 6, 3, 1, glow); P(i + 1, yA + 5, glow); P(i + 1, yA + 7, glow); }
      R(x0 - 1, yA - 1, 3, FW + 2, PS[3]); R(x1 - 2, yA - 1, 3, FW + 2, PS[3]); R(x0 - 1, yA - 1, 3, 1, PS[0]); R(x1 - 2, yA - 1, 3, 1, PS[0]);
      /* sable des iles (palmiers) */
      R(x0 + 1, yA, 19, 3, SAND[1]); R(x0 + 1, yA, 19, 1, SAND[0]); R(x1 - 20, yA, 19, 3, SAND[1]); R(x1 - 20, yA, 19, 1, SAND[0]);
      for (i = 0; i < 6; i++) { P(x0 + 2 + ((r() * 17) | 0), yA + 1, SAND[2]); P(x1 - 19 + ((r() * 17) | 0), yA + 1, SAND[2]); }
      /* cristaux incrustes sous la roche */
      for (j = 0; j < 5; j++) { i = 8 + ((r() * Math.max(2, wd - 22)) | 0); crys(x0 + i, yA + FW + (bot[Math.min(bot.length - 1, i - 3)] || 6) - 3, 7 + ((r() * 7) | 0), hu + j * 47, 1); }
      /* escaliers du portail */
      if (t.kind === "pv") { for (i = 0; i < 3; i++) { var sw = 86 - i * 14; R(cxm - sw / 2, yA - 6 + i * 2, sw, 2, PS[i === 0 ? 0 : 1]); R(cxm - sw / 2, yA - 5 + i * 2, sw, 1, PS[3]); } }
      /* guirlande de fanions sur les terrasses larges */
      if (wide && t.kind !== "pv") { for (i = x0 + 14; i < x1 - 18; i += 6) { var fy = yA - 40 + Math.round(5 * Math.sin((i - x0) / wd * 12.5)); R(i, fy, 6, 1, INK); R(i + 1, fy + 1, 4, 2, "hsl(" + (hu + (i % 12) * 20) + ",75%,58%)"); R(i + 2, fy + 3, 2, 1, "hsl(" + (hu + (i % 12) * 20) + ",75%,45%)"); } }
    }

    /* ============================================================
       SPRITES UNIQUES + HTML
       ============================================================ */
    var spPalmA = K(sheet([palmCv(34, -1), palmCv(34, 0), palmCv(34, 1)]), "palmA", 3), spPalmB = K(sheet([palmCv(27, -1), palmCv(27, 0), palmCv(27, 1)]), "palmB", 3);
    var spGol = K(sheet([mkGolem(0), mkGolem(1)]), "gol", 2), spLamp = K(sheet([mkLamp(0), mkLamp(1)]), "lamp", 2);
    var spGong = K(mkGong(), "gong"), spFo = K(mkFountain(), "fo"), spSt = K(mkStatue(), "st"), spWisp = K(mkWisp(), "wisp"), spCoco = K(mkCoco(), "coco"), slabCls = mkTile();
    var shopSp = [0, 1, 2].map(function (v) { return HU.map(function (hu) { return K(mkShop(v, hu), "shop" + v + "_" + hu); }); });
    var ds = [], wisps = [], palms = [], gols = [], h = "", i, j;

    function O(sp, cls, xp, yb, at, st, inner) {
      return '<div class="o s ' + sp.c + (cls ? " " + cls : "") + '" ' + (at || "") + ' style="--w:' + (sp.w * S) + "px;--h:" + (sp.h * S) + "px;left:" + xp.toFixed(2) + "%;top:" + (yb - (sp.h - 1) * S) + "px;" + (st || "") + '">' + (inner || "") + "</div>";
    }
    function cube(xp, tp, sz, hu, k2) {
      var f = "", n; for (n = 1; n < 7; n++) f += '<i class="f f' + n + " " + faceCls(hu, (n + k2) % 6) + '"></i>';
      return '<div class="cw" data-k="c" style="left:' + xp.toFixed(2) + "%;top:" + tp + "px;--s:" + sz + "px;--hu:" + hu + ";--d:" + rnd(4, 7).toFixed(1) + "s;--t:" + rnd(7, 13).toFixed(1) + 's;margin-left:' + (-sz / 2) + 'px"><div class="cb">' + f + "</div></div>";
    }
    function duck(y, a, b, v, acc, big, xp, nm, gl) {
      var sp = gl ? spGol : duckSp(v, acc), f = big ? 1.5 : 1, d = { y: y, a: a, b: b, v: v, big: big, x: null, dir: Math.random() < .5 ? -1 : 1, sp: gl ? rnd(.12, .22) : rnd(.28, .6), wait: 0, still: xp != null, xp: xp, nm: nm, gl: gl, w: sp.w * S * f, hh: sp.h * S * f, el: null };
      ds.push(d);
      return '<div class="dk' + (big ? " big" : "") + (gl ? " gl" : "") + (d.still ? " wave" : "") + '" data-k="' + (gl ? "g" : "d") + '" data-i="' + (ds.length - 1) + '" style="--w:' + d.w + "px;--h:" + d.hh + "px;top:" + (y - d.hh + S * f) + 'px"><div class="bub"></div><div class="fl"><div class="sp s ' + sp.c + '"></div></div></div>';
    }
    function palm(xp, yb, big) {
      var sp = big ? spPalmA : spPalmB, hh = sp.h * S; palms.push(1);
      return O(sp, "pal", xp, yb, 'data-k="p" data-h="' + hh + '"', "--dl:-" + rnd(0, 3).toFixed(1) + "s");
    }
    function lamp(xp, yb) { return O(spLamp, "lm", xp, yb, 'data-k="l"', "--dl:-" + rnd(0, .5).toFixed(2) + "s"); }
    function crystal(xp, yb, hu, ch, n) { var sp = K(mkPed(hu, ch), "ped" + hu + "_" + ch); return O(sp, "x", xp, yb, 'data-k="x" data-n="' + (n == null ? "" : n) + '"', "--dl:-" + rnd(0, 3).toFixed(1) + "s"); }
    function fountain(xp, yb) {
      var inn = "", n; for (n = 0; n < 3; n++) inn += '<i class="jt" style="left:' + (50 + (n - 1) * 5) + "%;animation-delay:-" + (n * .3).toFixed(1) + 's;height:calc(var(--p)*' + (n === 1 ? 17 : 12) + ')"></i>';
      for (n = 0; n < 9; n++) inn += '<i class="dp" style="left:50%;--dx:' + Math.round((n - 4) * S * 1.4) + "px;--d:" + rnd(.9, 1.4).toFixed(2) + "s;--dl:-" + rnd(0, 1.4).toFixed(2) + 's"></i>';
      return O(spFo, "fo", xp, yb, 'data-k="f"', "", inn);
    }
    function waterfall(xp, ytop, len) { return '<div class="wf" style="left:' + xp.toFixed(2) + "%;top:" + ytop + "px;height:" + len + 'px"></div>'; }

    var CUBE_TOP = function (yb, shopH) { return yb - shopH - 30 * S; };
    var PWid = 66 * S / WW;                                           /* largeur du portail (fraction) */

    /* ---- titre et portail ---- */
    h += '<div class="slab ' + slabCls + '"><h1 class="tt">Grand Marché<br>Interdimensionnel</h1><p class="sb">Ici, les dimensions font leurs courses.</p></div>';
    h += '<div class="gate" data-k="q" role="button" aria-label="Portail interdimensionnel" style="left:50%;top:' + (PY - 6 * S - 66 * S) + "px;width:" + 66 * S + "px;height:" + 66 * S + 'px"><canvas id="gc" width="66" height="66"></canvas></div>';
    h += '<div class="hint" style="top:' + (PY - 80 * S - 40) + 'px">▼︎ faites défiler ▼︎</div>';
    h += cube(8, 300, 14 * S, 190, 0) + cube(92, 330, 12 * S, 45, 2) + cube(22, 440, 10 * S, 320, 4) + cube(80, 480, 16 * S, 270, 1);
    /* accueil : canards en toge */
    var cl = Math.max(.1, .5 - PWid / 2 - .1), cr2 = 1 - cl;
    h += duck(PY, 0, 0, 0, 4, true, cl, "Consul Quackus") + duck(PY, 0, 0, 1, 4, true, cr2, "Questeur Coincoin");
    if (WW >= 600) {
      h += duck(PY, 0, 0, 2, 1, false, .5 - PWid / 2 - .03, "Garde Cancanus") + duck(PY, 0, 0, 3, 1, false, .5 + PWid / 2 + .03, "Garde Palmipedus");
      h += duck(PY, 0, 0, 4, 3, false, cl - .08, "Scribe Plumus") + duck(PY, 0, 0, 2, 0, false, cr2 + .08) + duck(PY, 0, 0, 1, 0, false, cl - .15) + duck(PY, 0, 0, 3, 0, false, cr2 + .15);
    }
    h += duck(PY, .03, .97, 0, 0) + duck(PY, .03, .97, 3, 2) + duck(PY, .03, .97, 4, 3);
    h += palm(WW >= 600 ? 4.5 : 3.5, PY, true) + palm(WW >= 600 ? 95.5 : 96.5, PY, true) + lamp(WW >= 600 ? 12 : 17, PY) + lamp(WW >= 600 ? 88 : 83, PY);
    h += crystal(WW >= 600 ? 28 : 12, PY, 190, 18) + crystal(WW >= 600 ? 72 : 88, PY, 320, 18);
    h += waterfall(WW >= 600 ? 3 : 4, PY + 12 * S, 520);

    /* ---- les 9 terrasses de boutiques ---- */
    var shopW = 64 * S, hfw = shopW / 2 / WW * 100;
    for (i = 0; i < N; i++) {
      var t = TERR[i + 1], y = t.y, side = t.side, hu = t.hue, shp = SHOPS[i] || {}, vv = i % 3, xl = t.xl * 100, xr = t.xr * 100;
      var sx = side < 0 ? xl + (xr - xl) * .26 : xr - (xr - xl) * .26; sx = side < 0 ? Math.max(sx, xl + hfw + 1.5) : Math.min(sx, xr - hfw - 1.5);
      var sp = shopSp[vv][i], shopTop = y - (sp.h - 1) * S, ox = side < 0 ? xl + (xr - xl) * .76 : xl + (xr - xl) * .24;
      var door = 'left:' + (28 * S) + "px;top:" + (45 * S) + "px;width:" + (10 * S) + "px;height:" + (22 * S) + "px";
      h += '<div class="o st rv" data-k="s" data-i="' + i + '" style="--w:' + (sp.w * S) + "px;--h:" + (sp.h * S) + "px;--hu:" + hu + ";left:" + sx.toFixed(2) + "%;top:" + shopTop + 'px"><div class="s ' + sp.c + '" style="position:absolute;inset:0"></div><div class="dr" style="' + door + '"></div><div class="sg" style="top:' + (38 * S) + 'px">' + (shp.name || "Emplacement n° " + (i + 1)) + "<small>" + (shp.note || "boutique à venir") + "</small></div></div>";
      h += cube(sx, shopTop - 22 * S, 18 * S, hu, i) + cube(sx + (side < 0 ? 15 : -15) * (WW < 600 ? .6 : 1), shopTop - 8 * S, 11 * S, (hu + 60) % 360, i + 2) + cube(ox, y - 66 * S, 13 * S, (hu + 130) % 360, i + 4);
      h += lamp(sx - hfw - 1.6, y) + lamp(sx + hfw + 1.6, y);
      h += palm(xl + 9 / Wp * 100, y, i % 2 === 0) + palm(xr - 9 / Wp * 100, y, i % 2 === 1);
      h += crystal(ox, y, hu, 16 + (i % 3) * 5, null) + crystal(ox + (side < 0 ? -9 : 9) * (WW < 600 ? .8 : 1.4), y, (hu + 80) % 360, 12, null);
      if (vv === 0) h += O(spSt, "x", side < 0 ? 52 : 46, y, 'data-k="t"');
      if (vv === 1) h += fountain(side < 0 ? 58 : 38, y);
      if (vv === 2) h += O(spGong, "gg2", side < 0 ? 56 : 42, y, 'data-k="n"');
      h += duck(y, t.xl + .02, t.xr - .02, (i + 1) % 5, 0) + duck(y, t.xl + .02, t.xr - .02, (i + 3) % 5, i % 2 ? 3 : 0) + duck(y, t.xl + .02, t.xr - .02, (i + 2) % 5, 2);
      h += duck(y, 0, 0, (i + 4) % 5, 2, false, side < 0 ? sx + hfw + 4 : sx - hfw - 4, "Marchand");
      if (i % 3 === 1) h += duck(y, t.xl + .04, t.xr - .04, 0, 0, false, null, null, true);
      if (i % 2 === 1) h += waterfall(side < 0 ? xl + 5 / Wp * 100 : xr - 12 / Wp * 100, y + 12 * S, 560);
      if (i % 2 === 0 && i > 0) h += waterfall(xr - 14 / Wp * 100, y + 12 * S, 480);
    }

    /* ---- place finale : fontaine des voeux, orgue de cristal ---- */
    h += fountain(50, YE) + O(spGong, "gg2", 22, YE, 'data-k="n"') + O(spSt, "x", 78, YE, 'data-k="t"');
    for (i = 0; i < 7; i++) h += crystal(14 + i * 12, YE, HU[(i * 2) % 9], 20 + (i % 3) * 3, i);
    h += palm(7, YE, true) + palm(93, YE, true) + palm(32, YE, false) + palm(68, YE, false) + lamp(40, YE) + lamp(60, YE) + lamp(WW >= 600 ? 16 : 19, YE) + lamp(WW >= 600 ? 84 : 81, YE);
    h += cube(50, YE - 58 * S, 20 * S, 190, 3) + cube(30, YE - 70 * S, 12 * S, 320, 1) + cube(70, YE - 70 * S, 12 * S, 45, 5);
    h += '<div class="bn" style="top:' + (YE - 150 * S + 10) + 'px">Fin de l\'avenue<small>Les marchands arrivent bientôt…</small></div>';
    h += '<div class="endw" style="top:' + (YE + 20 * S) + 'px"><button type="button" class="pbtn" id="end">◀︎ Retourner à la gare</button></div>';
    for (i = 0; i < 6; i++) h += duck(YE, .06, .94, i % 5, i % 3 === 0 ? 3 : 0);
    h += duck(YE, .06, .94, 0, 0, false, null, null, true);
    /* esprits-lumieres */
    for (i = 0; i < 9; i++) { wisps.push({ x0: rnd(.1, .9), y0: rnd(300, YE), a: rnd(40, 160), ph: rnd(0, 6.28), sp: rnd(.3, .8), el: null }); h += '<div class="wp s ' + spWisp.c + '" data-k="w" data-i="' + i + '"></div>'; }

    /* ============================================================
       ASSEMBLAGE DU DOM
       ============================================================ */
    var UI = '<button type="button" class="pbtn" id="back">◀︎ Retour</button><button id="mus" aria-label="Son" title="Son">🔊</button><div id="gg"><i id="gf"></i></div><button type="button" class="pbtn" id="up" hidden>▲ Haut</button>' +
      '<div id="tt"></div><div id="dg" hidden><div id="dn"></div><div id="dt"></div><div class="row"><button type="button" class="pbtn" id="dx">Suivant ></button></div></div><div id="fl"></div><div id="fade" class="on"></div>';
    root.innerHTML = "<style>" + CSS + DYN.join("") + '</style><div id="mk" style="--p:' + S + 'px"><canvas id="skyc" class="fx"></canvas><div id="world" style="height:' + HW + 'px"><canvas id="mid"></canvas>' + h + '</div><canvas id="fogc" class="fx"></canvas><canvas id="spk" class="fx"></canvas>' + UI + "</div>";

    var box = $("mk"), world = $("world"), skc = $("skyc"), fogc = $("fogc"), spk = $("spk"), gcv = $("gc");
    midc = $("mid");
    var skx = skc.getContext("2d"), fgx = fogc.getContext("2d"), spx = spk.getContext("2d"), gx = gcv.getContext("2d"), gim = gx.createImageData(66, 66), skyBase = document.createElement("canvas");
    var PT = [], W = WW, stars = [];
    root.querySelectorAll(".dk").forEach(function (el) { var d = ds[+el.getAttribute("data-i")]; d.el = el; d.fl = el.querySelector(".fl"); d.bub = el.querySelector(".bub"); });
    root.querySelectorAll(".wp").forEach(function (el) { wisps[+el.getAttribute("data-i")].el = el; });
    var stEls = [].slice.call(root.querySelectorAll(".st"));
    for (i = 0; i < 110; i++) stars.push({ x: Math.random(), y: Math.random() * .85, ph: rnd(0, 6.28), c: Math.random() < .2 ? "#a5f3fc" : "#fff" });

    /* ---- decor lointain : iles, nuages, anneaux ---- */
    var ISL = [], CLD = [], FOG = [], GUL = [], kinds = [0, 1, 2, 3, 0, 2, 1, 3, 0, 1, 3, 2];
    for (i = 0; i < 12; i++) {
      var iw = 46 + ((i * 13) % 24), icv = mkIsle(iw, kinds[i], 200 + i * 7, [190, 270, 45, 320, 150, 20][i % 6]), ipar = .1 + ((i * 37) % 22) / 100;
      ISL.push({ d: tint(icv, "#dfe8ff", .32), n: tint(icv, "#150c3a", .6), w: icv.width, h: icv.height, x: (i % 2 ? .66 : .02) + rnd(0, .26), par: ipar, base: (i / 12) * (HW * ipar + WH) + rnd(-80, 80), ph: rnd(0, 6.28) });
    }
    for (i = 0; i < 16; i++) {
      var cw = 44 + ((i * 17) % 64), chh = 15 + ((i * 5) % 13), ccv = mkCloud(cw, chh, i * 9 + 3), cpar = i < 8 ? .05 : .2;
      CLD.push({ d: ccv, n: tint(ccv, "#2c2260", .55), w: cw, x: Math.random(), vx: rnd(1.2, 4) * (cpar > .1 ? 1.6 : 1), par: cpar, base: rnd(0, HW * cpar + WH), back: i < 8 });
    }
    for (i = 0; i < 7; i++) { var fw = 100 + ((i * 29) % 70), fcv = mkCloud(fw, 30 + (i % 3) * 4, 700 + i * 5); FOG.push({ d: fcv, n: tint(fcv, "#2c2260", .55), w: fw, x: Math.random(), vx: rnd(3, 7), par: 1.3, base: rnd(200, HW * 1.3 + WH) }); }

    function lerp(a, b, f) { return a + (b - a) * f; }
    function buildSky(p) {
      var Wd = skyBase.width, H = skyBase.height, g = skyBase.getContext("2d"), st = [[[64, 150, 228], [238, 230, 252]], [[104, 74, 188], [255, 172, 144]], [[14, 10, 52], [68, 38, 126]]], pos = p * 2, ix = Math.min(1, Math.floor(pos)), f = pos - ix, b, nb = Math.ceil(H / 4), tp = [], bt = [], col = [], x, o = c;
      c = g; for (b = 0; b < 3; b++) { tp[b] = lerp(st[ix][0][b], st[ix + 1][0][b], f); bt[b] = lerp(st[ix][1][b], st[ix + 1][1][b], f); }
      for (b = 0; b < nb; b++) { var u = Math.pow(b / (nb - 1), 1.15); col[b] = "rgb(" + Math.round(lerp(tp[0], bt[0], u)) + "," + Math.round(lerp(tp[1], bt[1], u)) + "," + Math.round(lerp(tp[2], bt[2], u)) + ")"; }
      for (b = 0; b < nb; b++) {
        R(0, b * 4, Wd, 4, col[b]);
        if (b > 0) for (x = b & 1; x < Wd; x += 2) { P(x, b * 4, col[b - 1]); P(x + 1 - 2 * ((b + 1) & 1) * 0, b * 4 - 1, col[b]); }
      }
      c = o;
    }
    function skyHaloHue(p) { return Math.round(p * 28 + dimC * 70); }

    /* ---- portail : tourbillon en pixels ---- */
    function hsl2rgb(hh, s, l) { hh = ((hh % 360) + 360) % 360 / 360; var q = l < .5 ? l * (1 + s) : l + s - l * s, pp = 2 * l - q; function f(t) { t = (t + 1) % 1; return t < 1 / 6 ? pp + (q - pp) * 6 * t : t < .5 ? q : t < 2 / 3 ? pp + (q - pp) * (2 / 3 - t) * 6 : pp; } return [Math.round(f(hh + 1 / 3) * 255), Math.round(f(hh) * 255), Math.round(f(hh - 1 / 3) * 255)]; }
    var GPAL = [], gpHue = -1;
    function hexRGB(h2) { return [parseInt(h2.substr(1, 2), 16), parseInt(h2.substr(3, 2), 16), parseInt(h2.substr(5, 2), 16)]; }
    var PSR = PS.map(hexRGB), GDR = GD.map(hexRGB);
    function drawGate(tm) {
      var hb = Math.round(250 + dimC * 55) % 360, d = gim.data, x, y, dx, dy, r, a, i2, v, col, s;
      if (hb !== gpHue) { gpHue = hb; GPAL = [hsl2rgb(hb, .7, .16), hsl2rgb(hb, .8, .3), hsl2rgb(hb + 10, .85, .46), hsl2rgb(hb - 40, .9, .62), hsl2rgb(hb - 70, 1, .8), [255, 255, 255]]; }
      for (y = 0; y < 66; y++) for (x = 0; x < 66; x++) {
        dx = x - 32.5; dy = y - 32.5; r = Math.sqrt(dx * dx + dy * dy); i2 = (y * 66 + x) * 4;
        if (r > 33) { d[i2 + 3] = 0; continue; }
        a = Math.atan2(dy, dx);
        if (r < 22) {
          v = Math.sin(a * 3 + r * .5 - tm * 2.4) * .5 + .5; v = v * .7 + (1 - r / 22) * .6 + (((x + y) & 1) ? .04 : -.04); col = GPAL[Math.max(0, Math.min(5, Math.floor(v * 4.2)))];
          if (r < 3.2) col = GPAL[5];
        } else if (r < 28.5) {
          s = (dx + dy) / r; col = s < -.35 ? PSR[0] : s < .25 ? PSR[1] : s < .7 ? PSR[2] : PSR[3];
          if (((Math.floor((a + Math.PI) * 16 / 6.2832)) % 2) === 0 && ((x + y) % 5 === 0)) col = PSR[4];
          if (r > 24 && r < 26.5 && Math.sin(a * 8 - tm * 2.6) > .55) col = GPAL[4];
          if (r < 22.8) col = GPAL[1];
        } else if (r < 30.5) { col = (Math.floor((a + Math.PI) * 24 / 6.2832) % 4 === 0) ? GDR[0] : GDR[1]; if (r > 29.8) col = GDR[2]; }
        else col = [31, 21, 54];
        if (r > 22 && r < 24 && col !== GPAL[1]) col = PSR[4];
        d[i2] = col[0]; d[i2 + 1] = col[1]; d[i2 + 2] = col[2]; d[i2 + 3] = 255;
      }
      gx.putImageData(gim, 0, 0);
    }

    /* ---- etincelles ---- */
    function burst(px, py, hu) { var x = px / S, y = py / S, n; for (n = 0; n < 18; n++) PT.push({ x: x, y: y, r: Math.random() < .3 ? 2 : 1, vx: rnd(-1.2, 1.2), vy: rnd(-1.6, .4), hu: hu, life: 34 }); }
    function rs() {
      var w = Math.ceil(innerWidth / S), hh2 = Math.ceil(innerHeight / S);
      skc.width = fogc.width = spk.width = skyBase.width = w; skc.height = fogc.height = spk.height = skyBase.height = hh2; W = world.clientWidth || innerWidth; lastSkyKey = "";
      paintMid();
    }

    /* ============================================================
       INTERFACE
       ============================================================ */
    function toast(t) { var e = $("tt"); e.textContent = t; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove("on"); }, 2600); }
    function say(d, t) { var b = d.bub; if (!b) return; b.textContent = t; b.classList.add("on"); clearTimeout(d.bt); d.bt = setTimeout(function () { b.classList.remove("on"); }, 2800); }
    function typeIn(txt) { clearInterval(tyT); var n = 0, e = $("dt"); typing = 1; e.classList.add("ty"); tyT = setInterval(function () { n++; e.textContent = txt.slice(0, n); if (n % 3 === 0) tone(380 + rnd(0, 80), 25, .02); if (n >= txt.length) { clearInterval(tyT); typing = 0; e.classList.remove("ty"); } }, 24); }
    function intro() { var Ln = INTRO[iStep]; $("dg").hidden = false; $("dn").textContent = Ln[0]; $("dx").textContent = iStep < INTRO.length - 1 ? "Suivant >" : "À moi les cubes !"; curTxt = Ln[1]; typeIn(Ln[1]); }
    $("dx").onclick = function () { ac(); if (typing) { clearInterval(tyT); typing = 0; $("dt").textContent = curTxt; $("dt").classList.remove("ty"); return; } if (iStep < INTRO.length - 1) { iStep++; intro(); } else $("dg").hidden = true; };
    function flash(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, ms); }
    var cocoN = 0;

    world.addEventListener("click", function (e) {
      ac(); var t = e.target.closest("[data-k]"); if (!t) return;
      var k = t.getAttribute("data-k"), r = t.getBoundingClientRect(), px = r.left + r.width / 2, py = r.top + r.height / 2, d, n;
      if (k === "d" || k === "g") {
        d = ds[+t.getAttribute("data-i")];
        if (k === "g") { grom(); say(d, pick(["Grom.", "Grom ? Grom.", "…Pierre.", "Je suis un golem. Je garde. Grom."])); flash(world, "shake", 500); }
        else { quack(rnd(.8, 1.3), .06); say(d, d.nm && Math.random() < .4 ? "Coin ! Je suis " + d.nm + "." : pick(LINES)); }
        flash(t, "hop", 520);
        if (d.nm === "Consul Quackus") { iStep = 0; intro(); }
      } else if (k === "c") {
        var cb = t.querySelector(".cb"); flash(cb, "fast", 1300);
        chime(r.left / 60 + r.top / 90, .07); burst(px, py, +getComputedStyle(t).getPropertyValue("--hu") || 190);
      } else if (k === "s") {
        n = +t.getAttribute("data-i"); var s = SHOPS[n]; chime(n, .07); tone(1400, 80, .03, "square"); burst(px, py, 45);
        if (s && s.onClick) s.onClick(n); else toast("Emplacement n° " + (n + 1) + " : un marchand s'y installera bientôt…");
      } else if (k === "x") {
        n = t.getAttribute("data-n"); n = n === "" || n == null ? Math.floor(px / innerWidth * 9) : +n; chime(n, .09); tone(PEN[((n % 9) + 9) % 9] * 2, 900, .02, "sine", 0, .12);
        flash(t, "ping", 600); burst(px, py - r.height * .25, 150 + n * 30);
      } else if (k === "p") {
        flash(t, "sh", 700); thud(); n = cocoN++ % 6; var hh3 = +t.getAttribute("data-h"), cc = document.createElement("div");
        cc.className = "coco s " + spCoco.c; cc.style.left = (r.left - world.getBoundingClientRect().left + r.width / 2 + rnd(-3, 3) * S) + "px"; cc.style.top = (r.top - world.getBoundingClientRect().top + 12 * S) + "px"; cc.style.setProperty("--fall", (hh3 * .7) + "px");
        world.appendChild(cc); setTimeout(function () { thud(); tone(300, 60, .03, "square", 120); }, 720); setTimeout(function () { cc.remove(); }, 1000);
        toast(pick(["Une noix de coco ! Elle vient de l'île des yoleyole.", "Bonk. Les coco sont sacrées ici.", "Ne les mangez pas : elles sont décoratives.", "Aloha, voyageur !"]));
      } else if (k === "f") {
        splash(); flash(t, "big", 1100); burst(px, py, 190); toast("Plouf ! Un vœu a été exaucé… peut-être.");
      } else if (k === "n") {
        gong(); flash(t, "ring", 1800); flash(world, "shake", 500); burst(px, py, 45); toast("BONNNG ! Tout le marché a entendu.");
        ds.forEach(function (dd) { if (!dd.gl && dd.el && Math.abs(dd.y - (box.scrollTop + box.clientHeight / 2)) < box.clientHeight) { say(dd, pick(["BONG !", "Par Gertrude !", "Coin ?!"])); dd.el.classList.remove("hop"); void dd.el.offsetWidth; dd.el.classList.add("hop"); } });
      } else if (k === "l") {
        nz(220, .05, 3000, 800, "highpass"); tone(220, 160, .03, "sawtooth", 100); burst(px, py - r.height * .3, 30); toast("Le feu de rune crépite.");
      } else if (k === "t") {
        tone(330, 400, .05, "triangle"); tone(220, 500, .04, "triangle", 0, .15); toast("Statue du Consul Fondateur Quackus Ier — « Coin. »");
      } else if (k === "w") {
        n = wisps[+t.getAttribute("data-i")]; tone(1300, 110, .05, "sine", 300); tone(2000, 90, .02, "sine", 800, .06); burst(px, py, 190); n.ph += 3;
        toast(pick(["Pop ! Un esprit-lumière.", "Il reviendra, ils reviennent toujours.", "Cet esprit venait de la dimension n° " + (dim + 3) + "."]));
      } else if (k === "q") {
        dim++; whoosh(); $("fl").classList.add("on"); setTimeout(function () { $("fl").classList.remove("on"); }, 350); burst(px, py, 270);
        toast("Les dimensions se décalent… (dimension n° " + (dim + 1) + ")");
        ds.forEach(function (dd) { if (dd.el && !dd.gl && Math.random() < .4) say(dd, "!"); });
      }
    });
    $("mus").onclick = function () { on = !on; this.textContent = on ? "🔊" : "🔇"; this.classList.toggle("off", !on); if (master) master.gain.value = on ? .55 : 0; };
    $("up").onclick = function () { tone(880, 60, .05, "square", 660); box.scrollTo({ top: 0, behavior: "smooth" }); };
    $("back").onclick = $("end").onclick = function () { tone(880, 60, .06, "square", 660); leave(); };
    var unlock = function () { if (alive) { ac(); ambient(); if (!musT) music(); } }, onKey = function (e) { if (e.key === "Escape") leave(); };
    addEventListener("pointerdown", unlock); addEventListener("keydown", unlock); addEventListener("keydown", onKey); addEventListener("resize", rs);
    function leave() { if (!alive) return; $("fade").classList.add("on"); setTimeout(close, 480); }
    function close() {
      if (!alive) return; alive = 0; cancelAnimationFrame(raf); clearTimeout(schT); clearTimeout(musT); clearInterval(tyT);
      removeEventListener("pointerdown", unlock); removeEventListener("keydown", unlock); removeEventListener("keydown", onKey); removeEventListener("resize", rs);
      try { if (A) A.close(); } catch (e) {}
      host.remove(); document.documentElement.style.overflow = oH; document.body.style.overflow = oB;
      if (onClose) onClose();
    }

    /* ============================================================
       BOUCLE DE VIE
       ============================================================ */
    var lastGate = 0, night = 0, skyP = 0, nextGull = 4;
    function loop(ts) {
      if (!alive) return; raf = requestAnimationFrame(loop);
      var sc = box.scrollTop, vh = box.clientHeight, tm = ts / 1000, q, p, d, g, i2, x, y, wd, ww2 = Wp;
      /* personnages */
      for (q = 0; q < ds.length; q++) {
        d = ds[q]; if (!d.el) continue;
        if (d.x === null || d.still) {
          if (d.still) { var nx = d.xp * W - d.w / 2; if (d.x !== nx) { d.x = nx; d.el.style.transform = "translateX(" + nx.toFixed(1) + "px)"; } d.dir = d.xp < .5 ? 1 : -1; if (d.pd !== d.dir) { d.fl.style.transform = d.dir < 0 ? "scaleX(-1)" : ""; d.pd = d.dir; } continue; }
          var lo0 = d.a * W, hi0 = d.b * W - d.w; d.x = lo0 + Math.random() * Math.max(1, hi0 - lo0); d.el.style.transform = "translateX(" + d.x.toFixed(1) + "px)";
        }
        if (d.y < sc - 160 || d.y - d.hh > sc + vh + 160) { if (d.wk) { d.el.classList.remove("walk"); d.wk = false; } continue; }
        var lo = d.a * W, hi = d.b * W - d.w;
        if (d.wait > 0) d.wait--;
        else { d.x += d.dir * d.sp; if (d.x < lo) { d.x = lo; d.dir = 1; } else if (d.x > hi) { d.x = hi; d.dir = -1; } if (Math.random() < .004) d.wait = (60 + Math.random() * 240) | 0; }
        if (d.px !== d.x || d.pd !== d.dir) { d.el.style.transform = "translateX(" + d.x.toFixed(1) + "px)"; d.fl.style.transform = d.dir < 0 ? "scaleX(-1)" : ""; d.px = d.x; d.pd = d.dir; }
        var wk = d.wait === 0; if (wk !== d.wk) { d.el.classList.toggle("walk", wk); d.wk = wk; }
      }
      if (--sayT <= 0) { sayT = (160 + Math.random() * 380) | 0; var vis = ds.filter(function (dd) { return dd.el && !dd.gl && dd.y > sc + 60 && dd.y - dd.hh < sc + vh; }); if (vis.length) say(pick(vis), pick(LINES)); }
      /* esprits-lumieres */
      for (q = 0; q < wisps.length; q++) { g = wisps[q]; if (!g.el) continue; y = g.y0 + Math.sin(tm * g.sp + g.ph) * g.a; if (y < sc - 80 || y > sc + vh + 80) continue; x = (g.x0 + .08 * Math.sin(tm * g.sp * .7 + g.ph * 2)) * W + Math.cos(tm * g.sp * 1.3 + g.ph) * 60; g.el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; }
      /* portail */
      if (ts - lastGate > 80 && PY - 70 * S < sc + vh && PY > sc - 60) { lastGate = ts; drawGate(tm); }
      /* defilement */
      if (sc !== lastSc) {
        lastSc = sc; $("gf").style.height = (100 * sc / Math.max(1, box.scrollHeight - vh)) + "%"; $("up").hidden = sc < 500; root.querySelector(".hint").style.opacity = sc > 80 ? 0 : 1;
        stEls.forEach(function (e) { if (!e.classList.contains("on") && e.offsetTop < sc + vh * .92) e.classList.add("on"); });
      }
      dimC += (dim - dimC) * .05; p = sc / Math.max(1, box.scrollHeight - vh); night = Math.max(0, Math.min(1, (p - .45) / .55)); box.style.setProperty("--n", night.toFixed(2));
      /* ciel */
      var key = Math.round(p * 40); if (key !== lastSkyKey) { lastSkyKey = key; buildSky(key / 40); }
      var hv = skyHaloHue(p); skc.style.filter = fogc.style.filter = "hue-rotate(" + (dimC * 70).toFixed(1) + "deg)";
      skx.globalAlpha = 1; skx.drawImage(skyBase, 0, 0);
      if (night > .04) for (q = 0; q < stars.length; q++) { g = stars[q]; skx.globalAlpha = night * (.45 + .55 * Math.sin(tm * 1.6 + g.ph)); skx.fillStyle = g.c; skx.fillRect(Math.floor(g.x * skc.width), Math.floor(g.y * skc.height), 1, 1); if (q % 9 === 0) { skx.fillRect(Math.floor(g.x * skc.width) - 1, Math.floor(g.y * skc.height), 3, 1); skx.fillRect(Math.floor(g.x * skc.width), Math.floor(g.y * skc.height) - 1, 1, 3); } }
      function drawSpr(ctx2, o, xs, ys, al) { if (xs > skc.width || xs + o.w < -4 || ys > skc.height || ys + o.h < -4) return; if (al < 1 - night) { } if (night < .98) { ctx2.globalAlpha = al * (1 - night); ctx2.drawImage(o.d, Math.round(xs), Math.round(ys)); } if (night > .02) { ctx2.globalAlpha = al * night; ctx2.drawImage(o.n, Math.round(xs), Math.round(ys)); } }
      function cloudAt(ctx2, cd, al) { var span = skc.width + cd.w * 2, xx = ((cd.x * span + cd.vx * tm) % span) - cd.w, yy = (cd.base - sc * cd.par) / S; drawSpr(ctx2, cd, xx, yy, al); }
      for (q = 0; q < CLD.length; q++) if (CLD[q].back) cloudAt(skx, CLD[q], .85);
      for (q = 0; q < ISL.length; q++) { g = ISL[q]; drawSpr(skx, g, g.x * skc.width, (g.base - sc * g.par) / S + Math.sin(tm * .5 + g.ph) * 3, .92); }
      for (q = 0; q < CLD.length; q++) if (!CLD[q].back) cloudAt(skx, CLD[q], .9);
      skx.globalAlpha = 1;
      /* nuages de premier plan + mouettes */
      fgx.clearRect(0, 0, fogc.width, fogc.height);
      for (q = 0; q < FOG.length; q++) cloudAt(fgx, FOG[q], .34);
      fgx.globalAlpha = 1;
      if (tm > nextGull) { nextGull = tm + rnd(9, 20); GUL.push({ x: -6, y: rnd(.1, .6) * fogc.height, vx: rnd(.35, .6), ph: rnd(0, 6) }); if (on) setTimeout(gull, 600); }
      for (q = GUL.length - 1; q >= 0; q--) {
        g = GUL[q]; g.x += g.vx; if (g.x > fogc.width + 8) { GUL.splice(q, 1); continue; }
        var gxp = Math.round(g.x), gyp = Math.round(g.y + Math.sin(tm * 1.5 + g.ph) * 2), up = Math.sin(tm * 6 + g.ph) > 0;
        fgx.fillStyle = night > .5 ? "#cfc6ee" : "#ffffff";
        fgx.fillRect(gxp, gyp, 1, 1); if (up) { fgx.fillRect(gxp - 1, gyp - 1, 1, 1); fgx.fillRect(gxp - 2, gyp - 2, 1, 1); fgx.fillRect(gxp + 1, gyp - 1, 1, 1); fgx.fillRect(gxp + 2, gyp - 2, 1, 1); }
        else { fgx.fillRect(gxp - 1, gyp, 1, 1); fgx.fillRect(gxp - 2, gyp + 1, 1, 1); fgx.fillRect(gxp + 1, gyp, 1, 1); fgx.fillRect(gxp + 2, gyp + 1, 1, 1); }
      }
      /* etincelles */
      spx.clearRect(0, 0, spk.width, spk.height);
      if (Math.random() < .25) PT.push({ x: rnd(0, spk.width), y: spk.height + 2, r: 1, vx: rnd(-.1, .1), vy: -rnd(.15, .5), hu: pick([170, 190, 270, 45]), life: 0, a: rnd(0, 6) });
      for (q = PT.length - 1; q >= 0; q--) {
        var s2 = PT[q];
        if (s2.life) { s2.x += s2.vx; s2.y += s2.vy; s2.vy += .06; s2.life--; if (!s2.life) { PT.splice(q, 1); continue; } spx.globalAlpha = s2.life / 34; }
        else { s2.a += .05; s2.y += s2.vy; s2.x += Math.sin(s2.a) * .15; if (s2.y < -2) { PT.splice(q, 1); continue; } spx.globalAlpha = .35 + .35 * Math.sin(s2.a * 3); }
        spx.fillStyle = "hsl(" + s2.hu + ",100%,78%)"; spx.fillRect(s2.x | 0, s2.y | 0, s2.r, s2.r);
      }
      spx.globalAlpha = 1;
    }

    wisps.forEach(function (g) { g.x0 = g.x0; });
    rs(); loop(0); sched();
    ac(); ambient(); music();
    setTimeout(function () { $("fade").classList.remove("on"); }, 60);
    setTimeout(function () { if (alive) intro(); }, 900);
  };
})();
