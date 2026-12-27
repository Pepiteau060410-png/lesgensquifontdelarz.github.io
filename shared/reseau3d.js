/* =====================================================================
   MULTIJOUEUR DU MONDE 3D (PeerJS, un joueur sert de relais) : voir les autres joueurs, leur rendre visite chez eux.
   YYNet3D.start({ T, scene, camera, getYaw, getZone, mat, label, showDlg, hideDlg })
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYNet3D) return;
  var HOST_ID = "yoleyole3d-monde-lobby-v1", MAX = 14, STALE = 9000;
  /* couche reseau commune (serveurs de rencontre, STUN, nouvelles tentatives) : voir shared/reseau-peer.js */
  var PK = window.YYPeerNet || null;
  function nouveauPeer(id) { return PK ? PK.create(id) : (id ? new Peer(id) : new Peer()); }
  function attendre() { return PK ? PK.delay() : 5000 + Math.random() * 2000; }
  function signaler(err) { if (PK) PK.report(err); }
  function reussi() { if (PK) PK.ok(); }
  var MPCOL = [0xff4a5a, 0x4ab0ff, 0xffd24a, 0xb06aff, 0x4aff9a, 0xff8a3a, 0xff6ac8, 0x7affea, 0xffffff, 0x2b2b3a, 0x8a5a31, 0x78cc58], SKIN = [0xf0c8a0, 0xffe0c8, 0xd9a066, 0x8d5524, 0x78cc58, 0xb8a0e8];
  var api = null, T = null, peer = null, role = "solo", conns = {}, hostConn = null, others = {}, retryT = 0, me = { id: null, name: "Voyageur-" + Math.floor(1000 + Math.random() * 9000), col: MPCOL[0], skin: 0, look: [0, 0, 0, 0, 0] }, homes = {}, myHome = "", visit = null, pill = null, started = false, lastPos = null;
  try { var pr = JSON.parse(localStorage.getItem("yyMpProfile") || "null"); if (pr && typeof pr === "object") { if (pr.n) me.name = String(pr.n).replace(/[\u0000-\u001f<>]/g, "").slice(0, 16); me.col = MPCOL[(pr.c | 0) % MPCOL.length] || MPCOL[0]; me.skin = Math.max(0, Math.min(5, pr.s | 0)); me.look = [pr.hr | 0, pr.hc | 0, pr.ey | 0, pr.ec | 0, pr.ac | 0]; } } catch (e) {}
  function send(c, d) { try { if (c && c.open) c.send(d); } catch (e) {} }
  function destroy() { try { if (peer) peer.destroy(); } catch (e) {} peer = null; hostConn = null; conns = {}; }
  function clearAll() { Object.keys(others).forEach(removeO); }
  function removeO(id) { var o = others[id]; if (!o) return; try { api.scene.remove(o.g); } catch (e) {} delete others[id]; stat(); }

  /* ---------- avatars ---------- */
  function tagMesh(name) {
    var tag = new T.Mesh(new T.PlaneGeometry(2.6, .42), api.label(String(name), 256, 40, "#2a1a3a", "#ffd24a", 16)); tag.position.y = 2.9; tag.material.side = T.DoubleSide; return tag;
  }
  function mkAv(name, col, skin, lk) {
    var hs = 0; String(name).split("").forEach(function (ch) { hs = (hs * 31 + ch.charCodeAt(0)) | 0; });
    var g = YYAvatar.build(T, { col: col, skin: SKIN[skin | 0] || SKIN[0], hair: [0x4a2f1a, 0x1a1a22, 0xc8a040, 0xa84a2a, 0x7a7a8a][Math.abs(hs) % 5], mat: api.mat, look: lk ? { hr: lk[0], hc: lk[1], ey: lk[2], ec: lk[3], ac: lk[4] } : null });
    var tag = tagMesh(name); g.add(tag); g.userData.tag = tag; return g;
  }
  function upsert(id, name, col, x, y, z, yaw, zone, skin, sit, lk) {
    var o = others[id];
    if (!o) { var g = mkAv(name, col, skin, lk); g.position.set(x, y, z); api.scene.add(g); o = others[id] = { id: id, name: name, col: col, g: g, sp: 0 }; stat(); }
    o.tx = x; o.ty = y; o.tz = z; o.tyaw = yaw; o.zone = zone; o.sit = sit ? 1 : 0; o.seen = performance.now(); o.name = name;
  }
  function frame() {
    requestAnimationFrame(frame); if (!api) return;
    var now = performance.now(), dt = Math.min(.1, (now - (frame.l || now)) / 1000); frame.l = now; var k = Math.min(1, dt * 10), cp = api.camera.position, zn = api.getZone();
    Object.keys(others).forEach(function (id) {
      var o = others[id], g = o.g; if (now - o.seen > STALE + 4000) { removeO(id); return; }
      var vis = o.zone === zn; g.visible = vis; if (!vis) { g.position.set(o.tx, o.ty, o.tz); return; }
      var ox = g.position.x, oy = g.position.y, oz = g.position.z;
      g.position.x += (o.tx - ox) * k; g.position.y += (o.ty - oy) * k; g.position.z += (o.tz - oz) * k;
      var dy = o.tyaw - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); g.rotation.y += dy * k;
      if (g.userData.tag) g.userData.tag.rotation.y = Math.atan2(cp.x - g.position.x, cp.z - g.position.z) - g.rotation.y;
      var sd = Math.max(dt, .001), vsp = Math.hypot(g.position.x - ox, g.position.z - oz) / sd, vy = (g.position.y - oy) / sd; o.sp += (vsp - o.sp) * Math.min(1, dt * 8);
      YYAvatar.animate(g, dt, Math.min(o.sp * 1.15, 9), Math.abs(vy) > 2.4 && !o.sit, o.sit);
    });
  }

  /* ---------- reseau ---------- */
  function mePos() { var p = api.camera.position; return { x: +p.x.toFixed(2), y: +(p.y - 1.7).toFixed(2), z: +p.z.toFixed(2), yaw: +api.getYaw().toFixed(3), zn: api.getZone() }; }
  function tryHost() {
    clearTimeout(retryT); destroy(); clearAll(); var pr, settled = false;
    try { pr = nouveauPeer(HOST_ID); } catch (e) { retryT = setTimeout(tryHost, PK ? PK.delay() : 5000); return; }
    peer = pr; role = "solo"; stat();
    pr.on("open", function () { settled = true; role = "host"; me.id = HOST_ID; stat(); reussi(); homes[HOST_ID] = { n: me.name, h: myHome }; });
    pr.on("connection", onClient);
    pr.on("disconnected", function () { if (settled && !pr.destroyed) setTimeout(function () { if (!pr.destroyed && pr.disconnected) { try { pr.reconnect(); } catch (e) {} } }, 1500); });
    pr.on("error", function (err) {
      signaler(err);
      if (settled) return; settled = true;
      if (err && err.type === "unavailable-id") retryT = setTimeout(join, 100 + Math.random() * 400);
      else retryT = setTimeout(tryHost, attendre());
    });
  }
  function join() {
    destroy(); clearAll(); var pr, done = false, c;
    try { pr = nouveauPeer(); } catch (e) { retryT = setTimeout(tryHost, PK ? PK.delay() : 5000); return; }
    var ouvert = false;
    peer = pr; function fail(d) {
      if (done) return; done = true;
      /* serveur joignable mais lien direct impossible : on l'affiche */
      if (ouvert && PK) PK.report({ type: "webrtc" }); try { var dg = window.__YYMPDIAG; if (ouvert && dg && dg.fin) dg.fin(); } catch (e) {}
      role = "solo"; stat(); clearTimeout(retryT); retryT = setTimeout(tryHost, d != null ? d : attendre());
    }
    pr.on("open", function (id) {
      ouvert = true; me.id = id; reussi(); c = pr.connect(HOST_ID, { reliable: true }); var diag = PK && PK.suivre ? PK.suivre(c, (me.num = (me.num || 0) + 1)) : null; var to = setTimeout(function () { if (!done && !(c && c.open)) fail(); }, 15000);
      c.on("open", function () { clearTimeout(to); if (diag) diag.ouvert(); role = "client"; hostConn = c; send(c, { t: "hi", name: me.name, col: me.col, skin: me.skin, look: me.look }); if (myHome) send(c, { t: "hput", h: myHome }); stat(); });
      c.on("data", function (d) { onHostData(d); });
      function lost() { if (role === "client") { role = "solo"; clearAll(); stat(); clearTimeout(retryT); retryT = setTimeout(tryHost, 200 + Math.random() * 1300); } else fail(); }
      c.on("close", lost); c.on("error", lost);
    });
    pr.on("error", function (err) { signaler(err); if (err && err.type === "peer-unavailable") fail(); else if (!hostConn) fail(attendre()); });
  }
  function onClient(c) {
    if (Object.keys(conns).length >= MAX) { c.on("open", function () { c.close(); }); return; }
    c.on("data", function (d) {
      if (!d) return; var e = conns[c.peer];
      if (d.t === "hi") { conns[c.peer] = { c: c, name: String(d.name || "?").replace(/[\u0000-\u001f<>]/g, "").slice(0, 16), col: d.col | 0, skin: d.skin | 0, look: Array.isArray(d.look) ? d.look.slice(0, 5).map(function (v) { return v | 0; }) : [0, 0, 0, 0, 0], seen: performance.now(), x: 0, y: 0, z: 34, yaw: 0, zn: "forest", s: 0 }; }
      else if (d.t === "pos" && e) { e.seen = performance.now(); e.x = +d.x || 0; e.y = +d.y || 0; e.z = +d.z || 0; e.yaw = +d.yaw || 0; e.zn = String(d.zn || "forest"); e.s = d.s | 0; }
      else if (d.t === "hput" && e) { homes[c.peer] = { n: e.name, h: d.h }; }
      else if (d.t === "hget") { var hh = homes[d.id]; send(c, { t: "hdat", id: d.id, n: hh ? hh.n : "?", h: hh ? hh.h : "" }); }
      else if (d.t === "hv" && e) { var m = { t: "hv", id: c.peer, n: e.name, c: e.col, o: d.o, x: d.x, z: d.z, yaw: d.yaw }; Object.keys(conns).forEach(function (k) { if (k !== c.peer) send(conns[k].c, m); }); onHv(m); }
    });
    function gone() { delete conns[c.peer]; delete homes[c.peer]; removeO(c.peer); }
    c.on("close", gone); c.on("error", gone);
  }
  function onHostData(d) {
    if (!d) return;
    if (d.t === "st") {
      var seen = {}; d.p.forEach(function (q) { if (q[0] === me.id) return; seen[q[0]] = 1; upsert(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8], q[9], q[10]); });
      Object.keys(others).forEach(function (k) { if (!seen[k]) removeO(k); });
    } else if (d.t === "hdat") onHdat(d); else if (d.t === "hv") onHv(d);
  }
  setInterval(function () {
    if (!api || !started) return; var p = mePos(), now = performance.now();
    if (role === "client") send(hostConn, { t: "pos", x: p.x, y: p.y, z: p.z, yaw: p.yaw, zn: p.zn, s: 0 });
    else if (role === "host") {
      var list = [[HOST_ID, me.name, me.col, p.x, p.y, p.z, p.yaw, p.zn, me.skin, 0, me.look]];
      Object.keys(conns).forEach(function (k) { var e = conns[k]; if (now - e.seen > STALE) { try { e.c.close(); } catch (x) {} delete conns[k]; delete homes[k]; removeO(k); return; } list.push([k, e.name, e.col, e.x, e.y, e.z, e.yaw, e.zn, e.skin, e.s, e.look]); upsert(k, e.name, e.col, e.x, e.y, e.z, e.yaw, e.zn, e.skin, e.s, e.look); });
      Object.keys(conns).forEach(function (k) { send(conns[k].c, { t: "st", p: list }); });
    }
    stat();
  }, 100);
  /* ma maison : publiee aux autres pour qu'ils puissent la visiter */
  setInterval(function () {
    if (!window.__yyHome || !window.__yyHome.compact) return; var h = ""; try { h = JSON.stringify(window.__yyHome.compact()); } catch (e) {}
    if (h === myHome) return; myHome = h; if (role === "client") send(hostConn, { t: "hput", h: h }); else if (role === "host") homes[HOST_ID] = { n: me.name, h: h };
  }, 4000);

  /* ---------- visites de maisons ---------- */
  var pendingVisit = null;
  function visitHouse(id) {
    if (!window.__yyHome || !window.__yyHome.openVisit) return;
    if (role === "host") { var hh = homes[id]; if (!hh || !hh.h) { api.showDlg("Maison", "Cette personne n'a pas encore de maison à montrer.", [{ l: "OK", f: api.hideDlg }]); return; } openVisit(id, hh.n, hh.h); }
    else if (role === "client") { pendingVisit = id; send(hostConn, { t: "hget", id: id }); }
  }
  function onHdat(d) { if (pendingVisit !== d.id) return; pendingVisit = null; if (!d.h) { api.showDlg("Maison", "Cette personne n'a pas encore de maison à montrer.", [{ l: "OK", f: api.hideDlg }]); return; } openVisit(d.id, d.n, d.h); }
  function sendHv(owner, x, z, yaw) { var p = { t: "hv", o: owner, x: x, z: z, yaw: yaw }; if (role === "client") send(hostConn, p); else if (role === "host") { var m = { t: "hv", id: HOST_ID, n: me.name, c: me.col, o: owner, x: x, z: z, yaw: yaw }; Object.keys(conns).forEach(function (k) { send(conns[k].c, m); }); } }
  function openVisit(id, name, hstr) {
    var data = null; try { data = JSON.parse(hstr); } catch (e) {} if (!data) return; api.hideDlg();
    var sk = function (n, c) { var g = YYAvatar.build(T, { col: c, skin: SKIN[0], mat: function (col) { return new T.MeshLambertMaterial({ color: col }); } }); var tg = new T.Mesh(new T.PlaneGeometry(2.6, .42), api.label(String(n), 256, 40, "#2a1a3a", "#ffd24a", 16)); tg.position.y = 2.9; tg.material.side = T.DoubleSide; g.add(tg); g.userData.tag = tg; return g; };
    var proxy = window.__yyHome.openVisit(data, {
      owner: name, mkAvatar: function (n, c) { return sk(n, c); },
      animate: function (g, t) { var u = g.userData, dt = Math.min(.1, t - (u.lt == null ? t : u.lt)); if (dt > 0) { var sp = Math.hypot(g.position.x - (u.lx == null ? g.position.x : u.lx), g.position.z - (u.lz == null ? g.position.z : u.lz)) / dt; u.sp = (u.sp || 0) + (sp - (u.sp || 0)) * .3; YYAvatar.animate(g, dt, Math.min(u.sp, 9), false, false); } u.lt = t; u.lx = g.position.x; u.lz = g.position.z; },
      onTick: function (x, z, yaw) { sendHv(id, +x.toFixed(2), +z.toFixed(2), +yaw.toFixed(3)); },
      onClose: function () { sendHv(id, null, null, 0); visit = null; }
    });
    visit = { owner: id, proxy: proxy };
  }
  function onHv(m) {
    if (!visit || m.o !== visit.owner || m.id === me.id) return;
    if (m.x == null) visit.proxy.removePeer(m.id); else visit.proxy.setPeer(m.id, { n: m.n, c: m.c, st: [0, 0, 0, 0, 0, 0], x: m.x, z: m.z, yaw: m.yaw });
  }

  /* ---------- interface ---------- */
  function stat() {
    if (!pill) return; var n = Object.keys(others).length + 1;
    var r = role === "solo" && PK ? PK.souci() || (PK.grave(PK.lastError()) ? PK.describe(PK.lastError()) : "") : "";
    pill.textContent = role === "solo" ? "👥 connexion…" + (r ? " (" + r + ")" : "") : "👥 " + n + " joueur" + (n > 1 ? "s" : "") + (role === "host" ? " · relais" : "");
  }
  function list() {
    var zn = api.getZone(), zl = { forest: "la forêt", art: "Articleland", hub: "le hub d'Armalde", port: "le port", isle: "l'île", museum: "le musée", cave: "la grotte" }, btns = [], ids = Object.keys(others).slice(0, 5), txt = [me.name + " (toi) : " + (zl[zn] || zn)];
    ids.forEach(function (id) { var o = others[id]; txt.push(o.name + " : " + (zl[o.zone] || o.zone)); btns.push({ l: "Visiter la maison de " + o.name, f: function () { api.hideDlg(); visitHouse(id); } }); });
    btns.push({ l: "Fermer", f: api.hideDlg }); api.showDlg("Joueurs connectés", txt.join("\n"), btns);
  }
  function start(a) {
    if (started) return; api = a; T = a.T; started = true;
    if (typeof Peer === "undefined") { return; }
    pill = document.createElement("button"); pill.type = "button"; pill.style.cssText = "position:fixed;right:10px;top:8px;z-index:40;padding:6px 10px;background:#f4efe3;border:3px solid #111;box-shadow:3px 3px 0 #111;color:#2b1d14;font:700 13px 'Courier New',monospace;cursor:pointer"; pill.onclick = list; document.body.appendChild(pill);
    requestAnimationFrame(frame); stat(); tryHost();
    /* telephone : quand l'ecran se rallume ou que le reseau revient, on retente tout de suite */
    if (PK) PK.resume(function () { if (role === "solo" || !peer || peer.destroyed || peer.disconnected) tryHost(); });
  }
  window.addEventListener("beforeunload", destroy);
  window.YYNet3D = { start: start, visit: visitHouse, players: function () { return Object.keys(others).map(function (k) { return { id: k, name: others[k].name, zone: others[k].zone }; }); }, list: function () { if (started) list(); } };
})();
