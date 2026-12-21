import {build} from 'esbuild'
import fs from 'node:fs'
for(const [entry,name] of Object.entries({lab:'Laboratory',app:'Lanternwood',editor:'Editor'})){
 if(!fs.existsSync('src/'+entry+'.js')||process.argv[2]&&process.argv[2]!==entry)continue
 const {outputFiles}=await build({entryPoints:['src/'+entry+'.js'],bundle:true,minify:true,write:false,loader:{'.png':'dataurl','.css':'text'},target:'es2021'})
 const license=fs.readFileSync("THREE-LICENSE.txt","utf8")
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>'+name+' · PocketForge</title><body><!-- '+license+' --><script>'+outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body></html>'
 fs.writeFileSync('dist/'+name+'.html',html);console.log(name,html.length)
}
