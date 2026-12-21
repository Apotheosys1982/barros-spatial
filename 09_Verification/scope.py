#!/usr/bin/env python3
"""Inspect a project ledger without assigning visual merit."""
import argparse,hashlib,json,sys
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('ledger',nargs='?',type=Path,default=Path(__file__).with_name('scope.json'))
p.add_argument('--review',metavar='DIGEST')
args=p.parse_args()
f=args.ledger.resolve();doc=json.loads(f.read_text());root=f.parent
print('Latest authorized order:',doc['order'],'continues',doc['continues'])
print('Inspect the latest playable at', root/doc['build'])
issues=[];missing=[];ids=set()
for row in doc['requirements']:
 k=row['RequirementId'];state=row['ImplementationStatus'];test=row['VerificationStatus']
 print(k,row['OriginalInstruction'],'|',row['AssignedResponsibility'],state,test,'|',*row['EvidencePath'])
 if k in ids:missing.append('duplicate '+k)
 ids.add(k)
 if state!='Implemented' or test!='Verified' or row['OutstandingWork'] or row['BlockerWhereApplicable']:
  issues.append(' '.join([k,'AUDIT ONLY' if state=='Audited' else state,test,row['OutstandingWork'],row['BlockerWhereApplicable']]))
 if not row['EvidencePath']: missing.append(k+' no evidence')
 for name in row['EvidencePath']:
  path=root/name
  if not path.is_file() or not path.stat().st_size:missing.append(k+' '+name)
missing.extend('omitted '+k for k in set(doc['inventory'])-ids)
for name,digest in doc['pinned'].items():
 path=root/name
 if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest()!=digest: missing.append('changed '+name)
if doc['build'] not in doc['pinned']:missing.append('Build has no reviewed hash')
print('Outstanding',len(issues),*issues,sep='\n')
print('Missing or stale',len(missing),*missing,sep='\n')
print('Artistic authority requires an explicit operator decision. Measurements cannot provide it.')
digest=hashlib.sha256(f.read_bytes()+str([issues,missing]).encode()).hexdigest()
if issues or missing:
 print('ALERT. Review these items before reporting. Repeat with --review',digest)
 if args.review!=digest:sys.exit(2)
 print('Alerts acknowledged. Outstanding scope remains open.')
 sys.exit(1)
