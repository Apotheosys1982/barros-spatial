from fit import *
for k in sys.argv[1:]:
 reg=registration(k)
 p,d=read('lab/atlas/'+k+'.glb')
 a=world(p,reg)
 x,y,z=a.T
 print(k,'free arm',a[(y>.75)&(abs(z)>.56)].mean(0).round(2))
 for c in [-.58,.58,-.07,.07]:
  section=a[(y<.17)&(abs(z-c)<.04)]
  print(c,'board x,y',section[:,:2].min(0).round(3),section[:,:2].max(0).round(3))
 for h in [.12,.23,.38,.53,.68,.82,.96,1.06,1.24]:
  q=a[(abs(y-h)<.04)&(abs(z)<.41)]
  if len(q):print(h,'back',q[q[:,0]<q[:,0].min()+.06].mean(0).round(2),'median',np.median(q,0).round(2))
