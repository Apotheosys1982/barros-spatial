import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const read=n=>JSON.parse(fs.readFileSync('proof/'+n+'.json'))
const hash=n=>createHash('sha256').update(fs.readFileSync(n)).digest('hex')
const run=read('run-1280-901'),skin=read('skin'),video=read('video').streams[0],controls=read('exchange')
const shot=read('inputs'),fault=read('faults'),browser=read('browser'),states=read('state')
assert.equal(run.app,hash('ALPINE.html'))
assert.equal(skin.bones,24);assert(browser.samples.every(s=>s.seen.bones===24&&s.seen.triangles===skin.triangles))
assert(!run.errors.length&&run.samples.every(s=>s.active))
assert.equal(browser.samples.length,18)
assert(!browser.requests.length&&!browser.errors.length)
assert(shot.finishState.inspection.state.complete&&shot.finishState.inspection.state.score===10)
assert.equal(shot.finishState.inspection.seen.triangles,skin.triangles)
assert.equal(shot.finishState.inspection.seen.bones,skin.bones)
assert.equal(+video.nb_frames,shot.frames)
assert.equal(hash('control/Supernova.glb'),fs.readFileSync('proof/skin-hash.txt','utf8').split(' ')[0])
assert(controls.peak<controls.limit)
assert.equal(read('blender').meshes,0)
const active=(run.samples.at(-1).ticks-run.samples[0].ticks)/120
assert(run.metrics.seconds>=900&&active>=900)
const vals=[...shot.movement.latencies,...shot.finishState.latencies]
function pct(col,p){
 const a=vals.map(r=>r[col]).sort((a,b)=>a-b)
 return a[Math.ceil(a.length*p)-1]
}
const timing={count:vals.length,logicP50:pct(0,.5),logicP95:pct(0,.95),submitP50:pct(1,.5),submitP95:pct(1,.95)}
const bytes=fs.statSync('ALPINE.html').size
const ix={order:'PERCEPTUALFORGE-ALPINE-002',checkpoint:'3D movement study 03',timestamp:new Date().toISOString(),
 status:'Partial. Visual gate open. No mountain expansion, release, or operator acceptance.',app:run.app,bytes,
 checks:{skin:{vertices:skin.vertices,bones:skin.bones,triangles:skin.triangles,poses:skin.samples.length},offline:browser.version,webSamples:browser.samples.length,fault,activeSeconds:active,metrics:run.metrics,controlPointExchange:controls,video,
 eventTimingProxyMs:timing},sources:['proof/browser.json','proof/inputs.json','proof/faults.json','proof/state.json','proof/run-1280-901.json','proof/blender.json','proof/exchange.json','proof/repeat.log','proof/skin.json','proof/visual-review.md','proof/preservation.log'],
 limitations:['Inferred dimensions','Cloth approximation','Art review pending','no hardware touch or physical latency test','full comparative research pending','see scope.json for complete disposition']}
