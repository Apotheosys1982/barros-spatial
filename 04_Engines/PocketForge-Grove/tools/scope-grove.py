from pathlib import Path
import json,hashlib
E=Path('evidence')
def read(n): return json.loads((E/(n+'.json')).read_text())
assert read('checked')['passed'] and not read('trail')['errors']
assert len(read('aim')['checks'])>=12 and not read('aim')['errors']
cover=read('target-cover')
assert cover['behind'] and cover['aim'] not in cover['behind'] and cover['climbed']
assert not read('grove')['errors'] and read('grove')['log'][1]['peakLeaves']>0
assert read('frames')==dict(count=976,blank=[],clipped=[])
assert not read('film')['errors'] and read('film')['count']==315
assert not read('continuous')['errors'] and read('continuous')['amount']==40
assert not read('trail-touch')['errors']
assert 'Lanternwood · PocketForge' in (E/'launcher.log').read_text()
rows=[]
def add(instruction,area,source,proof,pending=''):
    rows.append(dict(RequirementId='PF.Grove.%02d'%(len(rows)+1),OriginalInstruction=instruction,Section=area,AssignedResponsibility=area,ImplementationLocation=source.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=['evidence/'+n for n in proof.split()],OutstandingWork=pending,BlockerWhereApplicable=''))
add('Keep ground bushes visible and pass through them','Traversal','src/art.js src/traversal.js src/reveal.js','soft-cover.jpg grove.json')
add('Reserve outlines for large obstructions','Visibility','src/reveal.js src/art.js','canopy.jpg cleared.jpg building.jpg roam.json')
add('Only show the selected item during its action','Animation','src/gear.js src/action-player.js src/scene.js','cut-away.jpg grove.json film.json')
add('Author complete directional Pip images with integrated paws and gear for every action','Animation','src/sprites.js tools/paint.mjs tools/action-frames.js art/pip-actions.png direction/motion-study.png','pip.png frames.json hero.png alternate.png kit.png action-2.jpg action-3.jpg action-4.jpg')
add('Detailed responsive sword combinations with separate sweep and chop','Combos','src/game.js src/motion.js tools/action-frames.js','swipe7.jpg spin13.jpg chop-contact.jpg comet-9.jpg grove.json Lanternwood-combos.mp4')
add('Bushes vanish when cut and regrow later with pixel leaves','Harvest','src/grove.js src/game.js src/audio.js','grove.json cut-away.jpg regrown.jpg continuous.json')
add('Selectable targets for sword, bow and sling','Selection','src/targeting.js src/game.js src/trail.css','aim.json target-cover.json covered-plant.jpg approach.jpg pinned.jpg auto.jpg firefly-lock.jpg')
add('Shift is the sole keyboard equipment action. Retire X and C and move running','Input','src/game.js','aim.json film.json grove.json continuous.json')
add('Retain keyboard, pointer, touch, story and saves','Regression','src/game.js src/trail.css','trail.json trail-touch.json regression.json checked.json play.json')
add('Update the same local app and preserve the previous build','Access','dist/Lanternwood.html','launcher.log backup.txt baseline.sha integrity.log')
add('Operator play review and physical phone testing','Review','README.md','trail-touch.json film-review.jpg','Operator visual acceptance remains pending. Touch tests used Chrome emulation only.')
files=['dist/Lanternwood.html']+[s for row in rows for s in row['ImplementationLocation']+row['EvidencePath']]+[str(x) for x in Path('src').glob('*.js')]+['tools/'+n+'.mjs' for n in ['trail-test','continuous-trial','trail-touch','traffic','roam','inputs','surfaces','aim-test','target-cover','inspect-actions','film']]
data=dict(order='PF-GROVE-004',continues='PF-TRAIL-003',build=files[0],inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={n:hashlib.sha256(Path(n).read_bytes()).hexdigest() for n in files})
Path('scope.json').write_text(json.dumps(data,indent=2)+'\n')
