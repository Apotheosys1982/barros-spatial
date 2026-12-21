import {createHunter} from './versus.js';

export const critterSpecies=['rabbit','squirrel','bird'];
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
export function createCritterEscape(scene,navigation,habitat,wildlife,settings){
  let cats=[],species=null,transit=null,caught=0,hunted=0,escapeTime=0,grace=0,recent='',route=null,pulse=0;
  function stop(){
    for(const cat of cats)cat.dispose();
    cats=[];species=transit=route=null;
    navigation.hideCritter(false);
  }
  function start(next){
    if(!critterSpecies.includes(next))throw Error('Choose a wild critter.');
    stop();
    species=next;
    caught=hunted=escapeTime=0;grace=2.5;recent='';pulse=0;
    const [x,y,z]=navigation.critterPosition();
    cats=[
      createHunter(scene,settings,navigation.solids,[x-7.1,y,z+1.6],'lynx','Ash · wildlife hunter',7.75),
      createHunter(scene,settings,navigation.solids,[x+7.9,y,z-1.55],'classic','Rusty · wildlife hunter',7.28)
    ];
  }
  function use(){
    if(!species||transit||navigation.isPaused)return false;
    const pos=navigation.critterPosition();
    const shelter=habitat.near(species,pos);
    const move=habitat.approach(species,pos);
    if(move?.path){
      if(navigation.routeCritter(move.path)){
        grace=6;recent=move.label;pulse=1.5;
      }
      return true;
    }
    if(move?.position){navigation.placeCritter(move.position);recent='Resting in the nest';pulse=1.8;return true;}
    if(!shelter)return false;
    if(shelter.kind==='burrow'){
      transit={left:.85,destination:habitat.exit(shelter).position,kind:'burrow'};
      recent='Tunneling to another burrow';
      navigation.hideCritter(true);
    }else if(shelter.kind==='tree'){
      navigation.placeCritter(shelter.position);
      recent='Resting in the canopy';pulse=2;
    }else return false;
    return true;
  }
  function respawnPoint(position){
    const size=navigation.solids.size;
    const options=[[0,0,7.4],[-.24*size[0],0,.21*size[1]],[.19*size[0],0,.18*size[1]],
      [.17*size[0],0,-.32*size[1]],[-.24*size[0],0,-.30*size[1]]];
    const valid=options.filter(at=>!navigation.solids.contacts(at[0],navigation.solids.heightAt(at[0],at[2])+.02,at[2],.34,.19).length);
    const score=at=>Math.min(...cats.map(cat=>length(at,cat.position)),length(at,position));
    const picked=(valid.length?valid:options).reduce((best,at)=>score(at)>score(best)?at:best);
    return [picked[0],navigation.solids.heightAt(picked[0],picked[2])+.025,picked[2]];
  }
  function advance(dt,animals){
    if(!species||navigation.isPaused)return;
    const position=navigation.critterPosition();
    const sheltered=habitat.near(species,position);
    route=habitat.waypoint(species,position);
    const protectedNow=Boolean(sheltered&&sheltered.kind!=='burrow');
    if(transit){
      transit.left-=dt;
      if(transit.left<=0){
        navigation.placeCritter(transit.destination);
        navigation.hideCritter(false);
        recent=transit.kind==='burrow'?'Emerged at a linked burrow':'Back in the wild';
        transit=null;grace=2.2;pulse=2.2;
      }
    }else{escapeTime+=dt;grace=Math.max(0,grace-dt);}
    const prey=[...animals];
    if(!transit)prey.push({id:'player',species,position,protected:protectedNow||grace>0});
    cats[0].advance(dt,prey,cats[1].target);
    cats[1].advance(dt,prey,cats[0].target);
    pulse=Math.max(0,pulse-dt);
    if(transit||grace>0||protectedNow)return;
    for(const cat of cats){
      if(!cat.hit('player',position))continue;
      caught++;
      wildlife.burst(position);
      navigation.hideCritter(true);
      recent='Caught! Reappearing across the map';
      transit={left:1.85,destination:respawnPoint(position),kind:'tag'};
      break;
    }
  }
  return {start,stop,use,advance,tagged(){hunted++;},get active(){return species!==null;},
    get hunters(){return cats.map((cat,i)=>({id:i===0?'ash':'rusty',position:cat.position,hit:cat.hit,swimming:cat.swimming}));},
    waypoints:()=>cats.map(cat=>({head:cat.waypoint(),feet:cat.position})),
    snapshot(){
      const p=species?navigation.critterPosition():null;
      const site=p?habitat.near(species,p):null;
      return {species,caught,hunted,escapeTime,grace,transit:transit?.kind??null,
        message:transit||pulse?recent:'',refuge:site?.label??null,kind:site?.kind??null,
        action:p&&!transit?habitat.approach(species,p)?.label??null:null,
        nearest:p&&route?{label:route.label,position:route.position.slice(),distance:Math.round(length(p,route.position))}:null,
        hunters:cats.map((cat,index)=>({name:index===0?'Ash':'Rusty',target:cat.target,striking:cat.striking,swipe:cat.swipe,position:cat.position.slice()}))};
    }
  };
}
