import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const output=resolve(process.argv[2]??'../../09_Verification/worldforge/cabin');
const artifact=resolve('dist/index.html');
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']});
const receipt={status:'failed',sha256:createHash('sha256').update(await readFile(artifact)).digest('hex'),
  chrome:browser.version(),offline:true,checks:[],errors:[]};
await mkdir(output,{recursive:true});
try {
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce'});
  page.on('pageerror',error=>receipt.errors.push(error.message));
  const external=[];
  await page.route(/^https?:\/\//,async route=>{external.push(route.request().url());await route.abort();});
  await page.goto(pathToFileURL(artifact).href+'?quickplay=1');
  await page.waitForFunction(()=>window.worldShell?.motion);
  const snapshot=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const position=async()=> (await snapshot()).player.position;
  const part=name=>page.evaluate(name=>worldShell.asset().components.find(p=>p.name===name),name);
  const norm=(a,b)=>Math.hypot(...a.map((value,i)=>value-b[i]));
  const record=(name,detail)=>{receipt.checks.push({name,detail});console.log('Pass:',name);};
  let x=720,y=450;
  async function lock(){
    await page.click('#explore');
    await page.keyboard.press('r');
    await page.waitForTimeout(500);
    x=720;y=450;
    await page.mouse.click(x,y);
    await page.waitForFunction(()=>document.pointerLockElement===document.querySelector('#scene'));
  }
  async function walk(key,duration){
    await page.keyboard.down(key);
    await page.waitForTimeout(duration);
    await page.keyboard.up(key);
    await page.waitForTimeout(300);
  }
  async function aim(yaw,pitch) {
    const state=await snapshot();
    const wrap=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
    const sensitivity=await page.evaluate(()=>worldShell.motion.settings().look.sensitivity);
    x+=wrap(state.yaw-yaw)/sensitivity;
    y+=(state.pitch-pitch)/sensitivity;
    await page.mouse.move(x,y,{steps:4});
    await page.waitForTimeout(100);
  }
  async function aimAt(partName) {
    const target=(await part(partName)).position;
    const state=await snapshot();
    const [dx,dy,dz]=target.map((n,i)=>n-state.camera[i]);
    await aim(Math.atan2(-dx,-dz),Math.atan2(dy,Math.hypot(dx,dz)));
  }
  async function closeEnoughToReturn(previous,name) {
    await page.waitForTimeout(490);
    assert.ok(norm(previous,(await part(name)).worldTransform)<.005,name);
  }

  const runtime=await page.evaluate(()=>({name:worldShell.asset().sourceName,backend:worldShell.capability.gpu,
    fixture:worldShell.asset().components.some(p=>p.name==='SurveyCore')}));
  assert.equal(runtime.name,'Frontier Cabin');
  assert.equal(runtime.fixture,false);
  assert.match(runtime.backend,/Apple A18 Pro/);
  receipt.backend=runtime.backend;
  await page.screenshot({path:join(output,'exterior.png')});
  await lock();
  const closedDoor=await part('Front door');
  await walk('w',1650);
  const closed=await position();
  assert.ok(closed[2]>3.08&&closed[2]<3.26,JSON.stringify(closed));
  await page.keyboard.press('e');
  await page.waitForTimeout(560);
  const openDoor=await part('Front door');
  assert.ok(norm(openDoor.worldTransform,closedDoor.worldTransform)>.8);
  assert.equal(await page.evaluate(()=>worldShell.selection().control.open),true);
  await walk('w',880);
  const inside=await position();
  assert.ok(inside[2]<1.4&&inside[2]>-2.5,JSON.stringify(inside));
  assert.ok(Math.abs(inside[1]-.14)<.02);
  const forwardView=await snapshot();
  await aim(-.91,-.28);
  const interiorView=await snapshot();
  await page.screenshot({path:join(output,'interior.png')});
  await aim(forwardView.yaw,forwardView.pitch);
  await walk('w',1300);
  const rear=await position();
  assert.ok(rear[2]>-2.35&&rear[2]<-2.25,JSON.stringify(rear));
  await walk('s',1620);
  const outside=await position();
  assert.ok(outside[2]>3.45&&outside[2]<5.5,JSON.stringify(outside));
  await aimAt('Front door');
  await page.keyboard.press('e');
  await closeEnoughToReturn(closedDoor.worldTransform,'Front door');
  record('Closed door blocks the path; E opens it; player walks across the floor, hits the rear wall, exits and relatches',
    {closed,inside,rear,outside,interiorCamera:interiorView.camera,interiorAim:[interiorView.yaw,interiorView.pitch]});

  for(const test of [
    {name:'Right front window',spawn:[2.12,0,4.75],yaw:0},
    {name:'Left front window',spawn:[-2.12,0,4.75],yaw:0},
    {name:'Side window',spawn:[5.45,0,-.28],yaw:90}
  ]){
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.pointerLockElement===null);
    await page.evaluate(async test=>{
      const scene=worldShell.config();
      scene.motion.spawn={position:test.spawn,yawDegrees:test.yaw,pitchDegrees:0};
      await worldShell.configure(scene);
    },test);
    await lock();
    const closed=(await part(test.name)).worldTransform;
    await aimAt(test.name);
    await page.keyboard.press('e');
    await page.waitForTimeout(490);
    const opened=(await part(test.name)).worldTransform;
    assert.ok(norm(closed,opened)>1,test.name+' did not turn');
    assert.equal(await page.evaluate(()=>worldShell.selection().control.open),true);
    await aimAt(test.name);
    await page.keyboard.press('e');
    await closeEnoughToReturn(closed,test.name);
    record(test.name+' opens and closes via a center-ray E interaction',{panelTransformChange:norm(closed,opened)});
  }
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.pointerLockElement===null);
  await page.locator('#asset-options summary').click();
  await page.locator('#asset-file').setInputFiles(resolve('fixtures/survey-b.glb'));
  await page.waitForFunction(()=>worldShell.asset()?.sourceName==='survey-b.glb');
  assert.ok(await page.evaluate(()=>worldShell.asset().components.some(p=>p.name==='Beacon')));
  await page.click('#restore');
  await page.waitForFunction(()=>worldShell.asset()?.sourceName==='Frontier Cabin');
  assert.equal(await page.evaluate(()=>worldShell.asset().components.filter(p=>p.name==='Front door').length),1);
  assert.deepEqual(receipt.errors,[]);
  assert.deepEqual(external,[]);
  record('Existing offline GLB loader can replace the procedural asset and restore the cabin',{externalRequests:external});
  receipt.status='passed';
} catch(error) {
  receipt.errors.push(error.stack??error.message);
  console.error(error);
  process.exitCode=1;
} finally {
  await browser.close();
  receipt.finished=new Date().toISOString();
  await writeFile(join(output,'execution.json'),JSON.stringify(receipt,null,2)+'\n');
}
