import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const output=process.argv[2]??'dist';
const result=await build({entryPoints:['src/main.js'],bundle:true,write:false,target:'chrome120',
  format:'iife',minify:true,loader:{'.jpg':'dataurl','.glb':'binary'},legalComments:'inline',supported:{'inline-script':false}});
const [template,style,license]=await Promise.all([
  readFile('index.template.html','utf8'),readFile('src/style.css','utf8'),readFile('node_modules/three/LICENSE','utf8')
]);
const bundle=result.outputFiles[0].text;
if (/<\/script/i.test(bundle)) throw new Error('Bundler output contains a raw script terminator.');
const html=template.replace('/*__STYLE__*/',()=>style).replace('/*__BUNDLE__*/',()=>bundle)
  .replace('<!doctype html>',()=>`<!doctype html>\n<!-- Bundled Three.js license:\n${license}-->\n`);
await mkdir(output,{recursive:true});
await writeFile(join(output,'index.html'),html);
console.log(`Built ${join(output,'index.html')} (${Buffer.byteLength(html)} bytes)`);
