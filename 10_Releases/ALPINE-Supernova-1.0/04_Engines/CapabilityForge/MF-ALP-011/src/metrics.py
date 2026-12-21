from fit import *
d=load('proof/measurements.json')
for id in ('shellRadius','deckWidth','bootSection','bootZ','hood','garment','links','gloves'):
 print(id)
 for label in ('before','after'):
  a=np.array([g for e in d.values() for g in e[label][id] if g is not None]) if id=='gloves' else np.array([e[label][id] for e in d.values()])
  print(label,*[np.round(x*100,1) for x in [a.min(0),a.max(0),a.std(0)]])
