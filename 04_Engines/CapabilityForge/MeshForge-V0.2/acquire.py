"""Download only the pinned public distribution file, using official local sign-in if available."""
import sys,os,hashlib,shutil,json
from pathlib import Path
from huggingface_hub import get_hf_file_metadata,hf_hub_url,hf_hub_download
from huggingface_hub.utils import LocalTokenNotFoundError
root=Path(__file__).resolve().parent
base=root.parent/'MeshForge'
spec=json.loads((base/'registry.json').read_text())['primary']
dst=base/'local/checkpoints'/spec['file']
def matches(p):
    if not p.is_file() or p.stat().st_size!=spec['bytes']: return False
    with p.open('rb') as fd:return hashlib.file_digest(fd,'sha256').hexdigest()==spec['sha256']
def run():
    if dst.exists():
        if not matches(dst): sys.exit('Existing checkpoint differs from pinned file. Kept intact.')
        return 'verified existing file'
    for p in (Path.home()/'Downloads').glob('model*.safetensors'):
        if matches(p):
            os.link(p,dst)
            return 'verified local download'
    args=dict(repo_id='stabilityai/stable-fast-3d',filename=spec['file'],revision=spec['revision'])
    url=hf_hub_url(**args)
    try:
        info=get_hf_file_metadata(url,token=True,timeout=12)
    except LocalTokenNotFoundError:
        print('No authenticated Hugging Face CLI session.')
        info=get_hf_file_metadata(url,token=False,timeout=12)
    if info.size!=spec['bytes'] or info.etag!=spec['sha256']:sys.exit('Unexpected checkpoint metadata.')
    if shutil.disk_usage(dst.parent).free<spec['bytes']+5*2**30:sys.exit('Insufficient disk headroom.')
    path=Path(hf_hub_download(**args,local_dir=dst.parent))
    if not matches(path):sys.exit('Checkpoint checksum failed.')
    return 'verified official checkpoint download'
try:
    print(run())
except Exception as e:
    print(type(e).__name__,getattr(getattr(e,'response',None),'status_code',None))
    sys.exit(1)
