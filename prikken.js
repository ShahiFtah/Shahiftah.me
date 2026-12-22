/* «Prikken over i-en»: lite spill. Knapper med [data-spill] åpner det.
   Tegn en strek, så ruller prikken hjem til i-en. Skriptet hentes først ved klikk. */
(function(){
'use strict';
var en=document.documentElement.lang.slice(0,2)==='en';
var T=en?{navn:'Dot the i',start:'The dot has fallen off my name. Draw a path and help it home.',tips:['','Mind the tree.','Home is behind you this time.','Not much ink left. Maybe it can jump?','Last one. Go under, then up.'],feil:['Not quite. Try another line.','So close. Draw again.','That’s one way to do it. Again?'],bra:['There it is.','Nicely solved.','Good thinking.','What a jump.','All dotted.'],neste:'Next',igjen:'Play again',los:'Show a solution',lukk:'Close',brett:'Problem',slutt:function(n){return'Five problems, solved with '+n+' lines.'},rekord:'Your best',felt:'Game. Draw a line with mouse or finger. The Show a solution button also works with a keyboard.'}
:{navn:'Prikken over i-en',start:'Prikken har falt av navnet mitt. Tegn en vei så den kommer hjem.',tips:['','Pass deg for treet.','Nå ligger hjem bak deg.','Lite blekk igjen. Kanskje den kan hoppe?','Siste. Ned under, og så opp.'],feil:['Ikke helt. Prøv en annen strek.','Så nære. Tegn igjen.','Det var én måte. En gang til?'],bra:['Der satt den.','Fint løst.','Godt tenkt.','For et hopp.','Prikken over i-en.'],neste:'Neste',igjen:'Spill igjen',los:'Vis en løsning',lukk:'Lukk',brett:'Problem',slutt:function(n){return'Fem problemer, løst med '+n+' streker.'},rekord:'Din beste',felt:'Spill. Tegn en strek med mus eller finger. Knappen Vis en løsning virker også med tastatur.'};
var RB=11,BRETT=[
{f:0,ball:[50,189],kast:85,i:[392,292],blekk:430,land:[[[-500,200],[132,200],[140,232],[128,290],[150,420],[-500,420]],[[318,300],[332,292],[980,292],[980,420],[300,420]]],tre:[],los:[[118,201],[230,219],[330,236],[405,247]]},
{f:1,ball:[45,119],kast:85,i:[405,322],blekk:470,land:[[[-500,130],[112,130],[124,170],[108,240],[128,322],[980,322],[980,420],[-500,420]]],tre:[[236,322,118]],los:[[98,131],[170,150],[250,186],[330,236],[418,278]]},
{f:2,ball:[45,99],kast:95,i:[108,322],blekk:640,land:[[[-500,110],[236,110],[248,122],[238,140],[-500,150]],[[-500,322],[980,322],[980,420],[-500,420]]],tre:[[212,322,62]],los:[[289,116],[310,145],[357,162],[413,200],[375,212],[223,237],[168,252],[83,285]]},
{f:3,ball:[15,59],kast:70,i:[398,296],blekk:135,land:[[[-500,70],[28,70],[70,96],[112,146],[150,204],[182,236],[196,300],[190,420],[-500,420]],[[322,306],[338,296],[980,296],[980,420],[306,420]]],tre:[],los:[[171,226],[206,236],[242,234],[282,227]]},
{f:3,natt:1,ball:[40,59],kast:85,i:[404,226],blekk:620,land:[[[-500,70],[92,70],[104,90],[88,112],[-500,120]],[[222,-200],[270,-200],[262,120],[250,176],[234,170],[226,100]],[[-500,326],[326,326],[340,240],[352,226],[980,226],[980,420],[-500,420]]],tre:[[150,326,70]],los:[[105,95],[143,160],[192,217],[244,238],[296,225],[344,194],[397,164]]}];
function maal(b){return[b.i[0],b.i[1]-62]}
function segs(b){var s=[];b.land.forEach(function(p){for(var k=0;k<p.length;k++){var q=p[(k+1)%p.length];s.push([p[k][0],p[k][1],q[0],q[1]])}});b.tre.forEach(function(t){var w=t[2]*.15;s.push([t[0]-w,t[1],t[0],t[1]-t[2]],[t[0],t[1]-t[2],t[0]+w,t[1]])});return s}
function strekSegs(p){var s=[];for(var k=1;k<p.length;k++)s.push([p[k-1][0],p[k-1][1],p[k][0],p[k][1]]);return s}
function nyBall(b){return{x:b.ball[0],y:b.ball[1],vx:b.kast,vy:0,t:0,st:0,rot:0}}
/* ett steg. Svarer 1 hjemme, -1 tapt, 0 fortsetter */
function fys(o,S,m,dt){o.vy+=900*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.t+=dt;o.slag=0;
 for(var r=0;r<2;r++)for(var k=0;k<S.length;k++){var s=S[k],dx=s[2]-s[0],dy=s[3]-s[1],L=dx*dx+dy*dy||1,u=((o.x-s[0])*dx+(o.y-s[1])*dy)/L;u=u<0?0:u>1?1:u;var nx=o.x-s[0]-dx*u,ny=o.y-s[1]-dy*u,D=Math.sqrt(nx*nx+ny*ny);if(D>=RB||D<1e-6)continue;nx/=D;ny/=D;o.x+=nx*(RB-D);o.y+=ny*(RB-D);var vn=o.vx*nx+o.vy*ny;if(vn<0){var e=vn<-90?1.18:1;o.vx-=e*vn*nx;o.vy-=e*vn*ny;o.slag=Math.max(o.slag,-vn)}}
 o.rot+=o.vx*dt/RB;var hx=o.x-m[0],hy=o.y-m[1];if(hx*hx+hy*hy<17*17)return 1;
 o.st=Math.abs(o.vx)+Math.abs(o.vy)<9?o.st+dt:0;return o.y>400||o.x<-120||o.x>600||o.t>10||o.st>.7?-1:0}
/* myk kurve gjennom punktene */
function glatt(p){var o=[],n=p.length;for(var i=0;i<n-1;i++){var a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(n-1,i+2)];for(var k=0;k<8;k++){var t=k/8,f=function(j){return .5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)};o.push([f(0),f(1)])}}o.push(p[n-1]);return o}

