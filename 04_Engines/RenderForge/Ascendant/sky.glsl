#include "noise"
varying vec3 ray;
uniform float night,clock;
uniform vec3 sun;
void main(){
 vec3 d=normalize(ray);
 float h=max(d.y,0.),s=max(dot(d,sun),0.);
 vec3 horizon=mix(vec3(1.66,.49,.25),vec3(.055,.081,.18),night);
 vec3 col=mix(horizon,mix(vec3(.034,.061,.184),vec3(.002,.004,.024),night),1.-exp(-4.7*h));
 vec2 p=d.xz/(.08+abs(d.y));
 vec2 sheet=p*vec2(1.23,3.9)+clock*.002;
 float wisps=fb(sheet*vec2(.7,1.5));
 float veil=fb(sheet+vec2(.15,.26)*(wisps-.5));
 float grazing=pow(s,5.)*(1.-night);
 vec3 cloud=mix(vec3(.29,.203,.35),vec3(1.5,.65,.37),clamp(.23+grazing+.7*(wisps-.5),0.,1.));
 col=mix(col,mix(cloud,vec3(.05,.052,.12),night),smoothstep(.34,.76,veil)*exp(-2.15*h));
 col+=vec3(1.,.52,.22)*(pow(s,9.)*.56+pow(s,300.)*1.31+smoothstep(.9994,.9997,s)*8.)*(1.-night);
 vec2 q=d.xz/(1.+d.y+.001);
 float lane=exp(-8.*abs(d.x*.72+d.y*.6-d.z*.34));
 float dust=fb(q*11.)*fb(q*27.);
 col+=lane*dust*vec3(.68,.51,.76)*night;
 for(int i=0;i<2;i++){
 vec3 r=d*(i==0?260.:520.);float id=hash(floor(r));
 float star=1.-smoothstep(.01,.43,length(fract(r)-.5));
 col+=vec3(.87,.91,1.)*star*step(.974-lane*.11,id)*night*(.4+3.*pow(id,32.))*smoothstep(.015,.25,h);
 }
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
