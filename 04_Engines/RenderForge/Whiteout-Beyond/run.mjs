import {run} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
const phone=process.argv.includes('--phone')
const film=process.argv.includes('--film'),pace=process.argv.includes('--pace'),fps=pace?60:24
fs.mkdirSync('proof/phone',{recursive:true});fs.mkdirSync('.tmp',{recursive:true})
const trace=[],captures=[],challenge=process.argv.includes('--challenge'), checks={}
await run(async(p,info)=>{
 await p.evaluate(()=>{rf.inspect();window.sfx=[];window.audioStamp=(k,t,p,v)=>sfx.push([k,t-rf.state().simT+rf.state().elapsed,p,v])})
 if(process.argv.includes('--fast'))await p.evaluate(()=>{window.render=rf.view.render;rf.view.render=()=>{}})
 if(phone){await p.tap('#play');await p.evaluate(()=>{window.pointerTime=performance.now();performance.now=()=>window.pointerTime})}else await p.click('#play')
 await p.waitForFunction(()=>rf.state().mode==='play')
 const out=film?spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-r',String(fps/2),'-vcodec','mjpeg','-i','-','-an','-vf','scale=in_range=full:out_range=tv','-c:v','libx264','-threads','3','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','.tmp/route.mp4'],{stdio:['pipe','inherit','inherit']}):null
 const cdp=film?await p.context().newCDPSession(p):null
 let n=0;const started=performance.now()
 async function tick(a={}){
 const q=await p.evaluate(async({a,fps,phone,pace})=>{
 if(pace){
  const now=await new Promise(requestAnimationFrame)
  if(window.prev)window.intervals.push(now-window.prev)
  else window.intervals=[]
  window.prev=now
 }
 let r=rf,s=r.state(),b=r.body,c=r.cam
 const down=window.kset??=new Set()
 let controls=new Set()
 let [x,y,z]=b.position
 let yaw=s.yaw,pitch=s.pitch,dy=0
 let goal=a.point
 let dist=0,fire=!!a.iris
 if(a.bots){
 if(s.stage<5&&(a.bots[0]===0||a.bots[0]===3||a.bots[0]===5))controls.add('KeyQ')
 let j=a.bots.map(i=>r.bots[i]).find(b=>b.active)
 if(j){const t=j.model.position;goal=[t.x,t.z,t.y];fire=true}
 }
 if(goal){
 const dx=goal[0]-x,dz=goal[1]-z
 dist=Math.hypot(dx,dz)
 dy=Math.atan2(-dx,-dz)-yaw
 dy=Math.atan2(Math.sin(dy),Math.cos(dy))
 const damp=lim=>Math.max(-lim,Math.min(lim,dy))
 yaw+=damp(3.65/fps)
 let dp=Math.atan2((goal[2]??1.63)-y-1.68,dist)-pitch
 pitch+=Math.min(2/fps,Math.max(-2/fps,dp))
 if(a.move&&Math.abs(dy)<.38&&dist>(a.stop??.68))controls.add('KeyW')
 if(fire&&Math.abs(dy)<.054&&Math.abs(dp)<.05)controls.add('KeyF')
 }
 if(a.reload)controls.add('KeyR')
 if(a.pulse)controls.add('KeyG')
 if(a.use)controls.add('KeyE')
 if(a.jumpZ&&(z-2.85)*(goal[1]-2.85)<0&&Math.abs(z-2.85)<a.jumpZ&&b.grounded&&b.position[1]<.1)controls.add('Space')
 if(phone){window.pointerTime+=1000/fps;
 // Replay thumb input through pointer listeners. A separate CDP test exercises native pointer capture.
 const cv=r.gl.domElement
 const send=(type,id,x,y)=>cv.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true}))
 const drag=(id,x,y)=>{if(!window['pressed'+id]){send('down',id,x,y);window['pressed'+id]=true}}
 const release=(id,x,y)=>{if(window['pressed'+id]){send('up',id,x,y);window['pressed'+id]=false}}
 if(a.use){send('down',7,120,255);send('move',7,120,130);send('up',7,120,130)}
 if(controls.has('KeyW')){drag(3,140,210);send('move',3,140,166)}
 else release(3,140,166)
 const dx=yaw-s.yaw,dp=pitch-s.pitch
 if(Math.abs(dx)+Math.abs(dp)>.003){
 const speed=.0027*(1-s.ads*.44)*560/Math.max(270,innerHeight)
 const mx=-dx/speed,my=-dp/(speed*.85)
 send('down',4,630,175)
 if(Math.hypot(mx,my)<10)send('move',4,645,175)
 send('move',4,630+mx,175+my)
 send('up',4,630+mx,175+my)
 }
 if(controls.has('KeyF')&&!s.remaining){for(let tap=0;tap<2;tap++){send('down',5,640,200);send('up',5,640,200)}}
 }else{
 for(let k of down)if(!controls.has(k))window.dispatchEvent(new KeyboardEvent('keyup',{code:k}))
 for(let k of controls)if(!down.has(k))window.dispatchEvent(new KeyboardEvent('keydown',{code:k}))
 window.kset=controls
 r.look(yaw,pitch)}r.step(1/fps)
 return {...r.state(),pos:b.position.map(k=>+k.toFixed(2)),dist,dy,fire,jumps:b.jumps,impacts:b.impacts,error:r.gl.getContext().getError()}
 },{a,fps,phone,pace})
 if(q.error||q.mode==='down')throw Error(JSON.stringify(q))
 trace.push(q)
 if(film&&n%2===0){
 const data=Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:90,optimizeForSpeed:true})).data,'base64')
 if(!out.stdin.write(data))await new Promise(ok=>out.stdin.once('drain',ok))
 }
 n++;return q
 }
 async function move(x,z,jumpZ=0,stop=.68){
 const a={point:[x,z],move:true,jumpZ,stop}
 let q
 for(let i=0;i<fps*9;i++){q=await tick(a);if(q.dist<=stop)break}
 if(q.dist>stop)throw Error('stuck '+JSON.stringify(a)+' '+JSON.stringify(q))
 await hold(.32)
 }
 async function hold(t,a={}){let q;for(let i=0;i<t*fps;i++)q=await tick(a);return q}
 async function tune(...bots){
 for(let i=0;i<fps*8;i++){let q=await tick({bots});if(!q.fire)return}
 throw Error('bot obstruction '+bots+' '+JSON.stringify(trace.at(-1)))
 }
 async function snap(k){
 if(phone&&k==='core')await p.screenshot({path:'proof/phone/interior.jpg',quality:94})
 if(challenge||phone||pace)return;await p.evaluate(()=>{if(window.render)window.render()});let q=trace.at(-1)
 console.log(k,q.pos,q.stage,q.seq,q.repairs,q.hp,q.jumps,q.elapsed)
 await p.screenshot({path:'proof/'+k+'.jpg',quality:92});captures.push(k)
 }
 async function link(i){
 const point=await p.evaluate(i=>[...rf.P.stations[i].slice(0,2),1.4],i)
 await hold(.85,{point});await tick({use:true});await hold(.59)
 }
 try{
 await hold(.77);await tune(0,1);await snap('approach')
 if(pace){
 await hold(.35,{point:[0,2,3.8]});await tick({reload:true});await hold(1.83)
 await tick({pulse:true});await hold(1.52)
 }
 await move(-5.95,12.85);await link(0);await snap('power')
 await move(-2.3,10.2);await move(0,5)
 if(challenge){
 const blocked=await hold(1.38,{point:[0,-1.35],move:true})
 checks.sill=blocked.pos;assert.ok(blocked.pos[2]>2.8&&blocked.stage===1)
 await move(0,5.5)
 }
 await move(0,-1.35,1.45);await snap('threshold')
 if(challenge){
 await p.keyboard.press('Shift+r')
 const restored=await tick()
 checks.restore=[restored.cp,restored.repairs,restored.hp]
 assert.deepEqual(checks.restore,[2,2,100])
 }
 await tune(2)
 await move(2.9,-3.9)
 await tune(3);await snap('core')
 await move(7.98,-4.27);await link(2);await snap('east')
 if(challenge){
 await link(2);checks.repeat=(await tick()).seq;assert.equal(checks.repeat,1)
 await move(2.9,-3.9);await move(-2.7,-3.71);await move(-7.91,-4.4);await link(1);checks.wrong=(await tick()).seq;assert.equal(checks.wrong,0)
 await move(-2.7,-3.71);await move(2.9,-3.9);await move(7.98,-4.27)
 await link(2);checks.corrected=(await tick()).seq;assert.equal(checks.corrected,1)
 console.log(checks);fs.writeFileSync('proof/challenge.json',JSON.stringify(checks,null,2));return
 }
 await move(3.3,-8.5);await move(2.6,-12.4);await tune(4);await move(.1,-12.56);await link(3)
 await move(-3,-12.2);await move(-3.26,-6.4);await move(-7.91,-4.4);await link(1);await snap('west')
 await move(-2.7,-3.71);await move(0,-.3);await move(0,6.4,1.48)
 await tune(5,6);await snap('return')
 await move(2.66,13.2);await move(4.7,15.35);await link(4)
 async function use(expected,point){
  await hold(.52,{point})
  const a=await tick({use:true});await hold(.46)
  const q=trace.at(-1)
  console.log('use',expected,q.objective,q.pos,q.hp,q.repairs)
  if(expected!=null)assert.equal(q.objective,expected)
 }
 async function engage(...ids){await hold(.48);await tune(...ids);await hold(.62)}
 async function iris(expected){
  for(let i=0;i<fps*11;i++){
   const q=await tick({point:[0,-173,3.7],iris:true})
   if(q.objective===expected){await hold(.82);return}
  }
  throw Error('iris '+JSON.stringify(trace.at(-1)))
 }
 await move(0,6.6);await move(0,-.5,1.5);await move(3,-4);await move(3,-12.5);await move(6,-13.5)
 await use(1,[6,-15])
 await move(-8,-11.45);await use(2,[-8,-12.8])
 await move(-3,-12.4);await move(-3,-4);await move(8,-3.96);await use(3,[8,-2.5])
 await move(3,-4);await move(3,-12.45);await move(6,-13.77);await use(4,[6,-15])
 await hold(.7);await move(6,-20);await snap('passage')
 await move(6.3,-27.8);await use(4,[7.7,-28]);await hold(2)
 await move(6,-33.4);await use(6,[6,-35,4]);await hold(.84)
 await move(6,-41);await hold(.7,{point:[0,-93,10]});await snap('valley')
 await move(6,-60.5);await move(-4,-62);await engage(1,0)
 await move(-13,-65.9);await use(7,[-14,-67]);await move(-15,-78);await move(-19.7,-80);await use(7,[-21,-80])
 await move(0,-80);await engage(0,1,2);await move(13.56,-86.4);await use(8,[15,-87])
 await move(0,-104);await snap('dam');await move(0,-110.4);await use(9,[0,-112]);await hold(.67)
 await move(0,-116);await engage(0,1);await hold(.75,{point:[0,-119,4.45]});await snap('diagram');await hold(.5,{point:[0,-150,5.6]});await snap('plant')
 await move(-7.48,-123);await use(9,[-9,-123]);await move(0,-127.48);await use(10,[0,-129])
 await move(-7.6,-123);await use(11,[-9,-123])
 await move(-4,-132);await engage(0,2,1);await move(7.64,-138.85);await use(12,[9,-139])
 await move(0,-149.45);await use(13,[0,-151]);await hold(.69)
 await move(2.4,-158);await hold(.75,{point:[0,-173,3.7]});await snap('reactor')
 await move(-8.66,-163);await use(14,[-10,-163]);await iris(15)
 await move(8.45,-174);await use(16,[10,-174]);await iris(17)
 await move(0,-183.6);await use(18,[0,-185]);await iris(19);await hold(1.37,{point:[0,-173,1.15]});await snap('asleep')
 await move(4,-173);await move(0,-157.4);await use(19,[0,-156])
 const q=await hold(1);await snap('complete')
 assert.equal(q.mode,'win');assert(q.repairs>=17);assert.equal(q.lost,0);assert.equal(q.found,1)
 const measures={wallSeconds:(performance.now()-started)/1000,scriptedFrames:n,simHz:fps,film,events:await p.evaluate(()=>rf.director.trace)}
 if(pace){
 const raw=await p.evaluate(()=>intervals),a=raw.slice().sort((x,y)=>x-y)
 Object.assign(measures,{raw,final:q,fps:1000*raw.length/raw.reduce((a,b)=>a+b),p95:a[Math.floor(a.length*.95)],over33:a.filter(x=>x>33.34).length,info})
 fs.writeFileSync('proof/mission-fps.json',JSON.stringify(measures,null,1));console.log('Full mission',q.mode,q.repairs,measures.fps,measures.p95);return
 }
 fs.writeFileSync('proof/'+(phone?'phone/':film?'film-':'')+'timing.json',JSON.stringify(measures,null,2))
 if(phone){fs.writeFileSync('proof/phone/mission.json',JSON.stringify({info,frames:n,final:q},null,2));console.log(q.mode,q.repairs,q.shots,q.jumps);return}
 fs.writeFileSync('proof/cues.json',JSON.stringify(await p.evaluate(()=>sfx)))
 fs.writeFileSync('proof/loop.json',JSON.stringify({info,fps,frames:n,captures,final:q,trace:trace.filter((_,i)=>i%fps===0)},null,1))
 }finally{if(out){out.stdin.end();await new Promise(ok=>out.on('close',ok))}}
},phone?844:pace?1920:film?960:960,phone?390:pace?1080:film?540:540,phone)
