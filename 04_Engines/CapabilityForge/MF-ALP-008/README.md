# ALPINE · Supernova Weddle study 08

Open ALPINE-Weddle-Lab.html in Chrome. Leave D · Components selected for the rider. Choose Compare Weddle, then Freeze grab. Switch the top selector between A, B and C. Try Hero, Aerial tracking and Signature chase, then play at 1×. Scrub through 24.30 s and 24.76 s to inspect the handoffs. Exit returns to the menu. Live riding always keeps the original rig. This copy stores its own local results when opened as a separate file in Chrome.

## What to look for

* A is the original Cinema rig. Look at the sleeve pinch between the turquoise panel and the hood.
* B changes the arm path and jacket volume together. It retains the pivot, animation, texture and continuous shoulder transition. The upper arm is still smooth, the elbow reads straight and the hem lifts. This is the better direction for motion.
* C uses B through entry and release. During the full hold it substitutes the three-view Tripo athlete with its integrated board. The arm line, fabric folds, wrapped glove silhouette and hood are strong. The torso faces farther forward. The projected board width, boot spacing, jacket highlights and helmet position jump. Keep as a reference. No automatic substitution recommended.
* D freezes a posed copy of the corrected rig. E shows the earlier two-view reconstruction, including the doubled board edge. Both serve as experimental controls.

The 19.4 s silent comparison repeats one performance from three cameras. The orange stripe shows the exact C hold window. Each 194-frame shot advances at half speed, quarter speed across the grip, then half speed. At 30 fps the handoff appears near 2.07 and 3.90 seconds in the first shot. The phone export uses stacked framing. The videos use the same simulation ticks, lighting, rider scale target and framing. The replay uses the 32.77 s Switchback recording. The 007 gameplay film has sound.

## Measurements and limits

Three full views were used for the final trial. The bottom-left is oblique, with inconsistent equipment patterns. See art/registration.md for the view mapping that superseded art/spec.md. The shoulder close-up stayed local. Both models are static reconstructions. Archive contains unaltered exports. The study uses reduced copies for inspection, scaled by the deck to a nominal 1.58 m. This is an approximate fit. Anatomical landmarks and garment topology differ. A fixed pose cannot represent an interrupted grip on its own.

Hold covers ticks 2916–2970 at 120 Hz, about 0.46 seconds in real time. The C switch is a deliberate hard cut to expose mismatches. With aerial framing the mean luma change at entry is 23.76 for C versus 7.59 for B. At release it is 19.72 versus 7.01. See proof/transitions.json. This includes scenery and camera movement. Shoulder and contact judgments remain visual. The corrected rig's numerical checks apply to B only. C has no independent finger or boot constraints. Exact finger wrap is unverified.

The offline Chrome test replayed the same jump at 1× and verified switching, scrubbing, a return to riding and touch layout sizes. This short test gives no sustained performance or physical phone guarantee. The 900 s endurance record applies to MF-ALP-007 only. No automatic release or change to the approved rider.

## Local reproduction

Keep the BARROS sibling directories. Use a scratch copy and the existing PerceptualForge dependencies or the lab lockfile. With the supplied reduced models, run node tools/sculpt.mjs and node tools/corrected-palm.mjs from lab. Weddle.blend preserves the posed jacket with a shape key. Tripo-Study.blend contains both reduced trial meshes with the detail panel packed. The original skeleton stays in lab/control/D.glb. Do not run paid acquisition scripts for playback.

From the study root use python3 ../../../09_Verification/art_gate.py art.json --through 5 to verify the existing standalone evidence. In lab run node tools/build.mjs, node tools/continuity.mjs and node tools/compare-hold.mjs. Keep local/ available for temporary clips. At the study root use bash src/export.sh and python3 src/transitions.py. This requires Chrome, ffmpeg, Sharp and Node. Rebuilding to a new revision preserves the locked comparison evidence. Never distribute local/ or upload grants.
