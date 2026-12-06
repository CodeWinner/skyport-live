// Drawing kit: primitives, planets, rocket, astronaut passengers and the crew officer.
export const P={navy:'#0b1533',panel:'#121f45',panel2:'#1b2b5e',cyan:'#5fe3ff',gold:'#ffc93c',pink:'#ff7eb6',purple:'#8d6bff',teal:'#1fb8a7',cream:'#fff7e2',ink:'#1b2340',red:'#ff5267',white:'#ffffff',green:'#5ef0a0'};
import {destinations,vietnamDestinations,worldDestinations} from './destinations.mjs';
import {emblem} from './vietnam.mjs';
import './world.mjs';
export const LOOKS=Object.fromEntries([...destinations,...vietnamDestinations,...worldDestinations].map(d=>[d.theme,d.look]));
export const theme=s=>s?.destination?.look||LOOKS[s?.destination?.theme]||LOOKS.moon;
// Small deterministic RNG so every planet always looks the same.
export function seeded(key){let h=2166136261;for(const ch of String(key))h=Math.imul(h^ch.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296}}
export const TIER_NAMES=['ECONOMY','PREMIUM','BUSINESS','FIRST CLASS'];
const SUITS=[['#22c7b5','#ff8a4c','#5f8bff','#ff6fa8','#8fd14a','#b07bff'],['#efe3ff'],['#22305f'],['#ffd75e']];
const images=new Map();
export function avatarImage(url){if(!url)return null;if(!images.has(url)){const i=new Image();i.referrerPolicy='no-referrer';i.src=url.startsWith('/avatars/')?url+'?v=1.1':url;images.set(url,i)}const i=images.get(url);return i.complete&&i.naturalWidth?i:null}
const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export {ease};
export const back=t=>{t=clamp(t);const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};

