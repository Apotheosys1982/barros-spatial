import {weld} from './layout.js'
import * as T from 'three'
import {MeshoptEncoder as codec} from 'meshoptimizer/encoder'
import {projection} from './ir.js'
export async function encode(zone,fn,plan,compact=true){
 await codec.ready
 const {x,z,d,t}=projection(plan.params),scene=new T.Scene(),blocks=[],stock=new Map(),nodes=[],mats=[],ids=new Map(),chunks=[]
 let bytes=0,original=0
 function mat(k,color=0xffffff){
 const key=k+'/'+color
 if(!stock.has(key)){
 const m=new T.MeshStandardMaterial({color,transparent:k==='glass'})
 m.name=k;m.userData={key:k,span:plan.materials[k]?.[0]||1};stock.set(key,m)
 }
 return stock.get(key)
 }
 fn({scene,mat,params:plan.params,tag:id=>{if(plan.assemblies[id]?.zone!==zone)throw Error('Unbound '+id);let g=new T.Group();g.name=id;scene.add(g);return g},block:(a,b,w,h,r=0)=>{
 if(zone==='garden')blocks.push([a,b,w,h,r])
 else{
 const l=x(a-w/2),e=x(a+w/2),s=z(b-h/2),n=z(b+h/2)
 blocks.push([(l+e)/2,(s+n)/2,e-l,n-s,r])
 }
 }})
 function pack(attr,index=false){
 if(!attr)return null
 const a=attr.array,raw=new Uint8Array(a.buffer,a.byteOffset,a.byteLength)
 if(index&&compact){
  const coded=codec.encodeIndexBuffer(raw,a.length,a.BYTES_PER_ELEMENT)
  const desc=[bytes,coded.length,raw.length,a.BYTES_PER_ELEMENT,a.constructor.name,a.length,1,'index']
  chunks.push(coded);bytes+=coded.length;original+=raw.length;return desc
 }
 const n=raw.length%4?raw.length+2:raw.length
 const padded=new Uint8Array(n);padded.set(raw)
 const step=attr.itemSize*(a.BYTES_PER_ELEMENT===4?a.BYTES_PER_ELEMENT:4)
 const stride=n%step?4:step
 const coded=codec.encodeVertexBuffer(padded,n/stride,stride)
 const desc=[bytes,coded.length,n,stride,a.constructor.name,a.length,attr.itemSize]
 chunks.push(coded);bytes+=coded.length;original+=raw.length;return desc
 }
 function add(o,parent,tag){
 const id=nodes.length
 const entry={parent,name:o.name,tag,data:o.userData,p:o.position.toArray(),q:o.quaternion.toArray(),s:o.scale.toArray()}
 nodes.push(entry)
 if(o.isMesh){
 const m=o.material,g=o.geometry
 if(!ids.has(m)){
 ids.set(m,mats.length);mats.push({name:m.name,key:m.userData.key,tint:m.color.getHex(),rough:m.roughness,metal:m.metalness,side:m.side,vertex:m.vertexColors,em:m.emissive.getHex(),strength:m.emissiveIntensity})
 }
 if(zone!=='garden'&&!o.isInstancedMesh&&(d||t)){
 const {position:p,uv,normal}=g.attributes
 for(let i=0;i<p.count;i++){
 const a=p.getX(i),b=p.getZ(i),A=x(a),B=z(b)
 p.setX(i,A);p.setZ(i,B)
 if(uv&&m.userData.span&&Math.abs(normal.getY(i))>.9)uv.setXY(i,uv.getX(i)+(A-a)/m.userData.span,uv.getY(i)+(B-b)/m.userData.span)
 }
 }
 if(tag==='path'&&t){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+t)}
 if(compact)weld(g)
 Object.assign(entry,{mat:ids.get(m),cast:o.castShadow,recv:o.receiveShadow,attrs:Object.fromEntries(Object.entries(g.attributes).map(([k,v])=>[k,pack(v)])),index:pack(g.index,true),instances:pack(o.instanceMatrix),colors:pack(o.instanceColor),n:o.count})
 }
 for(let c of o.children)add(c,id,tag)
 }
 for(let c of scene.children)add(c,-1,c.name)
 const meta=Buffer.from(JSON.stringify({version:compact?2:1,zone,nodes,mats,blocks,bytes,original}))
 const n=Buffer.alloc(4);n.writeUInt32LE(meta.length)
 return Buffer.concat([n,meta,...chunks])
}
