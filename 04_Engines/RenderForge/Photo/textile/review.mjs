import fs from 'node:fs'
import assert from 'node:assert/strict'
import {digest} from '../core/ir.js'
const get=p=>JSON.parse(fs.readFileSync('textile/'+p+'.json'))
const c=get('continuity/report'),s=get('solstice/report'),o=get('origin'),a=get('calibration'),t=get('contact')
t.continuity??=get('contact-trial').continuity
assert.equal(s.build.hash,digest(s.build.file))
assert.deepEqual(c.frameSize,s.frameSize)
assert.ok(s.response['no-sheen'].deltaG>.01)
assert.ok(s.response.restored.deltaG<.01)
const sum=(obj,k)=>Object.values(obj).reduce((v,x)=>v+x[k],0)
const f=n=>n.toFixed(3),pc=n=>(100*n).toFixed(4)+'%',cm=n=>(100*n).toFixed(1),mib=n=>(n/1048576).toFixed(2)
const median=x=>x.slice().sort((a,b)=>a-b)[x.length>>1]
const diff=d=>f(d.secondDifference)+' ('+pc(d.eventsOver10)+')'
const rows=s.motion.map((d,i)=>'| '+d.label+' | '+diff(c.motion[i])+' | '+diff(d)+' |').join('\n')
const comparisons=['bedroom','hem','room','pad','grazing','linen','boucle','key-68','key0','key68']
const description=[
 'Coverlet and pillow stack','Side fall and underlayer','Living room','Olive scatter cushion',
 'Edge and profile','Olive linen at '+cm(s.hits.linen.distance)+' cm','Wool at '+cm(s.hits.boucle.distance)+' cm',
 'Raking fixture at −68°','Frontal fixture','Raking fixture at +68°']
