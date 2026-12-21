import json,pathlib
from pathlib import Path
groups={
'Recovery':'PreserveBaselines RecoverCompiler NativeCPP WASM GLSL ProductionGI HDR ReflectionInfrastructure MaterialForge ImageForge ScultaForge ArtisticAuthorityProtocol ExecutionScopeLedger BLACKBOX HistoricalInkDefinitions SourceProvenance IndependentCouncil',
'Doctrine':'SurfaceInkV1 Macro ProductionYAML ReusableSkill ImageGeneration ReferenceDrivenMaterialCompilation HybridArtDirection VisualConceptRuntimeVerification RegisterCapabilities PreserveOriginalMacros',
'Exterior':'Dome DomePanels RotatingMechanism ObservationAperture Supports Facade WallAssemblies Roof Glazing Entrance Terrace Railings Lighting Foundation MountainIntegration',
'Interior':'MeridianSofa ArcChairs CairnTable Fireplace Archives Telescope Console Pendants Glazing Wall SecondaryFurniture Bedding Ceiling Flooring Cabinetry ScientificInstruments Accessories Transitions',
'Alpine':'Geology Stratification Erosion SnowDeposition TerrainVariation Scale AtmosphericDepth LandscapeIntegration',
'Artwork':'ArchitecturalStone GeologicalRock BrushedBronze PatinatedCopper StructuralMetal PanelFinishes Hardwood Walnut WovenTextile Leather DecorativeInlay SnowWeathering Concrete Ornament',
'Material':'ColorSpace UVScale Normal Roughness Metallic Height AmbientOcclusion Emission Transmission AnisotropicMetal MultiscaleDetail IntegratedOrnament Weathering PhysicalReflectance MaterialGallery',
'Graphics':'NativeResolution HDR Multisampling IndirectLightTransport Reflections TerrainBlending ExteriorIndirectLighting Controls OfflineExecution',
'Views':'DistantHero GroundApproach RoofDome RearElevation Terrace Entrance Lounge Chamber Panorama SurfaceCloseups Native4K MatchedZenith',
'Checks':'IndependentVisualReview ConceptFidelity GeometryIntegrity RuntimeMapBindings MechanicalOperation CollisionConsistency InteriorNavigation ExteriorNavigation Walkthrough Performance30FPS Performance60Preferred Memory Preservation CleanCompilation PackageSource OfflineDistribution Receipt ScopeReview OperatorApproval'}
for t in ['Exterior','Interior','Alpine']:groups[t+'Design']='ThreeConceptDirections IndependentCritique Selection Refinement DayTwilight DetailStudies SealedReferences EditableGeometry StandaloneInspection InRoomVerification'
rows=[]
for g,items in groups.items():
 for label in items.split():
  rows.append(dict(RequirementId=g+'.'+label,OriginalInstruction=g+' • '+label,AssignedResponsibility=g.replace('Design','') if g.startswith(('Exterior','Alpine','Interior')) else 'Director and surface materials',ImplementationStatus='InProduction',VerificationStatus='NotStarted',EvidencePath=[],OutstandingWork='Implement and verify',BlockerWhereApplicable=''))
doc=dict(order='RF-SURFACE-008',continues=['RF-SCOPE-007','RF-ART-005','RF-VIS-004','RF-GI-003'],build='Aether.html',inventory=[x['RequirementId'] for x in rows],requirements=rows,pinned={})
Path('scope.json').write_text(json.dumps(doc,indent=2))
