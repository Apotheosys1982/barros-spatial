set -e
for i in $(seq 1 55);do
 if grep -q 'Ashera regression passed' proof/regression.log;then break;fi
 sleep 1
done
sh .tmp/validate.sh
