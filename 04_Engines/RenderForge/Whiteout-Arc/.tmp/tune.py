from pathlib import Path as P
p=P('arc/pose.js')
s=p.read_text().replace("import held from '../follow/hold.webp'\n","").replace('createArc(root)','createArc(root,hold)').replace('const [hold,empty]=await Promise.all([held,strip].map(src=>loader.loadAsync(src)))','const empty=await loader.loadAsync(strip)').replace('cell<.5?.44:.57','cell<.5?.46:.622').replace('texture2D(atlas,vec2((max(0.,cell-1.)+p.x)/3.,p.y),-.45)','textureLod(atlas,vec2((max(0.,cell-1.)+p.x)/3.,p.y),.45)').replace('const exposure=.31*S(speed,.05,.115)','''// Roll through contact between authored poses while keeping the cuff anchored.
  const roll=k===1?-.19*S(frame,175.45,176.25):k===2?.25-.45*S(frame,176.25,177.45):k===3?.26*(1-S(frame,177.4,178.4)):0
  const exposure=.31*S(speed,.043,.106)''').replace('next.r-prev.r','next.r-prev.r-(k?.065:0)').replace('set(scale,z,r,axis)','set(scale,z,r+roll,axis)').replace('key:[','roll,key:[')
p.write_text(s)
p=P('flow.js');p.write_text(p.read_text().replace("from './follow/pose.js'","from './arc/carry.js'").replace("await createArc(root)","await createArc(root,grips.hold)"))
s=P('follow/pose.js').read_text().replace("from './","from '../follow/").replace("import extended from '../follow/open.webp'\n","").replace('[hold,open,free]','[hold,open]').replace('[carry,opened,extended]','[carry,opened]').replace('free:{value:free},','').replace('hold,free;','hold;').replace('cell<1.5?texture2D(hold,q):texture2D(free,st)','texture2D(hold,q)').replace('return {set,open}','return {set,open,hold}')
s=s[:s.index('  }else{')]+s[s.index('  }\n  gl_Position'):]
s=s[:s.index('  const release=')]+s[s.index('  if(!orb)'):]
s=s.replace('release?2:orb?0:1','1').replace('release?S(p,handoff,.647):0','0')
P('arc/carry.js').write_text(s)
