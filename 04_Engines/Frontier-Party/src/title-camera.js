const TAU=2*Math.PI;
const loopSeconds=28;
const shotLength=[12,7,9];

// A broad orbit establishes the map, then the lower drone follows a cat.
// The final shot rises over the house and pool before cutting to the orbit.
export function titleCamera(seconds,cats){
  const time=seconds%loopSeconds;
  if(time<shotLength[0]){
    const t=time/shotLength[0], angle=.59-TAU*.70*t;
    const radius=19.7-3.8*Math.sin(Math.PI*t);
    return {shot:'orbit',position:[Math.sin(angle)*radius,10.6+1.75*Math.cos(t*TAU),Math.cos(angle)*radius],
      target:[-1.7,1.25,-2.15],fov:46};
  }
  if(time<shotLength[0]+shotLength[1]){
    const t=(time-shotLength[0])/shotLength[1];
    const cat=cats[0].display.position;
    const heading=cats[0].heading+.66*Math.cos(Math.PI*t);
    const x=Math.sin(heading), z=Math.cos(heading);
    // Raise the flight path above roofs and trees throughout the tracking shot.
    return {shot:'chase',position:[cat.x+x*6.9+z*4.0,Math.max(cat.y+7.5,8.8),cat.z+z*6.9-x*4.0],
      target:[cat.x-x*1.5,cat.y+.42,cat.z-z*1.5],fov:41};
  }
  const t=(time-shotLength[0]-shotLength[1])/shotLength[2], angle=2.74-t*2.06;
  const radius=13+t*6;
  return {shot:'flyover',position:[radius*Math.sin(angle),10.9+t*9.2,radius*Math.cos(angle)-3.7],
    target:[-1.7,.25,-4.5],fov:46};
}
