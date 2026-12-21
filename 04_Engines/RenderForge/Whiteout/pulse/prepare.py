import json
j=json.load(open('art.json'))
j['candidates']['D']=['art/2-Photo-2.jpg','supplied framing, screen right'];j['selected']='D'
a,b,c,d,e,f=j['gates']
a.update(status='pass',refinement='art/1-Photo-1.jpg')
b.update(status='pass',front='art/5-Photo-5.jpg',side='art/2-Photo-2.jpg',threeQuarter='art/1-Photo-1.jpg',closeup='art/5-Photo-5.jpg',construction='art/1-Photo-1.jpg')
c.update(model='model.js');d.update(channels='model.js',texture='art/finish.webp')
json.dump(j,open('art.json','w'),indent=2)
