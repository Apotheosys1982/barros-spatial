import * as T from 'three'
import {entry,exit,railX,railHeight} from './grind.js'

// Continuous box rails in mountain coordinates. Only the group origin moves.
export function glacierRails(world,at){
 const pair=new T.Group()
 world.add(pair)
 function build(side){
  const point=s=>at(s,railX(s,side))
  const gold=side<0
  const paint=new T.Color(gold?0xffb31c:0x008bd4)
  const steel=new T.Color(0x233a50),lip=new T.Color(gold?0xffe49e:0x83e7ff)
  const profile=[[-.19,-.52,steel],[-.19,-.07,paint],[-.16,-.015,lip],[-.13,0,paint],[.13,0,paint],[.16,-.015,lip],[.19,-.07,paint],[.19,-.52,steel]]
  const pos=[],colors=[],indices=[],n=profile.length
  for(let s=entry;s<=exit;s++){
   const p=point(s),top=p.y+railHeight(s)
   const row=pos.length/3
   for(const [x,y,color] of profile){
    pos.push(p.x+x,top+y,-s)
    colors.push(...color.toArray())
   }
   if(s===entry)continue
   for(let i=row;i<row+n-1;i++)indices.push(i-n,i+1-n,i,i,i+1-n,i+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  pair.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.39,side:T.DoubleSide})))
 }
 return (q,origin,active)=>{
  pair.visible=active&&q.revision>=11&&q.s>entry-225&&q.s<exit+74
  if(!pair.visible)return
  if(!pair.children.length){build(-1);build(1)}
  pair.position.copy(origin).negate()
 }
}
