# ALPINE • Switchback Ridge / 06

Open lab/ALPINE.html offline in Chrome. Choose Switchback Ridge for 15 gates through seven alternating bends or Kestrel Pass for the previous 10-gate course. Both drop about 127 vertical metres to Kestrel Station. Both retain four jumps. The new line changes heading by up to 41° from the fall line, with steering and camera anticipation through bends. The ride corridor guides downhill motion. The rider controls the line through the gates. The two trails share the mountain palette, elevation profile, jump locations and finish.

## Race your own best

Select Start race. Finish once and race the same course again. A blue translucent rider with a chevron replays your fastest scored run. The timer includes a two-second penalty per missed gate. The gap shows separation in down-course metres. Style points are separate. Turn off Race my ghost to hide it while still recording best times. Free ride and demo runs never replace a best. Use the same file path and browser profile. Moving the file, private browsing or clearing site data may remove access to a save. Recordings are local and limited to five minutes per run. Each course has its own best across all snow settings. A full or unavailable storage area can prevent saving. Checkpoint restoration and course switching retain the appropriate ghost.

Use A/D or arrows to steer, W to tuck, S to brake and Space to hop. G for Weddle, F for Indy, Q/E for spins, V to look back, R to restart and Escape to pause. Touch controls include drag and on-screen buttons. The prior ALPINE-Grabs.mp4 is preserved unchanged. The new recording uses a steering test driver on two actual browser races with a reload in between. No lap comes preinstalled.

## Engineering notes

The movement runner records changes to live inputs, assist and surface at 120 Hz. A separate simulation consumes them with its own state and rig. It generates no player gate events, collisions, sounds, tracks or particles. A second skinned instance uses the same mesh data with a blue shader. It fades at close overlap or beyond sight distance. The terrain can hide it. The implementation reuses the existing coordinate system, snow and route functions.

The unmodified source models and choreography are inherited from MF-ALP-005. The shared MotionForge two-bone module has a matching regression in lab/tools/ik.mjs. The technical checks cover this rider and its range of motion. No further refinement of the grip or artistic approval is assumed. This pass does not certify sustained frame rate.

## Reproduction

Keep the repository layout for the MotionForge import and prior pose comparison. Use Node 22, npm ci in lab if the shared toolchain is absent, Chrome and ffmpeg. In a scratch copy with local and proof directories run the commands from lab.

```sh
node tools/build.mjs
for t in ik ghost check park jump skin palm roll trick-inputs record ride browser; do node "tools/$t.mjs" || exit 1; done
cd ..
bash src/export.sh
```

The recorded runs are driven via key events and timing can vary. The pure simulation test checks exact replay after serialization. The browser tests separately cover local persistence and observed play. Stage the Desktop copies before generating the receipt. Review the resulting scope separately.
