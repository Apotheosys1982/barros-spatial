"""Read-only comparison of captured evidence, in matched film coordinates."""
from pathlib import Path
from PIL import Image
import numpy as np
import argparse, hashlib, json, os
os.chdir(Path(__file__).parent)
def sha(f):
 return hashlib.sha256(Path(f).read_bytes()).hexdigest()
def read(p):
 return json.loads(Path(p).read_text())
def y(f):
 return np.einsum('ijk,k->ij',np.asarray(Image.open(f).convert('RGB'),dtype='f4'),[.2126,.7152,.0722])
def regions(n):
 rec=read(n+'-path.json')['shots'][0]
 ref=y(n+'-path.png')
 rt=y(n+'-rt.png')
 if rec['crop']:
  x,j,w,h=rec['crop'];rt=rt[j:j+h,x:x+w]
 assert rt.shape==ref.shape
 assert abs(abs(rt-ref).mean()-rec['passes'][-1]['display_rt']['fine'])<.001
 h,w=rt.shape
 def measure(tag,x,j,u,v):
  a,b=rt[j:v,x:u],ref[j:v,x:u]
  return dict(region=tag,rect=[x,j,u,v],rt=round(float(a.mean()),3),path=round(float(b.mean()),3),mae=round(float(abs(a-b).mean()),3))
 data=[measure(f'cell{i}/{k}',i*w//4,k*h//4,(i+1)*w//4,(k+1)*h//4) for i in range(4) for k in range(4)]
 ordered=sorted(data,key=lambda a:-a['mae'])
 return dict(center=measure('middle half',w//4,h//4,3*w//4,3*h//4),worst_first=ordered)
p=argparse.ArgumentParser()
p.add_argument('suites',nargs='+',choices=['swatch','development','holdout'])
p.add_argument('--source',default='../Solace-V2.html')
a=p.parse_args()
for mode in a.suites:
 report={}
 for row in read(mode+'-results.json'):
  n=row['id']
  assert read(n+'-snapshot.json')['sourceHash']==row['build']
  if mode!='swatch':assert row['build']==sha(a.source)
  hashes=read('checkpoints/'+row['key']+'.json')
  assert all(sha(f)==h for f,h in hashes.items())
  report[n]=regions(n)
  print(n,report[n]['center'],report[n]['worst_first'][0])
 if mode=='holdout':
  flight=read('flight.json')
  assert flight['source']==sha(a.source)
  assert not flight['errors']
 Path(mode+'-regions.json').write_text(json.dumps(report,indent=2))
