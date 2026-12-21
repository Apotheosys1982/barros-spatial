// RF Mesh 2 · exact tuples preserve UV splits, shading seams and triangle order.
export function weld(g){
 const attrs=Object.values(g.attributes),n=attrs[0].count
 if(g.index||n<48||attrs.some(a=>a.count!==n||a.array.constructor!==Float32Array))return false
 const data=attrs.map(a=>new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length))
 const size=1<<Math.ceil(Math.log2(n*2)),table=new Int32Array(size)
 const src=new Uint32Array(n),indices=new Uint32Array(n)
 let count=0
 for(let i=0;i<n;i++){
  let h=2166136261
  for(let j=0;j<attrs.length;j++){
   const stride=attrs[j].itemSize
   for(let k=0;k<stride;k++)h=Math.imul(h^data[j][i*stride+k],16777619)
  }
  let t=(h^(h>>>16))&(size-1)
  probe:while(table[t]){
   const v=src[table[t]-1]
   for(let j=0;j<attrs.length;j++){
    const stride=attrs[j].itemSize
    for(let k=0;k<stride;k++)if(data[j][i*stride+k]!==data[j][v*stride+k]){t=(t+1)&(size-1);continue probe}
   }
   break
  }
  if(!table[t]){src[count]=i;table[t]=++count}
  indices[i]=table[t]-1
 }
 if(count>.87*n)return false
 for(let a of attrs){
  const m=a.itemSize,copy=new Float32Array(m*count)
  for(let i=0;i<count;i++)for(let k=0;k<m;k++)copy[i*m+k]=a.array[src[i]*m+k]
  a.array=copy;a.count=count
 }
 g.setIndex(new (attrs[0].constructor)(count<65535?new Uint16Array(indices):indices,1))
 return true
}
export function header(buf){
 if(buf.byteLength<4||new Uint8Array(new Uint32Array([1]).buffer)[0]!==1)throw Error('RF Mesh requires little endian')
 const begin=4+new DataView(buf.buffer,buf.byteOffset,buf.byteLength).getUint32(0,true)
 if(begin>buf.length||begin>32*1024*1024)throw Error('Bad mesh header')
 const meta=JSON.parse(new TextDecoder().decode(buf.subarray(4,begin)))
 if(![1,2].includes(meta.version)||meta.bytes!==buf.length-begin)throw Error('Mesh length/version')
 let lim=0
 for(let [i,v] of meta.nodes.entries()){
  if(!Number.isInteger(v.parent)||v.parent>=i||v.parent< -1)throw Error('Hierarchy')
  if(!v.attrs)continue
  if(!meta.mats[v.mat]||!v.attrs.position)throw Error('Mesh attributes')
  for(let a of [...Object.values(v.attrs),v.index,v.instances,v.colors]){
   if(!a)continue
   const [off,len,n,stride,type,count,size,method]=a,unit=type==='Uint16Array'?2:['Uint32Array','Float32Array'].includes(type)?4:0
   if(!unit||![off,len,n,stride,count,size].every(Number.isSafeInteger)||off<0||len<=0||n<=0||off+len>meta.bytes||n>128*1024*1024||count<1||size<=0||size>16||count%size||stride<=0||n%stride||count*unit>n||n-count*unit>2||(method?method!=='index'||unit!==stride||count%3||type==='Float32Array':stride%4||stride>256))throw Error('Invalid stream bounds')
   if((lim+=n)>512*1024*1024)throw Error('Decoder allocation limit')
  }
 }
 return {meta,begin}
}
