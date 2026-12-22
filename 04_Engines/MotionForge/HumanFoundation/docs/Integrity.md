# Whole-body anatomy and control registry

MF-HUMAN-INTEGRITY-001 · private evaluation build 1.2.0

## Reading the anatomy

The [preflight](../proof/integrity/preflight.json) was captured against C03 commit `0718648ec38fecae9db93182a3054b411f97187e`. It records all original identifiers, the neutral reference and responses to isolated inputs. [Current joint registry](../proof/integrity/anatomy.json) pairs those observations with each parent, child list, neutral position, quaternion, world landmark, XYZ edit envelope, digit bounds and paired axis probes. Null axes are driven or unavailable. An active slider can still be blocked by contact or clearance. [Postures](../Postures.json) contains the same complete local frames, controller inputs, supports, links and landmarks at each anchor.

Positions use metres. Positive X points toward the mannequin's left, Y up and Z forward. Neutral rest is General.NeutralStanding. Local rotation is inverse parent times child in XYZW order. The root is absolute. Input offsets use degrees in YXZ composition. Hinge controls use the current plane of flexion. Forearm roll follows the elbow to wrist axis. The palm points medially, fingers down and radial axis forward at rest. Foot length follows local Z. Positive X flexes a toe toward the sole. The limits bound edit offsets, with separate profile caps for solved knees and elbows. They are engineering choices for this model. They do not certify clinical ranges.

## Regional audit

The linked registry gives per-side transforms and limits. The table explains which relationships those values control and where approximation remains.

|Region|Incoming chain and controls in C03|Successor action and remaining limit|
|---|---|---|
|Cranium|Cervical → Head. Same evaluated orientation as neck at every anchor.|Retained head pivot and independent XYZ edit. Head takes 43% of scripted gaze. No facial controls.|
|Cervical|Thorax → Cervical. Single segment also carried gaze.|Independent bend, turn and side tilt, 57% of gaze, UpperCervical surface frame. Check profile in arch and reach.|
|Clavicles|Thorax → Clavicle. Lift and reach assistance.|Elevation and depression through roll, protraction and retraction through yaw. Recompute before arm IK.|
|Scapulae|No distinct blade frame.|Paired Clavicle → Scapula helpers follow reach and elevation. They deform the dorsal surface. No independent sliding scapulothoracic simulation.|
|Shoulders|Clavicle → Shoulder. Arm rotation and end targets.|Three rotation controls with reach-driven clavicle and blade excursion. F tests five reach directions. Inspect armpit folds overhead.|
|Thoracic|Lumbar → Thorax. Fractional trunk bend.|Three trunk angles, shared axial rotation and UpperThorax follow frame. Upper spine couples shoulder origins.|
|Lumbar|Pelvis → Lumbar. Single principal lower trunk segment.|Distributed bend and side tilt, LowerLumbar surface frame and propagated trunk offsets. No vertebra-by-vertebra model.|
|Rib cage|Thorax surface masses.|Thorax → Ribs follow frame blends toward neck and carries anterior chest masses. Breathing deferred.|
|Elbows|Shoulder → Elbow. Existing two-link solver and bend guide.|Hinge edits stop at profile cap and full extension. Wall and forearm guides plus edge-specific elbow planes.|
|Forearms|Elbow → Wrist. Existing axial roll and soft cuff.|Retained roll and distributed cuff twist. Test roll against fingertip travel. No separate radius and ulna geometry.|
|Wrists|Elbow → Wrist → Hand. Two local controls and contact frame.|Deviation and palm flexion controls. Wrist alignment and distal finger direction measured separately for support and grip.|
|Palms|Wrist → Hand. Volumetric palm and pad.|Hand pitch and roll. Added vertical support and forearm stance. Palm loads remain geometric estimates.|
|Fingers|Hand → MCP → PIP → DIP → Tip, four chains per hand.|Preserved curl and base spread, clearance veto, eight shapes per hand. C03 middle-finger spread can hit the veto in neutral.|
|Thumbs|Hand → CMC → MCP → IP → Tip.|Opposition, curl, spread, pinch and cylinder checks retained. No force model.|
|Pelvis|Root orientation and translation, two hip origins.|Three orientation controls, translated support correction and low-transfer reach compensation before solving the legs.|
|Hips|Pelvis → Hip. Pole-guided XYZ swing and free edits.|Re-solve constant lengths under root changes. Wider knee guides at board contact, revised cross-leg placement. Lotus needs visual review.|
|Knees|Hip → Knee. Bend via two-bone solver.|Hinge and flexion-gated axial input. Positive and negative tests include extension stop. No anatomical ligament simulation.|
|Lower legs|Knee → Ankle. Hinge-driven shin orientation.|Mirrored axial bias scales with sine of knee bend. Shin and knee contact samples follow the solved links.|
|Ankles|Knee → Ankle. Three edit axes and orientation targets.|Sole-height test precedes leg IK. New pad guard for conflicting edits. Free overrides can still detach the leg from a target.|
|Feet|Ankle → Toe. Single virtual endpoint, no articulated distal field.|Heel marker, Midfoot → Forefoot with pitch, yaw and roll. Toe remains a collective control. Heel, pad and toe probes screen support.|
|Toes|No individual chains.|Forefoot → Hallux MTP → IP and four MTP → PIP → DIP chains on each side, with tips. Independent curl and limited base spread. Flexion counteracts push-off pitch. Test geometry displacement and sibling isolation.|

