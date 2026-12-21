import {chromium} from 'playwright-core';
import {build} from 'esbuild';
const js=await build({stdin:{contents:`
import * as T from 'three';
import {createBounce} from './src/bounce.js';
import {createParty} from './src/party.js';
import {createCatRig} from './src/cat-rig.js';
import {createPlayableCritter} from './src/wildlife.js';
const camera=new T.PerspectiveCamera(45,1.65,.06,100),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene();
scene.background=new T.Color('#cadddf');
r.setSize(990,600);r.outputColorSpace=T.SRGBColorSpace;
r.toneMapping=T.ACESFilmicToneMapping;
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
const sun=new T.DirectionalLight('#ffefcb',2.92);sun.position.set(11,6,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.014;
sun.target.position.set(8,.33,1);scene.add(sun,sun.target,new T.HemisphereLight('#cee9ff','#bfa683',1.7));
const field=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:'#88a563'}));field.rotation.x=-Math.PI/2;field.receiveShadow=true;scene.add(field);
document.body.append(r.domElement);
const terrain={heightAt:()=>0};
const b=createBounce({scene,terrain,random:()=>.4});
camera.position.set(3.72,3.52,6.73);camera.lookAt(8,.64,1.45);r.render(scene,camera);
window.sim=()=>{
  const cat=createCatRig('classic');scene.add(cat.root);
  b.join('orange','cat',b.entry);
  let time=0;while(time<3){time+=1/100;b.step(.01);if(b.get('orange').phase==='compress'&&b.get('orange').height<-.14)break;}
  cat.pose({yaw:-.4,gait:'idle',position:b.get('orange').position,velocity:[0,0,0],behavior:{}},.01);
  cat.root.position.fromArray(b.get('orange').position);
  camera.position.set(6.1,1.65,4.1);camera.lookAt(7.27,.71,2.25);r.render(scene,camera);
};
window.toss=()=>{
  const bird=createPlayableCritter();scene.add(bird.root);bird.root.position.set(8,3.6,6);bird.root.rotation.y=Math.PI;
  const perch=new T.Mesh(new T.BoxGeometry(1.4,.2,1.6),new T.MeshStandardMaterial({color:'#bc743e'}));
  perch.position.set(8,3.5,6.4);scene.add(perch);
  const p=createParty({scene,terrain,camera,random:()=>.4});
  p.start([8,3.6,6],'perched');
  const guests=[{id:'orange',position:b.get('orange').position}];
  for(let i=0;i<40;i++)p.step(.025,guests);
  r.render(scene,camera);
};
`,resolveDir:process.cwd()},bundle:true,write:false});
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:990,height:600},offline:true});
 page.on('pageerror',e=>console.error(e.message));page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())});
 await page.setContent('<body style="margin:0"><main id=world></main></body>');
 await page.addScriptTag({content:js.outputFiles[0].text});
 await page.screenshot({path:'evidence/bounce-deck.jpg'});
 await page.evaluate(()=>window.sim());
 await page.screenshot({path:'evidence/bounce-landing.jpg'});
 await page.evaluate(()=>window.toss());
 await page.screenshot({path:'evidence/party-toy.jpg'});
}finally{await browser.close()}
