from pathlib import Path
import time,subprocess,json,sys
p=Path('lab/proof')
def read(*args):
 try:return subprocess.check_output(args,text=True,stderr=subprocess.DEVNULL,timeout=4).strip()
 except Exception:return 'unavailable'
def sample():
 rows={}
 for l in read('ps','-ax','-o','pid=,ppid=,rss=').splitlines():
  try:pid,ppid,kb=map(int,l.split())
  except ValueError:continue
  rows[pid]=(ppid,kb)
 selected={proc.pid}
 for _ in range(10):
  more={pid for pid,(parent,rss) in rows.items() if parent in selected}-selected
  if not more:break
  selected|=more
 return dict(ts=time.time(),rssKiB=sum(rows[k][1] for k in selected if k in rows),largestKiB=max([rows[k][1] for k in selected if k in rows]+[0]),processes=len(selected))
dur=int(sys.argv[1])
log=p/('host-'+str(dur)+'.jsonl')
with log.open('w') as f:
 proc=subprocess.Popen(['node','tools/bench.mjs',str(dur),'1280'],cwd='lab')
 count=0
 while proc.poll() is None:
  s=sample()
  if count%15==0:
   s.update(power=read('pmset','-g','batt'),thermal=read('pmset','-g','therm'),lowPower=[l for l in read('pmset','-g').splitlines() if 'lowpowermode' in l])
  f.write(json.dumps(s)+'\n');f.flush();count+=1;time.sleep(2)
 sys.exit(proc.returncode)
