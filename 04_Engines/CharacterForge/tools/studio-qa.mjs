import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {bundle,engine,lab,library,shared} from './build.mjs';

const sha=data=>createHash('sha256').update(data).digest('hex');
const advanced=process.argv.includes('--advanced');
const out=join(lab,advanced?'09_Verification/characterforge-advanced':'09_Verification/characterforge');
const html=join(engine,advanced?'dist/v0.2.0/index.html':'dist/index.html');
const receipt={id:advanced?'CF-EXP-002':'CF-INIT-001',timestamp:new Date().toISOString(),studio_sha256:sha(await readFile(html)),
  checks:[],errors:[],requests:[]};
const chrome=await shared('playwright-core').chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
const context=await chrome.newContext({offline:true,viewport:{width:1440,height:1000},acceptDownloads:true});
const page=await context.newPage();
function monitor(tab){
  tab.on('pageerror',error=>receipt.errors.push(error.message));
  tab.on('request',r=>{if(/^https?:/.test(r.url()))receipt.requests.push(r.url());});
}
monitor(page);
const check=(name,detail)=>{receipt.checks.push({name,detail});console.log('PASS',name);};
const snap=()=>page.evaluate(()=>characterForge.snapshot());
const screenshot=name=>page.screenshot({path:join(out,name+'.png')});
async function download(button){
  const [result]=await Promise.all([page.waitForEvent('download'),page.click(button)]);
  return readFile(await result.path());
}
function glb(bytes){
  assert.equal(bytes.toString('ascii',0,4),'glTF');
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  return JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
}
try{
  await page.goto(pathToFileURL(html).href);
  await page.waitForFunction(()=>window.characterForge?.snapshot().ready);
  const initial=await snap();
  assert.match(initial.renderer,/Metal/i);
  assert.equal(initial.meshes,185);
  assert.equal(initial.groups,11);
  assert.ok(initial.triangles>=137764);
  await screenshot('studio-assembly');
  check('Offline studio with all 185 meshes and 11 groups',initial.renderer);
  await page.mouse.move(550,410);
  await page.mouse.down();await page.mouse.move(673,432,{steps:10});await page.mouse.up();
  await page.waitForTimeout(250);
  assert.notDeepEqual((await snap()).config.camera,initial.config.camera);
  const lens=(await snap()).config;
  await page.mouse.wheel(0,-180);
  await page.waitForTimeout(300);
  assert.notDeepEqual((await snap()).config.camera,lens.camera);
  await page.mouse.move(500,370);await page.mouse.down({button:'right'});await page.mouse.move(559,390,{steps:7});await page.mouse.up({button:'right'});
  await page.waitForTimeout(300);
  assert.notDeepEqual((await snap()).config.target,lens.target);
  await page.click('#front');
  const canvas=await page.locator('canvas').boundingBox();
  for(const [x,y] of [[.50,.39],[.47,.50],[.52,.60],[.46,.28]]){
    await page.mouse.click(canvas.x+canvas.width*x,canvas.y+canvas.height*y);
    if((await snap()).selection)break;
  }
  assert.ok((await snap()).selection);
  assert.match(await page.locator('#selection').textContent(),/face [0-9]/);
  await page.click('#isolate');
  assert.equal((await snap()).visible,1);
  await page.click('#showAll');
  assert.equal((await snap()).visible,185);
  await page.locator('#spread').fill('62');
  await page.check('#wire');
  await screenshot('studio-exploded');
  await page.getByLabel('Show Hair').uncheck();
  assert.ok((await snap()).visible<185);
  const exportedSetup=await download('#save');
  const loaded=JSON.parse(exportedSetup);
  assert.equal(loaded.spread,62);
  assert.equal(loaded.wire,true);
  assert.ok(loaded.hidden.length>0);
  await page.click('#resetParts');
  await page.locator('#restore').setInputFiles({name:'setup.json',mimeType:'application/json',buffer:exportedSetup});
  await page.waitForFunction(count=>characterForge.snapshot().ready&&characterForge.snapshot().config.hidden.length===count,loaded.hidden.length);
  assert.equal((await snap()).config.spread,62);
  await page.click('#resetParts');
  await page.uncheck('#wire');
  check('Orbit, pan, zoom, real face picking, isolation, explode, wireframe and setup round trip',loaded.hidden.length);
  await page.click('[data-panel=surface]');
  await page.selectOption('#skin','clay');
  await screenshot('studio-clay');
  await page.selectOption('#skin','ink');
  await page.selectOption('#grade','#dbe9ff');
  const base64=await page.evaluate(()=>{
    const c=document.createElement('canvas');c.width=c.height=32;
    const x=c.getContext('2d');x.fillStyle='#f08eaa';x.fillRect(0,0,12,12);
    return c.toDataURL().split(',')[1];
  });
  await page.locator('#overlay').setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from(base64,'base64')});
  await page.waitForFunction(()=>Boolean(characterForge.snapshot().config.overlay));
  await page.click('#clearOverlay');
  assert.equal((await snap()).config.overlay,null);
  await page.selectOption('#grade','#ffffff');
  check('Interchangeable materials and composited UV overlay',true);
  await page.selectOption('#asset','rig');
  await page.waitForFunction(()=>characterForge.snapshot().ready&&characterForge.snapshot().asset==='rig');
  await page.click('[data-panel=pose]');
  assert.equal((await snap()).bones,advanced?7:5);
  const rest=(await snap()).activeHead;
  await page.locator('#Head').fill('12');
  await page.locator('#Forearm').fill(advanced?'9':'16');
  await page.check('#bones');
  assert.notDeepEqual((await snap()).activeHead,rest);
  await screenshot('studio-pose');
  await page.click('#play');
  await page.waitForTimeout(550);
  const animated=(await snap());
  assert.equal(animated.playing,true);
  assert.notDeepEqual(animated.activeHead,rest);
  await page.click('#play');
  await page.click('#resetPose');
  if(advanced){
    // Check appearance controls change the rendered character while preserving the
    // pre-existing local renderer and source model for repeated trials.
    await page.click('[data-panel=surface]');
    await page.selectOption('#garment','jade');
    await page.waitForFunction(()=>characterForge.snapshot().customizedPixels>50000);
    const garment=await snap();
    const before=sha(await page.locator('canvas').screenshot());
    await page.selectOption('#pattern','diamond');
    await page.waitForTimeout(180);
    assert.notEqual(sha(await page.locator('canvas').screenshot()),before);
    await page.check('#wristlet');
    await page.check('#pendant');
    await page.selectOption('#finish','silver');
    assert.equal((await snap()).enabledAccessories,2);
    await screenshot('advanced-wardrobe');
    await page.click('[data-panel=pose]');
    await page.selectOption('#preset','Portrait');
    const basePose=(await snap()).activePose;
    assert.equal(basePose.Wrist,-5);
    await page.locator('#Wrist').fill('10');
    await page.locator('#Torso').fill('4');
    await page.locator('#presetName').fill('Test pose');
    await page.click('#storePreset');
    assert.equal((await snap()).config.presets['Test pose'].Wrist,10);
    await page.click('[data-panel=timeline]');
    await page.click('#keyPose');
    await page.locator('#time').fill('2');
    await page.click('[data-panel=pose]');
    await page.selectOption('#preset','Rest');
    await page.click('[data-panel=timeline]');
    await page.click('#keyPose');
    await page.locator('#time').fill('1');
    await page.waitForFunction(()=>Math.abs(characterForge.snapshot().activePose.Wrist-5)<.2);
    await screenshot('advanced-timeline');
    await page.locator('#time').fill('0');
    await page.click('#playTake');
    await page.waitForFunction(()=>characterForge.snapshot().timelinePlaying&&characterForge.snapshot().activePose.Wrist<9);
    await page.click('#playTake');
    const advancedSetup=await download('#save');
    const structured=JSON.parse(advancedSetup);
    assert.equal(structured.keys.length,2);
    assert.equal(structured.wardrobe.pattern,'diamond');
    assert.equal(structured.presets['Test pose'].Torso,4);
    await page.selectOption('#asset','parts');
    await page.waitForFunction(()=>characterForge.snapshot().ready&&characterForge.snapshot().asset==='parts');
    await page.locator('#restore').setInputFiles({name:'take.json',mimeType:'application/json',buffer:advancedSetup});
    await page.waitForFunction(()=>characterForge.snapshot().ready&&characterForge.snapshot().asset==='rig');
    assert.equal((await snap()).enabledAccessories,2);
    assert.equal((await snap()).config.keys.length,2);
    check('Masked UV pattern, separate accessories, six joint controls, presets and timeline serialization',{maskPixels:garment.customizedPixels});
  }
  const bytes=await download('#export');
  const exported=glb(bytes);
  assert.equal(exported.skins[0].joints.length,advanced?7:5);
  assert.equal(exported.animations.length,advanced?2:1);
  if(advanced){
    const take=exported.animations.find(a=>a.name==='CharacterForge take');
    assert.equal(take.channels.length,6);
    assert.ok(exported.nodes.some(n=>n.extras?.accessoryId==='wristlet'));
    assert.ok(exported.nodes.some(n=>n.extras?.accessoryId==='pendant'));
    await writeFile(join(library,'v0.2.0/Mishellxy-customized-demo.glb'),bytes);
    await writeFile(join(library,'v0.2.0/Mishellxy-demo-setup.json'),JSON.stringify((await snap()).config,null,2)+String.fromCharCode(10));
  }
  check('Rig posing, skeletal overlay, playback and exported GLB', {sha256:sha(bytes),bytes:bytes.length});
  await page.close();

  const stage=await context.newPage();
  await stage.setViewportSize({width:768,height:768});
  monitor(stage);
  await stage.addScriptTag({content:await bundle('src/placement-probe.js')});
  const rig=advanced?bytes:await readFile(join(library,'v0.1.0/Mishellxy-seated-rig.glb'));
  if(advanced){
    const sample=await stage.evaluate(b64=>testClipReload(b64),rig.toString('base64'));
    assert.ok(Math.abs(sample.start-10)<.05&&Math.abs(sample.midpoint-5)<.05&&Math.abs(sample.nearEnd)<.1);
    assert.equal(sample.tracks,6);
    check('Reimported animation clip and measured interpolated wrist motion',sample);
  }
  const data=await stage.evaluate(b64=>testPlacement(b64),rig.toString('base64'));
  assert.equal(data.mounted.components.length,advanced?4:1);
  assert.ok(Math.abs(data.mounted.localBounds.size[1]-.97749)<.005);
  assert.equal(data.moved.worldPosition[0],.08);
  assert.equal(data.moved.worldPosition[1],.12);
  assert.ok(data.triangles>104579);
  assert.equal(data.pixels[3],255);
  assert.equal(data.disposal.geometries,advanced?4:1);
  await stage.screenshot({path:join(out,'loader-sandbox.png')});
  check('Shared WorldForge loader placed the rig in an isolated CharacterForge scene',
    {position:data.moved.worldPosition,pixel:data.pixels,triangles:data.triangles});
  assert.deepEqual(receipt.requests,[]);
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
}catch(error){
  receipt.errors.push(error.stack);
  throw error;
}finally{
  await writeFile(join(out,'studio-qa.json'),JSON.stringify(receipt,null,2)+'\n');
  await chrome.close();
}
