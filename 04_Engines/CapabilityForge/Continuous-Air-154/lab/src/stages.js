import {start,tick} from './state.js'
const map={P01:{compress:.1},G01:{edge:-.95,transfer:-.88,compress:.54},G02:{edge:.95,transfer:.88,compress:.54},P02:{dip:1,compress:1},P03:{lift:1,compress:-.1},P04:{flight:.19,compress:.57},P05:{flight:.29,compress:.78,grab:.52},P06:{flight:.5,compress:.78,grab:1},M01:{flight:.5,compress:.78,grab:1,grabbing:'Melon'},S01:{flight:.5,compress:.78,grab:1,grabbing:'Stalefish'},I01:{flight:.5,compress:.78,grab:1,grabbing:'Indy'},P07:{flight:.74,compress:.53,grab:.38},P08:{flight:.92,compress:.26},P09:{absorb:1,compress:1},P10:{compress:.31},Brake:{brake:1,edge:.46,transfer:.44,compress:.62},Tuck:{compress:.86}}
export const pose=(id,base={})=>({...start(),grabbing:'Weddle',...base,...map[id]})
export function cycle(){
 const frames=[]
 for(const grab of ['Weddle','Indy','Melon','Stalefish']){
  const q=start('free',1,'Groomed','kestrel')
  for(let i=0;i<600;i++){
   tick(q,{steer:i<240?.85*Math.sin(i*Math.PI/120):0,tuck:i>=240&&i<302,jump:i===325,grab:i>=325&&i<440?grab:'',assist:false,brake:i>520})
   frames.push({...q})
  }
 }
 return frames
}
