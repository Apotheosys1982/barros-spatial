import json
j=json.load(open('../pulse/art.json'))
j['asset']='whiteout-frost-03'
a,b,c,d,e,f=j['gates']
a.update(refinement='art/hip.png')
b.update(front='art/focus.png',side='art/hip.png',threeQuarter='art/hip.png',closeup='art/hip.png',construction='art/focus.png')
for g in (c,d,e):g['status']='pending'
c['model']='view.js'
d.update(channels='view.js',texture='art/hip.png')
json.dump(j,open('art.json','w'),indent=2)
