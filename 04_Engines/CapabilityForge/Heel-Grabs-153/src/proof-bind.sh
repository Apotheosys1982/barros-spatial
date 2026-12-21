set -eu
for key in M01 M02 S01 S02;do shasum -a 256 -c proof/$key.sha; done
node src/groom-check.mjs
codesign --verify --strict "$HOME/Desktop/ALPINE Avalanche Crown.app"
df -h .
sysctl vm.swapusage
