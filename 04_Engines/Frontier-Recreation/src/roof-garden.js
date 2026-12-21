import {plantTerrace} from './garden-assets.js';
import * as T from 'three';

export const roofDeck=6.0135;

// The stair stays outside the roof overhang until its top landing.
export function buildRoofGarden({model,box,stairPanels,upperFloor,finishes,addControl}){
  const {concrete,timber,trim,brass}=finishes;
  const material=(name,color)=>new T.MeshStandardMaterial({name,color,roughness:.82});
  const make=(name,size,p,mat,solid=false)=>box(model,name,size,p,mat,{solid});
  function between(name,a,b,width,mat){
    const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start);
    const member=make(name,[width,dir.length(),width],start.addScaledVector(dir,.5).toArray(),mat);
    member.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  }
  const x=-7.76, first=-2.94, step=.244, steps=16, top=roofDeck+.018;
  const run=step*steps, last=first+run;
  make('Garden stair approach',[1.58,.19,1.0],[-7.52,upperFloor-.095,-3.44],concrete,true);
  for(let i=1;i<=steps;i++){
    const y=T.MathUtils.lerp(upperFloor,top,i/steps),z=first+step*(i-.5);
    const tread=make('Garden stair oak tread',[1.035,.117,step],[x,y-.0585,z],timber);
    stairPanels.push(tread);
  }
  make('Roof stair landing',[1.51,.17,.93],[-7.573,top-.085,last+.465],concrete,true);
  for(const side of [-1,1]){
    const railX=x+side*.535;
    between('Garden staircase stringer',[railX,upperFloor-.24,first],[railX,top-.24,last],.095,trim);
    between('Garden stair handrail',[railX,upperFloor+.9,first],[railX,top+.9,last],.058,trim);
    for(let i=0;i<=4;i++){
      const t=i/4,y=T.MathUtils.lerp(upperFloor,top,t);
      make('Garden stair rail post',[.043,.88,.043],[railX,y+.44,first+run*t],trim);
    }
  }
  make('Roof landing guard',[.08,.91,.92],[-8.28,top+.455,last+.46],trim,true);
  make('Landing return',[1.07,.89,.065],[-7.77,top+.445,last+.927],trim,true);

  plantTerrace({model,make,finishes,deck:roofDeck});
  const sprinkler=make('Garden irrigation valve',[.16,.22,.16],[.93,roofDeck+.11,-1.23],brass);
  const sprays=new T.Group();
  sprays.name='Rooftop sprinkler';
  model.add(sprays);
  const sprayGeo=new T.SphereGeometry(.019,6,4);
  const sprayMat=material('Irrigation water','#a8e8f7');
  for(let i=0;i<32;i++)sprays.add(new T.Mesh(sprayGeo,sprayMat));
  sprays.visible=false;
  addControl(sprinkler,{id:'sprinkler',label:'Garden sprinkler',off:'Start',on:'Stop',radius:1.25,
    change(active){sprays.visible=active;}});
  make('Bird feeder post',[.106,.86,.106],[2.40,roofDeck+.43,-1.41],trim,true);
  const feeder=make('Bird feeder',[.48,.15,.35],[2.40,roofDeck+.88,-1.41],timber,true);
  const seedMat=material('Birdseed','#dbb975');
  const seed=make('Birdseed tray',[.32,.024,.23],[2.40,roofDeck+.969,-1.41],seedMat);
  addControl(feeder,{id:'feeder',label:'Bird feeder',off:'Scatter seed at',on:'Scatter seed at',radius:1.25,
    reset:3,species:['bird','squirrel'],change(active){seed.scale.x=active?.38:.32;}});
  make('Dish plinth',[.29,.021,.27],[-.02,roofDeck+.0105,.38],trim);
  const dish=make('Wildlife water dish',[.39,.11,.35],[-.02,roofDeck+.06,.38],brass);
  const dishWater=make('Water in the roof dish',[.295,.023,.249],[-.02,roofDeck+.128,.38],sprayMat);
  addControl(dish,{id:'roof-water',label:'Water dish',off:'Refill',on:'Refill',radius:1.04,reset:1.75,
    species:['bird','squirrel'],change(active){dishWater.position.y=roofDeck+(active?.148:.128);}});
  let t=0;
  return {update(dt){
    t+=dt;
    if(sprays.visible)sprays.children.forEach((drop,i)=>{
      const angle=i*2.399+t*.62, age=(t*1.6+i/32)%1;
      drop.position.set(.93+Math.cos(angle)*age*1.15,roofDeck+.3+1.19*Math.sin(age*Math.PI),-1.23+Math.sin(angle)*age*.83);
    });
  }};
}
