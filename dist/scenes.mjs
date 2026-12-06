// Full-screen cinematic phases: cabin (9 s), takeoff (9 s), arrival (6.5 s).
import {P,theme,TIER_NAMES,clamp,ease,back} from './kit.mjs';
import {str} from './i18n.mjs';
import {scenery,airplane,mix as mixHex} from './vietnam.mjs';
const W=720,H=1280;
const LIFTOFF=4.45; // seconds into takeoff; matches audio/countdown.wav + launch.wav

function boardedList(r,s){return s.boarded.map((id,i)=>{const p=r.user(s,id);return p?{...p,seat:`${i+1}${'ABCDEF'[i%6]}`,idx:i}:null}).filter(Boolean)}

// ------------------------------------------------------------------ cabin
export function cabinScene(r,s){
 const c=r.c,T=theme(s),k=r.phaseT(s),t=r.reduced?0:r.time,S=str(s),vi=r.vi;
 const shake=r.reduced?0:Math.max(0,k-.7)*(vi?5:10);c.save();c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 if(vi){r.rect(-20,-20,W+40,H+40,r.lin(0,0,0,H,[T.sky[0],T.sky[1],T.sky[2]]));for(let i=0;i<10;i++)r.puff((i*157+t/40)%(W+200)-100,(i*131)%H,40+(i%3)*20,.5,'#ffffff')}
 else{r.rect(-20,-20,W+40,H+40,'#060b22');c.globalAlpha=.8;c.drawImage(r.starLayer(),0,0);c.globalAlpha=1}
 // hull
 r.rect(30,96,660,1150,'#cfd6ea',90);r.rect(42,108,636,1126,r.lin(0,108,0,1234,['#f3f5fb','#e4e8f4']),80);
 for(let i=0;i<9;i++){const y=230+i*112;for(const x of [58,662]){r.rect(x-14,y,28,46,'#9aa5c6',14);c.save();c.beginPath();c.roundRect(x-10,y+4,20,38,10);c.clip();if(vi){r.rect(x-10,y+4,20,38,r.lin(0,y+4,0,y+42,[T.sky[1],'#ffffff']));r.puff(x+((t/30+y)%40)-20,y+30,8,.9,'#ffffff')}else c.drawImage(r.starLayer(),x*2%600,y%800,40,80,x-10,y+4,20,38);r.glow(x,y+40,30,T.glow,.35);c.restore()}}
 r.rect(326,250,68,960,'#d6dcef',20);for(let y=270;y<1200;y+=40)r.rect(356,y,8,18,'#5fe3ff55',3);
 // header
 r.rect(110,40,500,52,'#0c1434',26);r.text(S.cabinHeader(s.destination.flight,s.destination.title||s.destination.name,s.boarded.length),360,67,20,'#ffe7a3','center','Barlow Condensed',800,470,1);
 const on=r.reduced||Math.floor(r.time/600)%2;r.rect(220,122,280,44,on?'#ffc93c':'#7a6a3a',22);r.text(S.seatbelts,360,145,18,'#2a1f00','center','Barlow Condensed',800,260,1.5);
 // seats by section
 const list=boardedList(r,s).sort((a,b)=>b.tier-a.tier||b.coins-a.coins||a.idx-b.idx);
 const sections=[{name:S.tiers[3],min:3,cols:2,rows:1,y:200,size:120,col:'#ffd75e',shade:'#d9a520'},{name:S.tiers[2],min:2,cols:4,rows:1,y:380,size:84,col:'#2e4590',shade:'#1d2c63'},{name:S.tiers[1],min:1,cols:6,rows:2,y:520,size:62,col:'#b88bff',shade:'#8a5ce0'},{name:S.tiers[0],min:0,cols:8,rows:6,y:740,size:50,col:'#5fc9bd',shade:'#2f9c90'}];
 const placed=new Map();let rest=[...list];
 for(const [si,sec] of sections.entries()){const cap=sec.cols*sec.rows;const fit=rest.filter(p=>p.tier>=sec.min).slice(0,cap);placed.set(si,fit);rest=rest.filter(p=>!fit.includes(p))}
 const overflow=rest.length;
 // Boarding walk: passengers enter through the door at the end of the aisle in seating order
 // (first class first), walk up the aisle to their row, then step sideways into their seat.
 const ms=r.reduced?1e9:r.phaseMs(s),DOOR=1222,SPEED=.52;const seats=[];
 sections.forEach((sec,si)=>{const people=placed.get(si);const gap=sec.size*.18,colW=sec.size+gap,half=sec.cols/2;
  r.pill(sec.name,360-70,sec.y-38,140,24,'#0c1434',sec.min>=2?P.gold:'#ffffff',12,'Barlow Condensed',800);
  for(let row=0;row<sec.rows;row++)for(let col=0;col<sec.cols;col++){const left=col<half;const x=left?326-gap-(half-col)*colW:394+gap+(col-half)*colW;const y=sec.y+row*(sec.size*1.32);
   r.seat(x,y,sec.size,sec.size*1.1,sec.col,sec.shade);const p=people[row*sec.cols+col];
   if(p)seats.push({p,x:x+sec.size/2,y:y+sec.size*.42,rad:sec.size*.36});
   else if(sec.min>0)r.text(['','1+','10+','99+'][sec.min],x+sec.size/2,y+sec.size*.42,sec.size*.28,sec.min===3?'#9a6a00':'#ffffffb0','center','Lilita One',400)}});
 // the door
 const open=r.reduced?1:clamp(ms/300)*(1-clamp((ms-6200)/400));r.rect(312,DOOR-14,96,30,'#0c1434',12);r.rect(318,DOOR-10,84*open,22,r.lin(0,DOOR-10,0,DOOR+12,['#fff6c8','#ffc93c']),9);
 const step=Math.min(280,3800/Math.max(1,seats.length)),walkers=[];
 seats.forEach((q,j)=>{const start=250+j*step,up=DOOR-q.y,side=Math.abs(q.x-360),d=(ms-start)*SPEED;
  if(d<0)return;
  if(d>=up+side){const age=(d-up-side)/SPEED,bob=r.reduced?0:Math.sin(t/400+q.p.idx)*1.5;const pop=r.reduced?1:.85+.15*back(clamp(age/320));r.helmet(q.p,q.x,q.y+bob,q.rad*pop,q.p.tier);return}
  const x=d<up?360:360+Math.sign(q.x-360)*(d-up),y=d<up?DOOR-d:q.y;walkers.push({p:q.p,x,y})});
 walkers.sort((a,b)=>a.y-b.y).forEach(({p,x,y})=>{const bob=r.reduced?0:-Math.abs(Math.sin(t/110+p.idx))*4;
  r.circle(x,y+20,15,'#0b153333');r.circle(x,y+bob,21,['#ffffff','#c86bff','#ffc93c','#fff0b0'][p.tier||0]);r.face(p,x,y+bob,18);
  const name=String(p.name||'').slice(0,14);c.font='800 12px "Be Vietnam Pro"';const w=Math.min(96,Math.max(44,c.measureText(name).width+16));r.pill(name,x-w/2,y+bob+23,w,18,'#0c1434e6','#ffffff',11)});
 if(overflow>0)r.pill(S.moreOnBoard(overflow),220,1150,280,30,'#0c1434',P.cyan,14,'Barlow Condensed',800);
 if(k>.72){const kk=clamp((k-.72)/.28);c.save();c.globalAlpha=kk*.5;r.rect(0,0,W,H,'#ff9b3d');c.restore();r.title(S.prepare,360,640,58,'#ffffff','#7a2a00','center',640)}
 c.restore();
}

