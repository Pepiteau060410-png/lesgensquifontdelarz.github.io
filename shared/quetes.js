/* =====================================================================
   QUETES, TROPHEES ET « OUVERTURES » : le fil rouge du site
   - Cadef (port de Gertrude) t'ouvre son palais infini et te confie un Livre d'instructions.
   - Partout sur le site (et en 3D) traînent des « ouvertures » (substances 100 % fictives). Chacune donne un trophée,
     une piece du palais et un effet temporaire.
   API : YYQuest.found(id) · .scene(id) · .palace(conteneur, sortie, {sprite}) · .open(onglet) · .isTree()
   Sauvegarde : localStorage["yyQuest"]
   ===================================================================== */
(function () {
  "use strict";
  if (window.YYQuest) return;
  var KEY = "yyQuest", D = document, root = D.documentElement;
  function now() { return Date.now(); }
  var st = (function () { var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} o = o && typeof o === "object" ? o : {}; o.found = o.found || {}; o.visited = o.visited || {}; o.flags = o.flags || {}; o.fx = o.fx || {}; o.book = !!o.book; return o; })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------------- catalogue des ouvertures ---------------- */
  var SUBS = [
    { id: "lenine", name: "Lénine", em: "☭", col: "#d8382c", trophy: "Camarade de la première heure", room: "La Salle des Tapis Rouges", hint: "Une boutique rouge n'ouvre que certains jours pairs, à la gare. Les zglebeulps, eux, y mènent par pur hasard.", where: "Boutique de la Révolution (gare, jours pairs de mai, octobre, janvier et mars) ou portail aléatoire du monde souterrain des zglebeulps.", desc: "Un révolutionnaire sous acide t'a reçu et t'a expliqué que les murs respirent.", cadef: "Lénine ! C'est lui qui m'a prêté le rouge des tapis. Il ne l'a jamais réclamé." },
    { id: "lsd", name: "LSD", em: "🌈", col: "#b57bff", trophy: "Les murs respirent", room: "La Salle des Couleurs", hint: "Le camarade Lénine ne laisse sortir personne de sa boutique sans un petit carton.", where: "Le carton de LSD de Lénine (boutique de la Révolution).", desc: "Ta navigation se couvre de couleurs et ta souris sème des fleurs (effet déjà présent sur le site).", cadef: "Les couleurs ! Armalde en a abusé : on dit qu'il se souvient de tout quand il en a sous la langue." },
    { id: "mdma", name: "MDMA", em: "💘", col: "#ff5a9a", trophy: "Amour universel", room: "La Salle des Câlins", scene: "taverne", hint: "Dove sert même ceux qui n'ont pas soif. Une pilule en forme de cœur traîne sous les tables de la taverne.", where: "Sous une table de la taverne de Dove.", desc: "Pendant 5 minutes, tu tombes amoureux de tous les personnages que tu croises.", cadef: "Tu aimes tout le monde ? Moi aussi, mais ça ne se voit pas : je clignote." },
    { id: "salvia", name: "Salvia divinorum", em: "🌿", col: "#3aa84a", trophy: "Un arbre parmi les arbres", room: "La Salle des Racines", scene: "forest", hint: "Dans la forêt, une plante aux feuilles carrées pousse près des champignons. Mâche-la lentement.", where: "Dans la forêt (2D, ou en 3D au pied de l'arbre de l'écureuil).", desc: "Pendant 5 minutes, tu deviens un arbre aléatoire de la forêt. Toutes les 10 secondes, une réflexion sur l'ontologie des arbres.", cadef: "Un arbre ? Enfin quelqu'un de stable." },
    { id: "psilocybine", name: "Psilocybine", em: "🍄", col: "#e07a3a", trophy: "Ça pousse tout seul", room: "La Salle des Spores", scene: "fungan", hint: "À Fungan, la ville des champignons, le sol est généreux. Le cercle de champignons de la forêt aussi.", where: "Fungan (montgolfière à spores) ou le cercle de champignons de la forêt en 3D.", desc: "Pendant 3 minutes, le monde ondule et les couleurs s'emballent.", cadef: "Les champignons savent des choses. Ne les contredis pas." },
    { id: "cafeine", name: "Caféine", em: "☕", col: "#6a4527", trophy: "Réveillé depuis mardi", room: "La Salle Qui Tremble", scene: "cookie", hint: "La fabrique de cookies tourne grâce à un liquide noir, brûlant et amer. Un gobelet a été oublié près d'une machine.", where: "À la fabrique de cookies.", desc: "2 minutes de nervosité : l'écran vibre et tout va beaucoup trop vite.", cadef: "J'en ai bu une fois. J'ai fini dans trois dimensions en même temps." },
    { id: "ketamine", name: "Kétamine", em: "🐴", col: "#7a8aa8", trophy: "Très loin, très lent", room: "La Salle Du Fond", scene: "dave", hint: "Chez Dave, au fond de l'arrière-boutique, un bocal étiqueté d'un simple « K » ne figure sur aucun catalogue.", where: "Chez Dave, dans l'arrière-boutique.", desc: "3 minutes où tout devient flou, lointain et sombre sur les bords.", cadef: "Tu as trouvé le bocal de Dave ? Il prétend ne l'avoir jamais vu." },
    { id: "ayahuasca", name: "Ayahuasca", em: "🐍", col: "#7a3a98", trophy: "Mère Ayahuasca t'a parlé", room: "La Salle Du Serpent", scene: "joser", hint: "Dans la maison de Joser, une marmite de tisane mijote sur le feu. Elle n'a pas la couleur d'une tisane.", where: "Dans la maison de Joser.", desc: "4 minutes de visions ondulantes, avec les conseils d'une Mère un peu directe.", cadef: "Elle t'a parlé ? Elle m'a déjà dit que mon palais manquait de fenêtres." },
    { id: "cogito", name: "Infusion de Cogito", em: "🤔", col: "#9a9aa8", trophy: "Je doute donc je suis", room: "La Salle Du Doute", scene: "rationnel", hint: "À l'Espace rationnel, Descartes laisse une tasse de doute fumant. Réfléchis avant de la boire.", where: "Espace rationnel.", desc: "2 minutes en noir et blanc, pleines de doutes méthodiques.", cadef: "Je doute donc je clignote. C'est à peu près la même chose." },
    { id: "encre", name: "Encre d'aracnus", em: "🖨️", col: "#20b8c8", trophy: "Bourrage papier", room: "La Salle D'Impression", scene: "nidw", hint: "Au nid des aracnus, l'intérieur d'une imprimante suinte une encre en trois couleurs.", where: "Le nid des aracnus (monde de l'imprimante).", desc: "3 minutes où les couleurs se décalent comme une impression ratée.", cadef: "Cyan, magenta, jaune... et toujours pas de noir. Classique." },
    { id: "nectar", name: "Nectar de danseuse", em: "🌺", col: "#ff7a5a", trophy: "Hula hula", room: "La Salle Du Hula", scene: "ile", hint: "Sur l'île des Yoleyole, les danseuses laissent des coupes de nectar sur les rochers.", where: "Île des Yoleyole.", desc: "2 minutes où les couleurs dansent et où des fleurs tombent du ciel.", cadef: "Du nectar ? Mamie Momo en a toujours une réserve, pour les urgences." },
    { id: "meduse", name: "Jus de méduse", em: "🪼", col: "#4ad0ff", trophy: "Translucide", room: "La Salle Abyssale", scene: "port", hint: "Au port de Gertrude, un bocal lumineux flotte à fleur de quai : un reste du puits de méduses.", where: "Port de Gertrude.", desc: "3 minutes de bleu abyssal, avec des bulles qui montent.", cadef: "Tu es translucide ? Bienvenue au club. Je le suis une fois sur trois." },
    { id: "bave", name: "Bave de canard", em: "🦆", col: "#f2d030", trophy: "Coin !", room: "La Salle Des Mares", scene: "mare", hint: "À la mare, derrière les roseaux, une flaque suspecte brille. Les canards font semblant de ne rien voir.", where: "Mare aux canards.", desc: "2 minutes avec un canard à la place de ta souris et un irrépressible besoin de dire « coin ».", cadef: "Coin. (C'est le mot qui reste coincé au milieu. Tu connais.)" },
    { id: "poudre", name: "Poudre de cailloux", em: "🪨", col: "#8a8a94", trophy: "Dur comme du caillou", room: "La Salle Des Gravats", scene: "cailloux", hint: "Dans le monde des cailloux, un tas de poussière brille plus que les autres pierres.", where: "Monde des cailloux.", desc: "2 minutes de cailloux qui tombent du ciel (inoffensifs) et de sensation de lourdeur.", cadef: "Les cailloux ont de la mémoire. Ils la gardent pour eux." },
    { id: "ultime", name: "Le flacon de Cadef", em: "🔮", col: "#ffffff", trophy: "Hyper-espace", room: "La Salle Qui N'existe Pas", hint: "Cadef garde un flacon pour lui. Prouve-lui que tu as assez vu.", where: "Offert par Cadef, dans son palais, quand tu as trouvé 8 autres ouvertures.", desc: "90 secondes d'hyper-espace, tout en douceur.", cadef: "Voilà. Maintenant tu sais pourquoi j'ai oublié les fenêtres." }
  ];
  var BY = {}; SUBS.forEach(function (s) { BY[s.id] = s; });
  var TOTAL = SUBS.length;
  function count() { var n = 0; SUBS.forEach(function (s) { if (st.found[s.id]) n++; }); return n; }

  /* lieux : fonction d'ouverture, identifiants du conteneur, personnage rencontre */
  var SCENES = {
    taverne: { fn: "__openTaverne", hosts: ["taverne-host"], npc: "Dove", name: "la taverne de Dove" }, dave: { fn: "__openDave", hosts: ["dave-host"], npc: "Dave", name: "chez Dave" },
    forest: { fn: "__openForest", hosts: ["forest-host"], npc: "l'écureuil", name: "la forêt" }, fungan: { fn: "__openFungan", hosts: ["forest-host", "fungan-host"], npc: "le mongolfier", name: "Fungan" },
    joser: { fn: "__openJoserHouse", hosts: ["joser-house-host"], npc: "Joser", name: "la maison de Joser" }, ile: { fn: "__openIle", hosts: ["ile-host"], npc: "Mamie Momo", name: "l'île des Yoleyole" },
    mare: { fn: "__openMare", hosts: ["marre-host"], npc: "un canard", name: "la mare aux canards" }, rationnel: { fn: "__openRationnel", hosts: ["rat-host"], npc: "Descartes", name: "l'Espace rationnel" },
    port: { fn: "__openPort", hosts: ["port-host"], npc: "Gérard", name: "le port de Gertrude" }, heure: { fn: "__openHeure", hosts: ["heure-host"], npc: "une aracnus", name: "l'heure fragile" },
    nidw: { fn: "__openNidWorld", hosts: ["nidw-host"], npc: "les aracnus", name: "le nid des aracnus" }, cailloux: { fn: "__openCailloux", hosts: ["cailloux-host"], npc: "Joser", name: "le monde des cailloux" },
    cookie: { fn: "__openCookie", hosts: ["cookie-factory-host"], npc: "le contremaître", name: "la fabrique de cookies" }, biblio: { fn: "__openBiblio", hosts: ["armalde-library"], npc: "Armalde", name: "la bibliothèque d'Armalde" },
    marche: { fn: "__openMarche", hosts: ["marche-host"], npc: "un marchand", name: "le Grand Marché" }, revo: { fn: null, hosts: ["revo-host"], npc: "Lénine", name: "la boutique de la Révolution" }
  };
  /* ou chercher : position (en % de l'ecran) du petit flacon cache dans chaque lieu */
  var PICKS = { mdma: [8, 80], salvia: [54, 91], psilocybine: [14, 87], cafeine: [91, 58], ketamine: [90, 80], ayahuasca: [10, 62], cogito: [7, 42], encre: [92, 86], nectar: [6, 72], meduse: [32, 90], bave: [72, 88], poudre: [48, 14] };

  /* ---------------- interface (panneaux, bannieres, bouton) ---------------- */
  var host = null, sh = null, tab = "book";
  var CSS = ":host{all:initial}*{box-sizing:border-box}#fab{position:fixed;left:10px;bottom:54px;z-index:2147483647;width:44px;height:44px;padding:0;font-size:21px;line-height:1;display:none;align-items:center;justify-content:center;text-transform:none;letter-spacing:0}" +
    "button{font:700 13px/1.2 'Courier New',Courier,monospace;letter-spacing:1px;text-transform:uppercase;background:#f4efe3;color:#2b1d14;border:3px solid #111;box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,4px 4px 0 #111;padding:9px 12px;cursor:pointer}button:hover{background:#fffaf0}button:active{transform:translate(3px,3px);box-shadow:inset 2px 2px 0 #fff,inset -2px -2px 0 #c9c1b2,1px 1px 0 #111}button.on,button.go{background:#ffd84a}button:disabled{opacity:.45;cursor:default}" +
    "#bg{position:fixed;inset:0;z-index:2147483647;background:rgba(20,14,10,.74);display:none;align-items:center;justify-content:center;padding:12px;font-family:'Courier New',Courier,monospace;color:#2b1d14}#bg.on{display:flex}" +
    "#bx{width:min(640px,100%);max-height:100%;display:flex;flex-direction:column;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111;padding:14px}h2{margin:0 0 6px;text-align:center;font-size:20px;letter-spacing:.1em;text-transform:uppercase}" +
    ".tabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.bar{height:14px;border:3px solid #111;background:#fffaf0;margin:6px 0}.bar i{display:block;height:100%;background:#52d16a}#cnt{overflow:auto;padding:4px}" +
    ".ent{border:3px solid #111;background:#fffaf0;padding:8px 10px;margin:8px 0;box-shadow:3px 3px 0 #111;font-size:13px;line-height:1.45}.ent b{font-size:14px}.ent.lock{background:#e8e2d4;opacity:.92}.ent small{display:block;color:#6a5a3a}" +
    ".grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}.tr{border:3px solid #111;background:#fffaf0;padding:8px;text-align:center;font-size:12px;box-shadow:3px 3px 0 #111}.tr .e{font-size:30px}.tr.lock{filter:grayscale(1);opacity:.55}" +
    ".q{border:3px solid #111;background:#fffaf0;margin:8px 0;padding:8px 10px;box-shadow:3px 3px 0 #111}.q h4{margin:0 0 4px;font-size:14px;text-transform:uppercase}.q p{margin:2px 0 6px;font-size:12px;color:#6a5a3a}.q li{list-style:none;font-size:13px;margin:3px 0}.q .d{color:#1a6a3a}.q .n{color:#2b1d14}" +
    "#toasts{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147483647;width:min(560px,94vw);display:flex;flex-direction:column;gap:8px;pointer-events:none;font-family:'Courier New',Courier,monospace}" +
    ".t{pointer-events:auto;cursor:pointer;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,5px 5px 0 #111;padding:8px 12px;font-size:13px;line-height:1.4;color:#2b1d14;animation:in .25s ease-out}.t b{display:block;font-size:14px}.t.tro{background:#ffd84a}.t.cad{background:#f0eaff}@keyframes in{from{transform:translateY(-14px);opacity:0}to{transform:none;opacity:1}}";
  function build() {
    if (host) return; host = D.createElement("div"); host.id = "yyQuestHost"; sh = host.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>" + CSS + "</style><button id='fab' title='Livre d&#39;instructions, trophées et quêtes'>📖</button><div id='toasts'></div><div id='bg'><div id='bx'><h2>Livre d'instructions de Cadef</h2><div class='bar'><i id='pb'></i></div><div class='tabs' id='tabs'></div><div id='cnt'></div><div style='margin-top:10px;display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap'><small style='font-size:11px;max-width:60%'>Tout est fictif, 100 % pixel. Dans la vraie vie : pas de ça, hein.</small><button id='x'>Fermer</button></div></div></div>";
    var $ = function (i) { return sh.getElementById(i); };
    $("fab").onclick = function () { open(); }; $("x").onclick = close; $("bg").addEventListener("pointerdown", function (e) { if (e.target === $("bg")) close(); });
    ["keydown", "keyup", "keypress", "wheel", "touchstart"].forEach(function (ev) { host.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    host.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    root.appendChild(host); fab();
  }
  function top() { try { if (host && host.parentNode && host.nextSibling) host.parentNode.appendChild(host); } catch (e) {} }
  function fab() { if (!host) return; sh.getElementById("fab").style.display = st.book ? "flex" : "none"; }
  function toast(html, cls, ms) {
    build(); var t = D.createElement("div"); t.className = "t " + (cls || ""); t.innerHTML = html; var c = sh.getElementById("toasts"); c.appendChild(t); t.onclick = function () { t.remove(); }; while (c.children.length > 3) c.removeChild(c.firstChild);
    setTimeout(function () { try { t.style.transition = "opacity .4s"; t.style.opacity = "0"; setTimeout(function () { t.remove(); }, 450); } catch (e) {} }, ms || 5200);
  }
  var AC = null;
  function beep(f, d, type, v, delay) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || "triangle"; o.frequency.value = f; g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); } catch (e) {} }
  function jingle() { [523, 659, 784, 1047].forEach(function (f, i) { beep(f, .16, "triangle", .05, i * .09); }); }

  /* ---------------- quetes (journal) ---------------- */
  function maison() { var o = null; try { o = JSON.parse(localStorage.getItem("yyMaison")); } catch (e) {} return o && typeof o === "object" ? o : {}; }
  var SC_TOUR = ["taverne", "dave", "mare", "rationnel", "nidw", "ile", "joser", "cailloux", "cookie", "forest", "marche", "biblio"];
  var QUESTS = [
    { id: "cadef", title: "Le canard coincé", intro: "Un canard clignote sur le quai du port : il a quelque chose à te montrer.", steps: [
      ["Trouver Cadef au port de Gertrude (il est là deux fois sur trois)", function () { return !!st.visited.port && !!st.flags.cadef_seen; }],
      ["Écouter l'histoire de Cadef jusqu'au bout", function () { return !!st.flags.cadef_heard; }], ["Entrer dans le palais infini", function () { return !!st.flags.palace; }]] },
    { id: "book", title: "Le Livre d'instructions", intro: "Le palais de Cadef est infini et vide. Les ouvertures que tu trouveras le meubleront.", steps: [
      ["Recevoir le livre des mains de Cadef", function () { return st.book; }], ["Trouver 3 ouvertures", function () { return count() >= 3; }], ["Trouver 8 ouvertures (Cadef te réserve alors un flacon)", function () { return count() >= 8; }],
      ["Trouver les " + TOTAL + " ouvertures et meubler tout le palais", function () { return count() >= TOTAL; }]] },
    { id: "lenine", title: "Camarade Lénine", intro: "Armalde a écrit un livre sous LSD que Lénine lui avait donné. Tout part de là.", steps: [
      ["Trouver la boutique de la Révolution (gare, jours pairs de mai, octobre, janvier, mars) ou un portail de zglebeulps", function () { return !!st.found.lenine; }],
      ["Prendre le carton de LSD", function () { return !!st.found.lsd; }], ["Rendre visite à Armalde dans sa bibliothèque", function () { return !!st.visited.biblio; }]] },
    { id: "tour", title: "Le tour du village", intro: "Chaque lieu du site cache un personnage, une anecdote… et peut-être un flacon.", steps: SC_TOUR.map(function (k) { return ["Visiter " + SCENES[k].name, function () { return !!st.visited[k]; }]; }) },
    { id: "maison", title: "Chez soi", intro: "Gertrude te vend de quoi meubler une maison, un jardin et même un étage.", steps: [
      ["Ouvrir ta maison", function () { return !!st.flags.home; }], ["Poser 5 objets chez toi", function () { var m = maison(); return (m.placed || []).length >= 5; }],
      ["Agrandir le jardin ou construire un étage", function () { var m = maison(); return !!m.floor2 || (m.ext | 0) > 0; }], ["Écouter de la musique au jukebox", function () { return !!st.flags.juke; }]] }
  ];
  function qDone(q) { return q.steps.every(function (s) { try { return s[1](); } catch (e) { return false; } }); }

  /* ---------------- onglets ---------------- */
  function render() {
    build(); var $ = function (i) { return sh.getElementById(i); }, n = count();
    $("pb").style.width = (n / TOTAL * 100) + "%";
    var tabs = $("tabs"); tabs.innerHTML = "";
    [["book", "📖 Livre (" + n + "/" + TOTAL + ")"], ["tro", "🏆 Trophées"], ["q", "📜 Quêtes"]].forEach(function (t) { var b = D.createElement("button"); b.textContent = t[1]; if (t[0] === tab) b.className = "on"; b.onclick = function () { tab = t[0]; render(); }; tabs.appendChild(b); });
    var c = $("cnt"); c.innerHTML = "";
    if (tab === "book") {
      var p = D.createElement("p"); p.style.cssText = "font-size:12px;margin:4px 0"; p.textContent = st.book ? "Cadef a écrit ce livre lui-même. Les indices sont vagues : il écrit comme il vit, entre plusieurs dimensions." : "Ce livre sera à toi quand Cadef te le donnera."; c.appendChild(p);
      SUBS.forEach(function (s) {
        var e = D.createElement("div"), f = !!st.found[s.id]; e.className = "ent" + (f ? "" : " lock");
        if (f) { e.innerHTML = "<b>" + s.em + " " + s.name + "</b><small>" + s.where + "</small>" + s.desc; if (s.id !== "lenine" && s.id !== "lsd") { var b = D.createElement("button"); b.textContent = "Rejouer l'effet"; b.style.marginTop = "6px"; b.disabled = !!active[s.id]; b.onclick = function () { close(); warn(function () { startFx(s.id, true); }); }; e.appendChild(b); } }
        else e.innerHTML = "<b>❓ ??? </b><small>Indice : " + s.hint + "</small>";
        c.appendChild(e);
      });
    } else if (tab === "tro") {
      var g = D.createElement("div"); g.className = "grid";
      SUBS.forEach(function (s) { var e = D.createElement("div"), f = !!st.found[s.id]; e.className = "tr" + (f ? "" : " lock"); e.innerHTML = "<div class='e'>" + (f ? s.em : "🔒") + "</div><b>" + (f ? s.trophy : "???") + "</b><br><small>" + (f ? s.room : "Salle fermée") + "</small>"; g.appendChild(e); });
      var e2 = D.createElement("div"); e2.className = "tr" + (st.flags.palais_ok ? "" : " lock"); e2.innerHTML = "<div class='e'>" + (st.flags.palais_ok ? "🏛️" : "🔒") + "</div><b>" + (st.flags.palais_ok ? "Architecte de l'infini" : "???") + "</b><br><small>" + (st.flags.palais_ok ? "Palais entièrement meublé" : "Trouve tout") + "</small>"; g.appendChild(e2);
      c.appendChild(g);
    } else {
      QUESTS.forEach(function (q) {
        var e = D.createElement("div"), done = qDone(q); e.className = "q"; var li = q.steps.map(function (s) { var ok = false; try { ok = s[1](); } catch (x) {} return "<li class='" + (ok ? "d" : "n") + "'>" + (ok ? "✔ " : "▫ ") + s[0] + "</li>"; }).join("");
        e.innerHTML = "<h4>" + (done ? "✔ " : "") + q.title + "</h4><p>" + q.intro + "</p><ul style='padding:0;margin:0'>" + li + "</ul>"; c.appendChild(e);
      });
    }
  }
  function open(t) { build(); if (t) tab = t; render(); sh.getElementById("bg").classList.add("on"); window.__yyQuestOpen = true; try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {} }
  function close() { if (sh) sh.getElementById("bg").classList.remove("on"); window.__yyQuestOpen = false; }

  /* ---------------- effets temporaires ---------------- */
  var active = {}, fxTimer = 0, savedFilter = null, reduce = false;
  try { reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
  var THOUGHTS = [
    "Suis-je un arbre, ou seulement l'idée que les arbres se font d'eux-mêmes ?", "Qu'est-ce qu'un arbre sans forêt ? Un arbre. Qu'est-ce qu'une forêt sans arbres ? Une rumeur.",
    "Mes racines sont-elles moi, ou seulement mes opinions sur la terre ?", "Si un arbre tombe et que personne n'est là pour l'entendre, a-t-il jamais été debout ?",
    "Je pousse donc je suis. Mais pousser vers quoi, sinon vers ce qui me fait pousser ?", "L'être de l'arbre précède-t-il son essence ? Question de gland.",
    "Chaque cerne est un passé qui refuse d'être oublié. Je suis un grand sceptique de l'oubli.", "Le vent me traverse. Est-ce lui qui bouge, ou moi qui consens ?",
    "Un arbre est-il un individu, ou une manière pour la terre d'être haute ?", "Les feuilles tombent : mourir, est-ce changer de propriétaire ?",
    "Je n'ai pas de verbe « partir ». Cela fait-il de moi un arbre, ou un nom ?", "Le mot « arbre » a-t-il des racines ? Et si oui, sont-elles étymologiques ?",
    "Je photosynthétise, donc je suis… un peu de soleil qui a pris du poids.", "Si deux arbres se parlent par les racines, qui est le message ?",
    "L'écureuil dans mes branches est-il mon locataire ou ma pensée ?", "Être debout toute une vie : posture, ou métaphysique ?",
    "Le bûcheron est-il l'Autre, ou seulement mon avenir en planches ?", "Tout arbre est peut-être le même arbre à des moments différents de la forêt.",
    "Ce que je suis, je le suis lentement. La lenteur est-elle un mode d'être ?", "Entre la graine et le tronc, y a-t-il un « moi » ou seulement un long chemin ?",
    "Le canard qui passe ne sait pas qu'il est dans mon royaume. Est-ce que ça le rend moins dans mon royaume ?", "Je ne suis pas dans la forêt : la forêt, c'est ce que mes semblables font quand ils sont nombreux.",
    "L'ombre que je projette est-elle une partie de moi, ou ma plus fidèle conséquence ?", "Pourquoi suis-je ici plutôt qu'ailleurs ? Parce que je ne peux pas être ailleurs. Voilà qui est reposant.",
    "Les humains courent. Moi, je suis arrivé.", "Le temps est-il une forme de croissance ?", "Si je perds une branche, suis-je moins arbre ? Et si je perds tout, suis-je un arbre en deuil ?",
    "La rosée est-elle un cadeau ou une dette ?", "Il reste peu de temps. Je n'ai rien fait, et pourtant j'ai tellement poussé.", "Redevenir quelqu'un… mais qui ? Je suppose que c'est la question d'un arbre qui se réveille."
  ];
  var TREES = [["un chêne vénérable", 0], ["un bouleau pâle", 1], ["un pin parasol", 2], ["un saule pleureur", 3], ["un baobab trapu", 4], ["un cerisier en fleurs", 5], ["un sapin", 2]];
  var LOVE = ["Tu le regardes avec des yeux de merlan frit.", "Ton cœur fait un salto avant. Il atterrit mal.", "Tu veux lui offrir un cookie. Tous tes cookies.", "Tu lui trouves un charme fou. Un charme fou et un peu verdâtre.", "Tu l'aimes. Tu aimes aussi son ombre. Et le sol sous son ombre.", "Tu rougis. Le pixel rougit avec toi."];
  var DOUBT = ["Je doute donc je suis. Mais suis-je celui qui doute ?", "Ce cookie existe-t-il, ou est-ce un malin génie qui me le fait croire ?", "Cette page est peut-être un rêve. Ce serait bien commode.", "Mes sens m'ont déjà trompé. Surtout mon sens de l'orientation."];
  var QUACKS = ["COIN !", "Coin coin.", "COOOIN !", "(coin)", "Coin ? Coin."];
  var RECAPS = { mdma: "Tu as le cœur sur la main. Et sur l'autre main aussi.", cafeine: "Tu as une idée toutes les trois secondes. Toutes mauvaises.", ketamine: "Tout est très lent. Ou très loin. Ou les deux.", ayahuasca: ["La Mère dit : « Tu n'écoutes jamais. »", "La Mère dit : « Respire. Pas là, par l'autre côté. »", "La Mère dit : « Ce palais manque de fenêtres. »"], encre: "BOURRAGE PAPIER. Veuillez retirer le papier coincé (Cadef).", nectar: "Hula hula ! Tes hanches ont un avis sur la question.", meduse: "Tu es translucide. Ça pique un peu.", poudre: "Tout pèse un caillou. Et un caillou pèse un caillou.", psilocybine: "Les champignons te murmurent : « on était là avant toi ». Ils sont pleins de bonnes intentions.", ultime: "Le temps est un couloir. Cadef y fait des allers-retours." };
  function fxCss() {
    if (D.getElementById("yyQfxCss")) return; var s = D.createElement("style"); s.id = "yyQfxCss";
    s.textContent = "@keyframes yqUp{from{transform:translateY(0) scale(.7);opacity:0}15%{opacity:1}to{transform:translateY(-110vh) scale(1.3);opacity:0}}@keyframes yqDown{from{transform:translateY(-10vh) rotate(0);opacity:0}10%{opacity:1}to{transform:translateY(110vh) rotate(360deg);opacity:1}}@keyframes yqSpin{to{transform:rotate(360deg)}}@keyframes yqPulse{0%,100%{opacity:.25}50%{opacity:.6}}@keyframes yqSpark{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:1;transform:scale(1.15)}}" +
      ".yqov{position:fixed;inset:0;pointer-events:none;z-index:2147483647;overflow:hidden}.yqp1{position:absolute;bottom:-40px;user-select:none}.yqp2{position:absolute;top:-40px;user-select:none}" +
      "#yyQtree{position:fixed;inset:0;z-index:2147483647;background:radial-gradient(circle at 50% 70%,#1d4a22,#0c2210 70%);color:#e8ffe0;font-family:'Courier New',Courier,monospace;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:16px;gap:12px}" +
      "#yyQtree svg{width:min(48vw,300px);height:auto;image-rendering:pixelated;filter:drop-shadow(0 6px 0 rgba(0,0,0,.4));animation:yqSway 6s ease-in-out infinite}@keyframes yqSway{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}" +
      "#yyQtree .bx{background:#f4efe3;color:#2b1d14;border:4px solid #111;box-shadow:6px 6px 0 #111;padding:12px 16px;width:min(620px,94vw);font-size:clamp(13px,3.4vw,16px);line-height:1.5;text-align:center}#yyQtree small{opacity:.85}" +
      ".yqk{position:absolute;left:50%;top:50%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;mix-blend-mode:overlay;opacity:.62;animation:yqSpin 80s linear infinite}.yqk.b{mix-blend-mode:screen;opacity:.3;transform:scaleX(-1);animation:yqSpinR 55s linear infinite}@keyframes yqSpinR{to{transform:scaleX(-1) rotate(-360deg)}}@media (prefers-reduced-motion:reduce){.yqk{animation:none}}.yqpick{position:fixed;z-index:2147483647;width:30px;height:38px;padding:0;border:0;background:none;cursor:pointer;animation:yqSpark 1.6s ease-in-out infinite}.yqpick:hover{filter:brightness(1.4)}";
    (D.head || root).appendChild(s);
  }
  function ov(id, html) { rmOv(id); var d = D.createElement("div"); d.id = id; d.className = "yqov"; d.innerHTML = html || ""; root.appendChild(d); return d; }
  function rmOv(id) { var e = D.getElementById(id); if (e) e.remove(); }
  function rain(id, emojis, n, up, size) {
    var h = ""; for (var i = 0; i < n; i++) h += "<span class='" + (up ? "yqp1" : "yqp2") + "' style='left:" + Math.round(Math.random() * 96) + "%;font-size:" + Math.round(size * (.6 + Math.random() * .9)) + "px;animation:" + (up ? "yqUp" : "yqDown") + " " + (6 + Math.random() * 8).toFixed(1) + "s linear " + (Math.random() * 8).toFixed(1) + "s infinite'>" + emojis[i % emojis.length] + "</span>";
    ov(id, h);
  }
  function svgWavy(on, t, sc) {
    var f = D.getElementById("yyQsvg");
    if (!on) { if (f) f.remove(); return; }
    if (!f) { f = D.createElement("div"); f.id = "yyQsvg"; f.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; f.innerHTML = "<svg width='0' height='0'><filter id='yyWavy' x='0' y='0' width='100%' height='100%'><feTurbulence id='yyTurb' type='fractalNoise' baseFrequency='0.008 0.011' numOctaves='1' seed='3'/><feDisplacementMap id='yyDisp' in='SourceGraphic' scale='16'/></filter></svg>"; (D.body || root).appendChild(f); }
    var dm = D.getElementById("yyDisp"); if (dm && sc) dm.setAttribute("scale", sc);
    var tu = D.getElementById("yyTurb"); if (tu && t != null) tu.setAttribute("baseFrequency", (0.008 + Math.sin(t / 3) * .003).toFixed(4) + " " + (0.011 + Math.cos(t / 4) * .003).toFixed(4));
  }
  function rect(x, y, w, h, c) { return "<rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + h + "' fill='" + c + "'/>"; }
  function treeSVG(k) {
    var o = "<svg viewBox='0 0 20 24' xmlns='http://www.w3.org/2000/svg' shape-rendering='crispEdges'>", B = "#5a3a22", G1 = "#2f8a3a", G2 = "#3fae4a", G3 = "#1f6a2a";
    if (k === 1) { o += rect(9, 10, 2, 14, "#f0ece0") + rect(9, 12, 2, 1, "#222") + rect(9, 16, 2, 1, "#222") + rect(9, 20, 2, 1, "#222") + rect(5, 3, 10, 9, "#7ac85a") + rect(7, 1, 6, 3, "#9ae070") + rect(4, 6, 12, 4, "#6ab84a"); }
    else if (k === 2) { o += rect(9, 17, 2, 7, B) + rect(8, 13, 4, 5, G3) + rect(6, 9, 8, 5, G1) + rect(4, 5, 12, 5, G3) + rect(7, 2, 6, 4, G1) + rect(9, 0, 2, 2, G2); }
    else if (k === 3) { o += rect(9, 9, 2, 15, B) + rect(4, 3, 12, 6, "#7ab048") + rect(2, 5, 16, 3, "#6aa040"); for (var i = 0; i < 8; i++) o += rect(3 + i * 2, 8, 1, 8 + (i % 3) * 3, "#6aa040"); }
    else if (k === 4) { o += rect(6, 10, 8, 14, "#8a6a4a") + rect(5, 14, 10, 10, "#8a6a4a") + rect(3, 6, 4, 5, G2) + rect(13, 5, 4, 6, G2) + rect(8, 3, 4, 7, G1) + rect(2, 3, 3, 3, G1); }
    else if (k === 5) { o += rect(9, 12, 2, 12, "#6a4a3a") + rect(4, 3, 12, 9, "#f6a8c8") + rect(6, 1, 8, 3, "#ffc8de") + rect(3, 6, 14, 4, "#f090b8"); }
    else { o += rect(9, 13, 2, 11, B) + rect(4, 4, 12, 10, G1) + rect(6, 2, 8, 3, G2) + rect(3, 8, 14, 4, G3) + rect(7, 6, 3, 3, G2); }
    return o + "</svg>";
  }
  function ink(css) { var s = D.createElement("style"); s.textContent = css; return s; }
  var LOVE_CSS = ".say::after,#tx::after,#dp::after,.dlg-text::after,.tx::after{content:' 💕 (Tu es follement amoureux·se.)';color:#e0357a;font-weight:700}";
  function shadowRoots() { var out = []; try { var all = D.querySelectorAll("*"); for (var i = 0; i < all.length; i++) if (all[i].shadowRoot) { out.push(all[i].shadowRoot); var inner = all[i].shadowRoot.querySelectorAll("*"); for (var j = 0; j < inner.length; j++) if (inner[j].shadowRoot) out.push(inner[j].shadowRoot); } } catch (e) {} return out; }
  function love(on) {
    [D.head || root].concat(on ? shadowRoots() : shadowRoots()).forEach(function (r) { try { var ex = r.querySelector("style[data-yq-love]"); if (on && !ex) { var s = ink(LOVE_CSS); s.setAttribute("data-yq-love", "1"); r.appendChild(s); } else if (!on && ex) ex.remove(); } catch (e) {} });
  }
  var FX = {
    mdma: { dur: 300, f: function (t) { return "saturate(1.35) hue-rotate(" + Math.round(-14 + Math.sin(t) * 12) + "deg) brightness(1.06)"; }, on: function () { rain("yqHearts", ["💖", "💘", "💗", "💕"], 16, true, 30); }, off: function () { rmOv("yqHearts"); love(false); }, tick: function (t) { if (Math.floor(t * 10) % 12 === 0) love(true); } },
    salvia: { dur: 300, f: function () { return ""; }, on: function () { var tr = pick(TREES); var d = D.createElement("div"); d.id = "yyQtree"; d.innerHTML = treeSVG(tr[1]) + "<div class='bx'><b>Tu es " + tr[0] + ".</b><div id='yqTh' style='margin-top:6px'>Tes pieds sont devenus des racines. Tu es très calme. Un peu trop.</div><small id='yqLeft'></small></div>"; root.appendChild(d); window.__yyFrozen = true; this.n = 0; this.last = -10; this.order = THOUGHTS.slice().sort(function () { return Math.random() - .5; }); }, off: function () { rmOv("yyQtree"); var e = D.getElementById("yyQtree"); if (e) e.remove(); window.__yyFrozen = false; toast("<b>🌳 Tu redeviens toi.</b>Tu n'as plus de racines. Tu les regrettes un tout petit peu.", "cad"); },
      tick: function (t, left) { var e = D.getElementById("yqTh"), l = D.getElementById("yqLeft"); if (l) l.textContent = "Il te reste " + Math.floor(left / 60) + ":" + ("0" + Math.floor(left % 60)).slice(-2) + " d'écorce."; if (e && t - this.last >= 10) { this.last = t; e.textContent = "« " + this.order[this.n % this.order.length] + " »"; this.n++; } } },
    psilocybine: { dur: 180, f: function (t) { return (reduce ? "" : "url(#yyWavy) ") + "saturate(1.8) hue-rotate(" + Math.round(Math.sin(t / 2) * 40) + "deg)"; }, on: function () { rain("yqSpores", ["🍄", "✨", "🟣"], 14, true, 26); svgWavy(!reduce, 0, 16); }, off: function () { rmOv("yqSpores"); svgWavy(false); }, tick: function (t) { svgWavy(!reduce, t); } },
    cafeine: { dur: 120, f: function (t) { var j = ((Math.random() * 4 - 2)).toFixed(1); return "contrast(1.18) saturate(1.35) drop-shadow(" + j + "px 0 0 rgba(0,0,0,.25))"; }, on: function () { toast("<b>☕ BZZZ</b>Tu as une idée toutes les trois secondes.", "cad"); }, off: function () {}, tick: function (t) { if (Math.floor(t) % 25 === 12 && Math.abs(t - Math.floor(t)) < .12) toast("<b>☕</b>" + RECAPS.cafeine, "cad", 3200); } },
    ketamine: { dur: 180, f: function (t) { return "blur(" + (1.3 + Math.sin(t / 3) * .6).toFixed(1) + "px) brightness(.86) contrast(.9) saturate(.7)"; }, on: function () { ov("yqVig", "<div style='position:absolute;inset:0;background:radial-gradient(circle,transparent 25%,rgba(10,10,30,.75) 100%)'></div>"); toast("<b>🐴</b>" + RECAPS.ketamine, "cad"); }, off: function () { rmOv("yqVig"); }, tick: function () {} },
    ayahuasca: { dur: 240, f: function (t) { return (reduce ? "" : "url(#yyWavy) ") + "hue-rotate(" + Math.round(t * 26 % 360) + "deg) saturate(2.3) contrast(1.22) brightness(" + (1 + Math.sin(t * .9) * .08).toFixed(2) + ")"; },
      on: function () { svgWavy(!reduce, 0, 34); var o2 = ov("yqSnk", "<div style='position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,transparent 30%,rgba(90,20,120,.55))'></div><canvas class='yqk' width='128' height='128'></canvas><canvas class='yqk b' width='128' height='128'></canvas><div id='yqEye' style='position:absolute;left:50%;top:50%;font-size:min(34vw,240px);transform:translate(-50%,-50%);opacity:.0;transition:opacity 3s;filter:drop-shadow(0 0 20px #f0f)'>👁️</div>"); [].forEach.call(o2.querySelectorAll("canvas"), function (c) { try { kaleido(c); } catch (e) {} }); this.i = 0; },
      off: function () { svgWavy(false); rmOv("yqSnk"); }, tick: function (t) { svgWavy(!reduce, t, 26 + Math.sin(t / 2) * 12); var e = D.getElementById("yqEye"); if (e) e.style.opacity = Math.sin(t / 5) > .75 ? ".38" : "0"; if (t - (this.lt || 0) > 40) { this.lt = t; toast("<b>🐍</b>" + RECAPS.ayahuasca[(this.i++) % 3], "cad", 5000); } } },
    cogito: { dur: 120, f: function () { return "grayscale(1) contrast(1.15)"; }, on: function () { toast("<b>🤔</b>" + DOUBT[0], "cad"); this.i = 1; }, off: function () {}, tick: function (t) { if (t - (this.lt || 0) > 20) { this.lt = t; toast("<b>🤔</b>" + DOUBT[(this.i++) % DOUBT.length], "cad", 4200); } } },
    encre: { dur: 180, f: function (t) { var o = (3 + Math.sin(t) * 2).toFixed(1); return "drop-shadow(" + o + "px 0 0 rgba(0,255,255,.65)) drop-shadow(-" + o + "px 0 0 rgba(255,0,255,.65)) drop-shadow(0 " + o + "px 0 rgba(255,255,0,.55))"; }, on: function () { toast("<b>🖨️</b>" + RECAPS.encre, "cad"); }, off: function () {}, tick: function () {} },
    nectar: { dur: 150, f: function (t) { return "hue-rotate(" + Math.round(Math.sin(t * 1.2) * 50) + "deg) saturate(1.45)"; }, on: function () { rain("yqFl", ["🌺", "🌸", "🌼", "🥥"], 14, false, 28); toast("<b>🌺</b>" + RECAPS.nectar, "cad"); }, off: function () { rmOv("yqFl"); }, tick: function () {} },
    meduse: { dur: 180, f: function (t) { return "hue-rotate(160deg) saturate(1.3) brightness(.95) blur(" + (.4 + Math.sin(t) * .3).toFixed(1) + "px)"; }, on: function () { rain("yqBub", ["🫧", "○", "🪼"], 16, true, 26); toast("<b>🪼</b>" + RECAPS.meduse, "cad"); }, off: function () { rmOv("yqBub"); }, tick: function () {} },
    bave: { dur: 120, f: function () { return ""; }, on: function () { var d = D.createElement("div"); d.id = "yqDuck"; d.textContent = "🦆"; d.style.cssText = "position:fixed;left:-50px;top:-50px;font-size:34px;pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%)"; root.appendChild(d); this.mv = function (e) { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; }; addEventListener("mousemove", this.mv, { passive: true }); root.style.cursor = "none"; }, off: function () { var d = D.getElementById("yqDuck"); if (d) d.remove(); removeEventListener("mousemove", this.mv); root.style.cursor = ""; }, tick: function (t) { if (t - (this.lt || 0) > 15) { this.lt = t; toast("<b>🦆</b>" + pick(QUACKS), "cad", 2200); beep(520, .08, "square", .05); beep(380, .1, "square", .05, .09); } } },
    poudre: { dur: 120, f: function () { return "contrast(1.2) sepia(.35)"; }, on: function () { rain("yqRock", ["🪨", "🪨", "⚪"], 12, false, 28); toast("<b>🪨</b>" + RECAPS.poudre, "cad"); }, off: function () { rmOv("yqRock"); }, tick: function () {} },
    ultime: { dur: 90, f: function (t) { return "hue-rotate(" + Math.round(t * 30 % 360) + "deg) saturate(2) contrast(1.15)"; }, on: function () { ov("yqMand", "<div style='position:absolute;left:50%;top:50%;width:140vmax;height:140vmax;margin:-70vmax 0 0 -70vmax;background:conic-gradient(from 0deg,#ff5a5a,#ffd84a,#7de08a,#4da3ff,#b57bff,#ff5a5a);opacity:.18;border-radius:50%;animation:yqSpin 60s linear infinite'></div>"); toast("<b>🔮 Hyper-espace</b>" + RECAPS.ultime, "cad"); }, off: function () { rmOv("yqMand"); }, tick: function () {} }
  };
  function applyFilters(t) {
    var parts = []; Object.keys(active).forEach(function (k) { var f = FX[k] && FX[k].f(t); if (f) parts.push(f); });
    if (!parts.length) { if (savedFilter !== null) { root.style.filter = savedFilter; savedFilter = null; } return; }
    if (savedFilter === null) savedFilter = root.style.filter || ""; root.style.filter = parts.join(" ");
  }
  function startFx(id, again, resume) {
    var d = FX[id]; if (!d || active[id]) return; fxCss();
    var left = resume ? resume : d.dur, a = { t0: now() - (d.dur - left) * 1000, end: now() + left * 1000 }; active[id] = a;
    st.fx[id] = a.end; save(); try { d.on && d.on.call(d); } catch (e) {}
    if (!fxTimer) fxTimer = setInterval(tickFx, 110);
    if (!resume && !again) { var s = BY[id]; if (s && id !== "salvia") toast("<b>" + s.em + " " + s.name + "</b>Effet pendant " + Math.round(d.dur / 60 * 10) / 10 + " min.", "", 3600); }
  }
  function stopFx(id) { var d = FX[id]; if (!active[id]) return; delete active[id]; delete st.fx[id]; save(); try { d && d.off && d.off.call(d); } catch (e) {} if (!Object.keys(active).length) { clearInterval(fxTimer); fxTimer = 0; } applyFilters(0); }
  function tickFx() {
    var n = now(); Object.keys(active).forEach(function (k) { var a = active[k], d = FX[k]; if (n >= a.end) { stopFx(k); return; } var t = (n - a.t0) / 1000; try { d.tick && d.tick.call(d, t, (a.end - n) / 1000); } catch (e) {} });
    applyFilters((n % 600000) / 1000);
  }


  /* ---------------- avertissement avant de prendre une drogue ---------------- */
  function needsWarn(id) { return !!FX[id] && id !== "lsd"; }
  function warn(cb) {
    build(); top(); var $ = function (i) { return sh.getElementById(i); };
    if (!$("wn")) {
      var s = D.createElement("style"); s.textContent = "#wn{position:fixed;inset:0;z-index:2147483647;background:rgba(20,10,10,.82);display:none;align-items:center;justify-content:center;padding:14px;font-family:'Courier New',Courier,monospace;color:#2b1d14}#wn.on{display:flex}#wbx{width:min(480px,100%);background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #d42a1e;padding:16px}#wh{display:flex;align-items:center;gap:14px}.l18{flex:none;display:block;line-height:0}#wh b{font-size:18px;text-transform:uppercase;letter-spacing:.05em}#wt{margin:12px 0 14px;font-size:14px;line-height:1.5}#wr{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}"; sh.appendChild(s);
      var d = D.createElement("div"); d.id = "wn"; d.setAttribute("role", "alertdialog"); d.innerHTML = "<div id='wbx'><div id='wh'><span class='l18'>" + (window.YYLogo18 ? YYLogo18(64) : "-18") + "</span><b>Avertissement</b></div><p id='wt'>L'usage de drogue est légal dans le monde des Yoleyole, mais elle peut vous transformer en arbre ou vous faire voir des couleurs.</p><div id='wr'><button id='wno'>Annuler</button><button id='wok' class='y'>Je comprends, j'en prends</button></div></div>"; sh.appendChild(d);
      d.addEventListener("keydown", function (e) { if (e.key === "Escape") { d.classList.remove("on"); } });
    }
    var w = $("wn"); w.classList.add("on"); try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {}
    $("wno").onclick = function () { w.classList.remove("on"); }; $("wok").onclick = function () { w.classList.remove("on"); try { cb(); } catch (e) {} };
    try { $("wno").focus(); } catch (e) {}
  }

  /* ---------------- trouvailles, lieux, flacons caches ---------------- */
  function found(id, o) {
    var s = BY[id]; if (!s || st.found[id]) return false;
    if (!(o && (o.silent || o.warned)) && needsWarn(id)) { warn(function () { found(id, { warned: true }); }); return false; }
    st.found[id] = now(); save(); build(); jingle();
    toast("<b>🏆 Trophée : " + s.trophy + "</b>" + s.em + " " + s.name + " — « " + s.room + " » s'ouvre dans le palais de Cadef." + (st.book ? "" : "<br><small>(Un livre dirait où chercher le reste. Cadef, au port, en aurait un…)</small>"), "tro", 7000);
    if (st.book && s.cadef) setTimeout(function () { toast("<b>🦆 Cadef (par télépathie)</b>" + s.cadef, "cad", 6500); }, 2200);
    if (!(o && o.silent)) setTimeout(function () { startFx(id); }, 900);
    if (count() >= TOTAL && !st.flags.complete) { st.flags.complete = true; save(); setTimeout(function () { toast("<b>🏛️ Le palais est entièrement meublé.</b>Va le dire à Cadef.", "tro", 7000); }, 3500); }
    refreshPicks(); return true;
  }
  var picks = {};
  function spawnPick(subId) {
    if (typeof location !== "undefined" && /\/3d\//.test(location.pathname)) return;
    if (picks[subId] || st.found[subId] || !PICKS[subId]) return; fxCss();
    var s = BY[subId], p = PICKS[subId], b = D.createElement("button"); b.className = "yqpick"; b.title = "Quelque chose brille…"; b.setAttribute("aria-label", "Quelque chose brille");
    b.style.left = p[0] + "%"; b.style.top = p[1] + "%";
    b.innerHTML = "<svg viewBox='0 0 12 15' width='30' height='38' shape-rendering='crispEdges' xmlns='http://www.w3.org/2000/svg'>" + rect(4, 0, 4, 2, "#8a6a4a") + rect(3, 2, 6, 2, "#cfeaff") + rect(1, 4, 10, 10, "#111") + rect(2, 5, 8, 8, s.col) + rect(3, 6, 2, 4, "rgba(255,255,255,.55)") + rect(2, 14, 8, 1, "#111") + "</svg>";
    b.onclick = function (e) { e.stopPropagation(); if (needsWarn(subId)) { warn(function () { b.remove(); delete picks[subId]; found(subId, { warned: true }); }); } else { b.remove(); delete picks[subId]; found(subId); } }; root.appendChild(b); picks[subId] = b;
  }
  function refreshPicks() { Object.keys(picks).forEach(function (k) { if (st.found[k] && picks[k]) { picks[k].remove(); delete picks[k]; } }); }
    function hostLive(id) {
    var el = D.getElementById(id); if (!el) return false; var sr = el.shadowRoot; if (!sr) return true;
    for (var i = 0; i < sr.children.length; i++) { var c = sr.children[i]; if (c.tagName === "STYLE" || c.tagName === "LINK") continue; if (i > 5) break; try { var r = c.getBoundingClientRect(), cs = getComputedStyle(c); return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0"; } catch (e) { return true; } }
    return false;
  }
  function topSceneHost() {
    var best = null, ids = {}; Object.keys(SCENES).forEach(function (k) { SCENES[k].hosts.forEach(function (h) { ids[h] = 1; }); });
    Object.keys(ids).forEach(function (h) { if (!hostLive(h)) return; var el = D.getElementById(h); if (!best || (best.compareDocumentPosition(el) & 4)) best = el; });
    return best ? best.id : null;
  }
  setInterval(function () { var tp = null, any = Object.keys(picks).length; if (any) tp = topSceneHost(); Object.keys(picks).forEach(function (k) { var s = BY[k], sc = s && SCENES[s.scene], live = false, ok = false; if (sc) { live = sc.hosts.every(hostLive); ok = live && sc.hosts.indexOf(tp) >= 0; } if (!sc || (!tp && !live)) { if (picks[k]) { picks[k].remove(); delete picks[k]; } return; } if (picks[k]) picks[k].style.display = ok ? "" : "none"; }); }, 600);
  function scene(id) {
    var sc = SCENES[id]; if (!sc) return; st.visited[id] = now(); save();
    if (active.mdma) setTimeout(function () { toast("<b>💘 " + sc.npc + "</b>" + pick(LOVE), "cad", 4200); }, 1200);
    Object.keys(BY).forEach(function (k) { if (BY[k].scene === id || (id === "forest" && false)) setTimeout(function () { spawnPick(k); }, 1100); });
  }
  function flag(n) { if (!st.flags[n]) { st.flags[n] = now(); save(); } }


  /* fond « hyper-espace » : kaleidoscope a 12 branches, couleurs qui glissent doucement (aucun clignotement rapide) */
  function kaleido(cv) {
    var W = cv.width, H = cv.height, ctx = cv.getContext("2d"), img = ctx.createImageData(W, H), N = W * H, rr = new Float32Array(N), aa = new Float32Array(N), seg = Math.PI * 2 / 12, i, x, y;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var dx = x - W / 2 + .5, dy = y - H / 2 + .5, a = Math.atan2(dy, dx); a = ((a % seg) + seg) % seg; aa[y * W + x] = Math.abs(a - seg / 2); rr[y * W + x] = Math.sqrt(dx * dx + dy * dy) / (W / 2); }
    var pal = []; for (i = 0; i < 256; i++) { var h = i / 256 * 360, s = 1, l = .5 + Math.sin(i / 256 * Math.PI * 6) * .12, c = (1 - Math.abs(2 * l - 1)) * s, hp = h / 60, xx = c * (1 - Math.abs(hp % 2 - 1)), r1 = 0, g1 = 0, b1 = 0; if (hp < 1) { r1 = c; g1 = xx; } else if (hp < 2) { r1 = xx; g1 = c; } else if (hp < 3) { g1 = c; b1 = xx; } else if (hp < 4) { g1 = xx; b1 = c; } else if (hp < 5) { r1 = xx; b1 = c; } else { r1 = c; b1 = xx; } var m = l - c / 2; pal.push([(r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255]); }
    var still = false; try { still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
    var t0 = now();
    (function frame() {
      if (!cv.isConnected) return; var t = (now() - t0) / 1000, d = img.data, k;
      for (k = 0; k < N; k++) {
        var r = rr[k], a2 = aa[k], v = Math.sin(r * 15 - t * 1.1) + Math.sin(a2 * 28 + t * .7 + r * 7) + Math.sin(r * 5 * Math.sin(t * .17) + a2 * 11 - t * .9) + Math.sin((r + a2) * 20 + t * .5);
        var idx = (Math.floor((v / 4 * .5 + .5) * 255 + t * 14 + r * 110) % 256 + 256) % 256, p = pal[idx], f = 1 - r * .38, o2 = k * 4;
        d[o2] = p[0] * f; d[o2 + 1] = p[1] * f; d[o2 + 2] = p[2] * f; d[o2 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); if (!still) setTimeout(frame, 60);
    })();
  }

  /* ---------------- le palais infini de Cadef ---------------- */
  function palace(c, exit, o) {
    o = o || {}; flag("palace"); build();
    var uid = "yqp" + Math.floor(Math.random() * 1e5);
    c.innerHTML = "<style>" +
      ".yqp{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:14px;font-family:'Courier New',monospace;color:#fff;background:#10002a;overflow:auto}" +
      ".yqp .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;filter:saturate(1.35) contrast(1.08)}.yqp>*:not(.bg){position:relative;z-index:2}" +
      ".yqp .t{position:absolute;left:12px;top:10px;font-size:11px;letter-spacing:.2em;color:#fff;text-shadow:0 0 8px #fff,0 0 14px #f0f;z-index:3}" +
      ".yqp .c{display:flex;gap:14px;align-items:flex-end;width:min(640px,96vw)}.yqp .av{position:relative;width:118px;height:118px;flex:none;display:flex;align-items:center;justify-content:center}" +
      ".yqp .rg{position:absolute;inset:-14px;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.0) 0 9deg,rgba(255,255,255,.55) 9deg 11deg);-webkit-mask:radial-gradient(circle,transparent 52%,#000 53%,#000 72%,transparent 73%);mask:radial-gradient(circle,transparent 52%,#000 53%,#000 72%,transparent 73%);animation:yqSpinA 40s linear infinite}" +
      ".yqp .rg.b{inset:-30px;animation:yqSpinB 70s linear infinite;opacity:.7;background:repeating-conic-gradient(from 0deg,rgba(255,120,255,0) 0 14deg,rgba(120,255,255,.6) 14deg 16deg)}" +
      "@keyframes yqSpinA{to{transform:rotate(360deg)}}@keyframes yqSpinB{to{transform:rotate(-360deg)}}@keyframes yqGlow{0%,100%{box-shadow:0 0 14px #f0f,0 0 30px #0ff7,inset 0 0 14px #fff3}50%{box-shadow:0 0 18px #ff0,0 0 36px #f0f7,inset 0 0 18px #fff4}}" +
      ".yqp canvas.sp{width:96px;height:auto;image-rendering:pixelated;filter:drop-shadow(0 0 6px #fff) drop-shadow(0 0 14px #f0f);animation:yqf 3.4s steps(1) infinite}@keyframes yqf{0%,88%{opacity:1}90%{opacity:.3}92%{opacity:1}95%{opacity:.45}100%{opacity:1}}" +
      ".yqp .s{flex:1;background:rgba(14,0,40,.66);border:3px solid #fff;border-radius:6px;padding:10px 12px;font-size:clamp(13px,3.5vw,15px);line-height:1.55;min-height:6.4em;text-shadow:0 0 6px rgba(255,255,255,.7);animation:yqGlow 7s ease-in-out infinite;backdrop-filter:blur(3px)}" +
      ".yqp .s b{display:block;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#7ffcff;margin-bottom:4px;text-shadow:0 0 8px #0ff}" +
      ".yqp .r{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:min(640px,96vw)}" +
      ".yqp button{font:700 13px 'Courier New',monospace;letter-spacing:.06em;background:rgba(14,0,40,.55);color:#fff;border:2px solid #fff;border-radius:4px;box-shadow:0 0 10px rgba(255,255,255,.55),inset 0 0 8px rgba(255,255,255,.25);text-shadow:0 0 6px #fff;padding:9px 12px;cursor:pointer;min-height:40px;backdrop-filter:blur(3px)}" +
      ".yqp button:hover{background:rgba(255,255,255,.28)}.yqp button.y{border-color:#ff0;box-shadow:0 0 14px #ff08,inset 0 0 10px #ff03;color:#ffe}.yqp button.q{opacity:.65;border-style:dashed}" +
      ".yqp .rm{width:min(640px,96vw);display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}.yqp .rm div{border:2px solid #fff;border-radius:6px;background:rgba(14,0,40,.6);padding:6px 8px;font-size:12px;line-height:1.4;box-shadow:0 0 10px rgba(255,255,255,.4);text-shadow:0 0 6px #fff}.yqp .rm .l{opacity:.4;border-style:dashed;box-shadow:none;text-shadow:none}" +
      "@media (prefers-reduced-motion:reduce){.yqp .rg,.yqp .s,.yqp canvas.sp{animation:none}}" +
      "</style><div class='yqp' id='" + uid + "'><canvas class='bg' width='128' height='128'></canvas><div class='t'>PALAIS INFINI · SALLE N° " + (Math.floor(Math.random() * 8e6) + 1e6) + "</div><div class='c'><div class='av'><div class='rg b'></div><div class='rg'></div><canvas class='sp' width='" + (o.sprite ? o.sprite.width : 120) + "' height='" + (o.sprite ? o.sprite.height : 120) + "'></canvas></div><div class='s'><b>Cadef</b><span></span></div></div><div class='r'></div></div>";
    var root2 = c.querySelector("#" + uid), cv = root2.querySelector("canvas.sp"), sp = root2.querySelector(".s span"), row = root2.querySelector(".r"), tm = 0, rmv = null;
    try { if (o.sprite) { var cx = cv.getContext("2d"); cx.imageSmoothingEnabled = false; cx.drawImage(o.sprite, 0, 0); } } catch (e) {}
    try { kaleido(root2.querySelector("canvas.bg")); } catch (e) {}
    function say(txt, cb) { clearTimeout(tm); var k = 0; sp.textContent = ""; (function t() { if (!sp.isConnected) return; k++; sp.textContent = txt.slice(0, k); if (k % 2 && o.talk) { try { o.talk(); } catch (e) {} } if (k < txt.length) tm = setTimeout(t, 18); else if (cb) cb(); })(); }
    function btns(list) { row.innerHTML = ""; list.forEach(function (b) { var e = D.createElement("button"); e.textContent = b[0]; if (b[2]) e.className = b[2]; e.onclick = function () { try { o.tap && o.tap(); } catch (x) {} b[1](); }; row.appendChild(e); }); }
    function seq(lines, done) { var i = 0; (function step() { say(lines[i]); var last = i >= lines.length - 1; btns([[last ? "D'accord" : "Suite ▶︎ (" + (i + 1) + "/" + lines.length + ")", function () { if (last) done(); else { i++; step(); } }, "y"]]); })(); }
    function leave() { clearTimeout(tm); exit && exit(); }
    function intro() {
      seq(["Bienvenue dans le palais infini. Ne cherche pas la sortie : elle est là où tu ne l'as pas laissée.", "Regarde. Rien. Pas un meuble, pas un tapis, pas une plante. J'ai bâti un palais infini et j'ai oublié de le meubler.",
        "Je ne peux pas sortir chercher : je suis coincé. Mais toi, tu te promènes dans plusieurs mondes : la gare, la forêt, la taverne, l'île, les nids, les villes en 3D…",
        "Partout traînent des « ouvertures » : des plantes, des flacons, des cartons, des tasses oubliées. Chacune ouvre une salle de mon palais, et te donne une vision. Rien de dangereux : tout est fictif, 100 % pixel.",
        "Prends ce Livre d'instructions. Je l'ai écrit moi-même : il dit où chercher. Enfin… à peu près. Quand tu trouveras quelque chose, je le sentirai : je suis un peu partout, de toute façon."],
        function () { st.book = true; save(); fab(); fab(); toast("<b>📖 Livre d'instructions obtenu</b>Il est toujours accessible avec le bouton 📖 en bas à gauche.", "tro", 6500); menu(); });
    }
    function lines() {
      var n = count();
      if (st.flags.complete && st.found.ultime) return ["Tout est meublé. Même la salle de bain n°4087, qui ne contient que des canards.", "Je suis toujours coincé. Mais maintenant, j'ai de la compagnie, de la moquette et des souvenirs. C'est presque une vie."];
      if (n < 3) return ["Cherche dans les coins des lieux où tu vas : un reflet, une petite lueur, un objet qui n'a rien à faire là.", "Les ouvertures traînent par terre, dans les bâtiments, dans les villes. Il paraît que Lénine en distribue le jour pair.", "Si tu ne sais pas par où commencer, demande-moi un indice."];
      if (n < 8) return ["Mon palais commence à ressembler à quelque chose ! Mais il reste des salles où l'écho répond avant la question.", "Les zglebeulps, dans leur monde souterrain, t'emmènent dans des endroits où je n'ai jamais été. Ça compte comme voyager.", "Armalde sait des choses sous LSD. Sans LSD, il sait des choses aussi, mais moins bien."];
      return ["Tu en as trouvé beaucoup. Je commence à me sentir presque entier. Presque.", "Il me manque encore quelques salles. Elles ont l'air de se cacher. Elles sont doués, les salles.", "Chaque trophée est une pièce. Chaque pièce est un souvenir que je n'ai pas eu. Merci."];
    }
    function rooms() {
      var h = "<div class='rm'>"; SUBS.forEach(function (s) { var f = !!st.found[s.id]; h += "<div class='" + (f ? "" : "l") + "'>" + (f ? s.em + " <b>" + s.room + "</b><br>" + s.trophy : "🚪 Porte murée<br>???") + "</div>"; }); h += "</div>";
      row.innerHTML = ""; var w = D.createElement("div"); w.innerHTML = h; row.appendChild(w.firstChild); say("Voici mon palais. Chaque salle ouverte est un trophée. " + count() + " sur " + TOTAL + ".");
      var b = D.createElement("button"); b.textContent = "◀︎ Retour"; b.onclick = function () { menu(); }; row.appendChild(b);
    }
    function menu() {
      var n = count(), list = [];
      if (n >= 8 && !st.found.ultime) { say("Tu as vu tant de choses… Tiens. Ce flacon, je le garde pour moi depuis toujours. Je crois que tu l'as mérité."); list.push(["🔮 Prendre le flacon de Cadef", function () { seq(["C'est ce que Lénine appelait « le dernier carton ». Il y a longtemps, dans une autre dimension.", "Tu vas voir le palais autrement. Ne t'inquiète pas : ça passe. Et sinon, j'ai de la place."], function () { found("ultime"); menu(); }); }, "y"]); }
      else if (st.flags.complete && !st.flags.palais_ok) { say("Chaque salle est ouverte. Je n'ai plus de couloir vide. Je n'ai plus d'excuse non plus."); list.push(["🏛️ Écouter Cadef", function () { seq(["Le palais est meublé. Les couloirs se mordent toujours la queue, mais maintenant, il y a de quoi s'asseoir.", "Je te nomme Architecte de l'infini. Ça ne sert à rien. C'est pour ça que c'est un grand honneur."], function () { flag("palais_ok"); jingle(); toast("<b>🏆 Trophée : Architecte de l'infini</b>Le palais de Cadef est complet.", "tro", 7000); menu(); }); }, "y"]); }
      else say(st.book ? "Que veux-tu savoir ? Le palais est infini, mais la conversation, elle, a une fin." : "Je t'écoute. Enfin, je t'entends une fois sur deux.");
      list.push(["📖 Livre", function () { open("book"); }], ["🏆 Trophées", function () { open("tro"); }], ["📜 Quêtes", function () { open("q"); }], ["🚪 Salles", rooms]);
      list.push(["💡 Un indice", function () { var cand = SUBS.filter(function (s) { return !st.found[s.id] && (s.id !== "ultime" || n >= 8); }); if (!cand.length) { say("Il ne te manque rien. C'est inquiétant."); return; } var s = pick(cand); say("Cadef te souffle : " + s.hint); }]);
      list.push(["💬 Parler", function () { seq(lines(), menu); }]);
      list.push(["sortir", leave, "q"]); btns(list);
    }
    if (!st.book) intro(); else menu();
  }


  /* ---------------- le dealer de Cadef (Grand Marché interdimensionnel) ---------------- */
  var PRICE = { lsd: 22, mdma: 15, salvia: 20, psilocybine: 18, cafeine: 6, ketamine: 25, ayahuasca: 30, cogito: 8, encre: 12, nectar: 10, meduse: 14, bave: 7, poudre: 9 };
  function wallet() { var o = null; try { o = JSON.parse(localStorage.getItem("yyGertrudeCoin")); } catch (e) {} return { gc: o && o.gc > 0 ? Math.floor(o.gc) : 0, yole: o && o.yole > 0 ? Math.floor(o.yole) : 0 }; }
  function setWallet(w) { try { localStorage.setItem("yyGertrudeCoin", JSON.stringify(w)); } catch (e) {} }
  var DEALER_SVG = (function () { var D0 = "#14101c"; return "<svg viewBox='0 0 16 20' width='80' height='100' shape-rendering='crispEdges' xmlns='http://www.w3.org/2000/svg' style='image-rendering:pixelated'>" + rect(4, 0, 8, 2, D0) + rect(3, 2, 10, 1, D0) + rect(4, 3, 8, 5, "#ffd83a") + rect(3, 4, 1, 3, "#ffd83a") + rect(5, 4, 6, 2, D0) + rect(11, 5, 4, 2, "#ff8a1e") + rect(6, 4, 1, 1, "#7ad0ff") + rect(9, 4, 1, 1, "#7ad0ff") + rect(3, 8, 10, 9, "#3a3a4a") + rect(2, 9, 2, 6, "#3a3a4a") + rect(12, 9, 2, 6, "#3a3a4a") + rect(7, 8, 2, 9, "#cfcfd8") + rect(4, 9, 2, 1, "#5a5a6a") + rect(10, 9, 2, 1, "#5a5a6a") + rect(5, 17, 2, 3, "#ff8a1e") + rect(9, 17, 2, 3, "#ff8a1e") + rect(12, 12, 3, 3, "#2a6ad8") + rect(13, 13, 1, 1, "#fff") + "</svg>"; })();
  var DEAL_LINES = ["Psst. Oui, toi. Tu as l'air d'avoir besoin d'ouvrir une porte.", "Je travaille pour Cadef. Il ne peut pas sortir, alors c'est moi qui livre. Je suis son canal de distribution.", "Tout est fictif. 100 % pixel. Je précise parce que mon avocat est un canard et qu'il insiste.", "Paiement en Gertrudecoins, comme tout le monde. Je ne rends pas la monnaie en yole."];
  var dealOpen = false;
  function dealer() {
    build(); top(); var $ = function (i) { return sh.getElementById(i); }; if (!$("dl")) {
      var d = D.createElement("div"); d.id = "dl"; d.innerHTML = "<div id='dbx'><h2>Le Dealer de Cadef</h2><div id='dpic'></div><div id='dsay'></div><div id='dbal'></div><div id='dls'></div><div style='margin-top:10px;text-align:right'><button id='dx'>Partir</button></div></div>"; sh.appendChild(d);
      var s = D.createElement("style"); s.textContent = "#dl{position:fixed;inset:0;z-index:2147483647;background:rgba(20,14,10,.78);display:none;align-items:center;justify-content:center;padding:12px;font-family:'Courier New',Courier,monospace;color:#2b1d14}#dl.on{display:flex}#dbx{width:min(560px,100%);max-height:100%;overflow:auto;background:#f4efe3;border:4px solid #111;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #c9c1b2,6px 6px 0 #111;padding:14px}#dbx h2{margin:0 0 6px;text-align:center;font-size:20px;letter-spacing:.1em;text-transform:uppercase}#dpic{text-align:center;margin:4px 0}#dsay{background:#fffaf0;border:3px solid #111;padding:8px 10px;font-size:13px;line-height:1.45;min-height:3.6em;margin:6px 0}#dbal{text-align:center;font-weight:700;margin:6px 0}.of{display:flex;align-items:center;gap:8px;border:3px solid #111;background:#fffaf0;box-shadow:3px 3px 0 #111;padding:6px 8px;margin:7px 2px;font-size:13px}.of .e{font-size:24px;width:30px;text-align:center}.of .n{flex:1}.of small{display:block;color:#6a5a3a}.of button{padding:7px 9px}"; sh.appendChild(s);
      $("dx").onclick = function () { $("dl").classList.remove("on"); dealOpen = false; }; $("dl").addEventListener("pointerdown", function (e) { if (e.target === $("dl")) { $("dl").classList.remove("on"); dealOpen = false; } });
    }
    $("dpic").innerHTML = DEALER_SVG; $("dl").classList.add("on"); dealOpen = true; try { if (D.pointerLockElement) D.exitPointerLock(); } catch (e) {}
    function draw(msg) {
      var w = wallet(); $("dsay").textContent = msg; $("dbal").textContent = "🪙 " + w.gc.toLocaleString("fr-FR") + " Gertrudecoin(s)"; var ls = $("dls"); ls.innerHTML = "";
      if (!st.book) { var p = D.createElement("p"); p.style.fontSize = "13px"; p.textContent = "(Le dealer ne vend qu'aux clients de Cadef. Va voir le canard coincé au port de Gertrude : il te donnera son livre.)"; ls.appendChild(p); return; }
      SUBS.forEach(function (s) {
        if (!PRICE[s.id]) return; var have = !!st.found[s.id], price = have ? Math.max(3, Math.round(PRICE[s.id] * .4)) : PRICE[s.id], e = D.createElement("div"); e.className = "of";
        e.innerHTML = "<div class='e'>" + s.em + "</div><div class='n'><b>" + s.name + "</b><small>" + (have ? "Nouvelle dose (effet)" : "Première fois : trophée + salle du palais") + "</small></div>"; var b = D.createElement("button"); b.textContent = price + " GC"; b.disabled = w.gc < price || !!active[s.id];
        b.onclick = function () { (s.id === "lsd" ? function (f) { f(); } : warn)(function () { var wl = wallet(); if (wl.gc < price) { draw("Pas assez de Gertrudecoins. Je ne fais pas crédit, j'ai déjà un canard à nourrir."); return; } wl.gc -= price; setWallet(wl); $("dl").classList.remove("on"); dealOpen = false; sell(s.id); }); };
        e.appendChild(b); ls.appendChild(e);
      });
    }
    draw(st.book ? pick(DEAL_LINES) : "Je ne te connais pas. Je ne vends qu'aux amis de Cadef. Il porte un joli clignotement, tu verras.");
  }
  function sell(id) {
    var first = !st.found[id];
    if (id === "lsd") { found("lsd", { silent: true, warned: true }); if (window.__yyRevo && window.__yyRevo.startAcid) window.__yyRevo.startAcid(); if (!first) toast("<b>🌈 LSD</b>Nouvelle dose : le monde recommence à respirer.", "", 3200); return; }
    if (first) found(id, { warned: true }); else startFx(id, true);
  }

  /* ---------------- branchements ---------------- */
  function wrapScenes() {
    Object.keys(SCENES).forEach(function (k) { var fn = SCENES[k].fn; if (!fn || typeof window[fn] !== "function") return; var orig = window[fn]; if (orig.__yq) return; var w = function () { var r = orig.apply(this, arguments); try { scene(k); } catch (e) {} return r; }; w.__yq = 1; for (var p in orig) { try { w[p] = orig[p]; } catch (e) {} } window[fn] = w; });
    if (window.__yyRevo && window.__yyRevo.open && !window.__yyRevo.open.__yq) { var oo = window.__yyRevo.open; window.__yyRevo.open = function () { var r = oo.apply(this, arguments); setTimeout(function () { if (D.getElementById("revo-host")) { scene("revo"); found("lenine"); } }, 700); return r; }; window.__yyRevo.open.__yq = 1; }
    if (window.__yyHome && window.__yyHome.open && !window.__yyHome.open.__yq) { var ho = window.__yyHome.open; window.__yyHome.open = function () { flag("home"); return ho.apply(this, arguments); }; window.__yyHome.open.__yq = 1; }
    if (window.YYJukebox && window.YYJukebox.play && !window.YYJukebox.play.__yq) { var jp = window.YYJukebox.play; window.YYJukebox.play = function () { var r = jp.apply(this, arguments); if (r) flag("juke"); return r; }; window.YYJukebox.play.__yq = 1; }
  }
  function init() {
    build(); fxCss(); wrapScenes(); setTimeout(wrapScenes, 1500);
    var shops = window.__marcheShops = window.__marcheShops || []; shops[5] = { name: "Le Dealer de Cadef", note: "ouvertures · sans ordonnance", onClick: function () { dealer(); } };
    Object.keys(st.fx).forEach(function (k) { var left = (st.fx[k] - now()) / 1000; if (left > 3 && FX[k]) startFx(k, true, left); else delete st.fx[k]; });
  }
  /* ---------------- menu de debug (159753 puis ↑↓↑↓) : tester les effets ---------------- */
  function stopAll() { Object.keys(active).forEach(stopFx); }
  function findAll() { SUBS.forEach(function (s) { found(s.id, { silent: true }); }); }
  function resetAll() { stopAll(); st.found = {}; st.visited = {}; st.flags = {}; st.fx = {}; st.book = false; save(); fab(); refreshPicks(); }
  function debugMenu() {
    var h = D.getElementById("yy-host"), r = h && h.shadowRoot; if (!r) return false;
    var box = r.querySelector(".yy-debug-box"), cl = r.getElementById("yyDebugClose"); if (!box || !cl) return false; if (box.querySelector("[data-yq]")) return true;
    var h3 = D.createElement("h3"); h3.style.marginTop = "16px"; h3.setAttribute("data-yq", "1"); h3.textContent = "Effets des ouvertures (test)"; box.insertBefore(h3, cl);
    function add(label, fn) { var b = D.createElement("button"); b.setAttribute("data-yq", "1"); b.textContent = label; b.addEventListener("click", function () { var dbg = r.getElementById("yyDebug"); if (dbg) dbg.classList.remove("yy-show"); try { fn(); } catch (e) {} }); box.insertBefore(b, cl); }
    SUBS.forEach(function (s) { if (FX[s.id]) add(s.em + " " + s.name + " (" + (Math.round(FX[s.id].dur / 6) / 10) + " min)", function () { startFx(s.id, true); }); });
    add("🌈 LSD : effet psychédélique du site", function () { if (window.__yyRevo && window.__yyRevo.startAcid) window.__yyRevo.startAcid(); });
    add("⏹ Arrêter les effets des ouvertures", stopAll);
    add("🏆 Trouver toutes les ouvertures (sans effet)", function () { findAll(); toast("<b>🏆</b>Toutes les ouvertures sont dans ton livre.", "tro", 3200); });
    add("📖 Donner le Livre d'instructions", function () { st.book = true; save(); fab(); toast("<b>📖 Livre d'instructions obtenu</b>", "tro", 3000); });
    add("♻ Quêtes et trophées à zéro", function () { if (confirm("Remettre à zéro les quêtes, trophées et le livre ?")) { resetAll(); toast("<b>♻</b>Progression remise à zéro.", "", 3000); } });
    var stop = r.getElementById("yyDebugStop"); if (stop) stop.addEventListener("click", stopAll);
    return true;
  }
  var dbgTries = 0, dbgIv = setInterval(function () { if (debugMenu() || ++dbgTries > 60) clearInterval(dbgIv); }, 700);

  window.YYQuest = { toast: toast, found: found, scene: scene, flag: flag, palace: palace, open: open, close: close, has: function (id) { return !!st.found[id]; }, isTree: function () { return !!active.salvia; }, count: count, state: st, subs: SUBS, startFx: startFx, dealer: dealer, stopAll: stopAll, findAll: findAll, reset: resetAll };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})();
