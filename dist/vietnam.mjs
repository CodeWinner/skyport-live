// Vietnam route artwork: city panoramas (one per destination, built from layered elements), round emblems
// and the SkyPort airliner. Pure drawing helpers on a Kit instance `r`; no imports, so kit.mjs can use them.
// A panorama is designed on a 720×390 reference frame (horizon at y=250) and scaled to cover any rectangle.
const RW=720,RH=390,HY=250;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
function rgb(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
export function mix(a,b,k){const pa=rgb(a),pb=rgb(b);return '#'+pa.map((v,i)=>Math.round(v+(pb[i]-v)*k).toString(16).padStart(2,'0')).join('')}
const A=(hex,a)=>hex+Math.round(clamp(a)*255).toString(16).padStart(2,'0');
function rng(key){let h=2166136261;for(const ch of String(key))h=Math.imul(h^ch.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296}}

// Curved Vietnamese roof (upturned eaves). (x,y) = eave centre, w = width, h = height.
function roof(r,x,y,w,h,col,edge){const c=r.c;c.fillStyle=col;c.beginPath();c.moveTo(x-w/2-w*.08,y-h*.25);c.quadraticCurveTo(x-w/2+w*.05,y,x-w/2+w*.12,y);c.lineTo(x+w/2-w*.12,y);c.quadraticCurveTo(x+w/2-w*.05,y,x+w/2+w*.08,y-h*.25);c.lineTo(x+w/2-w*.18,y-h);c.lineTo(x-w/2+w*.18,y-h);c.closePath();c.fill();if(edge)r.line(x-w/2+w*.12,y,x+w/2-w*.12,y,edge,Math.max(1,h*.12))}
function karstShape(r,x,base,w,h,col,lean=0){const c=r.c;c.fillStyle=col;c.beginPath();c.moveTo(x-w/2,base);c.bezierCurveTo(x-w*.48,base-h*.55,x-w*.32+lean,base-h*1.02,x+lean*.5,base-h);c.bezierCurveTo(x+w*.3+lean,base-h*.98,x+w*.5,base-h*.5,x+w/2,base);c.closePath();c.fill()}
function water(r,L,y0,t,{sparkle=true}={}){const w=L.water||'#3a8ab0';r.rect(-20,y0,RW+40,RH-y0+20,r.lin(0,y0,0,RH,[mix(w,L.sky[2],.45),w,mix(w,'#000000',.25)]));
 if(sparkle){const c=r.c;c.save();for(let i=0;i<22;i++){const yy=y0+6+((i*37)%(RH-y0-6)),k=(yy-y0)/(RH-y0),xx=((i*131+t*(6+i%4))%(RW+80))-40;c.globalAlpha=.25+.35*Math.sin(t*1.7+i);r.line(xx,yy,xx+10+k*26,yy,'#ffffff',1+k*1.6)}c.restore()}}
function tree(r,x,y,s,col){r.rect(x-s*.08,y-s*.5,s*.16,s*.5,'#5a3a22');r.circle(x,y-s*.65,s*.38,col);r.circle(x-s*.25,y-s*.5,s*.28,col);r.circle(x+s*.25,y-s*.52,s*.3,col)}
function palm(r,x,y,s,t,flip=1){const c=r.c,sw=Math.sin(t*.9+x)*.06;c.save();c.translate(x,y);c.strokeStyle='#7a5a32';c.lineWidth=s*.07;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(flip*s*.15,-s*.5,flip*s*.32,-s);c.stroke();c.translate(flip*s*.32,-s);c.rotate(sw);
 for(let i=0;i<7;i++){const a=-Math.PI+i*Math.PI/6+.1;c.strokeStyle=i%2?'#2f8a3a':'#3fa048';c.lineWidth=s*.06;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a)*s*.3,Math.sin(a)*s*.3-s*.12,Math.cos(a)*s*.52,Math.sin(a)*s*.36+s*.1);c.stroke()}r.circle(0,s*.03,s*.05,'#6a4a22');c.restore()}
function hat(r,x,y,s){r.poly([[x-s,y],[x+s,y],[x,y-s*.75]],'#f2dc9a');r.line(x-s,y,x+s,y,'#c8a85a',Math.max(1,s*.12))}
function person(r,x,y,s,shirt='#3a6ad8'){r.rect(x-s*.28,y-s*1.1,s*.56,s*.75,shirt,s*.2);r.circle(x,y-s*1.3,s*.24,'#e8b48a');hat(r,x,y-s*1.38,s*.42)}
function sampan(r,x,y,s,t,col='#6a4022'){const c=r.c,b=Math.sin(t*1.3+x)*s*.04;c.save();c.translate(x,y+b);c.fillStyle=col;c.beginPath();c.moveTo(-s,-s*.1);c.quadraticCurveTo(0,s*.35,s,-s*.18);c.lineTo(s*.8,-s*.02);c.quadraticCurveTo(0,s*.12,-s*.82,0);c.closePath();c.fill();person(r,s*.4,-s*.05,s*.42,'#c83a3a');person(r,-s*.35,-s*.05,s*.42,'#2f6ab8');r.line(s*.55,-s*.6,s*.9,s*.3,'#4a2a12',Math.max(1,s*.05));c.restore()}

