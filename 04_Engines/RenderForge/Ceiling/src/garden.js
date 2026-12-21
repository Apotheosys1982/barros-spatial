// Solace / Sun Reed • approved landscape A • handed metres +Y up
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
 const lawn=mat('gravel',0xdbcdba),wall=mat('plaster'),pave=mat('travertine')
 const land=new T.PlaneGeometry(18.2,19.2).rotateX(-PI/2)
 const uv=land.attributes.uv
 for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*18.2/.96,uv.getY(i)*19.2/.96)
 mesh(ground,land.translate(0,grade,3.5),lawn,'Decomposed granite',false)
 const stones=[]
 for(let i=0;i<9;i++){
   const g=surfaceBox(1.62,.07,.63,pave.userData.span,false,.013)
   let u=g.attributes.uv
   for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)+i*.371,u.getY(j)+i*.281)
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
   const y=-1.14+Math.max(0,j-1)*.42+Math.min(1,j*.28)*(.74*high+.81*crest+1.2*ravine+.23*cos(37*a+2.5*j)-.83*fissure+grain)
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
   const a=2.4*i,r=R(.135,.264),p=radial(a,r,R(.08,.29)),c=new C(0x75694e)
   const s=radial(a+PI/2,.004,0),j=herb.add(s,c);herb.add(s.clone().negate(),c,1);herb.add(p,c,.5,1);herb.tri(j,j+1,j+2)
   for(let k=0;k<11;k++){
     const b=a+k*2.9,o=p.clone().multiplyScalar(.2+.078*k),u=radial(b,.025,0),v=radial(b+PI/2,R(.09,.155),R(.035,.105))
     const m=new C(0x495626).lerp(new C(0xb0b27c),rand()).multiplyScalar(R(.55,1.18))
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
 for(const [x,z,s,mass] of [[-3.7,6.46,1,16],[7.37,5.37,.93,12],[-7.94,-2.8,.88,8],[5.67,-4.89,.9,8],[7.59,11.56,.78,6],[-7.95,11.76,.78,6]]){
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
         sprays.push([dest,new T.Quaternion().setFromEuler(new T.Euler(R(-1,1),R(-3,3),R(-1,1))),s*R(.85,1.48),new C().setScalar(R(.79,1.25))])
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
   const a=2.39996*k,f=k/28,h=.33+f*.8,r=.82*(1-f)+.05,blue=new C(0x547476).lerp(new C(0x9eb1a1),rand())
   for(let i=0;i<=7;i++){
     const t=i/7,w=(.025+.115*sin(pow(t,.72)*PI))*(1-f*.47)*(1-.95*t**9),phi=a+.13*t
     let p=radial(phi,r*(1.55*t-.55*t*t),h*t-.087*sin(PI*t)+.109*t**7)
     for(let j=-1;j<=1;j++){
       const c=blue.clone().multiplyScalar((.25+t*.92)*(j?.98:.75))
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
 const tuft=build(),clumps=[]
 for(let i=0;i<84;i++){
   const a=TAU*rand(),f=rand(),len=R(.38,.89)*(1-.6*f),w=R(.003,.008),straw=i<40
   const c=new C(0xbba15e).lerp(new C(straw?0xffe5ab:0x849044),rand())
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
   const r=R(.017,.044),center=new C(0xd08512),face=new C(0xffffff)
   for(let j=0;j<6;j++){
     const b=TAU*j/6
     const l=flowers.add(p,center,.5,0)
     flowers.add(p.clone().add(radial(b-.39,r,.01+.014*cos(b+a))),face,0,1)
     flowers.add(p.clone().add(radial(b+.39,r,.01+.014*cos(b+a))),face,1,1)
     flowers.tri(l,l+2,l+1)
   }
 }
 const flowerGeo=flowers.done()
 for(let s of [-1,1]){
   for(let i=0;i<42;i++){
     const z=R(5.93,11.61),x=R(1.27,2.74)
     clumps.push([point(s*x,z),rand()*TAU,R(.73,1.26),new C().setScalar(R(.7,1.18))])
   }
   for(let i=0;i<86;i++){
     const x=s*R(1.22,2.75),z=R(5.63,11.75),row=(Math.floor(z*1.22)+(s>0?0:1))%3
     blooms[row].push([point(x,z),TAU*rand(),R(.69,1.24)])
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
     understory.push([point(x,z,-.025),rand()*TAU,new V(r,r*.99,r),new C(0xa3c090).multiplyScalar(R(.9,1.33))])
   }
 }
 instances(beds,spray,growth,'Sage • companion planting',understory)
 instances(beds,tuft.done(),growth,'Stipa • panicles',clumps)
 for(let j=0;j<3;j++){
   const m=growth.clone();m.color.set([0xff921e,0xfff7dc,0xb28cc1][j])
   instances(beds,flowerGeo,m,'Meadow • drift '+j,blooms[j])
 }
}
