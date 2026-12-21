import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]??'../../09_Verification/worldforge/hunter-waypoints');
await mkdir(out,{recursive:true});
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),checks:[],errors:[]};
const chrome=await chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
const page=await chrome.newPage({offline:true,viewport:{width:1440,height:900}});
page.on('pageerror',e=>receipt.errors.push(e.message));
const load=async()=>{
  await page.goto(pathToFileURL(html).href);
  await page.waitForFunction(()=>window.worldShell);
};
try{
  await load();
  assert.equal(await page.isVisible('#hunter-waypoints'),false);
  await page.evaluate(async()=>{
    const config=worldShell.config();
    config.motion.spawn={position:[0,0,7.4],yawDegrees:103,pitchDegrees:-4};
    await worldShell.configure(config);
  });
  await page.locator('#wildwood-picker summary').click();
  await page.click('#escape-rabbit');
  const sample=await page.waitForFunction(()=>{
    const ash=document.querySelector('#hunter-ash'),rusty=document.querySelector('#hunter-rusty');
    const read=node=>({edge:node.classList.contains('on-edge'),transform:node.style.transform,text:node.textContent.trim()});
    if(ash.style.transform&&!ash.classList.contains('on-edge')&&rusty.classList.contains('on-edge'))
      return {ash:read(ash),rusty:read(rusty)};
    return null;
  });
  const {ash,rusty}=await sample.jsonValue();
  assert.match(ash.text,/Ash\s+\d+ m/);
  assert.match(rusty.text,/Rusty\s+\d+ m/);
  await page.screenshot({path:join(out,'overhead-and-edge.png')});
  await page.keyboard.down('d');
  try{await page.waitForFunction(last=>document.querySelector('#hunter-ash').style.transform!==last,ash.transform);}
  finally{await page.keyboard.up('d');}
  receipt.checks.push({name:'Overhead marker and behind-camera edge arrow appear simultaneously and update with camera movement',ash,rusty});
  await page.keyboard.press('m');
  assert.equal(await page.isVisible('#hunter-waypoints'),false);
  await page.click('#pause-resume');
  await page.locator('#hunter-waypoints').waitFor({state:'visible'});

  await page.evaluate(()=>{
    // Cover the rendered world. The actual HUD remains a separate layer.
    const cover=document.createElement('div');
    cover.id='check-opaque-cover';cover.style.cssText='position:absolute;inset:0;background:#17281f;z-index:2;pointer-events:none';
    document.getElementById('world').append(cover);
  });
  const rendered=(await page.screenshot()).toString('base64');
  const pixelProof=await page.evaluate(async png=>{
    const image=new Image();image.src='data:image/png;base64,'+png;await image.decode();
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
    const pixels=ctx.getImageData(0,0,image.width,image.height).data,counts=[0,0];
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i]===166&&pixels[i+1]===245&&pixels[i+2]===255)counts[0]++;
      if(pixels[i]===255&&pixels[i+1]===185&&pixels[i+2]===122)counts[1]++;
    }
    return counts;
  },rendered);
  assert.ok(pixelProof.every(count=>count>12),JSON.stringify(pixelProof));
  receipt.checks.push({name:'Colored triangle pixels remain visible over an opaque layer covering the rendered world',pixelProof});
  await page.evaluate(()=>document.getElementById('check-opaque-cover').remove());
  await load();
  await page.click('#start-game');
  assert.equal(await page.isVisible('#hunter-waypoints'),false);
  receipt.checks.push({name:'Waypoint layer resumes with Wildwood and stays hidden on the title and in regular cat play'});
  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
}finally{
  await writeFile(join(out,'browser.json'),JSON.stringify(receipt,null,2)+'\n');
  await chrome.close();
}
