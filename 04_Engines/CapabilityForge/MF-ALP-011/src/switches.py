from fit import *
a=load('proof/qa.json')['switches']
rows=[]
for (s,first),(t,second) in zip(a,a[1:]):
 row=dict(tick=t,pair=first+'-'+second)
 for label in ('before','after'):
  p,q=[np.fromfile(f'local/{label}-{i}.v','<f4').reshape(-1,3) for i in [t-1,t]]
  v=np.hstack([cKDTree(y).query(x,workers=2)[0] for x,y in [(p,q),(q,p)]])*1000
  row[label]=[float(round(x,2)) for x in [v.mean(),np.percentile(v,95)]]
 rows.append(row)
for label in ['before','after']:
 data=np.array([row[label] for row in rows]);print(label,'mean',data.mean(0),'median',np.median(data,axis=0),'worst',data.max(0))
print('improve',sum(r['before'][0]>r['after'][0] for r in rows),'/',len(rows))
print(sorted(rows,key=lambda r:-r['after'][1])[:3])
P('proof/switches.json').write_text(json.dumps(rows,indent=2))
