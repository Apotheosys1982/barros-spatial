# CF-EXP-002 commissioning SITREP

CharacterForge v0.2.0 is a private local candidate. The tested scope passed in offline Chrome on Apple A18 Pro through ANGLE Metal. Mission Control visual acceptance remains pending.

- **Rig**. Seven bones with six bounded independent controls for the seated specimen. The original 104,579-triangle seat geometry, UVs and recognizable appearance remain available.
- **Timeline**. Built-in preset poses, named custom presets, key insertion/removal, scrubbing and playback. The setup round trip preserved the take, wardrobe and custom presets. The reimported authored GLB take measured approximately 10°, 5° and 0.05° at 0, 1 and 1.99 seconds across its six tracks.
- **Wardrobe**. Three garment colors, two pattern overlays plus solid tint, and a detachable cuff and pendant with a separate finish control. Pattern edits are restricted to existing garment ink in a 1K UV mask. The fragmented assembly and existing user UV overlay and material tools remain available.
- **Empirical deformation**. At the same combined portrait pose, measured p99 strain was approximately 10.7% under blended weights and 74.8% under rigid assignment. No tested triangle normals reversed in the combined blended sample. Individual end stops may still exhibit local stretching. The attempted neutral reconstruction had approximately 170% p99 strain and 2,133 normal-sign changes. No neutral mesh or full-body rig is released.
- **Isolation and release**. v0.1.0 and the Frontier Ground build hashes were checked. Mishellxy lives in CharacterForge. The shared loader ran in the private test scene and reloaded the actual exported GLB with its accessory meshes and authored take.

[Open v0.2.0](../04_Engines/CharacterForge/dist/v0.2.0/index.html) · [Motion capture](../09_Verification/characterforge-advanced/advanced-motion.mp4) · [Private archive](../10_Releases/CharacterForge-v0.2.0.zip)

[Studio instructions](../04_Engines/CharacterForge/ADVANCED.md) · [Experiment notes](../08_EngineeringKnowledge/characterforge-advanced.md) · [Qualification receipt](../09_Verification/receipts/characterforge-advanced-qualification.json)

For resumption, run `python3 lab.py resume` at the workspace Git root. Consult the project index entry for CF-EXP-002 and the version 0.2.0 asset manifest. Future broad-range rigging requires repaired, independently separable neutral geometry and a separate scope.
