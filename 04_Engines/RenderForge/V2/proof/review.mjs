import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let errors=[]
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1260,height:896}})
p.on('pageerror',e=>errors.push(e.message))
p.on('requestfailed',r=>errors.push(r.url()))
await p.goto(pathToFileURL(process.cwd()+'/Review.html').href)
const pairs=await p.evaluate(async()=>{
 let seen=[]
 for(let [i,r] of rows.entries()){
  show(i)
  await Promise.all([$('#old').decode(),$('#new').decode()])
  const [x,y]=[$('#old'),$('#new')]
  if(x.naturalWidth*y.naturalHeight!==y.naturalWidth*x.naturalHeight)throw Error('Unmatched aspect '+r.a)
  seen.push({a:r.a,b:r.b,w:x.naturalWidth,h:x.naturalHeight})
 }
 show(0)
 return seen
})
await p.getByText('Left only').click()
assert.equal(await p.inputValue('#drag'),'100')
await p.getByText('Split',{exact:true}).click()
await p.focus('#drag')
await p.keyboard.press('ArrowRight')
assert.equal(await p.inputValue('#drag'),'51')
await p.evaluate(()=>show(0))
await p.screenshot({path:'proof/latest/review.jpg',quality:88})
await p.setViewportSize({width:390,height:844})
await p.getByRole('button',{name:'Bathroom'}).click()
assert.equal(await p.inputValue('select'),'4')
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await p.evaluate(()=>scrollTo(0,0))
await p.screenshot({path:'proof/latest/phone-review.jpg',quality:86})
const links=await p.evaluate(()=>[...document.links].map(k=>k.getAttribute('href')))
for(let name of links)if(!fs.existsSync(name)&&!['RESULTS.md','BLACKBOX.json'].includes(name))errors.push(name)
fs.writeFileSync('proof/review.json',JSON.stringify({pairs,links,errors},null,2))
assert.deepEqual(errors,[])
console.log(pairs.length,'pairs, desktop + phone, keyboard and local images passed')
}finally{await b.close()}
