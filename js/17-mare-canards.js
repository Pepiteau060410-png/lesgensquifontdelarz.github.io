window.__openMare=function(onClose){
if(document.getElementById("marre-host"))return;
var alive=true,timers=[];
var oHtml=document.documentElement.style.overflow,oBody=document.body.style.overflow;
var host=document.createElement("div");host.id="marre-host";document.body.appendChild(host);
var root=host.attachShadow?host.attachShadow({mode:"open"}):host;
root.appendChild(document.getElementById("marreTpl").content.cloneNode(true));
document.documentElement.style.overflow="hidden";document.body.style.overflow="hidden";
var $=function(i){return root.getElementById?root.getElementById(i):root.querySelector("#"+i)},rnd=function(a,b){return a+Math.random()*(b-a)};
var BACK_URL="https://lesgensquifontdelarz.blog4ever.com",GOAL_URL="https://gertrudelande-gouv.blog4ever.xyz",CODE="coincoingertrude";

/* ===== Bruitages 8-bit (Web Audio, comme dans le code d'origine) ===== */
var actx=null;
function ac(){if(!actx){try{actx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}return actx}
function beep(f,ms,v,type,to){var a=actx;if(!a||a.state!=="running")return;var t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type||"square";o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+ms/1000);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v==null?.07:v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+ms/1000);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+ms/1000+.02)}
function noise(ms,v,ff){var a=actx;if(!a||a.state!=="running")return;var t=a.currentTime,n=Math.floor(a.sampleRate*ms/1000),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;var s=a.createBufferSource();s.buffer=b;var g=a.createGain();g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+ms/1000);var f=a.createBiquadFilter();f.type="lowpass";f.frequency.value=ff||1200;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);s.stop(t+ms/1000+.02)}
var SFX={
hov:function(){beep(1320,30,.03)},
click:function(){beep(880,60,.06,"square",660)},
quack:function(p){p=p||1;beep(640*p,70,.05,"sawtooth",380*p);setTimeout(function(){beep(560*p,90,.045,"sawtooth",320*p)},95)},
splash:function(){noise(260,.1,1800);beep(600,160,.04,"sine",180)},
flap:function(){noise(120,.05,3000)},
croak:function(){beep(170,80,.06,"square",110);setTimeout(function(){beep(190,90,.06,"square",100)},110)},
wh:function(){noise(900,.09,1200);beep(300,900,.04,"triangle",900)},
ok:function(){[523,659,784,1047,784,659,523,659].forEach(function(f,i){setTimeout(function(){beep(f,90,.06)},i*100)})},
no:function(){beep(200,160,.07,"square",90);setTimeout(function(){beep(150,200,.07,"square",70)},150)},
talk:function(){beep(380+Math.random()*80,25,.025)}};

/* ===== Musique chiptune (celle du code d'origine, en boucle) ===== */
var mOn=true,mT=0,mG=null;
function mLoop(){
  if(!mOn||!actx||actx.state!=="running")return;
  var ctx=actx,master=ctx.createGain();master.gain.value=.11;master.connect(ctx.destination);mG=master;
  var step=60/150/2,t0=ctx.currentTime+.05,
  A=[72,0,76,79,76,0,72,74,76,0,79,83,79,0,76,74,77,0,81,84,81,0,77,76,79,76,74,72,74,76,79,0],
  B=[84,0,83,81,79,0,76,79,81,0,79,76,74,0,72,74,76,79,84,79,76,79,81,83,84,0,0,0,79,0,0,0],
  mel=A.concat(B,A),roots=[48,48,53,55,57,53,55,48,48,48,53,55],
  hz=function(m){return 440*Math.pow(2,(m-69)/12)};
  function tone(type,f,s,d,v){var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g);g.connect(master);o.start(s);o.stop(s+d+.02)}
  var nb=ctx.createBuffer(1,ctx.sampleRate*.05,ctx.sampleRate),nd=nb.getChannelData(0);for(var k=0;k<nd.length;k++)nd[k]=Math.random()*2-1;
  mel.forEach(function(n,i){var t=t0+i*step,bar=Math.floor(i/8);
    if(n)tone("square",hz(n),t,step*.9,.5);
    if(i%2===0)tone("triangle",hz(roots[bar]+(i%4===2?7:0)-12),t,step*1.8,.9);
    if(i%2===1){var s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=nb;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.0008,t+.04);s.connect(g);g.connect(master);s.start(t)}});
  mT=setTimeout(mLoop,mel.length*step*1000-100);
}
function mStop(){clearTimeout(mT);if(mG){try{mG.disconnect()}catch(e){}mG=null}}
function wake(){var a=ac();if(a&&a.state==="suspended"){a.resume().then(function(){if(mOn&&!mG)mLoop()})}else if(a&&mOn&&!mG)mLoop()}
var onWake=function(){if(alive)wake()};addEventListener("pointerdown",onWake);addEventListener("keydown",onWake);
$("mus").onclick=function(){mOn=!mOn;this.textContent=mOn?"\uD83D\uDD0A":"\uD83D\uDD07";this.classList.toggle("off",!mOn);if(mOn)mLoop();else mStop()};
root.querySelectorAll(".pbtn,#bal,#mus").forEach(function(e){e.addEventListener("mouseenter",SFX.hov)});
$("back").addEventListener("click",function(){SFX.click();closeMare()});

