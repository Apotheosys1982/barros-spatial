from pathlib import Path as P
p=P('flow.js');s=p.read_text().replace("import {powerBank} from './power/pack.js'","import {gripLayer,pivot} from './grip/pose.js'")
s=s.replace("export const depart=frame(pulse,handoff)","const exit=pivot(frame(pulse,handoff))\nexport const depart={...exit,h:exit.h*350/724/.395,r:exit.r-.28}")
s=s.replace("const palm=await palmLayer(root)","const grips=await gripLayer(root)\n const palm=await palmLayer(root,grips.open)").replace('bank=await powerBank(root),','')
s=s.replace('bank(0,null)','grips.set(0,null)').replace('const f=frame(secondary?pulse:sync,p)','const f=frame(secondary?pulse:sync,p)')
i=s.index('  prop.visible=secondary')
j=s.index('  root.userData.pose={palmUp',i)
s=s[:i]+'''  const grip=grips.set(p,f,!!secondary,handoff,zone)
  const pack=grip?.cell===1,carried=grip?.cell===0
  const palmUp=palm(t,f)
  const alt=Math.max(grip?.weight||0,palmUp||0)
  arm.material.uniforms.weight.value=fade*(1-alt)
  arm.visible=fade>0&&alt<.999
  // The free orb material belongs only to the world after handoff.
  if(carried){
   const point=pivot(f),d=.44*K
   halo.position.set(point.px*d,(.5-point.py)*d,-.44)
   halo.scale.setScalar(point.h*.94*d);halo.material.opacity=.26*grip.weight
   halo.visible=true
  }
''' +s[j:]
s=s.replace('pose={palmUp','pose={grip,crystal:palmUp?glove.userData.crystal:0,palmUp').replace('prop:prop.visible','prop:carried')
s=s.replace('[.55,-.147,.932','[.55,-.147,1.17').replace('[.50,-.036,.873','[.50,-.116,1.31').replace('[.65,-.047,.776','[.65,-.179,.776').replace('[.705,-.041,.749','[.705,-.183,.749').replace('[.777,-.067,.747','[.777,-.225,.747')
p.write_text(s)
p=P('motion/palm.js');s=p.read_text().replace('palmLayer(root)','palmLayer(root,open)').replace('uniforms:{atlas','uniforms:{open:{value:open},crystal:{value:0},atlas').replace('uniform sampler2D atlas;', 'uniform sampler2D atlas,open;uniform float crystal;')
s=s.replace('  gl_FragColor=vec4(col,','''  vec2 center=vec2(.678,.674);
  vec2 cp=(startUV-center)/max(.01,crystal);
  vec2 src=vec2(.637,.684)+cp;
  vec4 gem=texture2D(open,vec2((2.+clamp(src.x,.01,.99))/3.,src.y));
  float mask=1.-smoothstep(.045,.065,abs(cp.x)+.77*abs(cp.y));
  col+=vec3(.01,.48,.82)*crystal*exp(-length(startUV-center)*11.)*(.35+3.*l);
  col=mix(col,gem.rgb*1.5,mask*crystal);
  gl_FragColor=vec4(col,''').replace('  u.light.value=', '''  u.crystal.value=S(p,.556,.614)*(1-S(p,.672,.743))
  palm.userData.crystal=u.crystal.value
  u.light.value=''')
p.write_text(s)
p=P('motion/studio.mjs');s=p.read_text().replace("h.getObjectByName('Black pack')","h.getObjectByName('Authored grips'),h.getObjectByName('Left palm')").replace('motion/','grip/').replace('pass:-.54','pass:-.54,empty:-.553,raised:-.63,drop:.449,energy:.653')
P('grip/studio.mjs').write_text(s)
p=P('motion/inspect.sh');P('grip/inspect.sh').write_text(p.read_text().replace('motion/','grip/').replace('motion.jpg','ashera.jpg').replace('cell reach near turn open close fist reset returning away pulse pass follow finish settle','cell reach drop near turn open energy close reset returning pulse arc pass empty raised'))
