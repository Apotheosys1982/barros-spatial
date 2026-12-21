import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
const results=[];
try{
for(const file of ['../../10_Releases/frontier-before-GAME-AUDIO-001.html','dist/index.html']){
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}});
 await p.goto(pathToFileURL(resolve(file)).href);await p.click('#start-game');await p.waitForTimeout(1600);
 await p.keyboard.down('a');
 const metrics=await p.evaluate(async()=>{
  const dt=[];let last=performance.now(),start=last;
  await new Promise(done=>requestAnimationFrame(function sample(t){
   if(t>last)dt.push(t-last);last=t;
   if(t-start>10000)done();else requestAnimationFrame(sample)
  }));
  dt.sort((a,b)=>a-b);
  return {fps:dt.length*1000/(last-start),p95:dt[Math.floor(.95*dt.length)],frames:dt.length,stats:worldShell.stats(),audio:worldShell.motion.snapshot().audio}
 });
 await p.keyboard.up('a');results.push({file,metrics});
 if(file==='dist/index.html'){
  await p.keyboard.press('m');await p.click('[data-pause-tab="sound"]');
  await p.locator('#mix-Music').fill('0.27');
  await p.reload();await p.waitForFunction(()=>window.worldShell);
  results.push({afterReload:await p.evaluate(()=>worldShell.motion.snapshot().audio.mix)})
 }
 await p.close();
}
}finally{await browser.close();writeFileSync('../../09_Verification/worldforge/game-audio/perf.json',JSON.stringify(results,null,2))}
