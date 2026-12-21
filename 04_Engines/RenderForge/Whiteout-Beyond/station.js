import * as T from 'three'
import {opening} from './lib/kit.js'
import {pi,tau,V,rng,group,mesh,box,cyl,arc,beam,batch,lamp,label} from './kit.js'
import plan from './plan.json'
// Shared opaque shell drives collision, native transport and visible solids.
export function shell(){
 const parts=[]
 const push=(id,m,...args)=>parts.push({id,m,args})
 for(let s of [-1,1]){
 push('face'+s,'wall',s*7.7,2.08,1,10.6,4.16,.55)
 push('side'+s,'wall',s*12.85,3.4,-7.5,.3,6.8,17)
 push('bridge'+s,'wall',s*2.9,1.9,2.5,.48,3.8,3.1)
 for(let i=0;i<3;i++)push('rack'+s+i,'rail',s*11,1,-2-i*5,1.45,2,2.3)
 for(let i=0;i<2;i++)push('case'+s+i,'iron',s*(i?5:7),.58,i?-10:-2,2,1.16,1.15)
 }
 push('rearWest','wall',-4.5,3.4,-15.9,17,6.8,.3)
 push('rearEast','wall',10.5,3.4,-15.9,5,6.8,.3)
 push('rearTop','wall',6,5.4,-15.9,4,2.8,.3)
 push('lintel','iron',0,3.96,1,4.85,.56,.5)
 push('porch','wall',0,3.92,2.68,6.3,.32,3.58)
 push('roof','wall',0,6.78,-7.5,26.55,.38,17.7)
 push('vault','orange',0,.28,2.85,5.45,.56,.32)
 push('reactor','rail',0,2.93,-8,3,5.86,3)
 for(let [i,[x,z]] of plan.stations.entries())push('unit'+i,'iron',x,.88,z,1.18,1.76,.86)
 return parts
}
export function station(scene,m){
 const out=group(scene),hall=group(scene),random=rng(24)
 const {rail,iron,wall,orange,gold,hot,snow,white,blue,black,glass}=m
 const lights=[]
 const glow=(...a)=>lights.push(lamp(scene,...a))
 for(const {id,m:k,args} of shell())if(id!=='reactor')box(/case|rack/.test(id)?hall:out,m[k],...args,/case|unit/.test(id)?.06:0)
 const win=(x,y,z,w,n,o=out)=>{
 const lite=opening({id:'lite',x,z,width:w,sill:y,height:1.54,panes:n,frame:'rail'})
 for(const p of lite.parts)box(o,p.finish==='glass'?glass:rail,...p.box)
 for(let i=0;i<n;i++){
 const u=x-w/2+(i+.5)*w/n
 box(o,random()>.18?m.warm:m.dim,u,y+.76,z-.49,w/n-.02,1.53,.05)
 box(o,rail,u,y+.96,z-.08,.036,1.09,.06)
 box(o,rail,u,y+.78,z-.068,w/n,.034,.05)
 box(o,hot,u,y+1.34,z-.24,w/n*.55,.04,.05)
 for(let j=0;j<3;j++){let h=.12+random()*.48;box(o,iron,u+random()*.96-.48,y+h/2,z-.18,.18+random()*.32,h,.1)}
 }
 }
 win(0,4.5,1.04,25.6,18)
 for(const y of [4.27,6.28]){
 box(out,rail,0,y,1,26.6,.43,1.25)
 box(out,snow,0,y+.24,1.34,26.65,.1,.65)
 }
 box(out,snow,0,7,-7.5,26.8,.19,17.8)
 for(let i=-12;i<=12;i++){
 box(out,rail,i,7.41,1,.04,.82,.04)
 if(i%2===0)box(out,iron,i,6.3,1.65,.14,.38,.1)
 }
 for(let y of [7.46,7.82])box(out,rail,0,y,1,24,.042,.045)
 for(let i=0;i<126;i++)cyl(out,snow,random()*26-13,6.47,1.68,.015+.023*random(),.09+.39*random(),5,.003)
 for(let s of [-1,1]){
 for(let i=0;i<5;i++){
 const x=s*(3.4+i*2.29)
 for(let j=0;j<3;j++)box(out,j===1?iron:wall,x,j*1.29+.77,1.32,2.25,1.26,.12)
 beam(out,rail,[x,.01,2.53],[x,4.19,1.5],.62,.71)
 beam(out,iron,[x,0,2.93],[x,4.17,1.89],.36,.095)
 for(let j=0;j<6;j++)box(out,black,x,.35+.59*j,2.89-j*.144,.55,.048,.1)
 box(out,hot,x,1.27,2.68,.14,.46,.077);glow(x,1.32,2.81,2.5,0xff983d,.66)
 }
 for(let j=0;j<4;j++){
 let z=4.34-j*.85
 for(const [k,d,depth] of [[rail,.51,.46],[iron,.34,.53],[j===0?hot:gold,.09,.555]]){
 beam(out,k,[s*2.42,.16,z],[s*2.58,1.25,z],d,depth)
 beam(out,k,[s*2.58,1.25,z],[s*1.8,3.55,z],d,depth)
 box(out,k,0,3.56,z,3.72,d,depth)
 }
 }
 for(let i=0;i<7;i++){
 let z=5.6+i*2.8,x=s*(3.51+i*.27)
 box(out,iron,x,.54,z,.19,1.08,.19);box(out,hot,x,1.01,z,.2,.18,.2);box(out,orange,x,.77,z,.21,.045,.21)
 glow(x,1,z,1.75,0xffb55b,.52)
 }
 for(let i=0;i<8;i++){
 const x=s*(4+i*.98)
 box(out,rail,x,7.7,-3.1,.095,1.45,1)
 }
 }
 box(out,wall,-2,7.77,-6,15,1.7,5)
 win(-2,7.18,-3.43,14.8,10)
 box(out,snow,-2,8.74,-6,15.36,.15,5.45)
 box(out,label('K E S T R E L   /   0 7'),0,4.23,1.79,4,.45,.06)
 // Antenna tower with fluted stem, projecting gallery and service truss.
 let tower=group(out,9,6.8,-2.7)
 cyl(tower,wall,0,1.8,0,2.35,4.8,32)
 for(let [y,r,h,k] of [[3.85,4.03,.44,iron],[4.14,4.12,.18,rail],[4.92,3.85,1.46,m.warm],[5.81,4.1,.47,rail],[6.08,4.18,.16,snow],[6.29,3.42,.36,iron],[6.55,3.1,.18,snow]])cyl(tower,k,0,y,0,r,h,48)
 for(let i=0;i<36;i++){
 const a=group(tower);a.rotation.y=tau*i/36
 box(a,iron,0,4.92,3.88,.095,1.55,.16)
 box(a,rail,0,5.12,3.866,.68,.048,.04)
 box(a,rail,0,5.76,4.09,.045,.45,.09)
 if(i%3===0){
 beam(a,rail,[0,.25,2.18],[0,3.74,3.91],.37,.35);box(a,iron,0,1.96,2.37,.3,3.76,.36)
 box(a,hot,0,3.66,3.54,.26,.065,.14)
 }
 }
 for(let [x,y,z,h] of [[8,13.4,-2,2.3],[10,13.4,-3,4.1],[11,13.4,-2,1.9],[-7,8.8,-6,3.2],[-10,7,-4,4.6],[1,8.8,-4,2.8]]){
 cyl(out,iron,x,y+h/2,z,.027,h,8,.094)
 for(let j=0;j<4;j++)box(out,rail,x,y+j*h/5,z,.38-j*.055,.07,.22)
 for(let s of [-1,1])beam(out,iron,[x+s*.61,y,z],[x,y+h*.65,z],.032)
 cyl(out,m.red,x,y+h,z,.084,.16,8);glow(x,y+h,z,1.2,0xff2413,.94)
 }
 const dish=group(tower,-1.65,7.25,0)
 dish.rotation.x=-.75;dish.rotation.y=-.6
 mesh(dish,new T.SphereGeometry(1.46,32,8,0,tau,0,.92),white).rotation.x=-pi/2
 for(let i=0;i<3;i++)beam(dish,rail,[Math.cos(tau*i/3),Math.sin(tau*i/3),-1],[0,0,.44],.05)
 cyl(tower,iron,-1.65,6.9,-.6,.21,1.3)
 // Hall
 for(let i=-6;i<=6;i++)for(let j=0;j<9;j++)box(hall,m.floor,i*2,-.06,.2-j*2,1.985,.145,1.985)
 for(let s of [-1,1]){
 for(let x of [2.02,2.18,9.9])box(hall,gold,s*x,.019,-7.5,.05,.012,16.8)
 for(let j=0;j<6;j++){
 const z=-.5-j*2.7
 box(hall,iron,s*12,3.1,z,.55,6.2,.34)
 beam(hall,rail,[s*12,4.1,z],[s*10,6.5,z],.32)
 box(hall,rail,s*11.8,3.46,z,1.74,.32,2.73)
 box(hall,hot,s*10.94,3.32,z,.12,.066,1.94)
 box(hall,m.warm,s*12.29,4.7,z,.08,1.63,2.51)
 box(hall,rail,s*12,4.9,z,.11,.08,2.4)
 for(let y of [3.92,4.26])box(hall,gold,s*10.98,y,z,.06,.05,2.74)
 box(hall,gold,s*10.98,3.95,z,.055,.86,.055)
 box(hall,rail,s*6.5,6.35,z,12.9,.26,.32)
 for(let x of [4,8])box(hall,hot,s*x,6.155,z,2.7,.045,.21)
 }
 for(let i=0;i<3;i++)for(let j=0;j<8;j++){
 const z=-2-i*5
 box(hall,black,s*10.24,.26+j*.2,z,.11,.14,2.1)
 box(hall,j%3?blue:hot,s*10.17,.26+j*.2,z+.7,.04,.032,.23)
 }
 for(let i=0;i<2;i++){
 let x=s*(i?5:7),z=i?-10:-2
 for(let t of [-.77,.77])box(hall,black,x+t,.61,z,.106,1.18,1.21)
 box(hall,orange,x,1.16,z,2.05,.09,1.23)
 // Glass ice sample cases
 const tank=box(hall,glass,x,1.67,z,1.94,1,1.02)
 for(let j=0;j<9;j++){
 const h=.25+.52*random(),c=cyl(hall,j%3?white:blue,x+random()*1.48-.74,1.23+h/2,z+random()*.5-.25,.015,h,5,.135)
 c.rotation.z=random()-.5
 }
 box(hall,hot,x,2.2,z,1.88,.044,.97)
 }
 }
 for(let j=0;j<11;j++){
 if(j!==7&&j!==8)box(hall,iron,j*2.36-11.8,3,-15.64,.26,6,.26)
 box(hall,m.warm,j*2.36-11.8,4.85,-15.71,2.21,1.6,.12)
 }
 for(let [r,y,h,k] of [[1.84,.14,.27,rail],[1.57,.42,.42,iron],[1.65,.64,.08,blue],[1.41,.91,.53,rail],[1.19,2.95,3.76,glass],[.35,3.1,4.4,blue],[1.38,5.1,.36,iron],[1.65,5.34,.12,blue],[1.95,5.6,.35,rail],[3.45,6.02,.43,iron],[3.3,5.78,.07,rail]])cyl(hall,k,0,y,-8,r,h,48)
 arc(hall,hot,0,5.721,-8,3.18,.041,0,tau,80).rotation.x=pi/2
 arc(hall,blue,0,5.716,-8,2,.037,0,tau,80).rotation.x=pi/2
 for(let i=0;i<16;i++){
 const a=group(hall,0,0,-8);a.rotation.y=i*pi/8
 box(a,rail,0,.84,1.42,.24,.72,.39)
 box(a,blue,0,.9,1.63,.11,.14,.02)
 if(i%2===0){
 cyl(a,iron,0,3,1.21,.064,4.55,10)
 const c=new T.CatmullRomCurve3([V(0,6.32,5.55),V(0,5.07,2.97),V(0,5.76,1.7)])
 mesh(a,new T.TubeGeometry(c,16,.072,6,false),black)
 }
 }
 for(let i=0;i<16;i++){const a=arc(hall,blue,0,1.18+i*.245,-8,.78+.15*Math.sin(i),.013);a.rotation.x=pi/2+.26}
 glow(0,2.8,-7,6,0x15dcff,.4)
 const doors=[]
 for(let s of [-1,1]){
 const a=group(scene,0,0,1)
 box(a,iron,s*1.21,1.84,0,2.42,3.68,.38)
 for(let j=0;j<4;j++)box(a,wall,s*1.22,.47+j*.9,.2,2.23,.84,.085)
 box(a,orange,s*.12,1.84,.226,.17,3.6,.07)
 box(a,hot,s*.41,2,.255,.038,2.91,.046);doors.push(batch(a))
 }
 for(let s of [-1,1])box(out,rail,s*1.45,.571,2.85,2.44,.05,.38)
 batch(out);batch(hall)
 return {hall,out,doors,lights}
}
