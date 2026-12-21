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
const browser=await chromium.launch({
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']
});
try {
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
  page.setDefaultTimeout(10000);
  page.on('pageerror',error=>receipt.errors.push(error.message));
  page.on('console',m=>{if(m.type()==='error')receipt.errors.push(m.text());});
  await page.goto(pathToFileURL(html).href);
  const checkMenu=async()=>{
    await page.locator('#start-game:not([disabled])').waitFor();
    assert.ok(await page.locator('#title-screen').isVisible());
    assert.equal(await page.locator('.bottom').evaluate(node=>node.inert),true);
  };
  await checkMenu();
  const camera=()=>page.evaluate(()=>worldShell.stats().camera);
  const snap=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const before=await camera();
  await page.waitForTimeout(780);
  const after=await camera();
  assert.ok(Math.hypot(...after.map((x,i)=>x-before[i]))>.05);
  await page.screenshot({path:join(out,'title.png')});
  const activeWater=()=>page.evaluate(()=>{
    const {backyardPool:pool,integration}=worldShell.config();
    const surface=integration.position[1]+.075-.185;
    const titleCats=worldShell.motion.characterAttachment().parent.getObjectByName('Title cats');
    const actors=worldShell.motion.snapshot().titleAnimals.map(actor=>{
      const [x,y,z]=actor.position;
      const model=titleCats.getObjectByName(actor.coat);
      const head=model.getObjectByName('Head');
      const paw=model.getObjectByName(actor.coat==='classic'?'Paw joint':'Paw');
      const hip=paw.parent.parent;
      const inside=Math.abs(x-pool.center[0])<pool.size[0]/2&&Math.abs(z-pool.center[1])<pool.size[1]/2;
      return {coat:actor.coat,y,inside,swimming:actor.swimming,
        headY:head.getWorldPosition(head.position.clone()).y,paddle:hip.rotation.x};
    });
    return {surface,actors,pool:worldShell.pool()};
  });
  const swimmers=new Map();
  const deadline=Date.now()+22000;
  while(Date.now()<deadline){
    const {surface,actors,pool}=await activeWater();
    for(const cat of actors){
      assert.equal(cat.swimming,cat.inside,cat.coat+' uses the swim gait in the basin');
      if(!cat.inside){
        const record=swimmers.get(cat.coat);
        if(record)record.exited=true;
        continue;
      }
      assert.ok(cat.headY>surface+.09,JSON.stringify(cat));
      assert.ok(cat.y>surface-.32,JSON.stringify(cat));
      let record=swimmers.get(cat.coat);
      if(!record){
        record={samples:0,minHeadClearance:Infinity,minPaddle:Infinity,maxPaddle:-Infinity,wake:false,exited:false};
        swimmers.set(cat.coat,record);
        await page.screenshot({path:join(out,'title-swim-'+cat.coat+'.png')});
      }
      record.samples++;
      record.minHeadClearance=Math.min(record.minHeadClearance,cat.headY-surface);
      record.minPaddle=Math.min(record.minPaddle,cat.paddle);
      record.maxPaddle=Math.max(record.maxPaddle,cat.paddle);
      record.wake||=pool.swimmers.includes('title/'+cat.coat);
    }
    if(swimmers.size===2&&[...swimmers.values()].every(cat=>cat.exited))break;
    await page.waitForTimeout(80);
  }
  receipt.titleSwimming=Object.fromEntries(swimmers);
  assert.equal(swimmers.size,2,'both intro cats crossed the pool');
  for(const [coat,result] of swimmers){
    assert.ok(result.samples>=5&&result.maxPaddle-result.minPaddle>.10&&result.wake&&result.exited,
      JSON.stringify({coat,...result}));
  }
  assert.ok(await page.locator('#title-screen').isVisible());
  await page.click('#start-game');
  assert.equal(await page.locator('#title-screen').isVisible(),false);
  assert.equal((await snap()).titleAnimals.length,0);
  assert.equal((await snap()).coat,'lynx');
  assert.equal((await snap()).mode,'third');
  const spawn=(await snap()).player.position;
  await page.keyboard.down('w');
  await page.waitForFunction(z=>worldShell.motion.snapshot().player.position[2]<z-.4,spawn[2]);
  await page.keyboard.up('w');
  await page.keyboard.press('m');
  assert.ok(await page.locator('#pause-resume').isVisible());
  const paused=(await snap()).player.position;
  await page.waitForTimeout(260);
  assert.deepEqual((await snap()).player.position,paused);
  await page.click('#pause-resume');
  const resumed=(await snap()).player.position;
  assert.ok(Math.hypot(...paused.map((v,i)=>v-resumed[i]))<.2);
  await page.reload();
  await checkMenu();
  await page.click('[data-coat=classic]');
  assert.equal(await page.locator('[data-coat=classic]').getAttribute('aria-pressed'),'true');
  await page.click('#start-game');
  assert.equal((await snap()).coat,'classic');
  await page.reload();
  await checkMenu();
  await page.click('#title-tour');
  assert.equal((await snap()).avatar,'human');
  assert.equal((await snap()).mode,'director');
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  await checkMenu();
  await page.screenshot({path:join(out,'title-mobile.png')});
  const bounds=await page.locator('#start-game').boundingBox();
  assert.ok(bounds.x>=0&&bounds.x+bounds.width<=390&&bounds.y+bounds.height<=844);
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
  receipt.checks=['live rendering at title','both title cats paddle above the waterline, make wakes and exit',
    'keyboard input in live game','menu and resume','title returns on refresh','both cats','Director tour','mobile layout'];
  console.log('PASS',receipt.checks.join(', '));
} catch(error) {
  receipt.errors.push(error.message);
  throw error;
} finally {
  await writeFile(join(out,'title.json'),JSON.stringify(receipt,null,2));
  await browser.close();
}
