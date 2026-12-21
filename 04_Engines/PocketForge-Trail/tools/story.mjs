import {districts} from './districts.mjs'
import {put,area,dress} from './world.mjs'
import {compile,catalog} from '../src/world.js'
import fs from 'node:fs'
const a=area('village','Starling Square','dusk'),b=area('oak','Hollow Crown','morning',false),c=area('loft','The post room','golden',false,true),d=area('mill','Ribbon Mill','rain'),e=area('garden','The Glass Orchard','midday',false),f=area('secret','Moonwell','night'),g=area('hill','Starfall Hill','night',false),h=area('seed','The seed library','golden',false,true)
const maps=[a,b,c,d,e,f,g,h]
const link=(m,x,z,id,label,to,extra={})=>put(m,'gate',x,z,{id,label,to:to.id,...extra})
const talk=(m,k,x,z,id,label,text,extra={})=>put(m,k,x,z,{id,label,text,...extra})
const npc=(m,k,x,z,id,label,text,schedule,extra)=>talk(m,k,x,z,id,label,text,{schedule,...extra})
for(const m of maps)if(!m.room)dress(m)
put(a,'oak',-3.87,-4.35);put(a,'glasshouse',3.65,-4.55)
npc(a,'hare',.76,3.89,'post','Thimble','Pip! A blank envelope fell out of the sky. It needs a little starlight to read. Find my brass key upstairs in the oak.',[[1,4],[0,3],[0,-1],[3,-1],[-4,-2],[0,4]],{grant:'letter',again:'The hill telescope reads letters written in light. I hope this one’s a reply.'})
npc(a,'otter',-3,-1,'river','Reed','My mill feeds the Glass Orchard. Can you hear how quiet the river is?',[[-3,-1],[1,-1],[4,-1],[0,0]])
link(a,-4,-2,'crown','Climb to Hollow Crown',b)
link(a,4,-2,'orchard','Visit the Glass Orchard',e)
link(a,-6,4.77,'west','Ribbon Mill',d);link(a,6,4.77,'east','Starfall Hill',g,{need:'bloom',lock:'The hill path needs a guiding flower. Visit the Glass Orchard.'})
put(a,'sign',-6,4.32);put(a,'sign',6,4.32)
put(b,'oak',0,-4);put(b,'house',-5,-3.86);put(b,'house',5,-3.86)
for(let z=2;z>=-2;z--)for(let x=-4;x<=4;x++){
 const t=b.tiles[(z+9)*23+x+11]
 t.kind='bridge';t.y=z<=0?.58:z===1?.37:.18
}
link(b,0,-2,'upstairs','Enter post room',c);link(b,0,6,'home','Starling Square',a)
talk(b,'star',5,-1,'stamp1','Pocket the oak stamp','Postmark I • A tiny leaf. A sapling once grew straight through the sorting desk.')
npc(b,'tabby',3,0,'peach','Peach','I sort the letters by scent. Chestnut, rain, moonlight. That last pile has been getting awfully small.',[[3,0],[1,0],[-2,0],[3,-1]])
for(let m of [c,h]){
 for(let i of [-1,1]){
  put(m,'bookcase',i*2.55,-3.83);put(m,'lamp',i*2.1,1.1);put(m,'pot',i*3.65,-2)
 }
 put(m,'rug',0,-.33);put(m,'table',-2,-1.48);put(m,'bench',2.61,-1.22)
}
talk(c,'chest',0,-2.48,'brass','Open the sorting chest','A brass key and a note in Reed’s handwriting. “If it rains, turn the wheel twice.”',{grant:'key',need:'letter',lock:'This chest belongs to Thimble. Ask her in Starling Square.'})
link(c,0,4,'down','Downstairs',b,{arrive:[0,0]})
put(d,'mill',-3,-1.77)
for(let z of [0,-1,-2,-3,-4,-5,-6,-7,-8,-9])for(let x of [-5,-6])Object.assign(d.tiles[(z+9)*23+x+11],{kind:'water',y:-.19})
put(d,'house',4.55,-4)
talk(d,'dial',-2,0,'wheel','Turn the wheel','The channel fills. Three bells sound in the spray. High, low, then middle. The water carries that tune to the orchard.',{need:'key',lock:'The brass key is in the post room in Hollow Crown.',action:'wheel'})
link(d,0,6,'ford','Starling Square',a)
talk(d,'star',4,-1,'stamp2','Pocket the river stamp','Postmark II • A silver fish. The river used to carry the mail in walnut shells.')
put(e,'glasshouse',.25,-4.3);put(e,'house',5,-3.95)
for(let i=-1;i<=1;i++){
 const name=['Low','Middle','High'][i+1]
 talk(e,'dial',i*2,0,'bell'+(i+1),name+' bell','',{need:'mill',lock:'The garden is dry. Bring the mill back to life.',action:'bell',note:i+1})
 for(let j=0;j<3;j++)put(e,'pot',i*2+j*.57-.57,-1.35,{scale:.82+i*.2})
}
link(e,0,6,'south','Starling Square',a);link(e,5,-2,'library','Seed library',h)
link(e,-5,0,'pond','Follow the moths',f,{need:'bloom',lock:'The moths are waiting for moonflowers.'})
npc(e,'hare',3,3,'linn','Linn','Water knows the song. The tallest note first, the shortest next, and the one between to finish.',[[3,3],[-2,3],[1,2],[5,-1]])
talk(h,'bookcase',0,-3.45,'book','Open the pressed journal','“Moonflowers bend toward distant friends. Plant them at a crossroads, and no one stays lost for long.”')
link(h,0,4,'out','Glass Orchard',e,{arrive:[4,0]})
for(let i=0;i<12;i++)put(f,'lily',(i<6?-1:1)*(2+i%6),1+i%2)
for(let j=0;j<36;j++)put(f,'flower',Math.sin(j*5)*4,-3+Math.cos(j*2)*2)
talk(f,'star',0,-3,'stamp3','Pocket the moon stamp','Postmark III • A curled moth. Even the smallest wings can carry a message.')
talk(f,'bench',3.3,-1,'rest','Watch the fireflies','You count eight golden sparks. A ninth is your own reflection.',{action:'sit'})
link(f,0,6,'arch','Glass Orchard',e)
put(g,'dome',0,-4.51);put(g,'house',-6,-5)
for(let z=3;z>=-2;z--)for(let x=-1;x<=1;x++)Object.assign(g.tiles[(z+9)*23+x+11],{kind:'stone',y:.09*(4-z)})
talk(g,'dial',0,-1.42,'lens','Read the stars','The light passes through the paper. A star map unfolds, every lantern in town a dot of gold. In the corner, a tiny paw print. “I found my way home. Thank you.”',{need:'bloom',grant:'finished'})
link(g,0,6,'back','Starling Square',a)
districts({b,c,d,e,f,g,h})
for(const m of maps)for(const o of m.objects)if(o.schedule)o.agenda=({post:['rest','rest','visit','tend','home','sort'],river:['sort','visit','tend','rest'],peach:['home','sort','sort','rest'],linn:['tend','tend','rest','home']})[o.id]
const world={version:1,id:'lanternwood',name:'Lanternwood',profile:'PixelDiorama',start:a.id,maps,assets:Object.keys(catalog),goals:[
 ['letter','Meet Thimble','post'],['key','Find the brass key','crown','upstairs','brass'],['mill','Wake the watermill','west','wheel'],['bloom','Play the river song','orchard','bell2','bell0','bell1'],['finished','Read the sky letter','east','lens']]}
const v=compile(world)
for(let m of v.maps.values())for(let o of m.objects)if(o.label&&!m.path(...m.spawn,o.x,o.z,1.32))console.warn(m.id,o.id,'unreachable')
fs.writeFileSync('data/world.json',JSON.stringify(world))
