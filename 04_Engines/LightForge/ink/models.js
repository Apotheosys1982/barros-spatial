// Salt Hall fixtures. Metres, Y-up. Append to the shared dry and reflected mesh.
{
 const tau=2*Math.PI
 const plus=(p,v,t)=>p.map((x,i)=>x+v[i]*t)
 const unit=v=>v.map(x=>x/Math.hypot(...v))
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 function face(a,b,c,id){for(const v of [a,b,c])vertices.push(...v,id)}
 // Truncated cones, including slanted members. Separate planar end normals.
 function rod(a,b,r,id,R=r,N=8){
  const axis=b.map((x,i)=>x-a[i]),d=unit(axis)
  const u=unit(cross(d,abs(d[1])>.95?[1,0,0]:[0,1,0])),v=cross(d,u)
  function sample(i){
   const h=tau*i/N,radial=plus(u.map(x=>x*cos(h)),v,sin(h))
   const normal=unit(plus(radial,d,(r-R)/Math.hypot(...axis)))
   return [[...plus(a,radial,r),...normal],[...plus(b,radial,R),...normal]]
  }
  let [p,q]=sample(0)
  for(let i=1;i<=N;i++){
   const [s,t]=sample(i)
   face(p,s,t,id);face(p,t,q,id)
   face([...a,...d.map(x=>-x)],[...s.slice(0,3),...d.map(x=>-x)],[...p.slice(0,3),...d.map(x=>-x)],id)
   face([...b,...d],[...q.slice(0,3),...d],[...t.slice(0,3),...d],id)
   p=s;q=t
  }
 }
 function wheel(x,y,z,r,t,life){
  const n=life?32:20
  function vertex(i,j){
   const a=i*tau/n,b=j*tau/8,h=r+t*cos(b)
   return [x+t*sin(b),y+h*cos(a),z+h*sin(a),sin(b),cos(b)*cos(a),cos(b)*sin(a)]
  }
  for(let i=0;i<n;i++)for(let j=0;j<8;j++){
   const p=vertex(i,j),q=vertex(i+1,j),s=vertex(i+1,j+1),u=vertex(i,j+1)
   let material=life&&(i+1)%8<2?9:8
   face(p,q,s,material);face(p,s,u,material)
  }
 }
 function bay(z){
  for(let i=-W;i<W;i++){
   rod([i,H-(i%2?.98:.4),z],[i+1,H-(i%2?.4:.98),z],.043,3,.043,5)
  }
  if(z%6===0)for(let x of [-3,3]){
   const drop=(a,b,r,R,id)=>rod([x,H-a,z],[x,H-b,z],r,id,R,12)
   drop(1,1.65,.016,.016,3)
   drop(1.58,1.76,.094,.094,2)
   drop(1.72,1.94,.097,.34,3)
   drop(1.94,1.99,.34,.34,8)
   drop(1.99,2.06,.28,.14,10)
  }
  for(let s of [-1,1]){
   rod([s*(W-1),H-2.3,z],[s*(W-2.55),H-1,z],.085,3)
   if(abs(z)===12||z===0){
    const x=s*(W-1.36)
    box(s*(W-1.25),1.48,z,.16,.15,.15,3)
    wheel(x,1.48,z,.325,.084,true)
    walls.push([x,z,.32,.65])
   }
  }
 }
 function main(z0,z1){
  for(let y of [3.52,3.94]){
   const x=-W+.68
   rod([x,y,z0],[x,y,z1],.12,2,.12,12)
   for(let z=z0+1.5;z<z1;z+=3){
    for(let j of [-1,1])rod([x,y,z+j*.02],[x,y,z+j*.085],.174,3,.174,12)
    box(x-.17,y,z,.42,.09,.075,3)
   }
  }
 }
 function valve(z){
  const x=-W+.68
  rod([x,0,z],[x,3.56,z],.092,2)
  for(let y of [.09,1.02,1.49,2.88])rod([x,y,z],[x,y+.085,z],.145,3)
  rod([x,1.3,z],[x+.41,1.3,z],.08,3,.049)
  for(let i=0;i<3;i++){
   let a=i*tau/3
   rod([x+.36,1.3,z],[x+.36,1.3+.21*cos(a),z+.21*sin(a)],.022,8)
  }
  wheel(x+.36,1.3,z,.21,.026,false)
  walls.push([x+.14,z,.51,.49])
 }
 bay(12);bay(9);main(7.5,D);valve(10.5)
 if(FULL){
  for(let z=6;z>=-12;z-=3)bay(z)
  main(-D,7.5);valve(-4.5);valve(1.5)
 }
}
