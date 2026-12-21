import * as T from 'three'
import {rooms} from '../../src/rooms.js'
const scene=new T.Scene(),cache=new Map(),report={triangles:0,errors:0,degenerate:0}
let p
rooms({
 scene,
 mat(k,c=0xffffff){const id=k+c;if(!cache.has(id)){
 const m=new T.MeshStandardMaterial({color:c});m.name=k;m.userData.span=1;cache.set(id,m)
 }return cache.get(id)},
 tag(k){p=report[k]={obstacles:[],count:0,faces:0};const group=new T.Group();group.name=k;scene.add(group);return group},
 block(...a){p.obstacles.push(a)}
})
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
for(const group of scene.children){
 p=report[group.name]
 const bb=new T.Box3().setFromObject(group);p.extents=[bb.min.toArray(),bb.max.toArray()]
 group.traverse(o=>{
  if(!o.geometry)return
  const {attributes:a,index}=o.geometry
  for(const k of ['position','uv','normal'])if(!a[k]?.array.every(Number.isFinite))report.errors++
  const n=(index||a.position).count,gi=i=>index?index.getX(i):i
  for(let i=0;i<n;i+=3){
    A.fromBufferAttribute(a.position,gi(i));B.fromBufferAttribute(a.position,gi(i+1));C.fromBufferAttribute(a.position,gi(i+2))
    if(B.sub(A).cross(C.sub(A)).lengthSq()<1e-20)report.degenerate++
  }
  p.count++;p.faces+=n/3;report.triangles+=n/3
 })
}
console.log(JSON.stringify(report,null,2))
if(report.errors||report.degenerate||report.triangles>300000)process.exitCode=1
