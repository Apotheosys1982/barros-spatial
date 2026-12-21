# ALPINE • Supernova PoseAtlas 10

Open the standalone ALPINE-PoseAtlas.html in Chrome with hardware acceleration. This is an isolated review build. Earlier tracks, personal bests and earlier installations are preserved. This build saves new times separately.

## Inspect the work

Choose **Inspect 3D rider**. Choose **P10 · Recover** and drag to see both sides. In **Interactive stance**, use Turn and Tuck. Choose **Right wrist** to get close to the glove. Return to the menu for **Study the run**, then pause, move the timeline or change camera. Select **Atlas · Blended**, **Atlas · Direct** or **Previous rig** at the same instant. The third lip is the 720° Weddle. The fourth is the Indy. The original rig remains a comparison option.

A and D steer, W tucks, S brakes, Space jumps, G selects Weddle and F selects Indy. Q and E spin. A preloaded recording drives the review. In a live run the simulation controls the timing, trajectory and rotation. Menu settings include assisted tricks. The ghost uses a separate pose state with shared mesh data.

The main video includes a full 32.77-second replay, a quarter-speed Weddle and a half-speed Indy. It was exported from the game at fixed ticks with the existing soundtrack and effects. Video playback rate does not measure real-time performance. The wrist clip compares a controlled steering sweep at the same angle before and after cuff support. The recovery orbit shows the playable model. Recovery.jpg compares the original and cleaned mesh at identical model angles.

## Source and limitations

Twelve ImageGen posture sheets were cropped into matching full-body views and reconstructed individually through Tripo Studio HD. P06 reuses the selected three-view master. The inspection tile was excluded except where the reviewed alternative view pair replaced the top row. The exact views and hashes are in art/*.json. The original downloads in archive and the 125k derivatives in masters retain known reconstruction defects as evidence. Use lab/atlas for playable meshes. The Blender file contains the 13 cleaned pre-animation models for inspection. Runtime adjustments, cuff support and the transition fields live in the game source.

The unedited P10 has a duplicate disconnected sleeve and hand. P04, P05 and G02 also contained separate geometry. The conversion removes disconnected regions after review, checks again after simplification and tests every playable mesh at build time. The old P10 is a negative test. This single-piece rule applies to these fused assets only. It cannot establish correct anatomy or detect every connected defect.

Frames share a board coordinate system. The two carved poses, compression, extension, airborne tuck, acquisition, hold, release, landing anticipation, absorption, recovery and Indy have independent surfaces. Each change uses weighted landmarks and pairwise midpoint corrections. A single mesh is drawn per athlete. Near each changeover, the incoming surface takes over the aligned pose. The right glove and cuff turn together. P06 remains the original selected posture at full hold. G02 and P03 have additional scale and lean adjustments. A coverage fade trial showed doubled fingers and was discarded.

Switches remain detectable, especially finger shape, deck width, binding placement, fabric and texture changes. An orange gate briefly passes in front of the hero replay. The static Indy hand and snow contact need further human review. The existing trick trigger remains latched for the jump. There is no new manual mid-air cancel control. No sustained 15-minute or phone performance claim. Artistic approval remains with John.

## Reproduce locally

From this directory use the existing node_modules and the local Python interpreter in src/py. Run the following without any Tripo calls.

    bash src/py src/connected.py G01 G02 I01 P{01..10}
    (cd lab && node tools/build.mjs)
    node src/qa.mjs
    node src/recovery.mjs
    bash src/finish.sh

The existing lab depends on sibling BARROS modules for source builds. The standalone HTML embeds its own assets. Headless Blender inspection can be repeated with bash src/blender study. The resulting Blender file is a static layout. The original GLBs, the selected board frames in proof, the annotated points, the surface weights and optimized models remain separate.

For another pose, freeze one single posture, verify the reconstructed boot and board orientation, preserve the raw output, review disconnected geometry and fit it in the same frame. Use src/board.py and the manual tip clusters in src/tips.py as needed. Recheck overrides and src/points.json with orthographic views before fitting. Use src/fit.py and src/bridge.py via bash src/py to regenerate weights and neighbors. Only add approved view pairs to a separately identified paid job. The original job receipts and idempotency records are historical. No paid generation is required to replay or test.
