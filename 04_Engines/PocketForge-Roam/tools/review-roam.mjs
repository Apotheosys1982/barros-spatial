import assert from 'node:assert/strict'
import fs from 'node:fs'
import {journey} from './route.mjs'
const read=name=>JSON.parse(fs.readFileSync('evidence/'+name+'.json'))
const {errors,report:r}=read('roam'),inputs=read('inputs'),play=read('play'),paths=read('paths'),suite=read('regression')
assert.deepEqual(errors,[])
assert.deepEqual(suite.errors,[])
assert.equal(suite.cases.length,15)
assert.equal(play.length,journey.length)
const flags=play.at(-1)[2]
assert(flags.finished&&flags.stamp1&&flags.stamp2&&flags.stamp3)
assert(paths.every(x=>x.ok))
assert(inputs.continue&&inputs.mouse.support==='mill-14'&&inputs.touch.support==='mill-14')
assert(r.blocked.p.z>3.95&&r.blocked.p.y===0)
assert(r.atop.p.support==='mill-14'&&r.restored.p.y===r.atop.p.y)
assert(r.trunk.hidden.includes('mill-frame-1')&&r.canopy.hidden.includes('mill-frame-1'))
assert(!r.cleared.hidden.includes('mill-frame-1'))
assert(r.building.hidden.includes('mill-frame-6'))
assert(r.treetop.p.y>4&&!r.treetop.hidden.includes('mill-frame-1'))
assert(r.roof.p.y>3.5&&!r.roof.hidden.includes('mill-frame-7'))
assert(r.river.p.y<0&&r.edge.p.x===11)
console.log(JSON.stringify({routes:paths.length,journey:journey.length,flags,regressions:suite.cases.length,inputs,passed:true},null,2))
