import * as T from 'three'
import {MeshoptDecoder as codec} from 'meshoptimizer/decoder'
export async function decode(buf,scene,mat,blocks){
 await codec.ready
 const begin=4+new DataView(buf.buffer,buf.byteOffset).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(buf.subarray(4,begin)))
 if(meta.version!==1)throw Error('Unsupported mesh format')
 const nodes=[],materials=meta.mats.map(m=>{
 const a=m.key?mat(m.key,m.tint).clone():new T.MeshStandardMaterial({color:m.tint,roughness:m.rough,metalness:m.metal,emissive:m.em,emissiveIntensity:m.strength})
 a.name=m.name;a.vertexColors=m.vertex;if(m.key!=='glass')a.side=m.side
 return a
 })
 function attr([off,len,n,stride,type,count,size]){
 const data=new Uint8Array(n);codec.decodeVertexBuffer(data,n/stride,stride,buf.subarray(begin+off,begin+off+len))
 return new T.BufferAttribute(new ({Float32Array,Uint16Array,Uint32Array})[type](data.buffer,0,count),size)
 }
 for(let v of meta.nodes){
 let o
 if(v.attrs){
 const g=new T.BufferGeometry()
 for(const k in v.attrs)g.setAttribute(k,attr(v.attrs[k]))
 if(v.index)g.setIndex(attr(v.index))
 o=v.instances?new T.InstancedMesh(g,materials[v.mat],v.n):new T.Mesh(g,materials[v.mat])
 if(v.instances)o.instanceMatrix.array.set(attr(v.instances).array)
 if(v.colors)o.instanceColor=new T.InstancedBufferAttribute(attr(v.colors).array,3)
 o.castShadow=v.cast;o.receiveShadow=v.recv
 }else o=new T.Group()
 o.position.fromArray(v.p);o.scale.fromArray(v.s);o.quaternion.fromArray(v.q)
 o.name=v.name;o.userData={...v.data,stableId:v.tag+'/'+nodes.length,assembly:v.tag}
 ;(v.parent<0?scene:nodes[v.parent]).add(o);nodes.push(o)
 }
 blocks.push(...meta.blocks)
 return [meta.original,meta.bytes]
}
