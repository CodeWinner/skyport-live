export function spaceBackdrop(r,s){
 const c=r.c,t=r.reduced?0:r.time/1000,launch=s.phase==='takeoff',progress=launch?Math.max(0,Math.min(1,1-(s.deadline-s.now)/9000)):0;
 c.save();c.beginPath();c.rect(0,262,720,363);c.clip();
 const bg=c.createLinearGradient(0,260,720,620);bg.addColorStop(0,'#101832');bg.addColorStop(.55,'#242148');bg.addColorStop(1,'#50336d');c.fillStyle=bg;c.fillRect(0,262,720,363);
 const nebula=c.createRadialGradient(139,375,5,139,375,290);nebula.addColorStop(0,'#7f5ade45');nebula.addColorStop(.6,'#4f70ca15');nebula.addColorStop(1,'#28304a00');c.fillStyle=nebula;c.fillRect(0,262,720,363);
 for(let i=0;i<90;i++){const x=(i*137.51)%720,y=270+(i*71.73)%286,twinkle=.5+.5*Math.sin(t*(.8+i%3)+i);c.globalAlpha=.35+.65*twinkle;r.circle(x,y,i%11===0?2.1:1,'#d6e9ff');if(i%13===0){r.line(x-4,y,x+4,y,'#c5e8ff',.8);r.line(x,y-4,x,y+4,'#c5e8ff',.8)}}c.globalAlpha=1;
 // A large, slowly orbiting destination above the launch pad.
 const themes={moon:['#a9bbd9','#556b95'],mars:['#e99c7a','#a64a5d'],saturn:['#e2bc91','#92799f'],neptune:['#65cfdd','#416cb1']};const colors=themes[s.destination.theme]||themes.moon;
 const px=552+Math.sin(t*.13)*6,py=371+Math.cos(t*.18)*4;
 const halo=c.createRadialGradient(px,py,48,px,py,89);halo.addColorStop(0,colors[0]+'44');halo.addColorStop(1,colors[0]+'00');c.fillStyle=halo;c.fillRect(px-90,py-90,180,180);
 const planet=c.createRadialGradient(px-24,py-24,2,px,py,65);planet.addColorStop(0,colors[0]);planet.addColorStop(1,colors[1]);r.circle(px,py,58,planet);
 c.save();c.beginPath();c.arc(px,py,58,0,Math.PI*2);c.clip();for(let i=0;i<6;i++){if(s.destination.theme==='saturn'||s.destination.theme==='neptune')r.line(px-64,py-43+i*18,px+65,py-30+i*18,colors[1]+'55',8);else r.circle(px-33+(i*27)%75,py-35+(i*31)%79,7+i%3*3,colors[1]+'55')}c.restore();
 if(s.destination.theme==='saturn'){c.save();c.translate(px,py);c.rotate(-.3);c.strokeStyle='#efcda5aa';c.lineWidth=8;c.beginPath();c.ellipse(0,0,89,15,0,0,Math.PI*2);c.stroke();c.restore()}
 // A satellite glides across the skyline.
 const sx=100+Math.sin(t*.12)*40,sy=338+Math.cos(t*.24)*9;r.rect(sx-37,sy-8,24,17,'#567cb7',2);r.rect(sx+13,sy-8,24,17,'#567cb7',2);r.rect(sx-10,sy-12,20,24,'#e0e6e7',4);r.line(sx,sy-14,sx+10,sy-25,'#bdd6ec',2);r.circle(sx+11,sy-26,3,'#ffce56');
 if(!r.reduced){const meteor=(t%11)/11;if(meteor<.14){const x=330+meteor*1700,y=284+meteor*450;const trail=c.createLinearGradient(x-70,y-25,x,y);trail.addColorStop(0,'#d9f2ff00');trail.addColorStop(1,'#d9f2ff');r.line(x-70,y-25,x,y,trail,2)}}
 // Moonport, illuminated deck and docking tower.
 r.poly([[0,541],[89,516],[149,532],[239,519],[365,543],[469,525],[584,540],[720,518],[720,626],[0,626]],'#7883a0');r.poly([[0,555],[172,543],[300,556],[460,542],[720,554],[720,626],[0,626]],'#505f7b');r.rect(93,550,537,22,'#32425f',9);r.rect(110,549,500,3,'#92e2e7',2);c.strokeStyle='#9bb8d4';c.lineWidth=2;c.beginPath();c.ellipse(350,566,201,12,0,0,Math.PI*2);c.stroke();
 r.rect(119,413,13,140,'#8b9cb7',3);r.rect(132,439,77,11,'#aebace',3);r.line(128,452,202,501,'#6f849f',5);r.rect(116,410,20,7,'#e6c875',3);for(let i=0;i<5;i++)r.rect(122,468+i*16,6,4,'#b2eaff',1);
 // Shuttle tilts up, fires its engines and accelerates into orbit.
 const lift=progress*progress,rx=357+lift*325,ry=521-lift*395;
 if(launch){for(let i=0;i<18;i++){const n=(i*31)%100/100;const dx=(i%2?1:-1)*(35+100*n);const fade=1-progress;c.globalAlpha=fade*.42;r.circle(326+dx,558+Math.sin(t*3+i)*9,12+n*20,'#c1cce1')}c.globalAlpha=1}
 c.save();c.translate(rx,ry);c.rotate(-.10-progress*1.08);c.scale(.94,.94);
 if(launch){const flame=35+progress*70+(r.reduced?0:Math.sin(t*35)*9);const glow=c.createRadialGradient(-116,4,3,-116,4,flame+10);glow.addColorStop(0,'#fff9d9bb');glow.addColorStop(.3,'#80efff88');glow.addColorStop(1,'#80efff00');c.fillStyle=glow;c.fillRect(-220,-90,160,180);r.poly([[-112,-15],[-116-flame,2],[-112,20]],'#7ee2fa');r.poly([[-113,-8],[-115-flame*.75,2],[-113,11]],'#fff7ca')}
 r.poly([[-59,-16],[-87,-78],[-59,-71],[8,-20]],'#7588ad');r.poly([[-62,21],[-98,65],[-65,63],[19,22]],'#98b2cb');r.poly([[-104,-20],[-125,-48],[-108,-47],[-75,-19]],'#dec462');
 c.beginPath();c.moveTo(-112,-18);c.bezierCurveTo(-61,-38,75,-35,130,-1);c.bezierCurveTo(145,13,94,28,53,30);c.lineTo(-109,26);c.closePath();c.fillStyle='#e9eef0';c.fill();
 r.poly([[74,-25],[104,-15],[124,-2],[76,-5],[51,-15]],'#29486a');r.line(-91,14,83,14,'#d2ad52',5);r.line(-85,21,68,21,'#63899b',3);for(let i=0;i<6;i++)r.rect(-58+i*19,-13,11,11,'#64a9cb',4);r.rect(-114,-11,16,30,'#566a87',5);r.text('SKYPORT',6,4,10,'#647c93','center');c.restore();
 if(launch){r.pill(`PHÓNG TÀU · ${Math.round(progress*100)}%`,226,589,268,'#1c2a45','#b9eeec',17);for(let i=0;i<9;i++){const x=(i*107+t*100)%720;r.line(x,284+i*21,x-35-progress*70,302+i*21,'#c3ecff66',1)}}else r.pill('✦  ORBITAL TERMINAL · SKYPORT',198,589,324,'#263750','#c3e7ec',15);
 c.restore();
 r.rect(0,269,720,8,'#4a647c');r.rect(0,610,720,15,'#3d526b');for(let i=0;i<5;i++){r.rect(i*180,270,5,346,'#526982');r.line(i*180+6,280,i*180+6,607,'#c4f3ff22',2)}
}
