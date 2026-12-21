import {critterSpecies} from './critter-escape.js';
export function mountTitle(world,find,{selectAvatar,startup,parkSpawn,restoreView}){
  const screen=find('title-screen'), field=find('title-avatar'), root=find('world');
  const play=find('start-game'), tour=find('title-tour'), resume=find('resume-game');
  const versus=find('title-versus'),bird=find('title-bird'),result=find('versus-result');
  const canvas=find('scene');
  const nav=()=>world.current.navigation;
  const chrome=[...root.children].filter(node=>![screen,find('error'),canvas].includes(node));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let titleActive=true, entered=false;
  const started=performance.now();
  const pickers=[...screen.querySelectorAll('[data-coat]')];
  function selectCoat(coat){
    field.value=coat;
    for(const picker of pickers) picker.setAttribute('aria-pressed',picker.dataset.coat===coat);
  }
  selectCoat(startup.get('avatar')==='classic'?'classic':'cat');
  for(const picker of pickers) picker.onclick=()=>selectCoat(picker.dataset.coat);
  field.onchange=()=>selectCoat(field.value);
  function setOpen(open){
    titleActive=open;
    if(!open&&world.current.versus.snapshot().state==='finished')world.current.versus.stop();
    screen.hidden=!open;
    root.classList.toggle('at-title',open);
    for(const node of chrome) node.inert=open;
    canvas.tabIndex=open?-1:0;
    nav().pause(open);
    if(open){
      (entered?resume:play).focus({preventScroll:true});
    }else {nav().hideTitleCats();canvas.focus({preventScroll:true});}
  }
  function start(avatar,competitive=false){
    world.current.versus.stop();
    world.current.escape?.stop();
    result.hidden=true;
    resume.hidden=false;
    setOpen(false);
    entered=true;
    world.current.rec?.fresh();
    selectAvatar(avatar);
    if(avatar==='human'){
      nav().setMode('director');
      restoreView();
    }else{
      nav().setMode('third');
      nav().reset();
      if(critterSpecies.includes(avatar))world.current.escape?.start(avatar);
      if(competitive)world.current.versus.start(nav().player.state.position,nav().coat);
      if(!competitive&&!critterSpecies.includes(avatar)&&startup.has('park')&&world.current.park) nav().visitPark(parkSpawn);
    }
  }
  play.disabled=tour.disabled=bird.disabled=false;
  versus.disabled=!world.current.wildlife;
  play.onclick=()=>start(field.value);
  tour.onclick=()=>start('human');
  versus.onclick=()=>start(field.value,true);
  bird.onclick=()=>start('bird');
  for(const species of critterSpecies)find('escape-'+species).onclick=()=>start(species);
  find('versus-rematch').onclick=()=>start(field.value,true);
  find('versus-title').onclick=()=>{
    world.current.versus.stop();result.hidden=true;resume.hidden=true;entered=false;
    setOpen(true);
  };
  let lastMatch='',lastTime=null;
  world.events.addEventListener('huntframe',()=>{
    const match=world.current.versus.snapshot();
    const active=match.state==='countdown'||match.state==='running';
    root.classList.toggle('in-versus',active);
    find('versus-hud').hidden=titleActive||!active;
    if(active){
      const seconds=Math.ceil(match.left);
      const display=match.state==='countdown'?'Starts in '+seconds:Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      const status=[display,match.player,match.opponent].join('/');
      if(status!==lastTime){
        lastTime=status;
        find('versus-clock').textContent=display;
        find('versus-you').textContent=match.player;
        find('versus-rival').textContent=match.opponent;
      }
    }
    if(match.state==='finished'&&lastMatch!=='finished'&&!titleActive){
      find('versus-outcome').textContent=match.player===match.opponent?'Draw!':match.player>match.opponent?'You win!':'Rival wins!';
      find('versus-summary').textContent='You '+match.player+' ('+match.catches[0]+' tags) · Rival '+match.opponent+' ('+match.catches[1]+' tags)';
      nav().pause(true);
      result.hidden=false;
      find('versus-rematch').focus({preventScroll:true});
    }
    lastMatch=match.state;
  });
  resume.onclick=()=>setOpen(false);
  find('open-title').onclick=()=>setOpen(true);
  addEventListener('keydown',event=>{
    if(event.code==='Escape'&&titleActive&&entered){
      event.preventDefault();
      setOpen(false);
    }
    if(startup.has('quickplay')&&event.code==='KeyM'&&!titleActive&&!event.repeat&&
      document.activeElement===canvas&&!root.classList.contains('cinematic')){
      event.preventDefault();
      setOpen(true);
    }
  });
  world.events.addEventListener('huntframe',()=>{
    if(titleActive&&!entered){
      screen.dataset.shot=nav().titleShot(reduce.matches?0:(performance.now()-started)/1000,field.value);
    }
  });
  if(startup.has('quickplay')){
    start(['cat','classic'].includes(startup.get('avatar'))||startup.has('park')?field.value:'human');
  }else{
    nav().titleShot(0,field.value);
    setOpen(true);
  }
}
