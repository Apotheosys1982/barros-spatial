import {object,compile,catalog} from '../src/world.js'
import {json,sha} from '../inherited/ir.js'
import fs from 'node:fs'
export function area(id,name,light='golden',river=true,room=false){
 const w=room?13:23,h=room?11:19,tiles=[],objects=[]
 for(let z=-(h>>1);z<=h>>1;z++)for(let x=-(w>>1);x<=w>>1;x++){
  const wet=river&&(z===1||z===2),road=Math.abs(x)<2||z===-1||z===-2||z===5
  tiles.push({kind:room?'wood':wet?(Math.abs(x)<2?'bridge':'water'):road?(z<0?'stone':'path'):'grass',y:room?0:wet?(Math.abs(x)<2?0:-.19):z<=-3?Math.min(.84,(-z-2)*.21):0})
 }
 return {id,name,w,h,tiles,objects,spawn:room?[0,3]:[0,5],light,room}
}
export function put(m,asset,x,z,extra={}){m.objects.push(object(asset,x,z,m.id+'-'+m.objects.length,extra))}
export function dress(m){
 for(const [x,z] of [[-1.85,3],[1.85,.12],[-6,-2],[6,-2],[-3,5],[4,6]])put(m,'lamp',x,z,{light:1})
 for(const [x,z] of [[-7,5],[7,4],[-9,-5],[9,-6],[m.id==='brook'?-4:-9,8],[m.id==='brook'?6:9,8]])put(m,x>5?'blossom':'tree',x,z)
 for(const x of [-5,5])put(m,'bench',x,3.6)
}
export function lab(){
 const m=area('brook','Starling Brook')
 dress(m);put(m,'oak',-3.85,-4.35);put(m,'glasshouse',3.65,-4.55)
 put(m,'gate',-3.85,-2.35,{label:'Oak door',to:'loft'})
 put(m,'hare',2.65,-.72,{label:'Pip',schedule:[[3,-1],[5,-1]]})
 put(m,'otter',-3.6,4.56,{label:'Reed'})
 const room=area('loft','Lookout', 'dusk',false,true)
 put(room,'gate',0,4,{label:'Return',to:'brook'})
 return {version:1,id:'study',start:'brook',maps:[m,room]}
}
if(process.argv[1]?.endsWith('world.mjs')){
 const f=process.argv[2]||'data/lab.json'
 if(!process.argv[2])fs.writeFileSync(f,JSON.stringify(lab()))
 const raw=json(f),c=compile(raw)
 console.log(f,sha(JSON.stringify(raw)),[...c.maps.values()].map(m=>[m.id,m.nav.size]))
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(raw))
}
