#include "noise"
varying vec3 ray;
uniform float night,clock;
uniform vec3 sun;
// Cloud deck parallax against a low frequency height field, then a solar
// occlusion sample and fine turbulent rim. All samples share world space.
void main(){
 vec3 dir=normalize(ray-cameraPosition);
 vec2 drift=vec2(.008,.003)*clock;
 vec2 base=ray.xz*.047+drift;
 vec2 slope=dir.xz/max(.19,-dir.y);
 vec2 p=base;
 for(int i=0;i<3;i++){
   float relief=.59*noise2(p)+.27*noise2(p*2.34)+.14*noise2(p*5.);
   p=mix(p,base-slope*(relief-.45)*.52,.65);
 }
 float billow=fb(p);
 float density=fb(p*1.76+billow*1.6);
 vec2 az=normalize(sun.xz);
 float shade=fb((p+.09*az)*1.76+billow*1.6);
 float glint=smoothstep(-.09,.23,density-shade+.21*(billow-.55));
 float rim=smoothstep(.45,.87,density)*glint;
 vec3 c=mix(vec3(.12,.155,.28),vec3(.69,.59,.64),glint);
 c+=vec3(.81,.36,.24)*rim;
 float haze=smoothstep(55.,380.,length(ray.xz));
 c=mix(c,vec3(.88,.46,.42),haze);
 c=mix(c,c*vec3(.053,.107,.227),night);
 gl_FragColor=vec4(c,smoothstep(.14,.52,.65*billow+.35*density));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
