import * as T from 'three';

const {sin,cos,sqrt,abs,PI}=Math;
const {smoothstep:fade,damp,lerp}=T.MathUtils;

// Each half-lid sweeps over the curved cornea. Its outer two rows carry the
// dark lid margin, so a closed eye reads as a continuous curved line.
function lids(socket,{pivot,fur,swatches}) {
  const columns=25, rows=9, count=columns*rows;
  const geo=new T.BufferGeometry(), indices=[],colors=[];
  const points=new T.BufferAttribute(new Float32Array(6*count),3).setUsage(T.DynamicDrawUsage);
  const normals=new T.BufferAttribute(new Float32Array(6*count),3).setUsage(T.DynamicDrawUsage);
  const sample=new T.Color();
  for(let half=0;half<2;half++){
    for(let j=0;j<rows;j++){
      sample.copy(swatches[half?'cheek':'silver']).lerp(swatches.smoke,half?.08:.28);
      if(j<2)sample.copy(swatches.ink);
      for(let i=0;i<columns;i++){
        colors.push(sample.r,sample.g,sample.b);
        if(i===columns-1||j===rows-1)continue;
        const k=half*count+j*columns+i,m=k+columns;
        if(half) indices.push(k,k+1,m,k+1,m+1,m);
        else indices.push(k,m,k+1,k+1,m,m+1);
      }
    }
  }
  geo.setIndex(indices);
  geo.setAttribute('position',points);
  geo.setAttribute('normal',normals);
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.boundingSphere=new T.Sphere(new T.Vector3(),.061);
  const mesh=new T.Mesh(geo,fur);
  mesh.receiveShadow=true;
  pivot(socket,'Lid muscles').add(mesh);
  let previous=-1;
  return closed=>{
    if(abs(closed-previous)<.001)return;
    previous=closed;
    for(let i=0;i<columns;i++){
      const longitude=(i/(columns-1)-.5)*PI;
      const x=sin(longitude),r=cos(longitude);
      for(let half=0;half<2;half++){
        const edge=lerp((half?-.99:1.07)-.19*x*x,-.13,closed);
        for(let j=0;j<rows;j++){
          const arc=j===0?0:j===1?.059:j===2?.091:lerp(.091,1,(j-2)/(rows-3));
          const latitude=lerp(edge,(half?-1:1)*PI*.53,arc);
          const n=half*count+j*columns+i,y=r*sin(latitude),z=-r*cos(latitude);
          points.setXYZ(n,.051*x,.041*y,.031*z);
          normals.setXYZ(n,.59*x,.75*y,z);
        }
      }
    }
    points.needsUpdate=normals.needsUpdate=true;
  };
}

function eye(head,s,helpers){
  const {pivot,oval,shine,glint,swatches}=helpers;
  const socket=pivot(head,'Emerald eye',s*.079,.009,-.116);
  socket.scale.set(.88,.80,.90);
  socket.rotation.y=-s*.49;
  socket.rotation.z=s*.17;
  const blend=new T.Color();
  oval(socket,[0,0,0],[.049,.038,.026],(x,y,z)=>{
    const r=Math.hypot(x,y),a=Math.atan2(y,x);
    const flecks=.11*sin(24*a+4*r)+.09*cos(15*a+2*r);
    return blend.copy(swatches.beryl)
      .lerp(swatches.jade,fade(y+flecks,-.31,.62))
      .lerp(swatches.gold,.66*fade(-y+flecks,.24,.93))
      .lerp(swatches.ink,fade(r,.78,.974));
  },shine,44);
  // Move the pupil on a nested spherical pivot. Scaling the parent converts
  // the sweep to an ellipsoid without allowing the pupil to detach on turns.
  const globe=pivot(socket,'Cornea');
  globe.scale.set(.049,.038,.026);
  const gaze=pivot(globe,'Gaze');
  const pupil=pivot(gaze,'Pupil');
  oval(pupil,[0,0,-.768],[.425,.67,.277],'ink',shine,30);
  oval(globe,[-.182,.319,-.968],[.129,.16,.056],'light',glint,16);
  oval(globe,[.17,-.26,-1.001],[.052,.072,.030],'light',glint,12);
  const close=lids(socket,helpers);
  return (look,blink,focus,sniff,lick)=>{
    gaze.rotation.y=-.33*look+s*(.049+.087*focus+.128*lick);
    gaze.rotation.x=-.032-.10*sniff-.17*lick;
    pupil.scale.x=.71+.155*focus-.22*sniff;
    close(Math.max(blink,.12*focus+.07*sniff,.32*lick));
  };
}

