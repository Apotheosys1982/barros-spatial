"""Minimal changes to local upstream checkouts. Only masked input supported."""
from pathlib import Path
import sys
def edit(p,a,b):
 p=Path('local')/p
 s=p.read_text()
 if b in s and a not in s:return
 assert s.count(a)==1,(p,a)
 p.write_text(s.replace(a,b))
primary=sys.argv[1:]==['primary']
for f in ['sf3d/mlx_port/mlx_sf3d.py']+([] if primary else ['tripo/tsr/utils.py']):
 edit(f,'import rembg\n','# MeshForge requires pre-masked RGBA. No background model download.\n')
edit('sf3d/mlx_port/mlx_sf3d.py','rembg.new_session(providers=["CPUExecutionProvider"])','None')
edit('sf3d/mlx_port/mlx_sf3d.py','image = rembg.remove(image.convert("RGB"), session=self._rembg_session)','raise ValueError("Expected masked RGBA")')
if primary: sys.exit(0)
edit('tripo/tsr/utils.py','image = rembg.remove(image, session=rembg_session, **rembg_kwargs)','raise ValueError("Expected masked RGBA")')
edit('tripo/tsr/models/tokenizers/image.py','''hf_hub_download(
                    repo_id=self.cfg.pretrained_model_name_or_path,
                    filename="config.json",
                )''','self.cfg.pretrained_model_name_or_path')
edit('tripo/tsr/models/isosurface.py','from torchmcubes import marching_cubes','''# CPU extraction in native array order, compensating for the axis swap below.
def marching_cubes(level, cutoff):
    from skimage.measure import marching_cubes as extract
    xyz, faces, _, _ = extract(level.numpy(), cutoff, allow_degenerate=False)
    return torch.from_numpy(xyz[:,::-1].copy()), torch.from_numpy(faces.copy()).long()''')
