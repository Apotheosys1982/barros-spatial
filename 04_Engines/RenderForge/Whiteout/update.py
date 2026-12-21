p='game.js'
s=open(p).read().replace("if(stage===4&&i===4)","if(stage===4&&i===4&&!bots.some(b=>b.active))").replace("const resume=check?cp:0","const resume=check?cp:0\n if(check)repairs=cp===4?7:0").replace("b.active=resume<4&&(i<2?resume===0:i<5)","b.active=resume<4&&i<5").replace("if(stage===4&&left.length){label='Reconnect the last two drones'","if(stage===4&&left.length){label='Reconnect the uplink patrol'").replace("if(stage===4&&cam.position.z<1)","if(stage===4&&cam.position.z<1)")
s=s.replace("if(stage===2)hint=P.sequence.map((i,j)=>(seq>j?'✓ ':seq===j?'▸ ':'')+stationName(i)).join('  ·  ')", """if(stage===2)hint=['First light → Polaris → Dusk','✓ East → Polaris → Dusk','✓ East → ✓ North → Dusk'][seq]""").replace("tell('Core link   /   Match the sequence on the three terminals',3)","tell('Decode the sequence   /   Match the compass terminals',3)").replace("tell('Phase reset   /   Start at EAST')","tell('Reset   /   Sun rises east, Polaris marks north',3)")
s=s.replace("['Synchronize the core','Read the relay sequence'","['Synchronize the core','Decode the relay sequence'")
s=s.replace("hand.position.set(Math.min(.32,.251*cam.aspect)+.009*bob,-.172+shock*.023+.009*bob,-.557+shock*.052)","hand.position.set(Math.min(.34,.251*cam.aspect)+.009*bob,-.157+shock*.023+.009*bob,-.637+shock*.052)")
s=s.replace('if(e.code===\'KeyR\')overlay(\'pause\')','if(e.code===\'KeyR\')begin(true)').replace("if(door===1)gl.shadowMap.needsUpdate=true","if(door===1)gl.shadowMap.needsUpdate=true")
s=s.replace("if(branch)","if(branch)").replace("if(stage)world.remove","for(let i=0;i<2;i++)build.doors[i].position.x=(i?1:-1)*door*2.43\n if(stage)world.remove")
s=s.replace("function spawnBots(){","function spawnBots(){").replace("let zone='yard',ready=false,preview=null,lost=0","let zone='yard',ready=false,lost=0")
s=s.replace("if(!ready&&forecast<15){gl.compile(build.hall,cam,scene);ready=true}","""if(!ready&&forecast<15){
 const was=build.hall.visible
 build.hall.visible=true
 gl.compile(build.hall,cam,scene)
 // Queue the hall's static vertex buffers and textures ahead of the threshold.
 build.hall.traverse(o=>{if(o.material)for(let k of ['map','normalMap','roughnessMap'])if(o.material[k])gl.initTexture(o.material[k])})
 build.hall.visible=was;ready=true
 }""")
s=s.replace("snow.forest.visible=cam.position.z>-4||forecast>-4||door>.02","snow.forest.visible=cam.position.z>-4||forecast>-4||door>.02&&aim().z>-.76")
s=s.replace('gun=jump=false;','gun=jump=false;').replace("if(!coarse){","if(!coarse){").replace("const render=view.render","const render=view.render")
s=s.replace('const camera','const camera').replace("const zone","const zone")
s=s.replace("const gl","const gl")
open(p,'w').write(s)
