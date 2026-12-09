/* La Taverne de Dove, integree */
(function(){
var VIDEO_ID="FBig5p0yBNE", VIDEO_START=22, VIDEO_SECONDS=10;
var TAV_IMG={"dove":"iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAMAAABrrFhUAAAAwFBMVEXgi0oAAAAAAAD916oAAACQaEXCsJ7c1/VzVz96YEn7wn////8AAABsQRz9vYFAQEDjklBqPhj+x4t/AAD7un6TXjH19fMBkv5uQyAAAADnoWazbTDCdDITExOVYDK8cC9MKQwAAAAOifxaNRfekVLonmEwePaTdrPZp3aneEmzwPfQgD7MtqT+0ZwAAAB3XEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABEqufDAAAAMHRSTlP/lSz/yP///////wD/////////////////A/////////9N////////////////bf9Mvtf+AAAHmklEQVR42u3di2LTNhQG4ABjbAtykaducsMcCgW2Mej7v90c3yTZknyJ7RzJ/1lb0txAn4+kI9vxDseVQzLGWfF9+aEF795RPa1+4LhdHFYH4FYAxg0N9Wt0AKzJgN4W17NBPRwlAK8a6c4B7bHyZlQAnNm3PTdToLknxgzot5obAHoPiHAQZL0MMDsD77SfsegB2gGBt+3nZpJEBsC6BpyrZre3eKyDYDXNWwWaPl/+V98V8Bjw8wdbyM4g1450ZgZoUdz56YM/aAL856p1eLcM4iaA2v5ad/BVTowogLPSU63h3VGgai7v3ON+pyABtI6uBNrpr8qGOivMdUEEAJw5FoGWiaAGsCyc1F31K6gC8G6T7S1p6l7VaB2AD62bKANwc+XXweD6BNC2WxvxVD64lowBALTN0bKWdac7fXNqI762KOK28nGNQmnZadDYpGq8Y+ZMx7i28uukjL3xRg6QBmCWWZxrcyG3zvu9nHcWFPUjRCtB3pnxtMZ129u91e0e3LnbiFMD4LIMzqTq/ixNUm8kSVI8JUnKP6uo764ecA6C9TBBCsCWq02rVOOSKSEcfaJNHIIAZv02rb398A+D5DKgt9q9HsDca86MfYaMXhfgA11gDkBnGjH/GnpdoJMC1wPYJkVVX5LLgMW7gLEmNLZ+OQiENgtcmQGrHjtcAMDyr03TFQBYSABzWp0aAMaasNvHqAH0ZwFr+ScGAKpi8PLF7UEH4NPAuuXzO1sM1X+uF4kqEkYSgC0AIDwA9WNxAwxkQC1ACoDPAHhyNfzSuCILvABJvABV63cKULSq3P6izIOQuwCfBVCP7vW3D0BE2wXq5rszQNDsAswv8DB+DChbXynYXnTQqqeAACbNAv5pkCiAOpQhHi7d9/Lj4eGhqdneLRdCWyuI5v0pADSrFKGHt6abF72C8RJkMqBYByVVGSPqGb2KpzUyQAtCAExVM1rsAaAZjzrJuThAEgRAslMAzh0A76IHUHWAdT/PDgDaDzrsGaA8frNpFxCUxoB6R+UIgIPllqVSNl5wcAAIGgBaWPfv/qHiYxtf0vYcAKvAV/XUN+r1qbFmopIBAwCJBvBnG19+Sz3T5OHpq3rqv+r1/To4XICBOsEPkIQEIACwZ4AUXWDFDBC77wIE64AUs4CvEHqzyy6Q2CvBpD1NdKAS7AII0l1g/PmfA8uep9RyrkgSRBcQiwB0dwCLcABGxlAGjH+nEAHE8F6CuAFGjAH+VwttWUy+Drh6DHAcQ62Pk0eaAaO6QHkcKtouIEaNJRQOjq4DIMTIHBCxToPCP4sQnQXE2Pan3943oTX7WxWH4itpj6/b4582wgQQp3MRp1Pxhwbw/tyonPtHmU1A2RyNkoGOAadL47sAZwPAGywCgPOpD3CeDMACBTifyh5QCLgAhHcJJIMHqJrfy4CzngGecTD4DDjVcT55ADwpsBMAdyFA8xoiExZD55OlC7S1gQIQ1upHpDQzYMLno6xjgA9A6GUBWYDUzIHU/Vnxc9sH/ADmwifVugDJT401V0lQ1zfgxsfm1LAu2s+Gpc4PzPXWvlxdWqWdBvmnIji/nK0obw5gO1dapv092XPC/JTEOlfVWhxALvHRWY3A33xJMwNYOm2zp6PqX6IZsMqHp0MCYAAAwFiA6dOBCBRApkvNAYl/FuBhAaS+Ix7R1AFlfDcuGqVfH2ByhAmghbZB83sVef19nxdR35ZVaSO1Mkf7Jag6wAQQdX++Hwg2J6hnANcA8qkAQWQAG5sBiQMgjzsDhgHudwSQawR5vh+AxAZg6QNz2s+DmgZzRZAv1AXcAFmWkQBIOwB5M/v3e8PoVsvhLpBlVAC0uj43om19+zubI+Bo/9gEWB/gbxUnX+T56/EAr5+fn38tvn95fr6uA2wAIMuC5vLFh3aALjr0Z1QGQbMo9IbcbO4jCsAAsHMACYDIAYR376jYEYDzBIg9dwGxAwDRP+thRAZIy/+jJUwAxodi5Y19awAp2fSQ8QDIWc+ICGBeAAAAOwdgAEAX2DWADAZA1scyq91/w+2S7ZNtUT/j8pM8gDUGrj4vX1nPhXho47hdrAQg/QXe9+gBQsmALLsNAJEMuBw+26ALMLJd4HYAKZEusPcMIAvwOQIAGcIguOIsIK+aBTbLgELADvBojSnToH/v58Ag+PnVrQHWvnqPngHH28ZtAFIAAAAAAAAAAAAAgIUBxp4eOhPg7WLxuxZvF4wZ2woAAAAAAAAAAAAAAAAAcMTbNQIAAAAAAAAAAAAAAAAAoA8wPtYB+OnF48uxV0N4jBLgx+j2xwkwIQFiBRjd/kgBXgJg9AG/6wFmHFxcHSDbDGD0xZc2BfixEUBWXnspO+4WYMLFpzYH2OoEiQ0BJsSGABvOAhPiEQAA2DvAEQAAAAAAAAAA+gDrWAAAAADYO0AGgF0D/AAAALJdA7wIB+BOxV+rhPYXUAeYFxPeCgAAAAAAAAAAAAAAALcHuFsuogdY8E0BAAAAAAAAAAAAAAAAAPIA66gCAAAAAAAAAAAAAOwW4C5ygA3fHwAAAAAAAAAAAAAAAAA4rvNPXef9CS2GAAAAAAAAAAAAAABCBfgfyl2CvKnoOysAAAAASUVORK5CYII=", "kap":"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", "drac":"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"};window.__YY_IMG_DOVE="data:image/png;base64,"+TAV_IMG.dove;
var PZ_LEVELS=[{"r":["########","#.d#####","W...b..#","#.##S..O","########"],"par":8},{"r":["########","#.######","W.###..#","#.bSb..O","#d.##..#","########"],"par":13},{"r":["#########","#####..##","#.bd#b.##","W....Sl.O","#########"],"par":28},{"r":["#########","#.d######","W.bb.S###","#..b..l.O","#..###.##","#########"],"par":25},{"r":["##########","######db.#","####.....#","####..bb.O","#..ll.S###","W.########","##########"],"par":46},{"r":["##########","######d###","######b###","#.b.##S###","#.bbd#.###","W...l..l.O","##########"],"par":32},{"r":["###########","#...#######","#..b.d#####","W......b###","####bSll..O","####db..###","###########"],"par":35},{"r":["###########","#.#d.Sb####","W......ll.O","#.b.b..####","#.b########","#.d########","###########"],"par":43}];
var PZ=(function(){
"use strict";
var TS=16,DIRS=[[1,0],[-1,0],[0,1],[0,-1]],SAVE="yyPipes",CHAL="#e8b830";
function mb(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function parse(rows){var H=rows.length,W=rows[0].length,g={W:W,H:H,wall:[],S:0,Wt:0,O:0,plugs:[],drains:{},leaks:[]},x,y,c,i;
 for(y=0;y<H;y++)for(x=0;x<W;x++){c=rows[y].charAt(x);i=y*W+x;g.wall[i]=c==="#";if(c==="S")g.S=i;if(c==="W")g.Wt=i;if(c==="O")g.O=i;if(c==="b")g.plugs.push(i);if(c==="d")g.drains[i]=1;if(c==="l")g.leaks.push(i)}
 return g}
/* eau : part de l'arrivee, traverse les cases libres, s'arrete aux bouchons ; une fuite ouverte absorbe l'eau */
function flow(g,plugs,leaks){var dist={},q=[g.Wt],qi=0,P={},L={},c,x,y,k,n,nx,ny;plugs.forEach(function(p){P[p]=1});leaks.forEach(function(p){L[p]=1});dist[g.Wt]=0;
 while(qi<q.length){c=q[qi++];if(L[c])continue;x=c%g.W;y=(c/g.W)|0;
  for(k=0;k<4;k++){nx=x+DIRS[k][0];ny=y+DIRS[k][1];if(nx<0||ny<0||nx>=g.W||ny>=g.H)continue;n=ny*g.W+nx;if(g.wall[n]||dist[n]!==undefined||P[n])continue;dist[n]=dist[c]+1;q.push(n)}}
 return dist}
/* un pas de l'armee : renvoie null si impossible, sinon le nouvel etat + ce qui s'est passe */
function step(g,st,d){var x=st.p%g.W,y=(st.p/g.W)|0,nx=x+DIRS[d][0],ny=y+DIRS[d][1],n,k,m,mx,my,plugs,leaks,ev="move",li;
 if(nx<0||ny<0||nx>=g.W||ny>=g.H)return null;n=ny*g.W+nx;if(g.wall[n])return null;
 k=st.plugs.indexOf(n);if(k<0)return{p:n,plugs:st.plugs,leaks:st.leaks,ev:"move",from:-1,to:-1};
 mx=nx+DIRS[d][0];my=ny+DIRS[d][1];if(mx<0||my<0||mx>=g.W||my>=g.H)return null;m=my*g.W+mx;
 if(g.wall[m]||st.plugs.indexOf(m)>=0||m===g.Wt||m===g.O)return null;
 plugs=st.plugs.slice();leaks=st.leaks;plugs.splice(k,1);li=leaks.indexOf(m);
 if(li>=0){leaks=leaks.slice();leaks.splice(li,1);ev="seal"}else if(g.drains[m]){ev="drain"}else{plugs.push(m);ev="push"}
 return{p:n,plugs:plugs,leaks:leaks,ev:ev,from:n,to:m}}
return{TS:TS,DIRS:DIRS,SAVE:SAVE,mb:mb,parse:parse,flow:flow,step:step}})();

function main(){
if(document.getElementById("taverne-host"))return;
var de=document.documentElement,bd=document.body;
var host=document.createElement("div");host.id="taverne-host";bd.appendChild(host);
var root=host.attachShadow?host.attachShadow({mode:"open"}):host;
root.appendChild(document.getElementById("taverneTpl").content.cloneNode(true));
var oHtml=de.style.overflow,oBody=bd?bd.style.overflow:"";
de.style.overflow="hidden";bd.style.overflow="hidden";
var $=function(i){return root.getElementById?root.getElementById(i):root.querySelector("#"+i)},rnd=function(a,b){return a+Math.random()*(b-a)};
var IMG=TAV_IMG,INK="#2b1d14",tav=$("tav"),alive=true;
var VW=function(){return tav.clientWidth||innerWidth},VH=function(){return tav.clientHeight||innerHeight};
function ld(id){var im=new Image();im.addEventListener("load",function(){var c=$(id);c.width=im.width;c.height=im.height;c.getContext("2d").drawImage(im,0,0)});im.src="da"+"ta:image/p"+"ng;ba"+"se64,"+IMG[id]}
ld("dove");ld("kap");
$("tvl").href="https://you"+"tu.be/"+VIDEO_ID+"?t="+VIDEO_START;
var hasD=Math.random()<.5;if(hasD){ld("drac");$("drac").hidden=false}if(window.__YYASM)window.__YYASM.decorateTavern(root,tav);
var A=null;
function ac(){if(!A){try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(A&&A.state==="suspended")A.resume()}
function beep(f,ms,v,type,to){if(!A||A.state!=="running")return;var t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.type=type||"square";o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+ms/1000);g.gain.setValueAtTime(v||.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+ms/1000);o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+ms/1000+.02)}
function buzz(){beep(190,130,.04,"sawtooth",260);setTimeout(function(){beep(240,110,.04,"sawtooth",170)},120)}
function sv(g,p,s){var r="";g.forEach(function(row,j){for(var i=0;i<row.length;i++){var c=row.charAt(i);if(c!==".")r+='<rect x="'+i+'" y="'+j+'" width="1" height="1" fill="'+p[c]+'"/>'}});return'<svg viewBox="0 0 '+g[0].length+' '+g.length+'" width="'+g[0].length*s+'" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">'+r+"</svg>"}
var TK=[".wwww...","owwwwo..","oaaaaooo","oaaaao.o","oaaaao.o","oaaaaooo","oaaaao..","oooooo.."],TP={o:INK,w:"#fff",a:"#e0a21c"};
var BW=["..oooooooo..",".oggggggggo.","oggkggggkggo",".oyyyyyyyyo.","..oyyyyyyo..","...oooooo..."],BP={o:INK,g:"#9fbf3f",k:INK,y:"#d9b16b"};
var PL=["..oooooooooooo..",".obbbbbbbbbbbbo.",".onnnnnnnnnnnno.","..oooooooooooo..",".wwwwwwwwwwwwww.","..oooooooooooo.."],PP={o:INK,b:"#e0b070",n:"#5a3320",w:"#f4efe3"};
function it(l,g,p,s,id){return'<span class="it"'+(id?' id="'+id+'"':"")+' style="left:'+l+'%">'+sv(g,p,s)+"</span>"}
$("bar").innerHTML=it(8,TK,TP,5)+it(18,TK,TP,5)+it(33,BW,BP,6)+it(48,BW,BP,6)+it(66,PL,PP,7,"plate")+it(92,TK,TP,5);
var bgc=$("bgc"),fl=$("fl"),bx=bgc.getContext("2d"),fx=fl.getContext("2d"),PX=4,LW,LH,FY,potX,potY,T=0,c=bx;
function R(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function C(x,y,r,col){for(var j=-r;j<=r;j++){var w=Math.round(Math.sqrt(r*r-j*j+r*.4));R(x-w,y+j,w*2+1,1,col)}}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function paint(){
c=bx;var r=rng(9),x,y,i;FY=Math.floor(LH*.8);
for(x=0;x<LW;x+=9){R(x,0,9,FY,(x/9)%2?"#5b3a22":"#65412a");R(x,0,1,FY,"#3a2414");R(x+5,0,1,FY,"#54351f")}
for(i=0;i<40;i++)R(r()*LW,r()*FY,2,2,"#3a2414");
R(0,0,LW,6,"#3a2414");R(0,6,LW,1,"#8a5a31");R(0,FY-4,LW,4,"#3a2414");
for(y=FY,i=0;y<LH;y+=7,i++){R(0,y,LW,7,i%2?"#8a5a31":"#7c5029");R(0,y,LW,1,"#4a2e18");for(x=(i%2)*20+r()*10;x<LW;x+=40)R(x,y,1,7,"#4a2e18")}
var cols=["#3f9a5a","#4a7fd0","#e0a21c","#c0392b","#9b59b6"];
var P=LH>LW;(P?[.26,.39]:[.3,.44]).forEach(function(f){var sy=Math.round(LH*f),x0=P?LW*.03:LW*.2,w=P?LW*.94:LW*.6;R(x0,sy,w,3,"#3a2414");R(x0,sy,w,1,"#8a5a31");
for(var bxp=x0+3;bxp<x0+w-4;bxp+=7+r()*6){var col=cols[Math.floor(r()*5)];R(bxp+1,sy-9,2,3,col);R(bxp,sy-6,4,6,col);R(bxp,sy-6,1,5,"rgba(255,255,255,.4)")}});
var wx=LW*.9,wy=LH*.26;if(!P){C(wx,wy,10,INK);C(wx,wy,8,"#14284a");for(i=0;i<5;i++)R(wx-6+r()*12,wy-6+r()*12,1,1,"#fff");C(wx+3,wy-2,3,"#fff1a0");R(wx,wy-9,1,18,INK);R(wx-9,wy,18,1,INK)}
(P?[.12,.88]:[.32,.68]).forEach(function(f){var lx=Math.round(LW*f),ly=Math.round(LH*.16);R(lx,0,1,ly-4,INK);R(lx-3,ly-4,7,2,INK);R(lx-3,ly-2,7,8,INK);R(lx-2,ly-1,5,6,"#ffcf5a");R(lx-1,ly,3,4,"#fff3b0");R(lx-3,ly+6,7,2,INK)});
var bxx=LW*.93,byy=FY+12;R(bxx-9,byy-22,18,22,INK);for(i=0;i<5;i++)R(bxx-7+i*3.4,byy-21,3,20,i%2?"#8a5a31":"#a06a38");R(bxx-9,byy-16,18,2,"#3a2a1a");R(bxx-9,byy-6,18,2,"#3a2a1a");
potX=LW*.79;potY=LH*.5;R(potX-7,potY+12,14,LH*.64-potY-12,"#3a2a1a");R(potX-11,potY,22,13,INK);R(potX-10,potY+1,20,11,"#3c3c46");R(potX-10,potY+1,20,3,"#9fbf3f");R(potX-13,potY+3,3,4,INK);R(potX+10,potY+3,3,4,INK);
}
var lastW=0,lastH=0;
function size(){var w=VW(),h=VH();if(w===lastW&&h===lastH)return;lastW=w;lastH=h;
PX=w<600?3:4;LW=Math.ceil(w/PX);LH=Math.ceil(h/PX);bgc.width=fl.width=LW;bgc.height=fl.height=LH;paint();
F.forEach(function(f){f.x=Math.min(f.x,LW-3);f.y=Math.min(f.y,LH*.85)});AR.forEach(function(a){a.i=0})}
var F=[],AR=[],i,ro=null;
size();
addEventListener("resize",size);addEventListener("orientationchange",size);
if(window.ResizeObserver){ro=new ResizeObserver(size);ro.observe(tav)}
for(i=0;i<14;i++)F.push({x:rnd(10,LW-10),y:rnd(LH*.1,LH*.85),a:rnd(0,6.28),s:rnd(.4,.9),d:0});
function crawlers(el,n,k){var o=[];for(var j=0;j<n;j++)o.push({el:el,x:0,y:0,a:rnd(0,6.28),k:k,i:0});return o}
AR=AR.concat(crawlers("plate",7,1));if(hasD)AR=AR.concat(crawlers("drac",8,.55));
function rectL(id){var r=$(id).getBoundingClientRect(),o=tav.getBoundingClientRect();return{x:(r.left-o.left)/PX,y:(r.top-o.top)/PX,w:r.width/PX,h:r.height/PX}}
function loop(ts){
if(!alive)return;
T=ts;c=fx;fx.clearRect(0,0,LW,LH);
for(var s=0;s<5;s++){var t=((T/900)+s*.2)%1;fx.globalAlpha=(1-t)*.8;R(potX-4+s*2+Math.sin(T/300+s)*2,potY-2-t*16,2,2,"#fff")}fx.globalAlpha=1;
F.forEach(function(f){if(f.d>T)return;f.a+=rnd(-.6,.6);f.x+=Math.cos(f.a)*f.s*(Math.random()<.2?2.2:1);f.y+=Math.sin(f.a)*f.s*(Math.random()<.2?2.2:1);
if(f.x<2||f.x>LW-2||f.y<LH*.08||f.y>LH*.88)f.a+=3.14;
var w=Math.floor(T/60)%2;R(f.x,f.y,2,1,INK);R(f.x,f.y-1,1,1,w?"#dfe9ee":"rgba(223,233,238,.5)");R(f.x+1,f.y+1,1,1,w?"rgba(223,233,238,.5)":"#dfe9ee")});
var rc={};AR.forEach(function(a){var r=rc[a.el]||(rc[a.el]=rectL(a.el)),px=r.w*(1-a.k)/2,py=r.h*(1-a.k)/2;
if(!a.i){a.x=r.x+px+rnd(0,r.w*a.k);a.y=r.y+py+rnd(0,r.h*a.k);a.i=1}
a.a+=rnd(-.5,.5);a.x+=Math.cos(a.a)*.13;a.y+=Math.sin(a.a)*.13;
if(a.x<r.x+px||a.x>r.x+r.w-px||a.y<r.y+py+(a.el==="plate"?0:r.h*.15)||a.y>r.y+r.h-py-(a.el==="plate"?0:r.h*.25)){a.a+=3.14;a.x=Math.min(Math.max(a.x,r.x+px),r.x+r.w-px);a.y=Math.min(Math.max(a.y,r.y+py),r.y+r.h-py)}
R(a.x,a.y,2,2,"#2b1508");R(a.x,a.y,1,1,"#8a5a31")});
requestAnimationFrame(loop)}
requestAnimationFrame(loop);
function say(id,name,txt,ms){var b=document.createElement("div"),r=$(id).getBoundingClientRect(),o=tav.getBoundingClientRect(),w=VW(),h=Math.min(150,w*.43);
b.className="say";b.innerHTML='<div class="sn"></div><div></div>';b.firstChild.textContent=name;b.lastChild.textContent=txt;
b.style.left=Math.min(Math.max(r.left-o.left+r.width/2,h),w-h)+"px";b.style.top=Math.max(r.top-o.top+r.height*.12,Math.min(130,VH()*.3))+"px";tav.appendChild(b);beep(520,60,.04);setTimeout(function(){b.remove()},ms||4500)}
var busy=false;
function talk(){if(busy)return;busy=true;say("kap","KaplouTch","CAfffffffE, je suis un cafe",3800);
if(hasD)setTimeout(function(){say("drac","Dracula","J'adore me faire nettoyer par les Aracnus Nutellanus ... je pourrais mieux utiliser le nouvel article de Dave",6000)},1500);
setTimeout(function(){busy=false},hasD?7600:4200)}
tav.addEventListener("pointerdown",function(e){if(!$("gate").hidden)return;var o=tav.getBoundingClientRect(),x=(e.clientX-o.left)/PX,y=(e.clientY-o.top)/PX,best=null,bd=e.pointerType==="touch"?14:9;
F.forEach(function(f){if(f.d>T)return;var m=Math.hypot(f.x-x,f.y-y);if(m<bd){bd=m;best=f}});
if(best){best.d=T+1800;best.x=rnd(10,LW-10);best.y=rnd(LH*.1,LH*.8);buzz();talk()}});
$("dove").onclick=function(){say("dove","Dove","Une soupe de mouches ? Ou une mouche de soupe ? Ou une soupe de mouches de soupes ?",4500)};
$("kap").onclick=function(){say("kap","KaplouTch","CAfffffffE, je suis un cafe",3000)};
if(hasD)$("drac").onclick=talk;
var tvT=0;
function stopTV(){clearTimeout(tvT);$("tvf").innerHTML="";$("tv").hidden=true}
function startTV(){var f=document.createElement("ifr"+"ame");f.src="https://www.you"+"tube.com/embed/"+VIDEO_ID+"?start="+VIDEO_START+"&end="+(VIDEO_START+VIDEO_SECONDS)+"&auto"+"play=1&playsinline=1&rel=0&modestbranding=1";f.allow="auto"+"play; encrypted-media; picture-in-picture";f.title="Video de la taverne";f.referrerPolicy="strict-origin-when-cross-origin";f.setAttribute("referrerpolicy","strict-origin-when-cross-origin");
f.addEventListener("load",function(){clearTimeout(tvT);tvT=setTimeout(stopTV,VIDEO_SECONDS*1000)});$("tvf").innerHTML="";$("tvf").appendChild(f);$("tv").hidden=false;tvT=setTimeout(stopTV,VIDEO_SECONDS*1000+6000)}
$("tvx").onclick=stopTV;
$("go").onclick=function(){ac();beep(110,300,.05,"sawtooth",70);$("gate").classList.add("open");setTimeout(function(){$("gate").hidden=true},480);startTV()};
/* ================= TUYAUX DE DOVE : le jeu ================= */
var pzClean=function(){};
(function pzSetup(){
var TS=PZ.TS,DIRS=PZ.DIRS,LV=PZ_LEVELS,INKC="#14202a",CHAL="#e8b830",cc=null;
var cv=$("pzc"),cx=cv.getContext("2d"),bgc=document.createElement("canvas"),bgx=bgc.getContext("2d");
var g,st,plugObj,hist,moves,won,queue,lockUntil,lv=0,scale=3,spid=[],parts=[],wl={},flowD={},flowT=0,reachO=false,sealed={},leakSide={},openG=false,raf=0,lastTs=0,now=0,wonAt=0,shake=0,evTimer=0,outFill=0,spin=0;
var save={unlocked:0,stars:{},seen:0};
try{var rw=window.localStorage.getItem(PZ.SAVE);if(rw){var o=JSON.parse(rw);save.unlocked=o.unlocked|0;save.stars=o.stars||{};save.seen=o.seen|0}}catch(e){}
function doSave(){try{window.localStorage.setItem(PZ.SAVE,JSON.stringify(save))}catch(e){}}
function Q(x,y,w,h,col){cc.fillStyle=col;cc.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function disc(x,y,r,col){for(var j=-r;j<=r;j++){var w=Math.round(Math.sqrt(r*r-j*j+r*.35));Q(x-w,y+j,w*2+1,1,col)}}
function r2(a){return function(){return PZ.mb(a)()}}
function isW(x,y){return x<0||y<0||x>=g.W||y>=g.H||g.wall[y*g.W+x]}

/* ---------- decor fixe : murs de briques, tuyau de cuivre, rivets, joints, patine ---------- */
function brick(X,Y,x,y){var r=PZ.mb(x*131+y*977+5),i,j;Q(X,Y,16,16,"#1e1410");
 for(j=0;j<4;j++){var off=(j%2)*4,bw;for(i=-1;i<3;i++){var bx=X+i*8+off,by=Y+j*4,sh=r();var col=sh<.3?"#3a2820":sh<.7?"#33231b":"#2c1e17";
  var x0=Math.max(bx,X),x1=Math.min(bx+7,X+15);if(x1>=x0){Q(x0,by,x1-x0+1,3,col);if(x0===bx)Q(x0,by,x1-x0+1,1,"#4a3428")}}}
 if(r()<.35){var mx=X+Math.floor(r()*13),my=Y+Math.floor(r()*13);Q(mx,my,3,1,"#3f5a2a");Q(mx+1,my+1,2,1,"#2f4a20");Q(mx,my-1,1,1,"#5a7a38")}
 if(r()<.25){Q(X+Math.floor(r()*13),Y+Math.floor(r()*13),2,2,"#52463c")}
 if(r()<.12){var wx=X+Math.floor(r()*12),wy=Y+Math.floor(r()*12);Q(wx,wy,1,3,"#2a1c18");Q(wx+1,wy+2,2,1,"#2a1c18")}}
function rimH(X,Y,top,r){ /* bord de cuivre horizontal (haut ou bas) */
 var c=top?["#14202a","#7a3f1c","#b46a32","#e09a58","#16222a"]:["#14202a","#6a3418","#9a5a2a","#b46a32","#16222a"],j,i;
 for(j=0;j<5;j++){var yy=top?Y+j:Y+15-j;Q(X,yy,16,1,c[j])}
 for(i=0;i<16;i++){if(r()<.1){Q(X+i,top?Y+2:Y+13,1,1,r()<.5?"#4a9a7a":"#3a7a5f")}}
 Q(X+4,top?Y+2:Y+13,1,1,"#f2c78a");Q(X+11,top?Y+2:Y+13,1,1,"#f2c78a");Q(X+4,top?Y+3:Y+14,1,1,"#5a2a10");Q(X+11,top?Y+3:Y+14,1,1,"#5a2a10")}
function rimV(X,Y,left,r){var c=left?["#14202a","#7a3f1c","#b46a32","#e09a58","#16222a"]:["#14202a","#6a3418","#9a5a2a","#b46a32","#16222a"],j,i;
 for(j=0;j<5;j++){var xx=left?X+j:X+15-j;Q(xx,Y,1,16,c[j])}
 for(i=0;i<16;i++){if(r()<.1){Q(left?X+2:X+13,Y+i,1,1,r()<.5?"#4a9a7a":"#3a7a5f")}}
 Q(left?X+2:X+13,Y+4,1,1,"#f2c78a");Q(left?X+2:X+13,Y+11,1,1,"#f2c78a")}
function floorTile(X,Y,x,y){var r=PZ.mb(x*71+y*313+9),i,j,N=isW(x,y-1),S=isW(x,y+1),Wl=isW(x-1,y),E=isW(x+1,y);
 for(j=0;j<16;j++)Q(X,Y+j,16,1,j<3?"#26394a":j<8?"#223341":j<13?"#1e2d3a":"#1a2832");
 for(i=0;i<22;i++){Q(X+Math.floor(r()*16),Y+Math.floor(r()*16),1,1,r()<.5?"#162129":"#2e4658")}
 if(r()<.5){var sx=X+3+Math.floor(r()*9),sy=Y+4+Math.floor(r()*4);Q(sx,sy,1,5,"#7a3f1c");Q(sx+1,sy+2,1,3,"#5a2a10")} /* trace de rouille */
 if(r()<.3){Q(X+5+Math.floor(r()*6),Y+9+Math.floor(r()*4),3,1,"#3a6a5a");Q(X+6,Y+10,1,1,"#4a9a7a")}
 /* joints de segment (brides) */
 if(!Wl&&x%2===0){Q(X,Y+4,1,8,"#0e161c");Q(X+1,Y+4,1,8,"#4a6678");Q(X+2,Y+4,1,8,"#2a3e4c");Q(X,Y+5,2,1,"#c47a42");Q(X,Y+10,2,1,"#c47a42")}
 if(!N&&y%2===0){Q(X+4,Y,8,1,"#0e161c");Q(X+4,Y+1,8,1,"#4a6678");Q(X+4,Y+2,8,1,"#2a3e4c");Q(X+5,Y,1,2,"#c47a42");Q(X+10,Y,1,2,"#c47a42")}
 if(N)rimH(X,Y,true,r);if(S)rimH(X,Y,false,r);if(Wl)rimV(X,Y,true,r);if(E)rimV(X,Y,false,r);
 /* coins interieurs */
 if(!N&&!Wl&&isW(x-1,y-1)){Q(X,Y,3,3,"#14202a");Q(X+1,Y+1,2,2,"#b46a32");Q(X+1,Y+1,1,1,"#e09a58")}
 if(!N&&!E&&isW(x+1,y-1)){Q(X+13,Y,3,3,"#14202a");Q(X+13,Y+1,2,2,"#b46a32");Q(X+14,Y+1,1,1,"#e09a58")}
 if(!S&&!Wl&&isW(x-1,y+1)){Q(X,Y+13,3,3,"#14202a");Q(X+1,Y+13,2,2,"#9a5a2a")}
 if(!S&&!E&&isW(x+1,y+1)){Q(X+13,Y+13,3,3,"#14202a");Q(X+13,Y+13,2,2,"#9a5a2a")}}
function buildBg(){bgc.width=g.W*TS;bgc.height=g.H*TS;cc=bgx;var x,y;
 for(y=0;y<g.H;y++)for(x=0;x<g.W;x++){if(g.wall[y*g.W+x])brick(x*TS,y*TS,x,y);else floorTile(x*TS,y*TS,x,y)}
 /* toiles d'araignee dans les coins des murs (les Aracnus sont de la maison) */
 for(y=0;y<g.H;y++)for(x=0;x<g.W;x++){if(!g.wall[y*g.W+x])continue;var r=PZ.mb(x*7+y*19);
  if(r()<.18){var cxp=x*TS+(r()<.5?0:15);Q(cxp,y*TS,1,1,"#9aa8b0");Q(cxp+(cxp>x*TS?-1:1),y*TS+1,1,1,"#7a8890")}}
 /* cotes des fuites */
 leakSide={};g.leaks.forEach(function(i){var lx=i%g.W,ly=(i/g.W)|0;leakSide[i]=isW(lx,ly-1)?0:isW(lx+1,ly)?1:isW(lx,ly+1)?2:isW(lx-1,ly)?3:0})}

/* ---------- sprites animes ---------- */
function plugSprite(ctx,X,Y,type,t){var s=cc;cc=ctx;var cx0=X+8,cy0=Y+9,r=PZ.mb(type*91+3),i,wob=Math.round(Math.sin(t/420+type)*0.6);
 Q(X+2,Y+13,12,2,"rgba(0,0,0,.38)");
 if(type===0){ /* boule de gunk vert */
  disc(cx0,cy0+wob,6,INKC);disc(cx0,cy0+wob,5,"#4a5a26");disc(cx0-1,cy0-1+wob,4,"#66782f");disc(cx0-2,cy0-2+wob,2,"#9bb04a");Q(cx0-3,cy0-3+wob,1,1,"#d6e68a");
  for(i=0;i<6;i++)Q(cx0-4+Math.floor(r()*8),cy0-3+Math.floor(r()*8)+wob,1,1,"#2e3a18");
  Q(cx0+2,cy0-2+wob,2,2,"#e8f0b0");Q(cx0+3,cy0-2+wob,1,1,"#fff")}
 else if(type===1){ /* savon rose */
  Q(X+1,Y+4+wob,14,10,INKC);Q(X+2,Y+3+wob,12,10,INKC);Q(X+2,Y+4+wob,12,9,"#d8749a");Q(X+3,Y+4+wob,10,2,"#ffc4dc");Q(X+3,Y+11+wob,10,2,"#b45a7e");Q(X+3,Y+6+wob,2,4,"#f09ab8");
  Q(X+7,Y+7+wob,4,3,"#fff0f6");Q(X+8,Y+8+wob,2,1,"#d8749a");Q(X+12,Y+2+wob,2,2,"#cfeaff");Q(X+12,Y+2+wob,1,1,"#fff");Q(X+1,Y+1+wob+((t/300|0)%2),2,2,"#cfeaff")}
 else if(type===2){ /* pelote de cheveux */
  disc(cx0,cy0+wob,6,"#1a120e");disc(cx0,cy0+wob,5,"#3a2a22");
  for(i=0;i<16;i++){var a=r()*6.28,l=2+r()*4;Q(cx0+Math.cos(a)*l,cy0+Math.sin(a)*l+wob,1,1,i%3?"#1a120e":"#7a5a44")}
  for(i=0;i<5;i++){Q(cx0-7+Math.floor(r()*14),cy0+wob-6+Math.floor(r()*12),2,1,"#1a120e")}
  Q(cx0-2,cy0-3+wob,2,1,"#8a6a54");Q(cx0+1,cy0+1+wob,1,1,"#e8c8a8")}
 else { /* bloc de graisse */
  disc(cx0,cy0+wob,6,INKC);disc(cx0,cy0+wob,5,"#d8cf98");disc(cx0-1,cy0-1+wob,3,"#f0e8b8");Q(cx0+1,cy0+3+wob,4,2,"#b8ae78");
  Q(cx0-4,cy0+5+wob,1,2+((t/500|0)%2),"#d8cf98");Q(cx0+3,cy0+5+wob,1,2,"#d8cf98");Q(cx0-3,cy0-3+wob,2,1,"#fffbe0");
  for(i=0;i<4;i++)Q(cx0-4+Math.floor(r()*8),cy0-2+Math.floor(r()*7)+wob,1,1,"#a89e68")}
 cc=s}
function drainSprite(X,Y,t){Q(X+1,Y+1,14,14,INKC);Q(X+2,Y+2,12,12,"#0a0f14");Q(X+2,Y+2,12,1,"#243442");
 for(var i=0;i<4;i++){Q(X+3+i*3,Y+2,2,12,"#6a4a2a");Q(X+3+i*3,Y+2,1,12,"#b07b44");Q(X+4+i*3,Y+3,1,10,"#4a3018")}
 Q(X+2,Y+7,12,2,"#4a3018");Q(X+2,Y+7,12,1,"#8a5a31");
 var k=Math.floor(t/140)%4;Q(X+4+k*2,Y+12,1,1,"#3fa7e0");Q(X+10-k*2,Y+13,1,1,"#2a86bd");
 Q(X+1,Y+1,2,2,"#c47a42");Q(X+13,Y+1,2,2,"#c47a42");Q(X+1,Y+13,2,2,"#9a5a2a");Q(X+13,Y+13,2,2,"#9a5a2a")}
function patchSprite(X,Y,side){var px=X+4,py=Y+(side===0?1:side===2?9:4),pw=8,ph=6;
 if(side===1){px=X+9;py=Y+5;pw=6;ph=8}if(side===3){px=X+1;py=Y+5;pw=6;ph=8}
 Q(px-1,py-1,pw+2,ph+2,INKC);Q(px,py,pw,ph,"#8a96a0");Q(px,py,pw,1,"#c4ccd2");Q(px,py+ph-1,pw,1,"#5a6670");Q(px+1,py+1,1,1,"#e8edf0");Q(px+pw-2,py+1,1,1,"#e8edf0");Q(px+1,py+ph-2,1,1,"#e8edf0");Q(px+pw-2,py+ph-2,1,1,"#e8edf0");
 Q(px+2,py+2,pw-4,ph-4,"#6a7680");Q(px+2,py+ph-3,pw-4,1,"#c47a42")}
function leakSprite(X,Y,i,side,spraying,t){
 var nx=side===0?0:side===1?-1:side===2?0:1, ny=side===0?1:side===1?0:side===2?-1:0, tx=ny?1:0, ty=nx?1:0;
 var hx=side===1?X+14:side===3?X+1:X+8, hy=side===0?Y+1:side===2?Y+14:Y+8, k;
 /* gros trou eclate dans la paroi, anneau de rouille et fissures */
 for(k=-4;k<=4;k++){Q(hx+tx*k,hy+ty*k,1,1,Math.abs(k)>2?"#7a3f1c":INKC)}
 for(k=-3;k<=3;k++){Q(hx+tx*k+nx,hy+ty*k+ny,1,1,Math.abs(k)>1?"#c47a42":"#05090c");Q(hx+tx*k+nx*2,hy+ty*k+ny*2,1,1,Math.abs(k)>1?"#3a2814":"#7a3f1c")}
 for(k=-1;k<=1;k++){Q(hx+tx*k+nx,hy+ty*k+ny,1,1,"#05090c")}
 Q(hx+tx*5+nx,hy+ty*5+ny,1,1,INKC);Q(hx-tx*5+nx*2,hy-ty*5+ny*2,1,1,INKC);Q(hx+tx*6+nx*2,hy+ty*6+ny*2,1,1,INKC);
 if(spraying){
  for(k=0;k<9;k++){var ph=((t/110)+k*.9)%5,sp=(k-4)*.32,sx=hx+nx*(ph*2.2)+tx*sp*ph*1.6,sy=hy+ny*(ph*2.2)+ty*sp*ph*1.6+ph*ph*.28;Q(sx,sy,k%3===0?2:1,1,k%2?"#cfeaff":"#6fc4f0")}
  var pw=3+Math.floor((t/180)%3);Q(X+8-pw,Y+12,pw*2,3,"#2a86bd");Q(X+8-pw+1,Y+12,pw*2-2,1,"#8fd6ff");Q(X+8-pw,Y+14,pw*2,1,"#6fc4f0")}
 else{Q(hx+nx*2+tx*((t/700|0)%3-1),hy+ny*2+((t/140)|0)%4*(ny||1)*(side===2?-1:1)*0,1,1,"#6fc4f0");
  if(((t/900)|0)%2===0){Q(hx+nx*3,hy+ny*3+(side===2?-1:1)*((t/160|0)%3),1,1,"#6fc4f0")}
  Q(X+7,Y+13,3,1,"#2a86bd")}}
function spiderDraw(sp,t){var f=Math.floor((t+sp.ph*50)/120)%2,x=Math.round(sp.x),y=Math.round(sp.y),sx=sp.moving?f:0;
 Q(x-1,y+((sx)?1:0),1,1,"#2b1508");Q(x+2,y+((sx)?0:1),1,1,"#2b1508");Q(x-1,y+2-sx,1,1,"#2b1508");Q(x+2,y+2-(1-sx),1,1,"#2b1508");
 Q(x,y,2,2,"#5a3320");Q(x,y,1,1,"#9a6a3a");Q(x+1,y+1,1,1,"#3a1f10");if(sp.big)Q(x,y-1,2,1,"#7a4a28")}
function chalice(X,Y,fill,t,win){var cx0=X+8;
 Q(cx0-4,Y+13,8,2,INKC);Q(cx0-3,Y+13,6,1,"#c89a20");Q(cx0-1,Y+9,2,4,INKC);Q(cx0-1,Y+9,1,4,"#e8b830");
 Q(cx0-5,Y+3,10,7,INKC);Q(cx0-4,Y+3,8,6,CHAL);Q(cx0-4,Y+3,2,5,"#f6d868");Q(cx0+2,Y+4,2,5,"#b88a1a");Q(cx0-4,Y+8,8,1,"#b88a1a");Q(cx0-3,Y+4,6,1,"#3a2814");
 if(fill>0){var h=Math.round(4*fill);Q(cx0-3,Y+8-h,6,h,"#2c8ed0");Q(cx0-3,Y+8-h,6,1,"#8fd6ff")}
 if(win){Q(cx0-2+((t/160)%3|0),Y-1,1,1,"#fff");Q(cx0+3,Y+1+((t/200)%2|0),1,1,"#fff6a0");Q(cx0-5,Y+2,1,1,"#ff7ab8")}}
function sourceSprite(X,Y,t){ /* robinet : arrivee d'eau a gauche, volant rouge au dessus */
 Q(X,Y+5,5,6,INKC);Q(X+1,Y+6,4,4,"#0a0f14");Q(X,Y+4,2,8,"#7a3f1c");Q(X,Y+4,1,8,"#e09a58");Q(X+4,Y+5,1,6,"#b46a32");
 var k=Math.floor(t/90)%4;Q(X+2+k,Y+7,2,2,"#6fc4f0");Q(X+4+((k+2)%4),Y+8,1,1,"#cfeaff");
 var vx=X+8,vy=Y+2,fr=Math.floor(spin)%4;Q(vx-1,vy+2,3,2,INKC);Q(vx,vy+1,1,3,"#8a96a0");
 Q(vx-4,vy-1,9,3,INKC);Q(vx-3,vy,7,1,"#c0392b");Q(vx-3,vy-1,7,1,"#e0705a");
 if(fr%2){Q(vx-4,vy-3,1,7,"#c0392b");Q(vx+4,vy-3,1,7,"#c0392b")}else{Q(vx-2,vy-3,1,7,"#c0392b");Q(vx+2,vy-3,1,7,"#c0392b")}}
function outletSprite(X,Y,t){ /* bec verseur a droite */
 Q(X+11,Y+5,5,6,INKC);Q(X+12,Y+6,4,4,"#0a0f14");Q(X+14,Y+4,2,8,"#7a3f1c");Q(X+15,Y+4,1,8,"#b46a32");Q(X+11,Y+4,3,1,"#e09a58")}

/* ---------- logique de jeu ---------- */
function cellOf(i){return{x:i%g.W,y:(i/g.W)|0}}
function load(i){lv=Math.max(0,Math.min(LV.length-1,i));g=PZ.parse(LV[lv].r);st={p:g.S,plugs:g.plugs.slice(),leaks:g.leaks.slice()};
 plugObj={};g.plugs.forEach(function(p,k){plugObj[p]={type:k%4,fx:0,fy:0,t:-1,from:p}});
 hist=[];moves=0;won=false;queue=[];lockUntil=0;parts=[];wl={};sealed={};outFill=0;wonAt=0;buildBg();initSpiders(true);recomputeFlow(true);hud();layout();
 $("pzmod").hidden=true}
function initSpiders(first){var c=cellOf(st.p);spid=[];for(var k=0;k<16;k++){spid.push({x:c.x*TS+8+(Math.random()*8-4),y:c.y*TS+8+(Math.random()*8-4),tx:0,ty:0,ph:k,moving:false,big:k%7===0,nt:0})}retarget(null)}
function retarget(pushDir){var c=cellOf(st.p),i;for(i=0;i<spid.length;i++){var s=spid[i],ox=(Math.random()*9-4.5),oy=(Math.random()*9-4.5);
  if(pushDir!==null&&pushDir!==undefined){ox-=DIRS[pushDir][0]*(3+Math.random()*4);oy-=DIRS[pushDir][1]*(3+Math.random()*4)}
  s.tx=c.x*TS+8+ox;s.ty=c.y*TS+8+oy;s.nt=now+400+Math.random()*900}}
function recomputeFlow(silent){var d=PZ.flow(g,st.plugs.map(function(p){return p}),st.leaks),k,ch=false,a=Object.keys(d).length,b=Object.keys(flowD).length;
 if(a!==b)ch=true;else for(k in d)if(flowD[k]===undefined){ch=true;break}
 flowD=d;if(ch)flowT=now;reachO=flowD[g.O]!==undefined;if(silent)flowT=now-9999}
function hud(){$("pzlv").textContent="Niveau "+(lv+1)+"/"+LV.length;
 $("pzm").innerHTML="Coups : <b>"+moves+"</b> (record "+LV[lv].par+")";
 $("pzs").innerHTML="Bouchons : <b>"+st.plugs.length+"</b>";$("pzp").innerHTML="Fuites : <b>"+st.leaks.length+"</b>";
 $("pzun").disabled=!hist.length||won;$("pzprev").disabled=lv<=0;$("pznext").disabled=lv>=Math.min(LV.length-1,save.unlocked)}
function pushHist(){hist.push({p:st.p,plugs:st.plugs.slice(),leaks:st.leaks.slice(),po:JSON.stringify(plugObj),sl:JSON.stringify(sealed),moves:moves})}
function doStep(d){if(won)return false;var t=PZ.step(g,st,d);
 if(!t){beep(120,90,.04,"sawtooth",80);shake=now+160;queue=[];return false}
 pushHist();var old=st.p;st={p:t.p,plugs:t.plugs.slice(),leaks:t.leaks.slice()};moves++;
 var c=cellOf(t.p),dur=120;
 if(t.ev==="move"){beep(780+Math.random()*80,22,.018,"square")}
 else{dur=170;var po=plugObj[t.from];delete plugObj[t.from];
  if(t.ev==="push"){po.from=t.from;po.t=now;plugObj[t.to]=po;beep(150,110,.05,"sawtooth",95)}
  else if(t.ev==="drain"){var tc=cellOf(t.to);burst(tc.x*TS+8,tc.y*TS+8,["#4a5a26","#66782f","#9bb04a","#3a2814"],14);beep(320,200,.05,"sine",90);setTimeout(function(){beep(210,160,.04,"sine",70)},110)}
  else{var lc=cellOf(t.to);sealed[t.to]=1;burst(lc.x*TS+8,lc.y*TS+8,["#c4ccd2","#8a96a0","#e8edf0","#c47a42"],12);beep(900,60,.06,"square");setTimeout(function(){beep(1400,110,.05,"square",700)},60)}}
 lockUntil=now+dur;spid.forEach(function(s){s.moving=true});retarget(t.ev==="move"?null:d);
 recomputeFlow(false);hud();
 if(reachO&&!won){won=true;wonAt=now;setTimeout(winFx,700)}
 return true}
function burst(x,y,cols,n){for(var i=0;i<n;i++)parts.push({x:x,y:y,vx:Math.random()*2-1,vy:-Math.random()*1.6-.2,l:30+Math.random()*30,c:cols[i%cols.length]})}
function undo(){if(!hist.length||won)return;var h=hist.pop();st={p:h.p,plugs:h.plugs,leaks:h.leaks};plugObj=JSON.parse(h.po);for(var pk in plugObj)plugObj[pk].t=-1;sealed=JSON.parse(h.sl);moves=h.moves;queue=[];
 spid.forEach(function(s){s.moving=true});retarget(null);recomputeFlow(false);hud();beep(500,60,.04,"triangle",300)}
function winFx(){if(!openG)return;var stars,par=LV[lv].par;stars=moves<=Math.ceil(par*1.25)?3:moves<=par*2?2:1;
 var prev=save.stars[lv]||0;if(stars>prev)save.stars[lv]=stars;if(lv+1>save.unlocked)save.unlocked=Math.min(LV.length-1,lv+1);doSave();hud();
 [523,659,784,1047].forEach(function(f,n){setTimeout(function(){beep(f,150,.05,"square")},n*110)});
 var last=lv===LV.length-1,s="";for(var i=0;i<3;i++)s+=i<stars?"*":"-";
 modal(last?"TOUS LES TUYAUX SONT LIBRES !":"L'EAU ARRIVE !",s.replace(/\*/g,"\u2605").replace(/-/g,"\u2606"),last?"Les canalisations de Dove sont enfin debouchees. Dracula boit un grand verre, puis rince ses jouets (on prefere ne pas regarder). Il a meme dit merci !":"Dracula boit un grand verre d'eau fraiche, puis va rincer ses jouets. Tu as fini en "+moves+" coups (record : "+par+").",
  last?[{t:"Rejouer le niveau",f:function(){load(lv)}},{t:"Quitter",y:1,f:closeG}]:[{t:"Niveau suivant",y:1,f:function(){load(lv+1)}},{t:"Rejouer",f:function(){load(lv)}},{t:"Quitter",f:closeG}])}
function modal(title,stars,text,btns,leg){var b=$("pzbox");b.innerHTML="";var h=document.createElement("h3");h.textContent=title;b.appendChild(h);
 if(stars){var s=document.createElement("div");s.className="pzst";s.textContent=stars;b.appendChild(s)}
 var p=document.createElement("p");p.textContent=text;b.appendChild(p);if(leg)b.appendChild(leg);
 var bw=document.createElement("div");bw.id="pzbtns";btns.forEach(function(x){var e=document.createElement("button");e.type="button";e.className="pzb"+(x.y?" pzy":"");e.textContent=x.t;e.addEventListener("click",function(){$("pzmod").hidden=true;x.f&&x.f()});bw.appendChild(e)});b.appendChild(bw);
 $("pzmod").hidden=false;var f=bw.querySelector("button");if(f)f.focus()}
function legend(){var ul=document.createElement("ul");ul.id="pzleg";
 var items=[["Bouchon","Gunk, savon, cheveux ou graisse : il bloque l'eau. Pousse-le !",function(c){plugSprite(c,0,0,0,0)}],
  ["Grille","Pousse un bouchon dedans : il est evacue pour de bon.",function(c){Q(0,0,16,16,"#1c2a33");drainSprite(0,0,0)}],
  ["Fuite","L'eau s'echappe ici. Colmate-la en y poussant un bouchon.",function(c){Q(0,0,16,16,"#1c2a33");leakSprite(0,0,0,0,true,300)}],
  ["Robinet","L'eau part d'ici.",function(c){Q(0,0,16,16,"#1c2a33");sourceSprite(0,0,0)}],
  ["Verre de Dracula","L'eau doit arriver jusqu'a lui !",function(c){Q(0,0,16,16,"#1c2a33");chalice(0,0,.6,0,false)}]];
 items.forEach(function(it){var li=document.createElement("li"),c=document.createElement("canvas");c.width=16;c.height=16;var ctx=c.getContext("2d"),s=cc;cc=ctx;it[2](ctx);cc=s;
  var sp=document.createElement("span");sp.innerHTML="<b></b> - ";sp.firstChild.textContent=it[0];sp.appendChild(document.createTextNode(it[1]));li.appendChild(c);li.appendChild(sp);ul.appendChild(li)});return ul}
function intro(){modal("LA PLOMBERIE DE DOVE",null,"Les canalisations de Dove sont bouchees ! Dracula a soif et ses jouets ont besoin d'un bon rincage : il faut deboucher les tuyaux pour que l'eau arrive jusqu'a son verre. Tu diriges l'armee des Aracnus Nutellanus (les petits points marrons). Attention : pas un seul bouchon de trop, les fuites se colmatent avec eux !",
  [{t:"C'est parti !",y:1,f:function(){save.seen=1;doSave()}}],legend())}

/* ---------- affichage ---------- */
function layout(){var m=$("pzmid"),w=m.clientWidth-16,h=m.clientHeight-16,mw=g.W*TS,mh=g.H*TS;var raw=Math.min(w/mw,h/mh);scale=Math.max(1,Math.min(8,raw>=4?Math.floor(raw):Math.floor(raw*4)/4));
 cv.width=mw;cv.height=mh;cv.style.width=mw*scale+"px";cv.style.height=mh*scale+"px"}
function waterCell(X,Y,x,y,lvl,t,dist){var N=isW(x,y-1),S=isW(x,y+1),Wl=isW(x-1,y),E=isW(x+1,y),x0=X+(Wl?4:0),x1=X+16-(E?4:0),y0=Y+(N?4:0),y1=Y+16-(S?4:0);
 cx.globalAlpha=Math.min(1,lvl);var w=x1-x0,h=y1-y0,i;Q(x0,y0,w,h,"#2a86bd");Q(x0,y0+1,w,h-2,"#3fa7e0");Q(x0,y0+Math.floor(h/2),w,Math.max(1,Math.floor(h/3)),"#2f94d0");
 for(i=0;i<3;i++){var ry=y0+1+((i*5+Math.floor(t/160))%Math.max(1,h-1));var rx=x0+((i*6+Math.floor(t/90))%Math.max(1,w-3));Q(rx,ry,3,1,"#8fd6ff");Q(rx+1,ry,1,1,"#e8f8ff")}
 Q(x0,y0,w,1,"#6fc4f0");if(N)Q(x0,y0,w,1,"#d6f2ff");if(S)Q(x0,y1-1,w,1,"#d6f2ff");if(Wl)Q(x0,y0,1,h,"#d6f2ff");if(E)Q(x1-1,y0,1,h,"#d6f2ff");
 cx.globalAlpha=1}
function frame(ts){if(!openG)return;var dt=Math.min(40,ts-(lastTs||ts));lastTs=ts;now=ts;spin+=dt/220;
 if(queue.length&&now>=lockUntil&&!won){doStep(queue.shift())}
 cc=cx;cx.clearRect(0,0,cv.width,cv.height);var sh=now<shake?Math.round(Math.sin(now/20)*1):0;cx.save();cx.translate(sh,0);cx.drawImage(bgc,0,0);
 var i,x,y,k;
 /* eau */
 for(i=0;i<g.W*g.H;i++){if(g.wall[i])continue;var tgt=(flowD[i]!==undefined&&now-flowT>=flowD[i]*70)?1:0,cur=wl[i]||0;cur+=(tgt-cur)*Math.min(1,dt/90);if(Math.abs(tgt-cur)<.02)cur=tgt;wl[i]=cur;
  if(cur>.03){waterCell((i%g.W)*TS,((i/g.W)|0)*TS,i%g.W,(i/g.W)|0,cur,now,flowD[i])}}
 /* objets du decor */
 for(y=0;y<g.H;y++)for(x=0;x<g.W;x++){i=y*g.W+x;if(g.wall[i])continue;var X=x*TS,Y=y*TS;
  if(g.drains[i])drainSprite(X,Y,now);
  if(i===g.Wt)sourceSprite(X,Y,now);
  if(i===g.O){outletSprite(X,Y,now);outFill+=((reachO?1:0)-outFill)*Math.min(1,dt/500);chalice(X,Y,outFill,now,won)}}
 /* fuites */
 g.leaks.forEach(function(li){var c=cellOf(li),open=st.leaks.indexOf(li)>=0;if(open)leakSprite(c.x*TS,c.y*TS,li,leakSide[li],flowD[li]!==undefined&&now-flowT>=flowD[li]*70,now);else patchSprite(c.x*TS,c.y*TS,leakSide[li])});
 /* bouchons (glissement) */
 st.plugs.forEach(function(p){var po=plugObj[p];if(!po)return;var c=cellOf(p),ox=0,oy=0;if(po.t>0){var u=Math.min(1,(now-po.t)/150),f=cellOf(po.from);ox=(f.x-c.x)*TS*(1-u);oy=(f.y-c.y)*TS*(1-u);if(u>=1)po.t=-1}
  plugSprite(cx,c.x*TS+ox,c.y*TS+oy,po.type,now)});
 /* armee d'Aracnus */
 var c0=cellOf(st.p);
 spid.forEach(function(s){var dx=s.tx-s.x,dy=s.ty-s.y,m=Math.hypot(dx,dy),sp=(s.moving?1.7:.45)*(dt/16);
  if(m>.6){s.x+=dx/m*Math.min(m,sp*(1+(s.ph%3)*.25));s.y+=dy/m*Math.min(m,sp*(1+(s.ph%3)*.25));s.moving=m>1.2}else{s.moving=false;if(now>s.nt){s.tx=c0.x*TS+8+(Math.random()*9-4.5);s.ty=c0.y*TS+8+(Math.random()*9-4.5);s.nt=now+500+Math.random()*1100}}
  spiderDraw(s,now)});
 /* particules */
 for(k=parts.length-1;k>=0;k--){var p=parts[k];p.x+=p.vx*(dt/16);p.y+=p.vy*(dt/16);p.vy+=.06*(dt/16);p.l-=dt/16;if(p.l<=0){parts.splice(k,1);continue}Q(p.x,p.y,1,1,p.c)}
 if(won){for(k=0;k<2;k++)if(Math.random()<.4){var oc=cellOf(g.O);parts.push({x:oc.x*TS+8+Math.random()*6-3,y:oc.y*TS+4,vx:Math.random()-.5,vy:-Math.random()*1.2,l:40,c:["#ff7ab8","#ffd84a","#cfeaff"][k%3]})}}
 cx.restore();raf=requestAnimationFrame(frame)}

/* ---------- commandes ---------- */
function input(d){if(!openG||!$("pzmod").hidden)return;if(now>=lockUntil)doStep(d);else queue.push(d)}
function bfsPath(target){var from=st.p,prev={},q=[from],qi=0,c,k,n,nx,ny,x,y;prev[from]=-1;
 while(qi<q.length){c=q[qi++];if(c===target)break;x=c%g.W;y=(c/g.W)|0;
  for(k=0;k<4;k++){nx=x+DIRS[k][0];ny=y+DIRS[k][1];if(nx<0||ny<0||nx>=g.W||ny>=g.H)continue;n=ny*g.W+nx;if(g.wall[n]||prev[n]!==undefined||st.plugs.indexOf(n)>=0)continue;prev[n]=c;q.push(n)}}
 if(prev[target]===undefined)return null;var path=[];for(c=target;prev[c]!==-1;c=prev[c]){var a=prev[c],ax=a%g.W,ay=(a/g.W)|0,cx2=c%g.W,cy2=(c/g.W)|0;for(k=0;k<4;k++)if(ax+DIRS[k][0]===cx2&&ay+DIRS[k][1]===cy2){path.push(k);break}}
 return path.reverse()}
cv.addEventListener("pointerdown",function(e){if(!openG||!$("pzmod").hidden||won)return;e.preventDefault();var r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-4)/scale/TS),y=Math.floor((e.clientY-r.top-4)/scale/TS);
 if(x<0||y<0||x>=g.W||y>=g.H)return;var t=y*g.W+x,c=cellOf(st.p),dx=x-c.x,dy=y-c.y;
 if(Math.abs(dx)+Math.abs(dy)===1){for(var k=0;k<4;k++)if(DIRS[k][0]===dx&&DIRS[k][1]===dy){input(k);return}}
 if(t===st.p)return;if(g.wall[t])return;var path=bfsPath(t);if(!path){beep(120,90,.04,"sawtooth",80);shake=now+160;return}
 queue=path.slice(0,40);if(now>=lockUntil&&queue.length)doStep(queue.shift())});
var KEYS={ArrowRight:0,ArrowLeft:1,ArrowDown:2,ArrowUp:3,d:0,a:1,s:2,w:3,D:0,A:1,S:2,W:3,q:1,Q:1,z:3,Z:3};
function onKey(e){if(!openG||!alive)return;var k=e.key;
 if(k==="Escape"){e.stopPropagation();e.preventDefault();if(!$("pzmod").hidden&&save.seen){$("pzmod").hidden=true}else closeG();return}
 if(!$("pzmod").hidden)return;
 if((e.ctrlKey||e.metaKey)&&(k==="z"||k==="Z")||k==="u"||k==="U"||k==="Backspace"){e.preventDefault();undo();return}
 if(k==="r"||k==="R"){load(lv);return}
 if(KEYS[k]!==undefined&&!(e.ctrlKey||e.metaKey)){e.preventDefault();e.stopPropagation();input(KEYS[k])}}
window.addEventListener("keydown",onKey,true);
[["pzu",3],["pzl",1],["pzd",2],["pzr",0]].forEach(function(b){$(b[0]).addEventListener("click",function(){input(b[1])})});
$("pzun").addEventListener("click",undo);$("pzrs").addEventListener("click",function(){load(lv)});
$("pzprev").addEventListener("click",function(){load(lv-1)});$("pznext").addEventListener("click",function(){load(lv+1)});
$("pzhelp").addEventListener("click",function(){intro()});
function openGame(){if(openG)return;openG=true;$("pz").hidden=false;now=performance.now();lastTs=0;load(Math.min(save.unlocked,LV.length-1));layout();raf=requestAnimationFrame(frame);if(!save.seen)intro();beep(330,90,.05,"square")}
function closeG(){if(!openG)return;openG=false;cancelAnimationFrame(raf);$("pz").hidden=true}
$("pzx").addEventListener("click",closeG);$("pz").addEventListener("pointerdown",function(e){e.stopPropagation()});$("pzbtn").addEventListener("click",openGame);
addEventListener("resize",function(){if(openG&&g)layout()});addEventListener("orientationchange",function(){if(openG&&g)setTimeout(layout,150)});
if(window.ResizeObserver){new ResizeObserver(function(){if(openG&&g)layout()}).observe($("pzmid"))}
/* petite icone de tuyau pour le bouton d'acces */
(function(){var c=$("pzico").getContext("2d"),s=cc;cc=c;Q(0,3,12,6,"#14202a");Q(1,4,10,4,"#b46a32");Q(1,4,10,1,"#e09a58");Q(1,7,10,1,"#7a3f1c");Q(2,3,1,6,"#14202a");Q(9,3,1,6,"#14202a");Q(3,9,1,2,"#3fa7e0");Q(3,11,1,1,"#cfeaff");Q(8,9,1,1,"#3fa7e0");cc=s})();
pzClean=function(){window.removeEventListener("keydown",onKey,true);openG=false;cancelAnimationFrame(raf)};
})();

function destroy(){pzClean();alive=false;stopTV();removeEventListener("resize",size);removeEventListener("orientationchange",size);if(ro)ro.disconnect();
try{if(A)A.close()}catch(e){}
host.remove();de.style.overflow=oHtml;if(bd)bd.style.overflow=oBody;window.__tavLoaded=0;var cb=window.__tavOnClose;window.__tavOnClose=null;if(cb)cb()}
$("mbtn").onclick=function(){tav.classList.toggle("mo")};$("menu").onclick=function(){tav.classList.remove("mo")};
$("back").onclick=function(e){e.preventDefault();destroy()};
}
window.__openTaverne=function(cb){if(window.__tavLoaded)return;window.__tavLoaded=1;window.__tavOnClose=cb||null;main()};
})();
