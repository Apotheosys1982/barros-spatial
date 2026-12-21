import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]);
await mkdir(out,{recursive:true});
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),checks:[],errors:[]};
const chrome=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']});
try{
 const p=await chrome.newPage({offline:true,viewport:{width:1440,height:900}});
 p.setDefaultTimeout(6200);
 p.on('pageerror',e=>receipt.errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')receipt.errors.push(m.text());});
 await p.goto(pathToFileURL(html).href+'?quickplay=1&view=park');
 await p.waitForFunction(()=>window.worldShell?.stats().calls>0);
 await p.screenshot({path:join(out,'course.png')});
 const pause=ms=>p.waitForTimeout(ms);
 const get=()=>p.evaluate(()=>worldShell.motion.snapshot());
 const activity=()=>p.evaluate(()=>worldShell.activity().park);
 const hold=async(keys,test,arg)=>{
   for(const key of keys)await p.keyboard.down(key);
   try{await p.waitForFunction(test,arg);}
   catch(error){receipt.last=(await get()).player;throw error;}
   finally{for(const key of keys.reverse())await p.keyboard.up(key);}
   await pause(185);
 };
 const spawn=async(position,pitch=-4)=>{
   await p.evaluate(async({position,pitch})=>{
     const config=worldShell.config();
     config.motion.spawn={position,yawDegrees:0,pitchDegrees:pitch};
     await worldShell.configure(config);
   },{position,pitch});
   await p.selectOption('#avatar','cat');
   await p.click('#explore');
   await pause(470);
 };
 const hint=async label=>{
   try {await p.waitForFunction(label=>{const el=document.getElementById('nearby-interaction');
     return !el.hidden&&el.textContent.toLowerCase().includes(label);},label);}
   catch(error){receipt.hintFailure={label,player:(await get()).player,hint:await p.locator('#nearby-interaction').textContent()};throw error;}
 };
 await spawn([-12.24,0,5.55]);
 await hint('pinwheel');
 await p.keyboard.press('e');
 assert.ok((await activity()).marks.includes('spin'));
 await spawn([-16.15,0,4.85]);
 await hint('mushroom');
 await p.keyboard.press('e');
 await p.waitForFunction(()=>worldShell.motion.snapshot().player.position[1]>1.4);
 assert.ok((await activity()).marks.includes('bounce'));
 receipt.checks.push('Pinwheel and bounce mushroom operate individually with E');
 await spawn([-15.34,0,2.98]);
 await hold(['w'],()=>worldShell.motion.snapshot().player.position[2]<1.77);
 await hint('climb');
 await p.keyboard.press('e');
 await p.waitForFunction(()=>{const s=worldShell.motion.snapshot().player;
   return s.grounded&&s.position[1]>3.8&&s.position[2]<1.45;});
 assert.ok((await activity()).marks.includes('summit'));
 await hold(['w'],()=>{const el=document.getElementById('nearby-interaction');return !el.hidden&&el.textContent.includes('summit bell');});
 await hint('bell');
 await p.keyboard.press('e');
 assert.ok((await activity()).marks.includes('bell'));
 receipt.summit=(await get()).player.position;
 if((await get()).player.position[2]>.62)await hold(['w'],()=>worldShell.motion.snapshot().player.position[2]<.62);
 if((await get()).player.position[2]<.2)await hold(['s'],()=>worldShell.motion.snapshot().player.position[2]>.20);
 await hold(['a'],()=>worldShell.motion.snapshot().player.position[0]<-15.93);
 await hint('slide');
 await p.keyboard.press('e');
 await p.waitForFunction(()=>worldShell.motion.snapshot().stunt?.id==='park-slide');
 await p.waitForFunction(()=>worldShell.motion.snapshot().stunt?.progress>.44);
 await p.screenshot({path:join(out,'slide.png')});
 await p.waitForFunction(()=>worldShell.motion.snapshot().lastStunt?.id==='park-slide');
 const landing=await get();
 assert.ok(landing.lastStunt.landed&&landing.player.grounded&&landing.player.position[0]<-21);
 assert.ok((await activity()).marks.includes('park-slide'));
 assert.ok(landing.player.position[1]>.09,'Landed on sand bed');
 await hold(['w'],()=>worldShell.activity().park.sand.prints>1);
 await hint('sand');
 await p.keyboard.press('e');
 await p.waitForFunction(()=>worldShell.activity().park.sand.grains>10);
 await p.click('#third');
 await pause(460);
 await p.screenshot({path:join(out,'dig.png')});
 await p.waitForFunction(()=>worldShell.activity().park.sand.digs>=3);
 receipt.dig=(await activity()).sand;
 assert.ok(receipt.dig.low<.117&&receipt.dig.high>.15&&Math.abs(receipt.dig.volumeChange)<.0003);
 await spawn([-25.28,0,4.13],-35);
 for(let i=0;i<6;i++){
   await hint('sandcastle');await p.keyboard.press('e');await pause(180);
 }
 receipt.castle=(await activity()).sand;
 assert.ok(receipt.castle.builds===6&&receipt.castle.high>.26&&Math.abs(receipt.castle.volumeChange)<.0003);
 await pause(550);
 await p.screenshot({path:join(out,'sandcastle.png')});
 receipt.landing=landing.player.position;
 receipt.checks.push('E climbs the wall, rings the summit bell and rides the slide into the sand, which preserves paw prints, piles and a packed castle');
 assert.deepEqual(receipt.errors,[]);
 receipt.passed=true;
 console.log('PASS',receipt.checks,receipt.summit,receipt.landing);
}catch(e){receipt.errors.push(e.message); throw e;}
finally{
 await writeFile(join(out,'tower.json'),JSON.stringify(receipt,null,2));
 await chrome.close();
}
