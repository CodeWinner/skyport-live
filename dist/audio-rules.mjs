// Maps game events to spoken cues. Clip ids must exist in audio/manifest.json (built by tools/build-audio.py).
const pick=(list,seq=0)=>list[Math.abs(seq|0)%list.length];
// Vietnam route: the same cues from the Vietnamese clip set (ids prefixed vi-); takeoff is the captain's call.
// World route: English attendant (the space-route recordings), airline cabin/captain calls (w-cabin, w-takeoff),
// and bilingual airport calls: English + the city's language (w-<kind>-<city>), or English only (wen-<kind>-<city>)
// when the host turns bilingual calls off (opt.bilingual===false).
const AIRPORT={newflight:'departure',lastcall:'lastcall',final:'final',arrival:'arrival'};
export function cueForEvent(e,s,opt={}){if(e.type==='ticket'&&e.passenger?.tier>0)return nameCue(e,s);const cue=baseCue(e,s);if(!cue)return cue;const tour=tourOf(s);
 if(tour==='world'){if(AIRPORT[e.type])return {...cue,id:`${opt.bilingual===false?'wen':'w'}-${AIRPORT[e.type]}-${s.destination.theme}`};if(e.type==='cabin')return {...cue,id:'w-cabin'};if(e.type==='takeoff')return {...cue,id:'w-takeoff'};return cue}
 if(tour!=='vietnam')return cue;return {...cue,id:cue.id==='countdown'?'vi-takeoff':'vi-'+cue.id}}
// Priority passengers (gift upgrade) are greeted by name at the desk. Names cannot be pre-recorded, so the
// line is spoken by a browser voice of the route's language; without one, the recorded class greeting plays.
const TIER_SAY={vi:['','phổ thông đặc biệt','hạng thương gia','hạng nhất'],en:['','Premium','Business class','First class']};
export function spokenName(name){const n=String(name||'').normalize('NFC').replace(/[^\p{L}\p{N} .'-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,24).trim();return /\p{L}/u.test(n)?n:''}
export function nameCue(e,s){const vi=isVietnam(s),tier=Math.min(3,e.passenger.tier),name=spokenName(e.passenger.name);
 const speak=vi?(name?`Chào mừng ${name}, khách ${TIER_SAY.vi[tier]}!`:`Chào mừng khách ${TIER_SAY.vi[tier]}!`):(name?`Welcome aboard, ${name}! ${TIER_SAY.en[tier]}.`:`Welcome aboard! ${TIER_SAY.en[tier]}.`);
 return {id:(vi?'vi-':'')+['','premium','business','first'][tier],speak,lang:vi?'vi':'en',priority:30,ttl:3500,group:'attendant',always:true}}
export const tourOf=s=>s?.tour||s?.destination?.tour;
// Vietnamese voices: Vietnam route only (the World route speaks English).
export const isVietnam=s=>tourOf(s)==='vietnam';
// Airliner sound world (jet takeoff): Vietnam and World routes.
export const isAirliner=s=>{const t=tourOf(s);return t==='vietnam'||t==='world'};
function baseCue(e,s){
 const destination=s.destination.theme;
 if(e.type==='ticket'){const p=s.users.find(p=>p.id===e.passenger.id);return {id:p?.trips?'frequent':pick(['passport','passport-2'],e.seq),priority:20,ttl:2600,group:'attendant'}}
 if(e.type==='board')return {id:pick(['boarding','boarding-2','boarding-3'],e.seq),priority:10,ttl:1800,group:'attendant'};
 if(e.type==='gift')return {id:e.tier===3?'first':e.tier===2?'business':e.tier===1?'premium':'thanks',priority:25,ttl:3500,group:'gift'};
 if(e.type==='follow')return {id:'follow',priority:10,ttl:3000,group:'social'};
 if(e.type==='welcome')return {id:'welcome',priority:5,ttl:2000,group:'social'};
 if(e.type==='cafe')return {id:'lounge',priority:10,ttl:2500,group:'social'};
 if(e.type==='lastcall')return {id:`lastcall-${destination}`,priority:90,ttl:5000,group:'announcement'};
 if(e.type==='final')return {id:'final',priority:95,ttl:2500,group:'announcement',hold:true};
 if(e.type==='cabin')return {id:'cabin',priority:100,ttl:6000,group:'announcement'};
 if(e.type==='takeoff')return {id:'countdown',priority:120,ttl:1500,group:'announcement'};
 if(e.type==='newflight')return {id:`departure-${destination}`,priority:100,ttl:6000,group:'announcement'};
 if(e.type==='arrival')return {id:`arrival-${destination}`,priority:100,ttl:4000,group:'announcement'};
 if(e.type==='surprise')return {id:'surprise',priority:40,ttl:3000,group:'gift'};
 return null;
}
export class CueQueue {
 constructor(now=Date.now){this.now=now;this.items=[];this.lastGroup=new Map()}
 // always: skips the chatter cooldown (name greetings: one per passenger at the desk, already 5.35 s apart).
 push(cue,round){const now=this.now();if(cue.priority<80&&!cue.always&&now-(this.lastGroup.get(cue.group)??-Infinity)<(cue.group==='gift'?6000:3500))return false;this.lastGroup.set(cue.group,now);this.items.push({...cue,round,expires:now+cue.ttl});this.items.sort((a,b)=>b.priority-a.priority);this.items=this.items.slice(0,6);return true}
 next(round){const now=this.now();this.items=this.items.filter(j=>j.round===round&&j.expires>=now);return this.items.shift()}
 clear(){this.items=[];this.lastGroup.clear()}
}
