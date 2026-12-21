import json
from pathlib import Path
f=Path('art.json')
a=json.loads(f.read_text())
a['gates'][2:]=[
 dict(status='pass',model='src/art.js',meshCheck='study/mesh.json',comparison='study/model.md'),
 dict(status='pass',texture='study/textures.png',channels='src/art.js',detailRender='study/detail.jpg',assessment='study/materials.md'),
 dict(status='pass',hero='study/hero.jpg',alternate='study/alt.jpg',comparison='study/match.md',qaReviewer='independent_qa',qa='study/qa.md'),
 dict(status='pending',playable='dist/Lanternwood.html',room='evidence/village.jpg',performance='evidence/sustained.json',assessment='Measurements.md',operatorApproval='operator.md')]
a['corrections']=[dict(gate=5,failure='study/rejected-'+i+'.jpg',action='study/model.md',recheck='study/'+j+'.jpg') for i,j in [('01','hero'),('bridge','n-48'),('door','glass')]]
f.write_text(json.dumps(a,indent=2))
