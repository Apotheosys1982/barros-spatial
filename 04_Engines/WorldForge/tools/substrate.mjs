import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {writeFile, mkdtemp, rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const receiptPath = process.argv[2];
const capturePath = process.argv[3];
const receipt = {started: new Date().toISOString(), command: 'node tools/substrate.mjs RECEIPT PNG', status: 'failed', errors: []};
const directory = await mkdtemp(join(tmpdir(), 'wf-render-'));
let browser;
try {
  const bundle = await build({bundle: true, write: false, stdin: {resolveDir: process.cwd(), contents: `
    import * as T from 'three';
    import {createRenderer} from './src/renderer.js';
    const canvas = document.querySelector('canvas');
    const {renderer, camera, capability, applyProfile} = createRenderer(canvas, undefined, true);
    applyProfile({dprCap:1, resolution:1, shadowSize:0});
    const world = new T.Scene();
    world.background = new T.Color('#18304a');
    const mesh = new T.Mesh(new T.DodecahedronGeometry(1), new T.MeshBasicMaterial({color:'#ffaa36'}));
    mesh.rotation.set(.2,.4,.1);
    world.add(mesh);
    camera.position.set(0,0,4);
    renderer.render(world,camera);
    const gl = renderer.getContext();
    const pixels = [new Uint8Array(4),new Uint8Array(4)];
    gl.readPixels(128,128,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels[0]);
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels[1]);
    window.result = {capability, pixels:pixels.map(p=>Array.from(p)), glError:gl.getError(), calls:renderer.info.render.calls,
      triangles:renderer.info.render.triangles, png:canvas.toDataURL()};
  `}});
  const html = join(directory, 'probe.html');
  await writeFile(html, `<!doctype html><canvas style="width:256px;height:256px"></canvas><script>${bundle.outputFiles[0].text}</script>`);
  browser = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--disable-software-rasterizer'], ignoreDefaultArgs:['--disable-gpu']});
  const page = await browser.newPage({offline:true});
  await page.goto(pathToFileURL(html).href+'?quickplay=1');
  await page.waitForFunction(() => window.result);
  const {png, ...observed} = await page.evaluate(() => window.result);
  Object.assign(receipt, observed, {chrome:browser.version(), offline:true});
  assert.match(observed.capability.gpu, /ANGLE Metal Renderer: Apple A18 Pro/);
  assert.match(observed.capability.api, /WebGL 2/);
  assert.equal(observed.glError, 0);
  assert.equal(observed.calls, 1);
  assert.ok(observed.pixels[0][0] > 170 && observed.pixels[1][0] < 80);
  await writeFile(capturePath, Buffer.from(png.split(',')[1], 'base64'));
  receipt.status = 'passed';
} catch (error) {
  receipt.errors.push(error.message);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  await rm(directory,{recursive:true,force:true});
  receipt.finished = new Date().toISOString();
  receipt.swap = execFileSync('sysctl',['vm.swapusage'],{encoding:'utf8'}).trim();
  await writeFile(receiptPath,JSON.stringify(receipt,null,2)+'\n');
}
