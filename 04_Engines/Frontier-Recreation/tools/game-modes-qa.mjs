import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]??'../../09_Verification/worldforge/game-modes');
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),checks:[],errors:[]};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
page.setDefaultTimeout(12000);
page.on('pageerror',e=>receipt.errors.push(e.message));
page.on('console',e=>{if(e.type()==='error')receipt.errors.push(e.text());});
const open=()=>page.goto(pathToFileURL(html).href);
const shot=name=>page.screenshot({path:join(out,name+'.png')});
const motion=()=>page.evaluate(()=>worldShell.motion.snapshot());
const wait=ms=>page.waitForTimeout(ms);
function pass(label,detail){receipt.checks.push({label,detail});console.log('PASS',label);}
try{
  await open();
  await page.click('#start-game');
  await page.keyboard.press('Shift');
  assert.equal((await motion()).sprinting,true);
  assert.equal(await page.isVisible('#hud-sprint'),true);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>worldShell.motion.snapshot().player.gait==='sprint');
  await page.keyboard.press('Shift');
  await page.waitForFunction(()=>worldShell.motion.snapshot().player.gait==='walk');
  await page.keyboard.up('w');
  assert.equal((await motion()).sprinting,false);
  pass('Tap Shift on and off during continuous movement',true);

  await page.evaluate(async()=>{
    const s=worldShell.config();
    s.motion.spawn={position:[0,0,5.68],yawDegrees:0,pitchDegrees:-4};
    await worldShell.configure(s);
    worldShell.motion.setAvatar('cat');
  });
  await page.locator('#scene').focus();
  await page.keyboard.press('x');
  await page.waitForFunction(()=>worldShell.motion.snapshot().swipe>.16);
  await page.waitForFunction(()=>worldShell.selection()?.control?.open===true);
  await wait(420);
  await shot('paw-swipe-door');
  await page.keyboard.press('x');
  await page.waitForFunction(()=>worldShell.selection()?.control?.open===false);
  pass('Actual X key triggers animated paw swipe and opens then closes the villa door',true);

  await open();
  await page.click('#title-bird');
  await page.waitForFunction(()=>worldShell.motion.snapshot().bird?.state==='perched');
  assert.equal((await motion()).mode,'third');
  assert.equal((await motion()).catVisible,false);
  const start=(await motion()).bird.position;
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.motion.snapshot().bird?.peck>0);
  await page.keyboard.down('Space');
  await page.waitForFunction(y=>worldShell.motion.snapshot().bird.position[1]>y+2,start[1]);
  await page.keyboard.up('Space');
  await page.waitForFunction(()=>worldShell.motion.snapshot().bird.state==='gliding');
  await page.keyboard.down('w');
  await wait(520);
  await page.keyboard.up('w');
  const glide=(await motion()).bird.position;
  assert.ok(glide[2]<start[2]-1);
  await shot('bird-flight');
  await page.keyboard.down('Control');
  await page.waitForFunction(()=>worldShell.motion.snapshot().bird.state==='perched');
  await page.keyboard.up('Control');
  pass('Third-person bluebird pecks, takes off, translates, glides and lands',{start,glide,landed:(await motion()).bird.position});

  await open();
  await page.click('#title-versus');
  await page.locator('#versus-hud').waitFor({state:'visible'});
  await page.waitForFunction(()=>worldShell.activity().versus.state==='running');
  const begin=await page.evaluate(()=>worldShell.activity().versus);
  await page.waitForFunction(()=>worldShell.activity().versus.opponent>0,{},{timeout:28000});
  const scored=await page.evaluate(()=>worldShell.activity().versus);
  assert.ok(Math.hypot(...scored.rival.map((n,i)=>n-begin.rival[i]))>.2);
  await shot('critter-clash');
  await page.keyboard.press('m');
  const seconds=await page.evaluate(()=>worldShell.activity().versus.left);
  await wait(340);
  assert.equal(await page.evaluate(()=>worldShell.activity().versus.left),seconds);
  await page.click('#pause-resume');
  pass('Main menu launches live rival AI with actual catches and a pausable countdown timer',scored);
  // The render loop advances the real countdown. Observe its actual completion.
  await page.locator('#versus-result').waitFor({state:'visible',timeout:68000});
  assert.match(await page.locator('#versus-outcome').textContent(),/wins?|draw/i);
  await shot('critter-clash-result');
  await page.click('#versus-rematch');
  await page.waitForFunction(()=>worldShell.activity().versus.state==='countdown');
  assert.equal(await page.evaluate(()=>worldShell.activity().versus.opponent),0);
  pass('Full timed match ends with a result and rematch resets scores',true);
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
}catch(error){
  receipt.errors.push(error.message);
  receipt.state=await page.evaluate(()=>({motion:window.worldShell?.motion.snapshot(),activity:window.worldShell?.activity().versus})).catch(()=>null);
  throw error;
}finally{
  await writeFile(join(out,'browser.json'),JSON.stringify(receipt,null,2)+'\n');
  await browser.close();
}
