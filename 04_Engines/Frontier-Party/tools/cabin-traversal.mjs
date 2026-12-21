import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const output=resolve(process.argv[2]??'../../09_Verification/worldforge/cabin-access');
const artifact=resolve('dist/index.html');
const result={status:'failed',offline:true,checks:[],errors:[],
  sha256:createHash('sha256').update(await readFile(artifact)).digest('hex')};
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']});
result.chrome=browser.version();

try {
  for(const avatar of ['human','cat']) for(const mode of ['first','third']){
    const testName=avatar+'-'+mode;
    const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce'});
    page.on('pageerror',error=>result.errors.push(error.message));
    await page.goto(pathToFileURL(artifact).href+'?quickplay=1');
    await page.waitForFunction(()=>window.worldShell?.motion);
    if(avatar==='cat') await page.selectOption('#avatar','cat');
    await page.click(mode==='first'?'#explore':'#third');
    const snapshot=()=>page.evaluate(()=>worldShell.motion.snapshot());
    const door=()=>page.evaluate(()=>worldShell.asset().components.find(item=>item.name==='Front door').position);
    const waitFor=(fn,criterion,ms=2900)=>page.waitForFunction(fn,criterion,{timeout:ms});
    const hint=page.locator('#nearby-interaction');
    async function lock(){
      await page.mouse.click(720,450);
      await waitFor(()=>document.pointerLockElement===document.querySelector('#scene'));
      await page.waitForTimeout(140);
    }
    async function walk(key,test,threshold){
      await page.keyboard.down(key);
      try{await waitFor(test,threshold);}
      finally{await page.keyboard.up(key);}
      await page.waitForTimeout(240);
    }
    async function phase(name){
      await waitFor(name=>worldShell.selection()?.control?.phase===name,name);
    }
    const zBelow=z=>worldShell.motion.snapshot().player.position[2]<z;
    const zAbove=z=>worldShell.motion.snapshot().player.position[2]>z;

    await page.waitForTimeout(420);
    assert.ok(Math.abs((await snapshot()).yaw)<.002,'ground view should start facing the door');
    await lock();
    await walk('w',zBelow,3.29);
    const outside=(await snapshot()).player.position;
    assert.ok(Math.abs(outside[0])<.045&&outside[2]>2.93,JSON.stringify(outside));
    assert.match(await hint.innerText(),/E · Open front door/);

    // Look well below the leaf. Activation must come from actor proximity, regardless of camera range/aim.
    await page.mouse.move(720,680,{steps:8});
    if(avatar==='human'&&mode==='third'){
      await page.keyboard.press('Escape');
      await waitFor(()=>document.pointerLockElement===null);
      await hint.click();
      await lock();
    } else await page.keyboard.press('e');
    await phase('open');
    assert.ok((await door())[2]<2.25,'Outside activation should swing inward');
    assert.match(await hint.innerText(),/Close front door/);
    await walk('w',zBelow,1.48);
    const inside=(await snapshot()).player.position;
    assert.ok(inside[2]>.70&&inside[2]<1.51&&Math.abs(inside[1]-.14)<.02,JSON.stringify(inside));
    await page.screenshot({path:join(output,testName+'-inside.png')});

    await page.keyboard.press('e');
    await phase('closed');
    await walk('s',zAbove,2.36);
    const blockedInside=(await snapshot()).player.position;
    assert.ok(blockedInside[2]<2.65,JSON.stringify(blockedInside));
    await page.keyboard.press('e');
    await phase('open');
    assert.ok((await door())[2]>3.35,'Inside activation should swing outward');
    await walk('s',zAbove,4.04);
    const backOutside=(await snapshot()).player.position;
    assert.ok(backOutside[2]>4.04,JSON.stringify(backOutside));
    result.checks.push({avatar,mode,outside,inside,blockedInside,backOutside});
    console.log('Pass:',testName, JSON.stringify(result.checks.at(-1)));
    await page.close();
  }
  assert.deepEqual(result.errors,[]);
  result.status='passed';
} catch(error){
  result.errors.push(error.stack??error.message);
  console.error(error);
  process.exitCode=1;
} finally {
  await browser.close();
  await writeFile(join(output,'execution.json'),JSON.stringify(result,null,2)+'\n');
}

