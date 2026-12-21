// Align the wrist across authored cuts. Keep the bracer below the crop at peak lift.
export function registerWrist(root) {
 const wrist=root.getObjectByName('Wrist'),[hip,up,arm,back]=wrist.children
 const pose=root.pose
 root.pose=(...args)=>{
  pose(...args)
  const p=args[6]
  const weight=(t,r)=>Math.max(0,1-Math.abs(t-p)/r)**2
  const lift=weight(.115,.103),end=weight(.916,.111)
  wrist.position.y=hip.visible?-.058*(lift+end):0
  wrist.position.x=hip.visible?-.061*end:0
  // Carry the rapid turn through the middle of the animation.
  const turn=weight(.60,.12)
  if(up.visible||back.visible){
   const obj=up.visible?up:back
   const m=obj.matrix.elements
   m[9]-=turn*.26
   m[8]-=turn*.065
   if(back.visible)m[8]-=.074*end
   if(arm.visible&&p>.8)arm.matrix.elements[9]+=.070*end
  }
 }
 return root
}
