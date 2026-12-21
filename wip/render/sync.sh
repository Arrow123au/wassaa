#!/bin/sh
# mirror the live project (minus .git/.shots) and drop in my working copy of render.js
set -e
DST=/tmp/claude-0/render-work/proj
mkdir -p $DST
cd /home/user/fogline
for d in index.html css js tools assets; do
  rm -rf "$DST/$d"
  cp -r "$d" "$DST/$d"
done
cp /tmp/claude-0/render-work/render.js $DST/js/render/render.js
