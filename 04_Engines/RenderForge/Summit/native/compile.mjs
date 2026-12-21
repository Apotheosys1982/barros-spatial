import {runClang} from '@yowasp/clang'
import fs from 'node:fs'
const src=fs.readFileSync('ridge.cpp','utf8')
const files=await runClang(['clang++','-O3','-nostdlib','-Wl,--no-entry','-Wl,--export=generate','-Wl,--export=buffer','-Wl,--strip-all','ridge.cpp','-o','ridge.wasm'],{'ridge.cpp':src})
fs.writeFileSync('ridge.wasm',files['ridge.wasm'])
