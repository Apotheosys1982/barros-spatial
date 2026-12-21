s=open('run.mjs').read()
s=s.replace("const film=", """const phone=process.argv.includes('--phone')
const film=""").replace(" await p.click('#play')",""" if(phone)await p.tap('#play');else await p.click('#play')
 await p.waitForFunction(()=>rf.state().mode==='play')""")
s=s.replace('({a,fps})=>','({a,fps,phone})=>').replace(' if(a.bots){',' if(a.bots){')
s=s.replace(" for(let k of down)if(!controls.has(k))", """ if(phone){
 // Replay thumb input through pointer listeners. A separate CDP test exercises native pointer capture.
 const cv=r.gl.domElement
 const send=(type,id,x,y)=>cv.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true}))
 const drag=(id,x,y)=>{if(!window['pressed'+id]){send('down',id,x,y);window['pressed'+id]=true}}
 const release=(id,x,y)=>{if(window['pressed'+id]){send('up',id,x,y);window['pressed'+id]=false}}
 if(controls.has('KeyW')){drag(3,140,210);send('move',3,140,125)}
 else release(3,140,125)
 const dx=yaw-s.yaw,dp=pitch-s.pitch
 if(Math.abs(dx)+Math.abs(dp)>.003){
 const speed=.0027*560/Math.max(270,innerHeight)
 const mx=-dx/speed,my=-dp/(speed*.85)
 send('down',4,630,175)
 if(Math.hypot(mx,my)<10)send('move',4,645,175)
 send('move',4,630+mx,175+my)
 send('up',4,630+mx,175+my)
 }
 if(controls.has('KeyF')){send('down',5,640,200);send('up',5,640,200)}
 }else{
 for(let k of down)if(!controls.has(k))""")
s=s.replace('r.look(yaw,pitch);r.step','r.look(yaw,pitch)}r.step').replace('},{a,fps})','},{a,fps,phone})')
s=s.replace('if(challenge)return;let q=', 'if(challenge||phone)return;let q=')
s=s.replace(" fs.writeFileSync('proof/cues.json'", """ if(phone){fs.writeFileSync('proof/phone/mission.json',JSON.stringify({info,frames:n,final:q},null,2));console.log(q.mode,q.repairs,q.shots,q.jumps);return}
 fs.writeFileSync('proof/cues.json'""")
s=s.replace('},film?1280:960,film?720:540)', '},phone?844:film?1280:960,phone?390:film?720:540,phone)')
open('run.mjs','w').write(s)
p='mobile.js'
s=open(p).read().replace('canvas.setPointerCapture(e.pointerId);touches.set','if(e.isTrusted)canvas.setPointerCapture(e.pointerId);touches.set')
open(p,'w').write(s)
p='test.mjs'
s=open(p).read().split('await run(async(p,info)=>{\n p.setDefaultTimeout(6000)\n await p.tap')[0]
s+="fs.writeFileSync('proof/input.json',JSON.stringify(report,null,2))\n"
open(p,'w').write(s)
