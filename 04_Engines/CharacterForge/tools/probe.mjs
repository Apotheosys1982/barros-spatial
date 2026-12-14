import {createServer} from 'node:http';
import {join} from 'node:path';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {bundle,lab,library,shared} from './build.mjs';

const advanced=process.argv.includes('--advanced');
const out=join(lab,advanced?'09_Verification/characterforge-advanced':'09_Verification/characterforge');
const code=await bundle('src/probe.js');
const server=createServer(async (req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    const name=decodeURIComponent(url.pathname.slice(1));
    if(!name){res.setHeader('content-type','text/html');res.end('<!doctype html><style>body{margin:0}</style><script defer src="/probe.js"></script>');return;}
    if(name==='probe.js'){res.setHeader('content-type','text/javascript');res.end(code);return;}
    if(!/^[\w .()/\-]+$/.test(name)||name.split('/').includes('..'))throw Error('path');
    res.end(await readFile(join(library,name)));
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const norm=({rawBounds:{min,max},samples},angle=0)=>{
  const cos=Math.cos(angle),sin=Math.sin(angle),h=max[1]-min[1];
  return samples.map(([x,y,z])=>{
    const dx=(x-(min[0]+max[0])/2)/h,dz=(z-(min[2]+max[2])/2)/h;
    return [dx*cos+dz*sin,(y-min[1])/h,dz*cos-dx*sin];
  });
};
function nearest(reference){
  const cell=.04,key=(x,y,z)=>x+'|'+y+'|'+z,index=val=>Math.floor(val/cell);
  const bins=new Map();
  for(const point of reference){
    const k=key(...point.map(index));
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(point);
  }
  return points=>{
    const values=points.map(([x,y,z])=>{
      const [ix,iy,iz]=[x,y,z].map(index);
      let best=.12**2;
      for(let i=ix-2;i<=ix+2;i++)for(let j=iy-2;j<=iy+2;j++)for(let k=iz-2;k<=iz+2;k++)
        for(const [a,b,c] of bins.get(key(i,j,k))??[])
          best=Math.min(best,(a-x)**2+(b-y)**2+(c-z)**2);
      return Math.sqrt(best);
    }).sort((a,b)=>a-b);
    return {p50:values[Math.floor(values.length*.5)],p95:values[Math.floor(values.length*.95)]};
  };
}
const {chromium}=shared('playwright-core');
const chrome=await chromium.launch({channel:'chrome',args:['--disable-software-rasterizer']});
await mkdir(out,{recursive:true});
const results={};
try{
  if(!advanced)for(const [id,file,kind,map] of [
    ['parts','originals/Mishellxy(1).glb','glb'],
    ['quad','v0.1.0/Mishellxy-quad.obj','obj','v0.1.0/Original-Ink.jpg'],
    ['usd','originals/Mishellxy.usdz','usd'],
    ['master','originals/Mishellxy.glb','glb']
  ]){
    const page=await chrome.newPage({viewport:{width:768,height:768}});
    try{
      await page.goto('http://127.0.0.1:'+server.address().port);
      await page.waitForFunction(()=>window.probe);
      const result=await page.evaluate(async([file,kind,map])=>probe.load(file,kind,map),[file,kind,map]);
      results[id]=result;
      await page.screenshot({path:join(out,id+'-front.png')});
      if(id==='parts'||id==='quad'){
        await page.evaluate(()=>probe.view(Math.PI/2));
        await page.screenshot({path:join(out,id+'-side.png')});
      }
      console.log(id,result.rawBounds,result.meshes.length,result.meshes.reduce((sum,m)=>sum+m.triangles,0));
    }catch(error){results[id]={error:error.message};console.error(id,error.message);}
    finally{await page.close();}
  }
  if(results.parts?.samples){
    const compare=nearest(norm(results.parts));
    results.alignment={method:'Centred and height-normalised samples to segmented GLB; capped search at 0.12 heights',
      referenceSamples:results.parts.samples.length};
    for(const id of ['quad','usd','master']){
      if(!results[id]?.samples)continue;
      results.alignment[id]=[-180,-135,-90,-45,0,45,90,135].map(yaw=>({yaw,
        ...compare(norm(results[id],yaw*Math.PI/180))})).sort((a,b)=>a.p95-b.p95);
    }
  }
  for(const r of Object.values(results))delete r.samples;
  const page=await chrome.newPage({viewport:{width:768,height:768}});
  try{
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.waitForFunction(()=>window.probe);
    const rig=await page.evaluate(advanced=>probe.rig(advanced),advanced);
    results.rig=rig.stats;
        if(advanced){
      await mkdir(join(library,'v0.2.0'),{recursive:true});
      await writeFile(join(library,'v0.2.0/Mishellxy-advanced-seated.glb'),Buffer.from(rig.bytes,'base64'));
      await writeFile(join(library,'v0.2.0/garment-mask.png'),Buffer.from(rig.mask,'base64'));
      await page.evaluate(()=>probe.wardrobe());
      await page.screenshot({path:join(out,'garment-probe.png')});
    }else await writeFile(join(library,'v0.1.0/Mishellxy-seated-rig.glb'),Buffer.from(rig.bytes,'base64'));
    await page.evaluate(()=>probe.material('4k'));
    await page.screenshot({path:join(out,'rig-4k.png')});
    await page.evaluate(()=>probe.material('2k'));
    await page.screenshot({path:join(out,'rig-2k.png')});
    await page.evaluate(()=>{probe.material('4k');probe.posed();});
    await page.screenshot({path:join(out,'rig-posed.png')});
    console.log(results.rig);
  }finally{await page.close();}
}finally{
  await writeFile(join(out,'browser-source-comparison.json'),JSON.stringify(results,null,2)+'\n');
  await chrome.close();
  server.close();
}
