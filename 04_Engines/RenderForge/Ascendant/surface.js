import * as T from 'three'
import metal from './surface/maps/metal.png'
import mineral from './surface/maps/mineral.png'
import cabin from './surface/maps/cabin.png'
import ornament from './surface/maps/ornament.png'
// Physical width in metres per UV tile, roughness, conductor fraction, relief response.
export const recipes={bronze:[.6,.31,1,.16],copper:[.8,.48,.97,.32],metal:[.65,.49,0,.13],panel:[1,.335,.89,.1],stone:[2,.51,0,.28],rock:[6,.78,0,1.4],snow:[4,.84,0,.52],concrete:[1.8,.73,0,.36],hardwood:[1.7,.39,0,.19],walnut:[1.5,.42,0,.18],textile:[.29,.88,0,.58],leather:[.36,.53,0,.4],inlay:[.85,.36,0,.24],ornament:[.92,.37,0,.23],chart:[1.8,.52,0,.12],grille:[.6,.49,.58,.34]}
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
 case 'bronze':case 'panel':h=.39*brush+.12*grain+.08*sin(y*2.6+x*.018);t+=.17*brush;break
 case 'copper':h=.27*oxide+grain*.12;t+=.25*oxide;m*=1-.95*oxide;break
 case 'textile':h=.26*sin(x*1.42)*sin(y*1.52)+.16*sin(y*.62+Math.abs(x%75-37)*.75)+.12*grain;break
 case 'leather':h=-.28*sat((95-r)/55)+grain*.19;t+=Math.abs(q)*.35;break
 case 'hardwood':case 'walnut':h=brush*.08+.085*sin(y*.97+2*sin(x*.024+y*.02))+grain*.09;t+=.1*brush;break
 case 'rock':case 'stone':case 'concrete':{
 const vein=sin(y*.13+x*.045+2.1*sin(.029*x-.042*y))
 h=grain*.115-.35*sat(Math.abs(q)*2.5)+vein*.12+.085*sin(x*.68+y*.79+vein*3);t+=.09*vein;break}
 case 'snow':h=.1*sin(y*.16+x*.055+sin(.084*x+.09*y))+.22*grain;break
 case 'metal':h=.35*grain;break
 default:h=gold*.26+.052*grain;m+=gold*(1-m);t-=gold*.12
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
 if(inkTiles.grille)return
 const ids=Object.keys(recipes)
 for(const src of [metal,mineral,cabin,ornament]){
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
 m.userData.ink=kind;return m
}
