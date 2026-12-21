p='game.js'
s="""import {mobile,configurePhone,enterPhone,thumbs} from './mobile.js'
import {nova} from './nova.js'
"""+open(p).read().replace("coarse=matchMedia('(pointer:coarse)').matches","coarse=mobile")
s=s.replace(" const resetKeys=", """ let releaseTouches,nearby=-1,armTime=0,triggered=-1
 const resetKeys=""").replace("$('nub').style.transform=''","releaseTouches?.()")
s=s.replace(" const ctrl=", """ const grenade=nova(scene,m,world,cue,b=>{b.health=1;sparks(b.model.position);reboot(b)})
 const ctrl=""")
s=s.replace(" $('title').textContent=", """ if(coarse)$('instructions').textContent=state==='win'?'Seven drones online   /   '+clock(elapsed):state==='pause'?missions[stage][0]+'   /   '+(stage===2?'East → North → West':missions[stage][1]):'Suit offline   /   Retry your checkpoint'
 $('title').textContent=""")
s=s.replace(' ads=impact=flashed=0;', ' grenade.reset();nearby=triggered=-1;armTime=0;ads=impact=flashed=0;')
s=s.replace(' function play(fresh=false){',''' async function play(fresh=false){
 if(coarse&&!(await enterPhone()))return''')
s=s.replace(' if(i===P.sequence[seq]){',' if(P.sequence.slice(0,seq).includes(i))return\n if(i===P.sequence[seq]){')
s=s.replace("stage===2&&close>0&&close<4","stage===2&&close>0&&close<4&&!P.sequence.slice(0,seq).includes(close)")
s=s.replace(' b.recent=.24;', ' reboot(b)\n }\n function reboot(b){\n b.recent=.24;')
s=s.replace(" player.advance(dt,", """ if(coarse&&stage>0&&body.grounded&&Math.abs(body.position[0])<2.4){
 const dz=body.position[2]-2.85
 if(Math.abs(dz)<1.42&&body.velocity[2]*dz<-.18)jump=true
 }
 player.advance(dt,""")
s=s.replace(" advanceStage();updateBots(dt)",""" advanceStage()
 if(coarse){
 const i=P.stations.findIndex((_,i)=>near(i)<2.27)
 if(i!==nearby){armTime=0;nearby=i;triggered=-1}
 if(i>=0&&triggered!==i&&((i===0&&stage===0)||(stage===2&&i>0&&i<4)||(stage===4&&i===4&&!bots.some(b=>b.active)))){
 armTime+=dt
 if(armTime>.14){triggered=i;interact()}
 }
 }
 grenade.step(dt,bots)
 if(mode==='play')updateBots(dt)""")
s=s.replace(" $('focus').classList.toggle('active',ads>.5)","")
s=s.replace(" if(coarse)$('quality').value='balanced'", """ configurePhone(canvas,()=>mode==='play',()=>overlay('pause'))
 if(coarse){
 $('quality').value='balanced'
 view.setProfile('balanced')
 releaseTouches=thumbs(canvas,pad,turn,()=>mode==='play',()=>{queued=true},()=>grenade.launch(cam,target()),()=>overlay('pause'))
 }""")
s=s.replace(" if(e.code==='KeyR')begin(true)"," if(e.code==='KeyG')grenade.launch(cam,target())\n if(e.code==='KeyR')begin(true)")
s=s.replace(" if(mode!=='play'||lock||e.button!==0)return"," if(coarse||mode!=='play'||lock||e.button!==0)return")
s=s[:s.index(" $('focus').onpointerdown")]+s[s.index(" addEventListener('blur'"):]
s=s.replace('state:()=>({mode,','state:()=>({...grenade.stats(),pad:{...pad},mode,')
open(p,'w').write(s)
p='sound.js'
s=open(p).read().replace(" if(k==='alert')", """ if(k==='throw')tone(300,1350,.49,.14,'triangle')
 if(k==='nova'){tone(180,33,.72,.44,'triangle');tone(2300,0,.61,.5,'wind');tone(1470,170,.4,.13)}
 if(k==='alert')""")
open(p,'w').write(s)
