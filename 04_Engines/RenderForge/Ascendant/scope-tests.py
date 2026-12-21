import subprocess,json,tempfile,pathlib,hashlib
with tempfile.TemporaryDirectory() as d:
 d=pathlib.Path(d);path=d/'scope.json';(d/'test').write_text('test')
 x=json.loads(pathlib.Path('scope.json').read_text())
 r=x['requirements'][0];x.update(build='test',inventory=[r['RequirementId']],requirements=[r],pinned={'test':hashlib.sha256(b'test').hexdigest()})
 def trial(code,*args):
  path.write_text(json.dumps(x))
  p=subprocess.run(['./scope.py',path,*args],text=True,capture_output=True)
  assert code==p.returncode,(p.stdout,p.stderr)
  return p.stdout
 r.update(OutstandingWork='',EvidencePath=['test'],ImplementationStatus='Implemented',VerificationStatus='Verified')
 trial(0)
 r['ImplementationStatus']='Audited'
 a=trial(2);assert 'AUDIT ONLY' in a
 trial(1,'--review',a.split()[-1])
 r['ImplementationStatus']='PendingArtisticAcceptance'
 trial(2,'--review',a.split()[-1])
 r.update(ImplementationStatus='Implemented',EvidencePath=['absent'])
 assert 'absent' in trial(2)
 x['requirements']=[]
 assert 'omitted' in trial(2)
 (d/'test').write_text('changed')
 assert 'changed test' in trial(2)
 print('Clean, audit-only, review, changed scope, missing file, omitted ID and stale digest checks passed.')
