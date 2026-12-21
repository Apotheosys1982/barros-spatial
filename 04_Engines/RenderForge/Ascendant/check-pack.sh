#!/bin/sh
set -eu
sh clean.sh
shasum -a 256 -c evidence/SHA256
