import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const args=process.argv.slice(2);
const smoke=args.includes('--smoke');
const directory=resolve(args.find(arg=>!arg.startsWith('--'))??'../../09_Verification/worldforge/latest');
const artifact=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const requestedURL=pathToFileURL(artifact).href+'?quickplay=1';
const executablePath=process.env.WORLDSHELL_CHROME??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const viewport={width:1440,height:900};
const chromeArgs=['--disable-software-rasterizer'];
const receipt={schemaVersion:1,started:new Date().toISOString(),status:'running',profileDurationSeconds:smoke?0:60,
  artifact:'dist/index.html', command:'node tools/qualify.mjs',viewport,deviceScaleFactor:1,chromeArgs,checks:[],warnings:[],errors:[],requests:[],captures:[]};
const resource=()=>({
  timestamp:new Date().toISOString(),
  swap:execFileSync('sysctl',['vm.swapusage'],{encoding:'utf8'}).trim(),
  pressure:execFileSync('sysctl',['kern.memorystatus_vm_pressure_level'],{encoding:'utf8'}).trim(),
  memory:execFileSync('memory_pressure',['-Q'],{encoding:'utf8'}).trim(),
  pages:execFileSync('vm_stat',{encoding:'utf8'}).split('\n').filter(line=>
    /page size|Pages free|Pages active|Pages wired|Pages occupied by compressor/.test(line))
});
const disk=()=>execFileSync('df',['-h','.'],{encoding:'utf8'}).trim();
const close=(value,expected,tolerance=.002)=>assert.ok(Math.abs(value-expected)<tolerance,`${value} differs from ${expected}`);
const vector=(actual,expected,tolerance)=>{assert.equal(actual.length,expected.length);actual.forEach((v,i)=>close(v,expected[i],tolerance));};
const length=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
function check(name,detail){receipt.checks.push({name,detail});console.log('Pass:',name);}
const calm=page=>page.waitForTimeout(220);
const get=page=>page.evaluate(()=>window.worldShell.stats());

async function capture(page,name){
  await calm(page);
  const file=name+'.png';
  await page.screenshot({path:join(directory,file),animations:'disabled'});
  receipt.captures.push(file);
}

async function benchmark(page,name) {
  await page.selectOption('#quality',name);
  await page.waitForTimeout(2100);
  const memory=[resource()];
  const timer=setInterval(()=>memory.push(resource()),10000);
  try {
    const results=await page.evaluate(ms=>new Promise(resolve=>{
      const stamps=[], snapshots=[];
      const start=performance.now();
      let last=0, nextSample=0;
      function frame(now){
        if(last) stamps.push(now-last);
        last=now;
        if(now-start>=nextSample){snapshots.push(window.worldShell.stats());nextSample+=5000;}
        if(now-start<ms) requestAnimationFrame(frame);
        else resolve({stamps,snapshots,wall:now-start});
      }
      requestAnimationFrame(frame);
    }),60000);
    memory.push(resource());
    const sorted=results.stamps.toSorted((a,b)=>a-b);
    const percentile=f=>sorted[Math.floor((sorted.length-1)*f)];
    const snap=results.snapshots.at(-1);
    return {
      seconds:results.wall/1000, frames:sorted.length, fps:1000*sorted.length/results.stamps.reduce((sum,x)=>sum+x,0),
      p50Ms:percentile(.50),p95Ms:percentile(.95),p99Ms:percentile(.99),maxMs:sorted.at(-1),
      intervalsOver33Ms:sorted.filter(dt=>dt>1000/30).length,
      stats:snap,snapshots:results.snapshots,memory
    };
  } finally {clearInterval(timer);}
}

