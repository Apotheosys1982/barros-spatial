from pathlib import Path
import json,hashlib
for name in ['browser','touch-browser']:
    r=json.loads(Path('evidence/'+name+'.json').read_text())
    assert r['report']['passed'] and not r['errors']
assert all(x in Path('evidence/launchers.log').read_text() for x in ['Frontier Ground · Recreation','Lanternwood · PocketForge'])
rows=[]
def add(instruction,area,source,proof,pending=''):
    rows.append(dict(RequirementId='FG.Party.%02d'%(len(rows)+1),OriginalInstruction=instruction,Section=area,AssignedResponsibility=area,ImplementationLocation=source.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=['evidence/'+n for n in proof.split()],OutstandingWork=pending,BlockerWhereApplicable=''))
add('Select and lock on by moving the mouse without pressing Next','Camera','src/party.js','browser.json controls.json retarget.jpg')
add('Mounted on the rail corner with a wider sweep','Rooftop','src/party.js src/recreation.js','perch.jpg aim.jpg controls.json')
add('Interrupt activities on a hit, startle and run away','Animals','src/recreation-forge.js src/wildlife.js','browser.json result.jpg sprint.jpg second-run.jpg')
add('Award points on impact even while turning','Scoring','src/party.js','browser.json party-bounce.json controls.json')
add('Draw and release with front to back motion','Animation','src/party-art.js src/party.js','draw.jpg controls.json')
add('Keyboard or click to play, Escape leaves immediately','Controls','src/party.js','browser.json leave.jpg')
add('Retain touch access','Touch','src/party.js','touch-browser.json touch-result.jpg')
add('Keep original Frontier Ground launcher current','Local access','dist/index.html','launchers.log launcher-backup.txt baseline.sha')
add('Lanternwood desktop launcher opens the browser game','Local access','lantern-launcher/build.zsh lantern-launcher/Lanternwood.swift lantern-launcher/make-icon.mjs','launchers.log lantern.json lanternwood.jpg')
add('Operator feel review and physical device qualification','Review','README.md','browser.json touch-browser.json','Operator feedback and physical touchscreen testing are outstanding. Tested Chrome desktop automation and touch emulation.')
files=['dist/index.html','tools/check-party.mjs','tools/party-controls.mjs','tools/lantern-check.mjs']+[s for row in rows for s in row['ImplementationLocation']+row['EvidencePath']]
data=dict(order='FG-PARTY-003',continues='FG-PERF-002 + PF-PIXELDIORAMA-001 desktop access',build=files[0],inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={n:hashlib.sha256(Path(n).read_bytes()).hexdigest() for n in files})
Path('scope.json').write_text(json.dumps(data,indent=2)+'\n')
