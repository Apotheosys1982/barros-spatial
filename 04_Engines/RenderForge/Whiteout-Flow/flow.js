import {palmLayer} from './motion/palm.js'
import {fingerRig} from './fingers.js'
import {powerBank} from './power/pack.js'
import {radiance} from './radiance.js'
// Character performance on the existing Ridge camera-space shells.
// Coordinates in heights, relative to the screen midpoint in x and top in y.
import * as T from 'three'
import {makeView as ridge} from './ridge/view.js'
import pair from './kinetic/pair.webp'
const S=T.MathUtils.smoothstep,K=2*Math.tan(32*Math.PI/180)
export const handoff=.545, duration=.92
// Nonuniform cubic Hermite channels. Wrist tracks the arm with its own phase.
function track(keys,p){
 let i=0
 while(i<keys.length-2 && p>keys[i+1][0])i++
 const a=keys[i],b=keys[i+1],c=keys[i-1]||a,d=keys[i+2]||b
 const h=b[0]-a[0],t=T.MathUtils.clamp((p-a[0])/h,0,1)
 return a.slice(1).map((v,j)=>{
  const k=j+1
  return T.MathUtils.lerp(v,b[k],t*t*(3-2*t))+h*t*(1-t)*((1-t)*(b[k]-c[k])/(b[0]-c[0])-t*(d[k]-v)/(d[0]-a[0]))
 })
}
// height, roll, palm flex, depth twist and finger extension follow the wrist path
const pulse=[
 [0,-.125,.878,.7,0,0,0,0],
 [.15,-.31,1.28,.78,.04,-.08,-.11,.05],
 [.26,-.55,.84,.91,.12,.05,-.32,.03],
 [.365,-.713,.536,.91,.045,.095,-.33,.01],
 [.438,-.65,.435,.82,-.09,.153,-.22,.02],
 [.505,-.426,.456,.716,-.08,.03,.10,.07],
 [handoff,-.252,.511,.602,-.085,-.075,.24,.32],
 [.60,-.129,.617,.568,-.245,-.23,.44,.87],
 [.678,-.112,.777,.615,-.325,-.37,.46,1],
 [.79,-.24,1.009,.72,-.225,-.24,.14,.44],
 [.91,-.23,.921,.695,-.08,.01,0,.16],
 [1,-.127,.85,.68,0,0,0,0]]
// A separate forearm rotation track carries the elbow through the frame.
// Rotation is expressed about the cuff. The palm retains its independent path.
const armSwing=[[0,0,0],[.2,0,0],[.32,.36,-.19],[.39,.67,-.4],
 [.435,.79,-.46],[.495,.66,-.32],[.55,.405,.02],[.635,.245,.17],
 [.736,.025,.12],[.846,-.08,0],[1,0,0]]
const sync=[
 [0,-.12,.87,.7,0,0,0,0],
 [.13,-.22,1.25,.713,-.17,-.11,.1,.3],
 [.18,-.35,1.54,.74,-.15,-.06,.02,.1],
 [.27,-.375,1.015,.767,-.14,-.062,-.2,.01],
 [.334,-.295,.985,.766,-.145,-.083,-.13,.006],
 [.406,-.13,.953,.76,-.14,-.05,.06,.04],
 [.46,-.022,.894,.714,-.086,-.044,.086,.055],
 [.50,-.036,.873,.735,-.06,-.085,-.05,.15],
 [.55,-.147,.932,.741,.01,-.06,-.14,.65],
 [.65,-.047,.776,.735,.01,.046,.1,.28],
 [.705,-.041,.749,.748,.018,.036,.16,.135],
 [.777,-.067,.747,.77,.04,.031,.13,.13],
 [.833,-.147,.762,.756,.036,.12,-.065,.58],
 [.907,-.202,.864,.718,-.077,.051,-.11,.27],
 [1,-.12,.862,.70,0,0,0,0]]
