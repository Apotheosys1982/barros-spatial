from fit import *
for k in sys.argv[1:]:
 reg=registration(k)
 p,d=read('lab/atlas/'+k+'.glb')
 a=world(p,reg)
 print(k,'HEIGHT',a.max(0),'arm at',(a[(a[:,1]>.7)&(abs(a[:,2])>.56)]).mean(0))
 for h in [.05,.12,.23,.42,.55,.75,.9,1.1,1.25]:
  q=a[abs(a[:,1]-h)<.03]
  if len(q):print(h,' xz',q[:,[0,2]].min(0).round(2),q[:,[0,2]].max(0).round(2))
 for c in [2,0]:
  g=np.histogram2d(a[:,1],a[:,c],bins=[19,48],range=[[0,1.52],[-.96,.96]])[0]
  for r in g[::-1]:print(''.join(' .:-=+*#@'[min(8,int(np.log1p(t)*1.4))] for t in r))
