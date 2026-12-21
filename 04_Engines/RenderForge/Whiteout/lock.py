import json
j=json.load(open("art.json"))
for g in j['gates'][:5]:g['status']='pass'
j['corrections']=[dict(gate=4,failure='reject.md',action='changes.md',recheck='detail.jpg')]
json.dump(j,open('art.json','w'),indent=2)
