import {poses as p,path} from './poses.js'
const anchor=(i,name,extra)=>({...p[i],name,id:'Study.'+name.replaceAll(' ',''),...extra})
const pair=a=>[a,a]
const hinge=anchor(4,'Hip hinge',{root:[0,.75,-.245],arms:pair([65,10,23]),seat:0,spine:[31,4,0,0,-15]})
const push=anchor(13,'Push off',{root:[0,.969,.02],feet:[[.16,.1,0,10],[-.16,.1,0,10]],arms:pair([97,14,15])})
const hover=path('Yoga',p[48])[0]
const knee=anchor(5,'Knee transfer',{root:[0,.487,-.063],feet:[[.149,.171,-.228,80],[-.149,.171,-.228,80]],poles:[[.06,-.65,.68],[-.06,-.65,.68]],spine:[40,12,0,0,-21],arms:pair([75,16,40])})
// Advance the pelvis over a planted foot, then transfer support before turning.
const stance=(z)=>[[.144,.083,z],[-.144,.083,z]]
const step=anchor(1,'Passing',{root:[-.049,.927,-.199],feet:[[.144,.156,-.16,12],[-.144,.083,-.26]],arms:[[-9,10,13],[10,10,14]]})
const stride=anchor(1,'Walking',{feet:[[.144,.083,.25],[-.144,.143,-.26,23]]})
const strideEnd=anchor(1,'Weight transfer',{root:[.055,.919,.192],feet:[[.144,.083,.25],[-.144,.165,.098,17]],arms:[[0,12,10],[0,12,10]]})
const start=anchor(0,'Neutral standing',{root:[0,.954,-.26],feet:stance(-.26)})
const stand=anchor(0,'Standing',{root:[0,.954,.25],feet:stance(.25)})
const turn=anchor(7,'Turning',{root:[0,.954,.25],feet:stance(.25)})
const sit=p=>({...p,root:[0,p.root[1],p.root[2]+.25],feet:stance(.25),seatZ:.25})

const hold=anchor(26,'Edge hold',{edge:6,air:.53})
const flow=path('Yoga',p[34])
export const studies={
 A:[start,step,stride,strideEnd,turn,stand,sit(hinge),sit(p[4]),sit(hinge),stand],
 B:[p[8],p[3],p[9],p[12],push,p[13],p[14],p[15],p[16],p[17]],
 C:[p[0],p[3],knee,p[5],hover,p[48],p[47],p[48],hover,p[5],knee,p[3],p[0]],
 D:[p[18],p[19],p[18],p[20],p[23],p[24],p[25],p[26],hold,p[30],p[31],p[32],p[33]],
 E:flow,
 F:[anchor(0,'Forward reach',{arms:pair([90,4,6])}),anchor(0,'Lateral reach',{arms:pair([0,90,2])}),p[46],anchor(0,'Rear reach',{arms:pair([-35,11,9])}),anchor(0,'Cross body',{arms:[[83,-31,36,-72],[0,10,6]],spine:[0,0,-24,9,0]})],
 G:[anchor(0,'Wall brace',{profile:'HumanContact',wall:.561,arms:pair([90,4,6]),hands:[[.21,1.396,.537,0,1,0,1],[-.21,1.396,.537,0,1,0,1]]}),anchor(0,'Wall lean',{profile:'HumanContact',wall:.561,spine:[7,0],arms:pair([90,4,6]),hands:[[.21,1.396,.537,0,1,0,1],[-.21,1.396,.537,0,1,0,1]]})],
 H:[anchor(48,'Forearm support',{root:[0,.507,0],spine:[113,0,0,0,-4],forearm:true,hands:[[.186,.024,.685,0,0,1],[-.186,.024,.685,0,0,1]]})]
}
studies.H.push({...studies.H[0],root:[0,.507,.016],name:'Supported shift',id:'Study.ForearmShift'})
export const studyNames={A:'Ordinary movement',B:'Athletic compression',C:'Ground transfer',D:'Snowboard grab',E:'Yoga flow',F:'Shoulder reach',G:'Wall support',H:'Forearm support'}
