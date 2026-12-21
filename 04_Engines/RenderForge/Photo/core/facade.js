// Shared southern glazing reflection, in linear HDR before the display transform.
// A live, obliquely clipped view contains the same garden and canopy as the walk.
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// Use rendered vertex coordinates, including any parametric change in wall length.
// Collect only outward faces of the south lites. Rear and west retain the local probe.
export function southLites(o){
 const a=o.geometry.attributes,byPlane=new Map(),p=new T.Vector3()
 for(let i=0;i<a.position.count;i++){
  if(a.normal.getZ(i)<.999)continue
  p.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld)
  if(p.z<0)continue
  const id=Math.round(p.z*10000)
  if(!byPlane.has(id))byPlane.set(id,new T.Box3())
  byPlane.get(id).expandByPoint(p)
 }
 const faces=[...byPlane.values()].filter(b=>b.max.x-b.min.x>.1&&b.max.y-b.min.y>.1)
 if(!faces.length)throw Error('No front glazing face in the windows assembly')
 const bounds=new T.Box3()
 for(const face of faces)bounds.union(face)
 if(bounds.max.z-bounds.min.z>.005)throw Error('Window planes require separate reflection views')
 return {faces,z:(bounds.min.z+bounds.max.z)/2}
}

export function facade(o,s){
 const {faces,z}=southLites(o)
 const width=1024,height=448
 const surface=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:width,textureHeight:height,multisample:0,clipBias:0})
 surface.position.z=z;surface.updateMatrixWorld()
 const u=surface.material.uniforms,active={value:0},interfaces={value:2}
 const proxy=new T.PerspectiveCamera(),crop=new T.Matrix4(),point=new T.Vector3()
 const frustum=new T.Frustum(),vp=new T.Matrix4()
 const stats=s.facadeStats={width,height,bytesEstimate:width*height*12,planes:faces.map(b=>b.max.z),z,frames:0,coverage:0,skipped:0,active:false}
 const allowed=cam=>s.dynamicFacade!==false&&!s.inPane&&cam.isPerspectiveCamera&&!cam.isArrayCamera&&!cam.userData.rfMirror&&cam.position.z>z+.025
 // Called by the residency pass before masking primary-camera submissions.
 s.facadeDemand=(cam,F)=>allowed(cam)&&faces.some(b=>F.intersectsBox(b))
 s.releaseFacade=()=>{surface.dispose();surface.geometry.dispose()}
 const reflected=surface.getReflectionCamera(proxy)
 reflected.userData.rfMirror=true
 // Fit only the visible window rectangles. When straddling the near plane, the
 // whole camera frustum is safer than projecting corners behind the eye.
 function fit(cam){
  let x0=1,x1=-1,y0=1,y1=-1
  for(const b of faces){
   if(!frustum.intersectsBox(b))continue
   for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y]){
    point.set(x,y,b.max.z).applyMatrix4(cam.matrixWorldInverse)
    if(point.z>=-cam.near){crop.identity();return 1}
    point.applyMatrix4(cam.projectionMatrix)
    x0=Math.min(x0,point.x);x1=Math.max(x1,point.x)
    y0=Math.min(y0,point.y);y1=Math.max(y1,point.y)
   }
  }
  if(x0>=1||y0>=1||x1<=-1||y1<=-1)return 0
  const pad=.024
  x0=Math.max(-1,x0)-pad;y0=Math.max(-1,y0)-pad
  x1=Math.min(1,x1)+pad;y1=Math.min(1,y1)+pad
  crop.set(2/(x1-x0),0,0,-(x1+x0)/(x1-x0),0,2/(y1-y0),0,-(y1+y0)/(y1-y0),0,0,1,0,0,0,0,1)
  return (x1-x0)*(y1-y0)*.25
 }
 o.onBeforeRender=(renderer,scene,cam,g,m)=>{
  active.value=0
  interfaces.value=s.facadeInterfaces===2?2:4
  if(cam.userData.rfMirror||s.inPane)return
  stats.active=false;stats.coverage=0
  if(m!==o.material||!allowed(cam)){stats.skipped++;return}
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  stats.coverage=fit(cam)
  if(!stats.coverage){stats.skipped++;return}
  proxy.matrixWorld.copy(cam.matrixWorld);proxy.near=cam.near;proxy.far=cam.far
  proxy.projectionMatrix.multiplyMatrices(crop,cam.projectionMatrix)
  proxy.projectionMatrixInverse.copy(proxy.projectionMatrix).invert()
  // Excluding the whole glass batch prevents recursive sampling of our target.
  // The shower and mirror recognize the reflected camera's rfMirror marker.
  o.visible=false
  try{
   surface.onBeforeRender(renderer,scene,proxy)
   active.value=T.MathUtils.smoothstep(cam.position.z-z,.025,.095)
   stats.active=true;stats.frames++
  }finally{o.visible=true}
 }
 o.material.customProgramCacheKey=()=> 'window-facade-v1'
 return h=>{
  Object.assign(h.uniforms,{facadeLive:active,facadeMap:u.tDiffuse,facadeProject:u.textureMatrix,facadeZ:{value:z},facadeInterfaces:interfaces})
  const hook='outgoingLight=mix(local,'
  if(!h.fragmentShader.includes(hook))throw Error('Glazing optical hook missing')
  h.fragmentShader=`uniform float facadeLive,facadeZ,facadeInterfaces;
   uniform sampler2D facadeMap;
   uniform mat4 facadeProject;
  `+h.fragmentShader.replace(hook,`
   // Dielectric Rs and Rp with incoherent return from successive interfaces.
   // At normal incidence a single lite reflects ~7.93% in total.
   float ct=sqrt(1.-(1.-mu*mu)/(1.51*1.51));
   float rs=(mu-1.51*ct)/(mu+1.51*ct);
   float rp=(1.51*mu-ct)/(1.51*mu+ct);
   float interfaceR=.5*(rs*rs+rp*rp);
   R=facadeInterfaces*interfaceR/(1.+(facadeInterfaces-1.)*interfaceR);
   // Neutral solar control approximation, two 6 mm lites. No additional
   // geometry or baked-in garden color. Absorption follows in-glass path.
   float coating=step(3.,facadeInterfaces);
   R+=coating*(1.-R)*.105;
   loss=(1.-R)*(1.-exp(-path*mix(.72,32.,coating)));
   diffuseColor.a=R+loss;
   if(facadeLive>0. && nw.z>.999 && abs(panePoint.z-facadeZ)<.003){
    // Translate the reflected ray origin by twice the difference from the
    // shared plane, preserving ray direction for each face. Parallax of
    // nearby objects still has a residual virtual-eye offset of up to 4 mm.
    vec4 uvw=facadeProject*vec4(panePoint.xy,facadeZ-panePoint.z,1.);
    vec2 uv=uvw.xy/max(uvw.w,.0001);
    vec2 edge=min(uv,1.-uv);
    float valid=smoothstep(.0,.004,min(edge.x,edge.y));
    // Four taps across a pixel footprint on minified leaves and rails.
    vec2 texel=1./vec2(textureSize(facadeMap,0));
    vec2 du=clamp(.31*fwidth(uv),.33*texel,1.3*texel);
    vec2 dv=vec2(du.x,-du.y);
    vec3 garden=(texture2D(facadeMap,uv+du).rgb+texture2D(facadeMap,uv-du).rgb
      +texture2D(facadeMap,uv+dv).rgb+texture2D(facadeMap,uv-dv).rgb)*.25;
    local=mix(local,garden,facadeLive*valid);
   }
   outgoingLight=mix(local,`)
 }
}
