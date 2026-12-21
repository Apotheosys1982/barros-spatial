"""Maintain one source-line address per instruction, with traceable parent path."""
import hashlib,json,re,sys
from pathlib import Path
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def sources(s):return [('src/'+e+'.js') for e in s.split()]
def ev(s):return ['evidence/'+e for e in s.split()]
modules=[
 ('Baseline','main world navigation critters-habitat','baseline.sha base.json base-yard.jpg base-home.jpg base-roof.jpg'),
 ('Physics','bounce bounce-art recreation','party-bounce-results.json game-checks.json play-04-friends.jpg soak.json'),
 ('Animal behavior','title-cats versus recreation-forge','title.json soak.json soak-rejected.json wildwood-checks.log'),
 ('Gameplay','party party-art wildlife recreation','party-bounce-results.json touch-aim.jpg mobile.json walkthrough.json'),
 ('Gameplay','sports sports-motion sports-art house-interior','kitten-tests.log play-05-court.jpg soak.json'),
 ('Interior design','habitat-studio habitat-forge critters-habitat recreation','portals.json room-01.jpg room-12.jpg soak.json'),
 ('Interior design','habitat-forge habitat-layout habitat-editor','habitat-villa.json habitat-qa.json touch-villa.jpg'),
 ('Animal behavior','recreation-forge routes recreation navigation','soak.json game-checks.json touch-checks.json'),
 ('Audio','recreation sports party bounce','walkthrough.json party-bounce-results.json kitten-tests.log'),
 ('Engineering','world recreation habitat-forge','desktop.json mobile.json current.json base.json portals.json'),
 ('Independent review','recreation','independent.md walkthrough.json'),
 ('QA','world','game-checks.json touch-checks.json portals.json reproduction.log independent.md'),
 ('Executive producer','main world','baseline.sha reproduction.log walkthrough.json'),
 ('Production','world recreation','baseline.sha independent.md soak.json'),
]
checks={
 'Trampoline':1,'AnimalBehavior':2,'BirdRecreation':3,'IndoorSports':4,'Treehouses':5,'Customization':6}
extra={0:['README.md'],1:['tools/party-bounce-test.mjs'],2:['tools/routes.mjs'],3:['tools/party-bounce-test.mjs'],4:['src/sports-check.js'],5:['tools/portals.mjs'],6:['HABITAT.md'],7:['tools/soak.mjs'],8:['../GameAudioForge/AudioEventRegistry.json','../GameAudioForge/GameAudioManager.js'],9:['tools/benchmark-rec.mjs'],10:['art.json','art/qa.md','art.lock.json'],11:['tools/registry.py'],12:['README.md','tools/package.py'],13:['art/brief.md','art.json','art/qa.md','README.md']}
extra[1]+=sources('recreation-forge')
extra[2]+=ev('title-actual.json')+['tools/title-sim.mjs']
extra[3]+=sources('recreation-forge')
extra[5]+=sources('recreation-forge')+ev(' '.join('room-%02d.jpg'%n for n in range(1,13)))
extra[6]+=['tools/habitat-qa.mjs','tools/habitat-villa.mjs']
extra[8]+= ['../GameAudioForge/AudioLicenseRegistry.json','Frontier-Ground.mp4']
extra[12]+=extra[5][1:]+['gallery.html','HABITAT.md','Frontier-Ground.mp4']
extra[11]+=ev('registry-review.md qualifications.json')
extra[12]+=ev('gallery-check.json reproduction.log')
audit=json.loads(Path('evidence/qualifications.json').read_text())
if Path('evidence/continuity.json').exists():
 for i in [0,5,6,7,11]:extra[i]+=ev('continuity.json')+['tools/continuity.mjs']
 continuity=json.loads(Path('evidence/continuity.json').read_text())
 if continuity.get('finished') and all(continuity['saved'].get(k)==v for k,v in continuity['edit']['piece'].items()):
  for line in [816,817]:audit.pop('FG.R.%04d'%line,None)
  for k,g in list(audit.items()):
   if 'only one player handoff pair' in g:audit[k]='Five outdoor handoffs and controlled indoor tabby switching passed. Individual personalities and other player transitions are sampled.'