var css='.sp-d{border:0;padding:0;width:min(680px,calc(100vw - 24px));max-width:none;max-height:none;border-radius:18px;overflow:hidden;background:var(--bg);color:var(--ink);box-shadow:0 30px 90px -20px rgba(0,0,0,.5)}'+
'.sp-d::backdrop{background:rgba(17,17,16,.55)}'+
'.sp-t{display:flex;align-items:center;gap:14px;padding:8px 8px 8px 20px;font:400 14px var(--font)}.sp-t b{font-weight:600;font-size:16px}.sp-t span{color:var(--mute);margin-left:auto;font-variant-numeric:tabular-nums}'+
'.sp-x{width:44px;height:44px;border:0;background:none;color:inherit;font-size:22px;line-height:1;cursor:pointer;border-radius:10px}'+
'.sp-f{position:relative;height:min(340px,56vh);touch-action:none;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.sp-f canvas{display:block;width:100%;height:100%}'+
'.sp-b{display:flex;align-items:center;gap:16px;min-height:64px;padding:10px 20px;font:400 15px/1.4 var(--font)}.sp-b p{margin:0;flex:1}'+
'.sp-b button{min-height:44px;padding:0 18px;border:0;border-radius:22px;background:var(--ink);color:var(--bg);font:600 14px var(--font);cursor:pointer;white-space:nowrap}.sp-b button[hidden]{display:none}'+
'.sp-d :focus-visible{outline:2px solid var(--sig);outline-offset:-3px}'+
'.sp-f{height:auto;aspect-ratio:680/400;max-height:62vh;cursor:crosshair}@media(max-width:560px){.sp-f{aspect-ratio:480/372}}.sp-b{flex-wrap:wrap;align-content:center}@media(max-width:560px){.sp-b{min-height:118px;gap:4px 16px}}.sp-b p{flex:1 1 220px}.sp-b .sp-l{background:none;color:var(--mute);font-weight:400;padding:0 6px;text-decoration:underline;text-underline-offset:3px}';
var d,cv,c,W,H,dpr,ms,ox,oy,ptall,melding,btn,losb,f,raf=0,sist,best=0,n=0,strek=[],streker=0,o,tilst,S,laget,tegner=false,forsok=0,sprut=[],hjem=0,gammel=null,t0=0,rest=0;
var rolig=matchMedia('(prefers-reduced-motion:reduce)').matches;
try{best=+localStorage.getItem('prikken')||0}catch(e){}
function R(a,b){return a+Math.random()*(b-a)}
function el(t,k,p){var e=document.createElement(t);if(k)e.className=k;if(p)p.appendChild(e);return e}
var G=['#0b100d','#111914','#18231b','#233025'];
function ark(b,h,k){var o=document.createElement('canvas');o.width=b*k;o.height=h*k;var x=o.getContext('2d');x.scale(k,k);x.lineCap='round';return{o:o,x:x}}
function gran(x,h){var y,s,i,l,n;x.strokeStyle='#15100c';x.lineWidth=h*.05;x.beginPath();x.moveTo(0,0);x.lineTo(0,-h*.5);x.stroke();x.lineWidth=h*.022;x.beginPath();x.moveTo(0,-h*.4);x.lineTo(R(-.6,.6),-h);x.stroke();
 for(y=.09;y<.985;y+=.017+.012*(1-y))for(i=0;i<5;i++){s=i%2?1:-1;l=Math.pow(1-y,.82)*h*.33*R(.5,1.08)*(i>2?.55:1)+h*.012;var fall=l*R(.16,.36),bx=0,by=-y*h;x.strokeStyle=G[Math.min(3,(Math.random()*2.4|0)+(s>0&&Math.random()<.4?1:0))];
  x.lineWidth=Math.max(.6,h*.011);x.beginPath();x.moveTo(bx,by);x.quadraticCurveTo(s*l*.5,by+fall*.25,s*l,by+fall);x.stroke();
  x.lineWidth=Math.max(.45,h*.007);for(n=0;n<l/1.5;n++){var t=R(.12,1),px=s*l*t,py=by+fall*t*t*.9;x.beginPath();x.moveTo(px,py);x.lineTo(px+s*R(0,h*.022),py+R(h*.012,h*.042)*(1.15-t*.5));x.stroke()}}}

