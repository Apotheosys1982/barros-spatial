// One semantic selection feeds both the prompt and the gesture.
export function nearest(items,[x,,z],radius=2.65){
 let best=null,min=radius
 for(const item of items){
  const d=Math.hypot(x-item.x,z-item.z)
  if(!item.disabled&&d<min){min=d;best=item}
 }
 return best
}
export function swipeUp(selection,use,zoom){return selection?use(selection):zoom()}
export function journal(key,limit){
 return {
  read(){try{
   const a=JSON.parse(localStorage.getItem(key))
   if(a?.version===1&&Number.isInteger(a.step)&&(a.step>=0&&a.step<=limit&&a.stageId===undefined||a.step===-1&&[1,2,4].includes(a.stageId)&&Array.isArray(a.restored)&&a.restored.every(i=>Number.isInteger(i)&&i>=0&&i<7))&&Number.isFinite(a.elapsed)&&[0,1,2].includes(a.level)&&Number.isInteger(a.repairs)&&Array.isArray(a.found))return a
  }catch{}return null},
  write(state){try{localStorage.setItem(key,JSON.stringify({...state,version:1}));return true}catch{return false}},
  clear(){try{localStorage.removeItem(key)}catch{}}
 }
}
