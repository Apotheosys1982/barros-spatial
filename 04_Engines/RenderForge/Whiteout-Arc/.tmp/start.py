from pathlib import Path as P
s=P('flow-scope.py').read_text().replace('RF-GAME-014D-Ashera','RF-GAME-014D-Arc').replace('RF-GAME-014D-Flow','RF-GAME-014D-Ashera').replace('Whiteout-Ashera','Whiteout-Arc').replace("closing='close'", """items.update({
 'arc':('Use operator arm crops for artwork and throw rhythm','arc/spec.md arc/art.lock.json proof/arc.json'),
 'hybrid':('All three black forearm poses from approved strip and short moving exposure','arc/pose.js proof/arc.jpg Throw.mp4'),
 'return':('No lingering claw, clean base recovery','proof/grip.json'),
})
closing='close'""")
P('flow-scope.py').write_text(s)
for file,a,b in [('preserve.sh','power grip follow','power grip follow arc'),('package.py',"['follow'","['arc','follow'"),('verify-flow.sh','sh follow/inspect.sh','sh arc/inspect.sh'),('verify-flow.sh','Ashera','Arc'),('index.html','Ashera','Arc')]:
 f=P(file);f.write_text(f.read_text().replace(a,b))
p=P('preserve.sh')
p.write_text(p.read_text()+"""python3 - <<'END'
import hashlib,json,pathlib
root=pathlib.Path('../Whiteout-Ashera')
for f,h in json.loads((root/'scope.json').read_text())['pinned'].items():
 assert hashlib.sha256((root/f).read_bytes()).hexdigest()==h,f
print('Ashera pins match')
END
""")
