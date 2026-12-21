import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const get=k=>execFileSync('ffmpeg',['-loglevel','error','-i','evidence/'+k+'.png','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e7})
const report={}
for(const [left,right] of [['no-bounce','bounce'],['seat-off','seat-on'],['bounce','offline'],['bounce','radiance1920']]){
 const a=get(left),b=get(right)
 let changed=0,mean=0,total=0
 for(let i=0;i<a.length;i+=3){
 const d=[0,1,2].map(j=>b[i+j]-a[i+j])
 changed+=Math.max(...d.map(Math.abs))>=5?1:0
 mean+=.2126*d[0]+.7152*d[1]+.0722*d[2];total+=d.reduce((s,x)=>s+Math.abs(x),0)
 }
 report[left+' vs '+right]={fractionChanged5:3*changed/a.length,meanLumaChange:3*mean/a.length,meanAbsChannelChange:total/a.length}
}
fs.writeFileSync('evidence/change.json',JSON.stringify(report,null,2));console.log(report)
