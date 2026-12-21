import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const out='../../09_Verification/worldforge/tree-sand/';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({offline:true,viewport:{width:1280,height:800}});
const errors=[];
page.setDefaultTimeout(7000);
page.on('pageerror',e=>errors.push(e.message));
const shot=async id=>{await page.waitForTimeout(350);await page.screenshot({path:out+id+'.png'});};
try{
await page.goto(pathToFileURL(resolve('dist/index.html')).href);
await page.waitForFunction(()=>window.worldShell?.stats().calls);
await page.click('#start-game');
const samples=[];
for(const species of ['cat','bird','rabbit','squirrel']){
 await page.evaluate(s=>worldShell.motion.setAvatar(s),species);
 await page.click('#hud-menu');await page.click('#sand-trip');
 await page.waitForSelector('#sand-studio:visible');
 await page.mouse.move(320,340);await page.mouse.down();
 for(let i=0;i<48;i++)await page.mouse.move(320+i*13,340+98*Math.sin(i*.16));
 await page.mouse.up();await shot(species);
 const sample=await page.evaluate(()=>worldShell.activity().park.sand);
 console.log(species,sample);samples.push(sample);
 assert.ok(sample.low<.10&&Math.abs(sample.volumeChange)<.001);
 await page.locator('#sand-studio button',{hasText:'Ball'}).click();
 await page.mouse.move(330,520);await page.mouse.down();await page.mouse.move(790,520,{steps:9});await page.mouse.up();
 if(species==='cat')await shot('ball');
 for(const tool of ['Draw','Paw','Pile','Smooth']){
   await page.locator('#sand-studio button',{hasText:tool}).click();await page.mouse.click(590,245);
 }
 await page.locator('#sand-studio button',{hasText:'Clear'}).click();
 await page.keyboard.press('Escape');
 await page.keyboard.press('z');
 await page.waitForSelector('#sand-studio:visible');
 await page.locator('#sand-studio button',{hasText:'Done'}).click();
 assert.equal(await page.evaluate(()=>worldShell.motion.snapshot().avatar),species);
}
const presets={chute:[[3,4.4,-6.5],[1,2.44,-5]],tube:[[-8,4,-8],[-4.4,3.1,-8]],edge:[[1,.45,-8.5],[0,-.11,-6]],pool:[[-7,6,-15],[0,1,-7]],sand:[[-24,8,9],[-25,0,4]],tree:[[10,4,13],[9.18,3.5,8.52]]};
await page.evaluate(async views=>{let c=worldShell.config();for(let [name,[position,target]] of Object.entries(views))c.camera.presets[name]={position,target,fov:52};await worldShell.configure(c);worldShell.motion.setMode('director')},presets);
for(const id in presets){await page.evaluate(id=>worldShell.motion.view(id),id);await shot(id);}
assert.deepEqual(errors,[]);fs.writeFileSync(out+'checks.json',JSON.stringify({samples,errors}));console.log('PASS');
} catch(e){console.error(e,errors);await shot('error');process.exitCode=1;} finally {await browser.close();}
