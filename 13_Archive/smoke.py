"""Run the preserved ALPINE tests on eight verified remote files without a disk checkout."""
import io, json, subprocess, tarfile, hashlib
from pathlib import Path
from compression import zstd
import restore

def run(m):
    base='04_Engines/CapabilityForge/'
    current=base+'Continuous-Air-154'
    source=[base+p+'/local/sim.mjs' for p in ('Continuous-Air-154','Heel-Grabs-153','Trick-Pad-151','Trick-Pad-152')]
    tests=[current+'/src/'+p+'.mjs' for p in ('continuity','overlap','heels-test','pad-test')]
    subset={**m,'files':{k:m['files'][k] for k in source+tests},'links':{},'dirs':[]}
    blobs={h:bytearray() for n,h,mode in subset['files'].values()}
    def grab(a):
        data=restore.fetch(a)
        with zstd.ZstdFile(io.BytesIO(data)) as stream,tarfile.open(fileobj=stream,mode='r|') as tar:
            for item in tar:
                h,pos=item.name.split('.')
                if h in blobs:
                    if int(pos)!=len(blobs[h]):raise ValueError('offset')
                    with tar.extractfile(item) as f:blobs[h].extend(f.read())
        return data
    result=restore.restore(subset,fetcher=grab)
    content={}
    for k,(n,h,mode) in subset['files'].items():
        if hashlib.sha256(blobs[h]).hexdigest()!=h:raise ValueError(k)
        content[k]=blobs[h].decode()
    # Imports resolve only to the fetched modules, Node assertions and a memory writer.
    js="""
    import vm from 'node:vm'
    import assert from 'node:assert/strict'
    import path from 'node:path'
    import fs from 'node:fs'
    const {content,tests}=JSON.parse(fs.readFileSync(0,'utf8')), output={}
    for (const id of tests) {
      const modules=new Map()
      const context=vm.createContext({console:{log(){}}, TextDecoder, TextEncoder, Buffer, performance})
      const writer={writeFileSync(p,b){output[p]=JSON.parse(b)}}
      function load(k) {
        if(modules.has(k))return modules.get(k)
        let m
        if(k==='node:assert/strict'||k==='node:fs'){
          m=new vm.SyntheticModule(['default'],function(){this.setExport('default',k==='node:fs'?writer:assert)},{context,identifier:k})
        }else{
          if(!Object.hasOwn(content,k))throw Error(k)
          m=new vm.SourceTextModule(content[k],{context,identifier:k})
        }
        modules.set(k,m);return m
      }
      const m=load(id)
      await m.link((s,r)=>load(s.startsWith('node:')?s:path.posix.join(path.posix.dirname(r.identifier),s)))
      await m.evaluate()
    }
    console.log(JSON.stringify(output))
    """
    r=subprocess.run(['node','--experimental-vm-modules','--input-type=module','-e',js],input=json.dumps(dict(content=content,tests=tests)),text=True,capture_output=True,timeout=360)
    if r.returncode:raise RuntimeError(r.stderr[-1200:])
    reports=json.loads(r.stdout)
    if len(reports)!=4:raise ValueError('Missing test report')
    return dict(method='Local in-memory ALPINE smoke check on freshly streamed simulation modules. Filesystem report writes captured in memory. No clean host build.',node=subprocess.check_output(['node','-v'],text=True).strip(),retrieval=result,tests=tests,results=reports)

if __name__=='__main__':
    d=Path(__file__).resolve().parent
    raw=(d/'manifest.json').read_bytes()
    if restore.sha(raw)!=json.loads((d/'full-recovery.json').read_text())['manifest_sha256']:raise ValueError('manifest')
    m=json.loads(raw)
    print(json.dumps(run(m),indent=2))
