import json,hashlib,sys,pathlib
P=pathlib.Path
old=json.load(open('../Ceiling/scope.json'))
rows=[]
for key,items in dict(art='benchmark provenance correspondence',day='sun sky overhead shadows native',glass='parallax transmission suppression',plants='foliage lawn mulch hybrid competition',finish='stucco wood paving metal contacts',site='neighbors canopy incidental',camera='framing exposure stability',verify='blind inspection physical holdouts limitations',production='offline compact performance navigation comparison source integrity operator').items():
 for item in items.split():
  rows.append(dict(RequirementId=key+'.'+item,OriginalInstruction=key+' / '+item,AssignedResponsibility='RF-PHOTO-012 '+key,ImplementationStatus='InProduction',VerificationStatus='NotStarted',OutstandingWork='Execute and inspect',BlockerWhereApplicable='',EvidencePath=['brief.md','proof/references.sha']))
for x in old['requirements']:
 if x['OutstandingWork']:
  rows.append({**x,'RequirementId':'011.'+x['RequirementId'],'EvidencePath':['../Ceiling/scope.json','../Ceiling/BLACKBOX.json']})
doc=dict(order='RF-PHOTO-012',continues=['RF-CEILING-011 Revision 4 + Gaussian'],build='Arroyo.html',inventory=[x['RequirementId'] for x in rows],requirements=rows,pinned={})
P('scope.json').write_text(json.dumps(doc,indent=2))
