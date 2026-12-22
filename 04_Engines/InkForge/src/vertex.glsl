#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
uniform float flipY,waterY;
uniform vec4 objectTag;
in vec4 inkTag;
out vec3 p,n,anchor;
out vec2 st;
flat out vec4 tag;
void main(){
 #include <beginnormal_vertex>
 #include <morphnormal_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <morphtarget_vertex>
 #include <skinning_vertex>
 vec4 local=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 local=instanceMatrix*local;
 objectNormal=normalize(mat3(instanceMatrix)*objectNormal);
 #endif
 tag=objectTag.x<0.?inkTag:objectTag;
 p=(modelMatrix*local).xyz;
 n=normalize(transpose(mat3(viewMatrix))*normalMatrix*objectNormal);
 st=uv;anchor=position;
 vec3 projected=p;
 projected.y=mix(p.y,2.*waterY-p.y,flipY);
 gl_Position=projectionMatrix*viewMatrix*vec4(projected,1.);
}
