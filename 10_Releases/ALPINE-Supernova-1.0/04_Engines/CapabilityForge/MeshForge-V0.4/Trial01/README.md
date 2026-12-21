# ALPINE • Supernova • Trial 01

Open Supernova - Trial 01.html in a local browser. The sheet at left is the reference. Use the camera and detail controls to compare matched inspections, including a three-quarter angle that was withheld from Tripo. Crop labels describe the source, and an exact lens match is unavailable. All mesh views are static Blender inspections. There is no network dependency for review.

## Input and authority

The latest operator directive authorizes the supplied crops for this trial. See authority.md and proof/inputs.sha256. Three labeled views were uploaded. Keep the fourth and the equipment sheet for local comparison. No new images were requested from a generation service. Do not replace the active game, bind the athlete or generate new variants on the strength of these checks alone.

## Local reproduction

Run commands from MeshForge-V0.4 on the same Mac. Python 3.12, BlenderForge 4.5.18 and ALPINE's existing three 0.187.0 Meshopt decoder were used. The baseline is ../MeshForge/results/paired/Supernova.glb. This preserves the TripoSR body used in the prior trial before any rig or boot fitting. The trial archive holds the original unedited downloads, while local/decoded holds disposable compatibility copies. Both models face a different axis from TripoSR. Camera and lighting rotate together to match each facing direction. Equal apparent height is an inspection convention, with no physical height inferred.

```sh
python3 Trial01/parse.py ../MeshForge/results/paired/Supernova.glb Trial01/archive/{master,p2}.glb
bash Trial01/render.sh ../MeshForge/results/paired/Supernova.glb 0
for asset in master p2; do
  node Trial01/decode.mjs "$asset"
  bash Trial01/render.sh "local/decoded/$asset.glb" 90
done
python3 Trial01/assemble.py
python3 Trial01/verify.py
```

The standard Studio GLB uses EXT_meshopt_compression, unsupported by this Blender importer. Decode the buffers locally without changing the input mesh or embedded textures. The failed direct import is recorded in proof/meshopt.log. The .blend projects contain packed source materials. Cycles inspection lighting and cameras are added only after saving the projects.

## Remote provenance

Do not rerun submissions for offline review. The Studio scripts use the official Codex MCP session. Each write records a local intent before contacting Studio, with a stable key for recovery. A poll interval ending with submit means processing continues. Poll the existing ID again and export only after checking the returned task version. If the response was lost, use the recover action and the same key. No automatic resubmission or legacy fallback. Signed URLs and private grants are excluded from the package. Future generation cannot be assumed bitwise repeatable.
