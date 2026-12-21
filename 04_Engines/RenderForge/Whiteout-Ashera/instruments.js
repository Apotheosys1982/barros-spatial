import * as T from 'three'
import {pi,tau,V,rng,group,mesh,box,cyl,arc,beam,batch,lamp,label} from './kit.js'
import {setBonePose,normalizedPose} from './lib/pose.js'
import plan from './plan.json'
export function sentry(m){
 const o=new T.Group(),shell=group(o),wings=[],{white,iron,black,orange,blue}=m
 const eye=m.red.clone(),drive=m.blue.clone()
 for(let i=0;i<4;i++)mesh(shell,new T.SphereGeometry(.385,18,20,i*pi/2+.02,pi/2-.04,.04,pi-.08),white)
 mesh(shell,new T.SphereGeometry(.373,26,18),black)
 for(let [r,z,h,k] of [[.205,.338,.06,iron],[.165,.375,.04,black],[.128,.399,.03,orange],[.113,.417,.024,black],[.081,.439,.018,eye]])cyl(shell,k,0,0,z,r,h,32).rotation.x=pi/2
 arc(shell,white,0,0,.414,.128,.008)
 for(let j=0;j<12;j++)cyl(shell,black,Math.cos(j*pi/6)*.182,Math.sin(j*pi/6)*.182,.37,.011,.02,6).rotation.x=pi/2
 for(let s of [-1,1]){
 box(shell,orange,s*.329,0,0,.096,.14,.365)
 cyl(shell,black,s*.429,0,0,.104,.16).rotation.z=pi/2
 const wing=group(o,s*.45),p=group(wing,-s*.45)
 for(let i=-5;i<=5;i++){
 const a=group(p);a.rotation.z=(s<0?pi:0)+i*.172
 box(a,iron,.498,0,0,.055,.088,.172)
 box(a,Math.abs(i)===1?orange:white,.533,0,0,.04,.085,.201,.008)
 box(a,black,.538,.02,.101,.018,.018,.005)
 }
 cyl(wing,iron,0,0,.097,.073,.06,12).rotation.x=pi/2
 cyl(wing,eye,0,0,.13,.022,.012,12).rotation.x=pi/2
 wings.push(batch(wing))
 }
 cyl(shell,black,0,-.355,0,.2,.09)
 cyl(shell,drive,0,-.412,0,.118,.029)
 cyl(shell,iron,0,.45,0,.011,.24,6)
 batch(shell)
 const pulse=lamp(o,0,0,.48,1.07,0xff2a11,.93)
 o.dark=()=>{eye.color.set(0x190f12);drive.color.set(0x091420);pulse.visible=false}
 o.animate=(t,active,charge,flicker=false,critical=false)=>{
 for(let [i,w] of wings.entries()){
 w.rotation.x=(i?1:-1)*(active?.49+.37*Math.sin(4*t):.03);w.position.x=(i?1:-1)*(active?.48+.04*charge:.425)
 }
 drive.color.copy(m.blue.color);pulse.visible=!flicker;eye.color.copy(critical?m.hot.color:m.red.color).multiplyScalar(flicker?.04:1)
 pulse.material.color.set(active?0xff2409:0x29faff);pulse.scale.setScalar(active?1.15+charge*1.3:.6)
 }
 return o
}
export function instrument(m){
 const arm=new T.Group(),joint=new T.Bone();joint.name='Wrist';arm.add(joint)
 const o=group(joint),{white,iron,black,orange,blue,rail}=m
 for(let [r,t,k,z] of [[.105,.024,iron,0],[.086,.006,blue,.009],[.082,.004,rail,.017],[.102,.006,black,.023]])arc(o,k,0,0,z,r,t)
 for(let i=0;i<4;i++){
 let a=group(o);a.rotation.z=i*pi/2
 arc(a,white,0,0,.012,.115,.015,.12,1.32,22)
 arc(a,orange,0,0,.025,.114,.004,.21,.53,10)
 for(let t of [.19,1.348]){
 const f=group(a);f.rotation.z=t
 cyl(f,black,.114,0,.028,.004,.003,8).rotation.x=pi/2
 }
 box(a,black,.103,0,0,.052,.022,.068,.005)
 box(a,orange,.116,0,.035,.013,.016,.003)
 box(a,white,.093,0,.035,.011,.018,.003)
 }
 box(o,white,0,-.144,0,.079,.075,.068,.013)
 box(o,orange,0,-.23,0,.061,.132,.057,.012)
 for(let j=0;j<8;j++)box(o,black,0,-.183-.012*j,.009,.063,.009,.061,.004)
 box(o,black,0,-.15,.034,.065,.031,.012,.004)
 for(let j=0;j<5;j++)box(o,blue,.01*(j-2),-.151,.041,.006,.011,.001)
 arc(o,orange,0,-.31,0,.029,.005)
 // Curled pressure glove and telescoped insulated cuff.
 const glove=group(o,.022,-.248,-.013)
 box(glove,black,.011,0,0,.102,.124,.095,.035)
 for(let i=0;i<4;i++){
 const f=box(glove,rail,-.044,.045-i*.025,.026,.048,.024,.069,.01)
 f.rotation.y=-.33;f.rotation.z=.12
 }
 box(glove,black,.002,.038,.062,.098,.034,.037,.015).rotation.z=-.59
 const sleeve=group(glove,.045,-.035,.04)
 sleeve.rotation.x=-.97;sleeve.rotation.z=.36
 for(let [y,h,r,k] of [[-.02,.052,.065,rail],[-.066,.029,.075,orange],[-.092,.039,.08,black],[-.24,.285,.094,white]])cyl(sleeve,k,0,y,0,r,h,16,r+.012)
 batch(o)
 o.traverse(v=>{if(v.isMesh){v.frustumCulled=false;v.castShadow=false;v.receiveShadow=false;v.renderOrder=20}})
 arm.flex=degrees=>setBonePose(arm,normalizedPose({Wrist:degrees}))
 return arm
}
export function panels(scene,m){
 return plan.stations.map(([x,z,title],i)=>{
 const a=group(scene,x,0,z)
 const light=m.gold.clone()
 box(a,m.rail,0,1.35,.445,1.05,.76,.116,.04)
 box(a,m.black,0,1.36,.514,.94,.6,.06)
 box(a,label(title),0,1.45,.55,.8,.24,.01)
 for(let j=0;j<5;j++)box(a,light,(j-2)*.16,1.2,.56,.12,.044,.02)
 box(a,m.orange,0,.8,.44,1.1,.13,.02)
 for(let s of [-1,1])box(a,m.rail,s*.55,1,0,.12,2.04,1)
 for(let j=0;j<7;j++)box(a,m.black,0,.18+j*.075,.45,.85,.034,.05)
 cyl(a,m.black,0,1.94,0,.34,.39)
 cyl(a,light,0,2.16,0,.24,.13)
 batch(a)
 const ring=arc(a,light,0,2.69,0,.33,.027,0,5.57)
 const aura=lamp(a,0,2.21,.04,2,0xff9724,.43)
 return {a,ring,light,aura}
 })
}
