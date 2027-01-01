'use strict';
// Relative to the camera basis. Web Audio faces -Z by default.
function soundPosition14(q,y=1){
 const x=q.x-camPos[0],z=q.z-camPos[2],c=Math.cos(camYaw),s=Math.sin(camYaw);
 return [-x*c+z*s,y-camPos[1],-x*s-z*c]
}
let mix14=null,hornUntil14=-1;
function initMix14(){
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 if(!AudioEngine||!ambienceOn)return;
 if(!mix14){
  try{
   let ctx=new AudioEngine(),master=ctx.createGain(),limiter=ctx.createDynamicsCompressor(),echo=ctx.createDelay(.35),room=ctx.createGain();
   master.gain.value=.62;master.connect(limiter);limiter.connect(ctx.destination);
   echo.delayTime.value=.082;room.gain.value=.048;echo.connect(room);room.connect(master);
   const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),w=noise.getChannelData(0);
   let seed=31543;
   for(let i=0;i<w.length;i++){seed=Math.imul(seed,1664525)+1013904223|0;w[i]=seed/2147483648}
   mix14={ctx,master,room,echo,noise,loops:new Map(),last:-1};
   // Reuse the original local engine recording. HTML audio remains a fallback.
   if(typeof fetch==='function')fetch('./engine-loop.m4a').then(r=>r.arrayBuffer()).then(a=>ctx.decodeAudioData(a)).then(b=>{mix14.motor=b}).catch(()=>{});
  }catch(e){return}
 }
 if(mix14.ctx.state==='suspended')mix14.ctx.resume().catch(()=>{})
}
function place14(panner,q,y){
 const pos=soundPosition14(q,y);
 if(panner.positionX)for(let i=0;i<3;i++)panner[['positionX','positionY','positionZ'][i]].setTargetAtTime(pos[i],mix14.ctx.currentTime,.034);
 else panner.setPosition(...pos)
}
function channel14(q,y,cutoff,voice){
 const {ctx,master,echo}=mix14;
 let pan=ctx.createPanner(),tone=ctx.createBiquadFilter(),level=ctx.createGain();
 pan.panningModel=voice?'HRTF':'equalpower';pan.distanceModel='inverse';pan.refDistance=5;pan.maxDistance=85;pan.rolloffFactor=.88;
 level.gain.value=0;tone.type='lowpass';tone.frequency.value=cutoff;
 tone.connect(level);level.connect(pan);pan.connect(master);pan.connect(echo);place14(pan,q,y);
 return {pan,tone,level}
}
function audible14(){return !!mix14&&ambienceOn&&playing&&!paused&&!scene&&!document.hidden}
function oneShot14(q,type,volume=1){
 if(!audible14()||dist(p,q)>55)return;
 let {ctx,noise}=mix14,t=ctx.currentTime;
 // Filtered noise impacts and short diegetic tones.
 const spec={
  gravel:[.13,1750,.23],step:[.093,715,.36],splash:[.16,3200,.13],crash:[.4,1360,.59],
  shot:[.23,2920,.61],cone:[.135,880,.45],thunder:[1.62,228,.82],horn:[.4,1380,.23,383],
  latch:[.094,620,.57],click:[.11,2450,.2]
 }[type];
 if(!spec)return;
 const [len,freq,gain,hz]=spec,{pan,tone,level}=channel14(q,type==='step'?.05:1,freq,false);
 let src=hz?ctx.createOscillator():ctx.createBufferSource();
 if(hz){src.type='sawtooth';src.frequency.value=hz}else src.buffer=noise;
 src.connect(tone);level.gain.setValueAtTime(.0001,t);level.gain.exponentialRampToValueAtTime(Math.max(.001,gain*volume),t+.009);
 if(hz)level.gain.setValueAtTime(gain*volume,t+len*.79);
 level.gain.exponentialRampToValueAtTime(.0001,t+len);
 src.onended=()=>{src.disconnect();tone.disconnect();level.disconnect();pan.disconnect()};
 src.start(t);src.stop(t+len)
}
function horn14(){
 if(!p.car||elapsed<hornUntil14)return;
 hornUntil14=elapsed+.55;oneShot14(p.car,'horn');
 for(let q of people)if(dist(q,p)<13&&!q.panic){
  q.a=angle(q,p);q.waitUntil=elapsed+1.1;q.mood='WAITING'
 }
}
function mixStep14(){
 if(!mix14)return;
 let {ctx,master,noise,motor,loops,room}=mix14,t=ctx.currentTime,live=audible14();
 if(mix14.last===live&&(!live||t-mix14.tick<.067))return;
 mix14.last=live;mix14.tick=t;
 master.gain.setTargetAtTime(live?.64:0,t,.024);const indoors=interior||indoor18();room.gain.setTargetAtTime(indoors?.23:.041,t,.11);
 const keep=new Set();
 function layer(key,q,y,kind,rate,volume,cutoff,spatial=false){
  keep.add(key);
  let ch=loops.get(key);
  if(!ch){
   ch=channel14(q,y,cutoff,spatial);
   const src=kind==='siren'?ctx.createOscillator():ctx.createBufferSource();
   if(kind==='siren')src.type='triangle';
   else{src.loop=true;src.buffer=kind==='engine'?motor:noise}
   src.connect(ch.tone);src.start();ch.src=src;loops.set(key,ch)
  }
  const hidden=q!==p&&q!==p.car&&!hasSight(p,q,64);
  place14(ch.pan,q,y);
  ch.level.gain.setTargetAtTime(volume*(hidden?.32:1),t,.055);
  ch.tone.frequency.setTargetAtTime(hidden?Math.min(cutoff,530):cutoff,t,.074);
  let speed=kind==='siren'?ch.src.frequency:ch.src.playbackRate;
  speed.setTargetAtTime(rate,t,.053)
 }
 if(live){
  const rain=weather==='STORM'||weather==='RAIN';
  if(rain&&!indoors)layer('rain',p,4,'noise',.86,weather==='STORM'?.082:.046,5500);
  if(!indoors){
   for(const [dx,dz] of [[18,0],[-18,0],[0,18],[0,-18],[13,13],[-13,13],[13,-13],[-13,-13]]){
    if(onLand(p.x+dx,p.z+dz))continue;
    layer('surf',{x:p.x+dx*.65,z:p.z+dz*.65},.1,'noise',rain?.81:.63,(rain?.22:.16)+.056*Math.sin(elapsed*1.8),882,true);break
   }
  }
  if(p.car&&(p.car.skidding13||rain||p.car.offroad13))layer('tires',p.car,.37,'noise',1.29,Math.min(1,Math.abs(p.car.speed)*.068)*(p.car.skidding13?.29:.11),p.car.offroad13?660:2430);
  if(motor&&!indoors){
   const nearest=cars.filter(q=>(q===p.car||q.ai&&Math.abs(q.speed)>1)&&dist(q,p)<49).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,4);
   for(let q of nearest){
    const owner=q===p.car,v=Math.abs(q.speed),d=Math.max(1,dist(q,p));
    let closing=((p.x-q.x)*Math.sin(q.a)+(p.z-q.z)*Math.cos(q.a))*q.speed/d;
    let rpm=owner?q.rpm13||900:900+v*160;
    let rate=clamp((.6+rpm*.000184)*(owner?1:343/(343-clamp(closing,-65,65))),.62,2.16);
    layer(q,q,.8,'engine',rate,owner?.5:.32,firstPerson()&&owner?1450:5000,true)
   }
  }
  const police=nearestPolice();
  if(heat>0&&police&&dist(police,p)<69)layer('siren',police,1.67,'siren',775+261*Math.sin(t*5.2),.22,2000,true);
  if(air9&&heat>=3)layer('air',air9,18,'noise',.61,.94+.34*Math.cos(23*t),287,true);
  for(let q of [p,chars[1-active],...people]){
   if(q.car||!q.gait||q.gait<.3||dist(q,p)>12)continue;
   let step=Math.floor(q.step/PI);
   if(q.heard14!==step)oneShot14(q,rain&&!indoors&&!indoor18(q)?'splash':indoors||indoor18(q)||paved13(q.x,q.z)?'step':'gravel',q===p?1:.45);
   q.heard14=step
  }
 }
 for(let [k,ch] of loops)if(!keep.has(k)){
  ch.level.gain.setTargetAtTime(0,t,.02);
  ch.src.onended=()=>{ch.src.disconnect();ch.tone.disconnect();ch.level.disconnect();ch.pan.disconnect()};
  ch.src.stop(t+.1);loops.delete(k)
 }
}
if(document.addEventListener)document.addEventListener('visibilitychange',()=>{mixStep14();if(document.hidden)engineAudio?.pause()});
