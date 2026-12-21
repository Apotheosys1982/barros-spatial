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
  await page.click('#start-game');
  const game=await page.evaluate(()=>worldShell.motion.snapshot());
  assert.equal(game.avatar,'cat');
  assert.equal(game.titleAnimals.length,0);
  assert.ok(game.player.position[2]>7&&game.player.position[2]<8);
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
  console.log('PASS loop and clean gameplay handoff');
} catch(error) {
  receipt.errors.push(error.stack??error.message);
  throw error;
} finally {
  await writeFile(join(out,'title-drone.json'),JSON.stringify(receipt,null,2));
  await browser.close();
}
