import {pad} from './contact.js'
import {attachment} from '../../attachments.mjs'
export const profiles={
 HumanBase:[.44,105,100,'General alignment'],
 HumanAthletic:[.72,145,142,'Athletic reach'],
 HumanFlexion:[1,165,155,'Deep flexion'],
 HumanExtension:[.84,145,130,'Long spine'],
 HumanGrounded:[.93,165,155,'Floor contact'],
 HumanContact:[1,165,155,'Hand and foot targets'],
 HumanAcrobatic:[.86,160,155,'Airborne range']
}
const B='HumanBase',A='HumanAthletic',F='HumanFlexion',E='HumanExtension',G='HumanGrounded',C='HumanContact',X='HumanAcrobatic'
export const poses=[],byId={}
let family='General'
const pair=(x,y=x)=>[x,y]
const ankles=(x=.115,z=0)=>pair([x,.083,z],[-x,.083,z])
const raised=[0,174,4],forward=[90,4,6],side=[0,90,0],back=[-40,15,7],relax=[0,10,9]
function add(id,profile,o={}){
 const name=id.replace(/([a-z])([A-Z])/g,'$1 $2')
 const p={id:family+'.'+id,name,family,profile,root:[0,.954,0],spine:[0,0,0,0,0],feet:ankles(),poles:pair([.08,0,1],[-.08,0,1]),arms:pair(relax),hands:[null,null],clav:0,board:0,...o}
 poses.push(p);byId[p.id]=p;return p
}
add('NeutralStanding',B,{feet:ankles(.144),arms:pair([0,12,6])})
add('Walking',B,{root:[0,.914,0],feet:[[.11,.083,.25],[-.11,.117,-.27,23]],arms:[[-21,9,17],[18,8,15]],spine:[5,0,-8,0,-4]})
add('Running',A,{root:[0,.89,0],feet:[[.11,.35,.43],[-.11,.43,-.55,60]],arms:[[-48,11,84],[38,8,85]],spine:[15,3,-12,0,-10]})
const crouch={root:[0,.525,-.185],spine:[39,11,0,0,-24],arms:pair([122,10,17]),feet:ankles(.17)}
add('Crouching',F,crouch)
add('Sitting',G,{seat:.384,root:[0,.522,-.44],spine:[4,3],arms:pair([10,5,74]),feet:ankles(.13)})
add('Kneeling',G,{root:[0,.505,0],feet:pair([.118,.092,-.43,164],[-.118,.092,-.43,164]),poles:pair([0,-1,0]),arms:pair([4,10,13])})
add('Reaching',B,{spine:[8,6,17,-5,-4],arms:[[124,7,9],[-13,13,8]],clav:.4})
add('Turning',B,{spine:[0,0,58,0,0],arms:[[27,21,47],[-10,27,19]]})
family='Athletic'
add('AthleticReadyStance',A,{root:[0,.711,-.115],spine:[21,4,0,0,-15],arms:pair([32,14,86,-27]),feet:ankles(.25)})
add('DeepCompression',F,{...crouch,root:[0,.365,-.14],spine:[38,9,0,0,-35],poles:pair([.47,0,1],[-.47,0,1]),arms:pair([135,7,2,77])})
const split=[[.135,.083,.516],[-.135,.15,-.64,28]]
add('ForwardLunge',A,{root:[0,.54,.105],feet:split,spine:[9,2],arms:pair([0,12,11])})
add('LateralLunge',A,{root:[.325,.603,-.09],feet:ankles(.455),spine:[23,7,0,-8,-16],arms:pair([29,18,75])})
add('JumpPreparation',A,{...crouch,arms:pair(back)})
add('Takeoff',X,{root:[0,1.012,.035],spine:[-5,0],feet:pair([.135,.15,0,25],[-.135,.15,0,25]),arms:pair([129,7,15]),clav:.65})
add('AirborneExtension',X,{root:[0,1.22,0],feet:pair([.12,.36,-.12,42],[-.12,.36,-.12,42]),arms:pair([163,6,5]),spine:[-7,-6],clav:1})
add('LandingPreparation',A,{root:[0,1.035,0],feet:pair([.19,.196,.14,10],[-.19,.196,.14,10]),spine:[17,4],arms:pair([0,63,7])})
add('LandingCompression',F,{...crouch,arms:pair([105,37,18])})
add('Recovery',A,{root:[0,.885,-.03],spine:[11,2],arms:pair([6,22,19]),feet:ankles(.17)})
family='Snowboard'
function ride(id,height,lean,spread,opts={}){
 const {z=-.09,air=0,edge=0,...other}=opts
 const p=add(id,A,{board:1,root:[0,height,z],spine:[lean,7,20,0,-lean*.65],feet:[[.27,.08345,0,0,18],[-.27,.08345,0,0,-12]],poles:[[.32,0,1],[-.32,0,1]],arms:pair([0,spread,17]),...other})
 p.air=air;p.edge=edge;return p
}
ride('NeutralRiding',.824,18,38)
ride('HeelSideCarve',.674,30,64,{z:-.25,edge:18,spine:[30,6,27,16,-16]})
ride('ToeSideCarve',.735,12,68,{z:.145,edge:-17,spine:[12,4,12,-16,-8]})
ride('Tuck',.5,60,12,{arms:pair([-18,16,26]),profile:F})
ride('Brake',.624,21,73,{z:-.24,edge:11,spine:[21,6,-31,0,-12]})
ride('PreJumpCompression',.444,47,28,{z:-.135,profile:F,arms:pair(back)})
ride('TakeoffExtension',.931,6,66,{z:0,profile:X})
ride('AirborneExtension',.852,14,82,{air:.325,profile:X})
for(const [id,role,edge] of [['Weddle','lead','toe'],['Indy','trail','toe'],['Melon','lead','heel'],['Stalefish','trail','heel']]){
 const target=attachment('regular',role,edge,.31,.54,0,0)
 const i=target.hand==='Left'?0:1,s=i?-1:1,toe=edge==='toe'
 const hands=[null,null];hands[i]=[0,.103,target.local[0]+Math.sign(target.local[0])*pad,0,-1,0]
 const spread=toe?1.62:2.076
 ride(id,toe?.34:.334,0,68,{guide:toe?[-.269,-.616,.238]:[.472,-.035,.997],z:toe?-.105:-.239,air:.57,edge:s*(toe?11:-13),spine:toe?[52,12,12*s,-s*30,-20]:[34.82,11,-15.49*s,-37.37*s,-19],poles:[[spread,0,1],[-spread,0,1]],hands,grip:target,profile:C})
}
ride('TrickRelease',.611,32,70,{air:.385,profile:X})
ride('LandingPreparation',.812,20,58,{air:.118})
ride('LandingCompression',.421,50,31,{profile:F,z:-.136})
ride('ReturnToNeutral',.824,18,38)
family='Yoga'
add('Mountain',B,{feet:ankles(.078),arms:pair([0,7,1])})
add('Chair',F,{root:[0,.667,-.19],spine:[25,2,0,0,-14],arms:pair([167,6,1]),clav:1})
add('WarriorOne',E,{root:[0,.705,.047],feet:[[.14,.083,.452],[-.14,.083,-.554,0,-45]],arms:pair(raised),clav:1,spine:[0,-8]})
add('WarriorTwo',A,{root:[.145,.676,-.012],feet:[[.64,.083,0,0,90],[-.54,.083,0,0,6]],poles:[[1,0,.02],[0,0,1]],arms:pair(side),look:65})
add('WarriorThree',E,{balance:'Right',root:[-.097,.954,0],feet:[[.006,.954,-.872,158],[-.187,.083,0]],spine:[90,0,0,0,-30],arms:pair([180,5,0]),clav:.75})
add('Tree',F,{balance:'Right',root:[-.1,.954,0],feet:[[.002,.665,-.015,70,0,-36],[-.19,.083,0]],poles:[[1,0,.19],[0,0,1]],arms:pair([0,160,6]),clav:1})
const palms=(z,y=pad)=>[[.21,y,z,0,0,1],[-.21,y,z,0,0,1]]
add('DownwardFacingDog',C,{root:[0,.846,-.21],feet:ankles(.12,-.635),spine:[135,1,0,0,7],hands:palms(.49),clav:.68})
add('Cobra',G,{prone:true,root:[0,.123,-.16],feet:pair([.124,.084,-1.031,165],[-.124,.084,-1.031,165]),spine:[66,-57,0,0,-14],poles:pair([0,-1,0]),hands:palms(.094)})
add('SeatedForwardFold',G,{root:[0,.132,-.43],feet:pair([.098,.093,.442,-6],[-.098,.093,.442,-6]),spine:[56,23,0,0,9],arms:pair([146,8,4]),poles:pair([0,1,0])})
add('Bridge',G,{root:[0,.336,0],feet:ankles(.123,.375),spine:[-141,54,0,0,-3],arms:pair([-14,12,4]),poles:pair([0,1,.35])})
add('Wheel',E,{root:[0,.69,0],feet:ankles(.172,.46),spine:[-73,-107,0,0,-12],hands:palms(-.465),poles:pair([0,1,.32]),clav:.45})
add('Lotus',G,{root:[0,.14,-.16],feet:[[-.132,.325,.205,0,-72],[.132,.207,.345,0,72]],poles:[[1,-.32,.25],[-1,-.32,.25]],arms:pair([5,29,66])})
family='General'
add('OverheadReach',E,{arms:pair([178,3,2]),clav:1,spine:[0,-3,0,0,-7]})
family='Yoga'
add('Plank',C,{root:[0,.449,0],feet:pair([.12,.16,-.81,53],[-.12,.16,-.81,53]),spine:[72,0,0,0,18],poles:pair([0,-1,0]),hands:palms(.515)})
add('Quadruped',C,{root:[0,.512,0],feet:pair([.118,.092,-.43,164],[-.118,.092,-.43,164]),spine:[86,0,0,0,5],poles:pair([0,-1,0]),hands:palms(.515)})
export const sequences={
 General:'0 1 0 2 4 5 3 6 7 0',
 Athletic:'0 4 5 6 7 8 9 0',
 Snowboard:'0 5 6 7 8 12 13 14 15',
 Yoga:'0 1 5 0 1 6 7 6 1 0'
}
export const library=f=>poses.filter(p=>p.family===f)
export function path(f,selected){
 const l=library(f),n=l.indexOf(selected)
 const a=sequences[f].split(' ').map(Number)
 if(f==='Snowboard'&&n>=8&&n<=11)a[4]=n
 if(f==='Yoga'&&n===4)a[2]=4
 const seq=a.map(i=>l[i])
 if(f==='Snowboard'){
  const grip=seq[4]
  seq.splice(5,0,{...grip,id:grip.id+'.Hold',name:grip.name+' hold',edge:grip.edge*.62,air:grip.air-.047})
 }
 if(f==='Yoga'&&n===10){
  const wheel=l[10],lower={...wheel,id:'Yoga.LowArch',name:'Lower arch',root:[0,.646,0],spine:[-72,-105,0,0,-8]}
  return [lower,wheel,lower]
 }
 if(f==='Yoga'&&n>=12){
  const quad=l[13],plank=l[12],hover={...quad,id:'Yoga.Hover',name:'Hover',hands:[null,null],arms:pair([82,6,75])}
  return [hover,quad,plank,quad,hover]
 }
 if(f==='Yoga'){
  const fold={...l[1],id:'Yoga.FloorEntry',name:'Floor Entry',profile:G,root:[0,.835,-.152],spine:[84,21],arms:pair([112,8,24]),feet:ankles(.12)}
  seq.splice(5,0,fold)
  seq.splice(9,0,fold)
  return seq.map(p=>{
   if(![l[6],l[7]].includes(p))return p
   const dz=-p.feet[0][2]
   const shift=v=>v.map((x,i)=>i===2?x+dz:x)
   return {...p,root:shift(p.root),hands:p.hands.map(shift),feet:p.feet.map(shift)}
  })
 }
 return seq
}
