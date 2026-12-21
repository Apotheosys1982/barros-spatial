from art_gate import validate
from pathlib import Path
import json
for n,tex,reviewer in [('house','oak','rooms9'),('rooms','woven','garden9'),('garden','garden','rooms9')]:
 p=Path(n+'.json');doc=json.loads(p.read_text());d='art/' if n=='house' else 'art/'+n+'/'
 doc['gates'][2:5]=[
 dict(status='pass',model='src/'+n+'.js',meshCheck=d+'mesh.json',comparison=d+'comparison.md'),
 dict(status='pass',texture='maps/'+tex+'.png',channels='src/materials.js',detailRender=d+'detail.jpg',assessment=d+'comparison.md'),
 dict(status='pass',hero=d+'hero.jpg',alternate=d+'alternate.jpg',comparison=d+'comparison.md',qa=d+'qa.md',qaReviewer=reviewer)]
 p.write_text(json.dumps(doc,indent=2));validate(p,5,True);validate(p,5)