/* ===== Pixel art ===== */
var cv=$("cv"),cx=cv.getContext("2d"),bg=document.createElement("canvas"),bx=bg.getContext("2d"),gc=$("gc"),gx=gc.getContext("2d"),c=cx;
var PX=4,LW=0,LH=0,HZ=0,UB=0,PC=null,mode="land",T=0,objs=[],D=[],sp=[],pads=[],frog={x:0,y:0,n:3000,p:-1e4};
var rips=[],drp=[],bu=[],fish=[],fishT=4000,cl=[],bf=[];
var INK="#2b1d14";
function R(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function C(x,y,r,col){for(var j=-r;j<=r;j++){var w=Math.round(Math.sqrt(r*r-j*j+r*.4));R(x-w,y+j,w*2+1,1,col)}}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* sprites de canards : o contour, g/G tete verte, w collier blanc, y corps jaune, Y aile, h ventre clair, b bec, e oeil, f pattes */
var G1=["......ooo......",".....oGGGgo....",".....oGeGgobbo.",".....oggggoooo.","......owwwo....","..oo.oyyyyyo...",".owwooyyyyyyo..","owwwyyyyyyyyyo.","oyyyyYYyyyyyyo.","oyyyYYYyyhhyyo.",".oyyyYYyhhhhyo.","..oyyyyyyyyyyo.","...ooooooooooo.",".....f..f......"];
var DG=["...ooo..","..oyeyob",".oyyyyo.","oyyYyyyo",".oyyyyo.","..ooooo.","..f..f.."];
var PAL={o:INK,g:"#1f9a45",G:"#52d16a",w:"#fff",y:"#ffd84a",Y:"#e3a31c",h:"#fff3a6",b:"#f58a1f",e:"#111",f:"#f58a1f"};
var GP={o:INK,g:"#fff",G:"#f3f3ff",w:"#ffd24a",y:"#fff",Y:"#d9d9ea",h:"#f1f1fb",b:"#f58a1f",e:"#111",f:"#f58a1f"};
function spr(G,P,ox,oy,fl,rot){var H=G.length,W=G[0].length;for(var j=0;j<H;j++)for(var i=0;i<W;i++){var ch=G[j].charAt(i);if(ch===".")continue;var x=fl?W-1-i:i,y=j;if(rot){var t=x;x=H-1-y;y=t}R(ox+x,oy+y,1,1,P[ch])}}

function inW(x,y){return PC&&Math.pow((x-PC.x)/PC.rx,2)+Math.pow((y-PC.y)/PC.ry,2)<1}
function tree(o){var s=o.s,x=Math.round(o.x),y=Math.round(o.y),h=Math.round(9*s),bl=[[0,-h-6,7],[-5,-h-2,5],[5,-h-2,5]];
  R(x-2,y-h,5,h,INK);R(x-1,y-h,3,h-1,"#5a3a22");
  bl.forEach(function(b){C(x+b[0],y+b[1],Math.round(b[2]*s)+1,INK)});
  bl.forEach(function(b){C(x+b[0],y+b[1],Math.round(b[2]*s),"#2f8a3a")});
  R(x-4,y-h-9*s,3,2,"#4aa64f");R(x-8,y-h-4,2,2,"#4aa64f");R(x+3,y-h-1,4,2,"#1f5f2a");R(x-3,y-h+2,5,1,"#1f5f2a")}
function reed(o){var s=Math.round(Math.sin(T/700+o.p)),x=Math.round(o.x),y=Math.round(o.y),h=Math.round(o.h);
  R(x,y-h/2,1,h/2,"#3f8f33");R(x-2,y-h/2+1,1,h/2,"#4aa64f");R(x+s,y-h,1,h/2+1,"#3f8f33");R(x+s,y-h-3,2,4,"#5a3a22");R(x+s,y-h-3,1,1,"#8a5a31")}
function cloud(k){var x=k.x,y=k.y,s=k.s;c=cx;R(x-8*s,y+2,16*s,2,"#dfeffa");C(x,y,4*s,"#fff");C(x+5*s,y+1,3*s,"#fff");C(x-5*s,y+1,3*s,"#fff");R(x-8*s,y+1,16*s,2,"#fff")}

/* ====== NOUVELLE MARE EN PERSPECTIVE (PC + mobile) ====== */
function drawPond(X,Y,rx,ry,r){
  // 1) Ombre portee sur la berge (cote bas, plus large que la mare)
  for(var j=-ry-3;j<=ry+3;j++){
    var t=j/(ry+3); // -1 (haut) -> 1 (bas)
    var off=Math.round(t*t*3); // ombre plus marquee en bas
    var w=Math.round(rx*Math.sqrt(Math.max(0,1-Math.pow(j/(ry+3),2))));
    if(w<=0)continue;
    R(X-w+off,Y+j+2,w*2,1,"rgba(20,50,20,.28)");
  }
  // 2) Berges irregulieres (contour bruite autour de l'ellipse)
  for(var a=0;a<6.283;a+=0.02){
    var n=1+ (r()*0.06-0.03);
    var ex=X+Math.cos(a)*rx*n, ey=Y+Math.sin(a)*ry*n;
    R(ex,ey,1,1,INK);
  }
  // 3) Eau : degrade vertical + perspective (bandes horizontales)
  //    Plus clair en haut (loin), plus sombre en bas (proche), reflets horizontaux.
  var bands=[
    {c:"#7fd0f2"}, // haut (loin)
    {c:"#5fc0ea"},
    {c:"#3fa7e0"},
    {c:"#2f8fc8"},
    {c:"#2a86bd"}  // bas (proche)
  ];
  for(var j=-ry;j<=ry;j++){
    var t=(j+ry)/(2*ry); // 0 haut -> 1 bas
    var w=Math.round(rx*Math.sqrt(Math.max(0,1-Math.pow(j/ry,2))));
    if(w<=0)continue;
    var band=bands[Math.min(bands.length-1,Math.floor(t*bands.length))];
    R(X-w,Y+j,w*2,1,band.c);
    // Reflets horizontaux : plus nombreux et plus longs vers le bas (perspective)
    if(t>0.25 && r()<0.35+t*0.4){
      var reflW=Math.round(w*(0.25+t*0.5));
      var reflX=X-Math.round(reflW/2)+Math.round((r()-0.5)*w*0.6);
      R(reflX,Y+j,reflW,1,r()<0.5?"#a7e2f8":"#eaf8ff");
    }
  }
  // 4) Lisere de profondeur au fond (haut) : eau plus claire
  R(X-rx*0.6,Y-ry+1,rx*1.2,1,"#bfe9fb");
  // 5) Berges : sable/terre juste autour
  for(var a=0;a<6.283;a+=0.03){
    var n=1.02+(r()*0.05);
    var ex=X+Math.cos(a)*rx*n, ey=Y+Math.sin(a)*ry*n;
    R(ex,ey,1,1,r()<0.6?"#e8d6a0":"#d9c38a");
  }
}

function build(){
  bg.width=LW;bg.height=LH;c=bx;var pd=mode==="pond",r=rng(pd?7:11);
  HZ=Math.floor(LH*(pd?.2:.66));
  if(pd){
    UB=LH-Math.ceil($("gp").offsetHeight/PX)+3;
    var span=UB-HZ;
    PC={x:LW/2,y:HZ+span/2+2,rx:Math.min(LW*.4,span*1.35),ry:span*.34};
  } else PC=null;
  ["#7fcdf2","#98d8f5","#b2e2f8","#cdecfa"].forEach(function(s,i){R(0,i*HZ/4,LW,HZ/4+1,s)});
  C(LW*.8,HZ*.4,7,"#fff1a0");C(LW*.8,HZ*.4,5,"#ffe45c");
  for(var x=0;x<LW+5;x+=5)C(x,HZ-1,3+(r()*3|0),r()<.5?"#2d7a35":"#3b8c40");
  R(0,HZ,LW,LH-HZ,"#5fb84a");
  for(var i=0;i<LW*LH*.05;i++)R(r()*LW,HZ+r()*(LH-HZ),1,1,r()<.5?"#6fcb56":"#4fa63e");
  for(i=0;i<LW*LH/150;i++){var tx=r()*LW,ty=HZ+3+r()*(LH-HZ-3);R(tx,ty,1,2,"#3f8f33");R(tx+2,ty,1,2,"#3f8f33");R(tx+1,ty+1,1,1,"#3f8f33")}
  var out=function(x,y){return pd?Math.pow((x-PC.x)/PC.rx,2)+Math.pow((y-PC.y)/PC.ry,2):9};
  var bot=pd?UB:LH;
  for(i=0;i<LW*LH/230;i++){var fx=Math.round(3+r()*(LW-6)),fy=Math.round(HZ+4+r()*(LH-HZ-8));if(out(fx,fy)<1.4||fy>bot)continue;var col=["#ff5a5a","#fff","#ff9ad0","#ffd84a"][r()*4|0];[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){R(fx+d[0],fy+d[1],1,1,col)});R(fx,fy,1,1,"#ffe45c")}
  objs=[];sp=[];pads=[];
  for(var k=0,n=0,max=pd?Math.min(14,LW/16|0):10;k<500&&n<max;k++){var x2=r()*LW,y2=HZ+6+r()*(bot-HZ-8);if(out(x2,y2)<1.5)continue;if(!pd&&x2>LW*.2&&x2<LW*.84)continue;objs.push({t:1,x:x2,y:y2,s:.8+r()*.5});n++}
  if(pd){
    var X=PC.x,Y=PC.y,rx=PC.rx,ry=PC.ry;
    /* ---- MARE EN PERSPECTIVE ---- */
    drawPond(X,Y,rx,ry,r);
    /* Petits remous / scintillements sur l'eau (vue de dessus) */
    for(i=0;i<90;i++){var a=r()*6.28,m=Math.sqrt(r())*.85,wx=X+Math.cos(a)*rx*m,wy=Y+Math.sin(a)*ry*m;
      // Scintillements plus marques vers le bas (perspective)
      var depth=(wy-(Y-ry))/(2*ry);
      if(r()<0.4+depth*0.5)R(wx,wy,3,1,r()<.6?"#7fd0f2":"#eaf8ff");
      if(i<14)sp.push({x:wx,y:wy})}
    /* Nenuphars : anneaux concentriques avec tailles decroissantes (perspective) */
    [[.5,.3],[-.55,.1],[.15,-.5],[-.25,.5],[.65,-.25]].forEach(function(p,i){
      var px=X+p[0]*rx,py=Y+p[1]*ry;
      // Taille du nenuphar depend de sa profondeur (bas = plus gros)
      var depth=(py-(Y-ry))/(2*ry);
      var sc=0.8+depth*0.5;
      var w=Math.round(7*sc), h=Math.round(1*sc);
      R(px-3,py-2,7,1,"#2f8a3a");R(px-4,py-1,9,3,INK);R(px-3,py-1,7,3,"#3fb04a");R(px-2,py+2,5,1,"#2f8a3a");R(px+1,py-1,4,1,"#3fa7e0");R(px-3,py-1,2,1,"#6fd072");
      if(i%2===0){R(px-1,py-2,3,2,"#ff7aa8");R(px,py-2,1,1,"#fff")}
      pads.push({x:px,y:py});
    });
    frog.x=pads[1].x;frog.y=pads[1].y-1;
    /* Vieux ponton en bois (au premier plan) */
    R(X-rx-12,Y-3,28,7,INK);R(X-rx-11,Y-2,26,5,"#8a5a31");for(i=0;i<26;i+=4)R(X-rx-11+i,Y-2,1,5,"#6b4423");R(X-rx-13,Y-4,3,9,"#5a3a22");R(X-rx-13,Y-4,3,1,INK);
    /* Cailloux sur la berge, tailles decroissantes vers le fond */
    for(i=0;i<8;i++){var ra=r()*6.28,qx=X+Math.cos(ra)*rx*1.3,qy=Y+Math.sin(ra)*ry*1.3;if(qy>UB-2)continue;
      var depth=(qy-(Y-ry))/(2*ry);var cw=6+depth*2;
      R(qx-3,qy-2,cw,4,INK);R(qx-2,qy-2,cw-2,3,"#a9a9b0");R(qx-2,qy-2,2,1,"#c8c8cf")}
    /* Roseaux : plus hauts et plus denses vers le bas (perspective) */
    for(i=0;i<16;i++){var ea=r()*6.28,ex=X+Math.cos(ea)*rx*1.1,ey=Y+Math.sin(ea)*ry*1.1;if(ey>UB-2)continue;
      var depth=(ey-(Y-ry))/(2*ry);var h=6+r()*5+depth*4;
      objs.push({t:2,x:ex,y:ey,h:h,p:r()*6})}
  }
  cl=[];for(i=0;i<5;i++)cl.push({x:r()*LW,y:4+r()*Math.max(8,HZ*.45),s:1+r()*.8,v:.04+r()*.06});
  bf=[];for(i=0;i<3;i++)bf.push({x:r()*LW,y:HZ+10+r()*(bot-HZ-14),a:r()*6.28,col:["#ff7aa8","#fff","#7ab8ff"][i]});
  c=cx;
}
function mk(k,x,y,id,L){return{k:k,x:x,y:y,tx:x,ty:y,st:"idle",t:0,w:rnd(10,80),dir:Math.random()<.5?-1:1,ph:0,id:id,L:L}}
function initD(){D=[];var i,a,m;for(i=0;i<8;i++){var w=i<5;a=rnd(0,6.28);m=Math.sqrt(Math.random())*.8;D.push(mk(0,w?PC.x+Math.cos(a)*PC.rx*m:rnd(8,LW-8),w?PC.y+Math.sin(a)*PC.ry*m:rnd(HZ+12,UB-3),i))}
  for(i=0;i<3;i++){var L=D[0];D.push(mk(1,L.x-8-i*5,L.y,8+i,L))}}

