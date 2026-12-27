"""Negative controls. Never use synthetic pins for a real release."""
from pathlib import Path
import hashlib,json,sys,tempfile
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from inheritance import verify,REG
def fixture(root,order):
    def put(k,v):
        p=root/k;p.parent.mkdir(parents=True,exist_ok=True)
        p.write_text(json.dumps(v))
        return hashlib.sha256(p.read_bytes()).hexdigest()
    engine=order['assigned_engine']
    pin=put('mock.pkg','test')
    row=dict(artifact='mock.pkg',required=[],consumers=[])
    put(REG,{'engines':{engine:dict(status='bounded-evaluation',sha256=pin,qualifiedVersion='fixture',entry='entry',sourceHashes={'entry':pin})}})
    for i in ['one','two']:
        b=put(i+'.bin',i)
        r=put(i+'-baseline',i);put(i+'-test',i)
        put(i+'.json',dict(package=pin,inputs={'entry':pin},build=b))
        put(i+'.observation',dict(order=order['id'],revision=order['revision'],consumer=i,version='fixture',package=pin,build=b,executed=True,profile='native',comparisons=[dict(reference=i+'-baseline',result=i+'-test',before='same',after='same',acceptedHash=r)]))
        row['consumers'].append(dict(build=i+'.bin',consumer=i,observation=i+'.observation',resolution=i+'.json',approvedProfile='native'))
    put('09_Verification/receipts/'+order['id']+'.inheritance.json',dict(order=order['id'],revision=order['revision'],engines={engine:row}))
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as d:
        root=Path(d).resolve();order=dict(id='test',revision='1',assigned_engine='dummy')
        fixture(root,order);verify(root,order)
        controls=[('mock.pkg',None),('one.bin',None),('one-test',None),('one.observation','profile'),('one.observation','revision'),('one.observation','consumer'),('one.observation','executed'),('one.json','inputs')]
        for name,key in controls:
            f=root/name;v=json.loads(f.read_text())
            if key:v[key]=False
            else:v='tampered'
            f.write_text(json.dumps(v))
            try:verify(root,order)
            except (KeyError,ValueError,TypeError):pass
            else:raise AssertionError(name)
            fixture(root,order)
        print('eight negative controls rejected')