const EL={
 farhills(r,L){const col=mix(L.land,L.sky[2],.55);const c=r.c;c.fillStyle=col;c.beginPath();c.moveTo(-20,HY+4);for(let x=-20;x<=RW+20;x+=20)c.lineTo(x,HY-26-Math.sin(x/90)*14-Math.sin(x/37)*6);c.lineTo(RW+20,HY+4);c.fill()},
 mountains(r,L){const R=rng(L.id+'m');[[.62,170,HY-40],[.4,120,HY-10],[.18,80,HY+20]].forEach(([fade,amp,base],j)=>{const col=mix(mix('#3a5a7a',L.land,j*.4),L.sky[2],fade);const c=r.c;c.fillStyle=col;c.beginPath();c.moveTo(-20,HY+60);let x=-20;while(x<RW+40){const pk=base-amp*(.4+R()*.6);c.lineTo(x+20+R()*30,pk);x+=60+R()*60;c.lineTo(x,base-amp*.2*R())}c.lineTo(RW+40,HY+60);c.fill()});if(L.id==='sapa'){r.poly([[300,48],[318,70],[282,70]],'#ffffff');r.rect(298,30,2,20,'#c8102e');r.poly([[300,30],[312,34],[300,38]],'#ffd200')}},
 karst(r,L,t){const R=rng(L.id+'k');for(let layer=0;layer<3;layer++){const fade=[.55,.3,.08][layer],n=[7,5,3][layer];for(let i=0;i<n;i++){const x=(i+.5)*RW/n+(R()-.5)*60,h=[70,110,170][layer]*(.6+R()*.5),w=h*(.45+R()*.25);const col=mix(mix('#3f6a4a','#5a7a5a',R()),L.sky[2],fade);karstShape(r,x,HY+layer*14,w,h,col,(R()-.5)*20);if(layer>0){r.c.save();r.c.globalAlpha=.25;karstShape(r,x-w*.12,HY+layer*14,w*.5,h*.92,'#8ab88a');r.c.restore()}}}},
 islands(r,L){for(const [x,w,h] of [[120,170,34],[300,90,18],[560,210,46]]){r.ellipse(x,HY+2,w/2,h,mix(L.land,L.sky[2],.45));r.ellipse(x+w*.1,HY+4,w*.35,h*.6,mix(L.land,L.sky[2],.3))}},
 cape(r,L){const c=r.c;c.fillStyle=mix(L.land,L.sky[2],.15);c.beginPath();c.moveTo(RW+20,HY+50);c.lineTo(RW+20,HY-110);c.bezierCurveTo(620,HY-120,520,HY-60,430,HY+6);c.lineTo(RW+20,HY+50);c.fill();for(let i=0;i<9;i++)tree(r,500+i*26,HY-30-Math.sin(i)*20-(i*9),18,mix(L.land,'#1f5a2a',.3))},
 jungle(r,L){const R=rng(L.id+'j');for(let layer=0;layer<2;layer++)for(let i=0;i<5;i++){const x=i*170+(R()-.5)*60+layer*80,h=(layer?150:110)*(.7+R()*.4);karstShape(r,x,HY+layer*20,h*1.4,h,mix(mix('#1f5a2a','#2f7a3a',R()),L.sky[2],layer?.05:.35))}},
 sea(r,L,t){water(r,L,HY,t)},
 river(r,L,t){r.rect(-20,HY-4,RW+40,26,mix(L.land,L.sky[2],.2));water(r,L,HY+20,t)},
 lake(r,L,t){const c=r.c;r.rect(-20,HY,RW+40,RH-HY+20,mix(L.land,'#2a4a2a',.2));c.save();c.beginPath();c.ellipse(330,HY+80,300,64,0,0,Math.PI*2);c.clip();water(r,L,HY+16,t);c.restore();for(let i=0;i<8;i++)tree(r,20+i*95,HY+150+(i%2)*10,40,mix(L.land,'#1f5a2a',.3))},
 turtle(r,L){const x=250,y=HY+76;r.ellipse(x,y+6,38,8,'#3a6a3a');tree(r,x-26,y,22,'#3f8a4a');const c='#e8dcc0',s='#a8987a';r.rect(x-14,y-26,28,26,c);r.rect(x-10,y-44,20,18,c);r.rect(x-6,y-58,12,14,c);for(const [yy,w] of [[-26,32],[-44,24],[-58,16]])r.rect(x-w/2,y+yy-3,w,4,s,2);r.poly([[x-7,y-58],[x+7,y-58],[x,y-66]],s);for(const dx of [-8,0,8])r.rect(x+dx-2.5,y-18,5,10,'#7a6a5a',2.5)},
 oldquarter(r,L){const R=rng('oq');let x=-10;while(x<RW){const w=34+R()*26,h=40+R()*50,col=['#f3d27a','#f0e4c8','#e8b878','#f6ecd8','#d8c09a'][Math.floor(R()*5)];r.rect(x,HY-h+12,w,h,col);r.poly([[x-3,HY-h+14],[x+w+3,HY-h+14],[x+w-4,HY-h+2],[x+4,HY-h+2]],'#9a4a2a');for(let k=0;k<2;k++)r.rect(x+6+k*(w-20)/1.5,HY-h+24,8,12,'#5a3a2a');r.rect(x+w*.3,HY-10,w*.4,22,'#6a3a1a');x+=w+2}},
 skyline(r,L,t){const c=r.c,lit=L.sky[0]<'#4';const R=rng('sky');for(let i=0;i<14;i++){const x=i*55-10+R()*20,w=30+R()*30,h=50+R()*90;r.rect(x,HY-h,w,h+10,mix('#2a3550','#4a5a7a',R()));for(let k=0;k<12;k++){if(R()<.5)r.rect(x+4+(k%3)*(w/3),HY-h+8+Math.floor(k/3)*14,w/3-6,6,'#ffd88a')}}
  // tall stepped tower
  const tx=470;[[0,190,46],[1,150,38],[2,110,30],[3,70,22]].forEach(([i,h,w])=>r.rect(tx-w/2,HY-h-40*i*.55,w,h,mix('#3a4868','#8aa0c8',i*.18)));r.poly([[tx-11,HY-188],[tx+11,HY-188],[tx,HY-230]],'#9ab0d0');r.line(tx,HY-230,tx,HY-246,'#c8d8f0',2);for(let k=0;k<26;k++)r.rect(tx-20+(k%4)*10,HY-130+Math.floor(k/4)*18,5,6,'#ffe2a0');
  // tapered tower with helipad
  const bx=310;r.poly([[bx-24,HY+10],[bx+24,HY+10],[bx+14,HY-150],[bx-18,HY-150]],'#4a5a80');r.ellipse(bx+12,HY-110,22,6,'#5a6a90');r.ellipse(bx+12,HY-112,22,5,'#9ab0d8');r.rect(bx-17,HY-156,30,8,'#6a7aa0',3);for(let k=0;k<10;k++)r.line(bx-14+k%2*12,HY-140+k*14,bx-4+k%2*12,HY-140+k*14,'#ffd88a',2);
  c.save();c.globalAlpha=.25;r.glow(400,HY,300,'#ffb36b',.6);c.restore()},
 boats(r,L,t){[[140,HY+70,26],[420,HY+46,18],[600,HY+96,30]].forEach(([x,y,s],i)=>{sampan(r,x+Math.sin(t*.3+i)*10,y,s,t,'#5a3418');if(L.id==='hoian'){r.circle(x+s*.1,y-s*.9,s*.16,'#ff5a3a');r.glow(x+s*.1,y-s*.9,s*.7,'#ffb04a',.5)}})},
 dragonbridge(r,L,t){const c=r.c,y=HY+28;r.rect(-20,y,RW+40,10,'#5a6a7a');for(let x=40;x<RW;x+=110)r.rect(x,y+10,10,40,'#4a5a6a');c.strokeStyle='#f0b818';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(40,y);for(let x=40;x<=640;x+=4)c.lineTo(x,y-26-Math.abs(Math.sin((x-40)/600*Math.PI*3))*34);c.stroke();c.strokeStyle='#ffe080';c.lineWidth=3;c.stroke();
  const hx=640,hy=y-28;r.ellipse(hx+14,hy-6,22,12,'#f0b818');r.poly([[hx+30,hy-12],[hx+48,hy-4],[hx+30,hy+2]],'#f0b818');r.line(hx+8,hy-16,hx-4,hy-34,'#f0b818',4);r.line(hx+16,hy-16,hx+12,hy-36,'#f0b818',4);r.circle(hx+22,hy-9,2.5,'#7a1a1a');
  if(Math.floor(t*2)%2)r.glow(hx+48,hy-4,30,'#ffcf5a',.5);for(let x=60;x<640;x+=40)r.circle(x,y-2,2,'#ffe7a0')},
 beach(r,L,t){const c=r.c,y=RH-62;c.fillStyle=r.lin(0,y,0,RH,['#f8e2b0','#e8c88a']);c.beginPath();c.moveTo(-20,RH+20);c.lineTo(-20,y+8);for(let x=-20;x<=RW+20;x+=30)c.lineTo(x,y+Math.sin(x/70+t*.8)*4);c.lineTo(RW+20,RH+20);c.fill();c.save();c.globalAlpha=.8;c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();for(let x=-20;x<=RW+20;x+=30)(x<0?c.moveTo:c.lineTo).call(c,x,y+Math.sin(x/70+t*.8)*4);c.stroke();c.restore();
  for(const [x,col] of [[180,'#ff5a5a'],[300,'#2f8ae0'],[520,'#ffc83a']]){r.line(x,y+40,x,y+8,'#7a6a5a',2);c.fillStyle=col;c.beginPath();c.arc(x,y+10,22,Math.PI,0);c.fill()}},
 palms(r,L,t){palm(r,40,RH+6,150,t,1);palm(r,690,RH+10,130,t,-1)},
 citadel(r,L){const x=360,y=HY+40;r.rect(x-200,y-46,400,60,'#8a4a3a');r.rect(x-200,y-50,400,8,'#6a3a2a');for(const dx of [-120,0,120]){r.rect(x+dx-16,y-30,32,44,'#2a1a14',16)}r.rect(x-200,y-52,400,4,'#d8b060');
  r.rect(x-140,y-92,280,40,'#c8342a');for(let i=0;i<9;i++)r.rect(x-130+i*31,y-88,4,36,'#8a1a14');roof(r,x,y-90,320,24,'#e8b830','#a87a10');r.rect(x-90,y-124,180,24,'#c8342a');roof(r,x,y-122,220,22,'#e8b830','#a87a10');r.poly([[x-10,y-142],[x+10,y-142],[x,y-152]],'#e8b830');
  r.rect(80,y-150,4,110,'#6a4a3a');r.rect(84,y-150,34,22,'#da251d');r.star(101,y-139,6,'#ffcd00')},
 pagoda(r,L){const x=110,y=HY+30;for(let i=0;i<7;i++){const w=46-i*4.5,h=17,yy=y-i*h;r.rect(x-w/2,yy-h,w,h,'#f0e4cc');r.rect(x-w*.18,yy-h+4,w*.36,h-6,'#9a6a3a',3);r.rect(x-w/2-6,yy-h-2,w+12,4,'#7a4a2a',2)}r.line(x,y-7*17,x,y-7*17-18,'#7a4a2a',3);r.circle(x,y-7*17-20,3,'#e8b830')},
 junk(r,L,t){const x=470+Math.sin(t*.2)*30,y=HY+70;const c=r.c;c.fillStyle='#5a3418';c.beginPath();c.moveTo(x-70,y-14);c.lineTo(x+80,y-18);c.lineTo(x+60,y+6);c.lineTo(x-56,y+6);c.closePath();c.fill();r.rect(x-50,y-30,90,16,'#f6f0e2');for(let i=0;i<6;i++)r.rect(x-44+i*14,y-26,8,7,'#5a7a9a');
  for(const [dx,h] of [[-40,70],[0,90],[40,62]]){r.line(x+dx,y-30,x+dx,y-30-h,'#3a2a1a',2);c.fillStyle='#c8642a';c.beginPath();c.moveTo(x+dx,y-28-h);c.quadraticCurveTo(x+dx+30,y-30-h*.55,x+dx+4,y-34);c.lineTo(x+dx,y-34);c.fill();for(let k=1;k<4;k++)r.line(x+dx,y-30-h*k/4,x+dx+22,y-30-h*k/4+4,'#8a3a12',1.5)}},
 chamtower(r,L){const x=120,y=HY-6;r.ellipse(x,y+20,110,34,mix(L.land,'#2a5a2a',.2));const b='#b8562e',d='#8a3a1e';r.rect(x-22,y-60,44,60,b);r.rect(x-16,y-90,32,32,b);r.rect(x-11,y-112,22,24,b);r.poly([[x-8,y-112],[x+8,y-112],[x,y-132]],b);for(const yy of [-60,-90,-112])r.rect(x-26+(yy<-80?6:0)+(yy<-100?5:0),yy+y-3,52-(yy<-80?12:0)-(yy<-100?10:0),5,d);r.rect(x-8,y-44,16,30,'#3a1a10',8)},
 chamtwin(r,L){for(const [x,s] of [[110,1],[175,.8]]){const y=HY+4,b='#a84a2a';r.rect(x-20*s,y-70*s,40*s,70*s,b);r.rect(x-14*s,y-100*s,28*s,32*s,b);r.poly([[x-10*s,y-100*s],[x+10*s,y-100*s],[x,y-128*s]],b);r.rect(x-6*s,y-50*s,12*s,24*s,'#3a1a10',6*s)}},
 pines(r,L){const R=rng(L.id+'p');for(let i=0;i<24;i++){const x=R()*RW,y=HY-10+R()*30,s=20+R()*30,col=mix('#1f4a2a','#2f6a3a',R());if(x>200&&x<520&&y>HY)continue;r.rect(x-2,y-4,4,8,'#4a3020');for(let k=0;k<3;k++)r.poly([[x-s*.42+k*s*.08,y-k*s*.3],[x+s*.42-k*s*.08,y-k*s*.3],[x,y-s*.5-k*s*.3]],col)}},
 villas(r,L){for(const [x,col] of [[90,'#f6e0d0'],[600,'#fff2c8'],[650,'#e8d8f6']]){const y=HY-4;r.rect(x-22,y-30,44,30,col);r.poly([[x-28,y-30],[x+28,y-30],[x,y-56]],'#b84a3a');r.rect(x-6,y-18,12,18,'#5a3a2a');r.rect(x+10,y-24,8,8,'#7ab0d8')}},
 cable(r,L,t){const c=r.c,x0=L.id==='sapa'?60:40,y0=L.id==='sapa'?HY+40:HY+30,x1=L.id==='sapa'?300:700,y1=L.id==='sapa'?60:HY-120;r.line(x0,y0,x1,y1,'#3a3a3a',1.5);for(let i=0;i<3;i++){const k=((t*.04)+i/3)%1,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;r.line(x,y,x,y+10,'#3a3a3a',1.5);r.rect(x-8,y+10,16,12,['#e83a3a','#2f8ae0','#ffc83a'][i],3);r.rect(x-6,y+12,12,5,'#cfe8ff',2)}},
 terraces(r,L){const c=r.c;for(let i=0;i<9;i++){const y=HY+30+i*16,col=i%2?'#8ac83a':'#6aa82a';c.fillStyle=col;c.beginPath();c.moveTo(-20,RH+20);c.lineTo(-20,y+14);for(let x=-20;x<=RW+20;x+=24)c.lineTo(x,y+Math.sin(x/120+i*.7)*14);c.lineTo(RW+20,RH+20);c.fill();c.strokeStyle='#c8e88a';c.lineWidth=2;c.beginPath();for(let x=-20;x<=RW+20;x+=24)(x<0?c.moveTo:c.lineTo).call(c,x,y+Math.sin(x/120+i*.7)*14);c.stroke()}},
 paddy(r,L){for(let i=0;i<5;i++){const y=HY+50+i*22;r.rect(-20,y,RW+40,22,i%2?'#d8c84a':'#b8b03a');r.line(-20,y,RW+20,y,'#e8e08a',1.5)}r.rect(-20,HY+8,RW+40,44,L.water);},
 temple(r,L){const x=600,y=HY+44;r.rect(x-50,y-40,100,40,'#c8a878');for(const dx of [-30,0,30])r.rect(x+dx-9,y-30,18,30,'#5a3a2a',9);roof(r,x,y-38,130,26,'#7a3a2a','#4a2a1a');roof(r,x,y-62,80,18,'#7a3a2a','#4a2a1a')},
 sampan(r,L,t){sampan(r,300+Math.sin(t*.25)*40,HY+90,40,t,'#6a4022')},
 lighthouse(r,L){const x=600,y=HY-86;r.poly([[x-12,y+40],[x+12,y+40],[x+8,y-30],[x-8,y-30]],'#ffffff');for(const yy of [-10,14])r.rect(x-11,y+yy,22,8,'#d83a2a');r.rect(x-12,y-38,24,10,'#2a3a4a');r.glow(x,y-34,40,'#fff2a0',.6);r.poly([[x-10,y-38],[x+10,y-38],[x,y-50]],'#d83a2a')},
 dunes(r,L){const c=r.c;[[HY+30,'#f0b868',0],[HY+70,'#e8a050',1.4],[HY+110,'#f6c878',2.6]].forEach(([y,col,ph])=>{c.fillStyle=col;c.beginPath();c.moveTo(-20,RH+20);for(let x=-20;x<=RW+20;x+=20)c.lineTo(x,y-Math.sin(x/160+ph)*30);c.lineTo(RW+20,RH+20);c.fill();c.save();c.globalAlpha=.25;c.strokeStyle='#fff4d0';c.lineWidth=2;for(let k=1;k<4;k++){c.beginPath();for(let x=-20;x<=RW+20;x+=20)(x<0?c.moveTo:c.lineTo).call(c,x,y+k*9-Math.sin(x/160+ph)*30);c.stroke()}c.restore()})},
 kites(r,L,t){const c=r.c;[[180,90,'#ff4a6a'],[400,60,'#2fd0e0'],[560,110,'#ffcf3a']].forEach(([x,y,col],i)=>{const dx=Math.sin(t*.6+i)*16;c.strokeStyle=col;c.lineWidth=9;c.beginPath();c.arc(x+dx,y+24,30,Math.PI*1.1,Math.PI*1.9);c.stroke();r.line(x+dx-26,y+12,x+dx-10,HY+40,'#ffffff88',1);r.line(x+dx+26,y+12,x+dx-10,HY+40,'#ffffff88',1)})},
 market(r,L,t){[[120,HY+60,40],[330,HY+80,46],[560,HY+64,42]].forEach(([x,y,s],i)=>{x+=Math.sin(t*.4+i)*6;const c=r.c;c.fillStyle='#5a3418';c.beginPath();c.moveTo(x-s*1.6,y-s*.2);c.quadraticCurveTo(x,y+s*.4,x+s*1.6,y-s*.3);c.lineTo(x+s*1.3,y);c.quadraticCurveTo(x,y+s*.2,x-s*1.3,y);c.fill();r.circle(x-s*.7,y-s*.2,s*.12,'#e8302a');r.circle(x+s,y-s*.25,s*.12,'#e8302a');
  const R=rng('mk'+i);for(let k=0;k<9;k++)r.circle(x-s*.9+k*s*.22,y-s*.3-R()*s*.18,s*.14,['#ff9a2a','#6ac83a','#ffd83a','#d83a5a'][k%4]);person(r,x+s*.9,y-s*.3,s*.5,'#2f8ae0');r.line(x-s*.2,y-s*.4,x-s*.2,y-s*2.2,'#6a4a2a',2);r.circle(x-s*.2,y-s*2.1,s*.14,['#ff9a2a','#6ac83a','#ffd83a'][i])})},
 floating(r,L,t){[[110,'#ff8a5a'],[200,'#5ac8e8'],[290,'#ffd85a'],[600,'#8ae05a']].forEach(([x,col],i)=>{const y=HY+40+(i%2)*10;r.rect(x-34,y,68,8,'#7a5a3a');r.rect(x-26,y-26,52,26,col);r.poly([[x-30,y-26],[x+30,y-26],[x,y-42]],'#3a5a8a');r.rect(x-6,y-18,12,18,'#5a3a2a')})},
 kayak(r,L,t){[[420,HY+110,'#ff5a3a'],[520,HY+90,'#ffd83a']].forEach(([x,y,col],i)=>{x+=Math.sin(t*.5+i)*12;r.ellipse(x,y,34,6,col);r.circle(x,y-10,6,'#e8b48a');r.rect(x-6,y-6,12,8,'#2f6ab8',3);r.line(x-22,y-14,x+22,y-2,'#5a3a2a',2)})},
 buckwheat(r,L){const c=r.c;c.fillStyle='#c86aa0';c.beginPath();c.moveTo(-20,RH+20);c.lineTo(-20,HY+60);c.quadraticCurveTo(360,HY+30,RW+20,HY+70);c.lineTo(RW+20,RH+20);c.fill();const R=rng('bw');for(let i=0;i<90;i++)r.circle(R()*RW,HY+60+R()*(RH-HY-60),2+R()*3,['#ffd0e8','#ff9ac8','#ffffff'][i%3])},
 pass(r,L,t){const c=r.c;c.strokeStyle='#c8b8a0';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(80,HY+60);c.bezierCurveTo(300,HY+40,140,HY-20,360,HY-40);c.bezierCurveTo(520,HY-56,420,HY-100,620,HY-110);c.stroke();c.strokeStyle='#f0e8d8';c.lineWidth=1.5;c.setLineDash([6,8]);c.stroke();c.setLineDash([]);
  const k=(t*.06)%1;const P=[[80,HY+60],[300,HY+40],[140,HY-20],[360,HY-40]];const u=1-k;const x=u*u*u*P[0][0]+3*u*u*k*P[1][0]+3*u*k*k*P[2][0]+k*k*k*P[3][0],y=u*u*u*P[0][1]+3*u*u*k*P[1][1]+3*u*k*k*P[2][1]+k*k*k*P[3][1];r.rect(x-6,y-6,12,5,'#d82a2a',2);r.circle(x,y-10,3,'#ffd83a')},
 waterfall(r,L,t){const c=r.c,big=L.id==='caobang';
  // rock wall with jungle on top, then curtains of water dropping over two steps into a misty pool
  const x0=big?40:170,x1=big?680:550,top=big?HY-70:HY-120,step=big?HY-10:HY-30;
  c.fillStyle='#4a5a4a';c.beginPath();c.moveTo(x0-40,HY+70);c.lineTo(x0-10,top+10);c.quadraticCurveTo((x0+x1)/2,top-20,x1+10,top+10);c.lineTo(x1+40,HY+70);c.fill();
  r.rect(x0-30,step-6,x1-x0+60,14,'#3a4a3a',6);
  for(let i=0;i<9;i++)tree(r,x0-20+i*(x1-x0+40)/8,top+14-Math.sin(i*1.7)*8,30,i%2?'#2f6a3a':'#3f8a4a');
  const n=big?7:3,R=rng(L.id+'w');c.save();
  for(let i=0;i<n;i++){const w=big?52+R()*30:90,cx=x0+(i+.5)*(x1-x0)/n,ya=top+18,yb=HY+66;
   c.globalAlpha=.92;c.fillStyle=r.lin(0,ya,0,yb,['#eaf8ff','#ffffff',[1,'#cfefff']]);c.beginPath();c.moveTo(cx-w/2,ya);c.lineTo(cx+w/2,ya);c.lineTo(cx+w/2+6,step);c.lineTo(cx+w/2+14,yb);c.lineTo(cx-w/2-14,yb);c.lineTo(cx-w/2-6,step);c.closePath();c.fill();
   c.globalAlpha=.55;for(let k=0;k<5;k++){const xx=cx-w/2+6+k*(w-12)/4,o=(t*90+k*23+i*41)%(yb-ya);r.line(xx,ya+o,xx,Math.min(yb,ya+o+22),'#9fd8f0',2)}}
  c.restore();water(r,L,HY+62,t);c.save();c.globalAlpha=.7;for(let i=0;i<12;i++)r.circle(x0+i*(x1-x0)/11,HY+64+Math.sin(t*1.3+i)*4,24,'#ffffff');c.restore()},
 raft(r,L,t){const x=470+Math.sin(t*.3)*20,y=HY+112;for(let i=0;i<6;i++)r.rect(x-40,y-6+i*2,80,3,i%2?'#c8a85a':'#a8883a',2);person(r,x+20,y-6,16,'#e83a3a');person(r,x-12,y-6,16,'#2f8ae0');r.line(x+30,y-30,x+44,y+8,'#5a3a1a',2)},
 coffee(r,L){const R=rng('cf');for(let row=0;row<3;row++)for(let i=0;i<10;i++){const x=i*78-20+row*30,y=HY+70+row*38,s=22+row*6;r.circle(x,y,s,mix('#1f5a2a','#2f7a3a',R()));for(let k=0;k<4;k++)r.circle(x-s*.5+R()*s,y-s*.4+R()*s*.6,2.5+row*.5,'#d82a2a')}},
 longhouse(r,L){const x=560,y=HY+34;for(let i=0;i<6;i++)r.rect(x-80+i*30,y,5,24,'#5a3a1a');r.rect(x-90,y-26,180,28,'#a8783a');for(let i=0;i<8;i++)r.line(x-86+i*22,y-24,x-86+i*22,y,'#7a5020',2);const c=r.c;c.fillStyle='#d8b060';c.beginPath();c.moveTo(x-110,y-22);c.lineTo(x+110,y-22);c.lineTo(x+86,y-62);c.lineTo(x-86,y-62);c.fill();r.line(x-110,y-22,x+110,y-22,'#a88030',3);r.rect(x-110,y-6,30,4,'#7a5020')},
 yellowhouses(r,L,t){const R=rng('ha');let x=-10;while(x<RW){const w=60+R()*30,h=50+R()*30,y=HY+18;r.rect(x,y-h,w,h,'#f0c040');r.rect(x+6,y-h+16,w-12,10,'#c89020');for(let k=0;k<2;k++)r.rect(x+10+k*(w-34),y-h+32,14,18,'#5a3a1a');roof(r,x+w/2,y-h+2,w+10,18,'#7a3a22','#4a2010');r.glow(x+w/2,y-12,40,'#ffb04a',.25);x+=w+4}},
 lanterns(r,L,t){const c=r.c;for(const [y0,sag] of [[30,40],[70,30]]){c.strokeStyle='#3a2a1a';c.lineWidth=1.5;c.beginPath();c.moveTo(-10,y0);c.quadraticCurveTo(360,y0+sag*2,RW+10,y0);c.stroke();for(let i=0;i<14;i++){const k=(i+.5)/14,x=k*RW,y=y0+sag*2*2*k*(1-k)+12+Math.sin(t*1.5+i)*2,col=['#ff3a2a','#ffb02a','#ff6ab0','#ffd83a','#3ad0a0','#3a8aff'][i%6];r.glow(x,y,22,col,.45);r.ellipse(x,y,9,12,col);r.rect(x-5,y-14,10,3,'#5a2a10');r.rect(x-5,y+11,10,3,'#5a2a10')}}},
 cave(r,L,t){const c=r.c;c.fillStyle='#3a5a3a';c.beginPath();c.moveTo(-20,HY+40);c.lineTo(-20,40);c.bezierCurveTo(200,10,520,10,RW+20,40);c.lineTo(RW+20,HY+40);c.fill();c.fillStyle='#0e1410';c.beginPath();c.moveTo(150,HY+40);c.bezierCurveTo(170,HY-170,550,HY-170,570,HY+40);c.fill();
  c.fillStyle='#2a3a2a';for(let i=0;i<9;i++){const x=200+i*40,h=14+(i%3)*14;c.beginPath();c.moveTo(x-8,HY-118+Math.abs(i-4)*10);c.lineTo(x+8,HY-118+Math.abs(i-4)*10);c.lineTo(x,HY-118+Math.abs(i-4)*10+h);c.fill()}r.glow(360,HY,180,'#5aa8ff',.18);for(let i=0;i<5;i++)tree(r,40+i*30,60+i*6,30,'#2f7a3a');for(let i=0;i<5;i++)tree(r,560+i*34,56+i*4,30,'#2f7a3a')},
};

