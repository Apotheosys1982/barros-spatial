import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]??'../../09_Verification/worldforge/cat-v3');
await mkdir(out,{recursive:true});
const receipt={at:new Date().toISOString(),html,offline:true,passed:false,errors:[],
  sha256:createHash('sha256').update(await readFile(html)).digest('hex')};
const names=['load','reach','catchWeight','settle','groom','lick','wipe','inspect'];
let browser,page;
try {
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--disable-software-rasterizer']});
  receipt.chrome=browser.version();
  page=await browser.newPage({viewport:{width:1280,height:800},offline:true});
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>receipt.errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') receipt.errors.push(m.text());});
  const url=pathToFileURL(html);
  url.searchParams.set('avatar','cat');
  await page.goto(url.href+(url.search?'&':'?')+'quickplay=1');
  await page.waitForFunction(()=>window.worldShell?.stats().calls>0);
  receipt.gpu=await page.evaluate(()=>worldShell.capability.gpu);
  const snapshot=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const shot=name=>page.screenshot({path:join(out,name+'.png')});
  function silver(s){
    assert.equal(s.avatar,'cat');
    assert.equal(s.mode,'third');
    assert.equal(s.coat,'lynx');
    assert.ok(s.catVisible);
    assert.ok(s.behavior?.action,'Expected a cat action');
  }
  receipt.initial=await snapshot();
  silver(receipt.initial);
  const setup=async(position,yawDegrees,idleSeconds)=>{
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.pointerLockElement);
    await page.evaluate(async({position,yawDegrees,idleSeconds})=>{
      const config=worldShell.config();
      config.motion.spawn={position,yawDegrees,pitchDegrees:-9};
      if(idleSeconds) config.motion.cat={...config.motion.cat,idleSeconds};
      await worldShell.configure(config);
    },{position,yawDegrees,idleSeconds});
    await page.selectOption('#avatar','cat');
    await page.mouse.click(640,400);
    await page.waitForFunction(()=>worldShell.motion.snapshot().captured);
    await page.waitForTimeout(500);
    const start=await snapshot();
    silver(start);
    return start;
  };

  // Keep transient impulses in the renderer process. A Node-side poll can miss
  // a short load, strike or tongue movement while capturing the previous frame.
  async function sample(phase){
    await page.evaluate(({phase,names})=>{
      const start=performance.now();
      const t=window.catTrace={phase,frames:0,visibleFrames:0,actions:[],peaks:{},peakMs:{},errors:[]};
      for(const name of names) t.peaks[name]=0;
      function frame(now){
        t.raf=requestAnimationFrame(frame);
        t.frames++;
        const s=worldShell.motion.snapshot(),b=s.behavior,w=b?.weights??b;
        if(!s.catVisible||s.mode!=='third'||s.coat!=='lynx'||s.avatar!=='cat') return;
        if(phase==='idle'&&(!s.player.grounded||s.player.gait!=='idle'))return;
        const ms=Math.round(now-start);
        t.visibleFrames++;
        if(!b?.action){if(!t.errors.length)t.errors.push('missing action');return;}
        if(t.actions.at(-1)?.action!==b.action)t.actions.push({ms,action:b.action});
        for(const name of names){
          if(!Number.isFinite(w[name])){
            if(!t.errors.includes(name)) t.errors.push(name);
          }else if(w[name]>t.peaks[name]){
            t.peaks[name]=w[name];
            t.peakMs[name]=ms;
          }
        }
        if(phase==='pounce'){
          if(s.pounce&&!s.player.grounded&&!t.launch)t.launch=s.pounce;
          const a=worldShell.activity();
          if(!t.contact&&a.score.last?.pounce&&a.confetti>0)
            t.contact={ms,confetti:a.confetti,score:a.score,animal:a.animals.find(x=>x.id===t.launch?.id)};
        }
      }
      t.raf=requestAnimationFrame(frame);
    },{phase,names});
  }
  async function finish(){
    const trace=await page.evaluate(()=>{
      cancelAnimationFrame(window.catTrace.raf);
      return window.catTrace;
    });
    receipt[trace.phase]=trace;
    assert.deepEqual(trace.errors,[],'Missing or non-numeric animation weights');
    assert.ok(trace.visibleFrames>2);
    assert.ok(trace.actions.length>0);
    return trace;
  }
  receipt.aim=await setup([5.85,0,6],90);
  assert.equal(receipt.aim.targetAnimal?.species,'squirrel');
  assert.ok(receipt.aim.player.grounded);
  assert.ok(Math.hypot(...receipt.aim.player.velocity)<.01);
  await sample('pounce');
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>window.catTrace.contact);
  await shot('catch');
  await page.waitForFunction(()=>window.catTrace.peaks.settle>.02&&worldShell.motion.snapshot().player.grounded);
  await page.waitForTimeout(450);
  const leap=await finish();
  assert.equal(leap.launch?.id,receipt.aim.targetAnimal.id);
  for(const action of ['prepare','pounce','tackle','recover'])
    assert.ok(leap.actions.some(a=>a.action===action),'Missing on-screen action: '+action);
  assert.equal(leap.contact.animal?.state,'respawning');
  assert.equal(leap.contact.score.last.species,'squirrel');
  assert.ok(leap.contact.score.last.points>=200);
  for(const key of ['load','reach','catchWeight','settle'])assert.ok(leap.peaks[key]>.02,key);
  console.log('PASS animated lock and catch',leap.peaks);

  receipt.idleStart=await setup([7.25,0,7.4],0,1);
  receipt.idleSeconds=await page.evaluate(()=>worldShell.config().motion.cat.idleSeconds);
  assert.equal(receipt.idleSeconds,1);
  await sample('idle');
  for(const name of ['groom','lick','wipe']){
    await page.waitForFunction(key=>window.catTrace.peaks[key]>.05,name,{timeout:25000});
  }
  await shot('groom');
  await page.waitForFunction(()=>{
    const b=worldShell.motion.snapshot().behavior;
    return (b.weights??b).groom>.15;
  },null,{timeout:25000});
  receipt.beforeInterrupt=await snapshot();
  const idle=await finish();
  assert.equal(receipt.beforeInterrupt.behavior.action,'groom');
  assert.ok(idle.actions.some(a=>a.action==='groom'));
  console.log('PASS visible idle grooming',idle.peaks);
  const start=await page.evaluate(()=>performance.now());
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(()=>{
      const s=worldShell.motion.snapshot(),w=s.behavior.weights??s.behavior;
      return s.player.gait==='walk'&&Math.max(w.groom,w.lick,w.wipe)<.1;
    },null,{timeout:1000});
    receipt.interruptMs=await page.evaluate(t=>performance.now()-t,start);
    receipt.walk=await snapshot();
    silver(receipt.walk);
    assert.notEqual(receipt.walk.behavior.action,'groom');
    assert.ok(receipt.interruptMs<600,'Grooming did not release promptly');
  } finally { await page.keyboard.up('w'); }
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
  console.log('PASS walking interrupts grooming',receipt.interruptMs,'ms');
} catch(error) {
  receipt.errors.push(error.stack??error.message);
  if(page)receipt.lastTrace=await page.evaluate(()=>window.catTrace).catch(()=>null);
  throw error;
} finally {
  await writeFile(join(out,'cat-v3.json'),JSON.stringify(receipt,null,2)+'\n');
  await browser?.close();
}
