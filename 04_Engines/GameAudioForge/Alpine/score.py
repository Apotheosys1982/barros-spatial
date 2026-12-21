"""Glacier Radio • original 112.5 BPM loop. No isolated samples distributed."""
from pathlib import Path
import numpy as np, soundfile as sf, subprocess
R=24000
B=12800
N=32*B
root=Path.home()/'Documents/BARROS-SONIC/Samples/Authentic/jRhodes3d/jRhodes3d-mono'
keys={int(f.name.split('_')[1]):f for f in root.glob('A_*_2.flac')}
pad,beat=np.zeros((2,N))
rng=np.random.default_rng(317)
def put(bus,at,x):
 bus[(round(at*B)+np.arange(len(x)))%N]+=x
def tone(at,m,vol,d=1.5,kind='keys'):
 t=np.arange(int(d*R))/R
 w=2*np.pi*440*2**((m-69)/12)*t
 if kind=='keys':
  k=min(keys,key=lambda k:abs(k-m));a,r=sf.read(keys[k],always_2d=True)
  x=np.interp(t*r*2**((m-k)/12),np.arange(len(a)),a.mean(axis=1),right=0)
  x=x/max(abs(x))
 else:x=np.sin(w)+.28*np.sin(2*w)+.13*np.sin(3*w)
 put(beat if kind=='bass' else pad,at,vol*x*np.minimum(1,t*60)*np.exp(-t*(.86 if d>1 else 3.2))*np.minimum(1,(d-t)*8))
for bar,(bass,chord) in enumerate([(38,[53,60,64,69]),(34,[53,57,62,65]),(41,[57,60,65,69]),(36,[55,60,62,64]),(38,[57,60,64,69]),(34,[53,57,62,65]),(43,[58,62,65,69]),(36,[55,60,62,67])]):
 for i,n in enumerate(chord):tone(bar*4+i*.052,n,.23,2.45)
 for j in range(4):
  at=bar*4+j
  t=np.arange(R//3)/R
  put(beat,at,.57*np.sin(2*np.pi*(51*t+2.5*(1-np.exp(-44*t))))*np.exp(-15*t))
  sh=np.diff(rng.normal(size=len(t)+1))
  put(beat,at+.51,sh*np.exp(-48*t)*.029)
  if j%2:put(beat,at,.058*sh*np.exp(-28*t))
  if j!=3:tone(at+.54,bass-(12 if bass>=40 else 0),.27,.37,'bass')
 for j,n in enumerate([[76,77,81],[74,72,69],[69,72,76],[74,67,72],[76,81,84],[81,77,74],[74,77,76],[72,67,69]][bar]):
  tone(bar*4+[.74,1.51,2.55][j],n,.24,.82)
for name,x in [('chords',pad),('pulse',beat)]:
 if name=='chords':
  x+=.23*np.roll(x,int(1.5*B))+.13*np.roll(x,3*B)+.09*np.roll(x,5*B)
 x=x/max(abs(x))*.64
 sf.write(name+'.wav',x,R)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',name+'.wav','-c:a','libmp3lame','-b:a','112k',name+'.mp3'],check=True)
