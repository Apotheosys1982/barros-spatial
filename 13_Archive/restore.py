#!/usr/bin/env python3
"""Stream a BARROS Spatial release into a fresh folder, or verify without writing files."""
import argparse,hashlib,io,json,os,shutil,tarfile,time,urllib.parse
from pathlib import Path
from compression import zstd
from http.client import HTTPSConnection,HTTPException

HERE=Path(__file__).resolve().parent
REPO='Apotheosys1982/barros-spatial'
TAG='spatial-2026-12-20'

def sha(data):return hashlib.sha256(data).hexdigest()
def asset_url(item):
    return f"https://github.com/{REPO}/releases/download/{TAG}/"+urllib.parse.quote(item['name'],safe='')

def fetch(item):
    # Use the public release URL. No local credential or API quota is required.
    for attempt in range(6):
        try:
            url=asset_url(item)
            for _ in range(4):
                u=urllib.parse.urlsplit(url)
                if u.scheme!='https' or not (u.hostname=='github.com' or (u.hostname or '').endswith(('.githubusercontent.com','.github.com'))):
                    raise ValueError('Unexpected asset host')
                c=HTTPSConnection(u.hostname,timeout=120)
                try:
                    c.request('GET',u.path+('?'+u.query if u.query else ''),headers={'User-Agent':'BARROS-Spatial'})
                    r=c.getresponse()
                    if r.status in (301,302,303,307,308):
                        url=urllib.parse.urljoin(url,r.getheader('location'))
                        continue
                    if r.status!=200:raise OSError('GitHub status '+str(r.status))
                    data=r.read(item['size']+1)
                finally:
                    c.close()
                if len(data)!=item['size'] or 'sha256:'+sha(data)!=item['digest']:raise ValueError('Asset hash mismatch')
                return data
            raise ValueError('Too many redirects')
        except (OSError,ValueError,HTTPException) as e:
            if attempt==5:raise RuntimeError('Cannot fetch '+item['name']+' ('+type(e).__name__+')') from None
            time.sleep(3+attempt*4)
def safe(k):
    if not k or any(t.lower() in ('','.','..','.git') for t in k.split('/')):raise ValueError('Unsafe name')
    return Path(k)
def restore(index,dest=None,prefix='',fetcher=fetch):
    files,links,dirs=index['files'],index['links'],index['dirs']
    def selected(k):return k==prefix or k.startswith(prefix+'/') or not prefix
    wanted={}
    for k,(n,h,m) in files.items():
        if selected(k):wanted.setdefault(h,[]).append((safe(k),n,m))
    if not wanted:raise ValueError('No files match this prefix')
    if dest:
        dest.mkdir(parents=True,exist_ok=True)
        if any(dest.iterdir()):raise ValueError('Use a new, empty directory')
        for k in dirs:
            if selected(k):(dest/safe(k)).mkdir(parents=True,exist_ok=True)
    done=set();used=0;amount=0;current=None;handle=None
    for pack in index['assets']:
        if not any(h in wanted for h in pack['members']):continue
        data=fetcher(pack)
        used+=1;amount+=len(data)
        print('Checked',pack['name'],flush=True)
        observed=[]
        with zstd.ZstdFile(io.BytesIO(data)) as stream,tarfile.open(fileobj=stream,mode='r|',bufsize=262144) as tar:
            for member in tar:
                if not member.isfile():raise ValueError('Unexpected entry')
                h,offset=member.name.split('.')
                observed.append(h)
                if h not in wanted:continue
                p,n,mode=wanted[h][0]
                if current is None:
                    if h in done:raise ValueError('Duplicate blob')
                    current=h;hasher=hashlib.sha256();size=0
                    if dest:
                        (dest/p).parent.mkdir(parents=True,exist_ok=True)
                        handle=(dest/p).open('xb')
                if current!=h or int(offset)!=size:raise ValueError('Missing segment')
                with tar.extractfile(member) as src:
                    for b in iter(lambda:src.read(1024*1024),b''):
                        size+=len(b);hasher.update(b)
                        if handle:handle.write(b)
                if size>n:raise ValueError('Bad length')
                if size==n:
                    if hasher.hexdigest()!=h:raise ValueError('Content mismatch '+str(p))
                    if handle:
                        handle.close();handle=None
                        for other,ln,perm in wanted[h][1:]:
                            if n!=ln:raise ValueError('Alias size')
                            (dest/other).parent.mkdir(parents=True,exist_ok=True)
                            shutil.copyfile(dest/p,dest/other)
                            (dest/other).chmod(perm&0o777)
                        (dest/p).chmod(mode&0o777)
                    done.add(h);current=None
        if observed!=pack['members']:raise ValueError('Member index mismatch')
        del data
    if wanted.keys()!=done:raise ValueError('Missing content')
    for k,target in links.items():
        if not selected(k):continue
        if os.path.isabs(target) or os.path.normpath(os.path.join(os.path.dirname(k),target)).split('/')[0]=='..':
            raise ValueError('External link '+k)
        if dest:
            p=dest/safe(k);p.parent.mkdir(parents=True,exist_ok=True);p.symlink_to(target)
    return dict(files=sum(map(len,wanted.values())),distinct=len(done),assets=used,downloaded=amount,
                logical_bytes=sum(n for a in wanted.values() for _,n,_ in a))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    g=p.add_mutually_exclusive_group(required=True)
    g.add_argument('--to',type=Path)
    g.add_argument('--verify',action='store_true')
    p.add_argument('--prefix',default='')
    args=p.parse_args()
    print(json.dumps(restore(json.loads((HERE/'manifest.json').read_text()),args.to,args.prefix.rstrip('/')),indent=2))
