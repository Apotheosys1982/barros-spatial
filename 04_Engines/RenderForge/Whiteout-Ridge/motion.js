// Runtime animation policy for two authored endpoints. Both projections travel to a
// common anchor, but only one writes at any instant. No transparent hands.
export function lift(hand){
 const [hip,focus]=hand.getObjectByName('Wrist').children
 return (progress,...rest)=>{
 const t=progress*progress*(3-2*progress)
 hand.pose(t,...rest)
 hip.visible=t<.5;focus.visible=!hip.visible
 const active=hip.visible?hip:focus
 active.material.uniforms.fade.value=1
 }
}
