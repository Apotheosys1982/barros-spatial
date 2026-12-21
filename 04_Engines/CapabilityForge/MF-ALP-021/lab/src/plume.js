// Second-order, 120 Hz damped yaw/lift cascade. Driven by the same samples as racing and replay.
// Store plain numbers so checkpoint restore, frame drops and out-of-order film seeks agree.
export function advanceHair(q){
 const h=q.hair=q.hair?.slice()??Array(32).fill(0),s=Math.min(1,q.v/20),t=q.ticks/120
 const spin=(q.rotation-(q.previousSpin||0))*120
 q.previousSpin=q.rotation
 const omega=Math.abs(spin)<26?spin:0
 const side=s*(.32*q.edge+1.3*(q.edge-q.transfer)+.18*Math.sin(8*t+q.x*.18)+.09*Math.sin(13*t))-.051*omega
 const lift=s*(.9+.075*Math.sin(9*t)-q.brake*.31)-.055*q.vy+.35*q.absorb+.18*q.dip
 for(let i=0;i<8;i++){
  for(let d=0;d<2;d++){
   const j=i*4+d,w=35-1.7*i,goal=d?lift:side
   const a=i===0?goal:.19*goal+.81*h[j-4]
   h[j+2]+=(w*w*(a-h[j])-1.23*w*h[j+2])/120
   h[j]+=h[j+2]/120
  }
 }
}
