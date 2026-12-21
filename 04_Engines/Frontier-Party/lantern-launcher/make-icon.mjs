import {chromium} from 'playwright-core';
import {mkdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const folder=process.argv[2];
await mkdir(folder,{recursive:true});
const sprite=(await readFile('../PocketForge/study/tabby.png')).toString('base64');
const svg=`<style>main{background:radial-gradient(ellipse at 47% 38%,#2d8271,#12383e 70%,#091c2a);box-shadow:inset 0 6px 10px #66cdc480,0 12px 22px #03152255;position:absolute;inset:94px;border-radius:190px;display:grid;place-items:center}i{display:block;width:768px;height:768px;image-rendering:pixelated;background:url(data:image/png;base64,${sprite});background-size:3500% 800%}</style><main><i></i></main>`;
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
  const page=await browser.newPage({offline:true,viewport:{width:1024,height:1024}});
  await page.setContent('<style>html,body{margin:0}svg{display:block}</style>'+svg);
  const big=join(folder,'icon_512x512@2x.png');
  await page.screenshot({path:big,omitBackground:true});
  for(const [label,pixels] of [['16x16',16],['16x16@2x',32],['32x32',32],['32x32@2x',64],
    ['128x128',128],['128x128@2x',256],['256x256',256],['256x256@2x',512],['512x512',512]]){
    execFileSync('/usr/bin/sips',['-z',String(pixels),String(pixels),big,'--out',join(folder,'icon_'+label+'.png')]);
  }
}finally{await browser.close();}
