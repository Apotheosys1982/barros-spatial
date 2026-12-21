import {apertures} from './semantic-lattice.js'
import review from './semantic-review.js'
// Run from project root after building. Local browser only. No inference service.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {PNG} from 'pngjs'
import features from './semantic-regions.js'

const path='proof/semantic/',file=process.argv[2]||'Solace-V2.html'
const sha=b=>createHash('sha256').update(b).digest('hex')
fs.mkdirSync(path,{recursive:true})
const W=960,H=540,views=[...new Set(features.flatMap(f=>f.views))]
const paint=(png,i,n)=>{const a=png.data;a[i]=n*153%251;a[i+1]=n*67%251;a[i+2]=n*33%251;a[i+3]=255}
const records={}
assert.equal(new Set(features.map(f=>f.id)).size,features.length)
for(const zone of ['house','rooms','garden']){
 const lock=JSON.parse(fs.readFileSync(zone+'.lock.json'))[0]
 const src=fs.readFileSync(lock.decision.refinement)
 assert.equal(sha(src),lock.files.refinement)
 const art=PNG.sync.read(src),{width:w,height:h}=art,out=new PNG({width:w,height:h})
 records[zone]={artwork:lock.decision.refinement,sha256:sha(src),width:w,height:h}
 for(const [i,f] of features.entries()){
  if(f.zone!==zone)continue
  assert(f.polygon.length>=6&&f.polygon.length%2===0)
  const p=f.polygon.map((v,j)=>Math.round(v*(j%2?h/452:w/678)))
  if(f.id==='screen-lattice'){
   const scans=[92,96,100].map(g=>apertures(art,p,g))
   f.thresholdCounts=scans.map(v=>v.length)
   f.openings=scans[1]
  }
  let area=0
  for(let y=Math.min(...p.filter((_,j)=>j%2));y<Math.max(...p.filter((_,j)=>j%2));y++){
   const intersections=[]
   for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
    if((p[j+1]>y)!==(p[k+1]>y))intersections.push(p[j]+(p[k]-p[j])*(y-p[j+1])/(p[k+1]-p[j+1]))
   }
   intersections.sort((a,b)=>a-b)
   for(let j=0;j<intersections.length;j+=2)for(let x=Math.ceil(intersections[j]);x<intersections[j+1];x++){
    const index=(y*w+x)*4
    if(out.data[index+3]){
     const old=features.findIndex((_,n)=>(n+1)*153%251===out.data[index])
     features[old].artworkROI.pixels-- // smaller, later trim wins over base
    }
    paint(out,index,i+1);area++
   }
  }
  assert(area>0);f.artworkROI={points:p,pixels:area,paletteIndex:i+1}
 }
 for(const f of features.filter(f=>f.zone===zone))assert(f.artworkROI.pixels>0)
 fs.writeFileSync(path+zone+'-regions.png',PNG.sync.write(out))
}
const browser=await chromium.launch({channel:'chrome'})
let data
try{
 const page=await browser.newPage({offline:true,viewport:{width:W,height:H}})
 page.on('pageerror',e=>console.error(e.message.slice(0,250)))
 page.setDefaultTimeout(90000)
 await page.goto(pathToFileURL(file).href)
 await page.waitForFunction(()=>window.rf?.freeze)
 await page.evaluate(()=>window.rf.freeze())
 for(const v of views){
  const uri=await page.evaluate(name=>{const r=window.rf;r.pose(name);r.draw();return r.gl.domElement.toDataURL('image/jpeg',.9)},v)
  fs.writeFileSync(path+v+'.jpg',Buffer.from(uri.split(',')[1],'base64'))
 }
 const t=await build({stdin:{resolveDir:process.cwd(),contents:"import {MeshBasicMaterial,WebGLRenderTarget,Color,Box3} from 'three'; window.Seg={MeshBasicMaterial,WebGLRenderTarget,Color,Box3}"},write:false,bundle:true,minify:true})
 await page.addScriptTag({content:t.outputFiles[0].text})
 data=await page.evaluate(({W,H,views})=>{
  const {scene,gl,pose,cam,spec}=window.rf,T=window.Seg
  scene.updateMatrixWorld(true)
  scene.fog=null;scene.background=new T.Color(0);gl.shadowMap.enabled=false
  const rt=new T.WebGLRenderTarget(W,H),nodes=[null],images={}
  scene.traverse(o=>{
   if(!o.isMesh)return
   if(!o.userData.stableId||!o.userData.assembly){o.visible=false;return}
   const m=o.material,n=nodes.length
   const bounds=new T.Box3().setFromObject(o)
   nodes.push({id:o.userData.stableId,assembly:o.userData.assembly,material:m.name,tint:m.color.getHex(),mesh:o.name,bounds:[bounds.min.toArray(),bounds.max.toArray()],maps:[m.map,m.normalMap,m.roughnessMap].map(t=>t?.name||null)})
   o.material=new T.MeshBasicMaterial({color:new T.Color((n&255)/255,(n>>8)/255,191/255),toneMapped:false,side:m.side,fog:false})
   o.onBeforeRender=()=>{}
   if(o.isInstancedMesh)o.instanceColor=null
  })
  gl.setRenderTarget(rt)
  const buffer=new Uint8Array(W*H*4)
  for(const id of [...views,'screenElevation']){
   if(id==='screenElevation'){
    // View the actual production screen in isolation. The garden occludes
    // sections of the screen on approach, the detail view crops it.
    scene.traverse(o=>{if(o.isMesh)o.visible=o.userData.assembly==='screen'})
    cam.position.set(-4.35,1.4,8.1);cam.lookAt(-4.35,1.4,4);cam.fov=46;cam.updateProjectionMatrix()
   }else pose(id)
   gl.render(scene,cam);gl.readRenderTargetPixels(rt,0,0,W,H,buffer)
   // Lossless runs in top-left raster order.
   const runs=[];let previous=-1
   for(let y=H-1;y>=0;y--)for(let x=0;x<W;x++){
    const i=(y*W+x)*4,n=buffer[i]+256*buffer[i+1]
    if(n&&(!nodes[n]||buffer[i+2]!==191))throw Error('ID readback corrupted')
    if(previous===n)runs[runs.length-1]++
    else{runs.push(n,1);previous=n}
   }
   images[id]=runs
  }
  return {images,nodes,assemblies:spec.assemblies}
 },{W,H,views})
}finally{await browser.close()}
const {nodes,assemblies}=data
assert.equal(new Set(nodes.slice(1).map(n=>n.id)).size,nodes.length-1)
const rasters={}
for(const [name,runs] of Object.entries(data.images)){
 const img=new PNG({width:W,height:H}),ids=new Uint16Array(W*H)
 let j=0
 for(let i=0;i<runs.length;i+=2)for(let c=runs[i+1];c>0;c--){ids[j]=runs[i];paint(img,j*4,runs[i]);j++}
 assert.equal(j,W*H);rasters[name]=ids
 fs.writeFileSync(path+name+'-ids.png',PNG.sync.write(img))
}
function holes(mask){
 let holes=0
 const queue=new Int32Array(mask.length)
 for(let i=0;i<mask.length;i++)if(mask[i]===0){
  let edge=false,count=1
  mask[i]=2;queue[0]=i
  for(let j=0;j<count;j++){
   const p=queue[j]
   if(! (p%W)||p%W===W-1||p<W||p>=W*(H-1))edge=true
   for(const next of [p-W,p-1,p+1,p+W])if(mask[next]===0){mask[next]=2;queue[count++]=next}
  }
  if(!edge&&count>=8)holes++
 }
 return holes
}
function inspect(f,table=nodes,images=rasters){
 const objects=[],matches=[]
 for(const [i,node] of table.entries())if(node&&node.assembly===f.assembly&&node.mesh.includes(f.match))objects.push(i)
 for(const i of objects)if(table[i].material===f.material&&(f.tint===null||table[i].tint===f.tint))matches.push(i)
 const counts={}
 for(const v of (f.id==="screen-lattice"?[...f.views,"screenElevation"]:f.views)){
  const ids=images[v],mask=new Uint8Array(W*H)
  let x=W,y=H,r=-1,b=-1,n=0
  for(let j=0;j<ids.length;j++)if(matches.includes(ids[j])){
   const px=j%W,py=(j/W)|0
   x=Math.min(x,px);r=Math.max(r,px);y=Math.min(y,py);b=Math.max(b,py)
   mask[j]=1;n++
  }
  counts[v]={pixels:n,rectangle:n?[x,y,r,b]:null}
  if(f.id==='screen-lattice')counts[v].holes=holes(mask)
 }
 const visible=f.views.filter(v=>counts[v].pixels>=f.minimum).length
 let finding=!objects.length?'missing-object':!matches.length?'incorrect-material':!visible?'unseen-or-too-small':'observed'
 if(matches.length&&f.id==='screen-lattice'&&(new Set(f.thresholdCounts).size!==1||counts.screenElevation.holes!==f.openings.length))finding='lattice-needs-review'
 return {...f,contract:assemblies[f.assembly],nodes:matches.map(i=>table[i].id),counts,visible,finding}
}
const rows=features.map(f=>inspect(f))
// Tests exercise separate failure modes. No changes to the live production.
const lattice=features.find(f=>f.id==='screen-lattice')
const erased={...rasters,screenElevation:rasters.screenElevation.map(v=>nodes[v]?.assembly==='screen'?0:v)}
const tests=[
 inspect({...lattice,assembly:'removed'}).finding,
 inspect({...lattice,material:'wrong'}).finding,
 inspect(lattice,nodes,erased).finding,
 inspect({...features[0],minimum:W*H+1}).finding
]
assert.deepEqual(tests,['missing-object','incorrect-material','lattice-needs-review','unseen-or-too-small'])
const flags=rows.filter(r=>r.finding!=='observed').map(r=>[r.id,r.finding])
const output={version:2,build:sha(fs.readFileSync(file)),records,resolution:[W,H],tests,nodes,rows,flags}
fs.writeFileSync(path+'correspondence.json',JSON.stringify(output,null,2))
fs.writeFileSync(path+"index.html",review(output))
console.log({meshes:nodes.length-1,registered:rows.length,flags,lattice:rows.find(r=>r.id===lattice.id).counts})
if(flags.length)process.exitCode=1
