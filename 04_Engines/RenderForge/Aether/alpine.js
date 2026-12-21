import * as T from 'three'
import ridge from './native/ridge.wasm'
import {grid,run} from './native/grid.js'
export async function alpine(scene){
 const {instance}=await WebAssembly.instantiate(ridge)
 const {xyz,ids}=grid()
 const start=performance.now()
 run(instance.exports,xyz)
 const elapsed=performance.now()-start
 // Carve a western saddle for the setting sun.
 for(let i=0;i<xyz.length;i+=3){
   const x=xyz[i], z=xyz[i+2], r=Math.hypot(x,z)
   if(r>29){
     const west=Math.max(0,(-.655*x-.755*z)/r)
     const a=T.MathUtils.smoothstep(r,29,80)
     xyz[i+1]=T.MathUtils.lerp(xyz[i+1],xyz[i+1]*.38-14-42*west**12,a)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setIndex(new T.BufferAttribute(ids,1));g.computeVertexNormals()
 const n=g.attributes.normal.array,colors=new Float32Array(xyz.length)
 const snow=new T.Color(0xdfeafe),rock=new T.Color(0x454558)
 for(let i=0;i<xyz.length;i+=3){
   const x=xyz[i],y=xyz[i+1],z=xyz[i+2]
   const jitter=Math.sin(x*82.7+y*49.1+z*123.1)
   const stripe=Math.sin(y*4+x*.51+z*.72+jitter)
   const cover=T.MathUtils.smoothstep(n[i+1]+Math.min(y*.005,.23)+.085*jitter+.035*stripe,.57,.82)
   const shade=(.81+.08*stripe+.11*jitter)*(.48+.52*T.MathUtils.smoothstep(y,-38,6))
   for(let j=0;j<3;j++)colors[i+j]=T.MathUtils.lerp([rock.r,rock.g,rock.b][j], [snow.r,snow.g,snow.b][j],cover)*shade
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 const mountains=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.92}))
 mountains.name='Meridian Range'
 mountains.receiveShadow=true
 mountains.userData={terrainMs:elapsed,vertices:xyz.length/3}
 scene.add(mountains)
 return mountains
}
