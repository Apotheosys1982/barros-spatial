import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]);
await mkdir(out,{recursive:true});
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),errors:[],shots:[]};
const browser=await chromium.launch({
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']
});
try {
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
  page.on('pageerror',error=>receipt.errors.push(error.message));
  page.on('console',m=>{if(m.type()==='error')receipt.errors.push(m.text());});
  await page.goto(pathToFileURL(html).href);
  await page.locator('#start-game:enabled').waitFor();
  receipt.gpu=await page.evaluate(()=>worldShell.capability.gpu);
  const sample=()=>page.evaluate(()=>({
    shot:document.querySelector('#title-screen').dataset.shot,camera:worldShell.stats().camera,
    cats:worldShell.motion.snapshot().titleAnimals,wildlife:worldShell.activity(),
    points:worldShell.activity().score.points
  }));
  await page.locator('#title-screen').waitFor({state:'visible'});
  const compositor=await page.context().newCDPSession(page);
  const frames=[];
  compositor.on('Page.screencastFrame',({data,metadata,sessionId})=>{
    if(Number.isFinite(metadata.timestamp)) frames.push({data,time:metadata.timestamp});
    void compositor.send('Page.screencastFrameAck',{sessionId});
  });
  await compositor.send('Page.startScreencast',{
    format:'jpeg',quality:88,maxWidth:1440,maxHeight:900,everyNthFrame:1
  });
  const wait=shot=>page.waitForFunction(shot=>document.querySelector('#title-screen').dataset.shot===shot,shot,{timeout:18000});
  const groundDistance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
  for(const shot of ['orbit','chase','flyover']){
    await wait(shot);
    await page.waitForTimeout(1400);
    assert.ok(await page.locator('#game-title').isVisible());
    assert.ok(await page.locator('#start-game').isVisible());
    assert.ok(await page.locator('.cat-pick').isVisible());
    const a=await sample();
    await page.screenshot({path:join(out,shot+'.png')});
    await page.waitForTimeout(720);
    const b=await sample();
    assert.equal(a.shot,shot);
    assert.equal(b.shot,shot);
    assert.ok(a.camera[1]>7&&b.camera[1]>7);
    assert.equal(a.cats.length,2);
    assert.ok(a.cats.every((cat,i)=>groundDistance(cat.position,b.cats[i].position)>1));
    assert.ok(groundDistance(a.camera,b.camera)>.24);
    assert.ok(a.wildlife.animals.some((animal,i)=>groundDistance(animal.position,b.wildlife.animals[i].position)>.2));
    assert.equal(b.points,0);
    receipt.shots.push({name:shot,a,b});
    console.log('PASS live '+shot+' and running cats');
  }
  await wait('orbit');
  await page.click('#start-game');
  await page.waitForFunction(()=>worldShell.motion.snapshot().catVisible&&document.querySelector('#title-screen').hidden);
  await page.waitForTimeout(430);
  const initial=await page.evaluate(()=>worldShell.motion.snapshot());
  assert.equal(initial.coat,'lynx');
  assert.equal(initial.titleAnimals.length,0);
  await page.mouse.click(720,450);
  await page.waitForFunction(()=>worldShell.motion.snapshot().captured);
  let pointerX=720;
  const turn=async angle=>{
    const delta=Math.round(-angle/.0025);
    pointerX+=delta;
    await page.mouse.move(pointerX,450,{steps:4});
    await page.waitForTimeout(95);
  };
  const hunt=async()=>{
    let previous=null;
    for(let attempt=0;attempt<24;attempt++){
      const result=await page.evaluate(()=>{
        const s=worldShell.motion.snapshot();
        const [x,y,z]=s.player.position;
        const choices=worldShell.activity().animals.filter(a=>a.state!=='respawning'&&a.position[2]>4.15&&
          Math.abs(y-a.position[1])<.89);
        choices.sort((a,b)=>Math.hypot(x-a.position[0],z-a.position[2])-Math.hypot(x-b.position[0],z-b.position[2]));
        const a=choices[0];
        const wanted=a?Math.atan2(x-a.position[0],z-a.position[2]):0;
        return {s,a,delta:Math.atan2(Math.sin(wanted-s.yaw),Math.cos(wanted-s.yaw))};
      });
      if(result.s.targetAnimal){
        await page.waitForTimeout(200);
        await page.keyboard.press('Space');
        try{
          await page.waitForFunction(()=>worldShell.activity().tags>0,undefined,{timeout:1600});
          return;
        }catch{continue;}
      }
      if(!result.a)break;
      if(Math.abs(result.delta)>.14)await turn(result.delta);
      if(previous!==null&&Math.abs(previous-result.s.player.position[2])<.065){
        await page.keyboard.down('Shift');
      }
      previous=result.s.player.position[2];
      await page.keyboard.down('w');
      try {await page.waitForFunction(()=>worldShell.motion.snapshot().targetAnimal||worldShell.activity().tags>0,
        undefined,{timeout:520});}catch{}
      finally{await page.keyboard.up('w');await page.keyboard.up('Shift');}
      if((await page.evaluate(()=>worldShell.activity().tags))>0)return;
    }
    throw new Error('Could not reach a wildlife target from the front lawn');
  };
  await hunt();
  receipt.catch=await page.evaluate(()=>worldShell.activity().score);
  await page.waitForTimeout(2000);
  console.log('PASS gameplay catch',receipt.catch.last);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>worldShell.motion.snapshot().lookCapture==='released');
  await page.click('#park');
  await page.waitForTimeout(680);
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(()=>worldShell.motion.snapshot().player.position[1]>1.65,undefined,{timeout:3400});
  } finally {await page.keyboard.up('w');}
  await page.waitForTimeout(900);
  receipt.park=await page.evaluate(()=>worldShell.motion.snapshot().player.position);
  await compositor.send('Page.stopScreencast');
  const duration=frames.at(-1).time-frames[0].time;
  assert.ok(frames.length>=240&&duration>24,{frames:frames.length,duration});
  const directory=join(out,'composited');
  await mkdir(directory,{recursive:true});
  // Resample compositor timestamps so dropped frames retain their real timing.
  // The JPEGs already contain the page's menu and WebGL, in the same frame.
  let source=0;
  for(let i=0;i<Math.ceil(duration*30);i++){
    const time=frames[0].time+i/30;
    while(source+1<frames.length&&frames[source+1].time<=time) source++;
    const filename=String(i).padStart(5,'0')+'.jpg';
    await writeFile(join(directory,filename),Buffer.from(frames[source].data,'base64'));
  }
  receipt.capture={source:'Chrome full-page compositor',sourceFrames:frames.length,duration,
    overlay:['game title','Play button','cat picker'],frameRate:30};
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
  console.log('PASS full menu, gameplay handoff, wildlife catch and playground');
} catch(error) {
  receipt.errors.push(error.stack??error.message);
  throw error;
} finally {
  await writeFile(join(out,'title-drone.json'),JSON.stringify(receipt,null,2));
  await browser.close();
}
