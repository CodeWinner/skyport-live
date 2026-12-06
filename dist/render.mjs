import {Kit,P,theme,clamp,ease,back} from './kit.mjs';
import {cabinScene,takeoffScene,arrivalScene} from './scenes.mjs';
import {str} from './i18n.mjs';
import {scenery,airplane} from './vietnam.mjs';

const W=720,H=1280,WIN_TOP=250,WIN_BOT=640;
const PHASE_MS={final:8500,cabin:9000,takeoff:9000,arrival:6500};
// Lanes (cubic bezier) the queue stands on, from the desk down to the floor edge.
const LANES={eco:[[272,915],[268,1040],[220,1130],[96,1215]],vip:[[448,915],[452,1040],[500,1130],[628,1215]]};
const bez=(L,t)=>{const u=1-t;return [0,1].map(k=>u*u*u*L[0][k]+3*u*u*t*L[1][k]+3*u*t*t*L[2][k]+t*t*t*L[3][k])};
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};

export class Renderer extends Kit{
 constructor(canvas){super(canvas);this.offset=0;this.last=null;this.stars=null;this.flapFrom=null;
  if(document.fonts)for(const f of ['400 40px "Lilita One"','800 30px "Barlow Condensed"','700 20px "Be Vietnam Pro"','800 20px "Be Vietnam Pro"'])document.fonts.load(f).catch(()=>{})}
 // Pre-rendered starfield (shared by every scene).
 starLayer(){if(this.stars)return this.stars;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<420;i++){const x=r()*W,y=r()*H,s=r();g.globalAlpha=.25+s*.75;g.fillStyle=s>.93?'#ffe9b0':s>.85?'#b9d4ff':'#ffffff';g.beginPath();g.arc(x,y,s>.96?1.8:s>.7?1.1:.7,0,Math.PI*2);g.fill()}
  return this.stars=cv}
 phaseT(s){const d=PHASE_MS[s.phase]||1;return clamp(1-(s.deadline-this.now)/d)}
 phaseMs(s){const d=PHASE_MS[s.phase]||0;return d-(s.deadline-this.now)}
 user(s,id){return s.users.find(p=>p.id===id)}
 byName(s,name){return s.users.find(p=>p.name===name)||{name}}

 draw(s){
  if(!s)return;
  if(s!==this.last){if(this.last&&this.last.destination?.name!==s.destination?.name)this.flapFrom={name:this.last.destination.name,at:Date.now()};this.last=s;this.offset=s.now-Date.now()}
  this.state=s;this.vi=s.tour==='vietnam'||s.tour==='world';this.S=str(s);this.now=s.paused?s.now:Date.now()+this.offset;this.time=s.paused?s.now:Date.now();
  const c=this.c;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
  if(s.phase==='cabin')cabinScene(this,s);
  else if(s.phase==='takeoff')takeoffScene(this,s);
  else if(s.phase==='arrival')arrivalScene(this,s);
  else{if(this.vi)this.apronView(s);else this.windowView(s);this.floor(s);this.people(s);this.board(s);this.overlays(s);this.ticket(s)}
  this.effects(s);this.ticker(s);
  if(s.paused){this.rect(0,0,W,H,'#08102acc');this.title(this.S.paused,360,620,72,P.gold);this.text(this.S.pausedSub,360,690,20,'#cfd8f5','center')}
 }

 // ------------------------------------------------------------------ departures board
 board(s){
  const T=theme(s),c=this.c,left=s.deadline-this.now,S=this.S;
  this.rect(14,16,692,230,'#00000033',26);
  this.rect(14,12,692,230,this.lin(0,12,0,242,['#1a2858','#0c1434']),24);
  this.stroke(15,13,690,228,'#5fe3ff55',2,24);
  this.rect(26,24,6,206,this.lin(0,24,0,230,[P.cyan,P.purple]),3);
  this.text(S.boardTitle,44,40,15,'#8fb1e6','left','Barlow Condensed',700,0,2.5);
  // status chip
  let label,col;
  if(s.phase==='boarding'){label=`${S.nowBoarding} · ${mmss(left)}`;col=P.green}
  else if(s.phase==='lastcall'){label=`${S.lastCall} · ${mmss(left)}`;col='#ff6b5b'}
  else{label=S.closing;col=P.gold}
  const blink=s.phase==='lastcall'&&!this.reduced?(Math.floor(this.time/400)%2?1:.35):1;
  c.save();c.globalAlpha=blink;this.circle(478,40,6,col);this.glow(478,40,16,col,.6);c.restore();
  this.text(label,492,41,19,col,'left','Barlow Condensed',800,200,1);
  // split-flap destination
  // Split-flap cells: 9 by default, more (narrower) for long names such as BUÔN MA THUỘT.
  const chars=[...s.destination.name],n=Math.max(9,chars.length),cw=396/n,name=chars.concat(Array(n-chars.length).fill(' ')),flip=this.flapFrom&&Date.now()-this.flapFrom.at<1400;const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // World route: slightly shorter cells leave room for the small country line under the name.
  const fh=s.destination.countryEn?54:62,fm=58+fh/2;
  for(let i=0;i<n;i++){const x=42+i*cw;this.rect(x,58,cw-4,fh,'#24305a',6);this.rect(x,58,cw-4,fh/2-1,'#2c3a6b',6);this.line(x+2,fm,x+cw-6,fm,'#0a1230',2);
   let ch=name[i];if(flip&&Date.now()-this.flapFrom.at<300+i*110)ch=A[Math.floor(this.time/45+i*7)%26];this.text(ch===' '?'':ch,x+(cw-4)/2,fm+2,Math.min(fh*.68,cw*1.05),'#fff7e2','center','Barlow Condensed',800)}
  if(s.destination.countryEn)this.text(`${s.destination.countryEn}  ·  ${s.destination.iata}`,44,127,12,'#8fd8ff','left','Be Vietnam Pro',700,400,1.2);
  this.text(S.mission,462,66,14,'#7f93c4','left','Barlow Condensed',700,0,1.5);this.text(s.destination.flight,462,100,36,P.gold,'left','Barlow Condensed',800,120);
  this.text(S.gate,612,66,14,'#7f93c4','left','Barlow Condensed',700,0,1.5);this.text(s.destination.gate,612,100,36,'#ffffff','left','Barlow Condensed',800,80);
  // fuel / boarded bar
  const k=clamp(s.boarded.length/Math.max(1,s.capacity));
  this.text(S.boarded,44,146,15,'#8fb1e6','left','Barlow Condensed',700,100,1.5);this.text(`${s.boarded.length} / ${s.capacity}`,150,146,24,'#ffffff','left','Barlow Condensed',800);
  this.rect(256,139,420,14,'#232f5a',7);this.rect(256,139,Math.max(14,420*k),14,this.lin(256,0,676,0,[P.cyan,P.purple,P.gold]),7);
  for(let i=1;i<10;i++)this.line(256+i*42,141,256+i*42,151,'#0c143455',2);
  c.save();c.translate(256+420*k,146);c.rotate(Math.PI/2);this.poly([[0,-14],[7,4],[0,1],[-7,4]],'#ffffff');c.restore();
  // priority lines
  this.text(S.priority,44,174,15,P.gold,'left','Barlow Condensed',800,0,1.5);
  const vip=s.queue.filter(p=>p.tier>0),eco=s.queue.filter(p=>!p.tier);
  const row=(y,p,txt,right,col)=>{this.rect(40,y-13,640,26,'#1b2752',6);if(p)this.helmet(p,56,y,9,p.tier);this.text(txt,72,y+1,15,col,'left','Be Vietnam Pro',700,480);this.text(right,668,y+1,13,'#8fb1e6','right','Barlow Condensed',700)};
  const top=vip[0];row(198,top,top?`★ ${top.name} · ${S.tiers[top.tier]}`:S.giftFirst,vip.length>1?S.more(vip.length-1):'',top?'#ffe7a3':'#c9d3f2');
  const ne=eco[0];const wait=ne?Math.max(0,(vip.length+(s.service?1:0))*5.35):0;
  row(226,ne,ne?(ne.ready?S.boardIn(ne.name,mmss(wait*1000)):S.checkInName(ne.name)):S.checkIn,eco.length>1?S.more(eco.length-1):'',ne?'#d8e3ff':'#c9d3f2');
 }

 // ------------------------------------------------------------------ window onto the launch pad
 windowView(s){
  const c=this.c,T=theme(s),t=this.reduced?0:this.time/1000;
  c.save();c.beginPath();c.rect(0,WIN_TOP,W,WIN_BOT-WIN_TOP);c.clip();
  c.fillStyle=this.lin(0,WIN_TOP,0,WIN_BOT,[T.sky[0],[.6,T.sky[1]],[1,T.sky[2]]]);c.fillRect(0,WIN_TOP,W,WIN_BOT-WIN_TOP);
  c.globalAlpha=.9;c.drawImage(this.starLayer(),0,0,W,400,0,WIN_TOP,W,400);c.globalAlpha=1;
  for(let i=0;i<14;i++){const x=(i*173)%W,y=WIN_TOP+12+(i*61)%220,a=.5+.5*Math.sin(t*2+i*1.7);c.globalAlpha=a;this.line(x-5,y,x+5,y,'#dff1ff',1.2);this.line(x,y-5,x,y+5,'#dff1ff',1.2);c.globalAlpha=1}
  this.glow(140,330,260,T.glow,.18);if(T.nebula){this.glow(380,300,240,T.nebula,.16);this.glow(60,520,180,T.nebula,.1)}if(T.sun)this.sun(340,292,7,T.sun);
  if(!this.reduced){const m=(t%9)/9;if(m<.12){const x=40+m*3000,y=WIN_TOP+20+m*700;const g=this.lin(x-90,y-30,x,y,['#ffffff00','#ffffff']);this.line(x-90,y-30,x,y,g,2)}}
  this.planet(theme(s),150,372,76,t);
  // distant ridge + city lights of the spaceport
  this.poly([[0,560],[70,532],[150,548],[230,520],[320,546],[420,528],[520,552],[620,530],[720,548],[720,640],[0,640]],'#141b3d');
  for(let i=0;i<40;i++){const x=(i*97)%700+8,y=566+(i*13)%30;c.globalAlpha=.5+.5*Math.sin(t*1.5+i);this.circle(x,y,1.4,i%5?'#ffd98a':'#8fe8ff');c.globalAlpha=1}
  // searchlights
  for(const [bx,ph] of [[380,0],[700,2]]){const a=-Math.PI/2+Math.sin(t*.4+ph)*.35;c.save();c.globalAlpha=.16;c.fillStyle=this.lin(bx,600,bx+Math.cos(a)*380,600+Math.sin(a)*380,['#e8f6ff','#e8f6ff00']);c.beginPath();c.moveTo(bx,600);c.lineTo(bx+Math.cos(a-.07)*420,600+Math.sin(a-.07)*420);c.lineTo(bx+Math.cos(a+.07)*420,600+Math.sin(a+.07)*420);c.closePath();c.fill();c.restore()}
  // launch pad deck
  this.rect(0,602,W,40,'#232a48');this.rect(0,600,W,5,'#3c4775');for(let i=0;i<18;i++)this.poly([[i*42,606],[i*42+20,606],[i*42+12,612],[i*42-8,612]],'#ffc93c88');
  // tower
  const tx=532,top=318;this.rect(tx-16,top,32,284,'#3a4470');for(let y=top;y<600;y+=24){this.line(tx-16,y,tx+16,y+24,'#5b6799',2);this.line(tx+16,y,tx-16,y+24,'#5b6799',2)}
  this.rect(tx-22,top-8,44,10,'#4d5a90',3);this.line(tx,top-8,tx,top-30,'#8b97c7',3);
  if(Math.floor(this.time/700)%2)this.glow(tx,top-32,14,'#ff4f5e',.9);this.circle(tx,top-32,3,'#ff4f5e');
  // crew access arm swings away in final boarding
  const swing=s.phase==='final'?ease(this.phaseT(s)*2.4):0;
  c.save();c.translate(tx+16,398);c.rotate(-swing*1.1);this.rect(0,-7,44,14,'#56639a',3);this.rect(36,-10,10,20,'#7b88bd',3);c.restore();
  // elevator car rides up for each boarding passenger
  // elevator car carries the newest boarded passenger up to the crew arm, then returns
  const ev=[...s.events].reverse().find(e=>e.type==='board');let ey=588,rider=null;
  if(ev){const a=(this.now-ev.at)/1000;if(a<2.2){ey=588-184*ease(a/2.2);rider=this.user(s,ev.id)}else if(a<2.8)ey=404;else if(a<5)ey=404+184*ease((a-2.8)/2.2)}
  this.rect(tx-13,ey-24,26,24,'#ffd36b',4);this.rect(tx-10,ey-21,20,18,'#fff3c9',3);if(rider)this.helmet(rider,tx,ey-12,7,rider.tier);
  // rocket
  const vent=s.phase==='final'?1:s.phase==='lastcall'?.7:.4;
  this.rocket(600,600,.86,T.accent,{door:s.service?.stage==='walk'?1:0});
  if(!this.reduced){for(let i=0;i<7;i++){const k=((t*.35+i/7)%1);this.puff(560+(i%2?90:-10)+k*(i%2?40:-50),598-k*30,8+k*22,(1-k)*.55*vent)}}
  c.restore();
  this.windowFrame();
 }
 windowFrame(){const c=this.c;
  this.rect(0,WIN_TOP-4,W,10,'#2a3566');this.rect(0,WIN_BOT-14,W,16,this.lin(0,WIN_BOT-14,0,WIN_BOT+2,['#c9d2ec','#8d98bf']));
  for(const x of [236,472]){this.rect(x-4,WIN_TOP,8,WIN_BOT-WIN_TOP-12,'#2a3566');this.rect(x-1,WIN_TOP,2,WIN_BOT-WIN_TOP-12,'#5fe3ff44')}
  c.save();c.globalAlpha=.06;for(const x of [60,300,530]){this.poly([[x,WIN_TOP],[x+70,WIN_TOP],[x-60,WIN_BOT],[x-130,WIN_BOT]],'#ffffff')}c.restore();
 }

 // ------------------------------------------------------------------ Vietnam route: window onto the apron and the city
 apronView(s){
  const c=this.c,T=theme(s),t=this.reduced?0:this.time/1000,APRON=566;
  c.save();c.beginPath();c.rect(0,WIN_TOP,W,WIN_BOT-WIN_TOP);c.clip();
  scenery(this,T,0,WIN_TOP,W,APRON-WIN_TOP+24,t);
  // apron: concrete, taxi line, a few ground lights
  this.rect(0,APRON,W,WIN_BOT-APRON,this.lin(0,APRON,0,WIN_BOT,['#8a93a6','#5d667a']));this.rect(0,APRON,W,3,'#b8c0d0');
  c.save();c.setLineDash([22,16]);this.line(0,612,W,604,'#ffd23f',3);c.restore();
  for(let i=0;i<12;i++){const x=i*64+20;this.circle(x,APRON+6,2.5,i%2?'#5fe3ff':'#ffd23f')}
  // airliner parked nose-left at the gate; door glows while a passenger walks the jet bridge
  const walking=s.service?.stage==='walk';const px=468,py=548,ps=.7;
  airplane(this,px,py,ps,T.accent,{dir:-1,door:walking?1:0,time:this.time});
  // jet bridge to the front door, pulled back in final boarding
  const swing=s.phase==='final'?ease(this.phaseT(s)*2.4):0;const doorX=px-118*ps-6,ex=doorX-swing*90,by=py-14;
  this.rect(0,by-24,ex,36,'#4a5672',3);for(let x=6;x<ex-16;x+=18)this.rect(x,by-24,3,36,'#3a4560');this.rect(0,by-24,ex,5,'#6a7898');this.rect(0,by+8,ex,4,'#2a3248');for(let x=30;x<ex-30;x+=70)this.rect(x,by-15,30,14,'#9ad4ff',3);this.rect(ex-16,by-28,20,44,'#6a7898',4);this.rect(ex-4,by-22,6,32,'#2a3248',2);
  for(const x of [ex*.4,ex*.75])if(x>20){this.rect(x-4,by+12,8,APRON+30-by-12,'#7a8498');this.circle(x-6,APRON+30,5,'#2a2e38');this.circle(x+6,APRON+30,5,'#2a2e38')}
  const ev=[...s.events].reverse().find(e=>e.type==='board');if(ev){const a=(this.now-ev.at)/1000;if(a<2.4){const rider=this.user(s,ev.id);if(rider){const k=ease(a/2.4);c.save();c.globalAlpha=1-clamp((a-2)/.4);this.helmet(rider,20+(ex-40)*k,by-6,8,rider.tier);c.restore()}}}
  // baggage tug with two carts drives along the apron
  if(!this.reduced){const bx=((this.time/40)%(W+240))-120;this.rect(bx,616,30,16,'#ffc93c',4);this.rect(bx+4,610,14,8,'#2a3a5a',2);for(let i=1;i<3;i++){this.rect(bx-i*40,618,34,14,'#4a6aa0',3);this.rect(bx-i*40+4,610,26,9,['#e85a4a','#2fb7a6'][i-1],2)}for(let i=0;i<3;i++){this.circle(bx+8-i*40,633,4,'#1b2340');this.circle(bx+24-i*40,633,4,'#1b2340')}}
  c.restore();
  this.windowFrame();
 }

 // ------------------------------------------------------------------ terminal floor
 floor(s){
  const c=this.c,t=this.reduced?0:this.time,S=this.S;
  this.rect(0,640,W,H-640,this.lin(0,640,0,H,['#e9edf9','#dce2f3']));
  c.save();c.globalAlpha=.55;for(let i=-6;i<=6;i++)this.line(360+i*60,660,360+i*150,H,'#cfd6ea',1.5);for(let i=0;i<9;i++){const y=680+Math.pow(i,1.45)*38;this.line(0,y,W,y,'#cfd6ea',1.5)}c.restore();
  this.rect(0,640,W,8,'#a7b2d6');this.rect(0,646,W,2,'#5fe3ff');
  // zone tabs
  const vipN=s.queue.filter(p=>p.tier>0).length,ecoN=s.queue.length-vipN;
  this.pill(S.cafe,10,656,150,30,'#8a5a44','#fff2dd',13);
  this.pill(S.economy,186,656,160,30,P.teal,'#ffffff',15);this.pill(String(ecoN),172,650,36,24,'#0f6e64','#fff',13);
  this.pill(S.priorityLane,372,656,160,30,P.gold,'#3a2a00',15);this.pill(String(vipN),518,650,36,24,'#d9435a','#fff',13);
  this.pill(S.lounge,560,656,150,30,'#1d2c63',P.gold,13);
  // café
  this.rect(8,700,152,150,'#f6e3cf',18);this.stroke(8,700,152,150,'#d7b597',3,18);
  for(const [x,y] of [[48,770],[120,770]]){this.ellipse(x,y+24,26,8,'#00000014');this.rect(x-3,y,6,24,'#a77c5e');this.ellipse(x,y,28,9,'#c99a74');const fl=this.reduced?0:Math.sin(t/500+x)*4;this.rect(x-6,y-22+fl,12,12,'#ffffff',3);this.circle(x+8,y-16+fl,4,'#ffffff');c.save();c.globalAlpha=.5;this.line(x-2,y-28+fl,x-4,y-38+fl,'#b98c6b',2);c.restore()}
  this.text(S.cafeSign,84,838,10,'#a27a5c','center','Barlow Condensed',700,0,1.5);
  // lounge
  this.rect(560,700,152,150,'#1d2c63',18);this.stroke(560,700,152,150,P.gold,3,18);
  c.save();c.beginPath();c.roundRect(574,712,124,48,24);c.clip();if(this.vi)scenery(this,theme(s),574,712,124,48,0);else{c.drawImage(this.starLayer(),0,0,124,48,574,712,124,48);this.planet(theme(s),668,742,20,0)}c.restore();this.stroke(574,712,124,48,'#9aa7d6',3,24);
  for(let i=0;i<3;i++)this.seat(574+i*42,782,34,44,'#2e4590','#22336d');
  // airlock to the pad
  const walking=s.service?.stage==='walk';const open=walking?1:0;
  this.rect(486,700,68,86,'#3a4470',10);this.rect(492,706,56,80,open?'#ffe9a8':'#58669d',8);
  if(!open){this.line(520,708,520,784,'#2a3566',3)}else this.glow(520,746,60,'#ffd36b',.45);
  this.rect(486,692,68,14,'#ffc93c',4);for(let i=0;i<5;i++)this.poly([[490+i*13,692],[497+i*13,692],[492+i*13,706],[485+i*13,706]],'#1b2340');
  this.pill(S.padGate(s.destination.gate),480,672,80,20,'#0c1434',P.gold,11,'Barlow Condensed',800);
  // queue lanes with moving chevrons
  for(const [key,col,edge] of [['eco','#7fd9cf','#31b3a5'],['vip','#ffd76a','#f0b31d']]){const L=LANES[key];c.save();c.lineCap='round';c.strokeStyle=edge;c.lineWidth=150;c.beginPath();c.moveTo(...L[0]);c.bezierCurveTo(...L[1],...L[2],...L[3]);c.stroke();c.strokeStyle=col;c.lineWidth=136;c.stroke();c.restore();
   for(let i=0;i<14;i++){const k=((i/14)+(this.reduced?0:-t/9000))%1;const kk=k<0?k+1:k;const [x,y]=bez(L,kk),[x2,y2]=bez(L,Math.max(0,kk-.01));const a=Math.atan2(y2-y,x2-x);c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=.45;this.poly([[8,0],[-4,-9],[-1,0],[-4,9]],'#ffffff');c.restore()}}
  // desk + officer
  const svc=s.service,age=svc?this.now-svc.start:0;const pose=svc&&svc.stage==='stamp'&&age<1900?1:this.recentSpeech(s)?2:0;
  this.officer(360,742,pose);
  this.rect(176,786,368,26,this.lin(0,786,0,812,['#f4f6fb','#b9c2dd']),9);
  this.rect(190,808,340,104,'#1b2858',14);this.rect(200,818,154,84,'#1fb8a7',10);this.rect(366,818,154,84,'#ffc93c',10);
  this.text(S.economy,277,846,26,'#ffffff','center','Barlow Condensed',800,140);this.text(S.priorityLane,443,846,26,'#3a2a00','center','Barlow Condensed',800,140);
  this.text(S.laneEco,277,880,13,'#d8fff9','center','Barlow Condensed',700,140,1);this.text(S.laneVip,443,880,13,'#6b4b00','center','Barlow Condensed',700,140,1);
  this.rect(340,790,40,12,'#0c1434',3);this.rect(345,793,30,6,svc?(Math.floor(this.time/200)%2?'#ffb135':'#ffe08a'):P.green,2);
  // hologram projector
  const hx=226,hy=760;c.save();c.globalAlpha=.35;c.fillStyle=this.lin(hx,hy+26,hx,hy-40,['#5fe3ff','#5fe3ff00']);c.beginPath();c.moveTo(hx-8,hy+26);c.lineTo(hx-34,hy-34);c.lineTo(hx+34,hy-34);c.lineTo(hx+8,hy+26);c.fill();c.restore();
  c.save();c.globalAlpha=.85;this.planet(theme(s),hx,hy-24,17,t/1000);c.restore();this.rect(hx-14,hy+22,28,8,'#3a4470',3);
  // gift legend
  this.rect(246,1114,228,110,'#0c1434e6',16);this.stroke(246,1114,228,110,'#ffc93c88',2,16);
  this.text(S.upgrade,360,1132,13,P.gold,'center','Barlow Condensed',800,0,1.5);
  [['1+',S.legend[0],'#c86bff'],['10+',S.legend[1],P.gold],['99+',S.legend[2],'#ffe27a'],['299+',S.legend[3],P.cyan]].forEach(([a,b,col],i)=>{const y=1154+i*20;this.circle(266,y,5,col);this.text(a,278,y,15,'#ffffff','left','Barlow Condensed',800);this.text(b,318,y,14,'#cfd8f5','left','Be Vietnam Pro',600,148)});
 }
 recentSpeech(s){const sp=this.S.speech;return [...s.events].reverse().find(e=>sp[e.type]&&this.now-e.at<2200)}

 // ------------------------------------------------------------------ passengers
 people(s){
  const cafe=s.users.filter(p=>p.cafe&&p.status==='waiting').slice(0,4);cafe.forEach((p,i)=>this.astronaut(p,[34,84,134,60][i],[812,812,812,768][i],.5));
  const lounge=s.users.filter(p=>p.status==='boarded'&&p.tier>1).slice(-3);lounge.forEach((p,i)=>this.astronaut(p,591+i*42,816,.5,{name:false}));
  const eco=s.queue.filter(p=>!p.tier).slice(0,8),vip=s.queue.filter(p=>p.tier).slice(0,7);
  // Walking: every passenger keeps a displayed position that walks toward its slot, so moving up the
  // queue, switching lane after a gift and stepping up to the desk are animated instead of popping.
  const gap=this.time-(this.walkClock??-1e9),dt=s.paused?0:clamp(gap,0,100);const snap=this.reduced||gap>600||!this.walkers;
  this.walkClock=this.time;if(!this.walkers)this.walkers=new Map();const W8=this.walkers;
  const go=(p,tx,ty,tk,from)=>{let m=W8.get(p.id);if(!m||snap){const o=snap||!from?[tx,ty]:from;m={x:o[0],y:o[1],k:tk,moving:false};W8.set(p.id,m)}
   const dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy),step=Math.max(.15,d/1500)*dt;
   if(d<=step||d<.5){m.x=tx;m.y=ty;m.moving=false}else{m.x+=dx/d*step;m.y+=dy/d*step;m.moving=true}
   m.k+=(tk-m.k)*Math.min(1,dt/220);m.seen=this.time;return m};
  const tail=L=>{const [x,y]=bez(L,1);return [x,y+60]};
  const list=[];
  eco.forEach((p,i)=>{const [x,y]=bez(LANES.eco,.34+i*.094);list.push([p,go(p,x+(i%2?-14:14),y+16,.84-i*.02,tail(LANES.eco))])});
  vip.forEach((p,i)=>{const [x,y]=bez(LANES.vip,.34+i*.11);list.push([p,go(p,x+(i%2?14:-14),y+16,.86-i*.02,tail(LANES.vip))])});
  const svc=s.service;let me=null;
  if(svc&&svc.stage!=='walk'){const p=this.user(s,svc.id)||svc;const head=bez(svc.tier?LANES.vip:LANES.eco,.34);me=[p,go(p,svc.tier?448:272,948,.98,[head[0],head[1]+16])];list.push(me)}
  list.sort((a,b)=>a[1].y-b[1].y).forEach(([p,m],i)=>this.astronaut(p,m.x,m.y,m.k,{walk:m.moving,phase:p.order||i}));
  for(const [id,m] of W8)if(this.time-m.seen>1500)W8.delete(id);
  if(svc?.stage==='walk'){const p=this.user(s,svc.id)||svc;const age=this.now-svc.start;const k=clamp((age-2600)/2100);const sx=svc.tier?448:272,sy=948,ex=520,ey=778;const e=ease(k);const x=sx+(ex-sx)*e,y=sy+(ey-sy)*e;W8.delete(svc.id);c_alpha(this.c,1-clamp((k-.8)/.2),()=>this.astronaut(p,x,y,.95-.45*e,{walk:true,name:k<.6}))}
 }

 // ------------------------------------------------------------------ boarding pass
 ticket(s){
  const svc=s.service;if(!svc||!['boarding','lastcall'].includes(s.phase))return;const age=this.now-svc.start;let out=0;if(svc.stage==='walk')out=clamp((age-2600)/350);if(out>=1)return;
  const c=this.c,T=theme(s),tier=svc.tier||0,S=this.S;const z=this.reduced?1:back(clamp(age/380));
  const head=[ ['#1fb8a7','#5fe3ff','#ffffff'],['#9b5cff','#ff7eb6','#ffffff'],['#ffb31a','#ffd75e','#3a2a00'],['#151f42','#2b3b78','#ffd75e'] ][tier];
  c.save();c.translate(360,468-out*120);const zz=.88*z*(1-out*.3);c.scale(zz,zz);c.rotate(-.025);c.globalAlpha=1-out;
  this.rect(-282,-112,572,250,'#0b153355',20);
  this.rect(-290,-122,572,250,'#fffaf0',20);
  c.save();c.beginPath();c.roundRect(-290,-122,572,250,20);c.clip();
  this.rect(-290,-122,572,58,this.lin(-290,0,282,0,[head[0],head[1]]));
  c.globalAlpha=.08;for(let i=0;i<9;i++)this.circle(-200+i*70,60+(i%2)*30,40,head[0]);c.globalAlpha=1;c.restore();
  this.text(S.passTitles[tier],-266,-92,30,head[2],'left','Lilita One',400,330);
  c.save();c.translate(240,-93);c.rotate(Math.PI/4);this.poly([[0,-14],[7,6],[0,2],[-7,6]],head[2]);c.restore();
  this.helmet(svc,-206,22,54,tier);
  this.text(S.passenger,-128,-40,12,'#8a90a6','left','Barlow Condensed',700,0,1.5);
  this.text(svc.name,-128,-14,24,'#1b2340','left','Be Vietnam Pro',800,250);
  this.text(S.destination,-128,16,12,'#8a90a6','left','Barlow Condensed',700,0,1.5);
  this.text(s.destination.title||s.destination.name,-128,50,42,T.accent,'left','Lilita One',400,190);
  this.planet(theme(s),96,48,20,0);
  this.text((s.destination.countryEn?`${s.destination.countryEn} · ${s.destination.iata}  ·  `:'')+S.passLine(s.destination.flight,s.destination.gate),-128,92,14,'#5d6886','left','Barlow Condensed',700,250,1);
  c.setLineDash([6,8]);this.line(150,-52,150,116,'#c9cbd6',2);c.setLineDash([]);
  this.text(S.seat,216,-36,12,'#8a90a6','center','Barlow Condensed',700,0,1.5);this.text(svc.seat,216,-4,40,'#1b2340','center','Barlow Condensed',800);
  for(let i=0;i<24;i++)this.rect(176+i*3.4,34,i%3?1.6:2.6,64,'#1b2340');
  if(svc.stage!=='ticket'){const sa=age-1400;const k=this.reduced?1:clamp(sa/180);const sc=1+(1-k)*1.4;
   c.save();c.translate(214,74);c.rotate(-.3);c.scale(sc*.85,sc*.85);c.globalAlpha=Math.min(1,k*1.4)*(1-out);
   c.strokeStyle='#d33a4f';c.lineWidth=5;c.beginPath();c.arc(0,0,66,0,Math.PI*2);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,58,0,Math.PI*2);c.stroke();
   this.rect(-92,-21,184,42,'#fffaf0');this.line(-90,-21,90,-21,'#d33a4f',3);this.line(-90,21,90,21,'#d33a4f',3);
   this.text(S.stamp,0,1,30,'#d33a4f','center','Lilita One',400,170);this.text(S.stampTop,0,-38,11,'#d33a4f','center','Barlow Condensed',800,0,2);this.text('★ '+s.destination.code+' ★',0,40,12,'#d33a4f','center','Barlow Condensed',800,0,1);c.restore()}
  c.restore();
 }

 // ------------------------------------------------------------------ banners, toasts, bubbles
 overlays(s){
  const c=this.c,S=this.S,SPEECH=S.speech;
  // attendant speech bubble
  const sp=this.recentSpeech(s);if(sp){let list=SPEECH[sp.type];if(sp.type==='ticket'){const p=this.user(s,sp.passenger?.id);if(p?.trips)list=SPEECH.frequent}let txt=list[Math.abs(sp.seq)%list.length];if(sp.type==='ticket'&&sp.passenger?.tier>0)txt=S.welcomeName(String(sp.passenger.name||'').slice(0,18));const age=this.now-sp.at;const k=back(clamp(age/250));
   c.save();c.translate(442,604);c.scale(k,k);c.font=this.font(19,'Be Vietnam Pro',800);const w=Math.min(420,c.measureText(txt).width+34),bx=Math.min(-10,262-w);this.rect(bx,-22,w,44,'#ffffff',22);this.poly([[4,16],[-14,34],[22,18]],'#ffffff');this.text(txt,bx+w/2,1,19,'#1b2340','center','Be Vietnam Pro',800,w-24);c.restore()}
  // join / follow / gift toasts with avatar
  const toasts=[...s.events].reverse().filter(e=>['welcome','follow','gift'].includes(e.type)&&this.now-e.at<3600).slice(0,2);
  toasts.forEach((e,i)=>{const p=this.byName(s,e.name);const age=this.now-e.at;const k=ease(clamp(age/300))*(1-clamp((age-3200)/400));
   const txt=e.type==='gift'?S.toastGift(e.coins,S.tiers[e.tier]):e.type==='follow'?S.toastFollow:S.toastWelcome;
   c.save();c.globalAlpha=k;c.translate((1-k)*-40,0);const y=262+i*40;c.font=this.font(15,'Be Vietnam Pro',800);const nw=Math.min(150,c.measureText(e.name).width);c.font=this.font(15);const w=Math.min(470,nw+c.measureText(txt).width+80);
   this.rect(20,y,w,36,'#ffffffee',18);this.helmet(p,40,y+18,13,p.tier||0);this.text(e.name,60,y+19,15,'#1b2340','left','Be Vietnam Pro',800,150);this.text(txt,66+nw,y+19,15,e.type==='gift'?'#b0461c':'#d6336c','left','Be Vietnam Pro',700,w-nw-80);c.restore()});
  // last call strip
  if(s.phase==='lastcall'){const a=this.reduced?1:.65+.35*Math.sin(this.time/180);c.save();c.globalAlpha=a;this.rect(16,592,330,34,'#d9283f',17);c.restore();this.text(S.lastCallStrip(s.destination.gate,mmss(s.deadline-this.now)),181,610,17,'#ffffff','center','Barlow Condensed',800,310,1)}
  // final boarding / surprise banners
  if(s.phase==='final'){const k=back(clamp(this.phaseMs(s)/500));c.save();c.translate(360,440);c.scale(k,k);this.rect(-330,-70,660,140,'#0c1434dd',24);this.text(S.finalTop(s.boarded.length,s.destination.title||s.destination.name),0,-38,20,P.gold,'center','Barlow Condensed',800,600,1.5);this.title(S.finalTitle,0,14,70,'#ffffff','#1f2d6b',  'center',620);c.restore()}
  const sur=[...s.events].reverse().find(e=>e.type==='surprise'&&this.now-e.at<3500);
  if(sur&&s.phase!=='final'){const age=this.now-sur.at,k=back(clamp(age/400))*(1-clamp((age-3100)/400));c.save();c.translate(360,440);c.scale(k,k);this.rect(-300,-62,600,124,'#5b2bd6ee',24);this.text(S.surpriseBy(sur.name),0,-32,17,'#ffe7a3','center','Be Vietnam Pro',800,560);this.title(S.surpriseTitle,0,18,64,P.gold,'#2a0f6b');c.restore()}
 }
 effects(s){
  const c=this.c;
  for(const e of s.events){const age=this.now-e.at;if(age<0||age>3500)continue;const k=age/3500;
   if(e.type==='heart'){for(let i=0;i<5;i++){const x=650+Math.sin(age/300+i*2)*24+((e.seq*13+i*7)%30),y=1180-k*520-i*30;c.save();c.globalAlpha=1-k;this.text('♥',x,y,22+i*3,['#ff5c8a','#ff7eb6','#ff9ec4'][i%3],'center');c.restore()}}
   if(e.type==='gift'&&age<1800){const kk=age/1800;for(let i=0;i<18;i++){const a=i/18*Math.PI*2+e.seq,d=40+kk*190;c.save();c.globalAlpha=1-kk;this.star(360+Math.cos(a)*d,560+Math.sin(a)*d*.7+kk*60,6+(i%3)*2,[P.gold,P.cyan,P.pink][i%3]);c.restore()}}}
 }
 ticker(s){
  this.rect(12,1240,696,32,'#0c1434',12);this.stroke(12,1240,696,32,'#5fe3ff44',1.5,12);
  const tips=this.S.tips;
  this.text(tips[Math.floor(this.now/8000)%tips.length],360,1257,15,'#ffe7a3','center','Barlow Condensed',700,660,1);
 }
}
function c_alpha(c,a,fn){c.save();c.globalAlpha=Math.max(0,a);fn();c.restore()}
export {W,H};
