import {journey} from './route.mjs'
import {compile,object} from '../src/world.js'
import {area,put} from './world.mjs'
import {json,sha} from '../inherited/ir.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const report={valid:{},rejections:[],routes:{}}
const d=area('port','Spruce Landing','morning')
put(d,'house',-3,-4);put(d,'blossom',3.4,-3);put(d,'lamp',2,3)
put(d,'otter',1,-1,{id:'innkeeper',label:'Fenn',text:'Catch the last boat before the bell rings.',schedule:[[1,-1],[4,-2]]})
put(d,'star',-1,-2,{id:'bell',label:'Pick up the bell'})
let w={version:1,id:'landing',profile:'PixelDiorama',name:'Spruce Landing',maps:[d],start:d.id}
fs.writeFileSync('data/agent.json',JSON.stringify(w))
const mission=compile(json('data/world.json'));let scene=mission.start
for(let id of journey){
 const o=scene.byId.get(id)
 assert(o?.label,'Action missing '+scene.id+' / '+id)
 if(o.to)scene=mission.maps.get(o.to)
}
const encode=v=>sha(JSON.stringify([...compile(v).maps].map(([id,m])=>[id,...m.nav,m.objects])))
for(let which of ['world','agent','lab','edited']){
 if(!fs.existsSync('data/'+which+'.json'))continue
 let source=json('data/'+which+'.json'),first=encode(source)
 assert.equal(encode(JSON.parse(JSON.stringify(source))),first)
 report.valid[which]=first
 for(const [id,m] of compile(source).maps){
  let start=m.spawn,nav=m.nav
  for(let o of m.objects.filter(o=>o.label)){
   const path=m.path(...start,o.x,o.z,1.18)
   assert(path,which+' '+id+' '+o.id+' reachability')
   assert(path.every(p=>m.walk(...p)))
   report.routes[which+'/'+id+'/'+o.id]=path.length
  }
  for(let [k,to] of nav){
   const [x,z]=k.split(',').map(Number)
   assert(m.walk(x,z));assert(m.tile(x,z).kind!=='water')
   for(let [u,v] of to)assert(Math.abs(m.floor(x,z)-m.floor(u,v))<=.36)
  }
 }
}
for(const [name,mutate] of Object.entries({
 version:s=>s.version=2,spawn:s=>s.maps[0].spawn=[-4,1],exit:s=>s.maps[0].objects[0].to='missing',asset:s=>s.maps[0].objects[1].asset='unlisted',duplicate:s=>s.maps.push(s.maps[0]),invalidStart:s=>s.start='missing',walk:s=>s.maps[0].tiles[0].walk='no',height:s=>s.maps[0].tiles[5].y=9,route:s=>s.maps[0].objects[3].schedule=[[1,200]],badLabel:s=>s.maps[0].objects[1].label=22
})){
 let s=structuredClone(w);mutate(s)
 assert.throws(()=>compile(s),e=>{report.rejections.push([name,e.message]);return e.message.startsWith('World')})
}
const test=compile(w).start
assert(!test.walk(0,12)&&!test.walk(-3,-4)&&!test.walk(6,1)&&test.walk(0,1))
fs.writeFileSync('evidence/maps.json',JSON.stringify(report,null,1));console.log(Object.keys(report.routes).length,'reachable actions and',report.rejections.length,'negative tests')
