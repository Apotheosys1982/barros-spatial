import {lengths,spine,sectors,divide,forkStart,forkEnd,spread,summits,cliff,crownGates,crownPads} from '../lab/src/crown.js'
import {courses,snowY,lipsFor} from '../lab/src/route.js'
import {gatesFor} from '../lab/src/state.js'
import fs from 'node:fs'
const navy='#09213A',ink='#143655',teal='#037F8D',ice='#D7EBF4',accent='#EB591B',muted='#49677C',blue='#195DB7'
const sta=s=>80+s*.36
const axis=s=>357-2.93*spine(s)
const el=s=>546-.232*snowY(s,'crown')
const y0=el(0)
const loss=Math.round(-snowY(4000,'crown'))
const fmt=n=>n.toLocaleString('en-US')
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1130" viewBox="0 0 1600 1130"><defs>
<linearGradient id="ice" x2="0" y2="1"><stop stop-color="#A7DAEA"/><stop offset="1" stop-color="#E8F6F9"/></linearGradient>
</defs><rect width="1600" height="1130" fill="#F5FAFD"/><rect width="1600" height="185" fill="${navy}"/>`]
const add=s=>svg.push(s)
const text=(x,y,t,size=20,col=ink,w=500,anchor='start',sp=0)=>add(`<text x="${x}" y="${y}" fill="${col}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${w}" text-anchor="${anchor}" letter-spacing="${sp}">${t}</text>`)
const path=(d,c,w=2,f='none')=>add(`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`)
const line=(x,y,X,Y,c,w=1)=>path(`M${x} ${y} L${X} ${Y}`,c,w)
const dot=(x,y,r,c,b='none')=>add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="2"/>`)
function plot(y,a=0,b=4000){
 let d=''
 for(let s=a;s<=b;s+=1)d+=(s===a?'M':' L')+sta(s).toFixed(2)+' '+y(s).toFixed(2)
 return d
}
path('M82 63 L95 39 L110 62 M104 53 L115 39 L129 63','#ff813c',6)
text(150,58,'BARROS SPATIAL     /     ALPINE     +     SUPERNOVA EDITION',17,'#c6e8ff',700,'start',2.3)
text(76,139,'Avalanche Crown',69,'white',800,'start',-2.6)
for(const [x,value,tag] of [[865,'4,000 m','RACE DISTANCE'],[1084,fmt(loss)+' m','NET DROP'],[1272,'42','GATES'],[1410,'10','JUMPS']]){
 text(x,98,value,36,'white',700);text(x,133,tag,15,'#91e4ed',700,'start',1.15)
}
text(80,237,'01    OVERHEAD ROUTE',20,teal,700,'start',1.7)
text(1520,237,'Travel left to right    /    Lateral scale exaggerated 8.1×',18,muted,500,'end')
for(const [i,[s,name]] of sectors.entries()){
 const x=sta(s)
 line(x,264,x,792,'#BCD5E1',1.5)
 dot(x,278,16,navy);text(x,284,String(i+1),17,'white',700,'middle')
}
path(plot(axis),ice,28)
path(plot(axis),ink,4)
for(const k of [-1,1])path(plot(s=>axis(s)-2.93*(divide(s)+k*5.4)*spread(s),forkStart,forkEnd),k>0?teal:blue,5)
for(const {s,x} of crownGates)dot(sta(s),axis(s)-2.93*x,4,blue,'#fff')
for(const [x,s] of crownPads)dot(sta(s),axis(s)-2.93*x,3.8,teal)
for(const s of summits){
 const x=sta(s),y=axis(s)
 path(`M${x-7} ${y+7} l7 -15 l7 15Z`,accent,2,accent)
}
for(const s of [0,4000])dot(sta(s),axis(s),8,navy,'white')
text(80,316,'START',15,ink,700)
text(1520,339,'FINISH',15,ink,700,'end')
dot(92,463,4,blue);text(106,469,'Gate',17)
dot(186,463,4,teal);text(200,469,'Boost',17)
path('M287 468 l6 -13 l6 13Z',accent,2,accent);text(309,469,'Ramp',17)
text(80,519,'02    ELEVATION PROFILE',20,teal,700,'start',1.7)
text(1520,519,'Height relative to start    /    Excludes the braking area',18,muted,500,'end')
path(plot(el)+' L1520 794 L80 794 Z','none',0,'url(#ice)')
for(const drop of [0,250,500,750,1000]){
 const y=y0+drop*.232
 line(80,y,1520,y,'#bbd9e6')
 text(68,y+5,drop?'-'+drop:'0 m',15,muted,500,'end')
}
path(plot(el),ink,4)
for(let s=0;s<=4000;s+=500){
 const x=sta(s)
 text(x,823,fmt(s)+' m',16,muted,600,'middle')
}
const X=sta(cliff),Y=el(cliff)
path(`M${X-1} ${Y-1} L${X-1} ${Y-102} L${X-135} ${Y-102}`,accent,2)
text(X-146,Y-108,'THE CROWN DROP',17,accent,700,'end',1.2)
text(X-146,Y-82,'65 m cliff  /  5.1 s base flight',18,ink,600,'end')
dot(X,Y,6,accent)
line(80,855,1520,855,'#b6cfde')
for(const [i,[s,name]] of sectors.entries()){
 const x=80+i%4*367,y=904+Math.floor(i/4)*94
 text(x,y,'0'+(i+1),19,teal,700)
 text(x+39,y,name,23,ink,700)
 text(x+39,y+30,fmt(s)+' – '+fmt(sectors[i+1]?.[0]||4000)+' m',19,muted)
}
text(1520,1090,'ALPINE    /    1.5.0      •      GAME DISTANCES',15,muted,700,'end',1.4)
fs.writeFileSync('proof/Avalanche-Crown.svg',svg.join('\n')+'</svg>')
const comparison=Object.entries(lengths).map(([id,s])=>({name:courses[id],previous:id==='crown'?null:2115,metres:s,change:id==='crown'?null:s-2115,gates:gatesFor({course:id}).length,jumps:lipsFor(id).length}))
fs.writeFileSync('proof/lengths.json',JSON.stringify({comparison,loss,minimum:1.6,actual:4000/2325},null,2))
console.table(comparison)
const {sharp}=await import('./chrome.mjs')
await sharp('proof/Avalanche-Crown.svg').png().toFile('proof/Trail-Guide.png')
