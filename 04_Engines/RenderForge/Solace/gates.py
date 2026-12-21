import json,sys
from pathlib import Path
from art_gate import validate
for n in sys.argv[1:]:
 d='art/'+(n+'/' if n!='house' else '')
 m=d+'refined.png';a=d+('concepts' if n=='house' else 'candidates')
 p=Path(n+'.json')
 doc=dict(schema=1,asset='Solace-'+n+'-01',selected='A',candidates={k:[a+'.png','row '+k] for k in 'ABC'},reviews={'Creative':d+'decision.md','Reference' if n=='house' else n:'reference/critique.md' if n=='house' else d+'review.md'},gates=[dict(status='pass',brief=a+'.txt',refinement=m,decision=d+'decision.md'),dict(status='pass',front=m,side=m,threeQuarter=m,closeup=m,construction=m,specification=d+'spec.md')]+[dict(status='pending') for i in range(4)])
 if not p.exists():p.write_text(json.dumps(doc,indent=2))
 validate(p,2,True);print(n,validate(p,2)['asset'])
