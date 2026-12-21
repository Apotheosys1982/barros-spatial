import json,pathlib
items=['Baseline, preservation, offline desktop and replay compatibility','Six distinct course lengths, seven sectors, map and profile','Glacial routes, surfaces, forest, cliff, audio and landing','MotionForge finish timing, controls, camera, powder and results','Two expert competitors, independently timed rivals and ghosts','Both riders, modes, paces and regression evidence','Playback, full descent, drop and slow-motion comparisons','Sustained benchmark and resource limits','Registry, BLACKBOX and review boundaries']
p=pathlib.Path('scope.json')
if not p.exists():
 data=dict(order='ALPINE-AVALANCHE-CROWN-001',continues='MF-ALP-023',build='web/index.html',inventory=[],requirements=[])
 for i,item in enumerate(items):
  k='Crown.'+str(i+1)
  data['inventory'].append(k)
  data['requirements'].append(dict(RequirementId=k,Section='Avalanche Crown',OriginalInstruction=item,AssignedResponsibility='BARROS Spatial',ImplementationLocation=['brief.md'],ImplementationStatus='In progress',VerificationStatus='Pending',EvidencePath=[],OutstandingWork=item,BlockerWhereApplicable=''))
 p.write_text(json.dumps(data,indent=2))
