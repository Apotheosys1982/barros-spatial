const ranges={
  simulation:{hz:[30,240],maxFrameSeconds:[.01,.25]},
  body:{radius:[.1,.9],height:[.55,3],crouchHeight:[.31,2.95],stanceRate:[.1,15],eyeHeight:[.2,2.95],
    crouchEyeHeight:[.2,2.8],walkSpeed:[.1,15],sprintSpeed:[.1,22],crouchSpeed:[.05,12],
    acceleration:[.1,45],deceleration:[.1,55],airControl:[0,1],gravity:[.1,45],jumpSpeed:[.1,15],
    terminalSpeed:[1,60],maxSlopeDegrees:[1,85],stepHeight:[0,.65],groundSnap:[0,.5],edgeInset:[.1,5],ceilingSkin:[0,.02]},
  look:{sensitivity:[.0001,.03],pitchLimitDegrees:[30,89],fov:[42,100],sprintFov:[42,110]},
  effects:{intensity:[0,1],walkingBob:[0,.3],runningBob:[0,.5],sway:[0,.2],rollDegrees:[0,10],
    walkStride:[.5,6],sprintStride:[.5,7],crouchStride:[.5,5],landingCompression:[0,.4],recovery:[1,35]},
  thirdPerson:{distance:[.8,30],shoulder:[-3,3],targetHeight:[.25,3],smoothing:[1,35],obstructionRadius:[.05,1]},
  flight:{speed:[.2,100],minSpeed:[.2,30],maxSpeed:[1,150],boost:[1,5],acceleration:[.1,80],deceleration:[.1,80]},
  audio:{volume:[0,1]},
};
const range=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;

export function resolveMotionSettings(defaults,overrides={}) {
  const settings=structuredClone(defaults);
  for(const section of Object.keys(defaults)){
    if(!Object.hasOwn(overrides,section)) continue;
    if(defaults[section] && typeof defaults[section]==='object') Object.assign(settings[section],structuredClone(overrides[section]));
    else settings[section]=overrides[section];
  }
  for(const [section,limits] of Object.entries(ranges)){
    for(const [name,[min,max]] of Object.entries(limits)){
      if(!range(settings[section][name],min,max)) throw new Error(`Invalid MotionForge ${section}.${name}.`);
    }
  }
  const b=settings.body;
  if(b.crouchHeight<b.radius*2||b.height<=b.crouchHeight||b.eyeHeight>=b.height||b.crouchEyeHeight>=b.crouchHeight||
    b.edgeInset<b.radius||!Number.isInteger(settings.simulation.hz)||settings.simulation.maxFrameSeconds<1/settings.simulation.hz){
    throw new Error('Invalid MotionForge capsule, eye-height or step relationships.');
  }
  const flight=settings.flight;
  if(flight.minSpeed>flight.speed||flight.speed>flight.maxSpeed||
    !range(settings.transitionSeconds,.05,3)||!range(settings.spawn.yawDegrees,-360,360)||
    !range(settings.spawn.pitchDegrees,-settings.look.pitchLimitDegrees,settings.look.pitchLimitDegrees)||
    !Array.isArray(settings.spawn.position)||settings.spawn.position.length!==3||!settings.spawn.position.every(Number.isFinite)){
    throw new Error('Invalid MotionForge flight, transition or spawn settings.');
  }
  if(typeof settings.audio.muted!=='boolean'||typeof settings.effects.sprintFovEnabled!=='boolean'){
    throw new Error('MotionForge camera and audio toggles require boolean values.');
  }
  const codes=new Set();
  for(const name of Object.keys(defaults.bindings)){
    const values=settings.bindings[name];
    if(!Array.isArray(values)||!values.length) throw new Error(`No MotionForge key binding for ${name}.`);
    for(const key of values){
      if(typeof key!=='string'||!key||codes.has(key)) throw new Error(`Invalid or duplicate MotionForge key code: ${key}.`);
      codes.add(key);
    }
  }
  return settings;
}
