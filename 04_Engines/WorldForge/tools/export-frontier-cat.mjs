import {AnimationClip,QuaternionKeyframeTrack,VectorKeyframeTrack} from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {writeFile} from 'node:fs/promises';
import {createCatRig} from '../src/cat-rig.js';

globalThis.FileReader=class {
  readAsArrayBuffer(blob){
    blob.arrayBuffer().then(result=>{this.result=result;this.onloadend();});
  }
};

// This exporter preserves the original orange cat asset and its animation tracks.
const rig=createCatRig('classic');
const nodes=[];
rig.root.traverse(node=>{if(node.isGroup) nodes.push(node);});
const stepsPerSecond=30;
const animations=[];
for(const [name,gait,speed] of [
  ['Idle','idle',2.6],['Walk','walk',10],['Sprint','sprint',19],['Climb','climb',13],['Swim','swim',11]
]){
  const time=2*Math.PI/speed;
  const count=Math.max(12,Math.ceil(time*stepsPerSecond));
  const dt=time/count;
  const times=Array.from({length:count+1},(_,i)=>i*dt);
  const rotations=nodes.map(()=>[]);
  const positions=nodes.map(()=>[]);
  const state={gait,yaw:0};
  for(let i=0;i<count*2;i++) rig.pose(state,dt);
  for(let i=0;i<=count;i++){
    if(i) rig.pose(state,dt);
    for(const [j,node] of nodes.entries()){
      rotations[j].push(...node.quaternion.toArray());
      positions[j].push(...node.position.toArray());
    }
  }
  const tracks=nodes.flatMap((node,i)=>[
    new QuaternionKeyframeTrack(node.uuid+'.quaternion',times,rotations[i]),
    new VectorKeyframeTrack(node.uuid+'.position',times,positions[i]),
  ]);
  animations.push(new AnimationClip(name,time,tracks));
}
for(let i=0;i<45;i++) rig.pose({gait:'idle',yaw:0},1/30);
const buffer=await new GLTFExporter().parseAsync(rig.root,{binary:true,animations});
const data=Buffer.from(buffer);
const document=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
if(document.animations.length!==animations.length||document.meshes.length<40) throw new Error('Incomplete cat GLB.');
const target=new URL('../../../07_AssetLibrary/FrontierCat/frontier-cat.glb',import.meta.url);
await writeFile(target,data);
console.log(`${document.meshes.length} meshes, ${document.nodes.length} nodes, ${document.animations.map(a=>a.name).join(', ')} clips, ${data.length} bytes`);
