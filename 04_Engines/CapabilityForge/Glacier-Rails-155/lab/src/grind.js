import {divide,fade,forkStart,forkEnd} from './crown.js'

// Both the contact solver and the drawn caps use course metres.
export const entry=forkStart-25,exit=forkEnd+5,offset=3.45
export const railX=(s,side)=>divide(s)+side*offset
export const railHeight=s=>.32*fade(entry,entry+9,s)*(1-fade(exit-9,exit,s))
export function rideRail(q,previous,oldSpeed,brake,event){
 const s=q.s
 if(s<entry-9||previous>=exit)return
 const was=q.grind||0
 if(!q.railSide){q.railSide=q.x>divide(s)?1:-1;event('RouteFork',{lane:q.railSide})}
 const side=q.railSide,edge=railX(s,side)
 // Ease riders in the centre onto the nearer line before the snow splits.
 const minimum=offset*fade(entry-9,entry,s)
 const gap=side*(q.x-divide(s))
 const away=q.requested*side>.36
 if(s<exit&&gap<minimum){
  q.x=divide(s)+side*minimum
  if(!was)q.heading=side*Math.max(0,side*q.heading)
 }
 const on=s>=entry&&s<exit&&!q.height&&!away&&gap<=offset+(was?.38:.18)
 if(on){
  if(!was){q.railStart=s;event('GrindStarted',{side,s})}
  q.grind=side
  q.x=edge
  q.heading=q.yaw=Math.atan(railX(s+.5,side)-railX(s-.5,side))
  q.bank=q.edge=q.transfer=0
  q.phase='50-50 grind'
  if(!brake)q.v=Math.max(oldSpeed,q.v)
 }else if(was){
  q.grind=0
  event('GrindEnded',{side,s,metres:s-q.railStart})
 }
 // Also support a board as it glides off the outside edge or pops up.
 q.railLift=railHeight(s)*(1-fade(.16,.6,Math.abs(q.x-edge)))*(1-fade(0,.7,q.height))
 if(s>=exit)q.railSide=0
}
