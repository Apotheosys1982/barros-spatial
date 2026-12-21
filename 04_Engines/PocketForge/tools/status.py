from pathlib import Path
import json
P={}
def group(i,refs,note=''):
 P[str(i)]=[refs.split(),note]
group(-1,'README.md Handbook.md BLACKBOX.md Recovery.md art/decision.md','')
group(0,'Recovery.md inherited/ir.js inherited/simulation-forge.js evidence/preserved.txt')
group(1,'art/brief.md art/concepts.png art/refined.png art/spec.md art/decision.md study/qa.md evidence/standalone.json')
group(2,'src/game.js src/app.js src/audio.js src/scene.js Handbook.md evidence/regression.json')
group(3,'data/tabby.json data/characters.json study/tabby.png study/hare.png study/otter.png study/geometry.png study/qa.md study/match.md evidence/regression.json dist/Gallery.html')
group(4,'evidence/motion-review.md src/art.js src/scene.js src/sprites.js evidence/cost.json study/gallery.json study/textures.png evidence/occlusion.jpg evidence/seam1.jpg study/qa.md')
group(5,'src/scene.js study/gallery.json study/match.md study/qa.md evidence/portrait.jpg evidence/touch.jpg')
group(6,'src/world.js data/world.schema.json data/manifest.json tools/world.mjs tools/story.mjs tools/districts.mjs evidence/maps.json evidence/clean.json')
group(7,'dist/Laboratory.html study/qa.md study/mesh.json study/hero.jpg study/alt.jpg evidence/cost.json evidence/regression.json evidence/standalone.json')
group(8,'data/world.json tools/story.mjs tools/districts.mjs evidence/journey.json evidence/Journey.mp4 study/west.jpg evidence/finale.jpg')
group(9,'evidence/puzzle.json src/game.js src/world.js evidence/journey.json evidence/maps.json evidence/regression.json')
group(10,'evidence/audio.txt src/audio.js Provenance.md evidence/Journey.mp4')
group(11,'dist/Lanternwood.html evidence/clean.json evidence/journey.json evidence/regression.json evidence/touch.jpg package-lock.json')
group(12,'evidence/connection.json tools/portal.mjs dist/Editor.html data/agent.json data/edited.json evidence/editor.json evidence/maps.json evidence/Workshop.mp4 src/editor.js')
group(13,'Handbook.md evidence/editor.json evidence/regression.json evidence/preserved.txt')
group(14,'Measurements.md evidence/host.txt evidence/cost.json evidence/sustained.json evidence/release.json tools/endurance.mjs tools/release-bench.mjs')
group(15,'evidence/motion-review.md tools/audit-run.py BLACKBOX.md tools/register.py tools/scope.py evidence/regression.json evidence/journey.json evidence/editor.json evidence/maps.json evidence/clean.json evidence/preserved.txt')
group(16,'README.md Handbook.md Provenance.md BLACKBOX.md Measurements.md evidence/clean.json tools/handoff.py')
P['limits']=[
 ['High.*quality|HandcraftedAppearance|EnvironmentalCongruity|ArtisticFidelity|VisualCharacteristics|IndependentArtDirector|ExpressiveCharacterSilhouettes|Approve|ArtisticAcceptance|IndependentArtisticReview|QualityStandard','Internal art review and visual evidence are recorded. Operator acceptance remains separate.'],
 ['ArchitecturalScale|Construction|AmbientIllumination|Cinematic|InteractiveMachinery|AtmosphericWeather|DayNightTransition','Implemented within the bounded reference design. Validate other scenes and styles separately.'],
 ['VerificationEvidence|DetectStaleEvidence|DetectMissingEvidence|ScopeInspection|RegisterEvery|ActualRequirementEvidence','Per-line audit uses phase-level file evidence. The checker detects missing and changed files, not semantic correctness.'],
 ['LicenseStatus|ResearchBoundary|TechnicalReference','Reference inspected as background. No code or license rights assumed.'],
 ['FirstPerson|FutureSupport|PreserveCompatibilityContract|Compatible.*Services','Future or portability scope remains unqualified.'],
 ['IndependentSaveNamespace|IndependentInputRegistration|ModuleIndependence|HostAgnostic|IndependentAudioLifecycle','Standalone activation and isolated playtest only. One input owner assumed. No live host integration.'],
 ['OptionalExploration|Recreational|Entertainment|GradualWorld|MeaningfulPlayer|MeaningfulInterior','Scripted proof and qualitative review only. Human playtesting is outstanding.'],

 ['OperatorAcceptance|OperatorArtistic|ExternalPublication|ReleasePolicy|HumanPlaytest','Operator artistic and play acceptance remain open. No publishing.'],
 ['PhysicalMobile|PhysicalDevice|RecordActualDeviceResults|MobileBrowser|MobileCompatibility|MobileRequirements','Touch and viewport emulation only. Physical phone untested.'],
 ['Sustained|MemoryStability|MinimumDuration|FrameTimeBudget|P99Frame|P95Frame|MedianFrame|AverageFrame|LongFrame|ObservedMemory|PerformanceQualification','15 minutes on archived CP05. Later revision has shorter matched-area runs.'],
 ['GarbageCollection|ResourceAllocation|TextureMemory|GeometryMemory|VisibleTriangles|WorstCase|WorstCaseEnvironmentalDensity|AdaptiveShadow','Proxy counters, manual shadow presets and bounded stress scenes only. No exhaustive memory, GC or worst-case guarantee.'],
 ['OptionalNormal|OptionalEmissive|ShadowRepresentation: true','Normal and emissive maps omitted. Cutout shadows use frame alpha.'],
 ['LeaveResidence|TravelToWorkshop|VisitCommunity|TendGarden|RestNearWater|ReturnToResidence|IndividualPreferences|SocialInteraction|AutonomousCharacterActivities','Local schedules, dwell poses and greetings. No cross-map NPC travel or persistent social model.'],
 ['IndependentMotionInspection|NoUnintentionalFrameJitter|StableSpriteAnimation|PreventExcessiveTemporalShimmer|CorrectOcclusion|OcclusionManagement|SpriteDepthOcclusion|ArtisticInspection|GameplayReview','Selected artwork, clips and camera routes inspected. Human gameplay review and exhaustive edge cases open.'],
 ['SharedEngineCompatibility|ExistingCapabilityIntegrity|RecoverExistingBARROS|ReuseCompatible|IntegrationCompatibility','Inspected selected interfaces and reused local helpers. No full cross-engine or prior-game regression suite.'],
 ['ClassSystems|GriffonCovenant|PURRBOY|PURRCORE|ArcadePlatformer|ClassicPixel|FreeCameraOrbit|FutureHostAdapter|FutureIntegration','Future or excluded work recorded for handoff. No host or other renderer commissioned.'],
 ['Rain: true|WindAffected|StructuredActivitySelection|ActivitySchedules|ResourceEviction|LightPlacements|EmissiveObjectReferences|EnvironmentalStateChanges|SpatialAudioWhereAppropriate','Bounded profile implementation. Refer to Handbook for supported behavior and authoring limits.']
]
Path('status.json').write_text(json.dumps(P,indent=2))