// ------------------------------------------------------------------ takeoff
export function takeoffScene(r,s){
 if(r.vi)return planeTakeoffScene(r,s);
 const c=r.c,T=theme(s),sec=r.phaseMs(s)/1000,t=r.time;
 const fly=Math.max(0,sec-LIFTOFF);const alt=clamp(Math.pow(fly/4.4,1.8));
 const shake=r.reduced?0:(sec>LIFTOFF-.2?clamp(1-fly/4)*14+3:sec>3?2:0);
 c.save();c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 // sky goes from pad-night to black space
 const top=mix(T.sky[1],'#000006',alt),bot=mix(T.sky[2],'#050a1c',alt);
 c.fillStyle=r.lin(0,0,0,H,[top,bot]);c.fillRect(-20,-20,W+40,H+40);
 c.globalAlpha=.35+alt*.65;const sy=(alt*900)%H;c.drawImage(r.starLayer(),0,sy-H);c.drawImage(r.starLayer(),0,sy);c.globalAlpha=1;
 // destination appears as we reach orbit
 if(T.sun&&alt>.4)r.sun(150,150,10,T.sun);
 if(alt>.55){const k=clamp((alt-.55)/.45);r.planet(theme(s),520,220,40+k*80,t/1000)}
 // earth curve
 if(alt>.35){const k=clamp((alt-.35)/.65);const y=H+900-k*520;c.save();r.glow(360,y-800,980,'#5fc8ff',.35);c.beginPath();c.arc(360,y,1050,0,Math.PI*2);c.fillStyle=r.lin(0,y-1050,0,y-700,['#3aa0ff','#0b3a7a']);c.fill();c.globalAlpha=.6;for(let i=0;i<6;i++)r.ellipse(160+i*110,y-1030+(i%2)*14,60,10,'#ffffff');c.restore()}
 // clouds rushing past
 if(fly>0&&alt<.6){for(let i=0;i<9;i++){const y=((i*170+fly*900)%1700)-200;const x=(i*233)%W;r.puff(x,y,40+(i%3)*20,.55*(1-alt/.6))}}
 // ground + tower scroll away
 const gy=1150+Math.pow(fly,2)*260;
 if(gy<H+400){r.rect(0,gy-20,W,600,'#151b38');r.rect(0,gy-20,W,6,'#3c4775');for(let i=0;i<18;i++)r.poly([[i*42,gy-14],[i*42+20,gy-14],[i*42+12,gy-6],[i*42-8,gy-6]],'#ffc93c88');
  const tx=170;r.rect(tx-24,gy-560,48,540,'#3a4470');for(let y=gy-560;y<gy-20;y+=34){r.line(tx-24,y,tx+24,y+34,'#5b6799',3);r.line(tx+24,y,tx-24,y+34,'#5b6799',3)}
  if(Math.floor(r.time/350)%2)r.glow(tx,gy-575,26,'#ff4f5e',.9)}
 // rocket
 const rise=fly<1.2?ease(fly/1.2)*260:260;const rx=360,ry=1130-rise+(gy-1150)*0;
 const scale=1.55-alt*.45;
 if(fly>0)r.flame(rx,ry+2,140+fly*60+Math.random()*30,40*scale,t);
 r.rocket(rx,ry,scale,T.accent,{shake:0});
 if(fly>0){for(const sx of [-46,46])r.flame(rx+sx*scale,ry-10*scale,70+fly*30,16*scale,t+sx)}
 // vent steam before, smoke billow after ignition
 if(!r.reduced){const n=sec<LIFTOFF?6:14;for(let i=0;i<n;i++){const k=((t/1000*(sec<LIFTOFF?.4:1.4))+i/n)%1;const side=i%2?1:-1;const amt=sec<LIFTOFF?.5:clamp(1-fly/3);r.puff(rx+side*(60+k*(sec<LIFTOFF?80:360)),gy-30-k*60+(fly*120),20+k*(sec<LIFTOFF?30:90),(1-k)*.85*amt)}}
 // ignition flash
 if(sec>LIFTOFF-.15&&sec<LIFTOFF+.6){c.globalAlpha=clamp(1-Math.abs(sec-LIFTOFF-.1)/.5)*.7;r.rect(-20,-20,W+40,H+40,'#fff6d8');c.globalAlpha=1}
 c.restore();
 // countdown + titles (not shaken)
 const marks=[.1,.95,1.8,2.65,3.5];for(let i=0;i<5;i++){const a=sec-marks[i];if(a>=0&&a<.85){const k=a/.85;c.save();c.globalAlpha=1-Math.pow(k,3);c.translate(360,400);const z=1.6-back(clamp(k*3))*.6;c.scale(z,z);r.title(String(5-i),0,0,220,'#ffffff','#1b2a6b');c.restore()}}
 if(sec<LIFTOFF)r.text('T-MINUS',360,250,26,'#cfe3ff','center','Barlow Condensed',800,0,6);
 if(sec>=LIFTOFF-.1&&sec<LIFTOFF+2.4){const k=sec-LIFTOFF+.1;c.save();c.globalAlpha=clamp(1-(k-1.9)/.5);c.translate(360,330);const z=back(clamp(k/.4));c.scale(z,z);r.title('LIFTOFF!',0,0,120,P.gold,'#5a1a00');c.restore()}
 // telemetry
 r.rect(20,20,680,92,'#0c1434cc',20);r.stroke(20,20,680,92,'#5fe3ff55',2,20);
 r.text(`${s.destination.flight}  →  ${s.destination.name}`,44,50,22,'#ffffff','left','Barlow Condensed',800,300,1);
 r.text(`${s.boarded.length} PASSENGERS ON BOARD`,44,84,15,'#9fb5e6','left','Barlow Condensed',700,300,1.5);
 const altKm=Math.round(alt*408),vel=Math.round(Math.pow(clamp(fly/4.4),1.2)*27600);
 r.text('ALTITUDE',470,46,12,'#7f93c4','left','Barlow Condensed',700,0,1.5);r.text(`${altKm} km`,470,76,26,P.cyan,'left','Barlow Condensed',800);
 r.text('VELOCITY',584,46,12,'#7f93c4','left','Barlow Condensed',700,0,1.5);r.text(`${vel.toLocaleString('en-US')}`,584,76,26,P.gold,'left','Barlow Condensed',800,110);
 if(alt>.85){const k=clamp((alt-.85)/.15);c.save();c.globalAlpha=k;r.pill('✦ ORBIT REACHED · NEXT STOP '+s.destination.name,130,1180,460,40,'#0c1434',P.cyan,16,'Barlow Condensed',800);c.restore()}
}

