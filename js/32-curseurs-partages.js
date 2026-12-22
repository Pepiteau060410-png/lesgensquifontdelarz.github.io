/* Curseurs partages : voir la souris des autres visiteurs du site principal (PeerJS, un visiteur sert de relais) */
(function () {
  "use strict";
  if (window.__yyCursors || typeof Peer === "undefined") return;
  var HOST_ID = "articleland-curseurs-lobby-v2", MAX = 20, SEND_MS = 100, STALE_MS = 6000;
  /* couche reseau commune (serveurs de rencontre, STUN, nouvelles tentatives) : voir shared/reseau-peer.js */
  var PK = window.YYPeerNet || null;
  function nouveauPeer(id) { return PK ? PK.create(id) : (id ? new Peer(id) : new Peer()); }
  function attendre() { return PK ? PK.delay() : 5000 + Math.random() * 2000; }
  var me = { id: null, cx: -1, cy: -1, name: "", col: 0, touched: false };
  var peer = null, role = "solo", conns = {}, hostConn = null, others = {}, retryT = null;

  try { var prof = JSON.parse(localStorage.getItem("yyMpProfile") || "null"); me.name = prof && prof.n ? String(prof.n) : ""; } catch (e) {}
  if (!me.name) me.name = "Visiteur " + Math.floor(Math.random() * 900 + 100);
  me.name = me.name.replace(/[\u0000-\u001f<>]/g, "").slice(0, 20);
  me.col = Math.floor(Math.random() * 360);

  var layer = document.createElement("div");
  layer.id = "yy-cursors";
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483646;overflow:hidden";
  (document.documentElement || document.body).appendChild(layer);

  function place(e) {
    var t = e.touches && e.touches[0] ? e.touches[0] : e;
    if (t.clientX == null) return;
    me.cx = t.clientX; me.cy = t.clientY; me.touched = true;
  }
  addEventListener("mousemove", place, { passive: true });
  addEventListener("touchmove", place, { passive: true });
  addEventListener("touchstart", place, { passive: true });
  document.addEventListener("mouseleave", function () { me.cx = -1; me.cy = -1; });

  /* position "dans la page" : fraction de la taille totale du document (defilement compris), pour que la souris suive le scroll de chacun */
  function docSize() { var de = document.documentElement, b = document.body; return { w: Math.max(de.scrollWidth, b ? b.scrollWidth : 0, innerWidth, 1), h: Math.max(de.scrollHeight, b ? b.scrollHeight : 0, innerHeight, 1) }; }
  function myPos() { if (me.cx < 0 || me.cy == null) return [-1, -1]; var s = docSize(); return [(me.cx + (window.pageXOffset || 0)) / s.w, (me.cy + (window.pageYOffset || 0)) / s.h]; }
  var DS = docSize(), dsT = 0;
  function color(h) { return "hsl(" + h + ",90%,55%)"; }
  function makeNode(o) {
    var n = document.createElement("div");
    n.style.cssText = "position:absolute;left:0;top:0;will-change:transform;transition:transform .12s linear,opacity .3s";
    n.innerHTML = '<svg width="18" height="22" viewBox="0 0 18 22" style="display:block;filter:drop-shadow(1px 1px 0 #000)"><path d="M1 1 L1 17 L5.5 13 L9 21 L12 19.5 L8.5 12 L15 12 Z" fill="' + color(o.col) + '" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>' +
      '<span style="position:absolute;left:16px;top:16px;white-space:nowrap;font:bold 11px \'Courier New\',monospace;padding:1px 5px;background:' + color(o.col) + ';color:#111;border:2px solid #111"></span>';
    n.lastChild.textContent = o.name;
    layer.appendChild(n); return n;
  }
  function upsert(id, name, col, x, y) {
    var o = others[id];
    if (!o) { o = others[id] = { name: name, col: col }; o.node = makeNode(o); }
    o.x = x; o.y = y; o.seen = performance.now();
  }
  function remove(id) { var o = others[id]; if (!o) return; if (o.node.parentNode) o.node.parentNode.removeChild(o.node); delete others[id]; }
  function clearAll() { Object.keys(others).forEach(remove); }
  function render() {
    var now = performance.now(); if (now - dsT > 400) { DS = docSize(); dsT = now; }
    Object.keys(others).forEach(function (id) {
      var o = others[id];
      if (now - o.seen > STALE_MS) { remove(id); return; }
      if (o.x < 0) { o.node.style.opacity = "0"; return; }
      o.node.style.opacity = "1";
      o.node.style.transform = "translate(" + Math.round(o.x * DS.w - (window.pageXOffset || 0)) + "px," + Math.round(o.y * DS.h - (window.pageYOffset || 0)) + "px)";
    });
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  function safeSend(c, d) { try { if (c && c.open) c.send(d); } catch (e) {} }
  function destroyPeer() { try { if (peer) peer.destroy(); } catch (e) {} peer = null; hostConn = null; conns = {}; }

  function tryHost() {
    clearTimeout(retryT); destroyPeer(); clearAll();
    var pr, settled = false;
    try { pr = nouveauPeer(HOST_ID); } catch (e) { retryT = setTimeout(tryHost, PK ? PK.delay() : 5000); return; }
    peer = pr; role = "solo";
    pr.on("open", function () { settled = true; role = "host"; me.id = HOST_ID; if (PK) PK.ok(); });
    pr.on("connection", onClient);
    pr.on("disconnected", function () { if (settled && !pr.destroyed) setTimeout(function () { if (!pr.destroyed && pr.disconnected) { try { pr.reconnect(); } catch (e) {} } }, 1500); });
    pr.on("error", function (err) {
      if (PK) PK.report(err);
      if (settled) return; settled = true;
      if (err && err.type === "unavailable-id") retryT = setTimeout(join, 100 + Math.random() * 400);
      else retryT = setTimeout(tryHost, attendre());
    });
  }
  function join() {
    destroyPeer(); clearAll();
    var pr, done = false, c;
    try { pr = nouveauPeer(); } catch (e) { retryT = setTimeout(tryHost, PK ? PK.delay() : 5000); return; }
    peer = pr;
    function fail(d) { if (done) return; done = true; role = "solo"; clearTimeout(retryT); retryT = setTimeout(tryHost, d != null ? d : attendre()); }
    pr.on("open", function (id) {
      me.id = id; c = pr.connect(HOST_ID, { reliable: false });
      var to = setTimeout(function () { if (!done && !(c && c.open)) fail(); }, 7000);
      c.on("open", function () { clearTimeout(to); role = "client"; hostConn = c; safeSend(c, { t: "hi", name: me.name, col: me.col }); });
      c.on("data", function (d) {
        if (!d || d.t !== "st") return;
        var seen = {};
        d.p.forEach(function (q) { if (q[0] === me.id) return; seen[q[0]] = 1; upsert(q[0], q[1], q[2], q[3], q[4]); });
        Object.keys(others).forEach(function (k) { if (!seen[k]) remove(k); });
      });
      function lost() { if (role === "client") { role = "solo"; clearAll(); clearTimeout(retryT); retryT = setTimeout(tryHost, 200 + Math.random() * 1300); } else fail(); }
      c.on("close", lost); c.on("error", lost);
    });
    pr.on("error", function (err) { if (PK) PK.report(err); if (err && err.type === "peer-unavailable") fail(); else if (!hostConn) fail(attendre()); });
  }
  function onClient(c) {
    if (Object.keys(conns).length >= MAX) { c.on("open", function () { c.close(); }); return; }
    c.on("data", function (d) {
      if (!d) return;
      if (d.t === "hi") conns[c.peer] = { c: c, name: String(d.name || "?").replace(/[\u0000-\u001f<>]/g, "").slice(0, 20), col: d.col | 0, x: -1, y: -1, seen: performance.now() };
      else if (d.t === "m" && conns[c.peer]) { var e = conns[c.peer]; e.x = +d.x; e.y = +d.y; e.seen = performance.now(); }
    });
    function gone() { delete conns[c.peer]; }
    c.on("close", gone); c.on("error", gone);
  }

  setInterval(function () {
    var mp = myPos();
    if (role === "client") safeSend(hostConn, { t: "m", x: mp[0], y: mp[1] });
    else if (role === "host") {
      var now = performance.now(), list = [[HOST_ID, me.name, me.col, mp[0], mp[1]]];
      Object.keys(conns).forEach(function (k) { var e = conns[k]; if (now - e.seen < STALE_MS * 2) list.push([k, e.name, e.col, e.x, e.y]); });
      Object.keys(conns).forEach(function (k) { safeSend(conns[k].c, { t: "st", p: list }); });
      list.forEach(function (q) { if (q[0] !== HOST_ID) upsert(q[0], q[1], q[2], q[3], q[4]); });
    }
  }, SEND_MS);

  window.__yyCursors = { role: function () { return role; }, count: function () { return Object.keys(others).length; } };
  tryHost();
  /* telephone : ecran rallume ou reseau retrouve -> on retente tout de suite */
  if (PK) PK.resume(function () { if (role === "solo" || !peer || peer.destroyed || peer.disconnected) tryHost(); });
})();
