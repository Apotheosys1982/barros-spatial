import {knobs} from './creator.js';
import * as T from 'three';
import {seeded} from './config.js';
import {roofDeck} from './roof-garden.js';

const forecasts={
  Clear:{cloud:0,rain:0},
  Overcast:{cloud:.49,rain:0},
  'Passing shower':{cloud:.72,rain:1},
};

export function createWeather(scene,settings,seed,house){
  const random=seeded(seed^0xc1049065);
  // Start the long daylight interval on entry. Preserve noon starts in legacy scenes.
  const clock=seconds=>{
    const {cycleSeconds,daySeconds}=settings;
    if(daySeconds===undefined)return (12+seconds*24/cycleSeconds)%24;
    const t=seconds%cycleSeconds;
    return t<daySeconds?6.2+11.75*t/daySeconds:
      (17.95+12.25*(t-daySeconds)/(cycleSeconds-daySeconds))%24;
  };
  let hour=clock(0), solar=0, elapsed=0, next=settings.minChangeSeconds, current='Clear', cloud=0,rain=0, untilLight=0;
  const capacity=720,width=29,height=19;
  const positions=new T.BufferAttribute(new Float32Array(capacity*6),3);
  positions.setUsage(T.DynamicDrawUsage);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',positions);
  const material=new T.LineBasicMaterial({color:'#a8c6df',transparent:true,opacity:0,depthWrite:false});
  const streaks=new T.LineSegments(geometry,material);
  streaks.name='Local rain streaks';
  streaks.frustumCulled=false;streaks.visible=false;scene.add(streaks);
  const drops=Array.from({length:capacity},()=>[random()*width,random()*height,random()*width,8+random()*9]);
  const temp=new T.Vector3();
  function render(dt,camera){
    streaks.visible=rain>.025;
    if(!streaks.visible)return;
    camera.getWorldDirection(temp);
    const cx=camera.position.x+temp.x*5,cz=camera.position.z+temp.z*5;
    const ground=Math.max(.04,camera.position.y-height*.45);
    const count=Math.floor(capacity*rain);
    let used=0;
    for(let i=0;i<count;i++){
      const drop=drops[i];
      drop[1]=(drop[1]-drop[3]*dt+height)%height;
      const x=cx+drop[0]-width/2,y=ground+drop[1],z=cz+drop[2]-width/2;
      if(house&&x>house[0]-3.96&&x<house[0]+3.96&&z>house[2]-2.64&&z<house[2]+3.59&&y<house[1]+roofDeck+.32)continue;
      positions.setXYZ(used++,x,y,z);
      positions.setXYZ(used++,x+.12,y+.35,z+.035);
    }
    geometry.setDrawRange(0,used);
    positions.needsUpdate=true;
    material.opacity=.29*rain;
  }
  return {
    update(dt,camera,auto){
      if(!auto){streaks.visible=false;return false;}
      elapsed+=dt;
      if(settings.daySeconds===600&&settings.cycleSeconds===780){
        const day=solar%780<600;
        solar+=dt*(day?10/knobs.day.value:3/knobs.night.value);
      }else solar=elapsed;
      hour=clock(solar);
      if(elapsed>=next){
        const choices=Object.keys(forecasts).filter(name=>name!==current);
        current=choices[Math.floor(random()*choices.length)];
        next=elapsed+T.MathUtils.lerp(settings.minChangeSeconds,settings.maxChangeSeconds,random());
      }
      cloud=T.MathUtils.damp(cloud,forecasts[current].cloud,.48,dt);
      rain=T.MathUtils.damp(rain,forecasts[current].rain,.58,dt);
      render(dt,camera);
      untilLight-=dt;
      if(untilLight>0)return false;
      untilLight=.36;
      return true;
    },
    snapshot:()=>({hour,forecast:current,cloud,rain,streaks:streaks.visible?geometry.drawRange.count/2:0}),
  };
}

export function daylightAt(presets,skySettings,{hour,cloud}){
  const noon=presets.daylight,dusk=presets.afternoon,night=presets['blue-hour'];
  const dark={...night,sunIntensity:.15,ambientIntensity:.36};
  const phases=[[0,dark],[4.9,dark],[6.2,dusk],[9,noon],[15,noon],[17.95,dusk],[19.25,night],[21.50,dark],[24,dark]];
  const right=phases.findIndex(([time])=>time>hour);
  const [from,a]=phases[right-1],[to,b]=phases[right];
  const blend=T.MathUtils.smoothstep(hour,from,to);
  const lerp=(x,y)=>T.MathUtils.lerp(x,y,blend);
  const color=(x,y)=>new T.Color(x).lerp(new T.Color(y),blend);
  const altitude=Math.sin((hour-6)/24*Math.PI*2), azimuth=(hour-12)/16*Math.PI;
  return {
    direction:[-Math.sin(azimuth),Math.max(.19,altitude),.69*Math.cos(azimuth)],
    sun:color(a.sun,b.sun),sunIntensity:lerp(a.sunIntensity,b.sunIntensity)*(1-cloud*.8),
    sky:color(a.sky,b.sky),ground:color(a.ground,b.ground),
    ambientIntensity:lerp(a.ambientIntensity,b.ambientIntensity)*(1-cloud*.31),
    exposure:lerp(a.exposure,b.exposure),
    atmosphere:{night:lerp(a.atmosphere?.night??0,b.atmosphere?.night??0),
      zenith:color(a.atmosphere?.zenith??skySettings.zenith,b.atmosphere?.zenith??skySettings.zenith),
      horizon:color(a.atmosphere?.horizon??skySettings.horizon,b.atmosphere?.horizon??skySettings.horizon),
      fog:color(a.atmosphere?.fog??skySettings.fog,b.atmosphere?.fog??skySettings.fog),cloud},
  };
}
