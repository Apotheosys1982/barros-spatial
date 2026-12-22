# Human Foundation integration

MotionForge/HumanFoundation/src/ink.js imports InkForge vertex and post GLSL. It supplies a neutral material fragment, geometry and label targets, and a monochrome line palette. The three display modes are Silhouette, Structural and Skeletal. Skeletal overlays joints projected through the same orthographic camera. The renderer consumes evaluated nodes and never advances the timeline. Check [matched passes](../MotionForge/HumanFoundation/proof/Passes.png) and [contact studies](../MotionForge/HumanFoundation/proof/Contacts1.png) before changing the shader interface. The original InkForge production is unchanged.

C03 isolates either hand after full-body normal updates. Keep all ten digit chains available in every pass and restore the full triangle index after drawing a hand.

MF-HUMAN-INTEGRITY-001 keeps exactly three passes. Check the same camera and projected landmarks in HumanFoundation/proof/integrity/diagnostics.json under MotionForge. Contact circles and centroid are optional inspection overlays. C03 comparison uses the predecessor source in a separate viewport.
