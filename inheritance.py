"""Release preflight. Evidence must come from independent build and runtime observers."""
from pathlib import Path
import hashlib,json,sys,os,tempfile,shutil

REG='03_Registries/spatial-components.json'
def require(test,msg):
    if not test: raise ValueError(msg)
def sha(p):
    digest=hashlib.sha256()
    with p.open('rb') as stream:
        for part in iter(lambda:stream.read(1<<20),b''):digest.update(part)
    return digest.hexdigest()
def file(root,path):
    p=root/path
    require(not Path(path).is_absolute() and p.resolve()==p and p.is_relative_to(root) and p.is_file() and p.stat().st_size,'Outside, linked or missing file')
    return p
def read(p):
    def unique(pairs):
        require(len(dict(pairs))==len(pairs),'Duplicate keys')
        return dict(pairs)
    return json.loads(p.read_bytes(),object_pairs_hook=unique)
def cache(root,name,source,destination):
    row=read(root/REG)['engines'][name]
    require(row['status']=='bounded-evaluation','Not independently packaged')
    target=destination/row['sha256']
    destination.mkdir(parents=True,exist_ok=True)
    if not target.exists():
        with tempfile.TemporaryDirectory(dir=destination) as d:
            new=Path(d)/'package'
            shutil.copyfile(source,new)
            require(sha(new)==row['sha256'],'Bad acquisition')
            os.replace(new,target)
    require(not target.is_symlink() and sha(target)==row['sha256'],'Cache drift')
    return target
def verify(root,order):
    reg=read(root/REG)['engines']
    path='09_Verification/receipts/'+order['id']+'.inheritance.json'
    data=read(file(root,path))
    require(data['order']==order['id'] and data['revision']==order['revision'],'Stale work order')
    require(data['engines'] and order['assigned_engine'] in data['engines'],'Missing primary engine')
    for key,record in data['engines'].items():
        pin=reg[key]
        require(pin['status']=='bounded-evaluation','Unqualified dependency. Qualify at owner before propagation.')
        require(sha(file(root,record['artifact']))==pin['sha256'],'Wrong engine')
        ids=set()
        outputs=set()
        for trial in record['consumers']:
            observer=read(file(root,trial['observation']))
            artifact=file(root,trial['build'])
            require(observer['order']==data['order'] and observer['revision']==data['revision'],'Stale observation')
            require(observer['version']==pin['qualifiedVersion'] and observer['package']==pin['sha256'],'Runtime substitution')
            require(observer['build']==sha(artifact) and observer['executed'] is True,'Runtime proof missing')
            mapping=read(file(root,trial['resolution']))
            require(mapping['build']==observer['build'] and mapping['package']==pin['sha256'],'Mismatched build graph')
            for src in record['required']+[pin['entry']]:
                require(mapping['inputs'][src]==pin['sourceHashes'][src],'Source mismatch')
            require(observer['profile']==trial['approvedProfile'] and observer['profile'],'Profile regression')
            require(observer['consumer']==trial['consumer'] and observer['consumer'],'Wrong consumer')
            samples=observer['comparisons']
            require(samples,'No comparisons')
            for sample in samples:
                control=file(root,sample['reference'])
                actual=file(root,sample['result'])
                require(control!=actual and not control.samefile(actual),'Reused reference')
                require(sample['before']==sample['after'] and sample['before'],'Mismatched settings')
                require(sha(control)==sample['acceptedHash']==sha(actual),'Output changed. Independent review required.')
            ids.add(observer['consumer']);outputs.add(observer['build'])
        require(len(ids)>=2 and len(outputs)>=2,'Two distinct consumer builds required')
    return True
if __name__=='__main__':
    root=Path(__file__).resolve().parent
    if sys.argv[1]=='cache':
        print(cache(root,sys.argv[2],Path(sys.argv[3]),Path(sys.argv[4])))
    elif sys.argv[1]=='verify':
        verify(root,read(Path(sys.argv[2])))
        print('Verified supplied evidence. Separate release authorization remains required.')
    else:raise SystemExit('cache ENGINE SOURCE DIRECTORY | verify WORK_ORDER')
