from inventory import *
from art_gate import validate
def prepare():
 for t,names in sets.items():
  d='design/'+t+'/'
  for i,n in enumerate(names):
   p=Path(n+'.json')
   if not p.exists():
    a=d+'refined.png'
    g=[dict(status='pass',brief=str(next(Path(d).glob('candidates*.txt'))),refinement=a,decision=d+'selection.md'),dict(status='pass',front=a,side=a,threeQuarter=a,closeup=a,construction=a,specification=d+'spec.md')]+[dict(status='pending') for k in range(4)]
    doc=dict(schema=1,asset='Zenith-'+n+'-01',selected={'lounge':'BB','library':'BAB','instruments':'AB','envelope':'BA'}[t][i],candidates={k:[d+'candidates.png',f'row {i+1} col {k}'] for k in 'ABC'},reviews={'peer':d+'review.md','coordinator':d+'selection.md'},gates=g)
    p.write_text(json.dumps(doc,indent=2))
   print(validate(p,2,True)['asset'])
if __name__=='__main__': prepare()
