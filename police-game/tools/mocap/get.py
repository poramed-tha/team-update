import json,subprocess
ids='104_19 82_08 09_01 09_06 16_35 16_55 35_22 127_06 127_03 104_01 104_04 141_03 139_10 111_23 139_29 139_31 136_09 77_14 143_41 18_08 19_08 18_10 19_10 140_06 140_07 79_73 142_16 137_33 137_16 143_42 105_32 113_07 82_05 18_11'.split()
m={}
for l in open('meta.jsonl'):
    r=json.loads(l); k=r['id'].split('-')[0]
    if k in ids: m[k]=r['files']['skeleton']
import concurrent.futures as c
def g(k): subprocess.run(['curl','-sSL','-o',f'{k}.glb','https://huggingface.co/datasets/codepawl/cmu-mocap-glb/resolve/main/'+m[k]])
list(c.ThreadPoolExecutor(8).map(g,m))
