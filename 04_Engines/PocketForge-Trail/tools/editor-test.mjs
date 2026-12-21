import {open} from './browser.mjs'
import {record} from './movie.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {p,b}=await open('Editor',1280,720)
p.setDefaultTimeout(4800)
const video=process.argv.includes('--video'),steps=[],errors=[],hold=t=>p.waitForTimeout(video?t:75)
p.on('pageerror',e=>errors.push(e.message))
const shot=async name=>p.screenshot({path:'evidence/'+name+'.jpg',quality:90})
async function click(s){await p.locator(s).first().click();await hold(330)}
async function point(x,z){let {s}=await p.evaluate(()=>editor.bounds()),rect=await p.locator('#map').boundingBox();return [rect.x+rect.width/2+x*s,rect.y+rect.height/2+z*s]}
async function at(x,z){await p.mouse.click(...await point(x,z));await hold(420)}
async function stroke(x,z,u,v){
 await p.mouse.move(...await point(x,z));await p.mouse.down()
 await p.mouse.move(...await point(u,v),{steps:25});await p.mouse.up();await hold(630)
}
async function add(id,x,z){
 await click('button[data-asset="'+id+'"]');await at(x,z)
 assert.equal(await p.evaluate(()=>editor.world.maps.at(-1).objects.at(-1).asset),id)
 steps.push('place '+id)
}
async function field(name,value){let n=p.locator('[data-key="'+name+'"]').first();await n.fill(String(value));await n.press('Tab');await hold(430)}
try{
 await p.waitForFunction(()=>window.editor&&document.querySelectorAll('#library img').length>16&&[...document.querySelectorAll('#library img')].every(i=>i.naturalWidth))
 await shot('editor');const finish=video&&await record(p,'Workshop')
 await hold(1400);await click('#new');await field('name','Firefly Bend')
 await click('[data-tile=water]');await stroke(-8,1,8,1);await click('[data-tile=path]');await stroke(0,5,0,-2);await click('[data-tile=bridge]');await at(0,1)
 await p.fill('#height','.2');await click('#raise');await stroke(-5,-4,5,-4)
 await click('#undo');await click('#redo')
 await add('oak',-3,-4);await add('glasshouse',3,-4);await add('lamp',-1,2);await field('rotation',38);await field('scale',1.12)
 await p.getByRole('button',{name:'Duplicate',exact:true}).click();await hold(500);await click('#pick');await stroke(0,2,1,2)
 await click('#snap');await add('blossom',5.24,2.7)
 await add('hare',1.1,-1.4);await field('label','Juniper');await field('text','The fireflies are back!')
 await add('star',-1.85,-1.4);await field('label','Catch a spark')
 await click('#pick');await at(5,4);await shot('edited')
 const raw=await p.evaluate(()=>editor.world),m=raw.maps[0]
 assert.equal(m.objects.length,7);assert.equal(m.tiles[7*17+8].kind,'bridge');assert.equal(m.tiles[2*17+8].y,.2)
 assert(Math.abs(m.objects[3].x-1)<.05);assert(m.objects[4].x!==5)
 await click('#save');await click('#new');await click('#load');assert.deepEqual(await p.evaluate(()=>editor.world),raw)
 const download=p.waitForEvent('download');await click('#export');await (await download).saveAs('data/edited.json')
 assert.deepEqual(JSON.parse(fs.readFileSync('data/edited.json')),raw)
 await click('#new');await p.setInputFiles('#file','data/edited.json');await p.waitForFunction(()=>editor.world.maps[0].name==='Firefly Bend')
 assert.deepEqual(await p.evaluate(()=>editor.world),raw)
 await click('#view');await hold(1480);await shot('spatial')
 await click('#play');await hold(1200);await click('.tools button');await p.locator('.journal').getByRole('button',{name:/Juniper/}).click()
 await p.waitForFunction(()=>editor.game.paused);assert((await p.locator('.panel').textContent()).includes('fireflies'))
 await hold(1420);await click('.panel button');await hold(1040);await p.keyboard.press('Escape')
 await p.getByText('Exit playtest').click();await hold(1400)
 if(video)await finish()
 await click('#view');await p.setInputFiles('#file','data/agent.json')
 await p.waitForFunction(()=>editor.world.id==='landing')
 await click('#play');await p.waitForFunction(()=>editor.game?.stats?.frame>4)
 assert.equal(await p.evaluate(()=>editor.game.current.id),'port')
 assert.deepEqual(errors,[])
 fs.writeFileSync('evidence/editor.json',JSON.stringify({steps,errors,roundTrip:true,playtests:['Firefly Bend','Spruce Landing'],translation:m.objects[3],terrain:m.tiles[7*17+8]},null,1))
 console.log('editor roundtrip and two playtests pass')
} catch(e){await shot('editor-fail');throw e}finally{await b.close()}
