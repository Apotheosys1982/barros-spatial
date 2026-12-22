import {bundle} from './tools/compile.mjs'
import fs from 'node:fs'
const license='/*!\n'+fs.readFileSync('../../WorldForge/node_modules/three/LICENSE','utf8')+'\n*/\n'
fs.writeFileSync('MotionForge.mjs',license+await bundle('src/motion.js',true))
if(fs.existsSync('src/app.js')){
 const awaited=license+await bundle("src/app.js")
 const html=fs.readFileSync('src/page.html','utf8').replace('/*CSS*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*APP*/',()=>(awaited))
 fs.writeFileSync('HumanFoundationLab.html',html)
}
