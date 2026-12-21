from pathlib import Path
p=Path('export.mjs')
s=p.read_text().replace("'../Solace.html'","'../Solace-V2.html'").replace("const shots=views.length","""const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const condition=JSON.parse(process.env.CONDITION||'{}')
 await p.evaluate(({door=0,sunFactor=1})=>{
   rf.freeze()
   rf.scene.traverse(o=>{if(o.isDirectionalLight)o.intensity*=sunFactor})
   rf.s.time=0;rf.s.door=door;rf.s.gi=1;rf.s.open=door===1
   rf.gl.shadowMap.needsUpdate=true;rf.draw?.()
 },condition)
 const shots=views.length""")
s=s.replace('const {png,...details}', 'const {png,raw,...details}').replace('rf.freeze();if(rf.draw){s.time=0;s.door=0;s.open=false;s.gi=1;rf.draw()}','').replace('let ctx=gl.getContext()', '''let ctx=gl.getContext()
     const bytes=new Uint16Array(ctx.drawingBufferWidth*ctx.drawingBufferHeight*4)
     gl.readRenderTargetPixels(view.target,0,0,ctx.drawingBufferWidth,ctx.drawingBufferHeight,bytes)
     let raw='',u=new Uint8Array(bytes.buffer)
     for(let i=0;i<u.length;i+=0x6000)raw+=btoa(String.fromCharCode(...u.subarray(i,i+0x6000)))''').replace('return {id,pos,aim,fov,','return {raw,id,pos,aim,fov,')
s=s.replace("cams.push(details)","""fs.writeFileSync(path.join(destination,n+'.f16'),Buffer.from(raw,'base64'))
   cams.push(details)""")
s=s.replace("const file=p.waitForEvent", """if(process.env.RENDER_ONLY) {
   console.log('Replicated framebuffer only');process.exitCode=0
 } else {
 const file=p.waitForEvent""")
s=s.replace("meshes.push({name:o.name", """meshes.push({assembly:o.userData?.assembly||o.parent?.name,id:o.userData?.id||[o.parent?.name,o.name,meshes.length].join('/'),name:o.name""")
s=s.replace("const map={name:m.name,type:m.type,color:m.color.toArray()", "const map={name:m.name,type:m.type,color:m.color.toArray()")
s=s.replace("const record={sourceHash:before,", """if(errors.length)throw Error(errors.join(','))
 const record={condition,sourceHash:before,""").replace('}finally{await b.close()}','}}finally{await b.close()}')
p.write_text(s)
p=Path('trace.py')
s=p.read_text().replace("args=p.parse_args()", """p.add_argument('--tier',choices=['preview','development','qualification'])
p.add_argument('--crop',type=int,nargs=4)
p.add_argument('--seed',type=int,default=113)
args=p.parse_args()
suite=json.loads(Path('suite.json').read_text())""")
s=s.replace(" if args.stratified:", """ if args.crop:
  x,y,cw,ch=args.crop;assert x>=0 and y>=0 and x+cw<=w and y+ch<=h
  shapes['cam%d'%j]['film'].update(crop_offset_x=x,crop_offset_y=y,crop_width=cw,crop_height=ch)
 if args.stratified:""")
s=s[:s.index('for j,c in enumerate(cams):\n then=')]
p.write_text(s)
