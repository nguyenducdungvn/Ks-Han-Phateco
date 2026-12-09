const D = require('../src/dossier.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('  ĐẠT  ', m); } else { fail++; console.log('  LỖI  ', m); } };
const clone = x => JSON.parse(JSON.stringify(x));
console.log('Hồ sơ WPS/PQR (DNV-ST-F101)');
const s = D.sample();
ok(Math.abs(D.heatInput(25, 180, 200) - 1.35) < 1e-9, 'Nhiệt lượng 25 V × 180 A ở 200 mm/ph = 1,35 kJ/mm');
ok(Math.abs(D.runCalc({ len: 480, time: 270 }).speed - 106.6667) < 1e-3 || Math.abs(D.runCalc({ len: 480, time: 270 }).speed - 106.6667) < 1e-9, 'Tốc độ = dài ÷ thời gian');
ok(D.passGroup('Root') === 'Root' && D.passGroup('Fill 2') === 'Fill' && D.passGroup('Cap') === 'Cap', 'Nhận nhóm lượt hàn');
const c = D.contents(s); ok(c.length === 13 && c[4].no === 'PTC-PQR-DNV-901' && c[2].no === 'PTC-PCS-DNV-901', 'Danh mục 13 mục, số tự sinh từ số WPS');
const p = D.pcs(s); const thk = p.rows.find(r => r.k === 'thk');
ok(thk.f101 === '12 – 24' && thk.wps === '12 – 20', 'Chiều dày: F101 0,75t–1,5t; spec 1,25t chặt hơn được áp dụng');
ok(p.hiF101 === 15 && p.hiUse === 10, 'Nhiệt lượng: F101 ±15% (SMYS ≤ 450), spec ±10%');
{ const d = clone(s); d.sour = true; ok(D.pcs(d).hiF101 === 10, 'Có H2S → ±10%'); }
{ const d = clone(s); d.t = 30; const r = D.pcs(d).rows.find(x => x.k === 'thk'); ok(r.f101 === '22,5 – 37,5', 't > 25 → 0,75t–1,25t'); }
ok(p.assumed.some(a => /Pcm vật liệu B/.test(a)), 'Phát hiện Pcm ghi trên hồ sơ lệch với Pcm tính');
ok(Math.abs(D.pcm({ C: 0.1, Si: 0.3, Mn: 1.2 }) - (0.1 + 0.01 + 0.06)) < 1e-9, 'Công thức Pcm');
const t = D.checkTests(s);
ok(t.items.some(x => x.id === 'F-AW' && x.sev === 'warn' && /512/.test(x.text)), 'Kéo đắp 512 < SMYS+80 → cần xem (C.6.3.3)');
ok(t.items.some(x => x.id === 'F-TT-LOC'), 'Thiếu vị trí đứt kéo ngang');
ok(t.kvA === 45 && t.kvM === 38, 'Charpy L450: 45/38 J (Table 7-5)');
{ const d = clone(s); d.sour = true; ok(D.checkTests(d).items.some(x => x.id === 'F-HV' && x.sev === 'warn'), 'H2S: 247 HV10 sát 250 → cần xem'); }
{ const d = clone(s); d.tests.hv[0].max = 330; ok(D.checkTests(d).items.some(x => x.id === 'F-HV' && x.sev === 'error'), '330 HV10 > 325 → không đạt'); }
{ const d = clone(s); d.tests.cvn[0] = { pos: 'WM', v1: 40, v2: 40, v3: 60 }; ok(D.checkTests(d).items.some(x => x.id === 'F-CVN' && x.sev === 'error'), 'Hai mẫu Charpy dưới TB → không đạt (7.2.4.11)'); }
{ const d = clone(s); d.tests.tt[0].rm = 520; ok(D.checkTests(d).items.some(x => x.id === 'F-TT' && x.sev === 'error'), 'Rm < SMTS → không đạt'); }
{ const d = clone(s); d.tmin = -10; ok(D.checkTests(d).items.some(x => x.id === 'F-CVN-T' && x.sev === 'error'), 'Thử ở 0 °C khi Tmin −10 °C, t ≤ 20 → không đạt (Table 7-6)'); }
{ const d = clone(s); d.tests.bend = d.tests.bend.slice(0, 4); ok(D.checkTests(d).items.some(x => x.id === 'F-CNT-bend'), 'D > 300, t ≤ 25: thiếu mẫu uốn'); }
{ const d = clone(s); d.runs[0].welder = '040083021507'; ok(D.logIssues(d).some(x => x.sev === 'error'), 'Mã thợ dạng số CCCD bị báo lỗi'); }
ok(D.docBlocks(s, 'PHATECO').length > 8, 'Tạo được khối nội dung Word');
ok(D.FORMS.length === 5 && D.FORMS.every(f => D.formBlocks(f.k, s, 'PHATECO').length > 3), 'Xuất được 5 biểu mẫu giả định BM-CNH-01..05');
{ const b = D.formBlocks('log', s, 'PHATECO'); ok(b.some(x => x.table && x.table.length === 17), 'Nhật ký trống có 16 dòng để ghi'); }
{ const p = D.toPQR(s); ok(p.pqrNo === 'PTC-PQR-DNV-901' && p.std === 'DNV-ST-F101' && p.processes.map(x => x.code).join() === 'GTAW,FCAW' && p.T === 16 && p.impact, 'Tạo PQR nháp: số, tiêu chuẩn, quá trình 141→GTAW, 136→FCAW'); }
console.log(`\nKết quả: ${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
