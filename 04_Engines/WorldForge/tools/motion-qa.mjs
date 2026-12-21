import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const output=resolve(process.argv[2]??'../../09_Verification/motionforge/latest');
const artifact=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const url=pathToFileURL(artifact).href+'?quickplay=1';
const viewport={width:1440,height:900};
const receipt={started:new Date().toISOString(),status:'running',viewport,offline:true,checks:[],errors:[],
  consoleErrors:[],captureWarnings:[],externalRequests:[],screenshots:[]};
function check(name,detail){
  receipt.checks.push({name,detail});
  console.log('Pass:',name);
}
const distance=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));
const close=(value,wanted,tolerance=.04)=>assert.ok(Math.abs(value-wanted)<tolerance,`${value} != ${wanted}`);
await mkdir(output,{recursive:true});
let browser;

try {
  receipt.sha256=createHash('sha256').update(await readFile(artifact)).digest('hex');
  browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--disable-software-rasterizer']});
  receipt.chrome=browser.version();
  const context=await browser.newContext({viewport,deviceScaleFactor:1,offline:true,reducedMotion:'no-preference'});
  await context.route(/^https?:\/\//,async route=>{receipt.externalRequests.push(route.request().url());await route.abort();});
  const page=await context.newPage();
  page.on('pageerror',error=>receipt.consoleErrors.push(error.message));
  page.on('console',message=>{
    if(message.type()==='error') receipt.consoleErrors.push(message.text());
    if(message.type()==='warning') receipt.captureWarnings.push(message.text());
  });
  const snapshot=()=>page.evaluate(()=>worldShell.motion.snapshot());
  const settle=(ms=450)=>page.waitForTimeout(ms);
  const hold=async (key,ms)=>{
    await page.keyboard.down(key);
    await settle(ms);
    const pressed=await snapshot();
    await page.keyboard.up(key);
    return pressed;
  };
  const photo=async name=>{
    const file=name+'.png';
    await page.screenshot({path:join(output,file)});
    receipt.screenshots.push(file);
  };
  async function drag(x,y,dx,dy){
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dx,y+dy,{steps:5});
    await page.mouse.up();
    await settle(150);
  }
  const surveyScene=JSON.parse(await readFile(new URL('../fixtures/survey-scene.json',import.meta.url)));
  const restoreSurvey=()=>page.evaluate(config=>worldShell.configure(config),surveyScene);
  await page.goto(url);
  await page.waitForFunction(()=>window.worldShell?.motion||!document.getElementById('error').hidden);
  if(await page.locator('#error').isVisible()) throw new Error(await page.locator('#error-message').innerText());
  await restoreSurvey();
  const render=await page.evaluate(()=>({info:worldShell.capability,frame:worldShell.framebuffer().samples,
    network:navigator.onLine,title:document.title}));
  assert.match(render.title,/Frontier Ground/);
  assert.equal(render.network,false);
  assert.match(render.info.gpu,/ANGLE Metal Renderer: Apple A18 Pro/);
  assert.ok(new Set(render.frame.map(pixel=>pixel.join(','))).size>12);
  check('Offline hardware render',{title:render.title,backend:render.info.gpu,samples:render.frame.length});

  const invalid=await page.evaluate(()=>{
    const config=worldShell.config();
    config.motion.simulation.hz=0;
    return worldShell.configure(config).then(()=>false,()=>worldShell.motion.snapshot().mode==='director');
  });
  assert.ok(invalid);
  check('Invalid motion configuration is rejected before replacing the live scene',{badHz:0});
  const director=await snapshot();
  assert.equal(director.mode,'director');
  await page.click('#save-view');
  await page.selectOption('#view','ridge');
  assert.ok(distance((await snapshot()).camera,director.camera)>2);
  await page.selectOption('#view','Saved viewpoint');
  assert.ok(distance((await snapshot()).camera,director.camera)<.05);
  await drag(460,460,67,-23);
  assert.ok(distance((await snapshot()).camera,director.camera)>.6);
  await page.click('#reset');
  await page.locator('#scene').focus();
  const directorStart=await page.evaluate(()=>worldShell.stats());
  await hold('w',350);
  const directorMoved=await page.evaluate(()=>worldShell.stats());
  assert.ok(distance(directorStart.camera,directorMoved.camera)>1);
  close(distance(directorStart.target,directorMoved.target),distance(directorStart.camera,directorMoved.camera),.01);
  await page.click('#reset');
  check('Director WASD, orbit and saved world-space viewpoint',{saved:director.camera,restored:(await snapshot()).camera,
    pan:distance(directorStart.camera,directorMoved.camera)});

  await page.click('#explore');
  await page.keyboard.press('r');
  await settle();
  const start=await snapshot();
  assert.equal(start.mode,'first');
  assert.equal(start.player.grounded,true);
  close(start.camera[1]-start.player.position[1],1.68);
  const walk=await hold('w',550);
  assert.ok(distance(walk.player.position,start.player.position)>1.2);
  assert.equal(walk.player.gait,'walk');
  assert.ok(walk.player.steps>=2);
  await settle();
  const brake=await snapshot();
  assert.ok(Math.hypot(...brake.player.velocity)<.03);
  await page.keyboard.down('Shift');
  const sprint=await hold('w',750);
  await page.keyboard.up('Shift');
  assert.ok(Math.hypot(...sprint.player.velocity)>6.5);
  assert.ok(sprint.fov>70);
  await settle();
  await page.keyboard.press('r');
  await settle();
  const preJump=await snapshot();
  await page.keyboard.press('Space');
  await settle(220);
  const inAir=await snapshot();
  assert.equal(inAir.player.grounded,false);
  assert.ok(inAir.player.position[1]-preJump.player.position[1]>.52);
  await settle(440);
  const landed=await snapshot();
  assert.ok(landed.player.grounded&&landed.player.landings===preJump.player.landings+1);
  const crouched=await hold('Control',410);
  close(crouched.player.height,1.16);
  assert.ok(crouched.camera[1]-crouched.player.position[1]<1.16);
  await settle();
  const look=await snapshot();
  await drag(455,460,55,-32);
  const turned=await snapshot();
  assert.ok(Math.abs(turned.yaw-look.yaw)>.09);
  assert.ok(Math.abs(turned.pitch-look.pitch)>.035);
  check('Grounded body walks, sprints, brakes, jumps, lands and crouches; mouse aim changes',
    {spawn:start.player.position,walk:walk.player.position,sprintSpeed:Math.hypot(...sprint.player.velocity),
      sprintFov:sprint.fov,airRise:inAir.player.position[1]-preJump.player.position[1],
      crouchedHeight:crouched.player.height,yawChange:turned.yaw-look.yaw,pitchChange:turned.pitch-look.pitch});

  await page.mouse.click(455,460);
  await page.waitForFunction(()=>document.pointerLockElement===document.getElementById('scene'));
  const captured=await snapshot();
  assert.equal(captured.captured,true);
  const centered=await page.evaluate(()=>{
    const viewport=document.querySelector('#scene').getBoundingClientRect(), aim=document.querySelector('#aim').getBoundingClientRect();
    return {x:aim.left+aim.width/2-(viewport.left+viewport.width/2),
      y:aim.top+aim.height/2-(viewport.top+viewport.height/2),visible:!document.querySelector('#aim').hidden};
  });
  assert.deepEqual(centered,{x:0,y:0,visible:true});
  await page.evaluate(()=>{
    window.lookButtons=null;
    document.addEventListener('pointermove',event=>{window.lookButtons=event.buttons;},{once:true});
  });
  await page.mouse.move(518,426,{steps:4});
  assert.equal(await page.evaluate(()=>window.lookButtons),0);
  const unlockedHands=await snapshot();
  assert.ok(Math.abs(unlockedHands.yaw-captured.yaw)>.08);
  assert.ok(Math.abs(unlockedHands.pitch-captured.pitch)>.03);
  await page.mouse.click(518,426);
  await page.waitForFunction(()=>document.pointerLockElement===null);
  await page.click('#capture');
  await page.waitForFunction(()=>document.pointerLockElement===document.getElementById('scene'));
  await page.keyboard.down('w');
  await settle(200);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.pointerLockElement===null);
  await settle(500);
  assert.ok(Math.hypot(...(await snapshot()).player.velocity)<.03);
  await page.keyboard.up('w');
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('#diagnostics').isVisible());
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#diagnostics').isVisible(),false);
  await page.keyboard.down('w');
  await settle(250);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await settle(500);
  await page.keyboard.up('w');
  assert.ok(Math.hypot(...(await snapshot()).player.velocity)<.03);
  check('Click-lock at the center reticle, buttonless mouse look, click/Escape release and blur cleanup',
    {locked:captured.captured,reticle:centered,yawDelta:unlockedHands.yaw-captured.yaw,released:(await snapshot()).captured,blurTest:'Browser window blur handler triggered while W was down'});

  await page.locator('#motion-controls summary').click();
  await page.locator('#disable-effects').check();
  await page.locator('#reduced-motion').check();
  await page.locator('#audio-muted').uncheck();
  await page.locator('#audio-volume').fill('0.21');
  await page.locator('#motion-controls summary').click();
  await page.locator('canvas').focus();
  const beforeQuiet=await snapshot();
  const quiet=await hold('w',620);
  assert.equal(quiet.settings.enabled,false);
  assert.equal(quiet.settings.reducedMotion,true);
  assert.equal(quiet.cameraEffects.bob,0);
  assert.equal(quiet.cameraEffects.roll,0);
  assert.ok(distance(quiet.player.position,beforeQuiet.player.position)>1.3);
  assert.ok(quiet.audio.played>beforeQuiet.audio.played&&quiet.audio.state==='running');
  close(quiet.audio.volume,.21,.001);
  await page.locator('#motion-controls summary').click();
  await page.locator('#audio-muted').check();
  await page.locator('#disable-effects').uncheck();
  await page.locator('#reduced-motion').uncheck();
  await page.locator('#motion-controls summary').click();
  check('Reduced camera motion leaves locomotion and the user-enabled audio graph intact',{bob:quiet.cameraEffects.bob,
    distance:distance(quiet.player.position,beforeQuiet.player.position),audio:quiet.audio});

  await page.evaluate(async()=>{
    const source=worldShell.config();
    source.motion=worldShell.motion.settings();
    source.motion.spawn={position:[0,0,12],yawDegrees:0,pitchDegrees:0};
    await worldShell.configure(source);
    worldShell.motion.setMode('first');
    worldShell.motion.reset();
    worldShell.motion.registerSolid({id:'verification-wall',type:'box',min:[-2,-.6,8.7],max:[2,2.8,9]});
  });
  await settle();
  const wallStart=await snapshot();
  const wall=await hold('w',1550);
  assert.ok(wall.player.impacts>wallStart.player.impacts);
  close(wall.player.position[2],9.3,.012);
  await page.evaluate(()=>worldShell.motion.removeSolid('verification-wall'));
  const cleared=await hold('w',700);
  assert.ok(cleared.player.position[2]<8.7);
  await page.keyboard.press('r');
  await settle();
  await page.evaluate(()=>worldShell.motion.registerSolid({id:'boom-wall',type:'box',min:[-5,-.6,13],max:[5,4,13.4]}));
  const beforeThird=await snapshot();
  await page.keyboard.press('v');
  const changing=await snapshot();
  assert.ok(distance(changing.camera,beforeThird.camera)<.35);
  await settle(1100);
  const third=await snapshot();
  assert.equal(third.mode,'third');
  assert.equal(third.proxyVisible,true);
  assert.equal(third.attachmentVisible,true);
  assert.ok(third.obstruction<.45);
  assert.ok(third.camera[2]<13.05);
  const heading=third.player.yaw;
  await drag(458,462,70,-12);
  const orbit=await snapshot();
  close(orbit.player.yaw,heading);
  assert.ok(distance(third.camera,orbit.camera)>.07);
  check('Capsule stops at an actual registered solid, third-person boom retracts, view changes preserve the body',
    {wallClearance:wall.player.position[2]-9,afterRemoval:cleared.player.position[2],
      thirdBoomFraction:third.obstruction,body:third.player.position,firstTransitionDisplacement:distance(changing.camera,beforeThird.camera)});
  await page.evaluate(()=>worldShell.motion.removeSolid('boom-wall'));
  await page.keyboard.press('f');
  await settle();
  const flightStart=await snapshot();
  const ascending=await hold('Space',650);
  assert.equal(ascending.mode,'flight');
  assert.ok(ascending.camera[1]-flightStart.camera[1]>2.5);
  const flownForward=await hold('w',630);
  assert.ok(Math.hypot(flownForward.camera[0]-ascending.camera[0],flownForward.camera[2]-ascending.camera[2])>1);
  const descending=await hold('Control',1000);
  assert.ok(descending.camera[1]<ascending.camera[1]-1.5);
  await page.keyboard.press('f');
  await settle();
  const flightReturn=await snapshot();
  assert.equal(flightReturn.mode,'third');
  assert.ok(distance(flightStart.player.position,flightReturn.player.position)<.02);
  check('Free flight ascends, descends and returns without moving the physical player',
    {initialFlight:flightStart.camera,ascending:ascending.camera,descending:descending.camera,body:flightReturn.player.position});

  await restoreSurvey();
  await page.click('#explore');
  await page.keyboard.press('r');
  await settle();
  await photo('first-person');
  await page.evaluate(()=>{
    const canvas=document.getElementById('scene');
    const stream=canvas.captureStream(30);
    const options=MediaRecorder.isTypeSupported('video/webm;codecs=vp8')?{mimeType:'video/webm;codecs=vp8'}:{};
    const recorder=new MediaRecorder(stream,options), chunks=[], trace=[];
    const clock=performance.now();
    window.motionCapture={recorder,chunks,trace,stream,clock};
    window.motionCapture.timer=setInterval(()=>{
      const data=worldShell.motion.snapshot();
      trace.push({ms:Math.round(performance.now()-clock),mode:data.mode,gait:data.player.gait,
        player:data.player.position,camera:data.camera,bob:data.cameraEffects.bob});
    },100);
    recorder.ondataavailable=e=>{if(e.data.size) chunks.push(e.data);};
    recorder.start(150);
  });
  await hold('w',1350);
  await page.keyboard.press('Space');
  await hold('w',520);
  await settle(650);
  await page.keyboard.press('v');
  await settle();
  await photo('third-person');
  await hold('a',1020);
  await page.keyboard.press('f');
  await settle();
  await hold('Space',900);
  await hold('w',850);
  await settle(300);
  await photo('flight');
  await page.click('#orbit');
  await page.selectOption('#view','ridge');
  await settle(650);
  await photo('director');
  const recording=await page.evaluate(()=>new Promise(resolve=>{
    const item=window.motionCapture;
    clearInterval(item.timer);
    item.recorder.onstop=()=>{
      item.stream.getTracks().forEach(track=>track.stop());
      const file=new Blob(item.chunks,{type:'video/webm'});
      const reader=new FileReader();
      reader.onload=()=>resolve({base64:reader.result.split(',')[1],trace:item.trace,ms:performance.now()-item.clock});
      reader.readAsDataURL(file);
    };
    item.recorder.stop();
  }));
  const bytes=Buffer.from(recording.base64,'base64');
  assert.ok(bytes.length>40000);
  assert.deepEqual([...new Set(recording.trace.map(item=>item.mode))],['first','third','flight','director']);
  await writeFile(join(output,'motionforge-worldshell.webm'),bytes);
  await writeFile(join(output,'motion-trace.json'),JSON.stringify(recording.trace,null,2)+'\n');
  check('Recorded live WebGL camera movement in all four modes',{durationMs:recording.ms,bytes:bytes.length,
    framesFrom:'canvas.captureStream(30)',telemetrySamples:recording.trace.length});
  assert.deepEqual(receipt.externalRequests,[]);
  assert.deepEqual(receipt.consoleErrors,[]);
  receipt.status='passed';
} catch(error) {
  receipt.status='failed';
  receipt.errors.push(error.stack??error.message);
  console.error(error);
  process.exitCode=1;
} finally {
  if(browser) await browser.close();
  receipt.finished=new Date().toISOString();
  await writeFile(join(output,'browser-qa.json'),JSON.stringify(receipt,null,2)+'\n');
}
