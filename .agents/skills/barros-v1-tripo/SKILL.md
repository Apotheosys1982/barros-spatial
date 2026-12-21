---
name: barros-v1-tripo
description: "Audit Tripo Studio reconstruction provenance or plan an explicitly authorized new production."
---

# TripoProduction

Audit Tripo Studio reconstruction provenance or plan an explicitly authorized new production.

## Dependencies

Use previous receipts and local archives first. Any new work needs its own authorization, authenticated Studio schemas, entitlement, price and eligible artwork.

## Demonstrated in ALPINE

Twelve additional pose jobs plus an existing Weddle were recorded in 010. Inspect the actual task receipts for version and status. Historical costs do not establish current prices.

## Procedure

1. For ALPINE stay offline and do not run jobs.py, queue.py or upload tools. Recover the master by its manifest and digest.
2. For a separately authorized production compare the live catalog and exact version against the request. Verify view order, same-pose registration, model parameters and cost before dispatch.
3. Persist intent and an idempotency key. Recover uncertain jobs by task ID. Inspect the unmodified returned master before any retopology. Record actual balance change separately from estimates.

## Limits

No silent model fallback. Keep signed grants and credentials out of evidence and static web directories.

## Failure to avoid

The legacy TripoSR result and full-body trial cannot stand in for accepted pose masters. An interrupted client does not prove a job failed.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/CapabilityForge/MF-ALP-010/src/jobs.py`
- `04_Engines/CapabilityForge/MF-ALP-010/src/queue.py`
- `04_Engines/CapabilityForge/MF-ALP-010/proof/P01.json`
- `04_Engines/CapabilityForge/MF-ALP-010/BLACKBOX.json`

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `04_Engines/CapabilityForge/Heel-Grabs-153/archive` (44,902,232 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 04_Engines/CapabilityForge/Heel-Grabs-153/archive --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/MeshForge-V0.4`. Use the complete development profile for builds spanning multiple roots.

Run `python3 -B 04_Engines/CapabilityForge/EI/inventory.py Tripo` as an initial check. Compare source hashes to heel-targets.json and retain the original job evidence. Do not call paid jobs to reproduce existing assets. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include mesh, art.