var FOTO=[['/img/foto-eng.webp',.42],['/img/foto-hav.webp',.71],['/img/foto-fjell.webp',.68],['/img/foto-kyst.webp',.69]].map(function(f){return{u:f[0],hz:f[1]}});
function hent(k){var q=FOTO[k];if(q.i)return;q.i=new Image();q.i.onload=function(){if(d.open&&BRETT[n].f===k){lag();tegn()}};q.i.src=q.u}

function mal(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;c=cv.getContext('2d');ms=Math.min(W/480,H/360);ox=(W-480*ms)/2;oy=H-360*ms;lag()}
/* alt som står stille på brettet tegnes én gang */
function lag(){var b=BRETT[n],q=FOTO[b.f];laget=document.createElement('canvas');laget.width=cv.width;laget.height=cv.height;var x=laget.getContext('2d'),k=dpr*ms;
 x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#b9b2ad';x.fillRect(0,0,W,H);
 if(q.i&&q.i.naturalWidth){var m=H*.8,h=Math.max(m/q.hz,W*.625,(H-m)/(1-q.hz)),w=h*1.6;x.drawImage(q.i,(W-w)*.5,m-q.hz*h,w,h)}
 if(b.natt){x.fillStyle='rgba(8,12,30,.66)';x.fillRect(0,0,W,H);for(var s=0;s<60;s++){x.fillStyle='rgba(255,250,238,'+(.2+((s*37)%10)/14)+')';x.beginPath();x.arc((s*137.5)%W,((s*s*31.7+s*53)%(H*.5)),.4+((s*7)%10)/13,0,7);x.fill()}}
 x.setTransform(k,0,0,k,ox*dpr,oy*dpr);x.lineCap='round';
 b.tre.forEach(function(t){x.save();x.translate(t[0],t[1]+2);gran(x,t[2]);x.restore()});
 b.land.forEach(function(p){x.save();x.beginPath();p.forEach(function(v){x.lineTo(v[0],v[1])});x.closePath();
  var ty=Math.min.apply(0,p.map(function(v){return v[1]})),g=x.createLinearGradient(0,Math.max(0,ty),0,Math.max(0,ty)+300);g.addColorStop(0,'#3a352b');g.addColorStop(.25,'#2a2620');g.addColorStop(1,'#100e0c');x.fillStyle=g;x.fill();x.clip();
  for(var i=0;i<330;i++){var X=R(-120,600),Y=R(Math.max(0,ty),Math.max(0,ty)+260),w=R(5,26);x.fillStyle=['rgba(120,110,95,.13)','rgba(0,0,0,.2)','rgba(160,150,132,.09)'][i%3];x.beginPath();x.moveTo(X,Y);x.lineTo(X+w,Y+R(-5,3));x.lineTo(X+w*R(.7,1.1),Y+R(4,13));x.lineTo(X+w*.2,Y+R(4,11));x.fill()}
  x.restore();
  for(i=0;i<p.length;i++){var a=p[i],z=p[(i+1)%p.length],dx=z[0]-a[0],dy=z[1]-a[1];if(dx<=0||Math.abs(dy)>dx*1.9)continue;var x0=Math.max(a[0],-120),x1=Math.min(z[0],600);
   for(var v=x0;v<x1;v+=.62){var yy=a[1]+dy*(v-a[0])/dx,l=R(2.5,8.5);x.strokeStyle=['#2c2a1b','#3f3b24','#54502f','#23251a','#66552f'][Math.random()*5|0];x.lineWidth=R(.5,1.1);x.beginPath();x.moveTo(v,yy+2);x.quadraticCurveTo(v+R(-1,1),yy-l*.5,v+R(-2.5,3),yy-l);x.stroke()}}});
 if(b.natt){x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='rgba(6,9,22,.28)';x.fillRect(0,0,W,H);x.setTransform(k,0,0,k,ox*dpr,oy*dpr)}
 /* i-en uten prikk */
 x.font='100px "Young Serif",Georgia,serif';var mt=x.measureText('ı'),st=46/(mt.actualBoundingBoxAscent||50);x.font=100*st+'px "Young Serif",Georgia,serif';x.textAlign='center';x.shadowColor=b.natt?'rgba(0,0,0,.6)':'rgba(255,250,240,.7)';x.shadowBlur=10*k;x.fillStyle=b.natt?'#fbf6ea':'#111110';var wi=x.measureText('ı').width,wh=x.measureText('h').width;x.fillText('ı',b.i[0],b.i[1]+1);x.fillText('h',b.i[0]-wi/2-wh/2,b.i[1]+1)}

