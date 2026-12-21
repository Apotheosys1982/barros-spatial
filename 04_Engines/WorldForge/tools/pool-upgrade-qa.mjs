import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const html=resolve(process.env.WORLDSHELL_HTML??'dist/index.html');
const out=resolve(process.argv[2]??'../../09_Verification/worldforge/pool-upgrade');
await mkdir(out,{recursive:true});
const receipt={sha256:createHash('sha256').update(await readFile(html)).digest('hex'),checks:[],errors:[]};
const browser=await chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
page.setDefaultTimeout(10500);
page.on('pageerror',error=>receipt.errors.push(error.message));
page.on('console',event=>{if(event.type()==='error')receipt.errors.push(event.text());});
const uri=pathToFileURL(html).href;
const shot=name=>page.screenshot({path:join(out,name+'.png')});
const check=(name,detail)=>{receipt.checks.push({name,detail});console.log('PASS',name);};
async function launch(species,position,yaw){
  await page.goto(uri);
  await page.waitForFunction(()=>window.worldShell);
  await page.evaluate(async({position,yaw})=>{
    const config=worldShell.config();
    config.motion.spawn={position,yawDegrees:yaw,pitchDegrees:-4};
    await worldShell.configure(config);
  },{position,yaw});
  if(species==='cat'||species==='classic'){
    if(species==='classic')await page.locator('button[data-coat=classic]').click();
    await page.click('#start-game');
  }
  else{
    await page.locator('#wildwood-picker summary').click();
    await page.click('#escape-'+species);
  }
}
async function hold(key,test,arg){
  await page.keyboard.down(key);
  try{await page.waitForFunction(test,arg);}
  finally{await page.keyboard.up(key);}
}
try{
  await page.goto(uri+'?quickplay=1&view=pool');
  await page.waitForFunction(()=>window.worldShell?.pool()?.swimmers.some(id=>id.startsWith('bird')));
  const npc=await page.evaluate(()=>worldShell.pool());
  assert.ok(npc.entries>0&&npc.splashes>0&&npc.ripples>0);
  await shot('terrace-and-boards');
  check('Larger pool renders with visible water activity driven by wildlife NPCs',npc);

  for(const species of ['cat','classic','rabbit','squirrel','bird']){
    await launch(species,species==='bird'?[.8,2.2,-8.4]:[5.26,0,-8.25],90);
    const swims=()=>{
      const m=worldShell.motion.snapshot();
      return m.critter?.state==='swimming'||m.player.gait==='swim';
    };
    if(species==='bird')await hold('Control',swims);
    else await hold('w',swims);
    await page.waitForFunction(()=>worldShell.pool().swimmers.includes('player'));
    const before=await page.evaluate(()=>worldShell.pool().strokes);
    const x=await page.evaluate(()=>{
      const m=worldShell.motion.snapshot();
      return (m.critter??m.player).position[0];
    });
    await hold('w',x=>{
      const m=worldShell.motion.snapshot();
      return (m.critter??m.player).position[0]<x-.57;
    },x);
    await page.waitForFunction(before=>worldShell.pool().strokes>before,before);
    if(species==='cat'||species==='classic'){
      await page.keyboard.down('w');
      let stroke;
      try{
        stroke=await page.evaluate(()=>new Promise(resolve=>{
          const started=performance.now(), power=[], coast=[];
          function sample(now){
            const {gait,swimPhase,velocity}=worldShell.motion.snapshot().player;
            if(gait==='swim'){
              const speed=Math.hypot(velocity[0],velocity[2]);
              if(swimPhase>=.38&&swimPhase<.55)power.push(speed);
              if(swimPhase>=.83&&swimPhase<.99)coast.push(speed);
            }
            if(now-started<1530)requestAnimationFrame(sample);
            else resolve({power,coast});
          }
          requestAnimationFrame(sample);
        }));
      }finally{await page.keyboard.up('w');}
      assert.ok(stroke.power.length>=3&&stroke.coast.length>=3,JSON.stringify(stroke));
      const powered=Math.max(...stroke.power), gliding=Math.min(...stroke.coast);
      assert.ok(powered-gliding>.32&&gliding>.55,JSON.stringify({powered,gliding}));
      check(species+' gains speed in the pull and keeps moving through the glide',{powered,gliding});
      await page.keyboard.down('Control');
      await hold('w',()=>worldShell.motion.snapshot().player.position[0]<.50);
      await page.keyboard.up('Control');
      const level=await page.evaluate(()=>{
        const config=worldShell.config();
        const surface=config.integration.position[1]+.075-.185;
        const attachment=worldShell.motion.characterAttachment(),head=attachment.getObjectByName('Head');
        const y=head.getWorldPosition(head.position.clone()).y;
        const body=worldShell.motion.snapshot().player;
        return {y,surface,feet:body.position[1],gait:body.gait,grounded:body.grounded};
      });
      assert.ok(level.y-level.surface>.09,JSON.stringify(level));
      assert.ok(level.feet-level.surface>-.30,JSON.stringify(level));
      assert.equal(level.gait,'swim');
      assert.equal(level.grounded,false);
      check(species+' maintains a visible head and surface-level stroke across deep water under Ctrl input',level);
    }
    await shot(species+'-swim');
    if(species==='bird')await hold('Space',()=>worldShell.motion.snapshot().critter.state==='flapping');
    else await hold('s',()=>{
      const m=worldShell.motion.snapshot(),body=m.critter??m.player;
      return body.position[0]>4.46&&(body.state==='grounded'||body.grounded);
    });
    check(species+' physically enters, swims with a wake and gets out',await page.evaluate(()=>worldShell.pool()));
  }
  for(const [id,position,yaw] of [
    ['club-board',[-6.69,.075,-8.07],-90],
    ['high-platform',[2.18,.075,-16.57],180]
  ]){
    // Start at the bottom of each stair and reach the takeoff under real input.
    await launch('cat',position,yaw);
    await hold('w',id=>worldShell.motion.snapshot().stunt?.id===id,id);
    await page.waitForFunction(id=>worldShell.motion.snapshot().lastStunt?.id===id,id);
    const result=await page.evaluate(()=>worldShell.motion.snapshot());
    assert.ok(result.lastStunt.landed&&result.lastStunt.splash);
    check(id+' approach, automatic dive, splash and recovery',result.lastStunt);
  }

  assert.deepEqual(receipt.errors,[]);
  receipt.passed=true;
}catch(error){
  receipt.errors.push(error.message);
  receipt.state=await page.evaluate(()=>({motion:window.worldShell?.motion.snapshot(),pool:window.worldShell?.pool()})).catch(()=>null);
  throw error;
}finally{await writeFile(join(out,'browser.json'),JSON.stringify(receipt,null,2)+'\n');await browser.close();}
