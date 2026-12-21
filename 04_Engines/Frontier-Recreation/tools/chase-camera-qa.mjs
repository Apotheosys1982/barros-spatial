import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=process.argv[2]?resolve(process.argv[2]):await mkdtemp(join(tmpdir(),'frontier-steering-'));
await mkdir(out,{recursive:true});
const browser=await chromium.launch({
  executablePath:process.env.CHROME_BIN??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']
});
const receipt={html,sha256:createHash('sha256').update(await readFile(html)).digest('hex'),
  at:new Date().toISOString(),chrome:browser.version(),offline:true,samples:{},passed:[],errors:[]};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const pass=name=>{receipt.passed.push(name);console.log('PASS',name);};
try{
  const page=await browser.newPage({viewport:{width:1280,height:800},offline:true});
  page.setDefaultTimeout(4500);
  page.on('pageerror',err=>receipt.errors.push(err.message));
  await page.route(/^https?:/,route=>{receipt.errors.push(route.request().url());return route.abort();});
  const wait=ms=>page.waitForTimeout(ms);
  const capture=locked=>page.waitForFunction(expected=>
    !!document.pointerLockElement===expected&&worldShell.motion.snapshot().captured===expected,locked);
  const sample=async name=>{
    const {player,camera,mode,captured,catVisible,yaw}=await page.evaluate(()=>worldShell.motion.snapshot());
    const [x,,z]=player.position;
    const dx=camera[0]-x,dz=camera[2]-z;
    // Forward is (-sin(yaw),-cos(yaw)). Compare to the actual camera-to-player vector.
    const behind=(dx*Math.sin(player.yaw)+dz*Math.cos(player.yaw))/Math.hypot(dx,dz);
    const result={x,z,heading:player.yaw,viewYaw:yaw,boomYaw:Math.atan2(dx,dz),behind,
      camera,captured,speed:Math.hypot(player.velocity[0],player.velocity[2])};
    receipt.samples[name]=result;
    assert.equal(mode,'third');assert.ok(catVisible);
    return result;
  };
  await page.goto(pathToFileURL(html).href+'?quickplay=1');
  await page.waitForFunction(()=>window.worldShell?.motion);
  await page.evaluate(async()=>{
    const config=worldShell.config();
    config.motion.spawn={position:[0,0,12],yawDegrees:0,pitchDegrees:-8};
    await worldShell.configure(config);
  });
  await page.selectOption('#avatar','cat');
  await wait(580);
  await page.mouse.click(640,400);
  await capture(true);
  const spawn=await sample('spawn');
  assert.ok(Math.abs(spawn.heading)<.03&&spawn.behind>.95);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>worldShell.motion.snapshot().player.position[2]<11.1);
  const straight=await sample('straight');
  assert.ok(straight.behind>.95&&Math.abs(straight.x)<.08);
  pass('Captured third-person W advances along initial heading');
  await page.keyboard.down('d');
  await wait(145);
  const turning=await sample('turning');
  await wait(200);
  const right=await sample('right');
  await page.keyboard.up('d');
  await page.keyboard.up('w');
  await wait(410);
  const stop=await sample('stop');
  assert.ok(delta(turning.heading,straight.heading)<-.025&&delta(right.heading,turning.heading)<-.025,
    'Right turn should progress across frames');
  assert.ok(right.x>straight.x+.08&&right.behind>.76&&stop.behind>.95);
  assert.ok(stop.speed<.02);
  pass('W+D turns smoothly right with camera trailing and key release stops motion');
  await page.mouse.move(895,400,{steps:7});
  await wait(420);
  const steered=await sample('mouse');
  assert.ok(delta(steered.heading,stop.heading)<-.18&&steered.behind>.94&&distance(steered,stop)<.01);
  await page.keyboard.down('w');
  await wait(395);
  await page.keyboard.up('w');
  await wait(350);
  const moved=await sample('moved');
  const along=((moved.x-steered.x)*-Math.sin(steered.heading)+(moved.z-steered.z)*-Math.cos(steered.heading));
  assert.ok(along>.5&&along/distance(steered,moved)>.96&&moved.behind>.95);
  pass('Horizontal mouse turns stationary cat and W follows the new heading');
  // Do not move the mouse back to centre while locked, as that would steer again.
  await page.mouse.down();await page.mouse.up();
  await capture(false);
  const released=await sample('released');
  await page.mouse.move(640,400);await page.mouse.down();
  await page.mouse.move(285,400,{steps:8});await page.mouse.up();
  await wait(400);
  const orbit=await sample('orbit');
  assert.ok(!orbit.captured&&Math.abs(delta(orbit.heading,released.heading))<.02);
  assert.ok(Math.abs(delta(orbit.boomYaw,released.boomYaw))>.33&&distance(orbit,released)<.01);
  pass('Second click releases and unlocked drag orbits without turning cat');
  await page.mouse.click(640,400);await capture(true);await wait(550);
  const resumed=await sample('recaptured');
  assert.ok(resumed.behind>.95&&distance(resumed,orbit)<.01);
  assert.deepEqual(receipt.errors,[]);
  pass('Recapturing restores a trailing camera offline');
}catch(error){
  console.error(error,receipt.samples);
  receipt.errors.push(error.stack??error.message);
  process.exitCode=1;
}finally{
  await browser.close();
  await writeFile(join(out,'chase-camera-qa.json'),JSON.stringify(receipt,null,2)+'\n');
  console.log(out);
}