## Solver order and assessment

1. Blend an authored anchor pair using smooth time and quaternion interpolation. Profiles interpolate the volume-correction gain and bend limits. Preserve C03 names and parent links. Derived frames are additional children. Pose and hand identity are independent of the InkForge drawing pass.
2. Place the pelvis and spine. In prone transfers the hip needs enough horizontal reach for two fixed-length leg arcs above the floor. Estimate this space from the two lengths and the knee clearance. During Tree and Warrior III, move the root a bounded distance toward the estimated support area, adjust its height to remain reachable and solve again.
3. Resolve the ankle target and pole. Carry the arch, pads and distal joints from the ankle. Estimate foot roll with a sole envelope. Elevate the girdle from arm elevation. Resolve the clavicle before reaching, solve the elbow plane and transport the palm frame onto the forearm. A hand can reach its goal and still fail its normal, distal direction or wrist limit.
4. During an edge approach or release, sweep the free arm clear of the knee. Toe-side and heel-side grips have separate arm guides. A near-horizontal forearm on the floor uses a target calculated from shoulder height, elbow clearance, hand thickness and the two fixed arm lengths. Wall palms use a vertical tangent. Body mass, segment lengths and identifiers remain invariant.
5. Apply bounded inspection offsets. These are deliberately available for diagnostics. An edit may override a solved target. The warning label exposes the miss. New sole penetration or finger interference can veto the edit. Inspect returned blocked entries before accepting a transform.
6. Estimate the mass centroid from weighted segment midpoints. Project close support samples onto the horizontal plane and test their convex hull. Side fractions are normalized inverse squared distances with a regularizer. A cross marks the centroid and circles mark near-surface samples. A negative margin means the projected estimate is outside the sampled polygon. Wall contacts do not support vertical load. In flight, board-relative support only describes the bindings. This calculation does not establish equilibrium, forces, injury risk or coaching accuracy.

## Integration and limits

Use the named exports from MotionForge.mjs. Call evaluate on an anchor or sample on a study with normalized time. A result includes nodes, contacts, support, grasps, blocked edits and the correction gain. Use serialize with the source anchor and library for a version 3 snapshot. The mixed-state inspection export also includes the sampled pair and interpolation weight. Reuse the same result and camera in ink.draw for all three indices. Only the diagnostic style changes.

PoseForge supplies authored anchors and specialized controls in src/poses.js and src/sequences.js. MotionForge solves and blends them in src/motion.js. src/contact.js resolves hand orientation and src/whole.js evaluates multi-site support. src/feet.js defines distal landmarks. src/anatomy.js creates a single field surface with joint-local weights and dual quaternion correction. No production topology is specified. Future character rigs should map rest frames by identifier, preserve the side conventions, then verify motion and contact before dressing the asset. The original Supernova pose-atlas and continuous-rig approaches informed this separation. Neither character is loaded by this lab.

Self-intersection screening uses non-adjacent segment capsules and separate finger tests. It excludes shared joint regions, soft tissue and many distal interactions. A low vertex against a support is measured after compliant contact correction. These checks cannot exclude all triangle intersections, sliding on untracked surfaces or conflicts under arbitrary edits. Active-target drift compares unchanged goals in support space. A moving target, intentional release or manual override falls outside that metric. A static silhouette cannot establish dynamic soundness.
