# Recovery and receiving-agent procedure

Use the exact private commit from the delivery receipt. The review branch is `review/mf-human-integrity-001`. Keep live production and the operator worktree intact. In an empty directory with repository access, run the following.

```sh
git clone --filter=blob:none --single-branch --branch review/mf-human-integrity-001 --no-checkout git@github.com:Apotheosys1982/barros-spatial.git restore
cd restore
git sparse-checkout init --no-cone
git sparse-checkout set --no-cone '/04_Engines/MotionForge/HumanFoundation/' '/04_Engines/MotionForge/*.mjs' '/04_Engines/InkForge/src/*.glsl'
git checkout
git rev-parse HEAD
cd 04_Engines/MotionForge/HumanFoundation
python3 -B tools/verify.py
python3 -B tools/integrity-gate.py
open HumanFoundationLab.html
```

Compare HEAD to the delivery receipt before trusting the build. The HTML is self-contained. The checks above use standard Python. tools/schema.py additionally requires the existing jsonschema installation. For rollback use a different directory and branch `review/mf-foundation-002-c03` at `0718648ec38fecae9db93182a3054b411f97187e`. Restore the previous HTML from there. Never overwrite source, current records or historical characters. The baseline modules in this candidate provide runtime comparison. The older receipt and scope refer to their original tree.

Regenerate only in a separate scratch tree with the existing local WorldForge toolchain, matching MotionForge attachment and two-bone modules, InkForge shaders, Chrome and ffmpeg. Run bash tools/final-check.sh. This writes new dated evidence. Keep those results separate from the immutable receipt. The preflight script intentionally rejects successors. The timed performance tool requires a separate decision and is excluded from the normal suite. No online account, identity asset or external renderer is required for playback.

Read the complete scope ledger and the latest BLACKBOX. A passing integrity gate checks the recorded tolerances only. Inspect shoulder shape, ground transfer, toe separation, fast arm sweeps and deep flexion first. Record any operator findings in new ledger rows. Keep promotion withheld until John approves it.
