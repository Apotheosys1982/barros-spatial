import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html'),out=resolve(process.argv[2]);
await mkdir(out,{recursive:true});
const receipt={at:new Date().toISOString(),sha256:createHash('sha256').update(await readFile(html)).digest('hex'),errors:[]};
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']});
try{
  const page=await browser.newPage({viewport:{width:1280,height:800},offline:true});
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>receipt.errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')receipt.errors.push(m.text());});
  await page.goto(pathToFileURL(html).href+'?quickplay=1');
  await page.waitForFunction(()=>window.worldShell?.stats().calls>0);
  const pause=ms=>page.waitForTimeout(ms);
  const shot=async name=>page.screenshot({path:join(out,name+'.png')});
  const snapshot=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const activity=()=>page.evaluate(()=>worldShell.activity());
  const setup=async(position,yawDegrees,avatar)=>{
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.pointerLockElement);
    await page.evaluate(async({position,yawDegrees})=>{
      const config=worldShell.config();
      config.motion.spawn={position,yawDegrees,pitchDegrees:-9};
      await worldShell.configure(config);
    },{position,yawDegrees});
    await page.selectOption('#avatar',avatar);
    await page.mouse.click(640,400);
    await page.waitForFunction(()=>worldShell.motion.snapshot().captured);
    await pause(520);
  };
  await setup([5.85,0,6],90,'cat');
  receipt.before=await snapshot();
  const target=receipt.before.targetAnimal;
  assert.equal(target?.species,'squirrel');
  assert.ok(await page.isVisible('#lock-on'));
  await shot('lock');
  await page.evaluate(()=>{
    const stream=document.querySelector('#scene').captureStream(60);
    const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:9e6});
    const chunks=[];
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    recorder.start(150);
    window.stopClip=()=>new Promise(resolve=>{
      recorder.onstop=()=>{
        stream.getTracks().forEach(t=>t.stop());
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));
      };
      recorder.stop();
    });
  });
  await pause(800);
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>worldShell.motion.snapshot().pounce!==null);
  receipt.launch=await snapshot();
  assert.equal(receipt.launch.pounce.id,target.id);
  assert.equal(receipt.launch.player.grounded,false);
  await page.waitForFunction(()=>worldShell.activity().tags>0);
  const contact=await activity();
  receipt.contact=contact;
  const caught=contact.animals.find(a=>a.id===target.id);
  assert.equal(caught.state,'respawning');
  assert.ok(contact.confetti>=112&&contact.score.points>=200&&contact.score.last.pounce);
  await pause(200);
  await shot('confetti');
  await pause(670);
  await shot('falling');
  await page.waitForFunction(()=>worldShell.activity().respawns>0);
  receipt.after=await activity();
  const returned=receipt.after.animals.find(a=>a.id===target.id);
  assert.notEqual(returned.state,'respawning');
  const moved=Math.hypot(returned.position[0]-caught.position[0],returned.position[2]-caught.position[2]);
  assert.ok(moved>=9.99);
  receipt.respawnDistance=moved;
  assert.equal(receipt.after.confetti,0);
  const base64=await page.evaluate(()=>window.stopClip());
  await writeFile(join(out,'tag.webm'),Buffer.from(base64,'base64'));
  console.log('PASS target',target.id,'confetti',contact.confetti,'score',contact.score.points,'respawn',moved);
  await setup([-6.2,0,5.53],0,'classic');
  assert.equal((await snapshot()).targetAnimal,null);
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>!worldShell.motion.snapshot().player.grounded);
  const normal=await snapshot();
  assert.equal(normal.pounce,null);
  assert.ok(Math.abs(normal.player.position[0]+6.2)<.01&&Math.abs(normal.player.position[2]-5.53)<.01);
  assert.ok((await activity()).score.best>=contact.score.points);
  console.log('PASS normal jump away from wildlife, local best after scene reload');
  await setup([-1.55,0,8.2],0,'classic');
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>worldShell.activity().tags>0);
  receipt.classic=(await activity()).score;
  assert.ok(receipt.classic.last.pounce);
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
  console.log('PASS orange tabby pounce');
} catch(error){
  receipt.errors.push(error.message);throw error;
} finally{
  await writeFile(join(out,'hunt.json'),JSON.stringify(receipt,null,2));
  await browser.close();
}
