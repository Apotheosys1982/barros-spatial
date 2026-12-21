// Local coordinates are metres across and down the snow plane. Positive heading points right.
export const step=1/120,limit=(x,a,b)=>Math.max(a,Math.min(x,b))
export const surfaces={
 Groomed:{drag:1,grip:1,spray:.54},
 Powder:{drag:1.35,grip:.82,spray:1.5},
 Packed:{drag:.93,grip:.72,spray:.22},
 Rippled:{drag:1.06,grip:.94,spray:.74}
}
export const gates=[0,-5,4,-4,4,6,-2,-6,3,0].map((x,i)=>({x,s:40+i*41,width:3.2}))
export const finish=gates.at(-1).s+24
export function start(mode='free',run=1,surface='Groomed'){
 return {schema:1,run,mode,surface,ticks:0,seq:0,s:0,x:0,v:0,heading:0,edge:0,yaw:0,
 camera:0,compress:0,height:0,vy:0,load:0,impact:0,cool:0,brake:0,requested:0,
 gate:0,score:0,complete:false,fromJump:false,boundary:false,segment:'practice'}
}
const ease=(a,b,rate)=>a+(b-a)*(1-Math.exp(-rate*step))
export function tick(q,u={},notify=()=>{}){
 if(q.complete)return
 const event=(name,data={})=>notify({name,id:q.run+'-'+(++q.seq),tick:q.ticks,...data})
 const snow=surfaces[q.surface],air=q.height>0
 q.ticks++
 if(q.ticks===1){event('DescentStarted');event('RouteSelected',{mode:q.mode})}
 q.requested=limit(u.steer||0,-1,1)
 q.edge=ease(q.edge,q.requested,air?4:10)
 q.brake=ease(q.brake,u.brake?1:0,9)
 q.cool=Math.max(0,q.cool-step)
 if(u.jump&&!q.fromJump&&!air&&!q.cool&&q.v>1)q.load=.135
 q.fromJump=!!u.jump
 q.impact=Math.max(0,q.impact-step*3.2)
 q.compress=ease(q.compress,Math.max(q.load>0?1:0,q.impact,u.tuck?1:.06+Math.abs(q.edge)*.46,air?.65:0),16)
 if(q.load>0&&(q.load-=step)<=0){q.load=0;q.vy=4.65;event('JumpStarted')}
 if(q.vy||air){
   q.vy-=10.8*step;q.height+=q.vy*step
   if(q.height<=0){q.vy=q.height=0;q.impact=1;q.cool=.34;event('LandingCompleted')}
 }
 if(!q.height){
   const target=(17+(u.tuck?6:0)-3*Math.abs(q.edge))/snow.drag
   q.v=limit(q.v+step*((target-q.v)*.54-q.brake*16),0,25)
   q.heading=ease(q.heading,.54*q.edge,5*snow.grip)
 }
 q.yaw=ease(q.yaw,q.heading+q.edge*(1.1-snow.grip)*.29+q.brake*.42,14)
 q.camera=ease(q.camera,.32*q.heading,3.8)
 const x=q.x+Math.sin(q.heading)*q.v*step
 q.x=q.mode==='gates'?limit(x,-12,12):x
 if(q.x!==x&&!q.boundary)event('RecoveryInitiated')
 q.boundary=q.x!==x
 q.s+=Math.cos(q.heading)*q.v*step
 if(q.mode==='gates'){
   const g=gates[q.gate]
   if(g&&q.s>=g.s){
    const hit=Math.abs(q.x-g.x)<g.width
    if(hit){q.score++;event('ChallengeCompleted',{gate:q.gate})}else event('GateMissed',{gate:q.gate})
    q.gate++
   }
   if(q.s>=finish){q.complete=true;event('RouteCompleted',{score:q.score})}
 }
}
export function runner(initial=start()){
 let q=initial,acc=0,suspended=false,queue=[]
 return {
  get state(){return {...q}},get paused(){return suspended},
  advance(seconds,u,onStep){
   if(suspended)return
   acc+=limit(seconds,0,.15)
   while(acc+1e-10>=step&&!q.complete){
    tick(q,u,e=>queue.push(e));acc-=step;onStep?.({...q})
   }
  },
  drain(){return queue.splice(0)}, suspend(){suspended=true},resume(){suspended=false},
  serialize(){return JSON.stringify({q,acc})},
  restore(str){
    const f=JSON.parse(str),r=f?.q
    if(!r||r.schema!==1||!Object.hasOwn(surfaces,r.surface)||!['free','gates'].includes(r.mode)||
       Object.entries(start()).some(([k,v])=>typeof r[k]!==typeof v||typeof v==='number'&&!Number.isFinite(r[k]))||
       !Number.isFinite(f.acc)||f.acc< -1e-8||f.acc>.16||!Number.isInteger(r.gate)||r.gate<0||r.gate>gates.length||
       r.v<0||r.v>25||r.s<0||r.height<0)throw Error('Invalid practice checkpoint')
    q=r;acc=f.acc;queue=[];suspended=true
  }
 }
}
export function anchors(q){
 const along=(d)=>[q.x+Math.sin(q.yaw)*d,q.height,q.s+Math.cos(q.yaw)*d]
 return {root:along(0),nose:along(.79),tail:along(-.79),left:along(.27),right:along(-.27),
 contact:q.height?null:along(0),body:[q.x+.15*q.edge,.93+q.height-.22*q.compress,q.s]}
}
export function reversal(t){
 const p=[[0,0],[1,0],[1.6,-.44],[2.6,-1],[3.4,-1],[4.3,0],[4.9,0],[5.6,.45],[6.6,1],[7.5,1],[8.5,0],[10,0]]
 t=t%10
 for(let i=1;i<p.length;i++)if(t<=p[i][0]){
   const [a,x]=p[i-1],[b,y]=p[i]
   return x+(t-a)/(b-a)*(y-x)
 }
}
