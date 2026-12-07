# BARROS Spatial · TERMINUS Spatial

Local AI-assisted spatial engineering infrastructure on ComputeNode-001. Mission Control owns visual authority and approvals. Codex implements. BlackBox, contract validation, browser/mesh qualification and local transfers operate on the Mac without native ComputeBridge.

## WorldShell · Frontier Ground

[Open the offline Chrome artifact](04_Engines/WorldForge/dist/index.html) with [MotionForge four-camera locomotion](04_Engines/MotionForge/README.md). See the [WorldForge operating guide](04_Engines/WorldForge/README.md) and [commissioning SITREP](12_BlackBox/TS-WF-001-SITREP.md) for the original receiving environment and [the MotionForge SITREP](12_BlackBox/TS-MF-001-SITREP.md) for the current candidate.

## Start here

Open a fresh Codex session at this repository root and enter `@@Spatial;Activate` or explicitly invoke `$barros-spatial`. The [canonical operator guide](AGENTS.md) and [checkpoint](12_BlackBox/state.json) govern resumption. For a machine-readable report, run `python3 lab.py resume`. The [bootstrap SITREP](12_BlackBox/TS-BOOT-001-SITREP.md) covers commissioning evidence and open gates.

| Task | Command |
| --- | --- |
| Recheck core contracts | `python3 09_Verification/acceptance.py /tmp/barros-bootstrap-check.json` |
| Check a reference package | `python3 lab.py intake PACKAGE --approval APPROVAL.json` |
| Check a work order | `python3 lab.py validate work-order ORDER.json` |
| Reproduce local Chrome render | `python3 04_Engines/RenderForge/qualify.py /tmp/barros-webgl-check.json` |
| Inspect a triangular OBJ | `python3 04_Engines/GeometryForge/inspect_obj.py MESH.obj --units m` |
| Check an internal transfer | `python3 lab.py verify-zip ZIPFILE` |

Production-side dependencies observed during bootstrap are Python 3.14.6 with jsonschema 4.26.0, macOS Ruby/Psych for restricted YAML, Git for source packaging, and Chrome for rendering. Other supported versions require qualification. The offline laboratory tools use installed software. The Codex model turn uses the existing ChatGPT-authenticated CLI and requires that service connection.

The registry preserves defined engine responsibilities without empty executable wrappers. Scope and status for each capability are in [the engine registry](03_Registries/engines.json) and [the capability registry](03_Registries/capabilities.json). MaterialForge, RigForge, SimulationForge and VectorForge will get code and directories tracked when authorized work establishes a capability. The local mirror initially reserves their directory names. The next proposed assignment is [TS-AF-001](00_MissionControl/WorkOrders/TS-AF-001.json).
