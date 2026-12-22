import {open} from './open.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
const dir='proof/axilla/'
await open(async p=>{
 const child=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-i','pipe:0','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',dir+'Skeletal.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(child,'close')
 const sections=[
  ['Raise',144,0,.016,2.48],['Girdle',108,0,0,.97],
  ['A',156,45,0,2.10],['B',156,34,0,2.68],['C',192,66,-.04,2.32],
  ['D',192,22,0,2.42],['E',192,60,.33,2.58],['Wheel',84,67,-.02,1.82],
  ['G',54,60,.24,2.06],['H',54,49,.09,2.08]
 ]
 const records=[]
 for(const [key,frames,yaw,center,span] of sections){
  let minInset=Infinity
  for(let j=0;j<frames;j++){
   const {data,inset}=await p.evaluate(([key,t,yaw,center,span])=>{
    const {canvas,sample,evaluate,ink,studies,studyNames,poses,path}=foundation
    const c=canvas(900,1080),g=c.getContext('2d'),close=key==='Girdle',raise=key==='Raise'||close
    let f,label,angle=yaw+12*Math.sin(Math.PI*t),cy=span*.466
    if(raise){
     const u=.5-.5*Math.cos(Math.PI*2*t),degrees=12+158*u
     const pose={...poses[0],arms:Array(2).fill([0,degrees,4]),clav:u}
     f=evaluate(pose)
     if(close){angle=153+54*t;cy=1.42}else angle=23*Math.sin(2*Math.PI*t)
     label=close?'Shoulder girdle    /    Posterior':'Arm elevation    /    Anterior'
    }else if(key==='Wheel'){
     f=sample(path('Yoga',poses[44]),t);angle=55+t*52;cy=.57;label='Wheel    /    Profile'
    }else{
     f=sample(studies[key],t);label=studyNames[key]+'    /    '+(f.t<.5?f.a.name:f.b.name)
     if(key==='H')cy=.50
    }
    const ctr=f.nodes.Pelvis.p.clone().set(0,cy,center)
    const map=ink.draw(g,f,2,{ctr,yaw:angle,span,tilt:close?5:1},900,978)
    g.fillStyle='#f5f6f7';g.fillRect(0,978,900,102)
    g.fillStyle='#62666d';g.font='600 17px Arial';g.fillText('MOTIONFORGE    /    SKELETAL',30,1013)
    g.fillStyle='#17191d';g.font='600 28px Arial';g.fillText(label,29,1054);g.fillRect(0,1076,900*t,4)
    const inset=close?null:Math.min(...Object.values(map).map(([x,y])=>Math.min(x,900-x,y,978-y)))
    return {data:c.toDataURL('image/jpeg',.97).split(',')[1],inset}
   },[key,j/(frames-1),yaw,center,span])
   if(inset!=null)minInset=Math.min(minInset,inset)
   if(!child.stdin.write(Buffer.from(data,'base64')))await once(child.stdin,'drain')
  }
  records.push({key,frames,minInset});console.log(key,frames,minInset)
 }
 child.stdin.end();if((await done)[0])throw Error('Video encode')
 fs.writeFileSync(dir+'sections.json',JSON.stringify(records,null,2))
})
