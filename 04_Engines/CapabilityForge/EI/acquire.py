"""Read-only upstream intelligence. No remotely supplied commands are run."""
import json,re,subprocess,sys,datetime,hashlib
from pathlib import Path
from urllib.parse import urlencode
import os
os.chdir(Path(__file__).resolve().parent)
def save(name,data):
    Path(name).write_text(json.dumps(data,indent=2)+'\n')
def read(name):
    return json.loads(Path(name).read_text())
def digest(name):
    return hashlib.sha256(Path(name).read_bytes()).hexdigest()
def fetch(url):
    return json.loads(subprocess.check_output(['curl','-fsS','--max-time','12',url]))
def discover(query):
    rows=fetch('https://api.github.com/search/repositories?'+urlencode(dict(q=query+' archived:false',per_page=5)))['items']
    inbox=read('inbox.json') if Path('inbox.json').exists() else {}
    for r in rows:
        if r['html_url'] not in {v['source'] for v in read('registry.json').values()}:
            inbox.setdefault(r['html_url'],dict(stage='discovered',query=query,license_hint=(r.get('license') or {}).get('spdx_id'),updated=r['updated_at']))
    save('inbox.json',inbox)
def watch():
    out={'time':datetime.datetime.now(datetime.timezone.utc).isoformat()}
    for key,r in read('registry.json').items():
        if 'npm' not in r: continue
        try:
            v=fetch('https://registry.npmjs.org/'+r['npm'].replace('/','%2f')+'/latest')['version']
            out[key]=dict(latest=v,decision='review drift' if v!=r['version'] else 'unchanged')
        except Exception as e: out[key]=dict(error=str(e))
    save('evidence/watch.json',out)
def gate():
    baseline=read('manifest.json')
    for name,h in baseline['pins'].items():
        if digest(name)!=h: raise ValueError('Review changed input '+name)
    for folder in ['lab','hyper']:
        for key,row in read(folder+'/package-lock.json')['packages'].items():
            if key and (not row.get('resolved','').startswith('https://registry.npmjs.org/') or not row.get('integrity','').startswith('sha512-')):
                raise ValueError('Unreviewed origin or digest '+key)
def test():
    gate()
    subprocess.run(['node','test.js'],cwd='lab',check=True)
    lines=subprocess.check_output(['ffmpeg','-v','error','-i','hyper/demo.mp4','-f','framemd5','-'],text=True).splitlines()
    hashes=[line.split(',')[-1] for line in lines if not line.startswith('#')]
    if len(hashes)!=72 or len(set(hashes))!=72: raise ValueError('Motion regression')
    print('Offline interaction and 72 unique decoded frames passed')
if __name__=='__main__':
    if sys.argv[1:] and sys.argv[1]=='discover' and len(sys.argv)==3: discover(sys.argv[2])
    elif sys.argv[1:] == ['restore']:
        gate()
        for folder in ['lab','hyper']: subprocess.run(['npm','ci','--ignore-scripts','--no-fund','--no-audit'],cwd=folder,check=True)
    elif sys.argv[1:] in (['watch'],['gate'],['test']): globals()[sys.argv[1]]()
    else: sys.exit('discover "query" | watch | gate | restore | test')
