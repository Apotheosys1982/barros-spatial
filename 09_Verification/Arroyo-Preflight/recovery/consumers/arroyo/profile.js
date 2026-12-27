export function profile(plan){
 const {lo,hi,walls}=plan.grid
 const [x,z]=walls
 plan.grid.cell=(a,b)=>a<x?1:b<z?2:3
 const r=plan.resources
 if(r)Object.assign(r,{exteriorCell:'garden',height:2.72,canopy:'Western windbreak',screen:'bath',movable:'portal',cellFor:(key,zone)=>zone==='garden'?'garden':key==='kitchen'?'living':key,locate:({x:a,z:b})=>Math.abs(b)>2.8||a>4.5||a<plan.bounds.left?'garden':a<x?'living':b<z?'bath':'bedroom'})
 return {
 pendant:{range:4,index:0,inner:.32,outer:.48},
 foliage:o=>['Sun reed • cuticles','Backlot foliage'].includes(o.material.name)?o.name.startsWith('Olea')?'canopy':o.name.startsWith('Agave')?'succulent':'understory':null,
 frontCut:0,shadowSpan:11,shadowFar:39,shadowSize:4096,
 exterior:plan.probes.garden,interiors:[plan.probes.living,plan.probes.bath,plan.probes.bedroom],
 classify:key=>({skip:plan.assemblies[key]?.zone==='garden',room:plan.assemblies[key]?.zone==='rooms',probe:key==='bath'?1:key==='bedroom'?2:0,screen:key==='bath',facade:key==='windows'}),
 glassVolume:` if(screen || (inward&&panePoint.x>1.05&&panePoint.z<-.61)){
 rd=boxDir(rd,panePoint,vec3(1.06,0.,-2.85),vec3(4.53,2.78,-.62),vec3(${plan.probes.bath.join(',')}));
 local=textureCube(showerProbe,rd).rgb;
 }else if(inward&&panePoint.x>1.05){
 rd=boxDir(rd,panePoint,vec3(1.06,0.,-.60),vec3(4.53,2.78,2.85),vec3(${plan.probes.bedroom.join(',')}));
 local=textureCube(bedProbe,rd).rgb;
 }else if(inward){
 rd=boxDir(rd,panePoint,vec3(${-4.53-plan.params.length+9},0.,-2.85),vec3(1.04,2.78,2.85),vec3(${plan.probes.living.join(',')}));
 local=textureCube(loungeProbe,rd).rgb;
 }else local=textureCube(paneProbe,rd).rgb;
`,
 boundary:` float weight=1.-smoothstep(0.,.14,max(max(worldPt.x-4.34,${lo[0]-.06}-worldPt.x),abs(worldPt.z)-2.64));
 // The recessed portal loses sky solid angle toward the back of the reveal.
 float cavity=(1.-smoothstep(.64,.76,abs(worldPt.x+.065)))*smoothstep(2.65,2.735,worldPt.z)*(1.-smoothstep(2.87,3.55,worldPt.z))*(1.-smoothstep(2.30,2.39,worldPt.y));
 weight=mix(weight,0.,cavity);
 // Eave and jambs limit sky in the perforations at the west end.
 // Visible solid angle of the sky decreases under the veranda.
 float cover=(1.-smoothstep(4.28,4.96,abs(worldPt.x))) * smoothstep(2.59,2.76,worldPt.z)
   * (1.-smoothstep(3.16,4.64,worldPt.z))*(1.-smoothstep(2.73,2.88,worldPt.y));
 float contact=(1.-smoothstep(.012,.24,abs(worldPt.y)))*smoothstep(.42,.95,abs(wn.z))*smoothstep(2.76,2.82,worldPt.z);
 float ambient=1.-.25*cover-.21*contact;
 // Short range occlusion at terracotta feet, limited to horizontal wood.
 if(abs(worldPt.y)<.009 && wn.y>.9){
   float foot=min(min(length(worldPt.xz-vec2(3.91,3.39))-.172,length(worldPt.xz-vec2(3.29,3.66))-.133),length(worldPt.xz-vec2(3.73,3.96))-.096);
   ambient*=mix(.18,1.,smoothstep(-.018,.14,foot));
 }
 ambient+=.08*cavity;
 irradiance*=ambient;iblIrradiance*=ambient;
 float shade=(1.-smoothstep(.44,.55,abs(worldPt.x+${4.36+plan.params.length-9})))*(1.-smoothstep(.12,.15,abs(worldPt.z-4.128)));
 irradiance*=1.-shade*.42;iblIrradiance*=1.-shade*.42;
 irradiance*=1.-.575*cavity;iblIrradiance*=1.-.575*cavity;radiance*=1.-.54*cavity;
`,
 clip(step){
 const div=(x-lo[0])/step[0],wet=(z-lo[2])/step[2]
 return ` // Don't let hardware trilinear filtering straddle the opposite side of a partition.
 if(worldPt.x<${walls[0]})grid.x=min(grid.x,${Math.floor(div)}.);
 else {
 grid.x=max(grid.x,${Math.ceil(div)}.);
 grid.z=worldPt.z<${walls[1]}?min(grid.z,${Math.floor(wet)}.):max(grid.z,${Math.ceil(wet)}.);
 }
`},
 fill:key=>` // The interior shower faces the washroom clerestory. Both interfaces now
 // attenuate the bake. Preserve a reduced local specular-environment fill.
 float shower=${key==='bath'?'smoothstep(3.16,3.54,worldPt.x)*(1.-smoothstep(-1.1,-.74,worldPt.z))':'0.'};
 li+=.18*shower*iblIrradiance/PI;
`
 }
}
