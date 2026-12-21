# Register on outsole envelopes, account for reconstruction asymmetry within boot cuffs.
shoe={}
for s,foot in [(1,'Left'),(-1,'Right')]:
 sole=v[(s*v[:,0]>0)&(v[:,2]<.105)]
 center=(sole.min(0)+sole.max(0))/2
 offset=np.array([.194*s-center[0],-center[1],.035-sole[:,2].min()])
 frac=np.clip((.385-v[:,2])/.163,0,1)
 v+=(frac*frac*(3-2*frac)*(s*v[:,0]>0))[:,None]*offset
 shoe[foot]=dict(initial=sole.min(0).tolist()+sole.max(0).tolist(),correction=offset.tolist())
json.dump(shoe,open('proof/fitting.json','w'),indent=1)
# Keep the lower cuff seated inside the highback. Taper only the rear bulge.
cuff=np.clip((v[:,2]-.105)/.07,0,1)*np.clip((.392-v[:,2])/.118,0,1)
v[:,1]-=np.maximum(0,v[:,1]-.067)*.62*cuff
