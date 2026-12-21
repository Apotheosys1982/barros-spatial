import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {finishInk as mat,recipes} from './surface.js'
const pi=Math.PI,V=T.Vector3
export function summit(scene,block){
 const gold=mat('bronze'),al=mat('panel',0xc3c7c8),ink=mat('metal'),teal=mat('panel',0x315767),salt=mat('stone'),rust=mat('copper',0x93a795),bed=mat('concrete',0xc1ae99),line=mat('inlay'),lattice=mat('grille'),star=mat('chart'),oak=mat('hardwood',0xa79d92),leather=mat('leather',0x774132),grate=mat('ornament')
 const opal=new T.MeshStandardMaterial({color:0xffe4b5,emissive:0xffb357,emissiveIntensity:2.6})
 const crystal=new T.MeshPhysicalMaterial({color:0xafd4da,transparent:true,opacity:.17,roughness:.09,depthWrite:false,side:T.DoubleSide,ior:1.51})
 const bins=new Map(),group=new T.Group();group.name='Solstice • terrace';scene.add(group)
 function put(m,g,x,y,z,ry=0,rz=0){
 if(g.index)g=g.toNonIndexed()
 g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
 if(!bins.has(m))bins.set(m,[])
 bins.get(m).push(g)
 }
 function slab(m,x,y,z,w,h,d,ry=0,b=0,rz=0){
 const g=b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,L=recipes[m.userData.ink]?.[0]||1
 for(let i=0;i<p.count;i++){
 let u=Math.abs(n.getX(i))>.6?p.getZ(i):p.getX(i),v=Math.abs(n.getY(i))>.6?p.getZ(i):p.getY(i)
 if(h>w&&m===gold)[u,v]=[v,-u]
 uv.setXY(i,(u+x+z*.37)/L,(v+y)/L)
 }
 put(m,g,x,y,z,ry,rz)
 }
 function base(m,x,y,z,r1,r2,h,k=8){
 const mesh=new T.CylinderGeometry(r1,r2,h,k)
 const uv=mesh.attributes.uv
 for(let i=0;i<(k+1)*2;i++)uv.setXY(i,uv.getX(i)*Math.max(1,Math.round(2*pi*r1/1.5)),uv.getY(i)*h/1.5)
 put(m,mesh,x,y,z,pi/k)
 }
 // Load paths from splayed piers to a perimeter transfer beam. Paired cap and web extrusions.
 base(bed,0,-1.12,0,9.28,9.52,2.05,96)
 base(teal,0,-.22,0,9.38,9.38,.27,96)
 base(gold,0,-.07,0,9.33,9.33,.045,96)
 for(let s of [-1,1]){
 const x=s*6
 base(bed,x,-6.55,12,1.42,2.36,6.1)
 base(salt,x,-3.78,12,1.53,1.58,.68)
 for(const [m,y,r,h] of [[ink,-3.43,1.52,.12],[gold,-3.32,1.42,.13],[rust,-3.16,1.32,.2],[gold,-3.03,1.34,.08]])base(m,x,y,12,r,r,h)
 for(let i=-4;i<=4;i++){
 const end=i*1.045-s*.65
 for(let [m,w,d,dy] of [[teal,.34,.38,0],[gold,.193,.43,.011]]){
 const sh=new T.Shape()
 sh.moveTo(-w/2,-d/2);sh.lineTo(w/2,-d/2);sh.lineTo(w/2,d/2);sh.lineTo(-w/2,d/2);sh.closePath()
 const curve=new T.CubicBezierCurve3(new V(i*.198,-3.16,12.61),new V(i*.205,-1.84,14.37),new V(end*.61,-1.08,16.55),new V(end,-.55,17.72))
 const g=new T.ExtrudeGeometry(sh,{steps:26,bevelEnabled:false,extrudePath:curve})
 const uv=g.attributes.uv,p=g.attributes.position
 for(let j=0;j<p.count;j++)uv.setXY(j,p.getZ(j)*1.75,p.getY(j)+p.getX(j))
 put(m,g,x,dy,0)
 }}
 for(let j=-3;j<=3;j++){
 const curve=new T.QuadraticBezierCurve3(new V(x+j*.21,-3.05,11.37),new V(x+j*.27,-1.19,10.26),new V(x+j*1.1-s*.6,-.59,8.04))
 put(gold,new T.TubeGeometry(curve,15,.116,8),0,0,0)
 }
 slab(teal,x,-.68,12.18,2.28,.43,8.45)
 slab(ink,x,-1.84,12,1.62,2.56,1.68)
 // Laminated jamb, illuminated brass fins and parapet with patinated drip edge
 for(const z of [8.02,13.9]){
 slab(salt,s*9.976,2.045,z,.325,4.19,.46,0,.032)
 for(let j=-1;j<=1;j++)slab(gold,s*10.159,2.07,z+j*.14,.082,4.18,.058)
 }
 for(let i=0;i<4;i++){
 const x=s*(9.94-i*.109),h=4.8-i*.227
 slab(i%2?teal:gold,x,h/2,14.245,.108,h,.26)
 slab(opal,x,h-.22,14.379,.025,.31,.018)
 }
 for(let j=0;j<4;j++){
 const cx=s*(3+j*2)
 slab(salt,cx,1.97,7.585,1.98,4.05,.218,0,.014)
 slab(line,cx,2.13,7.464,1.84,3.05,.035)
 slab(gold,cx+.951,2,7.46,.033,4,.05)
 }
 for(let y of [.22,3.78])slab(teal,s*6,y,7.433,8,.32,.151)
 // Glazing caps and exterior louvres terminate before the travel of the access doors
 for(let j=1;j<4;j++){
 const x=s*(1.6+2.1*j)
 slab(gold,x,1.98,14.138,.048,3.84,.109)
 for(let k=0;k<2;k++)slab(teal,x+s*(.064+.045*k),2,14.113,.023,3.84,.143)
 slab(gold,s*10.086,2,7.8+j*1.555,.184,3.93,.045)
 }
 for(let [y,m,h,d] of [[.1,teal,.2,.12],[.21,gold,.032,.123],[3.8,lattice,.28,.11],[3.65,gold,.03,.132]]){
 slab(m,s*6.62,y,14.145,6.48,h,d)
 slab(m,s*10.06,y,10.9,6.14,h,d,pi/2)
 }
 slab(ink,s*1.79,2,14.38,.3,4,.31,0,.025)
 slab(line,s*1.79,2,14.55,.22,3.66,.06)
 for(let t of [-1,1])slab(gold,s*1.79+t*.122,2,14.592,.038,4.02,.041)
 for(let [m,y,w,h] of [[gold,2.12,.15,1.31],[opal,2.13,.105,1.13],[gold,2.14,.016,1.14]])slab(m,s*1.79,y,m===opal?14.658:w>.1?14.611:14.69,w,h,.055)
 block(s*1.79,14.42,.3,.39)
 }
 for(const [m,y,h,w,z] of [[ink,3.92,.216,3.9,14.42],[gold,3.81,.041,4,14.45],[teal,4.119,.19,4.41,14.56],[gold,4.24,.058,4.63,14.6],[ink,4.33,.09,4.93,14.66],[gold,4.385,.028,4.99,14.68]])
 slab(m,0,y,z,w,h,1.38)
 slab(star,0,4.065,15.147,3.53,.19,.019)
 for(let i=-5;i<=5;i++)slab(gold,i*.105,4.16,15.23,.076,.71-Math.abs(i)*.09,.19)
 // Two tapering shoulder pilasters carry the canopy out to the deck edge.
 for(let s of [-1,1]){
 const z=14.519
 for(let k=0;k<5;k++){
 const x=s*(9.185+.201*k), h=4.852+.251*k
 slab(salt,x,h/2,z,.198,h,.287,0,.009)
 for(let [v,t] of [[1.16+.299*k,.14],[1.51+.112*k,h-.2]]){
 const y=t<1?t+v/2:t-v/2
 slab(teal,x,y,z+.172,.169,v,.128)
 slab(gold,x,y,z+.211,.104,v-.012,.106,0,.012)
 slab(al,x-.026,y,z+.267,.017,v-.059,.012)
 }
 slab(gold,x,h-.05,z,.202,.066,.349)
 }
 slab(salt,9.588*s,2.846,z+.158,1.07,.991,.053,0,.018)
 for(let k=0;k<12;k++){
 let a=k*pi/12
 slab(gold,9.588*s,2.846,z+.2,.027,k%3?.657:.93,.047,a*0,0,a)
 }
 for(let [m,r,t] of [[gold,.147,.035],[teal,.103,.038],[opal,.047,.042]])
 put(m,new T.CylinderGeometry(r,r,t,24).rotateX(pi/2),9.588*s,2.846,z+.23+.04*(m===teal?1:m===opal?2:0))
 block(s*9.57,14.49,1,.66)
 }
 // Capped insulated roof and continuous courses at both perimeter edges
 for(let i=0;i<15;i++){
 slab(teal,(i-7)*1.38,4.412,10.87,1.378,.064,6.92)
 slab(rust,(i-7)*1.38+.675,4.453,10.87,.035,.042,6.91)
 }
 function belt(m,y,h,w,d,z,th){
 for(let s of [-1,1]){
 slab(m,0,y,z+s*(d-th)/2,w,h,th)
 slab(m,s*(w-th)/2,y,z,d-2*th,h,th,pi/2)
 }}
 for(let [m,y,h,t] of [[teal,4.192,.38,.11],[gold,4.35,.07,.19],[rust,4.424,.084,.12],[gold,4.467,.025,.16],[grate,4.177,.245,.125],[gold,4.039,.043,.16],[opal,4,.026,.119]])belt(m,y,h,20.62+t*2,6.86+t*2,10.875,t)
 for(let [m,y,h,t] of [[teal,-.37,.51,.32],[gold,-.085,.065,.325],[salt,-.256,.2,.34],[gold,-.396,.062,.345],[rust,-.58,.116,.35],[gold,-.668,.06,.3],[opal,-.698,.029,.294]])belt(m,y,h,20.11+2*t,10.24+2*t,12.875,t)
 // Quartersawn deck with staggered scarf lines, brass inlay and saddle-leather bench pads
 for(let j=0;j<22;j++){
 const depth=4/22,z=14+(j+.5)*depth
 let a=-10
 while(a<9.99){const b=Math.min(a+(a===-10?1.85+j%3*1.25:4.94),10)
 slab(oak,(a+b)/2,-.029,z,b-a-.007,.058,depth-.005);a=b}
 }
 for(let s of [-1,1]){
 const x=7*s;block(x,15.7,3,.72)
 for(let k of [-1,1]){
 slab(teal,x+k*1.18,.225,15.7,.12,.45,.57,0,.04)
 slab(gold,x+k*1.18,.044,15.7,.26,.073,.65)
 }
 slab(teal,x,.39,15.7,3,.076,.72,0,.032)
 slab(gold,x,.428,15.7,2.98,.014,.708)
 for(let i=-1;i<2;i++)slab(leather,x+i*.99,.5,15.7,.982,.145,.697,0,.067)
 }
 function rail(x,z,l,r){
 function part(m,u,y,w,h,d,a=0){slab(m,x+u*Math.cos(r),y,z-u*Math.sin(r),w,h,d,r,0,a)}
 part(teal,0,.064,l,.122,.095);part(gold,0,1.106,l,.056,.082);part(teal,0,1.045,l,.062,.092)
 part(gold,0,.21,l,.024,.05)
 for(let j=0;j<=l/2;j++){
 let u=j*2-l/2
 part(teal,u,.57,.066,1.07,.08);part(gold,u,.541,.023,.91,.093)
 part(salt,u,.131,.154,.26,.164);part(gold,u,.269,.164,.027,.166)
 part(gold,u,1.08,.117,.119,.133);part(opal,u,1.161,.094,.048,.099)
 if(j===l/2)break
 part(crystal,u+1,.568,1.932,.882,.017)
 for(let dir of [-1,1]){
 part(gold,u+1+dir*.106,.817,.014,.455,.026,dir*.483)
 part(gold,u+1+dir*.106,.417,.014,.455,.026,-dir*.483)
 }}
 }
 rail(0,18,20,0)
 for(let s of [-1,1])rail(10*s,16,4,pi/2)
 for(const [m,gs] of bins){
 const o=new T.Mesh(mergeGeometries(gs),m);o.castShadow=o.receiveShadow=m!==crystal&&m!==opal;o.name='Pavilion • '+m.name;group.add(o)
 }
 return s=>{opal.emissiveIntensity=s.lights?2.56:0}
}