const pairs=comparisons.map((k,i)=>'| '+description[i]+' | ![Continuity '+k+'](continuity/'+k+'.jpg) | ![Solstice '+k+'](solstice/'+k+'.jpg) |').join('\n')
const text=`# Solstice / textile evidence

[Continuous approach](solstice/approach.mp4) · [Design authority](design.md) · [Runtime measurements](solstice/report.json) · [Continuity measurements](continuity/report.json)

The footage is sampled at 96 fixed camera positions on one approach in the offline production, encoded at 24 fps. This controls playback speed. It gives no real-time performance guarantee. Both builds use the same camera coordinates at ${s.frameSize.join(' × ')}. Closing the front door, freezing automatic camera controls and changing only the inspection camera preserve room lighting. The last three rows add a movable direct light locally, with the room bake unchanged. Compare texture contrast at the weave and cushion silhouette at room distance independently.

| Inspection | Continuity | Solstice |
|---|---|---|
${pairs}

## Where the microscopic image came from

The strongest local match to the description is V2/reference/weave-path.png. The supplied garden attachments do not identify the earlier screenshot. The trace receipt matches V2/Solace-V2.html by SHA-256, a different artifact from V2/Continuity.html. [All 63 sampled rays](origin.json) through the recorded 180 × 120 crop reached the living room olive linen cushion (#80804a). The SurfaceInk/linen/color texture uses the upper-right artwork of maps/woven.png with a 6-pixel inset, 615 pixels over 38 cm. The cushion has a shaped envelope and sewn edge. Individual fibers have no geometry. The old material used a sine-product tangent normal field, seeded relief, local color differences and packed surface channels. The path image used Mitsuba ${'3.9.1'} with 512 cumulative samples per pixel, the exported normals and principled response. The wool loop material shown in V2/materials/native-weavemacro.jpg is a separate studio view.

Isolated bright points exceeding the mean luma of four cardinal neighbors by 65 display levels numbered ${o.samples.path.isolatedBright} at 512 spp versus ${o.samples['rt-crop'].isolatedBright} in the realtime crop. Only ${o.samples.path.matchingPrevious} overlapped the 256-spp outliers. Cumulative passes reuse earlier samples. These points are consistent with sampling noise and do not establish a real fiber highlight. The repeating weave survives in both images.

## Geometry and materials

The two seat and back pairs now have separately shaped panels, convex boxing and piping. The soft lower envelope controls pillow sink. Under the stitched cells, independent drape axes round the fold with distributed corner gathers. A first trial put three sheet vertices below the rug. The corrected fold eases the final 6 cm of descent. The lowest sheet surface now clears the 12 mm rug by ${cm(t.solstice.drop-.012)} cm. The smallest sampled separation between top textile surfaces was ${cm(t.solstice.gaps.min)} cm across ${t.solstice.gaps.count} rays. Largest sampled cushion sink at low vertices was ${cm(-Math.min(t.continuity.olive.min,t.continuity.red.min))} cm in Continuity and ${cm(-Math.min(t.solstice.olive.min,t.solstice.red.min))} cm in Solstice. Contact is deliberately approximate. Samples do not exclude collisions between them or guarantee that every seam touches. [Geometry](contact.json) · [Rejected corner](contact-trial.json)

The dominant linen bands in the original albedo averaged along each axis were 104 and 110 cycles per 38 cm by spectral analysis. The relief pattern estimates interlacing from these frequencies without copying RGB into height. Four subsamples, deterministic thread thickness and slope filtering suppress sharp crossings before mipmap construction. Cane uses 21 and 24 cycles per 48 cm. Wool keeps the original 2.27 mm nominal staggered loop pitch and dedicated 1254-pixel master over 32 cm. The production shader uses physical sheen and a roughness contribution at fine crests. These are designed approximations. The crossed threads are exaggerated for visibility, with no individual fibers or measured BSDF.

The locked interior calls for linen, looped wool, quilted construction and woven seats. Cotton and canvas would require a separately calibrated yarn count and tension. A velvet finish requires a stronger directional nap test and a leather surface requires separate pores and reflection behavior. These finishes were excluded from substitution into the production and remain unqualified. There is no hanging textile in the locked assembly.

## Motion and cost

Mean absolute second difference in display luma, followed by the fraction exceeding 10 levels. Each row uses a central 128 × 80 region over 32 horizontal passes with 0.08 mm per sample near and 0.4 mm farther out. This diagnostic includes true image motion, changes to illumination and cushion shape as well as aliasing.

| Track | Continuity | Solstice |
|---|---|---|
${rows}

The near linen and wool tracks showed less frame-to-frame acceleration. On the more distant linen view the mean acceleration rose despite fewer large spikes. The new seat breaks the formerly smooth outline into distinct pads, but the lower pleats still show a repetitive pitch, the cushion remains angular at its tips, and low room light conceals some of the crease work.

Together the nine unique nominal RGBA8 texture chains require ${mib(sum(s.maps,'nominalRGBA8mips'))} MiB in Solstice and ${mib(sum(c.maps,'nominalRGBA8mips'))} MiB in Continuity including mipmaps. This estimate excludes driver padding, copies, and other materials. Decoded array bytes summed across linen, cane and bouclé batches changed from ${mib(sum(c.cloth,'geometryBytes'))} to ${mib(sum(s.cloth,'geometryBytes'))} MiB. The native loop field and temporary filtered copy together use ${mib(a.cases[2].temporaryBytes)} MiB. [Node recipe timing](calibration.json) is for field construction only.

At +68° in the Solstice production, disabling sheen changed mean absolute green-channel response by ${f(s.response['no-sheen'].deltaG)} levels. Disabling both sheen and normal relief changed it by ${f(s.response.flat.deltaG)} levels. Restoring the material gave ${f(s.response.restored.deltaG)} levels of difference. The corresponding five-frame median draw plus forced one-pixel readback times were ${Object.entries(s.response).map(([id,v])=>id+' '+f(median(v.synchronizedMs))+' ms').join(', ')}. These include synchronization, other scene work and CPU overhead. Parallel compilation and verification jobs may have overlapped. Do not use these timings for isolated performance ranking. Raw costs arrays in the reports measure submission and cannot resolve GPU shader times.

## Reproduction

From the Ceiling root after dependencies and Chrome are installed, run node textile/contact.mjs and node textile/calibration.mjs. Run node textile/test.mjs after compiling Solstice.html. The video encoder requires ffmpeg with libx264. Historical regeneration additionally requires the read-only V2 sibling, with node textile/origin.mjs followed by node textile/test.mjs --baseline. Run node textile/review.mjs to assemble this review using saved measurements. The baseline captures are included for comparison. Do not run simultaneous Chrome or bake jobs for controlled timing.

Solstice SHA-256 ${s.build.hash}

Continuity SHA-256 ${c.build.hash}
`
fs.writeFileSync('textile/README.md',text)
console.log(rows)
