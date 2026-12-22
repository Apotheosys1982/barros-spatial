import {open} from './open.mjs'
import fs from 'node:fs'
const write=(name,url)=>fs.writeFileSync('proof/'+name,Buffer.from(url.split(',')[1],'base64'))
await open(async p=>{
 const refs=[]
 for(const dir of ['pre-C01','C01'])for(const m of [1,0,2])for(const a of [0,90,180,-90,37,143]){
   const data=fs.readFileSync('proof/'+dir+'/'+m+'-'+a+'.png').toString('base64')
   refs.push('data:image/png;base64,'+data)
 }
 const plates=await p.evaluate(async arr=>{
   const {ink,poses,evaluate,canvas}=foundation
   const images=await Promise.all(arr.map(async src=>{const i=new Image();i.src=src;await i.decode();return i}))
   function plate(cols,rows,w,h,title){
    const c=canvas(cols*w,rows*(h+45)+70),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
    g.fillStyle='#222';g.font='600 25px Arial';g.fillText(title,25,44)
    return {put(i,img,label){const x=i%cols*w,y=Math.floor(i/cols)*(h+45)+70
     g.drawImage(img,x,y,w,h);g.fillStyle='#242424';g.font='500 17px Arial';g.textAlign='center';g.fillText(label,x+w/2,y+h+23)
    },url:()=>c.toDataURL('image/png')}
   }
   const out={}
   for(let j=0;j<3;j++){
    const sheet=plate(4,3,392,336,'MotionForge   /   '+['Structural','Silhouette','Skeletal'][j]+'     •     Original   /   C01')
    for(let a=0;a<6;a++)for(let k=0;k<2;k++)sheet.put(2*a+k,images[k*18+j*6+a],['Front','Left','Rear','Right','Front ¾','Rear ¾'][a]+'   /   '+['Original','C01'][k])
    out['comparison'+j+'.png']=sheet.url()
   }
   const layout=[[0,0],[0,180],[0,-90],[0,36],[8,0],[9,-88],[46,-90],[10,-53],[38,-90],[40,-90],[44,-90],[27,-30]]
   const ref=plate(4,3,400,404,'MotionForge   /   Human foundation     •     C02 movement study')
   layout.forEach(([n,a],i)=>{
    const s=evaluate(poses[n]),c=canvas(400,404)
    const view=ink.fit(s,a,n===27?12:0,400/404)
    if(i<4)view.span=1.95
    ink.draw(c.getContext('2d'),s,1,view,400,404)
    ref.put(i,c,['Front','Rear','Left profile','Front ¾'][i]||poses[n].name)
   })
   out['Reference.png']=ref.url()
   return out
 },refs)
 for(const [k,v] of Object.entries(plates))write(k,v)
 for(const [name,kind,i,mode,yaw] of [['Turnaround','views',0,1,0],['Silhouettes','views',0,0,0],['Skeleton','views',0,2,0],['Passes','passes',0,1,25],['Yoga','family',34,1,-66],['Athletic','family',8,1,-51],['Snowboard','family',18,1,-34],['General','family',0,1,49]]){
 const data=await p.evaluate(([kind,i,m,y])=>{let a=foundation,q=a.poses[i];return a.sheet(kind,a.evaluate(q),q,m,y).toDataURL()},[kind,i,mode,yaw])
 write(name+'.png',data)
 }
})
