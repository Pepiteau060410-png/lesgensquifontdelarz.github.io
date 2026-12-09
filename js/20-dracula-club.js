/* ===== Dracula's Club : DJ Dracula (rythme) + Bar a sang (commandes) ===== */
(function () {
  if (window.__yyClubGames) return;
  var INK = "#0a0510";
  function load() { try { return JSON.parse(localStorage.getItem("yy_club_v1")) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem("yy_club_v1", JSON.stringify(o)); } catch (e) {} }
  var AC = null;
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} return AC; }
  function tone(f, d, type, v, when, slide) {
    var a = ac(); if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain(), t = when || a.currentTime;
      o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
      g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .03);
    } catch (e) {}
  }
  function mk(rows, pal, ink) {
    var w = rows[0].length, h = rows.length, c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2;
    var x = c.getContext("2d");
    function occ(a, b) { return a >= 0 && b >= 0 && a < w && b < h && rows[b][a] !== "."; }
    x.fillStyle = ink || INK;
    for (var b = -1; b <= h; b++) for (var a = -1; a <= w; a++) if (!occ(a, b) && (occ(a - 1, b) || occ(a + 1, b) || occ(a, b - 1) || occ(a, b + 1))) x.fillRect(a + 1, b + 1, 1, 1);
    for (b = 0; b < h; b++) for (a = 0; a < w; a++) { var ch = rows[b][a]; if (ch !== "." && pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(a + 1, b + 1, 1, 1); } }
    return c;
  }
  var DRAC = mk(["...KKKKKK...", "..KKKKKKKK..", "..KPPPPPPK..", "..PPEPPEPP..", "..PPPPPPPP..", "..PPWPPWPP..", "...PPPPPP...", ".RRKKPPKKRR.", "RRRKKRRKKRRR", "RRRKKKKKKRRR", "RRKKKKKKKKRR", "RKKKKKKKKKKR"],
    { K: "#1c1228", P: "#f0e4d2", E: "#ff2a4a", W: "#ffffff", R: "#c01a3c" });
  var VAMP = mk(["..KKKKK..", "..KPPPK..", "..PEPEP..", "..PWPWP..", "...PPP...", ".RKKPKKR.", "RKKKRKKKR", "RKKKRKKKR", ".KKKRKKK.", ".KKK.KKK.", "..PP.PP..", "..KK.KK.."],
    { K: "#241632", P: "#eadbc8", E: "#ff3050", W: "#ffffff", R: "#b81838" });
  var GHOST = mk(["..WWWWW..", ".WWWWWWW.", "WWBWWWBWW", "WWBWWWBWW", "WWWWOWWWW", "WWWWWWWWW", "WWWWWWWWW", "WWWWWWWWW", "WW.WW.WW."], { W: "#e6f0ff", B: "#1a1a2e", O: "#3a3a5a" });
  var DUCK = mk(["...YYY..", "..YYYYY.", "..YKYYOO", "..YYYYO.", ".YYYYY..", "YYYYYYY.", "YYYYYYY.", ".YYYYY..", "..O.O..."], { Y: "#ffd83a", K: "#1a1a1a", O: "#ff8a1e" });
  var PUMP = mk(["....G....", "..OOGOO..", ".OOOOOOO.", "OKOOOOOKO", "OOOOOOOOO", "OKOKOKOKO", ".OOOOOOO.", "..OOOOO.."], { O: "#ff8a1e", G: "#3a9a3a", K: "#2a1000" });

  /* ---------- coque commune ---------- */
  function shell(title, cssExtra, arenaCss, onClose) {
    var host = document.createElement("div"); host.id = "club-game-host"; document.body.appendChild(host);
    var sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}' +
      '.wrap{position:fixed;inset:0;z-index:2147483647;height:100dvh;background:radial-gradient(ellipse at 50% 0,#2a0c3a 0,#0c0414 70%);color:#f4efe3;font-family:"Courier New",Courier,monospace;display:flex;flex-direction:column;align-items:center;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;overflow-y:auto;overflow-x:hidden}' +
      '.top{width:100%;max-width:640px;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 6px}' +
      '.ttl{flex:1;text-align:center;font-weight:700;letter-spacing:.12em;color:#ff5fd0;text-shadow:0 0 8px #ff29c4;font-size:clamp(12px,3.6vw,17px)}' +
      '.st{min-width:84px;text-align:right;font-size:12px;letter-spacing:.06em;color:#ffe08a}' +
      'button{font:700 13px "Courier New",monospace;letter-spacing:.04em;color:#2b1d14;background:#f4efe3;border:3px solid #0a0510;box-shadow:3px 3px 0 #0a0510;padding:8px 12px;cursor:pointer;touch-action:pan-x pan-y;min-height:42px}' +
      'button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #0a0510}button.y{background:#ffd84a}button:focus-visible{outline:3px dashed #ffd84a;outline-offset:2px}' +
      '.arena{position:relative;flex:none;border:4px solid #0a0510;box-shadow:0 0 0 3px #5a2a70,0 0 24px rgba(255,41,196,.35);background:#000;' + arenaCss + '}' +
      'canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated;display:block;touch-action:none}' +
      '.fx{position:absolute;inset:0;pointer-events:none;overflow:hidden}' +
      '.ft{position:absolute;transform:translate(-50%,-50%);font-weight:700;font-size:clamp(12px,3.4vw,22px);letter-spacing:.06em;color:#fff;text-shadow:2px 0 #0a0510,-2px 0 #0a0510,0 2px #0a0510,0 -2px #0a0510;white-space:nowrap;animation:fl .8s ease-out forwards}' +
      '@keyframes fl{from{opacity:1;margin-top:0}to{opacity:0;margin-top:-30px}}' +
      '.panel{width:100%;max-width:640px;padding:8px 10px calc(10px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;flex:none}' +
      '.ov{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;background:rgba(8,2,14,.82);overflow-y:auto}.ov .say{width:100%}.ov .row{width:100%}.ov button.y{min-height:52px;font-size:15px;padding:10px 18px}' +
      '.say{background:#f7f3ea;color:#2a2118;border:4px solid #0a0510;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,5px 5px 0 #0a0510;padding:10px 14px;font-family:Georgia,serif;font-size:clamp(14px,3.8vw,17px);line-height:1.5}' +
      '.say b{display:block;font:700 12px "Courier New",monospace;letter-spacing:.14em;color:#a3241a;text-transform:uppercase;margin-bottom:4px}' +
      '.row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}' +
      cssExtra + '</style>' +
      '<div class="wrap" role="dialog" aria-modal="true" aria-label="' + title + '"><div class="top"><button id="quit" type="button">←︎ Club</button><div class="ttl">' + title + '</div><div class="st" id="st"></div></div>' +
      '<div class="arena" id="ar"><canvas id="cv"></canvas><div class="fx" id="fx"></div><div class="ov" id="ov" hidden></div></div><div class="panel" id="panel"></div></div>';
    var S = { alive: true, raf: 0, timers: [], keys: null };
    var oH = document.documentElement.style.overflow, oB = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    S.$ = function (id) { return sh.getElementById(id); };
    S.later = function (fn, ms) { S.timers.push(setTimeout(function () { if (S.alive) fn(); }, ms)); };
    S.ftext = function (txt, xp, yp, col) { var d = document.createElement("div"); d.className = "ft"; d.textContent = txt; d.style.left = xp + "%"; d.style.top = yp + "%"; if (col) d.style.color = col; S.$("fx").appendChild(d); setTimeout(function () { d.remove(); }, 850); };
    function onKey(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); S.close(); return; } if (S.keys) S.keys(e); }
    document.addEventListener("keydown", onKey, true);
    S.close = function () {
      if (!S.alive) return; S.alive = false; cancelAnimationFrame(S.raf); S.timers.forEach(clearTimeout);
      if (S.onStop) try { S.onStop(); } catch (e) {}
      document.removeEventListener("keydown", onKey, true); host.remove();
      document.documentElement.style.overflow = oH; document.body.style.overflow = oB;
      if (onClose) try { onClose(); } catch (e) {}
    };
    S.ov = function (html) { var o = S.$("ov"); if (html == null) { o.hidden = true; o.innerHTML = ""; } else { o.hidden = false; o.innerHTML = html; } return o; };
    S.$("quit").onclick = S.close;
    S.cv = S.$("cv"); S.g = S.cv.getContext("2d"); S.g.imageSmoothingEnabled = false; S.panel = S.$("panel");
    return S;
  }

  /* =====================================================================
     DJ DRACULA
     ===================================================================== */
  function startDJ(onClose) {
    var LW = 96, LH = 150, HITY = 122, FALL = 1500, BPM = 124, BEAT = 60000 / BPM;
    var S = shell("DJ DRACULA", "", "width:max(min(100vw,300px),min(100vw,calc((100dvh - 90px) * 0.64),640px));aspect-ratio:96/150", onClose);
    var cv = S.cv, g = S.g; cv.width = LW; cv.height = LH;
    var COLS = ["#ff4fd0", "#4fd8ff", "#ffe14f", "#9b5cff"], LABELS = ["D", "F", "J", "K"];
    function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function blit(s, x, y) { g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height)); }

    var best = load().dj || { score: 0, rank: "-" };
    var notes = [], G = { phase: "intro", t0: 0, score: 0, combo: 0, maxc: 0, crowd: 60, perf: 0, good: 0, miss: 0, flash: [0, 0, 0, 0], parts: [], nextBeat: 0, total: 0 };

    function buildNotes() {
      var seed = (Date.now() / 1000 | 0) % 997 + 7;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      notes = []; var last = -1, beats = 80, i;
      for (i = 4; i < beats; i++) {
        var density = i < 16 ? .75 : (i < 40 ? .9 : 1);
        if (rnd() < density) {
          var ln = Math.floor(rnd() * 4); if (ln === last) ln = (ln + 1 + Math.floor(rnd() * 3)) % 4; last = ln;
          notes.push({ t: i * BEAT, lane: ln, hit: false, done: false });
          if (i >= 24 && rnd() < .18) { var l2 = (ln + 1 + Math.floor(rnd() * 3)) % 4; notes.push({ t: i * BEAT, lane: l2, hit: false, done: false }); }
        }
        if (i >= 12 && rnd() < (i < 40 ? .3 : .45)) { var l3 = Math.floor(rnd() * 4); notes.push({ t: i * BEAT + BEAT / 2, lane: l3, hit: false, done: false }); }
      }
      notes.sort(function (a, b) { return a.t - b.t; });
      G.total = notes.length;
    }

    function status() { S.$("st").textContent = G.score + " pts"; }
    function showIntro() {
      G.phase = "intro";
      S.ov('<div class="say"><b>Dracula</b>Les platines sont a toi ! Tape sur la bonne piste quand la note touche la ligne. Garde la salle chaude : si elle se vide, c\'est fini. (Touches D F J K, ou touche directement la piste.)<br><small>Record : ' + best.score + ' pts, rang ' + best.rank + '</small></div><div class="row"><button id="go" class="y" type="button">Lancer la musique</button></div>');
      S.$("go").onclick = start;
    }
    var beatIdx = 0;
    function schedule() {
      var a = ac(); if (!a) return;
      var now = performance.now() - G.t0, ahead = now + 350;
      while (G.nextBeat * BEAT < ahead) {
        var b = G.nextBeat, when = a.currentTime + (b * BEAT - now) / 1000;
        if (when > a.currentTime - .05) {
          tone(120, .16, "sine", .14, when, 40);                                   /* kick */
          if (b % 2 === 1) tone(8000, .04, "square", .012, when + BEAT / 2000);   /* hat */
          if (b >= 4 && (b % 4 === 1 || b % 4 === 3)) { tone(300, .1, "sawtooth", .035, when, 150); }  /* clap */
          if (b >= 4) { var bass = [55, 55, 65.4, 49][(b >> 1) % 4]; tone(bass, BEAT / 1000 * .9, "sawtooth", .05, when); }
          if (b >= 8 && b % 2 === 0) { var lead = [440, 523, 659, 523][(b >> 1) % 4]; tone(lead, .18, "square", .018, when + BEAT / 2000); }
          if (b < 4) tone(880, .05, "square", .04, when);
        }
        G.nextBeat++;
      }
    }
    function start() {
      ac(); buildNotes();
      G.phase = "play"; G.t0 = performance.now() + 300; G.score = 0; G.combo = 0; G.maxc = 0; G.crowd = 60; G.perf = G.good = G.miss = 0; G.nextBeat = 0; G.parts = []; status();
      S.ov(null); S.panel.innerHTML = "";
    }
    function judge(lane) {
      if (G.phase !== "play") return;
      var now = performance.now() - G.t0, bestN = null, bd = 1e9;
      for (var i = 0; i < notes.length; i++) { var n = notes[i]; if (n.lane !== lane || n.done) continue; var d = Math.abs(n.t - now); if (d < bd) { bd = d; bestN = n; } if (n.t - now > 200) break; }
      G.flash[lane] = 1;
      if (!bestN || bd > 150) { tone(180, .06, "square", .02); return; }
      bestN.done = true; bestN.hit = true;
      var perfect = bd <= 70;
      if (perfect) { G.perf++; G.crowd = Math.min(100, G.crowd + 3); S.ftext("PARFAIT !", (lane * 24 + 12) / LW * 100, 76, "#ffe14f"); }
      else { G.good++; G.crowd = Math.min(100, G.crowd + 1.4); S.ftext("Bien", (lane * 24 + 12) / LW * 100, 76, "#9af08a"); }
      G.combo++; G.maxc = Math.max(G.maxc, G.combo);
      var mult = Math.min(4, 1 + Math.floor(G.combo / 10));
      G.score += (perfect ? 100 : 50) * mult; status();
      tone(perfect ? 1046 : 784, .08, "triangle", .04);
      for (var k = 0; k < 8; k++) G.parts.push({ x: lane * 24 + 12, y: HITY + 4, vx: (Math.random() - .5) * 2.4, vy: -Math.random() * 2, l: 16 + Math.random() * 10, c: COLS[lane] });
    }
    cv.addEventListener("pointerdown", function (e) { e.preventDefault(); var r = cv.getBoundingClientRect(); var x = (e.clientX - r.left) / r.width * LW; judge(Math.max(0, Math.min(3, Math.floor(x / 24)))); });
    S.keys = function (e) { var m = { d: 0, D: 0, f: 1, F: 1, j: 2, J: 2, k: 3, K: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 }[e.key]; if (m !== undefined && !e.repeat) { e.preventDefault(); judge(m); } };

    function finish(failed) {
      if (G.phase === "end") return; G.phase = "end";
      var acc = G.total ? (G.perf + G.good * .5) / G.total : 0, pct = Math.round(acc * 100);
      var rank = failed ? "C" : (pct >= 92 ? "S" : (pct >= 80 ? "A" : (pct >= 60 ? "B" : "C")));
      var rec = G.score > best.score; if (rec) { best = { score: G.score, rank: rank }; var o = load(); o.dj = best; save(o); }
      var msg = failed ? "La salle s'est videe... Dracula soupire : « Meme les fantomes sont partis. »" : (rank === "S" ? "La salle hurle ! Dracula te nomme DJ officiel du club." : (rank === "A" ? "Superbe set ! Les vampires reclament un rappel." : (rank === "B" ? "Pas mal : la piste a bien danse." : "Un peu mou, mais les canards ont aime.")));
      S.ov('<div class="say"><b>' + (failed ? "Salle vide" : "Fin du set - Rang " + rank) + '</b>' + msg + '<br><small>' + G.score + ' pts' + (rec ? ' (NOUVEAU RECORD)' : '') + ' - Parfaits ' + G.perf + ', bien ' + G.good + ', rates ' + G.miss + ', meilleur enchainement ' + G.maxc + ' - precision ' + pct + '%</small></div><div class="row"><button id="again" class="y" type="button">Rejouer</button><button id="no" type="button">Retour</button></div>');
      S.$("again").onclick = function () { showIntro(); }; S.$("no").onclick = S.close;
      [523, 659, 784, 1046].forEach(function (f, i) { S.later(function () { tone(f, .15, failed ? "sawtooth" : "square", .05); }, i * 120); });
      if (failed) { tone(200, .5, "sawtooth", .06, null, 60); }
    }

    var ballT = 0;
    function draw(t) {
      var now = G.phase === "play" ? performance.now() - G.t0 : 0, beat = G.phase === "play" ? (now / BEAT) % 1 : (t / 600) % 1, pulse = Math.max(0, 1 - beat * 2.2);
      R(0, 0, LW, LH, "#0e0518");
      for (var y = 0; y < LH; y += 6) R(0, y, LW, 1, "#150826");
      /* pistes */
      for (var l = 0; l < 4; l++) {
        var x0 = l * 24;
        g.globalAlpha = .1 + .08 * pulse + .25 * G.flash[l]; R(x0, 30, 24, LH - 30, COLS[l]); g.globalAlpha = 1;
        R(x0, 30, 1, LH - 30, "#2a1240"); if (G.flash[l] > 0) G.flash[l] = Math.max(0, G.flash[l] - .08);
      }
      R(95, 30, 1, LH - 30, "#2a1240");
      /* DJ + boule */
      R(48, 0, 1, 8, "#8a7f99"); for (var dy = -5; dy <= 5; dy++) for (var dx = -5; dx <= 5; dx++) if (dx * dx + dy * dy <= 26) R(48 + dx, 14 + dy, 1, 1, ((dx + dy + Math.floor(t / 200)) & 1) ? "#fff" : "#8a94b8");
      R(30, 26, 36, 4, "#2a1a3a"); R(30, 26, 36, 1, "#ff4fd0");
      blit(DRAC, 48, 26 - Math.round(pulse * 1.5) + 1);
      R(34, 21, 4, 4, "#0a0510"); R(58, 21, 4, 4, "#0a0510");
      /* jauge de salle */
      R(0, 144, LW, 6, "#150826"); var ch = Math.round(LW * G.crowd / 100); R(0, 145, ch, 4, G.crowd < 25 ? "#ff3a3a" : (G.crowd < 55 ? "#ffe14f" : "#3aff7a"));
      /* notes */
      if (G.phase === "play") {
        for (var i = 0; i < notes.length; i++) {
          var n = notes[i]; if (n.done && n.hit) continue;
          var ny = HITY - (n.t - now) / FALL * (HITY - 6); if (ny < 24) { if (n.t - now > FALL) break; continue; } if (ny > LH + 8) continue;
          var nx = n.lane * 24;
          R(nx + 1, ny - 4, 22, 12, INK); R(nx + 2, ny - 3, 20, 10, COLS[n.lane]); R(nx + 2, ny - 3, 20, 3, "#ffffff55".length ? "rgba(255,255,255,.45)" : "#fff");
        }
      }
      /* receptrices */
      for (l = 0; l < 4; l++) {
        var rx = l * 24; R(rx + 1, HITY - 4, 22, 12, INK); R(rx + 2, HITY - 3, 20, 10, "#1a0c28"); R(rx + 2, HITY - 3, 20, 2, COLS[l]); R(rx + 2, HITY + 5, 20, 2, COLS[l]);
        if (G.flash[l] > 0) { g.globalAlpha = G.flash[l]; R(rx + 2, HITY - 3, 20, 10, "#fff"); g.globalAlpha = 1; }
      }
      /* particules */
      for (var p = G.parts.length - 1; p >= 0; p--) { var q = G.parts[p]; q.x += q.vx; q.y += q.vy; q.vy += .1; q.l--; R(q.x, q.y, 2, 2, q.c); if (q.l <= 0) G.parts.splice(p, 1); }
      /* compteur */
      if (G.combo >= 5) { g.globalAlpha = .8; R(30, 134, 36, 9, INK); g.globalAlpha = 1; for (var c = 0; c < Math.min(10, G.combo / 5 | 0); c++) R(32 + c * 3, 138, 2, 2, "#ffe14f"); }
      if (G.phase === "intro") { g.globalAlpha = .5; R(0, 0, LW, LH, "#000"); g.globalAlpha = 1; }
    }
    function frame(ts) {
      if (!S.alive) return; S.raf = requestAnimationFrame(frame);
      if (G.phase === "play") {
        schedule();
        var now = performance.now() - G.t0, last = notes[notes.length - 1];
        for (var i = 0; i < notes.length; i++) { var n = notes[i]; if (!n.done && now - n.t > 150) { n.done = true; G.miss++; G.combo = 0; G.crowd = Math.max(0, G.crowd - 8); S.ftext("Rate", (n.lane * 24 + 12) / LW * 100, 82, "#ff7a7a"); } if (n.t - now > 400) break; }
        if (G.crowd <= 0) finish(true); else if (last && now > last.t + 900) finish(false);
      }
      draw(ts);
    }
    S.onStop = function () { };
    G.phase = "intro"; showIntro(); S.raf = requestAnimationFrame(frame);
  }

  /* =====================================================================
     BAR A SANG
     ===================================================================== */
  function startBar(onClose) {
    var LW = 120, LH = 96;
    var S = shell("BAR A SANG", '.ing{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}.ing button{padding:6px 1px;min-height:60px;font-size:clamp(9px,2.8vw,12px);line-height:1.2;display:flex;flex-direction:column;align-items:center;gap:4px;box-shadow:2px 2px 0 #0a0510;border-width:2px}.ing i{display:block;width:20px;height:20px;border:2px solid #0a0510}.act{position:sticky;bottom:0;z-index:4;background:#0c0414;padding:6px 0 calc(6px + env(safe-area-inset-bottom));display:flex;gap:8px;justify-content:flex-end}.act button{min-height:50px}.act #srv{flex:1;font-size:16px}' +
      '.ord{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.ord span{display:inline-flex;align-items:center;gap:5px;border:2px solid #0a0510;background:#fff;padding:2px 7px;font:700 12px "Courier New",monospace}.ord i{width:12px;height:12px;border:2px solid #0a0510;display:inline-block}' +
      '.pat{height:10px;border:3px solid #0a0510;background:#2a1a2e;margin:6px 0 0}.pat s{display:block;height:100%;background:#3aff7a}' +
      '.mix{display:flex;gap:4px;align-items:center;min-height:22px;margin-top:6px}.mix i{width:20px;height:20px;border:2px solid #0a0510;display:inline-block}',
      "width:max(min(100vw,320px),min(100vw,calc((100dvh - 330px) * 1.25),620px));aspect-ratio:120/96", onClose);
    var cv = S.cv, g = S.g; cv.width = LW; cv.height = LH;
    function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function blit(s, x, y) { g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height)); }
    var ING = { sang: ["Sang", "#d81c3c"], nut: ["Nutella", "#7a4a2a"], mou: ["Mouche", "#3a3a48"], gla: ["Glacon", "#bfeaff"], cit: ["Citron", "#ffe14f"], eau: ["Eau benite", "#f4f4ff"] };
    var KEYS = ["sang", "nut", "mou", "gla", "cit", "eau"];
    var REC = [
      ["Nutella-Sang", ["sang", "nut"]], ["Mouche on the rocks", ["gla", "mou"]], ["Sang-ria", ["cit", "sang"]],
      ["Aracnus Express", ["nut", "mou", "sang"]], ["Le Cogito", ["gla", "cit", "eau"]], ["Canard enchante", ["eau", "cit", "gla"]],
      ["Le Dracula", ["sang", "sang", "gla"]], ["Citrouille Spritz", ["cit", "eau", "mou"]], ["Soupe de mouche glacee", ["mou", "mou", "gla"]], ["Le Jus de Joser", ["cit", "nut", "gla"]]
    ];
    var CUS = [[VAMP, "Un vampire"], [GHOST, "Un fantome"], [DUCK, "Un canard"], [PUMP, "Une citrouille"]];
    var best = load().bar || { score: 0, rank: "-" };
    var G = { phase: "intro", n: 0, lives: 3, score: 0, cust: null, glass: [], t0: 0, tmax: 22000, reveal: 0, mistakes: 0, done: 0, served: [] };
    var NCUST = 8;

    function hud() { S.$("st").textContent = G.score + " pts  " + "♥︎".repeat(G.lives); }
    function showIntro() {
      G.phase = "intro";
      S.panel.innerHTML = ""; S.ov('<div class="say"><b>Barman</b>Les clients commandent des cocktails absurdes. Ajoute les ingredients <u>dans l\'ordre</u>, puis sers. Au debut la recette reste affichee ; ensuite elle disparait : retiens-la ! 3 clients furieux et c\'est la porte.<br><small>Record : ' + best.score + ' pts, rang ' + best.rank + '</small></div><div class="row"><button id="go" class="y" type="button">Ouvrir le bar</button></div>');
      S.$("go").onclick = startGame;
    }
    function startGame() { ac(); G.n = 0; G.lives = 3; G.score = 0; G.mistakes = 0; G.done = 0; G.phase = "play"; S.ov(null); hud(); nextCust(); }
    function nextCust() {
      if (G.n >= NCUST) return end(true);
      var r = REC[Math.floor(Math.random() * REC.length)], c = CUS[Math.floor(Math.random() * CUS.length)];
      G.cust = { rec: r, spr: c[0], who: c[1], enter: performance.now() }; G.glass = []; G.n++; G.t0 = performance.now(); G.tmax = Math.max(13000, 22000 - G.n * 800);
      G.hide = G.n >= 3 ? performance.now() + 3800 : 0; G.reveal = 0;
      render(); tone(660, .1, "triangle", .04); tone(880, .1, "triangle", .04, AC ? AC.currentTime + .1 : 0);
    }
    function recipeHTML(show) {
      if (!show) return '<div class="ord"><span>? ? ?</span></div>';
      return '<div class="ord">' + G.cust.rec[1].map(function (k, i) { return '<span>' + (i + 1) + '. <i style="background:' + ING[k][1] + '"></i>' + ING[k][0] + '</span>'; }).join("") + '</div>';
    }
    function render() {
      var c = G.cust, show = !G.hide || performance.now() < G.hide || performance.now() < G.reveal;
      S.panel.innerHTML = '<div class="say"><b>' + c.who + ' (' + G.n + '/' + NCUST + ')</b>Un « ' + c.rec[0] + ' », s\'il vous plait !' + '<div id="rc">' + recipeHTML(show) + '</div><div class="pat"><s id="pt" style="width:100%"></s></div></div>' +
        '<div class="mix" id="mix"></div>' +
        '<div class="ing">' + KEYS.map(function (k) { return '<button type="button" data-k="' + k + '"><i style="background:' + ING[k][1] + '"></i>' + ING[k][0].split(" ")[0] + '</button>'; }).join("") + '</div>' +
        '<div class="act"><button id="rev" type="button">Revoir (-temps)</button><button id="clr" type="button">Vider</button><button id="srv" class="y" type="button">SERVIR</button></div>';
      S.panel.querySelectorAll(".ing button").forEach(function (b) { b.onclick = function () { add(b.getAttribute("data-k")); }; });
      S.$("clr").onclick = function () { G.glass = []; mix(); };
      S.$("srv").onclick = serve;
      S.$("rev").onclick = function () { if (!G.hide) return; G.reveal = performance.now() + 1800; G.t0 -= 2500; S.$("rc").innerHTML = recipeHTML(true); };
      mix();
    }
    function mix() { var m = S.$("mix"); if (m) m.innerHTML = G.glass.map(function (k) { return '<i style="background:' + ING[k][1] + '"></i>'; }).join("") || '<small style="opacity:.6">Verre vide</small>'; }
    function add(k) { if (G.phase !== "play" || G.glass.length >= 4) return; G.glass.push(k); tone(300 + G.glass.length * 90, .07, "triangle", .04); mix(); }
    function serve() {
      if (G.phase !== "play" || !G.cust) return;
      var want = G.cust.rec[1], ok = want.length === G.glass.length && want.every(function (k, i) { return G.glass[i] === k; });
      if (ok) {
        var left = Math.max(0, 1 - (performance.now() - G.t0) / G.tmax), pts = 100 + Math.round(left * 100);
        G.score += pts; G.done++; hud(); S.ftext("+" + pts, 50, 40, "#ffe14f"); [784, 988, 1175].forEach(function (f, i) { S.later(function () { tone(f, .1, "square", .05); }, i * 70); });
        G.cust = null; G.phase = "wait"; S.later(function () { G.phase = "play"; nextCust(); }, 700);
      } else {
        G.mistakes++; G.t0 -= 2500; G.glass = []; mix(); S.ftext("BEURK !", 50, 40, "#ff7a7a"); tone(160, .3, "sawtooth", .06, null, 70);
      }
    }
    function angry() {
      G.lives--; hud(); S.ftext("Il part furieux !", 50, 40, "#ff7a7a"); tone(220, .4, "sawtooth", .06, null, 70);
      G.cust = null; G.phase = "wait";
      if (G.lives <= 0) { S.later(function () { end(false); }, 800); return; }
      S.later(function () { G.phase = "play"; nextCust(); }, 800);
    }
    function end(completed) {
      G.phase = "end";
      var rank = !completed ? "C" : (G.score >= 1200 ? "S" : (G.score >= 900 ? "A" : (G.score >= 550 ? "B" : "C")));
      var rec = G.score > best.score; if (rec) { best = { score: G.score, rank: rank }; var o = load(); o.bar = best; save(o); }
      var msg = !completed ? "Trois clients furieux : Dracula te retire le tablier. Mais il te garde ta place pour demain." : (rank === "S" ? "Service legendaire ! Dracula t'offre un verre. De sang, evidemment." : (rank === "A" ? "Excellent service, les pourboires pleuvent." : (rank === "B" ? "Bon service, quelques verres un peu... originaux." : "Service passable. Les clients ont survecu.")));
      S.panel.innerHTML = ""; S.ov('<div class="say"><b>' + (completed ? "Fermeture du bar - Rang " + rank : "Tu es vire !") + '</b>' + msg + '<br><small>' + G.score + ' pts' + (rec ? ' (NOUVEAU RECORD)' : '') + ' - ' + G.done + ' cocktails servis, ' + G.mistakes + ' gaffes</small></div><div class="row"><button id="again" class="y" type="button">Rejouer</button><button id="no" type="button">Retour</button></div>');
      S.$("again").onclick = showIntro; S.$("no").onclick = S.close;
      [523, 659, 784].forEach(function (f, i) { S.later(function () { tone(f, .15, completed ? "square" : "sawtooth", .05); }, i * 120); });
    }

    function draw(t) {
      g.save(); g.translate(0, 16);
      R(0, -16, LW, LH + 16, "#241038");
      for (var y = -16; y < 44; y += 4) { R(0, y + 3, LW, 1, "#1a0a2a"); for (var x = (y / 4 % 2) ? 4 : 0; x < LW; x += 8) R(x, y, 1, 3, "#1a0a2a"); }
      /* etageres */
      [-6, 10, 26].forEach(function (sy, si) {
        R(6, sy + 7, 40, 1, "#8a5a38"); R(74, sy + 7, 40, 1, "#8a5a38");
        var cols = ["#ff3050", "#3af0a0", "#4fb0ff", "#ffd040", "#c060ff", "#ff8030"];
        for (var bx = 8, k = si * 2; bx < 44; bx += 5, k++) { R(bx, sy + 2, 3, 5, cols[k % 6]); R(bx + 1, sy, 1, 2, "#d8d8e8"); }
        for (bx = 76, k = si * 3; bx < 112; bx += 5, k++) { R(bx, sy + 2, 3, 5, cols[(k + 2) % 6]); R(bx + 1, sy, 1, 2, "#d8d8e8"); }
      });
      R(0, 44, LW, 36, "#3a2a48"); R(0, 44, LW, 2, "#5a3a68");
      g.globalAlpha = .5 + .4 * Math.sin(t / 300); R(0, 40, LW, 1, "#ff4fd0"); g.globalAlpha = 1;
      /* client */
      if (G.cust) {
        var c = G.cust, slide = Math.min(1, (performance.now() - c.enter) / 400), cx = 60, bob = Math.round(Math.sin(t / 250));
        blit(c.spr, -10 + (cx + 10) * slide, 52 + bob);
        var left = Math.max(0, 1 - (performance.now() - G.t0) / G.tmax);
        if (left < .3) { R(cx + 8, 28, 5, 5, "#ff3a3a"); R(cx + 9, 29, 3, 3, "#fff"); }
      }
      /* comptoir */
      R(0, 56, LW, 3, "#c89060"); R(0, 59, LW, 21, "#4a2a18"); for (var px = 6; px < LW; px += 14) R(px, 62, 10, 15, "#3a1e10");
      R(0, 77, LW, 3, "#c8a040");
      /* verre */
      var gx = 94, gy = 54;
      R(gx - 1, gy - 20, 14, 21, INK); R(gx, gy - 19, 12, 19, "#1a2a3a");
      var n = G.glass.length;
      for (var i = 0; i < n; i++) { var kk = G.glass[i], lh = Math.max(3, Math.floor(17 / Math.max(n, 3))), ly = gy - 1 - (i + 1) * lh; R(gx + 1, ly, 10, lh, ING[kk][1]); if (kk === "mou") { R(gx + 3, ly + 1, 2, 1, "#fff"); R(gx + 7, ly + 1, 2, 1, "#fff"); } if (kk === "gla") R(gx + 4, ly, 3, 2, "#fff"); }
      R(gx, gy - 19, 12, 1, "rgba(255,255,255,.4)"); R(gx - 1, gy + 1, 14, 2, "#8a8a98");
      /* bouteille / shaker deco */
      R(14, 40, 6, 16, INK); R(15, 41, 4, 14, "#d81c3c"); R(16, 38, 2, 3, "#d8d8e8");
      g.restore();
    }
    function frame(ts) {
      if (!S.alive) return; S.raf = requestAnimationFrame(frame);
      if (G.phase === "play" && G.cust) {
        var left = 1 - (performance.now() - G.t0) / G.tmax, pt = S.$("pt");
        if (pt) { pt.style.width = Math.max(0, left * 100) + "%"; pt.style.background = left < .3 ? "#ff3a3a" : (left < .6 ? "#ffe14f" : "#3aff7a"); }
        if (G.hide && performance.now() > G.hide && performance.now() > G.reveal && S.$("rc") && S.$("rc").textContent.indexOf("?") < 0) S.$("rc").innerHTML = recipeHTML(false);
        if (left <= 0) angry();
      }
      draw(ts);
    }
    S.keys = function (e) { var i = "123456".indexOf(e.key); if (i >= 0) add(KEYS[i]); else if (e.key === "Enter") serve(); else if (e.key === "Backspace") { G.glass = []; mix(); } };
    showIntro(); S.raf = requestAnimationFrame(frame);
  }

  window.__yyClubGames = { dj: startDJ, bar: startBar };
})();
