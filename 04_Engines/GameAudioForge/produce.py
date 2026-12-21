from pathlib import Path as P
import numpy as np, soundfile as sf, scipy.signal as sig, json,base64,io,zipfile,hashlib,os
os.chdir(P(__file__).parent)
R=24000
for d in ['masters','bank']:P(d).mkdir(exist_ok=True)
sources={'cat_':'cat-purr-meow','park_':'park-ambiences','steps.zip':'different-steps-on-wood-stone-leaves-gravel-and-mud','water':'40-cc0-water-splash-slime-sfx','Door':'door-lock-sounds','amb_':'amb-rain-loop-2'}
import re
licenses={}
for k,v in sources.items():
 page=P('licenses',v).read_text()
 assert 'creativecommons.org/publicdomain/zero/1.0/' in page
 licenses[k]=dict(url='https://opengameart.org/content/'+v,creator=re.search('href="/users/([^"]+)',page)[1],license='CC0',attribution=False,files=re.findall(r'https://opengameart.org/sites/default/files/[^/"\' ]+\.(?:zip|wav|ogg)',page))
rh=P.home()/'Documents/BARROS-SONIC/Samples/Authentic/jRhodes3d'
P('licenses/Rhodes.txt').write_bytes((rh/'LICENSE').read_bytes())
licenses['score']=dict(creator='BARROS • Sunpatch • GAME-AUDIO-001',instrument='Jeff Learman jRhodes3d https://github.com/sfzinstruments/jlearman.jRhodes3d',license='Original composition. Musical use permitted, see licenses/Rhodes.txt. No source samples bundled.')
bank={}; registry=[]
def read(file):
 x,r=sf.read(file,always_2d=True)
 return sig.resample_poly(x.mean(1),R,r)
def save(group,x,origin='score',peak=.7,loop=False):
 x=x-np.mean(x,axis=0)
 x=x*(peak/np.max(abs(x)))
 name=group+str(len(bank.setdefault(group,[])))
 path='bank/'+name+'.ogg'
 sf.write('masters/'+name+'.wav',x,R,subtype='PCM_24')
 sf.write(path,x,R)
 data=P(path).read_bytes()
 y,s=sf.read(path)
 assert len(y)==len(x) and np.max(abs(y))<1
 bank[group].append(base64.b64encode(data).decode())
 registry.append(dict(id=name,group=group,processed=path,original=origin,licenseKey=next(k for k in licenses if origin.startswith(k)),loop=loop,seconds=len(x)/R,rms=float(y.std()),peak=float(np.max(abs(y))),sha256=hashlib.sha256(data).hexdigest()))
