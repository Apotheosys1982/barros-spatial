if (!process.argv[1].endsWith(".refresh.mjs") && process.env.PF_NEW_ART_REVISION!=="yes") throw Error("Locked evidence. Run node tools/refresh-studies.mjs for a fresh set.")
import {open,save} from './browser.mjs'
import fs from 'node:fs'
const {p,b}=await open()
await p.evaluate(()=>{lab.hold=true;lab.hide()})
const mesh=await p.evaluate(()=>{
 let positions=0,invalid=0,degenerate=0,empty=0,instances=0,groups=0,missingUV=0,bounds=[]
 let seen=new Set()
 lab.a.scene.traverse(o=>{
  const g=o.geometry
  if(!o.isMesh||!g)return
  instances+=o.count||1
  if(o.instanceMatrix)for(let v of o.instanceMatrix.array)if(!isFinite(v))invalid++
  if(seen.has(g))return;seen.add(g);groups++
  const {position:P,normal:N,uv}=g.attributes
  if(!uv||!N)missingUV++
  for(const a of [P,N,uv])if(a)for(let v of a.array)if(!Number.isFinite(v))invalid++
  positions+=P.count
  g.computeBoundingBox();bounds.push([g.boundingBox.min.toArray(),g.boundingBox.max.toArray()])
  if(g.boundingBox.isEmpty())empty++
  let n=g.index?.count||P.count
  for(let j=0;j<n;j+=3){
   const [a,b,c]=[0,1,2].map(i=>o.position.clone().fromBufferAttribute(P,g.index?g.index.getX(j+i):j+i))
   if(b.sub(a).cross(c.sub(a)).length()<1e-8)degenerate++
  }
 })
 return {positions,instances,groups,invalid,degenerate,empty,missingUV,bounds}
})
fs.writeFileSync('study/mesh.json',JSON.stringify(mesh));console.log(JSON.stringify(mesh).split('bounds')[0])
const files={}
async function shot(name,opt,focus,player){
 const [u,s]=await p.evaluate(([o,f,pl])=>[lab.shot(o,f,pl),lab.a.stats],[opt,focus,player])
 save('study/'+name+'.jpg',u);files[name]={opt,focus,player,s}
}
let home=[0,1.45,-.59],base={light:'dusk',pitch:32,zoom:.92,fov:28}
await shot('hero',base,home)
await shot('alt',{...base,light:'night',pitch:40,fov:22},[1.2,1.6,-1.6])
await shot('detail',{...base,light:'golden',zoom:1.87},[-3.25,2.2,-3.4])
await shot('glass',{...base,zoom:1.6},[3.25,2,-3.3])
for(let fov of [0,22,28,35])for(let pitch of [28,32,40])await shot('lens-'+fov+'-'+pitch,{...base,fov,pitch},home)
for(let light of ['morning','midday','golden','dusk','night','rain'])await shot(light,{...base,light},home)
for(let [k,vs] of Object.entries({density:[8,16,32],shadow:[false,true],contact:[false,true],dof:[false,true],bloom:[false,true],filter:[true,false],dirs:[4,8],n:[32,48,64]})){
 for(let v of vs)await shot(k+'-'+v,{...base,zoom:2,n:48,dirs:8,contact:true,dof:true,bloom:true,filter:false,shadow:true,density:16,[k]:v},[0,.65,1.7],{dir:1,clock:.15,pose:'walk'})
}
for(const id of ['tabby','otter','hare']){
 const {png,...a}=await p.evaluate(id=>{let {c,...data}=lab.atlas(id);return {png:c.toDataURL(),...data}},id)
 save('study/'+id+'.png',png);fs.writeFileSync('data/'+id+'.json',JSON.stringify(a))
}
save('study/textures.png',await p.evaluate(()=>{const c=document.createElement('canvas');c.width=640;c.height=512;let g=c.getContext('2d');g.imageSmoothingEnabled=false;Object.values(lab.a.land.mats).forEach((m,i)=>g.drawImage(m.map.image,i%5*128,Math.floor(i/5)*128,128,128));return c.toDataURL()}))
fs.writeFileSync('study/gallery.json',JSON.stringify(files));await b.close()
