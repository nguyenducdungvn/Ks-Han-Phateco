// node tests/review.test.js – xem xét tài liệu từ văn bản mẫu (giả định)
const R = require('../src/review.js'); const S = require('../data/sample.js');
let pass = 0, fail = 0; const ok = (c, n) => { c ? pass++ : fail++; console.log(c ? '  ĐẠT  ' : '  LỖI  ', n); };
const has = (res, level, re) => res.findings.some(f => f.level === level && re.test(f.item + ' ' + f.msg));

const PQR_TXT = `PROCEDURE QUALIFICATION RECORD (PQR) QW-483 ASME Section IX
PQR No.: PQR-TEST-07   WPS No.: pWPS-07   Date: 12/03/2026
Welding Process: SMAW
Base Metals (QW-403): Material Spec SA-516 Gr.70 to SA-516 Gr.70  P-No. 1 Group No. 2 to P-No. 1 Group No. 2
Thickness of test coupon: 25 mm   Deposited weld metal thickness t = 25 mm
Filler metals (QW-404): SFA 5.1  AWS E7018  F-No. 4  A-No. 1
Position (QW-405): 1G   Preheat (QW-406): Preheat temp. 50 °C  Interpass 250 °C
PWHT (QW-407): None
Electrical: DCEP  Amps 110-160  Volts 21-26
Tensile Test (QW-150): T1 UTS 520 MPa, T2 UTS 470 MPa  Fracture location: weld metal
Guided-Bend Tests (QW-160): face bend - acceptable; face bend - acceptable; root bend - acceptable; root bend - acceptable
We certify that the statements in this record are correct. Certified by: QA Manager`;
console.log('PQR');
let ty = R.detectType(PQR_TXT); ok(ty.type === 'PQR', 'Nhận diện PQR ' + JSON.stringify(ty.scores));
let F = R.extract(PQR_TXT, 'PQR');
ok(F.docNo.value === 'PQR-TEST-07' && F.T.value === '25' && F.pno.value === '1' && F.fno.value === '4' && F.preheat.value === '50' && F.pwht.value === 'NONE', 'Trích số PQR, T, P-No, F-No, preheat, PWHT: ' + [F.docNo.value, F.T.value, F.pno.value, F.fno.value, F.preheat.value, F.pwht.value].join('|'));
ok(F.tensile.value === '520, 470' && F.bendCount.value === '4', 'Trích UTS và số mẫu uốn: ' + F.tensile.value + ' / ' + F.bendCount.value);
let res = R.review('PQR', F, { pqrs: S.pqrs });
ok(has(res, 'error', /Kết quả kéo.*470.*485/), 'UTS 470 < 485 MPa (SA-516 Gr.70) bị báo lỗi');
ok(has(res, 'error', /Loại uốn.*side/i), 'T=25 ≥ 19 nhưng dùng uốn mặt/chân → lỗi (cần uốn cạnh)');
ok(has(res, 'info', /5–50/), 'Báo dải chứng nhận 5–50 mm');
ok(res.findings.filter(f => f.level !== 'info').every(f => f.clause), 'Mọi nhận xét lỗi/cảnh báo có điều khoản');
ok(res.needsConfirm, 'Gắn cờ cần kỹ sư xác nhận');
const P = R.toPQR(F); ok(P.pqrNo === 'PQR-TEST-07' && P.processes[0].fno === '4' && P.bm1.pno === '1' && P.T === 25, 'Chuyển thành PQR nháp');

console.log('WPS');
const WPS_TXT = `WELDING PROCEDURE SPECIFICATION (WPS)  QW-482
WPS No.: WPS-PX-01  Rev. 0  Date: 2026-05-01  Supporting PQR No.(s): PQR-MAU-001
Welding Process: SMAW
Base metal P-No. 1 to P-No. 1   Base metal thickness range: 5 - 30 mm
Filler: SFA 5.1 AWS E7018 F-No. 4 A-No. 1
Positions: All   Preheat min 10 °C  Interpass max 250 °C   PWHT: None
DCEP  Amps 90-160  Volts 20-26   Approved by: QA`;
ty = R.detectType(WPS_TXT); ok(ty.type === 'WPS', 'Nhận diện WPS');
F = R.extract(WPS_TXT, 'WPS');
ok(F.supportPqr.value === 'PQR-MAU-001' && F.Tmin.value === '5' && F.Tmax.value === '30', 'Trích PQR hỗ trợ và dải T: ' + [F.supportPqr.value, F.Tmin.value, F.Tmax.value].join('|'));
res = R.review('WPS', F, { pqrs: S.pqrs });
ok(has(res, 'error', /Chiều dày T.*Vượt/i), 'T max 30 > 24 của PQR-MAU-001 → lỗi');
const F2 = JSON.parse(JSON.stringify(F)); F2.Tmax.value = '20'; F2.Tmin.value = '5';
const r2 = R.review('WPS', F2, { pqrs: S.pqrs }); ok(!r2.findings.some(f => f.level === 'error'), 'Sửa T max = 20 → không còn lỗi: ' + r2.findings.filter(f => f.level === 'error').map(f => f.item).join(';'));
F2.supportPqr.value = 'PQR-XYZ'; ok(has(R.review('WPS', F2, { pqrs: S.pqrs }), 'warn', /chưa có trong kho/), 'PQR không có trong kho → cảnh báo');