function muzzle(head,s,{pivot,oval,tube}){
  const pad=pivot(head,'Muzzle',s*.041,-.054,-.132);
  oval(pad,[0,0,0],[.055,.041,.049],'bib');
  const whiskers=pivot(pad,'Whisker fan',s*.021,.011,-.042);
  for(let i=0;i<4;i++){
    const x=s*(.019+.003*i),y=.016-.010*i,z=-.044+.002*i;
    oval(pad,[x,y,z],[.0028,.0028,.0028],'smoke');
    tube(whiskers,[[x-s*.021,y-.011,z+.042],[s*.083,.023-.017*i,.004+i*.007],
      [s*(.182-i*.014),.028-.031*i,.04+i*.012]],.00115,'bib');
  }
  tube(head,[[0,-.065,-.181],[s*.022,-.077,-.173],[s*.039,-.079,-.173],[s*.055,-.071,-.176]],.0022,'charcoal');
  oval(head,[s*.012,-.037,-.1875],[.0053,.0024,.0018],'rose').rotation.z=s*.31;
  return (sniff,focus,lick)=>{
    pad.position.y=-.054+.005*sniff+.004*lick;
    pad.position.z=-.132-.003*sniff;
    whiskers.rotation.y=s*(.25*focus+.14*sniff-.09*lick);
    whiskers.rotation.z=s*(.07*sniff-.15*lick);
  };
}

function earAndRuff(head,s,{pivot,loft,tube,swatches}){
  const ear=pivot(head,'Tufted ear',s*.094,.073,.002);
  const blend=new T.Color();
  loft(ear,[[-.032,0,.055,.035],[0,0,.069,.048],[.067,.006,.044,.031],
    [.137,.011,.013,.011],[.163,.009,.001,.001]],(x,y,z)=>
    blend.copy(swatches.smoke).lerp(swatches.charcoal,fade(y,.089,.143))
      .lerp(swatches.silver,.8*fade(-z,.007,.027)),false,28);
  loft(ear,[[.004,-.038,.011,.005],[.031,-.033,.042,.009],[.073,-.021,.022,.006],
    [.122,-.006,.001,.001]],(x,y,z)=>blend.copy(swatches.rose).lerp(swatches.pink,
      .22+fade(y,.016,.079)*.78),false,24);
  for(const dx of [-1,1]){
    const tuft=pivot(ear,'Ear brush',0,.126,.011);
    tuft.rotation.z=dx*.22;
    loft(tuft,[[0,0,.007,.006],[.023,0,.004,.004],[.046,.008,.0001,.0001]],'charcoal',false,8);
    tube(ear,[[dx*.039,.027,-.032],[dx*.034,.046,-.034],[dx*.021,.061,-.032]],.002,'cheek');
  }
  for(let i=0;i<3;i++){
    const tuft=pivot(head,'Cheek ruff',s*(.111-i*.007),-.009-i*.022,-.019);
    tuft.rotation.z=-s*(1.27-i*.17);
    loft(tuft,[[-.048,0,.015,.018],[0,-.004,.035,.074],[.051,.004,.026,.054],[.099,.01,.001,.001]],
      (x,y,z)=>i===1&&z<-.02?'smoke':i===2?'bib':'cheek',false,16);
  }
  const brow=pivot(head,'Brow',s*.076,.060,-.109);
  tube(brow,[[-s*.035,-.006,-.011],[0,.001,0],[s*.037,-.004,.026]],.004,'cheek');
  return (clock,dt,look,earsBack,focus,blink)=>{
    const flick=Math.pow(Math.max(0,cos(clock*2.54+s*1.1)),19);
    ear.rotation.y=damp(ear.rotation.y,-.31*look-s*(.12+.33*earsBack+.32*flick),16,dt);
    ear.rotation.x=.09+.81*earsBack+.16*flick-.12*focus;
    ear.rotation.z=-s*(.23+.46*earsBack-.094*focus+.14*flick);
    brow.rotation.z=s*(.26*focus-.12*blink);
    brow.position.y=.060-.004*blink-.003*focus;
  };
}

