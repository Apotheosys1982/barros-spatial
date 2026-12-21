from pathlib import Path as P
from zipfile import ZipFile,ZIP_DEFLATED
with ZipFile('WHITEOUT-source.zip','w',compression=ZIP_DEFLATED,compresslevel=7) as z:
 for x in sorted(P().iterdir()):
  if x.is_file() and x.name not in ('WHITEOUT.html','Gallery.html','BLACKBOX.json','scope.json') and x.suffix in ('.svg','.js','.mjs','.html','.json','.jpg','.md','.sh','.py') and x.name not in ('extend.py','lock.py','update.py','check-release.sh','flow-scope.py','publish.sh','closeout.py'):
   z.write(x)
 for folder in ['ice','arc','follow','grip','motion','power','kinetic','ridge','art','frost','lib','assets','pulse','foley']:
  for x in sorted(P(folder).rglob('*')):
   if x.is_file() and not x.name.startswith('.') and x.suffix not in ('.py','.html'):z.write(x)
 z.write('foley/compile.py')
 z.writestr('proof/.keep','Evidence outputs are created here.\n')
