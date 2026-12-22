# Shoulder review · Human Foundation 1.2.1

John requested more transparent skeletal footage and flagged the web between the raised arm and the side of the chest. View [both passes together](../proof/axilla/Shoulders.mp4), [the matched surfaces](../proof/axilla/Comparison.png), [all 49 skeletal poses](../proof/axilla/Atlas.png) or [the full movement study](../proof/axilla/Skeletal.mp4).

## Findings and correction

The earlier field joined the inner upper arm to the lateral chest too far down the torso. Lifting the arm stretched that shared region into a triangular sheet. The new rest surface reserves space below the fold before mesh extraction and separates arm and chest influences on opposing walls. The shoulder cap follows a bounded fraction of the upper arm rotation relative to the collar, with local smoothing. Full correction left a raised shelf. A more rigid projection produced uneven bumps. Neither trial was retained. The selected surface has one connected component. The posture data, core skeleton and joint transforms are unchanged.

Skeletal opens by default with darker shafts, faint volume and smaller toe markers. Neutral reset keeps the selected diagnostic. All three existing passes remain available. The new clips use the offline lab directly.

## Checks and limits

The comparison uses commit e3258643b8f1d21f75c52e872a17c343590c16c8 and four matched elevations. Projected joint coordinates matched at 45°, 90°, 128° and 174°. At 90°, a vertical silhouette slice 210 mm to each side of center extended 168 and 169 mm below the shoulder joints before the change and 53 and 54 mm afterward. This measures the rendered outline at one cross section. It cannot establish anatomical accuracy.

Both panels use the same camera and frame in all 240 frames of the lift. In the full study the posterior shoulder shot is intentionally cropped. The first forearm shot exceeded the frame. Wider views corrected this. All full-body sequences keep projected joints inside and have no dark pixels below 140 on the two-pixel outer border of the decoded picture above the caption. The snowboard section has the tightest joint margin at about 12 pixels. A proposed 15-pixel padding check was replaced with the joint containment and decoded border tests to measure actual clipping.

The 49 anchors and 5,711 sampled states were exercised again. The 113 landmarks per pose include helpers and tips. Offline desktop and touch emulation passed. A crease remains at extreme overhead angles, particularly in the forward reach. Review [all twelve angles](../proof/axilla/After.png). The shoulder surface is a diagnostic approximation. Existing balance, contact and intersection limitations in [the earlier report](Integrity-AAR.md) remain open. The prior performance result, movement film and recovery receipt in proof/integrity refer to 1.2.0. No new benchmark, physical phone test, clinical validation or operator decision occurred.

Run python3 -B tools/verify.py, tools/schema.py, tools/integrity-gate.py and tools/axilla-gate.py separately with Python 3 on restored evidence. For a rebuild follow [the recovery procedure](Integrity-recovery.md) in a separate working copy. Retain Git history through e325864 for the paired comparison. No public release or production promotion.
