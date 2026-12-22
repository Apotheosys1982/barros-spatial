import * as T from 'three'
import {surfaces,anchors} from './state.js'
import {bankGain,bankRise,center,renderedY as elevation,bearing,pitch} from './route.js'

// Rasterize the instantaneous board in route space. Union each covered row with
// previous contact. Interpolate at sub-row intervals, never across an air gap.
export function tracks(){
 const N=8192,marks=new Float32Array(N*4)
 const field=new T.DataTexture(marks,N,1,T.RGBAFormat,T.FloatType)
 field.needsUpdate=true
 let last=null,total=0
 function clear(){last=null;total=0;marks.fill(0);field.needsUpdate=true}
 function stamp(q,x,s,yaw){
  const a=bearing(s,q.course),h=a+yaw,c=Math.cos(h),t=Math.sin(h)
  const half=q.athlete==='female'?.765:.79
  const width=(q.athlete==='female'?.13:.132)+.055*q.brake+.055*q.impact
  const dx=center(s,q.course)+x
  const drop=Math.cos(pitch(s,q.course))
  const span=(Math.abs(c)*half+Math.abs(t)*width)*drop
  // Rolled snow spills outward in a skid, in addition to the swept edge.
  const spill=.16*Math.abs(Math.sin(yaw))+.074*Math.abs(q.edge)
  for(let i=Math.max(0,Math.ceil((s-span)*8));i<=(s+span)*8;i++){
   const ds=(i/8-s)/drop
   let lo=-1,hi=1
   // Intersect the scanline with the four deck half-planes.
   if(Math.abs(t)>1e-6){
    const u=-ds*c/t,w=Math.abs(half/t);lo=Math.max(lo,u-w);hi=Math.min(hi,u+w)
   }
   if(Math.abs(c)>1e-6){
    const u=ds*t/c,w=Math.abs(width/c);lo=Math.max(lo,u-w);hi=Math.min(hi,u+w)
   }
   if(hi<=lo)continue
   const k=(i%N)*4,offset=dx-center(i/8,q.course)
   lo+=offset-spill;hi+=offset+spill
   if(marks[k+3]===i+1){
    lo=Math.min(lo,marks[k]-marks[k+1]);hi=Math.max(hi,marks[k]+marks[k+1])
   }else total++
   marks[k]=(hi+lo)*.5;marks[k+1]=(hi-lo)*.5;marks[k+2]=q.edge;marks[k+3]=i+1
  }
 }
 function sample(q){
  if(q.height||q.grind||q.v<.3){last=null;return}
  const {x,s,yaw}=q
  if(last&&s>last.s&&s-last.s<1){
   const steps=Math.ceil(Math.hypot(s-last.s,x-last.x)*10)
   for(let j=1;j<steps;j++){
    const a=j/steps
    stamp(q,last.x+(x-last.x)*a,last.s+(s-last.s)*a,last.yaw+(yaw-last.yaw)*a)
   }
  }
  stamp(q,x,s,yaw);last={x,s,yaw};field.needsUpdate=true
 }
 return {sample,clear,field,get total(){return total},
  save:()=>({total,last,bytes:Array.from(marks)}),
  restore(data){clear();if(data?.bytes?.length===N*4&&data.bytes.every(Number.isFinite)){
    marks.set(data.bytes);total=data.total;last=data.last;field.needsUpdate=true
  }}}
}
// Wind-scattered fine mist mixed with heavier chunks. All positions in the route's world frame.
export function powder(group){
 const N=3600,flakes=[],g=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(N*3),3),extra=new T.BufferAttribute(new Float32Array(N*4),4)
 g.setAttribute('position',pos);g.setAttribute('spray',extra)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:`attribute vec4 spray;
 varying vec4 F;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(spray.y/max(.4,-p.z),1.25,142.);
 F=spray;}`,
 fragmentShader:`varying vec4 F;
 void main(){
 vec2 z=gl_PointCoord-.5;
 float d=length(z);
 float a=(1.-smoothstep(F.w*.26,.5,d))*F.x;
 float sparkle=fract(sin(dot(floor(gl_FragCoord.xy*.64),vec2(12.9898,78.233)))*43758.5453);
 vec3 c=mix(vec3(.105,.174,.316),vec3(2.6,2.82,3.05),clamp(F.z+.09*z.x-.44*z.y+.16*(sparkle-.5),0.,1.));
 a*=.80+.20*sparkle;
 gl_FragColor=vec4(c,a);
 }`})
 const obj=new T.Points(g,m);obj.frustumCulled=false;obj.renderOrder=10; group.add(obj)
 let seed=0,emitted=0,side=0
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function sample(q){
   if(q.visualTick)q={...q,ticks:q.visualTick}
   emitted=0
   while(flakes.length&&q.ticks-flakes[0].t>180)flakes.shift()
   if(q.height||q.grind||q.v<.4)return
   const e=Math.abs(q.edge),pow=surfaces[q.snow].spray
   const energy=Math.min(1.4,(.87*e+.84*q.brake+1.2*q.impact)*q.v/16)
   const wall=q.wall||0,rate=wall*49+(.15+energy*15)*(.6+pow*.68)
   const theta=q.yaw+bearing(q.s,q.course),sn=Math.sin(theta),cs=Math.cos(theta)
   const X=center(q.s,q.course)+q.x
   for(let i=rand();i<rate;i++){
    side=q.brake>.25||q.impact||e<.1?(rand()<.5?-1:1):q.edge>0?-1:1
    if(wall>.015&&rand()<.91){
     const across=rand()*1.54-.77,lip=Math.sign(sn)*.12
     const puff=rand()<.68,toward=10+rand()*9
     flakes.push({x:X+across*sn-lip*cs,s:q.s+across*cs+lip*sn,
       dx:(rand()-.56)*9+across*3,ds:toward+q.v*.64-3*Math.abs(across),
       up:1.6+wall*(2+rand()*5.5),t:q.ticks,puff,life:.65+rand()*.78,
       shade:puff?.22+.27*rand():.6+.44*rand(),size:puff?142+rand()*245:5+rand()*24})
     emitted++;continue
    }
    const puff=rand()<.58
    const amount=Math.min(1.26,energy*(.78+.52*pow))
    const rear=.24+.51*rand(),cross=side*(.06+rand()*.061)
    const lateral=side*(.38+amount*(3.9+rand()*6.2)),forward=q.v*(.67+.36*rand())
    const up=.39+amount*(2.5+rand()*5.45)
    flakes.push({x:X-rear*sn+cross*cs,s:q.s-rear*cs-cross*sn,y:elevation(q.s-rear*cs-cross*sn,q.course),
     dx:lateral*cs+forward*sn,ds:forward*cs-lateral*sn,
     t:q.ticks,up,puff,life:.28+rand()*.47,shade:puff?.025+.33*rand():.42+rand()*.67,size:puff?73+rand()*163:6+rand()*20})
    emitted++
   }
   if(flakes.length>N)flakes.splice(0,flakes.length-N)
 }
 function draw(q,hide){
  let i=0
  const X=center(q.s,q.course)+q.x
  for(const f of flakes){
   const a=((q.visualTick??q.ticks)-f.t)/120
   if(a>=f.life||a<0)continue
   const dt=a*(1-.33*a),s=f.s+f.ds*dt,y=.05+a*(f.up-a*7.7)
   if(y<0)continue
   pos.setXYZ(i,f.x-X+dt*f.dx,elevation(s,q.course)-elevation(q.s,q.course)+y+(q.revision>=4?bankRise(f.x-X+dt*f.dx+q.x,bankGain(s))-bankRise(q.x,bankGain(q.s)):0),q.s-s)
   extra.setXYZW(i,(1-a/f.life)*(f.puff?.65:.96),f.size*(f.puff?.38+2.6*a:1),f.shade,f.puff?0:1);i++
  }
  pos.needsUpdate=extra.needsUpdate=true;g.setDrawRange(0,i);obj.visible=!hide
  return {particles:i,emitting:emitted>0,side,emitted}
 }
 return {sample,draw,clear(){flakes.length=0;seed=emitted=0}}
}
