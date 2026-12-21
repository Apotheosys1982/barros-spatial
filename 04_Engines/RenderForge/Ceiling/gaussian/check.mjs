// Early integration smoke using the unchanged Continuity canvas. No baseline files are modified.
import {offline,inject} from '../tests/browser.js'
import fs from 'node:fs'
await offline(async p=>{
 await inject(p,"import {gardenLayer} from './gaussian/runtime.js';window.rf.grove=gardenLayer(window.rf)")
 for(let mode of ['mesh','gaussian','hybrid']){
 const {stats,video}=await p.evaluate(mode=>{
  rf.grove.setMode(mode)
  rf.cam.position.set(.3,1.4,4.8)
  rf.cam.lookAt(0,2.2,15)
  rf.grove.update()
  rf.draw()
  return {stats:rf.grove.stats(),video:rf.gl.domElement.toDataURL('image/jpeg',.94).split(',')[1]}
 },mode)
 fs.writeFileSync('gaussian/proof/early-'+mode+'.jpg',Buffer.from(video,'base64'))
 console.log(stats)
 }
},'../V2/Continuity.html',960)
