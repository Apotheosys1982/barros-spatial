import {chromium} from 'playwright-core';
import {build} from 'esbuild';
import {resolve} from 'node:path';
const js=(await build({stdin:{contents:`
import * as T from 'three';
import {createCabin} from './src/cabin.js';
const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,16/9,.01,200),renderer=new T.WebGLRenderer({antialias:true});
renderer.setSize(1120,630);document.body.appendChild(renderer.domElement);
const {model,behavior}=createCabin({modern:true,backDoor:true}); scene.add(model);
scene.add(new T.HemisphereLight('#f4fbff','#f8e8da',1.96));
const sun=new T.DirectionalLight(0xffefdd,1.53);sun.position.set(3,4,2);scene.add(sun)
window.draw=(eye,look,seconds)=>{for(let i=0;i<seconds*30;i++)behavior.update(1/30);camera.position.set(...eye);camera.lookAt(...look);renderer.render(scene,camera)};
`,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text;
const b=await chromium.launch({channel:'chrome'});
try{
const p=await b.newPage({offline:true,viewport:{width:1120,height:630}});
await p.setContent('<body style="margin:0">');await p.addScriptTag({content:js});
for(const [name,eye,look,dt] of [['foot',[-1.43,.34,.79],[-1.81,.24,.54],0],['court',[-.18,1.99,1.93],[-2.34,.23,.54],.2],['warmup',[-.54,.707,-.543],[-2.56,.31,.34],1.2],['tunnel',[-1.146,.415,1.697],[-2.69,.325,1.28],4]]){
 await p.evaluate(([e,l,t])=>window.draw(e,l,t),[eye,look,dt]);await p.screenshot({path:'evidence/sports-'+name+'.jpg',quality:87});
}
}finally{await b.close()}
