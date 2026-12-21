import * as T from 'three'
// Bounded optical falloff in screen-facing space. No full-frame blur pass.
export function radiance(scene,foreground=false){
 const glow=new T.Sprite(new T.SpriteMaterial({map:falloff(),blending:T.AdditiveBlending,depthTest:!foreground,depthWrite:false,transparent:true,color:0x39c9ff}))
 glow.renderOrder=foreground?4.8:2
 glow.visible=false;scene.add(glow)
 return glow
}
let texture
function falloff(){
 if(texture)return texture
 const n=96,data=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
  const d=Math.hypot((i%n+.5)/n-.5,(Math.floor(i/n)+.5)/n-.5)*2
  data.set([255,255,255,Math.round(255*Math.max(0,1-d)**2.75)],4*i)
 }
 texture=new T.DataTexture(data,n,n);texture.magFilter=T.LinearFilter;texture.needsUpdate=true
 return texture
}
