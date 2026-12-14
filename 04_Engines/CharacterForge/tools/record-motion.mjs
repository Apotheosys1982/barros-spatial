import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {engine,lab,shared} from './build.mjs';

const advanced=process.argv.includes('--advanced');
const frames=await mkdtemp(join(tmpdir(),'mishellxy-frames-'));
const chrome=await shared('playwright-core').chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
const out=join(lab,advanced?'09_Verification/characterforge-advanced/advanced-motion.mp4':'09_Verification/characterforge/seated-motion.mp4');
try{
  const page=await chrome.newPage({offline:true,viewport:{width:1200,height:840}});
  await page.goto(pathToFileURL(join(engine,advanced?'dist/v0.2.0/index.html':'dist/index.html')).href);
  await page.waitForFunction(()=>window.characterForge?.snapshot().ready);
  await page.selectOption('#asset','rig');
  await page.waitForFunction(()=>characterForge.snapshot().ready&&characterForge.snapshot().asset==='rig');
  if(advanced){
    await page.click('[data-panel=surface]');
    await page.selectOption('#garment','jade');
    await page.selectOption('#pattern','diamond');
    await page.check('#wristlet');
    await page.check('#pendant');
    await page.waitForFunction(()=>characterForge.snapshot().customizedPixels>50000);
  }
  await page.click('[data-panel=pose]');
  await page.click('#front');
  await page.screenshot({path:join(frames,'frame-000.jpg'),type:'jpeg',quality:86});
  await page.click('#play');
  const timeline=[];
  const start=performance.now();
  while(performance.now()-start<8000){
    const name='frame-'+String(timeline.length+1).padStart(3,'0')+'.jpg';
    const now=performance.now();
    await page.screenshot({path:join(frames,name),type:'jpeg',quality:86,timeout:15000});
    timeline.push({name,elapsed:now-start});
    const wait=83-(performance.now()-now);
    if(wait>0)await new Promise(r=>setTimeout(r,wait));
  }
  const list=["file 'frame-000.jpg'",'duration 0.55'];
  for(let i=0;i<timeline.length;i++){
    const {name,elapsed}=timeline[i];
    list.push("file '"+name+"'",'duration '+((timeline[i+1]?.elapsed??8000)-elapsed)/1000);
  }
  list.push("file '"+timeline.at(-1).name+"'");
  await writeFile(join(frames,'frames.txt'),list.join('\n')+'\n');
  const result=spawnSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',join(frames,'frames.txt'),
    '-vf','fps=24','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:'inherit'});
  if(result.status!==0)throw new Error('FFmpeg encoding failed: '+result.error);
  console.log(timeline.length+' Chrome frames, '+out);
}finally{
  await chrome.close();
  await rm(frames,{recursive:true,force:true});
}
