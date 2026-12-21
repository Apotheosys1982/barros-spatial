export function soundscape(){
 let c,wind,edge,cut
 function noise(freq,type){
  const buf=c.createBuffer(1,c.sampleRate*3,c.sampleRate),a=buf.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain()
  f.type=type;f.frequency.value=freq;src.buffer=buf;src.loop=true;g.gain.value=0
  src.connect(f).connect(g).connect(c.destination);src.start()
  return {f,g:g.gain}
 }
 return {
  play(){
   if(!c){c=new AudioContext();wind=noise(330,'lowpass');edge=noise(2600,'bandpass');cut=noise(132,'lowpass')}
   c.resume()
  },
  mute(){c?.suspend()},dispose(){c?.close()},
  update(q){
   if(!c||c.state!=='running')return
   const t=c.currentTime,vol=q.v/24
   wind.g.setTargetAtTime(.21*vol,t,.08);wind.f.frequency.setTargetAtTime(250+680*vol,t,.1)
   edge.g.setTargetAtTime(q.height?0:vol*(.035+.17*Math.abs(q.edge)+.12*q.brake),t,.022)
   edge.f.frequency.setTargetAtTime(q.surface==='Powder'?1280:2500,t,.1)
   cut.g.setTargetAtTime(q.impact*.74,t,.016)
  }
 }
}
