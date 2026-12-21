// Solace / Sun Reed • approved landscape A • handed metres +Y up
import {context} from './context.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {PI,sin,cos,abs,sqrt,hypot,pow}=Math,TAU=PI*2,V=T.Vector3,C=T.Color
export function garden({tag,mat,block}){
 const ground=tag('terrain'),path=tag('path'),beds=tag('planting')
 const grade=-.30,up=new V(0,1,0),temp=new T.Object3D()
 let seed=9408
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const R=(l,h)=>l+(h-l)*rand(),radial=(a,r,y)=>new V(r*cos(a),y,r*sin(a)),point=(x,z,y=0)=>new V(x,y+grade,z)
 function mesh(parent,g,m,name,shadows=true){
   let o=new T.Mesh(g,m)
   o.castShadow=shadows;o.receiveShadow=true;o.name=name;parent.add(o)
   return o
 }
 // Plants use a small set of hand-shaped, indexed forms and a deterministic palette.
 function instances(parent,g,m,name,list,shadow=true){
   if(!list.length)return
   let o=new T.InstancedMesh(g,m,list.length)
   list.forEach(([p,angle,scale,color],i)=>{
     temp.position.copy(p)
     typeof angle==='number'?temp.rotation.set(0,angle,0):temp.quaternion.copy(angle)
     typeof scale==='number'?temp.scale.setScalar(scale):temp.scale.copy(scale)
     temp.updateMatrix()
     o.setMatrixAt(i,temp.matrix)
     if(color)o.setColorAt(i,color)
   })
   o.castShadow=shadow;o.receiveShadow=true;o.name=name;parent.add(o)
   return o
 }
 function skin(k,c=0xffffff){let m=mat(k,c).clone();m.vertexColors=true;return m}
 function build(){
   const pos=[],uv=[],color=[],index=[]
   return {
     add(p,c,u=0,v=0){pos.push(p.x,p.y,p.z);uv.push(u,v);color.push(c.r,c.g,c.b);return pos.length/3-1},
     tri(...a){index.push(...a)},
     quad(a,b,c,d){index.push(a,b,d,b,c,d)},
     done(){let g=new T.BufferGeometry()
       for(const [k,v,i] of [['position',pos,3],['uv',uv,2],['color',color,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,i))
       g.setIndex(index);g.computeVertexNormals();return g}
   }
 }
 function surfaceBox(w,h,d,span,vertical=false,ease=0){
   const g=ease?new RoundedBoxGeometry(w,h,d,2,ease):new T.BoxGeometry(w,h,d)
   const {position:p,normal:n,uv}=g.attributes
   for(let i=0;i<p.count;i++){
     const a=abs(n.getX(i))>.7?p.getZ(i):p.getX(i)
     const b=abs(n.getY(i))>.7?p.getZ(i):p.getY(i)
     uv.setXY(i,(vertical?b:a)/span,(vertical?a:b)/span)
   }
   return g
 }
 // Grade remains continuous. Recess soil tones beneath the structure, around
 // the olive wells and at paving margins by real distance to each feature.
 const lawn=skin('gravel'),wall=mat('plaster'),pave=mat('travertine')
 const ease=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
 const wells=[[-3.7,6.46,1.15],[3.17,5.93,.8],[7.37,5.37,1.05],[-7.94,-2.8,.95],[6.92,-4.89,.88],[7.59,11.56,.9],[-7.95,11.76,.85]]
 function localShade(x,z){
   const wallDist=Math.min(9-abs(x),9.5-abs(z-3.5),
     Math.max(abs(x)-4.51,abs(z)-2.82),Math.max(abs(x)-4.82,abs(z-3.77)-.97))
   let f=.33+.67*ease(wallDist,-.03,.44)
   // Seat toe and fence shade taper onto the ground over a narrow band.
   const r=x>0?2.60:3.47,dx=3.14+r-abs(x),dz=z-(x>0?8.33:8.9)
   const theta=Math.atan2(dz,dx),end=x>0?.74:.641
   const a=Math.max(-end,Math.min(end,theta))
   f*=.39+.61*ease(hypot(dx-r*cos(a),dz-r*sin(a)),.06,.39)
   for(const [a,b,r] of wells)f*=.28+.72*ease(hypot(x-a,z-b),.13,r)
   return f
 }
 const land=new T.PlaneGeometry(18.2,19.2,90,96).rotateX(-PI/2).translate(0,grade,3.5)
 const {uv,position:lp}=land.attributes,soil=[]
 for(let i=0;i<lp.count;i++){
   let x=lp.getX(i),z=lp.getZ(i)
   uv.setXY(i,x/1.4,z/1.4)
   const f=.88+.12*cos(x*2.7+sin(5*z))*sin(z*3.8)+.06*sin(x*37+z*19)
   const bed=ease(z,5,5.7)*ease(abs(x),.72,1.47)*(1-ease(abs(x),2.7,4.8))
   const edge=ease(z,5.4,5.78)*(1-ease(z,11.3,11.93))*(1-ease(abs(x),.77,.99))
   const c=new C(0xd7c7ad).lerp(new C(0x977150),Math.max(bed,ease(abs(x),6.9,8.2)))
   c.multiplyScalar(f*localShade(x,z)*(1-.5*edge))
   soil.push(c.r,c.g,c.b)
 }
 land.setAttribute('color',new T.Float32BufferAttribute(soil,3))
 mesh(ground,land,lawn,'Decomposed granite',false)
 const stones=[]
 for(let i=0;i<9;i++){
   const g=surfaceBox(1.62,.07,.63,pave.userData.span,false,.013)
   let u=g.attributes.uv
   for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*(i%2?-1:1)+i*.371+.16,u.getY(j)+i*.281+.18)
   stones.push(g.translate(0,grade-.014,5.782+.695*i))
 }
 mesh(path,mergeGeometries(stones),pave,'Honed limestone • 9 courses')
 // Arc profiles with a small exposed coping, gap and rounded lip. A second narrower course is the wall proper.
 const curves=[]
 for(const s of [-1,1]){
   const radius=s>0?2.6:3.47,arc=s>0?.74:.641,x=3.14+radius,z=s>0?8.33:8.9
   const sections=31
   const poly=[[-.13,-.033],[-.13,.409],[-.124,.415],[-.147,.42],[-.147,.46],[-.14,.47],[.14,.47],[.147,.46],[.147,.42],[.124,.415],[.13,.409],[.13,-.033]]
   const form=new T.BufferGeometry(),pts=[],trs=[],tex=[]
   for(let i=0;i<=sections;i++){
     const a=-arc+2*arc*i/sections
     poly.forEach(([dr,h],j)=>{
       let r=radius+dr
       pts.push(s*(x-r*cos(a)),grade+h,z+r*sin(a));tex.push(a*r/wall.userData.span,(h+(j>=6?.4:0))/wall.userData.span)
       if(i&&j){
         let k=pts.length/3-1,l=k-poly.length
         if(s>0)trs.push(l-1,l,k,k,k-1,l-1)
         else trs.push(l,l-1,k,k,l-1,k-1)
       }
     })
   }
   for(let k of [0,poly.length*sections]){
     for(let i=0;i<5;i++){
       const v=k+i,w=k+11-i
       if((s>0)===(k===0))trs.push(v,w,v+1,v+1,w,w-1)
       else trs.push(w,v,v+1,w,v+1,w-1)
     }
   }
   form.setAttribute('position',new T.Float32BufferAttribute(pts,3));form.setAttribute('uv',new T.Float32BufferAttribute(tex,2));form.setIndex(trs)
   form.computeVertexNormals();curves.push(form)
   for(let j=0;j<10;j++){
     const a=-arc+arc*(2*j+1)/10
     block(s*(x-radius*cos(a)),z+radius*sin(a),.28,.01+radius*arc*.2,s*a)
   }
 }
 let arcMat=wall.clone();arcMat.side=T.DoubleSide
 mesh(path,mergeGeometries(curves),arcMat,'Cast seat • asymmetrical arcs')
 const boards=[],rails=[],cedar=mat('cedar',0xbcb8b4)
 for(const s of [-1,1])for(const side of [false,true]){
   const w=side?19:18,N=side?155:147
   for(let i=0;i<N;i++){
     const q=-w/2+(i+.5)*w/N
     boards.push([point(side?s*9:q,3.5+(side?q:s*9.5),.83),side?PI/2:0,1,new C().setScalar(R(.62,1.06))])
   }
   for(let y of [.18,1.41])rails.push(surfaceBox(w,.08,.068,1.6).rotateY(side?PI/2:0).translate(side?s*9.052:0,grade+y,3.5+(side?0:s*9.552)))
 }
 instances(ground,surfaceBox(.116,1.68,.034,1.6,true),cedar,'Western red cedar battens',boards)
 mesh(ground,mergeGeometries(rails),mat('walnut'),'Fence rails')
 // A recessed bronze gate surround marks the end of the gravel arrival court.
 const frame=[]
 for(const s of [-1,1]){
   frame.push(surfaceBox(.084,1.818,.116,.5,true).translate(.81*s,grade+.90,12.923))
   for(let x of [2.8,4.8,6.8,8.9]){
     frame.push(surfaceBox(.027,1.7,.04,.5,true).translate(s*x,grade+.85,12.97))
     frame.push(surfaceBox(.027,1.7,.04,.5,true).translate(s*x,grade+.85,-5.97))
   }
   for(let i=0;i<10;i++)frame.push(surfaceBox(.04,1.7,.027,.5,true).translate(s*8.97,grade+.85,i*2-5.4))
 }
 frame.push(surfaceBox(1.71,.08,.115,.5).translate(0,grade+1.84,12.92))
 for(let h of [.13,1.61])frame.push(surfaceBox(1.49,.054,.048,.5).translate(0,grade+h,12.885))
 mesh(ground,mergeGeometries(frame),mat('iron'),'Court surround')
 const planks=[]
 for(let i=0;i<14;i++)planks.push(surfaceBox(.10,1.69,.044,1.3,true).translate((i-6.5)*.106,grade+.85,12.937))
 mesh(ground,mergeGeometries(planks),mat('walnut',0xb4a381),'Walnut gate • closed')
 const pull=[surfaceBox(.025,.43,.024,.5,true,.007).translate(.58,grade+1,12.83)]
 for(let y of [.84,1.16])pull.push(surfaceBox(.025,.024,.1,.5,false,.005).translate(.58,grade+y,12.87))
 mesh(ground,mergeGeometries(pull),mat('bronze'),'Bronze pull')
 // Horizons built in polar rings, with distinct rocky outcrops and valleys.
 const hill=build(),hillmat=skin('meadow'),count=448
 // Keep near plantings independent of the distant relief sampling rate.
 for(let i=0;i<193*23;i++)rand()
 for(let row=0;row<=44;row++)for(let i=0;i<=count;i++){
   const j=row*.5
   const a=TAU*i/count,r=16.5+j*3.15
   const high=2.3*sin(4*a+j*.31)+1.1*cos(8*a-j*.35)+.8*cos(11*a+j*.44)+.37*sin(19*a+j*.95)+.24*sin(49*a+3*j)
   // Overlapping chaparral massifs. Incise a near drainage fan into
   // two irregular crest lines and leave open gaps to the far horizon.
   const near=Math.exp(-((j-4)**2)/4),far=Math.exp(-((j-14)**2)/16)
   const ravine=Math.abs(sin(a*13+.19*j+.76*sin(a*5+j*.25)))
   const crest=near*(2.35+1.7*sin(5*a)) + far*(6.8+3*sin(6*a)) + (j/22)**3*(8.1+5.3*cos(3*a))
   const fissure=(1-Math.abs(sin(33*a+.54*j+.85*sin(13*a-.6*j))))**3
   const grain=.22*sin(76*a+1.3*j)+.16*cos(107*a-1.82*j)+.1*sin(165*a+1.5*j)
   const y=-1.14+Math.max(0,j-1)*.30+Math.min(1,j*.28)*(.74*high+.81*crest+1.2*ravine+.23*cos(37*a+2.5*j)-.83*fissure+grain)
   const p=radial(a,r,y)
   const c=new C(0x555c39).lerp(new C(0xcabb8e),.45+.18*sin(7*a+j*.48)+.12*cos(a*48+1.7*j)-.19*fissure)
   const k=hill.add(p,c.lerp(new C(0x9baabc),.86*(1-Math.exp(-.035*(r-16.5)))),p.x/6,p.z/6)
   if(i&&j)hill.quad(k-count-2,k-count-1,k,k-1)
 }
 mesh(ground,hill.done(),hillmat,'Chaparral ridges',false)
 const growth=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.8})
 growth.name='Sun reed • cuticles'
 const bark=skin('bark'),tree=build()
 function limb(base,end,bend,r,q,n=8,L=6){
   const curve=new T.QuadraticBezierCurve3(base,base.clone().lerp(end,.42).add(bend),end)
   const B=curve.computeFrenetFrames(L,false)
   for(let i=0;i<=L;i++){
     const t=i/L,o=curve.getPointAt(t),c=new C().setScalar(.83+.24*t)
     for(let j=0;j<=n;j++){
       const a=j*TAU/n,s=(r*(1-t)+q*t)*(1+.16*sin(3*a+t*2)+.08*sin(7*a+t))
       const v=o.clone().addScaledVector(B.normals[i],s*cos(a)).addScaledVector(B.binormals[i],s*sin(a))
       const k=tree.add(v,c,a*r/1.2,t*curve.getLength()/1.2)
       if(i&&j)tree.quad(k-n-2,k-n-1,k,k-1)
     }
   }
 }
 const herb=build()
 // One split shoot of Olea with alternating pairs of lance-shaped folded leaves
 for(let i=0;i<4;i++){
   const a=2.4*i,r=R(.13,.248),p=radial(a,r,R(.076,.28)),c=new C(0x75694e)
   const s=radial(a+PI/2,.004,0),j=herb.add(s,c);herb.add(s.clone().negate(),c,1);herb.add(p,c,.5,1);herb.tri(j,j+1,j+2)
   for(let k=0;k<11;k++){
     const b=a+k*2.9,o=p.clone().multiplyScalar(.2+.078*k),u=radial(b,.025,0),v=radial(b+PI/2,R(.09,.155),R(.035,.105))
     const m=new C(0x48612c).lerp(new C(0xacc487),rand()).multiplyScalar(R(.59,1.24))
     // Two stations follow a hanging olive blade. The far pair tapers and twists.
     const l=herb.add(o,m.clone().multiplyScalar(.65),.5,0)
     const color=m.clone().lerp(new C(0x99a073),.18)
     for(let h=0;h<2;h++){
      const t=h?.71:.30,s=.65+.08*sin(17*b)
      const mid=o.clone().addScaledVector(v,t)
      mid.y+=.012*sin(PI*t)-.055*t*t
      const edge=radial(b+.49*t,s*(h?.021:.023),s*.011*sin(3*b+4*t))
      herb.add(mid.clone().add(edge),color,1,t)
      herb.add(mid.sub(edge),color.clone().multiplyScalar(.8),0,t)
     }
     const tip=o.clone().add(v);tip.y-=.055
     herb.add(tip,m,.5,1)
     herb.tri(l,l+1,l+2);herb.quad(l+2,l+1,l+3,l+4);herb.tri(l+4,l+3,l+5)
   }
 }
 const spray=herb.done()
 for(const [x,z,s,mass] of [[-3.7,6.46,1,16],[7.37,5.37,.93,12],[-7.94,-2.8,.88,8],[6.92,-4.89,.9,8],[7.59,11.56,.78,6],[-7.95,11.76,.78,6]]){
   const origin=point(x,z,-.08),p=(a,r,h)=>origin.clone().addScaledVector(radial(a,r,h),s)
   const sprays=[],neck=p(.23,.16,.86)
   block(x,z,s*.59,s*.56)
   limb(origin,neck,new V(-.2,0,-.13),.255*s,.14*s,13)
   for(let i=0;i<5;i++){
     const a=2.399*i+R(-.33,.33)
     limb(p(a,.35,.01),p(.23,.09,.51),radial(a,-.2,-.15),.107*s,.066*s,7,4)
     const elbow=p(a,R(.49,.99),R(1.65,2.44))
     limb(neck,elbow,radial(a+.64,R(.1,.55),-.16),s*.109,s*.05,9)
     for(let j=0;j<5;j++){
       const b=a+j*1.24,tip=elbow.clone().addScaledVector(radial(b,R(.54,1.08),R(.28,1.28)),s)
       limb(elbow,tip,radial(b-.8,.28,-.19),s*.052,s*.012,6,4)
       for(let h=0;h<mass;h++){
         const dest=tip.clone().addScaledVector(radial(rand()*TAU,sqrt(rand())*.73,R(-.48,.66)),s)
         limb(tip,dest,radial(b,.073,.023),.011,.003,3,1)
         sprays.push([dest,new T.Quaternion().setFromEuler(new T.Euler(R(-1,1),R(-3,3),R(-1,1))),s*R(.86,1.47),new C().setScalar(R(.87,1.18)*(.65+.54*ease(dest.y,1.2,3.45)))])
       }
     }
   }
   instances(beds,spray,growth,'Olea • shoots',sprays)
 }
 mesh(beds,tree.done(),bark,'Olea • forks')
 // Pocket gravel mulch
 const pebbles=[]
 for(let i=0;i<1250;i++){
   const x=R(-8,8),z=R(5.45,12)
   if(abs(x)<.84)continue
   let l=R(.009,.041)
   pebbles.push([point(x,z,.001),rand()*TAU,new V(l,l*.42,l*.68),new C(0x99734e).lerp(new C(0xf8d3a0),rand())])
 }
 instances(ground,new T.OctahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),'Scree',pebbles,false)
 // Blue agaves. Blades follow a central channel and twist upward to a marginal thorn.
 const rosette=build(),agaves=[]
 for(let k=0;k<28;k++){
   const a=2.39996*k+.22*sin(7*k),f=k/28,h=(.33+f*.8)*(1+.12*cos(k*16)),r=.82*(1-f)+.05,blue=new C(0x428078).lerp(new C(0xadbfaa),rand())
   for(let i=0;i<=7;i++){
     const t=i/7,w=(.025+.115*sin(pow(t,.72)*PI))*(1-f*.47)*(1-.95*t**9),phi=a+.13*t
     let p=radial(phi,r*(1.55*t-.55*t*t),h*t-.087*sin(PI*t)+.109*t**7)
     for(let j=-1;j<=1;j++){
       const c=blue.clone().lerp(new C(0xc8bf6b),j?.13*t:0).multiplyScalar((.15+t*1.03)*(j?1:.72))
       const l=rosette.add(p.clone().add(radial(phi+PI/2,w*j,w*.45*abs(j))),c,(j+1)/2,t)
       if(i&&j>-1)rosette.quad(l-4,l-3,l,l-1)
     }
   }
 }
 for(const [x,z,r] of [[3.17,5.93,1.10],[4.45,6.43,.6],[5.13,9.54,.82],[-6.74,8.84,.94],[-4.63,10.37,.6],[7.61,-1,1.1],[-7.8,1.42,.84],[1.37,-5,.83],[8.12,8.6,.91]]){
   agaves.push([point(x,z,-.03),rand()*TAU,r])
   block(x,z,.85*r,.85*r)
 }
 instances(beds,rosette.done(),growth,'Agave • folded blades',agaves)
 // A swale of soft grass opens up the path. Keep the central stones free.
 function bank(side,z){
    return .962+(side===1?.96:.58)*(.5+.5*cos(1.32*z+(side>0?1.64:4.43)))+
      .17*sin(2.42*z)+.46*ease(z,10.45,11.7)
 }
 const tuft=build(),clumps=[]
 for(let i=0;i<84;i++){
   const a=TAU*rand(),f=rand(),len=R(.39,.83)*(1-.59*f),w=R(.004,.009),straw=i<34
   const c=new C(0x8f913e).lerp(new C(straw?0xffdf9f:0x779742),rand())
   for(let j=0;j<=7;j++){
     const t=j/7,bend=f*(.135+.52*t*t)+.034*sin(a*3+.4)*sin(PI*t)
     const v=radial(a+.17*t,bend,len*(2.36*t-1.36*t*t)-.032-f*.23*t**4)
     v.x+=(.196+.102*sin(14*a))*t*t;v.z-=.067*t+.023*sin(t*PI*1.5)*sin(3*a)
     // Split the plume into fine terminal awns. Each one grows out of 
     // the actual blade, and follows the same lean.
     if(straw && j===6 && i%3===0){
       for(const s of [-1,1]){
        const tip=v.clone().add(radial(a+.8*s,.064,.073-.034*f))
        tip.x+=.036
        const offset=radial(a,.003,0)
        const n=tuft.add(v,c,.5,t)
        tuft.add(tip.clone().lerp(v,.44).add(offset),c,0,.92)
        tuft.add(tip,c,1,1)
        tuft.tri(n,n+1,n+2)
       }
     }
     const width=w*((1-.93*t)+(straw?1.24*Math.exp(-(((t-.8)/.14)**2)):0))
     const tint=c.clone().multiplyScalar(.14+.98*t)
     const l=tuft.add(v.clone().add(radial(a+PI/2,width,0)),tint,0,t)
     tuft.add(v.sub(radial(a+PI/2,width,0)),tint,1,t)
     if(j)tuft.quad(l-2,l-1,l+1,l)
   }
 }
 const flowers=build(),blooms=[[],[],[]]
 for(let i=0;i<10;i++){
   const a=i*2.4,o=radial(a,R(.01,.19),-.012),p=radial(a,R(.14,.34),R(.35,.58)),u=radial(a+PI/2,.0025,0),leaf=new C(0x86a458)
   const k=flowers.add(o.clone().add(u),leaf,0,0);flowers.add(o.clone().sub(u),leaf,1,0)
   flowers.add(p.clone().sub(u),leaf,1,1);flowers.add(p.clone().add(u),leaf,0,1);flowers.quad(k,k+1,k+2,k+3)
   for(let j=0;j<3;j++){
      const b=a+j*2.41,d=o.clone().lerp(p,.21+.12*j),w=radial(b+PI/2,.012,0)
      const m=flowers.add(d.clone().add(w),leaf,0,0)
      flowers.add(d.clone().sub(w),leaf,1,0)
      flowers.add(d.clone().add(radial(b,.074,.068)),leaf,.5,1)
      flowers.tri(m,m+1,m+2)
   }
   const r=R(.014,.035),center=new C(0xd08512),face=new C(0xffffff)
   for(let j=0;j<6;j++){
     const b=TAU*j/6
     const l=flowers.add(p,center,.5,0)
     for(const [offset,scale] of [[-.41,.75],[-.24,.99],[.13,1.02],[.38,.77]])
      flowers.add(p.clone().add(radial(b+offset,r*scale,.008+.01*cos(b+a)+.007*scale)),face,offset+.5,1)
     flowers.tri(l,l+2,l+1,l,l+3,l+2,l,l+4,l+3)
   }
 }
 const flowerGeo=flowers.done()
 for(let s of [-1,1]){
   for(let i=0;i<42;i++){
     const z=R(5.93,11.61),x=R(1.27,2.74)
     const tuft=[point(s*x,z),rand()*TAU,R(.73,1.26),new C().setScalar(R(.7,1.18))]
     if(z<(s>0?10.84:11.6)&&x>bank(s,z)+.1)clumps.push(tuft)
   }
   for(let i=0;i<86;i++){
     const x=s*R(1.22,2.75),z=R(5.63,11.75),row=(Math.floor(z*1.22)+(s>0?0:1))%3
     const pos=[point(x,z),TAU*rand(),R(.75,1.16)]
     if(z<(s>0?10.84:11.6)&&abs(x)>bank(s,z)+.03)blooms[row].push(pos)
   }
   for(let i=0;i<28;i++)clumps.push([point(s*R(7.28,8.71),R(-5.38,12.49)),rand()*TAU,R(.71,1.35)])
   for(let i=0;i<8;i++)clumps.push([point(s*R(.5,6.95),R(-5.63,-4.97)),rand()*TAU,R(.85,1.16)])
 }
 // Additional side drifts are seeded independently of the existing grove.
 const savedSeed=seed
 for(const side of [-1,1]){
  for(let j=0;j<9;j++){
   const x=R(7.94,8.43)*side,z=R(-4.68,11.42)
   for(let i=0;i<8;i++){
    const pt=point(x+R(-.32,.32),z+R(-.55,.55))
    blooms[j%3].push([pt,rand()*TAU,R(.74,1.32)])
   }
  }
 }
 seed=savedSeed
 const understory=[]
 for(let s of [-1,1]){
   for(let i=0;i<142;i++){
     let x=s*R(1.19,2.74),z=R(5.68,11.71)
     if(i<37){x=s*R(3.87,4.33);z=R(6.52,10.28)}
     if(i<13){x=s*R(1.18,7.54);z=R(12.44,12.73)}
     let r=R(.63,.98)
     const companion=[point(x,z,-.025),rand()*TAU,new V(r,r*.99,r),new C(0xa3c090).multiplyScalar(R(.9,1.33))]
     if(i<37||(z<(s>0?10.84:11.6)&&abs(x)>bank(s,z)-.05))understory.push(companion)
   }
 }
 instances(beds,spray,growth,'Sage • companion planting',understory)
 instances(beds,tuft.done(),growth,'Stipa • panicles',clumps)
 for(let j=0;j<3;j++){
   const m=growth.clone();m.color.set([0xff921e,0xfff7dc,0xb28cc1][j])
   instances(beds,flowerGeo,m,'Meadow • drift '+j,blooms[j])
 }

 // Short mown clearings and broken margins. Irregular blades use one tiny
 // index buffer. Ground color follows the moisture contour and the cut edge.
 seed=0xbad1e5
 const turf=build(),fescue=build(),tufts=[],border=[]
 for(let k=0;k<43;k++){
   const p=radial(k*2.4,sqrt(rand())*.107,-.016)
   const a=R(0,TAU),w=radial(a,R(.0017,.004),0)
   const s=p.clone().add(radial(a+1.03,R(.012,.048),R(.041,.083)))
   const c=new C(0x64872e).lerp(new C(0xc2ca62),rand())
   const j=fescue.add(p.clone().sub(w),c.clone().multiplyScalar(.33),0,0)
   fescue.add(p.add(w),c.clone().multiplyScalar(.46),1,0)
   fescue.add(s,c,.5,1)
   fescue.tri(j,j+1,j+2)
 }
 const edgeRock=(x,z,k)=>{
   const l=R(.017,.045)*k
   border.push([point(x,z,.02*l),R(0,TAU),new V(l,l*R(.2,.48),l*.63),
     new C(0x775339).lerp(new C(0xcda578),rand())])
 }
 for(const side of [-1,1]){
   for(const front of [true,false]){
     const z0=front?5.65:-4.78,z1=front?12.24:12.3,N=front?88:116,M=front?4:10
     function edges(z){
       const atEnds=.67*ease(Math.min(z-z0,z1-z),.05,.55)+.29
       let a,b
       if(front){
         a=.848+.034*sin(4.2*z)
         b=Math.max(a+.15,bank(side,z))
       }else{
         a=5.32+.32*cos(1.4*z+side)+.19*cos(z*2.84)-1.09*ease(z,4.9,7)
         b=7.30+.36*sin(z*1.22+side)+.40*sin(.83*z)+.16*sin(2.3*z)
         if(z<-.5)a=Math.max(5,a)
         if(side===1){
           const ramp=ease(z,4.96,6.41)
           a=Math.max(a,6.166+.042*sin(2*z)-2.68*ramp)
           b=Math.max(b,a+.49)
         }
       }
       const width=(b-a)*atEnds
       return [(a+b-width)/2,(a+b+width)/2]
     }
     for(let i=0;i<=N;i++){
       const z=z0+(z1-z0)*i/N,[a,b]=edges(z)
       for(let j=0;j<=M;j++){
         const x=side*(a+(b-a)*j/M+R(-.014,.014))
         const fade=ease(Math.min(i,N-i,j,M-j),0,1.35)
         const moss=new C(0x659746).lerp(new C(0x9bbc52),.45+.25*sin(x*2.3+z)+.23*cos(4*x-3*z))
         moss.lerp(new C(0xcdaf68),.48*(1-fade))
         moss.multiplyScalar((1.06+.36*fade)*localShade(x,z)*R(.83,1.16))
         // Compensate for the dry original meadow master in irrigated areas.
         moss.g*=1.41
         const y=-.009+.026*fade+.0019*sin(3*z+x)
         let k=turf.add(point(x,z,y),moss,x/.61,z/.61)
         if(i&&j){if(side>0)turf.quad(k-M-2,k-1,k,k-M-1);else turf.quad(k-M-2,k-M-1,k,k-1)}
       }
     }
     for(let j=0;j<(front?675:1630);j++){
       const z=R(z0+.04,z1-.04),[a,b]=edges(z)
       const t=j%3?rand():(rand()>.5?.96:.04),x=side*(a+(b-a)*t)
       const fade=ease(Math.min(t,1-t)*M,0,1.35)
       const y=.002+.014*fade
       tufts.push([point(x,z,y),R(0,TAU),new V(front?.61:1.18,R(.89,1.18),front?.61:1.18),new C().setScalar(R(.56,1.08)*localShade(x,z))])
       if(j%4===0)edgeRock(side*(b+R(0,.14)),z,1)
       if(front&&j%3===0)edgeRock(side*R(.808,.872),z,.55)
     }
   }
 }
 mesh(ground,turf.done(),skin('meadow'),'Mown openings • mixed fescues',false)
 instances(beds,fescue.done(),growth,'Fescue • sheared margin',tufts,false)
 const tuftSeed=seed
 // Broad, drooping blades with tapered tips and lighter upper thirds.
 // Kept separate from the thin upright cuttings, with their own seed.
 const curls=build(),spreads=[]
 seed=78012
 for(let i=0;i<41;i++){
   const a=R(0,TAU),root=radial(i*2.4,.165*sqrt(rand()),-.012)
   const w=radial(a+PI*.5,R(.0019,.0046),0),h=R(.028,.073)
   const flex=R(.014,.058),turn=R(-.9,.9)
   const bend=root.clone().add(radial(a,flex*.26,h*.77))
   const tip=root.clone().add(radial(a+turn*.35,flex,h*(1.48-flex*7.3)))
   let leaf=new C(0x56762c).lerp(new C(0xc1d768),rand()*.74)
   const dark=leaf.clone().multiplyScalar(.31)
   const k=curls.add(root.clone().sub(w),dark);curls.add(root.add(w),dark)
   w.multiplyScalar(.7)
   curls.add(bend.clone().add(w),leaf);curls.add(bend.sub(w),leaf)
   curls.add(tip,leaf.clone().multiplyScalar(1.54))
   curls.quad(k,k+1,k+2,k+3);curls.tri(k+2,k+4,k+3)
 }
 const bladeGeo=curls.done()
 for(let j=0;j<tufts.length;j++){
  let [p,angle,scale,tint]=tufts[j]
  if(abs(p.x)<3||p.z<4.6||abs(p.x)>7.12||p.y<-.289)continue
  spreads.push([p,angle,new V(1,R(.8,1.21),1),tint.clone().multiplyScalar(1.28)])
 }
 for(let side of [-1,1])instances(beds,bladeGeo,growth,'Fescue • bent tips '+side,spreads.filter(v=>v[0].x*side>0),false)
 seed=tuftSeed
 const rockMat=new T.MeshStandardMaterial({roughness:.96})
 rockMat.name='Granite grains'
 instances(ground,new T.IcosahedronGeometry(1,0),rockMat,'Scree • cut margin',border,false)

 // Mounding mock orange, sage and purple hopseed. Bud tint and leaf curvature
 // belong to the shoot. Separate tapered twigs join each pair to the root.
 const shrub=build(),shrubs=[]
 for(let k=0;k<40;k++){
   const a=2.39996*k,f=sqrt((k+.7)/40)
   const o=radial(a,.075*f,-.046),top=radial(a,f*R(.31,.46),sqrt(1-.82*f*f)*R(.45,.60))
   const h=radial(a+.7,.006,0),wood=new C(0x624722)
   const p=shrub.add(o.clone().sub(h),wood);shrub.add(o.clone().add(h),wood,1,0)
   shrub.add(top,wood,.5,1);shrub.tri(p,p+1,p+2)
   for(let j=0;j<9;j++){
     let t=.27+.089*j,b=a+j*2.399+R(-.31,.31),l=R(.078,.153)
     const base=o.clone().lerp(top,t),v=radial(b,l,R(.034,.105))
     const off=radial(b+PI/2,l*.24,R(-.025,.025))
     const mid=base.clone().addScaledVector(v,.59);mid.y+=.019
     const c=new C().setScalar((.17+.91*t*t)*R(.67,1.26))
     const tip=base.clone().add(v),ridge=mid.clone();ridge.y-=.011
     const q=shrub.add(base,c.clone().multiplyScalar(.42),.5,0)
     shrub.add(mid.clone().sub(off),c.clone().multiplyScalar(.72),0,.6)
     shrub.add(ridge,c.clone().multiplyScalar(.89),.5,.6)
     shrub.add(mid.clone().add(off),c,1,.6)
     shrub.add(tip,c.clone().multiplyScalar(1.07),.5,1)
     shrub.tri(q,q+1,q+2,q,q+2,q+3,q+1,q+4,q+2,q+2,q+4,q+3)
   }
 }
 function plant(x,z,r,h,tint){
   shrubs.push([point(x,z),R(0,TAU),new V(r,h,r*R(.74,1.12)),new C(tint).multiplyScalar(R(.8,1.22))])
 }
 for(const sign of [-1,1]){
   for(let j=0;j<14;j++){
     const z=-4.87+j*1.25+R(-.25,.25)
     plant(sign*R(8.04,8.35),z,R(1.14,1.62),R(1.36,2.86),[0x596f32,0x819447,0x777e2e,0x475f35][j%4])
   }
   for(let j=0;j<7;j++){
     const x=1.36+1.04*j
     plant(sign*x,R(12.20,12.52),R(1.05,1.49),R(.91,2.56),j===3?0x904039:0x647936)
     plant(sign*x,R(-5.37,-5.18),R(.92,1.42),R(1,2.41),0x586b31)
   }
   for(let j=0;j<12;j++){
     const z=R(5.47,11.83),x=sign*R(Math.max(1.53,bank(sign,z)+.17),2.87)
     plant(x,z,R(.69,1.24),R(.54,.97),[0x637925,0x88a135,0x829369,0x919646,0x667e3b,0x9d4440][j%6])
   }
   for(let j=0;j<6;j++){
     const z=R(6.9,10.13),x=sign*R(3.87,4.22)
     plant(x,z,R(.84,1.2),R(.87,1.54),j===2?0x833630:0x708e38)
   }
 }
 instances(beds,shrub.done(),growth,'Mixed hedges • alternating leaf pairs',shrubs)
 context({ground,mat,mesh,instances,build,block,surfaceBox})
}