function strekPaa(p,farge,w){if(p.length<2)return;c.strokeStyle=farge;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach(function(q){c.lineTo(q[0],q[1])});c.stroke()}
function tegn(){var b=BRETT[n],m=maal(b),k=dpr*ms,now=performance.now()/1000;c.setTransform(1,0,0,1,0,0);c.drawImage(laget,0,0);c.setTransform(k,0,0,k,ox*dpr,oy*dpr);
 if(!hjem){var pu=rolig?0:Math.sin(now*3)*1.6;c.strokeStyle='#ff5b14';c.lineWidth=2;c.setLineDash([4.5,4.5]);c.beginPath();c.arc(m[0],m[1],13+pu,0,7);c.stroke();c.setLineDash([])}
 if(gammel)strekPaa(gammel,b.natt?'rgba(255,255,255,.2)':'rgba(17,17,16,.16)',4);
 strekPaa(strek,'rgba(0,0,0,.28)',7);strekPaa(strek,'#ff5b14',5);
 if(tegner&&strek.length){var e=strek[strek.length-1];c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.beginPath();c.arc(e[0],e[1]-24,9,0,7);c.stroke();c.strokeStyle='#ff5b14';c.beginPath();c.arc(e[0],e[1]-24,9,-1.57,-1.57+6.283*rest);c.stroke()}
 c.fillStyle='#ff5b14';sprut.forEach(function(q){c.globalAlpha=Math.max(0,q.l);c.beginPath();c.arc(q.x,q.y,q.r,0,7);c.fill()});c.globalAlpha=1;
 ball(b)}
