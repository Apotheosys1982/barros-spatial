// Read-only Mission Control handoff. Every anchor is given in its own cell's pixels.
// This checks registration inputs. It cannot certify a visual likeness.
import {readFileSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {createHash} from 'node:crypto'
const order=['center','left1','left2','left3','releaseL','cross','right1','right2','right3','releaseR','finish']
const keys=['root','nose','tail','left','right','contact','body']
export function inspect(manifest){
 const base=dirname(resolve(manifest)),m=JSON.parse(readFileSync(manifest))
 const cache=new Map(),issues=[],measurements=[]
 if(m.version!==1||m.stance!=='regular'||m.camera!=='trailing'||m.poses.length!==11)throw Error('Expected 11 registered regular trailing poses, version 1')
 for(const [i,p] of m.poses.entries()){
  const check=(ok,msg)=>{if(!ok)issues.push(order[i]+': '+msg)}
  check(p.phase===order[i],'phase order')
  if(!cache.has(p.file)){
   const data=readFileSync(resolve(base,p.file))
   if(!data.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')))throw Error('Expected PNG '+p.file)
   const w=data.readUInt32BE(16),h=data.readUInt32BE(20)
   check([4,6].includes(data[25]),'explicit alpha channel required')
   cache.set(p.file,{w,h,sha256:createHash('sha256').update(data).digest('hex'),bytes:data.length})
  }
  const {w,h}=cache.get(p.file)
  const [l,t,a,b]=p.cell
  check(p.cell.every(Number.isInteger)&&a>0&&b>0&&l>=0&&t>=0&&l+a<=w&&t+b<=h,'cell bounds')
  for(const k of keys){
   const [x,y]=p[k]||[]
   check(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<a&&y>=0&&y<b,k+' outside cell')
  }
  if(keys.some(k=>!p[k]))continue
  check(p.left[1]<p.right[1]&&p.nose[1]<p.left[1]&&p.tail[1]>p.right[1],'nose, lead and trail order')
  const drift=Math.hypot(...p.root.map((v,j)=>v-(p.left[j]+p.right[j])/2))
  check(drift<Math.max(2,.01*b),'binding midpoint offset')
  const dx=(p.nose[0]-p.tail[0])/a
  if([0,5,10].includes(i))check(Math.abs(dx)<.08,'neutral alignment')
  else check(i<5?dx<0:dx>0,'board heading')
  measurements.push({phase:p.phase,dx,drift})
 }
 return {files:Object.fromEntries(cache),measurements,issues,review:'Visual and motion review required separately'}
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 if(!process.argv[2]){
  console.log(JSON.stringify({version:1,stance:'regular',camera:'trailing',poses:order.map((phase,i)=>({
   phase,file:(i+1)+'.png',cell:[0,0,null,null],...Object.fromEntries(keys.map(k=>[k,[null,null]]))}))},null,2))
 }else{
  const r=inspect(process.argv[2]);console.log(JSON.stringify(r,null,2));if(r.issues.length)process.exitCode=1
 }
}
