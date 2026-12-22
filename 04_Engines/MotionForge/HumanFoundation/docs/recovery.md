# Recovery

Fetch the private review branch review/mf-foundation-002-c03 of Apotheosys1982/barros-spatial into a fresh checkout. Retain the immutable revision in the private delivery receipt. Keep the production worktree and all prior releases intact.

Run these commands from the checkout.

```sh
cd 04_Engines/MotionForge/HumanFoundation
python3 tools/verify.py
open 'HumanFoundationLab.html'
node tools/test.mjs
node tools/qualify-hands.mjs
```

For a rebuild, use the existing WorldForge node_modules or install the pinned WorldForge lock in the fresh checkout with npm ci --prefix ../../WorldForge. Use node build.mjs, node tools/check.mjs and node tools/contact.mjs in the lab. Three 0.187.0 and esbuild 0.28.2 bundle the standalone app. Playwright Core 1.65.2 drives installed Chrome. The compiled lab and standalone ES module require no install. Browser export checks use file URLs with network disabled. tools/freeze.py needs the original Mac inventory and fails closed on missing assets. Keep the original proof immutable. Run regenerations in a scratch checkout. A performance run requires separate operator authorization.

Rollback consists of closing the lab and restoring the prior scope pointer recorded in proof/previous-scope if still applicable. Remove no production files. The isolated remote branch leaves main unchanged. For diagnostic archaeology the pre-C02 sources were saved before replacement. Use tools/profile.mjs to render the old camera match from those sources. Historical proofs were produced on distinct revisions and have their own limits.
