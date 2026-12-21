from pathlib import Path
p=Path('src/lighting.js')
s=Path('proof/initial.js').read_text().replace("const indoor=probe(-1.24,1.5,.5)","const indoor=probe(-1.24,1.5,.5),wash=probe(1.9,1.57,-2.35)").replace('o.material.envMap=indoor','o.material.envMap=key==="bath"?wash:indoor')
s=s.replace(' function field(offset)', ''' // Separable filter with hard stops at the bedroom and washroom partitions.
 for(const [stride,dim] of [[1,36],[36,10],[360,22]]){
 const src=raw.slice()
 for(let j=0;j<src.length/8;j++){
 const x=j%36,z=Math.floor(j/360)%22,n=Math.floor(j/stride)%dim
 let a=n>0,b=n<dim-1
 if(stride===1){if(x===22)a=false;if(x===21)b=false}
 if(stride===360&&x>=22){if(z===9)a=false;if(z===8)b=false}
 for(let k of [0,1,2,4,5,6]){
 const id=j*8+k
 raw[id]=(src[id]*2+(a?src[id-stride*8]:0)+(b?src[id+stride*8]:0))/(2+a+b)
 }
 }
 }
 function field(offset)''')
s=s.replace("h.fragmentShader=\u0060varying vec3 worldPt;",'''h.fragmentShader=h.fragmentShader.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );',\u0060
 getPointLightInfo( pointLight, geometryPosition, directLight );
 // Analytic umbra from the spherical pendant diffuser.
 if(pointLight.distance==4.0){
 vec3 toOpal=normalize(worldPt-vec3(-1.76,1.81,-.68));
 directLight.color*=1.-smoothstep(.32,.48,toOpal.y);
 }\u0060))
 h.fragmentShader=\u0060varying vec3 worldPt;''')
s=s.replace('float weight=1.-smoothstep(0.,.14,max(abs(worldPt.x)-4.34,abs(worldPt.z)-2.64));','''float weight=1.-smoothstep(0.,.14,max(abs(worldPt.x)-4.34,abs(worldPt.z)-2.64));
 // The recessed portal loses sky solid angle toward the back of the reveal.
 float cavity=(1.-smoothstep(.64,.76,abs(worldPt.x+.065)))*smoothstep(2.65,2.735,worldPt.z)*(1.-smoothstep(2.87,3.55,worldPt.z))*(1.-smoothstep(2.30,2.39,worldPt.y));
 weight=mix(weight,0.,cavity);
 irradiance*=1.-.82*cavity;iblIrradiance*=1.-.82*cavity;radiance*=1.-.68*cavity;''')
s=s.replace("o.material.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace", """o.material.onBeforeCompile=h=>{h.uniforms.paneProbe={value:o.parent.name==='bath'?wash:scene.environment}
 h.fragmentShader='uniform samplerCube paneProbe;\\n'+h.fragmentShader.replace""")
s=s.replace("float F=.05+.90","float F=.078+.88").replace("outgoingLight=reflectedLight.indirectSpecular/max(.05,F)*.62+outgoingLight*.22;","vec3 rd=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);\n outgoingLight=textureCube(paneProbe,rd).rgb*.89+outgoingLight*.11;")
p.write_text(s)
