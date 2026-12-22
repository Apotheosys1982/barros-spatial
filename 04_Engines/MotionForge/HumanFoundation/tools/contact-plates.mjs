import {open} from './open.mjs'
import fs from 'node:fs'
const save=(name,data)=>fs.writeFileSync('proof/'+name+'.png',Buffer.from(data.split(',')[1],'base64'))
await open(async p=>{
 const src=['pre-C02','Fingers'].flatMap(dir=>[0,1].map(n=>'data:image/png;base64,'+fs.readFileSync('proof/'+dir+(n?'/Wheel1.png':'/Profile.png')).toString('base64')))
 save('Wheel',await p.evaluate(async urls=>{
 const {canvas}=foundation,c=canvas(840,874),g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='#191b1f';g.font='600 23px Arial'
 g.fillText('WHEEL    /    Before',28,42);g.fillText('C03    /    Articulated hand',449,42)
 for(const [i,src] of urls.entries()){
  const im=new Image();im.src=src;await im.decode()
  g.drawImage(im,i<2?0:420,60+i%2*370)
 }
 g.fillStyle='#f6f6f6';g.fillRect(419,10,2,854);g.fillRect(16,430,808,2)
 g.fillStyle='#34373a';g.font='500 20px Arial'
 g.fillText('105.1°  ·  Palm facing up',28,841);g.fillText('81.6°  ·  Palm facing down',449,841)
 return c.toDataURL()
 },src))
 for(const [index,group] of [[1,[44,40,41,47,48]],[2,[26,27,28,29,46]]]){
 save('Contacts'+index,await p.evaluate(ids=>{
  const {poses,ink,canvas,evaluate}=foundation,c=canvas(1750,1690),g=c.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#15171b';g.font='600 21px Arial'
  ;['Silhouette','Structure','Skeleton','Wrist   /   Profile','Wrist   /   Oblique'].forEach((n,i)=>g.fillText(n,20+i*350,36))
  ids.forEach((i,j)=>{
   const s=evaluate(poses[i]),r=poses[i].hands[1]&&!poses[i].hands[0],id=r?'Right':'Left'
   const w=s.nodes[id+'Wrist'].p,h=s.nodes[id+'Hand'].p,ctr=w.clone().lerp(h,s.board?2:1.1);ctr.y+=s.board||i===46?0:.044
   const angle=s.board?(r?-29:29):i===46?32:90
   for(let k=0;k<5;k++){
    const pane=canvas(350,284),view=k<3?ink.fit(s,angle,0,350/284):{span:.37,yaw:(k===3?90:53)*(r?-1:1),ctr,tilt:k===3?0:7}
    ink.draw(pane.getContext('2d'),s,k<3?k:1,view,350,284)
    g.drawImage(pane,k*350,54+326*j)
   }
   g.fillText(poses[i].name,20,360+326*j)
  })
  return c.toDataURL()
 },group))
 }
})
