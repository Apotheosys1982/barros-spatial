import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import {spiral} from '../src/spiral-stair.js';

const out=resolve(process.argv[2]??'../../09_Verification/worldforge/cabin-and-stunts');
const url=pathToFileURL(resolve(process.env.WORLDSHELL_HTML??'dist/index.html'));
url.searchParams.set('view','twilight');
url.searchParams.set('light','blue-hour');
const receipt={status:'failed', checks:[],errors:[],external:[],offline:true,
  sha256:createHash('sha256').update(await readFile(url)).digest('hex')};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']});
try {
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'no-preference'});
  page.on('pageerror',e=>receipt.errors.push(e.message));
  page.on('console',message=>{if(message.type()==='error') receipt.errors.push(message.text());});
  await page.route(/^https?:\/\//,async route=>{receipt.external.push(route.request().url());await route.abort();});
  await page.goto(url.href+(url.search?'&':'?')+'quickplay=1');
  const snapshot=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const wait=(fn,arg,timeout=5000)=>page.waitForFunction(fn,arg,{timeout});
  const pause=ms=>page.waitForTimeout(ms);
  async function until(test,arg,label,timeout){
    try{await wait(test,arg,timeout);}
    catch(error){console.error(label,await snapshot(),await page.locator('#nearby-interaction').innerText());throw error;}
  }
  const press=key=>page.keyboard.press(key);
  const hint=page.locator('#nearby-interaction');
  const screenshot=name=>page.screenshot({path:join(out,name+'.png')});
  function pass(name,value){receipt.checks.push({name,value});console.log('PASS',name,JSON.stringify(value));}
  async function spawn(position,yaw,avatar,mode='third') {
    await press('Escape');
    await wait(()=>document.pointerLockElement===null);
    await page.evaluate(async({position,yaw})=>{
      const config=worldShell.config();
      config.lighting.initial='blue-hour';
      config.motion.spawn={position,yawDegrees:yaw,pitchDegrees:0};
      await worldShell.configure(config);
    },{position,yaw});
    if(avatar==='cat') await page.selectOption('#avatar','cat');
    await page.click(mode==='first'?'#explore':'#third');
    await pause(540);
    await page.mouse.click(720,450);
    await wait(()=>document.pointerLockElement===document.querySelector('#scene'));
    await pause(170);
  }
  async function hold(keys,fn){
    for(const key of keys) await page.keyboard.down(key);
    try{await fn();} finally{for(const key of [...keys].reverse()) await page.keyboard.up(key);}
    await pause(220);
  }
  async function startRecording(){
    await page.evaluate(()=>{
      const stream=document.querySelector('#scene').captureStream(30);
      const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:6_000_000});
      const chunks=[];
      recorder.ondataavailable=e=>{if(e.data.size) chunks.push(e.data);};
      recorder.start(150);
      window.stuntRecording={stream,recorder,chunks};
    });
  }
  async function saveRecording(name){
    const encoded=await page.evaluate(()=>new Promise(resolve=>{
      const {stream,recorder,chunks}=window.stuntRecording;
      recorder.onstop=()=>{
        stream.getTracks().forEach(t=>t.stop());
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));
      };
      recorder.stop();
    }));
    await writeFile(join(out,name+'.webm'),Buffer.from(encoded,'base64'));
  }
  async function verifyFraming() {
    const [x,y]=await page.evaluate(()=>{
      const [x,y,z]=worldShell.motion.snapshot().player.position;
      return worldShell.project([x,y+.28,z]);
    });
    assert.ok(Math.hypot(x-720,y-450)<14,JSON.stringify({x,y}));
  }
  await wait(()=>window.worldShell?.stats()?.calls>0);
  await pause(650);
  assert.equal(await page.locator('#view').inputValue(),'twilight');
  assert.equal(await page.locator('#light').inputValue(),'blue-hour');
  receipt.backend=await page.evaluate(()=>worldShell.capability.gpu);
  assert.match(receipt.backend,/ANGLE.*Metal/);
  const twilight=await page.evaluate(()=>worldShell.framebuffer().samples);
  await screenshot('blue-hour');
  await page.selectOption('#light','daylight');
  await pause(440);
  const day=await page.evaluate(()=>worldShell.framebuffer().samples);
  assert.notDeepEqual(twilight,day);
  await screenshot('daylight');
  await page.selectOption('#view','overview');
  await pause(360);
  await screenshot('front-elevation');
  pass('Blue-hour lighting, illuminated patio and daylight restore',receipt.backend);

  await spawn([.63,0,-1.98],0,'human','first');
  assert.match(await hint.innerText(),/Turn off cabin light/);
  const lit=await page.evaluate(()=>worldShell.framebuffer().samples.flat().filter((_,i)=>i%4!==3).reduce((a,b)=>a+b));
  await screenshot('light-on');
  await press('e');
  await wait(()=>worldShell.selection()?.control?.state==='Off');
  await pause(400);
  const dark=await page.evaluate(()=>worldShell.framebuffer().samples.flat().filter((_,i)=>i%4!==3).reduce((a,b)=>a+b));
  assert.ok(dark<lit*.85,JSON.stringify({lit,dark}));
  await screenshot('light-off');
  await press('e');
  await wait(()=>worldShell.selection()?.control?.state==='On');
  pass('Cabin light switch changes rendered interior pixels',{lit,dark});

  for(const avatar of ['human','cat']){
    await spawn([-1.25,0,-1.68],0,avatar,avatar==='cat'?'third':'first');
    assert.match(await hint.innerText(),/Open back door/);
    await press('e');
    await wait(()=>worldShell.selection()?.control?.phase==='open');
    await hold(['w'],()=>until(z=>worldShell.motion.snapshot().player.position[2]<z,-4.57,'Walk onto pool terrace through back door'));
    const deck=(await snapshot()).player.position;
    assert.ok(deck[2]<-4.57&&Math.abs(deck[1]-.075)<.026,JSON.stringify(deck));
    await hold(['s'],()=>until(z=>worldShell.motion.snapshot().player.position[2]>z,-1.89,'Walk back through rear door'));
    pass(avatar+' uses back door in both directions',{deck,inside:(await snapshot()).player.position});
  }

  await spawn([2.48,0,.56],0,'cat');
  async function face(yaw){
    await page.evaluate(yaw=>{
      const current=worldShell.motion.snapshot().yaw;
      const delta=Math.atan2(Math.sin(current-yaw),Math.cos(current-yaw));
      const sensitivity=worldShell.motion.settings().look.sensitivity;
      document.dispatchEvent(new PointerEvent('pointermove',{movementX:Math.round(delta/sensitivity)}));
    },yaw);
  }
  async function walkTo(x,z,tolerance=.115){
    for(let attempt=0;attempt<35;attempt++){
      const [px,,pz]=(await snapshot()).player.position;
      const distance=Math.hypot(x-px,z-pz);
      if(distance<tolerance)return;
      await face(Math.atan2(px-x,pz-z));
      await page.keyboard.down('w');
      try{await pause(Math.min(350,Math.max(40,distance*225)));}
      finally{await page.keyboard.up('w');}
      await pause(155);
    }
    assert.fail(`Spiral route blocked at ${JSON.stringify((await snapshot()).player.position)} toward ${x}, ${z}`);
  }
  await page.keyboard.down('Control');
  for(let i=0;i<=24;i++){
    const angle=spiral.start-.20+(spiral.end-spiral.start+.20)*i/24;
    await walkTo(spiral.x+.84*Math.cos(angle),.84*Math.sin(angle));
  }
  for(const point of [[2.51,1.83],[-.12,1.83],[-.12,-1.59],[2.04,-1.59]])await walkTo(...point);
  await walkTo(2.04,-1.59,.035);
  await page.keyboard.up('Control');
  assert.ok((await snapshot()).player.position[1]>=3.12);
  await face(0);
  await press('e');
  await wait(()=>worldShell.selection()?.control?.label==='Terrace door'&&worldShell.selection()?.control?.phase==='open');
  await walkTo(2.04,-2.89,.08);
  await face(0);
  await hold(['a'],()=>until(x=>worldShell.motion.snapshot().player.position[0]<x,1.70,'Line up with the slide'));
  const terrace=(await snapshot()).player.position;
  assert.match(await hint.innerText(),/Ride terrace slide/,JSON.stringify(terrace));
  await startRecording();
  await hold(['w'],()=>until(()=>worldShell.motion.snapshot().stunt?.id==='slide',undefined,'Walk into the chute'));
  await wait(()=>worldShell.motion.snapshot().stunt?.progress>.36);
  await verifyFraming();
  await screenshot('slide');
  await wait(()=>worldShell.motion.snapshot().stunt?.progress>.85);
  await screenshot('slide-splash');
  await wait(()=>worldShell.motion.snapshot().lastStunt?.landed===true);
  await pause(420);
  await saveRecording('terrace-slide');
  const afterSlide=await snapshot();
  assert.equal(afterSlide.mode,'third');
  assert.equal(afterSlide.player.gait,'swim');
  assert.ok(afterSlide.lastStunt.splash);
  pass('Terrace slide starts automatically, plays stunt and splash, then restores control',{terrace,after:afterSlide.player.position});

  await spawn([-5.15,0,-9.61],-90,'cat','first');
  assert.match(await hint.innerText(),/Use springboard/);
  await startRecording();
  await hold(['w'],()=>until(()=>worldShell.motion.snapshot().stunt?.id==='springboard',undefined,'Walk to the springboard tip'));
  await wait(()=>{const s=worldShell.motion.snapshot();
    return s.stunt?.id==='springboard'&&s.player.gait==='airborne'&&s.player.position[1]>1.25;
  });
  const air=await snapshot();
  await verifyFraming();
  assert.ok(air.catVisible&&air.player.position[1]>1.13,JSON.stringify(air));
  await screenshot('springboard-roll');
  await wait(()=>worldShell.motion.snapshot().lastStunt?.id==='springboard');
  await pause(430);
  await saveRecording('springboard');
  const afterBoard=await snapshot();
  assert.equal(afterBoard.mode,'first');
  assert.equal(afterBoard.player.gait,'swim');
  assert.ok(afterBoard.lastStunt.landed&&afterBoard.lastStunt.splash);
  await hold(['w'],()=>pause(300));
  assert.ok((await snapshot()).player.position.some((n,i)=>Math.abs(n-afterBoard.player.position[i])>.20));
  pass('Springboard rolls and splashes in cinematic, then restores first-person swimming',{apex:air.player.position,after:afterBoard.player.position});
  await spawn([-5.16,0,-9.42],0,'cat');
  await press('e');
  await wait(()=>worldShell.motion.snapshot().stunt?.id==='springboard');
  await press('Escape');
  await wait(()=>worldShell.motion.snapshot().lastStunt?.skipped===true);
  const skipped=await snapshot();
  assert.ok(skipped.lastStunt.landed&&skipped.stunt===null&&skipped.player.gait==='swim');
  pass('Escape skips the cinematic and hands back control in the water',skipped.lastStunt);

  assert.deepEqual(receipt.errors,[]);
  assert.deepEqual(receipt.external,[]);
  receipt.status='passed';
} catch(error){
  receipt.errors.push(error.stack??error.message);
  console.error(error);
  process.exitCode=1;
} finally {
  await writeFile(join(out,'execution.json'),JSON.stringify(receipt,null,2)+'\n');
  await browser.close();
}

