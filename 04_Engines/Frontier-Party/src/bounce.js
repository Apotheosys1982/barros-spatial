import {makeSpringDeck} from './bounce-art.js';
import {disposeTree} from './resources.js';
const {min,max,cos,sin,hypot,sqrt,PI}=Math;
const cap=6, gravity=10.7, radius=1.68, rim=2.35;
const clamp=(x,lo,hi)=>max(lo,min(hi,x));
const tanh=(t)=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;

// All riders share the clock and fabric. Elastic recoil is a damped contact
// spring plus a small active jump impulse. Air time is fully ballistic.
export function createBounce({scene,terrain,solids,sound=()=>{},random=Math.random}){
  const riders=new Map(),positions=Array(cap),X=8.05,Z=1.45,Y=.69;
  const center=[X,Y,Z],entry=[6.2,terrain.heightAt(6.2,3.91),3.91];
  const deck=scene&&makeSpringDeck(scene,center,terrain);
  solids?.register({id:'recreation/mat',type:'cylinder',x:X,z:Z,radius:rim,bottom:-.04,top:Y,upperBodyBarrier:true});
  let elapsed=0,landings=0,lastSound=-1,stretch=0;
  function near([x,y,z]){
    return hypot(x-X,z-Z)<3.52 && y<Y+1.05 && y>Y-1.1;
  }
  function join(id,species,pos=entry){
    if(riders.has(id)||riders.size>=cap||!near(pos))return false;
    // Choose the most open landing sector, favoring short entry paths.
    let slot=0,best=-Infinity;
    for(let i=0;i<cap;i++){
      if(positions[i])continue;
      const a=i*PI/3,x=X+1.11*cos(a),z=Z+1.11*sin(a);
      let clearance=2.22;
      for(const r of riders.values())clearance=min(clearance,hypot(x-r.home[0],z-r.home[1]));
      const utility=clearance-.24*hypot(x-pos[0],z-pos[2]);
      if(utility>best){best=utility;slot=i;}
    }
    const a=slot*PI/3,home=[X+1.11*cos(a),Z+1.11*sin(a)];
    const [height,stiffness,width]=({cat:[1.26,25,.38],kitten:[.54,28,.24],bird:[.38,29,.19],rabbit:[.83,27,.27],squirrel:[.66,29,.24]})[species]??[.77,25,.32];
    const r={id,species,slot,home,height:0,velocity:[0,0,0],position:pos.slice(),start:pos.slice(),phase:'enter',
      age:0,arc:.44+.1*hypot(home[0]-pos[0],home[1]-pos[2]),bounceHeight:height,stiffness,width,
      count:0,seed:random()*6.28,boost:false,manual:false,dx:0,dz:0};
    riders.set(id,r);positions[slot]=r;
    return true;
  }
  function steer(id,x,z,boost=false){
    const r=riders.get(id);
    if(!r)return;
    const l=max(1,hypot(x,z));
    r.dx=x/l;r.dz=z/l;r.manual=true;
    if(boost)r.boost=true;
  }
  function leave(id){
    const r=riders.get(id);
    if(!r||r.phase==='exit'||r.phase==='done')return false;
    r.exit=true;
    return true;
  }
  function drop(id){
    const r=riders.get(id);
    if(r){positions[r.slot]=null;riders.delete(id);}
  }
  function contact(r,speed){
    r.phase='compress';r.age=0;r.velocity[1]=-min(5.4,speed);r.height=0;
    r.count++;landings++;
    if(elapsed-lastSound>.125){sound('land',r.position.slice());lastSound=elapsed;}
  }
  function advance(r,dt){
    r.age+=dt;
    const p=r.position,v=r.velocity,oldX=p[0],oldZ=p[2],oldY=p[1];
    if(r.phase==='done')return;
    if(r.phase==='enter'||r.phase==='exit'){
      const entering=r.phase==='enter',u=min(1,r.age/r.arc),s=tanh(u);
      const endX=entering?r.home[0]:r.to[0],endZ=entering?r.home[1]:r.to[2];
      p[0]=mix(r.start[0],endX,s);
      p[2]=mix(r.start[2],endZ,s);
      p[1]=mix(r.start[1],entering?Y:r.to[1],s)+u*(1-u)*3.12;
      v[1]=(p[1]-oldY)/dt;
      r.height=p[1]-Y;
      if(u>=1){
        if(entering)contact(r,-v[1]);
        else{r.phase='done';r.velocity=[0,0,0];}
      }
    }else{
      const dx=r.manual?r.dx*1.97:(r.home[0]-oldX)*3+.52*cos(elapsed*2.8+r.seed);
      const dz=r.manual?r.dz*1.97:(r.home[1]-oldZ)*3+.52*sin(elapsed*2.3+r.seed);
      p[0]+=dt*dx;p[2]+=dt*dz;
      r.manual=false;
      if(r.phase==='air'){
        r.height+=(v[1]-.5*gravity*dt)*dt;v[1]-=gravity*dt;
        if(r.height<=0)contact(r,-v[1]);
      }else{
        const k=r.stiffness;
        v[1]-=(k*k*r.height+3*v[1])*dt;
        r.height+=v[1]*dt;
        if(r.height>=0){
          r.height=0;
          if(r.exit){
            r.phase='exit';r.age=0;r.start=[p[0],Y,p[2]];
            // Distinct landing marks along the unobstructed lawn.
            const angle=2.11+(r.slot-2.5)*.32,x=X+3.06*cos(angle),z=Z+3.06*sin(angle);
            r.to=[x,terrain.heightAt(x,z)+.016,z];
            r.arc=.35+.118*hypot(x-p[0],z-p[2]);
          }else{
            r.phase='air';r.age=0;
            const active=r.bounceHeight*(.83+random()*.31)*(r.boost?1.33:1);
            v[1]=.19*v[1]+.81*sqrt(2*gravity*active);
            r.boost=false;
            if(elapsed-lastSound>.085){sound('bounce',p.slice());lastSound=elapsed;}
          }
        }
      }
      p[1]=Y+r.height;
    }
    v[0]=(p[0]-oldX)/dt;v[2]=(p[2]-oldZ)/dt;
  }
  function separate(){
    for(let pass=0;pass<5;pass++){
      let overlap=false
      for(const a of riders.values()){
      if(a.phase==='done')continue;
      const p=a.position;
      for(const b of riders.values()){
        if(a.slot>=b.slot||b.phase==='done')continue;
        const q=b.position,x=q[0]-p[0],z=q[2]-p[2],gap=a.width+b.width+.065;
        if(x*x+z*z>=gap*gap)continue
        const d=hypot(x,z)
        if(d>=gap||Math.abs(q[1]-p[1])>.6)continue;
        overlap=true;const k=.5*(gap-d)/(d||1);
        p[0]-=(d?x:1)*k;p[2]-=z*k;
        q[0]+=(d?x:1)*k;q[2]+=z*k;
      }
      if(a.phase==='air'||a.phase==='compress'){
        const d=hypot(p[0]-X,p[2]-Z);
        if(d>radius){overlap=true;p[0]=X+(p[0]-X)*radius/d;p[2]=Z+(p[2]-Z)*radius/d;}
      }
    }
      if(!overlap)break
    }
  }
  let stale=false
  function step(dt){
    if(!(dt>0&&Number.isFinite(dt)))return;
    for(const a of riders.values())if(a.phase==='done')drop(a.id);
    if(!riders.size&&!stretch&&!stale)return;
    const n=Math.ceil(min(.15,dt)*150),h=min(.15,dt)/n;
    for(let i=0;i<n;i++){
      elapsed+=h;
      for(const a of riders.values()){
        const manual=a.manual;
        advance(a,h);
        if(i<n-1)a.manual=manual;
      }
      separate();
    }
    let compression=0;
    for(const a of riders.values())if(a.phase==='compress')compression=max(compression,-a.height);
    if(deck&&(compression||stretch||stale)){
      stale=api.view===false
      if(!stale)deck.deform(riders)
    }
    stretch=compression;
  }
  let api;return api={center,entry,near,join,leave,step,get:id=>riders.get(id),has:id=>riders.has(id),steer,drop,
    get size(){return riders.size;},capacity:cap,
    snapshot:()=>({center,entry,landings,compression:stretch,riders:[...riders.values()].map(({id,species,phase,position,count,height})=>({id,species,phase,position:position.slice(),count,height}))}),
    dispose(){riders.clear();solids?.remove('recreation/mat');if(deck){deck.root.removeFromParent();disposeTree(deck.root);}}
  };
}
