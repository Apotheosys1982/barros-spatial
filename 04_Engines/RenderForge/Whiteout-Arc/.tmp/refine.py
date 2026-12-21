from pathlib import Path as P
p=P('arc/pose.js')
s=p.read_text().replace('1.23','1.42').replace('1.18','1.39').replace('1.17','1.36').replace('float length=max(0.,d-.13);','float extra=max(0.,d-.29);').replace('float depth=pose.y*(1.-.78*smoothstep(.08,.46,d));','''float near=cell<.5?.44:.57;
  float depth=pose.y*(1.-.75*smoothstep(near-.26,near,d));''').replace('float along=d+length*length*2.35;', 'float along=d+extra*extra*1.35;').replace('float width=1.+.39*smoothstep(.08,.41,d);','float width=1.+.14*smoothstep(.21,.46,d);').replace('uniform vec4 pose,seam;', 'uniform float cell;uniform vec4 pose,seam;').replace('vec4 s=texture2D(atlas,vec2((max(0.,cell-1.)+p.x)/3.,p.y));','''vec4 s=texture2D(atlas,vec2((max(0.,cell-1.)+p.x)/3.,p.y),-.45);
   s.a=smoothstep(.19,.86,s.a);''').replace('acc.a<.045','acc.a<.165').replace('.36*S(speed,.034,.104)', '.31*S(speed,.05,.115)')
p.write_text(s)
p=P('arc/take.js')
s=p.read_text().replace('-.293,.357','-.333,.371').replace('-.147,.462','-.221,.462').replace('-.046,.592','-.136,.592').replace('.026,.767','-.067,.767').replace('.057,.991','-.021,.991').replace('-.545,.271','-.545,.32')
p.write_text(s)
p=P('flow.js')
s=p.read_text().replace('Math.sin(lift*1.8)*.082','Math.sin(lift*1.8)*.082+.18*S(p,.395,.563)*(1-S(p,.611,.715))')
p.write_text(s)
