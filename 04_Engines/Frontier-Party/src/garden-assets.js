// House-local metres. Keep the stair sightline z=1.27 and the branch
// x=-3.60 free from the stair aisle to the north tube launch.
import * as T from 'three';

export function plantTerrace({model,make,finishes,deck}){
 const {concrete,trim,timber,linen,wood}=finishes;
 const solid=(name,x,z,w,d,h,mat,y=0)=>make(name,[w,h,d],[x,deck+y+h/2,z],mat,true);
 const cuboid=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0),round=new T.CylinderGeometry(1,1,1,16);
 const loam=new T.MeshStandardMaterial({name:'Garden loam',color:'#564533'});
 const cloth=new T.MeshStandardMaterial({name:'Terrace canvas',color:0xffffff});
 const batches=new Map(), tmp=new T.Object3D();
 function stamp(geo,color,x,y,z,w,h,d,rz=0,ry=0,rx=0){
   if(!batches.has(geo))batches.set(geo,[]);
   tmp.position.set(x,y+deck,z);tmp.scale.set(w,h,d);
   tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix();
   batches.get(geo).push([tmp.matrix.clone(),new T.Color(color)]);
 }
 const pavers=new T.BoxGeometry(),planks=new T.BoxGeometry();
 const plank=(color,x,y,z,w,h,d,...angles)=>stamp(h<=.014&&w>.3?(w>3?planks:pavers):cuboid,color,x,y,z,w,h,d,...angles),bud=(...a)=>stamp(leaf,...a);
 const oak='#aa7144',slate='#303d40',sage='#477675',ivory='#f1e2bf',clay='#d7754b';
 // Flush inlays: max 14mm over slab. Timber island and stone circulation path.
 for(let i=0;i<19;i++)plank(i%3?'#c99867':'#bd8a5b',-4.73,.006,2.01+i*.169,4.06,.012,.163);
 for(let i=0;i<14;i++)plank(i%3?'#ded5c3':'#d4c9b7',-6.57+i*.73,.005,1.27,.716,.01,1.13);
 for(let j=0;j<3;j++)plank('#d1c5aa',-3.6,.005,.48-j*.425,1.32,.01,.409);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)plank((i+j)%2?'#d9cebd':'#ded5c3',.45+i*.69,.006,2.33+j*.71,.679,.012,.698);

 function lantern(x,z,y){
   plank(slate,x,y+.03,z,.163,.06,.163);
   plank(slate,x,y+.29,z,.175,.045,.175);
   make('Honey glass lantern',[.121,.21,.121],[x,deck+y+.163,z],glow);
 }
 const glow=new T.MeshStandardMaterial({color:'#ffe9b7',emissive:'#ffc16d',emissiveIntensity:.92});
 function bed(x,z,w,d,tree=false){
   solid('Limestone planting bed',x,z,w,d,.4,concrete);
   make('Bed soil',[w-.115,.02,d-.115],[x,deck+.409,z],loam);
   for(let n=0;n<21;n++){
     const t=n*2.4;
     bud(n%2?'#867052':'#463022',x+.41*w*Math.sin(t),.423,z+.38*d*Math.sin(t*1.64),.035,.018,.024,0,t);
   }
   plank(oak,x,.34,z,w+.012,.05,d+.012);
   const count=Math.floor(w*d*12);
   for(let i=0;i<count;i++){
     let a=i*2.39996,u=x+(w-.27)*(.5-((i+.5)/count)),v=z+(d-.27)*(.42*Math.sin(a));
     if(tree&&Math.hypot(u-x,v-z)<.16)continue;
     const h=.138+.08*(1+Math.sin(a*.69));
     bud(['#33664f','#658c4b','#85ad59','#478563'][i%4],u,.446,v,.17,h,.157,.18*Math.sin(a),a);
     for(let j=0;j<3;j++)bud('#a5bf6d',u,.49,v,.026,h+.057,.034,.42+j*.16,a+j*2.09);
     if(i%3!==2){
       const color=['#f3958b','#ffcf5e','#fff5de','#c47690'][Math.floor(i/3)%4];
       for(let j=0;j<5;j++)bud(color,u+.043*Math.cos(j*1.257),.45+h,v+.043*Math.sin(j*1.257),.046,.031,.045);
       bud('#d49136',u,.477+h,v,.03,.025,.03);
     }
   }
   if(tree){
     stamp(round,'#684738',x,1.03,z,.082,1.27,.082);
     for(let i=0;i<5;i++){
       let a=i*2.4;
       const u=Math.cos(a),v=Math.sin(a);
       bud(['#38795a','#528e59','#679948','#729d4b','#9cb955'][i],x+u*.283,1.58+i*.137,z+v*.28,.469,.41,.48,.22,a);
     }
   }
 }
 bed(-5.84,-1.46,1.59,1.69,true);
 bed(-1.18,-1.78,2.13,.97);
 bed(.55,-1.91,1.31,.75);
 bed(3.26,-.5,.85,2.04,true);
 bed(-1.39,4.66,1.81,.81);
 lantern(-5.11,-.69,.4);lantern(-2.18,-1.37,.4);lantern(3.56,.4,.4);

 // Shaded conversation court with open sides and a suspended garland.
 for(let x of [-6.63,-2.89]){
   for(let z of [2.14,4.96])solid('Pergola column',x,z,.118,.118,2.37,wood);
   plank(oak,x,2.415,3.55,.147,.124,3.13);
 }
 for(let i=0;i<13;i++)plank(oak,-4.76,2.53,2+i*.255,4.11,.115,.095);
 for(let i=0;i<=12;i++){
   const x=-6.63+i*3.74/12,y=2.37-.31*Math.sin(i*Math.PI/12);
   if(i<12)plank(slate,x+.156,y-.04*Math.cos(i*Math.PI/12),2.14,.327,.014,.014,-.25*Math.cos((i+.5)*Math.PI/12));
   if(i%2)make('Pergola opal',[.07,.106,.07],[x,deck+y-.052,2.14],glow);
 }
 solid('Outdoor sofa base',-4.75,4.43,2.65,.783,.28,timber,.012);
 solid('Lounge back',-4.75,4.802,2.65,.13,.57,linen,.29);
 for(let i=-1;i<=1;i++){
   let x=-4.75+i*.87;
   function cushion(color,y,z,w,h,d,rz=0,rx=0){
     const finish=cloth.clone();finish.color.set(color);
     make('Garden cushion',[w,h,d],[x,deck+y,z],finish).rotation.set(rx,0,rz);
   }
   cushion(ivory,.378,4.39,.85,.178,.689);
   cushion(sage,.65,4.68,.851,.4,.128,0,.16);
   if(i)cushion(i===1?clay:'#edb953',.611,4.49,.35,.356,.145,i*.19);
 }
 solid('Tea table',-4.75,3.035,1.315,.565,.09,timber,.37);
 for(let x of [-5.31,-4.19])for(let z of [2.86,3.21])plank(slate,x,.19,z,.055,.367,.055);
 lantern(-5.15,3.035,.46);
 // Twin dining benches face one another across the long table.
 solid('Dining table',1.66,3.55,1.62,.78,.089,timber,.69);
 for(let x of [1.03,2.29])for(let z of [3.31,3.79])plank(slate,x,.35,z,.067,.68,.067);
 for(let side of [-1,1])for(let x of [1.22,2.1]){
   const z=3.55+side*.77;
   solid('Dining seat',x,z,.52,.47,.117,timber,.333);
   plank(sage,x,.482,z,.509,.066,.424);
   solid('Dining back',x,z+side*.208,.52,.061,.40,timber,.45);
   for(let i of [-.2,.2])for(let j of [-.17,.17])plank(slate,x+i,.175,z+j,.047,.329,.047);
   stamp(round,ivory,x,.793,3.55+side*.198,.141,.024,.141);
 }
 lantern(1.66,3.55,.779);
 // Open lookout immediately west of dining. Caps continue the existing guards.
 for(const [x,z,w,d] of [[-1.54,5.316,10.98,.051],[3.896,1.37,.051,7.99],[-5.82,-2.578,2.39,.051],[.719,-2.578,6.388,.051]]){
   solid('Roof rail',x,z,w,d,.052,trim,.96);
   for(let i=0,n=Math.ceil(Math.max(w,d)/1.44);i<=n;i++)plank(slate,x+(i/n-.5)*w,.75,z+(i/n-.5)*d,.045,.452,.045);
 }
 for(const [geo,items] of batches){
   const name=geo===pavers?'Limestone pavers':geo===planks?'Deck oak':'Garden';
   const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({name,roughness:.82,flatShading:true}),items.length);
   items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
   m.name='Garden • '+geo.type;m.castShadow=m.receiveShadow=true;model.add(m);
 }
}
