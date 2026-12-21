// Camera-space animated shell for the fictional Ion-7. All dimensions are visual.
import * as T from 'three'
import {V,group,beam,box,batch,cyl,mesh,lamp,pi} from '../kit.js'
import {normalizedPose,setBonePose} from '../lib/pose.js'
export function rifle(m){
 const root=new T.Group(),bone=new T.Bone();bone.name='Wrist';root.add(bone)
 const g=group(bone),visor=group(g),arm=group(g)
 const finish=(color,roughness=.59,metalness=.32)=>new T.MeshStandardMaterial({color,roughness,metalness,normalMap:m.iron.normalMap,normalScale:new T.Vector2(.27,.27)})
 const graphite=finish(0x48484b),top=finish(0x606062,.51),black=finish(0x242326,.73,.14),deep=finish(0x07090b,.84,.05),trim=finish(0x747377,.48),metal=finish(0x28292b,.43,.57),paint=finish(0xd85b1c,.58,.14)
 const glove=finish(0x242227,.95,.02),sleeve=finish(0x85816a,.96,.01)
 sleeve.map=m.white.map.clone();sleeve.map.repeat.set(3,3);sleeve.map.needsUpdate=true;sleeve.color.multiplyScalar(1.61);sleeve.normalScale.set(2,2)
 const aqua=new T.MeshBasicMaterial({color:0x62d9e7})
 const bar=(...a)=>box(g,...a)
 // Stepped silhouette, interrupted side stripe, recessed seams and inset cartridge status.
 bar(graphite,0,-.146,-.157,.139,.15,.635,.015)
 bar(black,0,-.19,-.192,.143,.07,.58,.012)
 bar(black,0,-.151,.184,.133,.129,.26,.018)
 bar(top,0,-.105,.183,.121,.038,.244,.011)
 bar(graphite,0,-.164,.268,.152,.109,.218,.017)
 bar(black,0,-.147,-.503,.142,.125,.061,.013)
 bar(graphite,0,-.145,-.528,.139,.127,.034,.011)
 bar(trim,0,-.092,-.538,.092,.016,.014,.004)
 bar(black,0,-.082,-.493,.081,.031,.034,.005)
 bar(top,0,-.069,-.499,.051,.011,.022,.003)
 bar(metal,0,-.113,-.407,.119,.106,.238,.014)
 bar(black,0,-.12,-.537,.099,.086,.099,.013)
 for(let i=0;i<4;i++)bar(graphite,0,-.119,-.568+i*.013,.107,.096,.008,.003)
 bar(black,0,-.076,-.236,.078,.025,.498,.004)
 for(let i=0;i<24;i++)bar(i%4?graphite:top,0,-.061,-.489+i*.017,.084,.015,.011,.002)
 for(let s of [-1,1]){
 const side=(k,y,z,w,h,d,r)=>bar(k,s*w,y,z,.011,h,d,r)
 side(black,-.137,-.086,.071,.089,.463,.004)
 side(paint,-.134,-.091,.078,.036,.458,.004)
 side(metal,-.137,-.089,.084,.018,.385,.003)
 side(top,-.136,-.095,.09,.006,.282,.002)
 side(graphite,-.096,-.095,.072,.044,.362,.007)
 side(black,-.09,-.183,.078,.022,.131,.002)
 for(let i=0;i<7;i++)side(trim,-.089,-.24+i*.017,.084,.019,.004,.001)
 for(let i=0;i<3;i++)side(paint,-.098,-.077+i*.011,.079,.014,.006,.001)
 for(let z of [-.286,-.027,.08]){
 const o=group(g,.083*s,-.099,z)
 cyl(o,black,0,0,0,.007,.004,8).rotation.z=pi/2
 cyl(o,trim,.002*s,0,0,.005,.003,6).rotation.z=pi/2
 cyl(o,deep,.004*s,0,0,.0026,.001,6).rotation.z=pi/2
 }
 for(let i=0;i<10;i++)side(black,-.119,-.478+i*.015,.061,.047,.008,.002)
 side(paint,-.171,-.192,.078,.008,.235,.002)
 }
 // Chamfered, optically open dark viewing hood with a deeply set back panel.
 bar(metal,0,-.077,0,.164,.042,.173,.009)
 bar(black,0,-.068,0,.169,.014,.147,.004)
 bar(graphite,0,-.054,0,.151,.029,.127,.005)
 bar(graphite,0,.062,0,.132,.015,.105,.004)
 bar(top,0,.07,0,.105,.004,.077,.001)
 for(let s of [-1,1]){
 bar(graphite,s*.071,.001,0,.016,.103,.105,.004)
 bar(black,s*.062,.006,0,.004,.088,.105,.001)
 beam(g,graphite,[s*.071,.047,0],[s*.058,.062,0],.016,.105)
 bar(metal,s*.077,-.039,0,.015,.039,.122,.004)
 bar(black,s*.068,.002,.054,.009,.093,.003,.001)
 bar(trim,s*.076,-.03,.065,.006,.006,.002)
 bar(trim,s*.076,-.05,.065,.006,.006,.002)
 }
 for(let s of [-1,1]){
 bar(top,.066*s,.003,.006,.006,.092,.095,.002)
 bar(black,.079*s,-.028,-.006,.011,.038,.105,.004)
 for(let j=0;j<3;j++)bar(trim,s*.081,-.031,-.027+j*.022,.01,.012,.014,.002)
 bar(graphite,s*.076,-.032,.062,.019,.026,.041,.006)
 }
 bar(metal,0,-.097,.142,.129,.021,.048,.003)
 bar(top,0,-.086,.143,.121,.006,.042,.002)
 bar(black,0,.057,.054,.12,.007,.004,.001)
 bar(black,0,-.041,.04,.133,.008,.042,.002)
 bar(metal,0,-.063,.073,.144,.051,.036,.008)
 bar(deep,0,-.061,.093,.127,.03,.008,.003)
 bar(top,0,-.091,.089,.161,.012,.039,.003)
 bar(black,0,-.11,.147,.126,.017,.077,.003)
 const cells=[]
 for(let i=0;i<6;i++){
 const x=.0182*(i-2.5)
 bar(graphite,x,-.061,.098,.016,.019,.003,.001)
 cells.push(box(bone,aqua,x,-.061,.1,.009,.008,.002,.0005))
 }
 for(let i=0;i<2;i++)bar(black,0,-.088,.22+.016*i,.107,.008,.011,.002)
 // Glove wraps into the padded cuff. Tapered cloth folds are modeled rings.
 const a=V(-.506,-.386,.162),b=V(-.08,-.209,-.351),v=b.clone().sub(a).normalize()
 function cuff(t,h,r,k,end=r){
 const p=a.clone().lerp(b,t),o=cyl(arm,k,...p.toArray(),r,h,20,end)
 o.quaternion.setFromUnitVectors(V(0,1,0),v)
 }
 cuff(.43,.577,.077,sleeve,.14)
 for(let j=0;j<9;j++)cuff(.32+.051*j,.027,.114-j*.0041,sleeve,.105-j*.0038)
 cuff(.804,.096,.074,black,.089);cuff(.79,.01,.086,paint,.086)
 cuff(.823,.019,.08,glove,.083);cuff(.876,.05,.067,glove,.074)
 box(arm,glove,-.027,-.193,-.367,.154,.117,.145,.043)
 box(arm,black,-.084,-.191,-.367,.054,.091,.136,.021)
 box(arm,glove,-.094,-.144,-.37,.048,.065,.155,.023).rotation.x=.26
 for(let i=0;i<4;i++)box(arm,glove,.036,-.187,-.426+i*.033,.087,.091,.032,.015)
 for(let i=0;i<3;i++)box(arm,glove,-.108,-.192,-.411+.031*i,.016,.052,.022,.006)
 batch(g)
 const flash=lamp(bone,0,-.117,-.618,.61,0x75e8ff,0)
 const tip=mesh(bone,new T.IcosahedronGeometry(.064,1),m.blue,0,-.117,-.638)
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}})
 root.pose=(ads,kick,bob,charge,aspect,time)=>{
 const petite=Math.min(1,aspect/1.19),rest=1-ads
 const scale=petite*(1-.11*ads)
 root.scale.setScalar(scale)
 root.position.set(Math.min(.207,.167*aspect)*rest+.004*bob*rest,-.128*rest+.012*kick+.003*bob*rest,-.48+.15*ads+.029*kick)
 root.rotation.set(.11*rest+.037*kick,.35*rest,-.027*rest+.006*bob)
 setBonePose(root,normalizedPose({Wrist:kick*1.3+rest*.22*Math.sin(time*2)}))
 for(let [i,v] of cells.entries())v.material=i<Math.ceil(6*charge/100)?aqua:black
 const f=Math.max(0,kick-.46)*1.85
 flash.material.opacity=f;tip.visible=f>.03;tip.scale.set(f,f,1.6*f)
 }
 return root
}
