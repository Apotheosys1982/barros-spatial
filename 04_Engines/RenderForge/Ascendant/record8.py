from pathlib import Path
import json,datetime,hashlib
base='04_Engines/RenderForge/Ascendant/'
proof=json.load(open('evidence/blackbox8.json'))
assert proof['build']==hashlib.sha256(Path('Aether.html').read_bytes()).hexdigest()
assert not proof['errors'] and len(proof['captures'])==7
assert all(v['compiled'] for v in proof['materials']['records'].values())
assert not json.load(open('evidence/ascendant.json'))['errors']
assert 'match local playable' in Path('evidence/clean.log').read_text()
assert Path('surface/preserved.log').read_text().count(': OK')==411
assert json.load(open('evidence/video.json'))['streams'][0]['nb_frames']=='672'
assert all(json.load(open('evidence/'+k+'.json'))['fps']>30 for k in ['route','route1080'])
r=dict(schema_version=1,timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),work_order_id='RF-SURFACE-008',work_order_revision='1.0.0',environment='Chrome '+proof['chrome']+' offline · Apple A18 Pro · 8 GiB · ANGLE Metal',operation='Ascendant local technical staging. Artistic decision pending.',method='Three studios, reference locks, independent cross-review, camera pairs and offline Chrome with fixed exposure. Native WASM regeneration and clean source build.',input_references=['04_Engines/RenderForge/Zenith/Aether.html',base+'surface/authority.md'],artifacts=[base+n for n in ['Aether.html','Review.html','Walk.mp4','scope.json','evidence/blackbox8.json','surface/SurfaceInk.yaml','evidence/route.json','evidence/route1080.json','evidence/clean.log','REPORT.md','Ascendant-Offline.zip','Ascendant-Source.zip']],observed_results=[proof['build'],'14 compiled mesh finishes plus 6 terrain bindings for rock and snow. 35 pairs. Seven JPEG and one PNG native 4K inspections. 411 baseline files unchanged.','55.18 FPS at 720p and 39.58 FPS at 1080p on camera routes. 60 preferred remains open.','See authority.md for missing historical definitions. No operator approval.'],errors=[],corrective_actions=['Closed aperture ends, addressed exposed pier perimeter and checked deeper sockets.','Boosted window response and board variation. Rejected a mistimed capture, explicitly sized the target and measured each replacement.'],status='passed',checks=['Passed local staging tests only','Verified player traversal, dome axes, native buffer, five-bounce replay, filters and delivery rebuild.'],next_authorized_action='Operator review. Recover missing original records if available. No release.')
for p in [Path('evidence/receipt.json'),Path('../../../09_Verification/receipts/RF-SURFACE-008.json')]:p.write_text(json.dumps(r,indent=2)+'\n')
