# TERMINUS Spatial · Bootstrap SITREP

**TS-BOOT-001 · 1.0.0 · ComputeNode-001 · December 6, 2026, Pacific**

## Operational status

**Bootstrap passed.** The local engineering lab can validate and recover work, accept a structurally valid reference package, inspect triangular OBJ geometry, run a hardware-backed browser rendering probe, and create a reproducible internal source archive. Neural asset production and the full Three.js pipeline await qualification. Mission Control retains creative and release authority. Work order TS-BOOT-001 is Passed and TS-AF-001 is Draft.

Workspace is `/Users/johnbarros/Documents/Codex/2026-12-06/exactly-we-don-t-need-to/BARROS-Spatial`. The `main` repository keeps a local initialization tag `v1.0.0`. Run `git rev-parse v1.0.0^{commit}` for the immutable source commit and `git status --short --branch` for working-tree state. The [release directory](../10_Releases/) holds the locally staged source ZIP, its SHA-256 sidecar, and the post-tag verification receipt. There is no configured remote.

## Environmental audit

| Item | Observed on the Mac |
| --- | --- |
| Operating system | macOS 26.5.2, build 25F84, Mac17,5, arm64. |
| CPU and GPU | Apple A18 Pro, 6 CPU cores (2 performance, 4 efficiency), 5 integrated GPU cores, Metal 4 reported by macOS. MLX 0.31.2 evaluated GPU arithmetic and returned the expected integers `[4, 6]`. |
| Memory and storage | 8 GiB unified memory, 16 GiB free in the workspace filesystem at audit, 93% volume capacity. Initial pressure tool reported 63% system-wide memory free and 1,121.62 MiB swap used of 2,048 MiB provisioned. Persisted audit reported 61%, 1,113.62 MiB swap used and 73,353 compressor pages at 16 KiB per page. Follow-up kernel pressure level was 1. |
| Developer tools | Python 3.9.6, 3.13.13 and 3.14.6 within inspected tool locations; Node 22.22.3, npm 10.9.8, Apple Git 2.50.1, Homebrew 6.0.9, uv 0.11.12, Ruby 2.6.10 with Psych 3.1.0, Swift command-line tools, FFmpeg and Codex CLI 0.144.4. |
| Environments and modeling | No active venv or Conda prefix and no project venv found. PyTorch, NumPy, Trimesh and Manifold were absent from inspected interpreters. Blender and MeshLab were absent from examined standard locations. No CMake or standalone geometry conversion program was found on PATH. |
| Browsers and automation | Chrome 158.0.8127.108 and Safari 26.5.2. Chrome CLI headless DOM capture was executed with a temporary profile. SafariDriver is present, Safari automation and WebGL remain untested. No Playwright or ChromeDriver was found on PATH or in the audited primary Python. |
| Execution access | Local reads, writes within lab scope, subprocesses, Git, Chrome and read-only public HTTPS metadata all worked. Existing ChatGPT-authenticated Codex was used for the transcript-free rehearsal. |

See the [full audit](../09_Verification/receipts/environment.json), [pressure follow-up](../09_Verification/receipts/memory-pressure-followup.json), and [render resource samples](../09_Verification/receipts/webgl.json). macOS's reported system-wide memory-free percentage and raw free-page count are distinct definitions. Chrome's `time -l` RSS figures do not represent aggregate Chrome helper or attributable GPU memory.

## Execution and verification

- **Rendering passed twice.** Both WebGL2 and WebGL1 reported `ANGLE Metal Renderer: Apple A18 Pro` with software rasterizer disabled. Both compiled and linked shaders, drew 12 indexed triangles, passed depth-on versus depth-off pixel checks, and matched the 256×256 framebuffer histogram with 11,838 geometry pixels. PNGs were byte-identical across the two runs. Durations were 3.040 s and 1.745 s, with reported maximum RSS 190.30 MiB and 192.70 MiB. Swap was unchanged at sampled endpoints in both runs. Retained evidence includes [first run](../09_Verification/receipts/webgl.json), [repeat](../09_Verification/receipts/webgl-repeat.json) and [rendered framebuffer](../09_Verification/receipts/webgl.png).
- **Geometry inspection passed.** A standard-library OBJ verifier measured the analytic 1×2×3 m fixture at 6 m³ with one edge-connected component and 12 triangles. A missing face produced three boundary edges, and an invalid vertex index was rejected. This establishes geometry inspection of triangulated OBJ within declared scope. See [geometry contract](../08_EngineeringKnowledge/mesh-inspection.md) and [computed mesh receipt](../09_Verification/receipts/obj-cuboid.json).
- **Contracts and lifecycle passed.** Ten acceptance check groups covered eight Draft 2020-12 schemas, positive and negative SpatialICS package checks, lifecycle approvals and receipts, BlackBox journal ordering, ZIP integrity, registry consistency, render evidence and fresh Codex recovery. The valid intake used a synthetic fixture. The acceptance tests used disposable files for rejected inputs and state transitions. See [acceptance receipt](../09_Verification/receipts/bootstrap-verification.json) and [harness](../09_Verification/acceptance.py).
- **Native skill and fresh recovery passed.** `barros-spatial` was authored in .agents/skills, discovered as an enabled repository skill by the installed app server's `skills/list` over stdio, and explicitly invoked by an ephemeral read-only Codex CLI session started without the originating transcript. It read the skill, ran `lab.py resume`, then returned a matching checkpoint marker, work-order state, verified receipt and authorized action. See the [native skill record](../03_Registries/skills.json) and [initial invocation](../09_Verification/receipts/codex-recovery.json) and [final checkpoint invocation](../09_Verification/receipts/codex-recovery-final.json). [Official discovery guidance](https://learn.chatgpt.com/docs/build-skills) · [Repository instruction guidance](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

