// Direct geometry inspection. Use neutral materials, preserving shared object
// identity because assembly grouping is part of the authoring contract.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {rooms} from '../src/rooms.js'
const recipes=JSON.parse(fs.readFileSync('maps/recipes.json'))
function sample(make){
 const scene=new T.Scene(),materials=new Map()
 const mat=(kind,t=0xffffff)=>{
    const id=kind+'-'+t
    if(!materials.has(id)){
     const m=new T.MeshStandardMaterial({name:kind,color:t})
     m.userData.span=recipes[kind]?.[0]||1
     materials.set(id,m)
    }
    return materials.get(id)
 }
 const tag=name=>{const g=new T.Group();g.name=name;scene.add(g);return g}
 make({scene,mat,params:{},block(){},tag})
 const by=(group,k,t=0xffffff,side=0)=>scene.getObjectByName(group).children.find(o=>o.material.name===k&&o.material.side===side&&o.material.color.getHex()===t)
 const linen=by('bedroom','linen',0xffffff,2),quilt=by('bedroom','linen',0xc06840,2),olive=by('living','linen',0x80804a),red=by('living','linen',0xc06840),pads=by('living','boucle')
 const bounds=o=>new T.Box3().setFromObject(o)
 const ray=new T.Raycaster()
 function height(subject,x,z,y=1.3){
   ray.set(new T.Vector3(x,y,z),new T.Vector3(0,-1,0))
   return ray.intersectObject(subject)[0]?.point.y
 }
 function summary(arr){
    arr=arr.filter(Number.isFinite).sort((a,b)=>a-b)
    return {count:arr.length,min:arr[0],q50:arr[Math.floor(arr.length/2)],max:arr.at(-1)}
 }
 const gaps=[]
 for(let i=0;i<17;i++)for(let j=0;j<16;j++){
   const x=2.40+i*.047,z=.45+j*.08
   gaps.push(height(quilt,x,z)-height(linen,x,z))
 }
 function contact(o){
   const p=o.geometry.attributes.position,lowest=[]
   for(let i=0;i<p.count;i++){
     const y=p.getY(i)
     if(y<.505)lowest.push(y-height(pads,p.getX(i),p.getZ(i),.54))
   }
   return summary(lowest)
 }
 const drop=bounds(linen).min.y,hem=bounds(quilt).min.y
 const sheetY=linen.geometry.attributes.position
 let atRug=0
 for(let i=0;i<sheetY.count;i++)atRug+=sheetY.getY(i)<.012
 return {drop,hem,atRug,vertices:sheetY.count,gaps:summary(gaps),olive:contact(olive),red:contact(red),seat:bounds(pads)}
}
const result={solstice:sample(rooms)}
if(fs.existsSync('../V2/src/rooms.js'))result.continuity=sample((await import('../../V2/src/rooms.js')).rooms)
console.log(result)
fs.writeFileSync('textile/contact.json',JSON.stringify(result,null,2))
assert.ok(result.solstice.gaps.min>0&&result.solstice.gaps.count===272)
const tested=result.solstice
assert.ok(tested.drop>.012&&tested.hem>tested.drop)
