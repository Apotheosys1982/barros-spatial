# Recovery ledger

The source, skills and operational records live on main. The [public release](https://github.com/Apotheosys1982/barros-spatial/releases/tag/spatial-2026-12-20) uses Zstandard-compressed tar parts with an uncompressed payload budget of 96 MiB per part. A member name is the SHA-256 of a whole file plus its byte offset. The compact manifest maps original paths to length, digest and POSIX mode. Asset records also retain GitHub IDs, part digests and ordered members. The reader verifies each compressed part and each reassembled file before reporting success. Identical files retain separate path records.

- [Continuity](continuity.json) identifies the original branches, reviewed vendors, public product tips and independent recovery history.
- [Capabilities](capabilities.json), [productions](productions.json), [technology](technologies.json), [dependencies](dependencies.json) and [license evidence](licenses.json) identify source owners and recovered tools.
- [Research paths](research.json) include incidents, evidence and decisions. They are discovery entries. Review a test or incident record before making a claim.
- [Scope](scope.json) distinguishes open gates from completed checks. An absent final recovery receipt means hydration remains unsealed.
- [Quickstart](../QUICKSTART.md) describes recovery. A normal Git archive alone omits vault bytes.

## Restore only what you need

Run commands from the checkout root. Use the downloader on main. It reads release assets directly over HTTPS without a token. The snapshot represents original file contents from before the cache and clip cleanup. The retention ledger tracks the paths that were later removed from the working disk. Browser cache identifiers are excluded.

```sh
./barros asset --prefix 04_Engines/CapabilityForge/Heel-Grabs-153/archive/M01.glb
./barros verify --prefix 04_Engines/CapabilityForge/Heel-Grabs-153/archive
./barros hydrate --recordings --prefix 04_Engines/CapabilityForge/Avalanche-Crown --plan
./barros hydrate --recordings --prefix 04_Engines/CapabilityForge/Avalanche-Crown --to "$RECOVERY/crown-films"
./barros verify --recordings --prefix 04_Engines/CapabilityForge/Avalanche-Crown --workspace "$RECOVERY/crown-films"
```

Use a new empty destination each time. Verify it before using a file. Use original paths in this catalog, including the virtual 14_Recovery namespace. Workspace means a project sibling, Documents means a path below Documents and Desktop and Downloads refer to their named folders. Restoration never writes directly to those special locations. An old review page, reproduction script, frozen manifest or checksum check may require the archived recording at its original relative path. Hydrate that complete study under an empty destination for historical work. Some historic lab scripts explicitly used desktop paths. Review those scripts before running them. Selective rehydration never requires the current operator's home path.

## Qualification and limits

* Run `python3 -B 13_Archive/check.py` offline to verify the ledger, part mappings and profile coverage. It does not contact GitHub.
* Run `python3 -B 13_Archive/smoke.py` to stream historical and current ALPINE simulations and run the four captured Node suites. This uses Node 22 VM modules with a memory-backed report writer. Only execute trusted saved code. No browser or fresh dependency install is involved.
* The four links under Heel-Grabs-153/masters originally pointed to temporary GLBs removed by src/prepare.sh. The authoritative compressed archive survives. To reproduce in a hydrated study, make local/decoded and run `node src/decode.mjs M01` for each key M01, M02, S01 and S02 using the preserved Three.js dependency. Compare the decoded digests with heel-masters.json. Do not spend reconstruction credits.
* For an independent test, use a separate approved machine with Git, Python 3.14, Node 22 and npm. Obtain the checkout there with `git clone https://github.com/Apotheosys1982/barros-spatial.git`. Set RECOVERY to a new absolute directory on that machine and run `sh 13_Archive/qualify.sh`. This opt-in test installs only the selected locked npm dependencies and checks ALPINE and Salt Hall output. Keep the verification.json output, console log and tested commit together. Inspect differences before qualifying. Do not run on a metered host without verified capacity.
* Restore installed tools from approved suppliers. Installed Blender.app, package trees, credentials, updater files and machine preferences are outside the vault. Restore the archived Blender DMG before rerunning the installer-specific BlenderForge checksum test. Restore the project files alone for editing with the installed Blender.

## Snapshot 01

Use only the asset IDs and hashes in manifest.json. The draft accumulated two incomplete upload handles and a quarantined copy of part 219. These are excluded. The original root documents were recovered from their unchanged suffixes and their full snapshot digests matched. Use main for current documentation. See full-recovery.json for the verification passes.

After operator-directed cleanup, historical film pages may refer to offloaded recordings. The original intro capture in MF-ALP-012 can be retrieved before running its encode script or regenerated with src/takes.mjs. Both installed games still carry the compiled film. Four MotionForge WebM outputs were already Git-tracked. They remain in the canonical commit. The development worktree has those four local deletions only in its unstaged changes. Do not include them in an unrelated commit.