fs.writeFileSync('BLACKBOX.json',JSON.stringify(ix,null,2))
const lines=[
 '# Supernova 3D movement study 03 • engineering receipt','',
 'PERCEPTUALFORGE-ALPINE-002 remains open. The current artifact qualifies a local input and camera study. Independent art review, human play testing and operator acceptance remain outstanding.',
 '',
 '## Browser and state',
 '',
 'A standalone build of '+bytes.toLocaleString('en-US')+' bytes ran in offline Chrome '+browser.version+' without a server. The desktop test used 1280 × 720. Touch emulation used 390 × 844 and 844 × 390. No physical phone or orientation test. Three renderer remounts per viewport, one remaining canvas, 18 framing samples and exact restoration of paused state. These checks do not establish a GPU memory ceiling.',
 '',
 'A recorded browser exercise finished 10 of 10 practice gates, using keyboard events from an automatic controller. The logical suite completed all four surface variants. A straight run scored '+states.straight.score+'/10. With sustained opposing steering, the logical request changed on the next 120 Hz step and the direction crossed zero after '+states.interrupt[1].ms.toFixed(1)+' ms on groomed snow. Releasing a full turn settled below 0.02 rad in '+states.interrupt[0].ms+' ms. Response tuning remains subject to play review.',
 '',
 'Deterministic stress tests covered '+fault.ticks+' steps, '+fault.flights+' jumps, '+fault.restarts+' edge recovery events, '+fault.restores+' state restores and '+fault.duplicateAttempts+' mutations of disposable presentation payloads. No score divergence. This is not a streaming or full route test.',
 '',
 '## Active motion benchmark','',
 'Headless Chrome via '+run.gpu+' on macOS '+run.os+' with '+run.memoryBytes/2**30+' GiB unified memory. Direct file at '+run.width+' × '+run.height+' with automated steering, original lab camera, no capture. First two simulated seconds excluded. SHA-256 '+run.app+'.',
 '',
 '| Observation | Value |','|---|---:|',
 '| Active simulation | '+active.toFixed(2)+' s |',
 '| Sum of frame intervals | '+run.metrics.seconds.toFixed(2)+' s |',
 '| Frames | '+run.metrics.count+' |',
 '| Average | '+run.metrics.fps.toFixed(2)+' fps |',
 ...['p50','p95','p99','max'].map(k=>'| Frame '+k+' | '+run.metrics.interval[k].toFixed(2)+' ms |'),
 '| Intervals over 50 ms | '+run.metrics.interval.over50+' |',
 '| JS update through render submission, p95 | '+run.metrics.updateAndSubmit.p95.toFixed(2)+' ms |',
 '| Largest sampled geometry count | '+Math.max(...run.samples.map(s=>s.geometry))+' |',
 '| Largest sampled texture count | '+Math.max(...run.samples.map(s=>s.textures))+' |',
 '',
 'Frame callback timings include scheduling. The earlier sprite experiment was retired. Its metrics are excluded. Browser heap counters were coarse. System swap and pressure samples in the raw results are machine-wide. No isolated GPU time, combined Chrome memory peak, thermals or end-to-end display latency claim.',
 '',
 'The separate recorded input exercise logged '+timing.count+' event samples. Median and p95 from latest pending event receipt to end of logic were '+timing.logicP50.toFixed(2)+' and '+timing.logicP95.toFixed(2)+' ms. Through browser submission they were '+timing.submitP50.toFixed(2)+' and '+timing.submitP95.toFixed(2)+' ms. Automated frame-synchronized inputs while recording can bias the sample. No per-device input latency ranking.',
 '',
 '## Control rig and production costs','',
 'A 16-second motion study sampled at 30 Hz yielded '+controls.samples+' keyed positions per control. Blender was opened headlessly without rendering. After saving and reopening, the exported GLB matched all '+controls.markers+' targets in Three within '+(controls.peak*1000).toFixed(5)+' mm. This is numerical exchange accuracy at sampled instants. It says nothing about human anatomy approval or skin quality. The control GLB and the skinned Supernova GLB are separate artifacts. The control-only timing is in proof/rig.log. The full local rebuild took 3.48 s with maximum resident set size reported at 341,098,496 bytes in proof/repeat.log. Those figures cover rerunning the scripts on this computer. They exclude writing the scripts, design and review. No matched athlete authoring cost, metered agent usage or projected savings.',
 '',
 'The runtime GLB contains '+skin.bones+' bones and '+skin.triangles+' triangles in '+skin.primitives+' material groups. The script tested each skinned vertex at '+skin.samples.length+' poses. The lowest point relative to the analytic snow plane ranged from '+(skin.surfaceBounds[0]*1000).toFixed(2)+' to '+(skin.surfaceBounds[1]*1000).toFixed(2)+' mm. The Blender exporter emitted matrix warnings. The GLB scan found only finite attributes, valid indices and weights, unit normals within tolerance and finite deformed positions. This does not certify all surface intersections.',
 '',
 '## Failure record','',
 'Initial wrist targets exceeded a fixed arm length. Reduced excursion and retested. The verifier originally sampled glTF from zero while the exported first key is at '+controls.offset.toFixed(6)+' seconds. Sampling the actual first key corrected the apparent 179 mm discrepancy in the first rig test without loosening tolerance. Early surface depth clipping hid the board tail. The active model now uses scene depth and casts a directional shadow. The initial browser probe queried the pose before first render and the first jump probe requested takeoff before minimum speed. The startup query now has a defined first draw, and queued jumps survive an input shorter than the simulation interval while moving.',
 '',
 'A shared module link allowed npm to rewrite the hidden cache identity in WHITEOUT. Restored those fields from the matching revision with identical package-lock.json and compared them. Removed the link. The offline npm cache lacked the Three archive, so the lab uses isolated local copies of pinned dependencies. Rebuilding yielded identical HTML. See proof/npm-metadata.diff and proof/preservation.log. The preservation list covers named inputs, not a full filesystem audit.',
 '',
 '## Disposition','',
 'The movement gate remains open. The operator supplied matching turnaround and equipment boards, and chose a full 3D player. Use Inspect rider for a live comparison. See proof/visual-review.md for timed observations. The jacket, glove and shoulder shapes still read as stylized. Material response and pose-dependent folds need work. The release art gate remains open. See references/revision.md and scope.json. No newly generated imagery, full snow lab, mountain, Gaussian trial or four-way comparison. Keep current assets and review the next revision against these cases.'
]
fs.writeFileSync('REPORT.md',lines.join('\n')+'\n')
