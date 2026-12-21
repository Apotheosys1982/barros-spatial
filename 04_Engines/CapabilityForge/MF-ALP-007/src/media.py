from pathlib import Path as P
import json,subprocess,re
data={}
for f in P('proof').glob('*.mp4'):
 s=str(f)
 info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,duration,nb_frames:format=size','-of','json',s]))
 assert [a['codec_name'] for a in info['streams']]==['h264','aac']
 v,a=info['streams']
 assert abs(float(v['duration'])-float(a['duration']))<.05 and int(v['nb_frames'])==963
 r=subprocess.run(['ffmpeg','-hide_banner','-xerror','-threads','1','-i',s,'-af','volumedetect','-f','null','-'],check=True,capture_output=True,text=True)
 info['audioDb']={k:float(v) for k,v in re.findall(r'(max_volume|mean_volume): ([-0-9.]+) dB',r.stderr)}
 assert -60<info['audioDb']['mean_volume']<0
 print(s,info['audioDb'])
 data[s]=info
P('proof/media.json').write_text(json.dumps(data,indent=2))
