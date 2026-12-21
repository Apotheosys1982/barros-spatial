#!/bin/sh
# Apple Silicon setup. Does not upload, request credentials, change Codex or accept terms.
set -eu
cd "$(dirname "$0")"
test "$(uname -m)" = arm64 && test "$(uname)" = Darwin || exit 64
df -h .
sysctl hw.memsize vm.swapusage
memory_pressure -Q
mkdir -p local/checkpoints results proof
checkout() {
  if [ ! -d "local/$1" ]; then
    git clone --filter=blob:none --no-checkout "$2" "local/$1"
    git -C "local/$1" checkout -q --detach "$3"
  fi
  test "$(git -C "local/$1" rev-parse HEAD)" = "$3"
}
checkout sf3d https://github.com/bahaehmimdi/stable-fast-3d-mlx ac426cda2f50f5b31ed3818670ee2d426decee22
test -x local/venv/bin/python || uv venv --python 3.12 local/venv
py=local/venv/bin/python
uv pip install --python "$py" --require-hashes -r mlx.lock
case "${1:-primary}" in
  primary) "$py" adapt.py primary; exit 0;;
  fallback) ;;
  *) echo 'Choose primary or fallback'; exit 64;;
esac
checkout tripo https://github.com/VAST-AI-Research/TripoSR 107cefdc244c39106fa830359024f6a2f1c78871
uv pip install --python "$py" --require-hashes -r cpu.lock
"$py" adapt.py
sh acquire.sh
