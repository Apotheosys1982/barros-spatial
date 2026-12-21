# FG-FIDELITY-004 · local technical review

- Six Sculta specimens checked by part, four in-game instances across two models
- Creator seven controls including persistence, import, export, invalid import rejection and resume
- Two simulated standard cycles and one custom cycle
- 10/10 repeated splash, swim, input and audio cleanup checks
- Source archive rebuilt byte-identically using existing node_modules
- Rooftop 60 FPS both samples, p95 16.7 ms, calls 901 to 951
- HTML 3997434 to 4310756 bytes, base RGBA estimate 1576960 to 4460544 bytes

Comparison.png shows baseline on left and current on right. Files before-exterior.png, before-tube.png and before-garden.png are preliminary views, excluded from the benchmark. Matched camera positions use automatic weather, so cloud and scene motion may differ.

- Sampled views only. No exhaustive clipping or UV guarantee. No independent human acceptance.
- Walkthroughs use 50ms fixed animation steps, silent. Tube capture uses real-time MediaRecorder.
- Peak GPU memory not measured. No native CLI or MCP integration claimed.

Rebuild from 04_Engines/WorldForge using npm ci and node tools/build.mjs. Run node tools/creator-qa.mjs, node tools/fidelity-qa.mjs and node tools/fidelity-flume.mjs to repeat checks. Copy evidence first as these scripts replace the corresponding captures.
