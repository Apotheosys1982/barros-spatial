import {finish} from './finish.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function retreat(scene,block){
  let seed=2203
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const mat=(color,roughness=.68,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
  const iron=mat(0x241e1b,.32,.63),gold=finish('brass',0xc39764),oak=finish('oak',0x966442),walnut=finish('oak',0x553724)
  const marble=finish('travertine',0xe9dac0),velvet=finish('linen',0x7f6755),linen=finish('linen',0xe9dbc6),ink=mat(0x231c1a),sage=finish('linen',0x455454)
  const stone=finish('stone',0x968375),leather=finish('leather',0x8f462b)
  const glass=new T.MeshPhysicalMaterial({color:0x99b4c6,metalness:0,ior:1.51,roughness:.045,specularIntensity:1,transparent:true,opacity:.13,depthWrite:false,side:T.FrontSide})
  const glow=mat(0xffdb98,.32,0,{emissive:0xffb967,emissiveIntensity:3})
  function tex(size,draw){
    const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'))
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
  }
  const floor=finish('floor',0xffffff)
  const shadow=new T.MeshBasicMaterial({map:tex(128,c=>{
    const g=c.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,'#120710cf');g.addColorStop(.65,'#10051060');g.addColorStop(1,'#10051000');c.fillStyle=g;c.fillRect(0,0,128,128)
  }),transparent:true,depthWrite:false})
  const bins=new Map(),slides=[],lamps=[]
  let target=null
  function put(g,m,x,y,z,rx=0,ry=0){
    if(target){
      const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);target.add(mesh);return
    }
    if(g.index)g=g.toNonIndexed()
    g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z)
    if(!bins.has(m))bins.set(m,[])
    bins.get(m).push(g)
  }
  function box(m,x,y,z,w,h,d,r=0,a=0){
    put(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,0,a)
  }
  function cyl(m,x,y,z,r,h,b=r){put(new T.CylinderGeometry(r,b,h,32),m,x,y,z)}
  function ring(m,x,y,z,r,t){put(new T.TorusGeometry(r,t,8,80),m,x,y,z,Math.PI/2)}
  function ao(x,z,w,d,y=.013){put(new T.PlaneGeometry(w,d),shadow,x,y,z,-Math.PI/2)}
  function bulb(x,y,z,power,reach){
    const l=new T.PointLight(0xffb664,power,reach,1.65);l.position.set(x,y,z);scene.add(l);lamps.push([l,power])
  }
  box(iron,0,-.34,12.875,20.12,.56,10.25)
  box(floor,0,-.028,10.875,20,.06,6.25)
  box(gold,0,.004,7.745,4,.009,.075)
  box(iron,0,3.916,7.712,4.09,.12,.184)
  for(const s of [-1,1])box(walnut,s*2.036,1.965,7.712,.104,3.93,.228)
  box(iron,0,4.19,10.875,20.65,.38,6.86)
  box(walnut,0,3.98,10.875,20,.04,6.25)
  for(let i=-5;i<=5;i++){
    const x=i*1.98
    box(oak,x,3.91,10.87,.13,.13,6.22)
    box(gold,x,3.84,10.87,.014,.014,6.22)
  }
  for(let i=0;i<4;i++)box(oak,0,3.916,7.88+i*1.99,19.9,.114,.092)
  for(let y of [.03,3.885]){
    box(iron,0,y,14,20,.058,.19)
    box(gold,0,y,13.899,20,.014,.022)
    for(let s of [-1,1])box(iron,s*9.96,y,10.86,.14,.058,6.2)
  }
  const silk=linen.clone();silk.side=T.DoubleSide;silk.transparent=true;silk.opacity=.87
  for(let s of [-1,1])for(const [x,w] of [[9.35,.87],[4.25,.64],[2.15,.72]]){
    const g=new T.PlaneGeometry(w,3.8,96,28),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)/w+.5,v=.5-p.getY(i)/3.8,r=u*Math.PI*13
      p.setXYZ(i,p.getX(i)*(1+.22*v),p.getY(i)+.012*v*Math.cos(r),.085*Math.sin(r+v*.7*Math.sin(r*.14))+.013*Math.sin(2*r)+.04*v*v)
    }
    g.computeVertexNormals();put(g,silk,s*x,1.93,13.71)
  }

  for(const s of [-1,1]){
    box(ink,s*6,2,7.78,8,4,.14);block(s*6,7.78,8,.14)
    if(s>0)for(let i=0;i<57;i++)box(i%3?oak:walnut,s*(2.08+i*.14),2,7.87,.115,4,.08)
    box(walnut,s*6,3.76,7.94,8,.034,.045)
    box(gold,s*2.02,2,7.95,.08,4,.12)
    block(s*10,12.87,.12,10.3)
    block(s*5.8,14,8.4,.08)
    box(glass,s*9.98,2,10.9,.02,4,6.2)
    box(glass,s*5.8,2,14,8.4,4,.02)
    for(let i=0;i<=4;i++){
      box(iron,s*10,2,7.8+i*1.55,.1,4,.07)
      box(iron,s*(1.6+i*2.1),2,14,.075,4,.12)
    }
    // Captive glazing beads, paired EPDM seals and bolted bronze shoes
    for(let i=0;i<=4;i++){
      const x=s*(1.6+i*2.1),z=7.8+i*1.55
      for(const edge of [-1,1]){
        box(ink,x+.043*edge,2,13.978,.014,3.88,.036)
        box(ink,s*9.957,2,z+.04*edge,.037,3.88,.012)
      }
      for(const y of [.149,3.726]){
        box(iron,x,y,13.921,.114,.182,.036,.006)
        for(const edge of [-1,1])put(new T.CylinderGeometry(.007,.007,.005,6),gold,x+.035*edge,y,13.902,Math.PI/2)
      }
    }
    box(oak,s*5.8,.063,13.867,8.4,.038,.078,.006)
    box(walnut,s*5.8,3.84,13.85,8.4,.105,.14)
    for(let j=0;j<=4;j++){
      box(gold,s*(1.6+j*2.1),2,13.935,.023,3.82,.018)
      box(gold,s*9.944,2,7.8+j*1.55,.021,3.82,.025)
    }
    box(iron,s*10,.55,16,.055,1.1,.055)
    box(glass,s*10,.54,16,.025,1.08,4)
    box(gold,s*10,1.09,16,.055,.045,4)
    target=new T.Group();scene.add(target);slides.push([target,s])
    box(glass,0,1.98,14.1,1.57,3.93,.025)
    for(const k of [-1,1])box(iron,k*.78,2,14.1,.056,4,.08)
    for(let dir of [-1,1]){
      cyl(gold,-s*.63,1.18,14.1+dir*.087,.017,.68)
      for(let y of [.905,1.455])box(gold,-s*.63,y,14.1+dir*.044,.03,.03,.089)
    }
    box(iron,0,.058,14.1,1.56,.08,.07)
    target=null
  }
  block(0,18,20,.09)
  for(let x=-10;x<=10;x+=2)box(iron,x,.55,18,.04,1.1,.05)
  box(glass,0,.54,18,20,1.08,.025);box(gold,0,1.1,18,20,.04,.055)
  for(let i=0;i<20;i++)box(i%4?oak:walnut,0,-.03,14.1+.2*i,20,.06,.194)
  box(glow,0,-.23,18.01,20,.045,.025)
  // A cluster of asymmetric mouth-blown opal glass pendants
  const shade=marble.clone()
  shade.emissive.set(0xffaf56);shade.emissiveMap=shade.map
  for(const [x,z,h,r] of [[-7.15,10.83,2.81,.34],[-6,11.44,3.04,.55],[-4.85,10.83,2.74,.34],[5.94,11.3,3.02,.35]]){
    cyl(gold,x,3.855,z,.094,.06)
    cyl(iron,x,(3.85+h)/2,z,.006,3.85-h)
    const profile=[[0,-.53],[.35,-.5],[.64,-.4],[.88,-.22],[1,0],[.98,.027],[.74,.038],[0,.035]].map(([a,b])=>new T.Vector2(a*r,b*r))
    put(new T.LatheGeometry(new T.SplineCurve(profile).getPoints(40),48),shade,x,h,z)
    cyl(gold,x,h+.08*r,z,r*.13,.09)
    ring(gold,x,h+.009,z,r*.99,.009)
  }
  bulb(-5.9,2.28,11.1,3.25,5.9);bulb(5.94,2.66,11.3,6.7,6)
  // Fireplace wall with recessed firebox, continuous hearth, honed stone slab joints
  block(-6,8.26,7.65,.76)
  box(iron,-6,1.86,8.03,3.27,3.71,.31)
  box(stone,-6,.185,8.32,3.53,.36,.91,.02)
  box(iron,-6,.397,8.41,2.65,.075,.56)
  for(let s of [-1,1]){
    box(stone,-6+s*1.455,.805,8.29,.35,.87,.6,.01)
    box(stone,-6+s*.82,2.565,8.29,1.63,2.63,.6,.012)
    box(gold,-6+s*1.277,.8,8.573,.016,.85,.033)
  }
  box(walnut,-6,1.328,8.6,3.57,.136,.37,.012)
  // Suspended armillary dial. Azimuth scale, oblique ecliptic and turned hub.
  const hubY=2.61
  for(const r of [.241,.486,.64,.676])put(new T.TorusGeometry(r,.007,8,96),gold,-6,hubY,8.667)
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36,h=i%6?.021:.088
    put(new T.BoxGeometry(i%6?.005:.012,h,.01).rotateZ(a),gold,-6-(.64-h/2)*Math.sin(a),hubY+(.64-h/2)*Math.cos(a),8.666)
  }
  for(const a of [.39,1.96]){
    put(new T.BoxGeometry(1.37,.013,.012).rotateZ(a),gold,-6,hubY,8.681)
    put(new T.TorusGeometry(.61,.008,8,96).scale(1,.42,1).rotateZ(a),gold,-6,hubY,8.68)
  }
  put(new T.CylinderGeometry(.067,.067,.12,32),iron,-6,hubY,8.641,Math.PI/2)
  put(new T.SphereGeometry(.059,32,20),gold,-6,hubY,8.697)
  for(const s of [-1,1]){
    box(iron,-6+s*1.198,1.208,8.391,.146,.071,.445,.009)
    box(gold,-6+s*1.198,1.24,8.455,.156,.026,.494,.005)
    box(iron,-6+s*1.198,1.174,8.57,.136,.171,.04,.007)
  }
  box(iron,-6,.508,8.573,2.45,.151,.035,.008)
  box(gold,-6,.58,8.574,2.45,.008,.041)
  for(let j=0;j<46;j++)box(ink,-7.125+.05*j,.503,8.592,.036,.065,.004)
  const ember=new T.MeshBasicMaterial({color:new T.Color(0xff6824).multiplyScalar(3)})
  const flame=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform float t;
    void main(){
      float x=u.x*56.+sin(u.y*4.-t*3.+u.x*13.)*u.y*3.;
      float h=.46+.13*sin(x+t*3.)+.12*sin(x*2.77-t*4.)+.07*sin(x*7.+t*6.)+.1*sin(x*.45+t*2.);
      float f=1.-smoothstep(h*.24,h,u.y);
      gl_FragColor=vec4(2.8,.46+f*.6,.032,f*f);
    }`})
  for(let i=0;i<88;i++)put(new T.IcosahedronGeometry(.034+rand()*.045,0),rand()>.54?iron:ember,-7.17+rand()*2.34,.47,8.31+rand()*.22)
  put(new T.PlaneGeometry(2.29,.706),flame,-6,.81,8.4)
  const fire=new T.PointLight(0xff7221,3,4);fire.position.set(-6,.72,8.75);scene.add(fire)
  // Individually bound books and built-in cupboards
  const bindings=[ink,leather,sage,velvet,linen,mat(0x583c39),mat(0x433529)]
  for(const x of [-8.62,-3.38]){
    box(walnut,x,1.94,7.99,1.92,3.87,.23)
    for(let s of [-1,1]){
      box(oak,x+s*.955,1.94,8.26,.072,3.88,.65)
      box(oak,x+s*.454,.4,8.31,.903,.728,.49,.009)
      const cx=x+s*.454
      for(let a of [-1,1]){
        box(walnut,cx+.405*a,.4,8.565,.038,.65,.021)
        box(walnut,cx,.4+.306*a,8.565,.772,.038,.021)
        box(iron,x+s*.088,.555+a*.074,8.579,.028,.019,.054)
      }
      cyl(gold,x+s*.088,.555,8.608,.009,.188)
    }
    for(let k=0;k<6;k++){
      const y=.776+k*.524
      box(oak,x,y,8.32,1.85,.047,.513)
      box(gold,x,y,8.579,1.84,.005,.01)
      box(glow,x,y-.026,8.511,1.78,.009,.013)
      if(k===3||k===1){
        const s=x<-6?-1:1
        const cx=x+s*(k===3?.24:-.24)
        cyl(gold,cx,y+.06,8.33,.132,.05)
        cyl(gold,cx,y+.132,8.33,.018,.12)
        put(new T.TorusGeometry(.18,.009,8,36),gold,cx,y+.266,8.33)
        put(new T.TorusGeometry(.179,.007,8,36),gold,cx,y+.266,8.33,.8,.91)
        if(s>0)put(new T.SphereGeometry(.147,24,18),marble,cx,y+.266,8.33)
        for(let i=0;i<3;i++)box(bindings[i+1],x-s*(k===3?.48:-.48),y+.059+i*.072,8.33,.47,.07,.33,.009,i*.063)
        continue
      }
      let offset=-.89
      for(let j=0;j<26;j++){
        if(j===8)offset+=.18+rand()*.27
        const w=.031+rand()*.056,h=.21+rand()*.198
        if(offset+w>.88)break
        const xx=x+offset+w*.5,z=8.295+rand()*.058
        const binding=bindings[Math.floor(rand()*bindings.length)],cy=y+.024+h/2
        box(marble,xx,cy,z,w-.006,h-.008,.266)
        for(const edge of [-1,1])box(binding,xx+edge*(w-.003)/2,cy,z,.003,h,.273)
        // Rounded cloth spine spans both cover boards
        put(new T.CylinderGeometry(w*.5,w*.5,h,10,1,false,-Math.PI/2,Math.PI).scale(1,1,.016/w),binding,xx,cy,z+.133)
        if(rand()>.28)for(let band of [.18,.79,.85])box(gold,xx,y+.024+h*band,z+.142,w*.74,.003,.005)
        offset+=w+.004
      }
    }
    bulb(x,2.22,8.87,1.04,2.42)
  }
  // Sleeping suite and library
  box(velvet,5.9,.87,8.07,3.38,1.74,.24,.11)
  block(5.9,9.43,3,2.72);ao(5.9,9.43,4.5,4)
  box(walnut,5.9,.25,9.5,3,.46,2.66,.065)
  box(linen,5.9,.62,9.5,2.94,.41,2.57,.16)
  box(sage,5.9,.801,10.1,3.03,.18,1.48,.085)
  for(const s of [-1,1]){
    box(linen,5.9+s*.686,.919,8.69,1.23,.26,.69,.13)
    const x=5.9+s*1.99
    box(walnut,x,.31,8.56,.68,.57,.71,.024)
    box(marble,x,.636,8.56,.735,.056,.77,.017)
    for(const y of [.22,.48])box(oak,x,y,8.916,.645,.248,.036,.01);block(x,8.56,.69,.74)
    cyl(gold,x,.86,8.56,.026,.4);cyl(glow,x,1.08,8.56,.155,.31,.215)
  }
  for(let k=0;k<9;k++)box(velvet,5.9+(k-4)*.366,.948,8.217,.36,1.47,.105,.05)
  for(let s of [-1,1]){
    box(linen,5.9+s*.695,1.078,8.71,1.04,.22,.51,.106,s*.09)
    bulb(5.9+s*1.99,1.28,8.89,1.8,2.64)
    for(let y of [.22,.48])box(gold,5.9+s*1.99,y,8.94,.21,.016,.05)
  }
  const blanket=new T.PlaneGeometry(3.47,.78,88,42),points=blanket.attributes.position
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i)
    points.setXYZ(i,T.MathUtils.clamp(x,-1.54,1.54),y,.017*Math.sin(28*x+y*2)+.007*Math.sin(x*51)-Math.max(0,Math.abs(x)-1.54))
  }
  blanket.computeVertexNormals();put(blanket,velvet,5.9,.94,10.37,-Math.PI/2)
  for(const x of [-7,7]){
    ao(x,15.7,5,1.45);block(x,15.7,3,.72)
    box(iron,x,.2,15.7,2.64,.39,.5)
    box(oak,x,.44,15.7,3,.13,.72,.055)
    box(glow,x,.34,15.443,2.6,.024,.018)
  }
  for(const [material,list] of bins){
    const mesh=new T.Mesh(mergeGeometries(list),material)
    mesh.receiveShadow=mesh.castShadow=!material.transparent&&material!==glow
    scene.add(mesh)
  }
  return ({lights,door,time})=>{
    shade.emissiveIntensity=lights?1.0:0;flame.uniforms.t.value=time;fire.intensity=3.3+.26*Math.sin(time*11)+.28*Math.sin(time*21)
    slides.forEach(([m,s])=>m.position.x=s*(.8+door*1.65))
    glow.emissiveIntensity=lights?1.4:0
    glow.color.set(lights?0xffdb98:0x56412b)
    lamps.forEach(([l,p])=>l.intensity=lights?p:0)
  }
}
