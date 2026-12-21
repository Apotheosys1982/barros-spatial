#!/bin/sh
do_run(){
 echo "$(date +%T) $1" >> proof/runs.log
 name=$1
 shift
 "$@" >proof/$name.log 2>&1
 echo "$(date +%T) $name status $?" >>proof/runs.log
 (date; sysctl vm.swapusage; memory_pressure -Q; df -h .) >>proof/pressure.log
}
do_run held python3 reference/suite.py holdout --freeze "$(awk '{print $1}' proof/freeze.sha)"
do_run devref python3 reference/suite.py development
do_run residence node tests/residence.js
do_run feature node tests/semantic.js Arroyo.html
do_run edges node tests/edge-flight.mjs
do_run gaussian node gaussian/test.mjs Arroyo.html
do_run gausscomp reference/.scratch/venv/bin/python gaussian/compare.py
do_run motion node tests/profile-motion.mjs
do_run video node walk.js Arroyo.html
do_run route node tests/route-pair.mjs
