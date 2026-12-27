/* =====================================================================
   RESEAU PEER (PeerJS) : couche commune, robuste sur telephone / 4G
   ---------------------------------------------------------------------
   Pourquoi ce fichier ?
   Le serveur de rencontre public de PeerJS (0.peerjs.com) est partage par
   tout le monde : il limite le debit, tombe parfois, et certains reseaux
   mobiles (CGNAT des operateurs, proxys d'application, ecran verrouille)
   coupent la connexion. Resultat : erreur PeerJS de type "network".
   Ici on centralise :
     - la configuration du serveur de rencontre (un seul, le meme pour
       tous les joueurs : c'est ce qui permet de se retrouver),
     - des serveurs STUN fiables, et un relais TURN : sans relais, deux
       reseaux qui ne peuvent pas se joindre en direct (4G, NAT symetrique,
       box qui filtre les ports) ne se connectent jamais et l'ecran reste
       bloque sur "connexion...". Le relais public de PeerJS est partage et
       limite, mais il ne sert que si le lien direct echoue, donc il ne coute
       rien quand tout va bien.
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
  /* IMPORTANT : un seul serveur de rencontre, et le meme pour tout le monde.
     Deux joueurs qui ne passent pas par le meme serveur ne peuvent pas se
     voir : chacun reserve l'identifiant d'hote de son cote et se croit seul
     au monde ("serveur injoignable, je deviens hote"). On ne bascule donc
     jamais tout seul vers un autre serveur. Le choix se fait pour tout le
     site, dans la page HTML (window.__yyPeerServers), donc pareil pour tous. */

  var STUN = [
    "stun:stun.l.google.com:19302",
    "stun:stun1.l.google.com:19302",
    "stun:stun2.l.google.com:19302",
    "stun:stun3.l.google.com:19302"
  ];

  /* relais TURN : indispensable quand les deux appareils ne peuvent pas se
     joindre directement (deux operateurs mobiles, NAT symetrique, box qui
     filtre). Le navigateur ne s'en sert que si le lien direct echoue.
     Attention : eviter les serveurs TURN publics "de demonstration" dont les
     identifiants sont coupes (openrelay.metered.ca par exemple). */
  var TURN = [
    { urls: ["turn:eu-0.turn.peerjs.com:3478", "turn:us-0.turn.peerjs.com:3478"], username: "peerjs", credential: "peerjsp" }
  ];

  /* reglage du site (facultatif) : une seule adresse, la meme pour tous */
  function choisi() {
    var l = window.__yyPeerServers;
    if (Array.isArray(l) && l.length && l[0] && l[0].host) {
      var v = l[0];
      return {
        host: v.host,
        port: v.port || 443,
        path: v.path == null ? "/" : v.path,
        secure: v.secure !== false,
        key: v.key || "peerjs",
        nom: v.nom || v.host
      };
    }
    return CLOUD;
  }

  var essais = 0, echecs = 0, dernier = null, fatal = null, dernierOk = 0;

  function courant() { return choisi(); }

  function glace() {
    var l = [{ urls: STUN }].concat(TURN);
    if (Array.isArray(window.__YY_TURN)) l = l.concat(window.__YY_TURN);
    return { iceServers: l };
  }

  /* Une page a-t-elle impose son propre serveur ou son propre relais ? */
  function perso() {
    if (Array.isArray(window.__yyPeerServers) && window.__yyPeerServers.length) return true;
    if (Array.isArray(window.__YY_TURN) && window.__YY_TURN.length) return true;
    return false;
  }

  /* REGLE : tant que personne n'impose de serveur, on appelle PeerJS comme la
     premiere version du multijoueur le faisait (new Peer(id) / new Peer()),
     sans passer aucun reglage. C'est ce qui marchait : PeerJS applique alors
     ses propres adresses (0.peerjs.com, STUN et relais compris). Les reglages
     maison ne servent que si une page impose un serveur ou un relais, pour ne
     jamais remplacer ceux de PeerJS par une liste qui pourrait vieillir. */
  function create(id) {
    if (typeof Peer === "undefined") throw new Error("PeerJS non charge");
    if (!perso()) return id ? new Peer(id) : new Peer();
    var v = courant();
    var o = { host: v.host, port: v.port, path: v.path, secure: v.secure, key: v.key, config: glace() };
    return id ? new Peer(id, o) : new Peer(o);
  }

  /* On note l'erreur pour l'affichage et pour espacer les essais.
     On ne change JAMAIS de serveur ici : voir le commentaire plus haut. */
  var RESEAU = { network: 1, "socket-error": 1, "socket-closed": 1, "server-error": 1, "ssl-unavailable": 1, disconnected: 1 };
  function report(err) {
    if (!err) return;
    var t = err.type || (typeof err === "string" ? err : null);
    if (!t) return;
    dernier = t;
    if (t === "browser-incompatible" || t === "ssl-unavailable" || t === "invalid-id" || t === "invalid-key") fatal = t;
    if (!RESEAU[t]) return;
    echecs++;
  }

  function ok() {
    essais = 0; echecs = 0; fatal = null; dernierOk = Date.now();
  }

  /* attente avant nouvelle tentative : 0,8 s -> 1,6 s -> 3,2 s -> 6 s (max 6 s).
     Une attente qui montait jusqu'a 20 s donnait l'impression que le
     multijoueur ne repondait plus : on retrouve le rythme de la premiere
     version, qui retentait en moins de 6 s, tout en gardant de quoi eviter
     le blocage "trop de demandes" du serveur public. */
  function delay() {
    var d = Math.min(6000, 800 * Math.pow(2, Math.min(essais, 3)));
    essais++;
    return Math.round(d + Math.random() * 500);
  }

  var TEXTES = {
    network: "serveur de rencontre injoignable, nouvelle tentative en cours",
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
    "hote-muet": "l'hote ne repond pas (un ancien onglet du site est peut-etre reste ouvert)",
    disconnected: "deconnecte du serveur"
  };
  function describe(t) { return t ? (TEXTES[t] || String(t)) : ""; }

  /* erreurs qui ne sont pas des pannes : "identifiant deja pris" veut dire
     qu'un hote est deja la (on va le rejoindre), "hote introuvable" est un
     essai normal avant que l'hote arrive. On ne les affiche pas comme une
     panne reseau. */
  var DISCRET = { "unavailable-id": 1, "peer-unavailable": 1 };
  function grave(t) { return !!t && !DISCRET[t]; }

  /* page ouverte dans le navigateur interne d'une application (WhatsApp,
     Instagram, Facebook...) : le pair-a-pair y est souvent bloque, alors que
     le serveur de rencontre repond. C'est une cause classique sur telephone. */
  function appIntegree() {
    try {
      var u = navigator.userAgent || "";
      if (/(FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok|musical_ly|MicroMessenger|Twitter|GSA\/)/i.test(u)) return true;
      if (/iPhone|iPad|iPod/.test(u) && !/Safari\//.test(u)) return true;
    } catch (e) {}
    return false;
  }

  /* environnements ou le multijoueur ne peut pas marcher : on le dit clairement */
  function souci() {
    try {
      if (location.protocol === "file:") return "le site est ouvert depuis un fichier local : il faut passer par son adresse https";
      if (typeof RTCPeerConnection === "undefined") return "ce navigateur ne gere pas le pair-a-pair (WebRTC)";
      if (navigator.onLine === false) return "le telephone n'a plus de reseau";
      if (appIntegree()) return "page ouverte dans une application : ouvrez le site dans Safari ou Chrome";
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
      echecs: echecs,
      dernier: dernier,
      texte: describe(dernier),
      essais: essais,
      fatal: fatal,
      enLigne: navigator.onLine !== false,
      souci: souci(),
      lastOk: dernierOk
    };
  }

  /* mesure d'une connexion : ne leve jamais d'exception.
     Resultat dans window.__YYMPDIAG (diag.fin() explique un echec). */
  function suivre(c, tentative) {
    var debut = Date.now(), pc = null, refus = false;
    var d = { tentative: tentative, etatPeer: "offre envoyee", etatIce: "inconnu", candidatsLocaux: [], candidatsDistants: [], relaisUtilise: false, dureeMs: 0 };
    window.__YYMPDIAG = d;
    function note(l, t) { if (t && l.indexOf(t) < 0) l.push(t); }
    function log(q) { d.dureeMs = Date.now() - debut; try { console.log("[MPDIAG]", q, JSON.stringify(d)); } catch (e) {} }
    function stats() {
      try {
        if (!pc || !pc.getStats) return;
        pc.getStats().then(function (s) {
          s.forEach(function (v) {
            if (v.type === "local-candidate") note(d.candidatsLocaux, v.candidateType);
            if (v.type === "remote-candidate") note(d.candidatsDistants, v.candidateType);
            if (v.type === "candidate-pair" && v.state === "succeeded" && v.nominated) {
              var a = s.get(v.localCandidateId), b = s.get(v.remoteCandidateId);
              d.relaisUtilise = !!((a && a.candidateType === "relay") || (b && b.candidateType === "relay"));
            }
          });
          log("stats");
        }).catch(function () {});
      } catch (e) {}
    }
    try {
      pc = (c && c.peerConnection) || null;
      if (pc) {
        d.etatIce = pc.iceConnectionState;
        pc.addEventListener("icecandidate", function (e) { if (e.candidate) note(d.candidatsLocaux, e.candidate.type); });
        pc.addEventListener("icecandidateerror", function (e) { if (e.errorCode === 401 || e.errorCode === 403) refus = true; });
        pc.addEventListener("iceconnectionstatechange", function () { d.etatIce = pc.iceConnectionState; log("ice"); stats(); });
      }
    } catch (e) {}
    d.ouvert = function () { d.etatPeer = "connecte"; stats(); };
    d.fin = function () {
      d.etatPeer = "echec"; stats(); log("echec");
      if (!pc) return "mesure impossible";
      var maison = Array.isArray(window.__YY_TURN) && window.__YY_TURN.length;
      var relais = d.candidatsLocaux.indexOf("relay") >= 0;
      var t = !d.candidatsLocaux.length ? "aucun candidat local"
        : relais ? "relais obtenu mais aucun chemin"
        : refus ? "relais refuse (identifiants)"
        : "aucun relais obtenu";
      if (!maison) t += ", pas de relais propre au site";
      return t + " - voir diagnostic-multijoueur.html";
    };
    return d;
  }

  window.YYPeerNet = {
    suivre: suivre,
    create: create,
    report: report,
    ok: ok,
    delay: delay,
    describe: describe,
    grave: grave,
    resume: resume,
    souci: souci,
    info: info,
    lastError: function () { return dernier; },
    serveur: function () { return courant().host; }
  };
})();
