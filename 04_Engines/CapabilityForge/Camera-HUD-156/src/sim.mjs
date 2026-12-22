import {build} from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await build({stdin:{contents:['state','competition','ghost','route','snow','female','rotation','hurdles','grind','duel'].map(n=>"export * from './lab/src/"+n+".js'").join('\n'),resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'local/sim.mjs'})
