import json,hashlib
from pathlib import Path as P
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
paths=['../Whiteout-Ridge/WHITEOUT.html','../Whiteout-Ridge/WHITEOUT-source.zip','../Whiteout-Ridge/BLACKBOX.json','../Photo/Arroyo.html','../Ascendant/Aether.html','../V2/Continuity.html','../../../10_Releases/Whiteout-Netlify-Ridge/deploy.json']+[str(p) for p in P('../../../10_Releases/Whiteout-Netlify-Ridge/public').iterdir()]
if not P('baseline.json').exists():
 for p in paths:assert P(p).is_file(),p
 P('baseline.json').write_text(json.dumps({p:sha(P(p)) for p in paths},indent=2))
for p,h in json.load(open('baseline.json')).items():assert sha(P(p))==h,p
print('Preserved',len(paths),'files')
