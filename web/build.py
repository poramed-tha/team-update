# ประกอบเกมเป็นเว็บสำหรับ Cloudflare: python3 web/build.py <โฟลเดอร์ปลายทาง> [ลิงก์เว็บจริง]
import json, os, shutil, sys, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; out = Path(sys.argv[1]); url = (sys.argv[2].rstrip('/') + '/') if len(sys.argv) > 2 else ''
if out.exists(): sys.exit(f'มีโฟลเดอร์ {out} อยู่แล้ว ใช้ชื่อใหม่')
shutil.copytree(R / 'closing-chaos', out, ignore=shutil.ignore_patterns('promo', '.*'))
# บน Cloudflare ข้อมูลรับเงินมาจากตัวแปรตอน build: PAY_PP, PAY_NAME (ไม่เก็บใน git)
pp = re.sub(r'\D', '', os.environ.get('PAY_PP', '')); name = os.environ.get('PAY_NAME', '').strip()
if pp:
    if len(pp) not in (10, 13, 15) or not name: sys.exit('PAY_PP ต้องมี 10, 13 หรือ 15 หลัก และต้องใส่ PAY_NAME')
    (out / 'pay.js').write_text('globalThis.PAY = ' + json.dumps({'pp': pp, 'name': name}, ensure_ascii=False).replace('<', '\\u003c') + ';\n')
elif not (out / 'pay.js').exists():
    sys.exit('ยังไม่ได้ตั้งตัวแปร PAY_PP และ PAY_NAME หยุดไว้ก่อน เว็บเดิมจะยังอยู่ครบ')
for f in ('_headers', 'manifest.webmanifest', 'icon.png', 'og.jpg'): shutil.copy(R / 'web' / f, out)
D = 'เกมบริหารสำนักงานบัญชีไทย เปิดตึก รับพนักงาน หาลูกค้า ยื่นภาษีให้ทัน แล้วเอาตัวรอดจากเรื่องอลเวง เล่นฟรีบนมือถือและคอม'
head = f'''<meta name="description" content="{D}">
<meta name="theme-color" content="#14285f">
<link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png"><link rel="manifest" href="manifest.webmanifest">
<meta property="og:type" content="website"><meta property="og:title" content="ปิดงบอลเวง"><meta property="og:description" content="{D}"><meta property="og:image" content="{url}og.jpg"><meta name="twitter:card" content="summary_large_image">
'''
if url: head += f'<meta property="og:url" content="{url}"><link rel="canonical" href="{url}">\n'
p = out / 'index.html'; s = p.read_text(); s = re.sub(r'<meta name="claude:search"[^>]*>\n', '', s); p.write_text(s.replace('</head>', head + '</head>'))
F = [f for f in out.rglob('*') if f.is_file()]; big = max(f.stat().st_size for f in F)
print(len(F), 'ไฟล์', sum(f.stat().st_size for f in F) >> 20, 'MB ใหญ่สุด', round(big / 1048576, 1), 'MB'); assert big < 25 << 20
