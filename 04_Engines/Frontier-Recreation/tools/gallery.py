from pathlib import Path
import json,base64
from html import escape
e=Path('evidence')
def thumb(file):
 return 'data:image/jpeg;base64,'+base64.b64encode((e/(file+'.jpg')).read_bytes()).decode()
parts=['''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Frontier Ground • Field album</title>
<style>
*{box-sizing:border-box}body{background:#faf5e9;color:#183c35;margin:0 auto;width:min(1440px,92vw);padding:42px 0 64px;font:16px/1.5 system-ui}nav,header{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}header{border-bottom:1px solid #baaf93;padding-bottom:12px}header b,small{font-weight:720;font-size:12px;text-transform:uppercase;letter-spacing:.16em;color:#8e4b2f}h1,h2{font:normal clamp(44px,6.2vw,106px)/1.03 Georgia;letter-spacing:-.045em;margin:48px 0 10px}h2{font-size:clamp(34px,4vw,56px);margin-bottom:25px}p{max-width:740px;margin:0 0 28px}a{color:inherit;text-decoration-color:#a46945;text-underline-offset:5px;font-weight:650}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(405px,100%),1fr));gap:22px}figure{margin:0}img{width:100%;border-radius:12px;display:block;cursor:zoom-in;background:#d9d0b9}figcaption{padding:9px 0;font-size:15px;font-weight:600}dialog{border:none;background:transparent;padding:0;max-width:min(96vw,1500px)}dialog::backdrop{background:#112520ee}dialog img{cursor:zoom-out;max-height:96vh;object-fit:contain}#cover{margin:0 auto;width:100%;max-height:72vh;object-fit:cover;object-position:center 53%}footer{margin-top:48px;border-top:1px solid #baaf93;padding-top:15px}
</style><header><b>BARROS Spatial &nbsp; / &nbsp; Field album 01</b><nav><a href="#yard">Play</a><a href="#homes">Treehouses</a><a href="#edit">Interiors</a><a href="#match">Comparison</a></nav></header>
<h1>Frontier Ground</h1><p>Recreation &amp; Imagination · Photographs of the running game in offline Chrome. Select a frame to enlarge it.</p>'''.replace('Photographs of the running game','Frames captured from the game')]
parts.append('<img id="cover" alt="Frontier Ground opening menu" src="'+thumb('play-01-title')+'">')
def section(i,title,items):
 parts.append('<h2 id="'+i+'">'+title+'</h2><section>')
 for file,label in items:
  label=escape(label)
  parts.append('<figure><img loading="lazy" tabindex="0" alt="'+label+'" src="'+thumb(file)+'"><figcaption>'+label+'</figcaption></figure>')
 parts.append('</section>')
section('yard','A day in the garden',[('play-02-deck','The garden steps'),('play-03-jump','First bounce'),('play-04-friends','Shared play'),('play-05-court','Kitten court'),('play-06-goal','The goal line'),('play-07-trail','Cedar Lodge approach'),('play-12-rail','Bluebird on the roof'),('play-13-bird','Water Balloon Party'),('play-15-flight','Back in flight')])
section('homes','Twelve rooms in the canopy',[(f'room-{x["i"]+1:02d}',f'{x["i"]+1:02d}   '+x['inside']['name']) for x in json.loads((e/'portals.json').read_text())['rooms']])
section('edit','Making room', [('play-08-lodge','Before the edit'),('play-09-place','Choosing a finish'),('play-10-light','New seating and lighting'),('play-11-outside','Return to the trail'),('touch-edit','Room designer in touch emulation'),('touch-villa','Ground floor in touch emulation')])
section('match','The same three cameras',[(p+'-'+k,label+' · '+t) for k,label in [('yard','Garden'),('home','Kitten room'),('roof','Roof')] for p,t in [('base','Original'),('current','Recreation')]])
parts.append('''<footer><small>FG-EXPANSION-RECREATION-001 &nbsp; / &nbsp; Local inspection</small></footer><dialog><img alt="Selected frame"></dialog><script>
const d=document.querySelector('dialog');document.querySelectorAll('img:not(dialog img)').forEach(im=>{im.onclick=()=>{d.firstChild.src=im.src;d.firstChild.alt=im.alt;d.showModal()};im.onkeydown=e=>{if(e.key==='Enter')im.click()}});d.onclick=()=>d.close()
</script></html>''')
Path('gallery.html').write_text(''.join(parts))
