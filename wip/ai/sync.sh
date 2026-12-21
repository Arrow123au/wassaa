#!/bin/sh
# mirror the live project js/ into proj/, then overlay the dev ai.js and dev tests
set -e
W=/tmp/claude-0/ai-work
rm -rf $W/proj/js
mkdir -p $W/proj/tests $W/proj/tools
cp -r /home/user/fogline/js $W/proj/js
cp $W/ai.js $W/proj/js/raid/ai.js
if [ -f $W/ai.test.mjs ]; then cp $W/ai.test.mjs $W/proj/tests/ai.test.mjs; fi
