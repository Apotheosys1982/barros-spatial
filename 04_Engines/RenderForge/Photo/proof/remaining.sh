#!/bin/sh
set -eu
do_run(){
 name=$1
 shift
 echo "$(date +%T) $name" >>proof/resume.log
 "$@" >proof/$name.log 2>&1
 echo "$(date +%T) $name passed" >>proof/resume.log
 (date; sysctl vm.swapusage; memory_pressure -Q; df -h .) >>proof/pressure.log
}
do_run residence node tests/residence.js
do_run gaussian node gaussian/test.mjs Arroyo.html
do_run gausscomp reference/.scratch/venv/bin/python gaussian/compare.py
do_run motion node tests/profile-motion.mjs
do_run video node walk.js Arroyo.html
do_run route node tests/route-pair.mjs