console.log('WPQ');
const WPQ_TXT = `WELDER PERFORMANCE QUALIFICATIONS (WPQ) QW-484
Welder's name: Nguyen Van A   Stamp No.: W-015   Certificate No.: WPQ-2025-015
Identification of WPS followed: WPS-PX-01   Test date: 10/01/2025
Welding process: GTAW   Test coupon: pipe  OD 60.3 mm  Thickness 5.5 mm  Deposited thickness t = 5.5 mm
Position: 6G uphill   Position qualified: F, H, V, O
Shielding gas: Argon 99.99%
Visual examination: acceptable.  Bend tests: face bend acceptable, root bend acceptable
Examiner: ABC   We certify ... signed`;
ty = R.detectType(WPQ_TXT); ok(ty.type === 'WPQ', 'Nhận diện chứng chỉ thợ');
F = R.extract(WPQ_TXT, 'WPQ');
ok(F.welder.value.startsWith('Nguyen Van A') && F.welderId.value === 'W-015' && F.positions.value === '6G' && F.od.value === '60.3', 'Trích tên, stamp, tư thế, OD: ' + [F.welder.value, F.welderId.value, F.positions.value, F.od.value].join('|'));
res = R.review('WPQ', F, { now: '2026-12-07', wpss: [] });
ok(has(res, 'info', /mọi tư thế/) && !has(res, 'error', /Tư thế ghi vượt/), '6G → mọi tư thế, không báo vượt');
ok(has(res, 'warn', /Duy trì/), 'Ngày thử quá 6 tháng → nhắc QW-322.1');
ok(has(res, 'info', /tối đa 11 mm/), 't 5,5 → tối đa 11 mm (QW-452.1)');
ok(has(res, 'info', /OD tối thiểu 25/), 'OD 60,3 → min 25 mm (QW-452.3)');
const F3 = JSON.parse(JSON.stringify(F)); F3.positions.value = '2G'; ok(has(R.review('WPQ', F3, { now: '2026-12-07' }), 'error', /Tư thế ghi vượt/), 'Thử 2G mà ghi F,H,V,O → lỗi vượt');
F3.welder.value = ''; ok(has(R.review('WPQ', F3, {}), 'error', /Họ tên thợ/), 'Thiếu tên thợ → lỗi');
ok(R.detectType('xin chào').type === '', 'Văn bản không liên quan → không nhận diện');
console.log('WPQR đăng kiểm (IACS UR W28) và đường ống');
const W_TXT = `WELDING PROCEDURE QUALIFICATION RECORD (WPQR) – PQR No.: WPQR-DNV-11  Date: 05/06/2026
Witnessed by DNV surveyor. Standard: IACS UR W28 / DNV rules
Welding Process: FCAW  Base metal: Grade EH36 to Grade EH36  Thickness of test coupon: 20 mm
Filler: AWS E71T-1C  Shielding gas CO2 100%  Position: 3G uphill  Preheat 15 °C  Interpass 200 °C
Amps 160-220  Volts 24-28  Heat input 1.8 kJ/mm
Tensile Test: T1 UTS 530 MPa, T2 UTS 525 MPa
Bend test: face bend - acceptable; face bend - acceptable; root bend - acceptable; root bend - acceptable
Hardness HV10 max 362
Certified by: QA Manager`;
let FW = R.extract(W_TXT, 'PQR');
ok(FW.std.value === 'IACS UR W28', 'Nhận tiêu chuẩn IACS UR W28 (có ' + FW.std.value + ')');
ok(FW.society.value === 'DNV' && FW.grade.value === 'EH36', 'Đọc đăng kiểm DNV và cấp thép EH36');
let rw = R.review('PQR', FW, {});
ok(!has(rw, 'error', /uốn cạnh/) && has(rw, 'info', /4 uốn cạnh/), 'T=20 ≥ 12 uốn mặt/chân → hợp lệ, chỉ nhắc được thay bằng uốn cạnh (W28 §4.2.2.4)');
{ const FA = R.extract(W_TXT.replace('EH36 to Grade EH36', 'AH32 to Grade AH32').replace('HV10 max 362', ''), 'PQR'); ok(!has(R.review('PQR', FA, {}), 'warn', /Độ cứng/), 'AH32 (ReH 315 < 355) → không bắt buộc độ cứng'); }
{ const FH = R.extract(W_TXT.replace('EH36 to Grade EH36', 'EH460 to Grade EH460').replace('HV10 max 362', 'HV10 max 400'), 'PQR'); const rh = R.review('PQR', FH, {}); ok(has(rh, 'ok', /400 ≤ 420/), 'EH460: HV10 400 ≤ 420 → đạt (W28 §4.2.2.7)'); }
{ const fw = (pos, q) => { const F = R.extract(JSON.parse(require('fs').readFileSync(__dirname + '/review.test.js.fixtures.json')).wpq.replace('6G uphill', pos).replace('F, H, V, O', q), 'WPQ'); return R.review('WPQ', F, {}); };
  ok(has(fw('3G 4G', 'F, H, V, O'), 'error', /Tư thế ghi vượt/), '3G+4G chỉ chứng nhận F,V,O (QW-461.9) → ghi F,H,V,O là vượt');
  ok(!has(fw('2G 3G 4G', 'F, H, V, O'), 'error', /Tư thế ghi vượt/), '2G+3G+4G → mọi tư thế'); }
