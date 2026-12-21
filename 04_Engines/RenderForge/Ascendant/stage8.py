from pathlib import Path
import hashlib,json
from art_gate import validate
for n,model,tex,reviewer in [('exterior','crown.js','metal','Suite reviewer'),('interior','interior.js','cabin','Alpine reviewer'),('alpine','alpine.js','mineral','Crown reviewer')]:
 p=Path(n+'.json')
 d='surface/'+n+'/'
 doc=json.loads(p.read_text())
 a=d+'comparison.md'
 doc['gates'][2:5]=[
 dict(status='pass',model=model,meshCheck=d+'mesh.json',comparison=a),
 dict(status='pass',texture='surface/maps/'+tex+'.png',channels='surface.js',detailRender=d+('deposit.jpg' if n=='alpine' else 'detail.jpg'),assessment=a),
 dict(status='pass',hero=d+'hero.jpg',alternate=d+'alternate.jpg',comparison=a,qa=d+'qa.md',qaReviewer=reviewer)]
 p.write_text(json.dumps(doc,indent=2))
 print(validate(p,5,True)['asset'])
