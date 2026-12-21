// Solve a joint in the plane defined by the reach and a bend direction.
// Provide three Vector3-compatible inputs in one frame and positive bone lengths.
// Callers handle target clamping and pose blending. Never stretch the segments.
export function twoBone(base,tip,pole,a,b){
 const dir=tip.clone().sub(base),d=dir.length()
 if(!(a>0&&b>0&&Number.isFinite(a+b+d)))throw Error('Invalid bone lengths or displacement')
 if(d>=a+b || d<=Math.abs(a-b))throw Error('Unreachable control span '+d)
 dir.normalize()
 const pos=(a*a-b*b+d*d)/(2*d)
 const perp=pole.clone().addScaledVector(dir,-pole.dot(dir))
 if(!(perp.lengthSq()>1e-14))throw Error('Bend direction parallel to reach')
 perp.normalize()
 return base.clone().addScaledVector(dir,pos).addScaledVector(perp,Math.sqrt(Math.max(0,a*a-pos*pos)))
}
