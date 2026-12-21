exec(open('src/geo.py').read())
for name in ['rider','binding']:
 if not P("local/small/"+name+".glb").exists():continue
 o=load(name);contour(o)
