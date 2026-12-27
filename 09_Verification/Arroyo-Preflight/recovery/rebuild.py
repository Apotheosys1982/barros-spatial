"""Isolated Solace authoring recovery. Never writes to the supplied checkouts."""
import argparse, hashlib, json, os, shutil, subprocess
from pathlib import Path

HERE=Path(__file__).resolve().parent
BASE='7728aa887be9359184da2af4f52a21352a0c035f'
EXPECTED='c6b580842966a42420d488bb000ede714ebfd2f34b8cbe743fa731f073cf2ab8'
PLAN='e4d756e2288a29c147a47a5183a590f671b696be3e3374af47511c3a586603eb'
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()

def check(path,want):
    if sha(path)!=want:raise ValueError('Digest mismatch '+str(path))

def bind(photo):
    compact=photo/'generated/Arroyo-compact.json'
    check(compact,PLAN)
    plain=compact.with_name('Arroyo.json')
    if plain.exists():check(plain,PLAN)
    else:shutil.copyfile(compact,plain)

def main(src,engine,out,modules=None):
    src,engine,out=[p.resolve() for p in (src,engine,out)]
    if any(out.is_relative_to(base) for base in (src,engine,HERE)):raise ValueError('Choose a separate output')
    lock=json.loads((HERE/'sources.json').read_text())
    for name,h in lock['authoring'].items():check(src/name,h)
    for name,h in lock['engine'].items():check(engine/name,h)
    for name,h in lock['adapter'].items():check(HERE/name,h)
    out.mkdir(parents=True,exist_ok=False)
    photo=out/'Photo'
    for name in lock['authoring']:
        path=photo/name
        path.parent.mkdir(exist_ok=True,parents=True)
        if modules and os.uname().sysname=='Darwin':
            subprocess.run(['cp','-c',src/name,path],check=True)
        else:
            shutil.copyfile(src/name,path)
    shutil.copytree(HERE/'consumers',out/'consumers')
    for name,h in lock['engine'].items():
        path=out/'RenderForge'/name
        path.parent.mkdir(exist_ok=True,parents=True)
        shutil.copyfile(engine/name,path)
    for d in ('proof','work'):(out/d).mkdir()
    shutil.copyfile(photo/'package-lock.json',out/'package-lock.json')
    shutil.copyfile(photo/'package.json',out/'package.json')
    if modules:
        versions=json.loads((out/'package-lock.json').read_text())['packages']
        for dep in ('three','meshoptimizer','esbuild','pngjs'):
            pkg=json.loads((modules/dep/'package.json').read_text())
            if pkg['version']!=versions['node_modules/'+dep]['version']:raise ValueError('Dependency drift '+dep)
        (out/'node_modules').symlink_to(modules.resolve(),target_is_directory=True)
    else:
        subprocess.run(['npm','ci','--no-audit','--no-fund'],cwd=out,check=True)
    (photo/'node_modules').symlink_to(out/'node_modules',target_is_directory=True)
    env={**os.environ,'RF_THREADS':'3','PHOTO':str(photo),'COMPACT':'1','RF':str(out/'RenderForge')}
    subprocess.run(['node','compile.js','scenes/arroyo.json','--compact'],cwd=photo,env=env,check=True)
    r=json.loads((photo/'proof/Arroyo-compact-compile.json').read_text())
    if not r['steps'] or any(x['hit'] for x in r['steps']):raise ValueError('Expected empty authoring cache')
    for stage,h in lock['stages'].items():
        if [x['hash'] for x in r['steps'] if x['stage']==stage]!=[h]:raise ValueError('Stage drift '+stage)
    bind(photo)
    subprocess.run(['node','consumers/arroyo/build.mjs'],cwd=out,env=env,check=True)
    check(out/'work/Arroyo-RF-compact.html',EXPECTED)
    print('Original offline artifact verified',EXPECTED)

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    for key in ('photo','engine','out'):cli.add_argument(key,type=Path)
    cli.add_argument('--modules',type=Path,help='Use an already trusted dependency installation instead of npm ci')
    main(**{('src' if k=='photo' else k):v for k,v in vars(cli.parse_args()).items()})
