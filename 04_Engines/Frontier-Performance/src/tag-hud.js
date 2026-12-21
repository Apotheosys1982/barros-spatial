import {parkBounds} from "./cat-park.js";

export function mountTagHud(world,find){
  const panel=find('chase'), lock=find('lock-on'), reward=find('reward');
  const course=find('park-course'), stations=[...course.querySelectorAll('[data-park-mark]')];
  let parkKey='',hide, lastScene, parkSerial=0, bats=0, key='';
  function flash(amount,label){
    clearTimeout(hide);
    find('earned').textContent=amount;
    find('catch-kind').textContent=label;
    reward.hidden=false;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      reward.animate([{transform:'translateX(-50%) scale(.8)'},{transform:'translateX(-50%) scale(1.12)',offset:.5},
        {transform:'translateX(-50%) scale(1)'}],{duration:240});
    hide=setTimeout(()=>{reward.hidden=true;},1450);
  }
  let framePoints=0,frameTags=0,frameSet=false;
  world.events.addEventListener('tag',({detail})=>{
    framePoints+=detail.points;
    frameTags++;
    frameSet||=detail.set;
    const kind=frameTags>1?frameTags+' tagged':detail.species+(detail.pounce?' pounce':' tagged');
    flash('+'+framePoints,frameSet?'All three!  +500 bonus':kind+(detail.combo>1?'  ×'+detail.combo:''));
  });
  world.events.addEventListener('huntframe',({detail:target})=>{
    framePoints=frameTags=0;
    frameSet=false;
    const scene=world.current;
    if(scene!==lastScene){
      lastScene=scene;reward.hidden=true;key='';bats=0;parkSerial=0;
    }
    lock.hidden=true;
    const [px,,pz]=scene.navigation.player.state.position;
    course.hidden=panel.hidden||!scene.park||px<parkBounds.left-1.8||px>parkBounds.right+.8||
      pz<parkBounds.far-1.5||pz>parkBounds.near+1.15;
    if(panel.hidden)return;
    if(target&&scene.navigation.usesPlayer){
      const [x,y,z]=target.position;
      const [left,top]=world.project([x,y+(target.species==='bird'?.51:.81),z]);
      if(left>65&&left<innerWidth-65&&top>45&&top<innerHeight-40){
        lock.hidden=false;
        lock.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(top)+'px,0) translate(-50%,-100%)';
        lock.dataset.target=target.id;
      }
    }
    const current=scene.park?.bats??0;
    if(current>bats) flash('Swat!','Playground');
    bats=current;
    const park=scene.park?.snapshot(false);
    if(park&&!course.hidden){
      const names=park.marks.join(',');
      if(parkKey!==names){
        parkKey=names;
        find('park-count').textContent=park.marks.length+' / '+stations.length;
        for(const station of stations) station.classList.toggle('done',park.marks.includes(station.dataset.parkMark));
      }
    }
    if(park&&park.serial>parkSerial){
      flash(park.marks.length+' / 5',park.last);
      parkSerial=park.serial;
    }
    const s=scene.score.snapshot();
    find('combo-fill').style.transform='scaleX('+s.remaining/10+')';
    const next=s.points+'-'+s.combo;
    if(next===key) return;
    key=next;
    find('score').textContent=s.points.toLocaleString('en-US');
    find('personal-best').textContent=s.best.toLocaleString('en-US');
    find('tag-count').textContent=s.tags+(s.tags===1?' tag':' tags')+(s.sets?' · '+s.sets+' sets':'');
    find('combo').textContent='×'+Math.max(1,s.combo);
    find('combo').classList.toggle('hot',s.combo>1);
    for(const species of ['rabbit','bird','squirrel'])
      find('mark-'+species).classList.toggle('caught',s.collection.includes(species));
  });
}
