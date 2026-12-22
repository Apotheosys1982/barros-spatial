import {poses,evaluate} from '../MotionForge.mjs'
for(const p of poses)for(const c of evaluate(p).contacts.filter(c=>c.normal))if(c.joint.match('Left')||p.board)console.log(p.name,c.goal.toArray(),c.error.toFixed(4),c.twistDeg.toFixed(2),c.result.angle.toFixed(2),c.result.locked)
