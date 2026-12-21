import {produce} from './compile.js'
import {json} from './core/ir.js'
await produce(json('scenes/arroyo.json'),{preview:true,cache:'.quick',label:'Arroyo-preview'})
