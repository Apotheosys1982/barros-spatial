import {execFileSync} from 'node:child_process'
const raw=execFileSync("ffmpeg",['-loglevel','error','-i','references/directional.jpg','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{maxBuffer:4000000})
const regions=[[77,563],[265,563],[455,563],[77,662],[282,662],[486,662]]
for(const [X,Y] of regions){
 console.log(X,Y)
 for(let y=Y;y<Y+76;y+=2){
 let s=''
 for(let x=X-18;x<X+44;x++){
 const k=(y*591+x)*3,[r,g,b]=raw.subarray(k,k+3)
 s+=r>g+20?'o':g>r+50&&g>90?'t':b>r+48&&r<77?'b':r<62?'#':r<86?'+':r<110?'.':' '
 }
 console.log(y+' '+s)
 }
}