// Dual rotations about the glove cuff. Blend only at the leather seam.
// Both the visual hand and the orb origin use this transform.
function frame(keys,t){
 const [x,y,h,r,bend,twist,open]=track(keys,t)
 const q=new T.Quaternion().setFromEuler(new T.Euler(0,twist,bend,'ZYX'))
 const wrist=new T.Vector3(.018,-.066,0)
 const ball=new T.Vector3(.38,.205,.032).sub(wrist).applyQuaternion(q).add(wrist)
 const px=x+h*(ball.x*Math.cos(r)-ball.y*Math.sin(r)),py=y-h*(ball.x*Math.sin(r)+ball.y*Math.cos(r))
 const [swing,tilt]=keys===pulse?track(armSwing,t):[0,0]
 const joint=new T.Quaternion().setFromEuler(new T.Euler(tilt,0,swing,'ZYX'))
 return {x,y,h,r,q,wrist,px,py,open,joint,swing}
}
export const depart=frame(pulse,handoff)
function rig(arm){
 const pos=arm.geometry.getAttribute('position'),source=pos.array.slice(),pt=new T.Vector3()
 const blend=[],tips=[]
 for(let i=0;i<pos.count;i++){
  pt.fromArray(source,i*3).multiplyScalar(-1/(source[i*3+2]*K))
  blend.push(S(pt.x*.85+pt.y,-.148,.052))
  tips.push(S(pt.x,.257,.58))
 }
 const sleeve=new T.Vector3()
 return ({q,wrist,open,joint,swing})=>{
  for(let i=0;i<pos.count;i++){
   const j=i*3,scale=-source[j+2]*K
   pt.set(source[j]/scale,source[j+1]/scale,0)
   const upper=(1-S(arm.geometry.attributes.uv.getY(i),0,.166))*(1-S(pt.x,-.275,-.04))
   sleeve.copy(pt).sub(wrist).applyQuaternion(joint).add(wrist)
   if(upper){
    // Pivot the continuation of the sleeve independently around the elbow.
    sleeve.x+=upper*(-.27*swing)
    sleeve.y-=upper*(.57-.08*swing)
   }
   pt.y+=tips[i]*open*(pt.y-.122)*.22
   pt.sub(wrist).applyQuaternion(q).add(wrist)
   sleeve.lerp(pt,blend[i])
   const d=source[j+2]+scale*sleeve.z
   pos.setXYZ(i,sleeve.x*(-d*K),sleeve.y*(-d*K),d)
  }
  pos.needsUpdate=true
 }
}
export async function makeView(){
 const root=await ridge(),base=root.pose
 const [rest,raised,arm,back]=root.getObjectByName('Wrist').children
 const palm=await palmLayer(root),glove=root.getObjectByName("Left palm")
 const fingers=fingerRig(arm,K),apply=rig(arm),bank=await powerBank(root),halo=radiance(root,true)
 for(const o of [rest,arm,back]){
  const m=o.material
  Object.assign(m.uniforms,{weight:{value:1},energy:{value:0},wave:{value:0}})
  m.fragmentShader='uniform float weight,energy,wave;\n'+m.fragmentShader.replace('smoothstep(.74,.99,tex.a)','smoothstep(.74,.99,tex.a)*weight').replace('gl_FragColor=vec4(col,',`
    if(energy>0.){
      vec2 delta=st-(kind==2.?vec2(.808,.21):vec2(.545,.414));
      if(kind==3.)delta-=vec2(.031,.033)*sin(3.141593*wave);
      float bloom=exp(-length(delta)*18.);
      float echo=exp(-abs(length(delta)-wave*.225)*125.);
      col+=vec3(.026,.68,1.)*energy*(.08+min(.86,5.*l))*(1.45*bloom+.42*echo);
      if(kind==3.){
        float arc=abs(length(delta)-.027);
        col+=vec3(.12,1.35,2.)*energy*exp(-arc*620.);
      }
    }
    gl_FragColor=vec4(col,`)
 }
 rest.renderOrder=6
 const sheet=await new T.TextureLoader().loadAsync(pair)
 sheet.colorSpace=T.SRGBColorSpace
 const geom=new T.PlaneGeometry(1,1),uv=geom.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+1)/2)
 const prop=new T.Mesh(geom,new T.MeshBasicMaterial({map:sheet,alphaTest:.72,depthTest:false,depthWrite:false,transparent:true}))
 root.pulseSkin=prop;prop.renderOrder=4.5;prop.visible=false;root.add(prop)
 root.pose=(ads,kick,bob,count,aspect,time,t,zone,secondary=0)=>{
  base(ads,kick,bob,count,aspect,time,0,zone)
  raised.visible=back.visible=arm.visible=prop.visible=false
  rest.material.uniforms.weight.value=1
  const p=secondary||t
  halo.visible=false;bank(0,null);palm(0,null)
  if(!p){root.userData.pose={phase:'rest',prop:false};return}
  const f=frame(secondary?pulse:sync,p)
  const fade=S(p,.058,.112)*(1-S(p,.918,.973))
  const lift=S(p,.06,.32)*(1-S(p,.79,.955))
  const ebb=S(t,.598,.718)*(1-S(t,.77,.884))
  const glow=secondary?S(p,.16,.31)*(1-S(p,handoff,.67)):ebb
  const shift=S(ads,0,.82)
  rest.visible=fade<1&&shift<.97
  rest.material.uniforms.weight.value=1-fade
  back.visible=arm.visible=fade>0
  for(const o of [arm,back]){
   const u=o.material.uniforms
   u.weight.value=fade;u.energy.value=glow*(o===arm?.62:secondary?0:1);u.wave.value=S(t,.655,.835)
  }
  const lead=secondary?Math.sin(lift*1.8)*.082:0
  const ease=secondary?0:lift
  const nod=-.036*Math.sin(Math.PI*S(t,.425,.551))+.019*Math.sin(Math.PI*S(t,.7,.82))
  back.place(.174+.118*ease+lead+.005*bob,.776-.193*ease+.042*lift*!!secondary+nod+.39*shift,.798+.136*ease,.108*ease-.087*lift*!!secondary)
  arm.place(f.x,f.y+.18*shift,f.h,f.r)
  apply(f);const angles=fingers(p,!!secondary)
  prop.visible=secondary>0&&p>.147&&p<handoff
  if(prop.visible){
   const d=.44*K
   prop.position.set(f.px*d,(.5-f.py)*d,-.44)
   prop.scale.setScalar(f.h*.395*d)
   prop.rotation.z=f.r+.28*lift
   halo.position.copy(prop.position);halo.scale.setScalar(prop.scale.x*1.94)
   halo.visible=true;halo.material.opacity=.86+.12*Math.sin(p*38)
  }
  // Seat the dash just above the second finger with the lower plate in the palm.
  const pack=bank(t,{...f,x:f.x-.028*(1-S(t,.34,.445)),y:f.y+.057*(1-S(t,.34,.445))}),palmUp=palm(t,f)
  if(palmUp){
   arm.material.uniforms.weight.value=1-palmUp
   arm.visible=palmUp<.999
  }
  root.userData.pose={palmUp,curl:palmUp?glove.userData.fold:0,pack,angles,swing:f.swing,phase:secondary?'pulse':'sync',x:f.x,y:f.y,px:f.px,py:f.py,prop:prop.visible,energy:glow,open:f.open}
 }
 return root
}
