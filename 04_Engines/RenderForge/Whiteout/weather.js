import * as T from 'three'
import {group,batch,box,beam,cyl,arc,label,rng,pi,V} from './kit.js'
import P from './plan.json'
// Environmental dressing independent of the frozen station kit.
export function detail(scene,m,bots){
 const g=group(scene),rand=rng(94)
 for(const s of [-1,1]){
 for(let i=0;i<8;i++){
 const z=-1-i*1.9
 box(g,m.iron,13.05*s,3.24,z,.24,6.65,.19)
 box(g,m.orange,13.2*s,1.34,z,.06,.24,.23)
 for(let y of [4.25,4.55,5.55])box(g,m.rail,13.15*s,y,z,.22,.14,1.92)
 }
 for(let i=0;i<5;i++){
 const x=s*(3.4+i*2.29)
 for(let j=0;j<12;j++){
 const y=.35+j*.295
 box(g,m.white,x+.21*s,y,2.93-.245*y,.034,.036,.06)
 }
 }
 }
 for(let i=0;i<P.stations.length;i++){
 const [x,z,t]=P.stations[i]
 for(const s of [-1,1]){
 box(g,m.iron,x+.55*s,1.04,z+.517,.115,1.97,.052,.017)
 box(g,m.rail,x+.54*s,.68,z+.54,.124,.33,.069,.012)
 for(let j=0;j<7;j++)cyl(g,m.rail,x+.55*s,.17+j*.28,z+.55,.021,.024,6).rotation.x=pi/2
 box(g,m.orange,x+s*.54,1.81,z+.55,.102,.095,.028)
 for(const yy of [1.09,1.655])cyl(g,m.iron,x+s*.431,yy,z+.55,.016,.018,8).rotation.x=pi/2
 }
 for(const yy of [.061,.965,1.81])box(g,m.iron,x,yy,z+.482,1.08,.064,.09,.012)
 for(let j=0;j<10;j++)box(g,m.black,x-.48+j*.106,.8,z+.464,.04,.132,.007).rotation.z=-.39
 for(let j=0;j<3;j++)cyl(g,m.iron,x,2+j*.048,z,.35,.018)
 box(g,label(t),x,1.38,z-.45,.95,.26,.05).rotation.y=pi
 box(g,m.orange,x,.74,z-.45,1.06,.078,.036)
 for(let y of [1,1.76])box(g,m.rail,x,y,z-.47,1.07,.075,.08)
 }
 for(let s of [-1,1]){
 const name=label(s>0?'EAST   02':'01   WEST')
 box(g,name,11.8*s,2.7,-6,2.4,.56,.08).rotation.y=-s*pi/2
 }
 box(g,label('NORTH    03'),0,3,-15.47,3,.56,.09)
 box(g,label('EXIT     ↑'),0,4, .63,2.62,.43,.055).rotation.y=pi
 for(let s of [-1,1]){
 for(const [x,z] of [[7*s,-2],[5*s,-10]]){
 for(let dx of [-.92,.92])for(let dz of [-.48,.48])box(g,m.rail,x+dx,1.7,z+dz,.04,.98,.04)
 for(let y of [.1,.86,1.08,2.21])box(g,m.rail,x,y,z,2.06,.048,1.23,.012)
 for(let side of [-1,1])for(let j=0;j<15;j++)box(g,m.black,x+(j-7)*.079,.49,z+side*.588,.033,.53,.035)
 }
 for(let j=0;j<6;j++){
 const z=-2-j*2.24
 for(const x of [3.13,3.42,3.71])box(g,m.rail,x*s,6.03,z,.148,.16,2.25,.032)
 box(g,m.gold,s*3.42,5.94,z,.91,.046,.094)
 box(g,m.iron,s*10.75,2.65,z,1.23,.38,2.21,.08)
 for(let i=0;i<5;i++)box(g,m.black,10.13*s,2.67,z+(i-2)*.33,.052,.14,.17)
 for(let i=0;i<4;i++)box(g,m.orange,2.33*s,.021,z+.25*i,.12,.006,.032).rotation.y=.34*s
 }
 }
 for(let i=0;i<32;i++){
 const q=group(g,0,0,-8);q.rotation.y=pi*i/16
 box(q,m.iron,0,.286,1.61,.139,.075,.32,.017)
 box(q,m.rail,0,1.155,1.338,.07,.033,.18)
 box(q,m.orange,0,.027,2.26,.19,.006,.088)
 }
 batch(g)
 // A depth-tested Gaussian footprint for soft grounding below hovering assets.
 const tex=document.createElement('canvas');tex.width=tex.height=96;const c=tex.getContext('2d'),a=c.createImageData(96,96)
 for(let y=0;y<96;y++)for(let x=0;x<96;x++)a.data[(y*96+x)*4+3]=Math.round(205*Math.exp(-((x-48)**2+(y-48)**2)/472))
 c.putImageData(a,0,0)
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,opacity:.78,depthWrite:false})
 const pts=[...P.stations.map(([x,z])=>[x,z,4,3]),[0,-8,7,7]]
 for(let s of [-1,1])for(let i=0;i<7;i++)pts.push([s*(3.51+i*.27),5.6+i*2.8,1.35,1.4])
 const f=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-pi/2),mat,pts.length+bots.length)
 const set=(i,x,z,w,d)=>f.setMatrixAt(i,new T.Matrix4().makeScale(w,1,d).setPosition(x,z<1?.023:.003,z))
 pts.forEach((p,i)=>set(i,...p));scene.add(f);f.frustumCulled=false
 return ()=>{bots.forEach(({model:b},i)=>set(pts.length+i,b.position.x,b.position.z,b.visible?2.1:0,2.1));f.instanceMatrix.needsUpdate=true}
}
