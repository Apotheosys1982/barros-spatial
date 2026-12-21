import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const dir='../../09_Verification/worldforge/FG-FIDELITY-004/';
const browser=await chromium.launch({channel:'chrome'});
const p=await browser.newPage({offline:true,viewport:{width:1280,height:800}});
p.setDefaultTimeout(9000);
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
try{
 await p.goto(pathToFileURL('dist/index.html').href);
 async function show(){
   await p.click('#start-game');await p.click('#hud-menu');await p.click('[data-pause-tab=creator]');
 }
 await show();await p.screenshot({path:dir+'creator.png'});
 const stats=await p.evaluate(()=>{
   const root=worldShell.motion.characterAttachment().parent,textures=new Set(),models=[],materials=new Set();
   let uvErrors=0,texels=0;
   root.traverse(n=>{
    if(n.name.startsWith('Sculta'))models.push(n.name);
    if(!n.isMesh)return;
    for(const m of [].concat(n.material)){
      if(m.normalMap)materials.add(m.name);
      if(m.map&&(!n.geometry.attributes.uv||!n.geometry.attributes.uv.array.every(Number.isFinite)))uvErrors++;
      for(const t of Object.values(m))if(t?.isTexture&&!textures.has(t)){
        textures.add(t);texels+=(t.image?.width??0)*(t.image?.height??0);
      }
    }
   });
   return {uvErrors,models,materials:[...materials],estimatedBaseRGBABytes:texels*4};
 });
 console.log(stats);
 assert.equal(stats.models.length,4);assert.equal(stats.uvErrors,0);
 for(const key of ['detail','shine','water','grass','day','night','exposure'])await p.locator('#create-'+key).press('Home');
 const download=p.waitForEvent('download');await p.click('#create-export');await (await download).saveAs(dir+'creator.json');
 await p.reload();await show();
 const value=()=>p.inputValue('#create-day');
 assert.equal(await value(),'1');await p.click('#create-reset');assert.equal(await value(),'10');
 await p.setInputFiles('#create-file',dir+'creator.json');await p.waitForFunction(()=>document.querySelector('#create-day').value==='1');
 await p.setInputFiles('#create-file',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await p.waitForFunction(()=>document.querySelector('#creator-status').textContent.includes('failed'));
 assert.equal(await value(),'1');await p.click('#create-reset');await p.click('#pause-resume');
 await p.keyboard.down('w');await p.waitForTimeout(450);await p.keyboard.up('w');
 assert.ok(await p.evaluate(()=>worldShell.motion.snapshot().player.position[2]<7.3));
 assert.deepEqual(errors,[]);fs.writeFileSync(dir+'creator-checks.json',JSON.stringify({stats,errors,passed:true},null,2));console.log('PASS');
}finally{await browser.close()}
