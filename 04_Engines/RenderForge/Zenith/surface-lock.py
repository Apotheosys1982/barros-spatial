"""Seal extracted canvas and roughness maps along with their generators."""
from pathlib import Path
from hashlib import sha256
from inventory import *
lock=Path('channels.sha')
files=['finish.js','cloth.js','dome.js','envelope.js','library.js','salon.js','isolate.js','extract.js','textures/study.png','design/lounge/hide.png','design/library/stone.png','design/lounge/stone.png']
files+=['evidence/'+n+'-maps.png' for n in ['console','telescope','shelves','glazing','pendant']]
text=''.join(sha256(Path(f).read_bytes()).hexdigest()+'  '+f+'\n' for f in sorted(files))
if lock.exists():
 if lock.read_text()!=text:raise ValueError('Material generation changed. Re-review before integration.')
else:
 lock.write_text(text)