ok(has(rw, 'error', /va đập/i), 'Không có Charpy → lỗi');
ok(has(rw, 'error', /HV10 lớn nhất 362/), 'HV10 362 > 350 → lỗi');
ok(has(rw, 'info', /10–40 mm/), 'Dải chiều dày W28 t=20 → 10–40');
const F101 = R.extract('PQR No.: PQR-SUB-01 Date: 01/07/2026 DNV-ST-F101 Appendix C. Process GMAW, pipe API 5L X65, wall 15.9 mm', 'PQR');
ok(F101.std.value === 'DNV-ST-F101' && has(R.review('PQR', F101, {}), 'info', /DNV-RP-F118/), 'DNV-ST-F101: nhận tiêu chuẩn, nhắc AUT theo RP-F118');
ok(R.extract('API 1104 PQR No.: P-11 X52', 'PQR').std.value === 'API 1104', 'Nhận tiêu chuẩn API 1104');
// Báo cáo thử / NDT của đơn vị khác (văn bản bịa)
{ global.KSCore = global.KSCore || require('../src/core.js');
  const NDT = `ABC NDT SERVICES\nRADIOGRAPHIC TEST REPORT\nProject Name : Du an mau   Procedure No.:   Report No.: RT-TEST-01\nAcceptance Standard :\nDate of inspection: 05-Nov-26\nWeld No. W1  Welder ID 012345678901  Result ACC\nABBREVIATION : ACC: Accepted REJ: Rejected`;
  const F = R.extract(NDT, 'RPT'); const r = R.review('RPT', F, { text: NDT });
  ok(R.detectType(NDT).type === 'RPT', 'Nhận diện báo cáo NDT');
  ok(F.docNo.value === 'RT-TEST-01' && /RT/.test(F.kind.value), 'Trích số báo cáo và loại RT');
  ok(has(r, 'error', /quy trình NDT/) && has(r, 'error', /chấp nhận/), 'Thiếu số quy trình NDT và tiêu chuẩn chấp nhận → lỗi');
  ok(has(r, 'error', /CMND\/CCCD/), 'Số dạng CCCD trên báo cáo → lỗi');
  ok(!has(r, 'error', /không đạt/), 'Chú thích "REJ: Rejected" không bị hiểu là không đạt');
  const LAB = `XYZ TESTING LABORATORY\nReport No: 990001   Date of testing: 03-11-2026\nCoupon No: TEST-PQR-01\nTest method: DNV Rules\nTransverse Tensile Test T1 T2 Accepted\nAll-weld Tensile Test T1 T2 Accepted\nTransverse All-weld Tensile Test T1 T2 Accepted\nMacro-Photogragh: slag 1.2 mm Accepted\nHardness test HV10 Accepted\n#DIV/0!`;
  const r2 = R.review('RPT', R.extract(LAB, 'RPT'), { text: LAB });
  ok(has(r2, 'warn', /Phương pháp thử/) && has(r2, 'warn', /Macro/) && has(r2, 'warn', /T1\/T2/) && has(r2, 'warn', /Photogragh/) && has(r2, 'error', /DIV/), 'Báo cáo phòng thí nghiệm: phương pháp, macro, mã mẫu, chính tả, lỗi Excel'); }
console.log(`\nKết quả: ${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
