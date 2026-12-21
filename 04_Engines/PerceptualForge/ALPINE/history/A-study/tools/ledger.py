"""Run from ALPINE after review. Pending rows are intentionally visible in the repository inspector."""
from pathlib import Path
from hashlib import sha256
from datetime import datetime, timezone
import json
root=Path('.')
def dump(name,doc):
    Path(name).write_text(json.dumps(doc,indent=2,ensure_ascii=False)+'\n')
def digest(p):
    return sha256(Path(p).read_bytes()).hexdigest()
items=[]
def req(section,role,brief,impl,evidence,remaining='',block='',ready=False):
    i=sum(row['Section']==section for row in items)+1
    items.append(dict(RequirementId='ALP.'+section.split(' ')[0]+'.%02d'%i,Section=section,
        OriginalInstruction=brief,AssignedResponsibility=role,ImplementationLocation=impl.split(),
        ImplementationStatus='Implemented' if ready or not remaining else 'Partial' if impl else 'Pending',
        VerificationStatus='Verified' if not remaining and evidence else 'Pending',
        EvidencePath=evidence.split(),OutstandingWork=remaining,BlockerWhereApplicable=block))
motion='Needs connected, registered rider art and independent visual review'
hero='Needs construction views and reference lock before athlete modeling'
snow='Motion acceptance precedes snow qualification'
world='Requires motion and snow passage'
four='Requires qualified route and presentations'
plans='RECOVERY.md references/brief.md'
s='00 Recovery'
req(s,'Production','Recover parent, amendment, doctrine, prior comparative research and runtime contracts','RECOVERY.md','RECOVERY.md proof/baseline.sha256')
req(s,'Art','Archive both artistic authorities and graph, preserve provenance and reject nine-pose authority','references/brief.md','references/SHA256SUMS references/brief.md')
req(s,'Production','Protect accepted productions and existing Gaussian, hybrid and RenderForge paths','RECOVERY.md','proof/baseline.sha256 proof/preservation.log')
s='01 Identity'
req(s,'Art','Adult regular left lead, exact wardrobe, proportions, helmet, lens, graphics, gloves, boots and no extra logos','references/brief.md src/view.js','references/anchors.json references/brief.md','Inspect matching details and positions across production assets',hero)
req(s,'Art','One coherent rider and single board, fixed boot and binding contact and unchanged dimensions','src/kinematics.js','proof/kinematics.json proof/exchange.json','Fit actual approved rider and review garment, joints and binding contact',hero)
s='02 Camera'
req(s,'RenderForge','Elevated trailing camera, travel independent of torso, controlled smooth heading, vertical response and horizon','src/view.js src/state.js','proof/state.json proof/browser.json')
req(s,'Art','Inspect neutral long axis, downhill nose, correct left and right movement, full helmet, bindings and board in lower center','src/view.js','proof/browser.json references/anchors.json','Review full-resolution perspective and near occlusion independently',motion)
req(s,'Access','Reduced motion, adjustable motion, optional shake and blur','src/index.html src/view.js','proof/browser.json','Reduced heading implemented. Continuous camera slider and optional shake and blur remain open')
s='03 Authority'
req(s,'Motion','Fixed-step continuous position, segment, progress, velocity, heading, angle, steering, compression, ground and flight','src/state.js','proof/state.json proof/kinematics.json')
req(s,'Simulation','Start, select, jump, land, challenge, recovery and completion events, idempotent scoring and serializable snapshots','src/state.js','proof/state.json proof/browser.json proof/faults.json','Verify persistence with actual fork selection',world)
req(s,'Motion','Continuous control with momentum, surface response, acceleration, deceleration, reversal and no animation lock','src/state.js src/main.js','proof/state.json proof/browser.json')
s='04 Movement'
req(s,'Lab','Isolated neutral snow, minimal horizon, controlled light and playable free ride and gate drill','ALPINE.html src/view.js','proof/browser.json proof/state.json')
req(s,'Character','A • Test approved image references and turn/recovery pose registration','src/view.js references/anchors.json tools/validate-rider.mjs','references/anchors.json proof/browser.json','Replace screenshot sampling with registered motion masters',motion)
req(s,'BlenderForge','B • Compare repeatable pre-rendered animation at matched perspective','tools/blender.py','proof/blender.json','Pre-rendered character still missing. Mission Control owns imagery',hero)
req(s,'Character','C • Real-time articulated character and garment continuity','src/kinematics.js tools/controls.mjs','proof/kinematics.json','Solve controls only. Bind, weight and inspect hero and clothing',hero)
req(s,'Character','D • Compare hybrid articulation at matched perspective, detail, cost and responsiveness','',plans,'Test matched hybrid against A, B and C',hero)
req(s,'Motion','Neutral, initial, moderate, sustained, recover in both directions and recenter. Interrupt either direction and during compression','src/state.js tools/check.mjs','proof/state.json proof/browser.json','Logical pass. Need continuous visual transitions through all eleven stages',motion)
req(s,'Animation','Idle breathing, observation and weight shift. Preparation, launch, acceleration, glide and speed compression','src/state.js','proof/state.json','Finish distinct poses and continuous animation',motion)
req(s,'Animation','Partial and deep crouch, extension, jump anticipation through landing and recovery, progressive braking, balance corrections and restart','src/state.js src/kinematics.js','proof/kinematics.json proof/browser.json','Kinematic study and jump behavior only. Missing dedicated visual pose families',motion)
req(s,'Motion','Bind root, nose, tail, left and right bindings, body and surface references to pose metadata and controller','references/anchors.json src/state.js src/kinematics.js','proof/exchange.json references/anchors.json','Hidden landmarks remain estimates, compare model to approved dimensions',hero)
req(s,'Review','Qualify actual uninterrupted movement, stance, gear, contact, camera and stable identity before expansion','',plans,'Independent review and correction loop',motion)
s='05 Snow'
req(s,'Surface','Macro elevation and slope, authored grooming and deposits, fine normal, roughness and illumination in groomed, powder, packed, uneven variants','src/view.js src/state.js','proof/state.json','Early procedural response only. Need detailed slope, material, relief and lighting studies',snow)
req(s,'FX','Shadow alignment, continuous board traces, spray and local disturbance, suspend in air and resume on landing','src/view.js','proof/browser.json','Current marks reset at takeoff. Review registration and maintain past tracks across landings',snow)
req(s,'Review','Inspect no floating, no scrolling illusion, no disconnected effects in matched continuous light studies','',plans,'Independent matched snow inspection',snow)
s='06 Route'
req(s,'World','Summit Crown start, Powder Reach snowfield, Timberline forest fork, Sapphire Basin lake and rejoin, Ember Lodge arrival','',plans,'Build connected five-district course',world)
req(s,'World','Segment metadata for direction, elevation, width, boundaries, identity, links and representation, consistent landmarks','',plans,'Author and verify connections and approach',world)
req(s,'Gameplay','Free descent, timed runs, optional challenge scoring, progression and replayable choices','src/state.js','proof/state.json','Free and timed practice gates only. Add integrated route modes',world)
s='07 Representation'
req(s,'Rendering','Sky panorama, atmosphere, clouds, distant and intermediate mountains with depth, simplified mesh and Gaussian candidates','',plans,'Test camera envelopes and visual continuity',world)
req(s,'Rendering','Distant forest clusters, instancing, splats and hybrids, near forest spatial assets, active snow and interactive geometry','',plans,'Use same approach trajectory and illumination',world)
req(s,'Architecture','Contracts for access now and later, translation and direction, depth, lighting, occlusion, interaction, cost, failures and resource ownership','representations.json','representations.json','Lab manifest only. Quantify approach, translation, transition and landmark boundaries',world)
s='08 Blender'
req(s,'BlenderForge','Optional headless development backend, scriptable skeleton exchange into Three, player has no Blender dependency','tools/blender.py tools/exchange.mjs','proof/blender.json proof/exchange.json proof/browser.json')
req(s,'Production','Human rigging, clothing and cloth, equipment, environment, baking, synthetic depth, color and multi-view capture','tools/blender.py','proof/blender.json','Evaluate approved sources only. No imagery generated',hero)
req(s,'Economics','Compare procedural BARROS, ScultaForge, BlenderForge and hybrid authoring quality, cost, first and repeat usage, agent and runtime costs','',plans,'Record matched asset decisions and actual separate costs',hero)
req(s,'Rendering','Preserve Gaussian and hybrid code. Compare synthetic capture and vegetation against instanced mesh','RECOVERY.md','proof/baseline.sha256','No alpine capture trial or measured advantage',world)
s='09 Comparative'
for name,brief in [('A','Competent spatial baseline with culling, batching, instancing and continuous spatial travel'),('B','Relative frame with same geometry, then isolate recycling and reuse'),('C','Panorama, depth, selective geometry, common rider, Gaussian only when beneficial'),('D','Predetermined journey plus limited interactive variant, expose unsupported capabilities')]:
    req(s,'Presentation',name+' • '+brief,'',plans,'Preserve as distinct standalone specimen',four)
