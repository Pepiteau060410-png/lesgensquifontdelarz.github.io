/* =====================================================================
   LA GAZETTE DES YOLEYOLE
   - un petit stand vertical, juste a droite de l'office du tourisme du
     port, distribue gratuitement le numero du jour (voir js/21-port-gertrude.js) ;
   - la gazette donne la date du jour, l'etat des evenements aleatoires du
     site (saisons de la gare, boutiques, dragon, Cadef, Joser, KaplouTch...)
     et quelques brins de lore : carnet, petites annonces, faits divers ;
   - le contenu est tire au sort une fois par jour (meme numero toute la
     journee), a partir de la date : pas besoin de sauvegarde ;
   - une fois par jour, 20 secondes apres l'arrivee sur le site, une
     notification (meme style que les messages de Cadef) signale le
     nouveau numero disponible au port.
   API : window.__yyGazette.html() · .data() · .notify() · .key()
   ===================================================================== */
(function () {
  "use strict";
  if (window.__yyGazette) return;

  var DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MONTHS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
  var MONTHS_ACC = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var NOTIF_KEY = "yyGazette_notif_v1", DELAY = 20000;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function key(d) { d = d || new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }

  /* tirage au sort stable pour une date donnee : le meme numero toute la journee */
  function rng(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function pick(arr, R) { return arr[Math.floor(R() * arr.length) % arr.length]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function deNom(n) { return /^[aeiouyàâäéèêëîïôöûü]/i.test(n) ? "d’" + n : "de " + n; }

  /* ---------------- etat reel du site ---------------- */
  function state(d) {
    var m = d.getMonth() + 1, j = d.getDate(), h = d.getHours(), v = m * 100 + j;
    var season;
    if (v >= 1001 && v <= 1114) season = "halloween";
    else if (v >= 1115 || v <= 115) season = "xmas";
    else season = "plant";
    try { if (typeof window.__yySeason === "function") season = window.__yySeason() || season; } catch (e) {}
    var revoOn = null;
    try { if (window.__yyRevo && typeof window.__yyRevo.isActive === "function") revoOn = !!window.__yyRevo.isActive(); } catch (e) {}
    if (revoOn === null) revoOn = (m === 1 || m === 3 || m === 5 || m === 10) && j % 2 === 0;
    var next = null;
    try { if (window.__yyRevo && typeof window.__yyRevo.nextDate === "function") next = window.__yyRevo.nextDate(); } catch (e) {}
    if (!next) {
      for (var i = 1; i < 800; i++) {
        var n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i), nm = n.getMonth() + 1;
        if ((nm === 1 || nm === 3 || nm === 5 || nm === 10) && n.getDate() % 2 === 0) { next = n; break; }
      }
    }
    return {
      date: d,
      season: season,                                   /* halloween | xmas | plant */
      xmasShop: m === 12 || (m === 1 && j === 1),        /* boutique du Pere Noel */
      nouvelAn: (m === 12 && j >= 27) || (m === 1 && j <= 5),
      revoOn: revoOn,
      revoNext: next,
      dragonDort: h >= 20 || h < 9,                      /* grotte : 20 h -> 9 h */
      nuit: h >= 19 || h < 8                              /* village : 19 h -> 8 h */
    };
  }

  function fmtJour(d) { return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS_ACC[d.getMonth()]; }
  function fmtDateLong(d) { return cap(DAYS[d.getDay()]) + " " + d.getDate() + " " + MONTHS_ACC[d.getMonth()] + " " + d.getFullYear(); }
  function issueNo(d) { return Math.floor((d - new Date(2020, 0, 1)) / 86400000) + 1; }

  /* ---------------- vocabulaire du carnet et des annonces ---------------- */
  var NOMS = ["Marcel Pichenou", "Ginette Trottemenu", "Robert Caillou-sec", "Huguette Bonneteau", "Fernand Moulu", "Odette Passepartout", "Émile Brocante", "Raymonde Tissu", "Gaston Pataud", "Simone Clapet", "Norbert Flageolet", "Yvette Crampon", "Lucien Tirelire", "Paulette Escabeau", "Alphonse Gribouille", "Marguerite Passepoil", "Célestin Bricole", "Jeannine Topinambour", "Aristide Fonddecuve", "Berthe Manivelle", "Prosper Cabochon", "Angele Petitpoids"];
  var CAUSES = ["des suites d'une longue discussion avec un caillou", "d'une indigestion de cookies expérimentaux", "en tombant dans une dimension parallèle mal signalée", "d'un excès de zèle au bureau de change", "après avoir voulu prouver que la mare n'était pas si profonde", "d'une allergie soudaine aux guides touristiques", "en essayant de rendre service à Dave, ce qui était courageux", "d'un rhume contracté au puits de méduses", "pour avoir tenu à goûter le nectar des danseuses", "des suites d'un duel de forge qu'il avait pourtant gagné"];
  var CEREMONIES = ["au petit cimetière derrière la gare", "dans la salle des fêtes d'Articleland", "au temple blanc de l'île, à 10 h précises", "sur le quai du port, entre deux mouettes", "à la bibliothèque d'Armalde, qui prête aussi les chaises", "dans la taverne de Dove, ce qui ne surprend personne"];
  var OBJETS = ["un sous-marin jaune légèrement ensablé", "un lot de quatre cents guides touristiques dédicacés par Gérard", "une mongolfière orange dont le propriétaire est très pressé", "un bocal non identifié, vendu sans étiquette", "une imprimante d'aracnus en parfait état de bourrage", "un caillou qui voyage, très bien élevé", "une collection de citrouilles de la gare", "trois mètres de fanions de l'office du tourisme", "un canard qui clignote, à ne pas regarder fixement", "une échelle de la mine, sans la mine"];
  var ETATS = ["en très bon état", "état correct, quelques dimensions manquantes", "comme neuf, boîte quantique d'origine", "avec une légère présence", "fonctionne une fois sur trois", "mode d'emploi en zglebeulp fourni"];
  var PRIX = ["douze zglebeulps", "un cookie et demi", "trois cailloux", "un guide de l'office, le rose", "gratuit, mais il faut venir le chercher la nuit", "un service rendu à Dave, dont on ne parle pas"];
  var CONTACTS = ["s'adresser au stand de la gazette, on transmettra", "passer par la taverne de Dove", "demander Gérard à l'office, il fera semblant de savoir", "laisser un mot dans la boîte de la bibliothèque d'Armalde", "crier « coin » trois fois depuis le quai"];
  var RECHERCHES = ["un canard qui clignote", "la page quatre du guide du port", "une dent de dragon, inoffensive", "le mode d'emploi de la montgolfière", "un caillou répondant au nom de Joser", "une recette de cookie sans farine ni four", "le deuxième employé de l'office du tourisme", "une idée qui tiendrait dans la journée"];
  var RECOMPENSES = ["deux tickets de tombola déjà perdus", "un guide dédicacé", "l'estime de Gérard", "un caillou", "rien, mais avec le sourire", "un cookie tiède"];

  var UNES = [
    ["LE PORT VA BIEN, MERCI", "Le quai tient debout pour la énième journée consécutive, ce que personne ici ne considère comme acquis. Les mouettes n'ont fait aucun commentaire."],
    ["ON A RETROUVÉ LE SILENCE DE LA GARE", "Il était derrière le tableau des destinations, entre deux affiches. Personne ne l'a réclamé, mais l'office du tourisme en prend note."],
    ["LE CAILLOU QUI VOYAGE POURRAIT PASSER AUJOURD'HUI", "Joser n'a pas confirmé. Il ne confirme jamais. Son itinéraire reste, comme toujours, une affaire de probabilités et de curiosité."],
    ["LA GAZETTE S'EXCUSE POUR HIER", "Le numéro d'hier contenait une erreur que nous préférons ne pas détailler. Le canard responsable a été déplacé, puis remis à sa place."],
    ["LES GUIDES DE L'OFFICE TOUJOURS AUSSI GRATUITS", "Ils restent payants en exactitude, précise Gérard, qui n'a rien changé à ses tarifs depuis 2019."]
  ];
  var UNES_SAISON = {
    halloween: ["LA GARE EST AUX CITROUILLES JUSQU'AU 14 NOVEMBRE", "Comme chaque année, les citrouilles ont remplacé la plante de service sans que personne n'ait signé de bon de commande. La plante attend son tour, dignement."],
    xmas: ["UN SAPIN OCCUPE LE HALL DE LA GARE", "Il est arrivé le 15 novembre et il est décorable, ce qui est déjà mieux que décoré. Le personnel demande qu'on ne le déplace pas avant le 15 janvier."],
    plant: ["LA PLANTE DE LA GARE ATTEND SON ARROSAGE", "Elle est revenue avec la fin des fêtes et ne réclame rien d'autre. Les spécialistes rappellent qu'une plante non arrosée est une plante qui réfléchit."]
  };
  var FAITS = [
    "Un canard a traversé la place de la gare en boitant, sans fournir d'explication. Personne n'a osé lui demander où il allait.",
    "Trois mouettes ont été vues en train de lire le tableau des destinations. Elles cherchaient apparemment la mer.",
    "La mare aux canards a débordé d'environ deux canards, selon un témoin qui n'en a compté qu'un.",
    "Un vacarme a été signalé dans la mine. Il s'agissait d'un caillou qui tombait, ce qui est son droit le plus strict.",
    "Un visiteur a demandé à l'office du tourisme où se trouvait l'office du tourisme. Gérard a répondu « ici », puis a refermé la porte avec douceur.",
    "Le bureau de change a affiché un taux si défavorable qu'un client a préféré repartir avec ses cailloux. Il a bien fait.",
    "Une devinette du dragon a été résolue par erreur, puis oubliée volontairement. La grotte n'a pas porté plainte.",
    "La fabrique de cookies a produit cette nuit un lot dont personne ne veut parler. Le lot, lui, parle très bien."
  ];
  var METEO = [
    "Le ciel restera bleu au-dessus du port, sauf au-dessus du puits de méduses, où la question ne se pose pas.",
    "Vent faible sur la gare, avec des courants d'air dans le tableau des destinations. Prévoyez une écharpe pour les dimensions froides.",
    "Brouillard sur la mare dès la tombée du jour. Les canards appellent ça de l'intimité.",
    "Beau temps sur Articleland, ce qui n'arrange personne : les visiteurs restent plus longtemps.",
    "Neige possible au sommet des montagnes, comme tous les jours depuis qu'elles existent.",
    "Chaleur sèche dans la mine, fraîcheur correcte dans la grotte. Le contraste est apprécié du dragon."
  ];
  /* la ligne meteo suit le temps reel du site (shared/meteo.js) */
  function meteoLine(R) {
    var m = window.YYMeteo;
    if (!m) return pick(METEO, R);
    try {
      var s = m.state();
      if (s.tempete) return "Tempête sur le port : la mer passe par-dessus le quai et le vent distribue les tuiles. Rien ne part, rien n'arrive, et les mouettes ont annulé leur tournée.";
      if (s.brouillard) return "Brouillard sur tous les lieux en extérieur ce matin, le genre qui efface les horizons et rend les pilotes bavards en excuses. Les montgolfières restent au sol faute de lampe de brume. À l'intérieur, personne n'a rien remarqué.";
      if (s.nuit) return "Nuit claire sur les lieux en extérieur, ciel noir et étoilé, sans soleil pour se plaindre de l'heure. Les horaires de nuit sont appliqués avec une ponctualité de théâtre.";
      return pick(METEO, R);
    } catch (e) { return pick(METEO, R); }
  }
  var RESULTATS = [
    "Le duel de forge a été remporté par le forgeron, comme prévu par le règlement et par lui-même. Le visiteur repart avec une épée et une leçon.",
    "La course de l'hippodrome a été annulée faute de concurrents capables de rester sur la piste. Les chevaux présents ont été priés de ne pas témoigner.",
    "Le concours de bûches des lutins s'est terminé par un match nul, ce qui n'était jamais arrivé et n'arrivera plus.",
    "Le championnat de cailloux a vu la victoire d'un caillou qui n'était pas inscrit. Le comité envisage de l'inscrire pour l'an prochain."
  ];
  var TEMOIGNAGES = [
    "« Je ne savais pas que le port avait un journal », nous confie un passant qui vient pourtant d'en acheter un.",
    "« C'est gratuit, donc je ne vais pas me plaindre de la mise en page », estime une lectrice fidèle depuis ce matin.",
    "« L'important, c'est que ça parle du village », résume Gérard, qui n'a lu aucune ligne et tient à le préciser."
  ];

  /* ---------------- textes ---------------- */
  function une(st, R) {
    if (st.nouvelAn && st.date.getMonth() === 0) return ["BONNE ANNÉE, ANNONCE LE SITE, SANS PLUS DE DÉTAILS", "L'encadré de l'entrée affiche désormais « bonne année » à la place du compte à rebours, et les confettis continuent de tomber sur chaque page. Personne n'a encore trouvé comment les remercier."];
    if (st.nouvelAn) return ["LE NOUVEL AN APPROCHE, LES MOUETTES S'ENTRAÎNENT", "Les décorations sont en place depuis le 27 décembre et les feux d'artifice partent tout seuls, ce qui inquiète les assurances. Le compte à rebours est affiché à l'entrée du site, pour ceux qui auraient oublié le mois."];
    if (st.xmasShop) return ["LE PÈRE NOËL OUVRE SON STAND À LA PLACE DE LÉNINE", "La boutique du Père Noël remplace celle de la Révolution pour la saison, sans préavis ni ménagement. Lénine n'a pas commenté, ce qui est en soi un commentaire."];
    if (st.revoOn) return ["LÉNINE OUVRE BOUTIQUE : LA FILE EST COURTE, LES IDÉES LONGUES", "Nous sommes un jour pair de janvier, mars, mai ou octobre, et le stand rouge est donc ouvert. On y entre par curiosité et on en ressort avec un carton dont il vaut mieux ne pas lire l'étiquette."];
    var s = UNES_SAISON[st.season];
    if (st.season === "plant") return pick([UNES[0], UNES[1], UNES[2], UNES[3], UNES[4], s], R);
    return s;
  }

  function blocGare(st) {
    if (st.season === "halloween") return "La gare est décorée de citrouilles jusqu'au 14 novembre, puis elle changera d'humeur sans prévenir. La plante municipale attend son tour avec la patience de celles qui n'ont pas le choix.";
    if (st.season === "xmas") return "Un sapin occupe le hall de la gare depuis le 15 novembre. Il est décorable, ce qui est une manière élégante de dire que la décoration est un travail de visiteur.";
    return "La gare est revenue à sa plante ordinaire, qu'il faut arroser avec régularité. Elle ne dit rien, mais elle juge, et c'est déjà une forme de conversation.";
  }
  function blocBoutiques(st) {
    var t = [];
    if (st.revoOn) t.push("Le camarade Lénine tient boutique aujourd'hui : nous sommes un jour pair de janvier, mars, mai ou octobre. Il distribue des cartons, jamais d'explications.");
    else if (st.revoNext) t.push("La boutique de la Révolution est fermée ; Lénine ne passe que les jours pairs de janvier, mars, mai et octobre. Prochaine ouverture annoncée : " + fmtJour(st.revoNext) + ".");
    else t.push("La boutique de la Révolution est fermée, et le tableau des ouvertures est lui-même introuvable.");
    if (st.xmasShop) t.push("La boutique du Père Noël, elle, est ouverte : elle prend la place du stand rouge pour la saison et ne vend rien d'utile, conformément à la tradition.");
    else t.push("La boutique du Père Noël reste fermée jusqu'en décembre. Le Père Noël n'a pas donné de date et personne n'ose insister.");
    return t.join(" ");
  }
  function blocDragon(st) {
    if (st.dragonDort) return "Le dragon de la grotte dort, comme tous les jours entre 20 h et 9 h. Il est déconseillé de le réveiller, de lui vendre quelque chose ou de lui lire la gazette à voix haute.";
    return "Le dragon de la grotte est réveillé. Il accepte volontiers les devinettes, plus rarement les duels, et jamais les visites de courtoisie.";
  }
  function blocVillage(st) {
    return "À Articleland, Joser le caillou voyageur a une chance sur trois de s'arrêter devant un bâtiment, et KaplouTch une sur deux de parler russe à un passant distrait. Sur l'île des Yoleyole, le temple blanc ouvre à 10 h, 17 h et 22 h ; Mamie Momo reçoit entre les trois, selon son stock de nectar.";
  }
  function blocPort(st) {
    return "Cadef, le canard coincé entre plusieurs dimensions, devrait être visible sur le quai deux fois sur trois ; la troisième fois, il est ailleurs, ce qui ne change pas grand-chose à sa situation. Gérard tient l'office du tourisme et distribue neuf guides, avec une garantie d'exactitude strictement nulle.";
  }

  function carnet(st, R) {
    var out = [];
    var n = pick(NOMS, R), age = 74 + Math.floor(R() * 34);
    out.push("Nous apprenons avec le retard habituel le décès " + deNom(esc(n)) + ", " + age + " ans, " + esc(pick(CAUSES, R)) + ". La cérémonie se tiendra " + esc(pick(CEREMONIES, R)) + ". La famille remercie ceux qui viendront, et ceux qui enverront un caillou à la place, ce qui est accepté depuis peu.");
    var a = pick(NOMS, R), b = pick(NOMS, R);
    while (b === a) b = pick(NOMS, R);
    out.push(cap(esc(a)) + " et " + esc(b) + " uniront leurs destins " + ["samedi", "dimanche prochain", "à la prochaine lune", "dès que la salle sera libre"][Math.floor(R() * 4)] + ", " + esc(pick(CEREMONIES, R)) + ". Le buffet sera assuré par Dave, qui promet « moins de trois surprises ». Les listes de mariage sont déposées chez lui, ce qui inquiète les familles.");
    if (R() < .5) out.push("La famille " + esc(pick(NOMS, R)).split(" ")[1] + " annonce " + esc(pick(["un garçon nommé Coin, trois kilos deux, déjà capable de dire « coin » avec l'accent du port", "une fille prénommée Dimension, trois kilos un, qui regarde déjà les gens de travers", "des jumeaux, dont un caillou, ce qui pose des questions à la mairie", "petit Marcel, trois kilos deux, déjà capable de dire « coin » avec l'accent du port"], R)) + ".");
    return out;
  }

  function annonces(R) {
    var out = [];
    out.push("À VENDRE : " + pick(OBJETS, R) + ", " + pick(ETATS, R) + ". Prix : " + pick(PRIX, R) + ". " + cap(pick(CONTACTS, R)) + ".");
    out.push("RECHERCHE : " + pick(RECHERCHES, R) + ". Dernière localisation connue : " + pick(["sur le quai", "dans la gare", "du côté du puits de méduses", "chez Dave, probablement", "entre deux dimensions"], R) + ". Récompense : " + pick(RECOMPENSES, R) + ".");
    return out;
  }

  /* ---------------- rendu ---------------- */
  function data(d) {
    d = d || new Date();
    var st = state(d), R = rng((d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate()) * 2654435761);
    var u = une(st, R);
    return {
      jour: fmtDateLong(d), key: key(d), numero: issueNo(d), etat: st,
      une: u, gare: blocGare(st), boutiques: blocBoutiques(st), dragon: blocDragon(st),
      village: blocVillage(st), port: blocPort(st),
      carnet: carnet(st, R), annonces: annonces(R),
      faits: [pick(FAITS, R), pick(RESULTATS, R), meteoLine(R)],
      temoignage: pick(TEMOIGNAGES, R),
      hasards: [
        ["Cadef au port", "deux fois sur trois"],
        ["Joser dans Articleland", "une fois sur trois"],
        ["KaplouTch dans Articleland", "une fois sur deux"],
        ["Lénine croisé par un zglebeulp", "une fois sur quatre"],
        ["Le dragon propose un duel", "une fois sur trois"],
        ["Le dragon préfère une devinette", "une fois sur deux"]
      ]
    };
  }

  var CSS = "" +
    ".yylg{font-family:Georgia,'Times New Roman',serif;color:#1e1710;line-height:1.45}" +
    ".yylg .mast{text-align:center;border-bottom:3px double #2b1d14;padding-bottom:7px;margin-bottom:9px}" +
    ".yylg .mast h2{margin:0;font-size:clamp(18px,5.6vw,26px);letter-spacing:.13em;text-transform:uppercase;line-height:1.08;color:#a3241a}" +
    ".yylg .mast .sub{margin-top:4px;font-size:9.5px;letter-spacing:.19em;text-transform:uppercase;color:#6b5b45}" +
    ".yylg .mast .datem{margin-top:6px;font:700 11px/1.4 'Courier New',monospace;letter-spacing:.05em;color:#2b1d14;text-transform:uppercase}" +
    ".yylg .mast .datem span{display:block;font-weight:400;color:#6b5b45;text-transform:none;letter-spacing:.02em;margin-top:2px}" +
    ".yylg h3.une{margin:0 0 5px;font-size:clamp(16px,4.6vw,21px);line-height:1.16;letter-spacing:.01em;color:#1e1710;text-transform:uppercase}" +
    ".yylg p{margin:0 0 8px;font-size:13.5px;line-height:1.52;text-align:justify;hyphens:auto}" +
    ".yylg p.lead{font-size:14px;border-left:4px solid #a3241a;padding-left:8px;font-style:italic;color:#3a2a1c}" +
    ".yylg h4{margin:12px 0 5px;padding-top:6px;border-top:1px solid #b9ad98;font:700 10.5px 'Courier New',monospace;letter-spacing:.16em;text-transform:uppercase;color:#a3241a}" +
    ".yylg .k{font-weight:700}" +
    ".yylg ul{margin:0 0 8px;padding:0;list-style:none}" +
    ".yylg li{font-size:13px;line-height:1.5;margin:0 0 6px;padding-left:11px;position:relative}" +
    ".yylg li:before{content:'';position:absolute;left:0;top:6px;width:5px;height:5px;background:#a3241a}" +
    ".yylg .odds{font:700 12px/1.45 'Courier New',monospace;color:#2b1d14}" +
    ".yylg .foot{margin-top:10px;padding-top:7px;border-top:3px double #2b1d14;text-align:center;font:10px/1.5 'Courier New',monospace;letter-spacing:.06em;color:#6b5b45;text-transform:uppercase}" +
    ".yylg .stamp{display:inline-block;margin:2px 0 8px;border:2px solid #a3241a;color:#a3241a;font:700 9px 'Courier New',monospace;letter-spacing:.16em;padding:2px 6px;text-transform:uppercase;transform:rotate(-1.5deg)}" +
    "@media (max-width:420px){.yylg p{text-align:left}}";

  function html(d) {
    var D = data(d), s = D.etat;
    var out = '<style>' + CSS + '</style><div class="yylg">';
    out += '<div class="mast"><h2>La Gazette des Yoleyole</h2><div class="sub">Journal officieux du port de Gertrude &middot; fond\u00e9 par erreur en 1897</div>' +
      '<div class="datem">N\u00b0 ' + D.numero + ' &middot; ' + esc(D.jour) + '<span>Prix : gratuit, comme tout ce qui est mal imprim\u00e9</span></div></div>';
    if (s.nouvelAn) out += '<div class="stamp">\u00c9dition des f\u00eates</div>';
    out += '<h3 class="une">' + esc(D.une[0]) + '</h3><p class="lead">' + esc(D.une[1]) + '</p>';
    out += '<h4>L\u2019\u00e9tat du village</h4>';
    out += '<p><span class="k">La gare.</span> ' + esc(D.gare) + '</p>';
    out += '<p><span class="k">Les boutiques.</span> ' + esc(D.boutiques) + '</p>';
    out += '<p><span class="k">La grotte.</span> ' + esc(D.dragon) + '</p>';
    out += '<p><span class="k">Le port.</span> ' + esc(D.port) + '</p>';
    out += '<p><span class="k">Le reste du village.</span> ' + esc(D.village) + '</p>';
    out += '<h4>Ce qui peut arriver aujourd\u2019hui</h4><ul>';
    D.hasards.forEach(function (h) { out += '<li>' + esc(h[0]) + ' : <span class="odds">' + esc(h[1]) + '</span>.</li>'; });
    out += '</ul><p>Ces probabilit\u00e9s sont celles du site, pas celles de la r\u00e9daction. La r\u00e9daction, elle, n\u2019a jamais rien vu se produire.</p>';
    out += '<h4>Carnet</h4>';
    D.carnet.forEach(function (t) { out += '<p>' + esc(t) + '</p>'; });
    out += '<h4>Petites annonces</h4>';
    D.annonces.forEach(function (t) { out += '<p>' + esc(t) + '</p>'; });
    out += '<h4>Faits divers, r\u00e9sultats et m\u00e9t\u00e9o</h4>';
    D.faits.forEach(function (t) { out += '<p>' + esc(t) + '</p>'; });
    out += '<p class="lead">' + esc(D.temoignage) + '</p>';
    out += '<div class="foot">Imprim\u00e9 au port sur du papier qui n\u2019existe que l\u00e0 \u00b7 Directeur de la publication : un canard qui refuse de donner son nom<br>' +
      'Le prochain num\u00e9ro para\u00eetra demain, si le stand tient le coup.</div></div>';
    return out;
  }

  /* ---------------- notification du jour ---------------- */
  function fallbackToast(txt) {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147483647;width:min(560px,94vw);background:#f0eaff;color:#2b1d14;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,5px 5px 0 #111;padding:8px 12px;font:13px/1.4 'Courier New',monospace;cursor:pointer";
    d.innerHTML = txt;
    d.onclick = function () { d.remove(); };
    document.body.appendChild(d);
    setTimeout(function () { d.style.transition = "opacity .4s"; d.style.opacity = "0"; setTimeout(function () { d.remove(); }, 450); }, 9000);
  }
  function notify() {
    var d = new Date();
    if (lsGet(NOTIF_KEY) === key(d)) return;
    lsSet(NOTIF_KEY, key(d));
    var txt = "<b>\ud83d\udcf0 La Gazette des Yoleyole</b>Un nouveau num\u00e9ro est arriv\u00e9 au port de Gertrude. Le petit stand, juste \u00e0 c\u00f4t\u00e9 de l\u2019office du tourisme, le distribue gratis. \u00c9dition du " + fmtJour(d) + ".";
    try {
      if (window.YYQuest && typeof window.YYQuest.toast === "function") { window.YYQuest.toast(txt, "cad", 9000); return; }
    } catch (e) {}
    fallbackToast(txt);
  }

  window.__yyGazette = { html: html, data: data, notify: notify, key: key, state: state };
  setTimeout(function () { try { notify(); } catch (e) {} }, DELAY);
})();
