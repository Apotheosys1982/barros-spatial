set -eu
for id in rider binding;do
 until test -s archive/$id.glb; do sleep 5;done
 sleep 1
 node src/decode.mjs "$id"
 node src/reduce.mjs "$id"
done
