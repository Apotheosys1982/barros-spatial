import sharp from './sharp.cjs'
const tiles=[]
const label=(s,x,y,size=23,color='#eff7ff')=>tiles.push({left:x,top:y,input:Buffer.from('<svg width="730" height="46"><text x="0" y="31" font-family="Helvetica Neue, sans-serif" font-weight="bold" fill="'+color+'" font-size="'+size+'">'+s+'</text></svg>')})
label('ALPINE   /   BOARD CONTACT',26,15,25)
label('MATCHED SIDE VIEWS    •    POWDER',790,16,19,'#a8cced')
for(const [i,[id,title]] of [['male-1','Tuck    /    4,958 m'],['male-4','Toeside carve    /    4,780 m'],['male-5','Heelside carve    /    5,214 m'],['female-1','Tuck    /    4,958 m']].entries()){
 const y=66+i*338
 for(const [j,v] of ['before','after'].entries()){
  const x=26+j*774
  label((j?'1.3.1     ':'1.3.0     ')+title,x,y,21,j?'#6be3da':'#cad9e6')
  const input=await sharp('/tmp/alpine22/'+v+'-'+id+'-side.jpg').extract({left:520,top:269,width:752,height:280}).png().toBuffer()
  tiles.push({left:x,top:y+43,input})
 }
}
await sharp({create:{width:1578,height:1430,channels:3,background:'#091c30'}}).composite(tiles).jpeg({quality:94}).toFile('proof/comparison.jpg')
