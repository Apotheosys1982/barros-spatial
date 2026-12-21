from pathlib import Path
import base64,json
root=Path(__file__).resolve().parent
ref=root.parent/'references/Supernova - Crops'
out=root/'inspection'
def data(p):return 'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode()
cards=[dict(title='Mission Control',meta='Approved crop · 144 × 263',images=[data(ref/('Rider - '+n+'.png')) for n in ['Rear','Front','Left profile','Front three-quarter']])]
for name,title in [('Supernova','TripoSR · baseline'),('master','H3.5 · master'),('p2','P2.0 · optimized')]:
 if not (out/(name+'.json')).exists(): continue
 d=json.loads((out/(name+'.json')).read_text())
 cards.append(dict(title=title,meta=f"{d['triangles']:,} tris · {d['bytes']/1048576:.1f} MiB",images=[data(out/f'{name}-{angle}.png') for angle in ['rear','front','side','oblique']]))
bundle=dict(cards=cards,sheets=[data(p) for p in sorted(ref.glob('0*.png'))])
html=(root/'compare.html').read_text().replace('__DATA__',json.dumps(bundle))
(root/'Supernova - Trial 01.html').write_text(html)
