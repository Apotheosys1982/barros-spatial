import fs from 'node:fs'
import {createHash} from 'node:crypto'
export const ABI='rf-core.2.0.0-rc1'
export const sha=x=>createHash('sha256').update(x).digest('hex'), digest=p=>sha(fs.readFileSync(p))
export const json=p=>JSON.parse(fs.readFileSync(p))
export function projection(p){
 // Extend west lounge in the interval between corner and reveal. Keep pivot, fixtures and east side fixed.
 const d=p.length-9,t=p.terrace-1.93,clip=x=>Math.min(1,Math.max(0,x))
 const x=a=>a-d*clip((-a-1.18)/1.95),z=b=>b+t*clip((b-3.97)/.74)
 return {x,z,pt:([a,y,b,...rest])=>[x(a),y,z(b),...rest],d,t}
}
export function compile(input){
 const s=structuredClone(input),p=s.params
 if(s.version!=='1.0'||s.kit!=='courtyard-1'||s.units!=='m'||s.axes!=='Y up, south +Z'||s.space!=='linear sRGB'||!/^[-\w]+$/.test(s.id))throw Error('Unsupported schema, kit or identity')
 const range=(n,min,max)=>{if(!Number.isFinite(n)||n<min||n>max)throw Error('Out of supported envelope '+n)}
 const layout=json('scenes/schema.json')
 for(let name of layout.required)if(!Object.hasOwn(s,name))throw Error('Missing '+name)
 for(let name of Object.keys(s))if(name!=='resources'&&!layout.required.includes(name))throw Error('Unsupported property '+name)
 if(s.resources){
  const r=s.resources
  if(r.version!==1||!['mesh','gaussian','hybrid'].includes(r.grove)||Object.keys(r).sort().join()!=='budgetMS,grove,idleSeconds,lookAhead,priority,version')throw Error('Unsupported residency policy')
  range(r.budgetMS,8,100);range(r.lookAhead,0,4);range(r.idleSeconds,3,300)
  for(const k of ['rooms','house','garden'])range(r.priority[k],0.1,2)
 }
 const tuple=(a,n)=>{if(!Array.isArray(a)||a.length!==n||!a.every(Number.isFinite))throw Error('Invalid tuple')}
 if(Object.keys(s.materials).join()!==layout.textureOrder.join()||s.inputs.join()!=='oak,mineral,woven,garden'||s.compatibility.join()!=='WebGL2,Mitsuba3'||s.authority!=='@@SurfaceInk;Activate')throw Error('Unsupported resources or backend')
 for(let m of Object.values(s.materials)){tuple(m,4);range(m[0],.01,20);range(m[1],0,1);range(m[2],0,1);range(m[3],0,5)}
 tuple(s.sun,5);range(s.sun[4],0,50)
 for(let a of s.practicals){tuple(a,5);range(a[3],0,200);range(a[4],.01,40)}
 for(let state of ['sky','horizon'])tuple(s.lighting[state],3)
 for(let key of ['garden','living','bath','bedroom'])tuple(s.probes[key],3)
 if(s.mirror.material!=='Vanity mirror'||![384,512,768,1024].includes(s.mirror.resolution)||s.interaction.hinge!=='Opening'||s.interaction.leaf!==1.16)throw Error('Unsupported optics or leaf')
 range(s.interaction.swing,87,95)
 if(Object.keys(s.transport).sort().join()!=='bounces,openSamples,spp')throw Error('Incomplete lighting budget')
 range(s.transport.bounces,1,8)
 if(s.route[0][0]!==0||s.route.at(-1)[0]!==39)throw Error('Route endpoints')
 s.route.forEach((a,i)=>{tuple(a,6);if(i&&a[0]<=s.route[i-1][0])throw Error('Route order')})
 const cams=new Set()
 for(let [id,a,b] of s.cameras){tuple(a,3);tuple(b,3);if(cams.has(id)||a.every((v,i)=>b[i]===v))throw Error('Invalid camera');cams.add(id)}
 if(['street','bedroom','bath','porch','kitchen','living'].some(id=>!cams.has(id)))throw Error('Missing room pose')
 for(const zone of ['house','rooms','garden'])if(s.sources[zone]!==zone+'.json')throw Error('Incorrect zone authority')
 range(p.length,8.85,9.6);range(p.terrace,1.83,2.19);range(p.windowWidth,1.6,2.55);range(p.sofaOffset,-.2,.15);range(s.interaction.radius,.12,.19)
 if(!['iron','bronze'].includes(p.frame)||Object.keys(p).sort().join()!='frame,length,sofaOffset,terrace,windowWidth')throw Error('Unsupported kit variation')
 for(let n of Object.values(s.transport)){range(n,1,2048);if(!Number.isInteger(n))throw Error('Integer samples required')}
 const {x,z,pt,d,t}=projection(p)
 for(let [key,f] of Object.entries(s.assemblies)){
 if(key!==f.id||!s.sources[f.zone]||!f.measure||!f.test||!f.construction||!f.representation.includes('mesh')||(!s.materials[f.material]&&f.material!=='glass'))throw Error('Incomplete contract '+key)
 const doc=json(s.sources[f.zone]),r=doc.gates[1]
 if(r.status!=='pass')throw Error('Missing authority')
 f.art=r.construction;f.artHash=digest(f.art);f.dimensions=r.specification;f.source='src/'+f.zone+'.js'
 f.modelHash=digest(f.source)
 let id=key,seen=new Set()
 while(id!=='site'){if(seen.has(id)||!s.assemblies[id])throw Error('Broken relationship '+key);seen.add(id);id=s.assemblies[id].parent}
 }
 if(Object.keys(s.assemblies).length!==15)throw Error('Missing assembly')
 s.assemblies.shell.measure=p.length+' × 5.6 × 2.78 m'
 s.assemblies.fins.measure=p.windowWidth+' m bedroom opening';s.assemblies.deck.measure=p.terrace+' m depth'
 s.area=p.length*5.6;s.assemblies.floor.measure=s.area+' m² gross slab'
 s.cameras=s.cameras.map(([k,a,b,f])=>{range(f,20,115);if(![...a,...b].every(Number.isFinite))throw Error('Camera');return [k,pt(a),pt(b),f]})
 s.route=s.route.map(([time,a,b,...r])=>[time,x(a),z(b),...r])
 s.practicals=s.practicals.map(pt)
 for(let k in s.probes)s.probes[k]=pt(s.probes[k])
 s.bounds={left:-4.5-d,right:4.5,deckEnd:4.73+t,treadEnd:5.39+t,deckLeft:-4.84-d,deckRight:4.84}
 s.grid={lo:[-4.28-d,.11,-2.59],hi:[4.28,2.63,2.59],counts:[36,10,22],walls:[1.05,-.61]}
 if(s.resources){
  s.resources.cells={bath:['bedroom'],bedroom:['bath','living','garden'],living:['bedroom','garden'],garden:['living','bedroom']}
  // Solid subsets of the actual walls, conservatively inset from reveals.
  s.resources.occluders=[[0,1.05,-2.62,1.15],[2,-.61,2.26,4.3],[0,4.42,-2.60,2.60],[2,-2.72,x(-4.46),2.66]]
  s.resources.regions=[{id:'perimeter.canopy',parent:'planting',modes:['mesh','gaussian','hybrid','off'],source:digest('gaussian/crown.json'),casting:false,collision:'beyond walk bounds',reference:'mesh',importance:s.resources.priority.garden}]
  for(const a of Object.values(s.assemblies)){
   a.resource={package:a.zone,priority:s.resources.priority[a.zone],reference:'mesh',collision:'compiled',depends:[a.parent,a.material,a.modelHash,a.artHash]}
  }
 }
 s.channels=['sRGB base','linear tangent normal','linear ORM + relief'];s.compiler=ABI
 return s
}
