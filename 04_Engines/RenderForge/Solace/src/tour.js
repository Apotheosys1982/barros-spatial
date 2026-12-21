const clamp=(a,m,M)=>Math.min(M,Math.max(m,a)),rad=Math.PI/180
// time, x, z, yaw (degrees east of north), tilt, full vertical field
const marks=[
[0,.76,12.34,-4,-.3,43],[4,0,7.7,-3,-2,56],[7,0,4.2,-2,-5,66],[10,.01,2.26,-12,-7,68],
[13,.18,1.25,-61,-8,68],[16,-.18,.97,-85,-11,64],[20,-.79,1,-18,-6,64],
[22,-.6,.75,-7,-6,58],[24,-.16,1.27,46,-7,66],[27,1.26,1.71,93,-10,65],
[30,1.64,1.13,91,-13,68],[32,1.68,.32,48,-14,68],[34,1.71,-.62,16,-10,73],
[37,2.02,-.97,29,-11,77],[39,2.16,-1.02,18,-10,77]]
export function controls(rf){
 const {cam,s,view,blocks,pose,gl}=rf,$=x=>document.getElementById(x),canvas=gl.domElement,keys=new Set(),P=cam.position
 let selected='',mode='',yaw=0,pitch=0,t=0,paused=false,drag=null,joy=[0,0],dirty=true
 cam.rotation.order='YXZ'
 const aim=(h,v,f)=>{yaw=h;pitch=v;cam.rotation.set(v,-h,0);cam.fov=f;cam.updateProjectionMatrix();dirty=true}
 const y=(x,z)=>1.46-(Math.abs(x)<4.83&&z>-2.8&&z<4.73?0:Math.abs(x)<1.2&&z>4.73&&z<5.39?.1+.1*(z>=5.06):.30)
 const room=()=>Math.abs(P.x)>4.5||P.z>4.73||P.z< -2.8?'Garden':P.z>2.8?'Front porch':P.x>1.02?(P.z<-.61?'Bathroom':'Bedroom'):P.z<.3?'Kitchen':'Living room'
 function modeSet(next){
 selected='';mode=next;keys.clear();dirty=true;joy=[0,0];drag=null
 if(!mode)delete document.body.dataset.mode;else document.body.dataset.mode=mode
 $('mode').textContent=mode==='guided'?'Guided tour':'Free walk'
 }
 function home(){
 document.body.classList.remove('hide');modeSet('');pose('street');s.door=0;cam.fov=Math.max(43,Math.min(100,Math.atan(.626/cam.aspect)*2/rad));cam.updateProjectionMatrix()
 }
 function walk(id){
 const prev=mode;modeSet('walk')
 if(id){selected=({kitchen:'Kitchen',living:'Living room',bedroom:'Bedroom',bath:'Bathroom',porch:'Front porch'})[id]||'';pose(id);s.door=id==='living'?1:0}
 if(!id&&!prev){P.set(0,1.16,10);cam.lookAt(0,1.31,2.7)}
 aim(-cam.rotation.y,cam.rotation.x,id?cam.fov:64)
 }
 function tour(v){
 t=clamp(v,0,39)
 const i=Math.max(1,marks.findIndex(a=>a[0]>=t)),a=marks[i-1],b=marks[i]
 let h=(t-a[0])/(b[0]-a[0])
 let [_,x,z,r,q,f]=a.map((v,k)=>{
 const m=marks[i-2]||a,n=marks[i+1]||b,u=b[k]-v
 const tangent=(d,e)=>d*e>0?2*d*e/(d+e):0
 return v+u*h*h*(3-2*h)+h*(1-h)*((1-h)*tangent(v-m[k],u)-h*tangent(u,n[k]-b[k]))
 })
 P.set(x,1.40-.3*clamp((z-4.66)/.84,0,1)+.115*clamp((z-6)/4,0,1),z)
 aim(r*rad,q*rad,f)
 s.door=clamp((t-5.22)/1.52,0,1)*clamp((13-t)/1.8,0,1)
 $('progress').value=t;$('time').textContent='0:'+Math.floor(t).toString().padStart(2,'0')
 }
 rf.tour=tour
 function pause(v){paused=v;$('pause').textContent=v?'▶':'Ⅱ'}
 $('guide').onclick=$('startTour').onclick=()=>{modeSet('guided');pause(false);tour(0)}
 $('leave').onclick=()=>walk()
 $('pause').onclick=()=>{if(t>=39)tour(0);pause(!paused)}
 $('progress').oninput=e=>{pause(true);tour(+e.target.value)}
 $('enter').onclick=()=>walk()
 $('brand').onclick=$('exit').onclick=home
 $('plan').onclick=()=>{keys.clear();$('map').showModal()}
 $('quality').onchange=e=>{view.setProfile(e.target.value);dirty=true}
 $('close').onclick=()=>$('map').close()
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 for(let [id,label,x,z] of [['living','Living',32,55],['kitchen','Kitchen',31,18],['bedroom','Bedroom',79,53],['bath','Bath',78,16],['porch','Porch',50,87]]){
 let b=document.createElement('button');b.textContent=label;b.style.left=x+'%';b.style.top=z+'%';b.onclick=()=>{$('map').close();walk(id)}
 $('layout').append(b)
 }
 for(let k of [-1,1])blocks.push([4.84*k,3.76,.05,1.97],[3*k,4.75,3.66,.04],[1.16*k,5.06,.04,.69])
 blocks.push([-.65,2.16,.1,1.18])
 function clear(x,z){
 if(Math.abs(x)>8.69||z>12.65||z< -5.69||s.door<.79&&Math.abs(x)<.75&&Math.abs(z-2.72)<.23)return false
 for(let [a,b,w,d,r=0] of blocks){
 const dx=x-a,dz=z-b,c=Math.cos(r),h=Math.sin(r)
 if(Math.abs(dx*c-dz*h)<w*.5+.161&&Math.abs(dz*c+dx*h)<d*.5+.161)return false
 }
 return true
 }
 rf.clear=clear
 const moves=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
 addEventListener('keydown',e=>{
 if($('map').open)return
 if(e.code==='Escape'){document.body.classList.remove('hide');home();return}
 if(e.code==='KeyH'&&mode)document.body.classList.toggle('hide')
 if(e.code==='Space'&&mode==='guided'&&e.target===document.body){$('pause').click();return}
 if(moves.includes(e.code)){e.preventDefault();if(mode!=='walk')walk()}
 keys.add(e.code)
 })
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();joy=[0,0]})
 canvas.onpointerdown=e=>{if(!mode)walk('street');else if(mode!=='walk')walk();drag=e.pointerId;canvas.setPointerCapture(drag)}
 canvas.onpointermove=e=>{if(drag===e.pointerId)aim(yaw+e.movementX*.004,clamp(pitch-e.movementY*.004,-1.38,1.38),cam.fov)}
 canvas.onlostpointercapture=()=>drag=null
 const stick=$('stick')
 function pad(e){const a=stick.getBoundingClientRect();joy=[clamp((e.clientX-a.left-48)/31,-1,1),clamp((48-e.clientY+a.top)/31,-1,1)];stick.firstElementChild.style.transform='translate('+joy[0]*27+'px,'+(-joy[1]*27)+'px)'}
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);pad(e)}
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))pad(e)}
 stick.onlostpointercapture=()=>{joy=[0,0];stick.firstElementChild.style.transform=''}
 if(matchMedia('(pointer:coarse)').matches)$('tips').textContent='Drag to look · Pad to move'
 addEventListener('resize',()=>{if(!mode)home();dirty=true})
 rf.update=dt=>{
 if($('map').open){let refresh=dirty;dirty=false;return refresh}
 if(mode==='guided'&&!paused){tour(t+dt);if(t>=39)pause(true)}
 if(mode==='walk'){
 let k=v=>+keys.has(v),a=joy[1]+k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown'),b=joy[0]+k('KeyD')-k('KeyA'),r=k('ArrowRight')-k('ArrowLeft')
 if(r)aim(yaw+dt*r*1.55,pitch,cam.fov)
 const len=dt*(k('ShiftLeft')?2.6:1.63)/Math.max(1,Math.hypot(a,b)),dx=(Math.sin(yaw)*a+Math.cos(yaw)*b)*len,dz=(-Math.cos(yaw)*a+Math.sin(yaw)*b)*len
 if(dx||dz){selected="";for(let i=0;i<4;i++){
 if(clear(P.x+dx/4,P.z))P.x+=dx/4
 if(clear(P.x,P.z+dz/4))P.z+=dz/4
 }dirty=true}
 const delta=y(P.x,P.z)-P.y
 if(Math.abs(delta)>.001){P.y+=delta*Math.min(1,dt*13);dirty=true}
 const target=Math.abs(P.x+.05)<.92&&Math.abs(P.z-2.55)<1.88?1:0
 if(target!==s.door){s.door+=clamp(target-s.door,-dt*1.84,dt*1.84);dirty=true}
 }
 if(dirty){$('location').textContent=selected||room();dirty=false;return true}return false
 }
 home()
 $('load').style.opacity='0'
}
