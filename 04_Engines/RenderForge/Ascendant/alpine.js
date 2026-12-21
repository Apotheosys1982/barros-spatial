import * as T from 'three'
import ridge from './native/ridge.wasm'
import {grid,run} from './native/grid.js'
import {finishInk} from './surface.js'

const stride=560,smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
const {sin,cos,abs,min,max,hypot}=Math
// x, z, elevation, strike, span and crossfall. The hanging valleys to the
// west hold the sun. The eastern slabs get steeper towards the cirque.
const outcrops=[
 [84,72,14,-.44,46,1.31],[111,65,27,-.62,60,2.22],[104,51,24,-.71,51,2.26],
 [82,166,27,-.2,77,2.7],[104,162,36,-.11,95,1.68],[135,148,41,-.21,68,1.53],
 [51,150,5,-.73,72,1.3],[-35,130,29,-.84,51,1.75],[-50,111,21,-.91,62,2.5],
 [-184,126,41,-.2,70,1.6],[-239,153,53,-.14,89,2.12],
 [145,-80,22,.62,73,1.91],[119,-119,24,.58,62,1.85],
 [10,-130,17,.89,49,2.46],[-32,-172,32,.2,74,2.6],[-98,-111,26,-.08,60,1.8],
 [-191,-144,48,-.26,85,1.02],[47,-202,38,.4,85,1.8],
 [282,85,53,-.42,85,1.8],[297,57,62,-.21,84,2.65],
 [-65,292,57,.71,127,2.58],[-16,300,41,.7,121,2.43]
].map(([x,z,h,t,s,b])=>[x,z,h,s,b,cos(t),sin(t)])

// Quantise the bedding only between broken horizons. The incline remains
// continuous, so the same lattice carries both the shoulders and scarps.
function shelf(v,s){
 const i=Math.floor(v/s),f=v/s-i
 return s*(i+.24*f+.76*smooth(f,.29,.67))
}
function uplift(xyz){
 const base=xyz.slice()
 for(let k=0;k<xyz.length/3;k++){
  const i=k*3+1,x=base[i-1],z=base[i+1],r=hypot(x,z)
  if(r<36){
   const seam=sin(.79*x+.46*z)+.57*sin(2.4*x-1.37*z)+.18*sin(5.3*x+3.83*z)
   const spread=sin(.29*x-.16*z)*cos(.53*z)+.39*seam
   // Faults throughout the approach shoulder break the radial footprint.
   const ledge=max(0,1-abs(.85*x+.44*z-1.7)*.16)
   const slab=max(0,1-abs(.47*x-.84*z+13.4)*.48)
   const crag=max(0,1-abs(x-.35*z-7.5)*.27)
   const extension=(4.3*ledge+1.8*slab+3.1*crag-.85*seam)*smooth(r,10.15,16)
   const d=max(0,r-9.2-extension)
   const shelfDepth=.52+.615*d+.141*d*d
   const relief=spread*(.25+.14*d)
   const broken=shelf(shelfDepth-.21*x+.33*z+relief,2.37)+.21*x-.33*z+.11*seam
   xyz[i]=mix(-.52,-min(43,max(.56,broken)),smooth(r,9.2,10.7))
   xyz[i]=mix(xyz[i],base[i],smooth(r,23,30))
   // Cut the stepped shoulder back locally for the exposed pier heads.
   const socket=hypot(abs(x)-6,z-12)
   xyz[i]=mix(-5.94+.13*seam-.37*(z-12),xyz[i],smooth(socket,.87,2.72))
   continue
  }
  const theta=k%stride,L=i+3*(theta===0?stride-1:-1),R=i+3*(theta===stride-1?1-stride:1)
  const ring=k+stride>=xyz.length/3?base[i]:(base[L]+base[R]+base[i-3*stride]+base[i+3*stride])*.25
  const native=.42*mix(base[i],ring,.68)-27-7.5*sin(.023*x-.051*z)
  const cut=sin(.137*x+.07*z)+.35*sin(.31*x-.245*z)
  const fold=sin(.131*z-.049*x+.34*cut)
  let ridgeY=-62
  for(const [cx,cz,h,span,fall,c,s] of outcrops){
   const dx=x-cx,dz=z-cz
   if(abs(dx)>155||abs(dz)>155)continue
   const along=dx*c+dz*s+2.8*cut
   const across=dz*c-dx*s+2.36*fold
   const split=abs(sin(.158*along+.038*across+cut*.27))
   const face=max(along*1.77,-along*.52)*(h+30)/span
   const depth=max(fall*across,-.42*fall*across)
   ridgeY=max(ridgeY,h-max(face,depth)-.16*min(face,depth)-5.3*split)
  }
  const west=max(0,(-.94*x+.15*z)/r)
  const h=max(native,ridgeY+.112*base[i])+min(2,base[i]-ring)*.1
  const joint=x*.28+z*.31+.64*fold
  const strata=shelf(h+.49*x-.29*z+2.61*cut,5.43)-.49*x+.29*z
  const scar=2.91*abs(sin(joint))+.73*sin(joint*2.4+cut)
  const peaks=mix(h,strata,.48)+scar-1.4-30*west**10
  xyz[i]=mix(base[i],peaks,smooth(r,36,79))-60*smooth(r,342,382)
 }
}

