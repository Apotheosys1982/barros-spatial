import {run} from './match-browser.mjs'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const name=process.argv[2]||'frames',duration=+(process.argv[3]||18),tests=[]
const file=fs.readFileSync('.tmp/Ridge.html')
for(const [w,h] of [[1280,720],[1920,1080]]){
 await run(async(p,info)=>{
 await p.selectOption('#level','0');await p.click('#play');await p.waitForTimeout(1200)
 const result=await p.evaluate(async duration=>{
 const ctx=rf.gl.getContext(),frames=[],times=[],events=[],ext=ctx.getExtension('WEBGL_debug_renderer_info')
 let last,begin,held=new Set()
 await new Promise(done=>{
 function f(t){
 if(!begin){begin=t;last=t}else{frames.push(t-last);last=t}
 const d=(t-begin)*.001,x=d%6
 const k=new Set([x<2.8?'KeyW':'KeyS'])
 if(x>1.4&&x<2.4)k.add('KeyQ')
 if(x>.3&&x<1.8)k.add('KeyF')
 if(x>2.3&&x<2.5)k.add('Space')
 for(const code of held)if(!k.has(code))window.dispatchEvent(new KeyboardEvent('keyup',{code}))
 for(const code of k)if(!held.has(code))window.dispatchEvent(new KeyboardEvent('keydown',{code}))
 held=k;rf.look(.49*Math.sin(d*1.38),.1*Math.sin(d))
 if(d<duration)requestAnimationFrame(f);else done()
 }
 requestAnimationFrame(f)
 })
 const raw=frames.map(n=>+n.toFixed(2))
 frames.sort((a,b)=>a-b)
 const pc=x=>+frames[Math.ceil(frames.length*x)-1].toFixed(2)
 return {size:[ctx.drawingBufferWidth,ctx.drawingBufferHeight],samples:rf.view.target.samples,gpu:ext&&ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL),sec:(last-begin)/1000,intervals:frames.length,fps:+(1000*frames.length/(last-begin)).toFixed(2),median:pc(.5),p95:pc(.95),p99:pc(.99),over33:frames.filter(t=>t>33.34).length,over50:frames.filter(t=>t>50).length,state:rf.state(),gl:ctx.getError(),heap:performance.memory?.usedJSHeapSize,resources:rf.gl.info.memory,raw}
 },duration)
 tests.push({...info,...result})
 const {raw,...summary}=result
 console.log(JSON.stringify(summary))
 if(result.state.mode!=='play'||result.gl||result.state.lost||result.size[0]!==w)throw Error('invalid trial')
 },w,h)
 fs.writeFileSync('proof/'+name+'.json',JSON.stringify({sha256:createHash('sha256').update(file).digest('hex'),tests},null,1))
}
