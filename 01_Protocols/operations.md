# Engineering operations

## Work orders

Mission Control supplies a revisioned work order and approval record with attributable provenance. A JSON file carries the work order. Use `python3 lab.py validate work-order FILE` to validate its schema and engine identity. Use the transition command for lifecycle changes. Its local approval checks establish record correspondence. A human with authority authenticates the issuer through the established channel before recording approval.

Lifecycle paths are Draft → Authorized → In progress → Verification pending → Passed → Released → Archived. In progress and Verification pending may be Blocked. Blocked may return to Authorized or In progress. Verification pending may be Rejected and Rejected may return to In progress for correction. Authorized, Blocked, Rejected, and Passed may be Archived when instructed. Approval and verification references travel with the revision. A changed scope needs a new revision and scope approval.

Break each authorized target into stages with dependencies, resource budgets, inputs, outputs and measurable gates. Check the first gate before starting a subsequent stage. Link the exact input revision and test versions. Use deterministic inputs where practical. Preserve raw output for comparison.

## Visual authority and asset production

Mission Control creates ICS, authorizes ImageGen, reviews the result and freezes authority. The package includes `manifest.json`, one SpatialICS YAML, approved master imagery, sources, revision and criteria. Use `python3 lab.py intake PACKAGE_DIR` before copying a package beneath `00_MissionControl/VisualAuthority/` by ID and revision. Record the approval's provenance and compare its subject ID, revision and manifest digest. Intake verifies structure, bytes and approval-reference syntax. Authentication and creative approval remain Mission Control duties. Review imagery and reference adequacy before engineering. Additional orthographic, isolated, material, exploded, cross-sectional and dimensional files travel with distinct roles. Log derived preprocessing in the asset manifest. A conflict with technical or scientific sources requires documentation and review.

Maintain editable sources plus glTF/GLB or other portable exports as applicable, with Y-up right-handed metres as the default glTF convention. Preserve named component IDs, transforms, materials, joints, connection points, animation references, provenance and verification, through `asset.schema.json`. Each asset revision records known limitations. Blender can serve as an optional production tool.

## CapabilityForge

Apply the [Capability Acquisition Doctrine](capability-acquisition.md) at planning time for new capabilities, replacements and dependency changes. Attach the decision to the existing work record. For a repeated use within verified scope, cite the prior receipt and check for drift. Keep the current production path available until a replacement passes the same acceptance tests.

Record requirement, contract, dependency constraints, implementation, independent checks, actual receipts, registration, version, rollback and reusable knowledge. Roll back via the prior qualified Git revision and dependency lock, keeping current failure receipts. Capability scope matters. Engine registration defines intended responsibility. Skill authorship, registration in a supported location, discovery by Codex, invocation in a real session, and independent verification are separate observations.

## Verification and releases

Run the normative checks in `verification.md`. Use receipts with work order ID, revision, ISO timestamp, evidence, checks and status before passage. Checkpoint with disciplined local Git commits. Stage only identified artifacts, label them with a version and SHA-256 manifest, and record release authorization separately. Transfer manually until a native integration has its own approved work order.

## Activation phrases

| Phrase | Procedure |
| --- | --- |
| `@@Spatial;Activate` | Recover via AGENTS.md and the BlackBox checkpoint. |
| `@@SpatialSitRep;Activate` | Report Git, state, receipts, blockers, approvals and next authorized action. |
| `@@CapabilityForge;Activate` | Apply the CapabilityForge lifecycle to the authorized capability. |
| `@@AssetForge;Activate` | Read the order, confirm visual intake and qualification gates. |
| `@@WorldForge;Activate` | Recover the lab state, then use the active work order and [WorldShell runtime contract](../04_Engines/WorldForge/README.md). |
| `@@MotionForge;Activate` | Recover the lab state and use the work order and [physical controller contract](../04_Engines/MotionForge/README.md). |
| `@@RenderForge;Activate` | Run the authorized render plan and preserve evidence. |
| `@@BrowserForge;Activate` | Apply the artifact runtime contract and verify in the reference browser. |
| `@@BlackBox;Activate` | Reconcile journal, checkpoint, work-order revisions and receipts. |
| `@@ComputeBridge;Activate` | Inspect manual transfer and verify the package manifest. |

Phrases are repository instructions.

### Prominent assets

Apply the [Art Direction Council and six acceptance gates](art-authority.md) before modeling and throughout production. The process supplements formal visual authority intake and retains any project-specific constraints.
