import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const spec=JSON.parse(process.env.FLIGHT)
const file=process.env.SOURCE||'../Solace-V2.html'
const sha=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const expected=sha()
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:640,height:360},offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 await p.goto(pathToFileURL(file).href)
 await p.waitForFunction(()=>window.rf)
 const result=await p.evaluate(spec=>{
  const {cam,gl,s}=rf
  rf.freeze();s.door=spec.door;s.gi=1;s.open=spec.door===1
  const ctx=gl.getContext()
  const jumps=[],bad=[],steps=[],strip=document.createElement('canvas')
  strip.width=320*3;strip.height=180*3
  let prev=null
  for(let i=0;i<=spec.steps;i++){
    const t=i/spec.steps
    cam.position.fromArray(spec.from.map((x,j)=>x+t*(spec.to[j]-x)))
    cam.lookAt(...spec.aim);cam.fov=spec.fov;cam.updateProjectionMatrix()
    if(!rf.clear(cam.position.x,cam.position.z))bad.push(i)
    rf.draw()
    const pixels=new Uint8Array(640*360*4)
    ctx.readPixels(0,0,640,360,ctx.RGBA,ctx.UNSIGNED_BYTE,pixels)
    if(ctx.getError()||!pixels.some((v,j)=>j%4!==3&&v>0))throw Error('Invalid flight output')
    if(prev){
      let e=0
      for(let j=0;j<pixels.length;j++)if(j%4!==3)e+=Math.abs(pixels[j]-prev[j])
      const a=e/(255*640*360*3)
      steps.push(a);if(a>.12)jumps.push(i)
    }
    prev=pixels
    if(i%(spec.steps/8)===0){let j=i*8/spec.steps;strip.getContext('2d').drawImage(gl.domElement,(j%3)*320,Math.floor(j/3)*180,320,180)}
  }
  return {jumps,bad,steps,max:Math.max(...steps),strip:strip.toDataURL('image/png').split(',')[1]}
 },spec)
 const {strip,...evidence}=result
 if(sha()!==expected||errors.length)throw Error('Inconsistent release '+errors)
 fs.writeFileSync('blind-flight.png',Buffer.from(strip,'base64'))
 fs.writeFileSync('flight.json',JSON.stringify({source:expected,errors,...evidence},null,2))
 console.log('Motion',result.max,'Clearance failures',result.bad.length)
} finally{await b.close()}
