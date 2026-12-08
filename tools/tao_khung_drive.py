import json, os, sys, shutil, zipfile
base = sys.argv[1]; src_kb = sys.argv[2] if len(sys.argv) > 2 else ''
d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'khung.json'), encoding='utf-8'))
ROOT = os.path.join(base, 'CNH - Ks Han PHATECO')
os.makedirs(ROOT, exist_ok=True)
def w(p, t):
    with open(p, 'w', encoding='utf-8-sig', newline='\r\n') as f: f.write(t.replace('\r\n', '\n'))
w(os.path.join(ROOT, '00_HUONG-DAN.txt'), d['root'])
n = 0
def walk(par, nodes):
    global n
    for x in nodes:
        p = os.path.join(par, x['name']); os.makedirs(p, exist_ok=True); n += 1
        if x.get('note'): w(os.path.join(p, '00_DOC-TRUOC.txt'), x['note'])
        if x.get('children'): walk(p, x['children'])
walk(ROOT, d['tree'])
kb = os.path.join(ROOT, '00_Du-lieu-ung-dung', 'kho-tri-thuc')
if src_kb and os.path.isdir(src_kb):
    for f in os.listdir(src_kb):
        if f.endswith('.json.gz'): shutil.copy2(os.path.join(src_kb, f), kb)
print('thu muc', n)
for r, ds, fs in os.walk(ROOT):
    lv = r[len(base):].count(os.sep)
    print('  ' * (lv - 1) + os.path.basename(r) + '/', ' '.join(f for f in fs if f.endswith('.gz')))
