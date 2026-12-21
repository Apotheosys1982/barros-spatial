"""Restore local-only inputs from reviewed, pinned archives, without modifying existing installs."""
from pathlib import Path
import zipfile,hashlib,shutil
for line in Path('sources.sha256').read_text().splitlines():
 digest,name=line.split()
 src=Path(name)
 if hashlib.sha256(src.read_bytes()).hexdigest()!=digest:raise ValueError('Source changed '+name)
 with zipfile.ZipFile(src) as z:
  out=Path('local')/src.stem if src.stem!='rokoko' else Path('local/blender-profile/scripts/addons/rokoko')
  for member in z.infolist():
   if member.is_dir():continue
   parts=Path(member.filename).parts
   if not parts or '..' in parts or member.filename.startswith('/'):raise ValueError(member.filename)
   if src.stem=='rokoko':parts=parts[1:]
   if not parts or '__MACOSX' in parts or parts[-1]=='.DS_Store':continue
   dest=out.joinpath(*parts)
   if not dest.resolve().is_relative_to(out.resolve()):raise ValueError(member.filename)
   if dest.exists():
    if dest.read_bytes()!=z.read(member):raise ValueError('Local change, review '+str(dest))
    continue
   dest.parent.mkdir(parents=True,exist_ok=True)
   with z.open(member) as data,dest.open('xb') as f:shutil.copyfileobj(data,f)
 print('Verified',src.name)
