import {produce} from '../compile.js'
import {digest,json} from '../core/ir.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const results={}
for(let name of ['solace','continuity','courtyard']){
 const doc=json('scenes/'+name+'.json'),label='Parity-'+name,output='proof/'+label+'.html'
 assert(!fs.existsSync(output))
 const expected=digest(doc.id+'.html')
 let r=await produce(doc,{label,output})
 results[doc.id]={expected,rebuilt:r.output,ms:r.ms,changed:r.steps.filter(x=>!x.hit).map(x=>x.stage)}
 fs.writeFileSync('proof/parity.json',JSON.stringify(results,null,2))
 assert.equal(expected,r.output)
 fs.unlinkSync(output)
}
