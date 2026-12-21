from pathlib import Path as P
s=P('grip/pose.js').read_text().replace("import opened from './release.webp'","import opened from './release.webp'\nimport extended from './open.webp'").replace('[hold,open]=await Promise.all([carry,opened]', '[hold,open,free]=await Promise.all([carry,opened,extended]').replace('[hold,open])t.', '[hold,open,free])t.').replace('open:{value:open}','free:{value:free}').replace('hold,open;', 'hold,free;').replace('texture2D(open,q)','texture2D(free,st)').replace('st=vec2(uv.x*1.022,uv.y);','st=vec2(uv.x*(cell>1.5?1.:1.022),uv.y);')
s=s.replace('  float cuff=', '''  float z=0.;
  if(cell==1.){
  float cuff=''').replace('float z=cuff','z=cuff')
s=s[:s.index('  if(cell>1.5){')]+'''  }else{
   // Anatomical cross sections. Project the full width of the gauntlet
   // perpendicular to its length. Never use the cropped elbow as the outline.
   vec2 axis=vec2(.70710678),lateral=vec2(.70710678,-.70710678);
   float t=-dot(p,axis);
   float side=dot(p,lateral);
   if(t>-.02){
    float mixIn=smoothstep(-.02,.14,t);
    float center=.046+.153*t;
    float width=1.+.14*mixIn+.13*smoothstep(.17,.31,t);
    float lengthAlong=t+max(0.,t-.15)*.46+max(0.,t-.205)*5.6;
    float tilt=clamp(.45*swing-.45*bend,-.22,.29);
    float theta=tilt*mixIn;
    float c=cos(theta),s=sin(theta);
    vec2 line=-axis*lengthAlong+lateral*((side-center)*width+.046+.09*t);
    p=mix(p,mat2(c,s,-s,c)*line,mixIn);
   }
   if(cell>1.5){
    float tip=smoothstep(.13,.49,a);
    p.y-=tip*spread*.105;
    p.x+=tip*spread*.023;
   }
  }
''' +s[s.index('  gl_Position='):]
s=s.replace('  float shine=', '''  if(cell>1.5)color*=vec3(.65,.73,.84);
  float shine=''').replace('*(1-S(p,.77,.845))','*(1-S(p,.658,.722))')
s=s.replace('  if(!orb){', '''  if(release){
   // Release into an extended hand and drop immediately into the base pose.
   const phase=S(p,handoff,.687)
   x-=.017+.035*phase;y+=.025+.32*phase
   r=-.125-.249*phase;h*=1.11
  }
  if(!orb){''').replace('S(p,handoff,.623)*(1-S(p,.68,.765))','S(p,handoff,.647)')
P('follow/pose.js').write_text(s)
p=P('flow.js');s=p.read_text().replace("from './grip/pose.js'","from './follow/pose.js'").replace('  if(!p){','  if(!p || secondary>=.752){').replace('1-S(p,.918,.973)','1-(secondary?S(p,.677,.752):S(p,.918,.973))').replace('1-S(p,.79,.955)','1-(secondary?S(p,.612,.746):S(p,.79,.955))').replace('arm.visible=fade>0&&alt<.999','arm.visible=fade>0&&alt<.999&&secondary<handoff')
p.write_text(s)
for name in ['studio.mjs','inspect.sh']:
 p=P('grip')/name
 s=p.read_text().replace('grip/','follow/').replace('ashera.jpg','follow.jpg').replace('settle:-.77','settle:-.77,leave:-.587,relax:-.65,normal:-.78').replace('cell reach drop drive turn open energy close reset returning pulse arc pass empty raised','cell open reset pulse arc drive pass empty leave follow raised relax finish settle normal')
 (P('follow')/name).write_text(s)
