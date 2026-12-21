from pathlib import Path
import json, hashlib, zipfile
def save(name,paths):
 with zipfile.ZipFile(name+'.zip','w',zipfile.ZIP_DEFLATED) as z:
  for f in sorted(set(map(Path,paths))):
   if f.is_file():z.write(f)
def files(*globs):
 return [f for g in globs for f in Path('.').glob(g)]
save('Meridian-Offline',['Aether.html','NOTICES.txt'])
root=Path('evidence')
def read(f): return json.loads((root/(f+'.json')).read_text())
r=read('radiance')
a=read('results')
c=read('change')
m=read('meter')
t=read('route')
orders=read('orders')
assert not r['errors'] and not a['errors']
assert len(r['frames'])==5 and all(f['scale']==1 and f['glError']==0 and f['bindings'] and f['target'][:2]==f['buffer'] for f in r['frames'])
assert c['bounce vs radiance1920']['fractionChanged5']==0
assert 'nb_read_frames=672' in (root/'walk.txt').read_text()
assert len(m)==4 and not any(x['err'] for x in m)
pct=100*c['no-bounce vs bounce']['fractionChanged5']
metrics=f"""# Local execution • RF-ART-005

{a['report']['renderer']}. Chrome offline. These figures describe the tested machine only.

|CSS|DPR|Buffer and HDR|Scene samples|Linked transport programs|
|---|---|---|---|---|
"""
for f in r['frames']:
 metrics+=f"|{f['css']}|{f['dpr']}|{f['buffer']}|{f['samples'][1]}|{len(f['bindings'])}|\n"
metrics+=f"""
Paired 1080p captures changed {pct:.2f}% of pixels by at least five 8-bit steps in any channel when enabling indirect light. Mean display luma rose {c['no-bounce vs bounce']['meanLumaChange']:.2f} codes. The impact is broad but subtle. The thresholded fraction for the chair was {100*c['seat-off vs seat-on']['fractionChanged5']:.2f}%. The unthresholded average absolute difference between the 16-offset reference and live was {c['bounce vs offline']['meanAbsChannelChange']:.3f} codes per channel.

The 768-sample production bake took {(root/'production.log').read_text().splitlines()[1].split()[0]} s. Mean linear contributions by diffuse order zero to five for the deterministic 282-texel replay were {orders['meanLinearYByDiffuseOrder0to5']}. The zero bin includes sky and first-hit emission and excludes runtime sun and lamps. See packing.json for raw profile errors. Profiles change both path depth and sample count. They do not prove convergence.

The 400-interval 720p tour averaged {t['fps']:.2f} fps with p95 {t['p95']:.2f} ms. Timing below includes a synchronous pixel read after every frame over 30 moving frames after warmup. It is separate from the tour.

|Resolution|FPS|p95 ms|Reported JS heap MiB|Estimated HDR color MiB|
|---|---|---|---|---|
"""
for v in m: metrics+=f"|{v['w']} × {v['h']}|{v['fps']:.2f}|{v['p95']:.2f}|{v['heap']/1048576:.1f}|{v['estimatedColorBytes']/1048576:.1f}|\n"
metrics+=f"""
HDR estimate excludes depth, shadow maps, driver storage, probes and material textures. Full HTML {Path('Aether.html').stat().st_size:,} bytes. Offline ZIP including notices {Path('Meridian-Offline.zip').stat().st_size:,} bytes.

Re-export and rebuilt HTML hashes are in before.txt and verify.log. results.json records door collision, navigation and studio checks. Captures named radiance use the transport test harness name and depict this build. Visual acceptance remains open.
"""
for key in ['previous','current']:
 v=read('tour-'+key)
 metrics+=f"\nPaired local tour ({key}), 400 intervals at 720p, {v['fps']:.2f} fps, p95 {v['p95']:.2f} ms.\n"
metrics+='\nPrevious is AtelierStudy. Current is Meridian. Runs were sequential on the same machine and are subject to browser pacing and thermal variation. The reported heap covers JavaScript, not total application memory.\n'
Path('METRICS.md').write_text(metrics)
print(metrics)
records=['Aether.html','Review.html','Walk.mp4','Passage.mp4','NOTICES.txt','METRICS.md','README.md','environment.md','qa.md','art/reassessment.md','evidence/room.jpg','evidence/bounce.png','evidence/no-bounce.png','evidence/path.png','authority.lock.json','lighting.f32','tailor.js','sofa.js','cloth.js','Meridian-Offline.zip']
save('Meridian-Review',records+files('art/*','*.jpg','evidence/*.jpg','evidence/rejected1/*.jpg','evidence/*.json','evidence/*.log','evidence/*.txt','evidence/room-review.md','evidence/trial/*.jpg','evidence/trial/room-review.md','evidence/radiance3840.png'))
save('Meridian-Source',files('*.py','*.js','*.glsl','*.sh','*.json','*.cpp','*.f32','*.jpg','*.sha','*.md','art/*','textures/*','native/*','NOTICES.txt','shell.html','Review.html','evidence/rejected1/*','evidence/path.png','evidence/old-*.jpg','evidence/production.log','evidence/input.sha','evidence/room-review.md','evidence/tour-*.json'))
records+=['Meridian-Review.zip','Meridian-Source.zip','geometry.bin','production.f32']
(root/'SHA256').write_text(''.join(hashlib.sha256(Path(p).read_bytes()).hexdigest()+'  '+p+'\n' for p in records))
