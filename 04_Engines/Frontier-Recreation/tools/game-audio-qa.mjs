import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const out='../../09_Verification/worldforge/game-audio/',file=resolve('dist/index.html');
const browser=await chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}});
page.setDefaultTimeout(10000);
const data={hash:createHash('sha256').update(readFileSync(file)).digest('hex'),errors:[],checks:{}};
page.on('pageerror',e=>{console.log(e.stack);data.errors.push(e.message)});
await page.addInitScript(()=>{
 const connect=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(to,...rest){
  if(to===this.context.destination){
   window.audioOut=this.context.createMediaStreamDestination();
   connect.call(this,audioOut);
   window.monitor=this.context.createAnalyser();connect.call(this,monitor)
  }
  return connect.call(this,to,...rest)
 }
});
const snap=async name=>{
 const s=await page.evaluate(()=>worldShell.motion.snapshot().audio);
 console.log(name,s.theme,s.counts,s.errors);data.checks[name]=s;return s
};
const wait=ms=>page.waitForTimeout(ms);
const spawn=async(position,yawDegrees=0,avatar='cat')=>page.evaluate(async([position,yawDegrees,avatar])=>{
 const c=worldShell.config();c.motion.spawn={position,yawDegrees,pitchDegrees:-6};await worldShell.configure(c);
 worldShell.motion.setAvatar(avatar);worldShell.motion.setMode(avatar==='cat'?'third':'first');
},[position,yawDegrees,avatar]);
const walk=async ms=>{await page.keyboard.down('w');await wait(ms);await page.keyboard.up('w')};
try{
 await page.goto(pathToFileURL(file).href);
 await page.waitForFunction(()=>window.worldShell?.stats().calls>0);
 data.gpu=await page.evaluate(()=>worldShell.capability.gpu);
 await page.click('[data-coat="cat"]');
 await page.waitForFunction(()=>worldShell.motion.snapshot().audio.ready);
 await snap('title');
 await page.evaluate(()=>{
  const stream=document.querySelector('#scene').captureStream(24);stream.addTrack(audioOut.stream.getAudioTracks()[0]);
  window.rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:3500000});
  window.chunks=[];rec.ondataavailable=e=>chunks.push(e.data);rec.start(1000);
 });
 await wait(1400);await page.click('#start-game');await wait(600);
 await page.keyboard.down('w');await wait(700);await page.keyboard.press('Space');await wait(1150);await page.keyboard.up('w');
 await page.keyboard.press('x');await wait(800);await snap('walk');
 await spawn([5.85,0,6],90);await wait(570);await page.keyboard.press('Space');await wait(1320);await snap('tag');
 await spawn([5.26,0,-8.25],90);await wait(600);await walk(3200);await snap('pool');
 await spawn([-1.99,0,-.54],0,'human');await wait(900);await page.keyboard.press('e');await wait(1250);await page.keyboard.press('e');await wait(600);await snap('kitchen');
 await spawn([-1.63,0,.54]);await wait(700);await page.keyboard.press('e');await wait(1400);await snap('toy');
 await spawn([0,0,9]);await wait(500);
 await page.keyboard.press('m');await page.click('[data-pause-tab="sound"]');
 await page.screenshot({path:out+'mixer.png'});
 const slider=async(k,value)=>page.locator('#mix-'+k).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},value);
 await slider('Music',0);await page.click('#pause-resume');await walk(900);await snap('noMusic');
 await page.keyboard.press('m');await page.click('[data-pause-tab="sound"]');await slider('Music',.52);await slider('Player',0);await page.click('#pause-resume');await walk(750);await snap('noPlayer');
 await page.keyboard.press('m');await page.click('[data-pause-tab="sound"]');await slider('Player',.78);await page.click('[data-pause-tab="game"]');await page.click('#pause-title');
 await page.click('#title-versus');await wait(3650);await walk(1700);await snap('versus');
 const b=await page.evaluate(()=>new Promise(resolve=>{
  rec.onstop=()=>{const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.readAsDataURL(new Blob(chunks))};rec.stop()
 }));
 writeFileSync(out+'gameplay.webm',Buffer.from(b,'base64'));
 await page.waitForFunction(()=>worldShell.activity().versus.state==='finished',null,{timeout:95000});
 await wait(400);const final=await snap('roundEnd');
 assert.ok(data.checks.noMusic.gains.Music<.001&&data.checks.noMusic.gains.Player>.5);
 assert.ok(data.checks.noPlayer.gains.Player<.001&&data.checks.noPlayer.gains.Music>.2);
 assert.equal(final.decoded,49);assert.deepEqual([...data.errors,...final.errors],[]);
 for(const k of ['impact','swim','door','toy','count','go','rush','finish'])assert.ok(final.counts[k]||k==='finish'&&final.counts.win,k);
 data.passed=true;
}finally{writeFileSync(out+'test.json',JSON.stringify(data,null,2));await browser.close()}
