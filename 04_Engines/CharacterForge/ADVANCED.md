# CharacterForge Studio 0.2.0

Open [the v0.2.0 Studio](dist/v0.2.0/index.html) in desktop Chrome. The build is a standalone offline HTML. [Version 0.1.0](dist/index.html) remains available separately.

1. Choose **Advanced seated rig** in Representation. Assembly still exposes the original 185 meshes and 11 manipulation groups.
2. In **Pose**, pick a preset or adjust the torso, neck, head, upper arm, forearm and wrist. To reuse a pose, name it and click **Save pose**. Save Setup includes custom presets.
3. In **Timeline**, choose a time and click **Set key at playhead**. Make another pose and set a second key. Scrub between them or press **Play take**. The timeline uses quaternion interpolation with a 0–12 second time range and at most 61 keys.
4. In **Surface**, choose a garment tint and pattern, enable the wrist cuff or collar pendant, and choose their finish. The original skin, hair, normal map, and source garment colors remain available. The built-in mask and two accessory placements apply to Mishellxy's seated rig. Local UV overlays still work through the existing picker.
5. **Save setup** writes the selected pose, custom presets, keys, surface configuration, accessories and viewport. **Export GLB** writes the visible configuration and the built-in seated clip, plus the authored take when it has at least two keys.

The [demo configuration](../../07_AssetLibrary/Mishellxy/v0.2.0/Mishellxy-demo-setup.json) can be loaded in the app. Its [independent GLB](../../07_AssetLibrary/Mishellxy/v0.2.0/Mishellxy-customized-demo.glb) packages the wardrobe and two clips. The [base seated GLB](../../07_AssetLibrary/Mishellxy/v0.2.0/Mishellxy-advanced-seated.glb) has the unchanged Original Ink appearance.

From BARROS-Spatial after installing the existing WorldForge lockfile dependencies:

```sh
node 04_Engines/CharacterForge/tools/probe.mjs --advanced
node 04_Engines/CharacterForge/tools/build.mjs
node 04_Engines/CharacterForge/tools/studio-qa.mjs --advanced
node 04_Engines/CharacterForge/tools/record-motion.mjs --advanced
```

Build inputs include the preserved v0.1.0 OBJ/MTL and textures plus the original segmented GLB for hair exclusion. The v0.2.0 build uses its own output root. The probe compares rigid assignment, blended weights and a rejected neutral-pose trial. For a new character, supply a new rig definition, surface mask and attachment coordinates. Pose normalization, timeline, material compositing, GLB output and qualification are reusable.

See the [experiment notes](../../08_EngineeringKnowledge/characterforge-advanced.md) for the tested limits and the [BlackBox record](../../12_BlackBox/CF-EXP-002-SITREP.md) for qualification status.
