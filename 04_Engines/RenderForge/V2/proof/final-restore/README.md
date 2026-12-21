# Independent archive restore

The ZIP supplied all project files. I unpacked it into a fresh temporary directory, used the README inside it and ran each test sequentially. Offline installation succeeded with the host’s populated npm package cache. No missing dependencies surfaced in these commands. A machine with an empty npm cache remains untested.

| Trial | Wall seconds | Cache hits | Outcome |
| --- | ---: | ---: | --- |
| Offline install | 1.85 | | 8 packages installed |
| Continuity production cold | 641.26 | 0/26 | Closed 128 samples, open 48 |
| Continuity production warm | 0.97 | 26/26 | Identical HTML SHA-256 |
| Continuity offline Chrome | 11.12 | | Passed |
| Juniper preview | 33.27 | 18/26 | 2 samples per state |
| Juniper offline Chrome | 22.90 | | Passed |

Both HTML files ran from local file URLs in an offline Chrome 159.0.8154.108 context. Each passed all 391 route samples and 10 camera poses with zero WebGL errors. The tests checked 15 assemblies, both probes, a rendered mirror frame and the specified window width and frame material. These automated checks do not establish visual quality.

Juniper uses the supplied Solace scene with a new ID and changes to all five supported parameters. I chose a 9.21 m length, a 2.07 m terrace, a 1.97 m bronze window and a +0.06 m sofa offset. The complete scene is in [juniper.json](juniper.json).

[results.json](results.json) records hashes, timings, commands and host details. The individual compile and smoke JSON files are the original tool receipts. I copied the cold receipt before the warm build ran. The logs report wall time with /usr/bin/time -p. The compile receipts measure only the compiler's internal interval.

## Reproduction

Set ARCHIVE to the absolute path of RenderForge-V2.zip and EVIDENCE to the absolute path of this folder. Use a fresh shell on the documented host with an offline npm cache.

```sh
set -e
work=$(mktemp -d /tmp/rfcheck.XXXXXXXX)
shasum -a 256 "$ARCHIVE"
unzip -q "$ARCHIVE" -d "$work"
cd "$work"
npm ci --offline --no-audit --ignore-scripts --no-fund
RF_THREADS=2 nice -n 10 node compile.js scenes/continuity.json
shasum -a 256 -c "$EVIDENCE/cold.sha256"
cp proof/Continuity-compile.json proof/Continuity-cold-compile.json
RF_THREADS=2 nice -n 10 node compile.js scenes/continuity.json
shasum -a 256 -c "$EVIDENCE/warm.sha256"
node tests/smoke.js Continuity.html
cp "$EVIDENCE/juniper.json" scenes/juniper.json
RF_THREADS=2 nice -n 10 node compile.js scenes/juniper.json --preview
shasum -a 256 -c "$EVIDENCE/preview.sha256"
node tests/smoke.js Juniper-preview.html
```
