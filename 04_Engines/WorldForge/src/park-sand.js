import * as T from 'three';

export const sandbox={left:-29.35,right:-21.45,far:.45,near:7.65};
const {left,right,far,near}=sandbox;
const columns=181,rows=165,width=right-left,depth=near-far;
const castle=[-25.24,0,3.72];
const inside=(x,z,margin=0)=>x>left+margin&&x<right-margin&&z>far+margin&&z<near-margin;

export function createSandbox(group,solids,build){
  const centerX=(left+right)/2,centerZ=(far+near)/2;
  for(const z of [far,near]){
    build(centerX,.107,z,width+.12,.216,.154,'#ad7150');
    solids.register({id:'sandbox/rim/'+z,type:'box',min:[left-.06,0,z-.077],max:[right+.06,.215,z+.077],climbable:true});
  }
  // The slide passes through the right-hand opening at sand level.
  const sides=[[left,far+.077,near-.077],[right,far+.077,2.16],[right,3.68,near-.077]];
  for(const [x,a,b] of sides){
    build(x,.107,(a+b)/2,.154,.216,b-a,'#ad7150');
    solids.register({id:'sandbox/rim/'+x+'/'+a,type:'box',min:[x-.077,0,a],max:[x+.077,.215,b],climbable:true});
  }
  const geometry=new T.PlaneGeometry(width,depth,columns-1,rows-1);
  geometry.rotateX(-Math.PI/2);
  geometry.translate(centerX,0,centerZ);
  const xyz=geometry.attributes.position;
  xyz.setUsage(T.DynamicDrawUsage);
  const levels=new Float32Array(xyz.count);
  const colors=new Float32Array(xyz.count*3);
  const sandColor=new T.Color('#e9bd75');
  const tone=new T.Color();
  for(let i=0;i<xyz.count;i++){
    const x=xyz.getX(i),z=xyz.getZ(i);
    levels[i]=.137+.004*Math.sin(x*10+z*3)+.004*Math.sin(z*11+x*4);
    xyz.setY(i,levels[i]);
    tone.copy(sandColor).multiplyScalar(.96+.055*Math.sin(i*73.19)+.022*Math.sin(x*33+z*22));
    tone.toArray(colors,3*i);
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const sand=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
  sand.name='Deformable sandbox';
  sand.receiveShadow=true;
  group.add(sand);
  const original=levels.slice(),pigment=colors.slice();
  function toy(geometry,color,x,y,z){
    const item=new T.Mesh(geometry,new T.MeshStandardMaterial({color}));
    item.position.set(x,y,z);item.castShadow=true;group.add(item);return item;
  }
  for(const [x,z,color] of [[left+.5,near-.55,'#f06840'],[right-.5,far+.42,'#24aaa9']]){
    toy(new T.CylinderGeometry(.19,.135,.31,16),color,x,.287,z);
    toy(new T.TorusGeometry(.19,.021,6,24),'#fff3cc',x,.44,z).rotation.x=Math.PI/2;
    toy(new T.TorusGeometry(.19,.014,6,20,Math.PI),'#ffcb4b',x,.39,z);
    for(let i=0;i<6;i++)toy(new T.SphereGeometry(.18,8,12,i*Math.PI/3,Math.PI/3),
      ['#fff3cb','#35a9bc','#faae32'][i%3],x-.49*Math.sign(x-centerX),.31,z).rotation.z=.4;
  }
  const total=()=>levels.reduce((sum,v)=>sum+v,0);
  const initialVolume=total();
  const area=width*depth/((columns-1)*(rows-1));
  function heightAt(x,z){
    if(!inside(x,z))return null;
    const col=(x-left)/width*(columns-1),row=(z-far)/depth*(rows-1);
    const i=Math.floor(col),j=Math.floor(row),dx=col-i,dz=row-j;
    const id=j*columns+i;
    return T.MathUtils.lerp(T.MathUtils.lerp(levels[id],levels[id+1],dx),
      T.MathUtils.lerp(levels[id+columns],levels[id+columns+1],dx),dz);
  }
  solids.registerSurface('sandbox/height field',heightAt);
  let dirty=false,digs=0,prints=0,builds=0,dist=0,stepSide=1,previous=null,job=null;
  const castleDesk=new T.Group();
  castleDesk.position.set(castle[0]-.69,.20,castle[2]-.76);
  const flag=new T.Mesh(new T.BoxGeometry(.23,.16,.025),new T.MeshStandardMaterial({color:'#873dac'}));
  flag.position.set(.10,.37,0);
  const mast=new T.Mesh(new T.CylinderGeometry(.015,.015,.50,8),new T.MeshStandardMaterial({color:'#533960'}));
  mast.position.y=.19;
  castleDesk.add(flag,mast);group.add(castleDesk);
  const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshStandardMaterial({color:'#eab66d',roughness:1}),150);
  grains.count=0;grains.frustumCulled=false;grains.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(grains);
  const moving=[],temp=new T.Object3D();
  let seed=134917;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function spray(x,z,count,dx,dz){
    for(let n=0;n<count&&moving.length<150;n++)moving.push({
      x,z,y:(heightAt(x,z)??.14)+.03,vx:dx*(.56+random())+(random()-.5)*1.55,
      vz:dz*(.56+random())+(random()-.5)*1.55,vy:1+random()*1.5,scale:.007+.013*random()});
  }
  // Transfer the same volume removed from donor samples to receiver samples.
  // The visible grains illustrate the movement; the height field holds all distributed mass.
  function transfer(x,z,radius,profile,shape){
    const donors=[],receivers=[];
    let amount=0,divisor=0;
    const startCol=Math.max(1,Math.floor((x-radius-left)/width*(columns-1)));
    const endCol=Math.min(columns-2,Math.ceil((x+radius-left)/width*(columns-1)));
    const startRow=Math.max(1,Math.floor((z-radius-far)/depth*(rows-1)));
    const endRow=Math.min(rows-2,Math.ceil((z+radius-far)/depth*(rows-1)));
    for(let row=startRow;row<=endRow;row++) for(let col=startCol;col<=endCol;col++){
      const i=row*columns+col,dx=xyz.getX(i)-x,dz=xyz.getZ(i)-z;
      const remove=Math.min(levels[i]-.023,profile(dx,dz));
      if(remove>1e-6){donors.push([i,remove]);amount+=remove;}
      const weight=shape(dx,dz);
      if(weight>1e-6){receivers.push([i,weight]);divisor+=weight;}
    }
    if(!amount||!divisor)return false;
    let applied=0;
    for(const [i,weight] of receivers){
      const add=Math.max(0,Math.min(.69-levels[i],amount*weight/divisor));
      levels[i]+=add;applied+=add;
    }
    for(const [i,remove] of donors)levels[i]-=remove*applied/amount;
    dirty||=applied>0;
    return applied>0;
  }
  const falloff=(distance,r)=>Math.max(0,1-distance/r)**1.65;
  function paw(x,z,heading){
    if(!inside(x,z,.12))return;
    const s=Math.sin(heading),c=Math.cos(heading);
    if(transfer(x,z,.19,(dx,dz)=>{
      const side=dx*c-dz*s,forward=dx*s+dz*c;
      return .041*falloff(Math.hypot(side,1.12*(forward-.022)),.079)+
        .030*Math.max(...[-.048,0,.048].map(offset=>falloff(Math.hypot(side-offset,forward+.063),.035)));
    },(dx,dz)=>falloff(Math.abs(Math.hypot(dx,dz)-.111),.030)))prints++;
  }
  // Move material downhill across shared edges until loose sand supports a
  // gentler slope. Paired transfers keep total sand volume constant.
  function settle(x,z,radius,maxSlope,passes){
    const x0=Math.max(1,Math.floor((x-radius-left)/width*(columns-1)));
    const x1=Math.min(columns-3,Math.ceil((x+radius-left)/width*(columns-1)));
    const y0=Math.max(1,Math.floor((z-radius-far)/depth*(rows-1)));
    const y1=Math.min(rows-3,Math.ceil((z+radius-far)/depth*(rows-1)));
    const dx=width/(columns-1)*maxSlope,dz=depth/(rows-1)*maxSlope;
    function slip(a,b,limit){
      const delta=levels[a]-levels[b];
      const flow=Math.sign(delta)*Math.max(0,Math.abs(delta)-limit)*.31;
      levels[a]-=flow;
      levels[b]+=flow;
    }
    for(let pass=0;pass<passes;pass++)for(let row=y0;row<=y1;row++)for(let col=x0;col<=x1;col++){
      const i=row*columns+col;
      slip(i,i+1,dx);
      slip(i,i+columns,dz);
    }
  }
  function scoop(x,z,sx,sz){
    if(transfer(x,z,.77,(dx,dz)=>.048*falloff(Math.hypot(dx,dz),.27),
      (dx,dz)=>falloff(Math.hypot(dx+sx*.35,dz+sz*.35),.34))){
      settle(x,z,.76,.70,3);
      digs++;spray(x,z,40,-sx,-sz);
    }
  }
  function pack(){
    const [x,,z]=castle;
    const stage=Math.min(builds,5);
    if(!transfer(x,z,1.28,(dx,dz)=>{
      const r=Math.hypot(dx,dz);
      return r>.65&&r<1.2?.024*falloff(Math.abs(r-.94),.26):0;
    },(dx,dz)=>{
      if(stage<2)return Math.max(0,1-Math.max(Math.abs(dx),Math.abs(dz))/.53)**.40;
      const tower=Math.max(...[-1,1].flatMap(a=>[-1,1].map(b=>{
        const d=Math.hypot(dx-a*.415,dz-b*.415);
        return 1-T.MathUtils.smoothstep(d,.094,.19);
      })));
      return .85*tower+.34*falloff(Math.hypot(dx,dz),.36);
    }))return false;
    settle(x,z,1.28,1.7,3);
    builds++;
    spray(x,z,32,.05,.05);
    return true;
  }
  return {
    sand,
    sculpt(x,z,tool,angle){
      if(tool==='Clear'){levels.set(original);builds=0;job=null;dirty=true;return;}
      if(!inside(x,z,.22))return;
      if(tool==='Paw'){paw(x,z,angle);return;}
      if(tool==='Smooth'){settle(x,z,.24,0,9);dirty=true;return;}
      const radius=(a,b)=>Math.hypot(a,b);
      if(tool==='Ball'){
        transfer(x,z,.16,(a,b)=>.012*falloff(radius(a,b),.105),
          (a,b)=>falloff(Math.abs(radius(a,b)-.11),.043));
        return;
      }
      if(tool==='Pile'){
        transfer(x,z,.41,(a,b)=>.01*falloff(Math.abs(radius(a,b)-.29),.12),
          (a,b)=>falloff(radius(a,b),.22));
        settle(x,z,.43,1.1,2);return;
      }
      const line=(a,b)=>tool==='Rake'?Math.min(...[-.112,0,.112].map(k=>
        radius(a-k*Math.cos(angle),b+k*Math.sin(angle)))):radius(a,b);
      transfer(x,z,.21,(a,b)=>.037*falloff(line(a,b),.057),
        (a,b)=>falloff(Math.abs(line(a,b)-.057),.027));
    },
    nearby(position){
      const [x,y,z]=position,h=heightAt(x,z);
      if(h===null||y>h+.28)return null;
      const atCastle=Math.hypot(x-castle[0],z-castle[2])<.86;
      if(atCastle)return {id:'sandcastle',label:'Sandcastle',action:'Pack',distance:.3,use(nav){
        if(!nav.playDig())return false;
        const ok=pack();
        return ok;
      }};
      return {id:'dig-sand',label:'Sand',action:'Dig in',distance:.36,use(nav){
        if(!nav.playDig())return false;
        const s=-Math.sin(nav.player.state.yaw),c=-Math.cos(nav.player.state.yaw);
        job={x,z,s,c,elapsed:0,stroke:0};
        return true;
      }};
    },
    update(dt,body,active){
      const [x,y,z]=body.position;
      const h=heightAt(x,z);
      if(active&&body.grounded&&h!==null&&Math.abs(y-h)<.075){
        if(previous)dist+=Math.hypot(x-previous[0],z-previous[1]);
        if(dist>.25){
          const side=.098*stepSide, yaw=body.yaw;
          paw(x+side*Math.cos(yaw),z-side*Math.sin(yaw),yaw);
          stepSide=-stepSide;dist=0;
        }
        previous=[x,z];
      }else{previous=null;dist=0;}
      if(job&&(!active||Math.hypot(job.x-x,job.z-z)>.27))job=null;
      if(job){
        job.elapsed+=dt;
        if(job.stroke<3&&job.elapsed>=.11+job.stroke*.23){
          const distance=.26+job.stroke*.050;
          scoop(job.x+job.s*distance,job.z+job.c*distance,job.s,job.c);
          job.stroke++;
        }
        if(job.stroke===3)job=null;
      }
      if(dirty){
        for(let i=0;i<xyz.count;i++){
          xyz.setY(i,levels[i]);
          const tint=T.MathUtils.clamp(1+7*(levels[i]-original[i]),.4,1.16);
          for(let c=3*i;c<3*i+3;c++)colors[c]=pigment[c]*tint;
        }
        geometry.attributes.color.needsUpdate=true;
        xyz.needsUpdate=true;
        geometry.computeVertexNormals();
        dirty=false;
      }
      let n=0;
      for(const piece of moving){
        piece.vy-=8.5*dt;piece.x+=piece.vx*dt;piece.z+=piece.vz*dt;piece.y+=piece.vy*dt;
        if(piece.y<=(heightAt(piece.x,piece.z)??.02))continue;
        temp.position.set(piece.x,piece.y,piece.z);
        temp.scale.setScalar(piece.scale);
        temp.rotation.set(piece.x*8,piece.z*4,piece.vy);
        temp.updateMatrix();grains.setMatrixAt(n,temp.matrix);
        moving[n++]=piece;
      }
      moving.length=grains.count=n;
      if(n)grains.instanceMatrix.needsUpdate=true;
    },
    heightAt,
    snapshot(){
      let low=Infinity,high=-Infinity;
      for(const value of levels){low=Math.min(low,value);high=Math.max(high,value);}
      return {prints,digs,builds,grains:grains.count,low,high,volumeChange:(total()-initialVolume)*area};
    },
  };
}
