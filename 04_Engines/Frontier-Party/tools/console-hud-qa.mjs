import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]);
await mkdir(out,{recursive:true});
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),errors:[],checks:[]};
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--disable-software-rasterizer']});
try{
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
  page.setDefaultTimeout(8500);
  page.on('pageerror',error=>receipt.errors.push(error.message));
  page.on('console',m=>{if(m.type()==='error')receipt.errors.push(m.text());});
  await page.goto(pathToFileURL(html).href);
  await page.click('#start-game');
  const snap=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const shot=name=>page.screenshot({path:join(out,name+'.png')});
  const pause=ms=>page.waitForTimeout(ms);
  await page.waitForFunction(()=>worldShell.motion.snapshot().catVisible);
  assert.ok(await page.isVisible('#chase'));
  assert.ok(await page.isVisible('#hud-menu'));
  assert.equal(await page.isVisible('.inspector'),false);
  assert.equal(await page.isVisible('.navigation'),false);
  assert.equal(await page.isVisible('#quality'),false);
  await pause(520);
  await shot('game-hud');
  await page.keyboard.press('m');
  assert.ok(await page.isVisible('#pause-screen'));
  await shot('pause-game');
  await page.click('[data-pause-tab=settings]');
  assert.ok(await page.isVisible('#quality'));
  await page.selectOption('#quality','performance');
  await page.waitForFunction(()=>worldShell.stats().profile==='performance');
  await page.check('#reduced-motion');
  assert.equal((await snap()).settings.reducedMotion,true);
  await shot('pause-settings');
  await page.click('[data-pause-tab=camera]');
  await page.click('#cat-close');
  assert.equal((await snap()).closeUp,true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#pause-screen'),false);
  receipt.checks.push('Compact HUD, pause and resume keys, working graphics and accessibility settings, camera tab');

  async function spawn(position,face){
    await page.evaluate(async({position,face})=>{
      const config=worldShell.config();
      config.motion.spawn={position,yawDegrees:0,pitchDegrees:-2};
      config.camera.presets.face=face;
      await worldShell.configure(config);
      worldShell.motion.setAvatar('cat');
    },{position,face});
    await pause(400);
  }
  await spawn([0,0,9],{position:[0,.60,6.6],target:[0,.52,8.6],fov:57});
  await page.evaluate(()=>{worldShell.motion.view('face');worldShell.motion.setMode('flight');});
  await pause(390);
  const before=await snap();
  await page.evaluate(()=>{
    window.flightClearances=[];
    const trace=()=>{
      const state=worldShell.motion.snapshot();
      window.flightClearances.push(state.cameraCatClearance);
      requestAnimationFrame(trace);
    };
    requestAnimationFrame(trace);
  });
  await page.keyboard.down('w');
  let closest;
  try{
    await page.waitForFunction(()=>worldShell.motion.snapshot().cameraContact===true);
    closest=await snap();
  }finally{await page.keyboard.up('w');}
  const after=await snap();
  assert.ok(closest.cameraCatClearance>=-.005,JSON.stringify(closest.cameraCatClearance));
  assert.ok(after.cameraCatClearance>=-.005&&after.camera[2]>before.camera[2]+.45);
  const minimum=await page.evaluate(()=>Math.min(...window.flightClearances.filter(Number.isFinite)));
  assert.ok(minimum>=-.005,JSON.stringify({minimum,after:after.camera}));
  receipt.flight={before:before.camera,contact:closest.camera,after:after.camera,minimum};
  await shot('face-safe-flight');
  receipt.checks.push('Flight swept into face from the front and stopped outside the cat and clipping plane');

  const wall=[-15.34,0,2.88], view={position:[-13.1,1.05,3.11],target:[-15.34,.65,1.5]};
  await spawn(wall,view);
  await page.keyboard.down('w');
  await pause(800);
  await page.keyboard.up('w');
  const atWall=await snap();
  const headZ=await page.evaluate(()=>{
    let closest=Infinity;
    const head=worldShell.motion.characterAttachment().getObjectByName('Head');
    head.traverse(node=>{
      const attr=node.geometry?.attributes.position;
      if(!attr||!node.visible)return;
      const m=node.matrixWorld.elements;
      for(let i=0;i<attr.count;i++)closest=Math.min(closest,m[2]*attr.getX(i)+m[6]*attr.getY(i)+m[10]*attr.getZ(i)+m[14]);
    });
    return closest;
  });
  assert.ok(atWall.player.position[2]>=1.70&&headZ>=1.19,JSON.stringify({position:atWall.player.position,headZ}));
  assert.ok(atWall.climbTarget);
  receipt.wall={position:atWall.player.position,headZ,wallZ:1.21};
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>worldShell.motion.snapshot().player.gait==='climb'&&
    worldShell.motion.snapshot().player.position[1]>1.4);
  await shot('climb');
  await page.waitForFunction(()=>{const p=worldShell.motion.snapshot().player;return p.grounded&&p.position[1]>3.8;});
  receipt.tapFinish=(await snap()).player.position;

  await spawn(wall,view);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>worldShell.motion.snapshot().climbTarget&&worldShell.motion.snapshot().player.position[2]<1.9);
  await page.keyboard.down('Space');
  try {
    await page.waitForFunction(()=>{const p=worldShell.motion.snapshot().player;return p.gait==='climb'&&p.position[1]>1.4;});
    receipt.holdClimb=(await snap()).player.position;
    assert.ok(Math.abs(receipt.holdClimb[0]-wall[0])<.2);
  }finally{await page.keyboard.up('Space');await page.keyboard.up('w');}
  receipt.checks.push('Walking stops the cat’s head before the tower wall, a Space tap latches, and holding Space still climbs');
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
  console.log('PASS',receipt.checks,receipt.flight,receipt.wall);
}catch(error){
  receipt.errors.push(error.message);
  receipt.state=await browser.contexts()[0].pages()[0].evaluate(()=>window.worldShell?.motion.snapshot()).catch(()=>null);
  throw error;
}finally{
  await writeFile(join(out,'console-hud.json'),JSON.stringify(receipt,null,2));
  await browser.close();
}
