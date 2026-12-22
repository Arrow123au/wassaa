"""The first argument of every script here is the work folder: WORK/ext holds the recordings, WORK/stage_a and WORK/stage_b the results."""
import os, sys
if len(sys.argv) < 2 or not os.path.isdir(sys.argv[1]): sys.exit('usage: python3 -I ' + os.path.basename(sys.argv[0]) + ' WORK [filter]   (WORK: a folder that exists, see docs/SOUNDS.md)')
WORK = os.path.abspath(sys.argv.pop(1)) + '/'
