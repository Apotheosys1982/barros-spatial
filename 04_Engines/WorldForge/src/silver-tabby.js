import {buildFace} from './feline-face.js';
import {createCatYarn} from './cat-yarn.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {swimPawTarget,swimSpeedFactor} from '../../MotionForge/swim-stroke.js';

// Sections are measured from paw level in metres, with local -Z forward.
const {sin,cos,abs,PI}=Math;
const TAU=2*PI;
const fur=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
const shine=new T.MeshStandardMaterial({vertexColors:true,roughness:.19});
const glint=new T.MeshBasicMaterial({vertexColors:true});
const swatches=Object.fromEntries(Object.entries({
  smoke:0x878787, silver:0xc9c6bc, charcoal:0x3b383b, ink:0x1d181d,
  cheek:0xe4d9c8, bib:0xfff5e0, pink:0xe49689, rose:0xac5b65,
  jade:0x52714c, beryl:0xb4ca83, gold:0xcfa64d, light:0xfcffff, collar:0x0f8e95
}).map(([k,v])=>[k,new T.Color(v)]));
function pivot(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);g.name=name;parent.add(g);return g;
}
function painted(parent,geo,tint,material=fur){
  const p=geo.attributes.position,c=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const key=typeof tint==='string'?tint:tint(x,y,z);
    const {r,g,b}=swatches[key]??key;
    const f=material===fur?.95+.05*sin(275*x+84*y+141*z):1;
    c.push(r*f,g*f,b*f);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  const obj=new T.Mesh(geo,material);obj.receiveShadow=true;parent.add(obj);return obj;
}
function oval(parent,p,size,tint,material=fur,res=14){
  const obj=painted(parent,new T.SphereGeometry(1,res,Math.ceil(res*.65)),tint,material);
  obj.scale.set(...size);
  obj.position.set(...p);
  return obj;
}
function tube(parent,coords,width,tint){
  const path=new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p)));
  return painted(parent,new T.TubeGeometry(path,10,width,6,false),tint);
}
// Loft smooth rings through an anatomical profile. Rows are station, centre, width, depth.
function loft(parent,rows,tint,horizontal=false,n=40,subdivisions=4){
  const path=new T.CatmullRomCurve3(rows.map(([s,c,w])=>new T.Vector3(s,c,w)));
  const depth=new T.CatmullRomCurve3(rows.map(([s,,,d])=>new T.Vector3(s,d,0)));
  const a=[],indices=[],steps=(rows.length-1)*subdivisions;
  for(let j=0;j<=steps;j++){
    const {x:s,y:c,z:w}=path.getPoint(j/steps),d=depth.getPoint(j/steps).y;
    for(let i=0;i<n;i++){
      const t=TAU*i/n;
      if(horizontal) a.push(w*cos(t),c+d*sin(t),s);
      else a.push(w*sin(t),s,c+d*cos(t));
      if(j<steps){
        const k=j*n+i,l=j*n+(i+1)%n;
        indices.push(k,l,k+n,l,l+n,k+n);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return painted(parent,geo,tint);
}
// Batch geometry rigidly attached to one animated joint.
function batch(node){
  for(const child of [...node.children]) if(child.isGroup) batch(child);
  for(const mat of [fur,shine,glint]){
    const meshes=node.children.filter(c=>c.material===mat);
    if(meshes.length<2)continue;
    const parts=meshes.map(mesh=>{
      mesh.updateMatrix();mesh.removeFromParent();
      mesh.geometry.deleteAttribute('uv');
      return mesh.geometry.applyMatrix4(mesh.matrix);
    });
    const merged=new T.Mesh(mergeGeometries(parts),mat);
    merged.receiveShadow=true;node.add(merged);
    parts.forEach(p=>p.dispose());
  }
}
function limb(spine,s,rear){
  const girdle=pivot(spine,rear?'Pelvic articulation':'Sliding scapula',0,0,0);
  const hip=pivot(girdle,rear?'Haunch':'Shoulder',s*(rear?.098:.085),.351,rear?.213:-.216);
  const length=rear?.19:.174;
  const knee=pivot(hip,'Joint',0,-length,0);
  const ankle=pivot(knee,'Paw',0,-length,0);
  const bars=(x,y,z)=>blend.copy(swatches.silver).lerp(swatches.charcoal,
    T.MathUtils.smoothstep(cos(82*y+4*x-11*z),.24,.78)*.78);
  loft(hip,[[-length-.046,0,.001,.001],[-length+.008,0,.048,.051],[-.081,.005,rear?.078:.058,rear?.094:.067],
    [.007,0,rear?.077:.059,rear?.095:.071],[.077,0,.001,.001]],bars,false,24);
  loft(knee,[[-length-.025,0,.001,.001],[-length+.01,0,.032,.039],[-.08,.002,.039,.04],
    [-.015,0,.045,.05],[.031,0,.001,.001]],(x,y,z)=>y<-.12?'bib':bars(x,y,z),false,24);
  oval(ankle,[0,0,-.018],[.049,.034,.061],'bib');
  const toes=[-.032,-.010,.011,.032].map((x,index)=>{
    const joint=pivot(ankle,'Toe '+(index+1),x,-.009,-.037+abs(x)*.20);
    oval(joint,[0,0,-.016],[.0138,.018,.029],index===0?'silver':'bib',fur,13);
    oval(joint,[0,-.016,-.020],[.009,.004,.013],'pink',fur,8);
    return {joint,x};
  });
  oval(ankle,[0,-.030,-.011],[.031,.005,.025],'rose');
  return {girdle,hip,knee,ankle,rear,s,length,toes};
}
// A single seamless plume. Integrate a moving tangent along the length, then
// sweep a ring normal to it. The root stays planted even while the tip flicks.
function plume(spine){
  const rings=37,n=16;
  const geo=new T.CylinderGeometry(1,1,1,n,rings-1,true);
  const obj=painted(spine,geo,(x,y,z)=>{
    const t=.5-y;
    if(t>.94)return 'bib';
    if(t>.81||cos(34*t+x*.74)>.05)return 'charcoal';
    return t<.25?'smoke':'silver';
  });
  obj.position.set(0,.371,.303);
  const point=new T.Vector3(),normal=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3();
  const tangent=new T.Vector3();
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,.2,.19),.66);
  const p=geo.attributes.position,g=geo.attributes.normal;
  p.setUsage(T.DynamicDrawUsage);g.setUsage(T.DynamicDrawUsage);
  let height=1;
  return (clock,dt,level,curl=0)=>{
    height=T.MathUtils.damp(height,level,9,dt);
    point.set(0,0,0);
    for(let j=0;j<rings;j++){
      const t=j/(rings-1);
      const tilt=.04+height*(.16+2.36*t+.29*sin(t*PI))+.085*sin(clock*2-4*t);
      const sweep=.58*sin(clock*2.1-3*t)*t+.46*t;
      const angle=sweep*(1-curl)+curl*(-.9-4.4*t);
      const elevation=tilt*(1-curl)-.19*curl;
      tangent.set(Math.cos(elevation)*sin(angle),sin(elevation),Math.cos(elevation)*cos(angle));
      side.set(cos(angle),0,-sin(angle));
      up.crossVectors(tangent,side);
      if(j)point.addScaledVector(tangent,.574/(rings-1));
      const radius=(.044+.024*sin(PI*t)-.014*t)*Math.min(1,Math.sqrt(11*(1-t)));
      for(let i=0;i<=n;i++){
        const a=TAU*i/n,b=j*(n+1)+i;
        normal.copy(side).multiplyScalar(sin(a)).addScaledVector(up,cos(a));
        if(t>.90)normal.lerp(tangent,(t-.90)*10).normalize();
        p.setXYZ(b,point.x+radius*normal.x,point.y+radius*normal.y,point.z+radius*normal.z);
        g.setXYZ(b,normal.x,normal.y,normal.z);
      }
    }
    p.needsUpdate=g.needsUpdate=true;
  };
}
const blend=new T.Color(),fade=T.MathUtils.smoothstep;
function jacket(x,y,z){
  const h=y-.344,flank=abs(x);
  const ripple=cos(48*z+1.18*sin(19*h+11*z)+.33*sin(66*h+14*z)+.26*sin(66*z));
  const stripe=fade(ripple,.10-1.9*h,.72-h)*fade(h,-.084,.026);
  const spine=fade(h,.03,.09)*(1-fade(flank,.013,.037+.012*ripple));
  return blend.copy(swatches.cheek)
    .lerp(swatches.silver,fade(h,-.087,.018))
    .lerp(swatches.smoke,fade(h,.003,.158))
    .lerp(swatches.charcoal,Math.max(stripe,spine))
    .lerp(swatches.bib,1-fade(h+.015*sin(31*z),-.096,-.043));
}
function mask(x,y,z){
  const across=abs(x);
  const blaze=fade(-z,.55,.8)*(1-fade(across,.05-.13*y,.20-.13*y));
  const forehead=fade(y,.16,.57)*fade(cos(across*20+y*3),.09,.78);
  const stripe=fade(across,.47,.81)*fade(cos(19*y-4*across+2*z),.32,.71)*(1-fade(y,.14,.31));
  return blend.copy(swatches.cheek)
    .lerp(swatches.silver,fade(y,-.41,.17))
    .lerp(swatches.smoke,Math.max(fade(y,.25,.88),fade(z,.19,.85)))
    .lerp(swatches.charcoal,Math.max(stripe,forehead))
    .lerp(swatches.bib,Math.max(blaze,fade(-y,.24,.56)));
}

export function silverTabby(){
  const root=new T.Group();
  root.name='Lynx · Silver tabby 3.0';
  const spine=pivot(root,'Backbone');
  const torso=loft(spine,[[-.343,.394,.002,.002],[-.29,.364,.115,.132],[-.221,.361,.144,.160],
    [-.11,.349,.149,.15],[.045,.362,.125,.127],[.155,.369,.135,.126],
    [.235,.358,.156,.149],[.325,.358,.109,.107],[.372,.352,.001,.001]],jacket,true,48,12);
  const neck=pivot(spine,'Neck articulation',0,.405,-.23);
  const neckSkin=pivot(neck,'Neck skin',0,-.405,.23);
  loft(neckSkin,[[.209,-.26,.001,.001],[.294,-.26,.091,.086],[.37,-.262,.126,.117],
    [.438,-.286,.113,.106],[.498,-.317,.111,.099],[.558,-.335,.001,.001]],
    (x,y,z)=>z<-.271?'bib':sin(93*y+18*z)>.46?'charcoal':'silver');
  const collar=pivot(neck,'Sea glass collar',0,.014,-.049);
  collar.rotation.x=-.33;
  loft(collar,[[-.018,0,.112,.102],[-.013,0,.125,.115],[.013,0,.122,.115],[.018,0,.108,.096]],
    (x,y)=>abs(y)>.012?'charcoal':'collar');
  oval(collar,[0,-.032,-.118],[.029,.029,.011],'gold',shine);
  oval(collar,[0,-.031,-.129],[.012,.012,.002],'jade');
  const head=pivot(neck,'Head',0,.100,-.113);
  head.rotation.order='YXZ';
  oval(head,[0,0,0],[.159,.131,.142],mask,fur,58);
  oval(head,[0,-.016,-.138],[.041,.046,.033],'cheek');
  loft(head,[[-.052,-.176,.002,.003],[-.038,-.176,.021,.013],[-.024,-.173,.030,.013],
    [-.020,-.171,.002,.002]],(x,y)=>y<-.036?'rose':'pink',false,24);
  const sides=[-1,1];
  const face=buildFace(head,{pivot,loft,oval,tube,swatches,fur,shine,glint});
  const legs=sides.flatMap(s=>[limb(spine,s,true),limb(spine,s,false)]);
  batch(root);
  const wag=plume(spine);
  const yarn=createCatYarn(root);
  const pawTarget=new T.Vector3();
  const tongueTip=head.getObjectByName('Tongue tip');
  const bodyVertices=torso.geometry.attributes.position;
  const bodyNormals=torso.geometry.attributes.normal;
  const restVertices=bodyVertices.array.slice(),restNormals=bodyNormals.array.slice();
  const channels={sit:0,groom:0,wipe:0,nap:0,yarn:0};
  let oldCurl=-1,oldStretch=-1,oldArch=-1;
  function deformBody(curl,stretch,arch){
    if(Math.abs(curl-oldCurl)+Math.abs(stretch-oldStretch)+Math.abs(arch-oldArch)<.002) return;
    oldCurl=curl;oldStretch=stretch;oldArch=arch;
    for(let i=0;i<bodyVertices.count;i++){
      const j=i*3,x=restVertices[j],y=restVertices[j+1],z=restVertices[j+2];
      const shoulder=T.MathUtils.smoothstep(-z,.02,.35);
      bodyVertices.setXYZ(i,x+curl*shoulder*.163,y+curl*shoulder*.022+arch*Math.max(0,1-(z/.34)**2),z*(1+stretch*.15)-curl*z*.22);
      const shear=curl*shoulder*(1-shoulder)*1.5;
      const nx=restNormals[j],ny=restNormals[j+1],nz=restNormals[j+2]+nx*shear;
      const normalLength=Math.hypot(nx,ny,nz)||1;
      bodyNormals.setXYZ(i,nx/normalLength,ny/normalLength,nz/normalLength);
    }
    bodyVertices.needsUpdate=bodyNormals.needsUpdate=true;
  }
  let clock=0,phase=0,yaw=0;
  const center=new T.Vector3(0,.33,0),rotated=new T.Vector3();
  const damp=T.MathUtils.damp;
  function pose(state,dt){
    const {gait,crouched}=state;
    const swimming=gait==='swim';
    const b=swimming?{}:state.behavior??{};
    const swimPhase=state.swimPhase??0, swimEffort=state.swimEffort??0;
    const surge=swimSpeedFactor(swimPhase)-1;
    for(const key of Object.keys(channels)) channels[key]=damp(channels[key],b[key]??0,15,dt);
    const {sit,groom,wipe,nap}=channels;
    const load=b.load??0,reach=b.reach??0,grab=b.catchWeight??0,settle=b.settle??0;
    const inspect=b.inspect??0,sniff=b.sniff??0,wall=b.wall??0;
    const dig=Math.min(1,(b.dig??0)*11);
    const digPhase=((.89-(b.dig??0))/.23)%1;
    const play=yarn.update(channels.yarn,b.action==='yarn'?b.phase:0);
    const stretch=reach-.75*load-.6*settle;
    const climbing=gait==='climb',air=gait==='airborne',slide=gait==='slide';
    const sprint=gait==='sprint',moving=sprint||gait==='walk'||gait==='crouch-walk';
    const speed=Math.hypot(state.velocity?.[0]??0,state.velocity?.[2]??0);
    const rate=climbing?16:moving?Math.min(25,8+speed*2.85):0;
    clock+=dt;phase=(phase+dt*rate)%TAU;
    const mantle=climbing?(state.climbMantle??0):0;
    const climbCycle=(state.climbDistance??0)/.47;
    const climbPhase=climbCycle*TAU;
    const push=climbing?Math.max(0,cos(climbPhase-.9)):0;
    const arch=(climbing?.052+.014*cos(climbPhase):.027*dig)+.026*sit+
      (sprint?.031*cos(phase):moving?.012*cos(phase*2):.006*sin(clock*2.5));
    deformBody(nap,stretch,arch);
    const target=state.climbYaw??state.yaw;
    yaw+=Math.atan2(sin(target-yaw),cos(target-yaw))*(1-Math.exp(-dt*19));
    root.rotation.y=yaw-state.yaw;
    const rise=climbing?.22+.10*mantle+.045*push:slide?-.175:swimming?-.037+.035*surge:crouched?-.125:
      moving?(sprint?.034:.013)*sin(phase*2):.005*sin(clock*2.78);
    spine.position.y=damp(spine.position.y,rise-.14*load-.105*settle-.09*sit-.214*nap-.035*channels.yarn-.067*dig,31,dt);
    spine.rotation.x=damp(spine.rotation.x,climbing?1.38-.82*mantle-.095*push:reach*.18-load*.13-grab*.29-settle*.21+
      .25*sit-.15*nap+(air?.065:swimming?.052+.062*surge:sprint?.065*sin(phase):0),28,dt);
    spine.rotation.z=damp(spine.rotation.z,(moving?.045*sin(phase):0)+.41*nap+.07*grab,23,dt);
    spine.position.z=damp(spine.position.z,climbing?-.028-.145*mantle-.03*push:.081*load-.056*reach-.035*settle,24,dt);
    neck.position.x=nap*.139;
    neck.position.y=.405-nap*.015-groom*.024+(swimming?.028:0);
    neck.position.z=-.23-.028*reach+.055*nap+.048*wall;
    neck.rotation.y=-.73*nap-.22*groom;
    neck.rotation.x=damp(neck.rotation.x,-.23*groom-.38*sniff-.21*channels.yarn-.19*grab,19,dt);
    head.position.set(.015*groom,.10-.034*groom-.044*nap,-.113+.034*groom);
    head.rotation.x=damp(head.rotation.x,climbing?-.27+.36*mantle:swimming?.13:crouched?-.13:
      (moving?-.045-.032*sin(phase*2):.038*cos(clock*1.4))-.42*groom+.25*wipe-.28*nap-.30*sniff-.14*grab+.08*reach-.43*dig,19,dt);
    head.rotation.y=damp(head.rotation.y,.71*(b.look??0)*inspect-.19*groom-.73*nap+.12*play.x*channels.yarn,16,dt);
    head.rotation.z=damp(head.rotation.z,-.23*wipe+.38*nap+.11*inspect*(b.look??0),16,dt);
    const blink=Math.max(nap, .32*groom,Math.max(0,1-abs((clock+.71)%4.3-2.15)*10));
    face({clock,dt,look:b.look??0,blink,earsBack:Math.min(1,load+.55*reach+.68*grab+.30*wall+
      (slide||swimming?.57:0)),lick:b.lick??0,focus:Math.max(inspect,load,reach,channels.yarn),
      sniff,effort:Math.max(grab,reach*.65)});
    // Mouth and paw use the same moving reference so the tongue meets the pad.
    if(tongueTip&&groom>.001) spine.worldToLocal(tongueTip.getWorldPosition(pawTarget));
    // Paired diagonal walk, gathered gallop and alternating strokes. A two-link
    // solve keeps the pads level while the hips bob and the knees tuck.
    for(const {s,rear,hip,knee,ankle,length,toes,girdle} of legs){
      const t=phase+(sprint?(rear?PI:0)+s*.42:(s>0?PI:0)+(rear?PI:0));
      const stride=climbing?.149:sprint?.16:crouched?.071:moving?.119:0;
      let z=(rear?.027:.007)+stride*sin(t);
      let drop=.317+spine.position.y-Math.max(0,-cos(t))*stride*.61;
      let grip=0, rake=0;
      const stridePhase=climbing?climbPhase+((s<0)!==rear?0:PI):t;
      const swing=Math.sin(stridePhase);
      girdle.position.z=(rear?.015:.040)*swing*(moving||climbing?1:0);
      girdle.position.y=(rear?.016:.032)*Math.max(0,swing)*(moving||climbing?1:0);
      girdle.rotation.x=(rear?.045:.105)*swing*(moving||climbing?1:0);
      if(climbing){
        // The paw stays near one world-space height while the torso rises,
        // then lifts clear for the next reach. Hind feet push a beat later.
        const cycle=(climbCycle+(rear?.43:0)+(s>0?.18:0))%1;
        const planted=cycle<.64;
        const t=planted?cycle/.64:(cycle-.64)/.36;
        const swingT=T.MathUtils.smoothstep(t,0,1);
        const travel=planted?t:1-swingT;
        const lift=planted?0:Math.sin(t*PI);
        grip=planted?1:Math.max(0,1-2*lift);
        const high=rear?-.166:-.229,low=rear?.122:.082;
        z=T.MathUtils.lerp(high,low,travel);
        drop=(rear?.238:.201)-lift*(rear?.092:.13)+mantle*.087;
        if(!rear)z-=mantle*.053;
      }
      drop+=s*.088*spine.rotation.z-(rear?.213:-.216)*spine.rotation.x;
      if(slide||air){drop=slide?.119:.20;z=(rear?1:-1)*(slide?.194:.137);}
      const legX=s*(rear?.098:.085);
      hip.position.x=legX+(rear?0:.115*nap);
      hip.position.z=(rear?.213:-.216)*(1+.1*stretch)-(rear?0:-.055*nap);
      z+=load*(rear?.11:.07)+settle*(rear?.045:-.077);
      if(reach>0||grab>0){
        z=T.MathUtils.lerp(z,rear?.258:-.303,reach);
        drop=T.MathUtils.lerp(drop,rear?.103:.134,reach);
        z=T.MathUtils.lerp(z,rear?.08:-.191,grab);
        drop=T.MathUtils.lerp(drop,rear?.182:.255,grab);
      }
      drop-=rear?.069*sit:0;
      z=T.MathUtils.lerp(z,rear?-.106:.156,nap);
      drop=T.MathUtils.lerp(drop,rear?.065:.098,nap);
      let lateral=(rear?0:-s*.042*grab)+nap*(rear?.07:.085);
      if(!rear&&s===1&&groom>.001){
        drop=T.MathUtils.lerp(drop,hip.position.y-pawTarget.y+.005-.143*wipe,groom);
        z=T.MathUtils.lerp(z,pawTarget.z-hip.position.z+.013+.085*wipe,groom);
        lateral=T.MathUtils.lerp(lateral,pawTarget.x-hip.position.x-.01+.03*wipe,groom);
      }
      if(!rear&&s===1&&b.swipe){
        const arc=Math.sin(Math.PI*b.swipe);
        z=T.MathUtils.lerp(z,-.34,arc);
        drop=T.MathUtils.lerp(drop,.095,arc);
        lateral+=arc*(.12-.33*b.swipe);
      }
      if(!rear&&s===1&&channels.yarn>.001){
        const bat=play.bat*channels.yarn;
        z=T.MathUtils.lerp(z,-.315,bat);
        lateral=T.MathUtils.lerp(lateral,play.x-hip.position.x,bat);
        drop=T.MathUtils.lerp(drop,.12,bat);
      }
      if(dig>0){
        if(rear){
          z=T.MathUtils.lerp(z,.088,dig);
          drop=T.MathUtils.lerp(drop,.24,dig);
        }else{
          const stroke=(digPhase+(s>0?0:.5))%1;
          const extension=T.MathUtils.smoothstep(stroke,0,.43);
          rake=T.MathUtils.smoothstep(stroke,.43,.90);
          z=T.MathUtils.lerp(z,.055-.30*extension+.293*rake,dig);
          drop=T.MathUtils.lerp(drop,.205+.079*T.MathUtils.smoothstep(stroke,.29,.57)-.053*T.MathUtils.smoothstep(stroke,.88,1),dig);
          lateral+=s*.027*dig;
          girdle.position.z-=.065*extension*dig;
        }
      }
      let feather=0;
      if(swimming){
        const stroke=swimPawTarget(swimPhase,swimEffort,rear,s);
        ({z,drop,flare:lateral,feather}=stroke);
      }
      hip.rotation.z=damp(hip.rotation.z,Math.atan2(lateral,Math.max(.075,drop)),34,dt);
      drop=Math.sign(drop||1)*Math.hypot(drop,lateral);
      const half=Math.acos(T.MathUtils.clamp(Math.hypot(z,drop)/(2*length),0,1))*(rear?1:-1);
      const angle=Math.atan2(-z,drop);
      hip.rotation.x=damp(hip.rotation.x,angle+half,(groom>0?42:58),dt);
      knee.rotation.x=damp(knee.rotation.x,-2*half,(groom>0?42:58),dt);
      ankle.rotation.x=-(hip.rotation.x+knee.rotation.x+girdle.rotation.x)*(air?.38:.96)+grip*.57-rake*.64+feather;
      for(const {joint,x} of toes){
        joint.rotation.x=damp(joint.rotation.x,grip*.46+rake*.82,35,dt);
        joint.rotation.y=damp(joint.rotation.y,-x*(grip*3.5+rake*5),30,dt);
      }
    }
    wag(clock,dt,slide?.07:air?.15:swimming?.09:climbing?-.11:sprint?.21:moving?.72:1,nap);
  }
  pose({yaw:0,gait:'idle'},1);
  return {root,pose,
    tumble(pitch,roll){
      root.rotation.set(pitch,0,roll,'YXZ');
      root.position.copy(center).sub(rotated.copy(center).applyQuaternion(root.quaternion));
    },
    resetTumble(value){yaw=value;root.rotation.set(0,0,0);root.position.set(0,0,0);}
  };
}
