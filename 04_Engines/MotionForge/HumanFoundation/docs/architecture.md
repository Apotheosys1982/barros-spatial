# Human Foundation and PoseForge

MotionForge owns the common rest pose, 63 named nodes, interpolation, target solving and deformation. PoseForge defines controls and paths. InkForge draws one shared rest surface deformed from those transforms. Character identity is outside the lab.

## Contract

The offline ES module MotionForge.mjs provides poses, byId, library, path, evaluate, sample, limits, rest, lengths, profiles, handAxes, ContactSolver and serialize. Example usage follows.

```js
import {byId, path, sample, serialize, library} from './MotionForge.mjs'
const wheel = byId['Yoga.Wheel']
const sequence = path(wheel.family, wheel)
const frame = sample(sequence, .5)
console.log(frame.contacts.filter(c => c.normal).map(c => c.result))
console.log(serialize(frame, wheel, library(wheel.family)))
```

All 49 records in Postures.json use metres, positive Y up, positive Z forward and positive X anatomical left. Parent-local rotations are XYZW unit quaternions. The independent rest entry includes landmarks, hierarchy and local frames. Body edit limits are signed degree magnitudes along local XYZ in YXZ order. Digit offsets and forearm roll have the semantic axes specified in C03. Hinge edits use the current bend plane. A posture's entry and exit are library neighbors. Actual playback uses the selected path, including intermediate keys. A pose snapshot contains solved transforms. Controls in the library allow reevaluation. Interactive edits are offsets, not a new rig.

## Profiles

One skeleton supports seven choices. The triplets give deformation correction weight, maximum knee bend and maximum elbow bend in degrees. These are adjustable engineering parameters.

|Profile|Weight|Knee|Elbow|Role|
|---|---:|---:|---:|---|
|HumanBase|.44|105|100|Neutral|
|HumanAthletic|.72|145|142|Sports|
|HumanFlexion|1|165|155|Compression|
|HumanExtension|.84|145|130|Long reach|
|HumanGrounded|.93|165|155|Floor|
|HumanContact|1|165|155|Plant or grip|
|HumanAcrobatic|.86|160|155|Aerial|

Profiles blend continuously. Sparse joint edits are additive. Root interpolation and quaternion blending use eased time. Two-link solves preserve lengths as targets move. The clavicle swings toward distant targets within its excursion budget. Surface nets join anatomical fields once in rest space. Diffused weights, a regional linear and dual quaternion blend and local relaxation limit collapse. Compare selects linear or corrected weighting on identical controls. A smooth proximal fade avoids a hard axial seam. No production mesh, alternate body, clothes, texture or face reconstruction is involved.

## ContactSolver

The local palm faces medial X, distal direction is negative Y. The solver constructs an orthogonal basis from a surface-facing normal and projected tangent. The distal vector defines the palm tangent. Individual digit frames and pads follow the [C03 hand contract](C03.md). A 24 mm pad offset relates the target to the wrist centre. Floor controls are defined in world space. The attachment helper selects the hand and edge in board space before global edge roll and lift. The solver transports the hand basis to the forearm to move axial roll out of the wrist. Evaluation returns separate landmark error, pad error in metres, normal and distal dot products, wrist bend, axial twist relative to a zero-roll swing and lock state. Defaults limit support bend to 93° and grip bend to 73°. Pass a custom solver to evaluate or sample through the solver option. An unreachable target or exceeded limit stays unqualified. The skin projects penetrating pad vertices back onto the locked plane. The floor guard also applies during approach. A local board slab supplies separate surfaces for opposing thumb and fingers.

A lock requires less than 0.1 mm pad error, both dot products above .99999 and bend within the configured limit. Validate the actual surface separately. Hand tests include endpoint poses and sampled trajectories. Feet use separate positional targets. Joint limits are engineering bounds. The solver does not include general collision avoidance, loads, toe deformation, finite friction or balance. Manual changes can invalidate locks.

## Future character integration

After operator acceptance select the compatible profile and approved pose, export matching orthographic views, introduce identity during a separate generation order, reconstruct, fit the landmarks, transfer movement and independently check identity and anatomy. This order stops at the reference exports.
