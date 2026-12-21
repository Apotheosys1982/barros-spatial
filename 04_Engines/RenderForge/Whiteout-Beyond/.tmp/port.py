from pathlib import Path as P
def edit(file,*pairs):
 p=P(file);s=p.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s)
edit('station.js',("push('rear','wall',0,3.4,-15.9,26,6.8,.3)","""push('rearWest','wall',-4.5,3.4,-15.9,17,6.8,.3)
 push('rearEast','wall',10.5,3.4,-15.9,5,6.8,.3)
 push('rearTop','wall',6,5.4,-15.9,4,2.8,.3)"""),("box(hall,iron,j*2.36","if(j!==7&&j!==8)box(hall,iron,j*2.36"))
edit('valley.js',('d=max(abs(x)-17,z-26,-z-21)','d=max(abs(x)-17,z-26)'),('const y=-.062','const y=(z< -19?-2:-.062)'))
edit('fir.js',('zone=-3','zone=Math.min(-3,...trees.map(t=>Math.floor(t[2]/10)))'))
edit('wreck.js',('fixed([0,-.25,0,90,.5,100])','fixed([0,-.25,-80,90,.5,240])'))
edit('rounds.js',('b.last||now,now,.55','b.last||now,now,b.radius||.55'))
edit('encounter.js',('const speed=(drift','const speed=(b.kind===1?1.5:b.kind===2?.62:1)*(drift'),('p.y=1.61+', 'p.y=(b.kind===1?2.14:b.kind===2?1.31:1.61)+'),('d<3.35?', 'd<(b.kind===1?4:3.35)?'),('-.06*stage','-.06*Math.min(stage,7)'))
edit('index.html',('Arc &nbsp; / &nbsp; Alpine recovery unit','Beyond the Ridge &nbsp; / &nbsp; Campaign'),('Kestrel Station has gone silent. Disable the rogue drones with your burst rifle and bring the mountain relay back online.','Kestrel Station has gone silent. Restore the relay and trace the last transmission through the ice.'),('↑ Aim','↑ Use or aim'),('.mobile #game>*:not(#aim){display:none}',""".mobile #game>*:not(#aim):not(#prompt):not(#notice):not(#marker):not(#task){display:none}
.mobile #prompt,.mobile #notice{font-size:10px;letter-spacing:.04em;max-width:61vw}
.mobile #prompt{top:69%}.mobile #notice{top:25%}
.mobile #task{left:max(3vw,env(safe-area-inset-left));top:4vh;font-size:9px;padding:4px 10px;max-width:50vw}
.mobile #task b{font-size:12px}.mobile #hint{font-size:9px}
.mobile #marker{font-size:9px}.mobile #marker strong{font-size:16px}
#prompt:empty,#notice:empty{display:none}"""))
edit('mobile.js',('↑ Aim','↑ Use or aim'),('Flick up to zoom','Flick up to use a nearby object or zoom'),('Walk to a terminal to connect.','Swipe up near a terminal to connect.'),('Walk up to terminals to link.','Swipe up near terminals to link.'))
edit('package.py',("['arc','follow'","['ice','arc','follow'"))
s=P('preserve.sh').read_text().replace('grip follow arc;','grip follow arc ice;')
P('preserve.sh').write_text(s+s[s.rindex('python3 - <<'):].replace('Arc','Windup'))
p=P('game.js')
s="""import {campaign} from './campaign.js'
import {landscape,ridgeHeight} from './land.js'
import {nearest,swipeUp,journal} from './interaction.js'
"""+p.read_text()
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
sub('const world=createCollisionWorld({heightAt:()=>0,size:P.bounds})',"""let land
 const world=createCollisionWorld({heightAt:(x,z)=>ridgeHeight(x,z,land?.lift.position.y||0),size:[60,390]})""")
sub("if(id!=='hatch')","if(id!=='hatch'&&!id.startsWith('lock'))")
sub(" solid('limit',[0,1,-21,38,5,.2])",""" for(const s of [-1,1])solid('flank'+s,[s*22,3,-15.9,18,7,.3])
 solid('westRim',[-13.6,3,-35,33,8,.6]);solid('eastRim',[19.6,3,-35,21,8,.6])""")
sub('const env=reflect(scene,gl,m)',"""const env=reflect(scene,gl,m)
 land=await landscape(scene,m,solid,world,gl,snow)
 const journalKey=journal('whiteout-beyond-v1',19)
 let remembered=journalKey.read(),logs=0""")