await mkdir(directory,{recursive:true});
let browser;
const pageErrors=[],consoleErrors=[];
try{
  receipt.artifactSha256=createHash('sha256').update(await readFile(artifact)).digest('hex');
  receipt.storageBefore=disk();
  receipt.memoryBefore=resource();
  browser=await chromium.launch({executablePath,args:chromeArgs});
  receipt.chrome=browser.version();
  const context=await browser.newContext({viewport,deviceScaleFactor:1,offline:true});
  await context.route(/^https?:\/\//,async route=>{
    receipt.requests.push(route.request().url());
    await route.abort();
  });
  const page=await context.newPage();
  page.on('pageerror',error=>pageErrors.push(error.message));
  page.on('console',message=>{
    if(message.type()==='error') consoleErrors.push(message.text());
    if(message.type()==='warning') receipt.warnings.push(message.text());
  });
  await page.goto(requestedURL);
  await page.waitForFunction(()=>window.worldShell||!document.querySelector('#error').hidden);
  const failure=await page.locator('#error').isVisible();
  if(failure) throw new Error(await page.locator('#error-message').textContent());
  const loaded=await page.evaluate(()=>({url:location.href,title:document.title,onLine:navigator.onLine,
    capabilities:worldShell.capability,config:worldShell.config(),station:worldShell.station(),asset:worldShell.asset()}));
  assert.equal(loaded.url,requestedURL);
  assert.match(loaded.title,/Frontier Ground/);
  assert.equal(loaded.onLine,false);
  assert.match(loaded.capabilities.gpu,/ANGLE Metal Renderer: Apple A18 Pro/);
  assert.match(loaded.capabilities.api,/WebGL 2/);
  assert.equal(loaded.capabilities.three,'187');
  assert.equal(await page.locator('#scene-title').textContent(),'Frontier Ground');
  receipt.platform={fileURL:true,title:loaded.title,network:loaded.onLine?'online':'offline',...loaded.capabilities};
  const frame=await page.evaluate(()=>worldShell.framebuffer());
  await writeFile(join(directory,'framebuffer.png'),Buffer.from(frame.png.split(',')[1],'base64'));
  assert.equal(frame.error,0);
  assert.ok(new Set(frame.samples.map(color=>color.join(','))).size>=14);
  receipt.captures.push('framebuffer.png');
  check('Three.js WebGL2 / hardware framebuffer',{size:frame.size,glError:frame.error,samples:frame.samples});
  await capture(page,'frontier-ground-overview');

  const asset=loaded.asset;
  vector(asset.localBounds.size,[2,2.6,2.4]);
  vector(asset.worldPosition,[0,.27,0]);
  vector(loaded.station.position,[0,0,0]);
  const materials=Object.fromEntries(asset.components.map(item=>[item.name,item.materials[0]]));
  assert.deepEqual(materials,{Footing:'Basalt',FoundationCap:'Brass',Mast:'Basalt',SurveyRing:'Brass',
    MeridianRing:'Ivory ceramic',SurveyCore:'Blue enamel',TopFiducial:'Ivory ceramic',OrientationVane:'Brass'});
  vector(asset.components.find(item=>item.name==='OrientationVane').position,[0,.56,1.2]);
  check('Fixture dimensions, orientation, semantic hierarchy and PBR assignments',{bounds:asset.localBounds,materials,
    orientationWitness:'OrientationVane projects along +Z',initialWorldPosition:asset.worldPosition});

  const initial=await get(page);
  const center={x:474,y:510};
  async function drag(button,deltaX,deltaY) {
    await page.mouse.move(center.x,center.y);
    await page.mouse.down({button});
    await page.mouse.move(center.x+deltaX,center.y+deltaY,{steps:8});
    await page.mouse.up({button});
    await calm(page);
  }
  await drag('left',87,-33);
  const orbited=await get(page);
  assert.ok(length(initial.camera,orbited.camera)>1);
  await page.mouse.wheel(0,-270);
  await calm(page);
  const zoomed=await get(page);
  assert.ok(length(zoomed.camera,zoomed.target)<length(orbited.camera,orbited.target));
  await drag('right',-59,25);
  const panned=await get(page);
  assert.ok(length(zoomed.target,panned.target)>.1);
  await page.click('#reset');
  vector((await get(page)).camera,initial.camera);
  await page.click('#explore');
  const walkStart=await get(page);
  await page.keyboard.down('W');
  await page.waitForTimeout(750);
  await page.keyboard.up('W');
  const walking=await get(page);
  assert.equal(walking.mode,'exploration');
  assert.ok(length(walkStart.camera,walking.camera)>.6);
  const ground=await page.evaluate(([x,,z])=>worldShell.heightAt(x,z),walking.camera);
  close(walking.camera[1]-ground,loaded.config.navigation.eyeHeight);
  await drag('left',28,-12);
  await page.keyboard.down('W');
  await page.waitForTimeout(380);
  await page.keyboard.up('W');
  const afterLook=await get(page);
  assert.ok(length(walking.camera,afterLook.camera)>.5);
  await page.click('#reset');
  vector((await get(page)).camera,initial.camera);
  check('Orbit, zoom, pan, reset and exploration',{initial:initial.camera,orbited:orbited.camera,zoomed:zoomed.camera,
    pannedTarget:panned.target,walkStart:walkStart.camera,walking:walking.camera,afterLook:afterLook.camera,eyeHeight:walking.camera[1]-ground});

  await page.selectOption('#view','station');
  await calm(page);
  await page.evaluate(()=>window.selectionEvent=null);
  await page.evaluate(()=>document.querySelector('#scene').addEventListener('worldshell:selectionchange',
    event=>window.selectionEvent=event.detail,{once:true}));
  const [px,py]=await page.evaluate(()=>worldShell.project(worldShell.asset().components.find(part=>part.name==='SurveyCore').position));
  await page.mouse.click(px,py);
  const selected=await page.evaluate(()=>({selection:worldShell.selection(),event:window.selectionEvent}));
  assert.equal(selected.selection?.name,'SurveyCore');
  assert.equal(selected.event?.id,selected.selection.id);
  assert.equal(selected.selection.highlighted,true);
  assert.match(await page.locator('#selection-data').textContent(),/Blue enamel/);
  await page.click('#isolate');
  assert.equal(await page.evaluate(()=>worldShell.asset().components.filter(m=>m.visible).length),1);
  await page.click('#isolate');
  assert.equal(await page.evaluate(()=>worldShell.asset().components.filter(m=>m.visible).length),8);
  const beforeFocus=(await get(page)).camera;
  await page.click('#focus');
  const focus=await get(page);
  assert.ok(length(beforeFocus,focus.camera)>.2);
  vector(focus.target,selected.selection.position,.01);
  await capture(page,'survey-component-inspection');
  await page.click('#clear');
  assert.equal(await page.evaluate(()=>worldShell.selection()),null);
  check('User pointer selects actual geometry; highlight, metadata, isolation, restoration and focus',{component:selected.selection,focus:focus.target});

  const shifted=await page.evaluate(async()=>{
    await worldShell.alternate();
    return worldShell.place({position:[4,0,-3], rotationDegrees:[0,90,0],scale:[1.2,.8,1.1],groundRelative:true});
  });
  assert.equal(shifted.sourceName,'Survey fixture B');
  assert.ok(shifted.components.some(node=>node.name==='Beacon'));
  const [wx,wy,wz]=shifted.components.find(node=>node.name==='OrientationVane').position;
  vector([wx,wy,wz],[4+1.1*.91,shifted.worldPosition[1]+.8*.29,-3]);
  vector(shifted.worldBounds.size,[1.1*(1.04+.78),.8*2.6,1.2*1.56]);
  const disposal=await page.evaluate(()=>worldShell.lastDisposal());
  assert.ok(disposal.geometries>=8&&disposal.materials>=4);
  const bad=await page.evaluate(async()=>{
    try{await worldShell.load('frontier-fixture','invalid-content');return false;}
    catch {return worldShell.asset()?.sourceName==='Survey fixture B';}
  });
  assert.ok(bad);
  const removed=await page.evaluate(()=>{
    const disposed=worldShell.remove();
    return {disposed,empty:worldShell.asset()===null};
  });
  assert.ok(removed.empty && removed.disposed.geometries>=8);
  await page.locator('#asset-options summary').click();
  await page.locator('#asset-file').setInputFiles(resolve('fixtures/survey-b.glb'));
  await page.waitForFunction(()=>worldShell.asset()?.sourceName==='survey-b.glb');
  await page.click('#restore');
  await page.waitForFunction(()=>worldShell.asset()?.sourceName==='Survey fixture A');
  await page.locator('#asset-options summary').click();
  vector((await page.evaluate(()=>worldShell.asset())).worldPosition,[0,.27,0]);
  check('GLB replacement, nonuniform scale, rotation, ground offset, disposal, rejected input, file import and restoration',
    {worldBounds:shifted.worldBounds,orientationPosition:[wx,wy,wz],disposal,removed});

  const regression=await page.evaluate(async()=>{
    const original=worldShell.config(), baseline=worldShell.population(), oldHeight=worldShell.heightAt(-15,19);
    const revised=structuredClone(original);
    revised.seed+=10;
    revised.revision='0.1.1';
    revised.environment.density=.55;
    revised.lighting.initial='afternoon';
    revised.size=[92,92];
    revised.integration.asset.position=[2,.35,-2];
    await worldShell.configure(revised);
    const changed={revision:worldShell.config().revision,seed:worldShell.config().seed,size:worldShell.config().size,
      population:worldShell.population(),height:worldShell.heightAt(-15,19),stats:worldShell.stats(),asset:worldShell.asset()};
    await worldShell.restore();
    return {baseline,oldHeight,changed,restored:worldShell.population(),restoredHeight:worldShell.heightAt(-15,19)};
  });
  assert.notDeepEqual(regression.baseline.sample,regression.changed.population.sample);
  assert.notEqual(regression.oldHeight,regression.changed.height);
  assert.equal(regression.changed.stats.light,'afternoon');
  assert.equal(regression.changed.population.counts.grass,Math.round(regression.baseline.counts.grass*.55));
  assert.deepEqual(regression.changed.size,[92,92]);
  vector(regression.changed.asset.worldPosition,[2,.35,-2]);
  const terrainAgnostic=await page.evaluate(async()=>{
    const indoor=worldShell.config();
    indoor.terrain.relief=0;
    indoor.terrain.meadow=indoor.terrain.shade=indoor.terrain.path='#6a6c70';
    indoor.atmosphere.enabled=false;
    indoor.atmosphere.horizon='#afaeb7';
    indoor.environment.population=[];
    indoor.camera.presets.edge={position:[48.7,2,0],target:[58,2,0]};
    await worldShell.configure(indoor);
    return {population:worldShell.population().counts,height:worldShell.heightAt(23,28),fixture:worldShell.asset().components.length};
  });
  assert.deepEqual(terrainAgnostic,{population:{},height:0,fixture:8});
  await page.selectOption('#view','edge');
  await page.click('#explore');
  await page.keyboard.down('W');
  await page.waitForTimeout(420);
  await page.keyboard.up('W');
  const edge=(await get(page)).camera;
  close(edge[0],48.75);
  close(edge[1],1.7);
  await page.evaluate(()=>worldShell.restore());
  assert.deepEqual(regression.restored,regression.baseline);
  assert.equal(regression.restoredHeight,regression.oldHeight);
  check('Seed, dimensions, density, lighting, asset placement and deterministic restoration through data',{canonical:regression.baseline.counts,
    revised:regression.changed.population.counts,seed:regression.changed.seed,revision:regression.changed.revision,
    heightAtWitness:[regression.oldHeight,regression.changed.height,regression.restoredHeight],
    flatStaging:terrainAgnostic, boundaryCamera:edge});

  await page.selectOption('#view','ridge');
  await page.selectOption('#light','afternoon');
  await capture(page,'frontier-ground-afternoon');
  await page.click('#toggle-diagnostics');
  await page.waitForFunction(()=>document.querySelector('#stats').textContent.includes('FPS'));
  assert.match(await page.locator('#stats').textContent(),/ANGLE Metal Renderer/);
  await page.click('#toggle-diagnostics');
  await page.click('#reset');
  await page.selectOption('#light','daylight');

  if(!smoke) {
    receipt.performance={};
    for(const name of ['performance','balanced','fidelity']){
      console.log('Measuring:',name);
      receipt.performance[name]=await benchmark(page,name);
      await writeFile(join(directory,'execution.json'),JSON.stringify(receipt,null,2)+'\n');
      const {fps,p95Ms,stats}=receipt.performance[name];
      console.log(name, fps.toFixed(1), 'FPS', p95Ms.toFixed(2),'ms p95',stats.triangles,'triangles');
    }
    const {performance,balanced,fidelity}=receipt.performance;
    for(const measurement of Object.values(receipt.performance)) assert.ok(measurement.seconds>=60 && measurement.frames>0);
    assert.ok(performance.stats.triangles<balanced.stats.triangles && balanced.stats.triangles<fidelity.stats.triangles);
    assert.ok(performance.stats.buffer[0]<balanced.stats.buffer[0] && balanced.stats.buffer[0]<fidelity.stats.buffer[0]);
    assert.ok(balanced.fps>=29.5,`Balanced target missed: ${balanced.fps.toFixed(1)} FPS.`);
    check('Sustained 60-second samples in all three profiles; Balanced approaches or exceeds 30 FPS',{fps:balanced.fps,p95Ms:balanced.p95Ms});
  }

  await page.selectOption('#quality','balanced');
  await page.setViewportSize({width:390,height:844});
  await capture(page,'frontier-ground-portrait');
  const portrait=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,buffer:worldShell.stats().buffer}));
  assert.equal(portrait.width,portrait.viewport);
  assert.deepEqual(portrait.buffer,[390,844]);
  check('Responsive portrait buffer and diagnostics toggle',{portrait,diagnostics:true});
  assert.deepEqual(receipt.requests,[]);
  assert.deepEqual(pageErrors,[]);
  assert.deepEqual(consoleErrors,[]);
  check('Offline file execution and clean application console',{blockedExternalAttempts:receipt.requests.length,offline:true});
  const canLose=await page.evaluate(()=>worldShell.loseContext());
  assert.ok(canLose);
  await page.waitForFunction(()=>worldShell.contextState()==='lost');
  assert.ok(await page.locator('#error').isVisible());
  await page.evaluate(()=>worldShell.dispose());
  check('Actual WebGL context loss detected; renderer and runtime disposal called',{context:'lost',fallback:'Visible renderer status and Reload control'});
  receipt.status='passed';
} catch(error) {
  receipt.status='failed';
  receipt.errors.push(error.stack??error.message);
  console.error(error);
  process.exitCode=1;
} finally {
  if(browser) await browser.close();
  receipt.pageErrors=pageErrors;
  receipt.consoleErrors=consoleErrors;
  receipt.storageAfter=disk();
  receipt.memoryAfter=resource();
  receipt.finished=new Date().toISOString();
  await writeFile(join(directory,'execution.json'),JSON.stringify(receipt,null,2)+'\n');
  console.log(receipt.status, directory);
}
