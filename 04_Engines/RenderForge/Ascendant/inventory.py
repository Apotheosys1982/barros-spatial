from pathlib import Path
import json
sets={'lounge':['chair','table'],'library':['hearth','shelves','pendant'],'instruments':['telescope','console'],'envelope':['glazing','wall']}
titles=dict(zip('sofa chair table hearth shelves pendant telescope console glazing wall'.split(),['Meridian sofa','Lounge chairs','Coffee table','Fireplace','Bookshelves','Pendant lighting','Telescope','Observatory console','Architectural glazing','Interior wall assemblies']))
actions=['Develop three original concept candidates','Evaluate independently and refine the selected design','Lock reconciled elevations, dimensions and construction details','Reconstruct actual custom geometry and verify mesh','Develop and inspect mapped material channels','Inspect standalone from multiple angles','Compare with visual reference and obtain independent review','Integrate and verify in the playable environment','Obtain operator artistic acceptance']
graphics=['Production global illumination','Physically based material response','Texture fidelity','Reflection quality','HDR color management','Image clarity','Environmental composition','Atmosphere and photographic presentation','Navigation and machinery interactions','Performance measurement','Preserve original playable builds','Standalone source reproducibility','Review complete execution scope with CLI']
if __name__=='__main__':
 rows=[]
 def row(k,desc,agent):
  rows.append(dict(RequirementId=k,OriginalInstruction=desc,AssignedResponsibility=agent,ImplementationStatus='InProduction',VerificationStatus='NotStarted',EvidencePath=[],OutstandingWork='Verify on latest revision',BlockerWhereApplicable=''))
 for name,label in titles.items():
  for i,action in enumerate(actions):row(name+'.'+str(i+1),action+' — '+label,next((team for team,names in sets.items() if name in names),'Meridian'))
 for i,title in enumerate(graphics):row('system.'+str(i+1),title,'coordinator')
 Path('scope.json').write_text(json.dumps(dict(order='RF-SCOPE-007',continues=['RF-ART-005','RF-VIS-004','RF-GI-003'],build='Aether.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={}),indent=2))
