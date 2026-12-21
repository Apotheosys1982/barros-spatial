export function grid(){
 const N=560,M=260
 const xyz=new Float32Array((M+1)*N*3),ids=new Uint32Array(N*M*6-N*3)
 for(let j=0;j<=M;j++){
   const r=j<75?j*.26:19.5+1.04*(j-75)+.005*(j-75)**2
   for(let i=0;i<N;i++){
     const a=Math.PI*2*i/N,k=j*N+i,b=j*N+(i+1)%N
     xyz[k*3]=r*Math.cos(a);xyz[k*3+2]=r*Math.sin(a)
     if(!j)ids.set([b,b+N,k+N],k*3)
     else if(j<M)ids.set([k,b,k+N,b,b+N,k+N],k*6-N*3)
   }
 }
 return {xyz,ids}
}
export function run(wasm,xyz){
 const {memory,buffer,generate}=wasm
 if(xyz.length>600000)throw Error('Native terrain budget exceeded')
 const data=new Float32Array(memory.buffer,buffer(),xyz.length)
 data.set(xyz)
 generate(xyz.length/3)
 xyz.set(data)
}
