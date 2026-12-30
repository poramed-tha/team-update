# go.sh <เลข> <id>
cd /tmp/claude-0/s/406034535359/scratchpad/ai2; timeout 280 v/bin/python h$1.py 2>&1 | grep -v "^[IW][0-9]\|INFO\|^$\|kB\|DISPATCHER\|File.*mpk\|AttributeError.*SHUT"; cd ..; node rv.js rv $2 2>&1 | tail -2
bash /tmp/claude-0/s/406034535359/scratchpad/cu.sh $2
