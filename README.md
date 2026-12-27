<p align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/badges/compact.svg">
    <img src="docs/badges/header.svg" width="100%" alt="BARROS Spatial — Real-time rendering, character animation and world design">
  </picture>
</p>

<p align="center">
  <a href="QUICKSTART.md"><img src="docs/badges/quickstart.svg" alt="Read the quickstart"></a> &nbsp;
  <a href="ARCHITECTURE.md"><img src="docs/badges/architecture.svg" alt="Explore the architecture"></a> &nbsp;
  <a href="13_Archive/README.md"><img src="docs/badges/vault.svg" alt="Open the asset vault guide"></a>
</p>

<p align="center"><a href="13_Archive/productions.json">Productions</a> &nbsp; · &nbsp; <a href="AGENTS.md">Agent guide</a> &nbsp; · &nbsp; <a href="https://github.com/Apotheosys1982/barros-spatial/releases">Releases</a></p>

## What’s new in BARROS Spatial v1.0.3 · Residence 001

[Walk through Residence 001](https://barros-residence-001.netlify.app/). The public address opens directly. Progress appears during transfer, and an interrupted part can retry without starting over. Open the controls guide, select Adaptive walk and hold the up arrow to cross the terrace.

The hosted edition now uses the [Arroyo packaging pipeline](https://github.com/Apotheosys1982/solace-arroyo/tree/50833b27b8d5d6a14bac548033ccf13a0e69553f/hosting) with seven compressed parts totaling 9.23 MB. The full offline original remains separate. Touch and narrow screens use balanced texture resolution, a 2048 shadow map and a capped render scale. Both profiles load RenderForge 2.1.0-rc.5 and the same daylight and twilight fields.

[Verification receipt](https://github.com/Apotheosys1982/barros-spatial/blob/vis-001-v1.0.3/VIS-001-MOBILE.json) · Mobile WebKit emulation and desktop Chrome both crossed the terrace. Throttled Chrome recovered from an interrupted transfer. The original phone stall remains unconfirmed on physical hardware. The dark ridge visible at twilight and photographic quality remain open for visual review.

## Adaptive walk · Evaluation checkpoint

[Inspect the rendering study](VIS-001.md) and [verification receipt](VIS-001.json). New optical controls, hybrid plant rendering and a wall clearance check are available for evaluation. Historical qualified pins remain unchanged.

## Latest update · Public recovery

Clone this repository and recover the archived assets without signing in. [Full restore instructions](QUICKSTART.md) cover all 228 packages and individual projects. Run `./barros hydrate --all --plan` to see the space and download requirements before fetching anything. Use the current checkout for newer source including ALPINE 1.5.6.

## Inside the worlds

Follow each scene into the code that powers it.

<table>
<tr>
<td width="50%"><a href="04_Engines/CapabilityForge/Continuous-Air-154/README.md"><img src="docs/gallery/alpine.jpg" width="100%" alt="Supernova rotating above a snowy alpine ridge"><br><strong>ALPINE</strong></a><br><sub>Board contact, aerial rotation and replay</sub></td>
<td width="50%"><a href="04_Engines/RenderForge/Ascendant/README.md"><img src="docs/gallery/aether.jpg" width="100%" alt="Firelight in Aether Observatory’s circular lounge"><br><strong>Aether Observatory</strong></a><br><sub>Interior lighting and material studies</sub></td>
</tr>
<tr>
<td width="50%"><a href="04_Engines/RenderForge/Photo/README.md"><img src="docs/gallery/arroyo.jpg" width="100%" alt="Sunlit terrace and glass doors at Arroyo"><br><strong>Solace · Arroyo</strong></a><br><sub>Architectural visualization and glazing</sub></td>
<td width="50%"><a href="04_Engines/WorldForge/README.md"><img src="docs/gallery/frontier.jpg" width="100%" alt="Frontier Ground’s curving blue flume from above"><br><strong>Frontier Ground</strong></a><br><sub>Traversal, swimming and camera control</sub></td>
</tr>
</table>

## Engineering guide

This public collection includes source, tests, skills and dependency locks. Use the [recovery guide](13_Archive/README.md) to retrieve specific models, recordings or frozen builds. Check the [verification receipt](13_Archive/BLACKBOX.json) before relying on a clean rebuild.

| Start with | Implementation | Evidence |
| --- | --- | --- |
| ALPINE 1.5.4 | [Continuous air](04_Engines/CapabilityForge/Continuous-Air-154/README.md) | [Motion receipt](09_Verification/receipts/ALPINE-AIR-154.json) |
| MotionForge | [Movement](04_Engines/MotionForge/README.md) · [FinishForge](04_Engines/MotionForge/FinishForge/README.md) | [Animation inventory](04_Engines/MotionForge/Inventory-001/README.md) |
| Rendering | [Zenith](04_Engines/RenderForge/Zenith/README.md) · [LightForge](04_Engines/LightForge/README.md) | [Research](13_Archive/research.json) |
| Spatial production | [Production catalog](13_Archive/productions.json) · [Skills](.agents/skills) | [Capabilities](13_Archive/capabilities.json) · [Continuity](13_Archive/continuity.json) |

<details>
<summary><strong>Original lab instructions and verification commands</strong></summary>

References to large artifacts require hydration.

### TERMINUS Spatial

Local AI-assisted spatial engineering infrastructure on ComputeNode-001. Mission Control owns visual authority and approvals. Codex implements. BlackBox, contract validation, browser/mesh qualification and local transfers operate on the Mac without native ComputeBridge.

#### WorldShell · Frontier Ground

[Open the offline Chrome artifact](04_Engines/WorldForge/dist/index.html) with [MotionForge four-camera locomotion](04_Engines/MotionForge/README.md). See the [WorldForge operating guide](04_Engines/WorldForge/README.md) and [commissioning SITREP](12_BlackBox/TS-WF-001-SITREP.md) for the original receiving environment and [the MotionForge SITREP](12_BlackBox/TS-MF-001-SITREP.md) for the current candidate.

#### Start here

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

</details>

---

<sub>John Barros · BARROS Spatial &nbsp; / &nbsp; <a href="docs/badges/sources.txt">ShieldCN artwork</a> · <a href="docs/gallery/README.md">Capture credits</a> · <a href="01_Protocols/github-presentation.md">Repository standard</a></sub>

## Engine ownership

[Spatial inheritance and release limits](ARCH-001.md) · [Qualification receipt](ARCH-001.json)
