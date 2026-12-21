from pathlib import Path
import json, re
rows=json.load(open('scope.json'))['requirements']
def safe(s):return s.replace('|','/').replace('\n',' ')
s=['# Requirement inventory • PF-PIXELDIORAMA-001','',
 'The numbered lines follow the received order, including graph and policy lines. Each row links to phase-level implementation and verification files. Qualified rows include pending reviews and scope exclusions. A verified scope statement means that the declared scope was respected, not that a downstream game has been implemented. See BLACKBOX.md for the limits of the checks.','','|ID|Blueprint instruction|State|Evidence|Qualification|','|---|---|---|---|---|']
for r in rows:
 links=[f'[{Path(f).name}]({f})' for f in r['EvidencePath'][1:]]
 s.append('|'+r['RequirementId']+'|'+safe(r['OriginalInstruction'])+'|'+r['VerificationStatus']+'|'+', '.join(links)+'|'+safe(r['OutstandingWork'])+'|')
Path('Requirements.md').write_text('\n'.join(s)+'\n')