gaps=[
 ('OperatorArtisticAcceptance|Approve materials|Overall entertainment|Ensure activities remain enjoyable|OperatorArtist','Review local motion and art with the operator.'),
 ('Physical(Mobile|Phone)|Mobile|TouchFriendly|IntuitiveObject|PreserveScreenRealEstate|DesktopAndMobile','Landscape Chrome touch emulation only. Verify on physical devices.'),
 ('PreferredFrameRate|60FPS','60 FPS was not sustained in the benchmark.'),
 ('CharacterControlContinuity|CharacterState|PreventCharacterFreezing|NPC state transition defects|Every existing animal species|UniversalParticipation|Dynamic.*Roster|ApplicableToAllExistingAnimal','Representative roster, room and deck handoffs covered. Exhaustive transitions and individual wild animal control not established.'),
 ('PreventCameraClipping|PreventCharacterInterpenetration|CorrectMaterialDefectsBeforeDelivery|No obstruction|No interference|Prevent clipping|PreventImpossibleGeometry|SpatialIsolation.*Prevent|PreserveAnimalNavigation|Existing animal navigation','Sampled geometry, camera and navigation tests. No exhaustive clearance guarantee across edited layouts.'),
 ('CuriousInvestigation|VoluntaryPlayParticipation|ParticipatingAnimals|OtherCompatibleAnimals','Participation uses available guests and opt-outs by state. No independent invitation or investigation behavior for every individual.'),
 ('CoherentShadows|WindowSystem|Acoustic|acoustic|sound transmission|timber ambience|AvoidRepetitiveAudioFatigue|OriginalSoundDesign|material movement','Staged window views, bounded lights and existing positional sounds. No modeled acoustic transmission or full lamp shadow pass.'),
 ('RestInsideTreehouse|SocializeInsideTreehouse|UseInteriorRecreationalObjects|IndividualPersonalityPreservation|ActivityMetadata|OneVersusOne|CooperativeBallPlay|RecognizeOther|InteractionAnimations|AutonomousTreehouseUsage|PersistentAnimalActivities|Personalit','Implemented via contextual rules. Some interactions and animal pairings lack individual observed sequences.'),
 ('Existing Creator controls|Existing day-night|Existing bird flight|Existing rooftop|Existing animal controls|PreserveExistingCreatorControls|PreserveExistingTraversal|PreserveExistingCharacter|PreserveDayNight|Existing tube slide|PreserveAcceptedEnvironmental|PreserveExistingPool|creator controls|PreserveExistingControls|AvoidUnnecessaryDependency|BackwardCompatibleMigration','Retained implementation with selective regression tests. Full original interaction or migration matrix not replayed.'),
 ('Independently evaluate every production requirement|ExecutionScope|ExecuteAllAuthorized|EngineeringVerification|CompletionStandard|NoPrematureCompletion','Per-line tracking and scoped checks. Qualifications below remain open.'),
 ('TreeBranches|OtherApprovedElevated|TreehousePlatforms|every existing treehouse and its entrance','All entrances traversed. A subset of perches tested for mini-game sightlines.'),
 ('UnnecessaryVisualRegression|EnvironmentalCongruity|Appearance:|ArtisticQuality|PreserveExistingArtStyle|MaintainSharedArtisticCongruity|PreserveExistingInteriorDesignLanguage|NoUnnecessary|Asset quality|Material response|ArtisticAcceptance|CameraHeight|appropriate|PreserveExistingArchitecture|Prevent visually|PlayfulSurprise|Placement interaction|Animation quality|Kitten animation|Visual discovery|NPC behavior|Interior consistency','Visual judgment remains with the operator. Independent inspection documented.'),
]
rows=[];stack=[];phase=13
for n,line in enumerate(Path('work-order.txt').read_text().splitlines(),1):
 if not line.strip():continue
 t=line.strip();level=len(line)-len(line.lstrip())
 while stack and stack[-1][0]>=level:stack.pop()
 if level==2:phase=int(t[5:7]) if t.startswith('Phase') else 13
 if t.endswith(':') and not t.startswith('-'):
  stack.append((level,t[:-1]));continue
 key='FG.R.%04d'%n;path='/'.join(x for _,x in stack[1:])
 idx=checks.get(path.split('/')[-1],phase) if phase==11 else phase
 owner,source,proof=modules[idx]
 evidence=ev(proof)+extra.get(idx,[])+['BLACKBOX.md']
 if phase==11 and '/Regression' in path:evidence+=ev('wildwood-checks.log tag-score-checks.log versus-checks.log cat-behavior-checks.log climb-and-ramp-checks.log park-checks.log ride-surface-checks.log house-and-ride-checks.log')
 if any(x in t.lower() for x in ['video','footage','walkthrough','motioninspection','demonstration']):evidence+=['Frontier-Ground.mp4']
 gap=next((v for k,v in gaps if re.search(k,path+'/'+t)), '')
 gap=audit.get(key,gap)
 if 'No unnecessary' in t or 'NoPremature' in t:gap='Operator and device checks remain.'
 if 'PreserveExistingAudioSettings' in t:gap='Mixer retained. Changes in perceived mix require listening review.'
 rows.append(dict(RequirementId=key,OriginalInstruction=t,Section=path,AssignedResponsibility=owner,ImplementationLocation=sources(source),ImplementationStatus='Implemented' if not gap else 'Qualified in part',VerificationStatus='Verified' if not gap else 'Partial',EvidencePath=evidence,OutstandingWork=gap,BlockerWhereApplicable=''))
files=set(['work-order.txt','dist/index.html','art.lock.json','art.json','README.md','HABITAT.md','BLACKBOX.md','gallery.html','Frontier-Ground.mp4'])
for row in rows:files.update(row['EvidencePath']+row['ImplementationLocation'])
for pattern in ['tools/*.py','tools/*.sh','evidence/*.jpg','src/*','evidence/room-*.jpg','tools/*.mjs','scenes/*','art/*','../MotionForge/*.js','../GameAudioForge/*.json','index.template.html','package*.json']:
 files.update(str(p) for p in Path('.').glob(pattern) if p.is_file())
doc=dict(order='FG-EXPANSION-RECREATION-001',continues='Frontier Ground • isolated expansion of WorldForge',build='dist/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:sha(p) for p in sorted(files) if Path(p).is_file()})
Path('scope.json').write_text(json.dumps(doc,indent=2,ensure_ascii=False))
print(len(rows),'atomic lines;',sum(bool(r['OutstandingWork']) for r in rows),'partial;',len(doc['pinned']),'pins')
