// CC0 field recordings. See foley/sources.json for authors and edits.
import snow from './foley/snow.bin'
import shot from './foley/shot.bin'
import mix from './lib/AudioMixConfiguration.json'
export function audio(context=null,now=null){
 let c,main,noise,muted=false
 const buses={},bank={}
 let foot=0,round=0
 function load(name,bytes,n){
 const pcm=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const track=c.createBuffer(1,bytes.length/2,24000)
 const a=track.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=pcm.getInt16(i*2,true)/32768
 bank[name]={track,len:track.duration/n}
 }
 function sample(name,index,rate,vol){
 if(!c||muted)return
 const src=c.createBufferSource(),gain=c.createGain(),{track,len}=bank[name]
 src.buffer=track;src.playbackRate.value=rate;gain.gain.value=vol
 src.connect(gain).connect(buses.Player)
 src.start(now?now():c.currentTime,index*len,len)
 src.onended=()=>{src.disconnect();gain.disconnect()}
 }
 function start(){
 if(c){c.resume();return}
 c=context||new AudioContext();main=c.createGain();const limit=c.createDynamicsCompressor()
 limit.threshold.value=-6;limit.ratio.value=8;limit.attack.value=.002;limit.release.value=.095;limit.knee.value=4
 main.connect(limit).connect(c.destination)
 load('snow',snow,6);load('shot',shot,3)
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
 if(k==='step'){sample('snow',[0,2,4,1,3,5][foot%6],.84+(foot%5)*.018,.56);foot++}
 if(k==='deck'){tone(170,66,.147,.31,'sine');tone(1830,0,.138,.34,'wind')}
 if(k==='lift'){tone(2500,0,.135,.24,'wind');tone(380,95,.09,.15,'triangle')}
 if(k==='seat'){tone(170,43,.17,.44);tone(3700,0,.075,.42,'wind');tone(920,304,.075,.095,'triangle',.034)}
 if(k==='catch'){tone(1300,0,.122,.21,'wind');tone(315,90,.089,.21,'triangle')}
 if(k==='strike'){tone(6700,0,.083,.24,'wind');tone(1810,1440,.078,.021)}
 if(k==='shot'){sample('shot',round%3,.88+(round%7)*.012,1.08);round++}
 if(k==='throw')tone(300,1350,.49,.14,'triangle')
 if(k==='nova'){tone(180,33,.72,.44,'triangle');tone(2300,0,.61,.5,'wind');tone(1470,170,.4,.13)}
 if(k==='alert')tone(202,126,.32,.13,'triangle')
 if(k==='hurt'){tone(120,38,.4,.36,'triangle');tone(2000,0,.22,.45,'wind')}
 if(k==='gate'){tone(55,83,1.2,.36,'triangle');tone(630,0,1.27,.46,'wind')}
 if(k==='fix'||k==='end')for(const [i,f] of (k==='end'?[262,392,523,587,784,1046]:[523,659,784]).entries())tone(f,f,1.4,.14,'sine',i*.13,'Rewards')
 }
 return {start,cue,mute(){muted=!muted;if(c)main.gain.value=muted?0:mix.Master;return muted},pause:()=>c?.suspend()}
}
