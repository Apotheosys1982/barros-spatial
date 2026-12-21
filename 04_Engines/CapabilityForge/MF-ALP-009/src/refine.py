from pathlib import Path
p=Path('src/actor.mjs')
s=p.read_text()
a=s.index('     // Carry')
b=s.index('    a.crossVectors',a)
s=s[:a]+'''     // Carry the seam orientation down the chain. The glove rolls separately.
     const sk=actors[0].skeleton
     const rest=m=>sk.boneInverses[sk.bones.indexOf(m)].clone().invert().premultiply(yUp.clone().invert())
     const m=rest(bone)
     const upper=bones.find(o=>o.name===(k.includes('Shoulder')?'Chest':k.replace('Elbow','Shoulder')))
     const turn=world[upper.name].clone().multiply(rest(upper).invert()).premultiply(yUp.clone().invert())
     const carried=turn.multiply(m)
     const bind=new T.Vector3().setFromMatrixColumn(carried,1)
     c.setFromMatrixColumn(carried,2).applyQuaternion(new T.Quaternion().setFromUnitVectors(bind,b))
    }
'''+s[b:]
s=s.replace('   wrist.quaternion.setFromAxisAngle(along,twist).multiply(rest)','''   wrist.quaternion.setFromAxisAngle(along,twist).multiply(rest)
   if(q.pose){
    const basis=world[side+'Elbow'],dir=new T.Vector3().setFromMatrixColumn(basis,1)
    const up=new T.Vector3(0,1,0)
    const target=side==='Right'?up:new T.Vector3(0,0,-1)
    target.addScaledVector(dir,-target.dot(dir)).normalize()
    const seam=new T.Vector3().setFromMatrixColumn(basis,2)
    const rollTo=Math.atan2(dir.dot(seam.clone().cross(target)),seam.dot(target))
    const w=T.MathUtils.smoothstep(q.grab,.02,.94)
    wrist.quaternion.setFromAxisAngle(along,twist+rollTo*w).multiply(rest)
   }''')
p.write_text(s)
