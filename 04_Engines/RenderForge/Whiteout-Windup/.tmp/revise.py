from pathlib import Path as P
p=P('flow-scope.py')
s=p.read_text().replace('RF-GAME-014D-Arc','RF-GAME-014D-Windup').replace('RF-GAME-014D-Ashera','RF-GAME-014D-Arc').replace('Whiteout-Arc/scope','Whiteout-Windup/scope').replace("closing='close'", """items['backswing']=('Angle back, fully exit left and return to the approved forward throw','arc/take.js proof/visibility.json proof/windup.jpg Throw.mp4')
closing='close'""").replace("'Motion.mp4','REVIEW.md'","'Motion.mp4','Throw.mp4','REVIEW.md'")
p.write_text(s)
p=P('preserve.sh');s=p.read_text()
p.write_text(s+s[s.rindex('python3 - <<'):].replace('Ashera','Arc'))
p=P('arc/take.js')
s=p.read_text().replace('export function anchor(clock){\n const [x,baseY,z,r,axis]=take(clock)', '''// The hand travels past the edge with the orb still in its grasp.
// The reversal happens out of sight. Ease out at the start of the
// forward carry so the original release and free-hand poses are exact.
function windup(clock){
 const ease=t=>{const v=Math.min(1,Math.max(0,t));return v*v*(3-2*v)}
 const turn=ease((clock-165.5)/4.65)*ease((174.25-clock)/3.36)
 const angle=ease((clock-165.3)/4.2)*ease((174.25-clock)/3.85)
 return [1.33*turn,.59*angle,.225*angle]
}
export function anchor(clock){
 const [baseX,baseY,z,baseR,baseAxis]=take(clock)
 const [reach,roll,sweep]=windup(clock)
 const x=baseX-reach,r=baseR+roll,axis=baseAxis+sweep''')
p.write_text(s)
