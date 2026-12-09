/* ===== Espace rationnel (Descartes) ===== */
(function(){
  if (window.__openRationnel) return;
  var CSS = [
  ":host{all:initial}",
  "*{box-sizing:border-box}",
  ".wrap{position:fixed;inset:0;z-index:2147483000;background:#fbfbf8;color:#111;font-family:Georgia,'Times New Roman',serif;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;",
  " background-image:linear-gradient(#e4e4de 1px,transparent 1px),linear-gradient(90deg,#e4e4de 1px,transparent 1px);background-size:24px 24px;background-attachment:local;animation:fi .5s ease}",
  "@keyframes fi{from{opacity:0}to{opacity:1}}",
  ".pop{position:fixed;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(255,255,255,.88)}",
  ".pb{max-width:520px;width:100%;background:#fffaf0;color:#1b1b1b;border:3px solid #111;box-shadow:6px 6px 0 #111;padding:26px 24px 20px}",
  ".pb h2{margin:0 0 12px;font-size:1.35rem;letter-spacing:.02em}.pb p{margin:0 0 20px;font-size:1.05rem;line-height:1.55}",
  ".pb button{display:block;margin-left:auto;font-size:15px;letter-spacing:.05em;padding:8px 22px;background:#fff;border:2px solid #111;box-shadow:3px 3px 0 #111;min-height:0}",
  ".pb button:hover{background:#fff;color:#111}.pb button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}",
  ".bar{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 16px 10px;background:#fbfbf8;border-bottom:2px solid #111}",
  ".bar h1{margin:0;font-size:clamp(1rem,3.6vw,1.35rem);font-weight:700;letter-spacing:.02em}",
  ".bar h1 i{font-weight:400}",
  "button{font:inherit;color:#111;background:#fff;border:2px solid #111;border-radius:0;padding:8px 14px;cursor:pointer;min-height:40px}",
  "button:hover{background:#111;color:#fff}button:focus-visible{outline:3px solid #111;outline-offset:2px}",
  ".main{max-width:920px;margin:0 auto;padding:20px 16px 48px;display:grid;gap:24px}",
  ".card{background:#fff;border:2px solid #111;padding:16px;position:relative}",
  ".card h2{margin:0 0 12px;font-size:1rem;text-transform:uppercase;letter-spacing:.12em;border-bottom:1px solid #111;padding-bottom:6px}",
  ".desc{display:grid;grid-template-columns:120px 1fr;gap:16px;align-items:start}",
  "@media(max-width:560px){.desc{grid-template-columns:84px 1fr}}",
  ".por{width:100%;image-rendering:pixelated;border:2px solid #111;background:#f0efe8;display:block}",
  ".who{font-weight:700;margin-bottom:6px}.who small{font-weight:400;color:#555}",
  ".say{min-height:5.6em;font-size:1.05rem;line-height:1.5}",
  ".ctl{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}",
  ".fgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:0;border:1px solid #111}",
  ".f{padding:14px 12px;border:1px solid #111;margin:-1px 0 0 -1px;text-align:center;background:#fff}",
  ".f b{display:block;font-size:1.35rem;font-weight:400;font-style:italic;margin-bottom:6px;white-space:nowrap}",
  ".f span{font-size:.8rem;color:#444;letter-spacing:.06em;text-transform:uppercase}",
  ".fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-size:.85em;line-height:1.15;margin:0 2px}",
  ".fr>i{border-bottom:1px solid #111;padding:0 3px}.fr>u{text-decoration:none;padding:0 3px}",
  ".shapes{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:0;border:1px solid #111}",
  ".sh{border:1px solid #111;margin:-1px 0 0 -1px;padding:8px;text-align:center;font-size:.78rem;background:#fff}",
  ".sh svg{width:100%;height:auto;display:block}",
  ".two{display:grid;grid-template-columns:1fr 1fr;gap:24px}@media(max-width:720px){.two{grid-template-columns:1fr}}",
  ".rg{display:grid;grid-template-columns:2.2em 1fr 3em;gap:8px;align-items:center;margin:6px 0;font-style:italic}",
  "input[type=range]{width:100%;accent-color:#111}",
  ".res{margin-top:10px;font-size:1.05rem;text-align:center;border-top:1px solid #111;padding-top:8px}",
  ".foot{text-align:center;font-size:.85rem;color:#444;letter-spacing:.04em}",
  "svg text{font-family:Georgia,serif}",
  "@media(prefers-reduced-motion:reduce){.wrap{animation:none}}"
  ].join("\n");

  /* portrait Descartes 20x20 pixel art */
  var PG = [
  "....................",
  ".......KKKKKK.......",
  "......KKKKKKKK......",
  ".....KKKKKKKKKK.....",
  "..KKKKKKKKKKKKKKKK..",
  "......KKKKKKKK......",
  ".....HHSSSSSSHH.....",
  ".....HSSSSSSSSH.....",
  ".....HSWKSSKWSH.....",
  ".....HSWBSSBWSH.....",
  ".....HSSSSSSSSH.....",
  ".....HSMMMMMMSH.....",
  "......SSSMMSSS......",
  "......HSSSSSSH......",
  "....WWWWWWWWWWWW....",
  "...WWWWWWWWWWWWWW...",
  "..KKKWWWWWWWWWWKKK..",
  "..KKKKKKKKKKKKKKKK..",
  "..KKKKKKKKKKKKKKKK..",
  "..KKKKKKKKKKKKKKKK.."
  ];
  var PC = {K:"#2a2420",H:"#4a3a2c",S:"#e8c6a0",W:"#f4f2ea",B:"#111",M:"#4a3a2c"};
  function portrait(){
    var c = document.createElement("canvas"); c.width = c.height = 20; c.className = "por";
    var g = c.getContext("2d");
    for (var y=0;y<PG.length;y++) for (var x=0;x<20;x++){ var ch=PG[y][x]; if(ch!=="."){ g.fillStyle=PC[ch]||"#000"; g.fillRect(x,y,1,1);} }
    return c;
  }

  var LINES = [
    "Ah. Un visiteur. Entre, entre... et surtout, ne touche a rien de rond qui ne soit pas un cercle.",
    "Je suis Rene Descartes. « Je pense, donc je suis. » C'est de moi. Enfin, c'etait de moi.",
    "Tu es ici dans l'endroit de la rationalite. Le dernier de tout ce site. Le seul coin ou 2 + 2 font toujours 4.",
    "J'ai passe ma vie a douter de tout, pour trouver une seule chose certaine. Puis j'ai commence a frequenter les Yole Yole.",
    "Resultat : je doute encore de tout, mais maintenant en canard. Mon esprit a pris l'eau. Une mare, litteralement.",
    "C'est pourquoi j'ai cree ce lieu. Des axes droits, des angles justes, des formules qui tiennent debout.",
    "Regarde les figures : elles sont alignees. Verifie-le. Je t'en prie, verifie. Je ne le fais plus que dix fois par heure.",
    "Reste autant que tu veux. Et si tu entends un « coin », ce n'est pas moi. Ce n'est PAS moi."
  ];

  function fr(n,d){ return '<span class="fr"><i>'+n+'</i><u>'+d+'</u></span>'; }
  var FORMS = [
    ["a² + b² = c²","Pythagore"],
    ["e<sup>iπ</sup> + 1 = 0","Euler"],
    ["Σ "+fr("1","n²")+" = "+fr("π²","6"),"Probleme de Bale"],
    ["x = "+fr("−b ± √(b² − 4ac)","2a"),"Equation du second degre"],
    ["φ = "+fr("1 + √5","2"),"Nombre d'or"],
    ["A = πr²","Aire du cercle"],
    ["sin²θ + cos²θ = 1","Cercle trigonometrique"],
    ["V = "+fr("4","3")+"πr³","Volume de la sphere"],
    ["∫<sub>0</sub><sup>1</sup> x dx = "+fr("1","2"),"Integrale"]
  ];

  function shapesSVG(){
    var S = 'viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"';
    var ax = '<path d="M50 4V96M4 50H96" stroke="#bbb" stroke-width=".6" stroke-dasharray="2 2"/>';
    function pts(n,r,rot){ var o=[]; for(var i=0;i<n;i++){ var a=rot+i*2*Math.PI/n; o.push((50+r*Math.cos(a)).toFixed(2)+","+(50+r*Math.sin(a)).toFixed(2)); } return o.join(" "); }
    var st = 'fill="none" stroke="#111" stroke-width="2"';
    var list = [
      ["Carre", '<rect x="20" y="20" width="60" height="60" '+st+'/>'],
      ["Cercle", '<circle cx="50" cy="50" r="30" '+st+'/>'],
      ["Triangle", '<polygon points="'+pts(3,34,-Math.PI/2)+'" '+st+'/>'],
      ["Pentagone", '<polygon points="'+pts(5,32,-Math.PI/2)+'" '+st+'/>'],
      ["Hexagone", '<polygon points="'+pts(6,32,0)+'" '+st+'/>'],
      ["Losange", '<polygon points="50,14 86,50 50,86 14,50" '+st+'/>'],
      ["Octogone", '<polygon points="'+pts(8,33,Math.PI/8)+'" '+st+'/>'],
      ["Carres emboites", '<rect x="18" y="18" width="64" height="64" '+st+'/><rect x="34" y="34" width="32" height="32" '+st+'/><polygon points="50,18 82,50 50,82 18,50" fill="none" stroke="#111" stroke-width="1"/>']
    ];
    return list.map(function(s){ return '<div class="sh"><svg '+S+'>'+ax+s[1]+'</svg>'+s[0]+'</div>'; }).join("");
  }

  function open(onClose){
    if (document.getElementById("rat-host")) return;
    var host = document.createElement("div"); host.id = "rat-host"; document.body.appendChild(host);
    var sh = host.attachShadow({mode:"open"});
    var oH = document.documentElement.style.overflow, oB = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    sh.innerHTML = '<style>'+CSS+'</style>'+
    '<div class="wrap" id="w" role="dialog" aria-modal="true" aria-label="Espace rationnel">'+
    '<div class="pop" id="pop"><div class="pb"><h2>Espace rationnel</h2><p>Vous entrez dans le dernier espace de rationalite du site. Si vous sentez la folie vous prendre, refugiez-vous ici.</p><button id="popok" type="button">OK</button></div></div>'+
      '<div class="bar"><h1>Espace rationnel <i>— ici, tout est droit</i></h1><button id="out" type="button">←︎ Retour a la gare</button></div>'+
      '<div class="main">'+
        '<div class="card"><h2>Rene Descartes</h2><div class="desc"><div id="por"></div><div><div class="who">Descartes <small>(devenu fou, mais de facon tres ordonnee)</small></div><div class="say" id="say"></div>'+
        '<div class="ctl"><button id="next" type="button">Suite ▶︎</button><button id="skip" type="button">Passer ▶︎▶︎</button><button id="again" type="button" style="display:none">Reecouter</button></div></div></div></div>'+
        '<div class="card"><h2>Formules</h2><div class="fgrid">'+FORMS.map(function(f){return '<div class="f"><b>'+f[0]+'</b><span>'+f[1]+'</span></div>';}).join("")+'</div></div>'+
        '<div class="card"><h2>Figures (parfaitement alignees)</h2><div class="shapes">'+shapesSVG()+'</div></div>'+
        '<div class="two">'+
          '<div class="card"><h2>Pythagore, a la main</h2>'+
            '<svg id="py" viewBox="0 0 240 170" width="100%" xmlns="http://www.w3.org/2000/svg"></svg>'+
            '<div class="rg"><span>a</span><input id="ra" type="range" min="1" max="10" value="3"><span id="va">3</span></div>'+
            '<div class="rg"><span>b</span><input id="rb" type="range" min="1" max="10" value="4"><span id="vb">4</span></div>'+
            '<div class="res" id="pres"></div></div>'+
          '<div class="card"><h2>Cercle trigonometrique</h2><svg id="uc" viewBox="0 0 300 170" width="100%" xmlns="http://www.w3.org/2000/svg"></svg>'+
            '<div class="res" id="ucres"></div></div>'+
        '</div>'+
        '<div class="foot">Zone sans canard. Zone sans meduse. Zone sans Yole Yole. Verifie.</div>'+
      '</div></div>';
    var $ = function(id){ return sh.getElementById(id); };
    sh.getElementById("por").appendChild(portrait());

    /* dialogue */
    var idx = 0, tm = null, full = "", pos = 0, typing = false;
    var say = $("say");
    function typeLine(){
      clearInterval(tm); full = LINES[idx]; pos = 0; typing = true; say.textContent = "";
      tm = setInterval(function(){ pos++; say.textContent = full.slice(0,pos); if (pos>=full.length){ clearInterval(tm); typing=false; } }, 22);
      $("again").style.display = "none"; $("next").style.display = "";
      $("skip").style.display = "";
    }
    function endDlg(){
      clearInterval(tm); typing = false; say.textContent = LINES[LINES.length-1];
      $("next").style.display = "none"; $("skip").style.display = "none"; $("again").style.display = "";
    }
    $("next").onclick = function(){
      if (typing){ clearInterval(tm); typing=false; say.textContent = full; return; }
      if (idx >= LINES.length-1){ endDlg(); return; }
      idx++; typeLine();
    };
    $("skip").onclick = endDlg;
    $("again").onclick = function(){ idx = 0; typeLine(); };
    typeLine();

    /* Pythagore */
    var NS = "http://www.w3.org/2000/svg";
    function pyDraw(){
      var a = +$("ra").value, b = +$("rb").value, c = Math.sqrt(a*a+b*b), k = 13;
      $("va").textContent = a; $("vb").textContent = b;
      var x0 = 40, y0 = 150, A = [x0,y0], B = [x0+b*k,y0], C = [x0+b*k,y0-a*k];
      var s = '<rect x="'+x0+'" y="'+y0+'" width="'+(b*k)+'" height="'+(b*k)+'" fill="#eee" stroke="#111"/>'+
        '<rect x="'+(x0+b*k)+'" y="'+(y0-a*k)+'" width="'+(a*k)+'" height="'+(a*k)+'" fill="#eee" stroke="#111"/>'+
        '<polygon points="'+A+' '+B+' '+C+'" fill="#fff" stroke="#111" stroke-width="2"/>'+
        '<path d="M'+(B[0]-8)+' '+B[1]+'V'+(B[1]-8)+'H'+B[0]+'" fill="none" stroke="#111"/>'+
        '<text x="'+(x0+b*k/2)+'" y="'+(y0+b*k/2+4)+'" text-anchor="middle" font-size="11" font-style="italic">b² = '+(b*b)+'</text>'+
        '<text x="'+(x0+b*k+a*k/2)+'" y="'+(y0-a*k/2+4)+'" text-anchor="middle" font-size="11" font-style="italic">a² = '+(a*a)+'</text>';
      $("py").setAttribute("viewBox","0 0 240 "+Math.max(170,y0+10));
      $("py").innerHTML = s;
      var c2 = a*a+b*b, cr = Math.round(c);
      $("pres").innerHTML = 'c² = '+c2+'  →︎  c = '+(cr*cr===c2 ? cr+'  (triplet entier)' : c.toFixed(3));
    }
    $("ra").oninput = $("rb").oninput = pyDraw; pyDraw();
    $("py").setAttribute("viewBox","0 0 240 170");

    /* cercle trigo */
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var raf = 0, t0 = performance.now(), alive = true;
    function ucDraw(th){
      var cx = 85, cy = 85, r = 60, px = cx + r*Math.cos(th), py = cy - r*Math.sin(th), d = "";
      for (var i=0;i<=200;i++){ var u = i/200*2*Math.PI; d += (i?"L":"M")+(170+u/(2*Math.PI)*120).toFixed(1)+" "+(cy - r*Math.sin(u)).toFixed(1); }
      var sx = 170 + th/(2*Math.PI)*120;
      $("uc").innerHTML =
        '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="#111" stroke-width="1.5"/>'+
        '<path d="M15 '+cy+'H155M'+cx+' 15V155M170 '+cy+'H295" stroke="#999" stroke-width=".8"/>'+
        '<path d="'+d+'" fill="none" stroke="#111" stroke-width="1.5"/>'+
        '<path d="M'+cx+' '+cy+'L'+px+' '+py+'" stroke="#111" stroke-width="1.5"/>'+
        '<path d="M'+px+' '+py+'V'+cy+'" stroke="#111" stroke-dasharray="3 2"/>'+
        '<path d="M'+px+' '+py+'H'+sx+'" stroke="#999" stroke-dasharray="2 2"/>'+
        '<circle cx="'+px+'" cy="'+py+'" r="3.5" fill="#111"/><circle cx="'+sx+'" cy="'+py+'" r="3.5" fill="#fff" stroke="#111" stroke-width="1.5"/>'+
        '<text x="'+(cx+r+4)+'" y="'+(cy-4)+'" font-size="10" font-style="italic">1</text>';
      var deg = Math.round(th*180/Math.PI);
      $("ucres").innerHTML = 'θ = '+deg+'°   cos = '+Math.cos(th).toFixed(2)+'   sin = '+Math.sin(th).toFixed(2);
    }
    function loop(now){ if(!alive) return; ucDraw(((now-t0)/9000 % 1)*2*Math.PI); raf = requestAnimationFrame(loop); }
    if (reduce) ucDraw(Math.PI/6); else raf = requestAnimationFrame(loop);

    function close(){
      if (!alive) return; alive = false; cancelAnimationFrame(raf); clearInterval(tm);
      document.removeEventListener("keydown", onKey, true);
      host.remove();
      document.documentElement.style.overflow = oH; document.body.style.overflow = oB;
      if (onClose) onClose();
    }
    function onKey(e){ if (e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); close(); } }
    document.addEventListener("keydown", onKey, true);
    $("out").onclick = close;
    $("popok").onclick = function(){ $("pop").style.display = "none"; };
    $("popok").focus();
  }
  window.__openRationnel = open;
})();
