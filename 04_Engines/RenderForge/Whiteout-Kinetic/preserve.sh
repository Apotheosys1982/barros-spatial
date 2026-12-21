set -eu
python3 inventory.py
python3 -B ../../../09_Verification/art_gate.py kinetic/art.json --through 5
