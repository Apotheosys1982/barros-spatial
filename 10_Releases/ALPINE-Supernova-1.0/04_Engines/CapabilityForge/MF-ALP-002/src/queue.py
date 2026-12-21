from pathlib import Path
import subprocess,sys,json,time
components='body jacket pants helmet goggles boot binding glove'.split()
def run(action,key):
 subprocess.run([sys.executable,'src/jobs.py',action,key],check=True)
def stage(k):
 p=Path('proof/'+k+'.json')
 if p.exists():return json.loads(p.read_text())['status']
 if Path('proof/'+k+'.intent').exists():raise SystemExit('recover existing intent '+k)
 return None
for iteration in range(65):
 active=0
 for k in components:
  s=stage(k)
  if not s:
   if active>=3:break
   run('start',k)
  elif s=='success':
   if Path('archive/'+k+'.glb').exists():continue
   ex=k+'-glb'
   if not stage(ex):run('start',ex)
   elif stage(ex)!='success':run('poll',ex)
   if stage(ex)=='success':run('download',ex)
   elif stage(ex) in ('fail','cancel','expire'):raise SystemExit('check '+ex)
   continue
  elif s in ('fail','cancel','expire'):raise SystemExit('check '+k)
  else:run('poll',k)
  active+=1
 if all(Path('archive/'+k+'.glb').exists() for k in components):break
 time.sleep(18)
