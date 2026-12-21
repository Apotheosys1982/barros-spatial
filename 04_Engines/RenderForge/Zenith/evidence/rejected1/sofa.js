import * as T from 'three'
import {palette} from './cloth.js'
import {tailor} from './tailor.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const V=T.Vector3,pi=Math.PI
// Transport an authored profile down a rail with distance-based UVs.
// Cross section closure shares normals but keeps independent UV endpoints.
function sweep(rows,flip=false){
 const n=rows[0].length,m=rows.length,pos=[],uv=[],idx=[]
 let u=0
 rows.forEach((row,i)=>{
 if(i)u+=row[0].distanceTo(rows[i-1][0])
 let v=0
 for(let j=0;j<=n;j++){
 const a=row[j%n];if(j)v+=a.distanceTo(row[j-1])
 pos.push(...a.toArray());uv.push(u,v)
 const k=i*(n+1)+j
 if(i&&j)idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
 }
 })
 for(const i of [0,m-1]){
 const row=rows[i],start=pos.length/3
 const h=row[0],s=new V().subVectors(row[1],h).normalize()
 const normal=s.clone().cross(new V().subVectors(row[Math.floor(n*.45)],h)).normalize()
 const t=normal.cross(s)
 const flat=row.map(a=>{const d=a.clone().sub(h);const p=new T.Vector2(s.dot(d),t.dot(d));uv.push(p.x,p.y);pos.push(...a.toArray());return p})
 const area=T.ShapeUtils.area(flat)
 for(const tri of T.ShapeUtils.triangulateShape(flat,[])){
 if((i!==0)===(area>0))tri.reverse()
 idx.push(...tri.map(k=>start+k))
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(flip?idx.reverse():idx);g.computeVertexNormals()
 const normals=g.attributes.normal
 for(let i=0;i<m;i++){
 const j=i*(n+1),a=new V().fromBufferAttribute(normals,j).add(new V().fromBufferAttribute(normals,j+n)).normalize()
 for(const k of [j,j+n])normals.setXYZ(k,a.x,a.y,a.z)
 }
 return g
}
const range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
export async function sofa(){
 const group=new T.Group(),mats=await palette(),{walnut,ebony,wool,cord}=mats
 group.name='Meridian 01'
 function add(name,g,m){
 const o=new T.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;group.add(o);return o
 }
 // U path starts at right nose, returns along the rear and finishes at left nose.
 const rail=[]
 function end(side,u){
 const z=.535-.695*u,h=.498+.102*Math.sqrt(u)+.061*u+.041*u**4
 return [1.415*side,z,side,0,h]
 }
 const turn=(side,u)=>[side*(1.16+.255*Math.cos(u*pi/2)),-.16-.245*Math.sin(u*pi/2),side*Math.cos(u*pi/2),-Math.sin(u*pi/2),.702+.128*Math.sin(u*pi/2)]
 rail.push(...range(64,u=>end(1,u)),...range(36,u=>turn(1,u)).slice(1),
 ...range(112,u=>[1.16-2.32*u,-.405,0,-1,.83+.03*Math.sin(pi*u)]).slice(1),
 ...range(36,u=>turn(-1,1-u)).slice(1),...range(64,u=>end(-1,1-u)).slice(1))
 function point([x,z,a,b,h],out,y){
 const lean=.12*Math.max(0,y-.22)
 return new V(x+a*(out+lean),y,z+b*(out+lean))
 }
 const skin=rail.map(r=>{
 const h=r[4]
 return [[-.115,.16],[-.062,.16],[-.02,.163],[.012,.176],[.038,.2],[.053,.245],[.059,.29],[.061,h-.06],[.058,h-.025],[.049,h-.008],[.032,h],[.016,h-.002],[.003,h-.012],[-.005,h-.032],[-.006,.31],[-.014,.269],[-.028,.241],[-.058,.225],[-.115,.22]].map(([d,y])=>point(r,d,y))
 })
 add('Steam formed wrap',sweep(skin),walnut)
 const deck=add('Torsion deck',new RoundedBoxGeometry(2.61,.06,.943,4,.013),walnut)
 deck.position.set(0,.19,.063)
 const cap=(s,u,a)=>{
 const r=end(s,u*.87),k=(1-.45*smooth((u-.9)*10))
 return point(r,.022+k*.063*Math.cos(a),r[4]-.012+k*.059*Math.sin(a))
 }
 for(const s of [1,-1]){
 const row=u=>range(32,v=>cap(s,u,2*pi*v)).slice(0,-1)
 add('Saddle pad',sweep(range(64,row),s<0),wool)
 for(const a of [.08,pi-.08]){
 const path=new T.CatmullRomCurve3(range(60,u=>cap(s,u,a)))
 add('Pad binding',new T.TubeGeometry(path,60,.0026,8),cord)
 }
 for(const z of [-1,1]){
 const foot=range(6,u=>range(16,v=>{
 const a=v*2*pi,half=.029+.026*u
 const e=x=>Math.sign(x)*Math.abs(x)**.42
 return new V(s*(1.37-.077*u)+half*e(Math.cos(a)),.167*u,z*(.417-.073*u)+.87*half*e(Math.sin(a)))
 }).slice(0,-1))
 add('Splayed ash tenon',sweep(foot),ebony)
 }
 for(const y of [.302,.368]){
 const outline=new T.Shape()
 ;[[-1,-1],[0,-.42],[1,-1],[1,1],[0,.42],[-1,1]].forEach(([x,y],i)=>outline[i?'lineTo':'moveTo'](.045*x,.019*y))
 outline.closePath()
 const key=add('Butterfly inlay',new T.ExtrudeGeometry(outline,{depth:.003,bevelEnabled:false}),ebony)
 key.rotation.order='ZXY';key.rotation.y=s*pi/2;key.rotation.z=-s*.119
 key.position.copy(point(end(s,.9),.061,y))
 }
 }
 tailor(group,mats)
 return group
}
