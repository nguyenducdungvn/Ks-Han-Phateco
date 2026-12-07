// Kiểm thử lõi: node tests/core.test.js
const C = require('../src/core.js');
const S = require('../data/sample.js');
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) { pass++; console.log('  ĐẠT  ', name); } else { fail++; console.log('  LỖI  ', name); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const P = id => S.pqrs.find(p => p.pqrNo === id);
const clone = o => JSON.parse(JSON.stringify(o));

console.log('QW-451.1 dải chiều dày');
let r = C.thicknessRange(12, false); ok(r.min === 5 && r.max === 24, 'T=12 → 5–24');
r = C.thicknessRange(8, false); ok(r.min === 1.5 && r.max === 16, 'T=8 → 1,5–16');
r = C.thicknessRange(40, false); ok(r.min === 5 && r.max === 200, 'T=40 → 5–200');
r = C.thicknessRange(25, true); ok(r.min === 16 && r.max === 50, 'T=25 va đập → 16–50 (QW-403.6)');
r = C.thicknessRange(5, true); ok(r.min === 2.5, 'T=5 va đập → min T/2 = 2,5');
ok(C.depositMax(12, 12) === 24, 't=12 → t max 24');
ok(C.depositMax(21, 25) === 50, 't=21 (≥19) T=25 → t max 2T = 50');

console.log('NT-4 preWPS: yêu cầu mẫu');
const req = S.reqs[0];
const m = C.matchAll(req, S.pqrs);
const passIds = m.filter(x => x.res.summary === 'pass').map(x => x.pqr.pqrNo);
ok(passIds.includes('PQR-MAU-001'), 'PQR-MAU-001 đáp ứng (T 16 trong 5–24, P1, F4)');
ok(!passIds.includes('PQR-MAU-004'), 'PQR-MAU-004 (P8, GTAW) không đáp ứng');
const r4 = m.find(x => x.pqr.pqrNo === 'PQR-MAU-004').res.rows;
ok(r4.some(x => x.rule === 'R-PNO' && x.status === 'fail') && r4.some(x => x.rule === 'R-PROC' && x.status === 'fail'), 'Lý do PQR-004: sai P-No. và không có SMAW');
const r5 = m.find(x => x.pqr.pqrNo === 'PQR-MAU-005').res.rows;
ok(r5.some(x => x.rule === 'R-PWHT' && x.status === 'fail'), 'Lý do PQR-005: khác PWHT');

console.log('NT-5 ba lỗi cố tình');
const e1 = clone(req); e1.T = 30;
let c = C.checkPQR(e1, P('PQR-MAU-001'));
ok(c.summary === 'fail' && c.rows.some(x => x.rule === 'R-THK' && x.status === 'fail' && /QW-451/.test(x.clause)), 'Lỗi 1: vượt dải chiều dày → QW-451.1');
const e2 = clone(req); e2.bm1.pno = '8'; e2.bm2.pno = '8';
c = C.checkPQR(e2, P('PQR-MAU-001'));
ok(c.summary === 'fail' && c.rows.some(x => x.rule === 'R-PNO' && x.status === 'fail' && /QW-403.11/.test(x.clause)), 'Lỗi 2: sai nhóm vật liệu → QW-403.11');
const bad = clone(P('PQR-MAU-001')); bad.processes[0].fno = '';
ok(C.missingEssentials(bad).some(s => /F-No/.test(s)), 'Lỗi 3: PQR thiếu F-No. bị liệt kê');
c = C.checkPQR(req, bad);
ok(c.summary !== 'pass' && c.rows.some(x => x.status === 'missing' && /F-No/.test(x.item)), 'Lỗi 3: so khớp báo "Thiếu dữ liệu"');

console.log('Va đập');
const ri = clone(req); ri.impact = true; ri.bm1 = { pno: '1', gno: '1' }; ri.bm2 = { pno: '1', gno: '1' }; ri.T = 20; ri.processes = [{ code: 'GTAW', t: 4, fno: '6', ano: '1', gas: 'Ar 99.99%' }, { code: 'SMAW', t: 16, fno: '4', ano: '1' }];
c = C.checkPQR(ri, P('PQR-MAU-002'));
ok(c.rows.every(x => x.status !== 'fail'), 'PQR-002 (va đập, GTAW+SMAW) đáp ứng T=20 G1');
ri.T = 12; c = C.checkPQR(ri, P('PQR-MAU-002'));
ok(c.rows.some(x => x.status === 'fail' && /Chiều dày T/.test(x.item)), 'T=12 < 16 khi va đập → không đạt');
ok(C.checkPQR(ri, P('PQR-MAU-001')).rows.some(x => /va đập/.test(x.item) && x.status === 'fail'), 'PQR không thử va đập bị loại');

console.log('Preheat / khí');
const rp = clone(req); rp.preheat = 10;
ok(C.checkPQR(rp, P('PQR-MAU-005')).rows.some(x => x.rule === 'R-PRE' && x.status === 'fail'), 'Preheat 10 < 100−55 → không đạt');
const rg = { ...clone(req), processes: [{ code: 'FCAW', fno: '6', ano: '1', gas: 'Ar 80% + CO2 20%' }], T: 20, bm1: { pno: '1' }, bm2: { pno: '1' } };
ok(C.checkPQR(rg, P('PQR-MAU-003')).rows.some(x => x.rule === 'R-GAS' && x.status === 'fail'), 'Khác khí bảo vệ → không đạt');

console.log('Mọi dòng kết quả đều có điều khoản; quy tắc chưa xác nhận bị gắn cờ');
ok(m.every(x => x.res.rows.every(y => y.clause && y.clause.length)), 'Có điều khoản ở mọi dòng');
ok(m[0].res.needsConfirm === false, 'Quy tắc ASME IX đã đối chiếu bản 2025 → không còn cờ cần xác nhận');
{ const R2 = C.RULES.map(r => r.id === 'R-THK' ? { ...r, confirmed: false } : r); ok(C.checkPQR(req, P(m[0].pqr.pqrNo), R2).needsConfirm === true, 'Bỏ xác nhận một quy tắc → gắn cờ lại'); }
ok(C.RULES.filter(r => r.confirmed).every(r => r.src), 'Quy tắc đã xác nhận đều ghi nguồn (tài liệu + trang)');
ok(!C.RULES.some(r => r.id === 'R-UPHILL'), 'Bỏ R-UPHILL (QW-405.2 không còn trong ASME IX 2025)');
{ const ra = clone(req); ra.processes = ra.processes.map(x => ({ ...x, ano: '2' })); const rows = C.checkPQR(ra, P(m[0].pqr.pqrNo)).rows.filter(x => x.rule === 'R-ANO'); ok(rows.length === 0 || rows.every(x => x.status === 'pass'), 'A-No. 2 dùng PQR A-No. 1 → đạt (QW-404.5)'); }
const confirmed = C.RULES.map(x => ({ ...x, confirmed: true }));
ok(C.checkPQR(req, P('PQR-MAU-001'), confirmed).needsConfirm === false, 'Hết cờ khi kỹ sư đã xác nhận quy tắc');

console.log('WPS');
const w = { ...clone(req), pqrIds: ['pqr-s1'] };
ok(C.checkWPS(w, S.pqrs).summary === 'pass', 'WPS từ PQR-001 hợp lệ');
w.T = 30; ok(C.checkWPS(w, S.pqrs).summary === 'fail', 'WPS T=30 với PQR-001 → không đạt');
ok(C.checkWPS({ ...clone(req), pqrIds: [] }, S.pqrs).summary === 'missing', 'WPS không có PQR → thiếu');

console.log('NT-8/NT-9 vật tư');
const j1 = C.calcJoint(S.joints[0]);
ok(near(j1.grooveArea, 227.06, 0.05), 'Diện tích rãnh 227,06 mm² (SoloWeld 227,1) → ' + j1.grooveArea.toFixed(2));
ok(near(j1.deposited, 1.993, 0.005), 'Kim loại đắp 1,993 kg/m (SoloWeld 1,993) → ' + j1.deposited.toFixed(4));
ok(near(j1.consumed, 2.349, 0.03), 'Vật liệu tiêu thụ ≈ 2,349 kg/m (hiệu suất 0,85) → ' + j1.consumed.toFixed(3));
// tính tay J2: A = 2·16 + 14²·tan30 + 20 = 32 + 113.16 + 20 = 165.16; L=24; ρ=7.85 → 31.115 kg; /0.6 = 51.86
const j2 = C.calcJoint(S.joints[1]);
const hand2 = (32 + 196 * Math.tan(Math.PI / 6) + 20) * 24 * 7.85 / 1000;
ok(near(j2.deposited, hand2, hand2 * 0.01), `J2 khớp tính tay ${hand2.toFixed(3)} kg`);
const j3 = C.calcJoint(S.joints[2]); // 6²/2=18 mm² × 24 m × 7.85 = 3.391 kg
ok(near(j3.deposited, 18 * 24 * 7.85 / 1000, 0.001), 'J3 mối góc z6: 3,391 kg');
const j4 = C.calcJoint(S.joints[3]); // ống: L = π·114.3/1000·10
ok(near(j4.L, Math.PI * 0.1143 * 10, 1e-6), 'J4 chiều dài ống π·D·n');
const bom = C.calcBOM(S.joints);
const e7018 = bom.totals.find(t => /E7018/.test(t.consumable));
const hand = (hand2 + 18 * 24 * 7.85 / 1000) / 0.6 * 1.1;
ok(near(e7018.toBuy, hand, 0.01), `Tổng E7018 cần mua = ${hand.toFixed(2)} kg (có 10% dự phòng)`);
ok(e7018.packs === Math.ceil(hand / 5), 'Làm tròn theo hộp 5 kg');
const xj = C.grooveArea({ type: 'X', t: 20, b: 2, c: 2, alpha: 60 });
ok(near(xj.area, 40 + 2 * 81 * Math.tan(Math.PI / 6), 1e-6), 'Vát X: b·t + 2·((t−c)/2)²·tan(α/2)');
const saw = C.calcJoint({ type: 'V', t: 20, b: 0, c: 2, alpha: 60, length: 1, material: 'Thép C-Mn', process: 'SAW' });
ok(saw.flux !== null && near(saw.flux, saw.consumed, 1e-9), 'SAW có thuốc hàn (tỉ lệ 1:1 mặc định)');

console.log('Đăng kiểm (IACS UR W28) và đường ống');
let wr = C.w28Range(20); ok(wr.min === 10 && wr.max === 40, 'W28 nhiều lượt t=20 → 10–40');
wr = C.w28Range(8); ok(wr.min === 3 && wr.max === 16, 'W28 t=8 → 3–16');
wr = C.w28Range(20, true); ok(wr.min === 10 && wr.max === 22, 'W28 một lượt t=20 → 10–22');
wr = C.w28Range(120); ok(wr.min === 50 && wr.max === 240, 'W28 t=120 → 50–240');
ok(C.gradeCovers('EH36', 'AH36') === true, 'EH36 phủ AH36');
ok(C.gradeCovers('AH36', 'EH36') === false, 'AH36 không phủ EH36');
ok(C.gradeCovers('DH36', 'A') === true, 'DH36 phủ A (2 mức bền thấp hơn)');
ok(C.gradeCovers('DH40', 'D') === false, 'DH40 không phủ D (3 mức bền)');
ok(C.gradeCovers('E460', 'E420') === true && C.gradeCovers('E500', 'E420') === false, 'Thép cường độ cao: chỉ một mức thấp hơn');
const rq2 = S.reqs.find(x => x.id === 'req-s2'), p6 = P('PQR-MAU-006');
ok(C.checkPQR(rq2, p6).summary === 'pass', 'PQR-MAU-006 (DNV, EH36, 3G) đáp ứng dự án tàu mẫu');
let q = clone(rq2); q.preheat = 5; ok(C.checkPQR(q, p6).rows.some(x => x.rule === 'W-PRE' && x.status === 'fail'), 'Preheat thấp hơn khi thử → không đạt');
q = clone(rq2); q.processes[0].heatInput = 2.4; ok(C.checkPQR(q, p6).rows.some(x => x.rule === 'W-HI' && x.status === 'fail'), 'Nhiệt lượng > 1,25× → không đạt');
q = clone(rq2); q.position = '3G, 4G'; ok(C.checkPQR(q, p6).rows.some(x => x.rule === 'W-POS' && x.status === 'fail'), '4G với PQR 3G → không đạt');
q = clone(rq2); q.society = 'ABS'; ok(C.checkPQR(q, p6).rows.some(x => x.rule === 'C-SOC' && x.status === 'missing'), 'Khác đăng kiểm → cần đăng kiểm dự án chấp nhận');
ok(C.checkPQR(rq2, P('PQR-MAU-001')).rows.some(x => x.rule === 'C-STD' && x.status === 'fail'), 'PQR ASME IX cho dự án đăng kiểm → C-STD không đạt');
q = clone(rq2); q.T = 45; ok(C.checkPQR(q, p6).rows.some(x => x.rule === 'W-THK' && x.status === 'fail'), 'T=45 ngoài 10–40 → không đạt');
const p7 = P('PQR-MAU-007'); ok(C.missingEssentials(p7).length === 0, 'PQR API 1104 mẫu đủ trường');
const rqApi = { std: 'API 1104', grade: 'API 5L X52', T: 9.5, od: 323.9, processes: [{ code: 'SMAW' }], preheat: 50 };
const cp = C.checkPQR(rqApi, p7); ok(cp.rows.some(x => x.rule === 'P-API' && x.status === 'missing'), 'API 1104: luôn nhắc kỹ sư đối chiếu bảng biến số cốt yếu');
ok(C.RULES.filter(r => /^W-/.test(r.id)).every(r => r.confirmed && /Rev\.3/.test(r.src)), 'Quy tắc W-* đã đối chiếu UR W28 Rev.3');
ok(C.RULES.filter(r => /^P-/.test(r.id)).every(r => r.confirmed && r.src), 'P-API, P-F101 đã đối chiếu bảng biến số cốt yếu');
ok(C.RULES.filter(r => /^C-/.test(r.id)).every(r => r.confirmed === false), 'Quy tắc riêng của đăng kiểm chưa có tài liệu → vẫn cần kỹ sư xác nhận');

console.log(`\nKết quả: ${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
