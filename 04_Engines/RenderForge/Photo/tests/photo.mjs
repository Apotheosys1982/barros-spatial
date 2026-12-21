import {offline} from './browser.js'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [file='Arroyo.html',folder='proof/rt',width=1280,...ids]=process.argv.slice(2)
const poses=Object.fromEntries(JSON.parse(readFileSync('scenes/arroyo.json')).cameras.map(([k,...v])=>[k,v]))
for(const [k,x,y,z,h,f] of [['left',-2,1.52,12.55,1.29,41],['closer',3,1.6,12.55,1.4,41],['side',7.02,1.56,11.7,1.22,39],['low',1.1,-.152,9.7,.1,40],['macro',5.82,-.14,9.85,.14,42]])
 poses[k]=[[x,y,z],[y<0?x:0,h,y<0?5.4:2.05],f]
mkdirSync(folder,{recursive:true})
await offline(async(p,build)=>{
 const result={build,width:+width,frames:{}}
 for(let id of ids.length?ids:['listing','street','glass','garden','lawn','threshold','porch','detail','east','rear','living','kitchen','bath','bedroom','stucco','probe','clear','clear-front','probe-front','mesh','gaussian','hybrid']){
  const {url,...entry}=await p.evaluate(([id,preset])=>{
   const {s,cam,gl,pose,draw,view,grove}=rf
   s.dynamicFacade=!id.startsWith('probe');s.facadeInterfaces=id.startsWith('clear')?2:4
   const mode=['mesh','gaussian','hybrid'].includes(id)
   if(mode)grove.setMode(id)
   if(['probe','clear'].includes(id))pose('glass')
   else if(mode){cam.position.set(.3,1.4,4.8);cam.lookAt(0,2.2,15);cam.fov=43;cam.updateProjectionMatrix()}
   else if(id==='probe-front'||id==='clear-front')pose('street')
   else if(preset){cam.position.set(...preset[0]);cam.lookAt(...preset[1]);cam.fov=preset[2];cam.updateProjectionMatrix()}
   else pose(id)
   draw()
   const g=gl.getContext(),url=gl.domElement.toDataURL('image/jpeg',.959).split(',')[1]
   return {url,clear:rf.clear(cam.position.x,cam.position.z),size:[g.drawingBufferWidth,g.drawingBufferHeight,view.target.width,view.target.height],error:g.getError(),camera:[cam.position.toArray(),cam.quaternion.toArray(),cam.fov],facade:s.facadeStats,grove:grove.stats(),calls:gl.info.render.calls}
  },[id,poses[id]])
  assert.equal(entry.error,0);assert.equal(entry.size[0],+width)
  result.frames[id]=entry
  writeFileSync(folder+'/'+id+'.jpg',Buffer.from(url,'base64'))
 }
 writeFileSync(folder+'/frames.json',JSON.stringify(result,null,2))
},file,+width)
