import {recognize} from './gestures.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
let t=0,log=[]
const opts={sensitivity:1,window:330,mirror:false,assist:false}
const g=recognize(opts,(...args)=>log.push(args),()=>t)
const touch=(kind,id,x,y=100,age=25)=>g.read(kind,id,x,y,920,400,t+=age)
const events=k=>log.filter(a=>a[0]===k)
const wait=n=>new Promise(resolve=>setTimeout(resolve,n))
const tap=(x,id=2)=>{touch('down',id,x);touch('up',id,x)}
const out={}
touch('down',1,60);touch('move',1,175)
assert.equal(touch('down',4,77),false)
tap(721);touch('down',2,719);touch('move',2,360);touch('move',1,520)
assert.equal(events('hold').length,1);assert(events('look').at(-1)[1]<-200)
touch('cancel',2,360);assert.equal(events('cancel').length,1)
assert(events('stick').at(-1)[1]>.9)
touch('up',1,520);out.concurrent=log;log=[]
touch('down',3,780);touch('move',3,800);touch('up',3,780);tap(780)
assert.equal(events('hold').length,0)
g.clear();tap(780);g.clear();tap(780);assert.equal(events('hold').length,0)
t+=390;tap(780);assert.equal(events('hold').length,0)
out.interrupt=log;log=[];g.clear()
opts.mirror=true;opts.window=460;opts.sensitivity=2
tap(95);t+=392;touch('down',1,98);touch('move',1,198)
assert.equal(events('hold').length,1);assert.equal(events('look')[0][1],280)
touch('up',1,198);tap(820);assert.equal(events('tap').length,1)
opts.assist=true;touch('down',1,98);await wait(440);touch('up',1,98)
assert.equal(events('hold').length,2)
touch('down',1,98);touch('move',1,299);await wait(430)
assert.equal(events('hold').length,2);g.clear();out.alternatives=log
fs.writeFileSync('proof/intent.json',JSON.stringify(out,null,2));console.log('pass')
