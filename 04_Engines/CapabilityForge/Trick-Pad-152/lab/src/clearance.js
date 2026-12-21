import {bearing,pitch,center,renderedY as snowY,bankRise,bankGain,shelf} from './route.js'

// Probe the snow from the camera toward the rider in the course's unrotated
// coordinate system. World up is pitched relative to the rider's local frame.
// No history or damping lag: identical results during live play and random seeks.
export function clearSnow(camera,q,focus,offset=0){
 const {s,x,course}=q
 const tilt=pitch(s,course),yaw=bearing(s,course)
 const ct=Math.cos(tilt),st=Math.sin(tilt),cy=Math.cos(yaw),sy=Math.sin(yaw)
 const cx=x+center(s,course),banked=q.revision>=4
 const base=snowY(s,course)+(banked?bankRise(x,bankGain(s)):0)
 const pos=camera.position
 // Softly ease into the safe envelope before a hard intersection.
 let lift=0
 for(let i=0;i<10;i++){
  const t=1-i*.09
  const right=offset+(pos.x-offset)*t,high=focus+(pos.y-focus)*t,back=pos.z*t
  const along=st*high+ct*back
  const at=s-right*sy-along*cy
  const cross=cx+right*cy-along*sy-center(at,course)
  const gap=base+ct*high-st*back-snowY(at,course)-shelf(cross,at)-(banked?bankRise(cross,bankGain(at)):0)
  // The camera end of the sight line needs clearance for the near plane.
  const correction=(.14+.46*t-gap)/t
  if(correction>-.36)lift=Math.max(lift,correction>.36?correction:(correction+.36)**2/1.44)
 }
 if(lift>0){
  pos.y+=ct*lift
  pos.z-=st*lift
 }
 return lift
}
