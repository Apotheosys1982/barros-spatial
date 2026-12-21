# Read the operator's JPEG without edits. Transfer local fabric light and dark detail
# to the skinned vertices. No output images or raster generation.
from array import array
ref=bpy.data.images.load(str(root/'references/turnaround.jpg'))
assert tuple(ref.size)==(591,1280)
pixels=array('f',[0])*len(ref.pixels)
ref.pixels.foreach_get(pixels)
bpy.data.images.remove(ref)
def read_value(x,y):
 start=(int(x)+(1279-int(y))*591)*4
 return max(pixels[start:start+3])
def fold(path,material,count,chart):
 # Interpolate loft control rings, then place local diagonal compression lines.
 rows=[]
 for i in range(1,len(path)):
  aa=path[i-1];bb=path[i]
  amount=5 if chart=='body' else 4
  for sub in range(amount+(i==len(path)-1)):
   v=sub/amount
   o,a,b=[aa[k].lerp(bb[k],v) for k in range(3)]
   w={key:aa[3].get(key,0)*(1-v)+bb[3].get(key,0)*v for key in set(aa[3])|set(bb[3])}
   u=(i-1+v)/(len(path)-1)
   row=[]
   for j in range(count):
    t=j*2*pi/count
    panel=chart=='body';sleeve='Shoulder' in chart
    side=-1 if 'Left' in chart else 1
    if panel:
     h=(o.z-pel.z)/(ch.z-pel.z)
     front=cos(t)>0
     px=(87 if front else 359)+sin(t)*(20 if front else 19)
     py=(640 if front else 639)-max(0,min(1,(h+.09)/1.17))*77
     refval=read_value(px,py)
     strength=refval/(.195 if py<574 else .62)
     mask=.5+.46*cos(4*t+h*2)
     y=h+.131*sin(2*t-2.9*h)+.056*sin(4*t+5*h)
     # Folds gathered from the hip into the side seams, softening at the yoke.
     amt=(.45+.55*mask)*min(1,max(.12,(.81-h)*2.7))
     shape=(.031*sin(3*t+5*h)+.012*cos(6*t-3*h)+amt*(.024*sin(y*33+sin(y*18))+.011*cos(y*59+t)))
     for loc,sign,amp in [(.11,1,.096),(.32,-1,.086),(.58,1,.069),(.71,-1,.042)]:
      d=(h-loc+.125*cos(t+sign*4*h)+.042*sin(3*t+loc*8))/.042
      shape+=amp*(.52*exp(-(d-1.28)**2)-.77*exp(-d*d))*(.62+.38*cos(2*t+loc))
     if h<-.025:shape*=.32
     if front:shape*=min(1,abs(sin(t))*4)
    else:
     h=u
     if sleeve:
      py=564+u*69
      px=359+side*(24+26*u)+6.0*sin(t)
      strength=read_value(px,py)/(.295 if .27<u<.415 else .144)
     else:
      py=645+u*95
      px=359+side*(14+14*u)+9.1*cos(t)
      strength=read_value(px,py)/.125
     y=u+.043*sin(t*2+5*u)+.017*cos(3*t-7*u)
     amp=(.031 if sleeve else .04)*(.64+.35*sin(t*2+11*u))
     shape=amp*(sin(y*45+.9*sin(23*y))+.42*cos(y*98-t))+ .021*sin(3*t-4*u)
     for k in range(6):
      loc=.31+.118*k+.027*sin(16*k+side)
      d=(u-loc+.048*cos(t+2*k)+.01*sin(t*3+k))/.021
      shape+=(.09 if sleeve else .125)*(.62*exp(-(d-1.44)**2)-.82*exp(-d*d))*(.7+.3*sin(t*2+loc*13))
     if u<.16 or u>.96:shape*=.4
     if not sleeve:shape+=.014*sin(6*t+14*u)
    idx=vert(o+(a*cos(t)+b*sin(t))*(1+shape),w)
    value=max(.19,min(1.7,strength**1.01))*(.8+min(.25,max(-.26,shape*2.45)))
    if panel:
     value*=.63+.37*min(1,abs(h-1.04)*4) if not front else .9
     if front and j in (0,1,count-1):value*=.61
     if not front and abs(h-.72)<.035:value*=.72
    else:
     value*=.61+.39*min(1,u*5)
    fabric[idx]=value*(.87+.13*sin(t*3.1+h*13)) if not panel else value
    row.append(idx)
   if rows:
    prev=rows[-1]
    for j in range(count):
     k=(j+1)%count
     t=(j+.5)*2*pi/count
     face([prev[j],prev[k],row[k],row[j]],material(i,int((j+.5)*(40 if chart=='body' else 24)/count),t))
   rows.append(row)
 if chart=='body':
  for ix in [0,8,count-8]:
   pts=[]
   for r,ring in enumerate(rows):
    if ix and not (9<=r<=36):continue
    outer=V(verts[ring[ix]])-V(verts[ring[(ix+count//2)%count]])
    pts.append(V(verts[ring[ix]])+outer.normalized()*.0012)
   cord(pts,.0036 if not ix else .0027,'Pelvis','Burnt' if not ix else 'Graphite')
   if ix:
    cord([pts[-1],pts[-1]-V((0,0,.026))],.004,'Pelvis','Metal')
 face(rows[0][::-1],material(1,0,0),False)
 face(rows[-1],material(len(path)-1,0,0),False)
