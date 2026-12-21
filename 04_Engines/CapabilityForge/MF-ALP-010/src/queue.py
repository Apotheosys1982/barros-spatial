from pathlib import Path as P
import subprocess as s,sys,time,json,os
ids='P01 P03 G01 G02 P02 P04 P05 P07 P08 P09 P10'.split()
assert len(ids)==len(set(ids))==11
os.umask(0o077)
def status(k):
 p=P('proof/'+k+'.json')
 return json.loads(p.read_text())['status'] if p.exists() else ('recover' if p.with_suffix('.intent').exists() else 'todo')
def job(cmd,*keys):
 if keys:s.run([sys.executable,'src/jobs.py',cmd,*keys],check=True)
def done(k):return status(k) in ['success','fail','cancel','expire']
for _ in range(120):
 print(time.strftime('%H:%M:%S'),flush=True)
 for k in ids+[i+'-glb' for i in ids]:
  if status(k)=='recover':job('recover',k)
 active=[i for i in ids if status(i)!='todo' and not done(i)]
 job('poll',*active)
 slots=3-len([i for i in active if not done(i)])
 if slots>0:
  job('start',*[i for i in ids if status(i)=='todo'][:slots])
 ready=[i+'-glb' for i in ids if status(i)=='success']
 job('poll',*[i for i in ready if status(i)!='todo' and not done(i)])
 for k in ready:
  if status(k)=='todo':job('start',k)
  if status(k)=='success' and not P('archive/'+k.split('-')[0]+'.glb').exists():job('download',k)
 if all(done(i) for i in ids+ready):break
 time.sleep(34)
