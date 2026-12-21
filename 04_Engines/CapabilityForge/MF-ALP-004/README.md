# ALPINE • Kestrel Pass
MF-ALP-004 | Local daylight gameplay study

Open lab/ALPINE.html in hardware-accelerated Chrome. Select **10 gates · 4 jumps** and steer through each pair of flags. Carry more than 28.8 km/h toward the blue lines. Supernova loads the legs automatically as the lip approaches. The third jump gives you the double rotation. The run finishes on snow.

| Action | Keyboard |
| --- | --- |
| Steer, tuck, brake | A and D, W, S or arrows |
| Hop | Space |
| Grab, spin | G, Q or E. Combine them on approach or at takeoff. |
| Look back | Hold V |
| Pause, restart | Esc, R |

Trick keys also start a hop on open snow. Ride settings lets you disable automatic tricks while keeping ramp takeoffs. The manual spins are single rotations. The assisted double requires enough airtime on the third ramp. Rotations finish automatically. A landed spin scores 360 per full rotation and an Indy adds 100. Gates score separately. Touch offers drag steering, arrows, jump, grab and both spins.

## Evidence and replay
- proof/Kestrel.mp4 contains a continuous keyboard-driven Chrome run with game audio. A test driver reads the current gate and steers via key events. It looks back after the first landing. lab/proof/Movement.mp4 is the full-size capture. Its 60 Hz export repeats frames as needed to preserve time.
- proof/Air.mp4 shows the first and third jumps at 40% speed, cropped and silent. No synthetic intermediate poses. The source run lasts 3,785 simulation steps at 120 Hz. The third landing follows 1.8 seconds of flight.
- BLACKBOX.json records the observed results, machine, hashes and measurement limits. The performance check is a separate 60-second automated free ride. It measures browser intervals including render submission. Physical input-to-display latency, GPU-only time, actual phone performance and sustained 15-minute performance remain unmeasured.
- archive/Timberline-003.zip preserves the prior milestone. Its digest and those of the four user photos are in proof/provenance.sha256. The standalone HTML embeds the runtime assets. Keep the source references private.

## Reproduction
Use a scratch copy to avoid replacing the evidence. Use Node 22, npm ci from lab if the existing shared toolchain is unavailable, local Chrome, Python 3 and ffmpeg with x264. From lab run the following commands.

```sh
node tools/build.mjs
for test in check jump skin park trick-inputs browser ride record; do node "tools/$test.mjs" || exit 1; done
cd ..
bash src/delivery.sh
python3 src/benchmark.py 60
```

Keep local, lab/proof and proof directories available. Adjust the edit times in delivery.sh for the new recording. Only run src/receipt.py after inspecting the exports and staging matching copies on Desktop. The receipt pins the delivered build and evidence. Preserve earlier ledgers. Use the BARROS root scope command to review changes.

## How the ride works
The prior rig, render path, sound and control loop remain in use. The earlier course lacked terrain-aware acceleration and ramp contact. A shared longitudinal elevation function and curved trail drive snow vertices, takeoff, landing and scenery placement. The camera follows the grade with its own heading. The rig and deck turn around the board centre. On a ramp, the simulation finds the descending crossing of the landing profile and times the grab and release accordingly. Continuous steering influences the landing line. Board marks record pressure, edge and position every 12.5 cm. A 512 m rolling history fits the entire scored run and survives checkpoints. Powder continues ballistically once emitted. Distant peaks use the existing image and nearby trees use instanced textured branches. Kestrel 07 reuses the WHITEOUT exterior toward the end of the trail.
