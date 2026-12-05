export function cueForEvent(e,s){
 const destination=s.destination.theme;
 if(e.type==='ticket'){const p=s.users.find(p=>p.id===e.passenger.id);return {id:p?.trips?'frequent':'passport',priority:20,ttl:2600,group:'attendant'}}
 if(e.type==='board')return {id:'boarding',priority:10,ttl:1800,group:'attendant'};
 if(e.type==='gift')return {id:e.tier===3?'first':e.tier===2?'business':e.tier===1?'premium':'thanks',priority:25,ttl:3500,group:'gift'};
 if(e.type==='follow')return {id:'welcome',priority:10,ttl:3000,group:'social'};
 if(e.type==='cafe')return {id:'lounge',priority:10,ttl:2500,group:'social'};
 if(e.type==='lastcall')return {id:`lastcall-${destination}`,priority:90,ttl:5000,group:'announcement'};
 if(e.type==='cabin')return {id:'cabin',priority:100,ttl:3000,group:'announcement'};
 if(e.type==='newflight')return {id:`departure-${destination}`,priority:100,ttl:6000,group:'announcement'};
 if(e.type==='arrival')return {id:`arrival-${destination}`,priority:100,ttl:4000,group:'announcement'};
 if(e.type==='surprise')return {id:'surprise',priority:40,ttl:3000,group:'gift'};
 return null;
}
export class CueQueue {
 constructor(now=Date.now){this.now=now;this.items=[];this.lastGroup=new Map()}
 push(cue,round){const now=this.now();if(cue.priority<80&&now-(this.lastGroup.get(cue.group)??-Infinity)<(cue.group==='gift'?6000:3500))return false;this.lastGroup.set(cue.group,now);this.items.push({...cue,round,expires:now+cue.ttl});this.items.sort((a,b)=>b.priority-a.priority);this.items=this.items.slice(0,6);return true}
 next(round){const now=this.now();this.items=this.items.filter(j=>j.round===round&&j.expires>=now);return this.items.shift()}
 clear(){this.items=[];this.lastGroup.clear()}
}
