from pathlib import Path
s=Path('proof/pass3/lighting.js').read_text()
s=s.replace("o.material.envMapIntensity=1.1;", "o.material=o.material.clone();o.material.envMapIntensity=1.1;")
s=s.replace("o.material.onBeforeCompile=h=>",'''const washScreen=o.parent.name==='bath'
 o.material.customProgramCacheKey=()=>washScreen?'wash-pane':'outside-pane'
 o.material.onBeforeCompile=h=>''')
s=s.replace("float F=.078+.88","float F=\u0024{washScreen?'.038':'.061'}+.88")
s=s.replace("irradiance=mix(irradiance,PI*li,weight);",'''// The interior shower faces the washroom clerestory. Glass is absent
 // from the opaque bake. Restore the unresolved front sky with the wash probe.
 float shower=smoothstep(3.16,3.54,worldPt.x)*(1.-smoothstep(-1.1,-.74,worldPt.z));
 li+=.23*shower*iblIrradiance/PI;
 irradiance=mix(irradiance,PI*li,weight);''').replace("float shower=smoothstep(3.16,3.54,worldPt.x)*(1.-smoothstep(-1.1,-.74,worldPt.z));","float shower=\u0024{key==='bath'?'smoothstep(3.16,3.54,worldPt.x)*(1.-smoothstep(-1.1,-.74,worldPt.z))':'0.'};").replace("()=> 'solace-gi'","()=> key==='bath'?'wash-gi':'solace-gi'")
Path('src/lighting.js').write_text(s)
s=s.replace('o.material=o.material.clone();','')
s=s[:s.index(' const washScreen')]+""" o.material.onBeforeCompile=h=>{
 h.uniforms.paneProbe={value:scene.environment};h.uniforms.showerProbe={value:wash}
 h.vertexShader='varying vec3 panePoint;\\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\\npanePoint=(modelMatrix*vec4(transformed,1.)).xyz;')
 h.fragmentShader='varying vec3 panePoint;uniform samplerCube paneProbe,showerProbe;\\n'+h.fragmentShader.replace('#include <opaque_fragment>',`
 bool screen=panePoint.x>3.27 && panePoint.x<3.32 && panePoint.z<-.6;
 float F=(screen?.038:.061)+.88*pow(1.-abs(dot(normal,normalize(vViewPosition))),5.);
 diffuseColor.a=F;
 vec3 rd=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 outgoingLight=(screen?textureCube(showerProbe,rd):textureCube(paneProbe,rd)).rgb*.89+outgoingLight*.11;
 """+s[s.index('#include <opaque_fragment>`'):]
Path('src/lighting.js').write_text(s)
s=s.replace('const panes=[]','''// Approximate the sky visibility of packed foliage. Keep direct sun untouched.
 const canopy=scene.getObjectByName('Olea • shoots').material
 canopy.onBeforeCompile=h=>{
 h.vertexShader='varying float canopyY;\\n'+h.vertexShader.replace('#include <project_vertex>',\u0060
 vec4 leafPoint=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 leafPoint=instanceMatrix*leafPoint;
 #endif
 canopyY=(modelMatrix*leafPoint).y;
 #include <project_vertex>\u0060)
 h.fragmentShader='varying float canopyY;\\n'+h.fragmentShader.replace('#include <lights_fragment_end>',\u0060
 float access=mix(.88,mix(.18,.58,smoothstep(1.8,4.3,canopyY)),smoothstep(1.1,1.55,canopyY));
 irradiance*=access;iblIrradiance*=access;radiance*=access;
 #include <lights_fragment_end>\u0060)
 }
 const panes=[]''')
s=s.replace('weight=mix(weight,0.,cavity);','''weight=mix(weight,0.,cavity);
 // Eave and jambs limit sky in the perforations at the west end.
 float shade=(1.-smoothstep(.44,.55,abs(worldPt.x+4.36)))*(1.-smoothstep(.12,.15,abs(worldPt.z-4.128)));
 irradiance*=1.-shade*.42;iblIrradiance*=1.-shade*.42;''').replace('li+=.23*shower','li+=.36*shower')
Path('src/lighting.js').write_text(s)
