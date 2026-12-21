"""Map the source text by line address. Keep proposed gates and failures visible."""
import json,re,hashlib,sys
from pathlib import Path
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def ev(s):return ['evidence/'+name for name in s.split()]
def sources(s):return ['src/'+name+'.js' for name in s.split()]
def read(f):return json.loads(Path(f).read_text()) if Path(f).exists() else {}
pending='--pending' in sys.argv
phaseInfo=[
 ('Preservation','main world recreation','baseline.sha recovery.json','work-order.txt qualifications.csv'),
 ('Profiling','world renderer','cadence.json host.txt window-Frontier-Recreation.json before-probe.json before-gc.json matched.json window-Frontier-Performance.json','tools/matched.mjs tools/cadence.mjs MEASUREMENTS.md'),
 ('Profiling','world recreation','before-probe.json before-gc.json after-probe.json after-gc.json','tools/probe.mjs MEASUREMENTS.md'),
 ('Simulation','world-budget simulation-forge recreation-forge wildlife sports','modules.json rates.json resources.json soak.json','tools/rates.mjs tools/architecture-check.mjs SIMULATIONFORGE.md'),
 ('Residency','habitat-forge habitat-studio recreation simulation-forge','portals.json continuity.json resources.json','tools/resource-cycle.mjs tools/portals.mjs SIMULATIONFORGE.md'),
 ('Behavior','recreation-forge routes habitat-forge wildlife','soak.json modules.json resources.json continuity.json','tools/soak.mjs SIMULATIONFORGE.md'),
 ('Physics','sports-motion bounce bounce-art sports','sports.log bounce.log rates.json soak.json','src/sports-check.js tools/party-bounce-test.mjs'),
 ('Rendering','world world-budget wildlife lighting habitat-forge','runner.log modules.json matched.json dusk.json light-trade.json outdoors.json continuity.json gallery.json','comparison.html SIMULATIONFORGE.md VISUAL.md'),
 ('Architecture','simulation-forge world-budget habitat-forge recreation','resources.json modules.json','SIMULATIONFORGE.md tools/architecture-check.mjs'),
 ('Qualification','world recreation-forge','recovery.json baseline.sha','tools/carry.py qualifications.csv ../Frontier-Recreation/scope.json'),
 ('BLACKBOX','world recreation','matched.json sustained.json mobile.json portals.json resources.json runner.log','MEASUREMENTS.md tools/verify.sh tools/endurance.mjs BLACKBOX.md'),
 ('Delivery','world main','baseline.sha reproduction.log runner.log gallery.json checked.json','README.md SIMULATIONFORGE.md comparison.html MEASUREMENTS.md BLACKBOX.md VISUAL.md Frontier-15min.mp4')
]
notes=[
 ('ShaderVariantManagement|PreserveExistingDayNightBehavior','First light change caused new WebGL links. A stable light-count variant was measured separately. See BLACKBOX.md.'),
 ('SleepingInactiveBodies|AppropriateCollisionFiltering','Custom activity sleep and broadphase checks. No general solver sleep or exhaustive filter proof.'),
 ('IndependentSimulationScheduling|ExplicitResourceCleanup|PersistentModuleState','Activities have independent clocks and room leases with explicit release. Not every pre-existing sport has a separate export or unload boundary.'),
 ('SeparateDecisionFrequencyFromRenderFrequency|CacheStableBehavioralDecisions|AvoidRedundantNavigationRequests|ReuseValidPaths|InvalidatePathsOnlyWhenNecessary','The companion scheduler retains goals and plans. Hidden companions tick less often. Visible tracking remains per frame and live route retries are possible.'),
 ('IndividualSubsystemCost|CrossSubsystemInteractions|ShadowPassCount|NavigationTime','Instrumented combined and individual switches. Timings overlap and shadow pass counts are inferred from active refresh state.'),

 ('PreserveAllAcceptedFeatures|PreserveExistingVisualQuality|PreserveIndividualAnimalPersonalities|MaintainApprovedArtDirection|MaintainEnvironmentalCoherence|MaintainSurfaceDetail|PreserveAcceptedMaterialAppearance|Existing animal movement quality|OperatorAcceptance|VisualRegressionInspection','Matched views and sampled behaviors do not establish every interaction, aesthetic equivalence or operator approval.'),
 ('RecoverSustained60FPS|PreferredSustainedFPS|PreferredFrameBudgetMilliseconds|PerformanceRecoveryVerified|Demonstrate measured|sacrificing previously','A sustained capture result is conditional on browser pacing. No unconditional panel-rate or recovery guarantee.'),
 ('ResourceAllocation|GarbageCollectionStalls','Heap and resource counts and GC trace durations are available. Per-object allocation or per-frame attribution is incomplete.'),
 ('WorstCaseConcurrentActivity|Worst-case concurrent','Bounded synthetic load and observed simultaneous play only. No proof of a global maximum.'),
 ('ActiveRigidBodies','Spring riders and balls use bespoke motion. No external rigid-body solver count.'),
 ('PreventVisibleSimulationDiscontinuities|SmoothStateRestoration|SeamlessDetailedActivityRestoration|PreserveCharacterLocations|PreserveActivityProgress','Targeted handoffs and hidden activity recovery sampled. Additional movement and timing combinations are possible.'),
 ('MaintainIndividualAnimalPreferences|AvoidRedundantParticipantPolling|EventDrivenActivityCoordination','Preferences retained and room pairing is event driven. Active party target tracking still polls live positions.'),
 ('SelectiveResourceActivation|Prevent repeated loading|DetectMemoryGrowth','Cache warmed and repeat circuits checked. No unbounded lifetime guarantee or measurement of total GPU residency.'),
 ('AppropriateGeometryLOD|AppropriateOcclusionCulling|VisibilityAwareLightActivation','Whole-scene room occlusion and frustum filtering only. No aggressive mesh simplification or general occlusion query.'),
 ('AdditionalSportsModules|IndependentGameExport|PURRCORE: true|IndependentResourceOwnership|IndependentActivationAndDeactivation','Reusable lifecycle and disposal checks implemented. No independent game export or future production validation.'),
 ('ResolveAuthorizedEngineeringDeficiencies|FeatureRegressionInspection|CompletePerformanceEngineeringCycle','The original partial register and technical limitations are preserved in qualifications.csv and BLACKBOX.md.'),
 ('IdenticalMeasurementConditions','Same host, viewport, preset sequence and flags. OS thermals and autonomous actors cannot be held identical.'),
]
raw=Path('work-order.txt').read_text().splitlines()
rows=[];stack=[];phase=0
for line,src in enumerate(raw,1):
 if line<81 or line>389 or not src.strip():continue
 text=src.strip();level=len(src)-len(src.lstrip())
 while stack and stack[-1][0]>=level:stack.pop()
 if level==2:phase=int(text[5:7]) if text.startswith('Phase') else 0
 if text.endswith(':') and not text.startswith('-'):
  stack.append((level,text[:-1]));continue
 owner,code,logs,files=phaseInfo[phase]
 evidence=ev(logs)+files.split()
 reason=next((note for key,note in notes if re.search(key,text)),'')
 if phase==0 and 'Preserve' in text:evidence+=['evidence/runner.log','evidence/portals.json','evidence/continuity.json','evidence/sports.log','evidence/bounce.log','evidence/mobile.json','VISUAL.md']
 if phase==0 and 'Performance' in text:evidence+=['MEASUREMENTS.md','BLACKBOX.md']
 if phase in [1,2,10,11]:evidence+=['evidence/host.txt']
 if phase==10 and 'furniture' in text.lower():evidence+=['evidence/editor-touch.jpg']
 if pending:
  evidence=[p for p in evidence if Path(p).is_file()]+['work-order.txt']
  reason=reason or 'Qualification in progress'
 rows.append(dict(RequirementId='FG.P.%04d'%line,OriginalInstruction=text,Section='/'.join(t for _,t in stack),AssignedResponsibility=owner,ImplementationLocation=sources(code),ImplementationStatus='In progress' if pending else 'Qualified in part' if reason else 'Implemented',VerificationStatus='Partial' if reason else 'Verified',EvidencePath=evidence,OutstandingWork=reason,BlockerWhereApplicable=''))
files=set(['work-order.txt','dist/index.html','../WorldForge/src/house-layout.js','../WorldForge/dist/index.html','../Frontier-Recreation/dist/index.html','../Frontier-Recreation/scope.json'])
for row in rows:files.update(row['EvidencePath']+row['ImplementationLocation'])
for pat in ['tools/*.py','tools/*.sh','tools/*.mjs','evidence/*.jpg','evidence/*.json','src/*','scenes/*','fixtures/*','artwork/*/*','../MotionForge/*.js','../GameAudioForge/*.json','../GameAudioForge/GameAudioManager.js','index.template.html','package*.json','*.md']:
 files.update(str(p) for p in Path('.').glob(pat) if p.is_file() and not p.name.startswith('.'))
doc=dict(order='FG-PERF-002',continues='Recreation & Imagination / isolated WorldForge successor',build='dist/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:sha(p) for p in sorted(files) if Path(p).is_file()})
Path('scope.json').write_text(json.dumps(doc,indent=2,ensure_ascii=False))
print(len(rows),'lines;',sum(bool(r['OutstandingWork']) for r in rows),'qualified in part;',len(doc['pinned']),'pins')
