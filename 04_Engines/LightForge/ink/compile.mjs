import fs from 'node:fs'
import {transformSync} from '../../WorldForge/node_modules/esbuild/lib/main.js'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
const read=p=>fs.readFileSync(p,'utf8'),hash=b=>createHash('sha256').update(b).digest('hex')
const scene=JSON.parse(read('../scene.json')), art=fs.readFileSync('art.png')
if(art.readUInt32BE(16)!==art.readUInt32BE(20)||art[25]!==6)throw Error('Expected square RGBA PNG')
const spec={scene,atlas:hash(art),slots:['emblem','cracks','peel','oxide'],profiles:{}}
const slice=process.argv.includes('slice')
for(const id of slice?['Slice']:['Standard','Ultra']){
 const ultra=id==='Ultra'
 let frag=read('surface').replace('//DECALS',read('decals')).replace('SUN','vec3('+scene.sun+')').replaceAll('WIDTH',scene.hall[0]+'.0').replaceAll('SAMPLES',ultra?'24':'10')
 const define={FULL:!slice,SCENE:scene,AUDIO:true,ART:'data:image/png;base64,'+art.toString('base64'),VERT:read('../vertex'),FRAG:frag,OUTLINE:read('outline').replaceAll('COUNT',ultra?'8':'4')}
 let js='const begin=performance.now();'+Object.entries(define).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('')+read('../sound.js')+read('../runtime.js')
 .replace('let dry=',read('models.js')+'\nlet dry=')
 .replace('\nonresize()','\n'+read('passes.js')+'\nonresize()')
 .replace("g.uniform3f(u('eye')","styleFrame();g.uniform3f(u('eye')")
 .replace('mirror?fb:null','mirror?fb:layer').replace('if(snap)','inkFrame();if(snap)')
 let panels=['Blend','Ink','Color','Shadow','Highlight','Abstraction'].map((k,i)=>'<label>'+k+'<input type=range min=0 max="'+[1,2,1.5,1,1,1][i]+'" step=.01 value="'+[.45,.85,1.08,.5,.85,.8][i]+'"></label>').join('')
 let html='<!doctype html><meta charset=utf-8><title>Salt Hall · Arcade Ink / '+id+'</title><style>body{margin:0;background:#11162b;color:#fff6d6;font:600 13px system-ui}canvas{display:block}aside,details{position:fixed;left:20px;bottom:18px;background:#0b1029e6;border-left:5px solid #ff572c;padding:10px 16px}details{left:auto;right:20px}summary{cursor:pointer}label{display:flex;justify-content:space-between;gap:18px;margin:10px 0}input{accent-color:#ffc244}aside{pointer-events:none}</style><canvas></canvas><aside>SALT HALL　 /　 '+id+'　　 Click to look　 ·　 WASD walk　 ·　 L bounce　 ·　 P photo　 ·　 R reset</aside><details><summary>Ink studio</summary>'+panels+'</details><script>'+transformSync(js,{minify:true,format:'iife'}).code+'</script>'
 fs.writeFileSync('dist/'+id+'.html',html)
 spec.profiles[id]={bytes:Buffer.byteLength(html),gzip:gzipSync(html).length,sha256:hash(html)}
}
fs.writeFileSync('dist/'+(slice?'slice':'manifest')+'.json',JSON.stringify(spec,null,2))
