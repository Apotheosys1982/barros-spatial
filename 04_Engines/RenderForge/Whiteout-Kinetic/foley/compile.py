# Build small local mono PCM banks from the CC0 field recordings.
import subprocess,array,math,hashlib,json,sys
from pathlib import Path as P
d=P(__file__).parent
rows=[]
for id,author,name,starts,seconds in [
 (611277,'xkeril','snow',[8.647,1.61,32.96,30.39,3.07,.102],.385),
 (377786,'johanwestling','shot',[27.18,35.62,45.86],.58)]:
 src=P(sys.argv[1])/f'{id}.mp3'
 def decode(t,fx):
  return array.array('h',subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(src),'-ss',str(t),'-t','1','-ac','1','-ar','24000','-f','s16le','-']))
 def process(p,fx):
  return array.array('f',subprocess.check_output(['ffmpeg','-loglevel','error','-ar','24000','-ac','1','-f','s16le','-i','-','-af',fx+',aresample=24000','-f','f32le','-'],input=p.tobytes()))
 buf=array.array('h')
 for t in starts:
  raw=decode(t,'')
  if name=='snow':
   hi=process(raw,'highpass=f=54,asetrate=19800,lowpass=f=5150')
   lo=process(raw,'highpass=f=74,asetrate=14600,lowpass=f=570,bass=g=5:f=196')
   gain=8.0
  else:
   onset=next(i for i,v in enumerate(raw) if abs(v)>3200)
   raw=raw[max(0,onset-36):]
   hi=process(raw,'highpass=f=67,asetrate=22500,lowpass=f=9600')
   lo=process(raw,'asetrate=15840,highpass=f=50,lowpass=f=330,bass=g=4:f=155')
   gain=.96
  n=int(24000*seconds)
  vs=[(hi[i]+1.32*lo[i])*gain for i in range(n)]
  for i,v in enumerate(vs):
   fade=min(1,i/25,(n-i)/(n*.34))
   buf.append(int(31500*math.tanh(v)*fade))
 out=d/(name+'.bin')
 out.write_bytes(buf.tobytes())
 rows.append(dict(link=f'https://freesound.org/people/{author}/sounds/{id}/',author=author,license='CC0 1.0',recording=hashlib.sha256(src.read_bytes()).hexdigest(),startSeconds=starts,samples=n,name=name,format='mono s16le 24000 Hz'))
(d/'sources.json').write_text(json.dumps(rows,indent=2))
