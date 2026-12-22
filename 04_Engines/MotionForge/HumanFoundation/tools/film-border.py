import subprocess,json
from pathlib import Path
d=Path('proof/axilla')
sections=json.loads((d/'sections.json').read_text())
# Measure the four outer strips of the actual video, excluding the caption.
p=subprocess.Popen(['ffmpeg','-loglevel','error','-i',str(d/'Skeletal.mp4'),'-vf','crop=900:978:0:0,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
rows=[]
for s in sections:
    touched=[]
    for i in range(s['frames']):
        b=p.stdout.read(900*978)
        assert len(b)==900*978
        if min(b[:1800]+b[-1800:]+b[::900]+b[899::900]+b[1::900]+b[898::900])<140:
            touched.append(i)
    rows.append(dict(section=s['key'],darkBorderFrameCount=len(touched),firstFrameInSection=touched[:1]))
assert not p.stdout.read() and p.wait()==0
print(rows)
(d/'framing.json').write_text(json.dumps(rows,indent=2))
