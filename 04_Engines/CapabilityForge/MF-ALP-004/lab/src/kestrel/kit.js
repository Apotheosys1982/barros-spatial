import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const pi=Math.PI,tau=pi*2,V=(...a)=>new T.Vector3(...a)
export function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
export function group(parent,x=0,y=0,z=0){const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
export function mesh(parent,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o)
 o.castShadow=!m.transparent&&!m.isMeshBasicMaterial;o.receiveShadow=true;return o
}
export function box(o,m,x,y,z,w,h,d,r=0){
 const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
 const u=g.attributes.uv,n=g.attributes.normal,s=m.userData.span||1
 if(m.userData.span)for(let i=0;i<u.count;i++){
 const a=Math.abs(n.getX(i))>.55?d:w,b=Math.abs(n.getZ(i))>.55||Math.abs(n.getX(i))>.55?h:d
 u.setXY(i,u.getX(i)*a/s+x*.39+z*.21,u.getY(i)*b/s+y*.23)
 }
 return mesh(o,g,m,x,y,z)
}
export function cyl(o,m,x,y,z,r,h,n=24,rb=r){return mesh(o,new T.CylinderGeometry(r,rb,h,n),m,x,y,z)}
export function arc(o,m,x,y,z,r,t,start=0,len=tau,n=40){const a=mesh(o,new T.TorusGeometry(r,t,8,n,len),m,x,y,z);a.rotation.z=start;return a}
export function beam(o,m,a,b,w,d=w){
 const p=V(...a),q=V(...b),u=p.clone().lerp(q,.5)
 const k=box(o,m,...u.toArray(),w,p.distanceTo(q),d)
 k.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize());return k
}
export function batch(o){
 const sets=new Map();o.updateWorldMatrix(true,true)
 const inv=o.matrixWorld.clone().invert()
 o.traverse(a=>{
 if(!a.isMesh)return
 let g=a.geometry.index?a.geometry.toNonIndexed():a.geometry
 g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,a.matrixWorld))
 if(!sets.has(a.material))sets.set(a.material,[])
 sets.get(a.material).push(g)
 })
 o.clear()
 for(const [m,gs] of sets){
 const g=mergeGeometries(gs);g.computeBoundingSphere();mesh(o,g,m)
 for(const v of gs)v.dispose()
 }
 return o
}
export function lamp(parent,x,y,z,size,color,alpha=.4){
 const a=document.createElement('canvas');a.height=a.width=96;const c=a.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
 for(const [v,k] of [[0,1],[.09,.75],[.24,.32],[.52,.09],[1,0]])g.addColorStop(v,'rgba(255,255,255,'+k+')')
 c.fillStyle=g;c.fillRect(0,0,96,96)
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(a),color,blending:T.AdditiveBlending,opacity:alpha,depthWrite:false,transparent:true}))
 parent.add(s);s.position.set(x,y,z);s.scale.setScalar(size);return s
}
export function label(text,color='#e7f5fa',bg='#162637',w=512){
 const a=document.createElement('canvas');a.width=w;a.height=128;const c=a.getContext('2d')
 c.fillStyle=bg;c.fillRect(0,0,w,128);c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=color;c.font='bold 86px Helvetica Neue,Arial';c.fillText(text,w/2,69,w-30)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map})
}
