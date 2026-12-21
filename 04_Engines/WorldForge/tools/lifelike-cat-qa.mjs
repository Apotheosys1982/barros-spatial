import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]);
await mkdir(out,{recursive:true});
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),errors:[]};
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']});
try{
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
  page.setDefaultTimeout(10500);
  page.on('pageerror',error=>receipt.errors.push(error.message));
  page.on('console',m=>{if(m.type()==='error')receipt.errors.push(m.text());});
  await page.goto(pathToFileURL(html).href+'?quickplay=1&avatar=cat');
  await page.waitForFunction(()=>worldShell.motion.snapshot().catVisible);
  const snap=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const pause=ms=>page.waitForTimeout(ms);
  const shot=name=>page.screenshot({path:join(out,name+'.png')});
  const spawn=async(position,yawDegrees=0,pitchDegrees=-14)=>{
    await page.evaluate(async({position,yawDegrees,pitchDegrees})=>{
      const config=worldShell.config();
      config.motion.spawn={position,yawDegrees,pitchDegrees};
      await worldShell.configure(config);
    },{position,yawDegrees,pitchDegrees});
    await page.selectOption('#avatar','cat');
    await pause(440);
  };
  async function hint(label){
    await page.waitForFunction(label=>{
      const button=document.querySelector('#nearby-interaction');
      return !button.hidden&&button.textContent.toLowerCase().includes(label);
    },label);
  }

  await spawn([-15.34,0,1.71]);
  await hint('climb');
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.motion.snapshot().player.gait==='climb'&&
    worldShell.motion.snapshot().player.position[1]>1.35);
  await shot('climbing');
  await page.waitForFunction(()=>{const p=worldShell.motion.snapshot().player;
    return p.grounded&&p.position[1]>3.8;});
  receipt.climb=(await snap()).player;
  assert.equal(receipt.climb.jumps,0);
  console.log('PASS proximity climb with one press');

  await spawn([7.2,0,8],0,-17);
  await page.click('#cat-close');
  await pause(360);
  const zoomed=await snap();
  assert.equal(zoomed.closeUp,true);
  assert.ok(Math.hypot(...zoomed.camera.map((v,i)=>v-zoomed.player.position[i]))<2.0);
  // Orbit to a side view so the raised paw, head and tongue are visible.
  await page.mouse.move(700,450);
  await page.mouse.down();
  await page.mouse.move(100,450,{steps:12});
  await page.mouse.up();
  await page.waitForFunction(()=>worldShell.motion.snapshot().behavior.lick>.67);
  receipt.groom=await snap();
  assert.ok(receipt.groom.behavior.idleTime>=8&&receipt.groom.behavior.idleTime<9.5);
  await shot('grooming');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>worldShell.motion.snapshot().behavior.action==='idle');
  await page.keyboard.up('w');
  console.log('PASS close-up and visible grooming around 8 seconds, interrupted by movement');

  await spawn([-23.53,0,3.63],0,-22);
  await page.click('#cat-close');
  await page.mouse.move(700,450);
  await page.mouse.down();
  await page.mouse.move(160,450,{steps:10});
  await page.mouse.up();
  await hint('dig');
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.motion.snapshot().behavior.dig>.1&&worldShell.activity().park.sand.grains>5);
  const joints=()=>page.evaluate(()=>{
    const root=worldShell.motion.characterAttachment();
    const poses=[];
    root.traverse(o=>{
      if(o.name==='Toe 1'||o.name==='Sliding scapula'||o.name==='Paw')poses.push([o.name,...o.rotation.toArray().slice(0,3)]);
    });
    return poses;
  });
  const stroke=await joints();
  await pause(75);
  const nextStroke=await joints();
  assert.ok(stroke.filter(a=>a[0]==='Toe 1').length===4);
  assert.ok(stroke.some((a,i)=>a.slice(1).some((v,j)=>Math.abs(v-nextStroke[i][j+1])>.04)));
  await shot('digging');
  await page.waitForFunction(()=>worldShell.activity().park.sand.digs>=3);
  receipt.sand=await page.evaluate(()=>worldShell.activity().park.sand);
  assert.ok(receipt.sand.high>.15);
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
  console.log('PASS digging animation drives wrists and toes while sand moves');
}catch(error){
  receipt.errors.push(error.message);
  receipt.state=await pageState(browser).catch(()=>null);
  throw error;
}finally{
  await writeFile(join(out,'lifelike.json'),JSON.stringify(receipt,null,2));
  await browser.close();
}

async function pageState(browser){
  const page=browser.contexts()[0]?.pages()[0];
  return page?.evaluate(()=>window.worldShell?.motion.snapshot());
}
