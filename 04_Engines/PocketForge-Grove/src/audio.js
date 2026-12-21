export function orchestra(){
 let ctx,master,wind,stream,bell,delay=0,step=0,note=0,enabled=true
 const tune=[64,71,76,78,0,76,71,69,67,64,0,62,64,67,71,74,0,71,69,67,64,59,0,0]
 function voice(n,d=.26,v=.09,x=0,type='sine',late=0){
  if(!ctx||!enabled)return
  let a=ctx.createOscillator(),g=ctx.createGain(),pan=ctx.createStereoPanner(),t=ctx.currentTime+late
  a.type=type;a.frequency.value=440*2**((n-69)/12);pan.pan.value=Math.tanh(x*.23)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v/(1+.2*Math.abs(x)),t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+d)
  a.connect(g).connect(pan).connect(master);a.start(t);a.stop(t+d+.02);a.onended=()=>{a.disconnect();g.disconnect();pan.disconnect()}
 }
 function bed(f){
  let b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  for(let a=b.getChannelData(0),i=0;i<a.length;i++)a[i]=Math.random()*2-1
  let s=ctx.createBufferSource(),g=ctx.createGain(),k=ctx.createBiquadFilter()
  k.type='lowpass';k.frequency.value=f;g.gain.value=0;s.buffer=b;s.loop=true;s.connect(k).connect(g).connect(master);s.start()
  return g.gain
 }
 return {start(){
  if(!window.AudioContext)return
  if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=enabled?.63:0;master.connect(ctx.destination);wind=bed(480);stream=bed(3200)}
  ctx.resume()
 },mute(v){enabled=!v;if(master)master.gain.value=enabled?.63:0},pause(){ctx?.suspend()},dispose(){ctx?.close();ctx=null},
 flutter(clip,leaves=false){
  if(!ctx||!enabled)return
  const t=ctx.currentTime,d=leaves?.23:clip===6?.29:.14
  const src=ctx.createBufferSource(),buf=ctx.createBuffer(1,Math.ceil(d*ctx.sampleRate),ctx.sampleRate)
  const samples=buf.getChannelData(0)
  for(let j=0;j<samples.length;j++)samples[j]=(Math.random()*2-1)*(leaves?.35+.65*Math.sin(j*.0023)**2:1)
  src.buffer=buf
  const filter=ctx.createBiquadFilter(),g=ctx.createGain()
  filter.type='bandpass';filter.frequency.setValueAtTime(leaves?5400:1900+clip*175,t)
  filter.frequency.exponentialRampToValueAtTime(leaves?1500:360,t+d)
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(leaves?.16:.22,t+d*.22);g.gain.exponentialRampToValueAtTime(.001,t+d)
  src.connect(filter).connect(g).connect(master);src.start(t)
  src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect()}
 },
 cue(ok=true,x=0,pitch=0){(ok?[76,83,88]:[62,57]).forEach((n,i)=>voice(n+pitch,.63,.12,x,'sine',i*.091))},
 tick(dt,m,p,weather,walking){
  if(!ctx||!enabled)return
  delay-=dt;step-=dt
  if(walking&&step<0){let wood=['bridge','wood'].includes(m.tile(p.x,p.z)?.kind);voice(wood?47:39,.103,.1,0,'triangle');step=p.pose==='run'?.17:.265}
  if(delay>0)return
  const wet=weather==='rain',night=weather==='night',inside=m.room
  wind.setTargetAtTime(inside?.018:.112,ctx.currentTime,.33);stream.setTargetAtTime(wet?.138:inside?0:.097/(1+Math.abs(p.z-1.5)),ctx.currentTime,.4)
  let n=tune[note%24];if(n)voice(n+(inside?5:0)-(night?12:0),night?1.8:1.18,.067,Math.sin(note)*2,wet?'triangle':'sine')
  if(note%6===0)voice(n-24,2.6,.052,0,'triangle')
  if(note%24===8&&!inside&&!wet)for(let i=0;i<3;i++)voice(i===1?101:96,.15,.047,4,'sine',i*.101)
  if(note%2===0&&m.id==='mill')voice(43,.17,.15/(1+.33*Math.abs(p.z+1.8)),-3-p.x,'triangle')
  delay=night?.54:wet?.39:.32;note++
 }}
}
