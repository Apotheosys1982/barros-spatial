#include "noise"
varying vec3 ray;
uniform float night,clock;
uniform vec3 sun;
// Cloud deck parallax against a low frequency height field, then a solar
// occlusion sample and fine turbulent rim. All samples share world space.
void main(){
 vec3 dir=normalize(ray-cameraPosition);
 vec2 drift=vec2(.008,.003)*clock;
 vec2 base=ray.xz*.058+drift;
 vec2 slope=dir.xz/max(.19,-dir.y);
 vec2 p=base;
 for(int i=0;i<3;i++){
   float relief=.59*noise2(p)+.27*noise2(p*2.34)+.14*noise2(p*5.);
   p=mix(p,base-slope*(relief-.45)*.52,.65);
 }
 float billow=fb(p);
 vec2 cells=p*2.3+billow*.79;
 float density=fb(cells);
 vec2 az=normalize(sun.xz);
 float shade=fb(cells+.25*az);
 float glint=smoothstep(-.155,.25,density-shade+.38*(billow-.55));
 float crest=noise2(p*11.+vec2(density,billow)*3.);
 float facing=pow(max(0.,dot(dir,sun)),5.);
 glint=clamp(glint+.14*(crest-.5),0.,1.);
 float rim=smoothstep(.45,.87,density)*glint;
 // Warm light catches the tops of the inversion. The shade pools
 // between banks with a little down-valley particulate extinction.
 vec3 c=mix(vec3(.075,.068,.16),vec3(.55,.36,.49),glint);
 c+=vec3(.47,.21,.14)*smoothstep(.49,.8,.63*billow+.37*density)*glint;
 float occlusion=clamp(.52+.65*billow+.29*(density-.5),.42,1.);
 c*=occlusion;
 c+=vec3(.55,.27,.20)*rim*(.62+1.35*facing);
 float haze=smoothstep(55.,380.,length(ray.xz));
 c=mix(c,mix(vec3(.50,.30,.43),vec3(1.12,.53,.38),facing),haze);
 c=mix(c,c*vec3(.053,.107,.227),night);
 gl_FragColor=vec4(c,smoothstep(.19,.51,.65*billow+.35*density));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
