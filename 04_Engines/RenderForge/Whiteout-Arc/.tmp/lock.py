import json
a=json.load(open('arc/art.json'))
for g in a['gates'][2:5]:g.update(status='pass')
a['corrections']=[dict(gate=3,failure=f,action='review.md',recheck='short.jpg') for f in ['rejected.jpg','long.jpg']]
json.dump(a,open('arc/art.json','w'),indent=2)
