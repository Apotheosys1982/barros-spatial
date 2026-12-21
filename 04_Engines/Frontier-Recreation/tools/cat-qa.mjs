import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const project=resolve('.');
const out=process.argv[2]?resolve(process.argv[2]):await mkdtemp(join(tmpdir(),'frontier-cat-'));
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']});
const receipt={passed:[],errors:[],chrome:browser.version(),offline:true};
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce'});
  page.on('pageerror',e=>receipt.errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error')receipt.errors.push(msg.text());});
  const external=[];
  await page.route(/^https?:\/\//,async route=>{external.push(route.request().url());await route.abort();});
  const uri=pathToFileURL(resolve(process.env.WORLDSHELL_HTML??join(project,'dist/index.html')));
  uri.searchParams.set('avatar','cat');
  await page.goto(uri.href+(uri.search?'&':'?')+'quickplay=1');
  await page.waitForFunction(()=>window.worldShell?.motion.snapshot().catVisible);
  const get=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const pause=ms=>page.waitForTimeout(ms);
  const press=key=>page.keyboard.press(key);
  const shot=name=>page.screenshot({path:join(out,name+'.png')});
  async function until(test,label,timeout=5200){
    try {await page.waitForFunction(test,undefined,{timeout});}
    catch(e){console.error(label,await get());throw e;}
  }
  function pass(name,detail){receipt.passed.push({name,detail});console.log('PASS',name,JSON.stringify(detail));}
  async function hold(keys,body){
    for(const key of keys) await page.keyboard.down(key);
    try{return await body();} finally{for(const key of keys.reverse()) await page.keyboard.up(key);}
  }
  async function locked(){
    if(await page.evaluate(()=>!document.pointerLockElement)) await page.mouse.click(725,451);
    await until(()=>document.pointerLockElement===document.querySelector('canvas')&&
      document.querySelector('#capture').textContent==='Release mouse','Pointer lock and input reset');
  }
  async function spawn(position,yaw,mode='third',pitch=-8){
    await press('Escape');
    await until(()=>document.pointerLockElement===null,'Esc release');
    await page.evaluate(async({position,yaw,pitch})=>{
      const scene=worldShell.config();
      scene.motion.spawn={position,yawDegrees:yaw,pitchDegrees:pitch};
      await worldShell.configure(scene);
    },{position,yaw,pitch});
    await page.selectOption('#avatar','cat');
    assert.equal((await get()).avatar,'cat');
    if(mode==='first') await page.click('#explore');
    await press('r');
    await pause(580);
    await locked();
    await pause(175);
  }
  await pause(650);
  receipt.renderer=await page.evaluate(()=>worldShell.capability.gpu);
  assert.match(receipt.renderer,/ANGLE.*Metal/);
  assert.equal(await page.locator('#avatar').inputValue(),'cat');
  const count=await page.evaluate(()=>{
    let count=0;
    worldShell.motion.characterAttachment().getObjectByName('Frontier Cat').traverse(obj=>{if(obj.isMesh) count++;});
    return count;
  });
  assert.equal((await get()).coat,'lynx');
  const triangles=await page.evaluate(()=>{
    let count=0;
    worldShell.motion.characterAttachment().traverseVisible(node=>{
      if(node.isMesh) count+=(node.geometry.index??node.geometry.attributes.position).count/3;
    });
    return count;
  });
  assert.ok(count>=20&&triangles>10000);
  await shot('cat-third-person');
  await locked();
  await page.mouse.move(725-935,508,{steps:14});
  await pause(650);
  await page.mouse.move(725,451,{steps:14});
  await pause(350);
  await page.mouse.move(725+940,460,{steps:18});
  await pause(740);
  await shot('cat-portrait');
  await page.mouse.move(725,451,{steps:18});
  await pause(300);
  await press('Escape');
  await until(()=>document.pointerLockElement===null,'Release after portrait');
  const initial=await get();
  await page.click('#explore');
  await pause(680);
  const first=await get();
  assert.equal(first.mode,'first');
  assert.equal(first.catVisible,false);
  assert.ok(Math.abs(first.camera[1]-first.player.position[1]-.47)<.025);
  assert.deepEqual(initial.player.position,first.player.position);
  await press('r');
  await locked();
  await hold(['w'],()=>page.waitForFunction(start=>worldShell.motion.snapshot().player.position[2]<start-.9,
    initial.player.position[2],{timeout:2000}));
  await press('v');
  await pause(560);
  assert.equal((await get()).catVisible,true);
  pass('3D model and first/third-person controls',count);

  await spawn([0,0,3.79],0,'third',0);
  await press('e');
  await until(()=>worldShell.selection()?.control?.open===true,'Cat opens the cabin door in third person');
  pass('Third-person cat uses E at the front door',true);

  await spawn([0,0,3.80],0,'first',0);
  await press('e');
  await until(()=>worldShell.selection()?.control?.open===true,'Cat opens the cabin door');
  await pause(550);
  await hold(['w'],()=>until(()=>worldShell.motion.snapshot().player.position[2]<1.70,'Cat walks into cabin'));
  await pause(210);
  pass('Cat uses E and walks into the cabin',(await get()).player.position);

  await spawn([5.25,0,1.50],90);
  await hold(['w'],()=>until(()=>worldShell.motion.snapshot().player.position[0]<3.94,'Reach cabin wall'));
  await hold(['w','Space'],async()=>{
    await until(()=>{const p=worldShell.motion.snapshot().player;return p.gait==='climb'&&p.position[1]>1;},'Starts climbing');
    await shot('cat-wall');
    await until(()=>{const p=worldShell.motion.snapshot().player;return p.position[0]<2.75&&p.position[1]>5.8&&p.grounded;},'Climbs onto the flat roof');
  });
  await pause(330);
  const roof=(await get()).player.position;
  await shot('cat-on-roof');
  await hold(['w'],()=>until(()=>{const p=worldShell.motion.snapshot().player;return p.position[0]<.98&&p.position[1]>5.8&&p.grounded;},'Walks across the roof'));
  pass('House climb and walkable flat roof',{eave:roof,roof:(await get()).player.position});

  await spawn([5.18,0,-8.25],90);
  await hold(['w'],()=>until(()=>{const p=worldShell.motion.snapshot().player;return p.gait==='swim'&&p.position[0]<1.65;},'Swim out from stairs'));
  await pause(575);
  const surface=(await get()).player;
  assert.ok(surface.position[1]>-.65&&surface.position[1]<-.27,JSON.stringify(surface.position));
  await shot('cat-swimming');
  await hold(['Control'],()=>pause(640));
  const afloat=(await get()).player;
  assert.equal(afloat.gait,'swim');
  assert.equal(afloat.grounded,false);
  assert.ok(Math.abs(afloat.position[1]-surface.position[1])<.065,JSON.stringify(afloat.position));
  await hold(['w'],()=>until(()=>worldShell.motion.snapshot().player.position[0]<-3.83,'Swim to retaining wall',6700));
  await hold(['w','Space'],()=>until(()=>{const p=worldShell.motion.snapshot().player;return p.position[0]<-4.62&&p.grounded&&p.position[1]>.055;},'Climb out over pool coping'));
  pass('Surface swimming, treading water and climbing out onto patio',{surface:surface.position,patio:(await get()).player.position});

  const [treeX,,treeZ]=await page.evaluate(()=>worldShell.environmentalEntities('fir').find(t=>{
    const [x,y,z]=t.position;return Math.abs(x)<35&&Math.abs(z)<35&&Math.hypot(x,z)>18&&Math.abs(worldShell.heightAt(x+1.25,z)-y)<.24;
  }).position);
  await spawn([treeX+1.25,0,treeZ],90);
  const beforeTree=await get();
  await hold(['w'],()=>page.waitForFunction(x=>worldShell.motion.snapshot().player.position[0]<x+.83,treeX,{timeout:2500}));
  await hold(['w','Space'],()=>until(()=>{const p=worldShell.motion.snapshot().player;return p.gait==='climb'&&p.position[1]>worldShell.heightAt(p.position[0],p.position[2])+1.25;},'Climb a tree'));
  assert.ok((await get()).player.position[1]>beforeTree.player.position[1]+1);
  pass('Climb a tree trunk',(await get()).player.position);

  await press('Escape');
  await until(()=>document.pointerLockElement===null,'Release mouse');
  await page.selectOption('#avatar','human');
  const human=await get();
  assert.equal(human.avatar,'human');
  assert.equal(human.catVisible,false);
  assert.equal(human.player.height,1.82);
  assert.equal(await page.locator('#error').isVisible(),false);
  assert.deepEqual(receipt.errors,[]);
  assert.deepEqual(external,[]);
  pass('Human mode and offline runtime preserved',human.player.height);
} catch(e){receipt.errors.push(e.stack??e.message);console.error(e);process.exitCode=1;}
finally {
  await writeFile(join(out,'cat-qa.json'),JSON.stringify(receipt,null,2)+'\n');
  console.log(out);
  await browser.close();
}

