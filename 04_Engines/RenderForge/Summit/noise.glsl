float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(vec3(i,1)),hash(vec3(i+vec2(1,0),1)),u.x),mix(hash(vec3(i+vec2(0,1),1)),hash(vec3(i+1.,1)),u.x),u.y);
}
float fb(vec2 p){
 float a=.51,s=0.;for(int i=0;i<OCTAVES;i++){s+=a*noise2(p);p=mat2(1.7,1.1,-1.1,1.7)*p+9.;a*=.49;}return s;
}
