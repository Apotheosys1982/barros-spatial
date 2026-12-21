import * as T from 'three'
import oak from '../maps/oak.png'
import mineral from '../maps/mineral.png'
import woven from '../maps/woven.png'
import garden from '../maps/garden.png'
import recipes from '../maps/recipes.json'
export {recipes}
export const inkTiles={}
const variants=new Map(),sat=x=>Math.max(0,Math.min(1,x))
function generate(kind,img,quadrant){
 const [span,rough,met,strength]=recipes[kind],c=document.createElement('canvas'),n=c.width=c.height=(img.width>>1)-12,ctx=c.getContext('2d')
 ctx.drawImage(img,(quadrant%2)*(img.width>>1)+6,(quadrant>>1)*(img.height>>1)+6,n,n,0,0,n,n)
 const pixels=ctx.getImageData(0,0,n,n).data,orm=new Uint8ClampedArray(n*n*4),norm=new Uint8ClampedArray(n*n*4)
 let seed=335
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5),sin=Math.sin
 for(let y=0,i=0;y<n;y++){
 const brush=rnd()
 for(let x=0;x<n;x++,i+=4){
 const r=pixels[i],g=pixels[i+1],b=pixels[i+2],grain=rnd(),q=i>8&&x>1?(r-pixels[i-8])/255:0
 const oxide=sat((g-r+6)/48),gold=sat((r-b-12)/52)
 let h=0,m=met,t=rough
 switch(kind){
 case 'bronze':h=.4*brush+.1*grain+.06*sin(y*2+x*.016);t+=.19*brush;break
 case 'tile':h=.17*sin(x*.057+sin(y*.026))*sin(y*.031)+.08*grain;t+=.064*sin(x*.029+sin(.07*y));break
 case 'boucle':case 'linen':case 'cane':{
 const f=kind==='cane'?.31:kind==='linen'?1.31:.83
 h=.23*sin(x*f+.3*sin(y*.25))*sin(y*f)+.19*grain-.37*Math.abs(q);break}
 case 'cedar':case 'oak':case 'walnut':h=.19*brush+.09*sin(y*.75+1.8*sin(.016*x+.017*y))+.12*grain;t+=.11*brush;break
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
export async function prepareInk(){
 if(inkTiles.meadow)return
 const ids=Object.keys(recipes)
 for(const src of [oak,mineral,woven,garden]){
 const img=new Image();img.src=src;await img.decode()
 for(let j=0;j<4;j++)generate(ids.shift(),img,j)
 }}
export function finishInk(kind,hex=0xffffff,u=1,v=1){
 if(!inkTiles[kind])throw Error('Unknown or unloaded ink '+kind)
 const id=[kind,u,v].join('/')
 if(!variants.has(id))variants.set(id,inkTiles[kind].map(t=>{if(u===1&&v===1)return t;let a=t.clone();a.repeat.set(u,v);a.needsUpdate=true;return a}))
 const [map,normalMap,pack]=variants.get(id)
 const cfg={name:'SurfaceInk '+kind,color:hex,map,normalMap,roughnessMap:pack,aoMap:pack,metalnessMap:pack,roughness:1,metalness:1}
 const m=['bronze','panel'].includes(kind)?new T.MeshPhysicalMaterial({...cfg,anisotropy:.41}):new T.MeshStandardMaterial(cfg)
 m.userData.ink=kind;m.userData.span=recipes[kind][0];return m
}
const stock=new Map()
export function mat(k,tint=0xffffff){
 const key=k+'/'+tint
 if(stock.has(key))return stock.get(key)
 const m=k==='glass'?new T.MeshPhysicalMaterial({ior:1.51,color:0xd0e7e8,transparent:true,opacity:.14,roughness:.075,depthWrite:false,side:T.DoubleSide}):k==='ceramic'?new T.MeshStandardMaterial({color:tint,roughness:.23}):finishInk(k,tint)
 m.name=k;m.userData.span??=1
 stock.set(key,m);return m
}
