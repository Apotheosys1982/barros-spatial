import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const artifact=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const digest=createHash('sha256').update(await readFile(artifact)).digest('hex');
const receipt={started:new Date().toISOString(),status:'failed',sha256:digest,checks:[],errors:[]};
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']});
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const surveyScene=JSON.parse(await readFile(new URL('../fixtures/survey-scene.json',import.meta.url)));
  const restoreSurvey=()=>page.evaluate(config=>worldShell.configure(config),surveyScene);
  await page.goto(pathToFileURL(artifact).href+'?quickplay=1');
  await page.waitForFunction(()=>window.worldShell?.motion);
  await restoreSurvey();
  const stats=()=>page.evaluate(()=>worldShell.stats());
  const snapshot=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const norm=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  const initial=await stats();
  assert.equal((await snapshot()).settings.reducedMotion,true);
  await page.mouse.move(480,480);
  await page.mouse.wheel(0,-300);
  await page.waitForTimeout(370);
  const zoom=await stats();
  assert.ok(norm(zoom.camera,zoom.target)<norm(initial.camera,initial.target)-1);
  await page.mouse.down({button:'right'});
  await page.mouse.move(560,505,{steps:6});
  await page.mouse.up({button:'right'});
  await page.waitForTimeout(370);
  const pan=await stats();
  assert.ok(norm(zoom.target,pan.target)>.1);
  await page.click('#reset');
  assert.ok(norm((await stats()).camera,initial.camera)<.03);
  receipt.checks.push({name:'Director zoom, pan, reset and automatic reduced-motion preference',
    zoomBefore:norm(initial.camera,initial.target),zoomAfter:norm(zoom.camera,zoom.target),panMeters:norm(zoom.target,pan.target)});

  await page.selectOption('#view','station');
  await page.waitForTimeout(250);
  const point=await page.evaluate(()=>worldShell.project(worldShell.asset().components.find(node=>node.name==='SurveyCore').position));
  await page.mouse.click(...point);
  assert.equal(await page.evaluate(()=>worldShell.selection()?.name),'SurveyCore');
  assert.equal(await page.evaluate(()=>worldShell.selection().highlighted),true);
  await page.click('#isolate');
  assert.equal(await page.evaluate(()=>worldShell.asset().components.filter(node=>node.visible).length),1);
  await page.click('#isolate');
  assert.equal(await page.evaluate(()=>worldShell.asset().components.filter(node=>node.visible).length),8);
  const cameraBeforeFocus=(await stats()).camera;
  await page.click('#focus');
  assert.ok(norm(cameraBeforeFocus,(await stats()).camera)>.2);
  await page.click('#clear');
  await page.locator('#asset-options summary').click();
  await page.locator('#asset-file').setInputFiles(resolve('fixtures/survey-b.glb'));
  await page.waitForFunction(()=>worldShell.asset()?.sourceName==='survey-b.glb');
  assert.ok(await page.evaluate(()=>worldShell.asset().components.some(node=>node.name==='Beacon')));
  await page.click('#restore');
  await page.waitForFunction(()=>worldShell.asset()?.sourceName==='Survey fixture A');
  assert.ok(await page.evaluate(()=>worldShell.asset().components.some(node=>node.name==='SurveyCore')));
  await page.locator('#asset-options summary').click();
  receipt.checks.push({name:'Existing survey selection, highlight, isolation, focus and local GLB loading and restoration'});

  await page.evaluate(async()=>{
    const config=worldShell.config();
    config.camera.presets.centerTest={
      position:config.camera.presets.station.position,
      target:worldShell.asset().components.find(node=>node.name==='SurveyCore').position,
    };
    await worldShell.configure(config);
  });
  await page.selectOption('#view','centerTest');
  await page.click('#capture');
  await page.waitForFunction(()=>document.pointerLockElement===document.querySelector('#scene'));
  const centered=await page.evaluate(()=>{
    const component=worldShell.asset().components.find(node=>node.name==='SurveyCore');
    const [x,y]=worldShell.project(component.position);
    return [x-innerWidth/2,y-innerHeight/2];
  });
  assert.ok(Math.hypot(...centered)<.1);
  await page.keyboard.press('e');
  assert.equal(await page.evaluate(()=>worldShell.selection()?.name),'SurveyCore');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.pointerLockElement===null);
  receipt.checks.push({name:'Locked E interaction raycasts at center and selects SurveyCore',
    centerOffsetCssPixels:centered,expected:'SurveyCore'});
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(300);
  assert.deepEqual((await stats()).buffer,[390,844]);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);
  receipt.checks.push({name:'Portrait viewport adapts without overflow; application console remains clear',viewport:[390,844]});
  await page.evaluate(async()=>{
    const config=worldShell.config();
    config.motion.bindings.forward=['KeyI'];
    config.motion.flight.speed=17;
    await worldShell.configure(config);
    worldShell.motion.setMode('first');
    worldShell.motion.reset();
  });
  await page.waitForTimeout(400);
  const origin=(await snapshot()).player.position;
  await page.keyboard.down('w');
  await page.waitForTimeout(350);
  await page.keyboard.up('w');
  assert.ok(norm(origin,(await snapshot()).player.position)<.02);
  await page.keyboard.down('i');
  await page.waitForTimeout(500);
  await page.keyboard.up('i');
  assert.ok(norm(origin,(await snapshot()).player.position)>1);
  await page.keyboard.press('f');
  await page.waitForTimeout(450);
  const flight=await snapshot();
  assert.equal(flight.flightSpeed,17);
  await page.keyboard.down('Shift');
  await page.keyboard.down('Space');
  await page.waitForTimeout(800);
  const rising=await snapshot();
  await page.keyboard.up('Space');
  await page.keyboard.up('Shift');
  assert.ok(rising.flightVelocity[1]>17);
  assert.deepEqual(errors,[]);
  receipt.checks.push({name:'Remapped motion key and configured flight acceleration',configuredSpeed:flight.flightSpeed,
    boostedVerticalSpeed:rising.flightVelocity[1]});
  await page.setViewportSize({width:1440,height:900});
  const movement={};
  for(const [mode,button] of [['first','explore'],['third','third'],['flight','flight'],['director','orbit']]){
    await restoreSurvey();
    await page.click('#'+button);
    if(mode!=='director'){
      await page.mouse.click(680,420);
      await page.waitForFunction(()=>document.pointerLockElement===document.querySelector('#scene'));
    }
    await page.waitForTimeout(440);
    movement[mode]={};
    for(const key of ['w','s','a','d']){
      const before=await snapshot();
      const point=data=>mode==='first'||mode==='third'?data.player.position:data.camera;
      await page.keyboard.down(key);
      await page.waitForTimeout(320);
      await page.keyboard.up(key);
      const after=await snapshot();
      assert.equal(after.mode,mode);
      const delta=point(after).map((value,axis)=>value-point(before)[axis]);
      assert.ok(Math.hypot(delta[0],delta[2])>.15,`${mode}: ${key} produced no movement`);
      movement[mode][key]=delta;
      await page.waitForTimeout(500);
    }
    const {w,s,a,d}=movement[mode];
    const groundDot=(u,v)=>u[0]*v[0]+u[2]*v[2];
    assert.ok(groundDot(w,s)<0&&groundDot(a,d)<0,`${mode}: opposite keys did not reverse movement`);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.pointerLockElement===null);
  }
  assert.deepEqual(errors,[]);
  receipt.checks.push({name:'Real WASD input moves in opposite directions in all four modes',movement});
  receipt.status='passed';
} catch(error){
  receipt.errors.push(error.stack??error.message);
  console.error(error);
  process.exitCode=1;
} finally {
  await browser.close();
  receipt.finished=new Date().toISOString();
  if(process.argv[2]) await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n');
  console.log(`${receipt.status}: ${receipt.checks.length} WorldShell regression groups`);
}
