set -eu
cmp ../MF-ALP-010/proof/Run.json proof/Run.json
node - <<'JS'
const sharp=require('./src/sharp.cjs')
for(const [n,title,color] of [['a','10   /   PREVIOUS','#a3c8db'],['b','11   /   IDENTITY LOCK','#ff8939']]){
const s='<svg width="768" height="46"><rect width="768" height="46" fill="#092037"/><rect x="17" y="13" width="5" height="20" fill="'+color+'"/><text x="34" y="30" font-family="Helvetica" font-weight="700" font-size="19" fill="white">'+title+'</text></svg>'
sharp(Buffer.from(s)).png().toFile('local/'+n+'.png')
}
JS
ffmpeg -hide_banner -loglevel error -y -i ../MF-ALP-010/proof/PoseAtlas.mp4 -i proof/PoseAtlas.mp4 -i local/a.png -i local/b.png -filter_complex '[0:v]scale=768:576,pad=768:622:0:46[a];[1:v]scale=768:576,pad=768:622:0:46[b];[a][2:v]overlay[a1];[b][3:v]overlay[b1];[a1][b1]vstack=2[v]' -map '[v]' -map 1:a -c:v libx264 -threads 3 -crf 20 -preset fast -pix_fmt yuv420p -c:a copy -movflags +faststart proof/Compare.mp4