// ------------------------------------------------------------------ arrival
export function arrivalScene(r,s){
 if(r.vi)return cityArrivalScene(r,s);
 const c=r.c,T=theme(s),ms=r.phaseMs(s),t=r.reduced?0:r.time;
 c.fillStyle=r.lin(0,0,0,H,['#03051a',T.sky[1]]);c.fillRect(0,0,W,H);c.drawImage(r.starLayer(),0,0);if(T.nebula)r.glow(200,300,420,T.nebula,.18);if(T.sun)r.sun(140,170,14,T.sun);
 // huge destination planet as horizon
 r.planet(theme(s),360,1380,620,t/2000);
 // ship descending onto the dock
 const k=ease(clamp(ms/2200));const sy=260+k*400;r.rocket(600,sy,.55,T.accent);if(k<1)r.flame(600,sy+2,40*(1-k)+20,12,r.time);
 // card
 const ck=back(clamp((ms-300)/600));c.save();c.translate(0,(1-ck)*700);
 r.rect(64,236,592,708,'#00000055',30);r.rect(60,226,600,708,'#fffaf0',30);
 c.save();c.beginPath();c.roundRect(60,226,600,250,30);c.clip();c.fillStyle=r.lin(0,226,0,476,[T.sky[1],T.sky[2]]);c.fillRect(60,226,600,250);c.globalAlpha=.8;c.drawImage(r.starLayer(),0,0,600,250,60,226,600,250);c.globalAlpha=1;r.planet(theme(s),170,470,120,0);c.restore();
 r.pill('ARRIVED',92,252,130,34,P.gold,'#3a2a00',18,'Barlow Condensed',800);
 r.title(s.destination.name,360,410,92,'#ffffff','#1b2340','center',520);
 r.text(`MISSION ${s.destination.flight}  ·  ${s.boarded.length} PASSENGERS  ·  ${s.destination.code}`,360,508,16,'#5d6886','center','Barlow Condensed',800,540,1);
 // passport stamp
 const sk=clamp((ms-1200)/200);if(sk>0){c.save();c.translate(560,300);c.rotate(-.25);const z=1+(1-sk)*1.5;c.scale(z,z);c.globalAlpha=sk;c.strokeStyle='#d33a4f';c.lineWidth=5;c.beginPath();c.arc(0,0,58,0,Math.PI*2);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,50,0,Math.PI*2);c.stroke();r.text('PASSPORT',0,-24,12,'#d33a4f','center','Barlow Condensed',800,0,2);r.text(s.destination.code,0,4,30,'#d33a4f','center','Lilita One',400);r.text(`FLIGHT ${s.round}`,0,30,11,'#d33a4f','center','Barlow Condensed',800,0,1);c.restore()}
 // top 3
 r.text('★  TOP PASSENGERS  ★',360,552,15,'#b08a2e','center','Barlow Condensed',800,0,2);
 const top=boardedList(r,s).sort((a,b)=>b.tier-a.tier||b.coins-a.coins||a.idx-b.idx).slice(0,3);
 top.forEach((p,i)=>{const y=590+i*96,rk=back(clamp((ms-900-i*220)/400));c.save();c.translate((1-rk)*-500,0);
  r.rect(96,y,528,80,i===0?'#fff1c2':'#f1f3fa',20);r.circle(140,y+40,20,[P.gold,'#cfd6ea','#e0a46a'][i]);r.text(i+1,140,y+41,20,'#1b2340','center','Lilita One',400);
  r.helmet(p,206,y+40,26,p.tier);r.text(p.name,248,y+30,22,'#1b2340','left','Be Vietnam Pro',800,250);r.text(TIER_NAMES[p.tier||0],248,y+56,14,'#8a90a6','left','Barlow Condensed',800,200,1);
  r.text('SEAT',580,y+26,11,'#8a90a6','center','Barlow Condensed',800,0,1.5);r.text(p.seat,580,y+52,26,'#1b2340','center','Barlow Condensed',800);c.restore()});
 if(!top.length)r.text('Next flight boards soon — comment or tap ♥ to check in!',360,660,18,'#5d6886','center');
 r.text('A new stamp. A new memory.',360,900,16,'#8a90a6','center','Be Vietnam Pro',600);
 c.restore();
 // confetti
 if(!r.reduced)for(let i=0;i<40;i++){const x=(i*97+Math.sin(ms/600+i)*30)%W,y=((ms/4+i*53)%1400)-100;c.save();c.translate(x,y);c.rotate(ms/300+i);r.rect(-4,-7,8,14,[P.gold,P.cyan,P.pink,P.green][i%4],2);c.restore()}
}

