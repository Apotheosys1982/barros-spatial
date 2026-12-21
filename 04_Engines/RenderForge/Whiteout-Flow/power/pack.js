// The sealed power bank is seen in a single constrained projection.
import * as T from 'three'
import art from './pack.webp'
export async function powerBank(root){
 const map=await new T.TextureLoader().loadAsync(art)
 map.colorSpace=T.SRGBColorSpace
 const ratio=map.image.width/map.image.height
 const g=new T.PlaneGeometry(ratio,1,18,36),v=g.attributes.position
 for(let i=0;i<v.count;i++){
  const x=v.getX(i)/ratio,y=v.getY(i)
  v.setZ(i,-.23*Math.max(0,x-.32)-.5*Math.max(0,y-.45))
 }
 g.computeVertexNormals()
 const m=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.65,depthTest:false,depthWrite:false})
 const o=new T.Mesh(g,m)
 o.renderOrder=3.8;o.name='Black pack';root.add(o)
 const d=.44*2*Math.tan(32*Math.PI/180)
 return (t,f)=>{
  o.visible=t>.176&&t<.526
  if(!o.visible)return false
  const {smoothstep:S}=T.MathUtils
  const slip=S(t,.32,.48),settle=S(t,.452,.526)
  const h=.396-.042*slip
  const x=f.x+.268+.05*slip,y=f.y-.246-.075*slip
  o.scale.setScalar(d*h)
  o.position.set(d*x,d*(.5-y),-.44)
  o.rotation.set(-.035,.05*slip,-.265+.12*slip)
  const edge=1.22+.125*Math.sin(t*16)
  m.color.setRGB(.77*edge,.87*edge,edge)
  m.opacity=1-settle
  return true
 }
}