## Infrastructure and project artifacts

| Location | Contents |
| --- | --- |
| [Canonical operating instructions](../AGENTS.md) | Mission, authority hierarchy, permissions, work-order recovery and release boundary. |
| [Mission Control records](../00_MissionControl/) | Commission scope record, proposed work order, approval and Visual Authority intake location. |
| [Operational protocols](../01_Protocols/operations.md) | SpatialICS intake, approvals, CapabilityForge lifecycle, macro routing, and staged verification. [Schemas](../01_Protocols/schemas/) · [Verification doctrine](../01_Protocols/verification.md). |
| [Native skill](../.agents/skills/barros-spatial/SKILL.md) | Repository-local recovery, reporting and routing procedure. |
| [Registries](../03_Registries/) | Engines, capability contracts with evidence, native skills, EXP-001 through EXP-007, and separate AssetForge AF-EXP-001. |
| [Executable laboratory tools](../lab.py) | Contract validation, restricted YAML intake with SHA-256 and master image type check, work-order transitions, event append, checkpoint recovery and versioned source distribution. |
| [Engines](../04_Engines/) | RenderForge and GeometryForge implementations, AssetForge research. Additional engines are defined in the registry. |
| [Research registry](../06_ReferenceLibrary/candidates.md) | Neural and geometry candidates, runtime options, licensing evidence, upstream metadata and disposition. |
| [Experiments](../05_Experiments/AF-EXP-001.md) | Controlled experimental sequence and proposed budget. |
| [Asset and knowledge records](../07_AssetLibrary/) | Production asset conventions. [Reusable engineering notes](../08_EngineeringKnowledge/). |
| [Execution and tests](../09_Verification/) | Audit program, acceptance suite, Codex recovery rehearsal, fixture and raw receipts. |
| [ComputeBridge](../11_ComputeBridge/README.md) | Manual transfer protocol, package checks, versioning and future native integration boundary. |
| [BlackBox checkpoint](state.json) | Machine-readable state, dependency versions, blocked items, exact last verification and next action. [Chronological execution journal](events.jsonl). |
| [Versioned release](../10_Releases/) | Local distribution files. The ZIP's SHA256SUMS file indexes every tracked source artifact. |

## TripoSR assessment and open gates

The [TripoSR pathway](../04_Engines/AssetForge/TripoSR.md) recommends evaluating an isolated arm64 Python 3.12 environment, CPU TSR and CPU isosurface extraction before testing MPS. PyPI metadata exposed a compatible wheel platform for several packages, while the pinned xatlas version lacks a matching cp312 arm64 wheel. The upstream MPS change is unmerged. The MIT weight checkpoint is 1,677,246,742 bytes, listed by the official publisher with a revision and file hash. The 4–6 GiB storage allowance is a planning estimate. Local inference throughput, peak memory and mesh fidelity are unmeasured. [Code](https://github.com/VAST-AI-Research/TripoSR) · [Weights](https://huggingface.co/stabilityai/TripoSR) · [MPS PR](https://github.com/VAST-AI-Research/TripoSR/pull/155).

No approved SpatialICS package or FrontierLab plan was supplied for production. EXP-005 retains the stomach, duodenum and pancreas as the recorded prospective subassembly. MaterialForge, RigForge, SimulationForge and VectorForge are defined. Production Three.js, GLB import/export, interaction, offline application delivery, cross-browser graphics, neural assets, rendering fidelity and independent Mission Control creative approval remain unverified. Exact FrontierLab plan contents remain pending source files.

## Failed operations and corrections

The initial shell inventory hit a zsh unmatched glob after the basic tool probe. The audit reran with exact paths, controlled Python discovery, and separate version probes. The first staged worktree was initially Git-free as expected before initialization. A public browser lookup for VecShape metadata returned an unavailable page; the official model-hub metadata API returned HTTP 200 and the model-card license. Chrome emitted headless display-link diagnostics in both passes and mailbox warnings on the first. The rerun in a fresh temporary profile produced no mailbox errors and yielded identical bytes. This qualifies offscreen rendering and leaves on-screen presentation untested. One post-pass recovery rehearsal selected the draft asset order while the harness still assumed the bootstrap order would be the first active entry. Its output and evidence were retained. The checkpoint now records the last completed order separately from active work. A second retry returned a path where the rehearsal expected an ID, so the prompt was changed to name the exact JSON field. The final repetition matched the state and verified the skill read and checkpoint command. Rejected fixture inputs are recorded separately from bootstrap failures.

## Next work order and approvals

[TS-AF-001](../00_MissionControl/WorkOrders/TS-AF-001.json) proposes one approved reference object through raw TripoSR, independent mesh inspection, geometry and material refinement, Three.js integration, comparative rendering, and resource/fidelity verification. First receive the frozen visual package and scope, then validate structure and checksums. Require separate Mission Control authorization before installing new dependencies, downloading the model, executing substantive inference, creating production derivatives where gated, undertaking anatomical construction, or distributing artifacts externally. Local source staging and private provenance review stay within the bootstrap boundary.

## Canonical resumption

Open the lab root in a new Codex session and enter `@@Spatial;Activate`, or explicitly invoke `$barros-spatial`. Read [AGENTS.md](../AGENTS.md) and run `python3 lab.py resume` plus `git status --short --branch`. Open the work order and recorded receipt, then continue from the checkpoint's next authorized action. Use `@@SpatialSitRep;Activate` for a current report.
