import json
p='authority.json'
d=json.load(open(p))
g=d['gates']
g[2]=dict(status='pass',model='assets/Canonical.blend',meshCheck='proof/mesh.json',comparison='geometry.md')
g[3]=dict(status='pass',texture='art/deck.png',channels='src/master.py',detailRender='proof/run--23-197.jpg',assessment='material.md')
g[4]=dict(status='pass',hero='proof/Turnaround.jpg',alternate='proof/Sequence.jpg',comparison='match.md',qaReviewer='independent_qa',qa='art/qa.md')
json.dump(d,open(p,'w'),indent=2)
