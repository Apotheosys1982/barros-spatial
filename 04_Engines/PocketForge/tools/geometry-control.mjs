// Optional comparison inside BARROS. Never linked into the games.
import {build} from 'esbuild'
import {open,save} from './browser.mjs'
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {createCatRig} from '../Frontier-Performance/src/cat-rig.js'
const a=createCatRig('classic'),g=a.root,s=new T.Scene(),h=new T.HemisphereLight(0xfffaf1,0xc89d88,2),l=new T.DirectionalLight(0xffe8bb,2)
s.add(g,h,l);l.position.set(-3,4,2)
const box=new T.Box3().setFromObject(g),center=box.getCenter(new T.Vector3()),extent=box.getSize(new T.Vector3()).length()*.54
const c=new T.OrthographicCamera(-extent,extent,extent,-extent,.01,30),r=new T.WebGLRenderer({alpha:true,antialias:false}),paper=document.createElement('canvas')
paper.width=8*144;paper.height=432
let ctx=paper.getContext('2d');ctx.fillStyle='#122639';ctx.fillRect(0,0,paper.width,paper.height);ctx.imageSmoothingEnabled=false
for(let [j,n] of [32,48,64].entries()){
 r.setSize(n,n)
 for(let i=0;i<8;i++){let t=i*Math.PI/4;c.position.copy(center).add(new T.Vector3(Math.sin(t)*4,2,Math.cos(t)*4));c.lookAt(center);r.render(s,c);ctx.drawImage(r.domElement,i*144,j*144,144,144)}
}
window.control=paper.toDataURL();r.dispose()`},bundle:true,minify:true,write:false})
let {p,b}=await open()
try{await p.goto('about:blank');await p.addScriptTag({content:outputFiles[0].text});save('study/geometry.png',await p.evaluate(()=>window.control))}finally{await b.close()}
