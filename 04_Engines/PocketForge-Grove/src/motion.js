// Shared ground anchor (56,74) in every 112 x 96 cel.
export const clips=['swipe','chop','guard','bow','sling','rise','spin','comet']
export const frameW=112,frameH=96,cols=28,frames=[16,16,12,12,12,16,20,18]
export const duration=[.56,.64,.64,.70,.70,.52,.80,.72]
export const contact=[7,8,5,6,6,7,10,8]
export const combo=[0,5,6]
const starts=frames.map((_,i)=>frames.slice(0,i).reduce((a,b)=>a+b,0)*8)
export function cell(clip,dir,f){
 const i=starts[clip]+dir*frames[clip]+f
 return [i%cols*frameW,Math.floor(i/cols)*frameH]
}
export const rows=Math.ceil(frames.reduce((a,b)=>a+b)*8/cols)
