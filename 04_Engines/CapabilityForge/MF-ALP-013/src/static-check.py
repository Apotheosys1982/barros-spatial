from urllib.request import urlopen,Request
from pathlib import Path as P
import hashlib,json
url=json.loads(P('proof/deploy.json').read_text())['url']+'/'
html=urlopen(url,timeout=30).read()
assert html==P('web/index.html').read_bytes()
assert b'og:image' in html and b'twitter:card' in html
evidence={'url':url,'html':hashlib.sha256(html).hexdigest(),'headers':{}}
for p in sorted(P('web').iterdir()):
 if p.name in ['_headers','index.html']:continue
 with urlopen(Request(url+p.name,method='HEAD'),timeout=30) as r:
  assert r.status==200
  info={'status':r.status,'type':r.headers.get('content-type'),'size':r.headers.get('content-length')}
  if info['size']:assert int(info['size'])==p.stat().st_size,(p,info)
  evidence['headers'][p.name]=info
P('proof/production.json').write_text(json.dumps(evidence,indent=2))
