# ComputeBridge

Manual exchange uses stable versioned contracts. A future native adapter can submit a work-order document and a Visual Authority Package, read the BlackBox checkpoint and the exact receipt referenced therein, and retrieve a versioned local export. Transfer channels, identity and authorization remain externally governed by Mission Control and native platform permissions.

1. Verify an incoming ZIP with `python3 lab.py verify-zip FILE` before unpacking using a trusted local tool into a new directory. Compare the outer ZIP digest with the digest received through an authenticated channel. Checksums verify bytes.
2. Validate a work order with `python3 lab.py validate work-order FILE`. Verify a package with `python3 lab.py intake DIRECTORY --approval APPROVAL.json`, then record provenance and preserve the originals.
3. Report state with `python3 lab.py resume` and supply the appropriate JSON receipt.
4. Build an internal source package with `python3 lab.py export-source v1.0.0 10_Releases/BARROS-Spatial-v1.0.0.zip`. The ZIP includes a fixed timestamp per entry, the exact tracked source at the ref, `SOURCE.json` and `SHA256SUMS`. Use the same Python/zlib toolchain for byte-for-byte reproduction. Large production artifacts travel separately under their approved work order. Export only a reviewed ref whose tracked content is suitable for the intended recipient. External transfer requires release authorization.

The bootstrap tools run from the local shell and use no integration server. Future adapters must preserve least privilege, authenticated issuer identity, replay protection using ID/revision/digest, explicit approvals, and evidence provenance.
