import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const baseline=resolve(process.argv[2]);
const output=resolve(process.argv[3]);
const update=resolve('dist/index.html');
const durationMs=60000;
const digest=async file=>createHash('sha256').update(await readFile(file)).digest('hex');
const sys=(command,...args)=>execFileSync(command,args,{encoding:'utf8'}).trim();
const receipt={
  started:new Date().toISOString(),status:'running',view:[1440,900],profile:'balanced',deviceScaleFactor:1,
  description:'Three serial isolated Chrome contexts, same compiled scene for matched Director measurements, followed by a live input circuit.',
  sessions:{},errors:[]
};
await mkdir(output,{recursive:true});
let browser;
async function resource(devtools){
  const info=await devtools.send('SystemInfo.getProcessInfo');
  const processes=info.processInfo.map(item=>({pid:item.id,type:item.type}));
  let reported={};
  try{
    const ids=processes.map(item=>item.pid).filter(Number.isInteger).join(',');
    reported=Object.fromEntries(sys('ps','-p',ids,'-o','pid=,rss=').split('\n').map(line=>line.trim().split(/\s+/).map(Number)));
  } catch {/* Process turnover may leave a particular sample without RSS. */}
  return {
    at:new Date().toISOString(),swap:sys('sysctl','vm.swapusage'),pressure:sys('sysctl','kern.memorystatus_vm_pressure_level'),
    memory:sys('memory_pressure','-Q'),processRssKiB:processes.filter(item=>Number.isFinite(reported[item.pid]))
      .map(item=>({type:item.type,rss:reported[item.pid]})),
  };
}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function run(label,artifact,active,browserSession){
  const context=await browser.newContext({viewport:{width:1440,height:900},offline:true,deviceScaleFactor:1,reducedMotion:'no-preference'});
  const external=[];
  await context.route(/^https?:\/\//,async route=>{external.push(route.request().url());await route.abort();});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(pathToFileURL(artifact).href+'?quickplay=1');
  await page.waitForFunction(()=>window.worldShell);
  const cdp=await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  const original=await page.evaluate(()=>worldShell.stats());
  const capabilities=await page.evaluate(()=>worldShell.capability);
  assert.deepEqual(original.camera.map(x=>Math.round(x*100)),[1300,750,1700]);
  assert.deepEqual(original.buffer,[1440,900]);
  assert.equal(original.profile,'balanced');
  assert.match(capabilities.gpu,/Apple A18 Pro/);
  if(active){
    await page.click('#explore');
    await page.keyboard.press('r');
  }
  await sleep(2000);
  const memory=[await resource(browserSession)];
  const timer=setInterval(()=>{void resource(browserSession).then(sample=>memory.push(sample)).catch(()=>{});},10000);
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(item=>[item.name,item.value]));
  const before=await metrics();
  const samples=page.evaluate(ms=>new Promise(resolve=>{
    const intervals=[],scenes=[];
    let start=null, previous=null, next=0;
    function frame(now){
      if(start===null) start=now;
      if(previous!==null) intervals.push(now-previous);
      previous=now;
      if(now-start>=next){
        const frame=worldShell.stats();
        scenes.push({at:now-start,frame,player:worldShell.motion?.snapshot().player??null});
        next+=3000;
      }
      if(now-start<ms) requestAnimationFrame(frame);
      else resolve({intervals,scenes,elapsed:now-start});
    }
    requestAnimationFrame(frame);
  }),durationMs);
  let stopped=false;
  const circuit=active?(async()=>{
    const cycle=['w','d','s','a'];
    for(let n=0;!stopped;n++){
      const key=cycle[n%4];
      await page.keyboard.down(key);
      if(n%6===0) await page.keyboard.press('Space');
      await sleep(700);
      await page.keyboard.up(key);
      await sleep(220);
    }
  })():Promise.resolve();
  try{
    const {intervals,scenes,elapsed}=await samples;
    stopped=true;
    await circuit;
    const after=await metrics();
    memory.push(await resource(browserSession));
    const sorted=intervals.toSorted((a,b)=>a-b);
    const quantile=p=>sorted[Math.floor((sorted.length-1)*p)];
    const last=scenes.at(-1);
    assert.ok(elapsed>=durationMs&&sorted.length>1600);
    assert.deepEqual(external,[]);
    assert.deepEqual(errors,[]);
    if(active) for(const property of ['steps','jumps','landings']) assert.ok(last.player[property]>0);
    return {
      label,artifactSha256:await digest(artifact),capabilities,seconds:elapsed/1000,frames:sorted.length,
      fps:1000*sorted.length/intervals.reduce((a,b)=>a+b,0),p50Ms:quantile(.50),p95Ms:quantile(.95),p99Ms:quantile(.99),
      over33ms:sorted.filter(n=>n>1000/30).length,maxMs:sorted.at(-1),
      render:{calls:last.frame.calls,triangles:last.frame.triangles,buffer:last.frame.buffer},
      scriptDurationDeltaSeconds:after.ScriptDuration-before.ScriptDuration,
      taskDurationDeltaSeconds:after.TaskDuration-before.TaskDuration,
      usedJsHeapBytes:after.JSHeapUsedSize,memory,scenes,externalRequests:external,pageErrors:errors
    };
  } finally {
    stopped=true;
    clearInterval(timer);
    await circuit.catch(()=>{});
    await context.close();
  }
}
try{
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--disable-software-rasterizer']});
  receipt.chrome=browser.version();
  const browserSession=await browser.newBrowserCDPSession();
  for(const [label,file,active] of [['worldshellBaseline',baseline,false],['motionDirector',update,false],['motionLive',update,true]]){
    console.log('Measuring',label);
    const result=await run(label,file,active,browserSession);
    receipt.sessions[label]=result;
    console.log(label,result.fps.toFixed(2),'FPS',result.p95Ms.toFixed(2),'ms p95',result.render.triangles,'triangles');
    await writeFile(join(output,'performance.json'),JSON.stringify(receipt,null,2)+'\n');
  }
  const {worldshellBaseline,motionDirector,motionLive}=receipt.sessions;
  assert.equal(worldshellBaseline.render.triangles,motionDirector.render.triangles);
  assert.equal(worldshellBaseline.render.calls,motionDirector.render.calls);
  assert.ok(motionDirector.fps>=worldshellBaseline.fps*.95&&motionLive.fps>=29.5);
  receipt.status='passed';
}catch(error){
  receipt.status='failed';
  receipt.errors.push(error.stack??error.message);
  console.error(error);
  process.exitCode=1;
} finally {
  if(browser) await browser.close();
  receipt.finished=new Date().toISOString();
  await writeFile(join(output,'performance.json'),JSON.stringify(receipt,null,2)+'\n');
}
