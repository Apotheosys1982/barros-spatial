import {writeFileSync} from 'node:fs'
import {plan,caches,names} from './route.js'
const x=n=>350+n*9,y=n=>155+(n+191)*5.7
let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" width="1200" height="1500">
<defs><pattern id="grid" width="45" height="28.5" patternUnits="userSpaceOnUse"><path d="M45 0H0V28.5" fill="none" stroke="#4b9cb2" opacity=".19"/></pattern></defs>
<rect width="1200" height="1500" fill="#071627"/><rect x="48" y="134" width="602" height="1280" rx="8" fill="#0c2338"/>
<style>text{font-family:Helvetica,Arial,sans-serif;fill:#ebf6ff;font-weight:bold}.k{font-family:Menlo,monospace;letter-spacing:2px;fill:#8ce9f7;font-size:16px}.b{font-size:21px;font-weight:400;fill:#b9ccdc}.h{font-size:32px}.n{font: bold 14px Menlo,monospace;fill:#071627;text-anchor:middle}</style>
<text x="50" y="55" class="k">BARROS SPATIAL   /   WHITEOUT                                         RF–GAME–015</text>
<text x="48" y="105" font-size="46">Beyond the Ridge</text><text x="700" y="99" class="k">FIELD GUIDE    /    ROUTE SPOILERS</text>
<path d="M83 220V161l-10 18 10-9 10 9-10-18" stroke="#8ce9f7" fill="none" stroke-width="2"/><text x="77" y="243" class="k">N</text>`
function rect(a,b,c,d,col='#183a51'){
 svg+='<rect x="'+x(a)+'" y="'+y(b)+'" width="'+c*9+'" height="'+d*5.7+'" fill="'+col+'" stroke="#547e99" stroke-width="1.6"/>'
}
rect(-15,-191,30,40);rect(-15,-151,30,39);rect(-26,-112,52,77,'#133049')
rect(3,-47,6,31);rect(-13,-16,26,18);rect(-18,2,36,26,'#113149')
svg+='<ellipse cx="350" cy="'+y(-79)+'" rx="162" ry="108" fill="#275975"/><rect x="48" y="134" width="602" height="1280" fill="url(#grid)"/>'
for(let i of [-1,1]){
 for(let j=0;j<15;j++){
  const u=x(i*(24+Math.sin(j*45)*1.5)),v=y(-109+j*4.9)
  svg+='<path d="M'+u+' '+v+'l-10 18h20z" fill="#569287"/>'
 }
 for(let j=0;j<5;j++)rect(i*12-1.45,-146+j*7.6,2.9,3.2,'#375977')
}
for(const z of [-119,-127,-135])rect(-10.5,z-.8,21,1.6,'#cc653b')
for(const r of [18,30,43])svg+='<circle cx="350" cy="'+y(-173)+'" r="'+r+'" fill="none" stroke="#ffb46c" stroke-width="3"/>'
function line(points,c='#76efff',dash=''){
 svg+='<polyline points="'+points.map(([a,b])=>x(a)+','+y(b)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="4" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>'
}
line([[0,23],[-6,11],[0,5],[0,-2],[8,-6],[3,-12],[0,-14],[-3,-12],[-8,-6],[0,-2],[0,6],[5,17]],'#ffc27a')
line([[5,17],[0,6],[0,-3],[3,-5],[6,-15],[-8,-12.8],[-3,-10],[-3,-4],[8,-2.5],[4,-4],[6,-15],[6,-59],[-14,-67],[15,-87],[0,-107],[0,-112],[0,-129],[-9,-123],[-6,-132],[9,-139],[0,-151],[-10,-163],[10,-174],[0,-185],[6,-176],[0,-156]])
line([[-14,-67],[-21,-80],[15,-87]],'#ffc27a','6 7')
function dot(a,b,s,col='#8ce9f7',r=16){
 svg+='<circle cx="'+x(a)+'" cy="'+y(b)+'" r="'+r+'" fill="'+col+'" stroke="#0c2338" stroke-width="2"/><text x="'+x(a)+'" y="'+(y(b)+5)+'" class="n">'+s+'</text>'
}
for(const o of plan)if(![3,14,16,18].includes(o.id))dot(o.x,o.z,({0:'M',1:'A',2:'B',4:'↑',5:'↑',6:'W',7:'E',8:'↑',12:'↑'})[o.id]||names[o.id])
for(const [i,o] of caches.entries())dot(o.x,o.z,'0'+(i+1),'#ffc27a')
for(const [a,b,s] of [[0,23,'IN'],[-6,11,'P'],[8,-6,'E'],[0,-14,'N'],[-8,-6,'W'],[5,17,'TX']])dot(a,b,s,'#ffc27a',14)
function key(top,id,title,...lines){
 svg+='<path d="M680 '+top+'h465" stroke="#32516a"/><text x="680" y="'+(top+32)+'" class="k">'+id+'</text><text x="680" y="'+(top+77)+'" class="h">'+title+'</text>'
 lines.forEach((t,i)=>svg+='<text x="680" y="'+(top+116+30*i)+'" class="b">'+t+'</text>')
}
key(145,'06    /    RESONANCE','Glacial reactor','Open W, E and N in turn. Disrupt the iris','after each lock. Leave the warning ring','before it flashes. Return to TX in the south.')
key(376,'05    /    DISTRIBUTION','Power facility','Watch for blue vents. Read the overhead','bus diagram. Route II, I and III in order.','Take the vault door at the north end.')
key(616,'04    /    FIELD LOGS  01–03','Rear valley','Follow the rail to the west turbine, then','cross the ice to the east intake. Field','logs restore suit power. Visit the dam','after both machines come online.')
key(901,'03    /    ONE-WAY LIFT','Hidden passage','Ride the striped platform up. Use the','shutters to reveal the crossing.')
key(1087,'02    /    M9','Research wing','Scan M behind the north console. Find','cells A and B. Restore controls at M.')
key(1261,'01    /    START AT IN','Kestrel Station','Use P, cross the sill and link E, N, W.','Clear the courtyard and signal at TX.')
svg+='<text x="50" y="1465" class="k">SCHEMATIC   /   NORTH UP      •      MOVE NEAR A PROMPT AND PRESS E OR SWIPE UP ON THE LEFT</text></svg>'
writeFileSync('Map.svg',svg)
