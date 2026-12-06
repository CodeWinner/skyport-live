import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Airport,destinations,vietnamDestinations,worldDestinations,FINAL_MS} from '../dist/engine.mjs';
import {cueForEvent} from '../dist/audio-rules.mjs';
import {str,STR,UI} from '../dist/i18n.mjs';
const manifest=JSON.parse(fs.readFileSync(new URL('../dist/audio/manifest.json',import.meta.url)));
const clip=id=>{assert.ok(manifest[id],id);assert.ok(fs.existsSync(new URL(`../dist/audio/${manifest[id].file}`,import.meta.url)),id);return manifest[id]};

test('31 world cities (30 + Da Nang): unique ids/codes/gates/flights across all routes, country + IATA + English highlight',()=>{
 assert.equal(worldDestinations.length,31);
 const all=[...destinations,...vietnamDestinations,...worldDestinations];
 assert.equal(new Set(all.map(d=>d.theme)).size,81);assert.equal(new Set(all.map(d=>d.code)).size,81);
 assert.equal(new Set(worldDestinations.map(d=>d.gate)).size,31);assert.equal(new Set(worldDestinations.map(d=>d.flight)).size,31);
 for(const d of worldDestinations){assert.equal(d.tour,'world');assert.ok(d.name.length<=13,d.name);assert.match(d.code,/^[A-Z]{4}$/);assert.match(d.iata,/^[A-Z]{3}$/);
  assert.ok(d.country&&d.countryEn&&d.title&&d.say&&d.highlight&&d.highlightEn,d.theme);assert.equal(d.countryEn,d.countryEn.toUpperCase());
  assert.doesNotMatch(d.title+d.highlightEn,/[ăâđêôơưĐ]/,'English stage text');assert.equal(d.look.kind,'city');assert.ok(d.look.scene.length>=1)}
 assert.deepEqual(worldDestinations.slice(0,3).map(d=>[d.title,d.countryEn]),[['Paris','FRANCE'],['Madrid','SPAIN'],['Tokyo','JAPAN']]);
 assert.equal(worldDestinations.at(-2).title,'Venice');assert.deepEqual([worldDestinations.at(-1).title,worldDestinations.at(-1).countryEn,worldDestinations.at(-1).iata],['Da Nang','VIETNAM','DAD']);
});

test('world route: English stage in airline wording, Vietnamese host panel, full flight Paris → Madrid',()=>{
 const S=str({tour:'world'});assert.equal(S,STR.world);assert.deepEqual(Object.keys(S).sort(),Object.keys(STR.en).sort());
 assert.equal(S.boardTitle,'◉  DEPARTURES');assert.equal(S.gate,'GATE');assert.equal(S.speech,STR.en.speech,'bubbles = recorded English attendant lines');
 assert.equal(S.placeLine(worldDestinations[0]),'FRANCE  ·  CDG');assert.equal(S.highlight(worldDestinations[0]),'Highlight: Eiffel Tower');
 for(const v of Object.values(S))if(typeof v==='string')assert.doesNotMatch(v,/LAUNCH|PAD|MISSION|SPACE|ZERO-G/,v);
 let t=1e6;const g=new Airport({now:()=>t,tour:'vietnam'});g.auto=false;const advance=ms=>{t+=ms;g.tick()};
 g.command('tour',{tour:'world'});assert.equal(g.tour,'world');assert.equal(g.dest.title,'Paris');
 g.event('member',{id:'a'});assert.equal(g.users.get('a').name,'Passenger');g.event('like',{id:'a'},{count:1});
 advance(2600);advance(4800);assert.deepEqual(g.boarded,['a']);
 g.deadline=t;advance(100);advance(FINAL_MS);advance(9000);advance(9000);assert.equal(g.phase,'arrival');
 assert.deepEqual(g.history.a.stamps,['PARI']);advance(6500);assert.equal(g.dest.title,'Madrid');
 assert.throws(()=>{g.phase='cabin';g.command('tour',{tour:'space'})},/Chờ chuyến bay/,'host messages stay Vietnamese');
 assert.ok(UI.vi.bilingualPA&&UI.en.bilingualPA);
});

test('world audio: English crew, bilingual airport calls (or English only), every clip fits its phase',()=>{
 const longestSpace=Math.max(...destinations.map(d=>manifest['arrival-'+d.theme].duration));
 for(const destination of worldDestinations){const s={tour:'world',destination,users:[{id:'a',trips:0}]};
  for(const type of ['ticket','board','gift','follow','welcome','cafe','surprise']){const cue=cueForEvent({type,passenger:{id:'a'},tier:3,seq:1},s);assert.ok(!/^(vi|w)-/.test(cue.id),cue.id);clip(cue.id)}
  assert.equal(cueForEvent({type:'cabin'},s).id,'w-cabin');assert.equal(cueForEvent({type:'takeoff'},s).id,'w-takeoff');
  for(const [type,kind] of [['newflight','departure'],['lastcall','lastcall'],['final','final'],['arrival','arrival']]){
   assert.equal(cueForEvent({type},s).id,`w-${kind}-${destination.theme}`);assert.equal(cueForEvent({type},s,{bilingual:false}).id,`wen-${kind}-${destination.theme}`);
   for(const p of ['w','wen']){const m=clip(`${p}-${kind}-${destination.theme}`);
    if(kind==='lastcall')assert.ok(m.duration<19,m.file);
    if(kind==='arrival')assert.ok(m.duration<=longestSpace,`${m.file} ${m.duration}`);   // new round cancels speech at 6.5 s
    if(kind==='final')assert.ok(m.duration+.4<FINAL_MS/1000,`${m.file} ${m.duration}`)}}
  assert.ok(manifest[`w-departure-${destination.theme}`].lang[0].startsWith('en'),'English first')}
 const bilingual=worldDestinations.filter(d=>manifest[`w-departure-${d.theme}`].lang.length===2).length;assert.equal(bilingual,24,'all but the 7 English-speaking cities');
 assert.ok(clip('w-cabin').duration<9);assert.ok(clip('w-takeoff').duration<4.6);assert.ok(clip('w-ambience'));
 const c=cueForEvent({type:'ticket',passenger:{id:'a',name:'Lan',tier:2},seq:1},{tour:'world',destination:worldDestinations[0],users:[]});
 assert.equal(c.lang,'en');assert.equal(c.speak,'Welcome aboard, Lan! Business class.');assert.equal(c.id,'business');
});
