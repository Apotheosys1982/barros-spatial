from pathlib import Path as P
import json,hashlib
def read(f):return json.loads(P('proof/'+f+'.json').read_text())
d=json.loads(P('scope.json').read_text())
hashes={n:dict(bytes=P(n).stat().st_size,sha256=hashlib.sha256(P(n).read_bytes()).hexdigest()) for n in [*d['pinned'],'Slow.mp4','Throw.mp4','proof/throw-strip.jpg','proof/before-after.jpg','proof/overview.jpg']}
routes={}
for key in ['loop','phone/mission']:
 r=read(key)
 assert r['final']['mode']=='win'
 routes[key]=dict(info=r['info'],frames=r['frames'],results={k:r['final'][k] for k in ['mode','jumps','repairs','lost','wrecks']})
assert 'Clean field and single-file build identical' in P('proof/clean.log').read_text()
web=sum(f.stat().st_size for f in P('../../../10_Releases/Whiteout-Ashera/public').iterdir())
P('BLACKBOX.json').write_text(json.dumps(dict(order=d['order'],release='local only',operator='pending',physicalPhone='untested',hashes=hashes,mobileBytes=web,offlineRoutes=routes,mesh=read('hand'),field=read('orb'),animation=read('flow'),grips=read('grip'),upperViewsIdentical=all(P('grip/'+n+'.jpg').read_bytes()==P('follow/'+n+'.jpg').read_bytes() for n in ['reset','open']),clean=True),indent=2))
print(routes,web)
