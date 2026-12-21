import {chromium} from 'playwright-core';
import {mkdir,readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const html=resolve('dist/index.html'),out=resolve('../../09_Verification/worldforge/FG-FIDELITY-004/tour');
const dir=await mkdtemp(tmpdir()+'/roof-');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:960,height:600},offline:true});
 page.on('pageerror',console.error);
 await page.goto(pathToFileURL(html).href+'?quickplay=1');
 await page.waitForFunction(()=>window.worldShell?.stats().calls>0);
 await page.evaluate(async()=>{
 const m=worldShell.motion;
 if(!m.visitRoof){const c=worldShell.config();c.motion.spawn={position:[-3.6,6.05,1.27],yawDegrees:0,pitchDegrees:-8};await worldShell.configure(c)}
 m.setAvatar('human');m.setMode('first');m.visitRoof?.()
 });
 await page.waitForTimeout(700);
 await page.mouse.click(472,300);
 await page.waitForTimeout(150);
 await page.evaluate(()=>{
 if(!document.pointerLockElement)throw Error('no lock');
 const original=requestAnimationFrame, q=[];
 let t=performance.now();
 window.requestAnimationFrame=f=>q.push(f);
 window.stepCamera=(yaw,pitch,save)=>{
 const a=worldShell.motion.snapshot();
 document.dispatchEvent(new PointerEvent('pointermove',{movementX:Math.round((a.yaw-yaw)/.0025),movementY:Math.round((a.pitch-pitch)/.0025)}));
 t+=50;q.splice(0).forEach(f=>f(t));
 const s=worldShell.motion.snapshot(),c=document.pointerLockElement;
 return {player:s.player.position,yaw:s.yaw,pitch:s.pitch,image:c.toDataURL(save?'image/png':'image/jpeg',.91).split(',')[1]}
 }
 });
 await page.waitForTimeout(200);
 let i=0,yaw=0,pitch=-.18;
 const trace=[];
 async function segment(n,y,p,key='',label=''){
 if(key)await page.keyboard.down(key);
 for(let j=1;j<=n;j++){
 const u=(1-Math.cos(j*Math.PI/n))/2,save=j===n?label:"";
 const {image,...s}=await page.evaluate(a=>stepCamera(...a),[yaw+(y-yaw)*u,pitch+(p-pitch)*u,save]);trace.push(s);
 const img=Buffer.from(image,'base64');
 if(save){await writeFile(out+'/'+save+'.png',img);console.log(save,s)}
 await writeFile(dir+'/'+(i++)+'.jpg',save?execFileSync('ffmpeg',['-loglevel','error','-i','-','-f','image2pipe','-vcodec','mjpeg','-q:v','2','-'],{input:img}):img)
 }
 if(key)await page.keyboard.up(key);yaw=y;pitch=p
 }
 await segment(14,0,-.22,'','entry');
 await segment(52,2.78,-.27,'','lounge');
 await segment(10,2.78,-.27,'w');
 await segment(28,4.13,-.35,'','seating');
 await segment(32,6.28,-.32);
 await segment(6,6.28,-.32,'w');
 await segment(26,7.85,-.22);
 await segment(21,7.85,-.22,'s');
 await segment(42,9.94,-.38,'','dining');
 await segment(34,12.13,-.34,'','garden');
 await writeFile(out+'/trace.json',JSON.stringify({sha256:createHash('sha256').update(await readFile(html)).digest('hex'),method:'50ms fixed RAF; keyboard and pointer movement through game input handlers',trace}));
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','20','-i',dir+'/%d.jpg','-pix_fmt','yuv420p',out+'/garden.mp4'])
}finally{await browser.close();await rm(dir,{recursive:true,force:true})}
