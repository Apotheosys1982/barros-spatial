import assert from 'node:assert/strict'
import fs from 'node:fs'
import {anchor} from './arc/take.js'
const frames=JSON.parse(fs.readFileSync('proof/trace.json'))
const active=frames.filter(f=>f.grip?.key)
const open=active.filter(f=>!f.prop)
assert.deepEqual([...new Set(active.map(f=>f.grip.key))],['carry','A','B','C'])
assert(open.every((f,i)=>!i||f.grip.y>open[i-1].grip.y))
assert(active.every(f=>f.grip.exposure<.065))
const path=active.map(f=>f.grip)
assert(Math.min(...path.map(f=>f.x))<-1)
const left=path.findIndex(a=>a.x===Math.min(...path.map(b=>b.x)))
const peak=path.findIndex(a=>a.y===Math.min(...path.map(b=>b.y)))
assert(peak>left&&path[peak].frame<175)
const last=active.filter(f=>f.prop).at(-1)
const release=anchor(175)
const gap=Math.hypot(last.grip.px-release.px,last.grip.py-release.py)
assert(gap<.01&&open[0].i===last.i+1&&open[0].bridge)
assert(frames[200].idle&&!frames[200].grip)
const result={fpsClock:60,leftmost:path[left].frame,highest:path[peak].frame,releaseGapHeights:gap,free:open[0].i,base:200,keys:open.map(f=>[f.i,f.grip.key,f.grip.y,f.grip.exposure])}
fs.writeFileSync('proof/arc.json',JSON.stringify(result,null,2))
console.log(result)
