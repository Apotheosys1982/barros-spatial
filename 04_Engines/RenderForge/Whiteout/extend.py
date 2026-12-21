p='game.js'
s=open(p).read().replace("import {sentry,instrument,panels}", """import {detail} from './weather.js'
import {makeView} from './frost/view.js'
import {sentry,panels}""")
s=s.replace("const hand=instrument(m)","const hand=await makeView()")
s=s.replace(" const keys=new Set()", """ let ads=0,focusing=false,queued=false,shots=0,flashed=0,impact=0
 const keys=new Set()""").replace('gun=jump=false','gun=jump=focusing=queued=false')
s=s.replace('spawnBots()\n function configure','spawnBots()\n const footprints=detail(scene,m,bots)\n function configure')
s=s.replace('const cue=k=>sound.cue(k)',"const cue=k=>{sound.cue(k);window.audioStamp?.(k,simT)}")
s=s.replace("if(!check){elapsed=0;repairs=0;cp=0}","if(!check){elapsed=0;repairs=0;cp=0;shots=0}").replace("clearEffects();hp","ads=impact=flashed=0;clearEffects();hp")
s=s.replace("if(state==='play')return","if(state==='play')return")
s=s.replace("if(mode==='home'){","if(mode==='home'||mode==='win'){")
s=s.replace("if(c===cam&&mode!=='home')","if(c===cam&&mode!=='home'&&mode!=='win')")
s=s.replace('function burst(from,to,kind){',"""function burst(from,to,kind){
 const o=mesh(scene,new T.IcosahedronGeometry(.028,1),kind.clone(),...from.toArray())
 o.lookAt(to);o.scale.z=11;o.castShadow=false
 o.material.transparent=true;o.material.depthWrite=false
 waves.push({o,from,to,t:0,own:true})
 }
 function sparks(p){
 for(let i=0;i<11;i++){
 const to=p.clone().add(V(Math.sin(i*4.7),Math.cos(i*2.2),Math.cos(i*1.3)).multiplyScalar(.23+.22*Math.sin(i*3.8)))
 const o=mesh(scene,new T.IcosahedronGeometry(.016,0),(i%2?m.hot:m.blue).clone(),...p.toArray())
 o.material.transparent=true;o.material.depthWrite=false;o.castShadow=false;o.lookAt(to);o.scale.z=3
 waves.push({o,from:p,to,t:0,own:true,spark:true})
 }
 }
 function discarded(from,to,kind){""")
s=s[:s.index(' function discarded(')]+s[s.index(' function pulse('):]
s=s.replace('if(cool>0||charge<16)return','if(cool>0||charge<9)return').replace('charge-=16;cool=.24;shock=1;', 'charge-=9;cool=.15;shock=1;shots++;flashed=.084;')
s=s.replace('V(.22,-.12,-.48)','hand.origin()')
s=s.replace('if(!b)return\n b.recent','if(!b)return\n impact=.135;\n b.recent')
s=s.replace('w.t+=dt*5.5','w.t+=dt*(w.spark?4.1:9.2)').replace('w.o.scale.setScalar(1+4*w.t);w.o.material.opacity=1-w.t','w.o.material.opacity=w.spark?1-w.t:.98')
s=s.replace('if(w.t>=1){scene.remove','if(w.t>=1){if(!w.spark)sparks(w.to);scene.remove')
s=s.replace("shock=Math.max(0,shock-4*dt)", "shock=Math.max(0,shock-dt*8);impact-=dt;flashed-=dt;ads+=(Number(focusing||keys.has('KeyQ'))-ads)*(1-Math.exp(-22*dt))")
s=s.replace("if(mode==='play')overlay", "if(mode==='play')overlay")
s=s.replace("cam.rotation.set(pitch+shake*.08","cam.rotation.set(pitch+.009*shock+shake*.08").replace("cam.fov+=((gait","cam.fov+=((ads>.5?48:gait")
s=s[:s.index(' hand.position.set(')]+""" hand.pose(ads,shock,bob,charge,cam.aspect,simT,flashed>0,zone)
 """+s[s.index('}\n cam.updateProjectionMatrix();'):]
s=s.replace("if(gun||keys.has('KeyF'))pulse(t)", """if(gun||queued||keys.has('KeyF'))pulse(t)
 queued=false
 $('aim').className=(ads>.6?'focus ':'')+(impact>0?'hit':'')
 $('charge').parentNode.firstChild.nodeValue='ION 07  /  '
 $('focus').classList.toggle('active',ads>.5)""")
s=s.replace(" view.render()\n }"," footprints();view.render()\n }")
s=s.replace("const old=lock;","const old=lock;")
s=s.replace("yaw-=dx*.0027;pitch=clamp(pitch-dy*.0027","const speed=.0027*(1-ads*.44);yaw-=dx*speed;pitch=clamp(pitch-dy*speed")
s=s.replace("if(lock)gun=true;else{drag", "if(e.button===2){focusing=true;return}if(lock){gun=queued=true}else{drag")
s=s.replace("canvas.onpointerup=canvas.onpointercancel=()=>{gun=false;drag=null}","""canvas.oncontextmenu=e=>e.preventDefault()
 document.addEventListener('mouseup',e=>{if(e.button===2)focusing=false;else if(e.button===0)gun=false})
 canvas.onpointerup=canvas.onpointercancel=e=>{if(e.button===2)focusing=false;else gun=false;drag=null}
 $('focus').onpointerdown=()=>focusing=!focusing""")
s=s.replace("gun=true;$('fire')","gun=queued=true;$('fire')")
s=s.replace("lost,ready,zone,lock,yaw,pitch,simT","lost,ready,zone,lock,yaw,pitch,simT,ads,shots,impact")
s=s.replace("if(e.code==='KeyR')begin(true)","if(e.code==='KeyR')begin(true)")
s=s.replace("if(manual)overlay('win');else setTimeout(()=>{if(mode==='finishing')overlay('win')},1250)", "if(manual){overlay('win');draw(0)}else setTimeout(()=>{if(mode==='finishing'){overlay('win');draw(0)}},1250)")
s=s.replace("Hold click to retune","Click to fire   •   Right-click to aim").replace("Hold Pulse to retune","Hold Fire to shoot")
open(p,'w').write(s)
p='index.html'
s=open(p).read().replace('Retune the rogue service drones','Disable the rogue drones with your ion rifle').replace('>Pulse</button>','>Fire</button><button id="focus">Aim</button>').replace('Aim at a coral eye and hold click to pulse.','Left click or F fires. Hold right click or Q to aim. Hit the red drones to reboot them.').replace('Flux <span','Ion 07 / <span').replace('</style>',"""#focus{right:6vw;bottom:calc(23% + 69px)}
#focus.active{background:#268a9c}
#aim.focus{border:0;box-shadow:none}#aim.focus:after{background:#ff2e31;margin:9px;box-shadow:0 0 6px #750703}
#aim.hit:before{position:absolute;content:'×';font:26px/20px Arial;top:0;left:3px;color:white}
#aim.hit:after{opacity:0}
#target{border-width:1px}
#tool{min-width:155px}
@media(max-width:660px){#tool{min-width:110px}}
</style>""")
open(p,'w').write(s)
