from pathlib import Path
import hashlib,json,csv,collections
def load(p):
 p=Path(p)
 return json.loads(p.read_text()) if p.exists() else {}
root=Path('../Frontier-Recreation')
old=load(root/'scope.json')
assert len(old['requirements'])==799
bad=[p for p,v in old['pinned'].items() if not (root/p).exists() or hashlib.sha256((root/p).read_bytes()).hexdigest()!=v]
assert not bad,bad
items=[r for r in old['requirements'] if r['OutstandingWork']]
assert len(items)==208
categories={
'Art or operator review':'20 21 86 87 89 26 27 44 45 109 165 339 340 357 377 415 546 654 660 1019 1022 1023 1030 1031 1042 1049 1058 1063 1064 1065 1067 1099 74 88 1060 1223 186 211 212 228',
'Governance and record coverage':'50 114 1203 1212 1213 1214 1215 1216 1217 1218 1221 54 64 67 1154 58 1074 1075',
'Device or mobile input':'35 397 843 844 845 975 1008 1156 1140',
'Compatibility and persistence':'29 30 31 32 34 53 704 789 822 1132 1133 1135 1136 1137 1138 692 693 694 820 699 714',
'Geometry and placement':'103 151 152 153 194 396 586 589 590 591 798 1066 1127 419 420 443 555 556 657 659 661 806 807 808',
'Perches, camera and reactions':'127 318 319 320 324 394 367 379 381 382 371 372 373 374 380 1096',
'Audio, lighting and materials':'531 583 584 585 787 940 954 955 956 967 943 946 959 960 961 968',
'Runtime performance':'926 927 988 976 981 983 994 1002',
'Character and activity coverage':'28 94 96 124 125 199 200 201 271 575 912 913 914 917 918 919 920 921 1083 259 295 448 456 458 513 666 667 668 669 670 671 672 674 677 678 679 680 878 879 880 881 882 883 884 885 886 891 462 463 1103 487 518 896 925 1059 1116'}
cats={int(i):c for c,v in categories.items() for i in v.split()}
assert len(cats)==208,len(cats)
status={}
if load('evidence/modules.json').get('passed'):
 status[981]=('verified here','Repeated same-geometry villa groups use InstancedMesh with visibility and transform fallback. tools/architecture-check.mjs and evidence/modules.json')
 status[983]=('verified here','Leased furniture, fixed contact buffer, reused effect meshes and fixed ball set. src/bounce-art.js, src/party-art.js, src/habitat-forge.js and evidence/modules.json')
if load('evidence/resources.json').get('passed'):
 for n in [926,927,988]:
  status[n]=('verified here','Camera tier checks plus live re-entry and reduced offscreen actor steps. evidence/resources.json and evidence/modules.json')
 status[1116]=('verified here','Same controlled visitor stayed through exit, absence and re-entry while its visit timer progressed. evidence/resources.json')
 status[808]=('verified here','Live occupied footprint edit resolved at next update. Room anchors recomputed on commit. evidence/resources.json')
if load('evidence/sustained.json').get('finished'):
 status[1002]=('verified here','Sampled Chrome process RSS and JS heap maxima reported with sampling limits in BLACKBOX.md and evidence/sustained.json. No dedicated GPU or physical memory peak inferred.')
 status[976]=('open','Review matched cadence and sustained distribution in BLACKBOX.md. No unconditional 60 FPS certification.')
 status[994]=('open','Aggregate frame and subsystem comparisons cover selected costs only. Per-feature aesthetic benefit remains a judgment.')
rows=[]
for rec in items:
 n=int(rec['RequirementId'].split('.')[-1])
 s,note=status.get(n,('open',rec['OutstandingWork']))
 rows.append(dict(id=rec['RequirementId'],instruction=rec['OriginalInstruction'],group=cats[n],performance='direct' if cats[n]=='Runtime performance' else 'related' if n in [925,1116,806,807,808,975,1008,1140,1156,575,912,913,914,917,918,919,920,921,1083] else 'other',original=rec['OutstandingWork'],current=s,note=note))
with open('qualifications.csv','w',newline='') as f:
 w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
report=dict(originalLines=len(old['inventory']),partialLines=len(rows),originalFilesVerified=len(old['pinned']),categories=collections.Counter(r['group'] for r in rows),performance=collections.Counter(r['performance'] for r in rows),status=collections.Counter(r['current'] for r in rows),verifiedHere=[r['id'] for r in rows if r['current']=='verified here'])
print(report)
Path('evidence/recovery.json').write_text(json.dumps(report,indent=2))
