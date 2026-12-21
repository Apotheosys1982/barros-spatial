"""Write the repository-native BARROS Spatial skills and validate every reference."""
import pathlib,json,zipfile,os,subprocess,hashlib
P=pathlib.Path
root=P('../../..').resolve()
work='04_Engines/CapabilityForge/MF-ALP-'
skills=root/'.agents/skills'
docs=[]
def skill(key,title,when,needs,evidence,steps,limits,failed,refs):
 name='barros-v1-'+key
 refs=[work+s if s[:3].isdigit() else s for s in refs.split()]
 for ref in refs:assert (root/ref).is_file(),ref
 folder=skills/name
 folder.mkdir(exist_ok=True)
 text='---\nname: '+name+'\ndescription: '+json.dumps(when,ensure_ascii=False)+'\n---\n\n# '+title+'\n\n'+when+'\n\n## Dependencies\n\n'+needs+'\n\n## Demonstrated in ALPINE\n\n'+evidence+'\n\n## Procedure\n\n'
 text+='\n'.join(f'{i}. {s}' for i,s in enumerate(steps.split('|'),1))
 text+='\n\n## Limits\n\n'+limits+'\n\n## Failure to avoid\n\n'+failed+'\n\n## Reference implementation and receipts\n\nPaths start at the BARROS-Spatial repository root.\n\n'
 text+='\n'.join('- '+chr(96)+r+chr(96) for r in refs)+'\n'
 (folder/'SKILL.md').write_text(text)
 (folder/'agents').mkdir(exist_ok=True)
 (folder/'agents/openai.yaml').write_text('interface:\n  display_name: "BARROS · '+title+'"\n  short_description: '+json.dumps(when.split('.')[0][:62])+'\n  default_prompt: "Use $'+name+' to review the current work and apply the verified '+title+' procedure."\n')
 docs.append((name,title,when,refs))
