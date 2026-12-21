import * as T from 'three'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {aperture,planar} from '../core/optics.js'
// Exercise Three's actual Reflector math with a dry render pass. Project each
// real landmark in the virtual camera and compare with its geometric image.
const z=-2.576, mesh=new T.Mesh(new T.CircleGeometry(.429,64),new T.MeshStandardMaterial())
mesh.position.set(1.887,1.587,z);mesh.updateMatrixWorld()
const state={},shader={uniforms:{},fragmentShader:'#include <opaque_fragment>'}
planar(mesh,{resolution:768,smooth:true},state)(shader)
const box=new T.Box3().setFromObject(mesh),camera=new T.PerspectiveCamera(60,16/9,.035,225)
let reflected
const renderer={getRenderTarget(){return null},setRenderTarget(){},xr:{},autoClear:true,shadowMap:{},state:{buffers:{depth:{setMask(){}}}},render(s,c){reflected=c}}
const rows=[]
for(const [x,y,w,dx,dy,fov] of [[1.78,1.46,-.73,.46,-.31,75],[2.63,1.44,-1.24,.06,.04,63],[1.39,1.46,-1.28,0,0,65],[1.725,1.56,1.75,-.027,-.087,53],[2.4,1.27,-1.12,-.62,.25,58],[1.887,1.587,-1.20,1.13,0,50]]){
 camera.position.set(x,y,w);camera.lookAt(1.887+dx,1.587+dy,z)
 camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 mesh.onBeforeRender(renderer,null,camera,null,mesh.material)
 assert(shader.uniforms.rfActive.value>0)
 const mat=shader.uniforms.rfProject.value
 let worst=0,pair=0
 for(let ix=-2;ix<=2;ix++)for(let iy=-2;iy<=2;iy++){
  const anchor=new T.Vector3(ix*.147,iy*.147,0),world=mesh.position.clone().add(anchor)
  const direct=world.clone().project(camera)
  if(Math.abs(direct.x)>1||Math.abs(direct.y)>1)continue
  // Extend by one ray unit behind the plane then reflect to the front side.
  const real=world.clone().multiplyScalar(2).sub(camera.position);real.z=2*z-real.z
  const pixel=real.project(reflected)
  const sample=anchor.applyMatrix4(mat)
  assert(sample.x>=0&&sample.x<=1&&sample.y>=0&&sample.y<=1)
  assert(pixel.z>=-1&&pixel.z<=1)
  worst=Math.max(worst,Math.abs(sample.x-(pixel.x+1)*.5),Math.abs(sample.y-(pixel.y+1)*.5))
  pair++
 }
 const clipped=mesh.position.clone();clipped.z-=.20;clipped.project(reflected)
 assert(clipped.z< -1&&pair>0&&worst<1e-9)
 rows.push({camera:[x,y,w],fov,pair,worstUVError:worst,hiddenSideNDC:clipped.z,coverage:state.mirrorStats.coverage})
}
assert(rows.at(-1).pair<25)
camera.lookAt(0,3,2.9);camera.updateMatrixWorld()
assert.equal(aperture(camera,box,new T.Matrix4(),new T.Vector3()),1) // Behind-near fallback
// A narrow 15 degree vertical field, pointed 45 degrees in yaw. This
// reliably excludes the entire aperture without crossing the near plane.
camera.position.set(1.887,1.56,1.75);camera.lookAt(2.887,1.56,.75)
camera.fov=15;camera.updateProjectionMatrix();camera.updateMatrixWorld()
assert.equal(aperture(camera,box,new T.Matrix4(),new T.Vector3()),0)
state.disposeOptics()
fs.writeFileSync('optics/geometry.json',JSON.stringify({rows,limit:'Dry run of virtual projection and clip plane without GPU rasterization or scene occlusion.'},null,2))
console.table(rows)
