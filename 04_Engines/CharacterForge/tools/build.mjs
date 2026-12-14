import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const engine = fileURLToPath(new URL('../', import.meta.url));
export const lab = fileURLToPath(new URL('../../../', import.meta.url));
export const library = join(lab,'07_AssetLibrary/Mishellxy');
export const shared = createRequire(new URL('../../WorldForge/package.json',import.meta.url));
const { build } = shared('esbuild');
export async function bundle(entry){
  return (await build({entryPoints:[join(engine,entry)],nodePaths:[join(engine,'../WorldForge/node_modules')],
    bundle:true,write:false,format:'iife',target:'chrome120',minify:true,legalComments:'inline',
    supported:{'inline-script':false}})).outputFiles[0].text;
}
export async function studio(dir=join(engine,'dist/v0.2.0')){
  const [html,css,js,model,rig,mask]=await Promise.all([
    readFile(join(engine,'src/studio.html'),'utf8'),readFile(join(engine,'src/studio.css'),'utf8'),
    bundle('src/studio.js'),readFile(join(library,'v0.1.0/Mishellxy-assembly.glb')),readFile(join(library,'v0.2.0/Mishellxy-advanced-seated.glb')),
    readFile(join(library,'v0.2.0/garment-mask.png'))
  ]);
  await mkdir(dir,{recursive:true});
  await writeFile(join(dir,'index.html'),html.replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js)
    .replace('BASE64_MODEL',()=>model.toString('base64')).replace('BASE64_RIG',()=>rig.toString('base64')).replace('BASE64_MASK',()=>mask.toString('base64')));
}
if(process.argv[1]===fileURLToPath(import.meta.url))await studio(process.argv[2]);
