import './testbed.mjs'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const folder=process.env.LOOK_HOME||'/tmp/lookforge10'
const views=JSON.parse(fs.readFileSync(folder+'/calibration.json'))
const b=await chromium.launch({channel:'chrome'})
const report={},errors=[]
try{
for(const tier of ['atlas','balanced','native']){
  const p=await b.newPage({viewport:{width:960,height:540},offline:true})
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await p.goto(pathToFileURL(folder+'/calibration.html').href+'?tier='+tier)
  await p.waitForFunction(()=>window.rf)
  const tests=await p.evaluate(()=>{
    const {inkTiles,mat,load,T}=window.rf
    const metrics={}
    let bytes=0
    for(const [k,[map,n,pack]] of Object.entries(inkTiles)){
      const w=n.image.width,h=n.image.height,m=mat(k),px=w*h
      let lo=1,hi=0,normalEnergy=0,occlusion=0,metal=0,lenError=0
      const p=pack.image.data,r=n.image.data
      for(let j=0;j<p.length;j+=4){
        lo=Math.min(lo,p[j+1]/255);hi=Math.max(hi,p[j+1]/255)
        normalEnergy+=(r[j]-128)**2+(r[j+1]-128)**2
        occlusion+=p[j]/255;metal+=p[j+2]/255
        lenError=Math.max(lenError,Math.abs(Math.hypot(r[j]-128,r[j+1]-128,r[j+2]-128)/127-1))
      }
      const physical=m.userData.span
      metrics[k]={tier:m.userData.tier,w,h,physical,microns:physical*1e6/w,lo,hi,rms:Math.sqrt(normalEnergy/px)/127,lenError,meanAO:occlusion/px,metal:metal/px,
        linear:n.colorSpace===T.NoColorSpace&&pack.colorSpace===T.NoColorSpace&&map.colorSpace===T.SRGBColorSpace,
        packed:pack===m.roughnessMap&&pack===m.metalnessMap&&pack===m.aoMap,
        mirrored:map.wrapS===T.MirroredRepeatWrapping&&map.wrapT===T.MirroredRepeatWrapping,aniso:map.anisotropy
      }
      for(let v=w;v>0;v>>=1)bytes+=v*v*4*3
    }
    return {metrics,bytes,load}
  })
  report[tier]=tests
  for(const [k,v] of Object.entries(tests.metrics)){
    assert.ok(v.linear&&v.packed&&v.mirrored&&v.lo<v.hi&&v.rms>0&&v.lenError<.009,k)
    if(k==='oak'||k==='boucle')assert.equal(v.w,({native:1254,balanced:768,atlas:615})[tier])
  }
  async function snap(id,pos,aim,fov,sun,look=null){
    const frame=await p.evaluate(({pos,aim,fov,sun,look})=>{
      const {T,scene,sun:beam,cam,draw,gl,mat}=rf
      beam.position.fromArray(sun)
      if(look){
        for(let o of scene.children)if(o.isMesh)o.visible=false
        const {kind,w,h}=look
        const m=mat(kind),s=m.userData.span,g=new T.PlaneGeometry(w,h)
        const uv=g.attributes.uv
        for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/s+.18,uv.getY(i)*h/s+.21)
        const o=new T.Mesh(g,m);scene.add(o)
      }
      cam.position.fromArray(pos);cam.lookAt(...aim);cam.fov=fov;cam.updateProjectionMatrix()
      draw()
      const ctx=gl.getContext()
      if(ctx.getError())throw Error('WebGL error')
      return gl.domElement.toDataURL('image/jpeg',.95).split(',')[1]
    },{pos,aim,fov,sun,look})
    fs.writeFileSync('materials/'+tier+'-'+id+'.jpg',Buffer.from(frame,'base64'))
  }
  for(const v of views)await snap(...v,[-4,5,3])
  if(tier==='native'){
    await snap('right',...views[0].slice(1),[5,3,2])
    await snap('raking',...views[0].slice(1),[-6,1,.7])
    await snap('distant',[.36,1.5,3.85],[0,.22,0],31,[-4,5,3])
    for(const kind of ['oak','boucle','bronze','tile']){
      const s=tests.metrics[kind].physical
      for(const [name,scale,sun] of [['tile',3.1,[.2,0,6]],['grazing',.42,[6,.2,1.3]],['lateral',.42,[.2,6,1.3]]]){
        const w=s*scale,h=w*9/16
        await snap(kind+'-'+name,[0,0,h*.87],[0,0,0],60,sun,{kind,w:w*1.01,h:h*1.01})
      }
    }
  }
  console.log(tier,tests.bytes,tests.load)
  await p.close()
}
assert.deepEqual(errors,[])
fs.writeFileSync('materials/metrics.json',JSON.stringify(report,null,2))
}finally{await b.close()}
