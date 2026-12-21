---
name: barros-spatial
description: Recover BARROS TERMINUS Spatial state, report commissioning status, or route a Mission Control engineering assignment to its SpatialICS intake, engine, and verification procedure. Use for BARROS Spatial activations, BlackBox recovery, and work orders in this repository.
---

1. Run `python3 lab.py resume` from the BARROS-Spatial root. Check Git status and read the referenced work order and receipt. The output field `next_authorized_action` is the checkpoint handoff. For status-only requests, report it without changing work-order state.
2. For an activation phrase or authorized assignment, open the matching procedure in `01_Protocols/operations.md` and the engine entry in `03_Registries/engines.json`. Use `python3 lab.py --help` for available validators, lifecycle and release commands.
3. Confirm Mission Control approval and input hashes before a gated action. Keep participant-facing rendering and fidelity claims tied to receipts. Save new execution evidence in `09_Verification/receipts/`, append the outcome in BlackBox, and refresh the checkpoint.

For hero asset changes, first read 01_Protocols/art-authority.md and use the repository artistic-authority skill before dispatching modeling work or staging a replacement.
