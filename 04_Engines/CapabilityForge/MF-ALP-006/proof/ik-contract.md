# MotionForge two-bone inverse kinematics

The reusable entry is two-bone.mjs. The first consumer is the MF-ALP-006 Supernova rig. It solves two rigid segments for a specified target and a preferred bend plane. It needs no renderer and mutates none of the input vectors.

Call `twoBone(base, tip, pole, upperLength, lowerLength)` with Vector3-compatible values in the same coordinate system. The pole is a direction from the base. Supply all lengths in consistent units. The returned vector is the intermediate joint. The endpoints must stay strictly inside the chain's reach interval. The pole must have a component perpendicular to the reach. When a target becomes unreachable, reposition the body or release the grip before solving. Supply a fallback bend direction when near a singularity.

## Application to Supernova

In CapabilityForge/MF-ALP-006/lab/src, kinematics.js supplies the deck frame, joints and hand offsets. The state.js module drives the crouch, reach, hold, release and recovery using continuous simulation time. The athlete.js module in that directory binds the targets and orients the free palm. The board and body share a rotation parent. The pacer.js module animates a second copy with independent transforms for the ghost.

Run node tools/ik.mjs in that lab to check path equivalence with the preceding release. The park, palm, roll and trick-inputs tests exercise placement, orientation, wrist continuity and manual overrides. These checks apply to Supernova D. They do not certify individual finger closure, other rigs, handlebar grasps, climbing, load-bearing contact, physical constraints or operator acceptance. For other games provide local grip points, chain dimensions, pole vectors, wrist calibration and a target-specific test.
