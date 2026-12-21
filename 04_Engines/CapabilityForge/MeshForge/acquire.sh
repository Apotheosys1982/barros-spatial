#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p local/checkpoints local/dino
rev=5b521936b01fbe1890f6f9baed0254ab6351c04a
base=https://huggingface.co/stabilityai/TripoSR/resolve/$rev
if [ ! -f local/checkpoints/model.ckpt ]; then
 curl -fsSL --retry 2 --max-time 420 "$base/model.ckpt" -o local/checkpoints/weights.part
 echo '429e2c6b22a0923967459de24d67f05962b235f79cde6b032aa7ed2ffcd970ee  local/checkpoints/weights.part' | shasum -a 256 -c -
 mv local/checkpoints/weights.part local/checkpoints/model.ckpt
fi
test -f local/checkpoints/config.yaml || curl -fsSL "$base/config.yaml" -o local/checkpoints/config.yaml
test -f local/dino/config.json || curl -fsSL https://huggingface.co/facebook/dino-vitb16/resolve/main/config.json -o local/dino/config.json
shasum -a 256 -c fallback.sha256
