from pathlib import Path
import zipfile,json,hashlib
name=Path('Supernova-MF-ALP-002.zip')
parts='archive components crops inputs inspection knowledge lab masters proof sources src'.split()
files=[p for part in parts for p in Path(part).rglob('*') if p.is_file() and not p.is_symlink() and not any(x in p.parts for x in ('node_modules','__pycache__','.DS_Store'))]
files.extend(Path(f) for f in 'manifest.json Assets.json authority.md ART.md Review.html README.md BLACKBOX.json Performance.md scope.json'.split())
for file in files:
 assert file.relative_to('.').as_posix().split('/')[0]!='local' and not file.name.endswith(('.pyc','.blend1'))
 if file.suffix in ('.json','.log','.txt','.jsonl'):assert all(w not in file.read_bytes() for w in (b'X-Amz-Signature=',b'Bearer ',b'upload_grant":',b'upload_url":',b'download_url":'))
assert len(files)==len(set(files))
def digest(p):
 with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
with zipfile.ZipFile(name.with_suffix('.part'),'w') as z:
 for f in sorted(files):
  fmt=zipfile.ZIP_STORED if f.suffix in ['.glb','.png','.jpg','.mp4','.blend'] else zipfile.ZIP_DEFLATED
  z.write(f,'Supernova/'+str(f),compress_type=fmt,compresslevel=2 if fmt else None)
 z.writestr('Supernova/SHA256SUMS',''.join(digest(f)+'  '+str(f)+'\n' for f in sorted(files)))
with zipfile.ZipFile(name.with_suffix('.part')) as z:
 assert z.testzip()==None
 assert 'Supernova/lab/ALPINE.html' in z.namelist()
name.with_suffix('.part').replace(name)
Path('Package.sha256').write_text(digest(name)+'  '+str(name)+'\n')
print(len(files),name.stat().st_size)
