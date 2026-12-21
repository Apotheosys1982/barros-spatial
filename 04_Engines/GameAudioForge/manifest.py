from pathlib import Path as P
import json,hashlib,os,base64
os.chdir(P(__file__).parent)
def read(name):return json.loads(P(name+'.json').read_text())
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
events=read('AudioEventRegistry')
sources=read('SoundAssetRegistry')
bank=read('embedded')
used=set()
for a in sources:
 k=a['group']
 i=int(a['id'][len(k):])
 assert base64.b64decode(bank[k][i])==P(a['processed']).read_bytes()
 assert a['sha256']==sha(a['processed'])
 a['routes']={e:v[1:] for e,v in events.items() if v[0]==k}
 if a['loop']:a['routes']={'adaptive':'Music' if k in ['keys','plucks','brush'] else 'Ambience'}
 assert a['routes']
 a['spatial']='camera-relative when world coordinates supplied' if k in ['latch','grass','wood','sand','chirp','mew','stroke','splash','drop','tag'] else 'center or stereo bed'
 a['processing']='produce.py / 24 kHz / 24-bit PCM master to Vorbis'
 a['verified']='decoded PCM sample count and headroom, bank byte comparison'
 used.add(k)
assert all(e[0] in used for e in events.values())
P('SoundAssetRegistry.json').write_text(json.dumps(sources,indent=2))
files=['AudioEventRegistry','AudioMixConfiguration','AudioLicenseRegistry','SoundtrackRegistry','SoundAssetRegistry','embedded']
paths=[f+'.json' for f in files]+['produce.py','GameAudioManager.js','../WorldForge/dist/index.html','../../10_Releases/frontier-before-GAME-AUDIO-001.html','../WorldForge/tools/game-audio-qa.mjs','../WorldForge/tools/audio-perf.mjs']
P('GameAudioManifest.json').write_text(json.dumps(dict(version='1.0.0',work='GAME-AUDIO-001',samples=len(sources),routes=len(events),states=len(read('SoundtrackRegistry')),sha256={f:sha(f) for f in paths}),indent=2))
