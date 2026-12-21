set -eu
for n in Versus Flips;do
  file="$HOME/Downloads/ALPINE-$n.mp4"
  ffmpeg -nostdin -hide_banner -loglevel error -n -i "proof/ALPINE-$n.mp4" -vf 'scale=1280:-2' -c:v libx264 -threads 2 -preset fast -crf 22 -maxrate 5900k -bufsize 10M -c:a copy -pix_fmt yuv420p -movflags faststart "$file"
  ffprobe -v quiet -show_entries stream=codec_name,width,height,duration -of json "$file" >"proof/$n-media.json"
  ffmpeg -nostdin -v error -threads 2 -xerror -i "$file" -f null -
done
