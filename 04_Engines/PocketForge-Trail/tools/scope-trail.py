from pathlib import Path
import json,hashlib
read=lambda n:json.loads(Path('evidence/'+n+'.json').read_text())
assert read('checked')['passed'] and not read('trail')['errors'] and read('trail')['before']['trades']==8
assert read('traffic')['passes']==10 and read('traffic')['min']>=1.04
assert not read('continuous')['errors'] and read('continuous')['amount']==40
assert not read('trail-touch')['errors'] and all(not q['overlap'] for q in read('trail-touch')['checks'] if type(q)==dict)
assert 'Lanternwood · PocketForge' in Path('evidence/launcher.log').read_text()
rows=[]
def add(instruction,area,source,proof,pending=''):
    rows.append(dict(RequirementId='PF.Trail.%02d'%(len(rows)+1),OriginalInstruction=instruction,Section=area,AssignedResponsibility=area,ImplementationLocation=source.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=['evidence/'+n for n in proof.split()],OutstandingWork=pending,BlockerWhereApplicable=''))
add('Open the full playable map to walking, wading and click travel','Roam','src/traversal.js src/scene.js','edge.jpg river.jpg paths.json checked.json')
add('Jump and climb props, rooftops and trees','Roam','src/traversal.js','atop.jpg roof.jpg treetop.jpg roam.json')
add('Keep Pip out of solid props including Ribbon Mill crates','Collision','src/traversal.js src/game.js','blocked.jpg atop.jpg restored.jpg inputs.json')
add('Turn foreground obstructions into outlines and restore when clear','Visibility','src/reveal.js src/scene.js','canopy.jpg cleared.jpg building.jpg roam.json')
add('Resident separation at arrival, on the move and after loading','Residents','src/residents.js src/game.js src/traversal.js','traffic.json trail.json')
add('Pip and villagers carry items','Equipment','src/gear.js direction/kit.png','village.jpg inside-berry.jpg')
add('Sword sweep and distinct chopping animation','Equipment','src/gear.js src/game.js','swipe.jpg chop.jpg continuous.json')
add('Shield and timed guard','Equipment','src/gear.js src/game.js','guard.jpg continuous.json')
add('Bow and arrow and berry slingshot','Equipment','src/gear.js src/game.js','sling.jpg bow.jpg lit.jpg trail.json')
add('Accessible item inventory and saved equipment','Satchel','src/kit.js src/game.js','pack.jpg pack-390.jpg trail.json')
add('Two playable training stages','World','data/world.json tools/trails.mjs','yard.jpg range.jpg continuous.json')
add('Prepare quest mode with tracked objectives and reward','Quest','src/game.js','quests.jpg continuous.json trail.json')
add('Match objectives, place names, menu, journal and pause to the world','Art','src/trail.css src/kit.css authority.json','journal.jpg hud-844.jpg pack-320.jpg art.json')
add('Discover hidden items by trimming bushes','Gathering','src/game.js src/art.js src/reveal.js','continuous.json trail.json')
add('Enter two shops to buy, sell and trade','Markets','src/game.js src/kit.js data/world.json','berry.jpg quill.jpg inside-berry.jpg inside-quill.jpg trail.json')
add('Retain story, prior saves and offline play','Regression','src/game.js','inputs.json regression.json play.json checked.json')
add('Touch navigation and inventory','Touch','src/game.js src/trail.css','trail-touch.json touch-jump.jpg')
add('Update existing launcher, preserve rollback','Access','dist/Lanternwood.html','launcher.log backup.txt baseline.sha integrity.log')
add('Operator play review and physical device qualification','Review','README.md','trail-touch.json journal.jpg','Operator aesthetic and gameplay review remains open. Touch is emulated. No physical phone was tested.')
files=['dist/Lanternwood.html']+[s for row in rows for s in row['ImplementationLocation']+row['EvidencePath']]+[str(x) for x in Path('src').glob('*.js')]+['tools/'+n+'.mjs' for n in ['trail-test','continuous-trial','trail-touch','traffic','roam','inputs','surfaces']]
data=dict(order='PF-TRAIL-003',continues='PF-ROAM-002 and PF-PIXELDIORAMA-001 local adventure',build=files[0],inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={n:hashlib.sha256(Path(n).read_bytes()).hexdigest() for n in files})
Path('scope.json').write_text(json.dumps(data,indent=2)+'\n')
