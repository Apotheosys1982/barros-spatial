import json,pathlib as pl
P=pl.Path
d=json.loads(P('art-template.json').read_text())
d.update(asset='Supernova-Weddle-held-008',candidates=dict(A=['art/hero.jpg','elbow high over tail'],B=['art/aerial.jpg','compact lateral reach'],C=['art/concept.jpg','long balance line in lower right jump']),selected='C',reviews={'silhouette':'art/silhouette.md','garment-construction':'art/seams.md'})
d['gates'][:2]=[dict(status='pass',brief='art/brief.md',decision='art/selection.md',refinement='art/Weddle.png'),dict(status='pass',front='art/front.png',side='art/side.png',threeQuarter='art/back.png',closeup='art/sleeve.png',construction='art/components.jpg',specification='art/spec.md')]
for i in range(2,6):d['gates'][i]={'status':'pending'}
P('art.json').write_text(json.dumps(d,indent=2))