function mix(a,b,k){const pa=hex(a),pb=hex(b);return `rgb(${pa.map((v,i)=>Math.round(v+(pb[i]-v)*k)).join(',')})`}
function hex(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}

// ------------------------------------------------------------------ Vietnam route: runway takeoff (9 s)
// 0–0.8 s brakes on, engines spool · 0.8–4.6 s takeoff roll · 4.6 s rotate · then climb through the clouds.
const ROTATE=4.6;
function planeTakeoffScene(r,s){
 const c=r.c,T=theme(s),sec=r.phaseMs(s)/1000,t=r.time,d=s.destination;
 const roll=clamp(sec-.8,0,ROTATE-.8),climb=Math.max(0,sec-ROTATE),alt=clamp(climb/4.4);
 const dist=roll*roll*150+climb*1150;const speed=Math.round(sec<ROTATE?roll*74:280+climb*45);
 const shake=r.reduced?0:(sec>.8&&sec<ROTATE+.4?2.5:0);
 c.save();c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 // sky deepens as we climb
 c.fillStyle=r.lin(0,0,0,H,[mixHex(T.sky[0],'#1f4fb0',alt*.6),mixHex(T.sky[1],'#5a9ae8',alt*.5),mixHex(T.sky[2],'#cfe6ff',alt*.5)]);c.fillRect(-20,-20,W+40,H+40);
 if(T.sun)r.glow(560,170,200,T.sun,.5);
 const lift=climb*climb*42+climb*60;const gy=900+lift;
 // departure airport: distant hills, terminal, control tower (scroll left with the plane)
 if(gy<H+300){const par=-(dist*.08)%W;c.save();c.translate(0,lift*.55);c.fillStyle=mixHex(T.land||'#3f7a4a',T.sky[2],.55);c.beginPath();c.moveTo(-20,gy-60);for(let x=-20;x<=W+20;x+=30)c.lineTo(x,gy-110-Math.sin((x-par)/110)*24);c.lineTo(W+20,gy-60);c.fill();c.restore();
  const tx=((560-dist*.35)%(W+600)+W+600)%(W+600)-200;r.rect(tx-150,gy-80,260,62,'#c8d2e4',8);for(let i=0;i<9;i++)r.rect(tx-140+i*28,gy-66,20,26,'#5a7aa8',3);r.rect(tx+130,gy-200,26,182,'#d8dee8',4);r.rect(tx+118,gy-226,50,30,'#3a5a8a',8);r.rect(tx+122,gy-220,42,14,'#9ad4ff',4);
  r.rect(-20,gy-20,W+40,H,'#6a9a4a');r.rect(-20,gy-6,W+40,90,'#4a5060');r.rect(-20,gy-6,W+40,4,'#ffffff');r.rect(-20,gy+80,W+40,4,'#ffffff');
  for(let i=0;i<14;i++){const x=((i*90-dist)%(W+180)+W+180)%(W+180)-90;r.rect(x,gy+36,50,6,'#ffffff');r.circle(x+20,gy-14,4,'#ffd23f');r.glow(x+20,gy-14,12,'#ffd23f',.5)}}
 // clouds: pass by during climb, a cloud deck below at cruise
 if(climb>0){for(let i=0;i<10;i++){const y=((i*190+lift*.9)%1500)-160,x=((i*263-dist*.15)%(W+300)+W+300)%(W+300)-150;r.puff(x,y,50+(i%3)*24,clamp(climb/1.5)*.75,'#ffffff')}
  if(alt>.55){const k=clamp((alt-.55)/.45);c.save();c.globalAlpha=k;for(let i=0;i<12;i++)r.puff(i*70-20+((t/60)%70),H-140+(i%2)*30,70,1,'#ffffff');r.rect(-20,H-110,W+40,140,'#ffffff');c.restore()}}
 // the airliner (camera follows; nose rises at rotation)
 const pitch=-Math.min(.2,climb*.16)+(sec<ROTATE?0:0),py=860-Math.min(380,climb*95)+(sec<.8?0:-1);
 if(sec>.6&&climb<1.5&&!r.reduced){for(let i=0;i<6;i++){const k=((t/400)+i/6)%1;r.puff(360-150-k*240,py+40+k*10,10+k*30,(1-k)*.35*clamp(1-climb),'#e8ecf4')}}
 airplane(r,360,py,1.3,T.accent,{dir:1,gear:climb<2.2,pitch,time:t});
 c.restore();
 // titles
 if(sec<ROTATE-.2){c.save();c.globalAlpha=clamp(sec*3)*clamp((ROTATE-.2-sec)*3);r.title('CLEARED FOR TAKEOFF',360,330,54,'#ffffff','#1b2a6b');c.restore()}
 if(sec>=ROTATE-.1&&sec<ROTATE+2.6){const k=sec-ROTATE+.1;c.save();c.globalAlpha=clamp(1-(k-2.1)/.5);c.translate(360,330);const z=back(clamp(k/.4));c.scale(z,z);r.title('TAKEOFF!',0,0,110,P.gold,'#5a1a00');c.restore()}
 // flight panel
 r.rect(20,20,680,92,'#0c1434cc',20);r.stroke(20,20,680,92,'#5fe3ff55',2,20);
 r.text(`${d.flight}  →  ${d.title||d.name}`,44,50,22,'#ffffff','left','Barlow Condensed',800,330,1);
 r.text(`${s.boarded.length} HÀNH KHÁCH TRÊN MÁY BAY`,44,84,15,'#9fb5e6','left','Barlow Condensed',700,330,1.5);
 r.text('SPEED',440,46,12,'#7f93c4','left','Barlow Condensed',700,0,1.5);r.text(`${speed} km/h`,440,76,26,P.gold,'left','Barlow Condensed',800,120);
 r.text('ALTITUDE',580,46,12,'#7f93c4','left','Barlow Condensed',700,0,1.5);r.text(`${Math.round(alt*3200).toLocaleString('vi-VN')} m`,580,76,26,P.cyan,'left','Barlow Condensed',800,110);
 if(alt>.8){const k=clamp((alt-.8)/.2);c.save();c.globalAlpha=k;r.pill(`✦ ĐANG BAY ĐẾN ${(d.title||d.name).toUpperCase()}`,110,1180,500,40,'#0c1434',P.cyan,16,'Be Vietnam Pro',800);c.restore()}
}

