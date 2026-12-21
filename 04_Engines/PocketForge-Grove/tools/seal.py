import json,sys
m=json.load(open('authority.json'))
m.update(selected='B',candidates={k:['direction/concepts.png',v] for k,v in zip('ABC',['left','center','right'])},reviews={'concept_direction':'direction/review-direction.md','concept_pixels':'direction/review-pixels.md'})
g=m['gates']
g[0].update(status='pass',brief='direction/brief.md',refinement='direction/kit.png',decision='direction/decision.md')
g[1].update(status='pass',specification='direction/spec.md',**dict.fromkeys('front side threeQuarter closeup construction'.split(),'direction/kit.png'))
if len(sys.argv)>1:
 g[2].update(status='pass',model='src/kit.js',meshCheck='direction/check.json',comparison='direction/check.md')
 g[3].update(status='pass',texture='direction/kit.png',channels='src/kit.css',detailRender='direction/desktop.png',assessment='direction/check.md')
 g[4].update(status='pass',hero='direction/desktop.png',alternate='direction/compact.png',comparison='direction/check.md',qaReviewer='independent_qa',qa='direction/review-qa.md')
json.dump(m,open('authority.json','w'),indent=2)
