/* =====================================================================
   AVATAR DETAILLE ET ANIME (multijoueur lobby + monde 3D)
   YYAvatar.build(T, { col, skin, hair, mat }) -> THREE.Group
     - mat(couleur) : fabrique un materiau (celui du jeu, avec le rendu PS1)
     - g.userData.av.top : groupe auquel accrocher chapeau / lunettes / sac a dos
   YYAvatar.animate(g, dt, vitesse, enLAir, assis) : marche, course, saut, assis, respiration
   Repere : l'avant du personnage est -z ; la position du groupe = les pieds (ou le sol sous le siege)
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYAvatar) return;

  /* ---- apparence personnalisable (styliste du chateau) : cheveux, yeux, accessoires gratuits ---- */
  var LOOK = {
    hair: ["Court", "Chauve", "Long", "Queue de cheval", "Pics", "Afro", "Couettes", "Bol", "Crête", "Chignon"],
    hairC: { n: ["Brun", "Noir", "Blond", "Roux", "Gris", "Blanc", "Rose", "Bleu", "Vert", "Violet", "Rouge", "Turquoise"], h: ["#4a2f1a", "#1a1a22", "#d8b040", "#b04a22", "#8a8a96", "#f4f4f4", "#ff6ac8", "#3a7ad8", "#3ab05a", "#9a4ae0", "#d42a1e", "#40d8d0"] },
    eye: ["Normaux", "Grands", "Petits points", "Contents", "Fâchés", "Fatigués", "Cyclope"],
    eyeC: { n: ["Noir", "Marron", "Bleu", "Vert", "Gris", "Violet", "Rouge", "Or", "Rose", "Turquoise"], h: ["#1a1a22", "#5a3a22", "#3a7ad8", "#3ab05a", "#8a8a96", "#9a4ae0", "#d42a1e", "#e8b830", "#ff6ac8", "#40d8d0"] },
    acc: ["Écharpe", "Nœud papillon", "Barbe", "Moustache", "Collier", "Cape", "Boucles d'oreilles", "Cache-œil", "Nez de clown", "Joues roses"]
  };
  function hx(s) { return parseInt(String(s).replace("#", ""), 16); }
  function lk(o) { var l = o.look || {}; function c(v, n) { v = v | 0; return v < 0 ? 0 : v >= n ? n - 1 : v; } return { hr: c(l.hr, LOOK.hair.length), hc: c(l.hc, LOOK.hairC.h.length), ey: c(l.ey, LOOK.eye.length), ec: c(l.ec, LOOK.eyeC.h.length), ac: Math.max(0, l.ac | 0) & ((1 << LOOK.acc.length) - 1) }; }

  function build(T, o) {
    o = o || {}; var mat = o.mat, col = o.col == null ? 0x3a7ad8 : o.col, skin = o.skin == null ? 0xf0c8a0 : o.skin, hair = o.hair == null ? 0x4a2f1a : o.hair;
    var g = new T.Group(), rig = new T.Group(); g.add(rig);
    function bx(parent, w, h, d, x, y, z, c) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); parent.add(m); return m; }
    var lean = new T.Group(); lean.position.set(0, .62, 0); rig.add(lean);
    var top = new T.Group(); top.position.set(0, -.62, 0); lean.add(top);   /* tout ce qui est au-dessus des hanches, en coordonnees « sol » */
    var pants = 0x2a2a38, shoe = 0x2a1a14, belt = 0x5a3a22, sleeve = col;
    /* bassin + torse */
    bx(rig, .74, .22, .46, 0, .63, 0, pants); bx(top, .82, .06, .52, 0, .76, 0, belt); bx(top, .1, .08, .02, 0, .76, -.265, 0xe8b830);
    bx(top, .8, .74, .5, 0, 1.14, 0, col); bx(top, .84, .06, .54, 0, 1.5, 0, col); bx(top, .18, .26, .02, 0, 1.18, -.26, (col ^ 0x303030) & 0xffffff);
    [1.28, 1.08, .9].forEach(function (y) { bx(top, .05, .05, .02, 0, y, -.265, 0xf4efe4); });
    /* cou + tete */
    bx(top, .2, .12, .2, 0, 1.58, 0, skin);
    var head = bx(top, .55, .55, .55, 0, 1.84, 0, skin), L = lk(o), hairC = o.look ? hx(LOOK.hairC.h[L.hc]) : hair, eyeC = hx(LOOK.eyeC.h[L.ec]), dark = 0x1a1a22, ac = L.ac;
    /* nez + bouche */
    bx(top, .1, .08, .05, 0, 1.78, -.3, ((skin & 0xfefefe) >> 1) + 0x303030 & 0xffffff); bx(top, .16, .035, .02, 0, 1.68, -.28, 0x8a3a3a);
    /* yeux */
    [-1, 1].forEach(function (s) {
      var x = s * .13, e = L.ey, m;
      if (e === 0) { bx(top, .1, .1, .02, x, 1.88, -.28, 0xffffff); bx(top, .05, .07, .03, x, 1.87, -.29, eyeC); }
      else if (e === 1) { bx(top, .14, .15, .02, x, 1.88, -.28, 0xffffff); bx(top, .09, .11, .03, x, 1.87, -.29, eyeC); bx(top, .03, .03, .035, x + .02, 1.9, -.295, 0xffffff); }
      else if (e === 2) { bx(top, .06, .06, .03, x, 1.87, -.285, eyeC); }
      else if (e === 3) { bx(top, .12, .03, .02, x, 1.86, -.285, dark); bx(top, .03, .04, .02, x - s * .05, 1.88, -.285, dark); bx(top, .03, .04, .02, x + s * .05, 1.88, -.285, dark); }
      else if (e === 4) { bx(top, .1, .09, .02, x, 1.87, -.28, 0xffffff); bx(top, .05, .07, .03, x, 1.86, -.29, eyeC); m = bx(top, .15, .035, .02, x, 1.96, -.29, hairC); m.rotation.z = -s * .4; }
      else if (e === 5) { bx(top, .1, .06, .02, x, 1.86, -.28, 0xffffff); bx(top, .05, .05, .03, x, 1.855, -.29, eyeC); bx(top, .12, .035, .025, x, 1.9, -.29, (skin & 0xfefefe) >> 1); }
    });
    if (L.ey === 6) { bx(top, .22, .2, .02, 0, 1.88, -.28, 0xffffff); bx(top, .13, .15, .03, 0, 1.88, -.29, eyeC); bx(top, .06, .09, .035, 0, 1.88, -.3, dark); }
    if (L.ey !== 4 && L.ey !== 6) { bx(top, .1, .04, .02, -.13, 1.97, -.285, hairC); bx(top, .1, .04, .02, .13, 1.97, -.285, hairC); }
    /* cheveux */
    var cap = function () { bx(top, .6, .14, .6, 0, 2.15, 0, hairC); }, shortSide = function () { bx(top, .6, .3, .12, 0, 1.98, .24, hairC); bx(top, .12, .22, .5, -.29, 2.02, 0, hairC); bx(top, .12, .22, .5, .29, 2.02, 0, hairC); };
    switch (L.hr) {
      case 0: cap(); shortSide(); break;
      case 1: break;
      case 2: cap(); bx(top, .12, .75, .5, -.29, 1.78, 0, hairC); bx(top, .12, .75, .5, .29, 1.78, 0, hairC); bx(top, .6, .9, .12, 0, 1.68, .27, hairC); break;
      case 3: cap(); shortSide(); bx(top, .14, .14, .14, 0, 2.02, .34, 0xd9362b); bx(top, .16, .55, .16, 0, 1.72, .4, hairC); break;
      case 4: cap(); shortSide(); [[-.2, .2], [-.1, .32], [0, .4], [.1, .32], [.2, .2]].forEach(function (p) { bx(top, .1, p[1], .1, p[0], 2.22 + p[1] / 2, 0, hairC); }); break;
      case 5: bx(top, .95, .62, .95, 0, 2.3, 0, hairC); bx(top, .9, .55, .5, 0, 1.95, .25, hairC); bx(top, .12, .3, .5, -.44, 2.0, 0, hairC); bx(top, .12, .3, .5, .44, 2.0, 0, hairC); break;
      case 6: cap(); shortSide(); [-1, 1].forEach(function (s) { bx(top, .22, .08, .22, s * .42, 2.0, 0, 0xd9362b); bx(top, .2, .5, .2, s * .42, 1.72, 0, hairC); }); break;
      case 7: cap(); bx(top, .6, .14, .1, 0, 2.03, -.28, hairC); bx(top, .12, .32, .5, -.29, 1.95, 0, hairC); bx(top, .12, .32, .5, .29, 1.95, 0, hairC); bx(top, .6, .38, .12, 0, 1.94, .26, hairC); break;
      case 8: bx(top, .12, .3, .62, 0, 2.27, 0, hairC); bx(top, .1, .1, .45, 0, 2.43, 0, hairC); break;
      case 9: cap(); shortSide(); bx(top, .28, .28, .28, 0, 2.4, .06, hairC); break;
    }
    /* accessoires gratuits (bits) */
    var RED = 0xd9362b, GOLD = 0xffd24a;
    if (ac & 1) { bx(top, .88, .16, .58, 0, 1.5, 0, RED); bx(top, .18, .5, .06, .2, 1.22, -.3, RED); }
    if (ac & 2) { bx(top, .1, .1, .06, -.1, 1.47, -.27, RED); bx(top, .1, .1, .06, .1, 1.47, -.27, RED); bx(top, .06, .06, .07, 0, 1.47, -.27, 0x8a1c1c); }
    if (ac & 4) { bx(top, .5, .2, .1, 0, 1.64, -.27, hairC); bx(top, .34, .14, .1, 0, 1.53, -.27, hairC); }
    if (ac & 8) { bx(top, .3, .06, .05, 0, 1.745, -.3, hairC); }
    if (ac & 16) { bx(top, .44, .04, .04, 0, 1.44, -.27, GOLD); bx(top, .1, .1, .04, 0, 1.34, -.28, GOLD); }
    if (ac & 32) { bx(top, .84, 1.0, .06, 0, 1.0, .33, 0x8a1c3a); bx(top, .92, .1, .52, 0, 1.5, 0, 0x8a1c3a); }
    if (ac & 64) { bx(top, .05, .14, .05, -.29, 1.72, 0, GOLD); bx(top, .05, .14, .05, .29, 1.72, 0, GOLD); }
    if (ac & 128) { bx(top, .16, .14, .03, .13, 1.88, -.295, 0x111111); bx(top, .57, .03, .57, 0, 1.98, 0, 0x111111); }
    if (ac & 256) { bx(top, .11, .11, .08, 0, 1.79, -.32, 0xe02020); }
    if (ac & 512) { bx(top, .1, .06, .02, -.17, 1.77, -.285, 0xff7a90); bx(top, .1, .06, .02, .17, 1.77, -.285, 0xff7a90); }

    /* bras (epaule -> coude) */
    var arms = [];
    [-1, 1].forEach(function (s) {
      var sh = new T.Group(); sh.position.set(s * .53, 1.44, 0); top.add(sh); bx(sh, .2, .4, .22, 0, -.2, 0, sleeve);
      var el = new T.Group(); el.position.set(0, -.4, 0); sh.add(el); bx(el, .18, .34, .2, 0, -.17, 0, skin); bx(el, .19, .12, .22, 0, -.4, 0, skin);
      arms.push([sh, el]);
    });
    /* jambes (hanche -> genou) */
    var legs = [];
    [-1, 1].forEach(function (s) {
      var hip = new T.Group(); hip.position.set(s * .2, .52, 0); rig.add(hip); bx(hip, .31, .27, .35, 0, -.135, 0, pants);
      var kn = new T.Group(); kn.position.set(0, -.27, 0); hip.add(kn); bx(kn, .28, .17, .32, 0, -.1, 0, pants); bx(kn, .3, .08, .44, 0, -.2, -.05, shoe); bx(kn, .3, .03, .46, 0, -.255, -.05, 0x111111);
      legs.push([hip, kn]);
    });
    g.userData.av = { T: T, rig: rig, lean: lean, top: top, head: head, arms: arms, legs: legs, ph: 0, t: 0, st: { sp: 0, air: 0, sit: 0, run: 0 } };
    return g;
  }
  function ease(o, k, v, f) { o.rotation[k] += (v - o.rotation[k]) * f; }
  /* ---- emotes : 0 salut, 1 danse, 2 rire, 3 triste, 4 applaudir, 5 coeur, 6 reflechir, 7 colere ---- */
  var EMO = [["👋", "Salut"], ["💃", "Danse"], ["😂", "Rire"], ["😢", "Triste"], ["👏", "Applaudir"], ["❤️", "Cœur"], ["🤔", "Réfléchir"], ["😡", "Colère"]];
  /* les cinq danses apprises a l'ecole de danse des lutins (cle de sauvegarde) */
  var DANCE = [["🕺", "Farfadet", "farfadet"], ["✨", "Luciole", "luciole"], ["⛏️", "Mineur", "mineur"], ["🍄", "Champignons", "champignon"], ["🔥", "Brasier", "brasier"]];
  var DANCE0 = EMO.length;
  DANCE.forEach(function (d) { EMO.push([d[0], d[1], d[2]]); });
  /* duree d'une emote en secondes */
  function emoDur(id) { return id === 1 ? 4 : id >= DANCE0 ? 6.4 : 2.8; }
  function emoTex(T, ch) {
    var c = document.createElement("canvas"); c.width = c.height = 96; var x = c.getContext("2d");
    x.fillStyle = "rgba(255,255,255,.92)"; x.strokeStyle = "#111"; x.lineWidth = 6; x.beginPath(); x.arc(48, 46, 38, 0, 6.283); x.fill(); x.stroke();
    x.font = "52px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, 48, 50);
    var t = new T.CanvasTexture(c); return t;
  }
  function emote(g, id) {
    var a = g && g.userData && g.userData.av; if (!a || id < 0 || id >= EMO.length) return;
    if (a.emo && a.emo.sprite) { try { g.remove(a.emo.sprite); } catch (e) {} }
    var sp = null;
    try { sp = new a.T.Sprite(new a.T.SpriteMaterial({ map: emoTex(a.T, EMO[id][0]), transparent: true, depthTest: false })); sp.scale.set(1.05, 1.05, 1); sp.position.set(0, 3.5, 0); sp.renderOrder = 10; g.add(sp); } catch (e) {}
    a.emo = { id: id, t: 0, dur: emoDur(id), sprite: sp };
  }
  function emoteStop(g) { var a = g && g.userData && g.userData.av; if (a && a.emo) { if (a.emo.sprite) { try { g.remove(a.emo.sprite); } catch (e) {} } a.emo = null; } }
  /* jeux de jambes : 4 figures par danse ; b = battement de -1 a 1 */
  var PAS = {
    pascote: function (q, b) { var i = b > 0 ? 0 : 1, a = Math.abs(b); q.w[i] = a * .65; q.x = (i ? 1 : -1) * a * .14; q.plie(a * .35); },
    coups: function (q, b) { var i = b > 0 ? 0 : 1, a = Math.abs(b); q.h[i] = a * 1.35; q.y = a * .08; },
    talons: function (q, b) { var i = b > 0 ? 0 : 1, a = Math.abs(b); q.h[i] = -a * .35; q.n[i] = -a * 1.7; q.y = a * .14; },
    genoux: function (q, b) { var i = b > 0 ? 0 : 1, a = Math.abs(b); q.h[i] = a * 1.45; q.n[i] = -a * 1.8; q.y = a * .1; },
    ecart: function (q, b) { var a = Math.abs(b); q.w[0] = q.w[1] = a * .6; q.y = a * .25; q.plie((1 - a) * .5); },
    plie: function (q, b) { var a = Math.abs(b); q.w[0] = q.w[1] = .28; q.plie(a * .95); },
    arabesque: function (q, b) { var i = b > 0 ? 0 : 1, a = Math.min(1, Math.abs(b) * 1.4); q.h[i] = -a * 1.15; q.h[1 - i] = a * .2; q.n[1 - i] = -a * .4; q.lean = -a * .25; },
    cosaque: function (q, b) { var i = b > 0 ? 0 : 1; q.plie(.95); q.h[i] = 1.45; q.n[i] = -.1; q.y = Math.abs(b) * .1; },
    croise: function (q, b) { var a = Math.abs(b), s = b > 0 ? 1 : -1; q.w[0] = q.w[1] = s > 0 ? -a * .3 : a * .5; q.x = Math.sin(b * 1.5) * .06; q.plie(a * .45); q.y = a * .08; }
  };
  var CHORE = { 1: [9, "pascote", "coups", "croise", "ecart"], 8: [6.3, "talons", "coups", "ecart", "genoux"], 9: [3.1, "arabesque", "croise", "plie", "arabesque"],
    10: [6.4, "plie", "genoux", "pascote", "cosaque"], 11: [7.2, "genoux", "ecart", "talons", "pascote"], 12: [6.8, "coups", "arabesque", "cosaque", "ecart"] };
  function jambes(id, t) {
    var c = CHORE[id]; if (!c) return null;
    var q = { h: [0, 0], n: [0, 0], w: [0, 0], x: 0, y: 0, lean: 0 };
    q.plie = function (a) { for (var i = 0; i < 2; i++) { q.h[i] += a; q.n[i] -= 2 * a; } q.y -= .5 * (1 - Math.cos(a)); };
    PAS[c[1 + Math.floor(t / (emoDur(id) / 4)) % 4]](q, Math.sin(t * c[0]));
    return q;
  }
  function animate(g, dt, sp, air, sit) {
    var a = g && g.userData && g.userData.av; if (!a) return; dt = Math.min(.1, dt || .016); a.t += dt;
    var s = a.st, k = Math.min(1, dt * 12);
    s.sp += ((sp || 0) - s.sp) * Math.min(1, dt * 9); s.air += ((air ? 1 : 0) - s.air) * Math.min(1, dt * 14); s.sit += ((sit ? 1 : 0) - s.sit) * Math.min(1, dt * 9);
    var run = Math.max(0, Math.min(1, (s.sp - 4.2) / 2)), walk = Math.max(0, Math.min(1, s.sp / 2.4)) * (1 - s.air) * (1 - s.sit);
    a.ph += dt * (s.sp > .2 ? 5.2 + s.sp * 1.05 : 0);
    var sw = Math.sin(a.ph), sw2 = Math.sin(a.ph + Math.PI), amp = (.55 + run * .5) * walk, bend = (.25 + run * .5) * walk;
    var armAmp = (.5 + run * .55) * walk, br = Math.sin(a.t * 1.7) * .02, L = a.legs, A = a.arms, jump = s.air, sitv = s.sit;
    var tL0 = sw * amp * (1 - jump) * (1 - sitv) + jump * .45 + sitv * 1.5, tL1 = sw2 * amp * (1 - jump) * (1 - sitv) + jump * .2 + sitv * 1.5;
    var tS0 = -Math.max(0, -sw) * bend * (1 - jump) * (1 - sitv) - jump * .95 - sitv * 1.5, tS1 = -Math.max(0, -sw2) * bend * (1 - jump) * (1 - sitv) - jump * .75 - sitv * 1.5;
    var tA0 = sw2 * armAmp * (1 - jump) * (1 - sitv) + jump * 2.5 + sitv * .5 + br, tA1 = sw * armAmp * (1 - jump) * (1 - sitv) + jump * 2.3 + sitv * .5 - br;
    var tE0 = .22 + run * .9 * walk + jump * .2 + sitv * 1.0, tE1 = tE0, tZ0 = -.06 - jump * .5, tZ1 = .06 + jump * .5;
    var tLean = -.04 - run * .22 * walk - jump * .05 + sitv * .06, tLeanZ = 0, tW0 = 0, tW1 = 0, tX = 0, tRig = Math.abs(Math.sin(a.ph * 2)) * .04 * walk + Math.sin(a.t * 1.7) * .008 - sitv * .08;
    /* emote en cours : elle remplace la pose (et s'arrete des qu'on bouge / s'assoit) */
    var em = a.emo;
    if (em) {
      em.t += dt;
      if (em.t > em.dur || s.sp > 1.4 || sitv > .5 || s.air > .5) { if (em.sprite) { try { g.remove(em.sprite); } catch (e) {} } a.emo = em = null; }
      else {
        var t = em.t, id = em.id, ph = Math.min(1, t * 5), fade = Math.max(0, Math.min(1, (em.dur - t) * 3));
        if (em.sprite) { em.sprite.position.y = 3.4 + Math.sin(t * 5) * .06 + Math.min(.4, t * 1.2); em.sprite.material.opacity = fade; var sc = 1.05 * Math.min(1, t * 6); em.sprite.scale.set(sc, sc, 1); }
        tL0 = tL1 = 0; tS0 = tS1 = 0;
        if (id === 0) { tA1 = 2.7 * ph; tZ1 = .5 + Math.sin(t * 11) * .45; tE1 = .5 + Math.sin(t * 11) * .3; tA0 = .1; tE0 = .2; }
        else if (id === 1) { var bt = Math.sin(t * 9); tRig = Math.abs(bt) * .16; tA0 = 1.9 + bt * 1.1; tA1 = 1.9 - bt * 1.1; tE0 = tE1 = .8; tL0 = bt * .45; tL1 = -bt * .45; tS0 = -Math.max(0, bt) * .6; tS1 = -Math.max(0, -bt) * .6; tLeanZ = bt * .16; g.rotation.y += dt * 2.2; }
        else if (id === 2) { tLean = .22 + Math.sin(t * 20) * .07; tRig = Math.abs(Math.sin(t * 14)) * .05; tA0 = tA1 = .9; tE0 = tE1 = 1.5; }
        else if (id === 3) { tLean = -.38 * ph; tA0 = tA1 = .05; tE0 = tE1 = .1; tRig = -.03 * ph; }
        else if (id === 4) { tA0 = tA1 = 1.25; tE0 = tE1 = 1.2; var cl = Math.sin(t * 15); tZ0 = -.25 + cl * .24; tZ1 = .25 - cl * .24; }
        else if (id === 5) { tA0 = tA1 = 2.95 * ph; tE0 = tE1 = .55; tZ0 = -.55 * ph; tZ1 = .55 * ph; tRig = Math.sin(t * 6) * .02; }
        else if (id === 6) { tA1 = 1.0; tE1 = 2.1; tA0 = .6; tE0 = 1.2; tLeanZ = .08; tLean = .05; }
        else if (id === 7) { var st = Math.sin(t * 16); tL0 = st * .3; tL1 = -st * .3; tA0 = tA1 = .1; tE0 = tE1 = 1.35; tLeanZ = Math.sin(t * 30) * .05; tLean = -.12; tRig = Math.abs(st) * .02; }
        else if (id === 8) {   /* danse du farfadet : sauts vifs et demi-tour */
          var c8 = t * 3.1, b8 = Math.sin(c8), h8 = Math.abs(b8);
          tRig = h8 * .12;
          tL0 = b8 * .6; tL1 = -b8 * .6;
          tS0 = -Math.max(0, -b8) * .9; tS1 = -Math.max(0, b8) * .9;
          tA0 = 1.55 + Math.sin(c8 * 2) * .95; tA1 = 1.55 - Math.sin(c8 * 2) * .95;
          tE0 = tE1 = 1.05 + Math.abs(Math.sin(c8 * 2)) * .55;
          tZ0 = -.45 - h8 * .35; tZ1 = .45 + h8 * .35;
          tLeanZ = b8 * .13;
          if (t % 1.6 > 1.24) { tA0 = tA1 = 2.5; tZ0 = -.2; tZ1 = .2; tRig = .05; g.rotation.y += dt * 4.6; }
        }
        else if (id === 9) {   /* danse de la luciole : lente et flottante */
          var w9 = Math.sin(t * 1.5);
          tA0 = 2.55 + w9 * .55; tA1 = 2.55 - w9 * .55;
          tE0 = tE1 = .35 + Math.abs(w9) * .35;
          tZ0 = -.95 - w9 * .35; tZ1 = .95 + w9 * .3;
          tLeanZ = w9 * .14; tLean = .05;
          tL0 = w9 * .2; tL1 = -w9 * .2;
          tRig = Math.abs(Math.sin(t * 3)) * .05;
          g.rotation.y += dt * .85;
        }
        else if (id === 10) {   /* danse du mineur : le rythme du pic */
          var m10 = Math.sin(t * 6.4), up10 = Math.max(0, m10);
          tA0 = tA1 = .35 + up10 * 2.3; tE0 = tE1 = .55 + up10 * .35;
          tZ0 = -.12; tZ1 = .12;
          tLean = .12 + up10 * .16;
          tL0 = m10 * .28; tL1 = -m10 * .28;
          tS0 = -Math.max(0, -m10) * .5; tS1 = -Math.max(0, m10) * .5;
          tRig = Math.abs(m10) * .05;
          tLeanZ = Math.sin(t * 3.2) * .07;
        }
        else if (id === 11) {   /* ronde des champignons : on tourne en sautillant */
          var b11 = Math.sin(t * 3.6);
          tA0 = tA1 = 1.45 + b11 * .28; tE0 = tE1 = 1.25;
          tZ0 = -.35 - b11 * .18; tZ1 = .35 + b11 * .18;
          tL0 = b11 * .55; tL1 = -b11 * .55;
          tS0 = -Math.max(0, -b11) * .8; tS1 = -Math.max(0, b11) * .8;
          tRig = Math.abs(b11) * .1; tLean = .06;
          g.rotation.y += dt * 2.2;
        }
        else if (id === 12) {   /* danse du brasier : arabesques et pirouette */
          var f12 = Math.sin(t * 2.4);
          tA0 = 2.15 + f12 * 1.15; tA1 = 2.15 - f12 * 1.15;
          tE0 = tE1 = .6 + Math.abs(f12) * .45;
          tZ0 = -.6 - f12 * .45; tZ1 = .6 + f12 * .4;
          tL0 = f12 * .36; tL1 = -f12 * .36;
          tS0 = -Math.max(0, -f12) * .55; tS1 = -Math.max(0, f12) * .55;
          tRig = Math.abs(Math.sin(t * 4.8)) * .13;
          tLean = -.08 + Math.sin(t * 4.8) * .05;
          if (t % 3.6 > 2.8) { tA0 = tA1 = 2.95; tE0 = tE1 = .25; tZ0 = -.85; tZ1 = .85; tRig = .04; g.rotation.y += dt * 5; }
        }
      }
    }
    var q = a.emo && jambes(a.emo.id, a.emo.t);
    if (q) { tL0 = q.h[0]; tL1 = q.h[1]; tS0 = q.n[0]; tS1 = q.n[1]; tW0 = -q.w[0]; tW1 = q.w[1]; tX = q.x; tRig = q.y; tLean += q.lean; }
    ease(L[0][0], "z", tW0, k); ease(L[1][0], "z", tW1, k); a.rig.position.x += (tX - a.rig.position.x) * k;
    ease(L[0][0], "x", tL0, k); ease(L[1][0], "x", tL1, k); ease(L[0][1], "x", tS0, k); ease(L[1][1], "x", tS1, k);
    ease(A[0][0], "x", tA0, k); ease(A[1][0], "x", tA1, k); ease(A[0][1], "x", tE0, k); ease(A[1][1], "x", tE1, k);
    ease(A[0][0], "z", tZ0, k); ease(A[1][0], "z", tZ1, k);
    ease(a.lean, "x", tLean, k); ease(a.lean, "z", tLeanZ, k); a.rig.position.y += (tRig - a.rig.position.y) * k;
  }
    window.YYAvatar = { build: build, animate: animate, emote: emote, emoteStop: emoteStop, EMO: EMO, LOOK: LOOK, emoDur: emoDur, DANCES: DANCE, DANCE0: DANCE0 };
})();
