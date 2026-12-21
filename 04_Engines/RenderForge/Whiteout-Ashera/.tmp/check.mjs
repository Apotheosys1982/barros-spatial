import {execFileSync as run} from 'node:child_process'
import fs from 'node:fs'
const [a,b]=['upper','flow-098'].map(k=>run('ffmpeg',['-v','error','-i','.tmp/'+k+'.jpg','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:2000000}))
const stats={}
for(const [region,x0,y0,x1,y1] of [['all',0,0,1152,540],['hand',480,202,706,410],['forearm',250,336,670,540]]){
 let changed=0,max=0,sum=0,box=[1152,540,0,0]
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
 const i=(y*1152+x)*3
 const d=Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])))
 if(d){changed++;box=[Math.min(box[0],x),Math.min(box[1],y),Math.max(box[2],x),Math.max(box[3],y)]}
 sum+=d;max=Math.max(max,d)}
 stats[region]={x0,y0,x1,y1,changed,max,meanMax:sum/((x1-x0)*(y1-y0)),box:changed?box:null}
}
console.log(stats)
fs.writeFileSync('proof/compare.json',JSON.stringify(stats,null,2))
