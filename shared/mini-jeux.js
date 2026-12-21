/* =====================================================================
   MINI-JEUX DE LA MAISON : BILLARD ET TENNIS DE TABLE (ping-pong)
   S'ouvre depuis la maison quand le meuble correspondant est present.
   YYMiniGames.open({ T, scene, kind("billard"|"pingpong"), table:{ x, y, z, rotY, w, d, top }, onExit })
     -> { tick(dt) -> { x, y, z, yaw, pitch } , close(), kind, active }
   - billard : on vise avec ◀ ▶ (ou les fleches), on maintient TIRER pour la force, on relache pour tirer.
   - ping-pong : on renvoie la balle avec FRAPPER quand elle arrive de son cote.
   Le rendu se fait dans la scene 3D de la maison ; le module ne touche pas la camera,
   il renvoie seulement la position et l'orientation a appliquer.
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYMiniGames) return;

  var R = .055;               /* rayon d'une bille */
  var PAL = [0xf6f1e0, 0xd93a2b, 0xf2c230, 0x2f5ea8, 0x7a3aa8, 0xe87a2a, 0x2f8a4a, 0x8a1c2a, 0x1c1c22];

  function el(tag, css, txt, parent) {
    var d = document.createElement(tag); if (css) d.style.cssText = css; if (txt != null) d.textContent = txt;
    if (parent) parent.appendChild(d); return d;
  }

  function open(o) {
    var T = o.T, scene = o.scene, kind = o.kind === "pingpong" ? "pingpong" : "billard", t = o.table || {};
    var W = t.w || 2.2, D = t.d || 1.2, Y0 = t.y || 0, HX = W / 2 - .14, HZ = D / 2 - .14;
    var grp = new T.Group(); grp.position.set(t.x || 0, t.y || 0, t.z || 0); grp.rotation.y = t.rotY || 0; scene.add(grp);
    var ctl = { kind: kind, active: true, tick: tick, close: close };
    var root = el("div", "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:96vw;padding:8px 10px;background:#181025ee;border:2px solid #ffd24a;color:#fff;font:14px monospace;text-align:center", null);
    document.body.appendChild(root);
    var info = el("div", "min-width:150px", "", root);
    var bL = el("button", btnCss(), "◀", root), bR = el("button", btnCss(), "▶", root), bGo = el("button", btnCss("#4aff9a"), kind === "billard" ? "TIRER" : "FRAPPER", root), bX = el("button", btnCss("#ff8a8a"), "Sortir", root);
    var legend = el("div", "width:100%;font-size:12px;opacity:.85", kind === "billard" ? "◀ ▶ pour viser · maintiens TIRER pour la force · relache pour tirer" : "Frappe quand la balle arrive de ton cote", root);
    function btnCss(col) { return "font:inherit;padding:8px 12px;min-width:54px;background:#2a1a3a;color:" + (col || "#fff") + ";border:2px solid " + (col || "#ffd24a") + ";border-radius:4px;cursor:pointer;touch-action:manipulation"; }

    function close() {
      if (!ctl.active) return; ctl.active = false;
      try { scene.remove(grp); } catch (e) {}
      grp.traverse(function (m) { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.dispose) m.material.dispose(); });
      if (root.parentNode) root.parentNode.removeChild(root);
      removeEventListener("keydown", onKey, true); removeEventListener("keyup", onKeyUp, true);
      if (o.onExit) { try { o.onExit(); } catch (e) {} }
    }
    bX.onclick = function (e) { e.preventDefault(); close(); };

    /* ---------- communs ---------- */
    var matCache = {};
    function mat(c) { if (!matCache[c]) matCache[c] = new T.MeshLambertMaterial({ color: c }); return matCache[c]; }
    function ballMesh(c, r) { return new T.Mesh(new T.SphereGeometry(r || R, 10, 8), mat(c)); }
    function look(cp, tg) {   /* yaw / pitch a partir d'une position et d'une cible */
      var dx = tg[0] - cp[0], dy = tg[1] - cp[1], dz = tg[2] - cp[2], L = Math.hypot(dx, dy, dz) || 1;
      return { yaw: Math.atan2(-dx / L, -dz / L), pitch: Math.asin(Math.max(-1, Math.min(1, dy / L))) };
    }
    function round2(v) { return Math.round(v * 100) / 100; }

    /* ---------- BILLARD ---------- */
    var balls = [], cue = null, cueAim = 0, power = 0, charging = false, stuck = 0, potted = 0, cueTimer = 0;
    var stick = null;
    function addBall(x, z, c, isCue) {
      var m = ballMesh(c); m.position.set(x, R, z); grp.add(m);
      var b = { m: m, x: x, z: z, vx: 0, vz: 0, c: c, isCue: !!isCue, on: true };
      balls.push(b); return b;
    }
    function rack() {
      balls.forEach(function (b) { grp.remove(b.m); }); balls = []; potted = 0;
      cue = addBall(-HX * .55, 0, PAL[0], true);
      var rows = [[0], [-.13, .13], [-.26, 0, .26], [-.39, -.13, .13, .39]], n = 1;
      rows.forEach(function (row, ri) {
        row.forEach(function (dz) {
          if (n >= PAL.length) return;
          addBall(HX * .55 + ri * -.14, dz * .9, PAL[n % PAL.length]); n++;
        });
      });
    }
    function placeCue() {
      if (!cue || !cue.on) return;
      cue.x = -HX * .55; cue.z = 0; cue.vx = cue.vz = 0;
      cue.m.position.set(cue.x, R, cue.z); cue.m.visible = true;
    }
    function shoot() {
      if (!cue || !cue.on) return;
      var sp = 1.1 + 3.3 * power; cue.vx = Math.cos(cueAim) * sp; cue.vz = Math.sin(cueAim) * sp; power = 0; charging = false;
    }
    function stepBalls(dt) {
      var i, j, b, moved = false;
      for (i = 0; i < balls.length; i++) {
        b = balls[i]; if (!b.on) continue;
        if (b.vx || b.vz) moved = true;
        b.x += b.vx * dt; b.z += b.vz * dt;
        var fr = Math.exp(-1.7 * dt); b.vx *= fr; b.vz *= fr;
        if (Math.hypot(b.vx, b.vz) < .035) { b.vx = 0; b.vz = 0; }
        /* poches aux quatre coins */
        if (Math.abs(b.x) > HX - R * 1.9 && Math.abs(b.z) > HZ - R * 1.9) {
          if (b.isCue) { b.on = false; b.m.visible = false; cueTimer = .9; }
          else { b.on = false; b.m.visible = false; potted++; }
          continue;
        }
        /* bandes */
        if (b.x > HX - R) { b.x = HX - R; b.vx = -Math.abs(b.vx) * .85; }
        if (b.x < -HX + R) { b.x = -HX + R; b.vx = Math.abs(b.vx) * .85; }
        if (b.z > HZ - R) { b.z = HZ - R; b.vz = -Math.abs(b.vz) * .85; }
        if (b.z < -HZ + R) { b.z = -HZ + R; b.vz = Math.abs(b.vz) * .85; }
        b.m.position.set(b.x, R, b.z);
      }
      for (i = 0; i < balls.length; i++) {
        var a = balls[i]; if (!a.on) continue;
        for (j = i + 1; j < balls.length; j++) {
          var c = balls[j]; if (!c.on) continue;
          var dx = c.x - a.x, dz = c.z - a.z, dd = Math.hypot(dx, dz);
          if (dd > 2 * R || dd < 1e-6) continue;
          var nx = dx / dd, nz = dz / dd, ov = 2 * R - dd;
          a.x -= nx * ov * .5; a.z -= nz * ov * .5; c.x += nx * ov * .5; c.z += nz * ov * .5;
          var va = a.vx * nx + a.vz * nz, vc = c.vx * nx + c.vz * nz;
          if (va - vc > 0) {
            var imp = (va - vc) * .96;
            a.vx -= imp * nx; a.vz -= imp * nz; c.vx += imp * nx; c.vz += imp * nz;
          }
          a.m.position.set(a.x, R, a.z); c.m.position.set(c.x, R, c.z);
        }
      }
      return moved;
    }
    function collectStuck() {
      var all = true;
      balls.forEach(function (b) { if (b.on && (b.vx || b.vz)) all = false; });
      return all;
    }

    if (kind === "billard") {
      rack();
      stick = new T.Mesh(new T.BoxGeometry(.03, .03, .8), mat(0x8a5c35));
      stick.position.y = R * 1.6; grp.add(stick);
      info.textContent = "Billes empochées : 0";
      bL.onpointerdown = function (e) { e.preventDefault(); aimL = true; };
      bR.onpointerdown = function (e) { e.preventDefault(); aimR = true; };
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
        bL.addEventListener(ev, function () { aimL = false; }); bR.addEventListener(ev, function () { aimR = false; });
      });
      bGo.onpointerdown = function (e) { e.preventDefault(); if (!collectStuck() || cueTimer > 0) return; charging = true; power = .12; };
      var release = function (e) { if (!charging) return; if (e) e.preventDefault(); charging = false; shoot(); };
      bGo.addEventListener("pointerup", release); bGo.addEventListener("pointercancel", release); bGo.addEventListener("pointerleave", function () { if (charging) { charging = false; shoot(); } });
    }

    /* ---------- PING-PONG ---------- */
    var pp = null, camS = 1;
    if (kind === "pingpong") {
      /* la camera se place du cote de la piece (jamais dans le mur derriere la table) */
      if (o.center) { var dxc = o.center[0] - grp.position.x, dzc = o.center[1] - grp.position.z, cc = Math.cos(grp.rotation.y), sc = Math.sin(grp.rotation.y); camS = (dxc * sc + dzc * cc) > 0 ? 1 : -1; }
      var ball = ballMesh(0xf6f1e0, .035); ball.position.set(-HX * .9, .2, 0); grp.add(ball);
      pp = { ball: ball, rally: 0, phase: "flight", t: 0, dur: 1.15, from: 1, hit: false, wait: 0, swing: 0 };
      info.textContent = "Échanges : 0";
      bGo.onpointerdown = function (e) { e.preventDefault(); ppHit(); };
    }
    bL.style.display = kind === "pingpong" ? "none" : ""; bR.style.display = kind === "pingpong" ? "none" : "";

    function ppHit() {
      if (kind !== "pingpong" || pp.phase !== "flight") return;
      var k = pp.t / pp.dur;
      if (pp.from < 0 || k < .55) return;   /* seulement quand la balle arrive de son cote */
      pp.from = -1; pp.t = 0; pp.dur = Math.max(.62, 1.15 - pp.rally * .04); pp.rally++; pp.swing = .18;
      info.textContent = "Échanges : " + pp.rally;
    }
    function ppStep(dt) {
      if (pp.phase === "wait") { pp.wait -= dt; if (pp.wait <= 0) { pp.phase = "flight"; pp.from = 1; pp.t = 0; pp.dur = 1.15; pp.rally = 0; info.textContent = "Échanges : 0"; } return; }
      pp.t += dt;
      var k = Math.min(1, pp.t / pp.dur);
      var x = (pp.from > 0 ? -HX * .9 + (HX * .9 * 2) * k : HX * .9 - (HX * .9 * 2) * k);
      var y = .22 + Math.sin(Math.PI * k) * .34;
      pp.ball.position.set(x, y, 0);
      if (pp.from > 0 && k >= 1) { pp.phase = "wait"; pp.wait = 1.1; info.textContent = "Raté · Échanges : " + pp.rally; }
      if (pp.from < 0 && k >= 1) { pp.from = 1; pp.t = 0; pp.ball.position.set(-HX * .9, .22, 0); }
    }

    /* ---------- entrées clavier ---------- */
    var aimL = false, aimR = false;
    function onKey(e) {
      if (e.key === "ArrowLeft") { aimL = true; e.preventDefault(); }
      else if (e.key === "ArrowRight") { aimR = true; e.preventDefault(); }
      else if (e.key === "Escape") { close(); }
    }
    function onKeyUp(e) { if (e.key === "ArrowLeft") aimL = false; if (e.key === "ArrowRight") aimR = false; }
    addEventListener("keydown", onKey, true); addEventListener("keyup", onKeyUp, true);

    /* ---------- boucle ---------- */
    function tick(dt) {
      dt = Math.min(.05, dt || .016);
      if (kind === "billard") {
        if (aimL) cueAim -= dt * 1.9; if (aimR) cueAim += dt * 1.9;
        if (charging) power = Math.min(1, power + dt * .85);
        if (cueTimer > 0) { cueTimer -= dt; if (cueTimer <= 0) placeCue(); }
        stepBalls(dt);
        info.textContent = "Billes empochées : " + potted + (collectStuck() ? "" : " · en cours");
        if (cue && cue.on && stick) {
          var L = .42 + power * .3;
          stick.position.set(cue.x - Math.cos(cueAim) * L, R * 1.7, cue.z - Math.sin(cueAim) * L);
          stick.rotation.y = -cueAim + Math.PI / 2;
          stick.visible = collectStuck() && cueTimer <= 0;
        }
        var cx = cue && cue.on ? cue.x : -HX * .55, cz = cue ? cue.z : 0, ca = Math.cos(cueAim), sa = Math.sin(cueAim);
        var cp = [cx - ca * 1.95, Y0 + 1.3, cz - sa * 1.95];
        var lp = look(cp, [cx + ca * 1.3, Y0, cz + sa * 1.3]);
        return { x: grp.position.x + cp[0] * Math.cos(t.rotY || 0) + cp[2] * Math.sin(t.rotY || 0), y: cp[1], z: grp.position.z - cp[0] * Math.sin(t.rotY || 0) + cp[2] * Math.cos(t.rotY || 0), yaw: lp.yaw + (t.rotY || 0), pitch: lp.pitch };
      }
      ppStep(dt);
      var pc = [0, Y0 + 1.05, camS * (HZ + 1.15)], pl = look(pc, [0, Y0 + .05, 0]);   /* cadrage sur la table : elle occupe le centre de l'ecran */
      return { x: grp.position.x + pc[0] * Math.cos(t.rotY || 0) + pc[2] * Math.sin(t.rotY || 0), y: pc[1], z: grp.position.z - pc[0] * Math.sin(t.rotY || 0) + pc[2] * Math.cos(t.rotY || 0), yaw: pl.yaw + (t.rotY || 0), pitch: pl.pitch };
    }

    return ctl;
  }

  window.YYMiniGames = { open: open };
})();
