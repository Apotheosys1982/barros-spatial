import fs from 'node:fs'
import * as T from 'three'
const results={}
for(const [label,path] of Object.entries({baseline:'../WorldForge',revised:'.'})){
 const code=fs.readFileSync(path+'/src/title-cats.js','utf8')
 const courses=Function(code.slice(code.indexOf('const courses='),code.indexOf('const vector='))+';return courses')()
 results[label]=courses.map((points,i)=>{
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true),length=curve.getLength()
  const lanes=[curve, ...(code.includes('skipWater')?[new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(Math.abs(z-1)<5&&x>4?4.9:x,0,z< -11?Math.min(z,-16):z)),true)]:[])]
  let wet=0,active=false,entries=0,d=0
  for(let t=0;t<600;t+=.05){
   const {x,z}=lanes[lanes.length===1||Math.floor(d)%3===0?0:1].getPointAt(d%1)
   const yes=Math.abs(x)<4.4&&Math.abs(z+10.15)<4.15
   if(yes&&!active)entries++
   if(yes)wet+=.05
   active=yes;d+=.05*(yes?2.75:(i===0?3.7:3.4)+.88*Math.cos(t*.79+i))/length
  }
  return {coat:i?'classic':'lynx',entries,wet}
 })
}
console.log(JSON.stringify(results))