// ------------------------------------------------------------------ Vietnam route: arrival card (6.5 s)
function cityArrivalScene(r,s){
 const c=r.c,T=theme(s),ms=r.phaseMs(s),t=r.reduced?0:r.time/1000,d=s.destination,S=str(s);
 scenery(r,T,0,0,W,600,t);c.fillStyle=r.lin(0,600,0,H,[mixHex(T.land,'#000000',.2),mixHex(T.land,'#000000',.6)]);c.fillRect(0,598,W,H-598);
 // airliner on final approach across the top, gear down
 const k=ease(clamp(ms/2600));airplane(r,820-k*560,70+k*110,.42,T.accent,{dir:-1,gear:true,pitch:.05,time:r.time});
 const ck=back(clamp((ms-300)/600));c.save();c.translate(0,(1-ck)*700);
 r.rect(64,236,592,708,'#00000055',30);r.rect(60,226,600,708,'#fffaf0',30);
 c.save();c.beginPath();c.roundRect(60,226,600,250,30);c.clip();scenery(r,T,60,226,600,250,t);c.fillStyle=r.lin(0,330,0,476,['#00000000','#00000066']);c.fillRect(60,330,600,146);c.restore();
 r.pill(S.arrived,92,252,150,34,P.gold,'#3a2a00',17,'Be Vietnam Pro',800);
 r.title(d.title||d.name,360,418,78,'#ffffff','#1b2340','center',540);
 r.text(d.province===d.title?'Việt Nam':`Thuộc ${d.province}`,360,500,16,'#8a90a6','center','Be Vietnam Pro',700,540);
 r.text(`Nổi bật: ${d.highlight}`,360,526,17,T.accent,'center','Be Vietnam Pro',800,560);
 const sk=clamp((ms-1200)/200);if(sk>0){c.save();c.translate(560,300);c.rotate(-.25);const z=1+(1-sk)*1.5;c.scale(z,z);c.globalAlpha=sk;r.circle(0,0,60,'#fffaf0cc');c.strokeStyle='#d33a4f';c.lineWidth=5;c.beginPath();c.arc(0,0,58,0,Math.PI*2);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,50,0,Math.PI*2);c.stroke();r.text(S.passport,0,-24,12,'#d33a4f','center','Be Vietnam Pro',800,0,2);r.text(d.code,0,4,28,'#d33a4f','center','Barlow Condensed',800);r.text(S.flightN(s.round),0,30,11,'#d33a4f','center','Be Vietnam Pro',800,0,1);c.restore()}
 r.text(S.top,360,566,15,'#b08a2e','center','Be Vietnam Pro',800,0,2);
 const top=boardedList(r,s).sort((a,b)=>b.tier-a.tier||b.coins-a.coins||a.idx-b.idx).slice(0,3);
 top.forEach((p,i)=>{const y=600+i*96,rk=back(clamp((ms-900-i*220)/400));c.save();c.translate((1-rk)*-500,0);
  r.rect(96,y,528,80,i===0?'#fff1c2':'#f1f3fa',20);r.circle(140,y+40,20,[P.gold,'#cfd6ea','#e0a46a'][i]);r.text(i+1,140,y+41,20,'#1b2340','center','Barlow Condensed',800);
  r.helmet(p,206,y+40,26,p.tier);r.text(p.name,248,y+30,22,'#1b2340','left','Be Vietnam Pro',800,250);r.text(S.tiers[p.tier||0],248,y+56,14,'#8a90a6','left','Be Vietnam Pro',800,200,1);
  r.text(S.seat,580,y+26,11,'#8a90a6','center','Be Vietnam Pro',800,0,1.5);r.text(p.seat,580,y+52,26,'#1b2340','center','Barlow Condensed',800);c.restore()});
 if(!top.length)r.text(S.nextSoon,360,670,18,'#5d6886','center','Be Vietnam Pro',700,540);
 r.text(S.memory,360,906,16,'#8a90a6','center','Be Vietnam Pro',600);
 c.restore();
 if(!r.reduced)for(let i=0;i<40;i++){const x=(i*97+Math.sin(ms/600+i)*30)%W,y=((ms/4+i*53)%1400)-100;c.save();c.translate(x,y);c.rotate(ms/300+i);r.rect(-4,-7,8,14,['#da251d','#ffcd00',P.cyan,P.pink][i%4],2);c.restore()}
}
