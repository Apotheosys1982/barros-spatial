import json,statistics as st,sys
def rows(n):return json.load(open('evidence/'+n+'-probe.json'))
for n in sys.argv[1:]:
 for a in rows(n):
  if a['off']:continue
  print(a['name'],a['riders'],a['passes'],a['lights'], ' '.join(k+'='+str(round(st.mean(x.get(k,0) for x in a['samples']),2)) for k in 'cpu render gpu wild navigation pool deck director decision path sports pose interact party cabins'.split()))
