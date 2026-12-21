p='engine.js'
s=open(p).read().replace('s.time=0;elapsed+=dt','s.time+=dt;elapsed+=dt').replace('uniforms.clock.value=s.time','uniforms.clock.value=0').replace('sun.intensity=4.8','').replace('s.time=take;s.night=night=0','s.time=take;s.night=night=0')
s=s.replace('s.mode===\'studio\')for','s.mode===\'studio\')for')
s=s.replace("const toggle=k=>{U[k].value=1-U[k].value;panel()}","""const masks=[]
 scene.traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial&&o.material.transparent&&o.material.map)masks.push(o)})
 const toggle=k=>{U[k].value=1-U[k].value;if(k==='aoSwitch')for(const o of masks)o.visible=!!U.aoSwitch.value;panel()}""")
s=s.replace("const action={g:", """const action={h:()=>{s.mode==='fixed'?walk():mode('fixed');$('hud').hidden=false},g:""").replace('C  Studio','H  Lounge   ·   C  Studio')
s=s.replace("cam.position.copy(pos);cam.rotation.copy(angles)","""cam.position.copy(pos);cam.rotation.copy(angles)
 if(s.mode==='fixed'){cam.position.set(-6,1.22,13.78);cam.lookAt(-6,1.4,8)}
 if(cam.fov!==(s.mode==='fixed'?73:65)){cam.fov=s.mode==='fixed'?73:65;cam.updateProjectionMatrix()}""")
s=s.replace("if(s.mode==='walk'||s.mode==='film')walk()", "if(s.mode==='walk'||s.mode==='film'||s.mode==='fixed')walk()")
s=s.replace("U.debugGI.value=(U.debugGI.value+1)%4;panel()", """U.debugGI.value=(U.debugGI.value+1)%4
 scene.traverse(o=>{if((o.isMesh||o.isPoints)&&(!o.material?.isMeshStandardMaterial||o.name==='Meridian Range')){
 if(U.debugGI.value===1)o.userData.wasVisible=o.visible
 o.visible=U.debugGI.value===0?o.userData.wasVisible:false
 }});panel()""")
s=s.replace("if(s.auto)s.night=.5-.5*Math.cos(s.time*.1)",'').replace("s.night=night=take/25","s.night=night=0")
s=s.replace("s.auto=false;localStorage.removeItem('rfgi3')","s.auto=false;s.night=0;s.exposure=1.08;localStorage.removeItem('rfgi3')")
open(p,'w').write(s)
