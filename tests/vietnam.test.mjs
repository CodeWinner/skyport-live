import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Airport,destinations,vietnamDestinations,FINAL_MS} from '../dist/engine.mjs';
import {cueForEvent} from '../dist/audio-rules.mjs';
import {STR,UI,str} from '../dist/i18n.mjs';
const manifest=JSON.parse(fs.readFileSync(new URL('../dist/audio/manifest.json',import.meta.url)));
const fixture=tour=>{let t=1000000;const g=new Airport({now:()=>t,tour});g.auto=false;return {g,advance:ms=>{t+=ms;g.tick()}}};

test('20 Vietnam destinations: unique ids and passport codes, board names fit, codes never clash with space stamps',()=>{
 assert.equal(vietnamDestinations.length,20);
 const themes=new Set([...destinations,...vietnamDestinations].map(d=>d.theme)),codes=new Set([...destinations,...vietnamDestinations].map(d=>d.code));
 assert.equal(themes.size,50);assert.equal(codes.size,50);
 for(const d of vietnamDestinations){assert.equal(d.tour,'vietnam');assert.ok(d.name.length<=13,d.name);assert.match(d.code,/^[A-Z]{4}$/);assert.ok(d.title&&d.say&&d.province&&d.highlight);assert.equal(d.look.kind,'city');assert.ok(d.look.scene.length>=2)}
 assert.deepEqual(vietnamDestinations.map(d=>d.title).slice(0,3),['Hà Nội','TP. Hồ Chí Minh','Đà Nẵng']);
});

test('Vietnam tour runs a full flight: Hà Nội stamp, then TP.HCM; demo names and default name are Vietnamese',()=>{
 const {g,advance}=fixture('vietnam');assert.equal(g.dest.title,'Hà Nội');assert.equal(g.snapshot().tour,'vietnam');
 g.event('member',{id:'a'});assert.equal(g.users.get('a').name,'Hành khách');g.event('chat',{id:'a',name:'Lan'},{text:'xin chào'});
 advance(2600);advance(4800);assert.deepEqual(g.boarded,['a']);
 g.deadline=1000000+2600+4800;advance(100);assert.equal(g.phase,'final');advance(FINAL_MS);advance(9000);advance(9000);assert.equal(g.phase,'arrival');
 assert.deepEqual(g.history.a.stamps,['HANO']);advance(6500);assert.equal(g.dest.name,'TP.HCM');
 g.command('demo');assert.ok([...g.users.values()].some(p=>p.name==='Minh Anh'));
});

test('switching route during boarding restarts boarding at the first stop and keeps queue, check-ins and upgrades',()=>{
 const {g,advance}=fixture('space');g.event('member',{id:'a'});g.event('like',{id:'a'},{count:1});g.event('gift',{id:'b'},{coins:10,key:'g'});
 advance(2600);advance(4800);assert.equal(g.boarded.length,1);const round=g.round;
 g.command('tour',{tour:'vietnam'});
 assert.equal(g.tour,'vietnam');assert.equal(g.dest.theme,'hanoi');assert.equal(g.round,round+1);assert.equal(g.phase,'boarding');assert.deepEqual(g.boarded,[]);assert.equal(g.service,null);
 assert.equal(g.users.get('b').tier,2);assert.equal(g.users.get('a').status,'waiting');assert.ok(g.users.get('a').ready);
 assert.equal(g.events.at(-1).type,'newflight');assert.equal(g.events.at(-1).tour,'vietnam');
 g.command('tour',{tour:'vietnam'});assert.equal(g.round,round+1,'same route is a no-op');
 assert.throws(()=>g.command('tour',{tour:'mars'}),/Hành trình không hợp lệ/);
 g.phase='cabin';assert.throws(()=>g.command('tour',{tour:'space'}),/Chờ chuyến bay hiện tại kết thúc/);
});

test('Vietnamese chat commands: CÀ PHÊ / ca phe rest, HỘ CHIẾU shows stamps, anything else rejoins',()=>{
 const {g}=fixture('vietnam');g.event('chat',{id:'a'},{text:'Ca Phe'});assert.equal(g.queue().length,0);g.event('chat',{id:'a'},{text:'hộ chiếu'});assert.equal(g.queue().length,0);assert.equal(g.events.at(-1).type,'passport');g.event('chat',{id:'a'},{text:'đi Đà Lạt thôi'});assert.equal(g.queue().length,1);
});

