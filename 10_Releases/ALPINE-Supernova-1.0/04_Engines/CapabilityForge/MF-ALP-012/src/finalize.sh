set -eu
python3 src/archive.py
python3 src/freeze.py
(cd ../../.. && ./scope) >proof/scope-check.txt || test $? = 2
tail -10 proof/scope-check.txt
