import * as T from 'three'
import {group,mesh,box,cyl,beam,arc,batch,tau,pi,lamp} from '../kit.js'

export function custodian(parent,m){
 const root=group(parent),hull=group(root),rings=[],leaves=[]
 const iris=m.hot.clone(),lights=m.warm.clone()
 const enamel=m.iron.clone()
 enamel.color.setHex(0xff7622);enamel.roughness=.45;enamel.metalness=.32
 const dark=m.rail.clone();dark.color.setHex(0x555d6b)
 const eye=group(root,0,0,.92)
 mesh(hull,new T.SphereGeometry(1.24,40,24),dark)
 for(let j=0;j<3;j++){
  const r=[3.15,2.32,1.48][j],n=36-j*6,o=group(root)
  for(const z of [-.18,.18])arc(o,dark,0,0,z,r,.057,0,tau,84)
  for(let i=0;i<n;i++){
   const a=group(o);a.rotation.z=tau*i/n
   const w=tau*r/n
   if(i%6===0){
    for(const s of [-1,1])beam(a,m.rail,[-w*.49,r-.12*s,.14],[w*.49,r+.12*s,.14],.038)
   }else{
    box(a,i%6<3?enamel:i%3?m.iron:dark,0,r,0,w*.962,.32,.47,.028)
    if(i%3===0){
     box(a,m.black,0,r,.243,w*.86,.19,.036)
     box(a,i%2?lights:m.blue,0,r,.268,w*.48,.056,.022)
    }
    for(const s of [-1,1])box(a,dark,w*.36*s,r+.091,.246,.042,.042,.02)
    if(i%6===1)box(a,lights,0,r-.171,0,w*.71,.025,.079)
   }
  }
  for(const s of [-1,1]){
   const y=s*(r-.41)
   for(const z of [-.093,.093])box(o,dark,0,y,z,.11,.72,.08)
   box(o,m.iron,0,s*r,0,.39,.38,.6,.048)
   box(o,m.blue,0,s*r,.306,.17,.045,.013)
  }
  batch(o);rings.push(o)
 }
 for(let j=0;j<6;j++)arc(hull,[m.rail,m.gold,dark,lights][j%4],0,0,.78+j*.061,1.05-j*.06,.049)
 for(let j=0;j<40;j++){
  const a=group(hull);a.rotation.z=tau*j/40
  box(a,j%5?dark:m.gold,0,.995,.898,.106,.165,.122)
 }
 batch(hull)
 cyl(eye,iris,0,0,.135,.756,.06,60).rotation.x=pi/2
 for(let j=0;j<9;j++){
  const a=group(eye);a.rotation.z=j*tau/9
  const blade=mesh(a,new T.CircleGeometry(.431,10,0,1.01),j%2?dark:m.rail,0,0,.177+j*.002)
  leaves.push(blade)
 }
 arc(eye,dark,0,0,.21,.80,.083)
 arc(eye,m.gold,0,0,.26,.748,.021)
 for(let i=0;i<16;i++)arc(eye,lights,0,0,.273,.852,.018,i*tau/16,.27,10)
 const halo=lamp(eye,0,0,.4,3.35,0xff8817,.82)
 const light=new T.PointLight(0xff7522,28,9);eye.add(light);light.position.z=.7
 function pose(t,phase,warning,vulnerable,done=0){
  rings.forEach((o,i)=>{
   o.rotation.order='YXZ'
   o.rotation.x=[.38,-.77,.1][i]*Math.cos(t*.46+i*.2)*(1-warning*.52)
   o.rotation.y=[-.57,.39,.15][i]*Math.sin(t*.54+i)
   o.rotation.z=(i%2?-1:1)*t*(.24+i*.12)+i*pi*.5+warning*.84
   o.scale.setScalar(1+done*.1)
  })
  const aperture=done?0:vulnerable?.37:.073+.15*warning
  leaves.forEach(b=>{b.position.x=aperture;b.rotation.z=.14+aperture*.95})
  iris.color.setHex(done?0x124567:vulnerable?0xffba39:warning>.2?0xff3212:0x38cfff).multiplyScalar(4)
  halo.material.color.copy(iris.color);halo.material.opacity=done?0:.105+warning*.24
  lights.color.copy(iris.color).multiplyScalar(.57)
  light.color.copy(iris.color);light.intensity=done?0:3+9*warning
 }
 return {root,pose,rings}
}
