#include "noise"
varying vec3 ray;
uniform float night,clock;
void main(){
 vec2 p=ray.xz*.037+clock*.007;
 float a=fb(p),b=fb(p+a*2.);
 vec3 c=mix(vec3(.105,.15,.29),vec3(1.1,.68,.52),smoothstep(.32,.77,b));
 gl_FragColor=vec4(mix(c,c*vec3(.08,.13,.23),night),smoothstep(.18,.58,a));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
