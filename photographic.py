"""BRS-VIS-002. Check evidence integrity. Visual judgment remains with the reviewers."""
from pathlib import Path
from hashlib import sha256
import json,re

ROLES=set(['garden/path', 'garden/planting', 'garden/terrain', 'house/deck', 'house/fins', 'house/floor', 'house/portal', 'house/roof', 'house/screen', 'house/shell', 'house/windows', 'rooms/bath', 'rooms/bedroom', 'rooms/kitchen', 'rooms/living'])
DIMENSIONS=set('geometry materials illumination optics vegetation hybrid perception movement progressive interactive'.split())
def needs_review(order):
    text=' '.join([order['objective'],*order['authorized_scope'],*order['deliverables']])
    return (order['assigned_engine'] in {'RenderForge','LightForge','PerceptualForge'}
            or bool(re.search(r'photorealis|architectural (tour|visual|render)|property (render|walkthrough)|visual fidelity',text,re.I)))

def require(value,message):
    if not value: raise ValueError('Photographic review: '+message)

def intake(order):
    if needs_review(order):
        require('BRS-VIS-002' in order['verification_procedures'],'include BRS-VIS-002 in verification_procedures')

def verify(order,lab):
    if not needs_review(order): return
    intake(order)
    stem=order['id']+'-'+order['revision']
    file=lab.safe_file(lab.ROOT,'09_Verification/receipts/'+stem+'.visual.json')
    packet=lab.read_json(file)
    require(packet['subject']==order['id'] and packet['revision']==order['revision'],'stale record')
    require(not packet['unresolved'],'unresolved visual defects')
    def evidence(ref,image=False):
        path=lab.safe_file(lab.ROOT,ref['path'])
        require(path.stat().st_size>0,'empty evidence')
        lab.verify_hash(path,ref['sha256'])
        if image:
            with path.open('rb') as f:head=f.read(12)
            require(head.startswith((b'\xff\xd8\xff',b'\x89PNG\r\n\x1a\n')) or head[:4]==b'RIFF' and head[8:]==b'WEBP','image required')
        return ref['sha256']
    shared={name:evidence(packet['shared'][name]) for name in ('engine','entry','controls','builder','delivery')}
    names=set()
    scenes=set()
    outcomes=set()
    for project in packet['projects']:
        name=project['name'].strip().casefold()
        require(name and name not in names,'duplicate project')
        names.add(name)
        scene=evidence(project['scene'])
        require(scene not in scenes,'same scene')
        scenes.add(scene)
        build=evidence(project['build'])
        require(build not in outcomes,'repeated build')
        outcomes.add(build)
        graph=project['runtime']
        evidence(graph)
        observed=lab.read_json(lab.safe_file(lab.ROOT,graph['path']))
        require(observed['shared']==shared and observed['scene']==scene and observed['build']==build and
                observed['exercised'] is True and observed['negativeControlRejected'] is True,'runtime provenance')
        require(set(project['dimensions'])==DIMENSIONS,'incomplete coverage')
        for item in project['dimensions'].values(): evidence(item)
        # Applicability is reviewed per role. A broad assembly match is not proof.
        if name!='solace arroyo':
            roles=project.get('roles',{})
            require(set(roles)==ROLES,'unresolved production roles')
            for item in roles.values():
                require(item.get('decision') in ('inherited','reviewed adaptation','inapplicable') and
                        item.get('reason','').strip() and item.get('build')==build,'unreviewed production role')
                evidence(item['finding'])
        previous=None
        revisions=set()
        require(len(project['rounds'])>=3,'three refinement rounds required')
        seen=set()
        for n,r in enumerate(project['rounds'],1):
            require(r['round']==n and all(isinstance(r[k],str) and r[k].strip() for k in ['critic','defect','correction','observation']),'incomplete criticism')
            require(r['critic'].strip().casefold()!=packet['author'].strip().casefold(),'independent critic required')
            camera=evidence(r['camera'])
            frames=[]
            for role in ('before','after','physical'):
                frame=r[role]
                require(frame['camera']==camera and frame['scene']==scene,'comparison mismatch')
                frames.append(evidence(frame,True))
            require(len(set(frames))==3 and frames[1] not in seen,'recycled frames')
            require(evidence(r['reference'],True) not in frames,'photograph cannot be a render')
            require(evidence(r['change']) not in seen,'repeated change')
            seen.update((frames[1],r['change']['sha256']))
            left=evidence(r['inputArtifact'])
            right=evidence(r['outputArtifact'])
            require(left==r['before']['build'] and right==r['after']['build']==r['physical']['build'] and
                    left!=right and right not in revisions and (previous is None or left==previous),
                    'repeated, disconnected or stale refinement')
            revisions.update((left,right))
            previous=right
        require(previous==build,'final comparison from stale build')
    require({'solace arroyo','residence 001'}<=names and len(names)>=3,'two controls and an unrelated third scene required')
    path=lab.safe_file(lab.ROOT,'00_MissionControl/Approvals/'+stem+'.visual.json')
    approval=lab.validate('approval',lab.read_json(path))
    require((approval['kind'],approval['subject'],approval['revision'],approval.get('manifest_sha256'))==
        ('visual',order['id'],order['revision'],lab.digest(file)) and approval['scope']==order['authorized_scope'],'operator approval mismatch')

# Frozen records remain readable. This exemption never applies to transitions.
HISTORICAL=['9b996096a399dacaaaa6611b0fd4ec4d0802f5009f564e07e6c03c4f2223ec90', 'f5389fe8b36b1fa0f75c134853c783ae873fa2084f2462e715a4ff5c260f2d58']

def validate_order(order):
    if sha256(json.dumps(order,sort_keys=True).encode()).hexdigest() not in HISTORICAL:
        intake(order)
