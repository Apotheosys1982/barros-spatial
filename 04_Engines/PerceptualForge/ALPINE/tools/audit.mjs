import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const ledger=JSON.parse(readFileSync('scope.json')),ids=new Set(),bad=[]
for(const [file,hash] of Object.entries(ledger.pinned)){
 try{
  if(createHash('sha256').update(readFileSync(file)).digest('hex')!==hash)bad.push(file+' stale')
 }catch{bad.push(file+' missing')}
}
let pending=0
for(const r of ledger.requirements){
 const k=r.RequirementId
 if(ids.has(k)||!ledger.inventory.includes(k))bad.push(k)
 ids.add(k)
 for(const file of [...r.ImplementationLocation,...r.EvidencePath])if(!ledger.pinned[file])bad.push(k+' '+file+' unpinned')
 if(r.VerificationStatus!=='Verified'||r.OutstandingWork){
   pending++;console.log(k,r.OutstandingWork)
 }
}
for(const k of ledger.inventory)if(!ids.has(k))bad.push(k+' missing')
console.log({pending,rows:ids.size,bad})
process.exitCode=bad.length?2:pending?1:0
