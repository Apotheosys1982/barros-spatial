set -eu
shasum -a 256 -c evidence/input.sha
node inspect.js
node optics.js
sh plates.sh
sh acceptance.sh > evidence/acceptance.log 2>&1
node meter.js > evidence/meter.log
python3 view.py
zip -q Atelier-Offline.zip Aether.html NOTICES.txt