skill('architecture','SpatialArchitecture','Recover an ALPINE-style game or map a new BARROS production to existing engine capabilities.',
'Use the repository root, current work order, registries, latest scope pointer and project receipts.',
'The same simulation drives four courses, three modes, the race ghost and independently directed replay. Pose choice is presentation state.',
'Run python3 lab.py resume and git status --short --branch. Reconcile the selected project against its receipt and current operator instruction.|Trace input → state.js → flow.js → poses.js → view.js. Inspect ghost.js and cinema.js for auxiliary consumers before adding a new system.|Record the dependency boundary and one repeatable acceptance test per change. Preserve the previous edition and storage keys. Use ./scope before delivery.',
'The global checkpoint can describe concurrent projects. Keep local evidence separate. ALPINE is frozen and further Tripo spend is suspended.',
'Building a new engine around a single demo leaves no evidence for reuse. Prove behavior on a second fixture before broad claims.',
'03_Registries/engines.json 012/README.md 011/lab/src/state.js 007/lab/proof/reuse.json')
skill('art','ArtisticAuthority','Preserve approved artwork and distinguish a technical pass from operator approval.',
'Retrieve the original reference registry, selected artistic anchor and applicable production contract.',
'The held Weddle from 008 survived 010 and 011. The game milestone was accepted with explicitly deferred defects.',
'Record the original file digest, view purpose and accepted scope. Keep crops as derivatives.|Use python3 09_Verification/art_gate.py 04_Engines/CapabilityForge/MF-ALP-008/art.json --through 5 to inspect the historical lock. For new work follow its own gates.|Review the complete rider in matching rear, side and close views. Record the actual operator decision separately.',
'No blanket artistic approval transfers to a new pose, athlete or asset.',
'A technically functional TripoSR athlete failed the visual test. A close-up of a shoulder cannot serve as another complete reconstruction view.',
'01_Protocols/art-authority.md 008/art.json 010/manifest.json 011/proof/Compare-54.jpg')
skill('render','RenderForge','Integrate a WebGL rider, environment and replay into a BARROS game.',
'Use the locked ALPINE package dependencies, a hardware accelerated browser, RenderForge backend and the registered atlas.',
'The Three.js backend renders the live game, inspection and alternate cameras. The release loads from an offline app and a public static origin.',
'Read renderforge.js and view.js. Keep physics independent from camera matrices and visual effects.|Run node tools/check.mjs from the derivative lab. Compare all rider variants and verify a fresh mount after disposal.|From the 012 folder run node src/check.mjs app on an installed copy. Test production separately using live mode.',
'The app packages a local script. The web loader fetches a large versioned script. Match the actual loader target before testing.',
'The badge injected on the first hosted test covered Pause. Check actual pointer input on the live host as well as desktop offline.',
'012/lab/src/renderforge.js 012/lab/src/view.js 012/src/boot.js 012/proof/live.json')
skill('blender','BlenderForge','Evaluate registered 3D posture corrections in an editable Blender project.',
'Use Blender 4.5, Python with NumPy and SciPy, source GLBs, UVs, landmark weights and the 011 adapter.',
'Headless Blender created editable additive keys and evaluated the corrected geometry for twelve poses. P06 remained untouched.',
'In a derivative working copy inspect Supernova-Identity.blend. Toggle one whole pose at a time. Zero all three keys to recover the registered basis.|Run lock.py through the src/py wrapper before bash src/blender blend_lock. Keep the existing master safe from overwrite.|Read evaluated positions with export.py, retain indices and UVs, update tangent frames and confirm connected components. Compare with the original under identical views.',
'The build processes registered whole surfaces. Separate role-specific skinning is needed for arbitrary skeletal motion.',
'UV seam duplicates can separate under independently calculated offsets. Weld by position for field diffusion and preserve the UV vertex mapping.',
'011/src/lock.py 011/src/blend_lock.py 011/src/export.py 011/proof/blender.log')
skill('mesh','MeshForge','Prepare same-pose reconstruction views and qualify archived 3D masters.',
'Use the approved source sheets, per-view manifest, original archive and mesh inspectors. Begin offline.',
'The pipeline preserves image sources, reconstruction masters and separate reduced runtime derivatives for 13 poses.',
'Split each posture into complete views. Check handedness, bindings, shoulder continuity, edge grip and equipment count. Hash crops alongside their source.|Inspect alignment by deck and anatomy. Keep the raw mesh independent of Blender edits and runtime reduction.|Run connected geometry checks on fused assets and orbit all sides. Inspect real materials and silhouette before deciding to optimize.',
'Connectedness alone does not detect duplicated limbs on a joined surface. Separate equipment may legitimately have multiple islands.',
'The review exposed extra gloves and detached fragments. Never feed multiple motion stages into one static multi-view job.',
'010/src/crop.cjs 010/src/connected.py 010/src/reduce.mjs 010/manifest.json 011/lab/tools/check.mjs')
skill('tripo','TripoProduction','Audit Tripo Studio reconstruction provenance or plan an explicitly authorized new production.',
'Use previous receipts and local archives first. Any new work needs its own authorization, authenticated Studio schemas, entitlement, price and eligible artwork.',
'Twelve additional pose jobs plus an existing Weddle were recorded in 010. Inspect the actual task receipts for version and status. Historical costs do not establish current prices.',
'For ALPINE stay offline and do not run jobs.py, queue.py or upload tools. Recover the master by its manifest and digest.|For a separately authorized production compare the live catalog and exact version against the request. Verify view order, same-pose registration, model parameters and cost before dispatch.|Persist intent and an idempotency key. Recover uncertain jobs by task ID. Inspect the unmodified returned master before any retopology. Record actual balance change separately from estimates.',
'No silent model fallback. Keep signed grants and credentials out of evidence and static web directories.',
'The legacy TripoSR result and full-body trial cannot stand in for accepted pose masters. An interrupted client does not prove a job failed.',
'010/src/jobs.py 010/src/queue.py 010/proof/P01.json 010/BLACKBOX.json')
skill('motion','MotionForge','Connect stance-relative grips, balance and interruptible athletic movement.',
'Use authoritative input, terrain and contact state, equipment coordinates, handedness and motion constraints.',
'Stance-relative contact targets and the independent cargo-lift replay fixture were verified in 007. In ALPINE the articulated and example-based presentations remain separate.',
'Resolve leading and trailing hands from stance. For a Weddle use the leading hand on the toeside edge between bindings. For Indy use the trailing hand.|Keep the board, boots and athlete under the same global rotation. Drive compression, extension, air and release from state. Verify the free palm faces down.|Test early release, both spin directions, interrupted turns and landings. Compare joints and clothing from behind and in orbit.',
'Mirrored target math is narrower evidence than a fully animated alternate stance.',
'A solver can reach the correct hand point while pinching a sleeve. Review the entire body and the glove-to-cuff transition.',
'04_Engines/MotionForge/attachments.mjs 04_Engines/MotionForge/two-bone.mjs 007/lab/proof/reuse.json 011/lab/src/cuff.js')
skill('atlas','PoseAtlas','Connect independently reconstructed motion examples without assuming shared topology.',
'Use board-frame GLBs, semantic handles, sparse per-vertex weights, pairwise residuals and the fixed-rate simulation.',
'The runtime uses 13 whole surfaces and 20 transition pairs. The matched race exercises 48 pose changes.',
'Read flow.js. Select glide, carve or load on the ground and timed posture knots from the active flight, grab and recovery state.|Transform both surfaces toward the common landmark frame. Use bridge.py in a copy to diffuse symmetric nearest-neighbor residuals. Keep original indices and UVs.|Display the dominant surface with weighted displacements and cuff stabilization. Preserve control interruption and world spin. Compare the exact adjacent ticks before and after each switch.',
'This is discrete surface selection with fitted transition geometry. It can still change stripes, graphics and silhouette at switches.',
'Direct vertex interpolation across unrelated meshes is invalid. Holding the lower area too rigidly increased mean switch distance to 15.92 mm.',
'011/lab/src/flow.js 011/lab/src/poses.js 011/src/bridge.py 011/proof/switches.json')
skill('identity','CharacterIdentityLock','Normalize the same athlete across distinct 3D poses using equipment and anatomical landmarks.',
'Use the shared identity_lock.py, NumPy, SciPy, welded adjacency, a protected master and the sport-specific profile.',
'In the 011 replay mean symmetric nearest-vertex change dropped from 14.71 to 12.22 mm across 48 switches. P06 stayed byte-identical.',
'Measure shell, central deck, boot sections and local garment spans in metres. Protect the master. Define signed landmark rows with target lengths, uncertainty, mobility and hard pins.|Use solve to fit links, diffuse the correction field on welded vertices and restore UV duplicates. Keep glove corrections tied to the cuff and avoid moving grab contacts.|In 011 run bash src/py src/check_solver.py. Inspect measurements.json, both sides of every switch and the matched inspection views. Record residual panel and material differences.',
'The solver does not infer hidden anatomy. The distance includes genuine motion, omits texture changes and cannot prove visual continuity.',
'Scaling the whole bounding box erases crouch. Treat obscured elbow-to-glove chords and garment masks as uncertain.',
'04_Engines/MotionForge/identity_lock.py 04_Engines/MotionForge/identity_lock.md 011/src/check_solver.py 011/proof/measurements.json 011/BLACKBOX.json')
skill('perceptual','PerceptualForge','Choose environmental or athlete representations by viewpoint, interaction and cost.',
'Use the ALPINE representation study, route metadata, matched cameras and a controlled run.',
'The reference combines distant scenery with near-field geometry, terrain shading, snow interaction and pose-specific athlete assets.',
'Classify each element by camera range, expected lateral parallax, foreground occlusion, lighting and collision needs.|Inspect ground.glsl, forest.js and snow.js. Test approach, close pass, takeoff, track suspension and landing. Keep route coordinates authoritative.|Compare equivalent content under fixed framing and record CPU, GPU where available, memory and failures before making a selection.',
'ALPINE does not establish universal superiority for hybrids, splats or camera-relative rendering.',
'A distant panorama can disguise a weak foreground. Moving coordinates alone does not remove geometry or draw submissions.',
'04_Engines/PerceptualForge/ALPINE/representations.json 011/lab/src/ground.glsl 011/lab/src/forest.js 011/lab/src/snow.js')
skill('cinema','CinematicDirection','Direct replay cameras and a HUD-free menu film from an existing performance.',
'Use a compatible recorded run, the game camera library, local Chrome, FFmpeg and an explicit output frame rate.',
'The release loops a muted HUD-free cut of a recorded run and provides pause, reduced motion and static fallback. The social card uses an actual trick frame.',
'Use the 011 standalone build as local/frozen.html in a separate 012 workspace. Generate shot samples with node src/takes.mjs. Review the full board and both arms at the cut.|Set lens, inclusive tick interval and step in src/takes.json. Run node src/takes.mjs --film and bash src/encode.sh. Keep the loop aligned to an adjacent tick.|Inspect the actual desktop and portrait crops. Stop playback during gameplay and when hidden. Check the alternate inspection view for occluded frames.',
'Offline 30 fps output can use slow motion. It measures neither live frame rate nor controller latency.',
'The gate hid the landing in the earlier hero shot. A second inspection angle is needed when scenery blocks a contact point.',
'012/src/takes.mjs 012/src/takes.json 012/src/boot.js 011/src/landing.mjs 011/lab/src/lenses.js')
skill('performance','PerformanceQualification','Separate game performance from reconstruction cost and offline video timing.',
'Use the target hardware, a versioned build, fixed run, power and thermal notes, browser frame timestamps and process memory evidence.',
'ALPINE has short interactive checks, repeatable replay, sampled load time and Blender resource logs. The 60 FPS sustained performance objective remains open.',
'Record hardware, browser, display size, power source, warm-up and thermal observations. Disable hidden tabs and avoid simultaneous exports.|Use the same route, rider, effects and ghost configuration for a 15-minute active run. Record average FPS, median, p95 and p99 frame time, pause exclusions, peak memory and repeated disposal.|Separate download bytes, resident resources, build cost, input event timing and frame submission. Publish raw evidence and distinguish observations from unknowns.',
'Browser submission is not display latency. Emulated phone layout cannot qualify physical mobile hardware.',
'A brief 60 FPS sample cannot qualify sustained performance. Do not treat encoded frame counts or a whole-system swap snapshot as a benchmark.',
'011/src/qa.mjs 011/proof/qa.json 011/proof/blender.log 012/proof/live.json 012/proof/touch.json')
skill('archive','ProductionArchival','Freeze and rehydrate a BARROS game while keeping private assets separate from a web release.',
'Use a versioned folder, SHA-256 tool, authority records, editable sources, deployment receipt, the latest scope ledger and an explicit publication decision.',
'ALPINE 1.0 preserves original and derivative models, artwork, settings, comparisons, prior builds and a separate Netlify distribution.',
'Start from the release inventory. Verify hashes before copying into a fresh working tree. Keep signed URLs, secret material and raw masters out of public files.|Verify the installer, menu, gameplay, offline replay and social metadata. Only for an authorized publication use the release-specific project ID, inspect the exact web directory and deploy through the CLI.|Record the immutable deploy ID, limitations and previous state. Update the project receipt and inventory, inspect ./scope and acknowledge only reviewed alerts.',
'The on-disk snapshot shares the same physical disk. External backup and new publication require separate handling.',
'The parent folder was linked to another project. Never let implicit CLI discovery choose a deployment target. Avoid reusing an old deployment script for a different title.',
'012/src/archive.py 012/src/publish.sh 012/src/cards.py 012/proof/deploy.json')
assert len(docs)==13
index=['# BARROS Spatial Skill Pack V1.0','','Repository-native procedures for working from the frozen ALPINE reference. Extract the pack at a BARROS-Spatial root with the referenced source tree. Start with the relevant skill below. Existing broader project skills remain in place. Further ALPINE Tripo jobs are suspended.','','| Skill | Use |','|---|---|']
validation=[]
with zipfile.ZipFile('BARROS-Spatial-Skill-Pack-V1.zip','w',zipfile.ZIP_DEFLATED) as z:
 for name,title,when,refs in docs:
  directory=skills/name
  index.append(f'| [{title}](../../../.agents/skills/{name}/SKILL.md) | {when} |')
  out=subprocess.check_output(['python3',str(P.home()/'.codex/skills/.system/skill-creator/scripts/quick_validate.py'),str(directory)],text=True)
  validation.append(dict(name=name,title=title,refs=refs,validator=out.strip(),sha256=hashlib.sha256((directory/'SKILL.md').read_bytes()).hexdigest()))
  for f in [directory/'SKILL.md',directory/'agents/openai.yaml']:z.write(f,f.relative_to(root))
 doc='\n'.join(index)+'\n'
 P('SKILLS.md').write_text(doc)
 z.writestr('SKILLS.md',doc.replace('../../../.agents','.agents'))
P('proof/skills.json').write_text(json.dumps(validation,indent=2))
print(len(docs),'validated',sum(len(i['refs']) for i in validation),'references resolved')
