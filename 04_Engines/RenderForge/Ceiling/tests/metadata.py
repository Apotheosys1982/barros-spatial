"""Exercise cache invalidation with a harmless new PNG text tag in APFS scratch."""
import json,os,struct,zlib,subprocess,tempfile,hashlib
from pathlib import Path
digest=lambda f:hashlib.sha256(Path(f).read_bytes()).hexdigest()
with tempfile.TemporaryDirectory() as tmp:
 here=Path.cwd()
 subprocess.run(['cp','-cR','art','core','gaussian','maps','src','materials','scenes','.cache',*map(str,here.glob('*.js')),*map(str,here.glob('*.json')),'bake.cpp','index.html','THREE-LICENSE.txt',tmp],check=True)
 a=Path(tmp)
 (a/'node_modules').symlink_to((here/'node_modules').resolve())
 key='materials/boucle.png'
 def run():
  subprocess.run(['node','compile.js'],cwd=tmp,check=True)
  rec=json.loads((a/'proof/Solstice-compile.json').read_text())
  return {'output':rec['output'],'miss':[k['stage'] for k in rec['steps'] if not k['hit']],'seconds':rec['ms']/1000}
 f=a/key
 before=run()
 data=f.read_bytes()
 assert data[-8:-4]==b'IEND'
 chunk=b'tEXtNote\0Cache verification'
 f.write_bytes(data[:-12]+struct.pack('>I',len(chunk)-4)+chunk+struct.pack('>I',zlib.crc32(chunk))+data[-12:])
 change=run()
 f.write_bytes(data)
 reset=run()
 assert before['output']==reset['output']==digest('Solstice.html')!=change['output']
 assert set(change['miss'])=={'diffuse-boucle','export-closed','export-open','distribution'},change
 assert not reset['miss']
 Path('proof/art-invalidation.json').write_text(json.dumps(dict(before=before,mutation='New metadata before IEND. Identical decoded color. Encoded PNG and manifest differ. Re-export identical lighting inputs so GI can be reused.',changed=change,restored=reset),indent=2))
