varying vec3 giWorld;
uniform sampler2D lightTransport;
uniform float directSwitch,bounceSwitch,aoSwitch,debugGI;
vec4 chartUV(vec3 p,vec3 n){
 // Centers span both endpoints. Chart rectangles are disjoint including gutters.
 vec2 uv=vec2(-1.);
 if(n.y>.99 && abs(p.y-.002)<.0004)
   uv=vec2(2)+vec2(120,62)*(p.xz-vec2(-10,7.75))/vec2(12,6.25);
 if(n.y>.99 && abs(p.y-.0285)<.0004)
   uv=vec2(127,2)+vec2(58,38)*(p.xz-vec2(-8.825,9.34))/vec2(5.75,3.72);
 if(n.y<-.99 && abs(p.y-3.96)<.0004)
   uv=vec2(2,69)+vec2(100,51)*(p.xz-vec2(-10,7.75))/vec2(12,6.25);
 if(n.z>.99 && abs(p.z-8.59)<.0004 && abs(p.x+6.)<1.64 && p.y>.36 && p.y<3.88)
   uv=vec2(110,69)+vec2(50,52)*(p.xy-vec2(-7.64,.36))/vec2(3.28,3.52);
 if(n.y>.99 && abs(p.y-.37)<.0004 && abs(p.x+6.)<1.765 && abs(p.z-8.32)<.455)
   uv=vec2(127,46)+vec2(58,15)*(p.xz-vec2(-7.765,7.865))/vec2(3.53,.91);
 return vec4((uv+.5)/vec2(192,128),step(0.,uv.x)*step(0.,uv.y),0.);
}
// Two 192x128 charts, followed by two 9x8 mosaics of 20x8 probe slices.
vec4 chartSample(vec2 p,float layer){
 return texture(lightTransport,vec2(p.x,(p.y+layer)/3.));
}
vec4 sliceSample(vec2 xy,float z,float layer){
 vec2 base=vec2(20.*mod(z,9.),256.+layer*64.+8.*floor(z/9.));
 return texture(lightTransport,(base+xy+.5)/vec2(192,384));
}
vec4 sampleLobe(vec3 t,float l,float layer){
 float z=floor(t.z)+12.*l;
 return mix(sliceSample(t.xy,z,layer),sliceSample(t.xy,min(z+1.,12.*l+11.),layer),fract(t.z));
}
vec4 lobes(float layer,vec3 p,vec3 n){
 vec3 t=clamp((p+n*.135-vec3(-9.75,.25,8.))*2.,vec3(0),vec3(19,7,11));
 vec3 side=vec3(0,2,4)+step(n,vec3(0));
 return n.x*n.x*sampleLobe(t,side.x,layer)+n.y*n.y*sampleLobe(t,side.y,layer)+n.z*n.z*sampleLobe(t,side.z,layer);
}
