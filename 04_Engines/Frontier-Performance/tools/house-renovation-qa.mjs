import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]);
await mkdir(out,{recursive:true});
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),checks:[],errors:[]};
const browser=await chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
try{
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>receipt.errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')receipt.errors.push(m.text());});
  await page.goto(pathToFileURL(html).href+'?quickplay=1');
  await page.waitForFunction(()=>window.worldShell?.stats().calls>0);
  receipt.backend=await page.evaluate(()=>worldShell.capability.gpu);
  const shot=name=>page.screenshot({path:join(out,name+'.png')});
  const check=(label,value)=>{receipt.checks.push({label,value});console.log('PASS',label);};
  const configure=(options={})=>page.evaluate(async options=>{
    const config=worldShell.config();
    if(options.spawn)config.motion.spawn={position:options.spawn,yawDegrees:0,pitchDegrees:-6};
    if(options.fast)config.weather={cycleSeconds:16,minChangeSeconds:1,maxChangeSeconds:1.4};
    if(options.views){
      config.camera.zoom[0]=.65;
      Object.assign(config.camera.presets,options.views);
    }
    await worldShell.configure(config);
  },options);
  const node=async(name,property)=>{
    return page.evaluate(([name,property])=>{
      const node=worldShell.motion.characterAttachment().parent.getObjectByName(name);
      return property.split('.').reduce((value,key)=>value[key],node);
    },[name,property]);
  };

  await configure({spawn:[-5.25,0,-.54]});
  await page.evaluate(()=>worldShell.motion.setMode('first'));
  const hint=page.locator('#nearby-interaction');
  await page.waitForFunction(()=>document.querySelector('#nearby-interaction').textContent.includes('refrigerator'));
  assert.match(await hint.textContent(),/open/i);
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.selection()?.control?.phase==='active');
  await page.waitForFunction(()=>worldShell.motion.characterAttachment().parent.getObjectByName('Refrigerator door').parent.rotation.y>1.00);
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.selection()?.control?.phase==='ready');
  check('In-game E opens and closes the refrigerator',true);

  await configure({spawn:[-1.63,0,.54]});
  await page.evaluate(()=>{worldShell.motion.setAvatar('cat');worldShell.motion.setMode('third');});
  await page.waitForFunction(()=>document.querySelector('#nearby-interaction').textContent.includes('jingle ball'));
  await page.keyboard.press('e');
  await page.waitForFunction(()=>worldShell.selection()?.control?.phase==='active');
  const first=await node('Jingle ball','position.y');
  await page.waitForTimeout(360);
  assert.ok(Math.abs(await node('Jingle ball','position.y')-first)>.009);
  const family=await page.evaluate(()=>{
    const world=worldShell.motion.characterAttachment().parent;
    return ['Juniper','Pip','Clover'].map(name=>world.getObjectByName(name).position.toArray());
  });
  assert.ok(family.every(([x,,z])=>x> -3.2&&x< -1.5&&z>0&&z<1.12));
  check('Three indoor cats and an operable jingle ball',family);

  await configure({fast:true});
  await page.evaluate(()=>worldShell.motion.view('roof-garden'));
  await page.waitForFunction(()=>worldShell.stats().weather.streaks>20);
  const wet=await page.evaluate(()=>worldShell.stats().weather);
  await shot('rooftop-shower-weather');
  await page.waitForFunction(()=>worldShell.stats().weather.hour>19.5);
  const late=await page.evaluate(()=>worldShell.stats());
  await shot('rooftop-evening');
  await page.selectOption('#light','daylight');
  await page.waitForFunction(()=>worldShell.stats().light==='daylight'&&worldShell.stats().weather.streaks===0);
  check('Simulated clock advances, showers render, manual sunlight stops rain',{wet,late:late.weather});

  await configure({views:{
    'entry-interior':{position:[.18,1.8,2.43],target:[1.35,1.66,-.20],fov:72},
  }});
  await page.selectOption('#light','daylight');
  for(const name of ['kitchen','entry-interior','roof-garden']){
    await page.evaluate(name=>worldShell.motion.view(name),name);
    await page.waitForTimeout(200);
    await shot(name);
  }
  assert.equal((await page.evaluate(()=>worldShell.framebuffer())).error,0);
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
} catch(error) {
  receipt.errors.push(error.message);
  throw error;
} finally {
  await writeFile(join(out,'browser.json'),JSON.stringify(receipt,null,2)+'\n');
  await browser.close();
}
