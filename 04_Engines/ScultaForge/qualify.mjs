import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {GLTFLoader} from '../WorldForge/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {Vector3,Box3} from '../WorldForge/node_modules/three/build/three.module.js';
import assert from 'node:assert/strict';
const results=[];
for(const file of readdirSync('models').filter(f=>f.endsWith('.sculta'))){
 const id=file.split('.')[0],out='output/'+id;
 const start=performance.now();
 const result=JSON.parse(execFileSync('./node_modules/.bin/sculta',['eval','--strict','--scene','--json','--render',out+'.png','--out',out+'.glb','models/'+file]));
 const ms=performance.now()-start;
 for(const p of Object.values(result.parts))assert(p.watertight&&p.consistent_winding&&p.signed_volume>0&&!p.non_manifold_edges&&!p.degenerate_faces);
 const bytes=readFileSync(out+'.glb');
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
 const bounds=new Box3().setFromObject(scene);
 let normals=0;scene.traverse(m=>{if(m.isMesh){
   const n=m.geometry.attributes.normal;
   for(let i=0;i<n.count;i++){assert(Math.abs(new Vector3().fromBufferAttribute(n,i).length()-1)<.002);normals++;}
 }});
 console.log(id,bounds.getSize(new Vector3()).toArray().map(x=>x.toFixed(2)),normals);
 results.push({id,ms,bytes:bytes.length,normals,bounds,result});
}
writeFileSync('qualification.json',JSON.stringify(results,null,2));
