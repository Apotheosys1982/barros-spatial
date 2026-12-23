# Recover BARROS Spatial

For ALPINE 1.5.6, follow the [current source overlay instructions](04_Engines/CapabilityForge/Camera-HUD-156/README.md) after recovering the archived profile.

Use Git and Python 3.14 with the standard Zstandard module. The current downloader works without GitHub CLI, sign-in or tokens. Use main for the restore tools. Historical tags may still require authentication. Verify the repo owner and remote before installing or running code. No LFS client, hosted inference or paid reconstruction is involved.

```sh
git clone https://github.com/Apotheosys1982/barros-spatial.git
cd barros-spatial
./barros doctor
./barros catalog alpine
./barros archive
```

## Full recovery

Keep the Git checkout for the current code and restore the sealed 2026-12-20 snapshot alongside it. The snapshot contains 28,590 files in 228 packages. Allow 19.47 GB of download traffic and more than 38.27 GB of free space for the extracted files, plus space for the checkout, dependencies and filesystem overhead.

```sh
./barros hydrate --all --plan
./barros hydrate --all --to "$HOME/SpatialRecovery/full"
./barros verify --all --workspace "$HOME/SpatialRecovery/full"
```

The full plan counts every restored path. The archive stores 14,283 distinct contents (22.85 GB before compression) and reconstructs all 28,590 file paths, including duplicate copies in historical releases. Actual disk allocation depends on the filesystem. For comparison, the ALPINE production profile writes about 114 MB and downloads about 280 MB from shared packages.

The destination must be empty. Keep the snapshot separate so its older source files never overwrite newer work. Use the version-specific overlay instructions above to rebuild ALPINE 1.5.6. Consult the [dependency inventory](13_Archive/dependencies.json) and [limits](13_Archive/limitations.json) for installed tools, external services and local settings excluded from this snapshot. A file verification checks the archived bytes and symlinks. Application builds need their own tests.

## One production

The checkout is the **minimal** profile. It includes the original version history, and current source and control records. A sealed archive receipt is required for retrieval. Run the following on an external recovery host. All destination directories must be fresh. Set RECOVERY to a spacious destination outside the checkout.

```sh
export RECOVERY="$HOME/SpatialRecovery"
./barros hydrate alpine --plan
./barros hydrate alpine --to "$RECOVERY/ride"
./barros verify alpine --workspace "$RECOVERY/ride"
```

Open `04_Engines/CapabilityForge/Continuous-Air-154/web/index.html` under the ride directory offline. This production profile does not require Node. The installed Mac launcher can be inspected with the separate prefix `14_Recovery/Desktop/ALPINE Avalanche Crown.app`. Check its signature on macOS before opening. POSIX file contents, permission bits and project links are preserved. Finder metadata, quarantine flags, timestamps and platform signing state are outside the file manifest.

## Development and research

```sh
./barros hydrate alpine --profile development --to "$RECOVERY/air"
./barros verify alpine --profile development --workspace "$RECOVERY/air"
./barros build alpine --workspace "$RECOVERY/air" --install
./barros hydrate aether --profile development --to "$RECOVERY/zenith"
./barros build aether --workspace "$RECOVERY/zenith" --install
./barros hydrate --prefix 04_Engines/CapabilityForge/Heel-Grabs-153/archive --to "$RECOVERY/grabs"
./barros hydrate alpine --profile research --plan
```

Verify before building because builds regenerate files. Use Node 22 and npm for the automated recipes. The install flag checks the two dependency manifests, then uses npm ci with install scripts disabled. Omit it when those dependencies are already present. Development recipes cover ALPINE, Zenith, Salt Hall, Frontier Ground and MotionForge. Remaining productions expose their preserved instructions. Specialized research tools, browsers, native compilers and art environments need separate checks. A research profile selects one milestone. Use an exact prefix for another study. A narrow selection may still need several shared packages. Inspect the plan before fetching. A complete reconstruction requires explicit `--all` and space for all logical bytes plus dependencies. Never restore into the source checkout.