/* ===== Effets ===== */
function rip(x,y,r,m){rips.push({x:x,y:y,r:r,m:m})}
function splash(x,y,n){rip(x,y,1,10);for(var i=0;i<n;i++)drp.push({x:x,y:y,vx:rnd(-.6,.6),vy:-rnd(.8,1.8),l:40})}
function say(d,t){var e=document.createElement("div");e.className="bub";e.textContent=t;e.style.left=d.x*PX+"px";e.style.top=(d.y-16)*PX+"px";$("marre").appendChild(e);setTimeout(function(){e.remove()},900)}
function quack(d,t){say(d,t||"COIN !");SFX.quack(d.k?1.6:rnd(.88,1.15))}

/* ===== Comportement des canards ===== */
function pick(d){
  var sw=inW(d.x,d.y),r=Math.random();
  if(d.k){var L=d.L;d.tx=L.x-L.dir*9+rnd(-4,4);d.ty=L.y+rnd(-2,3);d.st="go";return}
  if(sw&&r<.22){d.st="dive";d.t=0;SFX.splash();splash(d.x,d.y,5)}
  else if(r<.36){d.st="flap";d.t=0;if(sw)splash(d.x,d.y,3);SFX.flap()}
  else if(!sw&&r<.47){d.st="hop";d.t=0;quack(d)}
  else if(r<.55){var o=D[Math.floor(Math.random()*8)];d.tx=o.x;d.ty=o.y;d.st="go"}
  else{if(Math.random()<.6){var a=rnd(0,6.28),m=Math.sqrt(Math.random())*.85;d.tx=PC.x+Math.cos(a)*PC.rx*m;d.ty=PC.y+Math.sin(a)*PC.ry*m}else{d.tx=rnd(8,LW-8);d.ty=rnd(HZ+10,UB-2)}d.st="go"}
}
function upd(d,dt){
  d.t+=dt;var sw=inW(d.x,d.y);
  if(d.st==="idle"){if(d.t>d.w)pick(d)}
  else if(d.st==="go"){var dx=d.tx-d.x,dy=d.ty-d.y,m=Math.hypot(dx,dy),s=(d.k?.3:sw?.2:.3)*dt;
    if(m<1.5){d.st="idle";d.t=0;d.w=rnd(20,130)}else{d.x+=dx/m*s;d.y+=dy/m*s;if(Math.abs(dx)>.3)d.dir=dx>0?1:-1;d.ph+=dt*.12;if(sw&&Math.random()<.05*dt)rip(d.x-d.dir*5,d.y,2,9)}}
  else if(d.st==="dive"){if(d.t>12&&d.t<100&&Math.random()<.08*dt)bu.push({x:d.x+rnd(-3,3),y:d.y,l:40});if(d.t>100){splash(d.x,d.y,6);SFX.splash();if(Math.random()<.5)quack(d);d.st="idle";d.t=0;d.w=40}}
  else if(d.t>(d.st==="flap"?55:45)){d.st="idle";d.t=0;d.w=rnd(20,80)}
  if(d.st==="flap"&&sw&&Math.random()<.1*dt)drp.push({x:d.x+rnd(-5,5),y:d.y,vx:rnd(-.5,.5),vy:-rnd(.6,1.2),l:30});
  if(!d.k&&d.st!=="dive"&&Math.random()<.0006*dt)quack(d);
}
function dd(d){
  var G=d.k?DG:G1,W=G[0].length,H=G.length,wr=d.k?5:11,sw=inW(d.x,d.y),fl=d.dir<0,ox=Math.round(d.x-W/2);
  c.save();
  if(d.st==="dive"&&d.t>=6){if(d.t<50){c.beginPath();c.rect(0,0,LW,d.y);c.clip();spr(G,PAL,Math.round(d.x-H/2),Math.round(d.y-(d.k?5:9)+Math.max(0,(d.t-8)*.35)),0,1)}c.restore();return}
  var oy=Math.round(d.y)-(sw?wr:H);
  if(sw){c.beginPath();c.rect(0,0,LW,d.y);c.clip();oy+=Math.round(Math.sin(T/500+d.id)*.6)}
  else{R(ox+1,d.y-1,W-2,1,"rgba(0,0,0,.2)");if(d.st==="go")oy-=Math.floor(d.ph)%2;if(d.st==="hop")oy-=Math.round(Math.abs(Math.sin(d.t*.28))*5)}
  spr(G,PAL,ox,oy,fl);
  if(d.st==="flap"||d.st==="hop"){var f=Math.floor(d.t/4)%2,wx=ox+(fl?W-6:5);if(f){R(wx-1,oy-2,3,6,INK);R(wx,oy-1,1,4,"#ffe27a")}else{R(wx-2,oy+4,5,3,INK);R(wx-1,oy+5,3,1,"#ffe27a")}}
  c.restore();
  if(sw){R(ox,d.y,W,1,"#d5f1fc");R(ox+2,d.y+1,W-4,1,"#4cb2e8")}
}

