import * as T from 'three';

export const garmentPalettes={ink:null,rose:[147,48,98],jade:[37,121,99],blue:[59,86,152]};
export const patterns=['solid','pinstripe','diamond'];
export const accessories={
  wristlet:{label:'Wrist cuff',bone:'Wrist'},
  pendant:{label:'Collar pendant',bone:'Torso'}
};

function exclusion(mesh){
  mesh.updateWorldMatrix(true,false);
  const positions=mesh.geometry.attributes.position;
  const point=new T.Vector3(),cells=new Map(),width=.018;
  const address=value=>Math.floor(value/width);
  const key=(x,y,z)=>x+':'+y+':'+z;
  for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
    const region=key(...point.toArray().map(address));
    if(!cells.has(region))cells.set(region,[]);
    cells.get(region).push(point.toArray());
  }
  return (x,y,z)=>{
    const [I,J,K]=[x,y,z].map(address);
    for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++)for(let k=K-1;k<=K+1;k++){
      for(const p of cells.get(key(i,j,k))??[])
        if((p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2<width**2)return true;
    }
    return false;
  };
}
export function garmentMask(mesh,image,hair,size=1024){
  const excludeHair=exclusion(hair);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const {position,uv}=mesh.geometry.attributes,index=mesh.geometry.index;
  ctx.fillStyle='#fff';
  ctx.beginPath();
  for(let i=0;i<index.count;i+=3){
    const vertices=[index.getX(i),index.getX(i+1),index.getX(i+2)];
    const avg=(attribute,axis)=>vertices.reduce((s,v)=>s+attribute[axis](v),0)/3;
    const x=avg(position,'getX'),y=avg(position,'getY'),z=avg(position,'getZ');
    // Restrict the texture inference to the front garment. Ink outside this
    // region, including eyes, hair, shoes and skin elsewhere, stays untouched.
    if(x<-.205||x>.133||y<.475||y>.772||z<-.13||excludeHair(x,y,z))continue;
    const coords=vertices.map(v=>[uv.getX(v)*size,(1-uv.getY(v))*size]);
    ctx.moveTo(...coords[0]);ctx.lineTo(...coords[1]);ctx.lineTo(...coords[2]);ctx.closePath();
  }
  ctx.fill('nonzero');
  const pixels=ctx.getImageData(0,0,size,size);
  ctx.clearRect(0,0,size,size);
  ctx.drawImage(image,0,0,size,size);
  const albedo=ctx.getImageData(0,0,size,size);
  let selected=0;
  for(let i=0;i<pixels.data.length;i+=4){
    const value=albedo.data[i]*.3+albedo.data[i+1]*.59+albedo.data[i+2]*.11;
    const mask=pixels.data[i+3]*(1-T.MathUtils.smoothstep(value,38,83));
    if(mask>16)selected++;
    pixels.data.set([255,255,255,Math.round(mask)],i);
  }
  ctx.putImageData(pixels,0,0);
  return {canvas,selected,total:size*size};
}

export function tintGarment(ctx,mask,palette,pattern){
  if(!palette)return 0;
  const {width,height}=ctx.canvas;
  const maskContext=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  maskContext.canvas.width=width;maskContext.canvas.height=height;
  maskContext.drawImage(mask,0,0,width,height);
  const alpha=maskContext.getImageData(0,0,width,height).data;
  const image=ctx.getImageData(0,0,width,height);
  let changed=0;
  for(let i=0;i<alpha.length;i+=4){
    const amount=alpha[i+3]/255;
    if(!amount)continue;
    const pixel=i/4,x=(pixel%width)/width,y=Math.floor(pixel/width)/height;
    const stripe=pattern==='pinstripe'?(.5+.5*Math.sin(x*465))**12:
      pattern==='diamond'?(.5+.5*Math.sin((x+y)*395)*Math.sin((x-y)*395))**9:0;
    for(let c=0;c<3;c++)image.data[i+c]=Math.round(Math.min(255,image.data[i+c]+palette[c]*amount*(.51+stripe*.43)));
    changed++;
  }
  ctx.putImageData(image,0,0);
  return changed;
}

export function mountAccessories(root){
  root.updateMatrixWorld(true);
  const metal=new T.MeshStandardMaterial({color:'#c7a15b',metalness:.82,roughness:.28});
  const stone=new T.MeshStandardMaterial({color:'#466985',metalness:.46,roughness:.32});
  const cuff=new T.Mesh(new T.TorusGeometry(.026,.0033,10,44),metal);
  cuff.scale.set(1.23,.87,1);
  cuff.rotation.y=Math.PI/2;
  const pendant=new T.Group();
  const bezel=new T.Mesh(new T.TorusGeometry(.013,.002,10,32),metal);
  const inlay=new T.Mesh(new T.OctahedronGeometry(.011),stone);inlay.scale.z=.52;
  pendant.add(bezel,inlay);
  const entries={wristlet:cuff,pendant};
  for(const [id,node] of Object.entries(entries)){
    const bone=root.getObjectByName(accessories[id].bone);
    if(!bone?.isBone)throw Error(id+' has no attachment joint.');
    const anchor=id==='wristlet'?[.224,.598,-.155]:[-.063,.733,-.025];
    node.name='Accessory '+accessories[id].label;
    node.userData.accessoryId=id;
    node.position.copy(bone.worldToLocal(root.localToWorld(new T.Vector3(...anchor))));
    node.visible=false;
    bone.add(node);
  }
  return entries;
}
