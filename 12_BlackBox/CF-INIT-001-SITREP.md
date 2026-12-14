# CF-INIT-001 commissioning SITREP

CharacterForge 0.1.0 passed local technical qualification on ComputeNode-001. The scoped implementation is a character engineering workstation with a bounded seated rig. Mission Control visual acceptance remains pending.

| Deliverable | Result |
| --- | --- |
| Immutable sources | All five originals preserved and individually verified against the four-part transport |
| Comparative forensic report | Native FBX, wrapped archive, GLB and USDZ evidence, transform comparison and rendered specimens |
| Canonical editable character | 52,094 native quads, 391 triangles, one UV layer and separate 4K base color |
| Assembly | 185 source meshes grouped under 11 inspectable regions |
| Browser rig | 104,579 triangles, five joints and one seated motion clip |
| Studio | Offline Chrome on Apple A18 Pro via ANGLE Metal. Assembly, material, overlay, pose, export and setup round-trip checks passed |
| Runtime | Shared loader and placement validated in a separate CharacterForge sandbox |
| Frontier Ground | Game build SHA-256 remains `3f1f63740f19ec866b524e0649badd6f06225de94f738323ff7e02c7e57d0f57`. Mishellxy is excluded |
| Visual evidence | Studio captures, posed render and 8.58-second recorded playback |

An early ephemeral validation used the already-built Frontier Ground runtime. It made no changes to the game or asset roster. The final receipt and packaged rendering fixture use the standalone CharacterForge scene as directed. The Studio ran with no HTTP requests and no browser exceptions in its final suite. Broader browser and sustained performance qualification were outside the measured scope. The source inspection's measured peak RSS was approximately 129 MB before the later topology additions. The initial four-format browser comparison recorded approximately 675 MB maximum RSS for its timed command. Those process readings are not GPU memory and do not characterize aggregate Chrome memory.

The native audit exposed nonmanifold edges and disconnected islands. The supplied character's seated pose and contact points limit reliable deformation. Smooth weighting substantially reduced the extreme strain from rigid region assignment. Full-body animation, gait and neutral-pose reconstruction remain unqualified. The current animation library contains a single bounded seated study.

- [Studio and rebuild instructions](../04_Engines/CharacterForge/README.md)
- [Editable sources and dependency graph](../07_AssetLibrary/Mishellxy/)
- [Forensic observations and deformation evidence](../08_EngineeringKnowledge/characterforge.md)
- [Final verification receipt](../09_Verification/receipts/characterforge-qualification.json)
- [Private CharacterForge 0.1.0 ZIP](../10_Releases/CharacterForge-v0.1.0.zip)

Resume from the repository root with `python3 lab.py resume`. Use the project registry, work order, source manifest and derivative manifest to recover the exact scope. Future production rigging requires a separate approved scope for neutral-pose reconstruction and broader deformation.
