p='game.js'
s="import {rounds,flame} from './rounds.js'\n"+open(p).read()
s=s.replace(' const grenade=nova',''' const displayFire=await flame(hand)
 const projectiles=rounds(scene,world,bots,cue,reboot)
 let remaining=0,repeat=0
 const grenade=nova''').replace('b.health=1;sparks(b.model.position)','b.health=1;projectiles.sparks(b.model.position)')
s=s.replace("grenade.reset();","projectiles.clear();remaining=repeat=0;grenade.reset();").replace('for(const b of [...bolts,...waves])','for(const b of bolts)').replace('bolts.length=waves.length=0','bolts.length=0').replace('bots=[],waves=[]','bots=[]')
s=s.replace('gun=jump=focusing=queued=false;', 'gun=jump=focusing=queued=false;remaining=0;')
s=s[:s.index(' function burst(')]+''' function shoot(dt){
 repeat=Math.max(0,repeat-dt)
 if(!remaining&&!repeat&&(gun||queued||keys.has('KeyF'))&&charge>=18){
 remaining=3;cool=0;repeat=.405;queued=false
 }
 if(!remaining||cool>0)return
 remaining--;cool+=.09;charge=Math.max(0,charge-6)
 shock=1;flashed=.064;shots++;cue('shot')
 projectiles.launch(cam,hand)
 }
''' +s[s.index(' function reboot'):]
s=s[:s.index(' for(let i=waves.length')]+''' }
''' +s[s.index(' function showTask'):]
s=s.replace(' if(mode===\'play\')updateBots(dt)',""" for(const b of bots)(b.last??=V()).copy(b.model.position)
 if(mode==='play'){
 updateBots(dt);projectiles.advance(dt)
 if(mode==='play')shoot(dt)
 }""")
s=s.replace('pose(ads,shock,bob,charge,cam.aspect,simT,flashed>0,zone)','pose(ads,shock,bob,charge,cam.aspect,simT,false,zone)\n displayFire(ads,flashed,shots)')
s=s.replace(" if(gun||queued||keys.has('KeyF'))pulse(t)\n queued=false","").replace("ION 07  /  ","B3  /  ").replace("cue('step')","cue(body.position[2]<1?'deck':'step')").replace('Tap right to fire','Double-tap right to fire').replace('F to pulse','F to fire')
s=s.replace("()=>{queued=true},()=>grenade.launch(cam,target()),()=>overlay('pause'))","pressed=>{gun=pressed;if(pressed&&!remaining&&!repeat)queued=true},()=>grenade.launch(cam,target()),()=>overlay('pause'),()=>{focusing=!focusing})")
s=s.replace("if(e.code==='Space')jump=true","if(e.code==='Space')jump=true\n if(e.code==='KeyF'&&!remaining&&!repeat)queued=true")
s=s.replace("if(e.button===0&&(lock||focusing))gun=queued=true","if(e.button===0&&(lock||focusing)){gun=true;if(!remaining&&!repeat)queued=true}")
s=s.replace("...grenade.stats(),","...grenade.stats(),...projectiles.stats(),remaining,auto:gun,fov:cam.fov,")
s=s.replace("cam.fov+=((T.MathUtils.lerp(gait&&k('ShiftLeft')?74:68,48,ads))-cam.fov)*Math.min(1,dt*10)","cam.fov+=((T.MathUtils.lerp(gait&&k('ShiftLeft')?74:68,46,T.MathUtils.smoothstep(ads,0,1)))-cam.fov)*(1-Math.exp(-19*dt))")
open(p,'w').write(s)
