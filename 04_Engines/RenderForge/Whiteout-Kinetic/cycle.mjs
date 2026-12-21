import {run} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const result={}
await run(async(p,info)=>{
 result.browser=info
 await p.evaluate(()=>{rf.inspect();window.cues=[];window.audioStamp=(k,t)=>cues.push([k,t])});await p.tap('#play')
 const step=(n=1)=>p.evaluate(n=>{for(let i=0;i<n;i++)rf.step(1/30);return rf.state()},n)
 let index=0
 const snap=async(name)=>{
 const data=await p.screenshot({type:'jpeg',quality:93})
 if(name)fs.writeFileSync('proof/'+name+'.jpg',data)
 fs.writeFileSync('.tmp/clip-'+String(index++).padStart(3,'0')+'.jpg',data)
 }
 await step(17);await p.evaluate(()=>rf.look(.39,.035));await step();await snap('hip')
 for(let i=0;i<108;i++){
 if(i===7)await p.keyboard.press('f')
 if(i===22)await p.keyboard.press('r')
 if(i===70)await p.keyboard.down('q')
 if(i===96)await p.keyboard.up('q')
 const s=await step()
 if(i===11){result.brass=s;assert.ok(s.cases===2)}
 if(i===21)assert.equal(s.ammo,33)
 if(i===65)assert.equal(s.ammo,36)
 if(i===90)assert.ok(s.fov<38&&s.ads===1)
 await snap(({11:'cases',38:'reload',53:'hand',90:'focus'})[i])
 }
 result.manual=await step()
 await p.keyboard.down('f')
 let s
 for(let i=0;i<183;i++){s=await step();if(s.reload)break}
 await p.keyboard.up('f')
 result.empty=s;assert.equal(s.ammo,0);assert.ok(s.reload>0)
 assert.equal(s.ejected,39)
 result.after=await step(50)
 assert.equal(result.after.ammo,36);assert.equal(result.after.shots,39)
 assert.equal(result.after.cases+result.after.lost,0)
 result.audio=await p.evaluate(()=>cues)
 fs.writeFileSync('proof/cycle.json',JSON.stringify(result,null,2))
 fs.writeFileSync('proof/cycle-cues.json',JSON.stringify(result.audio.filter(a=>a[1]<result.manual.simT).map(([k,t])=>[k,t-result.manual.simT+index/30])))
 console.log('cycle pass',result.manual.ammo,result.empty.ammo,result.after.ammo)
},1152,540,true)
