p='mobile.js'
s=open(p).read().replace('let timer,lastTap=null','let timer,walkTimer,lastTap=null').replace('clearTimeout(timer);lastTap','clearTimeout(timer);clearTimeout(walkTimer);lastTap')
s=s.replace(' pad.x=x*Math.max(0,f);pad.y=-y*Math.max(0,f)', ''' const move=()=>{pad.x=x*Math.max(0,f);pad.y=-y*Math.max(0,f)}
 clearTimeout(walkTimer)
 // Give a flick a short release window before committing to forward motion.
 const delay=110-(performance.now()-t.at)
 if(-y>1.7*Math.abs(x)&&delay>0&&!pad.y&&!pad.x)walkTimer=setTimeout(move,delay)
 else move()''')
s=s.replace(' if(t.left){\n pad.x=pad.y=0',' if(t.left){\n clearTimeout(walkTimer);pad.x=pad.y=0')
open(p,'w').write(s)
p='run.mjs'
s=open(p).read().replace('send(\'move\',3,140,125)',"send('move',3,140,166)").replace("release(3,140,125)","release(3,140,166)").replace('const speed=.0027*560','const speed=.0027*(1-s.ads*.44)*560').replace("if(controls.has('KeyF')){send('down',5,640,200);send('up',5,640,200)}","if(controls.has('KeyF')&&!s.remaining){for(let tap=0;tap<2;tap++){send('down',5,640,200);send('up',5,640,200)}}")
open(p,'w').write(s)
p='phone.mjs'
s=open(p).read()
s=s[:s.index(' await p.touchscreen.tap(644')]+''' await p.touchscreen.tap(644,193);await wait(365)
 assert.equal((await state()).shots,0)
 const swipe=async()=>{await send('Start',[1,150,265]);await send('Move',[1,155,174]);await send('End');await wait(395)}
 await swipe();record.scoped=await state()
 assert.ok(record.scoped.ads===1&&record.scoped.fov<48&&record.scoped.grenades===0)
 await snap('zoom')
 await p.touchscreen.tap(644,193);await wait(65);await p.touchscreen.tap(645,196);await wait(425)
 record.once=await state();assert.equal(record.once.shots,3)
 await p.touchscreen.tap(644,193);await wait(60)
 await send('Start',b);await send('Move',[2,552,199]);await wait(500)
 record.hold=await state()
 assert.ok(record.hold.auto&&record.hold.shots>6&&record.once.yaw!==record.hold.yaw)
 await send('End');await wait(380)
 record.stopped=await state();assert.equal(record.stopped.shots%3,0)
 await wait(310);assert.equal((await state()).shots,record.stopped.shots)
 await swipe();record.wide=await state()
 assert.ok(record.wide.ads===0&&record.wide.fov>66)
 await p.touchscreen.tap(138,252);await wait(585)
 record.tap=await state();console.log('bursts',record.once.shots,record.stopped.shots,record.tap.grenades)
 assert.equal(record.tap.grenades,1)
''' +s[s.index(" await snap('nova')"):]
open(p,'w').write(s)