function ball(b){var r=RB,q;c.save();c.translate(o.x,o.y);var glo=b.natt?.5:hjem?.35:0;if(glo){q=c.createRadialGradient(0,0,6,0,0,44);q.addColorStop(0,'rgba(255,110,40,'+glo+')');q.addColorStop(1,'rgba(255,110,40,0)');c.fillStyle=q;c.fillRect(-44,-44,88,88)}
 c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=6*ms*dpr;c.shadowOffsetY=3*ms*dpr;q=c.createRadialGradient(3.5,-4.5,1,0,0,r*1.15);q.addColorStop(0,'#ffc49a');q.addColorStop(.25,'#ff7d3c');q.addColorStop(.65,'#f2500c');q.addColorStop(1,'#8f2b04');c.fillStyle=q;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.shadowColor='transparent';
 if(!hjem){c.rotate(o.rot);c.strokeStyle='rgba(120,34,4,.32)';c.lineWidth=1.2;c.beginPath();c.ellipse(0,0,r-.8,r*.36,0,0,7);c.stroke()}c.restore()}

function info(t){melding.textContent=t}
function tall(){ptall.textContent=T.brett+' '+(n+1)+' / '+BRETT.length}
function brett(k){n=k;hent(BRETT[k].f);if(BRETT[k+1])hent(BRETT[k+1].f);gammel=null;forsok=0;klar();info(k?T.tips[k]:T.start);btn.hidden=true;losb.hidden=false;losb.disabled=false;tall();lag();loop()}
function klar(){strek=[];o=nyBall(BRETT[n]);tilst='klar';hjem=0;sprut=[]}
function lengde(p){var l=0;for(var k=1;k<p.length;k++)l+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);return l}
function slipp(){tegner=false;if(lengde(strek)<14){strek=[];return}streker++;S=segs(BRETT[n]).concat(strekSegs(strek));tilst='ruller';t0=0;info('')}
function tapt(){forsok++;gammel=strek;info(T.feil[(forsok-1)%3]);klar()}
function vunnet(){var m=maal(BRETT[n]);tilst='hjemme';hjem=1;o.x=m[0];o.y=m[1];losb.hidden=true;
 if(!rolig)for(var k=0;k<22;k++)sprut.push({x:m[0],y:m[1],a:R(-150,150),b:R(-210,40),r:R(1.2,3.6),l:1});
 if(n<BRETT.length-1){info(T.bra[n]);btn.textContent=T.neste}
 else{var ny=!best||streker<best;if(ny){best=streker;try{localStorage.setItem('prikken',best)}catch(e){}}info(T.bra[4]+' '+T.slutt(streker)+' '+T.rekord+': '+best+'.');btn.textContent=T.igjen}
 btn.hidden=false;btn.focus({preventScroll:true})}
