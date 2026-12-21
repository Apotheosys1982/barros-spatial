import * as T from 'three';
import {seeded} from './config.js';

export function createWaterMotion({opening,water},root,impulses){
  const capacity=280,random=seeded(230994);
  const geometry=new T.BufferGeometry(), positions=new T.Float32BufferAttribute(new Float32Array(capacity*3),3);
  positions.setUsage(T.DynamicDrawUsage);geometry.setAttribute('position',positions);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createRadialGradient(16,16,0,16,16,15);
  gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.4,'#b8ecff');gradient.addColorStop(1,'#b8ecff00');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,32,32);
  const spray=new T.Points(geometry,new T.PointsMaterial({size:.066,map:new T.CanvasTexture(canvas),
    color:'#d6f7ff',transparent:true,depthWrite:false,alphaTest:.02}));
  spray.name='Pool · reactive droplets';spray.frustumCulled=false;spray.renderOrder=4;
  root.add(spray);
  const drops=[],actors=new Map();
  let cursor=0,entries=0,strokes=0,splashCount=0;
  const inside=(x,z)=>x>opening.left&&x<opening.right&&z>opening.far&&z<opening.near;
  function ripple(x,z,power){
    impulses[cursor].set(x,z,0,power);cursor=(cursor+1)%impulses.length;
  }
  function splash(position,power=1){
    const [x,,z]=Array.isArray(position)?position:position.toArray();
    if(!inside(x,z))return;
    splashCount++;ripple(x,z,power);
    const count=Math.ceil(32*power);
    for(let i=0;i<count&&drops.length<capacity;i++){
      const angle=random()*Math.PI*2,radial=.25+random()*power*2.5;
      drops.push({x,z,vx:Math.cos(angle)*radial,vz:Math.sin(angle)*radial,vy:.60+random()*power*3.1,t:0});
    }
  }
  function update(dt,swimmers){
    for(const point of impulses)if(point.w){
      point.z+=dt;
      if(point.z>3)point.w=0;
    }
    const seen=new Set();
    for(const {id,position:[x,y,z],active} of swimmers){
      if(!active||!inside(x,z))continue;
      seen.add(id);
      const record=actors.get(id);
      if(!record){
        actors.set(id,{x,z,cool:.15});entries++;
        splash([x,y,z],.67);
      }else{
        record.cool-=dt;
        if(record.cool>0||Math.hypot(record.x-x,record.z-z)<.16)continue;
        ripple(x,z,.39);
        if(++strokes%5===0)splash([x,y,z],.20);
        Object.assign(record,{x,z,cool:.19});
      }
    }
    for(const id of actors.keys())if(!seen.has(id))actors.delete(id);
    let index=0;
    for(const p of drops){
      p.t+=dt;
      const y=water+.027+p.vy*p.t-4.9*p.t*p.t;
      const x=p.x+p.vx*p.t,z=p.z+p.vz*p.t;
      if(y<water+.009||p.t>.9||!inside(x,z))continue;
      positions.setXYZ(index,x,y,z);drops[index++]=p;
    }
    drops.length=index;geometry.setDrawRange(0,index);
    positions.needsUpdate=index>0;
    spray.visible=index>0;
  }
  return {update,splash,stats:()=>({entries,strokes,splashes:splashCount,droplets:drops.length,
    ripples:impulses.filter(point=>point.w>0).length,swimmers:[...actors.keys()]})};
}
