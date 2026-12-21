import {digest} from '../inherited/ir.js'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {compile} from '../src/world.js'
const files=fs.readdirSync('data').filter(f=>/^(agent|edited|world|lab)\.json$/.test(f))
for(const f of files){const d=JSON.parse(fs.readFileSync('data/'+f));console.log(d.id,compile(d).maps.size,'areas')}
for(const name of ['Editor','Laboratory','Lanternwood','Gallery']){
 const file='dist/'+name+'.html';console.log(name,digest(file));if(/<(script|link) [^>]*?(src|href)=["']https?:/i.test(fs.readFileSync(file,'utf8')))throw Error(file+' remote dependency')
}
execFileSync('python3',['tools/art_gate.py','art.json','--through','5'],{stdio:'inherit'})
