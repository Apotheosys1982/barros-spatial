from pathlib import Path
s=Path('../MF-ALP-008/lab/src/athlete.js').read_text()
s=s.replace("from './","from '../../MF-ALP-008/lab/src/").replace('const p=solve(q)','const p=q.pose||solve(q)')
s=s.replace('  for(const bone of bones){','''  const down=new T.Vector3(0,0,-1)
  for(const bone of bones){''')
s=s.replace('    a.crossVectors(b,c).normalize()', '''    if(q.pose&&/Shoulder|Elbow/.test(k)){
     // Carry the sleeve's rest seam on its shortest swing to avoid a pole flip.
     const i=bones.indexOf(bone)
     const sk=actors[0].skeleton
     const m=sk.boneInverses[sk.bones.indexOf(bone)].clone().invert().premultiply(yUp.clone().invert())
     const bind=new T.Vector3().setFromMatrixColumn(m,1)
     c.setFromMatrixColumn(m,2).applyQuaternion(new T.Quaternion().setFromUnitVectors(bind,b))
     if(k==='RightElbow'||k==='LeftElbow'){
      const ideal=new T.Vector3(0,k==='RightElbow'?0:1,k==='RightElbow'?1:0)
      ideal.addScaledVector(b,-ideal.dot(b)).normalize()
      const twist=Math.atan2(b.dot(c.clone().cross(ideal)),c.dot(ideal))
      c.applyAxisAngle(b,twist*T.MathUtils.smoothstep(q.grab,.48,.98))
     }
    }
    a.crossVectors(b,c).normalize()''')
s=s.replace('  const down=new T.Vector3(0,0,-1)\n','').replace('     const i=bones.indexOf(bone)\n','')
Path('src/actor.mjs').write_text(s)
