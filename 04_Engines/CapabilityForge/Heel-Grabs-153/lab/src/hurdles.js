// Metres across and down the course. Alternate lines remain open on both sides.
const park=[[0,149],[1.5,722],[0,1209],[0,1564]]
const basin=[[0,149],[1.5,722],[0,1209],[0,1567]]
const kestrel=basin.slice(1)
const ridge=[[0,149],[2,731],[-3.4,1901]]
const ice=[[0,18],[1,151],[1,757],[0,1500]]
const empty=[],routes={crown:[[0,357],[1,896],[-2,1680],[2,2750],[1,3190]],park,basin,kestrel,ridge,air:ice}
export const halfWidth=2.55,barHeight=.42
export const hurdles=q=>q.revision<7?empty:routes[q.course]||empty
export const overlaps=(x,q)=>Math.abs(q.x-x)<=halfWidth+.13+.7*Math.abs(Math.sin(q.yaw))
export function checkBar(q,previous,event){
 for(const [x,s] of hurdles(q)){
  if(q.s<s)break
  if(previous>=s||!overlaps(x,q))continue
  if(q.height>=barHeight)event('HurdleCleared',{s})
  else{q.missedAt=q.ticks;event('HurdleMissed',{s})}
 }
}
export const blinking=q=>{
 const t=q.ticks-q.missedAt
 return t>=0&&t<108&&t%40<10
}
export const approachSpeed=q=>Math.max(6,q.v*Math.cos(q.heading))
