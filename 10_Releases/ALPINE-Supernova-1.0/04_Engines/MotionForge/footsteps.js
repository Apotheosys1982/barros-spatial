export function createFootsteps(config,player) {
  let muted=config.audio.muted,volume=config.audio.volume,context,noise,played=0;
  function sound({detail}) {
    if(muted||context?.state!=='running'||volume===0) return;
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
    const now=context.currentTime;
    source.buffer=noise;
    filter.type='bandpass';
    filter.frequency.value=detail.gait==='sprint'?418:332;
    filter.Q.value=.68;
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(volume*(detail.gait==='crouch-walk'?.36:.77),now+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.105);
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(now);
    source.stop(now+.112);
    source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
    played++;
  }
  player.events.addEventListener('step',sound);
  return {
    setVolume(value){volume=Math.max(0,Math.min(1,value));},
    async setMuted(value){
      muted=value;
      if(muted){if(context?.state==='running') await context.suspend();return;}
      if(!context){
        context=new AudioContext();
        noise=context.createBuffer(1,Math.ceil(context.sampleRate*.12),context.sampleRate);
        const samples=noise.getChannelData(0);
        let seed=12345;
        for(let i=0;i<samples.length;i++){
          seed=(Math.imul(seed,1664525)+1013904223)|0;
          samples[i]=seed/2147483648;
        }
      }
      if(context.state!=='running') await context.resume();
    },
    snapshot(){return {muted,volume,played,state:context?.state??'inactive'};},
    dispose(){player.events.removeEventListener('step',sound);if(context)void context.close();}
  };
}
