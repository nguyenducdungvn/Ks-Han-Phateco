# Đóng gói kho tri thức (Markdown đã chuyển) thành tệp .json.gz cho mục "Hỏi Ks Hàn PHATECO".
# Chạy trên máy anh Dũng: python3 dung_kho_tri_thuc.py <thư mục Tai-lieu-nguon>
# Kết quả: <Tai-lieu-nguon>/_kho-tri-thuc/kho-co-ban.json.gz và kho-mo-rong.json.gz
# Tài liệu có bản quyền: chỉ dùng nội bộ (Drive công ty), KHÔNG đưa lên GitHub.
import sys, os, re, json, gzip, glob, datetime
ROOT = sys.argv[1]
OUT = os.path.join(ROOT, '_kho-tri-thuc'); os.makedirs(OUT, exist_ok=True)
CO_BAN = [
  ('01_ASME/_md/ASME Sec IX*.md', 'ASME IX 2025'),
  ('02_IACS/_md/UR-W28-Rev.3*.md', 'IACS UR W28 Rev.3 (2025)'),
  ('02_IACS/_md/ur-w17*.md', 'IACS UR W17 Rev.6'),
  ('02_IACS/_md/ur-w32*.md', 'IACS UR W32 Rev.1'),
  ('03_Dang-kiem/_md/VR/2.1.tap1qcvn21*.md', 'QCVN 21:2025 tập 1 (VR)'),
  ('03_Dang-kiem/_md/VR/Sua doi 3 2018*.md', 'QCVN 21:2015 sửa đổi 3:2018'),
  ('04_Duong-ong/_md/API-1104/*1104*.md', 'API 1104 22nd ed. 2021'),
  ('04_Duong-ong/_md/DNV-ST-F101/*.pdf.md', 'DNV-ST-F101 (2021)'),
  ('04_Duong-ong/_md/DNV-RP-F118/*.pdf.md', 'DNV-RP-F118 (2021)'),
  ('05_AWS-ISO/_md/AWS D1.1*.md', 'AWS D1.1 (2025)'),
  ('05_AWS-ISO/_md/BS EN ISO 15614-1*.md', 'ISO 15614-1:2017+A1:2019'),
  ('05_AWS-ISO/_md/BS EN ISO 9606-1*.md', 'ISO 9606-1:2017'),
  ('06_PHATECO-mau-bieu/_md/*.md', 'Biểu mẫu PHATECO'),
  ('07_PQR-WPS-hien-co/_md/*.md', 'PQR/WPS hiện có PHATECO'),
  ('10_IWE-tri-thuc/03_ban_dich/**/*_de_hieu.md', 'Giáo trình IWE (bản dịch dễ hiểu)'),
  ('10_IWE-tri-thuc/chuong/*.md', 'Giáo trình IWE (tóm tắt chương)'),
  ('10_IWE-tri-thuc/02_thuat_ngu/**/*.md', 'Thuật ngữ hàn'),
]
MO_RONG = [
  ('01_ASME/_md/ASME Sec II Part A Vol-1*.md', 'ASME II-A Vol.1 2025'),
  ('01_ASME/_md/ASME Sec II Part A Vol-2*.md', 'ASME II-A Vol.2 2025'),
  ('01_ASME/_md/ASME Sec II Part C*.md', 'ASME II-C 2025'),
  ('01_ASME/_md/ASME Sec V *.md', 'ASME V 2025'),
  ('01_ASME/_md/ASME Sec VIII*.md', 'ASME VIII-1 2025'),
  ('01_ASME/_md/ASME Sec I *.md', 'ASME I 2025'),
  ('01_ASME/_md/ASME B31.1*.md', 'ASME B31.1-2024'),
  ('01_ASME/_md/ASME B31.3*.md', 'ASME B31.3-2024'),
  ('10_IWE-tri-thuc/01_goc_MD/**/*.md', 'Giáo trình IWE (bản gốc)'),
]
PAGE = re.compile(r'<!--\s*(?:trang|Trang|slide|sheet:?)\s*([^>]*?)\s*-->')
IMG = re.compile(r'!\[[^\]]*\]\([^)]*\)')
MAXC = 1800
def chunks_of(text):
    text = re.sub(r'^---\n.*?\n---\n', '', text, flags=re.S)
    parts = PAGE.split(text)  # [trước, số, nội dung, số, nội dung…]
    pages = [('', parts[0])] + [(parts[i], parts[i+1]) for i in range(1, len(parts)-1, 2)]
    for pg, body in pages:
        body = IMG.sub('', body); body = re.sub(r'[ \t]+', ' ', body); body = re.sub(r'\n{3,}', '\n\n', body).strip()
        if len(body) < 40: continue
        while body:
            if len(body) <= MAXC: yield pg, body; break
            cut = body.rfind('\n', 0, MAXC)
            if cut < MAXC // 2: cut = MAXC
            yield pg, body[:cut].strip(); body = body[cut:].strip()
def build(spec, name):
    docs, ch = [], []
    for pat, title in spec:
        fs = sorted(set(glob.glob(os.path.join(ROOT, pat), recursive=True)))
        for f in [x for x in fs if not os.path.basename(x).startswith('_')]:
            rel = os.path.relpath(f, ROOT)
            t = title if len([x for x in fs if not os.path.basename(x).startswith('_')]) == 1 else f'{title} – {os.path.basename(f).replace(".pdf.md","").replace(".md","")}'
            di = len(docs); docs.append({'t': t, 'f': rel})
            with open(f, encoding='utf-8', errors='ignore') as fh: txt = fh.read()
            for pg, body in chunks_of(txt): ch.append([di, pg, body])
    pack = {'v': 1, 'name': name, 'built': datetime.datetime.now().isoformat(timespec='seconds'), 'docs': docs, 'chunks': ch}
    out = os.path.join(OUT, name + '.json.gz')
    with gzip.open(out, 'wt', encoding='utf-8', compresslevel=6) as g: json.dump(pack, g, ensure_ascii=False, separators=(',', ':'))
    print(name, len(docs), 'tài liệu', len(ch), 'đoạn', round(os.path.getsize(out)/1e6, 1), 'MB')
which = sys.argv[2] if len(sys.argv) > 2 else 'all'
if which in ('all', 'co-ban'): build(CO_BAN, 'kho-co-ban')
if which in ('all', 'mo-rong'): build(MO_RONG, 'kho-mo-rong')
