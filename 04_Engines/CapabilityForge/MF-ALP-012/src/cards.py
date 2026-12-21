from pathlib import Path as P
import urllib.request as req, json,hashlib
from html.parser import HTMLParser
url=json.loads(P('proof/deploy.json').read_text())['url']+'/'
class Meta(HTMLParser):
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta':data[a.get('property',a.get('name'))]=a.get('content')
  if tag=='link' and a.get('rel')=='canonical':data['canonical']=a.get('href')
out={}
for agent in ['Twitterbot/1.0','facebookexternalhit/1.1']:
 data={}
 with req.urlopen(req.Request(url,headers={'User-Agent':agent}),timeout=25) as res:
  raw=res.read()
  assert res.status==200 and raw==P('web/index.html').read_bytes()
  Meta().feed(raw.decode())
 assert data['canonical']==data['og:url']==url and data['twitter:card']=='summary_large_image'
 assert data['og:image']==data['twitter:image']==url+'alpine-card.jpg'
 with req.urlopen(req.Request(data['og:image'],headers={'User-Agent':agent}),timeout=25) as res:
  assert res.headers.get_content_type()=='image/jpeg' and res.read()==P('web/alpine-card.jpg').read_bytes()
 out[agent]={k:v for k,v in data.items() if k and k.startswith(('og:','twitter:'))}
P('proof/social.json').write_text(json.dumps(out,indent=2))
print('Both crawler identities fetched matching public HTML and JPEG.')
