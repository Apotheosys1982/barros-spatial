import {execFileSync} from 'node:child_process'
for (const [f,w,h,u,v] of [['hold',2172,724,0,0],['open',1254,1254,0,0]]){
 const a=execFileSync('ffmpeg',['-v','error','-i','follow/'+f+'.png','-vf','alphaextract','-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:3e6})
 console.log(f)
 for(let t=-.05;t<.76;t+=.05){
 const xs=[]
 for(let s=-.35;s<.36;s+=.001){
 let x=Math.round(h*(.41+(s-t)*.7071)),y=Math.round(h*(.55+(s+t)*.7071))
 if(x>=0&&x<h&&y<h&&a[y*w+x]>135)xs.push(s)}
 console.log(t.toFixed(2),xs[0]?.toFixed(2),xs.at(-1)?.toFixed(2),xs.length)}
}
