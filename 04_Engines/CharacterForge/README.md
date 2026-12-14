# CharacterForge Studio

[Version 0.2.0 and its controls](ADVANCED.md) extend the seated rig, wardrobe and timeline. The notes below document the preserved 0.1.0 baseline. Use Git tag `characterforge-v0.1.0` to reproduce that baseline from source.

## Version 0.1.0

CF-INIT-001 established a private character engineering project for Mishellxy (SF-CHAR-001). Open [Studio](dist/index.html) in Google Chrome. The standalone file embeds its renderer, both character representations and their textures. No server or network is required. Frontier Ground has a separate application and character roster.

## Studio operation

- **Assembly** opens the 185 original mesh leaves under 11 inspection groups. Drag the viewport to orbit, right-drag to pan and scroll to zoom. Front, Side and Back reset the view. Use the group checkboxes, the explode slider and the wireframe switch. Click the actual rendered mesh for its triangle index and isolate it. Assemble all restores visibility and placement.
- **Surface** switches between BARROS Original Ink, clay and slate. The color grades tint Original Ink. A local PNG, JPEG or WebP overlay uses the active representation's UV layout. Use a separate overlay for exports with different UV layouts. Clear the overlay to recover Original Ink. Setup saves include the overlay and camera configuration.
- **Pose** works with Seated rig. It displays the five-bone skeleton, permits bounded head and forearm adjustments, and plays the 3.8-second seated study. Reset returns the editor to the supplied seated pose.
- **Export GLB** writes the currently visible assembly or current seated rig and clip. Restore assembled visibility before exporting the complete assembly. **Save setup** records settings separately. Setup import accepts only the Mishellxy schema.

## Canonical assets

[Originals and version 0.1.0 assets](../../07_AssetLibrary/Mishellxy/) contain the preserved inputs and derivatives. Use `Mishellxy-quad.obj` with its MTL for quad editing in the authored Z-up space. The separate `Original-Ink-4K.jpg` uses compatible UVs and is the preferred high-resolution color master. The MTL points to the original FBX companion (2K), which works in standard OBJ importers. The seated GLB converts to Y-up +Z forward and keeps the reported approximately 0.9775 m posed height. This is an interchange scale without a supplied real-world body measurement.

The assembly GLB retains all mesh names, transforms, UVs and binary buffer data. Its grouping metadata assigns ambiguous fragments by proximity, so the groups are inspection aids. The seated GLB has a unified skinned mesh, five joints, and one animation. Hands, facial joints and a walk cycle remain outside its demonstrated pose range.

## Reproduce locally

From the BARROS-Spatial root with the WorldForge lockfile's packages already installed:

```sh
python3 04_Engines/CharacterForge/tools/inspect_sources.py
python3 04_Engines/CharacterForge/tools/assembly.py
node 04_Engines/CharacterForge/tools/probe.mjs
node 04_Engines/CharacterForge/tools/build.mjs
node 04_Engines/CharacterForge/tools/studio-qa.mjs
```

If originals need to be recovered, pass the four ZIP paths in order to `tools/intake.py`. It validates the complete archive SHA-256 and verifies existing files byte-for-byte before accepting them. Keep the originals read-only. Build and QA use the existing Three.js, esbuild and Chrome automation dependencies in `04_Engines/WorldForge`. The optional `tools/record-motion.mjs` records the actual studio with Chrome and FFmpeg. Run heavy probes serially on ComputeNode-001.

## Runtime and rollback

[Dependency graph](../../07_AssetLibrary/Mishellxy/dependency-graph.json) identifies each source and its derivative. [CharacterForge engineering record](../../08_EngineeringKnowledge/characterforge.md) gives the decision evidence and limitations. The shared asset placer was exercised in an isolated CharacterForge test scene. Future character locomotion can reuse the [MotionForge attachment contract](../../08_EngineeringKnowledge/motionforge-character-contract.md) with a suitable neutral-pose asset and a +Z to −Z adapter. The seated clip is suitable for display and inspection.

For rollback, use the immutable inputs plus the preceding versioned derivative directory or regenerate this revision from its Git source and dependency lock. Compare the resulting local artifact against its recorded SHA-256 before use.