/* ===== Boucle d'animation ===== */
var last=0,ballW=200;
function loop(ts){
  if(!alive)return;
  var dt=Math.min(3,(ts-last)/16.67||1);last=ts;T=ts;c=cx;cx.drawImage(bg,0,0);
  cl.forEach(function(k){k.x+=k.v*dt;if(k.x>LW+25)k.x=-25;cloud(k)});
  if(mode==="pond"){
    sp.forEach(function(s,i){if(((T/350+i*3)|0)%5===0)R(s.x,s.y,2,1,"#fff")});
    if(T>frog.n){frog.n=T+rnd(5000,11000);frog.p=T;SFX.croak()}
    R(frog.x-2,frog.y-1,5,3,INK);R(frog.x-1,frog.y-1,3,2,"#58c04a");R(frog.x-2,frog.y-2,1,1,"#58c04a");R(frog.x+2,frog.y-2,1,1,"#58c04a");if(T-frog.p<350)R(frog.x-1,frog.y+1,3,1,"#d9f2a0");
    D.forEach(function(d){upd(d,dt)});
    fishT-=16.67*dt;if(fishT<0){fishT=rnd(5000,10000);var a=rnd(0,6.28),m=Math.sqrt(Math.random())*.6;fish.push({x:PC.x+Math.cos(a)*PC.rx*m,y:PC.y+Math.sin(a)*PC.ry*m,t:0,dir:Math.random()<.5?-1:1});rip(fish[fish.length-1].x,fish[fish.length-1].y,1,9);SFX.splash()}
    fish=fish.filter(function(f){f.t+=dt;var p=f.t/36;if(p>=1){splash(f.x+f.dir*14,f.y,4);SFX.splash();return false}
      var fx=f.x+p*14*f.dir,fy=f.y-Math.sin(p*Math.PI)*11;R(fx-2,fy,4,2,"#cfe0ea");R(fx-2,fy+1,4,1,"#8fb0c4");R(fx-f.dir*3,fy-1,1,3,"#e8893a");R(fx+f.dir*1,fy,1,1,INK);return true});
    rips=rips.filter(function(r){r.r+=.25*dt;return r.r<r.m});
    rips.forEach(function(r){cx.globalAlpha=1-r.r/r.m;for(var a=0;a<6.28;a+=1/Math.max(r.r,2))R(r.x+Math.cos(a)*r.r,r.y+Math.sin(a)*r.r*.45,1,1,"#eaf8ff")});cx.globalAlpha=1;
    bu=bu.filter(function(b){b.y-=.15*dt;b.l-=dt;R(b.x,b.y,1,1,"#fff");return b.l>0});
  }else{
    var sx=LW*(innerHeight>innerWidth?.5:.4),sy=HZ+(LH-HZ)*.4;
    for(var j=-2;j<=2;j++){var w=Math.round(ballW*.45*Math.sqrt(1-j*j/6));R(sx-w,sy+j,w*2,1,"rgba(0,0,0,.16)")}
  }
  var list=D.map(function(d){return{y:d.y,f:function(){dd(d)}}}).concat(objs.map(function(o){return{y:o.y,f:function(){o.t===1?tree(o):reed(o)}}}));
  list.sort(function(a,b){return a.y-b.y}).forEach(function(l){l.f()});
  drp=drp.filter(function(p){p.vy+=.1*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;R(p.x,p.y,1,1,"#eaf8ff");return p.l>0});
  var bot=mode==="pond"?UB:LH;
  bf.forEach(function(b){b.a+=rnd(-.3,.3)*dt;b.x+=Math.cos(b.a)*.35*dt;b.y+=Math.sin(b.a)*.25*dt;if(b.x<4||b.x>LW-4||b.y<HZ||b.y>bot-4)b.a+=3.14;
    var f=Math.floor(T/120)%2;R(b.x,b.y,1,2,INK);R(b.x-1,b.y-f,1,2,b.col);R(b.x+1,b.y-f,1,2,b.col)});
  if(mode==="pond")gert();
  requestAnimationFrame(loop);
}
function gert(){
  c=gx;gx.clearRect(0,0,22,21);var b=Math.round(Math.sin(T/450)),sp2=Math.floor(T/250)%4;
  R(9,1+b,4,1,"#ffd24a");R(8,2+b,1,1,"#ffd24a");R(13,2+b,1,1,"#ffd24a");R(9,3+b,4,1,"#ffb81c");
  [[2,3],[19,6],[3,14],[18,16]].forEach(function(p,i){if((sp2+i)%4===0){R(p[0],p[1],1,3,"#fff6b0");R(p[0]-1,p[1]+1,3,1,"#fff6b0")}});
  spr(G1,GP,3,5+b,0);c=cx;
}