sub('const projectiles=rounds(scene,world,bots','const targets=[];const projectiles=rounds(scene,world,targets')
sub("const ctrl=coarse?'LINK':'E'","const ctrl=coarse?'↑':'E'")
sub("['Transmit the all-clear','Return to the uplink',4]]","['Transmit the all-clear','Return to the uplink',4],['Beyond the Ridge','Follow the signal',-1]]")
sub("document.exitPointerLock?.();sound.pause()","document.exitPointerLock?.();sound.pause()")
sub("'Seven drones isolated   /   '+clock(elapsed)","'Valley online   /   '+clock(elapsed)+'   /   '+logs+' of 3 logs'")
sub("'Transmission received. All seven service drones have been isolated from the station network. Recovery time '+clock(elapsed)+'.'","'Transmission received. Kestrel and the glacier grid are back online. '+logs+' of 3 field logs recovered in '+clock(elapsed)+'.'")
sub("function configure(i){","""function configure(i){""")
sub("let restored=[],savedWrecks=[]","""let restored=[],savedWrecks=[],snapshot=null
 function resetPool(){
  director.reset();wrecks.clear();projectiles.clear()
  for(const b of bots){b.active=b.model.visible=false;director.configure(b,false)}
 }
 const story=campaign({land,m,scene,cam,gl,body,world,solid,sky:snow,bots,resetPool,
 spawn(i,x,z,n){
  const b=bots[i];b.x=x;b.z=z;configure(i)
  b.active=b.model.visible=true;b.kind=1+(i+n)%2;b.model.scale.setScalar(b.kind===1?.86:1.25)
  b.health+=Number(b.kind===2)+Number(n>8);b.wait=1.6+i*.72
  director.configure(b,true)
 },
 signal:p=>projectiles.sparks(p,null,true),damage:n=>{if(mode==='play'){hit=1;hp=Math.max(0,hp-n);cue('hurt');if(!hp)overlay('down')}},
 heal:n=>hp=Math.min(100,hp+n),cue,tell,level:()=>+$('level').value,
 checkpoint(){
  cp=5;snapshot={...story.snapshot(),elapsed,repairs,level:+$('level').value}
  journalKey.write(snapshot)
 },
 win:n=>{logs=n;journalKey.clear();mode='finishing';overlay('win')}
 })
 targets.push(...bots,story.eye);story.reset(null)
 const legacy=P.stations.map(([x,z,label],id)=>({x,z,id,label}))
 function selected(){
  if(stage===5)return story.selection()
  return nearest(legacy.filter(({id:i})=>stage===0&&i===0||stage===2&&i>0&&i<4&&!P.sequence.slice(0,seq).includes(i)||stage===4&&i===4&&!bots.some(b=>b.active)),body.position)
 }""")
sub('if(check)repairs=restored.length','''if(check)repairs=resume===5?snapshot.repairs:restored.length
 if(!check){journalKey.clear();snapshot=null}
 const start=story.reset(resume===5?snapshot:null)''')
sub('player.recover(resume===4?', 'player.recover(start|| (resume===4?')
sub(':P.spawn)',':P.spawn))')
sub('configure(i)\n const b=bots[i];b.active=resume',"""bots[i].kind=0;bots[i].model.scale.setScalar(1)
 ;[bots[i].x,bots[i].z]=P.enemies[i]
 configure(i)
 const b=bots[i];b.active=resume""")
sub('b.model.visible=resume<4?i<5:true','b.model.visible=resume<4?i<5:resume===4')
sub('if(fresh||mode===\'home\'||mode===\'win\')begin()',"""if(!fresh&&mode==='home'&&remembered){
  snapshot=remembered;elapsed=snapshot.elapsed;cp=5;$('level').value=snapshot.level;begin(true)
 }else if(fresh||mode==='home'||mode==='win')begin()""")
sub("function interact(){\n if(mode!=='play')return","""function interact(){
 if(mode!=='play')return
 if(stage===5){story.interact(selected());return}""")
sub(""" mode='finishing';cue('end')
 if(manual){overlay('win');draw(0)}else setTimeout(()=>{if(mode==='finishing'){overlay('win');draw(0)}},1250)""",""" stage=5;story.start()""")
sub("for(let b of bots)if(b.active","for(let b of targets)if(b.active")
sub('if(!b.active||!director.hit','if(b.boss){story.strike(instant);return}\n if(!b.active||!director.hit')
sub(" $('step').textContent='0'+(stage+1)",""" const goal=stage===5?story.status():null
 if(goal){label=goal.label;hint=goal.hint}
 $('step').textContent=goal?goal.chapter.toUpperCase():'0'+(stage+1)""")
sub(" $('prompt').textContent=prompt",""" if(goal){const a=selected();prompt=a?ctrl+'  '+a.label:''}
 $('prompt').textContent=prompt""")
sub('const distance=cam.position.distanceTo(dest)','if(goal)dest=V(goal.x,goal.y,goal.z)\n const distance=cam.position.distanceTo(dest)')
sub("if(mode==='home'||mode==='win'){","if(mode==='home'||mode==='win'){")
a=s.index(' if(coarse){\n const i=P.stations.findIndex')
b=s.index(' grenade.step(dt,bots)',a)
s=s[:a]+""" if(stage===5)story.tick(dt)
 grenade.step(dt,targets)"""+s[b+len(' grenade.step(dt,bots)'):]
sub('snow.flakes.material.uniforms.t.value=simT',"""snow.flakes.material.uniforms.t.value=simT
 story.present(running?dt:0,forecast,$('quality').value==='balanced')
 build.out.visible=cam.position.z>-70
 build.hall.visible&&=cam.position.z>-40
 snow.forest.visible&&=cam.position.z>-52
 snow.banks.visible=cam.position.z>-65""")
sub('()=>{focusing=!focusing}',"()=>swipeUp(selected(),interact,()=>{focusing=!focusing})")
sub("state:()=>({ammo","state:()=>({...story.stats(),ammo")
sub("$('play').textContent='Start mission  ↗'","""$('play').textContent=remembered?'Continue  ↗':'Start mission  ↗'
 if(remembered)$('reset').hidden=false""")
p.write_text(s)
