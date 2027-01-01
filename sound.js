import {duration} from './story.js';
function bank(c){
 const master=c.createGain(),music=c.createGain(),sfx=c.createGain();
 music.connect(master);sfx.connect(master);master.connect(c.destination);
 const noise=c.createBuffer(1,c.sampleRate,c.sampleRate);
 let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 function play(at,n,h,d,v,end=0,g=sfx){
  const o=n==='noise'?c.createBufferSource():c.createOscillator(),a=c.createGain();
  if(n==='noise'){o.buffer=noise;o.loop=true;let f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=h;f.Q.value=1.2;o.connect(f);f.connect(a)}
  else{o.type=n;o.frequency.setValueAtTime(h,at);if(end)o.frequency.exponentialRampToValueAtTime(end,at+d);o.connect(a)}
  a.gain.setValueAtTime(.00001,at);a.gain.exponentialRampToValueAtTime(v,at+.009);a.gain.exponentialRampToValueAtTime(.00001,at+d);
  a.connect(g);o.start(at);o.stop(at+d+.01)
 }
 function beat(i,t,fast){
  let n=i%32,root=[38,43,36,41][n>>3];
  const note=(m,l,v,b='triangle',delay=0)=>play(t+delay,b,440*2**((m-69)/12),l,v,0,music);
  if(i%2===0){note(root+[0,7,12,7][n%8>>1],.41,.28);play(t,'sine',125,.175,.21,43,music)}
  if(n%4===2){play(t,'noise',1780,.185,.18,0,music);play(t,'triangle',328,.137,.1,153,music)}
  play(t,'noise',7070,n%4===3?.17:.079,.091,0,music);
  if(n%4===1||n%8===7)for(let k of [12,15,22])note(root+k,.278,.072,'triangle',.017);
  let riff=[14,0,17,19,21,0,24,21,19,17,0,12,14,0,15,17,19,0,17,15,12,0,14,0,21,19,17,0,15,17,12,0][n];
  if(riff){note(50+riff,.324,.083);if(fast)note(38+riff,.21,.03,'sawtooth')}
 }
 function cue(key,v=0,t=c.currentTime){
  const a=(n,h,d,z,end=0,off=0)=>play(t+off,n,h,d,z,end);
  if(['cash','tick','chime','win','water'].includes(key)){
   let p=key==='cash'?690+33*Math.min(v,9):key==='tick'?1032:510;
   a('sine',p,.32,.18);if(key!=='tick')a('sine',p*1.5,.43,.18,0,.095);
   if(key==='win')[1.25,1.5,2].forEach((r,i)=>a('triangle',p*r,.61,.15,0,.23+.124*i));
   if(key==='cash')a('noise',3333,.141,.26);
  }else if(key==='tape'||key==='hiss'){for(let i=0;i<5;i++)a('noise',key==='hiss'?922+i*330:3012-i*264,.223,.27,0,.048*i)}
  else if(['bang','crush','clang','door','engine'].includes(key)){
   a('sine',201,.38,.43,32);a('noise',key==='engine'?224:624,key==='engine'?2.69:.45,.41);
   if(key==='crush'){a('triangle',390,.36,.18,72,.049);a('sine',1476,.137,.123,692,.28)}
   if(key==='door')for(let i=0;i<3;i++)a('square',541,.26,.067,421,.285*i)
  }else if(key==='pa'||key==='delay'){[371,287,387,264,316,254].forEach((x,i)=>a('sawtooth',x,.23,.043,x*.85,i*.128))}
  else if(key==='fail')a('sawtooth',392,.828,.131,76);
  else a('sine',213,.18,.22,683)
 }
 return {master,music,sfx,beat,cue}
}
export function track(instrument,start){
 for(let i=0;i<78;i++)instrument.beat(i,start+i*.25,i>29&&i<72);
 for(const [t,k] of [[0,'engine'],[.22,'chime'],[3.2,'cash'],[3.45,'cash'],[3.7,'cash'],[3.95,'cash'],[6.3,'pa'],[9.52,'hiss'],[10.34,'hiss'],[10.91,'crush'],[12.41,'engine'],[14.57,'door'],[15.91,'engine'],[18.52,'win'],[19.58,'cash']])instrument.cue(k,1,start+t)
}
export async function recordAudio(){
 const c=new OfflineAudioContext(1,44100*duration,44100),b=bank(c);
 b.master.gain.value=.92;b.music.gain.value=.82;track(b,0);
 const wav=await c.startRendering();const pcm=Int16Array.from(wav.getChannelData(0),x=>Math.min(1,Math.max(-1,x))*32766);
 const bytes=new Uint8Array(pcm.buffer);let res='';for(let i=0;i<bytes.length;i+=8192)res+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(res)
}
export function speaker(){
 let c,b,n=0,next=0,muted=false;
 const init=()=>{if(!c){c=new AudioContext();b=bank(c)}if(c.state==='suspended')c.resume().catch(()=>{})};
 return {init,volume(s,mute=false){if(!b)return;muted=mute;b.master.gain.setTargetAtTime(mute?0:s.masterVol,c.currentTime,.025);b.music.gain.value=s.musicVol;b.sfx.gain.value=s.sfxVol},
 cue(k,v){if(b&&!muted)b.cue(k,v)},tick(fast){if(!b||muted)return;const t=c.currentTime;if(next<t+.09){next=Math.max(next,t);b.beat(n++,next,fast);next+=fast?.218:.245}},
 movie(){init();track(b,c.currentTime)},stop(){if(c){b.master.gain.setTargetAtTime(0,c.currentTime,.012);let old=c;setTimeout(()=>old.close(),120);b=c=null;next=n=0;init()}},
 focus(yes){if(c){if(yes)c.resume().catch(()=>{});else c.suspend().catch(()=>{})}}}
}
