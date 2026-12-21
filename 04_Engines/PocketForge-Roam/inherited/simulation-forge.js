// Scheduling has no Three dependency. Modules retain logical state when views sleep.
export class Activity {
 constructor(name,state={},hooks={}){
  this.name=name;this.state=state;this.hooks=hooks;this.phase='registered'
  this.debt=0;this.steps=0;this.transitions=0;this.tier=4
 }
 set(next){
  if(this.phase===next)return
  if(this.phase==='unloaded')throw Error('Activity was unloaded')
  this.phase=next;this.transitions++
  this.hooks[next]?.(this.state)
 }
 advance(dt,tier,interval=0){
  if(tier===4){
   if(this.phase==='active')this.set('suspended')
   this.set('dormant');this.tier=4;return 0
  }
  if(this.phase==='dormant'||this.phase==='registered')this.set('preparing')
  this.set(tier<2?'active':'suspended')
  const wake=tier<this.tier
  this.tier=tier;this.debt=Math.min(.16,this.debt+dt)
  if(!wake&&this.debt+1e-7<interval)return 0
  const elapsed=this.debt;this.debt=0;this.steps++;return elapsed
 }
 unload(){this.set('unloaded')}
}
export class Leases {
 constructor(limit,dispose){this.limit=limit;this.dispose=dispose;this.entries=new Map();this.reused=0}
 take(key,make){
  let e=this.entries.get(key)
  if(e){this.reused++;this.entries.delete(key)}
  else e={count:0,value:make()}
  this.entries.set(key,e);e.count++;this.trim(this.limit)
  let returned=false
  return {value:e.value,release:()=>{if(!returned){returned=true;e.count--;this.trim(this.limit)}}}
 }
 trim(n){for(const [k,e] of this.entries){if(this.entries.size<=n)break;if(!e.count){this.dispose(e.value);this.entries.delete(k)}}}
 stats(){return {cached:this.entries.size,references:[...this.entries.values()].reduce((s,e)=>s+e.count,0),reused:this.reused}}
}
// Low-frequency simulation is for non-visible objects only. Near and visible
// objects always advance with the camera. Update both bounds with hysteresis.
export function classify(old,d,visible,isolated=false){
 if(isolated)return 3
 if(d<(old===0?7:5))return 0
 if(visible)return 1
 return d<(old===2?26:22)?2:3
}