/* ===== Montgolfiere rouge ===== */
function balloon(){
  var px=4,cols=26,rows=44,RED="#d8342b",RD="#a3241a",YE="#f5d33a",BK="#111111",OR="#f39c2c",OD="#c9761a",cells=[],cc=13;
  function set(x,y,col){cells.push([x,y,col])}
  var env=[[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,9],[10,10],[11,10],[12,10],[13,10],[14,10],[15,10],[16,10],[17,9],[18,9],[19,8],[20,7],[21,6],[22,5],[23,4],[24,3],[25,2]];
  env.forEach(function(e){for(var d=-e[1];d<=e[1];d++)set(cc+d,e[0],e[0]>=20?RD:RED)});
  env.forEach(function(e){set(cc-e[1],e[0],BK);set(cc+e[1],e[0],BK)});set(cc,0,BK);
  [-7,-2,2,7].forEach(function(d){env.forEach(function(e){if(Math.abs(d)<=e[1])set(cc+d,e[0],BK)})});
  [[-5,8],[6,9],[0,12],[-6,17],[5,19],[0,22],[-4,22]].forEach(function(p){var x=cc+p[0],y=p[1];[[0,0],[-1,0],[1,0],[0,-1],[0,1]].forEach(function(o){set(x+o[0],y+o[1],YE)})});
  [[-8,11],[8,12],[-3,6],[3,6],[-7,20],[7,20],[1,15],[-1,15],[-5,13],[4,14]].forEach(function(p){set(cc+p[0],p[1],YE)});
  [-5,-2,2,5].forEach(function(d){for(var y=26;y<=33;y++)set(cc+d,y,BK)});
  for(var y=34;y<=41;y++)for(var x=7;x<=19;x++){var e=y===34||y===41||x===7||x===19;set(x,y,e?BK:(y===35&&(x===8||x===18))?"#ffd27a":(x%3===0?OD:OR))}
  var s='<svg viewBox="0 0 '+cols*px+' '+(rows+2)*px+'" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">';
  cells.forEach(function(q){s+='<rect x="'+q[0]*px+'" y="'+(q[1]+1)*px+'" width="'+px+'" height="'+px+'" fill="'+q[2]+'"/>'});
  $("bal").innerHTML=s+"</svg>";
}

