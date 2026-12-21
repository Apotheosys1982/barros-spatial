import fs from 'node:fs'
const read=n=>fs.readFileSync(n,'utf8'),tab=JSON.parse(read('data/tabby.json')),names=['tabby','otter','hare']
const all=Object.keys(JSON.parse(read('study/gallery.json')))
let raw={}
for(const k of [...all,'west','rejected-bridge','rejected-door',...names,'geometry']){
 let png=names.includes(k)||k==='geometry',file='study/'+k+(png?'.png':'.jpg')
 if(!fs.existsSync(file))continue
 raw[k]='data:image/'+(png?'png':'jpeg')+';base64,'+fs.readFileSync(file).toString('base64')
}
const html=read('src/gallery.html').replace('/*SOURCE*/',JSON.stringify({raw,tab,all,names}))
fs.writeFileSync('dist/Gallery.html',html)
