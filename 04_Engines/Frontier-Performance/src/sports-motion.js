// House-space recreation. Metres, seconds, +Y up. The court is independent of
// rendering and of the avatar. Action events can be used for sound or telemetry.
export const bounds=[-3.42,-1.06,-1.10,2.28];
export const netX=-1.81, ends=[-.894,2.064], rim=[-3.035,.505,-.572];
export const pins=[[-3.175,1.82],[-3.175,1.98],[-3.175,2.14]];
export const course=[[-3.21,1.382],[-2.625,1.382],[-2.256,1.382],[-1.89,1.382]];
export const courtHeight=.035;
const posts=ends.flatMap(z=>[netX-.316,netX+.316].map(x=>[x,z,.021]));
const {abs,hypot,sin,cos,PI,max,min}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));

export const games=['soccer','basketball','rolling','agility'];
export const names=['Soccer','Hoops','Pin roll','Tunnel dash'];
export const toys=[
  {start:[netX,.54],r:.074,bounce:.43,drag:.636},
  {start:[-2.43,-.576],r:.068,bounce:.621,drag:1.12},
  {start:[-2.39,1.984],r:.058,bounce:.31,drag:.771},
];
// Reset the football at the centre spot; other toys return along the floor.
function reset(b){
  const {start:[x,z],r}=b;
  Object.assign(b,{x,z,y:r,vx:0,vy:0,vz:0,resetIn:0,age:0,lock:0,free:false,returning:false,owner:'',angleX:0,angleZ:0});
}
const fix=(b,x,z,rr,actor=false)=>{
  const dx=b.x-x,dz=b.z-z,near=b.r+rr;
  if(abs(dx)>=near||abs(dz)>=near)return
  const d=hypot(dx,dz)
  if(d>=near)return;
  const nx=d>1e-5?dx/d:1,nz=d>1e-5?dz/d:0;
  b.x=x+nx*near;b.z=z+nz*near;
  if(!actor){
    const impulse=1.57*min(0,b.vx*nx+b.vz*nz);
    b.vx-=nx*impulse;b.vz-=nz*impulse;
  }
};
const furniture=[[ -2.94,.12,.092 ],...posts,[-3.29,rim[2],.046]];
function obstacles(b,actor=false){
  if(actor||b.y<.36+b.r){
    for(const f of furniture)fix(b,...f,actor);
    // Keep the original square hideaway clear; round the corners for sliding contacts.
    const dx=b.x+2.90,dz=b.z-.72;
    if(abs(dx)<.275&&abs(dz)<.19){
      if(.275-abs(dx)<.19-abs(dz))b.x=-2.9+(dx>0?1:-1)*(.275+b.r);
      else b.z=.72+(dz>0?1:-1)*(.19+b.r);
    }else fix(b,clamp(b.x,-3.175,-2.625),clamp(b.z,.53,.91),0,actor);
  }
  const [l,r,n,s]=bounds;
  if(!actor){
    if(b.x-b.r<l||b.x+b.r>r)b.vx=-b.vx*.62;
    if(b.z-b.r<n||b.z+b.r>s)b.vz=-b.vz*.62;
  }
  b.x=clamp(b.x,l+b.r,r-b.r);b.z=clamp(b.z,n+b.r,s-b.r);
}
const distance=(b,p)=>hypot(b.x-p[0],b.z-p[1]);
export function sportsMotion(family,emit,random=Math.random){
  const balls=toys.map((settings,i)=>{const b={...settings,i};reset(b);return b});
  const scores={north:0,south:0,basketball:0,rolling:0,agility:0,personal:0};
  const touches={soccer:0,basketball:0,rolling:0},visits={soccer:0,basketball:0,rolling:0,agility:0,rest:0};
  const agility={next:0,active:false,elapsed:0,best:null};
  let now=0,target=1,party=0,flash=0,marker=-1,offer=null,player=null,lastUse=-1,lastRoll=-5;
  function choose(a,id,seconds){
    a.winding=0;a.game=id;a.activity=games[id]??'rest';a.left=seconds;a.stage=0;a.stuck=0;a.route=null;
    visits[a.activity]++;
    if(id===0) a.side=a.i===1?0:a.i===2?1:random()<.5?0:1;
  }
  family.forEach((a,i)=>{
    a.away=false;a.cool=0;a.yaw=0;a.paw=0;a.jump=0;a.r=a.i===0?.165:.105;
    a.actor.position.set(a.x,0,a.z);a.vx=a.vz=0;
    choose(a,[1,0,0][i],i===0?5:8+random()*3);
  });
  function schedule(a){
    if(a.game>=0){a.recent=a.game;choose(a,-1,1.35+random()*(a.i===0?6:3));return;}
    const prefs=[[1.2,.92,1.34,.59],[1.6,1,.83,1.1],[1.06,1.2,1.13,1.6]][a.i];
    const weights=prefs.map((v,i)=>{
      const busy=family.some(q=>q!==a&&!q.away&&q.game===i);
      return v*(i===a.recent?.13:1)*(busy?(i===0?1.65:.16):1)*(i===3&&a.i===0?.1:1);
    });
    let t=random()*weights.reduce((x,y)=>x+y,0);
    const next=weights.findIndex(w=>(t-=w)<0);
    choose(a,next,5.5+random()*6);
    const other=family.find(q=>q!==a&&!q.away&&q.game===0);
    if(other&&next===0)a.side=1-other.side;
  }
  function event(type,b,msg=''){emit(type,b.x,b.y??.12,b.z,msg)}
  function score(b,key,label){
    if(b.resetIn>0)return;
    if(!b.free){
      scores[key]++;
      if(b.owner==='You')scores.personal++;
    }
    const tail=b.i===0?scores.north+' : '+scores.south:scores[key];
    event('score',b,b.owner+' · '+(b.free?'Friendly pass':label+'  '+tail));
    b.resetIn=.8;b.vx*=.1;b.vz*=.1;b.lock=.8;
    for(const a of family)if(a.game===b.i&&!a.away){
      a.jump=.36;a.cool=1.72+random()*1.55;if(a.left>3)a.left=1.2+random()*1.2;
    }
    if(b.i===2){flash=.72;marker=target;}
  }
  function strike(b,who,side,pass,angle){
    if(b.lock>0||b.resetIn>0||b.y>.32)return false;
    b.age=0;b.owner=who;b.lock=.46;b.free=!!pass;b.returning=false;
    touches[games[b.i]]++;
    if(b.i===1){
      const t=.64,miss=who==='You'?0:(random()-.5)*.23;
      b.vx=(rim[0]-b.x)/t;b.vz=(rim[2]+miss-b.z)/t;
      b.vy=(rim[1]-b.y)/t+4.9*t;
      b.lock=t+.25;
    }else{
      const x=b.i===0?netX+(random()-.5)*(who==='You'?.32:.83):pins[target][0];
      const z=b.i===0?ends[side]:pins[target][1]+(who==='You'?0:(random()-.5)*.245);
      const d=hypot(x-b.x,z-b.z)||.1;
      const speed=b.i===0?2.42+d*.52:1.59+d*.61;
      b.vx=(x-b.x)/d*speed;b.vz=(z-b.z)/d*speed;
      if(pass){b.vx=-sin(angle)*1.85;b.vz=-cos(angle)*1.85;}
      b.vy=b.i===0?.90:.23;
    }
    event('paw',b);
    return true;
  }
  function stepBall(b,dt){
    if(b.resetIn>0&&(b.resetIn-=dt)<=0){
      if(b.i===2){target=(target+1+Math.floor(random()*2))%3;party++;}
      reset(b);return;
    }
    b.lock=max(0,b.lock-dt);b.age+=dt;
    const dx=b.x,dz=b.z,dy=b.y;
    if(b.age>(b.i===0?12:7)&&distance(b,b.start)>.023)b.returning=true;
    if(b.returning&&b.y<=b.r+.12){
      const d=distance(b,b.start);
      if(d<.03){reset(b);return}
      b.vx=.66*(b.start[0]-b.x)/d;b.vz=.66*(b.start[1]-b.z)/d;
    }
    b.x+=dt*b.vx;b.z+=dt*b.vz;
    b.y+=dt*(b.vy-4.9*dt);b.vy-=9.8*dt;
    // Raised cushions and the tunnel floor respond to rolling play.
    let support=abs(b.x+2.932)<.25&&abs(b.z-1.382)<.16?.039:0;
    for(let j=2;j<4;j++)if(distance(b,course[j])<.14)support=.055*(j-1);
    if(b.y<=b.r+support){
      b.y=b.r+support;
      if(b.vy<-.62)event('bounce',b);
      b.vy=b.vy<-.4?-b.vy*b.bounce:0;
      const speed=hypot(b.vx,b.vz);
      const f=max(0,1-(b.drag+.315/max(speed,.0001))*dt);
      b.vx*=f;b.vz*=f;
      if(speed>.82&&now-lastRoll>.99){event('roll',b);lastRoll=now;}
    }
    if(b.i===0&&abs(b.x-netX)<.306&&b.y<.305){
      if(dz>ends[0]&&b.z<=ends[0])score(b,'north','Goal');
      if(dz<ends[1]&&b.z>=ends[1])score(b,'south','Goal');
    }
    if(b.i===1&&b.x<-3.198&&b.y>.403&&b.y<.83&&abs(b.z-rim[2])<.30&&b.vx<0){b.x=-3.198;b.vx*=-.59;}
    if(b.i===1&&dy>=rim[1]&&b.y<rim[1]&&hypot(b.x-rim[0],b.z-rim[2])<.096)
      score(b,'basketball','Basket');
    if(b.i===2&&distance(b,pins[target])<.102&&b.y<.158&&!b.returning)score(b,'rolling','Pin');
    obstacles(b);
    b.angleX+=(b.z-dz)/b.r;b.angleZ-=(b.x-dx)/b.r;
  }
  function playerContact(b){
    if(!player||player.y>.44||b.y>player.y+.27||b.lock>0||b.resetIn>0)return;
    const dx=b.x-player.x,dz=b.z-player.z,d=hypot(dx,dz)||.01;
    if(d<.155+b.r&&player.moving){
      b.owner='You';b.lock=.15;b.age=0;b.returning=false;
      b.vx=dx/d*1.43;b.vz=dz/d*1.43;b.vy=.48;event('paw',b);
    }
  }
  function agilityStep(dt){
    if(!agility.active)return;
    agility.elapsed+=dt;
    if(!player||agility.elapsed>30){agility.active=false;agility.next=0;return;}
    if(distance(player,course[agility.next])<.24){
      event('hop',player);agility.next++;
      if(agility.next===course.length){
        scores.agility++;scores.personal++;
        agility.best=min(agility.best??Infinity,agility.elapsed);
        event('score',player,'Tunnel dash · '+agility.elapsed.toFixed(1)+' s · Best '+agility.best.toFixed(1));
        agility.active=false;agility.next=0;
      }
    }
  }
  function move(a,dt){
    if(a.away)return;
    const p=a.actor.position;
    a.left-=dt;a.cool=max(0,a.cool-dt);a.jump=max(0,a.jump-dt);a.paw=max(0,a.paw-dt);
    if(a.left<=0)schedule(a);
    let tx=a.x,tz=a.z,stop=.028,focus=false;
    const b=balls[a.game];
    if(a.game===3){
      [tx,tz]=course[a.stage];
      if(hypot(tx-p.x,tz-p.z)<.115){
        if(++a.stage>=course.length){
          scores.agility++;
          a.jump=.36;
          event('score',p,a.actor.name+' · Tunnel dash');
          schedule(a);
        }else if(a.stage>=2){
          a.jump=.36;event('hop',p);
        }
      }
    }else if(b){
      tx=b.x;tz=b.z;stop=a.r+.108;
      const d=hypot(tx-p.x,tz-p.z);
      if(d<stop+.065&&a.cool===0&&b.lock<=0&&b.y<.26){
        // Wind up for the paw contact so it coincides with the visible swipe.
        if(!a.winding){a.winding=.13;a.paw=.34;}
        a.winding-=dt;
        if(a.winding<=0){
          a.winding=0;
          const mate=family.find(q=>!q.away&&q!==a&&q.game===0);
          const pass=a.game===0&&mate&&random()<.35;
          const angle=pass?Math.atan2(p.x-mate.actor.position.x,p.z-mate.actor.position.z):a.yaw;
          if(strike(b,a.actor.name,a.side,pass,angle)){
            a.cool=1.4+random()*1.1;
            if(a.game===1)a.jump=.36;
          }
        }
      }else a.winding=0;
      if(a.cool>.52||b.resetIn>0||b.y>.26){
        tx=a.game===0?netX+(a.i===1?-.35:.35):b.start[0];tz=a.game===0?(a.side===0?1.36:-.19):b.start[1];
        focus=true;
      }
    }
    // Route around both fixed cat-nook furnishings, including a reserve
    // turning strip to the east of the sleeping shelf.
    if((p.z<.36&&tz>.46||p.z>1.075&&tz<1)&&min(p.x,tx)<-2.50){
      if(p.x< -2.39){tx=-2.315;tz=p.z;stop=.04;}
      else if(tz<.35||tz>1.10)tx=-2.285;
    }
    const dx=tx-p.x,dz=tz-p.z,d=hypot(dx,dz),speed=min(max(0,(d-stop)*4.88),a.game===-1?.57:(a.i===0?.86:1.12+a.i*.039));
    const next={x:p.x+dx/(d||1)*speed*dt,z:p.z+dz/(d||1)*speed*dt,r:a.r};
    for(const other of family)if(other!==a&&!other.away){
      const q=other.actor.position;
      fix(next,q.x,q.z,other.r+.03,true);
    }
    if(player&&player.y<.41)fix(next,player.x,player.z,.145,true);
    obstacles(next,true);
    const vx=next.x-p.x,vz=next.z-p.z,s=hypot(vx,vz);
    if(s>0){
      const step=min(1,dt*1.62/s);
      p.x+=vx*step;p.z+=vz*step;
    }
    a.vx=vx/(dt||1);a.vz=vz/(dt||1);
    if(focus||a.winding)a.yaw=Math.atan2(p.x-b.x,p.z-b.z);
    else if(d>.04)a.yaw=Math.atan2(-dx,-dz);
    else if(a.game===-1)a.yaw=PI*-.5;
    a.actor.rotation.y=a.yaw;
    let support=abs(p.x+2.932)<.25&&abs(p.z-1.382)<.16?.039:0;
    for(let j=2;j<4;j++)if(hypot(p.x-course[j][0],p.z-course[j][1])<.144)support=.055*(j-1);
    p.y=courtHeight+support+max(0,sin(a.jump*PI/.36))*.145;
  }
  function pose(a,dt){
    if(a.away)return;
    const resting=a.game===-1&&hypot(a.vx,a.vz)<.06;
    a.cat.pose({yaw:a.yaw,gait:a.jump>0?'airborne':hypot(a.vx,a.vz)>.07?'walk':'idle',velocity:[a.vx,0,a.vz],
      behavior:{swipe:a.paw>0?1-a.paw/.34:0,nap:resting&&a.i===0?.7:0,inspect:resting?.15:.68,look:sin(now*2+a.i)*.24,groom:resting&&a.i!==0?.59:0}},dt);
  }
  function resolvePair(a,b){
    if(a.resetIn>0||b.resetIn>0||a.returning||b.returning)return;
    const x=b.x-a.x,z=b.z-a.z,y=b.y-a.y;
    if(abs(x)>=a.r+b.r||abs(z)>=a.r+b.r)return
    const d=hypot(x,z,y);
    if(d>=a.r+b.r||d<1e-5)return;
    const nx=x/d,nz=z/d,ny=y/d,sep=(a.r+b.r-d)*.5;
    const j=.83*max(0,(a.vx-b.vx)*nx+(a.vz-b.vz)*nz+(a.vy-b.vy)*ny);
    a.x-=nx*sep;a.z-=nz*sep;a.vx-=nx*j;a.vz-=nz*j;a.vy-=ny*j;
    b.x+=nx*sep;b.z+=nz*sep;b.vx+=nx*j;b.vz+=nz*j;b.vy+=ny*j;
    obstacles(a);obstacles(b);
  }
  function tick(seconds,visible=true){
    // Fixed maximum substep keeps the balls inside the court even at 12 FPS.
    const dt=clamp(seconds,0,.16);
    const n=max(1,Math.ceil(dt*90));
    for(let k=0;k<n;k++){
      now+=dt/n;flash=max(0,flash-dt/n);
      for(const b of balls){stepBall(b,dt/n);playerContact(b);}
      resolvePair(balls[0],balls[1]);resolvePair(balls[0],balls[2]);resolvePair(balls[2],balls[1]);
      agilityStep(dt/n);
      for(const a of family)move(a,dt/n);
    }
    if(visible)for(const a of family)pose(a,dt);
  }
  function context(point,angle=0){
    const previous=player;
    player=offer=null;
    if(!point||point.y>1||point.y<-.3||point.x< -4||point.x>-.35||point.z< -1.75||point.z>2.92)return null;
    const {x,y,z}=point;
    const moving=!!previous&&hypot(previous.x-x,previous.z-z)>.001;
    player={x,y,z,moving,angle};
    if(agility.active){offer={id:3};return 'End dash · '+agility.next+'/4 · '+agility.elapsed.toFixed(1)+' s';}
    let best=.71;
    for(const b of balls){
      if(b.resetIn>0||b.y>.32)continue;
      const d=hypot(b.x-x,b.z-z);
      if(d<best){best=d;offer={id:b.i,b};}
    }
    const toStart=distance(player,course[0]);
    if(toStart<min(best,.52)){offer={id:3};return 'Start tunnel dash · follow the lights';}
    if(!offer)return null;
    if(offer.id===0){
      const aligned=abs(cos(angle))>.44;
      offer.pass=!aligned;
      offer.side=cos(angle)>0?0:1;
      return (aligned?'Kick':'Pass')+' · Soccer '+scores.north+' : '+scores.south;
    }
    return offer.id===1?'Shoot · Hoops '+scores.basketball:'Roll · Lit pin '+scores.rolling;
  }
  function use(){
    if(!player||!offer||now-lastUse<.20)return false;
    lastUse=now;
    if(offer.id===3){
      agility.active=!agility.active;agility.elapsed=0;agility.next=0;
      event('hop',player,agility.active?'Follow the lit hoops':'Dash ended');
      return true;
    }
    if(offer.b.owner==='You'&&offer.b.lock<=.15)offer.b.lock=0;
    return strike(offer.b,'You',offer.side,offer.pass,player.angle);
  }
  function stats(){
    return {scores:{...scores},touches:{...touches},visits:{...visits},agility:{...agility},targets:{lit:target,round:party},
      balls:balls.map(b=>({id:games[b.i],position:[b.x,courtHeight+b.y,b.z],velocity:[b.vx,b.vy,b.vz],owner:b.owner,reset:b.resetIn})),
      family:family.map(a=>({name:a.actor.name,away:a.away,activity:a.away?'visiting':a.activity,position:a.actor.position.toArray()}))};
  }
  return {balls,tick,context,use,stats,agility,get marker(){return flash>0?marker:-1},get flash(){return flash},get target(){return target}};
}
