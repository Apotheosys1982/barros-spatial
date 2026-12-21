import subprocess,json
def inspect(k):
 a=subprocess.check_output(['ffmpeg','-loglevel','error','-i','evidence/'+k+'.jpg','-f','rawvideo','-pix_fmt','rgb24','-'])
 return dict(nearWhite=sum(r>=250 and g>=250 and b>=250 for r,g,b in zip(a[::3],a[1::3],a[2::3])),pixels=len(a)//3)
out={k:[inspect('first/'+k),inspect(k)] for k in ['shades','reverse','front','fire','console']}
print(out)
json.dump(out,open('evidence/exposure.json','w'),indent=2)
