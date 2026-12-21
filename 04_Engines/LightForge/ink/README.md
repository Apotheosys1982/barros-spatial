# Salt Hall • LF-AI-003 • private technical preview 0.3.0

Open dist/Ultra.html in desktop Chrome. Click the scene for pointer lock and sound, Escape to release. WASD moves, drag looks, R resets, L toggles indirect fill, P saves the canvas. Ink studio adjusts accent bias, edge width, saturation, shade threshold, specular response and wear suppression. Blend is a palette bias. The 55/45 art direction and 80/20 hierarchy are qualitative.

## Production graph

Operator macro → authority/production.yaml → manual art direction. The YAML is a reference brief, not a loader. The palette is a scene-specific interpretation. Additional reference illustrations were unavailable. Image agent → art.json and original art.png → compile.mjs → four alpha decals in decals via world axes. Emblem on deck and end walls, cracked tiles, chipped paint, rust. Mipmapped at load. Tiles, chipped plaster, oxidized metal and wet flooring use mathematical masks. No photographic normal or height reconstruction. Analytic geometry normals and gloss are independent of decal colors.

Parent scene, generator, vertex projection and audio → models.js additions → single interleaved dry mesh with mirror pass → surface with multiple color and normal/log-distance outputs → outline full screen pass. Lamp shades, braces, pipe flanges, valves and lifebuoys are generated from metres and draw in reflections. Material slots 8 enamel, 9 ivory, 10 light. Standard uses 10 shaft and 4 edge samples. Ultra uses 24 and 8. Neither profile needs a network. Ground collision includes valve and ring bounds.

From this directory node compile.mjs produces both profiles using the sibling WorldForge esbuild installation. node verify.mjs tests all tracks using installed Chrome, Playwright Core and ffmpeg. node controls.mjs tests pixels. The original entry experiment is archived in dist/Slice.html and evidence/slice with its shader. Recompiling slice today uses the adjusted full production shading. The slice scoped extra fixtures to the entrance and tested shaders throughout. Final tuning reduced speckled plaster, changed shadow contrast and strengthened shafts.

## BLACKBOX

Matched comparison pair.png and silent walk.mp4 in evidence/acceptance. 245 controlled 50 ms browser frames, no claim of live recording speed. Same x/y/z and orientation throughout all three routes. 1120 × 700 offline Chrome 159 on ANGLE Metal. Ten second stationary windows, Standard 59.90 FPS / 16.70 ms p95, Ultra 60.00 FPS / 16.80 ms p95. Resolution and hardware specific. 19068 triangles including water. See JSON telemetry, controls.json, dist/manifest.json and hashes. Human acceptance pending.

Limits include fine edge shimmer and band transitions at distance, repeated wear and fixed sun projections, approximate bounce, reflected contours less distinct than direct ones. No path tracing, underwater navigation, new openable doors or production Micro profile. No exhaustive angle or UV seam audit. No additional illustrated concept or orthographic sheets. Additive models use procedural dimensions, not recovered orthographic artwork. No automatic background removal, full PBR channel extraction or arbitrary atlas packing. Technical test results do not establish canonical visual equivalence.

Roles: authority agent recovered source locks and wrote briefs, asset agent authored geometry then invoked image generation, coordinator authored shaders and compilation and inspected captures, QA agent ran independent Chrome verification. No Frontier Ground integration.