test('every Vietnam cue is a Vietnamese clip that exists and fits its phase',()=>{
 for(const destination of vietnamDestinations){const s={tour:'vietnam',destination,users:[{id:'a',trips:0}]};
  for(const type of ['ticket','board','gift','follow','welcome','cafe','lastcall','final','cabin','takeoff','newflight','arrival','surprise']){const cue=cueForEvent({type,passenger:{id:'a'},tier:3,seq:1},s);
   assert.ok(cue.id.startsWith('vi-'),cue.id);assert.ok(manifest[cue.id],cue.id);assert.ok(manifest[cue.id].duration>0);assert.ok(fs.existsSync(new URL(`../dist/audio/${manifest[cue.id].file}`,import.meta.url)),manifest[cue.id].file)}
  assert.ok(manifest['vi-lastcall-'+destination.theme].duration<19);
  // The next flight's new round cancels speech at 6.5 s. Clips end in ~2.5 s of hall reverb, so a clip no longer
  // than the English arrival calls (same PA chain, words end before the cut) keeps its words whole.
  const longestSpace=Math.max(...destinations.map(d=>manifest['arrival-'+d.theme].duration));
  assert.ok(manifest['vi-arrival-'+destination.theme].duration<=longestSpace,destination.theme)}
 assert.ok(manifest['vi-final'].duration+.4<FINAL_MS/1000);assert.ok(manifest['vi-cabin'].duration<9);assert.ok(manifest['vi-takeoff'].duration<4.6);
 for(const id of ['jet','vi-ambience']){assert.ok(manifest[id]);const b=fs.readFileSync(new URL(`../dist/audio/${manifest[id].file}`,import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF')}
 assert.equal(cueForEvent({type:'ticket',passenger:{id:'a'}},{tour:'space',destination:destinations[0],users:[]}).id.startsWith('vi-'),false);
});

test('Vietnamese text: every stage/panel string exists in both languages; speech bubbles match the recorded lines',()=>{
 for(const [a,b] of [[STR.en,STR.vi],[UI.en,UI.vi]]){assert.deepEqual(Object.keys(b).sort(),Object.keys(a).sort());for(const k in a)assert.equal(typeof b[k],typeof a[k],k)}
 assert.equal(str({tour:'vietnam'}),STR.vi);assert.equal(str({tour:'space'}),STR.en);
 const sp=STR.vi.speech;const recorded=Object.values(manifest).filter(m=>m.role==='attendant').map(m=>m.text);
 for(const line of [...sp.ticket,...sp.frequent,...sp.board,...sp.follow,...sp.cafe,...sp.welcome,...sp.gift])assert.ok(recorded.includes(line),line);
 assert.equal(STR.vi.tiers.length,4);
});

test('priority passengers are greeted by name at the desk; economy keeps the recorded passport line',async()=>{
 const {nameCue,spokenName}=await import('../dist/audio-rules.mjs');
 const vi={tour:'vietnam',destination:vietnamDestinations[0],users:[{id:'a',trips:0}]};
 const c=cueForEvent({type:'ticket',passenger:{id:'a',name:'Bảo Ngọc 🌸✨',tier:2},seq:3},vi);
 assert.equal(c.speak,'Chào mừng Bảo Ngọc, khách hạng thương gia!');assert.equal(c.lang,'vi');assert.equal(c.id,'vi-business');assert.ok(manifest[c.id],'recorded fallback exists');
 assert.equal(cueForEvent({type:'ticket',passenger:{id:'a',name:'Mai',tier:3}},vi).speak,'Chào mừng Mai, khách hạng nhất!');
 assert.equal(cueForEvent({type:'ticket',passenger:{id:'a',name:'Mai',tier:1}},{tour:'space',destination:destinations[0],users:[]}).speak,'Welcome aboard, Mai! Premium.');
 assert.equal(cueForEvent({type:'ticket',passenger:{id:'a',name:'Mai',tier:0},seq:1},vi).speak,undefined);
 assert.equal(spokenName('🔥🔥🔥'),'');assert.equal(nameCue({passenger:{name:'💎💎',tier:2}},vi).speak,'Chào mừng khách hạng thương gia!');
 assert.ok(spokenName('a'.repeat(80)).length<=24);
});

test('every priority passenger in a row is greeted by name (not blocked by the previous boarding line)',async()=>{
 const {CueQueue}=await import('../dist/audio-rules.mjs');let t=1e6;const g=new Airport({now:()=>t,tour:'vietnam'});g.auto=false;const q=new CueQueue(()=>t);
 ['Lan','Huy','Vy','Khoa'].forEach((n,i)=>{g.event('member',{id:'b'+i,name:n});g.event('gift',{id:'b'+i},{coins:10,key:'k'+i})});
 let seq=0;const greeted=[];for(let i=0;i<260;i++){t+=100;g.tick();for(const e of g.events){if(e.seq<=seq)continue;seq=e.seq;const c=cueForEvent(e,g.snapshot());if(c&&q.push(c,g.round)&&c.speak)greeted.push(e.passenger.name)}}
 assert.deepEqual(greeted,['Lan','Huy','Vy','Khoa']);
});
