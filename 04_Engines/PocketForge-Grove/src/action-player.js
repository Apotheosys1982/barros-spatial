import * as T from 'three'
import png from '../art/pip-actions.png'
import {frameW,frameH,cell,clips} from './motion.js'

// Swap Pip's complete sprite, including the shadow proxy. No equipment plane.
const sheet=new Image()
sheet.src=png
export function actionPlayer(scene,pip){
 const tex=new T.Texture(sheet)
 tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.NearestFilter
 const ready=()=>{tex.repeat.set(frameW/sheet.naturalWidth,frameH/sheet.naturalHeight);tex.needsUpdate=true}
 if(sheet.naturalWidth)ready();else sheet.addEventListener('load',ready,{once:true})
 const geo=new T.PlaneGeometry(frameW/48,frameH/48).translate(0,(74-frameH/2)/48,0)
 const mat=pip.body.material.clone();mat.map=mat.emissiveMap=tex
 const ink=pip.proxy.material.clone();ink.map=tex
 const cel=new T.Mesh(geo,mat),shadow=new T.Mesh(geo,ink)
 cel.name='Pip • whole action cel';shadow.name='Pip • action shadow'
 cel.receiveShadow=true;shadow.castShadow=true
 scene.add(cel,shadow)
 return a=>{
  const show=!!a&&!!sheet.naturalWidth
  pip.body.visible=!show;cel.visible=show
  shadow.visible=show&&pip.proxy.visible
  if(!show)return
  pip.proxy.visible=false
  const [x,y]=cell(a.clip,a.facing,a.frame)
  tex.offset.set(x/sheet.naturalWidth,1-(y+frameH)/sheet.naturalHeight)
  cel.userData.clip=clips[a.clip];cel.userData.frame=a.frame
  for(const [obj,src] of [[cel,pip.body],[shadow,pip.proxy]]){
   obj.position.copy(src.position);obj.quaternion.copy(src.quaternion);obj.scale.copy(src.scale)
  }
 }
}