def sample(group,file,peak=.66,start=0,length=12,loop=False,hz=65,low=9300):
 f,*inner=file.split('/')
 x=read(io.BytesIO(zipfile.ZipFile('raw/'+f).read('/'.join(inner))) if inner else 'raw/'+f)
 x=x[int(R*start):int(R*(start+length))]
 x=sig.sosfilt(sig.butter(2,[hz,low],'bandpass',fs=R,output='sos'),x)
 if loop:
  n=R*2;t=np.linspace(0,np.pi/2,n)
  x[:n]=x[:n]*np.sin(t)+x[-n:]*np.cos(t);x=x[:-n]
  x=np.stack([x,np.roll(x,3217)*.5+x*.6],1)
 else:
  x=x[max(0,np.argmax(abs(x)>abs(x).max()*.06)-120):]
  x[:60]*=np.linspace(0,1,60);n=min(len(x)//3,1400);x[-n:]*=np.linspace(1,0,n)
 save(group,x,file,peak,loop)
for f in sorted(P('raw').glob('cat*')):
 p='purr' in f.name[:8];sample('purr' if p else 'mew',f.name,.37 if p else .59,hz=26)
for g,fs in dict(wood=['wood01','wood02','wood03'],grass=['leaves01','leaves02','mud02'],sand=['gravel','mud02','leaves02'],tile=['stone01','wood02','wood01']).items():
 for f in fs:sample(g,'steps.zip/'+f+'.ogg',.5,length=.32,low={'wood':3600,'grass':5500,'sand':7200,'tile':8200}[g])
for f in ['DoorLock','DoorOpen','UnlockDoor']:sample('latch','DoorLockSounds.zip/DoorLockSounds/'+f+'.ogg')
for g,ids in dict(splash=[4,7,8,12],stroke=[2,9,10,14],drop=[1,2,3]).items():
 for i in ids:sample(g,'water-splash-slime-sfx.zip/'+('bubble' if g=='drop' else 'splash')+'_%02d.ogg'%i)
for g in ['birds','river','wind','rain','room']:
 sample(g,'amb_rain2.ogg' if g=='rain' else 'park_ambience_'+('wind' if g=='room' else g)+'.wav',.42,length=33,loop=True,low=380 if g=='room' else 9800)
for t in [4,12,22]:sample('chirp','park_ambience_birds.wav',.44,t,1.55,hz=1900)
# Sunpatch, sixteen bars at 80 bpm. Circular sends keep note tails across the downbeat.
rng=np.random.default_rng(31)
keys={int(f.name.split('_')[1]):f for f in (rh/'jRhodes3d-mono').glob('A_*_2.flac')}
def note(m,d,plucked=False):
 t=np.arange(int(d*R))/R
 if plucked:
  u=t*2*np.pi*440*2**((m-69)/12)
  x=(np.sin(u)+.37*np.sin(2.002*u)+.18*np.sin(3*u)*np.exp(-9*t))*np.exp(-4*t)
 else:
  k=min(keys,key=lambda k:abs(k-m));a=read(keys[k]);x=np.interp(t*R*2**((m-k)/12),np.arange(len(a)),a,right=0)
 return x/max(abs(x))*np.minimum(1,t*180)*np.minimum(1,(d-t)*6)
def put(a,t,x,pan=0):
 i=(np.arange(len(x))+round(t*R))%len(a)
 a[i]+=x[:,None]*[1-pan,1+pan]
def space(a):
 for dt,g in [(.043,.17),(.079,.13),(.28125,.14),(.5625,.08)]:a+=g*np.roll(a[:,::-1],int(dt*R),0)
 return a
a,b,c=[np.zeros((R*48,2)) for _ in range(3)]
for i,ch in enumerate([[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[43,53,57,60,62],[36,52,55,59,62],[45,55,59,60,64],[38,53,57,60,64],[43,53,57,59,62]]*2):
 t=i*3
 for j,m in enumerate(ch):put(a,t+.019*j,note(m,2.93)*(.84 if j else 1),.12*(j-2))
 for j,m in enumerate([[76,79,81],[79,74],[72,76,69],[],[67,71,74],[76,72],[69,72,76],[74],[81,79],[76,74,71],[],[72,69],[74,71,67],[72,76,79],[76,72],[71,69,67]][i]):
  put(b,t+[.39,1.14,1.875][j],note(m,1.5,True),.25*(-1)**j)
 for j in [0,1.89]:put(c,t+j,note(ch[0],.83,True))
 for j in range(8):
  u=np.arange(2400)/R
  put(c,t+.375*j+.019*(j%2),rng.normal(size=len(u))*np.exp(-42*u)*(.1 if j in [2,6] else .034),.3*(-1)**j)
for g,v in zip(['keys','plucks','brush'],[a,b,c]):save(g,space(v),peak=.56,loop=True)
for g,ns in dict(tap=[76],tick=[67],win=[72,76,79,83,86],tag=[76,81,84],start=[67,72,76],end=[74,71,67]).items():
 v=np.zeros((int(R*(.7+.11*len(ns))),2))
 for j,m in enumerate(ns):put(v,.105*j,note(m,.65,True))
 save(g,space(v),peak=.48)
for rec in registry:
 if rec['original']!='score':rec['sourceHash']=hashlib.sha256(P('raw',rec['original'].split('/')[0]).read_bytes()).hexdigest()
for f,o in [('AudioLicenseRegistry',licenses),('SoundAssetRegistry',registry),('embedded',bank)]:P(f+'.json').write_text(json.dumps(o,indent=2))
print(len(registry))
