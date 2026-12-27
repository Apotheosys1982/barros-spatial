## GitHub presentation · standing BARROS instruction

Every new or updated BARROS GitHub repository requires **ShieldCN** from **shieldcn.dev**. Follow [the presentation standard](01_Protocols/github-presentation.md). Run `python3 -B 09_Verification/shieldcn.py "$PROJECT" --ref "$COMMIT"` against the outgoing tree before publishing. Fix any failure first. Keep the approved status and visibility of each production.

For each release, lead with the main user-facing changes and keep the usual technical notes below them. Follow the [release notes standard](01_Protocols/github-presentation.md#release-notes-for-every-barros-update).

# Public recovery

GitHub is the recovery source for published work. Use [the full restore instructions](QUICKSTART.md) from main with a separate empty destination. The checkout contains newer work than the historical asset snapshot. Keep both. Preserve every required source path, asset, dependency version, license notice, and restore procedure when shipping new work. Confirm the published versions can be fetched without credentials and verified against their manifests before considering any local removal. Record gaps explicitly. Never infer cleanup permission from a successful verification.

# Recovery preflight · BS-REPOSITORY-001

1. Read QUICKSTART.md, ARCHITECTURE.md, 13_Archive/README.md and the current work order. Run `./barros doctor`, `./barros catalog` and `python3 -B lab.py resume`. Compare the older checkpoint with the latest work orders, local changes, receipts and BLACKBOX events. Do not reset the worktree.
2. Read the relevant original skill in .agents/skills and the technology inventory before adding tools. Resolve paths against the chosen snapshot. Hydrate the selected profile into an empty workspace. Keep installations local to that workspace and check license terms.
3. Preserve production freezes, rejected attempts and control recordings. Verify source and asset digests, reproduce the selected tests and record failures and untested cases. Record actual operator decisions separately. A private snapshot never authorizes deployment, spending or cleanup.
4. Keep Git pushes explicit and small. Do not stage the whole workspace. Follow SECURITY.md and the deletion gates in CONTRIBUTING.md. A release listing alone cannot justify deleting the last working copy.

The original commissioning rules follow.

---

# TERMINUS Spatial

BARROS Mission Control commissions this repository as the local spatial engineering lab for EducationGenesis and BioSphere Kids. ComputeNode-001 is the execution host. Codex implements. The TERMINUS Dot may supervise and review when authorized access becomes available. Local validation, production tooling, Git, and manual exchange operate without the Dot.

## Recover the session

1. Start at this Git root. Read `12_BlackBox/state.json`, its last verification receipt, and the matching work order in `00_MissionControl/WorkOrders/`. Run `git status --short --branch` and `python3 lab.py resume`.
2. Read `01_Protocols/operations.md`, the work order's scope, and the relevant registry and engine contract. Reconcile checkpoint state with Git, the work order and the latest entries in `12_BlackBox/events.jsonl`. If evidence conflicts, record it and remain within the last verified authorization.
3. Continue at the recorded authorized action. Mission Control supplies the authority for work-order transitions and release. Record artifacts and limitations before updating state. A macro invokes a procedure within existing authority.

The repository root is the writable engineering workspace. Mission Control owns concept development, ICS activation, ImageGen, frozen visual authority, and approval. Use authoritative scientific sources for factual disputes and record discrepancies. Store original authority packages intact. Track separately authorized derivatives by digest and source revision. Derive dimensions from explicit measurements.

Specify ambitious targets, build in controlled work packages, measure, correct, verify, then extract reusable capability. Keep source and semantic components editable. Treat raw neural output as an intermediate. Keep work ordered serially for heavy jobs. Record system pressure and swap before, during, and after load, wall time, and attributable memory peaks. Current hardware evidence is in `09_Verification/receipts/environment.json`. Authorization is required for large downloads, privileged installs, substantive inference, derivations beyond the work order, public exposure, and distribution. Bootstrap authorizes local verification and the initialization tag. Preserve failures and avoid credentials, unrelated directories, and system setting changes.

Independent checks precede passage. Distinguish mathematical evidence, rendering evidence, visual authority correspondence, runtime performance, and human approval. Record limitations and retain rejection history. Locally staged, versioned exports are separate from mission-approved external release. See `11_ComputeBridge/README.md` for manual transfer.

## CapabilityAcquisitionDoctrine

Before building a substantial new capability, follow the [reuse decision](01_Protocols/capability-acquisition.md). Check verified BARROS implementations first, then credible open-source alternatives. Reuse a verified implementation whenever it meets the acceptance criteria more effectively over the expected production run. Record the gap before custom engineering. Prefer isolated, scriptable production tools and portable outputs. Require measured evidence for time or credit savings.

## BARROSArtisticAuthorityFirst • RF-ART-005

For any new or replacement prominent production asset across BARROS Spatial, including RenderForge, LightForge, Frontier Ground, CharacterForge and ImageForge, use [artistic-authority](.agents/skills/artistic-authority/SKILL.md) and the [six-gate production contract](01_Protocols/art-authority.md). Preserve each project's chosen style. Keep existing builds and artistic authority intact. Verify the gate 2 lock before modeling and gate 5 before local environment staging. Stage separately from accepted builds. Operator artistic approval, technical verification and external release are distinct decisions. Never invent reviews or sign-off.

## CompleteAuthorizedExecutionScope • RF-SCOPE-007

For each BARROS work order maintain a persistent inventory of the entire authorized scope. Point 00_MissionControl/latest-scope at its project-relative ledger. Follow the field format in 04_Engines/RenderForge/Zenith/scope.json. Retain prior ledgers. Separate audit, implementation, technical verification and operator decisions per requirement. On a milestone continue all remaining authorized production. Document any actual blocker and the resumable state and continue unrelated work. Before every delivery run ./scope, inspect the current build and review every alert against its evidence. Use ./scope --review with the printed digest to record review. Exit 2 means review required, 1 means still outstanding, 0 means the ledger has no alerts. This checks declarations and files only. Never infer visual approval from this command, coverage metrics, a specimen, or a regression video.

## Surface Ink • RF-SURFACE-008

Use [surface-ink](.agents/skills/surface-ink/SKILL.md) for explicitly authorized Surface Ink work. Recover the edition-specific references, technical status and outstanding operator decisions. Preserve other projects' artistic systems.

## BRS-ARCH-001 · Spatial implementation inheritance

Recover → Resolve → Consume → Extend → Verify → Propagate.

1. Read the [engine registry](https://github.com/Apotheosys1982/barros-spatial/blob/main/03_Registries/spatial-components.json) and executable sources. Compare older qualified paths, receipts, restrictions, output and cost before selecting a release. Preserve the original and dirty work.
2. Before writing code pin the owner, artifact, version, SHA-256, entry point and baseline. Trace the resolved build graph. Documentation, similar shader code, copied names or installing an unused package do not count. Block a missing pin or unexpected fallback.
3. Keep dimensions, content, assets, interaction and artistic profiles with the consumer. Add missing general behavior at the engine owner. Log and review deliberate exceptions before substitution.
4. Exercise two distinct consumers from one recovered package. Record the loaded version, hashes, independent runtime observations and matched control captures. Match geometry, camera, optics, resolution, lighting, renderer, performance profile and browser. Probe a fresh content change without editing the engine. Reject an altered engine, stale evidence, missing runtime path or lower-quality profile. Compare peak cost independently of quality. Inspect the images.
5. Run the owner and consumer regression suites, including recovery. Propagate verified pins only. Check GitHub and any existing public demo independently. Record pending scenes, target hardware and visual review in BLACKBOX. No private assets or unreviewed sources in public packages. See EIL-133.

## BARROS engineering · Cumulative Architectural Inheritance · EIL-134

For BARROS engineering only, recover → resolve → consume → extend → verify → propagate. At initialization, recovery, upgrade and delivery changes, use the [Ledger reviewer contract](https://github.com/Apotheosys1982/barros-intervention-ledger/blob/v1.4.0/docs/INHERITANCE.md) and eil-architectural-inheritance. Identify the owner, pin source and dependency digests, separate content, and prove the loaded implementation affects results in two independent projects with unseen input and preserved controls. Reject unauthorized replacements, ignored outputs, stale receipts and lost features. Document limitations, propagate verified upgrades and retest each consumer before closing a capability claim. Demo success alone cannot authorize closure. Preserve existing access limits and approval requirements.

## Architectural properties · BRS-VIS-002

Start with the existing Solace Arroyo Photo compiler, material conversion, entry point, controls, compression, lighting and delivery process. Resolve the published engine lock and recover the exact historical consumer before changing the shared implementation. Keep property dimensions, furnishing, route, sources, light fields and spatial constraints in their owner profile. Never fork a player to avoid a binding problem. Recover the shared template through the Spatial Agent Kit. Compare results visually across baseline, candidate and an unrelated third scene. Require three documented refinement rounds and independent operator judgment. Build reproducibility, feature execution and photographic acceptance are separate. This review branch grants no permission to deploy.

For BRS-VIS-002 use the versioned Agent Kit production contract linked in BRS-VIS-002.md. Start new properties with the shared world and role inventory. Treat missing assets, substituted rendering, duplicate fixtures, old transport and loss of visual quality as separate failure modes. Require a continuous chain of distinct assembled revisions, scoped material and placement findings and independent photographic review. Keep the reference showcase read only.

### Operator review delivery

When a public web review is authorized, supply direct Netlify links to the working scene and comparisons before requesting visual review. A production hold still permits a separately authorized non-production preview. Use the existing site, limit the upload to shareable artifacts, verify the deployed hashes, open anonymously in fresh desktop and touch contexts, exercise movement and the gallery link, and record the deployment ID. Local paths are supplemental. Keep private materials out and withhold production until approval.
