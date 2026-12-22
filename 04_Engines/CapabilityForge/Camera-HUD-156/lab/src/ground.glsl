varying vec3 P;
varying float ice;
uniform float oldLines;
uniform float glacier;
uniform vec2 gold;
varying vec2 W;
uniform float surface,sun,autoSnow,studio;
uniform vec3 crown[24];
uniform sampler2D track,secondTrack;
uniform vec2 pads[21];
uniform float lips[19];
uniform float boostCourse;
uniform vec2 padSize;
float hash(vec2 p){
 vec3 t=fract(p.xyx*vec3(.1031,.11369,.13787));t+=dot(t,t.yzx+19.19);
 return fract((t.x+t.y)*t.z);
}
float n(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec4 rut(sampler2D field,float i){
 vec4 a=texelFetch(field,ivec2(int(mod(i,8192.)),0),0);
 return abs(a.w-i-1.)<.1?a:vec4(0.);
}
void main(){
 vec2 w=W;
 float d=length(P.xz);
 float bump=n(w*.65),cloud=n(w*.22),b=n(w*vec2(4.,2.75)),grain=n(w*67.);
 float margin=smoothstep(8.,14.,abs(w.x)+cloud*2.);
 float pack=surface==2.?1.:0.,lumps=surface==3.?1.:0.;
 float powder=surface==1.?1.:0.;
 if(autoSnow>.5){
   float section=mod(w.y,705.);
   powder=.89*(smoothstep(52.,74.,section)-smoothstep(100.,122.,section)+smoothstep(264.,280.,section)-smoothstep(353.,385.,section));
   pack=smoothstep(396.,418.,w.y);
   lumps=smoothstep(142.,160.,w.y)-smoothstep(200.,221.,w.y);
 }
 if(autoSnow==2.){powder=.62+.38*smoothstep(1.,7.,abs(w.x-3.*sin(.062*w.y)));pack=0.;lumps=.68;}
 if(autoSnow==3.){powder=.02;pack=.08;lumps=.06;}
 if(glacier>1.5){
   pack=smoothstep(920.,1090.,w.y)-smoothstep(1550.,1670.,w.y);
   powder=.85*(smoothstep(1500.,1780.,w.y)-smoothstep(3300.,3550.,w.y));
   lumps=.55*(smoothstep(300.,485.,w.y)-smoothstep(960.,1050.,w.y));
 }
 powder=clamp(powder+margin+.37*(bump-.48),0.,1.);
 float r=w.x+.14*sin(w.y*.13)+.043*sin(w.y*.32)+.008*b+.004*grain;
 float frequency=91.;
 float grooves=sin(frequency*r)+.39*sin(2.*frequency*r-.76);
 float near=1.-smoothstep(.01,.058,fwidth(r));
 float light=.91+.14*cloud+.14*(bump-.5)+.10*(b-.5);
 float drift=n(vec2(w.x*.8+w.y*.19,w.y*.32)+cloud*.6);
 light+=powder*(drift-.5)*.33+.065*smoothstep(.92,.99,grain)*(1.-smoothstep(3.,17.,d));
 float cord=grooves*near*(.21+.09*n(w*vec2(2.,.22)));
 float gravel=(grain-.5)*.29+(n(w*vec2(16.,1.7))-.5)*.13;
 light+=mix(cord*(1.-pack*.82-lumps*.64)+gravel,(b-.5)*.23+.37*gravel,powder)*(1.-smoothstep(9.,39.,d));
 light+=lumps*.23*(n(w*vec2(1.1,4.))-.5);
 float channel=abs(fract((r+.063*sin(.15*w.y))/3.85)-.5);
 light-=(1.-powder)*.18*(1.-smoothstep(.002,.014,channel))*(1.-smoothstep(11.,42.,d));
 // Soft old traverse marks, then the actual player's compacted cut and kicked-up banks.
 if(d<50.&&studio<.5){
  for(int k=0;k<3;k++){
   float j=float(k),t=abs(w.x+sin(w.y*.098+1.8*j)*4.9+(j-1.)*4.8);
   light+=.09*(smoothstep(.076,.112,t)-smoothstep(.112,.158,t))-.11*(1.-smoothstep(.06,.111,t));
  }
 }
 float groove=0.;
 if(studio<.5){
  float row=floor(w.y*8.);
  vec4 a=rut(track,row),z=rut(track,row+1.);
  vec4 b2=rut(secondTrack,row),c2=rut(secondTrack,row+1.);
  for(int rider=0;rider<2;rider++){
   if(rider==1){a=b2;z=c2;}
   if(min(a.y,z.y)<=0.)continue;
   vec4 cut=mix(a,z,fract(w.y*8.));
   float t=w.x-cut.x+.008*(grain-.5),s=abs(t)-cut.y;
   float roll=1.-smoothstep(.003,.052,abs(s-.035));
   float depth=1.-smoothstep(-.025,.016,s);
   light=light*(1.-.51*max(0.,depth-groove))+roll*(t<0.?-.32:.53)*(1.+powder);
   groove=max(groove,depth);
  }
 }
 float shade=0.;
 if(d<33.&&studio<.5){
  for(int i=0;i<24;i++){
    vec2 delta=w-crown[i].xy;
    float len=crown[i].z*1.23;
    float along=-delta.x-.33*delta.y;
    float off=abs(delta.y-.33*delta.x);
    float canopy=max(0.,len-along)*(.058+.17*bump+.089*b+.049*grain);
    shade=max(shade,(1.-smoothstep(canopy*.53,canopy+.24,off))*smoothstep(-1.9,.26,along)*(1.-smoothstep(len-.54,len+.28,along)));
    shade=max(shade,.76*(1.-smoothstep(.25,2.75,length(delta))));
  }
  shade*=1.-smoothstep(19.,33.,d);
 }
 if(autoSnow==3.){
  float stripe=abs(abs(w.x)-8.25);
  if(stripe<.11&&fract(w.y*.25)<.65)light*=.49;
 }
 vec3 N=normalize(cross(dFdx(P),dFdy(P)));
 N=normalize(mix(N,vec3(0.,1.,0.),.52*margin));
 float slopeLight=clamp(dot(N,normalize(vec3(.79,.80,-.24)))*1.41,.32,1.29);
 float ambient=clamp(.17+cloud*.22+margin*.34+.24*groove,0.,1.);
 float darkness=clamp(shade*.81+ambient*.63,0.,1.);
 vec3 lit=mix(vec3(1.31,1.35,1.44),vec3(1.54,1.07,.69),sun);
 vec3 col=mix(lit,vec3(.225,.35,.545),darkness)*max(.19,light)*slopeLight;
 col+=smoothstep(.86,.98,grain)*1.28*(1.-darkness)*(1.-smoothstep(3.,14.,d));
 if(studio<.5){
  if(boostCourse>.5 && d<100.){
   for(int i=0;i<21;i++){
    vec2 a=(w-pads[i])/padSize*2.;
    float edge=max(abs(a.x),abs(a.y));
    if(edge<1.){
     float t=abs(fract((a.y+abs(a.x)*.45)*1.75+.6)-.5);
     vec3 ink=mix(vec3(.012,.095,.2),vec3(.015,.86,1.15),smoothstep(.82,.89,edge));
     float arrow=(1.-smoothstep(.12,.18,t))*(1.-smoothstep(.70,.75,abs(a.x)));
     col=mix(col,mix(ink,vec3(2.6,1.64,.49),arrow),.95*(1.-smoothstep(.95,1.,edge)));
    }
   }
  }
  float lip=-100.; for(int i=0;i<19;i++){if(lips[i]>=w.y){lip=lips[i];break;}}
  float approach=lip-w.y;
  bool bypass=glacier>1.5&&(lip<405.||(lip>1650.&&lip<2340.))&&w.x< -5.;
  if(!bypass&&approach>0.&&approach<11.&&abs(w.x)<12.45){
   if(approach>=gold.x&&approach<=gold.y){
    float border=min(approach-gold.x,gold.y-approach);
    float axis=abs(mod(w.x+2.,4.)-2.);
    float slash=abs(fract((approach-axis*.52)/3.)-.5);
    vec3 ink=mix(vec3(.48,.135,.002),vec3(1.34,.49,.002),smoothstep(.03,.38,border));
    ink=mix(ink,vec3(.55,.13,.003),.85*(1.-smoothstep(.13,.22,border)));
    ink=mix(ink,vec3(1.85,1.94,1.98),(1.-smoothstep(.058,.094,slash))*(1.-smoothstep(1.32,1.53,axis)));
    col=mix(col,ink,.96);
   }
   float band=1.-smoothstep(.12,.23,abs(approach-.27));
   float sides=step(11.7,abs(w.x))*step(.44,fract(approach*.8));
   col=mix(col,vec3(.017,.29,.54),.84*band);
   col=mix(col,vec3(1.48,.167,.023),.94*sides);
  }
 }
 if(glacier>1.5){
  float blue=smoothstep(950.,1110.,w.y)-smoothstep(1560.,1680.,w.y);
  col*=mix(vec3(1.),vec3(.52,.86,1.04),blue*(.7+.3*drift));
  if(oldLines>.5&&w.y>1230.&&w.y<1470.){
    float u=w.x-1.8-1.45*sin((w.y-1255.)*.043);
    if(abs(abs(u)-3.45)<.15)col=mix(col,u>0.?vec3(.025,.52,.70):vec3(.9,.22,.01),.93);
  }
  if(w.y>3701.&&w.y<3717.)col=mix(vec3(.036,.068,.105),vec3(.44,.53,.61),.58*cloud+.42*drift);
  if(w.y>3700.&&w.y<3702.)col*=vec3(.6,1.,1.12);
 }
 if(glacier>.5){
  float edge=abs(w.x);
  float boundary=(1.-smoothstep(.085,.15,abs(edge-11.2)))*step(.27,fract(w.y/4.));
  col=mix(col,vec3(.015,.33,.62),boundary);
  float footprint=fwidth(ice);
  if(ice>.0){
   vec2 stratum=vec2(w.x,ice+.4*w.x+1.8*n(w*.32));
   float vein=n(stratum*vec2(.43,2.7))*.33+n(stratum*vec2(3.1,.22))*.3;
   float seam=1.-smoothstep(.01,.085,abs(fract(stratum.y*.56+n(w*.6))-.5));
   vec3 wall=mix(vec3(.04,.58,.77),vec3(.66,1.12,1.42),vein);
   wall+=vec3(.19,.27,.31)*seam*(1.-smoothstep(.1,.72,footprint));
   wall=mix(wall,vec3(.004,.036,.105)*(.72+.58*vein),smoothstep(.35,17.,ice+vein*4.));
   col=mix(col,wall,smoothstep(.0,1.24+min(.6,footprint),ice));
  }
 }
 gl_FragColor=vec4(mix(col,vec3(.55,.77,1.02),smoothstep(38.,186.,d)*.62),1.);
}
