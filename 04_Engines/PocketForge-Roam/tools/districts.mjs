// District composition is authored here and materialized into ordinary tiles and objects.
import {put} from './world.mjs'
export function districts({b,c,d,e,f,g,h}){
 const tile=(m,x,z,k,y)=>Object.assign(m.tiles[(z+(m.h>>1))*m.w+x+(m.w>>1)],{kind:k},y==null?{}:{y})
 function bank(m,x,z,asset='hedge',scale=.77){
  put(m,asset,x,z,{scale,radius:0})
 }
 for(let m of [b,d,e,f,g]){
  m.objects=m.objects.filter(o=>o.label||!['bench','lamp'].includes(o.asset))
  for(let i=0;i<m.objects.length;i++)if(m.objects[i].id.startsWith(m.id+'-'))m.objects[i].id=m.id+'-frame-'+i
 }
 for(let x of [-6,-4,4,6]){
  bank(b,x,1.5,'tree',1.24);bank(b,x,4,'rock',1.53)
 }
 for(let z=-1;z<=2;z++)for(let x of [-4,4])bank(b,x,z,'lamp',.83)
 for(let x of [-1,1]){
  for(let i=2;i<=6;i++)tile(b,x*2,i,'wood')
  bank(b,x*4.45,4,'blossom',.67)
  bank(b,x*2.4,3.25,'lamp',1.03)
 }
 for(let i=0;i<5;i++){
  bank(d,-5.86-i*.04,-3+i*.81,'rock',1.5);bank(d,4+i*.73,3.3,'chest',.78+i%2*.33)
  for(let j=-1;j<=1;j++)tile(d,i+2,j-1,'wood')
 }
 for(let i of [-1,1]){
  bank(d,i*1.88,2.75,'lamp',1.03);bank(d,i*3.5,4.3,'sign',.73)
  for(let j=0;j<4;j++){
   tile(d,i*(j+3),4,'brick')
   bank(e,i*(j*.88+2.37),2.28,'hedge',.89)
   bank(e,i*(j*.88+2.37),2.68,'flower',1.35)
   bank(e,i*(j*.88+2.37),4.61,'pot',.91)
   tile(e,i*(j+2),4,'brick')
   tile(e,i*(j+2),3,'brick')
  }
  bank(e,i*3.49,-3,'blossom',.58)
  bank(e,i*1.67,2.4,'lamp',.85)
  bank(e,i*3.53,5.65,'bench',1.15)
  bank(f,i*2,3,'point',.87)
  bank(f,i*4.58,3.58,'blossom',1.2)
  for(let j=0;j<6;j++){
   let x=i*(2+j)
   for(let z=0;z<=3;z++)tile(f,x,z,'water',-.19)
   bank(f,x,0,'lily',.72)
   bank(f,x,-4.3-Math.cos(x),'point',.9)
   bank(f,x,-5.5,'hedge',1.62)
   bank(f,x,-5,'flower',1.52)
  }
  for(let j=0;j<=4;j++){
   const z=4-j*1.32,x=i*(2.24+j*.43)
   bank(g,x,z,'lamp',.77+j*.075)
   bank(g,x+.63*i,z,'rock',1.5);bank(g,x+1.48*i,z,'hedge',1.44)
  }
 }
 for(let j=-4;j<=4;j++)for(let x=-1;x<=1;x++){
  tile(e,x,j,j<1?'stone':'brick',0)
  if(j>0)tile(f,x,j,'bridge',0)
 }
 for(let z=1;z<=5;z++)for(let x of [-1,0,1])if(z>3)tile(g,x,z,'brick')
 for(let x of [-4,-3,3,4]){
  bank(h,x,2,'pot',1.24);bank(h,x,-.7,'flower',1.74)
  bank(c,x,2,'chest',.79)
 }
}
