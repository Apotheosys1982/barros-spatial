import {renderer} from '../src/ink.js'
import {evaluate,poses} from '../src/motion.js'
import {exportsFor,canvas} from '../src/export.js'
const ink=renderer(),render=exportsFor(ink)
window.study=(kind,n,yaw)=>{
 const c=render(kind,evaluate(poses[n]),poses[n],1,yaw),small=canvas(850,Math.round(850*c.height/c.width))
 small.getContext('2d').drawImage(c,0,0,small.width,small.height)
 return small.toDataURL('image/jpeg',.92)
}