/* ===== Mise en place ===== */
function setup(){
  PX=innerWidth<400?2:innerWidth<600?3:4;
  LW=Math.ceil(innerWidth/PX);LH=Math.ceil(innerHeight/PX);cv.width=LW;cv.height=LH;
  ballW=Math.min(Math.max(140,innerWidth*.24),250)/PX;build();if(mode==="pond")initD();
}
var onOri=function(){setTimeout(function(){if(alive)setup()},150)};
addEventListener("resize",setup);
addEventListener("orientationchange",onOri);
var flying=false;
$("bal").onclick=function(){
  if(flying)return;flying=true;SFX.wh();this.classList.add("fly");
  setTimeout(function(){if(alive)$("fade").classList.add("on")},1000);
  setTimeout(function(){if(!alive)return;mode="pond";$("land").hidden=true;$("gp").hidden=false;setup();say2("Quel est le code ? Seul Joser peut vous donner la reponse, sachez le trouver.");$("fade").classList.remove("on")},1600);
};
cv.addEventListener("pointerdown",function(e){
  if(mode!=="pond")return;var x=e.clientX/PX,y=e.clientY/PX,best=null,bd=99;
  D.forEach(function(d){var m=Math.hypot(d.x-x,d.y-4-y);if(m<bd){bd=m;best=d}});
  if(best&&bd<9&&best.st!=="dive"){best.st=inW(best.x,best.y)?"flap":"hop";best.t=0;quack(best)}
  else{if(inW(x,y)){splash(x,y,4);SFX.splash()}else SFX.click();
    D.filter(function(d){return!d.k&&d.st!=="dive"}).sort(function(a,b){return Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)}).slice(0,3).forEach(function(d){d.tx=x;d.ty=y;d.st="go"})}
});

