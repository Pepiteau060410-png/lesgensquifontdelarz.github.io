/* =====================================================================
   RESEAU PEER (PeerJS) : couche commune, robuste sur telephone / 4G
   ---------------------------------------------------------------------
   Pourquoi ce fichier ?
   Le serveur de rencontre public de PeerJS (0.peerjs.com) est partage par
   tout le monde : il limite le debit, tombe parfois, et certains reseaux
   mobiles (CGNAT des operateurs, proxys d'application, ecran verrouille)
   coupent la connexion. Resultat : erreur PeerJS de type "network".
   Ici on centralise :
     - la configuration du serveur de rencontre (+ un serveur de secours),
     - des serveurs STUN fiables (le TURN par defaut de PeerJS est mort :
       turn:eu-0.turn.peerjs.com / us-0.turn.peerjs.com ne repondent plus,
       il faisait perdre de precieuses secondes a la connexion),
     - des nouvelles tentatives espacees (evite le blocage 429 "trop de
       demandes" qui arrivait quand on retentait toutes les 4 s),
     - la reprise immediate quand le telephone se reveille ou retrouve
       du reseau (online / visibilitychange / pageshow / focus).
   Utilisation (facultative, le reste du site continue de marcher sans) :
     var pr = YYPeerNet.create(HOST_ID);   // ou YYPeerNet.create()
     pr.on("open", function () { YYPeerNet.ok(); ... });
     pr.on("error", function (e) { YYPeerNet.report(e); ... });
     setTimeout(retenter, YYPeerNet.delay());
     YYPeerNet.resume(function () { ... retenter tout de suite ... });
   Reglages possibles depuis une page, avant ce script :
     window.__yyPeerServers = [{ host:"mon-serveur", port:443, path:"/", secure:true, key:"peerjs" }];
     window.__YY_TURN = [{ urls:"turn:mon-turn:3478", username:"u", credential:"p" }];
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYPeerNet) return;

  var CLOUD = { host: "0.peerjs.com", port: 443, path: "/", secure: true, key: "peerjs", nom: "PeerJS" };
  /* serveur de secours : meme protocole PeerJS, teste et joignable (voir LISEZMOI).
     Il ne sert QUE si le serveur principal enchaine les echecs reseau. */
  var SECOURS = [{ host: "dechess-org-peerjs.vercel.app", port: 443, path: "/", secure: true, key: "peerjs", nom: "secours" }];

  var STUN = [
    "stun:stun.l.google.com:19302",
    "stun:stun1.l.google.com:19302",
    "stun:stun2.l.google.com:19302",
    "stun:stun3.l.google.com:19302"
  ];

  function listeServeurs() {
    var l = [];
    if (Array.isArray(window.__yyPeerServers) && window.__yyPeerServers.length) l = l.concat(window.__yyPeerServers);
    return l.concat([CLOUD], SECOURS);
  }

  var idx = 0, essais = 0, echecs = 0, dernier = null, fatal = null, dernierOk = 0;
  try { var s = parseInt(sessionStorage.getItem("yyPeerSrv"), 10); if (!isNaN(s) && s > 0) idx = s; } catch (e) {}
  if (idx >= listeServeurs().length) idx = 0;

  function courant() { var l = listeServeurs(); if (idx >= l.length) idx = 0; return l[idx]; }

  function glace() {
    var l = [{ urls: STUN }];
    if (Array.isArray(window.__YY_TURN)) l = l.concat(window.__YY_TURN);
    return { iceServers: l, sdpSemantics: "unified-plan" };
  }

  function create(id) {
    if (typeof Peer === "undefined") throw new Error("PeerJS non charge");
    var v = courant();
    var o = { host: v.host, port: v.port, path: v.path, secure: v.secure, key: v.key, config: glace(), debug: 0 };
    return id ? new Peer(id, o) : new Peer(o);
  }

  /* echec reseau du serveur de rencontre : on change de serveur au 2e d'affilee */
  var RESEAU = { network: 1, "socket-error": 1, "socket-closed": 1, "server-error": 1, "ssl-unavailable": 1, disconnected: 1 };
  function report(err) {
    if (!err) return;
    var t = err.type || (typeof err === "string" ? err : null);
    if (!t) return;
    dernier = t;
    if (t === "browser-incompatible" || t === "ssl-unavailable" || t === "invalid-id" || t === "invalid-key") fatal = t;
    if (t === "unavailable-id" || t === "peer-unavailable" || t === "webrtc") return;
    if (!RESEAU[t]) return;
    echecs++;
    if (echecs >= 2) {
      echecs = 0; essais = 0;
      var l = listeServeurs();
      if (l.length > 1) {
        idx = (idx + 1) % l.length;
        dernier = t;
        try { sessionStorage.setItem("yyPeerSrv", String(idx)); } catch (e) {}
      }
    }
  }

  function ok() {
    essais = 0; echecs = 0; fatal = null; dernierOk = Date.now();
    try { sessionStorage.setItem("yyPeerSrv", String(idx)); } catch (e) {}
  }

  /* attente avant nouvelle tentative : 1,2 s -> 2,4 s -> 4,8 s -> 9,6 s -> 19,2 s (max 20 s) */
  function delay() {
    var d = Math.min(20000, 1200 * Math.pow(2, Math.min(essais, 4)));
    essais++;
    return Math.round(d + Math.random() * 600);
  }

  var TEXTES = {
    network: "serveur de rencontre injoignable (reseau)",
    "socket-error": "connexion au serveur interrompue",
    "socket-closed": "connexion au serveur fermee",
    "server-error": "serveur de rencontre en erreur",
    "ssl-unavailable": "HTTPS obligatoire",
    "browser-incompatible": "navigateur sans WebRTC",
    "invalid-id": "identifiant invalide",
    "invalid-key": "cle de serveur invalide",
    "unavailable-id": "identifiant deja pris",
    "peer-unavailable": "hote introuvable",
    webrtc: "lien direct impossible (reseau trop ferme)",
    disconnected: "deconnecte du serveur"
  };
  function describe(t) { return t ? (TEXTES[t] || String(t)) : ""; }

  /* environnements ou le multijoueur ne peut pas marcher : on le dit clairement */
  function souci() {
    try {
      if (location.protocol === "file:") return "le site est ouvert depuis un fichier local : il faut passer par son adresse https";
      if (typeof RTCPeerConnection === "undefined") return "ce navigateur ne gere pas le pair-a-pair (WebRTC)";
      if (navigator.onLine === false) return "le telephone n'a plus de reseau";
    } catch (e) {}
    return "";
  }

  /* reprise immediate : retour au premier plan, redeverrouillage, reseau retrouve */
  var rappels = [], dernierAppel = 0;
  function reveil() {
    var t = Date.now();
    if (t - dernierAppel < 1500) return;
    dernierAppel = t;
    rappels.forEach(function (f) { try { f(); } catch (e) {} });
  }
  function resume(fn) { if (typeof fn === "function") rappels.push(fn); }
  ["online", "pageshow"].forEach(function (ev) { addEventListener(ev, reveil); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) reveil(); });
  addEventListener("focus", reveil);

  function info() {
    var v = courant();
    return {
      serveur: v.host,
      secours: idx > 0,
      dernier: dernier,
      texte: describe(dernier),
      essais: essais,
      fatal: fatal,
      enLigne: navigator.onLine !== false,
      souci: souci(),
      lastOk: dernierOk
    };
  }

  window.YYPeerNet = {
    create: create,
    report: report,
    ok: ok,
    delay: delay,
    describe: describe,
    resume: resume,
    souci: souci,
    info: info,
    lastError: function () { return dernier; },
    serveur: function () { return courant().host; }
  };
})();
