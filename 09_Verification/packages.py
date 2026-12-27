"""Independently verify the registry against actual GitHub release tarballs.

Run with a private cache directory containing the downloaded .tgz files.
This does not prove application execution.
"""
import hashlib,json,pathlib,sys,tarfile,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from inheritance import cache,read,REG,require,sha

def verify(owner,pin,folder):
    src=folder/pin['url'].split('/')[-1]
    require(sha(src)==pin['sha256'],'Artifact differs from pinned release')
    with tarfile.open(src,'r:gz') as tar:
        members=tar.getmembers()
        names={p.name for p in members}
        require(len(names)==len(members),'Duplicate member')
        require(all(m.isfile() and m.name.startswith('package/') and '..' not in Path(m.name).parts for m in members),'Unexpected path or link')
        def data(name):return tar.extractfile('package/'+name).read()
        package=json.loads(data('package.json'))
        require(package['name']==pin['package'] and package['version']==pin['qualifiedVersion'],'Unexpected package identity')
        require(package.get('dependencies',{})==pin['dependencies'],'Dependency drift')
        code={n[8:]:hashlib.sha256(data(n[8:])).hexdigest() for n in names if n.startswith(('package/src/','package/kit/','package/native/'))}
        require(code==pin['sourceHashes'] and pin['entry'] in code,'Missing, changed or unregistered source')
        print(owner,pin['qualifiedVersion'],len(code),'implementation files verified')
    with tempfile.TemporaryDirectory() as d:
        path=cache(ROOT,owner,src,Path(d))
        require(cache(ROOT,owner,src,Path(d))==path,'Cache miss')
        path.write_bytes(b'drift')
        try:cache(ROOT,owner,src,Path(d))
        except ValueError:return
        raise ValueError('Corrupt cache accepted')

if __name__=='__main__':
    engines=read(ROOT/REG)['engines']
    for name,pin in engines.items():
        if pin['status']=='bounded-evaluation':verify(name,pin,Path(sys.argv[1]))
