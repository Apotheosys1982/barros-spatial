import * as T from 'three';
import {sandbox} from './park-sand.js';
import {disposeTree} from './resources.js';

export function sandStudio({navigation:nav,park,scene,habitat,versus},camera,canvas,signal){
  const sand=park.sand,root=document.createElement('div'),hint=document.createElement('div');
  root.id='sand-studio';
  root.innerHTML=`<style>
  #sand-studio{position:fixed;inset:0;z-index:500;touch-action:none;cursor:crosshair}
  #sand-studio nav,#wild-tip{position:fixed;left:50%;transform:translateX(-50%);background:#183b45ef;color:#fff8dd;border:3px solid #fff1c5;border-radius:24px;padding:9px 14px;font:bold 16px system-ui;white-space:nowrap;box-shadow:0 4px #17364299}
  #wild-tip{bottom:19%;pointer-events:none;z-index:90}
  #sand-studio nav{bottom:4%;display:flex;align-items:center;gap:7px}
  #sand-studio button{background:#35616c;color:white;border:none;border-radius:15px;font:inherit;padding:10px 15px;cursor:pointer}
  #sand-studio button:is(:hover,[aria-pressed=true]){background:#ffcd59;color:#26384b}
  #world.sculpting>:not(canvas){visibility:hidden!important}
  </style><nav>Sand garden · Drag to play</nav>`;
  hint.id='wild-tip';root.hidden=hint.hidden=true;document.body.append(root,hint);
  let tool='Rake',last,drag=false,saved,angle=0;
  const rig=new T.Group(),rake=new T.Group(),hand=new T.Group();
  scene.add(rig);rig.add(hand,rake);rig.visible=false;
  function part(parent,geometry,color,x,y,z){
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color}));
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  part(rake,new T.BoxGeometry(.31,.04,.045),'#b66a33',0,.077,0);
  for(let i=-1;i<=1;i++)part(rake,new T.CylinderGeometry(.011,.015,.085,8),'#ffe09b',i*.112,.038,0);
  part(rake,new T.CylinderGeometry(.022,.022,.48,10),'#edaa54',0,.16,.213).rotation.x=1.2;
  const palm=part(hand,new T.SphereGeometry(.095,14,10),'white',0,0,.12);
  palm.scale.set(1,.7,1.85);
  const toes=[-1,0,1].map(i=>part(hand,new T.SphereGeometry(.04,12,8),'white',i*.056,0,-.02+Math.abs(i)*.018));
  const ball=new T.Group();rig.add(ball);ball.position.y=.12;
  for(let i=0;i<6;i++)part(ball,new T.SphereGeometry(.12,10,16,i*Math.PI/3,Math.PI/3),
    ['#fff3cb','#35a9bc','#faae32'][i%3],0,0,0);
  const buttons=[];
  for(const name of ['Rake','Draw','Paw','Ball','Pile','Smooth','Clear','Done']){
    const b=document.createElement('button');buttons.push(b);b.textContent=name;
    b.onclick=()=>{
      if(name==='Done')return close();
      if(name==='Clear')return sand.sculpt(0,0,name);
      tool=name;rake.visible=name==='Rake';ball.visible=name==='Ball';rig.rotation.y=0;
      for(const el of buttons)el.setAttribute('aria-pressed',el===b);
      hand.position.set(0,rake.visible?.22:ball.visible?.19:.079,rake.visible?.31:ball.visible?.15:.035);
    };
    root.querySelector('nav').append(b);
  }
  buttons[0].click();
  function available(){
    const [x,y,z]=nav.critterPosition(),h=sand.heightAt(x,z);
    return !nav.isPaused&&!versus.active&&h!==null&&Math.abs(y-h)<.46&&nav.avatar!=='human'&&!nav.snapshot().stunt;
  }
  function enter(){
    if(!available())return;
    const [x,,z]=nav.critterPosition(),wing=nav.avatar==='bird';
    buttons[0].click();
    saved={p:camera.position.clone(),q:camera.quaternion.clone(),f:camera.fov};
    nav.pause(true);nav.maskSandPlayer(true);
    camera.fov=61;camera.updateProjectionMatrix();
    const half=Math.min(2.65,.91*camera.aspect);
    const cx=T.MathUtils.clamp(x,sandbox.left+half+.35,sandbox.right-half-.35);
    const cz=T.MathUtils.clamp(z,sandbox.far+1.5,sandbox.near-1.5);
    camera.position.set(cx,1.62,cz+.23);camera.lookAt(cx,.14,cz);camera.updateMatrixWorld();
    palm.material.color.set(({bird:'#3885bb',rabbit:'#ddbaa2',squirrel:'#b75c29',cat:'#999793'})[nav.avatar]);
    toes.forEach(t=>{t.scale.set(1,wing?.54:1,wing?3.1:1.3);t.material.color.set(wing?'#174978':'#fff2cf');});
    rig.position.set(cx,.14,cz);rig.visible=true;angle=rig.rotation.y=0;
    document.getElementById('world').classList.add('sculpting');root.hidden=false;hint.hidden=true;
  }
  function close(){
    if(!saved)return;
    camera.position.copy(saved.p);camera.quaternion.copy(saved.q);camera.fov=saved.f;camera.updateProjectionMatrix();
    saved=last=null;drag=rig.visible=false;root.hidden=true;
    document.getElementById('world').classList.remove('sculpting');
    nav.maskSandPlayer(false);nav.pause(false);canvas.focus();
  }
  const ray=new T.Raycaster();
  function move(e){
    if(e.target!==root&&!drag)return;
    ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera);
    const p=ray.intersectObject(sand.sand,false)[0]?.point;
    if(!p)return;
    rig.position.copy(p);
    if(!drag)return;
    const distance=last?Math.hypot(p.x-last.x,p.z-last.z):0;
    if(last&&distance<(tool==='Paw'?.24:.016))return;
    if(last&&ball.visible){
      const axis=new T.Vector3(p.z-last.z,0,last.x-p.x).normalize();
      ball.rotateOnWorldAxis(axis,distance/.12);
    }
    if(last){
      angle=Math.atan2(last.z-p.z,p.x-last.x)+Math.PI/2;
      if(Math.cos(angle)<0)angle+=Math.PI;
    }
    rig.rotation.y=tool==='Rake'?angle:0;
    const n=tool==='Paw'?1:Math.max(1,Math.ceil(distance/.025));
    for(let i=1;i<=n;i++){
      const q=last?last.clone().lerp(p,i/n):p;
      sand.sculpt(q.x,q.z,tool,angle);
    }
    last=p;
  }
  root.onpointerdown=e=>{if(e.target===root&&e.button===0){root.setPointerCapture(e.pointerId);drag=true;last=null;move(e);}};
  root.onpointermove=move;
  root.onlostpointercapture=root.onpointerup=()=>{drag=false;last=null;};
  window.addEventListener('keydown',e=>{
    if(saved){e.stopImmediatePropagation();if(!e.repeat&&['Escape','KeyZ'].includes(e.code))close();}
    else if(e.code==='KeyZ'&&!e.repeat&&!e.metaKey&&!e.ctrlKey)enter();
  },{capture:true,signal});
  signal.addEventListener('abort',()=>{close();root.remove();hint.remove();disposeTree(rig);});
  function update(){
    let text='';
    if(available())text='Z  •  Play in the sand';
    else if(!nav.isPaused&&habitat&&['bird','squirrel'].includes(nav.avatar)){
      const pos=nav.critterPosition(),site=habitat.waypoint(nav.avatar,pos);
      const target=new T.Vector3(...site.position),distance=target.distanceTo(new T.Vector3(...pos));
      const view=target.applyMatrix4(camera.matrixWorldInverse);
      const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(Math.atan2(view.x,-view.z)*4/Math.PI)+8)%8];
      const option=habitat.approach(nav.avatar,pos);
      if(nav.snapshot().critter?.state==='traversing')text='Treehouse  •  On the way';
      else if(distance<20)text=arrow+'  Treehouse  ·  '+Math.round(distance)+' m'+(option?'   E  •  '+option.label:'');
    }
    hint.hidden=!text;if(hint.textContent!==text)hint.textContent=text;
  }
  return {update,enter};
}
