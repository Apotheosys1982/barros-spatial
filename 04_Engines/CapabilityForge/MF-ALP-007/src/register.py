from pathlib import Path as P
import json
f=P('../../../03_Registries/capabilities.json')
d=json.loads(f.read_text())
for name,engine,contract,entry,scope in [
 ('replayforge.commands','ReplayForge','README.md','timeline.mjs','Deterministic flat-state recording, ghost playback and seeking in ALPINE plus an independent cargo-lift fixture. No cross-version guarantee.'),
 ('motionforge.attachment','MotionForge','attachments.md','attachments.mjs','Resolve stance-relative contact, counterbalance hand and local grip location. Mirrored targets only, regular stance animated.')]:
 pre='04_Engines/'+engine+'/'
 d['capabilities'][name]={'engine':engine,'version':'0.1.0','contract':pre+contract,'entry':pre+entry,'verification':'04_Engines/CapabilityForge/MF-ALP-007/lab/tools/independent.mjs','receipt':'04_Engines/CapabilityForge/MF-ALP-007/lab/proof/reuse.json','verified_scope':scope}
f.write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
