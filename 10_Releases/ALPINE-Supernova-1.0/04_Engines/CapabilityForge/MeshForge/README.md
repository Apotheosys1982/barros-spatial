# MeshForge V0.1 • Supernova local study

Open **trial/ALPINE.html** in Chrome to ride. Choose **Inspect 3D rider** to rotate the fitted character or **Reversal demo** to watch the steering sequence. Steer with A/D or arrows, tuck with W, brake with S, jump with Space and pause with Escape. Drag steering and touch buttons work in the mobile layout. The practice run has ten gates. The separate **Supernova.html** shows the supplied artwork next to the unrigged rear, front and combined texture studies. Both files work directly from disk. No network, account or development tools are needed to play.

Use **trial/control/Supernova.blend** for the editable movement study and **trial/control/Supernova.glb** for the skinned runtime asset. The Blender timeline carries the rehearsal. The browser computes poses from current input through the original ALPINE motion code. The GLB contains skinning without a baked action. **results/** preserves static meshes and corresponding Blender files. Nothing here replaces the original ALPINE executable or the approved art. See REPORT.md for measurements and BLACKBOX.json for verification.

## What ran

The installed [Stable Fast 3D MLX port](https://github.com/bahaehmimdi/stable-fast-3d-mlx) reached weight loading. Hugging Face returned HTTP 401 GatedRepo for the official SF3D file. No SF3D inference occurred. The installed [TripoSR fallback](https://github.com/VAST-AI-Research/TripoSR) ran on CPU with local files, offline library flags and a Python socket audit hook that rejects DNS, connections and datagram sends. Those restrictions apply to the process. There was no system-wide network isolation. This work order used no remote inference, paid API or subscription. Earlier hosted experiments are separate and contributed no mesh.

**Powered by Stability AI.** The port carries the Stability AI Community License. Its CPU texture rasterizer participates in the fallback. TripoSR uses MIT. Blender MCP is GPL-3.0-or-later. License texts and the port's derivative notice are under licenses. MeshForge's local changes are in adapt.py. See trial/THREE-LICENSE.txt for the browser renderer. No model weights or tool binaries are redistributed. The artwork is the operator's Mission Control material for this local study.

## Rebuild on Apple Silicon

Use a fresh working copy that retains the sibling directory layout under 04_Engines. Run commands from CapabilityForge/MeshForge. Keep the original receipt and outputs together. The scripts intentionally refuse to overwrite completed inference outputs. To reproduce in an extracted copy, move results, trial and proof to an archive before rebuilding and restore a copy of proof/access.txt and proof/attempt.log for the historical SF3D failure context. The receipt is tied to the original run.

Requires Git, uv, macOS arm64, Python 3.12, Python 3.14 for the MCP environment, Node/npm, Chrome and FFmpeg. Setup fetches source, dependency wheels and data only. Check disk space and memory pressure before long jobs. Run one heavy job at a time. For local Blender 4.5.18 LTS use the existing sibling BlenderForge installation. On a new machine its pinned acquire.sh fetches and verifies the signed application locally. The UI bridge needs a logged-in graphical session.

### Primary

```sh
sh setup.sh primary
sh primary.sh
```

Between those steps obtain authorized access on the [official model page](https://huggingface.co/stabilityai/stable-fast-3d). Download model.safetensors at revision f0c9a8ffd62cb1bbc8a7a53c9f87a0be1b6be778 to local/checkpoints/model.safetensors. Use the account holder's browser. Do not paste credentials into the project. stage_sf3d.py checks length, SHA-256 and tensor names and links the unchanged safetensors into the port's expected location. The upstream converter only repacks the same keys. Direct loading is pending a real checkpoint test. This step avoids keeping two 4 GB files. The local MLX runner requests a 4500 MiB allocation limit, 128 MiB cache and 512 px texture. primary.sh checks RSS and system pressure at one-second intervals. Unified memory can exceed an allocation limit between samples. A valid file still requires an execution, texture inspection, peak memory reading and repeated offline run before qualification.

### CPU fallback after a documented blocker

```sh
sh setup.sh fallback
mkdir -p ../Reconstruction/proof trial/control proof
sh ../Reconstruction/crop.sh
cp ../Reconstruction/input/front-cutout.png front.png
ffmpeg -v error -y -i ../Reconstruction/input/rear.png -vf 'format=rgba,colorkey=0xffffff:0.135:0.14' -map_metadata -1 -frames:v 1 rear.png
sh study.sh rear
sh study.sh front
local/venv/bin/python paired.py
../BlenderForge/blend.sh "$PWD/import_candidate.py" "$PWD/results/paired/Supernova.glb"
../BlenderForge/blend.sh "$PWD/retarget.py"
../BlenderForge/blend.sh "$PWD/inspect_rig.py"
```

The supplied 591 × 1280 turnaround screenshot contains about 245 pixels of actual rider height. The crop recipe isolates the rider and keys out the white studio background. No generative repainting or AI upscaling was used. The rear crop is 134 × 264 and the front crop is 138 × 264. The neural reconstruction is single view. It estimates hidden surfaces. Rear inference ran first and independently of front inference. The 1024 px texture in the combined study transfers the original front and rear colors onto the front mesh by normal direction. That larger atlas cannot recover source detail. The UV transfer leaves positions unchanged before fitting. New characters require their own alignment and skeleton fitting.

The CPU fallback uses three PyTorch threads, a memory-mapped checkpoint, 4096 sample chunks, a 160-cell extraction grid, scikit-image marching cubes, xatlas UVs and a 768 px neural color bake. It releases the image encoder after computing the triplanes. run.sh samples RSS every two seconds with a 4300000 KiB stop threshold. Cold installation and wheel downloads are separate from process wall time. Preserve the complete logs, raw GLB and triplanes when repeating a study. The raw model uses Z up. Supernova.glb converts it to glTF Y up.

retarget.py removes the earlier body from the original rig in memory, reuses its board, bindings and fitted boots, trims inferred shoes, fits the neural surface and blends vertex weights. The study exports to trial/control only. Never overwrite the earlier control asset. Inspect transforms, material assignments, arm intersections, knees, ankle cuffs and the loaded boot profile before accepting a change.

### Offline viewer and movement lab

If the parent dependencies are absent, run npm ci from ../../PerceptualForge/ALPINE using the included lock. Never install into the linked trial/node_modules directory.

```sh
node build.cjs
node test.cjs
bash assemble.sh
(cd trial && shasum -a 256 ALPINE.html >proof/rebuild.log && node tools/browser.mjs && node tools/record.mjs && node tools/bench.mjs 901 1280)
node cadence.cjs
```

The skin test temporarily removes the texture reference from the Node-only in-memory GLB to avoid needing a DOM image decoder. It does check for an embedded base color texture. Chrome loads the complete GLB. The benchmark runs active steering with capture disabled. The cadence control compares blank browser callbacks and both offline builds in separate windows. The parent ALPINE source and control provide the baseline. No changes to its rendering, state, camera or motion code are required.

### Local Blender MCP

The [community bridge](https://github.com/ahujasid/mcp-for-blender) is pinned to 2.6.7. On this machine the Codex entry is blender-meshforge. If a running client has cached its tool list, reopen it. Use inspect_supernova with rear, front, paired, rigged or baseline. It opens an isolated Blender window, inspects a temporary copy through the add-on, verifies repeated results, checks the source hash and closes the loopback listener. This scope allows live inspection. Use BlenderForge scripts or the editable project for changes. Arbitrary Python and third-party asset services are disabled on the bridge.

```sh
# Only on a fresh installation or when relocating
uv venv --python 3.14 ../Reconstruction/local/venv
py="$PWD/../Reconstruction/local/venv/bin/python"
uv pip install --python "$py" --require-hashes -r ../Reconstruction/requirements.lock
codex mcp add blender-meshforge -- "$py" "$PWD/inspector.py"
codex mcp get blender-meshforge
"$py" test_mcp.py rear front paired rigged
```

To unregister, run `codex mcp remove blender-meshforge`. This leaves the studies intact. The original 3D rider study remains available for comparison through the baseline option.

## Verification and continuation

Run `python3 verify.py` against the preserved evidence. It verifies identities and measured values without rewriting the receipt. Use `python3 verify.py --write` only for a newly reviewed run. In the BARROS repository run `python3 09_Verification/scope.py 04_Engines/CapabilityForge/MeshForge/scope.json` at the root. The pinned ledger is a record of this run. New work requires a fresh review. A successful numerical check never grants artistic approval. Keep PERCEPTUALFORGE-ALPINE-002 open. The full mountain and four-way descent comparison remain gated by movement, art and snow qualification.
