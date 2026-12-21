import assert from 'node:assert/strict';
import {resolve, join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFile, writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';

const out=resolve('../../09_Verification/worldforge/BS-ARCH-001');
const bundle=await build({entryPoints:['tools/residence-review-view.js'],bundle:true,write:false,
  format:'iife',nodePaths:[resolve('node_modules')],
  plugins:[{name:'baseline-cat',setup(api){
    api.onResolve({filter:/^\.\/cat-rig\.js$/},args=>args.resolveDir.endsWith('BS-ARCH-001-baseline')
      ?{path:resolve('src/cat-rig.js')}:undefined);
  }}]});
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage({viewport:{width:1280,height:800},offline:true});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(pathToFileURL(resolve('dist/index.html')).href);
  await page.waitForFunction(()=>Boolean(window.worldShell?.motion.snapshot().player));
  await page.screenshot({path:join(out,'playable.png')});
  await page.goto('about:blank');
  await page.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:0}</style>');
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  for(const name of ['before','after','ground','upper','cutaway','rear']){
    await page.evaluate(name=>window.viewResidence(name),name);
    await page.screenshot({path:join(out,name+'.png')});
  }
  const {routes:{walkthrough}}=JSON.parse(await readFile(join(out,'routes.json'),'utf8'));
  assert.ok(walkthrough.length>500);
  const video=await page.evaluate(points=>window.recordResidence(points),walkthrough);
  await writeFile(join(out,'walkthrough.webm'),Buffer.from(video,'base64'));
  assert.deepEqual(errors,[]);
  await writeFile(join(out,'browser.json'),JSON.stringify({status:'passed',routeSamples:walkthrough.length,
    renderedViews:['before','after','ground','upper','cutaway','rear'],errors},null,2)+'\n');
}finally{
  await browser.close();
}
