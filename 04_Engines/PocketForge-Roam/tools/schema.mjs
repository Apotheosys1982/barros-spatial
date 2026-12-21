import {catalog,surfaces} from '../src/world.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {sha} from '../inherited/ir.js'
const type='object',string={type:'string'},id={type:'string',pattern:'^[a-zA-Z0-9_-]{1,72}$'},number={type:'number'},vec={type:'array',minItems:2,maxItems:2,items:number},range=(minimum,maximum)=>({type:'number',minimum,maximum}),list=items=>({type:'array',items}),size={type:'integer',minimum:3,maximum:81,not:{multipleOf:2}},asset={enum:Object.keys(catalog)}
const schema={
 $schema:'https://json-schema.org/draft/2020-12/schema',title:'PocketForge · PixelDiorama 1',type,required:['version','id','maps'],
 properties:{version:{const:1},id,name:string,profile:{const:'PixelDiorama'},assets:list(asset),start:id,goals:list({...list(string),minItems:2}),maps:{...list({$ref:'#/$defs/map'}),minItems:1}},
 $defs:{
 map:{type,required:['id','name','light','w','h','tiles','objects','spawn'],properties:{id,name:{...string,minLength:1},light:{enum:['morning','midday','golden','dusk','night','rain']},room:{type:'boolean'},w:size,h:size,tiles:list({$ref:'#/$defs/tile'}),objects:list({$ref:'#/$defs/placement'}),spawn:vec}},
 tile:{type,required:['kind','y'],properties:{kind:{enum:surfaces},y:range(-6,6),walk:{type:'boolean'}}},
 placement:{type,required:['id','asset','x','z','rotation','scale','radius'],properties:{id,asset,x:number,z:number,rotation:number,scale:range(.2,4),radius:{type:'number',minimum:0},label:string,text:string,again:string,to:id,arrive:vec,light:range(0,10),need:id,lock:string,grant:id,schedule:{...list(vec),minItems:1},agenda:list(string),action:{enum:['sit','bell','wheel']},note:{enum:[0,1,2]}}}
 }}
const manifest={profile:'PixelDiorama',surfaces,catalog:Object.fromEntries(Object.entries(catalog).map(([k,[category,radius]])=>[k,{category,radius,source:category==='Characters'?'src/sprites.js':'src/art.js'}])),inputs:{}}
for(let f of ['art/concepts.png','art/refined.png','data/characters.json','src/art.js','src/audio.js','src/sprites.js','inherited/ir.js','inherited/simulation-forge.js','node_modules/three/LICENSE'])manifest.inputs[f]=sha(readFileSync(f))
writeFileSync('data/world.schema.json',JSON.stringify(schema,null,2))
writeFileSync('data/manifest.json',JSON.stringify(manifest,null,2))
