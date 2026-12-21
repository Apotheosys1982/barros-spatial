let ctx,buffer,echo
function enableSound(){
 if(ctx)return
 ctx=new AudioContext()
 buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let ir=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 for(let b of [buffer,ir])b.getChannelData(0).forEach((_,i,v)=>v[i]=(rand()*2-1)*(b==ir?Math.exp(-7*i/v.length):1))
 echo=ctx.createConvolver();echo.buffer=ir;echo.connect(ctx.destination)
 play(true)
}
function play(loop){
 let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 src.buffer=buffer;src.loop=loop;filter.frequency.value=loop?350:950+rand()*300
 gain.gain.value=loop?.025:.17
 src.connect(filter).connect(gain).connect(ctx.destination);gain.connect(echo)
 if(!loop)gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.24)
 src.start();if(!loop)src.stop(ctx.currentTime+.25)
}
function step(){if(ctx)play(false)}