export class Kit{
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.time=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}
 rect(x,y,w,h,fill,r=0){const c=this.c;c.fillStyle=fill;c.beginPath();if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()}
 stroke(x,y,w,h,color,width=2,r=0){const c=this.c;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()}
 circle(x,y,r,fill){const c=this.c;c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2);c.fillStyle=fill;c.fill()}
 ring(x,y,r,color,width=2){const c=this.c;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 line(x,y,xx,yy,color,width=2,cap='round'){const c=this.c;c.strokeStyle=color;c.lineWidth=width;c.lineCap=cap;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()}
 poly(points,fill){const c=this.c;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill()}
 ellipse(x,y,rx,ry,fill,rot=0){const c=this.c;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fillStyle=fill;c.fill()}
 lin(x,y,xx,yy,stops){const g=this.c.createLinearGradient(x,y,xx,yy);stops.forEach((s,i)=>g.addColorStop(Array.isArray(s)?s[0]:i/(stops.length-1),Array.isArray(s)?s[1]:s));return g}
 rad(x,y,r0,r1,stops){const g=this.c.createRadialGradient(x,y,r0,x,y,r1);stops.forEach((s,i)=>g.addColorStop(Array.isArray(s)?s[0]:i/(stops.length-1),Array.isArray(s)?s[1]:s));return g}
 font(size,family='Be Vietnam Pro',weight=700){if(this.vi&&family==='Lilita One'){family='Be Vietnam Pro';weight=900}return `${weight} ${size}px "${family}",sans-serif`}
 text(t,x,y,size=20,color=P.ink,align='left',family='Be Vietnam Pro',weight=700,max=0,spacing=0){
  const c=this.c;t=String(t);c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;let s=size;c.font=this.font(s,family,weight);
  if('letterSpacing'in c)c.letterSpacing=spacing+'px';
  if(max){while(c.measureText(t).width>max&&s>9){s--;c.font=this.font(s,family,weight)}}
  c.fillText(t,x,y);if('letterSpacing'in c)c.letterSpacing='0px';return s}
 // Chunky outlined title text (banners).
 title(t,x,y,size,fill,outline='#1b2340',align='center',width=0,family='Lilita One'){
  const c=this.c;c.save();c.textAlign=align;c.textBaseline='middle';let s=size;c.font=this.font(s,family,400);
  if(width){while(c.measureText(t).width>width&&s>12){s--;c.font=this.font(s,family,400)}}
  c.lineJoin='round';c.strokeStyle=outline;c.lineWidth=s*.22;c.strokeText(t,x,y+s*.06);c.strokeText(t,x,y);c.fillStyle=fill;c.fillText(t,x,y);c.restore()}
 pill(t,x,y,w,h,bg,fg,size=15,family='Be Vietnam Pro',weight=800){this.rect(x,y,w,h,bg,h/2);this.text(t,x+w/2,y+h/2+1,size,fg,'center',family,weight,w-16)}
 glow(x,y,r,color,alpha=.6){const c=this.c;c.save();c.globalAlpha=alpha;c.fillStyle=this.rad(x,y,0,r,[color,color+'00']);c.fillRect(x-r,y-r,r*2,r*2);c.restore()}

 face(p,x,y,r){
  const c=this.c;const urls=[...new Set([p.avatar,...(p.avatarUrls||[])].filter(Boolean))];let img=null;for(const u of urls){const i=avatarImage(u);if(i){img=i;break}}
  c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();
  if(img){const side=Math.min(img.naturalWidth,img.naturalHeight);c.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,x-r,y-r,r*2,r*2)}
  else{const hue=[...String(p.id||p.name||'?')].reduce((a,ch)=>a+ch.charCodeAt(0)*7,0)%360;c.fillStyle=`hsl(${hue} 45% 48%)`;c.fillRect(x-r,y-r,r*2,r*2);this.text((p.name||'?').trim().slice(0,1).toUpperCase()||'?',x,y+r*.05,r*1.05,'#fff','center')}
  c.restore()}

 // Glass helmet with the viewer's avatar inside.
 helmet(p,x,y,r,tier=p.tier||0){
  const ringCol=['#e3e8f4','#dcc0ff','#ffc93c','#fff0b0'][tier];
  this.circle(x,y+r*.08,r*1.16,'#0b153344');
  this.circle(x,y,r*1.14,ringCol);
  this.ring(x,y,r*1.14,tier===2?'#b8860b':tier===3?'#d49a14':'#9aa7c4',r*.07);
  this.circle(x,y,r,'#0e1a3a');
  this.face(p,x,y,r*.93);
  const c=this.c;c.save();c.beginPath();c.arc(x,y,r*.93,0,Math.PI*2);c.clip();
  c.fillStyle=this.rad(x-r*.35,y-r*.45,0,r*1.3,['#ffffff38','#ffffff00']);c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  c.strokeStyle='#ffffffb0';c.lineWidth=r*.12;c.lineCap='round';c.beginPath();c.arc(x,y,r*.74,3.65,4.45);c.stroke();
  if(tier===1){this.line(x+r*.6,y-r*.85,x+r*.85,y-r*1.45,'#c9a6ff',r*.09);this.circle(x+r*.88,y-r*1.5,r*.17,'#ff7eb6');this.glow(x+r*.88,y-r*1.5,r*.45,'#ff7eb6',.5)}
  if(tier===2){this.star(x,y-r*1.14,r*.26,'#ffc93c','#8a5a00')}
  if(tier===3)this.crown(x,y-r*1.38,r*.9);
 }
 star(x,y,r,fill,stroke){const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}this.poly(pts,fill);if(stroke){const c=this.c;c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
 crown(x,y,w){const h=w*.5;this.poly([[x-w*.5,y+h*.45],[x-w*.56,y-h*.5],[x-w*.25,y-h*.05],[x,y-h*.7],[x+w*.25,y-h*.05],[x+w*.56,y-h*.5],[x+w*.5,y+h*.45]],'#ffcf2e');const c=this.c;c.strokeStyle='#b07a00';c.lineWidth=2;c.stroke();this.circle(x,y-h*.7,w*.07,'#ff5b7f');this.circle(x-w*.56,y-h*.5,w*.06,'#5fe3ff');this.circle(x+w*.56,y-h*.5,w*.06,'#5fe3ff');this.rect(x-w*.5,y+h*.2,w,h*.25,'#ffb300',2)}

 // Chibi astronaut. (x,y) = feet line centre. Helmet radius 28 at k=1.
 astronaut(p,x,y,k=1,{walk=false,name=true,phase=0}={}){
  const c=this.c,t=this.time,tier=p.tier||0;c.save();c.translate(x,y);c.scale(k,k);
  const st=walk&&!this.reduced?Math.sin(t/105+phase):0;const bob=walk?-Math.abs(st)*3:(this.reduced?0:Math.sin(t/650+(p.order||0))*1.2);
  const list=SUITS[tier];const suit=tier===0?'#f3f5fb':list[0];const acc=tier===0?list[(p.order||1)%list.length]:tier===1?'#c86bff':tier===2?'#ffc93c':'#ffffff';
  const dark=tier===2?'#151f42':tier===3?'#c48a12':'#b9c1d6';
  this.ellipse(0,40,25,6,'#1b234022');
  c.translate(0,bob);
  if(this.vi)this.travelerBody(p,tier,st,t);else{
  // backpack
  this.rect(-25,-13,50,34,dark,10);
  // legs + boots
  this.rect(-15,14+st*3,12,22,suit,5);this.rect(3,14-st*3,12,22,suit,5);
  this.rect(-17,31+st*3,15,9,acc,4);this.rect(2,31-st*3,15,9,acc,4);
  // body
  this.rect(-21,-16,42,38,suit,14);this.rect(-21,12,42,6,acc,2);
  this.rect(-9,-6,18,13,'#25304f',3);this.circle(-4,0,2,(Math.floor(t/500+(p.order||0))%2)?P.green:'#2f6b4c');this.circle(1,0,2,'#ffcf3c');this.circle(5,0,2,P.red);
  // arms
  const arm=walk?st*8:0;this.line(-20,-8,-27,12+arm,suit,10);this.line(20,-8,27,12-arm,suit,10);this.circle(-27,15+arm,5.5,acc);this.circle(27,15-arm,5.5,acc);
  if(tier===3){c.save();c.globalAlpha=.9;this.poly([[-20,-14],[20,-14],[26,30],[-26,30]],'#d9364f');c.restore();this.rect(-21,-16,42,30,suit,14);this.rect(-9,-6,18,13,'#25304f',3)}
  }
  this.helmet(p,0,-40,26,tier);
  // Lined up but not checked in for this flight yet: prompt to comment or tap a heart.
  if(p.ready===false&&p.status==='waiting'){const pulse=this.reduced?1:.75+.25*Math.sin(t/300+(p.order||0));c.save();c.globalAlpha=pulse;this.rect(-24,-98,48,22,'#ffffff',11);this.poly([[-5,-77],[5,-77],[0,-70]],'#ffffff');this.text('💬 ♥',0,-86,13,'#d9435a','center','Be Vietnam Pro',800,44);c.restore()}
  c.restore();
  if(name){c.save();c.translate(x,y);c.scale(k,k);const label=String(p.name||'');this.c.font=this.font(12);const w=Math.min(110,Math.max(44,this.c.measureText(label).width+18));
   this.rect(-w/2,47,w,19,tier===3?'#ffd75e':tier===2?'#22305f':'#ffffffee',9.5);this.text(label,0,57,12,tier===2?'#fff2c4':'#26304d','center','Be Vietnam Pro',800,w-10);
   if(p.trips){this.circle(w/2-2,49,9,'#5f8bff');this.text(p.trips,w/2-2,49.5,10,'#fff','center')}c.restore()}
 }

 // Vietnam route: a traveller in everyday clothes pulling a suitcase (avatar head drawn by helmet()).
 // Economy: bright shirt + jeans · Premium: lilac · Business: navy blazer · First class: gold áo dài with red scarf.
 travelerBody(p,tier,st,t){
  const shirts=['#ff7a59','#2fb7a6','#5f8bff','#ff6fa8','#8fd14a','#ffb020'];const shirt=tier===0?shirts[(p.order||1)%shirts.length]:['','#c9a6ff','#22305f','#ffd75e'][tier];const pants=tier===3?'#fff4d8':tier===2?'#1a2448':'#3a5a8a';const bag=['#e85a4a','#9b5cff','#22305f','#d49a14'][tier];
  // suitcase on the right
  this.line(27,-8,30,10,'#5a6070',3);this.rect(26,8,22,28,bag,5);this.rect(26,18,22,3,'#ffffff55');this.circle(30,38,3,'#1b2340');this.circle(44,38,3,'#1b2340');
  // legs + shoes
  this.rect(-14,12+st*3,11,22,pants,5);this.rect(3,12-st*3,11,22,pants,5);this.rect(-16,31+st*3,14,7,'#f4f6fb',3.5);this.rect(2,31-st*3,14,7,'#f4f6fb',3.5);
  // torso
  if(tier===3){this.poly([[-17,-16],[17,-16],[22,34],[-22,34]],shirt);this.line(0,-14,0,30,'#e8b830',2);this.poly([[-17,-16],[-6,-16],[14,14],[6,18]],'#d9364f')}
  else{this.rect(-19,-16,38,34,shirt,12);if(tier===2){this.poly([[-9,-16],[9,-16],[0,4]],'#ffffff');this.line(0,-12,0,2,'#d9364f',3)}else this.rect(-19,10,38,5,'#ffffff55',2)}
  // backpack strap + arms (right hand on the suitcase handle)
  this.line(-12,-14,-6,14,'#1b234055',3);const arm=st*8;this.line(-18,-8,-25,12+arm,shirt,9);this.circle(-25,15+arm,5,'#ffd9b8');this.line(18,-8,27,-8,shirt,9);this.circle(28,-8,5,'#ffd9b8');
 }

 // Crew officer behind the desk. pose: 0 idle, 1 stamp down, 2 wave
 officer(x,y,pose=0){
  const c=this.c,t=this.time;const bob=this.reduced?0:Math.sin(t/620)*2;c.save();c.translate(x,y+bob);
  // torso
  this.rect(-50,10,100,120,'#1d2c63',26);this.poly([[-22,12],[0,48],[22,12]],'#f4f6fb');this.poly([[-9,14],[0,48],[9,14]],P.cyan);
  this.rect(-50,14,22,14,P.gold,6);this.rect(28,14,22,14,P.gold,6);for(const yy of [64,86])this.circle(0,yy,3.5,P.gold);
  this.star(-28,52,7,P.gold);
  // arms
  if(pose===1){this.line(42,24,70,-6,'#1d2c63',18);this.circle(72,-10,11,'#ffd9b8');this.rect(58,-38,28,22,'#7b4a2a',4);this.rect(55,-18,34,8,'#c23b4a',3)}
  else if(pose===2){const w=Math.sin(t/120)*.4;this.line(42,24,62,-14,'#1d2c63',18);c.save();c.translate(64,-18);c.rotate(w);this.circle(0,-6,11,'#ffd9b8');c.restore()}
  else{this.line(42,26,60,58,'#1d2c63',18);this.circle(60,64,11,'#ffd9b8')}
  this.line(-42,26,-60,58,'#1d2c63',18);this.circle(-60,64,11,'#ffd9b8');
  // head
  this.circle(0,-30,44,'#3b2a2e');this.circle(26,-58,16,'#3b2a2e');
  this.circle(0,-20,37,'#ffdcbc');this.circle(-38,-18,8,'#ffdcbc');this.circle(38,-18,8,'#ffdcbc');
  this.poly([[-37,-34],[-20,-58],[10,-60],[37,-36],[20,-44],[-6,-46]],'#3b2a2e');
  const blink=!this.reduced&&(t%4200)<130;
  if(blink){this.line(-17,-18,-9,-18,'#2a2228',3);this.line(9,-18,17,-18,'#2a2228',3)}else{this.circle(-13,-19,4.5,'#2a2228');this.circle(13,-19,4.5,'#2a2228');this.circle(-11.5,-21,1.5,'#fff');this.circle(14.5,-21,1.5,'#fff')}
  this.circle(-24,-7,7,'#ff9f9f88');this.circle(24,-7,7,'#ff9f9f88');
  c.strokeStyle='#b4474f';c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(0,-8,9,.25,Math.PI-.25);c.stroke();
  // cap
  this.rect(-34,-74,68,24,'#1d2c63',8);this.rect(-38,-54,76,7,'#15204a',3);this.rect(-34,-62,68,5,P.gold);this.star(0,-66,7,P.gold);
  // headset
  c.strokeStyle='#2b3350';c.lineWidth=5;c.beginPath();c.arc(0,-26,41,Math.PI*1.08,Math.PI*1.92);c.stroke();
  this.rect(-46,-30,11,20,'#2b3350',5);this.line(-41,-12,-18,2,'#2b3350',3);this.circle(-16,3,4,P.cyan);
  c.restore();
 }

 // look: a destination look object (or a theme id). rot slowly drifts surface features.
 planet(look,x,y,r,rot=0){
  if(typeof look==='string')look=LOOKS[look]||LOOKS.moon;
  if(look.kind==='city')return emblem(this,look,x,y,r,rot);
  const c=this.c,L=look,rnd=seeded(L.id),sq=L.squash||1,tilt=L.ringTilt??-.32;
  this.glow(x,y,r*1.5*Math.max(1,sq*.8),L.glow,.35);
  if(L.tail){c.save();c.globalAlpha=.75;c.fillStyle=this.lin(x,y,x+r*3.2,y-r*.6,[L.tail,L.tail+'00']);c.beginPath();c.moveTo(x,y-r*.8);c.quadraticCurveTo(x+r*2,y-r*1.1,x+r*3.4,y-r*.9);c.quadraticCurveTo(x+r*2,y+r*.2,x,y+r*.8);c.fill();c.restore()}
  const ringPass=(front)=>{if(!L.ring)return;c.save();c.translate(x,y);c.rotate(tilt);const a0=front?0:Math.PI,a1=front?Math.PI:Math.PI*2;
   c.strokeStyle=L.ringColor+(front?'':'aa');c.lineWidth=r*.16;c.beginPath();c.ellipse(0,0,r*1.75*sq,r*.42,0,a0,a1);c.stroke();
   c.strokeStyle=L.ringColor+(front?'99':'55');c.lineWidth=r*.07;c.beginPath();c.ellipse(0,0,r*2.05*sq,r*.5,0,a0,a1);c.stroke();c.restore()};
  ringPass(false);
  c.save();c.translate(x,y);c.scale(sq,1);
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=this.rad(-r*.35,-r*.4,r*.1,r*1.1,[L.a,L.b]);c.fill();
  c.save();c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();
  const drift=(v,span)=>((v+rot*span)%(span*2)+span*2)%(span*2)-span;
  switch(L.type){
   case 'rocky':{
    if(L.patches)for(let i=0;i<6;i++)this.ellipse(drift(-r+rnd()*2*r,r*1.2),-r+rnd()*2*r,r*(.25+rnd()*.3),r*(.15+rnd()*.2),L.c+'88',rnd()*3);
    const n=L.craters||8;for(let i=0;i<n;i++){const cx=drift(-r+rnd()*2*r,r*1.1),cy=-r*.9+rnd()*1.8*r,cr=r*(.05+rnd()*.13);
     this.circle(cx,cy,cr,L.brightCraters?L.c+'cc':L.c+'99');this.circle(cx+cr*.2,cy+cr*.2,cr*.7,L.brightCraters?L.a+'66':L.b+'66');this.circle(cx-cr*.25,cy-cr*.25,cr*.45,'#ffffff22')}
    if(L.bright){this.glow(r*.15,-r*.1,r*.18,L.bright,.9);this.circle(r*.15,-r*.1,r*.05,L.bright)}
    break}
   case 'desert':{for(let i=0;i<8;i++)this.ellipse(drift(-r+rnd()*2.2*r,r*1.2),-r*.7+rnd()*1.5*r,r*(.2+rnd()*.25),r*(.07+rnd()*.08),L.c+'88',rnd()*.6-.3);
    if(L.cap){this.ellipse(0,-r*.95,r*.48,r*.17,'#fff3ec');this.ellipse(0,r*.97,r*.35,r*.12,'#fff3ecbb')}break}
   case 'gas':{const B=L.bands||[L.a,L.b];for(let i=0;i<14;i++){const yy=-r+i*r/7,h=r/7+1;c.fillStyle=B[i%B.length]+'cc';c.beginPath();c.moveTo(-r,yy);for(let xx=-r;xx<=r;xx+=r/6)c.lineTo(xx,yy+Math.sin(xx/r*4+i+rot*.6)*r*.025);c.lineTo(r,yy+h);c.lineTo(-r,yy+h);c.fill()}
    if(L.spot){const sx=drift(-r*.3,r*1.1);this.ellipse(sx,r*.28,r*.22,r*.12,L.spot+'dd');this.ellipse(sx,r*.28,r*.13,r*.06,'#ffffff33')}break}
   case 'clouds':{c.lineCap='round';for(let i=0;i<9;i++){const yy=-r+rnd()*2*r;c.strokeStyle=(i%2?L.c:L.a)+'88';c.lineWidth=r*(.08+rnd()*.12);c.beginPath();const x0=drift(-r*1.2+rnd()*r,r*1.2);c.moveTo(x0,yy);c.bezierCurveTo(x0+r*.5,yy-r*.25,x0+r*1,yy+r*.25,x0+r*1.6,yy);c.stroke()}break}
   case 'ice':{if(L.stripes){c.lineCap='round';for(let i=0;i<4;i++){c.strokeStyle=L.c+'cc';c.lineWidth=r*.05;c.beginPath();c.moveTo(-r*.6+i*r*.25,r*.35);c.quadraticCurveTo(-r*.4+i*r*.25,r*.6,-r*.2+i*r*.25,r*.95);c.stroke()}}
    c.strokeStyle=L.c+'bb';c.lineWidth=Math.max(1,r*.025);for(let i=0;i<11;i++){let px=drift(-r+rnd()*2*r,r*1.1),py=-r+rnd()*2*r;c.beginPath();c.moveTo(px,py);for(let k=0;k<4;k++){px+=(rnd()-.3)*r*.5;py+=(rnd()-.5)*r*.35;c.lineTo(px,py)}c.stroke()}break}
   case 'volcanic':{for(let i=0;i<14;i++){const cx=drift(-r+rnd()*2*r,r*1.1),cy=-r+rnd()*2*r,cr=r*(.05+rnd()*.1);this.circle(cx,cy,cr*1.6,(i%3?'#b8741a':'#fff8c0')+'77');this.circle(cx,cy,cr,i%2?L.c:'#3a2410')}break}
   case 'lava':{c.lineCap='round';for(let i=0;i<12;i++){let px=drift(-r+rnd()*2*r,r*1.1),py=-r+rnd()*2*r;c.strokeStyle=L.c;c.lineWidth=r*(.02+rnd()*.04);c.shadowColor=L.c;c.shadowBlur=r*.15;c.beginPath();c.moveTo(px,py);for(let k=0;k<4;k++){px+=(rnd()-.4)*r*.45;py+=(rnd()-.5)*r*.35;c.lineTo(px,py)}c.stroke()}c.shadowBlur=0;for(let i=0;i<5;i++)this.circle(drift(-r+rnd()*2*r,r*1.1),-r+rnd()*2*r,r*.08,'#ffd27a');break}
   case 'ocean':{if(L.c)for(let i=0;i<6;i++){const cx=drift(-r+rnd()*2.2*r,r*1.2),cy=-r*.7+rnd()*1.4*r;this.ellipse(cx,cy,r*(.18+rnd()*.25),r*(.1+rnd()*.18),L.c,rnd()*2);this.ellipse(cx+r*.08,cy-r*.05,r*.1,r*.06,'#ffffff22')}
    c.lineCap='round';for(let i=0;i<7;i++){const yy=-r+rnd()*2*r,x0=drift(-r*1.1+rnd()*r,r*1.2)*1;c.strokeStyle='#ffffffaa';c.lineWidth=r*(.04+rnd()*.06);c.beginPath();c.moveTo(x0,yy);c.quadraticCurveTo(x0+r*.4,yy-r*.12,x0+r*.9,yy);c.stroke()}
    this.ellipse(0,-r*.96,r*.42,r*.14,'#ffffffdd');break}
   case 'heart':{for(let i=0;i<6;i++)this.circle(-r+rnd()*2*r,-r+rnd()*2*r,r*(.06+rnd()*.08),L.b+'88');
    const hx=r*.12,hy=r*.18,hs=r*.48;c.fillStyle=L.c;c.beginPath();c.moveTo(hx,hy+hs*.9);c.bezierCurveTo(hx-hs*1.3,hy+hs*.1,hx-hs*.8,hy-hs*.9,hx,hy-hs*.35);c.bezierCurveTo(hx+hs*.8,hy-hs*.9,hx+hs*1.3,hy+hs*.1,hx,hy+hs*.9);c.fill();break}
  }
  c.fillStyle=this.rad(-r*.45,-r*.5,r*.4,r*1.5,['#00000000',[.6,'#00000022'],[1,'#000000aa']]);c.fillRect(-r,-r,r*2,r*2);c.restore();
  if(L.atmo){c.strokeStyle=L.atmo+'88';c.lineWidth=r*.06;c.beginPath();c.arc(0,0,r*1.02,0,Math.PI*2);c.stroke()}
  c.restore();
  ringPass(true);
 }
 // Distant host star of an exoplanet.
 sun(x,y,r,color){this.glow(x,y,r*5,color,.45);this.glow(x,y,r*2.2,color,.8);this.circle(x,y,r,'#fffaf0');this.circle(x,y,r*.8,color+'55')}

 // Rocket standing on (x,y) = bottom of the engine bells. Height ~ 330*s.
 rocket(x,y,s,accent,{door=0,shake=0}={}){
  const c=this.c;c.save();c.translate(x+shake*(Math.random()-.5),y);c.scale(s,s);
  const body=this.lin(-34,0,34,0,['#aab3c9',[.35,'#ffffff'],[.7,'#e7ebf4'],[1,'#98a2bb']]);
  const boost=this.lin(-12,0,12,0,['#aab3c9',[.4,'#ffffff'],[1,'#9aa4bd']]);
  for(const sx of [-46,46]){c.save();c.translate(sx,0);this.poly([[-10,0],[10,0],[7,-12],[-7,-12]],'#4a5370');this.rect(-12,-140,24,128,boost,6);this.poly([[-12,-140],[0,-172],[12,-140]],accent);this.poly([[sx>0?12:-12,-12],[sx>0?24:-24,4],[sx>0?12:-12,-46]],accent);this.rect(-12,-60,24,5,accent);c.restore()}
  this.poly([[-24,0],[24,0],[16,-20],[-16,-20]],'#3f4763');this.rect(-22,-6,44,6,'#2c3349',2);
  this.rect(-34,-262,68,244,body,10);
  this.rect(-34,-170,68,22,accent);this.rect(-34,-148,68,4,'#ffffff');
  c.save();c.translate(0,-120);c.rotate(-Math.PI/2);this.text('SKYPORT',0,0,15,'#5d6886','center','Barlow Condensed',800,140,3);c.restore();
  // nose
  c.beginPath();c.moveTo(-34,-262);c.bezierCurveTo(-34,-310,-10,-345,0,-352);c.bezierCurveTo(10,-345,34,-310,34,-262);c.closePath();c.fillStyle=body;c.fill();
  c.save();c.clip();this.rect(-40,-360,80,46,accent);c.restore();
  // windows
  for(const wy of [-238,-212]){this.circle(0,wy,10,'#6c7799');this.circle(0,wy,7.5,this.rad(-3,wy-3,1,9,['#bff4ff','#2a6bb3']))}
  // crew door
  this.rect(-24,-288,16,26,door>0?'#ffe9a8':'#c9d0e2',4);if(door>0)this.glow(-16,-275,30,'#ffd36b',.5*door);
  this.line(-34,-30,34,-30,'#00000018',3);
  c.restore();
 }
 flame(x,y,len,w,t){
  const c=this.c;const f=this.reduced?1:1+Math.sin(t/30)*.08+Math.sin(t/17)*.06;len*=f;
  this.glow(x,y+len*.3,len*.9,'#ffb347',.55);
  c.fillStyle=this.lin(x,y,x,y+len,['#fff7d6','#ffd23f',[.55,'#ff7a1a'],[1,'#ff3d0000']]);c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w*1.1,y+len*.45,x,y+len);c.quadraticCurveTo(x+w*1.1,y+len*.45,x+w,y);c.closePath();c.fill();
  c.fillStyle=this.lin(x,y,x,y+len*.6,['#ffffff','#bff6ff',[1,'#5fe3ff00']]);c.beginPath();c.moveTo(x-w*.45,y);c.quadraticCurveTo(x-w*.4,y+len*.3,x,y+len*.6);c.quadraticCurveTo(x+w*.4,y+len*.3,x+w*.45,y);c.closePath();c.fill();
 }
 puff(x,y,r,alpha=.8,tint='#eef1f8'){const c=this.c;c.save();c.globalAlpha=alpha;this.circle(x,y,r,tint);this.circle(x-r*.5,y+r*.2,r*.7,tint);this.circle(x+r*.55,y+r*.15,r*.65,tint);this.circle(x+r*.1,y-r*.35,r*.6,'#ffffff');c.restore()}
 seat(x,y,w,h,color,shade){this.rect(x,y,w,h,shade,w*.25);this.rect(x+w*.08,y+h*.06,w*.84,h*.7,color,w*.22);this.rect(x-w*.06,y+h*.62,w*1.12,h*.32,shade,w*.15)}
}
