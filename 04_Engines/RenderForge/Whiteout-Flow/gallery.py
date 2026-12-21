from pathlib import Path
from base64 import b64encode
chapters=[
('01','Thumb guides','844 × 390 · Chrome touch emulation',[
('phone/game','Resting over snow'),('phone/dual','Both held'),('phone/left-up','Left lifted'),('phone/right-up','Right lifted'),('phone/hall-guides','Reactor hall · staged position'),('phone/guide','Touch guide and alternatives')]),
('02','Hand and equipment','In-engine capture · standard difficulty',[
('ready','Original resting pose'),('lift','Amber cell'),('dock','Transfer'),('reset','Iris return'),('deploy','Pulse presentation'),('release','Release'),('back','Recovered pose'),('phone/zoom','Circular zoom')]),
('03','Machine states','Staged close encounter · same simulation and renderer',[
('active','Operational'),('plasma','Charge warning'),('recovery','Recovery'),('damaged','Cracked lens'),('critical','Intermittent fault'),('fall','Power loss'),('settled','Sleeping rigid body'),('impact','Live contact')]),
('04','Kestrel Station','Continuous scripted mission · snapshots from the film run',[
('approach','Approach'),('power','Feed'),('threshold','Sill'),('core','Reactor hall'),('east','East relay'),('west','West relay'),('return','Return'),('complete','Mission result')])]
html="""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>WHITEOUT · Kinetic / Frame review</title>
<style>*{box-sizing:border-box}body{margin:0 auto;background:#08131e;color:#f6f9fd;font:15px system-ui;max-width:1440px;padding:4vw}h1{font-size:clamp(46px,8vw,124px);letter-spacing:-.06em;margin:12px 0}b,small{font:600 12px ui-monospace,monospace;letter-spacing:.1em;color:#91dcfb}h2{margin:64px 0 5px;font-weight:500;font-size:30px}p{color:#aed1df;margin:5px 0 24px}div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(430px,100%),1fr));gap:22px 16px}figure{margin:0}img{width:100%;display:block;cursor:zoom-in}figcaption{margin-top:8px}img:fullscreen{object-fit:contain;cursor:zoom-out}</style>
<b>BARROS SPATIAL &nbsp; / &nbsp; RF-GAME-014D</b><h1>WHITEOUT</h1><b>KINETIC &nbsp; / &nbsp; PRIVATE FRAME REVIEW</b>"""
for i,name,note,frames in chapters:
 html+=f'<h2><small>{i} &nbsp; </small>{name}</h2><p>{note}</p><div>'
 for file,title in frames:
  body=b64encode(Path('proof/'+file+'.jpg').read_bytes()).decode()
  html+=f'<figure><img alt="{title}" loading="lazy" src="data:image/jpeg;base64,{body}" onclick="document.fullscreenElement?document.exitFullscreen():this.requestFullscreen?.()"><figcaption>{title}</figcaption></figure>'
 html+='</div>'
Path('Gallery.html').write_text(html+'</html>')
