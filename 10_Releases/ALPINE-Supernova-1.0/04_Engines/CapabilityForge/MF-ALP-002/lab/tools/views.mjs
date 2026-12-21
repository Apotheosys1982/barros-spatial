import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
const app=await chromium.launch({channel:'chrome'}),p=await app.newPage({viewport:{width:1120,height:810},offline:true})
const errors=[],metrics=[]
p.on('pageerror',e=>{console.log('error',e.message);errors.push(e.message)})
try{
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine,null,{timeout:11000})
 for(const version of process.argv[2]||'D'){
 if(await p.inputValue('#variant')!==version){
 await p.selectOption('#variant',version)
 await p.waitForFunction(()=>!document.getElementById('variant').disabled)
 }
 const info=await p.evaluate(()=>({load:window.loadMs,...alpine.inspect().seen}))
 metrics.push({version,...info})
 await p.click('#inspect')
 for(const [angle,turn,tuck] of [[0,0,0],[115,0,0],[-65,-88,85],[0,100,48]]){
 await p.evaluate(([a,b,c])=>{for(let [i,n] of [['az',a],['bank',b],['load',c]])document.getElementById(i).value=n;document.getElementById('az').dispatchEvent(new Event('input'))},[angle,turn,tuck])
 await p.screenshot({path:'proof/'+version+'-'+angle+'-'+turn+'.png',clip:{x:236,y:87,width:648,height:620}})
 }
 await p.click('#exitStudio')
 }
 writeFileSync('proof/variants.json',JSON.stringify({errors,metrics},null,2));console.log(metrics)
}finally{await app.close()}
