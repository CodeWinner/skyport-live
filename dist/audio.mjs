import {CueQueue,cueForEvent,isVietnam,isAirliner,tourOf} from './audio-rules.mjs';
import {UI} from './i18n.mjs';

// Bed levels per phase: [music, ambience, ambience low-pass Hz]
const PHASE_MIX={boarding:[1,1,16000],lastcall:[1,1,16000],final:[.8,1,16000],cabin:[.5,.55,700],takeoff:[.12,0,400],arrival:[.85,.35,1200]};
const EFFECT_FOR={ticket:'paper',stamp:'stamp',walk:'scan',gift:'gift',surprise:'gift',follow:'pop',takeoff:'launch'};
// Vietnam route: airliner instead of rocket, Vietnamese terminal chatter.
const effectFor=(type,s)=>type==='takeoff'&&isAirliner(s)?'jet':EFFECT_FOR[type];
const ambienceFor=s=>isVietnam(s)?'vi-ambience':tourOf(s)==='world'?'w-ambience':'ambience';

export class AudioDirector {
 get ui(){return UI[isAirliner(this.state)?'vi':'en']}
 constructor({onStatus=()=>{},getSettings=()=>({})}={}){
  this.onStatus=onStatus;this.getSettings=getSettings;this.queue=new CueQueue();this.enabled=false;this.state=null;this.round=0;this.token=0;this.playing=null;
  this.buffers=new Map();this.activeEffects=new Set();this.id=crypto.randomUUID();this.manifest={};this.beds=null;
  this.loading=fetch('audio/manifest.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(j=>this.manifest=j).catch(()=>this.onStatus(this.ui.a_unavailable));
  this.lease=setInterval(()=>{if(!this.enabled)return;try{const lease=JSON.parse(localStorage.getItem('skyport-audio-owner')||'null');if(lease&&lease.id!==this.id&&Date.now()-lease.at<3000){this.disable();this.onStatus(this.ui.a_other);return}localStorage.setItem('skyport-audio-owner',JSON.stringify({id:this.id,at:Date.now()}))}catch{}},1000);
 }
 async enable(){
  this.ctx??=new AudioContext();this.master??=this.ctx.createGain();
  if(!this.connected){this.master.connect(this.ctx.destination);this.connected=true}
  await this.ctx.resume();this.enabled=true;this.master.gain.value=this.getSettings().volume??.45;
  try{localStorage.setItem('skyport-audio-owner',JSON.stringify({id:this.id,at:Date.now()}))}catch{}
  await this.loading;this.startBeds();this.onStatus(this.ui.a_ready);return true;
 }
 disable(){this.enabled=false;this.cancel();if(this.master)this.master.gain.value=0;try{const lease=JSON.parse(localStorage.getItem('skyport-audio-owner')||'null');if(lease?.id===this.id)localStorage.removeItem('skyport-audio-owner')}catch{}}
 // Looping music + terminal ambience. They keep running; their gains follow phase, pause and voice ducking.
 async startBeds(){
  if(this.beds||!this.ctx)return;const ctx=this.ctx;
  const music=ctx.createGain(),amb=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=16000;
  music.gain.value=0;amb.gain.value=0;music.connect(this.master);lp.connect(amb);amb.connect(this.master);
  this.beds={music,amb,lp};
  try{const b=await this.buffer('music');const src=ctx.createBufferSource();src.buffer=b;src.loop=true;src.connect(music);src.start()}catch{}
  await this.swapAmbience();this.updateBeds();
 }
 // The terminal chatter follows the route (English/multilingual for space, Vietnamese for the Vietnam route).
 async swapAmbience(){
  if(!this.beds||!this.ctx)return;const id=ambienceFor(this.state);if(this.beds.ambId===id)return;this.beds.ambId=id;
  try{const b=await this.buffer(id);if(this.beds.ambId!==id)return;const src=this.ctx.createBufferSource();src.buffer=b;src.loop=true;src.connect(this.beds.lp);try{this.beds.ambSrc?.stop()}catch{}this.beds.ambSrc=src;src.start()}catch{}
 }
 updateBeds(){
  if(!this.beds||!this.ctx)return;const s=this.state,set=this.getSettings(),t=this.ctx.currentTime;
  const [m,a,f]=PHASE_MIX[s?.phase]||PHASE_MIX.boarding;
  const speaking=this.playing&&this.playing.source;const duck=speaking?(this.playing.priority>=80?.35:.6):1;
  const on=this.enabled&&!s?.paused?1:0;
  this.beds.music.gain.setTargetAtTime(on*m*duck*(set.music??.6)*.55,t,speaking?.08:.5);
  this.beds.amb.gain.setTargetAtTime(on*a*(speaking?.75:1)*(set.ambience??.6),t,.4);
  this.beds.lp.frequency.setTargetAtTime(f,t,.6);
 }
 cancel(){this.token++;this.queue.clear();for(const effect of this.activeEffects){try{effect.stop()}catch{}}this.activeEffects.clear();const p=this.playing;this.playing=null;try{p?.source?.stop()}catch{}try{this.playingLaunch?.stop()}catch{}clearTimeout(p?.timer);if('speechSynthesis'in window)speechSynthesis.cancel();this.updateBeds()}
 sync(s){if(this.round!==s.round||(!this.state?.paused&&s.paused)){this.cancel()}this.round=s.round;this.state=s;this.swapAmbience();this.master&&(this.master.gain.value=this.enabled?(this.getSettings().volume??.45):0);this.updateBeds();if(s.paused)return;this.pump()}
 handle(e,s){
  if(!this.enabled||s.paused||(e.round!==undefined&&e.round!==s.round))return;
  const speech=this.getSettings().speech!==false;
  // A more important announcement (next phase) interrupts the one still ringing. Cancel first so the
  // effects below are not cancelled with it.
  // Browser-voice mode reads clip text with one voice, so it keeps the Vietnamese calls instead of bilingual ones.
  const st=this.getSettings(),cue=cueForEvent(e,s,{bilingual:st.bilingual!==false&&st.voice!=='browser'});
  // A held call (final boarding) always finishes; only the countdown may cut it. The next cue waits in the queue.
  const held=this.playing?.hold&&cue?.priority<120;
  if(cue&&speech&&!held&&cue.priority>=80&&(this.playing?.priority??0)<cue.priority)this.cancel();
  const fx=effectFor(e.type,s);if(fx)this.effect(fx);
  // Chimes and the seat-belt sign are baked into the spoken PA clips; play them alone when speech is off.
  if(!speech&&['lastcall','newflight','final','arrival'].includes(e.type))this.effect('chime');
  if(!speech&&e.type==='cabin')this.effect('seatbelt');
  if(cue&&speech){this.queue.push(cue,s.round);this.pump()}
 }
 async buffer(id){if(this.buffers.has(id))return this.buffers.get(id);const task=fetch(`audio/${this.manifest[id]?.file||id+'.wav'}`).then(r=>{if(!r.ok)throw Error('Missing audio');return r.arrayBuffer()}).then(b=>this.ctx.decodeAudioData(b));this.buffers.set(id,task);try{return await task}catch(e){this.buffers.delete(id);throw e}}
 async effect(id){
  if(!this.enabled)return;const token=this.token;
  try{const b=await this.buffer(id);if(!this.enabled||token!==this.token)return;const source=this.ctx.createBufferSource();source.buffer=b;const gain=this.ctx.createGain();
   gain.gain.value=(this.getSettings().effects??.45)*(id==='launch'||id==='jet'?1.1:this.playing?.priority>=80?.35:.7);
   source.connect(gain);gain.connect(this.master);this.activeEffects.add(source);source.onended=()=>this.activeEffects.delete(source);source.start();
   if(id==='launch'||id==='jet'){try{this.playingLaunch?.stop()}catch{}this.playingLaunch=source}}
  catch{this.tone(id)}
 }
 tone(id){if(!this.enabled)return;const source=this.ctx.createOscillator(),gain=this.ctx.createGain(),t=this.ctx.currentTime;source.frequency.value=id==='stamp'?170:660;gain.gain.setValueAtTime(.06,t);gain.gain.exponentialRampToValueAtTime(.001,t+.18);source.connect(gain);gain.connect(this.master);source.start();source.stop(t+.2)}
 async pump(){
  if(!this.enabled||this.playing||(this.state?.paused&&this.queue.items[0]?.group!=='preview'))return;
  const job=this.queue.next(this.round);if(!job)return;const token=this.token;this.playing={...job,token};const settings=this.getSettings();
  // Name greeting: browser voice in the route's language when available (and enabled), else the recorded line.
  if(job.speak&&settings.names!==false&&this.voices(job.lang).length)return this.speak(job,token);
  if(settings.voice==='browser')return this.speak(job,token);
  try{const b=await this.buffer(job.id);if(!this.enabled||this.token!==token||this.playing?.id!==job.id)return;if(Date.now()>job.expires+(job.delay||0))return this.done(token);
   const source=this.ctx.createBufferSource();source.buffer=b;source.playbackRate.value=(settings.rate??1)*2**((settings.pitch??0)/12);
   const gain=this.ctx.createGain();gain.gain.value=1;source.connect(gain);gain.connect(this.master);this.playing.source=source;
   this.onStatus(`${this.manifest[job.id]?.role==='pa'?this.ui.a_pa:this.ui.a_att} · ${this.manifest[job.id]?.text||job.id}`);
   source.onended=()=>this.done(token);source.start(this.ctx.currentTime+(job.delay||0)/1000);this.updateBeds()}
  catch{if(token===this.token)this.speak(job,token)}
 }
 speak(job,token){if(!('speechSynthesis'in window)){this.onStatus(this.ui.a_noSpeech);return this.done(token)}const vi=job.lang?job.lang==='vi':isVietnam(this.state),settings=this.getSettings(),text=(settings.names!==false&&job.speak)||this.manifest[job.id]?.text||job.id.replaceAll('-',' ');const u=new SpeechSynthesisUtterance(text);const voices=this.voices(vi?'vi':'en');u.voice=(job.speak&&(voices.find(v=>v.voiceURI===settings.nameVoiceURI)||voices.find(v=>v.localService)))||voices.find(v=>v.voiceURI===settings.voiceURI)||voices.find(v=>v.lang===(vi?'vi-VN':'en-US'))||voices[0]||null;u.lang=u.voice?.lang||(vi?'vi-VN':'en-US');u.rate=settings.rate??1;u.pitch=2**((settings.pitch??0)/12);u.volume=settings.volume??.45;let ended=false;const done=()=>{if(ended)return;ended=true;if(this.token===token)this.done(token)};const timer=setTimeout(()=>{if(token===this.token){speechSynthesis.cancel();done()}},18000);if(this.playing)this.playing.timer=timer;u.onend=u.onerror=done;this.onStatus(`${this.ui.a_browser} · ${text}`);speechSynthesis.speak(u)}
 voices(lang){if(!lang||!('speechSynthesis'in globalThis))return [];return speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith(lang))}
 done(token){if(token!==this.token)return;clearTimeout(this.playing?.timer);this.playing=null;this.updateBeds();this.pump()}
 // Preview a full cue (e.g. a name greeting) with preview priority.
 async previewCue(cue){if(!this.enabled)await this.enable();this.cancel();this.queue.push({...cue,priority:110,ttl:10000,group:'preview'},this.round);this.pump()}
 async preview(id){if(!this.enabled)await this.enable();this.cancel();this.queue.push({id,priority:110,ttl:10000,group:'preview'},this.round);this.pump()}
 pause(){this.cancel();try{this.playingLaunch?.stop()}catch{}}
}