function loop(){sist=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(steg)}
function steg(na){var dt=Math.min(.034,(na-sist)/1000);sist=na;
 if(tilst==='ruller'){t0+=dt;var m=maal(BRETT[n]),r=0;while(t0>=1/240&&!r){t0-=1/240;r=fys(o,S,m,1/240)}if(r>0)vunnet();else if(r<0)tapt()}
 sprut=sprut.filter(function(q){q.b+=420*dt;q.x+=q.a*dt;q.y+=q.b*dt;q.l-=dt*1.1;return q.l>0});
 tegn();raf=requestAnimationFrame(steg)}
function punkt(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left-ox)/ms,(e.clientY-r.top-oy)/ms]}
function legg(q){var a=strek[strek.length-1],l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(l<3)return;var igjen=BRETT[n].blekk-lengde(strek);if(l>=igjen){strek.push([a[0]+(q[0]-a[0])*igjen/l,a[1]+(q[1]-a[1])*igjen/l]);rest=0;slipp();return}strek.push(q);rest=1-lengde(strek)/BRETT[n].blekk}
function visLos(){if(tilst!=='klar')return;var p=glatt(BRETT[n].los),k=1;losb.disabled=true;strek=[p[0]];info('');tilst='viser';(function mer(){if(!d.open||tilst!=='viser')return;strek.push(p[k++]);if(k<p.length)setTimeout(mer,rolig?0:16);else{slipp();losb.disabled=false}})()}

function bygg(){el('style',0,document.head).textContent=css;d=el('dialog','sp-d',document.body);d.setAttribute('aria-label',T.navn);
 var t=el('div','sp-t',d);el('b',0,t).textContent=T.navn;ptall=el('span',0,t);var x=el('button','sp-x',t);x.type='button';x.textContent='×';x.setAttribute('aria-label',T.lukk);x.onclick=function(){d.close()};
 f=el('div','sp-f',d);f.setAttribute('role','img');f.setAttribute('aria-label',T.felt);cv=el('canvas',0,f);
 var b=el('div','sp-b',d);melding=el('p',0,b);melding.setAttribute('role','status');losb=el('button','sp-l',b);losb.type='button';losb.textContent=T.los;losb.onclick=visLos;btn=el('button',0,b);btn.type='button';btn.onclick=function(){if(n<BRETT.length-1)brett(n+1);else{streker=0;brett(0)}losb.focus({preventScroll:true})};
 f.addEventListener('pointerdown',function(e){if(tilst!=='klar'||e.button)return;e.preventDefault();try{f.setPointerCapture(e.pointerId)}catch(_){}tegner=true;rest=1;strek=[punkt(e)]});
 f.addEventListener('pointermove',function(e){if(!tegner)return;var l=e.getCoalescedEvents?e.getCoalescedEvents():[];(l.length?l:[e]).forEach(function(q){if(tegner)legg(punkt(q))})});
 f.addEventListener('pointerup',function(){if(tegner)slipp()});f.addEventListener('pointercancel',function(){tegner=false;strek=[]});
 d.addEventListener('click',function(e){if(e.target===d)d.close()});
 d.addEventListener('close',function(){cancelAnimationFrame(raf);tegner=false});
 addEventListener('resize',function(){if(d.open)mal()})}
function apne(){if(!d)bygg();d.showModal();streker=0;n=0;o=nyBall(BRETT[0]);hent(0);mal();brett(0);if(document.fonts)document.fonts.load('40px "Young Serif"','ı').then(function(){if(d.open)lag()})}
document.addEventListener('click',function(e){var k=e.target.closest&&e.target.closest('[data-spill]');if(k){e.preventDefault();apne()}});
if(window.spillVent)apne();
})();
