import {Scene} from 'three'
import {planBackyardPool} from '../src/pool-site.js'
import cfg from '../scenes/frontier-ground.json' with {type:'json'}
import {readFileSync,writeFileSync} from 'node:fs'
const {opening:{left,right,far,near},water}=planBackyardPool(cfg)
const output={}
for(const [k,f] of [['original','../../WorldForge/src/title-cats.js'],['expanded','../src/title-cats.js']]){
 const js=readFileSync(new URL(f,import.meta.url),'utf8').replaceAll("from './","from '../src/").replaceAll("from 'three'","from '"+import.meta.resolve('three')+"'").replace(/from '(\.\.?\/[^']+)'/g,(_,path)=>"from '"+new URL(path,import.meta.url).href+"'")
 const {createTitleCats}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
 const game=createTitleCats(new Scene(),()=>0,(x,z)=>x>left&&x<right&&z>far&&z<near?water:null)
 const metrics={};output[k]=metrics
 for(let i=0;i<12000;i++){
  game.show(i*.05,'classic')
  for(const {swimming,position:[x,y,z],coat} of game.actors){
   const item=metrics[coat]??={entries:0,wetSeconds:0,inside:false,deckDistance:1e4}
   item.deckDistance=Math.min(item.deckDistance,Math.hypot(x-8.05,z-1.45))
   if(swimming&&!item.inside)item.entries++
   if(swimming)item.wetSeconds+=.05
   item.inside=swimming
  }
 }
}
writeFileSync('evidence/title-actual.json',JSON.stringify(output));console.log(output)
