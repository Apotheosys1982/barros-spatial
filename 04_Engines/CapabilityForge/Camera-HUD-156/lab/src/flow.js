// PoseAtlas 1.0. The simulation owns motion, contact, spin, scoring and time.
// Each photographically authored phase refers to a whole Tripo mesh.
export const names={P01:'Glide',G01:'Heelside',G02:'Toeside',P02:'Load',P03:'Extension',P04:'Tuck',P05:'Reach',P06:'Weddle',I01:'Indy',M01:'Melon',S01:'Stalefish',P07:'Release',P08:'Set down',P09:'Absorb',P10:'Recover'}
const sat=t=>Math.max(0,Math.min(1,t))
const ease=t=>sat(t)**2*(3-2*sat(t))
function mix(a,b,t){
 const u=sat(t),out={}
 const add=(x,f)=>{if(!f)return
  if(typeof x==='string')out[x]=(out[x]||0)+f
  else for(const [k,v] of Object.entries(x))out[k]=(out[k]||0)+v*f}
 add(a,1-u);add(b,u);return out
}
function line(t,keys){
 for(let i=1;i<keys.length;i++){
  const [a,p]=keys[i-1],[b,q]=keys[i]
  if(t<=b)return mix(p,q,ease((t-a)/(b-a)))
 }
 return mix(keys.at(-1)[1],null,0)
}
export function flow(q){
 const edge=Math.abs(q.edge)
 const cruise=mix('P01',q.edge<0?'G01':'G02',ease(edge/.88))
 const ride=c=>mix(cruise,'P02',ease((c-.13-.36*edge-.1*q.brake)/(.56-.33*edge-.08*q.brake)))
 if(q.height>0){
  const f=q.flight
  const landing='P08'
  const heel=q.grabbing==='Melon'?'M01':q.grabbing==='Stalefish'?'S01':null
  if(q.padAir||heel){
   const neutral=line(f,[[0,'P03'],[.22,'P04'],[.76,'P04'],[.98,landing]])
   return mix(neutral,heel||(q.grabbing==='Indy'?'I01':'P06'),q.grab)
  }
  if(!q.grabbing)return line(f,[[0,'P03'],[.34,'P04'],[.58,'P04'],[.95,landing]])
  const indy=q.grabbing==='Indy',entry=Math.max(.17,q.grabAt)
  if(f<entry)return line(f,[[0,'P03'],[.19,'P04']])
  return line(f,[[entry,'P04'],...(!indy?[[entry+.10,'P05']]:[]),[Math.min(.62,entry+.21),indy?'I01':'P06'],[.63,indy?'I01':'P06'],...(!indy?[[.745,'P07']]:[]),[.937,landing]])
 }
 if(q.cool>0)return line(.46-q.cool,[[0,'P08'],[.115,'P09'],[.298,'P10'],[.46,ride(q.compress)]])
 if(q.jumpTick>=0)return q.lift>0?mix('P02','P03',q.lift):mix(ride(q.initialFlex),'P02',q.dip)
 return ride(q.compress)
}
