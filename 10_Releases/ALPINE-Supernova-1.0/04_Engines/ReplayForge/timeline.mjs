// Integer ticks start at 1. A row replaces all controls before its tick.
// Flat states and scalar controls only. Never dispatch live effects during reconstruction.
export function append(rows,t,...fields){
 const last=rows.at(-1)
 if(last&&t<=last[0])throw RangeError('nonmonotonic input')
 if(!last||fields.some((v,i)=>v!==last[i+1]))rows.push([t,...fields])
}
export function timeline({initial,step,inputs,ticks,hz}){
 if(!Number.isInteger(ticks)||ticks<1||ticks>36000||!Number.isInteger(hz)||hz<=0||
  inputs[0]?.[0]!==1||inputs.some(([t],i)=>!Number.isInteger(t)||t<= (inputs[i-1]?.[0]||0)||t>ticks))throw RangeError('bad recording')
 const marks=[],events=[]
 let q={...initial},pos=0,i=0
 function advance(emit){
  pos++
  if(inputs[i+1]?.[0]===pos)i++
  step(q,inputs[i],emit)
 }
 function save(){marks.push([{...q},pos,i])}
 function collect(event){events.push({...event,tick:pos})}
 save()
 while(pos<ticks){advance(collect);if(pos%hz===0)save()}
 function at(t,sample){
  t=Math.max(0,Math.min(ticks,Math.round(t)))
  if(!Number.isFinite(t))throw RangeError('invalid seek')
  if(t<pos||(!sample&&t-pos>hz)){
   const [state,index,cursor]=marks[Math.floor(t/hz)]
   q={...state};pos=index;i=cursor
  }
  while(pos<t){advance();if(sample)sample({...q})}
  return {...q}
 }
 return {at,events,ticks,hz}
}
