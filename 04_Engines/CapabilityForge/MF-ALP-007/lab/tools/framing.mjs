import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({channel:'chrome'}),out={}
try{
const p=await b.newPage({offline:true})
p.on('pageerror',e=>console.log(e.message))
await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
await p.waitForFunction(()=>window.alpine)
await p.click('#cinemaDemo');await p.evaluate(()=>alpine.cinema.play(false))
for(const [width,height] of [[960,540],[390,844]]){
 await p.setViewportSize({width,height})
 for(const lens of ['chase','low','hero','aerial','reveal','duel']){
 const a=await p.evaluate(({lens,width})=>{
 const a={max:[0,0,0,0],at:[],count:0}
 for(let t=1;t<3931;t+=t>2770&&t<3120?(width===960?4:10):78){
 const b=alpine.cinema.seek(t,lens).shot.bounds
 b.forEach((x,i)=>{if(Math.abs(x)>a.max[i]){a.max[i]=Math.abs(x);a.at[i]=t}})
 a.count++
 }
 return a
 },{lens,width})
 console.log(width,lens,a.max.map(x=>x.toFixed(2)),a.at);out[width+lens]=a
 }}
 writeFileSync('proof/framing.json',JSON.stringify(out,null,2))
}finally{await b.close()}
