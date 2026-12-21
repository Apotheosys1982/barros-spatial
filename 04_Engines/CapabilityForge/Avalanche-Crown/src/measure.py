# Sample only the test runner and its descendant processes. RSS includes shared mappings.
import time, subprocess, json,pathlib
pid=int(subprocess.check_output(['pgrep','-f','^node src/soak.mjs']).decode().strip())
f=pathlib.Path('proof/resident.json')
measure=[]
while True:
 rows=[list(map(int,r.split())) for r in subprocess.check_output(['ps','-axo','pid=,ppid=,rss='],text=True).splitlines() if r.strip()]
 if not any(p==pid for p,_,_ in rows):break
 ids={pid}
 while True:
  new=ids|{p for p,pp,_ in rows if pp in ids}
  if ids==new:break
  ids=new
 rss=[r for p,pp,r in rows if p in ids]
 measure.append(dict(utc=time.strftime('%FT%TZ',time.gmtime()),processes=len(ids),rssKiB=sum(rss),maxProcessKiB=max(rss)))
 f.write_text(json.dumps(measure,indent=2))
 time.sleep(5)
