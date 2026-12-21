import {crown,orchard} from './tree.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const path=new URL('./',import.meta.url),pack=JSON.parse(readFileSync(new URL('crown.json',path)))
const capture=JSON.parse(readFileSync(new URL('proof/capture.json',path)))
const raw=Buffer.from(pack.data,'base64')
assert.equal(createHash('sha256').update(raw).digest('hex'),capture.hash)
assert(pack.cells===capture.cells&&raw.length===pack.cells*10)
assert(capture.shared>=.4*pack.cells&&capture.cameras.length===6)
assert(capture.peakError<=pack.span/(2*255))
const template=crown(),fringe=crown(true),layout=orchard()
const before=new Set()
const key=(geom,i)=>geom.attributes.position.array.subarray(i*3,i*3+3).join(',')
for(let i=0;i<template.attributes.position.count;i++)before.add(key(template,i))
for(let i=0;i<fringe.attributes.position.count;i++)assert(before.has(key(fringe,i)))
assert.equal(layout.length,32)
let closest=Infinity
for(const p of layout)closest=Math.min(closest,Math.max(Math.abs(p.x)-9,Math.abs(p.z-3.5)-9.5)-p.size*.054)
assert(closest>1)
const summary={packedVersion:pack.v,calibration:capture.hash,sampleCount:capture.count,sharedCells:capture.shared,meshTriangles:template.index.count/3,fringeTriangles:fringe.index.count/3,fringeSubset:true,minTrunkClearanceMetres:closest}
console.log(summary)
writeFileSync(new URL('proof/verification.json',path),JSON.stringify(summary,null,2))
