import keys from '../../../../GameAudioForge/Alpine/chords.mp3'
import beat from '../../../../GameAudioForge/Alpine/pulse.mp3'
import {density} from './route.js'
async function mix(c){
 const bus=c.createGain();bus.gain.value=.84;bus.connect(c.destination)
 const buffers=await Promise.all([keys,beat].map(url=>c.decodeAudioData(Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0)).buffer)))
 const start=c.currentTime
 function layer(buffer,hz,type){
  const src=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter()
  src.buffer=buffer;src.loop=true;g.gain.value=0
  f.type=type||'lowpass';f.frequency.value=hz
  src.connect(f).connect(g).connect(bus);src.start(start)
  return {vol:g.gain,hz:f.frequency}
 }
 let seed=263
 function noise(hz,type){
  const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),a=b.getChannelData(0)
  for(let i=0;i<a.length;i++){seed=seed*16807%2147483647;a[i]=seed/1073741824-1}
  return layer(b,hz,type)
 }
 const pad=layer(buffers[0],8400),kick=layer(buffers[1],8200)
 const wind=noise(450),edge=noise(2400,'bandpass'),cut=noise(230),forest=noise(670,'bandpass'),dust=noise(1120)
 let finished=false
 return (q,t=c.currentTime,music=true)=>{
  const v=q.v/24,trees=density(q.s,q.course),pow=q.snow==='Powder',air=q.height>0
  const set=(p,x,d=.05)=>p.setTargetAtTime(x,t,d)
  set(wind.vol,.33*v*(1-.38*trees)+.042*Number(air));set(wind.hz,260+740*v)
  set(forest.vol,.068*trees,.35);set(forest.hz,590+140*Math.sin(q.s*.13),.22)
  set(edge.vol,air?0:q.grind?v*.22:v*(.06+.18*Math.abs(q.edge)+.16*q.brake)*(pow?.37:1),.012)
  set(edge.hz,q.grind?4050:pow?1290:2120+1250*Math.abs(q.edge))
  set(dust.vol,air?0:(q.wall||0)*.45+(pow?.16:.024)*v*(1+Math.abs(q.edge)+q.impact),.02)
  set(cut.vol,q.impact*.97+(q.wall||0)*1.5,.009);set(cut.hz,178+320*q.impact+495*(q.wall||0),.012)
  set(pad.vol,music?.52:0,.17);set(pad.hz,4200+3700*Number(air)-1800*trees,.19)
  set(kick.vol,music&&!q.complete?.47*Math.min(1,v*1.27)*(air?.21:1):0,.11)
  if(music&&q.complete&&!finished){
   for(const hz of [293.66,440,659.25]){
    const o=c.createOscillator(),g=c.createGain()
    o.frequency.value=hz;g.gain.setValueAtTime(.044,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.1)
    o.connect(g).connect(bus);o.start(t);o.stop(t+1.15)
   }
  }
  finished=q.complete
 }
}
export function soundscape(){
 let c,write,timer
 function prepare(){
  if(c)return
  try{c=new AudioContext()}catch{return}
  c.suspend()
  mix(c).then(f=>write=f).catch(e=>console.warn('Game audio unavailable',e))
 }
 return {
  prepare,
  play(){
   clearTimeout(timer)
   prepare()
   c?.resume()
  },
  mute(finish=false){clearTimeout(timer);if(finish)timer=setTimeout(()=>c?.suspend(),1250);else c?.suspend()},
  dispose(){clearTimeout(timer);c?.close()},
  update(q,music){if(c?.state==='running')write?.(q,c.currentTime,music)},
  async print(states,fps){
   const c=new OfflineAudioContext(1,Math.round(states.length*48000/fps),48000)
   const f=await mix(c)
   states.forEach((q,i)=>f(q,i/fps))
   const a=(await c.startRendering()).getChannelData(0),pcm=new Int16Array(a.length)
   for(let i=0;i<a.length;i++)pcm[i]=32767*Math.max(-1,Math.min(1,a[i]))*Math.min(1,i/9000,(a.length-i)/26000)
   let bin='',b=new Uint8Array(pcm.buffer)
   for(let i=0;i<b.length;i+=16384)bin+=String.fromCharCode(...b.subarray(i,i+16384))
   return btoa(bin)
  }
 }
}
