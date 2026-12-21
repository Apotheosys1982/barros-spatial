exec(open("src/profile.py").read().split(" for h in")[0]+'''
 for h in [.10,.19,.30,.39,.47,.55,.65,.72,.78,.82,.88,.94]:
  l=q[(abs(q[:,2]-h)<.008)]
  split=.24 if key=='jacket' else .12
  print('%2d'%(h*100),end=' ')
  for group in [l[abs(l[:,0])<split],l[l[:,0]>split],l[l[:,0]<-split]]:
   if len(group):print(' '.join('%d'%i for i in np.round(100*np.r_[group.min(0)[:2],group.max(0)[:2]])),end=' / ')
  print()
''')
