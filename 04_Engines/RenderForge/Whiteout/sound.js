// GameAudioForge bus contract. Original oscillators, filtered wind and footfall transients.
import mix from './lib/AudioMixConfiguration.json'
export function audio(context=null,now=null){
 let c,main,noise,muted=false
 const buses={}
 function start(){
 if(c){c.resume();return}
 c=context||new AudioContext();main=c.createGain();main.connect(c.destination)
 main.gain.value=muted?0:mix.Master
 for(const [k,v] of Object.entries(mix)){let b=buses[k]=c.createGain();b.gain.value=v;b.connect(main)}
 noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
 const a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 let w=c.createBufferSource(),f=c.createBiquadFilter()
 w.buffer=noise;w.loop=true;f.type='lowpass';f.frequency.value=330
 let vol=c.createGain();vol.gain.value=.11;w.connect(f).connect(vol).connect(buses.Ambience);w.start()
 }
 function tone(f,to,time,v,kind='sine',delay=0,bus='Player'){
 if(!c||muted)return
 const t=(now?now():c.currentTime)+delay,g=c.createGain(),o=kind==='wind'?c.createBufferSource():c.createOscillator()
 if(kind==='wind'){
 o.buffer=noise;let b=c.createBiquadFilter();b.type='lowpass';b.frequency.value=f;o.connect(b).connect(g)
 }else{o.type=kind;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+time);o.connect(g)}
 g.connect(buses[bus]);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+time)
 o.start(t);o.stop(t+time+.02);o.onended=()=>{o.disconnect();g.disconnect()}
 }
 function cue(k){
 if(k==='step')tone(1250,0,.21,.28,'wind')
 if(k==='pulse'){tone(150,47,.29,.38);tone(4800,0,.095,.22,'wind');tone(340,1260,.19,.105);tone(700,160,.26,.07,'triangle')}
 if(k==='throw')tone(300,1350,.49,.14,'triangle')
 if(k==='nova'){tone(180,33,.72,.44,'triangle');tone(2300,0,.61,.5,'wind');tone(1470,170,.4,.13)}
 if(k==='alert')tone(202,126,.32,.13,'triangle')
 if(k==='hurt'){tone(120,38,.4,.36,'triangle');tone(2000,0,.22,.45,'wind')}
 if(k==='gate'){tone(55,83,1.2,.36,'triangle');tone(630,0,1.27,.46,'wind')}
 if(k==='fix'||k==='end')for(const [i,f] of (k==='end'?[262,392,523,587,784,1046]:[523,659,784]).entries())tone(f,f,1.4,.14,'sine',i*.13,'Rewards')
 }
 return {start,cue,mute(){muted=!muted;if(c)main.gain.value=muted?0:mix.Master;return muted},pause:()=>c?.suspend()}
}
