import * as T from 'three'
import {rng,tau} from './kit.js'
import url from './assets/fir.webp'
// Two tiers of trees. Bent sprays share a cutout atlas and retain their trunk proxy.
export async function sprays(forest,trees){
 const tex=await new T.TextureLoader().loadAsync(url)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 for(const near of [true,false]){
 const rows=near?19:13,arms=near?10:8
 const r=rng(5042),pos=[],uv=[],color=[],idx=[]
 for(let ring=0;ring<rows;ring++){
 const h=.106+.88*ring/rows,radius=.218*(1-ring/(rows+2))
 for(let j=0;j<arms;j++){
 const phi=j*tau/arms+ring*2.13+r()*.26,d=radius*(.67+.48*r()),roll=.5-r(),sag=.08+r()*.36
 const base=pos.length/3,y=h+r()*.038
 for(let i=0;i<4;i++)for(let k=0;k<3;k++){
 const u=i/3,v=k-1,w=v*d*.305,x=u*d
 const l=(.57+u*.47+.23*r())*(.66+h*.35)
 color.push(.92*l,.96*l,l)
 pos.push(Math.sin(phi)*x+Math.cos(phi)*w,y-x*sag-w*roll-Math.abs(w)*.46+.16*d*u**5,Math.cos(phi)*x-Math.sin(phi)*w)
 uv.push(u,k*.5)
 const a=base+i*3+k
 if(k*i)idx.push(a-4,a-1,a,a-4,a,a-3)
 }
 }
 }
 const g=new T.BufferGeometry()
 for(const [k,arr,n] of [['position',pos,3],['uv',uv,2],['color',color,3]])g.setAttribute(k,new T.Float32BufferAttribute(arr,n))
 g.setIndex(idx);g.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({vertexColors:true,map:tex,alphaTest:.32,alphaToCoverage:true,side:T.DoubleSide})
 // Split by side and longitudinal cell to let frustum culling reject whole stands.
 for(const side of [-1,1])for(let zone=Math.min(-3,...trees.map(t=>Math.floor(t[2]/10)));zone<=3;zone++){
 const members=trees.filter(([x,,z])=>(Math.abs(x)<17&&z>-5)===near&&Math.sign(x)===side&&Math.floor(z/10)===zone)
 if(!members.length)continue
 const o=new T.InstancedMesh(g,mat,members.length)
 members.forEach(([x,y,z,h,a],i)=>o.setMatrixAt(i,new T.Matrix4().makeRotationY(a).scale(new T.Vector3(h,h,h)).setPosition(x,y,z)))
 o.computeBoundingSphere();o.receiveShadow=o.castShadow=near;forest.add(o)
 }
}
}