// World route artwork (world.mjs) adds its landmark elements here; helpers are shared.
export function registerElements(map){Object.assign(EL,map)}
export {RW,RH,HY,clamp,A,rng,roof,karstShape,water,tree,palm,hat,person,sampan};

// Draws the panorama of `look` covering the rectangle (x,y,w,h). focus = reference x kept in view.
export function scenery(r,L,x,y,w,h,t=0,{focus}={}){
 const c=r.c,k=Math.max(w/RW,h/RH),f=focus??L.focus??360;let ox=x+w/2-f*k;ox=Math.min(x,Math.max(x+w-RW*k,ox));const oy=y+h-RH*k;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(ox,oy);c.scale(k,k);
 r.rect(-40,-400,RW+80,RH+420,r.lin(0,-100,0,HY,[L.sky[0],[.55,L.sky[1]],[1,L.sky[2]]]));
 if(L.moon){for(let i=0;i<30;i++){c.globalAlpha=.4+.4*Math.sin(t*2+i);r.circle((i*137)%RW,(i*53)%140,1.2,'#ffffff')}c.globalAlpha=1;r.glow(590,70,60,'#fff4c8',.5);r.circle(590,70,20,'#fff8e0')}
 else if(L.sun){r.glow(580,80,140,L.sun,.55);r.circle(580,80,28,'#fffdf0')}
 if(L.fireworks){for(let i=0;i<4;i++){const ph=(t*.5+i*.27)%1,fx=120+i*160,fy=60+(i%2)*40,col=['#ff5ab0','#ffd84a','#5ae0ff','#a8ff6a'][i];c.save();c.globalAlpha=1-ph;for(let k=0;k<12;k++){const a=k/12*Math.PI*2;r.line(fx+Math.cos(a)*ph*18,fy+Math.sin(a)*ph*18,fx+Math.cos(a)*ph*40,fy+Math.sin(a)*ph*40,col,2)}c.restore()}}
 if(!L.moon&&!L.night){c.save();c.globalAlpha=.75;for(let i=0;i<4;i++){const cx=((i*230+t*(4+i))%(RW+300))-150,cy=50+(i*37)%90;r.puff(cx,cy,18+(i%2)*10,.7,'#ffffff')}c.restore()}
 const scene=L.scene||[];const ground=!scene.some(s=>['sea','river','lake','paddy','dunes','terraces','buckwheat','waterfall','coffee','cave','shibuya','strip'].includes(s));
 const order=['mountains','farhills','karst','jungle','islands','cape','cave','sea','river','lake','paddy','dunes','terraces','buckwheat'];
 for(const id of order)if(scene.includes(id))EL[id](r,L,t);
 if(ground)r.rect(-20,HY,RW+40,RH-HY+20,r.lin(0,HY,0,RH,[mix(L.land,L.sky[2],.3),L.land]));
 if(L.mist){c.save();for(let i=0;i<3;i++){c.globalAlpha=.22;r.rect(-20,HY-60+i*26,RW+40,20,'#ffffff',10)}c.restore()}
 for(const id of scene)if(!order.includes(id))EL[id]?.(r,L,t);
 c.restore();
}

