import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const output=resolve(process.argv[2]);
await mkdir(output,{recursive:true});
const browser=await chromium.launch({
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']
});
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),checks:[],errors:[]};
try {
  const page=await browser.newPage({offline:true,viewport:{width:1080,height:720}});
  page.on('pageerror',error=>receipt.errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')receipt.errors.push(message.text());});
  await page.goto(pathToFileURL(html).href+'?avatar=cat&quickplay=1');
  await page.waitForFunction(()=>window.worldShell?.motion.snapshot().catVisible);
  await page.evaluate(async()=>{
    const config=worldShell.config();
    config.motion.spawn={position:[7.25,0,7.4],yawDegrees:0,pitchDegrees:-9};
    await worldShell.configure(config);
  });
  await page.selectOption('#avatar','cat');
  await page.waitForTimeout(550);
  await page.mouse.move(680,365);
  await page.mouse.down();
  await page.mouse.move(25,365,{steps:18});
  await page.mouse.up();
  await page.evaluate(()=>{
    const trace=[];
    let last;
    function tick(){
      const b=worldShell.motion.snapshot().behavior;
      if(b.action!==last){trace.push({action:b.action,time:b.idleTime});last=b.action;}
      requestAnimationFrame(tick);
    }
    window.idleTrace=trace;
    requestAnimationFrame(tick);
  });
  await page.waitForFunction(()=>worldShell.motion.snapshot().behavior.idleTime>7.5,undefined,{timeout:41000});
  assert.equal(await page.evaluate(()=>worldShell.motion.snapshot().behavior.action),'idle');
  for(const [action,key,weight] of [['groom','lick',.5],['inspect','sniff',.5],['yarn','yarn',.8],['nap','nap',.9]]){
    await page.waitForFunction(({action,key,weight})=>{
      const b=worldShell.motion.snapshot().behavior;
      return b.action===action&&b[key]>weight;
    },{action,key,weight},{timeout:38000});
    const result=await page.evaluate(()=>{
      const {behavior,catVisible}=worldShell.motion.snapshot();
      const rig=worldShell.motion.characterAttachment();
      return {behavior,catVisible,yarnVisible:rig.getObjectByName('Ball of yarn')?.visible};
    });
    assert.ok(result.catVisible);
    if(action==='yarn') assert.equal(result.yarnVisible,true);
    if(action==='nap') assert.equal(result.yarnVisible,false);
    receipt.checks.push(result);
    console.log('PASS',action,result.behavior.idleTime);
    await page.screenshot({path:join(output,action+'.png')});
  }
  receipt.trace=await page.evaluate(()=>window.idleTrace);
  assert.ok(receipt.trace.find(e=>e.action==='groom').time>=8);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>worldShell.motion.snapshot().player.gait==='walk'&&
    worldShell.motion.snapshot().behavior.action==='idle');
  await page.keyboard.up('w');
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
} catch(error){
  receipt.errors.push(error.message);
  throw error;
} finally {
  await writeFile(join(output,'real-idle.json'),JSON.stringify(receipt,null,2));
  await browser.close();
}