// Trace the fixed sun on the polar terrain. Bilinear world samples also
// provide a local crevice term and the lee-side snow reservoir.
function shelter(xyz){
 const out=new Float32Array(xyz.length/3*2)
 function y(x,z){
   const r=hypot(x,z)
   if(r>382.9)return -200
   const a=Math.atan2(z,x)*stride/(2*Math.PI)+stride
   const b=r<19.5?r/.26:75+100*(Math.sqrt(1.0816+.02*(r-19.5))-1.04)
   const col=Math.floor(a)%stride,row=Math.floor(b),u=a-Math.floor(a),v=b-row
   const i=3*(row*stride+col)+1,j=i+(col===stride-1?1-stride:1)*3,S=3*stride
   return mix(mix(xyz[i],xyz[j],u),mix(xyz[i+S],xyz[j+S],u),v)
 }
 for(let k=0;k<xyz.length/3;k++){
   const i=k*3,x=xyz[i],z=xyz[i+2],h=xyz[i+1]
   const scale=max(.52,hypot(x,z)*.026)
   let cover=0
   for(let d=scale;d<200;d*=1.52){
     const rise=y(x-d*.94,z+d*.15)-h
     cover=max(cover,smooth(rise/d,.28,.58))
     if(cover===1)break
   }
   const ring=.25*(y(x+scale,z)+y(x-scale,z)+y(x,z+scale)+y(x,z-scale))
   out[2*k]=1-cover
   out[2*k+1]=smooth((ring-h)/scale,.005,.71)
 }
 return out
}

