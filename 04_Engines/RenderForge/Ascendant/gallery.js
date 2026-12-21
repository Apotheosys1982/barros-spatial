import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {prepareInk,finishInk,recipes,inkTiles} from './surface.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
async function main(){
 await prepareInk()
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(340,340);r.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),env=new RoomEnvironment(),light=new T.DirectionalLight(0xfff4dc,2.3)
 light.position.set(-3,5,3);scene.add(light)
 scene.environment=new T.PMREMGenerator(r).fromScene(env,.03).texture;scene.environmentIntensity=.62
 scene.background=new T.Color(0x161e26)
 const cam=new T.PerspectiveCamera(35,1,.1,10);cam.position.z=3.6
 const ball=new T.Mesh(new T.SphereGeometry(1,144,90));scene.add(ball)
 const surface=document.createElement('canvas');surface.width=1900;surface.height=1536
 const ctx=surface.getContext('2d')
 const c=document.createElement('canvas'),u=c.getContext('2d')
 const ids=Object.keys(recipes)
 window.recipes=recipes
 window.sheet=(j)=>{
 ctx.fillStyle='#10161b';ctx.fillRect(0,0,1900,1536);ctx.font='21px monospace';ctx.fillStyle='#dab080'
 ;['BRDF','sRGB','Tangent N','Occlusion','Roughness','Metal','Relief'].forEach((e,i)=>ctx.fillText(e,26+260*i,52))
 for(let i=0;i<4;i++){
 let id=ids[j*4+i],m=finishInk(id),[color,n,p]=inkTiles[id],w=n.image.width,y=85+357*i
 ball.material=m;r.render(scene,cam)
 ctx.drawImage(r.domElement,20,y,250,250)
 ctx.drawImage(color.image,280,y,250,250)
 c.width=c.height=w
 let a=u.createImageData(w,w)
 a.data.set(n.image.data);u.putImageData(a,0,0);ctx.drawImage(c,540,y,250,250)
 for(let b=0;b<4;b++){
 let lo=255,hi=0
 for(let k=0;k<a.data.length;k+=4){
 let v=p.image.data[k+b];lo=Math.min(v,lo);hi=Math.max(v,hi)
 a.data[k]=a.data[k+1]=a.data[k+2]=v;a.data[k+3]=255
 }
 u.putImageData(a,0,0);ctx.drawImage(c,800+b*260,y,250,250)
 ctx.fillText(lo+' – '+hi,800+b*260,y+280)
 }
 ctx.fillText(id.toUpperCase()+'    /    '+w+' px     /     '+recipes[id][0]+' m per tile',22,y+280)
 }
 return surface.toDataURL('image/jpeg',.97).split(',')[1]
 }
}
main()`},bundle:true,write:false,loader:{'.png':'dataurl'}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({offline:true})
 page.on('pageerror',error=>console.error(error.message))
 await page.addScriptTag({content:outputFiles[0].text})
 await page.waitForFunction(()=>!!window.sheet)
 fs.writeFileSync('surface/maps/recipes.json',JSON.stringify(await page.evaluate(()=>window.recipes),null,2))
 let i=0
 for(const name of ['metal','mineral','cabin','ornament']){
 const data=await page.evaluate(i=>window.sheet(i),i++)
 fs.writeFileSync('surface/maps/'+name+'.jpg',Buffer.from(data,'base64'))
 }
}finally{await browser.close()}
