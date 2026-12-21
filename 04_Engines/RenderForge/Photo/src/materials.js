import {raster,tiers,masters,pores,pile,basket,yarnFilter,fibres} from '../materials/look.js'
export {tiers}
import * as T from 'three'
import oak from '../maps/oak.png'
import mineral from '../maps/mineral.png'
import woven from '../maps/woven.png'
import garden from '../maps/garden.png'
import recipes from '../maps/recipes.json'
export {recipes}
export const inkTiles={}
const variants=new Map(),sat=x=>Math.max(0,Math.min(1,x))
function generate(kind,img,quadrant,quality){
 const [span,rough,met,strength]=recipes[kind]
 const {c,n,pixels}=raster(kind,img,quadrant,quality)
 const orm=new Uint8ClampedArray(n*n*4),norm=new Uint8ClampedArray(n*n*4)
 let seed=335
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5),sin=Math.sin
 const loops=kind==='boucle'?pile(n,span,rnd):kind==='linen'||kind==='cane'?basket(n,kind,rnd):null
 const yarn=loops?yarnFilter(loops,n):null
 for(let y=0,i=0;y<n;y++){
 const brush=rnd()
 for(let x=0;x<n;x++,i+=4){
 const r=pixels[i],g=pixels[i+1],b=pixels[i+2],grain=rnd(),q=i>8&&x>1?(r-pixels[i-8])/255:0

 let h=0,m=met,t=rough
 switch(kind){
 case 'plaster':{
 // Aggregate relief with shallow plaster voids below the float marks.
 const inclusion=grain<-.455?-.29:0
 h=grain*.42+inclusion+.065*sin(.16*x+.25*sin(.44*y))*sin(.23*y)
 t+=.12*grain-.25*inclusion
 break}
 case 'bronze':h=.4*brush+.1*grain+.06*sin(y*2+x*.016);t+=.19*brush;break
 case 'tile':h=.17*sin(x*.057+sin(y*.026))*sin(y*.031)+.08*grain;t+=.064*sin(x*.029+sin(.07*y));break
 case 'boucle':{
 const crest=yarn[y*n+x],recess=sat(Math.abs(q)*3.2)
 h=crest-.13+.094*grain-.065*recess
 t+=.035*recess-.115*crest+.18*Math.abs(crest-loops[y*n+x])
 break}
 case 'oak':{
 const pore=pores(pixels,i,n,x,y),ray=sin(.57*y+2.2*sin(.019*y+.006*x)+sin(x*.027))
 h=.084*brush+.038*ray+.081*grain-.32*pore
 t+=.114*pore+.035*ray+.049*brush;break}
 case 'linen':case 'cane':{
 const crest=yarn[y*n+x]-.61
 h=.47*crest+.098*grain
 t+=.19*Math.abs(loops[y*n+x]-yarn[y*n+x])-.103*crest
 break}
 case 'cedar':case 'walnut':h=.19*brush+.09*sin(y*.75+1.8*sin(.016*x+.017*y))+.12*grain;t+=.11*brush;break
 case 'bark':h=.16*sin(x*.32+2.5*sin(y*.034+x*.018))-.51*Math.abs(q)+.13*grain;break
 case 'rock':case 'travertine':case 'gravel':{
 const seam=sat(2.4*Math.abs(q))
 const vein=sin(x*.056+y*.16+3*sin(x*.022+y*.014))
 h=.089*grain-.5*seam+.09*vein+.041*sin(x*.71+vein*4)
 t+=.09*seam+.04*vein;break}
 default:h=grain*.32+.054*sin(x*.55)*sin(y*.41);t+=grain*.09
 }
 orm[i+1]=255*(t+grain*.075);orm[i+2]=255*m;orm[i+3]=255*(.46+h)
 }}
 const H=i=>orm[i+3]/255
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
 const a=H(x?i-4:i),b=H(x<n-1?i+4:i),d=H(y?i-4*n:i),e=H(y<n-1?i+4*n:i)
 const X=(a-b)*strength,Y=(e-d)*strength,k=127/Math.hypot(X,Y,1)
 norm.set([128+k*X,128+k*Y,128+k,255],i);orm[i]=255-100*sat((a+b+d+e)*.25-H(i))
 }
 function tex(data,tag){
 const t=data?new T.DataTexture(new Uint8Array(data.buffer),n,n):new T.CanvasTexture(c)
 if(!data)t.colorSpace=T.SRGBColorSpace
 t.name='SurfaceInk/'+kind+'/'+tag;t.generateMipmaps=true;t.flipY=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8
 t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.needsUpdate=true;return t
 }
 inkTiles[kind]=[tex(null,'color'),tex(norm,'normal'),tex(orm,'ORMH')]
}
let ready
export function prepareInk(quality='native'){
 if(!['native','balanced','atlas'].includes(quality))throw Error('Unsupported look tier '+quality)
 if(ready&&ready.quality!==quality)throw Error('Choose one look tier per scene build')
 if(!ready){
  ready=load(quality)
  ready.quality=quality
 }
 return ready
}
async function load(quality){
 const ids=Object.keys(recipes)
 for(const src of [oak,mineral,woven,garden]){
 const img=new Image();img.src=src;await img.decode()
 for(let j=0;j<4;j++){
   const kind=ids.shift()
   if(quality==='atlas'||!masters[kind])generate(kind,img,j,quality)
 }}
 if(quality!=='atlas')for(const [kind,src] of Object.entries(masters)){
 const img=new Image();img.src=src;await img.decode();generate(kind,img,null,quality)
 }
}
export function finishInk(kind,hex=0xffffff,u=1,v=1){
 if(!inkTiles[kind])throw Error('Unknown or unloaded ink '+kind)
 const id=[kind,u,v].join('/')
 if(!variants.has(id))variants.set(id,inkTiles[kind].map(t=>{if(u===1&&v===1)return t;let a=t.clone();a.repeat.set(u,v);a.needsUpdate=true;return a}))
 const [map,normalMap,pack]=variants.get(id)
 const cfg={name:'SurfaceInk '+kind,color:hex,map,normalMap,roughnessMap:pack,aoMap:pack,metalnessMap:pack,roughness:1,metalness:1}
 // Mixed-axis per-vertex UVs can clip highlights on rounded edges. Retain directional finish maps and use the isotropic BRDF until charts are qualified. See materials/ablate.mjs.
 const m=fibres[kind]?new T.MeshPhysicalMaterial({...cfg,...fibres[kind]}):['bronze','panel'].includes(kind)?new T.MeshPhysicalMaterial({...cfg,anisotropy:0}):new T.MeshStandardMaterial(cfg)
 m.userData.tier=tiers[kind].tier;m.userData.ink=kind;m.userData.span=recipes[kind][0];return m
}
const stock=new Map()
export function mat(k,tint=0xffffff){
 const key=k+'/'+tint
 if(stock.has(key))return stock.get(key)
 const m=k==='glass'?new T.MeshPhysicalMaterial({ior:1.51,color:0xd0e7e8,transparent:true,opacity:.14,roughness:.075,depthWrite:false,side:T.DoubleSide}):k==='ceramic'?new T.MeshStandardMaterial({color:tint,roughness:.23}):finishInk(k,tint)
 m.name=k;m.userData.span??=1
 stock.set(key,m);return m
}