// The tongue is a flexible ribbon with a rounded cross-section and a central
// groove. Its rest shape retracts inside the muzzle. The tip marker makes
// the fully extended contact point available for paw or chest grooming.
function mouth(head,{pivot,oval,tube,loft,swatches,shine}){
  tube(head,[[0,-.045,-.186],[0,-.054,-.184],[0,-.066,-.181]],.0022,'charcoal');
  const jaw=pivot(head,'Jaw',0,-.062,-.079);
  oval(jaw,[0,-.028,-.040],[.066,.031,.052],'bib');
  const cavity=pivot(head,'Mouth',0,-.079,-.145);
  oval(cavity,[0,0,0],[.043,.017,.029],'ink');
  const tongue=pivot(head,'Tongue',0,-.080,-.153);
  const tip=pivot(tongue,'Tongue tip');
  const tint=new T.Color('#fc91a0');
  const mesh=loft(tongue,[[-.070,0,.0001,.0001],[-.067,0,.010,.003],[-.061,0,.017,.005],
    [-.045,0,.018,.006],[-.013,0,.018,.006],[0,0,.009,.006]],
    (x,y,z)=>abs(x)<.0018&&z<-.016&&z>-.063?'rose':tint,true,24);
  mesh.material=shine;
  const pos=mesh.geometry.attributes.position;
  const rest=pos.array.slice();
  pos.setUsage(T.DynamicDrawUsage);
  mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(),.095);
  let previous=-1;
  return (clock,lick,effort)=>{
    const open=Math.max(lick,effort*(.25+.115*sin(clock*13)));
    jaw.rotation.x=-.42*open;
    cavity.scale.y=.046+open;
    cavity.position.y=-.078-.011*open;
    cavity.visible=open>.02;
    tongue.visible=lick>.015;
    if(previous===lick)return;
    previous=lick;
    // At full reach, the upward tip curl terminates at (0,-.126,-.223).
    const reach=.16+.84*lick, bend=.046*lick, curl=.007*lick;
    tip.position.set(0,-bend,-.070*reach);
    for(let i=0;i<pos.count;i++){
      const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2],t=-z/.070;
      const drop=bend*t*t*(3-2*t)+curl*t*sin(t*PI);
      pos.setXYZ(i,x,y-drop,z*reach);
    }
    pos.needsUpdate=true;
    mesh.geometry.computeVertexNormals();
  };
}

export function buildFace(head,helpers){
  const sides=[-1,1].map(s=>({
    lookAt:eye(head,s,helpers),
    twitch:muzzle(head,s,helpers),
    listen:earAndRuff(head,s,helpers)
  }));
  const lickPaw=mouth(head,helpers);
  return function animateFace({clock=0,dt=0,look=0,blink=0,earsBack=0,lick=0,focus=0,sniff=0,effort=0}){
    for(const face of sides){
      face.lookAt(look,blink,focus,sniff,lick);
      face.twitch(sniff,focus,lick);
      face.listen(clock,dt,look,earsBack,focus,blink);
    }
    lickPaw(clock,lick,effort);
  };
}
