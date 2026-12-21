import {object,compile} from '../src/world.js'
import fs from 'node:fs'
const raw=JSON.parse(fs.readFileSync('data/sky-letter.json')),square=raw.maps[0]
const add=(m,asset,x,z,id,opt={})=>m.objects.push(object(asset,x,z,id,opt))
function district(id,name,light,room=false){
 const w=room?13:21,h=room?11:17,tiles=[]
 for(let z=-(h>>1);z<=h>>1;z++)for(let x=-(w>>1);x<=w>>1;x++){
  let r=Math.hypot(x,z)
  let kind=room?'wood':id==='yard'?r<4?'path':r<5?'brick':Math.abs(x)<=1?'path':'grass':Math.abs(z-2)<2&&Math.abs(x)<6?'wood':Math.abs(x)<2?'path':z<-4?'water':'grass'
  tiles.push({kind,y:kind==='water'?-.19:0})
 }
 let m={id,name,w,h,tiles,objects:[],spawn:[0,room?2.4:4],light,room}
 raw.maps.push(m);return m
}
for(const [id,name,x,merchant] of [['berry','Bramble Pantry',-8,'Moss'],['quill','Quill & Co.',8,'Finch']]){
 const west=x<0
 add(square,'house',x,-2.21,'shop-'+id,{scale:.88})
 add(square,'gate',x,-.48,id,{label:name,to:id})
 const m=district(id,name,west?'golden':'dusk',true)
 add(m,'rug',0,.44,'runner')
 for(let i of [-1,1]){
  add(m,'table',i*.88,-1.13,'counter'+i)
  add(m,'bookcase',i*3.85,-4,'shelf'+i)
  add(m,'lamp',i*2.16,-1.2,'lamp'+i)
  for(let j=0;j<3;j++)add(m,west?'pot':'chest',i*4.4,1.6*j-1.8,'wares'+i+'-'+j,{scale:.9})
  add(m,'bench',i*2.99,2,'seat'+i)
  add(m,'point',i*1.8,-2.5,'glow'+i,{light:1.8})
 }
 add(m,west?'hare':'otter',0,-2.27,'merchant')
 add(m,'gate',0,-.42,'trade',{label:'Trade with '+merchant,shop:id})
 add(m,'gate',0,4,'out',{label:'Starling Square',to:'village',arrive:[x,0]})
}
for(const [id,name,x] of [['yard','Clover Yard',-3],['range','Firefly Range',3]]){
 const yard=id==='yard'
 add(square,'gate',x,7,id,{to:id,label:name})
 add(square,'sign',x+(yard?-.87:.87),7,id+'board')
 const m=district(id,name,yard?'midday':'dusk')
 for(let i of [-1,1]){
  for(let j=0;j<5;j++)add(m,(j+(yard?1:0))%2?'tree':'blossom',i*(7.5+.6*Math.cos(j)),j*3-6,'ring'+i+'-'+j)
  add(m,'bench',i*5.6,3.6,'seat'+i)
  for(let z of [-3,3])add(m,'lamp',i*4.3,z,'light'+i+z)
  add(m,'pot',i*2,5.5,'pot'+i)
 }
 if(yard){
  for(const x of [-2.6,0,2.6])add(m,'hedge',x,1,'bush'+(x<0?'L':x>0?'R':'C'),{loot:true})
  add(m,'dial',0,-2.6,'drum',{label:'Start shield practice',trial:true})
 }else{
  for(let i=0;i<4;i++){
   const x=(i-1.5)*2.9,z=i%2?-2:-3.7
   add(m,'star',x,z,'spark'+i,{practice:true})
   add(m,'point',x,z,'glint'+i,{light:.6})
  }
 }
 add(m,'gate',0,6,'out',{label:'Starling Square',to:'village',arrive:[x,6.4]})
 add(m,'gate',5,0,'nextField',{label:yard?'Firefly Range':'Clover Yard',to:yard?'range':'yard'})
}
for(const m of raw.maps.filter(m=>!m.room&&m.id!=='range'&&m.id!=='yard')){
 let i=0
 for(let o of m.objects)if(o.asset==='hedge')o.loot=true
 if(m.id==='village'||m.id==='mill'||m.id==='oak'){
  for(const [x,z] of [[-2.1,4.57],[2.52,4.93],[-4.5,6.1],[5.32,6.2]]){
   add(m,'hedge',x,z,'parcel'+i++,{loot:true,scale:.86})
  }
 }
}
compile(raw)
fs.writeFileSync('data/world.json',JSON.stringify(raw))
