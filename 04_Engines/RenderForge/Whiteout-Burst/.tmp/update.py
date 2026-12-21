p='sound.js'
s=open(p).read().replace('// GameAudioForge bus contract. Original oscillators, filtered wind and footfall transients.',"""// CC0 field recordings. See foley/sources.json for authors and edits.
import snow from './foley/snow.bin'
import shot from './foley/shot.bin'""")
s=s.replace(' const buses={}', ''' const buses={},bank={}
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
 }''')
s=s.replace('main.connect(c.destination)', '''const limit=c.createDynamicsCompressor()
 limit.threshold.value=-6;limit.ratio.value=8;limit.attack.value=.002;limit.release.value=.095;limit.knee.value=4
 main.connect(limit).connect(c.destination)
 load('snow',snow,6);load('shot',shot,3)''')
s=s.replace("if(k==='step')tone(1250,0,.21,.28,'wind')","""if(k==='step'){sample('snow',[0,2,4,1,3,5][foot%6],.96+(foot%5)*.016,.74);foot++}
 if(k==='deck'){tone(170,66,.147,.31,'sine');tone(1830,0,.138,.34,'wind')}
 if(k==='strike'){tone(6700,0,.083,.24,'wind');tone(1810,1440,.078,.021)}""")
s=s[:s.index(" if(k==='pulse')")]+""" if(k==='shot'){sample('shot',round%3,.955+(round%7)*.012,1.06);round++}
"""+s[s.index(" if(k==='throw')"):]
open(p,'w').write(s)
p='audio.mjs'
s=open(p).read().replace("bundle:true,","loader:{'.bin':'binary'},bundle:true,")
open(p,'w').write(s)
p='mobile.js'
s=open(p).read().replace('Left drag moves. Left tap throws a pulse grenade. Right drag looks. Right tap fires.', 'Left drag moves. Swipe up and release on the left to toggle zoom. Left tap throws a grenade. Right drag looks. Double-tap right for a burst. Keep the second touch down for repeated bursts and drag to steer.')
s=s.replace('fire,throwPulse,pause){','fire,throwPulse,pause,toggleAim){').replace(' let timer',' let timer,lastTap=null').replace('touches.clear();','lastTap=null;fire(false);touches.clear();')
s=s.replace(' if(e.isTrusted)canvas', ''' if(!left){
 t.auto=!!lastTap&&t.at-lastTap.time<330&&Math.hypot(t.x-lastTap.x,t.y-lastTap.y)<62
 lastTap=null
 if(t.auto)fire(true)
 }
 if(e.isTrusted)canvas''')
s=s.replace('every(t=>!t.drag)','every(t=>!t.drag&&!t.auto)')
s=s.replace(' if(t.left)pad.x=pad.y=0', ''' if(t.auto){fire(false);return}
 if(t.left){
 pad.x=pad.y=0
 const dy=t.y-e.clientY
 if(e.type==='pointerup'&&playing()&&performance.now()-t.at<245&&dy>Math.max(46,Math.min(75,innerHeight*.13))&&dy>1.7*Math.abs(e.clientX-t.x)){
 toggleAim();return
 }
 }''').replace('if(t.left)throwPulse();else fire()', 'if(t.left)throwPulse();else lastTap={time:performance.now(),x:t.x,y:t.y}')
open(p,'w').write(s)
p='index.html'
s=open(p).read().replace('Left · Drag to move &nbsp; / &nbsp; Tap for grenade<br>Right · Drag to look &nbsp; / &nbsp; Tap to fire','Left · Move / Swipe up to aim / Tap grenade<br>Right · Look / Double-tap to fire / Hold to repeat').replace('ion rifle','burst rifle').replace('Left click or F fires.', 'Left click or F fires a three-round burst. Hold to repeat.').replace('Ion 07 /','B3 /')
open(p,'w').write(s)
