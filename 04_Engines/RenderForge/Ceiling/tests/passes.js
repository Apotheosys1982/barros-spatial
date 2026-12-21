import {offline} from './browser.js'
import {Store} from '../core/cache.js'
import {digest} from '../core/ir.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='proof/passes/'
fs.mkdirSync(out,{recursive:true})
const save=(name,b)=>fs.writeFileSync(out+name+'.png',Buffer.from(b,'base64'))
await offline(async(p,run)=>{
 const store=new Store()
 for(let mode of ['bath','offAxis','angle','threshold','living']){
 for(let active of [false,true]){
 const name=mode+(active?'-new':'-control')
 const snap=await p.evaluate(({mode,active})=>{
 let {s,cam,pose,draw,gl}=rf
 s.planar=active;s.door=mode==='threshold'?Number(active):0;s.gi=mode==='living'?Number(active):1
 if(mode==='threshold')rf.tour(5.1)
 else pose(mode==='living'?mode:'bath')
 if(mode==='threshold')s.door=Number(active)
 if(mode==='offAxis'){cam.position.set(2.68,1.49,-1.24);cam.lookAt(1.86,1.5,-2.57)}
 if(mode==='angle'){cam.position.set(1.47,1.53,-1.46);cam.lookAt(1.94,1.58,-2.58)}
 let prior=s.mirrorFrames||0
 draw()
 return {mirror:(s.mirrorFrames||0)-prior,image:gl.domElement.toDataURL().split(',')[1]}
 },{mode,active})
 if(['bath','offAxis','angle'].includes(mode))assert.equal(snap.mirror,Number(active))
 save(name,snap.image)
 if(mode==='bath'&&active)save('final',snap.image)
 }}
 const rom=await p.evaluate(()=>{
 const {scene,s,cam,gl}=rf
 rf.pose('bath');s.planar=false;s.gi=1;s.door=0;rf.draw()
 let mats={},objects={},names={},k=0,matid=0
 const attr={value:0}
 const color=n=>[n*153%251,n*67%251,n*33%251].map(x=>x/255)
 scene.traverse(o=>{
 if(!o.isMesh)return
 const m=o.material
 if(!m.isMeshStandardMaterial){o.visible=false;return}
 const id=o.userData.stableId||o.name,material=m.name||'unnamed'
 if(!(material in names))mats[material]=color(names[material]=++matid)
 objects[id]=color(++k)
 const a=o.material=m.clone(),u=new a.color.constructor().fromArray(objects[id]),v=new a.color.constructor().fromArray(mats[material])
 a.transparent=false;a.depthWrite=true
 a.customProgramCacheKey=()=>m.customProgramCacheKey()+'-inspection'
 a.onBeforeCompile=(h,r)=>{
 m.onBeforeCompile(h,r)
 Object.assign(h.uniforms,{passCode:attr,objColor:{value:u},matColor:{value:v}})
 h.fragmentShader='uniform int passCode; uniform vec3 objColor,matColor;\n'+h.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 outputD=diffuseColor.rgb;
 if(passCode==1)outputD=vec3(length(vViewPosition)/12.);
 if(passCode==2)outputD=objColor;
 if(passCode==3)outputD=matColor;
 if(passCode==4)outputD=.5+.5*inverseTransformDirection(normal,viewMatrix);
 if(passCode==5)outputD=vec3(roughnessFactor);
 if(passCode==6)outputD=reflectedLight.directDiffuse+reflectedLight.directSpecular;
 if(passCode==7)outputD=reflectedLight.indirectDiffuse+reflectedLight.indirectSpecular;
 if(passCode==8)outputD=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
 if(passCode==9){
 outputD=vec3(1.);
 #ifdef USE_AOMAP
 outputD=vec3(texture2D(aoMap,vAoMapUv).r);
 #endif
 }
 if(passCode>=6&&passCode<=8)outputD=outputD/(1.+outputD);
 gl_FragColor=vec4(outputD,1.);
 return;`)
 }
 })
 scene.background=null;gl.setClearColor(0,1)
 window.pass=i=>{attr.value=i;gl.setRenderTarget(null);gl.render(scene,cam);return gl.domElement.toDataURL().split(',')[1]}
 return {mats,objects}
 })
 for(const [i,name] of ['base-linear','depth-12m','objects','materials','worldNormal','roughness','direct','indirect','specular','ambientVisibility'].entries())save(name,await p.evaluate(i=>window.pass(i),i))
 fs.writeFileSync(out+'manifest.json',JSON.stringify({...run,...rom},null,2))
})
