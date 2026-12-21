# MeshForge V0.2 • Supernova

The operator rejected TripoSR for art. Preserve the V0.1 procedural and neural files for comparison. Neither is selected for the final rider.

## Matched controls

Four sequential offline Chrome 159.0.8154.108 runs at 1280 × 720 with the same ALPINE renderer, 49° trailing camera, original rig scale, daylight, groomed snow and identical steering, compression and jump inputs. Each run measured 1,800 presentations after 120 warmup frames. The harness advances two fixed simulation ticks per presentation. It excludes menus, sound and HUD. Camera, projected skeleton bounds, turn, compression, height and effects matched on the sampled trace. The four runs had the same power snapshots. These short runs cannot establish sustained frame rate. Retain the 46.9 fps V0.1 sustained observation separately.

| Asset | Triangles | FPS | p95 frame ms | p95 JS through submit ms |
|---|---:|---:|---:|---:|
| procedural | 78,452 | 60.00 | 16.70 | 2.00 |
| tripo | 28,596 | 60.00 | 16.70 | 2.10 |
| tripo | 28,596 | 60.00 | 16.70 | 1.90 |
| procedural | 78,452 | 60.00 | 16.70 | 2.10 |

The camera trace checks joint placement. It cannot validate fabric, silhouette, body volume or joint deformation. Keep the SF3D and Blender-refined entries empty until both have the same rig and original artwork. Compare jacket structure and seams, boot attachment, helmet construction, gloves, material response, shoulders and elbows at neutral, edge change and full compression. Separate albedo from lighting where supported. The installed MLX exporter bakes base color and tangent normals, sets constant roughness and metalness, and does not provide individual fabric, shell and visor materials. Test under two lighting directions before judging illumination separation.

## Resume locally

1. The operator must sign in on the [official model page](https://huggingface.co/stabilityai/stable-fast-3d) and personally review the access conditions. The standard browser download of the pinned model.safetensors can remain in Downloads. No token belongs in a chat or project file.
2. From this directory run `../MeshForge/local/venv/bin/python acquire.py` to verify a downloaded file or fetch with authorized local Hugging Face credentials. This reads the revision, size and SHA-256 from the pinned V0.1 registry. It sends no artwork.
3. Preserve the exact full-resolution Mission Control export in originals. Check it visually and isolate the rear figure with transparent padding at native resolution. Record source, view, original and masked relative paths and both SHA-256 digests in originals/rear.json using input.py. No phone captures, screenshot upscales or old crops. Retain a separate front view for review. Record the new art review before advancing the project gate.
4. Use `sh run.sh` only after the inputs pass review. This isolated runner refuses the old screenshot input. It uses the installed MLX port, guarded local execution and a 512 px pilot bake for memory measurement. No claim about 8 GiB fit or final texture resolution is possible yet. Capture wall time, peak resident and MLX memory and pressure before increasing resolution. Inspect the GLB in Blender before any rig fit. The new asset must remain full 3D.
5. Repeat the short control with `node matched.cjs 1800 proof/repeat.json`. Extend the asset list to include each new fitted candidate before full review. Run the matched sustained tests separately. The earlier 15-minute reference test used the full browser lab. Keep source builds and controls separate. BLACKBOX records evidence only.
