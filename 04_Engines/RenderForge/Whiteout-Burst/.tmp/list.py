import glob,subprocess,math,array
for f in glob.glob('.tmp/*.mp3'):
 a=array.array('h',subprocess.check_output(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','24000','-f','s16le','-']))
 s=[sum(q*q for q in a[i:i+480])**.5/22 for i in range(0,len(a),480)]
 peaks=[]
 for n in sorted(range(len(s)),key=s.__getitem__,reverse=True):
  if all(abs(i-n)>19 for i in peaks):peaks.append(n)
  if len(peaks)==18:break
 print(f,len(a)/24000,[(i/50,round(s[i])) for i in sorted(peaks)])
 for i in sorted(peaks)[:6]:
  print(i/50,' '.join(str(round(v)) for v in s[max(0,i-6):i+9]))