/* ===== Dieux Gertrude et le code ===== */
var ty=0;
function say2(t){clearInterval(ty);var el=$("gt"),i=0;el.textContent="";el.classList.add("typing");ty=setInterval(function(){el.textContent=t.slice(0,++i);if(i%3===0)SFX.talk();if(i>=t.length){clearInterval(ty);el.classList.remove("typing")}},28)}
function submit(){
  var v=$("gi").value.trim().toLowerCase();SFX.click();
  if(v===CODE){SFX.ok();say2("Coin coin ! Les portes de Gertrude s\u2019ouvrent\u2026");setTimeout(function(){location.href=GOAL_URL},1000)}
  else{SFX.no();var g=$("gd");g.classList.remove("shake");void g.offsetWidth;g.classList.add("shake");say2("Coin ?! Ce n\u2019est pas le bon code. Seul Joser peut vous donner la reponse, sachez le trouver.")}
}
$("gb").onclick=submit;
$("gi").addEventListener("keydown",function(e){if(e.key==="Enter")submit()});

function closeMare(){
  if(!alive)return;alive=false;
  mOn=false;mStop();clearInterval(ty);
  removeEventListener("pointerdown",onWake);removeEventListener("keydown",onWake);removeEventListener("resize",setup);removeEventListener("orientationchange",onOri);
  try{if(actx)actx.close()}catch(e){}
  host.remove();
  document.documentElement.style.overflow=oHtml;document.body.style.overflow=oBody;
  if(onClose)onClose();
}
balloon();setup();requestAnimationFrame(loop);
};
