// Locations in the equipment frame. +longitudinal is forward, +across is regular toeside.
export function attachment(stance,role,edge,width,stanceWidth,offset,clearance){
 if(!['regular','goofy'].includes(stance)||!['lead','trail'].includes(role)||!['toe','heel'].includes(edge)||
   !(width>0&&stanceWidth>0&&Math.abs(offset)<stanceWidth/2&&Number.isFinite(clearance)))throw RangeError('equipment target')
 const left=(role==='lead')===(stance==='regular')
 return {role,edge,hand:left?'Left':'Right',balance:left?'Right':'Left',
  local:[(stance==='regular'?1:-1)*(edge==='toe'?1:-1)*width/2,offset,clearance]}
}
