import {mountCreator} from './creator.js';
export function mountPauseMenu(world,find){
  mountCreator(world,find);
  const root=find('world'),screen=find('pause-screen'),canvas=find('scene');
  const menu=find('hud-menu'),resume=find('pause-resume'),title=find('title-screen');
  const tabs=[...screen.querySelectorAll('[data-pause-tab]')];
  const panels=[...screen.querySelectorAll('[data-pause-panel]')];
  const add=(target,...ids)=>find(target).append(...ids.map(find));
  const modeRow=root.querySelector('.modes');
  find('pause-modes').append(...modeRow.children);
  add('pause-avatar','avatar');
  add('pause-actions','park','roof-trip','reset');
  add('pause-camera-actions','cat-close');
  add('pause-views','view','save-view');
  for(const id of ['light','quality'])find('pause-graphics').append(find(id).closest('label'));
  find('pause-motion').append(...root.querySelector('.motion-settings').children);

  let open=false;
  function select(tab){
    for(const item of tabs)item.setAttribute('aria-pressed',item.dataset.pauseTab===tab);
    for(const panel of panels)panel.hidden=panel.dataset.pausePanel!==tab;
  }
  function toggle(next){
    if(next&&(!title.hidden||root.classList.contains('cinematic')))return;
    open=next;
    screen.hidden=!open;
    root.classList.toggle('in-pause',open);
    world.current.navigation.pause(open);
    for(const node of root.children){
      if(node!==screen&&node!==title&&node!==find('error'))node.inert=open;
    }
    if(open)resume.focus({preventScroll:true});
    else canvas.focus({preventScroll:true});
  }

  for(const tab of tabs)tab.addEventListener('click',()=>select(tab.dataset.pauseTab));
  menu.onclick=()=>toggle(true);
  resume.onclick=()=>toggle(false);
  find('pause-title').onclick=()=>{toggle(false);find('open-title').click();};
  const roof=find('roof-trip'), takeRoof=roof.onclick;
  roof.onclick=e=>{toggle(false);takeRoof(e);};
  const sand=document.createElement('button');
  sand.textContent='Sand garden';sand.id='sand-trip';
  find('pause-actions').append(sand);
  world.events.addEventListener('huntframe',()=>{sand.hidden=!world.current.park||world.current.versus.active;});
  sand.onclick=()=>{
    const nav=world.current.navigation;
    toggle(false);
    if(['bird','rabbit','squirrel'].includes(nav.avatar))nav.placeCritter([-26,.16,5.15]);
    else nav.visitPark([-26,.16,5.15]);
    world.current.sandHud?.enter();
  };
  const park=find('park'), goToPark=park.onclick;
  park.onclick=event=>{toggle(false);goToPark(event);};
  document.addEventListener('keydown',event=>{
    if(event.repeat||!title.hidden||root.classList.contains('cinematic'))return;
    if(open&&event.code==='Tab'){
      const items=[...screen.querySelectorAll('button,select,input')].filter(item=>!item.disabled&&item.getClientRects().length);
      if(!items.length)return;
      const index=items.indexOf(document.activeElement);
      if(index<0||(!event.shiftKey&&index===items.length-1)||(event.shiftKey&&index===0)){
        event.preventDefault();
        items[event.shiftKey?items.length-1:0].focus();
      }
      return;
    }
    if(event.code==='Escape'&&(open||!document.pointerLockElement)){
      event.preventDefault();
      event.stopImmediatePropagation();
      toggle(!open);
    }else if(event.code==='KeyM'&&(open||document.activeElement===canvas)){
      event.preventDefault();
      toggle(!open);
    }
  },true);
}
