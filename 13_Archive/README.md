# Recovery ledger

The source, skills and operational records live on main. The private release uses Zstandard-compressed tar parts with an uncompressed payload budget of 96 MiB per part. A member name is the SHA-256 of a whole file plus its byte offset. The compact manifest maps original paths to length, digest and POSIX mode. Asset records also retain GitHub IDs, part digests and ordered members. The reader verifies each compressed part and each reassembled file before reporting success. Identical files retain separate path records.

- [Continuity](continuity.json) identifies the original branches, reviewed vendors, public product tips and independent recovery history.
- [Capabilities](capabilities.json), [productions](productions.json), [technology](technologies.json), [dependencies](dependencies.json) and [license evidence](licenses.json) identify source owners and recovered tools.
- [Research paths](research.json) include incidents, evidence and decisions. They are discovery entries. Review a test or incident record before making a claim.
- [Scope](scope.json) distinguishes open gates from completed checks. An absent final recovery receipt means hydration remains unsealed.
- [Quickstart](../QUICKSTART.md) describes recovery. A normal Git archive alone omits vault bytes.
