uniform sampler2D colors,geometry,labels,mirrorMap;
uniform vec4 style,pen,paint,finish;
uniform int mode,quality;
out vec4 result;
void main(){
 vec2 px=1./vec2(textureSize(geometry,0)),uv=gl_FragCoord.xy*px;
 vec4 f=texture(geometry,uv),data=texture(labels,uv);
 vec3 rgb=texture(colors,uv).rgb;
 float d=exp2(f.a*8.)-1.,importance=data.a;
 float scale=clamp(.0014/px.y,.76,1.9);
 float r=scale*mix(1.65,.68,smoothstep(2.,23.,d))*style.y*pen.z;
 float outer=0.,shape=0.,boundary=0.;
 float smoothness=.025+.082*finish.z;
 int count=quality==2?8:4;
 for(int i=0;i<count;i++){
  float a=6.2831853*float(i)/float(count);
  vec2 offset=vec2(cos(a),sin(a));
  vec2 at=uv+px*offset*max(.62,r);
  vec4 g=texture(geometry,at),other=texture(labels,at);
  float jump=abs(g.a-f.a);
  float change=length(g.rgb-f.rgb);
  float object=step(.002,length(other.rg-data.rg));
  float material=step(.002,abs(other.b-data.b));
  float silhouette=smoothstep(.008,.013+.009*finish.z,jump)*max(object,step(.025,jump));
  float curve=smoothstep(.16,.48+smoothness,change);
  float directional=.5+.5*dot(offset,vec2(.8,-.6));
  float taper=mix(1.,.42+.48*directional+.16*f.r,paint.x);
  outer=max(outer,silhouette*max(importance,other.a)*taper);
  shape=max(shape,curve*importance*taper*(1.-silhouette));
  boundary=max(boundary,material*(1.-silhouette)*importance);
 }
 float falloff=1.-.75*smoothstep(7.,28.,d);
 vec3 adj=(texture(colors,uv+px*vec2(.52,0)).rgb+texture(colors,uv-px*vec2(.52,0)).rgb+texture(colors,uv+px*vec2(0,.52)).rgb+texture(colors,uv-px*vec2(0,.52)).rgb)*.25;
 rgb=mix(rgb,adj,finish.z*.63*smoothstep(.06,.42,length(adj-rgb)));
 float stroke=max(outer*1.58,max(shape*.91,boundary*.64)*pen.w*falloff);
 if(mode==1)stroke=0.;
 if(mode==2){rgb=vec3(1);stroke=outer*1.58;}
 if(mode==3){rgb=vec3(1);stroke=max(shape,boundary)*pen.w;}
 if(mode==4){rgb=vec3(data.rg,data.a);stroke=0.;}
 if(mode>=5)stroke=0.;
 if(mode==8)rgb=texture(mirrorMap,uv).rgb;
 result=vec4(mix(rgb,vec3(.016,.041,.102),clamp(stroke*min(1.,style.y*1.8),0.,1.)),1.);
}
