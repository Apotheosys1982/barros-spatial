import fs from 'node:fs'
import {transformSync} from '../WorldForge/node_modules/esbuild/lib/main.js'
import {gzipSync,brotliCompressSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const read=f=>fs.readFileSync(f,'utf8'),S=JSON.parse(read(process.argv[2]||'scene.json'))
const [w,h,d]=S.hall,[a,b]=S.pool
if(!(S.units==='m'&&S.axes==='RH Y-up'&&a>1&&w-a>=3&&h>=7&&b>=8&&d>b+2+.36*S.stairs&&Number.isInteger(S.stairs)&&S.stairs>0&&S.seed>0&&S.sun[0]>0&&S.spawn.length===5&&S.materials.length===8&&S.debris>=0&&S.interaction.includes('walk')))throw Error('Invalid hall specification')
let report={}
for(let id of ['Micro','Fidelity']){
 let high=id==='Fidelity'
 let shader=read('fragment').replace('//DETAIL',high?read('detail'):'').replace('//SHAFTS',high?read('shafts'):'').replace('SUN','vec3('+S.sun+')').replaceAll('WIDTH',w.toFixed(4)).replace('DEPTH',d.toFixed(4)).replace('POOL',a.toFixed(4))
 let gl=s=>JSON.stringify(s.replace(/\s+/g,' ').replace('es ','es\n'))
 let src='const begin=performance.now(),SCENE='+JSON.stringify(S)+',AUDIO='+S.sound+',VERT='+gl(read('vertex'))+',FRAG='+gl(shader)+';'+(S.sound?read('sound.js'):'')+read('runtime.js')
 let html=s=>'<!doctype html><meta charset=utf-8><title>'+S.title+' · '+id+'</title><style>body{margin:0;background:black}canvas{display:block}aside{position:fixed;bottom:22px;left:24px;color:white;font:13px system-ui;text-shadow:0 1px 4px black;background:#102226bf;border-radius:6px;padding:10px 15px;pointer-events:none}</style><canvas></canvas><aside>'+S.title+'　 /　'+id+'　　 Click to look + listen　 ·　 WASD walk　 ·　 L bounce　 ·　 P photo　 ·　 R reset</aside><script>'+s+'</script>'
 let raw=html(src),buf=Buffer.from(html(transformSync(src,{minify:true,format:'iife'}).code)),path='dist/'+id
 fs.writeFileSync(path+'.html',buf);fs.writeFileSync(path+'.html.gz',gzipSync(buf));fs.writeFileSync(path+'.html.br',brotliCompressSync(buf))
 execFileSync('python3',['-c','import zipfile,sys;p=sys.argv[1];zipfile.ZipFile(p+".zip","w").writestr(zipfile.ZipInfo("index.html"),open(p+".html","rb").read(),zipfile.ZIP_DEFLATED,9)',path])
 let sizes={raw:Buffer.byteLength(raw),html:buf.length,zip:fs.statSync(path+'.zip').size,gzip:gzipSync(buf).length,br:brotliCompressSync(buf).length}
 report[id]={sizes,external:0,sha256:createHash('sha256').update(buf).digest('hex'),passes:Object.fromEntries(Object.entries(sizes).map(([k,v])=>[k,S.budgets.filter(b=>b*1024>=v)]))}
 console.log(id,sizes)
}
fs.writeFileSync('dist/manifest.json',JSON.stringify(report,null,2))
