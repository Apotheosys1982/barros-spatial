---
name: barros-spatial
description: Recover BARROS TERMINUS Spatial state, report commissioning status, or route a Mission Control engineering assignment to its SpatialICS intake, engine, and verification procedure. Use for BARROS Spatial activations, BlackBox recovery, and work orders in this repository.
---

1. Run `python3 lab.py resume` from the BARROS-Spatial root. Check Git status and read the referenced work order and receipt. The output field `next_authorized_action` is the checkpoint handoff. For status-only requests, report it without changing work-order state.
2. For an activation phrase or authorized assignment, open the matching procedure in `01_Protocols/operations.md` and the engine entry in `03_Registries/engines.json`. Use `python3 lab.py --help` for available validators, lifecycle and release commands.
3. Confirm Mission Control approval and input hashes before a gated action. Keep participant-facing rendering and fidelity claims tied to receipts. Save new execution evidence in `09_Verification/receipts/`, append the outcome in BlackBox, and refresh the checkpoint.

For hero asset changes, first read 01_Protocols/art-authority.md and use the repository artistic-authority skill before dispatching modeling work or staging a replacement.

## Architectural properties · BRS-VIS-002

Start with the existing Solace Arroyo Photo compiler, material conversion, entry point, controls, compression, lighting and delivery process. Resolve the published engine lock and recover the exact historical consumer before changing the shared implementation. Keep property dimensions, furnishing, route, sources, light fields and spatial constraints in their owner profile. Never fork a player to avoid a binding problem. Recover the shared template through the Spatial Agent Kit. Compare results visually across baseline, candidate and an unrelated third scene. Require three documented refinement rounds and independent operator judgment. Build reproducibility, feature execution and photographic acceptance are separate. This review branch grants no permission to deploy.