export async function alpine(scene){
 const {instance}=await WebAssembly.instantiate(ridge)
 const {xyz,ids}=grid()
 const start=performance.now()
 run(instance.exports,xyz)
 const elapsed=performance.now()-start
 uplift(xyz)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setAttribute('alpineLight',new T.BufferAttribute(shelter(xyz),2))
 g.setIndex(new T.BufferAttribute(ids,1))
 g.computeVertexNormals()
 const stone=new T.MeshStandardMaterial({roughness:.91})
 const rock=finishInk('rock'),snow=finishInk('snow')
 stone.name='Uplift • schist and firn'
 stone.userData.projections=['rock','snow']
 stone.onBeforeCompile=shader=>{
   for(const [key,mat] of [['slate',rock],['firn',snow]]){
     for(const [channel,slot] of [['Color','map'],['Relief','normalMap'],['ORM','roughnessMap']]){
       shader.uniforms[key+channel]={value:mat[slot]}
     }
   }
   shader.vertexShader='attribute vec2 alpineLight; varying vec2 exposurePair; varying vec3 ridgePos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nridgePos=position; exposurePair=alpineLight;')
   shader.fragmentShader=header+shader.fragmentShader.replace('#include <normal_fragment_maps>',finish)
     .replace('#include <lights_fragment_end>',light)
     .replace('#include <fog_fragment>',haze)
 }
 const mountains=new T.Mesh(g,stone)
 mountains.name='Meridian Range'
 mountains.receiveShadow=true
 mountains.userData={terrainMs:elapsed,vertices:xyz.length/3,upliftMs:performance.now()-start-elapsed}
 scene.add(mountains)
 return mountains
}
const header=`
varying vec3 ridgePos;
varying vec2 exposurePair;
uniform sampler2D slateColor,slateRelief,slateORM,firnColor,firnRelief,firnORM;
float stoneHash(vec3 v){
 v=fract(v*.1031);v+=dot(v,v.zyx+31.32);
 return fract((v.x+v.z)*v.y);
}
float mineral(vec3 v){
 vec3 i=floor(v),u=fract(v);
 u=u*u*(3.-2.*u);
 vec3 e=vec3(1.,0.,0.);
 return mix(mix(mix(stoneHash(i),stoneHash(i+e),u.x),
                mix(stoneHash(i+e.yxy),stoneHash(i+e.xxy),u.x),u.y),
            mix(mix(stoneHash(i+e.yyx),stoneHash(i+e.xyx),u.x),
                mix(stoneHash(i+e.yxx),stoneHash(i+1.),u.x),u.y),u.z);
}
// Front and side UV axes include the bedding dip, horizontal axis xz.
vec3 stoneSample(sampler2D page,vec3 uv,vec3 w){
 return texture2D(page,uv.zy).rgb*w.x+texture2D(page,uv.xz).rgb*w.y+texture2D(page,uv.xy).rgb*w.z;
}
`
const finish=`
vec3 p=ridgePos;
vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
vec3 w=pow(abs(nWorld),vec3(4.)); w/=max(.0001,dot(w,vec3(1.)));
float coarse=mineral(p*.094);
float detail=mineral(p*.57+.48*coarse);
float footprint=length(fwidth(p));
float beds=p.y+.57*p.x-.36*p.z+coarse*2.22+detail*.17;
float layer=mineral(vec3(p.x*.18,beds*1.7,p.z*.21));
float joint=mineral(vec3(.51*p.x-.12*p.y,.085*p.y,.63*p.z)+.27*coarse);
float crack=(1.-smoothstep(.007,.049,abs(joint-.46)))*(1.-smoothstep(.07,.83,footprint));
float oxides=smoothstep(.59,.85,layer)*smoothstep(.27,.8,coarse);
vec3 uv=vec3(p.x,beds,p.z)/6.;
vec3 block=stoneSample(slateColor,uv*.268+.731,w);
vec3 mica=stoneSample(slateColor,uv,w);
vec3 orm=stoneSample(slateORM,uv,w);
vec2 iceUV=p.xz*.25+vec2(0.,p.y*.082);
vec3 ice=texture2D(firnColor,iceUV).rgb,iceORM=texture2D(firnORM,iceUV).rgb;
float summit=smoothstep(-20.,38.,p.y);
float hollow=exposurePair.y;
float threshold=.967-.18*summit-.18*hollow;
float accumulation=nWorld.y+.37*(detail-.5)+.43*(coarse-.5)+.13*(.5-joint)-.084*nWorld.x;
float snow=smoothstep(threshold-.05,threshold+.04,accumulation)*smoothstep(9.4,13.5,length(p.xz));
vec3 rock=mix(block,mica,.75)*mix(vec3(.36,.49,.89),vec3(1.37,.87,.63),oxides);
rock*=.66+.65*layer-.45*crack;
vec3 frost=ice*mix(vec3(.52,.58,.88),vec3(.94,.97,1.),.42*coarse+.58*detail);
float relief=.64*coarse+.104*layer+.085*detail-.041*crack;
vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
vec3 sx=cross(dy,normal),sy=cross(normal,dx);
float area=dot(dx,sx);
vec3 grad=(sx*dFdx(relief)+sy*dFdy(relief))*sign(area)/max(abs(area),1.e-9);
// Derivative signs flip on odd mirrored tiles. Reverse corresponding
// tangent components so ridges meet without lighting discontinuities.
vec3 signRock=1.-2.*mod(floor(uv),2.);
vec2 signSnow=1.-2.*mod(floor(iceUV),2.);
vec2 rx=texture2D(slateRelief,uv.zy).rg*2.-1.;
vec2 ry=texture2D(slateRelief,uv.xz).rg*2.-1.;
vec2 rz=texture2D(slateRelief,uv.xy).rg*2.-1.;
vec2 fi=texture2D(firnRelief,iceUV).rg*2.-1.;
rx*=signRock.zy;ry*=signRock.xz;rz*=signRock.xy;fi*=signSnow;
vec3 slope=vec3(0.,rx.y,rx.x)*w.x+vec3(ry.x,0.,ry.y)*w.y+vec3(rz,0.)*w.z;
slope=mix(slope,vec3(fi.x,0.,fi.y)*.67,snow);
slope-=nWorld*dot(slope,nWorld);
normal=normalize(normal+mat3(viewMatrix)*slope*.55-grad*(1.-.83*snow)/max(1.,length(grad)*1.62));
diffuseColor.rgb=mix(rock,frost,snow);
roughnessFactor=clamp(mix(orm.g,iceORM.g,snow),.35,1.);
float occlusion=mix(orm.r,iceORM.r,snow)*(1.-.41*hollow);
`
const light=`
#include <lights_fragment_end>
float alpenglow=smoothstep(12.,39.,p.y);
reflectedLight.directDiffuse*=mix(vec3(.87,.88,1.),vec3(2.3,.88,.57),alpenglow)*exposurePair.x;
reflectedLight.directSpecular*=exposurePair.x;
reflectedLight.indirectDiffuse*=occlusion*vec3(.83,.88,1.24);
reflectedLight.indirectSpecular*=occlusion;
`
const haze=`
float airDistance=length(vViewPosition);
float valley=1.-smoothstep(-24.,15.,p.y+7.*(coarse-.5));
float aerial=1.-exp(-max(0.,airDistance-20.)*(.0023+.0026*valley));
vec3 dusk=mix(vec3(.108,.096,.212),vec3(.65,.345,.38),smoothstep(90.,400.,airDistance));
vec3 scatter=mix(dusk,vec3(.204,.172,.342),valley*.63);
gl_FragColor.rgb=mix(gl_FragColor.rgb,scatter,aerial);
`
