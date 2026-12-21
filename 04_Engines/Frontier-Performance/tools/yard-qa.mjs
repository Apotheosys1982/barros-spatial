import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html'),out=resolve(process.argv[2]);
await mkdir(out,{recursive:true});
const receipt={date:new Date().toISOString(),htmlSHA256:createHash('sha256').update(await readFile(html)).digest('hex'),errors:[]};
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-software-rasterizer']});
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true});
  page.setDefaultTimeout(4500);
  page.on('pageerror',e=>{console.error(e);receipt.errors.push(e.message);});
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text());receipt.errors.push(m.text());}});
  await page.goto(pathToFileURL(html).href+'?quickplay=1');
  await page.waitForFunction(()=>window.worldShell?.stats().calls>0);
  const pause=ms=>page.waitForTimeout(ms);
  const shot=async(name)=>{
    await pause(200);
    const png=await page.evaluate(()=>worldShell.framebuffer().png);
    await writeFile(join(out,name+'.png'),Buffer.from(png.split(',')[1],'base64'));
    console.log(name);
  };
  const get=()=>page.evaluate(()=>worldShell.motion.snapshot());
  receipt.renderer=await page.evaluate(()=>worldShell.capability.gpu);
  const initial=await page.evaluate(()=>worldShell.activity());
  for(const key of ['villa','park','overview']){
    await page.selectOption('#view',key);
    await shot(key);
  }
  await page.selectOption('#avatar','cat');
  await pause(500);
  await shot('wildlife');
  receipt.population=await page.evaluate(()=>worldShell.activity());
  assert.ok(receipt.population.animals.some((a,i)=>Math.abs(a.position[0]-initial.animals[i].position[0])>.01));
  assert.equal(new Set(receipt.population.animals.map(a=>a.species)).size,3);
  await page.evaluate(async()=>{
    const config=worldShell.config();
    config.camera.presets.portrait={position:[.9,.61,6.04],target:[0,.35,7.36],fov:32};
    await worldShell.configure(config);
  });
  await page.selectOption('#avatar','cat');
  await page.click('#orbit');
  await page.selectOption('#view','portrait');
  await shot('silver');
  await page.selectOption('#avatar','classic');
  await shot('orange');
  assert.equal((await get()).coat,'classic');
  await page.selectOption('#avatar','cat');
  await page.click('#park');
  await pause(700);
  await shot('arrival');
  await page.screenshot({path:join(out,'controls.png')});
  receipt.arrival=await get();
  assert.ok(receipt.arrival.catVisible&&receipt.arrival.coat==='lynx');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>worldShell.motion.snapshot().player.position[1]>1.65);
  await page.keyboard.up('w');
  await pause(320);
  receipt.perch=(await get()).player;
  assert.ok(receipt.perch.position[1]>1.65);
  await shot('perch');
  receipt.sample=await page.evaluate(()=>worldShell.stats());
  await page.evaluate(async()=>{
    const config=worldShell.config();
    config.motion.spawn={position:[-1.55,0,7.9],yawDegrees:0,pitchDegrees:0};
    await worldShell.configure(config);
  });
  await page.selectOption('#avatar','cat');
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>worldShell.motion.snapshot().player.position[2]<6.8);
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>worldShell.activity().tags>0,undefined,{timeout:1300});
  await page.keyboard.up('w');
  await page.keyboard.up('Shift');
  receipt.tag=await page.evaluate(()=>worldShell.activity());
  await shot('pounce');
  console.log('Tagged',receipt.tag.lastTag);
  assert.deepEqual(receipt.errors,[]);
  console.log(receipt.renderer,receipt.sample);
  receipt.passed=true;
} catch(error){
  receipt.errors.push(error.message);
  throw error;
} finally{
  await writeFile(join(out,'yard-test.json'),JSON.stringify(receipt,null,2));
  await browser.close();
}
