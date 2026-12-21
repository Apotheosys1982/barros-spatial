// Time-based pose channels. Animation never moves the physical cat or awards a tag.
const clamp=v=>Math.max(0,Math.min(1,v));
function smooth(x){
  const t=clamp(x);
  return t*t*(3-2*t);
}
const pulse=(t,start,peak,stop)=>smooth((t-start)/(peak-start))*smooth((stop-t)/(stop-peak));
const envelope=(t,duration,fadeIn,fadeOut)=>smooth(t/fadeIn)*smooth((duration-t)/fadeOut);
const cycle=43;
const clips=[
  ['groom',0,8],['inspect',8,14],['yarn',14,24],['nap',24,40],['rest',40,cycle]
];

function neutral(){
  return {action:'idle',idleTime:0,phase:0,sit:0,groom:0,lick:0,wipe:0,inspect:0,
    look:0,sniff:0,yarn:0,nap:0,load:0,reach:0,catchWeight:0,settle:0};
}

function idlePose(out,elapsed){
  // Elapsed simulation seconds keep the gestures consistent across render rates.
  const lap=Math.floor(elapsed/cycle);
  const tick=elapsed-lap*cycle;
  const [name,start,end]=clips.find(([,a,b])=>tick>=a&&tick<b);
  const t=tick-start,duration=end-start;
  out.action=name;
  out.phase=t/duration;
  if(name==='groom'){
    out.sit=envelope(t,duration,.31,.65);
    out.groom=envelope(t-.13,7.52,.29,.65);
    // Pauses between strokes let the muzzle clear the paw before each face wipe.
    for(const beat of [.43,1.04,1.66,2.29,4.14,4.77,5.50]){
      out.lick=Math.max(out.lick,pulse(t,beat,beat+.18,beat+.46));
    }
    for(const beat of [2.95,3.52,6.18,6.94]){
      out.wipe=Math.max(out.wipe,pulse(t,beat,beat+.23,beat+.67));
    }
  } else if(name==='inspect'){
    out.inspect=envelope(t,duration,.47,.7);
    // Hold a gaze, snap to a smaller movement, then investigate the ground.
    const sign=lap%2?-1:1;
    out.look=sign*(.88*envelope(t-.28,2.36,.64,.33)
      -.72*envelope(t-2.48,2.58,.34,.67)+.33*envelope(t-5.25,2,.6,.42));
    out.sniff=Math.max(pulse(t,1.38,1.62,1.81)*.35,pulse(t,5.35,5.91,6.26),
      pulse(t,6.18,6.48,6.79)*.93,pulse(t,6.8,7.05,7.51)*.52);
  } else if(name==='yarn'){
    out.yarn=envelope(t,duration,.53,.64);
  } else if(name==='nap'){
    out.nap=envelope(t,duration,1.84,1.73);
  }
}

export function createCatBehavior({idleSeconds=8}={}){
  if(!Number.isFinite(idleSeconds)||idleSeconds<0) throw new RangeError('Invalid cat idle delay.');
  let current,flight,impact,contactAge,loadAtTakeoff,reachAtTouchdown;
  function reset(){
    current=neutral();
    flight=impact=contactAge=null;
    loadAtTakeoff=reachAtTouchdown=0;
    return snapshot();
  }
  function snapshot(){return {...current};}
  function update(dt,{gait='idle',grounded=true,crouched=false,interrupted=false,
    preparing=0,pouncing=false,contact=false}={}){
    const step=Number.isFinite(dt)?Math.max(0,dt):0;
    const prev=current;
    current=neutral();
    if(['climb','swim','slide'].includes(gait)) return reset();

    if(preparing>0&&!pouncing&&!contact){
      // The chase controller owns timing and can cancel this wind-up.
      flight=impact=contactAge=null;
      current.action='prepare';
      current.phase=clamp(preparing);
      current.load=smooth(current.phase);
      return snapshot();
    }
    if(impact!==null) impact+=step;
    if(contactAge!==null) contactAge+=step;
    if(pouncing&&flight===null){
      loadAtTakeoff=prev.load;
      flight=0;
      impact=contactAge=null;
    }
    if(flight!==null){
      if(!pouncing&&grounded){
        reachAtTouchdown=prev.reach;
        impact=0;
        flight=null;
      } else flight+=step;
    }
    if(contact){
      contactAge=0;
      if(flight===null){
        reachAtTouchdown=prev.reach;
        impact=0;
      }
    }
    if(impact!==null&&impact>=.36){
      impact=contactAge=null;
    }

    // Catch feedback and physical touchdown can occur on different frames.
    // A miss still lands and compresses, without the forepaw clasp.
    if(flight!==null||impact!==null){
      if(flight!==null){
        current.action='pounce';
        current.phase=clamp(flight/.545);
        current.load=loadAtTakeoff*(1-smooth(flight/.097));
        current.reach=smooth(flight/.112);
      } else {
        current.action='recover';
        current.phase=impact/.36;
        current.reach=reachAtTouchdown*(1-smooth(impact/.14));
        current.settle=pulse(impact,-.028,.067,.36);
      }
      if(contactAge!==null){
        if(contactAge<.17){
          current.action='tackle';
          current.phase=contactAge/.17;
        }
        const grip=.37+.63*smooth((contactAge+.032)/.097);
        const release=impact===null?.36*smooth((contactAge-.12)/.19):smooth((impact-.08)/.28);
        current.catchWeight=grip*(1-release);
        current.reach*=1-.79*current.catchWeight;
      }
      return snapshot();
    }

    if(!interrupted&&grounded&&!crouched&&gait==='idle'){
      current.idleTime=prev.idleTime+step;
      // Absorb roundoff from fractional frame periods at exact clip boundaries.
      const elapsed=Math.round((current.idleTime-idleSeconds)*1e8)/1e8;
      if(elapsed>=0) idlePose(current,elapsed);
    }
    return snapshot();
  }
  reset();
  return {update,reset,snapshot};
}
