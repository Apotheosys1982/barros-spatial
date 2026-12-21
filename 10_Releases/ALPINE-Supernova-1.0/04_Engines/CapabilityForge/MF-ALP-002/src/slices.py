from pathlib import Path
exec(Path('src/base.py').read_text())
o=load('jacket',270)
b=bmesh.new();b.from_mesh(o.data)
for h in [.31,.38,.4,.42,.44,.46,.48,.50,.52,.54,.56,.58]:
 v={v for v in b.verts if v.co.z<h}
 islands=[]
 while v:
  seed=v.pop()
  queue=[seed];arr=[]
  while queue:
   a=queue.pop();arr.append(a.co.x)
   for e in a.link_edges:
    u=e.other_vert(a)
    if u in v:v.remove(u);queue.append(u)
  if len(arr)>10:islands.append((len(arr),round(min(arr),3),round(max(arr),3)))
 print('CUT',h,islands)
