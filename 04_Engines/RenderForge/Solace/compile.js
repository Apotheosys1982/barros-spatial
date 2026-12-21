import * as esbuild from 'esbuild'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const read=p=>fs.readFileSync(p),json=p=>JSON.parse(read(p)),hash=p=>createHash('sha256').update(read(p)).digest('hex')
let plan=json('contract.json'),recipes=json('maps/recipes.json')
function compile(s){
 if(s.version!==2||s.units!=='m'||s.space!=='linear sRGB')throw Error('Invalid spatial or colour basis')
 for(let [key,f] of Object.entries(s.assemblies)){
 const doc=json(f.zone+'.json'),r=doc.gates[1]
 if(!f.measure||!f.test||!f.construction||!f.representation.includes('mesh')||(!recipes[f.material]&&f.material!=='glass'))throw Error('Incomplete physical contract '+key)
 if(r.status!=='pass')throw Error('Missing authority')
 f.art=r.construction;f.artHash=hash(f.art);f.dimensions=r.specification;f.source='src/'+f.zone+'.js'
 f.modelHash=hash(f.source)
 let id=key,seen=new Set()
 while(id!=='site'){if(seen.has(id)||!s.assemblies[id])throw Error('Broken relationship '+key);seen.add(id);id=s.assemblies[id].parent}
 }
 s.channels=['sRGB albedo','linear tangent normal','linear AO roughness metallic height'];s.maps={}
 for(let [i,[k,[span,rough,metal,relief]]] of Object.entries(Object.entries(recipes))){
 let master='maps/'+['oak','mineral','woven','garden'][i>>2]+'.png'
 s.maps[k]={master,digest:hash(master),quadrant:i%4,span,rough,metal,relief}
 }
 s.cameras=json('cameras.json')
 return s
}
for(let [k,v] of [['parent','portal'],['representation','decal'],['material','bogus']]){
 let t=structuredClone(plan);t.assemblies.portal[k]=v
 let rejected=false;try{compile(t)}catch{rejected=true}if(!rejected)throw Error('Negative test failed')
}
compile(plan)
fs.writeFileSync('compiled.json',JSON.stringify(plan,null,2))
const js=(await esbuild.build({entryPoints:['src/main.js'],minify:true,bundle:true,write:false,format:'iife',loader:{'.png':'dataurl','.raw':'binary'},legalComments:'none'})).outputFiles[0].text
fs.writeFileSync('Solace.html',read('index.html').toString().replace('<!--script-->',()=> '<!-- '+read('THREE-LICENSE.txt').toString()+' -->\n<!--script-->').replace('<!--script-->',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>'))
console.log(hash('Solace.html'))
