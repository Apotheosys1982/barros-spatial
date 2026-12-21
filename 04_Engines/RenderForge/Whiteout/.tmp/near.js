import {sprays} from './fir.js'
import * as T from 'three'
import {V,tau,pi,rng,group,batch,mesh,cyl,box} from './kit.js'
import plan from './plan.json'
export async function valley(scene,m,solid){
 const r=rng(plan.seed),{abs,sin,cos,hypot,max,min}=Math
 // Leave the walkable central lane at the capsule's ground plane.
 const ground=new T.PlaneGeometry(144,144,220,220);ground.rotateX(-pi/2)
 const p=ground.attributes.position,c=[]
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),z=p.getZ(i),d=max(abs(x)-17,z-26,-z-21),n=sin(x*.51)*cos(z*.49)+sin(x*.81+z*.56)
 const y=-.062+max(0,d)*(.24+.048*n)+.023*n
 p.setY(i,y)
 const track=abs(abs(x+.69*sin(z*.25))-1.25)<.37&&z>3
 const l=(track?.75:1)*(.75+.04*n+.12*r())*(1-.46*max(0,1-abs(z-1)*.38)*min(1,abs(x)*.39))
 c.push(l,l,l)
 ground.attributes.uv.setXY(i,x/5,z/5)
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(c,3));ground.computeVertexNormals()
 const coat=m.snow.clone();coat.vertexColors=true
 mesh(scene,ground,coat).castShadow=false
 const banks=group(scene)
 for(let i=0;i<174;i++){
 const s=i%2?1:-1
 let x=s*(13.9+12*r()),z=53*r()-22,y=.3+r()*1.43
 if(i<52){x=s*(4+r()*9);z=2.4+r();y=.19+r()*.37}
 if(i>=52&&i<91){x=s*(8.2+r()*7);z=7+r()*20}
 const rock=mesh(banks,new T.DodecahedronGeometry(1,1),i%3?m.rock:m.snow,x,-.14,z)
 rock.scale.set(y*(1+r()),y,y*1.4);rock.rotation.y=r()*tau
 if(i%3){
 let cap=mesh(banks,new T.DodecahedronGeometry(1,1),m.snow,x,y*.52-.12,z)
 cap.scale.copy(rock.scale);cap.scale.y*=.56;cap.rotation.y=rock.rotation.y
 }
 if(y>.52&&abs(x)<18)solid('bank'+i,[x,y*.4,z,y*2.46,y*1.1,y*2.3])
 }
 batch(banks)
 const forest=group(scene)
 // Snow lobes above sprays of evergreen needles. Shared indexed bough shapes per stand.
 const trees=[]
 for(let i=0;i<136;i++){
 let s=i%2?1:-1,x=s*(15+r()*23),z=r()*64-29,h=6+r()*13
 if(i<33){x=s*(9+r()*6);z=6+r()*24;h=4+r()*8}
 if(i>=120){x=r()*36-18;z=30+10*r()}
 const y=max(0,max(abs(x)-17,z-26,-z-21))*.2
 trees.push([x,y-.14,z,h,r()*tau])
 if(abs(x)<18&&abs(z)<28)solid('fir'+i,[x,2,z,.5,5,.5])
 }
 const close=([x,y,z])=>abs(x)<17&&z>-5
 await sprays(forest,trees.filter(close))
 for(let k=0;k<3;k++){
 const positions=[],colors=[]
 const add=(a,b,c,f)=>{
 positions.push(...a,...b,...c);for(const v of [a,b,c]){const n=f*(.76+.25*r());colors.push(n*.77,n*.94+(f<.2?.043:0),n)}
 }
 const point=(a,y,d)=>[sin(a)*d,y,cos(a)*d]
 for(let j=0;j<16;j++){
 const t=j/16,y=.115+t*.86,rad=(1-t)*(.17+r()*.055)+.012
 for(let l=0;l<9;l++){
 const a=l*tau/9+j*1.84+r()*.43,b=rad*(.69+r()*.38),tip=y-b*(.02+r()*.47)
 const o=point(a,y,.002),e=point(a,tip,b)
 for(const s of [-1,1]){
 const mid=point(a+s*.33,tip-.025,b*.68)
 add(o,e,mid,.058+r()*.042)
 for(let h=1;h<=4;h++){
 const u=h*.22,w=a+s*(r()*.22+.24)
 const start=point(a,y+(tip-y)*u,b*u)
 const end=point(w,y+(tip-y)*u-.032*r(),b*(u+.18))
 add(start,end,point(a+s*.13,start[1]-.035,u*b),.041)
 }
 if(r()>.22){
 const crest=point(a,(y+tip)*.5+.015,b*.49),ridge=point(a+s*.24,tip-.002,b*.65)
 const cap=point(a,tip+.008,b*.89)
 add(o,crest,ridge,.76);add(crest,ridge,cap,.89)
 }
 }
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 const foliage=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide})
 const set=trees.filter((_,i)=>i%3===k)
 const leaves=new T.InstancedMesh(g,foliage,set.length),wood=new T.InstancedMesh(new T.CylinderGeometry(.003,.025,1,7).translate(0,.5,0),m.pine,set.length)
 for(let [i,[x,y,z,h,a]] of set.entries()){
 const matrix=new T.Matrix4().makeRotationY(a).scale(V(h,h,h)).setPosition(x,y,z)
 wood.setMatrixAt(i,matrix);leaves.setMatrixAt(i,close(set[i])?new T.Matrix4().makeScale(0,0,0):matrix)
 }
 for(const o of [wood,leaves]){forest.add(o);o.castShadow=true;o.receiveShadow=true;o.computeBoundingSphere()}
 }
 const flakeG=new T.BufferGeometry(),pos=[]
 for(let i=0;i<3400;i++)pos.push(62*r()-31,23*r(),60*r()-23)
 flakeG.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const flakes=new T.Points(flakeG,new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{t:{value:0}},
 vertexShader:`uniform float t;void main(){vec3 p=position;p.y=mod(p.y-t*(.66+.23*sin(position.x)),23.);p.x+=sin(t*.5+position.y)*.8;p.z+=sin(t*.3+position.x);
 vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=(p.z<4.3&&abs(p.x)<13.&&p.y<7.)?0.:clamp(20./-q.z,1.,4.);}`,
 fragmentShader:`void main(){vec2 v=gl_PointCoord-.5;gl_FragColor=vec4(.76,.88,1.,.65*exp(-14.*dot(v,v)));}`}))
 scene.add(flakes)
 return {forest,flakes,banks}
}
