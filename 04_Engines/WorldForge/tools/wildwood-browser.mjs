import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]??'../../09_Verification/worldforge/wildwood');
await mkdir(out,{recursive:true});
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),checks:[],errors:[]};
const browser=await chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
page.setDefaultTimeout(12000);
page.on('pageerror',e=>receipt.errors.push(e.message));
const shot=name=>page.screenshot({path:join(out,name+'.png')});
const open=async()=>{await page.goto(pathToFileURL(html).href);await page.waitForFunction(()=>window.worldShell);};
function pass(name,data){receipt.checks.push({name,data});console.log('PASS',name);}
const wait=ms=>page.waitForTimeout(ms);
const activity=()=>page.evaluate(()=>worldShell.activity());
async function spawn(position){
  await page.evaluate(async position=>{
    const config=worldShell.config();
    config.motion.spawn={position,yawDegrees:0,pitchDegrees:-5};
    await worldShell.configure(config);
  },position);
}
async function pick(species){
  await page.locator('#wildwood-picker summary').click();
  await page.click('#escape-'+species);
  await page.waitForFunction(species=>worldShell.activity().escape?.species===species,species);
}
try{
  await open();
  const initial=await activity(),baseline=initial.total;
  const sites=await page.evaluate(()=>worldShell.habitats());
  assert.equal(sites.filter(s=>s.kind==='burrow').length,8);
  assert.equal(sites.filter(s=>s.kind==='nest').length,12);
  assert.equal(sites.filter(s=>s.kind==='cave').length,3);
  await shot('wildwood-title');
  const start=sites.find(s=>s.id==='burrow-0');
  const end=sites.find(s=>s.id==='burrow-4');
  await spawn(start.position);
  await pick('rabbit');
  await page.locator('#escape-hud').waitFor({state:'visible'});
  assert.equal((await activity()).escape.hunters.length,2);
  assert.equal((await activity()).total,baseline);
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.activity().escape.transit==='burrow'&&worldShell.motion.snapshot().critterHidden);
  await page.waitForFunction(to=>{
    const s=worldShell.motion.snapshot();
    return !s.critterHidden&&Math.hypot(s.critter.position[0]-to[0],s.critter.position[2]-to[2])<.4;
  },end.position);
  await shot('rabbit-burrow');
  pass('Rabbit enters a linked burrow and appears at a physical perimeter exit',{start:start.position,end:end.position,population:baseline});

  await open();
  await pick('rabbit');
  await page.waitForFunction(()=>worldShell.activity().escape.hunted>=2,undefined,{timeout:36000});
  await page.waitForFunction(()=>worldShell.activity().escape.grace===0);
  await page.evaluate(()=>{
    window.hunterObserved=[];
    let last=worldShell.activity().escape.caught;
    const sample=()=>{
      const escape=worldShell.activity().escape;
      if(escape.caught!==last){window.hunterObserved.push(escape.hunters);last=escape.caught;}
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2]);
  const keys=new Set();
  try{
    for(let i=0;i<88;i++){
      const state=await page.evaluate(()=>({a:worldShell.activity().escape,p:worldShell.motion.snapshot().critter.position}));
      if(state.a.caught>0)break;
      const p=state.p;
      const cat=state.a.hunters.reduce((a,b)=>near(p,a.position)<near(p,b.position)?a:b);
      const dx=cat.position[0]-p[0],dz=cat.position[2]-p[2];
      const wanted=new Set();
      if(Math.abs(dx)>.28)wanted.add(dx<0?'a':'d');
      if(Math.abs(dz)>.28)wanted.add(dz<0?'w':'s');
      for(const key of keys)if(!wanted.has(key)){await page.keyboard.up(key);keys.delete(key);}
      for(const key of wanted)if(!keys.has(key)){await page.keyboard.down(key);keys.add(key);}
      await wait(120);
    }
  }finally{for(const key of keys)await page.keyboard.up(key);}
  await page.waitForFunction(()=>worldShell.activity().escape.transit==='tag');
  assert.ok((await activity()).confetti>=112);
  assert.ok(await page.evaluate(()=>hunterObserved.at(-1)?.some(cat=>cat.striking&&cat.swipe>.14)));
  await shot('rabbit-confetti');
  await page.waitForFunction(()=>worldShell.activity().escape.transit===null&&!worldShell.motion.snapshot().critterHidden);
  assert.equal((await activity()).total,baseline);
  pass('The rabbit catch occurs during a real hunter swipe, with confetti and respawn',(await activity()).escape);

  await open();
  const tree=sites.find(s=>s.kind==='tree');
  const base=[tree.position[0],0,tree.position[2]+.56];
  await spawn(base);
  await pick('squirrel');
  await page.waitForFunction(()=>worldShell.activity().escape.action==='Climb to the nest');
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.motion.snapshot().critter.state==='traversing');
  await page.waitForFunction(()=>worldShell.activity().escape.kind==='nest'&&
    worldShell.motion.snapshot().critter.state==='grounded');
  await shot('squirrel-nest');
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.activity().escape.action==='Climb to the nest'&&
    worldShell.motion.snapshot().critter.state==='grounded');
  pass('Squirrel reaches a nest from the trunk and descends with E',tree.position);
  // Return to the initial approach to check the existing manual climb as well.
  await open();await spawn(base);await pick('squirrel');
  await page.keyboard.down('w');await page.keyboard.down('Space');
  try{await page.waitForFunction(y=>worldShell.motion.snapshot().critter.position[1]>y,tree.position[1]-1.2);}
  finally{await page.keyboard.up('Space');await page.keyboard.up('w');}
  assert.equal((await activity()).total,baseline);
  await shot('squirrel-canopy');
  pass('Squirrel climbs a perimeter tree under actual keyboard input',tree.position);

  await open();
  const nest=sites.find(s=>s.kind==='nest');
  await spawn([nest.position[0],nest.position[1]+.65,nest.position[2]+1.60]);
  await pick('bird');
  await page.keyboard.down('w');
  try{await page.waitForFunction(()=>worldShell.activity().escape.action==='Land in the nest');}
  finally{await page.keyboard.up('w');}
  assert.equal((await activity()).total,baseline);
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.activity().escape.kind==='nest'&&worldShell.motion.snapshot().bird.state==='perched');
  await shot('bluebird-nest');
  await page.keyboard.down('Space');
  try{await page.waitForFunction(y=>worldShell.motion.snapshot().critter.position[1]>y+1,nest.position[1]);}
  finally{await page.keyboard.up('Space');}
  pass('Bird can enter a raised nest and relaunch while two cats hunt below',nest.position);
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
}catch(error){
  receipt.errors.push(error.message);
  receipt.state=await page.evaluate(()=>({motion:window.worldShell?.motion.snapshot(),escape:window.worldShell?.activity().escape})).catch(()=>null);
  throw error;
}finally{
  await writeFile(join(out,'browser.json'),JSON.stringify(receipt,null,2)+'\n');
  await browser.close();
}
