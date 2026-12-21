// Vesper suite • dimensions in metres. See surface/interior/refined.png.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {finishInk} from './surface.js'

const {PI:pi,cos,sin,abs,sqrt,exp,max,min}=Math, V=T.Vector3
const mix=(a,b,u)=>a+(b-a)*u

export function interior(scene,block){
 const walnut=finishInk('walnut'),grain=finishInk('walnut',0xffffff,3,1)
 const gold=finishInk('bronze'),edge=finishInk('bronze',0xffdb91,3,1)
 const shade=finishInk('metal',0x776254),petrol=finishInk('textile',0x316b7a,3,11)
 const linen=finishInk('textile',0xfffdf9,27,19),sateen=finishInk('textile',0xf9f3ec,10,5)
 const cover=finishInk('textile',0x3b6e7b,23,13),wool=finishInk('textile',0xd8ccc2,21,15)
 const braid=finishInk('textile',0xffce72,18,1),border=finishInk('ornament',0xc9a287,21,1)
 const opal=new T.MeshStandardMaterial({color:0xffe9ce,roughness:.3,emissive:0xff9636})
 const cove=new T.MeshStandardMaterial({color:0xb97937,roughness:.5,emissive:0xff9b45})
 const lights=[],batch=new Map()
 for(const m of [petrol,cover,linen])m.side=T.DoubleSide
 function add(m,g,x=0,y=0,z=0){
   if(!batch.has(m))batch.set(m,[])
   batch.get(m).push(g.translate(x,y,z))
 }
 function commit(name){
   const group=new T.Group()
   group.name=name
   for(const [m,items] of batch){
     const mesh=new T.Mesh(mergeGeometries(items.map(g=>g.index?g:g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i)))),m)
     mesh.receiveShadow=mesh.castShadow=m!==opal&&m!==cove&&!m.transparent
     group.add(mesh)
   }
   batch.clear()
   scene.add(group)
 }
 function box(m,x,y,z,w,h,d,r=0,angle=0){
   add(m,(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)).rotateY(angle),x,y,z)
 }
 function cord(m,f,n,r){
   const path=new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>f(i/n)))
   add(m,new T.TubeGeometry(path,n,r,6))
 }
 function patch(m,nu,nv,f){
   const g=new T.PlaneGeometry(1,1,nu,nv),{position:p,uv}=g.attributes
   for(let i=0;i<p.count;i++){
     const v=f(uv.getX(i),uv.getY(i))
     p.setXYZ(i,v.x,v.y,v.z)
   }
   g.computeVertexNormals()
   add(m,g)
 }
 function drum(m,x,z,b,t,r,rTop=r){
   const drum=new T.CylinderGeometry(rTop,r,t-b,64)
   if(m===grain){
     drum.rotateY(pi)
     const uv=drum.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*.287,uv.getX(i)*3)
   }
   add(m,drum,x,(b+t)*.5,z)
 }
 function ring(m,x,y,z,r,t){add(m,new T.TorusGeometry(r,t,8,64).rotateX(pi/2),x,y,z)}

 // Sleeper, separate back and shaped shadow plinth. True plan radii
 // run through the full cabinet height, with a second small lip radius.
 const x0=5.9
 block(x0,9.43,3,2.72)
 function plinth(m,w,d,b,t,r){
   const outline=new T.Shape(),a=w/2-r,c=d/2-r
   ;[[a,c],[-a,c],[-a,-c],[a,-c]].forEach(([x,z],i)=>outline.absarc(x,z,r,i*pi/2,(i+1)*pi/2))
   outline.closePath()
   const g=new T.ExtrudeGeometry(outline,{depth:t-b-.01,bevelThickness:.005,bevelSize:.005,bevelSegments:2,curveSegments:8})
   if(m===walnut){
     const uv=g.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*1.3,uv.getX(i)*1.35)
   }
   g.rotateX(-pi/2)
   add(m,g,x0,b+.005,9.5)
 }
 plinth(shade,2.86,2.53,.021,.064,.14)
 plinth(gold,2.98,2.64,.061,.131,.19)
 plinth(walnut,3,2.66,.131,.396,.2)
 plinth(gold,2.996,2.656,.393,.411,.197)
 box(sateen,x0,.592,9.495,2.89,.383,2.52,.145)
 // Padded sunburst, pressed radial seams terminate at individually rolled caps.
 for(let j=-7;j<=7;j++){
   function flute(u,v){
     const a=pi*(j+.5-u)/15,arc=sin(pi*u),r=mix(.06,1.535+.076*sqrt(max(0,arc)),v)
     return new V(6+r*1.035*sin(a),.486+r*cos(a),8.06+(.047+.089*arc**.58)*(.75+.25*v)-.044*v**21)
   }
   patch(petrol,16,24,flute)
   cord(braid,t=>flute(t,1),20,.009)
   cord(braid,t=>flute(0,t),15,.006)
   if(j===7)cord(braid,t=>flute(1,t),15,.006)
   for(const edge of [0,1])patch(petrol,20,2,(u,v)=>{
     const p=edge?flute(u,1):flute(0,u)
     p.z=mix(7.951,p.z,v)
     return p
   })
 }
 // A pillow is two tensioned shells with a pressed perimeter and turned welt.
 function sham(m,x,y,z,w,h,thick,yaw,lean){
   function form(u,v,sign){
     const a=2*u-1,b=2*v-1
     const stretch=max(0,(1-a*a)*(1-b*b))
     const t=stretch**.32
     const crease=sin(18*a+2*b)*sin(31*a-4*b)*abs(b)**3+sin(13*b+a)*sin(22*b-a*3)*abs(a)**4
     const p=new V(a*w*(.473+.023*b*b)+.009*cos(5*b+x)+.005*sin(11*b+x+sin(13*b))*abs(a)**6,b*h*(.47+.035*a*a)-.022*sin(4*a+x),sign*(.001+.5*thick*t+.049*crease*t))
     return p.applyEuler(new T.Euler(-lean,yaw,.024*sin(x*4))).add(new V(x,y,z))
   }
   for(const sign of [1,-1])patch(m,64,36,(u,v)=>form(sign>0?u:1-u,v,sign))
   for(const h of [0,1]){
     cord(m,t=>form(t,h,1),36,.005)
     cord(m,t=>form(h,t,1),20,.005)
   }
 }
 for(const s of [-1,1])sham(sateen,x0+s*.634,1.061+.014*s,8.578+s*.018,1.302,.629,.4,-s*.071,.41)
 sham(petrol,x0,.978,8.86,.97,.367,.263,.042,.22)

 // Sheet coordinates follow the bent side and foot hems. The chevron
 // counterpane is sampled in the same cloth space, above the linen.
 function wrap(q,r){
   const a=min(pi/2,q/r),fall=max(0,q-pi*r/2)
   return [r*sin(a)+fall*.178,r*(1-cos(a))+fall,a]
 }
 function drape(x,z,lift=0){
   const sx=max(0,abs(x)-1.36),sz=max(0,z-10.667)
   const [dx,dy,ax]=wrap(sx,.125),[dz,drop,az]=wrap(sz,.157)
   const folds=.017*sin(23*x+z*8)+.009*sin(53*x-4*z)+.005*cos(34*x+8*z)
   const side=.023*sin(z*19+x*5)+.016*sin(31*z-7*x)
   const tension=lift>0?.31:1
   const y=.872+tension*(.018*sin(x*8+z*4)+.011*sin(.86*x+z*13)+folds*.41)+.048*exp(-((z-9.24)**2)/.02)
   const sag=max(dy,drop)+.07*min(dy,drop)
   const X=min(1.36,abs(x))+dx+(lift+side)*sin(ax)+.052*drop*sin(ax)
   return new V(x0+Math.sign(x)*X,y-sag+lift*cos(ax)*cos(az)+tension*(side*sx*.93+folds*sz),
    min(10.667,z)+dz+(lift+folds*.75)*sin(az)+.03*dy*sin(az))
 }
 function duvet(u,v){
   const x=(u-.5)*4.33
   return drape(x,mix(11.238+.08*(abs(x)/2.165)**7+.008*sin(13*x),8.31+.019*cos(x*6),v))
 }
 patch(linen,150,94,duvet)
 cord(sateen,t=>duvet(t,0),116,.009)
 function runner(u,v){
   const x=(u-.5)*3.69
   const drift=abs(x)*.394
   const z=mix(11.31-drift,9.594+.035*sin(x*3),v)
   const rows=sin((z+.394*abs(x)-11.31)*pi/.125)
   return drape(x,z,.039+.023*abs(rows)**.53)
 }
 patch(cover,174,150,runner)
 const tack=finishInk('textile',0x1b343a)
 for(let j=1;j<=7;j++){
   const z=11.31-j*.125
   cord(tack,t=>{
     const x=(t-.5)*3.694
     return drape(x,z-.394*abs(x),.047)
   },134,.0023)
 }
 for(const side of [0,1]){
   cord(braid,t=>runner(t,side),160,.009)
   cord(braid,t=>runner(side,t),50,.008)
 }
 // Rug and weighted borders underneath the plinth.
 box(wool,x0,.012,10.4,4.64,.018,2.83,.006)
 for(const s of [-1,1]){
   const end=10.4+s*1.323
   box(border,x0,.022,end,4.56,.003,.101)
   box(border,x0+s*2.228,.022,10.4,2.542,.003,.102,0,pi/2)
   box(petrol,x0,.022,10.4+s*1.237,4.273,.003,.015)
   box(petrol,x0+s*2.143,.022,10.4,.015,.003,2.49)
 }
 const data=new Uint8Array(128*128*4)
 for(let i=0;i<128*128;i++){
   const x=(i%128-63.5)/64,z=((i>>7)-63.5)/64
   data[i*4+3]=193*max(0,1-(x**8+z**8)**.25)**1.7
 }
 const tex=new T.DataTexture(data,128,128)
 tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 const contact=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
 add(contact,new T.PlaneGeometry(4.46,3.68).rotateX(-pi/2),x0,.026,9.5)
 // Match the stepped lamps to the existing spun copper reading lights.
 for(const s of [-1,1]){
   const x=x0+s*1.99,z=8.56
   block(x,z,.69,.74)
   add(contact,new T.PlaneGeometry(1.02,1.02).rotateX(-pi/2),x,.006,z)
   drum(shade,x,z,.003,.655,.322)
   for(const y of [.062,.351])drum(grain,x,z,y,y+.284,.344)
   for(const y of [.063,.636,.661])ring(gold,x,y,z,.343,.004)
   drum(walnut,x,z,.638,.662,.344)
   for(let j=-2;j<=2;j++){
     const a=.405*s+j*.091
     drum(gold,x+.344*sin(a),z+.344*cos(a),.061,.66,.011)
   }
   for(const [b,t,r,q] of [[.662,.678,.155,.155],[.678,.739,.137,.137],[.739,.849,.104,.083],[.849,.875,.106,.106]])
     drum(gold,x,z,b,t,r,q)
   drum(opal,x,z,.875,1.243,.093)
   for(let i=-2;i<=2;i++){
     const y=1.06+i*.077,r=.221-.039*abs(i)
     drum(opal,x,z,y-.042,y+.042,r-.045)
     add(opal,new T.TorusGeometry(r-.045,.045,16,60).rotateX(pi/2),x,y,z)
   }
   drum(opal,x,z,1.243,1.273,.066,.061)
   drum(gold,x,z,1.273,1.281,.031)
   const bulb=new T.PointLight(0xffb664,1.55,2.64,1.65)
   bulb.position.set(x,1.16,z+.296)
   scene.add(bulb);lights.push(bulb)
 }
 commit('Vesper')

 // Each ring uses a mitered profile and continuous running-length UVs.
 function coffer(x,z,w,d,cut,y,h,t,m){
   const a=w/2,b=d/2
   const corners=[[a,b-cut],[a-cut,b],[-a+cut,b],[-a,b-cut],[-a,-b+cut],[-a+cut,-b],[a-cut,-b],[a,-b+cut]]
   for(let i=0;i<8;i++){
     const A=corners[i],B=corners[(i+1)%8],width=Math.hypot(A[0]-B[0],A[1]-B[1])
     const angle=Math.atan2(B[1]-A[1],B[0]-A[0])
     const g=new T.BoxGeometry(width,h,t)
     const {position:p,uv}=g.attributes
     for(let j=0;j<p.count;j++){
       p.setX(j,p.getX(j)+Math.sign(p.getX(j))*p.getZ(j)*Math.tan(pi/8))
       uv.setXY(j,uv.getX(j)*width,uv.getY(j)*h)
     }
     add(m,g.rotateY(-angle),x+(A[0]+B[0])/2,y,z+(A[1]+B[1])/2)
   }
 }
 for(const side of [-1,1]){
   const x=side*5.97
   for(const [w,d,c,t,h] of [[7.12,5.45,1.03,.233,.111],[5.68,4.26,.91,.168,.096],[3.97,2.89,.79,.2,.128]]){
     coffer(x,10.86,w,d,c,3.96-h*.5,h,t,walnut)
     coffer(x,10.86,w,d,c,3.956-h,.012,t*.87,edge)
     coffer(x,10.86,w,d,c,3.946-h,.014,t*.72,walnut)
     coffer(x,10.86,w-t-.08,d-t-.08,c-(t+.08)*.293,3.941,.035,.056,cove)
   }
   for(const [mx,mz] of side<0?[[-6,11.25],[-7.15,10.83],[-4.85,10.83]]:[[5.94,11.3]]){
     const b=(mx===-6||mx>0)?3.845:3.958
     if(b<3.9)drum(walnut,mx,mz,b,3.96,.17,.26)
     ring(gold,mx,b+.003,mz,.17,.008)
     ring(edge,mx,3.953,mz,.27,.006)
   }
   for(const dz of [-1,1])box(gold,x,3.945,10.86+dz*2.867,7.78,.023,.034)
 }
 commit('Octaves')

 // Portal, jambs and brass compass threshold. Keep x = ±2 m clear.
 for(const s of [-1,1]){
   const x=s*2.087
   box(walnut,x,1.971,7.746,.17,3.94,.322,.018)
   for(let j=-2;j<=2;j++)drum(j%2?walnut:gold,x,7.743+.057*j,.227,3.605,.019)
   for(const z of [7.574,7.917])for(let j=-1;j<=1;j++)drum(gold,x+.045*j,z,.222,3.605,.012)
   for(let y of [.126,3.71]){
     box(walnut,x,y,7.745,.192,.213,.396,.011)
     for(let v of [-1,1])box(edge,x,y+.101*v,7.745,.194,.017,.392,.004)
   }
   box(walnut,2.02*s,3.89,10.852,.174,.136,6.2,.008)
   box(edge,2.02*s,3.82,10.852,.075,.012,6.2)
   for(let u of [1.673,1.807])box(gold,s*u,.004,10.91,.019,.003,5.95)
   if(s===1)for(let z of [7.75,13.89])box(gold,0,.005,z,4,.006,.074)
 }
 box(grain,0,3.878,7.745,4.37,.164,.4,.015)
 box(edge,0,3.794,7.745,4.156,.011,.364)
 for(let z of [7.538,7.95]){
   box(gold,0,3.882,z,4.351,.018,.013)
   box(cove,0,3.844,z,4.1,.009,.012)
 }
 coffer(0,10.83,3.51,5.52,.5,3.923,.068,.093,walnut)
 coffer(0,10.83,3.51,5.52,.5,3.884,.012,.071,edge)
 commit('Meridian gate')
 return ({lights:on=true})=>{
   opal.emissiveIntensity=on?1.12:0
   cove.emissiveIntensity=on?.74:0
   lights.forEach(l=>l.intensity=on?1.55:0)
 }
}
