// Second kit consumer. Section cut at the south and east faces for spatial tests.
// This defines rise/run and elevation adjacency, not construction code compliance.
import {opening,windowWall,cabinetProfile} from './kit.js'
export function levels({rise=2.88,count=16,going=.265,width=1.04,finish='bronze'}={}){
 if(!Number.isInteger(count)||count<14||count>18||!(.15<=rise/count&&rise/count<=.2)||!(going>=.24&&going<=.3)||!(width>.8&&width<=1.32)||!['iron','bronze'].includes(finish))throw Error('Unsupported stair layout')
 const parts=[],add=(id,mat,...box)=>parts.push({id,mat,box})
 const start=-2.35,end=start+count*going,x=.2+width/2
 const plane=(id,top,lo,hi,n,s,material='oak')=>add(id,material,(hi+lo)/2,top-.085,(s+n)/2,hi-lo,.17,s-n)
 plane('ground',0,-3.45,3.45,-3.1,3.1,'stone')
 plane('gallery',rise,-3.45,.18,-3.1,3.1)
 plane('landing',rise,.18,3.45,-3.1,-2.35)
 plane('return',rise,.18+width+.07,3.45,-2.35,3.1)
 plane('roof-west',2*rise,-3.48,3.48,-3.14,-1.98,'iron')
 for(let j=0;j<count;j++){
 const y=rise*(j+1)/count
 add('flight/'+j,'oak',x,y-.035,end-going*(j+.5),width,.07,going+.01)
 add('riser/'+j,'veneer',x,y-rise/count/2,end-going*j-.019,width,rise/count,.036)
 }
 for(let i=0;i<2;i++){
 let h=i*rise,id='level'+i+'/'
 const pane=opening({id:id+'bay',x:-1.47,z:-3,width:2.74,sill:.85,height:1.42,panes:i+1,frame:finish})
 const wall=windowWall(pane,{left:-3.45,right:3.45,depth:.16,top:rise-.17,center:-3})
 wall.pieces.forEach(([x,z,w,d,t,b],j)=>add(id+'wall/'+j,'plaster',x,h+(t+b)/2,z,w,t-b,d))
 for(let p of pane.parts){p.box[1]+=h;add(p.id,p.finish,...p.box)}
 add(id+'west','plaster',-3.38,h+rise/2,0,.14,rise,6)
 add(id+'counter','stone',-3,h+.84,-.32,.62,.064,2.42)
 for(const [k,q] of cabinetProfile({width:2.4,height:.79,depth:.56,count:4+i}).entries())add(id+'front/'+k,'veneer',-2.71,h+.405,q.x-.32,q.depth,q.height,q.width)
 }
 const route=[[x,0,end+.14],...Array.from({length:count},(_,j)=>[x,rise*(j+1)/count,end-going*(j+.5)]),[x,rise,start-.32],[-1.2,rise,start-.32],[-1.2,rise,.3]]
 if(new Set(parts.map(p=>p.id)).size!==parts.length||parts.some(p=>p.box.slice(3).some(x=>!(x>0))))throw Error('Invalid piece')
 return {version:'test-section.1',rise,route,parts}
}
