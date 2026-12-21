// Local script transport permits independent packages under file:// without network access.
const load=async(name)=>{
 if(!window.rfParts?.[name]){
  const tag=document.createElement('script')
  tag.src='./'+name+'.js'
  try{await new Promise((ok,fail)=>{tag.onload=ok;tag.onerror=()=>fail(Error('Missing local RF package '+name));document.head.append(tag)})}finally{tag.remove()}
 }
 const [size,encoded]=window.rfParts[name]
 delete window.rfParts[name]
 if(!Number.isSafeInteger(size)||size<4||size>128*1024*1024)throw Error('Asset size')
 const packed=Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0))
 const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
 const a=new Uint8Array(size)
 let offset=0
 for(;;){
  const {value,done}=await stream.read()
  if(done)break
  if(offset+value.length>size){await stream.cancel();throw Error('Overflow '+name)}
  a.set(value,offset);offset+=value.length
 }
 if(offset!==size)throw Error('Truncated '+name)
 return {data:a,encoded:encoded.length,packed:packed.length}
}
export async function stream(name,log,fn){
 const start=performance.now(),{data,packed,encoded}=await load(name),ready=performance.now()
 const v=await fn(data)
 log.push({name,encoded,packed,bytes:data.length,inflateMS:ready-start,decodeMS:performance.now()-ready})
 return v
}
