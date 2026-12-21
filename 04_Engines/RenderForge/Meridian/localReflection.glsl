// Ray from the shaded point to the lounge envelope, expressed at the capture center.
vec3 localReflection(vec3 p,vec3 r){
 vec3 lo=vec3(-10.06,-.05,7.72),hi=vec3(.04,4.05,14.06);
 if(any(lessThan(p,lo))||any(greaterThan(p,hi)))return r;
 vec3 t=(mix(lo,hi,step(vec3(0.),r))-p)/(r+vec3(1e-7));
 return normalize(p+min(t.x,min(t.y,t.z))*r-vec3(-5.95,1.55,11.25));
}
