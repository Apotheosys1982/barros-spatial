// Build-time pixel choreography. One fully inked Pip per cell. All coordinates
// here use the original 48px Pip grid, including the pixels beyond that square.
import {clips,frames,cols,rows,cell,frameW as w,frameH as h} from '../src/motion.js'
import {atlas} from '../src/sprites.js'
const {cos,sin,PI,abs,round,max}=Math
const gold='#ffb633',sun='#fff497',edge='#713136',shine='#feffff'
function pose(state,dir,f){
 const clip=clips.indexOf(state),back=dir>=3&&dir<=5,d=Math.min(dir,8-dir)
 const pick=a=>a[f],slash=clip===0,chop=clip===1,shield=clip===2,sling=clip===4
 const comet=clip===7,sword=slash||chop||clip>4,spin=clip===6,rise=clip===5
 const lean=comet?pick([1,1,0,-1,-2,-1,1,3,5,5,4,3,2,1,1,0,0,0]):sword?(spin?pick([0,-1,-2,-3,-3,-2,0,1,1,1,2,3,2,1,0,0,0,0,0,0]):pick([0,-1,-2,-3,-3,-2,0,3,4,4,3,2,1,0,0,0])):pick([0,-1,-2,-3,-2,0,3,4,3,2,1,0])
 const lift=comet?pick([1,3,6,8,10,10,8,4,-2,-4,-4,-3,-2,-1,0,1,0,0]):spin?pick([0,-1,-2,-3,-3,-1,1,3,5,6,7,7,6,4,2,-2,-3,-2,0,0]):
 rise?pick([0,-1,-2,-3,-4,-4,-3,0,3,5,4,2,0,-1,0,0]):
 chop?pick([0,-1,-1,0,1,2,3,2,-2,-4,-4,-3,-2,-1,0,0]):
 slash?pick([0,-1,-1,-2,-2,-1,0,1,0,-2,-2,-1,-1,0,0,0]):pick(chop?[0,-1,0,2,3,2,-2,-3,-2,-1,0,0]:[0,-1,-2,-2,-1,0,1,0,-1,-1,0,0])
 const shift=shield?round(-lean*.5):lean,tilt=Math.sign(shift)
 const spinStep=spin?pick([0,-1,-1,-1,-2,-2,-2,-1,0,1,2,3,4,5,6,7,8,8,8,8]):0
 const heading=spin?(dir+(dir>4?-1:1)*spinStep+16)%8:dir
 const foot=s=>round((s>0?max(0,shift):Math.min(0,shift))*.87)
 const by=33-lift,bx=24+shift,reach=pick([0,2,3,5,6,8,10,10,8,6,2,0])
 const big=f>0&&f<frames[clip]-1
 // Long poses are registered to the far shoulder on back views.
 function paint({rect,dot,puff,rim,fur,light,cream,cloth,dark},behind){
  const front=!back||d===3
  function line(x,y,u,v,color,r=0){
   let n=max(1,Math.ceil(Math.hypot(x-u,y-v)*1.4))
   for(let i=0;i<=n;i++)dot(round(x+(u-x)*i/n),round(y+(v-y)*i/n),r,r,color)
  }
  function paw(x,y){
   puff(x,y,3,3,fur);dot(x,y-1,2,2,cream);rect(x-1,y+1,3,1,'#ffcc7e')
  }
  function arm(s,x,y){
   const a=bx+s*6,b=by-2,m=round((a+x)*.5),n=round((b+y)*.5)+2
   for(const [c,r] of [[rim,3],[dark,2],[fur,1]]){
    line(a,b,m,n,c,r);line(m,n,x,y,c,r)
   }
   puff(a,b,2,2,cloth)
  }
  function glint(x,y,k){
   line(x-k,y,x+k,y,sun);line(x,y-k-1,x,y+k+1,sun);dot(x,y,1,1,shine)
  }
  if(!big){
   if(!behind)for(let s of [-1,1]){arm(s,bx+s*7,by+2);paw(bx+s*7,by+2)}
   return
  }
  if(sword){
   // Three choreographies. The handle follows the wrist, and the trailing
   // ribbon is sampled along the actual tip path, including foreshortening.
   const flip=(dir>4)!==(heading>4)?-1:1
   const pre=spin?5:comet?4:chop?6:4,peak=spin?10:chop||comet?8:7,after=spin?15:comet?13:11
   const poses=comet?[-.61,-.97,-1.27,-1.56,-1.94,-2.18,-1.67,-.84,.35,.48,.51,.5,.46,.38,.28,.2,.05,0]:chop?[0,.4,-.1,-.85,-1.3,-1.59,-1.69,-.95,.09,.45,.55,.53,.4,.3,.3,0]:
    rise?[0,.9,1,1.04,.98,.89,.62,.14,-.54,-1.04,-1.34,-1.35,-1.08,-.6,.14,0]:
    spin?[0,-1.7,-1.98,-2.24,-2.4,-2.28,-1.88,-1.34,-.66,.02,.74,1.45,2.19,2.87,3.54,4.32,5.02,5.61,6.2,6.28]:
    [0,-1.18,-1.47,-1.8,-1.97,-1.8,-1.05,-.12,.76,1.38,1.83,2.04,1.96,1.7,1.32,0]
   const arc=(a)=>{
    if(chop||rise||comet)return [cos(a),sin(a)*(a>0&&rise?.68:.93)+.075*cos(d*PI/4)]
    const theta=d*PI/4-a
    let x=sin(theta),y=.53*cos(theta)
    if(slash){y+=.27*sin(a)-.15;x+=.12*cos(a)}
    if(spin)y+=.1*sin(2*a)
    return [x,y]
   }
   const a=poses[f],v=arc(a)
   if(slash&&d===2&&f<7){v[1]-=.27;v[0]+=.18}
   const len=Math.hypot(...v),ux=v[0]/len,uy=v[1]/len
   const ext=spin?1:Math.min(1,f/4,(frames[clip]-f-1)/4)
   const lunge=spin?0:shift
   const radius=8+5*ext,base=24+lunge+3,baseY=by-2
   const x=round(base+radius*v[0]),y=round(baseY+radius*v[1])
   const size=16+11*ext
   const tipX=x+size*v[0],tipY=y+size*v[1]
   const far=(spin||slash)&&cos(d*PI/4-a)<-.28
   const tail=spin?2.73:comet?2.27:1.38
   if(f>pre&&f<=after+1){
    const fade=Math.min(1,(f-pre)/2,(after+2-f)/3)
    const length=tail*fade
    for(let j=64;j>=0;j--){
     const t=j/64,prev=a-length*t*(rise?-1:1)
     const [ax,ay]=arc(prev),depth=(spin||slash)&&cos(d*PI/4-prev)<-.22
     if(behind!==depth)continue
     const r=(radius+size-1)*(1-t*.10)
     const xx=round((base+ax*r)*flip+24*(1-flip)),yy=round(baseY+ay*r)
     const width=round((spin?4:3)*(1-t)*fade)
     const tint=comet?'#ec5177':spin?'#44efd2':rise?'#ff8442':'#ffbf32'
     dot(xx,yy,width,width,tint)
     if(width>0)dot(xx,yy,width-1,width-1,spin?'#b2fff7':sun)
     if(width>=2)dot(xx,yy,width-2,width-2,shine)
     if(j%2===0)rect(round(xx-ax*6*flip),round(yy-ay*6),2,1,tint)
     if(j%15===3)glint(round(xx+ax*4*flip),round(yy+ay*4),1)
    }
   }
   if(!behind){
    if(comet&&f>=8&&f<=13){
     const t=(f-8)/5
     for(let j=0;j<64;j++){
      const z=j*PI/32,r=10+t*26
      if(j%7>4&&t>.3)continue
      const xx=round(35+r*cos(z)),yy=round(45+.3*r*sin(z))
      dot(xx,yy,1,1,'#ed6690');rect(xx,yy-1,2,1,sun)
      if(j%8===0&&f<12)glint(xx,yy-4-round(12*t),2)
     }
    }
    const px=bx-7-round(lean*.55),py=by+1-abs(lean)
    arm(-1,px,py);paw(px,py)
    if(spin&&lift>0){
     for(let i=0;i<8;i++)rect(13-i,by-6+round(2*sin((i+f)*.6)),2,2,i%2?'#21c7b0':cloth)
    }
   }
   if(behind!==(far&&abs(x-24)<11&&back))return
   const mirror=v=>round(24+(v-24)*flip)
   const hand=mirror(x),nx=ux*flip,ny=uy
   arm(hand>=bx?1:-1,hand,y)
   const px=hand-nx*6,py=y-ny*6
   line(px,py,hand+nx*6,y+ny*6,rim,2)
   puff(round(px),round(py),1,1,gold)
   const gx=hand+nx*5,gy=y+ny*5,tx=mirror(tipX),ty=round(tipY)
   for(let pass=0;pass<3;pass++)for(let j=0;j<=30;j++){
    const t=j/30,u=gx+(tx-gx)*t,v=gy+(ty-gy)*t,b=max(0,round(2.6*Math.min(1,(1-t)*2.7)))
    if(pass===0)dot(round(u),round(v),b+1,b+1,rim)
    if(pass===1)dot(round(u),round(v),b,b,spin?'#5fcfce':'#898cca')
    if(pass===2){
     line(u,v,u+ny*b,v-nx*b,'#e9fbff')
     line(u+ny*b,v-nx*b,u+ny*b,v-nx*b,shine)
     if(j%8<2&&j<20)rect(round(u-ny),round(v+nx),1,1,'#efe3ff')
    }
   }
   for(const [c,r] of [[rim,2],[gold,1]])line(gx-ny*4,gy+nx*4,gx+ny*4,gy-nx*4,c,r)
   dot(round(gx),round(gy),2,2,sun);dot(round(gx),round(gy),1,1,'#d37623');rect(round(gx),round(gy),1,1,shine)
   paw(hand,y)
   if(abs(f-peak)<=1||spin&&f>6&&f<15)glint(tx,ty,3)
   return
  }
  const x=bx+7+reach,y=by+pick([2,3,2,0,-1,-2,-3,-3,-2,0,2,3])
  if(shield){
   const px=bx-5+round(reach/2)
   if(!behind){arm(-1,px,by+1);paw(px,by+1)}
   if(behind===front)return
   arm(1,x-3,y)
   const r=pick([0,6,9,11,12,12,13,13,12,11,7,0])
   puff(x,y,r-2,r,edge);dot(x,y-1,r-3,r-1,gold);dot(x,y,r-5,r-3,'#a55026')
   for(let j=-1;j<=1;j++)line(x+j*4,y-r+6,x+j*4,y+r-6,'#743623')
   line(x-2,y+3,x+2,y-3,rim,3);line(x-2,y+3,x+2,y-3,'#85b335',2)
   line(x-2,y+4,x+2,y-2,sun)
   paw(x-r+2,y+1)
   if(f===5||f===6)glint(x+r-3,y-6,4)
   return
  }
  const drawn=pick([0,1,4,8,12,14,0,0,0,0,0,0])
  const u=bx+5-drawn,v=by-2+(f>6?2:0)
  if(behind===front)return
  arm(1,x,y);arm(-1,u,v)
  if(sling){
   for(const [c,r] of [[rim,2],['#c47532',1]]){
    line(x,y+5,x+1,y-4,c,r)
    for(let i of [-1,1])line(x+1,y-4,x+1+5*i,y-10,c,r)
   }
   for(let i of [-1,1])line(x+1+5*i,y-10,f<6?u:x+1,f<6?v:y-9,sun)
   if(f<6){puff(u,v-3,3,3,'#dc2934');rect(u-1,v-5,2,2,'#ffc188')}
  }else{
   for(let i of [-1,1]){
    for(const [c,r] of [[rim,2],[gold,1]]){
     line(x,y,x-2,y+8*i,c,r);line(x-2,y+8*i,x-9,y+14*i,c,r)
    }
    line(x-9,y+14*i,f<6?u:x-8,f<6?v:y,cream)
   }
   if(f<6){line(u,v,x+7,y,gold,1);line(u,v-1,x+7,y-1,shine);glint(x+7,y,3)}
  }
  paw(x,y+1);paw(u,v+1)
  if(f===6)glint(x+6,y-(sling?8:0),4)
 }
 return {origin:cell(clip,dir,f),heading,shift,tilt,foot,lift,paint,air:comet?max(0,lift):spin?max(0,lift):rise?max(0,lift-2):0,effort:sword&&f>3&&f<11}
}
export function sheets(){
 const states=Object.fromEntries(clips.map((n,i)=>[n,[frames[i],50]]))
 return atlas('tabby',48,8,{pose,states,width:w*cols,height:h*rows,w,h}).c
}