// Round badge of a city (used where the space route shows a planet: ticket, lounge window, hologram).
export function emblem(r,L,x,y,rad,t=0){const c=r.c;r.glow(x,y,rad*1.5,L.glow||'#ffffff',.3);c.save();c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.clip();scenery(r,L,x-rad,y-rad,rad*2,rad*2,t);c.restore();c.strokeStyle='#ffffff';c.lineWidth=Math.max(1.5,rad*.08);c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.stroke()}

// SkyPort airliner, side view. (x,y) = fuselage centre, nose towards dir (1 right, -1 left). Length ~420*s.
export function airplane(r,x,y,s,accent,{dir=1,door=0,gear=true,pitch=0,lights=true,time=0}={}){
 const c=r.c;c.save();c.translate(x,y);c.rotate(pitch*dir);c.scale(s*dir,s);
 // far wing + engine
 r.poly([[-6,6],[40,6],[-50,-34],[-70,-34]],'#9aa4bc');
 // tail
 r.poly([[-178,-14],[-206,-112],[-176,-112],[-128,-18]],accent);r.poly([[-196,-100],[-180,-100],[-150,-40],[-162,-40]],'#ffffff55');
 c.save();c.translate(-182,-70);c.scale(1/dir,1);r.star(0,0,10,'#ffd84a');c.restore();
 r.poly([[-200,-6],[-150,-8],[-176,10],[-212,8]],'#c8d0e0');
 // fuselage
 c.fillStyle=r.lin(0,-30,0,30,['#ffffff',[.55,'#eef2f8'],[1,'#b8c2d6']]);c.beginPath();c.moveTo(-205,-10);c.quadraticCurveTo(-200,-30,-160,-30);c.lineTo(150,-30);c.bezierCurveTo(196,-30,214,-10,214,4);c.bezierCurveTo(214,22,196,30,150,30);c.lineTo(-140,30);c.quadraticCurveTo(-190,24,-205,-10);c.fill();
 r.rect(-160,8,320,6,accent);r.rect(-150,15,300,3,'#ffd84a');
 for(let i=0;i<22;i++)r.rect(-140+i*13.4,-14,7,10,'#2a3a5a',3.5);
 r.poly([[180,-18],[204,-12],[208,-4],[184,-6]],'#1a2a4a');
 r.rect(118,-22,16,34,door?'#ffe9a8':'#d8dee8',3);r.line(118,-22,118,12,'#9aa4bc',1.5);if(door)r.glow(126,-6,30,'#ffd36b',.5*door);
 c.save();c.scale(1/dir>0?1:-1,1);r.text('SKYPORT',(dir>0?-30:30),22,13,'#ffffff','center','Barlow Condensed',800,120,3);c.restore();
 // near wing + engine
 r.poly([[-20,10],[50,10],[-60,58],[-88,58]],'#c8d0e0');r.poly([[-60,58],[-88,58],[-86,50],[-62,50]],accent);
 r.rect(-6,26,60,26,'#d8dee8',13);r.ellipse(52,39,5,12,'#2a3040');r.rect(-6,34,60,4,accent);
 if(gear){for(const [gx,gy] of [[-30,30],[150,26]]){r.line(gx,gy,gx,gy+22,'#5a6070',4);r.circle(gx-6,gy+26,8,'#1a1e28');r.circle(gx+6,gy+26,8,'#1a1e28')}}
 if(lights&&Math.floor(time/500)%2){r.glow(-206,-112,18,'#ff3a3a',.9);r.glow(-60,56,14,'#5aff8a',.8)}
 c.restore();
}
