# EI-ACQ-001 · Interoperability review

Reviewed 2026-12-17 on macOS arm64 with 8 GiB unified memory (uname -m and sysctl -n hw.memsize). These are source and prerequisite checks only. No engine, bridge, browser or export template was installed, no listener opened and no runtime performance measured. Existing work-order state was left intact. Links are upstream references, not locked dependencies.

## Blender MCP — hold live integration

The [community bridge](https://github.com/ahujasid/mcp-for-blender) requires Blender 3+, an add-on and a Python 3.10+ server, typically launched through uv. Its [2.6.7 manifest](https://github.com/ahujasid/mcp-for-blender/blob/main/pyproject.toml) declares GPL-3.0-or-later and includes separate MIT notices. Review both before redistribution. The bridge adds interactive scene control to mesh authoring and export. It allows arbitrary Python by default. Treat even filtered execution as privileged. Avoid attaching to working scenes or connecting third-party generation services.

The lab inventory reports no Blender. PATH, standard Applications locations, Spotlight and Documents searches found no executable or app. A live bridge test would also require a listener outside this review. A future offline baseline should run a factory-default background scene with a procedural cube, export GLB and compare reimported bounds and object count. That would establish Blender compatibility alone. Measure peak memory before testing heavier geometry.

## EngineWire — defer to a larger host

[EngineWire](https://www.enginewire.dev/) is an MIT Unreal Editor plugin and MCP server. It requires a running compatible UE5 editor and an HTTP-capable client or Node.js intermediary. Unreal has separate licensing. [Epic's Mac requirements](https://dev.epicgames.com/documentation/en-us/unreal-engine/macos-development-requirements-for-unreal-engine) list 16 GB minimum and 32 GB recommended. This host falls below minimum. Editor mutation and scene capture overlap WorldForge authoring and review, with extra project conversion and access risks. Revisit only for a specific Unreal deliverable on suitable hardware.

## Godot and Jolt — one candidate pilot

[Godot](https://godotengine.org/license/) is MIT with attribution and third-party notices. The [native editor](https://docs.godotengine.org/en/stable/about/system_requirements.html) lists 4 GB minimum and 8 GB recommended for simple projects. Use GDScript to avoid a .NET dependency. Export templates are a separate download. A standalone engine duplicates WorldForge rendering and MotionForge input and collision. Keep a disposable comparison scene separate from production assets.

[Jolt](https://github.com/jrouwe/JoltPhysics) is an MIT C++17 physics library. Use [Godot's integrated backend](https://docs.godotengine.org/en/stable/tutorials/physics/using_jolt_physics.html) before considering a separate native build or browser binding. Physics cost depends on active contacts and geometry. Compare identical fixed-step floor, slope and wall fixtures against MotionForge, recording penetration, stopping distance, frame time and peak memory. Check raycast face indices and kinematic contact reporting explicitly because defaults differ. No standalone Jolt performance claim follows from editor requirements.

## Remotion — defer pending a composition use case

[Remotion licensing](https://www.remotion.dev/license) allows free use for individuals and companies up to three people. Verify organizational eligibility before adoption. Budget a company license if ineligible. React compositions and Node rendering overlap the existing HyperFrames video path. [Browser selection](https://www.remotion.dev/docs/options/browser-executable) defaults to a Chrome Headless Shell download, which matters for offline operation. Browser workers and encoding compete for unified memory. If React component reuse justifies a trial, pin dependencies and browser first, then render a local five-second 720p fixture at 24 fps with one worker. Compare 120 decoded frames, timing, peak memory and swap against the same HyperFrames fixture.
