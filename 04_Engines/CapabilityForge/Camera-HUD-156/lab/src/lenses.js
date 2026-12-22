import {crossing} from './air.js'
import {clearSnow} from './clearance.js'
// Camera choices have no route or input authority. World units are metres.
export function frame(cam,q,opt,a,dist,arrive,tilt,back,rampAir,rise){
 const h=q.height,wide=cam.aspect,portrait=Math.max(1,.95/wide)
 const lens=back||opt.inspector?'chase':opt.lens
 const near=+opt.distance||1
 const speed=opt.steady?0:Math.min(1,q.v/24)
 let fov=49
 function aim(x,y,z,degrees,focus=.78,offset=0){
  const k=portrait
  cam.position.set(x*k+offset,h+focus+(y-focus)*k,z*k)
  if(!opt.inspector)clearSnow(cam,q,h+focus,offset)
  cam.lookAt(offset,h+focus,0)
  fov=degrees
 }
 if(q.after!=null&&!opt.inspector){
  const t=q.after,sm=x=>{const f=Math.max(0,Math.min(1,x));return f*f*(3-2*f)}
  const arc=sm((t-.68)/1.46),settle=sm((t-3.18)/1.65)
  const phi=arc*2.91,r=4.9-1.25*arc+.46*settle
  const shake=opt.steady?0:(q.wall||0)*.026*Math.sin(t*45)
  const offset=wide>1.25?.75*sm((t-3.9)/.85):0
  if(opt.steady)aim(0,2.35,4.9,49,.89)
  else aim(Math.sin(phi)*r+offset*1.05,2.27-1.13*arc+.3*settle+shake,Math.cos(phi)*r,51-12*arc,.91-.16*arc+shake,offset)
 }else if(!opt.inspector&&!opt.heroFrame&&q.course==='crown'&&q.rampId===9&&rampAir&&!back&&lens==='chase'){
  const t=q.flight,w=Math.sin(Math.PI*t)
  const r=4.6+2.4*w
  aim(-Math.sin(a)*r,2.27+w*(.92+2.1*t),r,51+(opt.steady?0:9*w),1.02-.31*w)
 }else if(opt.heroFrame){
  aim(...opt.heroFrame)
  cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.211,0,innerWidth,innerHeight)
 }else if(lens==='glacier'){
  aim(-5.1,4.2,3.7,42,.74)
 }else if(lens==='hero'){
  // Long lens, near the board plane. The loaded athlete stays inside the frame.
  aim(5.32,1.59-1.04*Math.min(1,h/2),4.45,22,.69)
 }else if(lens==='aerial'){
  aim(3.43,3.22,2.19,35,.66)
 }else if(lens==='reveal'){
  aim(-3.3,9.8,12,63,3.3)
 }else if(lens==='overhead'){
  aim(0,13*near,3.2*near,51,.45)
 }else if(lens==='profile'){
  aim(-6.1*near,2.18,1.15*near,43,.84)
 }else if(lens==='pair'&&opt.pairAngle==null){
  const g=opt.challenger||opt.ghost
  const spread=g?Math.min(12,Math.hypot(g.x-q.x,g.s-q.s)):0
  const weight=g?Math.max(0,1-spread/18):0
  const shift=g?(g.x-q.x)*.5*weight:0
  aim((5.4+spread*.6)*near,3+spread*.28,(3.9+spread*.65)*near,45,.85,shift)
 }else if(lens==='pair'){
  // Look across the riders' separation so the closer rider doesn't hide
  // the other board on a matching takeoff.
  const g=opt.challenger,dx=g.x-q.x,dz=q.s-g.s
  const d=Math.hypot(dx,dz),dy=g.height-h
  const r=5.6+.8*d+Math.abs(dy)
  const angle=opt.pairAngle
  const center=dx*.5
  cam.position.set(center+Math.sin(angle)*r, h+.84+dy*.5+2.2+r*.18,dz*.5+Math.cos(angle)*r)
  clearSnow(cam,q,h+.84+dy*.5,center)
  cam.lookAt(center,h+.84+dy*.5,dz*.5)
  fov=47
 }else if(lens==='duel'){
  const g=opt.challenger||opt.ghost,dx=g?g.x-q.x:0,d=g?Math.hypot(dx,g.s-q.s):0
  const shift=g?dx*.5*Math.max(0,1-d/23):0
  aim(0,3.1+.32*Math.min(d,10),5+1.14*Math.min(d,10),56,1.35,shift)
 }else if(lens==='low'){
  const z=4.07*near
  aim(-Math.sin(a)*z-.44,1.36,Math.cos(a)*z,50+speed*3,.87)
 }else{
  if(q.course==='crown'&&h>3){
   aim(0,2.7,back?-5.8:5.8,52,.9)
   if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
   return
  }
  const r=back?dist:dist*near
  // Follow the line through the gap, then return to the skyline for the apex.
  const span=q.course==='air'&&rampAir&&crossing(q.rampId)&&!opt.steady&&!back
    ?Math.min(1,h/6)*(1-Math.min(1,Math.max(0,(q.flight-.32)/.26))) : 0
  const lift=h*.43*span
  cam.position.set(-Math.sin(a)*r,lift+(back?2.87:2.27+.94*(near-1))+h*(rampAir?.8:.49)-.11*rise,(back?-1:1)*Math.cos(a)*r)
  cam.rotation.order='YXZ'
  cam.rotation.set((back?-.371:-.236)+(wide<.75?.06:0)+h*.016-Math.atan2(lift,r)*.91+tilt*.088+arrive*.058,back?Math.PI:-a-arrive*.159,0)
  if(!opt.inspector){
   const target=cam.getWorldDirection(cam.up.clone()).multiplyScalar(r).add(cam.position)
   if(clearSnow(cam,q,h+.8))cam.lookAt(target)
  }
  if(!back&&!opt.inspector)fov+=2.5*speed
 }
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
}
