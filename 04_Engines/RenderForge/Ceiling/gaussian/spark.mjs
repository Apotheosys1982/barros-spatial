// Static, one-camera renderer compatibility probe. Run at the Ceiling root.
import { offline, inject } from '../tests/browser.js'
import { json, digest } from '../core/ir.js'
import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const file='Solstice.html', root='.candidate/spark/', out='gaussian/proof/spark'
const modulePath=root+'dist/spark.module.js'
const {name,version,license}=json(root+'package.json')
assert.equal(name,'@sparkjsdev/spark')
assert.equal(version,'2.4.0')
assert.equal(digest(file),'82cf3cf8f4b94f33207400ab1efcdaf9cef374172c1f17d687b84b984da029b6')
const imports="import { SparkRenderer, SplatMesh } from './"+modulePath+"'\n"
const bundle=await build({stdin:{contents:imports+'window.spark={SparkRenderer,SplatMesh}',resolveDir:process.cwd()},
  external:['three'],bundle:true,platform:'browser',format:'iife',minify:true,write:false})
const js=bundle.outputFiles[0].contents
const report={
  name,version,license,licenseSHA256:digest(root+'LICENSE'),sourceSHA256:digest(modulePath),
  three:json('node_modules/three/package.json').version,esbuild:json('node_modules/esbuild/package.json').version,
  crownSHA256:digest('gaussian/crown.json'),treeSHA256:digest('gaussian/tree.js'),
  sparkOnlyExcludingThree:{minifiedBytes:js.length,gzipBytes:gzipSync(js).length},
  camera:[[.3,1.4,4.8],[0,2.2,15],43],networkRequests:0,warnings:[]
}
function save(key,data){
  const bytes=Buffer.from(data,'base64')
  fs.writeFileSync(out+'-'+key+'.png',bytes)
  const image=PNG.sync.read(bytes)
  assert.equal(image.width,960)
  assert.equal(image.height,540)
  return image.data
}
function delta(a,b,i){
  return (Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3
}
function unionComparison(a,b,off){
  let union=0,intersection=0,error=0
  for(let i=0;i<a.length;i+=4){
    const first=delta(a,off,i)>2,second=delta(b,off,i)>2
    if(!first&&!second)continue
    union++
    if(first&&second)intersection++
    error+=delta(a,b,i)
  }
  assert(union>0)
  return {union,intersection,iou:intersection/union,displayMAE:error/union}
}
function compare(a,b,start=0,end=540){
  let changed=0,sum=0
  for(let i=start*960*4;i<end*960*4;i+=4){
    const diff=delta(a,b,i)
    if(diff>2)changed++
    sum+=diff
  }
  const pixels=(end-start)*960
  return {pixels,changed,displayMAE:sum/pixels}
}
function score(report,spark,gaussian,off){
  report.comparison={nativeOff:compare(gaussian,off),sparkOff:compare(spark,off),
    sparkNative:compare(spark,gaussian),sparkFenceOff:compare(spark,off,330,450),sparkLowerOff:compare(spark,off,450),
    sparkNativeOnUnion:unionComparison(spark,gaussian,off)}
  report.pngSHA256=Object.fromEntries(['native','off','candidate'].map(k=>[k,digest(out+'-'+k+'.png')]))
}
await offline(async(p,meta)=>{
  report.build=meta
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.networkRequests++})
  p.on('console',m=>{if(m.type()==='warning'&&report.warnings.length<8)report.warnings.push(m.text().slice(0,220))})
  const controls=await p.evaluate(([pos,target,fov])=>{
    const {cam,gl,grove,scene}=rf
    cam.position.fromArray(pos);cam.lookAt(...target);cam.fov=fov;cam.updateProjectionMatrix()
    const draw=mode=>{
      grove.setMode(mode);rf.draw()
      return gl.domElement.toDataURL().split(',')[1]
    }
    const gaussian=draw('gaussian'),stats=grove.stats(),off=draw('off')
    if(scene.getObjectByName('Western windbreak').children.length)throw Error('Grove still present')
    return {gaussian,stats,off}
  },report.camera)
  const gaussian=save('native',controls.gaussian),off=save('off',controls.off)
  report.native=controls.stats
  await inject(p,imports+`
    import * as T from 'three'
    import packed from './gaussian/crown.json'
    import { orchard } from './gaussian/tree.js'
    window.runSpark=async()=>{
      const {scene,cam,gl,grove}=rf
      const ctx=gl.getContext(),ext=ctx.getExtension('WEBGL_debug_renderer_info')
      const sun=scene.children.find(o=>o.isDirectionalLight)
      const axis=sun.position.clone().sub(sun.target.position).normalize()
      const energy=sun.color.clone().multiplyScalar(sun.intensity/Math.PI)
      const trees=orchard(),raw=Uint8Array.from(atob(packed.data),c=>c.charCodeAt(0))
      if(packed.v!==1||packed.stride!==10||raw.length!==packed.cells*10)throw Error('Bad crown')
      // Spark registers a shader chunk on the injected copy of Three. Resolve it
      // here because the frozen HTML uses a separate private ShaderChunk table.
      const prototype=T.ShaderMaterial.prototype
      const prior=prototype.onBeforeCompile
      let expansions=0
      prototype.onBeforeCompile=function(shader,renderer){
        prior.call(this,shader,renderer)
        for(const key of ['vertexShader','fragmentShader']){
          shader[key]=shader[key].replaceAll('#include <splatDefines>',()=>{
            expansions++
            return T.ShaderChunk.splatDefines
          })
        }
      }
      const spark=new SparkRenderer({renderer:gl,autoUpdate:false,enableLod:false,enableLodFetching:false,
        maxStdDev:2.65,minAlpha:.029,blurAmount:0,sortRadial:false})
      // Bake this one light and the nonuniform instance scales before Spark packing.
      let clipped=0
      const mesh=new SplatMesh({editable:false,raycastable:false,maxSplats:trees.length*packed.cells,
        constructSplats(splats){
          const center=new T.Vector3(),scale=new T.Vector3(),normal=new T.Vector3()
          const color=new T.Color(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
          for(const t of trees){
            const rotation=new T.Quaternion().setFromAxisAngle(up,t.rotation)
            const size=new T.Vector3(t.size,t.h,t.size),offset=new T.Vector3(t.x,t.y,t.z)
            for(let i=0;i<raw.length;i+=10){
              center.fromArray(raw,i).multiplyScalar(1/255).subScalar(.5).multiplyScalar(packed.span)
              center.y+=1;center.multiply(size).applyQuaternion(rotation).add(offset)
              scale.set(1,.6,1).multiply(size).multiplyScalar(.026*raw[i+3]/255)
              normal.fromArray(raw,i+7).multiplyScalar(2/255).subScalar(1).divide(size).applyQuaternion(rotation).normalize()
              const gain=.09+.81*Math.max(0,normal.dot(axis))
              color.fromArray(raw,i+4).multiplyScalar(1/255).multiply(color).multiply(t.tint)
              color.r*=.36*.99+gain*energy.r
              color.g*=.36*.945+gain*energy.g
              color.b*=.36*.875+gain*energy.b
              if(Math.max(color.r,color.g,color.b)>1)clipped++
              // Equal XZ radii make yaw immaterial for the covariance.
              splats.pushSplat(center,scale,q,.77,color.convertLinearToSRGB())
            }
          }
        }})
      try{
        await mesh.initialized
        scene.add(spark,mesh);scene.updateMatrixWorld(true)
        await spark.update({scene,camera:cam})
        rf.draw()
        const data=gl.domElement.toDataURL().split(',')[1]
        const result={gpu:ext&&ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL),trees:trees.length,
          count:mesh.packedSplats.numSplats,packedArrayBytes:mesh.packedSplats.packedArray.byteLength,
          activeSplats:spark.activeSplats,clipped,groveMode:grove.stats().mode,glError:ctx.getError(),
          expansions,linearTarget:spark.uniforms.encodeLinear.value}
        return {result,data}
      } finally {
        prototype.onBeforeCompile=prior
        mesh.removeFromParent();spark.removeFromParent();mesh.dispose();spark.dispose()
      }
    }
  `)
  const {result,data}=await p.evaluate(()=>Promise.race([window.runSpark(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Spark timeout')),15000))]))
  const spark=save('candidate',data)
  report.spark=result
  score(report,spark,gaussian,off)
  console.log(report)
  assert.equal(result.trees,report.native.templates)
  assert.equal(result.count,report.native.cellsPerTree*result.trees)
  assert(result.linearTarget&&result.expansions>0)
  assert.equal(result.groveMode,'off')
  assert.equal(result.glError,0)
  assert.equal(report.networkRequests,0)
  assert(result.activeSplats>0&&report.comparison.sparkOff.changed>1500)
  assert.equal(report.comparison.sparkLowerOff.changed,0)
},file,960)
fs.writeFileSync(out+'.json',JSON.stringify(report,null,2)+'\n')
