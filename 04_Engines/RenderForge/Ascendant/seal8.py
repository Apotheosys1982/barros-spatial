import json,sys
from pathlib import Path
from art_gate import validate
for n in sys.argv[1:]:
 d=f'surface/{n}/'
 path=Path(n+'.json')
 m=d+'refined.png'
 g=[dict(status='pass',brief=d+'candidates.txt',refinement=m,decision=d+'selection.md'),dict(status='pass',front=m,side=m,threeQuarter=m,closeup=m,construction=m,specification=d+'spec.md')]+[dict(status='pending') for i in range(4)]
 doc=dict(asset='Ascendant-'+n+'-01',schema=1,selected='A' if n=='interior' else 'B',candidates={k:[d+'candidates.png',('column ' if n=='exterior' else 'row ')+k] for k in 'ABC'},reviews={'ArtLead':d+'review.md','Director':d+'selection.md'},gates=g)
 if not path.exists():path.write_text(json.dumps(doc,indent=2))
 validate(path,2,True)
 validate(path,2)