req(s,'QA','Match route, state, art, rider, audio and benchmark conditions. Record failures and capability differences without full factorial testing','',plans,'Compare qualified components and integrated experiences',four)
s='10 Audio'
req(s,'Sonic','Wind, snow, direction, woodland, airborne and landing sounds, smooth region transitions driven by state','src/audio.js','src/audio.js','Prototype synthesis only. Verify sound output, direction, forest and transitions',world)
req(s,'Sonic','Original recurring theme in summit, descent, forest, valley and arrival arrangements shared across specimens','',plans,'Compose and qualify original shared arrangements',four)
s='11 Interface'
req(s,'UX','Minimal optional speed, guidance, challenge feedback, completion, scenic mode','src/index.html src/main.js','proof/browser.json','Add scenic view and route guidance control to production UI',world)
req(s,'Input','Continuous keyboard, touch drag, alternative buttons, sensitivity, demo override and orientation option','src/main.js','proof/browser.json','Physical touch and tilt remain untested. Tilt input not implemented')
s='12 Measurement'
req(s,'Performance','A18 Pro 8 GB, 60 fps objective, 15 minutes or more with average, median, p95 and p99, memory and release behavior','tools/bench.mjs','proof/run-1280-901.json proof/run-1280-905.json proof/browser.json','Movement study only. Integrated repeated trials and additional resolutions outstanding',four)
req(s,'Performance','CPU, GPU when available, decode when relevant, activation overhead, input receipt to logic, presentation and submission','src/main.js tools/bench.mjs','proof/run-1280-901.json proof/inputs.json','Browser timing proxy only. Complete profile comparisons',four)
req(s,'Performance','Crop, atlases, bounded residency and eviction, download vs observed and estimated runtime memory','src/view.js src/renderforge.js','proof/run-1280-905.json','Original source sampled intact. Optimize production atlas after intake',motion)
req(s,'Economics','Asset, integration and repeat time, agent usage where available, package bytes, failure registry and tradeoffs','RECOVERY.md','proof/sustained.log','No asset comparison or agent billing evidence',four)
s='13 BLACKBOX'
req(s,'QA','Persistent requirement inventory, scope inspection with stale evidence and review alerts','tools/ledger.py','proof/preservation.log')
req(s,'QA','Identity, rear perspective, board orientation, reversal, crouch, flight, landing, bindings and effect contact checks','tools/check.mjs tools/browser.mjs','proof/browser.json proof/state.json proof/kinematics.json','Repeat on final rider and snow, independent visual inspection',motion)
req(s,'QA','Verify connections, landmarks, camera limits, representation transitions and applicable splats, meaningful decisions and complete descent','',plans,'Run both branches and replay descent under each representation',four)
req(s,'QA','Interrupt, duplicate notification, suspend, delayed loading, restore route and repeated disposal','tools/check.mjs tools/browser.mjs','proof/state.json proof/browser.json','Test delayed representation fallback and post-fork restore in production',four)
req(s,'QA','Common art and feature comparisons, sustained and offline testing, regression and reproduction','tools/browser.mjs','proof/preservation.log proof/rebuild.log','Rerun with all four integrated specimens',four)
s='14 Delivery'
req(s,'Production','Movement, snow, representation labs, four ALPINE specimens, browser launcher','ALPINE.html','proof/browser.json','Only movement lab available. Deliver remaining labs and launcher after gates',motion)
req(s,'Art','Character and movement authorities, continuous footage, snow study, matched gameplay stills and full walkthrough','references/brief.md','references/SHA256SUMS proof/Movement.mp4','Lab footage only. Remaining imagery through Mission Control and full walkthrough after gates',motion)
req(s,'Engineering','Editable source, Blender scripts, manifests, route graph, anchors, comparisons, limitations, receipt, ledger and reproduction instructions','README.md tools/ledger.py','README.md representations.json','Checkpoint source and receipt only. Full research package pending',four)
req(s,'Operator','Preserve prior titles, keep publication deferred and record operator approval separately','RECOVERY.md','proof/preservation.log','Operator visual and gameplay acceptance pending')
pinned={str(f):digest(f) for loc in ['src','references','control','proof','tools'] for f in Path(loc).rglob('*') if f.is_file() and f.suffix not in ['.pyc','.blend1'] and not f.name.startswith('scope') and not f.name.startswith('.')}
for f in ['ALPINE.html','package.json','package-lock.json','representations.json','RECOVERY.md','README.md','REPORT.md','BLACKBOX.json','THREE-LICENSE.txt']:
    pinned[f]=digest(f)
dump('scope.json',dict(order='PERCEPTUALFORGE-ALPINE-002',continues='PERCEPTUALFORGE-001 + 001-A',build='ALPINE.html',inventory=[x['RequirementId'] for x in items],requirements=items,pinned=pinned))
