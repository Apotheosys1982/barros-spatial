"""Use the checkpoint directly. The port's converter preserves all tensor names and layouts.
Run separately from any other memory-intensive process. Never ask for account tokens.
"""
from pathlib import Path
import hashlib, os, sys
root=Path(__file__).resolve().parent
src=root/'local/checkpoints/model.safetensors'
dst=root/'local/sf3d/mlx_port/weights_mlx.safetensors'
expected='a3416e1cf654e7d4f5e75f116cec2c3f0a14501a77d30c2f6068bbda178de388'
if not src.is_file():
    sys.exit('Missing official SF3D weights. Place the authorized file at '+str(src))
with src.open('rb') as f:
    if src.stat().st_size!=4024289892 or hashlib.file_digest(f,'sha256').hexdigest()!=expected:
        sys.exit('Checkpoint differs from the pinned Stability AI revision. Left existing files unchanged.')
from safetensors import safe_open
with safe_open(src,framework='numpy') as f:
    if not {'tokenizer.embeddings','camera_embedder.linear.weight'} <= set(f.keys()):
        sys.exit('Unexpected tensor names')
    print('Verified tensors',len(f.keys()))
if dst.is_symlink() or dst.exists():
    if dst.resolve()!=src.resolve():sys.exit('Existing MLX weights left unchanged. Inspect before retry.')
else:
    dst.symlink_to(os.path.relpath(src,dst.parent))
print('Reusing verified safetensors directly. MLX inference still requires an execution test.')
