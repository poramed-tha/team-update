# bt.sh "9 wan" "4 sida" ... สร้าง+เรนเดอร์ ทีละ 2 ตัวพร้อมกัน
cd /tmp/claude-0/s/406034535359/scratchpad
printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'set -- {}; bash go.sh $1 $2 > o$1.txt 2>&1'
for a in "$@"; do set -- $a; grep " KB\|Error" o$1.txt | cut -c1-250; done
