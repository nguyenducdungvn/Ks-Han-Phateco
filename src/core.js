/* Ks Hàn PHATECO – lõi kỹ thuật: bảng quy tắc, kiểm tra dải, tính vật tư.
 * Chạy được cả trong trình duyệt (window.KSCore) và Node (module.exports).
 * NGUYÊN TẮC: mọi giới hạn kỹ thuật nằm trong RULES/FACTORS, có nguồn và cờ xác nhận.
 * confirmed:true + src = đã đối chiếu bản tiêu chuẩn gốc (ghi trang); confirmed:false = "Cần kỹ sư xác nhận".
 */
(function (root) {
  'use strict';

  // ---------------- Danh mục ----------------
  const PROCESSES = [
    { code: 'SMAW', iso: '111', name: 'Hàn hồ quang tay que bọc (SMAW)', gas: false },
    { code: 'GTAW', iso: '141', name: 'Hàn TIG (GTAW)', gas: true },
    { code: 'GMAW', iso: '135', name: 'Hàn MAG dây đặc (GMAW)', gas: true },
    { code: 'FCAW', iso: '136', name: 'Hàn MAG dây lõi thuốc (FCAW-G)', gas: true },
    { code: 'MCAW', iso: '138', name: 'Hàn MAG dây lõi kim loại (MCAW)', gas: true },
    { code: 'FCAW-S', iso: '114', name: 'Hàn dây lõi thuốc tự bảo vệ (FCAW-S)', gas: false },
    { code: 'SAW', iso: '121', name: 'Hàn dưới lớp thuốc (SAW)', gas: false },
    { code: 'PAW', iso: '15', name: 'Hàn plasma (PAW)', gas: true }
  ];

  // Phân loại PWHT theo QW-407.1 (thép P-No.1..). Mã -> mô tả.
  const PWHT_CLASSES = [
    { code: 'NONE', name: 'Không PWHT' },
    { code: 'BELOW', name: 'PWHT dưới nhiệt độ chuyển biến dưới (below lower transformation)' },
    { code: 'ABOVE', name: 'PWHT trên nhiệt độ chuyển biến trên (above upper transformation)' },
    { code: 'ABOVE_BELOW', name: 'Trên chuyển biến trên, sau đó dưới chuyển biến dưới' },
    { code: 'BETWEEN', name: 'Giữa hai nhiệt độ chuyển biến' }
  ];

  const POSITIONS = ['1G', '2G', '3G', '4G', '5G', '6G', '1F', '2F', '3F', '4F', '5F'];

  // ---------------- Bảng quy tắc (có nguồn) ----------------
  // QW-451.1: giáp mối, thử kéo + uốn ngang. Đơn vị mm (quy đổi từ inch).
  // tMaxRule: '2t' | 'T' (theo max T) khi t >= 19 mm.
  const QW451_1 = [
    { Tfrom: 0,   Tto: 1.5,  minT: 'T',  maxT: '2T',    tMax: '2t',  tMaxThick: null },
    { Tfrom: 1.5, Tto: 10,   minT: 1.5,  maxT: '2T',    tMax: '2t',  tMaxThick: null },
    { Tfrom: 10,  Tto: 19,   minT: 5,    maxT: '2T',    tMax: '2t',  tMaxThick: null },
    { Tfrom: 19,  Tto: 38,   minT: 5,    maxT: '2T',    tMax: '2t',  tMaxThick: '2T' },
    { Tfrom: 38,  Tto: 150,  minT: 5,    maxT: 200,     tMax: '2t',  tMaxThick: 200 },
    { Tfrom: 150, Tto: 1e9,  minT: 5,    maxT: '1.33T', tMax: '2t',  tMaxThick: '1.33T' }
  ];

  const RULES0 = [
    { id: 'R-THK', std: 'ASME IX', ed: '2025', clause: 'QW-451.1, QW-403.8',
      cat: 'Cốt yếu', title: 'Dải chiều dày kim loại cơ bản T được chứng nhận',
      desc: 'Min/max T theo khoảng chiều dày mẫu PQR (bảng QW-451.1, quy đổi mm). Biên khoảng: T<1,5; 1,5–10; 10–19; 19–38; 38–150; >150 mm.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, Table QW-451.1 (tr. PDF 257), QW-403.8', data: QW451_1 },
    { id: 'R-DEP', std: 'ASME IX', ed: '2025', clause: 'QW-451.1, QW-404.30',
      cat: 'Cốt yếu', title: 'Chiều dày kim loại đắp t tối đa theo từng quá trình',
      desc: 't max = 2t; nếu t của PQR ≥ 19 mm thì t max = max T của dải (2T / 200 mm / 1,33T).', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, Table QW-451.1 (tr. 257), QW-404.30 (tr. 139)' },
    { id: 'R-IMP-T', std: 'ASME IX', ed: '2025', clause: 'QW-403.6',
      cat: 'Cốt yếu bổ sung (khi có va đập)', title: 'Chiều dày nhỏ nhất khi có yêu cầu va đập',
      desc: 'Min T = T của PQR hoặc 16 mm, lấy giá trị nhỏ hơn; nếu T < 6 mm thì min = T/2.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-403.6 (tr. 136)' },
    { id: 'R-PNO', std: 'ASME IX', ed: '2025', clause: 'QW-403.11, QW-424.1',
      cat: 'Cốt yếu', title: 'Nhóm vật liệu cơ bản (P-No.)',
      desc: 'Cặp P-No. của yêu cầu phải trùng cặp P-No. của PQR (không phân biệt thứ tự). Các trường hợp mở rộng khác của QW-424.1 chưa đưa vào → kỹ sư xem xét.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-403.11 (tr. 136), QW-424.1 (tr. 243) – ứng dụng kiểm chặt hơn (trùng cặp P-No.)' },
    { id: 'R-GNO', std: 'ASME IX', ed: '2025', clause: 'QW-403.5',
      cat: 'Cốt yếu bổ sung (khi có va đập)', title: 'Group No. khi có yêu cầu va đập',
      desc: 'Khi có va đập: Group No. của vật liệu phải trùng PQR.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-403.5 (tr. 136)' },
    { id: 'R-FNO', std: 'ASME IX', ed: '2025', clause: 'QW-404.4, QW-432',
      cat: 'Cốt yếu', title: 'Nhóm vật liệu hàn F-No.', desc: 'F-No. phải trùng PQR.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-404.4 (tr. 138)' },
    { id: 'R-ANO', std: 'ASME IX', ed: '2025', clause: 'QW-404.5, QW-442',
      cat: 'Cốt yếu', title: 'Thành phần kim loại đắp A-No. (thép)', desc: 'A-No. phải trùng PQR; riêng A-No. 1 và A-No. 2 chứng nhận lẫn nhau.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-404.5 (tr. 138)' },
    { id: 'R-PROC', std: 'ASME IX', ed: '2025', clause: 'QW-401.1, QW-250',
      cat: 'Cốt yếu', title: 'Quá trình hàn', desc: 'Quá trình yêu cầu phải có trong PQR.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-401.1 (tr. 134)' },
    { id: 'R-PRE', std: 'ASME IX', ed: '2025', clause: 'QW-406.1',
      cat: 'Cốt yếu', title: 'Giảm nhiệt độ gia nhiệt (Preheat)',
      desc: 'Preheat yêu cầu không được thấp hơn preheat PQR quá 55 °C (100 °F).', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-406.1 (tr. 141)', data: { maxDrop: 55 } },
    { id: 'R-PWHT', std: 'ASME IX', ed: '2025', clause: 'QW-407.1',
      cat: 'Cốt yếu', title: 'Điều kiện PWHT', desc: 'Loại PWHT phải trùng PQR.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-407.1 (tr. 141)' },
    { id: 'R-GAS', std: 'ASME IX', ed: '2025', clause: 'QW-408.2',
      cat: 'Cốt yếu', title: 'Khí bảo vệ', desc: 'Thêm/bỏ khí hoặc đổi thành phần khí phải chứng nhận riêng. Ngoại lệ: dây SFA-5.18/5.20/5.28/5.29 có ký hiệu dải oxy tương đương (vd. OE 50/4) thì khí trong dải đó không cần chứng nhận lại – kỹ sư xét.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-408.2 (tr. 142)' },
    { id: 'R-HI', std: 'ASME IX', ed: '2025', clause: 'QW-409.1',
      cat: 'Cốt yếu bổ sung (khi có va đập)', title: 'Nhiệt lượng hàn (Heat input)',
      desc: 'Khi có va đập: nhiệt lượng không vượt nhiệt lượng PQR.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-409.1 (tr. 143)' },
    { id: 'R-IP', std: 'ASME IX', ed: '2025', clause: 'QW-406.3',
      cat: 'Cốt yếu bổ sung (khi có va đập)', title: 'Nhiệt độ giữa lớp tối đa',
      desc: 'Khi có va đập: không vượt quá nhiệt độ giữa lớp PQR + 55 °C.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-406.3 (tr. 141)', data: { maxRise: 55 } },
    { id: 'R-MULTI', std: 'ASME IX', ed: '2025', clause: 'QW-200.4',
      cat: 'Cốt yếu', title: 'Kết hợp nhiều PQR / nhiều quá trình',
      desc: 'Mỗi quá trình chỉ được đắp trong dải t của PQR chứng nhận quá trình đó.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-200.4 (tr. 81)' }
  ];

  const RULES = []; // = RULES0 + CLASS_RULES, gán sau khi khai báo
  // ---------------- Hệ số vật tư (có nguồn, cần xác nhận) ----------------
  const FACTORS = {
    density: { // g/cm3
      'Thép C-Mn': 7.85, 'Thép hợp kim thấp': 7.85, 'Thép không gỉ austenit': 7.9, 'Nhôm hợp kim': 2.7
    },
    efficiency: { // hiệu suất đắp = kim loại đắp / vật liệu hàn tiêu thụ
      SMAW: 0.60, GTAW: 0.97, GMAW: 0.93, FCAW: 0.85, MCAW: 0.92, 'FCAW-S': 0.80, SAW: 0.98, PAW: 0.97
    },
    sawFluxRatio: 1.0, // kg thuốc / kg dây
    contingency: 0.10, // dự phòng mua thêm
    source: 'Giá trị tham khảo phổ biến trong sổ tay hàn và catalogue hãng; khối lượng riêng là giá trị danh định. AI soạn – cần kỹ sư xác nhận.',
    confirmed: false
  };

  // ---------------- Tiện ích ----------------
  const num = v => (v === '' || v === null || v === undefined || isNaN(+v)) ? null : +v;
  function evalLim(expr, T) {
    if (typeof expr === 'number') return expr;
    if (expr === 'T') return T;
    if (expr === '2T') return 2 * T;
    if (expr === '1.33T') return 1.33 * T;
    return null;
  }
  const round = (x, d = 2) => x === null ? null : Math.round(x * 10 ** d) / 10 ** d;

  // Dải T theo QW-451.1 (+ QW-403.6 nếu va đập)
  function thicknessRange(T, impact) {
    T = num(T); if (T === null || T <= 0) return null;
    const row = QW451_1.find(r => T >= r.Tfrom && T < r.Tto) || QW451_1[QW451_1.length - 1];
    let min = evalLim(row.minT, T), max = evalLim(row.maxT, T);
    const clauses = ['QW-451.1'];
    if (impact) {
      const m = T < 6 ? T / 2 : Math.min(T, 16);
      if (m > min) min = m;
      clauses.push('QW-403.6');
    }
    return { min: round(min), max: round(max), row, clauses };
  }

  // t max theo quá trình
  function depositMax(t, T) {
    t = num(t); T = num(T); if (t === null || T === null) return null;
    const row = QW451_1.find(r => T >= r.Tfrom && T < r.Tto) || QW451_1[QW451_1.length - 1];
    if (t >= 19 && row.tMaxThick) return round(evalLim(row.tMaxThick, T));
    return round(2 * t);
  }

  const pairKey = (a, b) => [String(a || '').trim(), String(b || '').trim()].sort().join('|');

  // ---------------- Trường bắt buộc (biến số cốt yếu) ----------------
  function missingASME(pqr) {
    const miss = [];
    if (!pqr.pqrNo) miss.push('Số PQR');
    if (!pqr.bm1 || !pqr.bm1.pno) miss.push('P-No. vật liệu 1');
    if (!pqr.bm2 || !pqr.bm2.pno) miss.push('P-No. vật liệu 2');
    if (num(pqr.T) === null) miss.push('Chiều dày mẫu T');
    if (num(pqr.preheat) === null) miss.push('Preheat (QW-406.1)');
    if (!pqr.pwht) miss.push('Điều kiện PWHT (QW-407.1)');
    if (!pqr.processes || !pqr.processes.length) miss.push('Quá trình hàn');
    (pqr.processes || []).forEach((p, i) => {
      const lbl = `Quá trình ${i + 1}${p.code ? ' (' + p.code + ')' : ''}`;
      if (!p.code) miss.push(lbl + ': mã quá trình');
      if (num(p.t) === null) miss.push(lbl + ': chiều dày đắp t');
      if (!p.fno) miss.push(lbl + ': F-No. (QW-404.4)');
      if (!p.ano) miss.push(lbl + ': A-No. (QW-404.5)');
      const pr = PROCESSES.find(x => x.code === p.code);
      if (pr && pr.gas && !p.gas) miss.push(lbl + ': khí bảo vệ (QW-408.2)');
    });
    if (pqr.impact) {
      if (num(pqr.interpass) === null) miss.push('Nhiệt độ giữa lớp max (QW-406.3, có va đập)');
      (pqr.processes || []).forEach((p, i) => { if (num(p.heatInput) === null) miss.push(`Quá trình ${i + 1}: nhiệt lượng (QW-409.1, có va đập)`); });
      if (!pqr.bm1 || !pqr.bm1.gno) miss.push('Group No. vật liệu 1 (QW-403.5, có va đập)');
    }
    return miss;
  }

  function missingReqASME(req) {
    const miss = [];
    if (!req.bm1 || !req.bm1.pno) miss.push('P-No. vật liệu 1');
    if (!req.bm2 || !req.bm2.pno) miss.push('P-No. vật liệu 2');
    if (num(req.T) === null) miss.push('Chiều dày T');
    if (!req.processes || !req.processes.length) miss.push('Quá trình hàn');
    if (num(req.preheat) === null) miss.push('Preheat');
    if (!req.pwht) miss.push('Điều kiện PWHT');
    (req.processes || []).forEach((p, i) => {
      if (!p.fno) miss.push(`Quá trình ${i + 1}: F-No.`);
      if (!p.ano) miss.push(`Quá trình ${i + 1}: A-No.`);
    });
    return miss;
  }

  // ================= Đăng kiểm tàu (IACS UR W28) và đường ống (API 1104, DNV-ST-F101) =================
  const STANDARDS = [
    { id: 'ASME IX', fam: 'ASME', name: 'ASME BPVC Section IX (2025)', scope: 'Bình áp lực, nồi hơi, đường ống công nghệ (B31)', welder: 'ASME IX QW-300', confirmed: true },
    { id: 'IACS UR W28', fam: 'IACS', name: 'IACS UR W28 – Welding procedure qualification tests of steels for hull construction and marine structures', scope: 'Kết cấu thân tàu, công trình biển – nền chung của DNV, ABS, NK, LR, BV (thành viên IACS); VR áp dụng qua QCVN 21', welder: 'IACS UR W32 (thợ hàn thép thân tàu) / ISO 9606-1', note: 'Quy tắc đã đối chiếu UR W28 Rev.3 (9/2025, áp dụng từ 01/01/2027). Quy phạm riêng của từng đăng kiểm (DNV, ABS, NK, LR, BV) chưa có tài liệu – kỹ sư xét thêm.', link: 'https://www.irclass.org/media/8664/36-cn-weld-pro-quali-test-of-steel-for-hull-const-mar-struct_july-2026_new.pdf', confirmed: true },
    { id: 'API 1104', fam: 'API', name: 'API Std 1104 – Welding of Pipelines and Related Facilities (22nd ed., 2021)', scope: 'Đường ống dẫn dầu khí trên bờ/ngoài khơi', welder: 'API 1104 – phần chứng nhận thợ hàn', link: 'https://www.api.org/products-and-services/standards/important-standards-announcements/1104', confirmed: true },
    { id: 'DNV-ST-F101', fam: 'F101', name: 'DNV-ST-F101 Submarine pipeline systems – Appendix C (welding)', scope: 'Đường ống ngầm biển (subsea); kiểm tra AUT mối hàn vòng theo DNV-RP-F118', welder: 'DNV-ST-F101 App.C', note: 'DNV-RP-F118 là chuẩn chứng nhận hệ thống siêu âm tự động (AUT) cho mối hàn vòng ống, không phải chuẩn chứng nhận quy trình hàn.', link: 'https://www.dnv.com/energy/standards-guidelines/dnv-rp-f118-pipe-girth-weld-automated-ultrasonic-testing-system-qualification-and-project-specific-procedure-validation/', confirmed: true },
    { id: 'AWS D1.1', fam: 'AWS', name: 'AWS D1.1 Structural Welding Code – Steel', scope: 'Kết cấu thép', welder: 'AWS D1.1 Clause 6', confirmed: false },
    { id: 'ISO 15614-1', fam: 'ISO', name: 'ISO 15614-1 / ISO 9606-1', scope: 'Kết cấu, thiết bị theo EN/ISO', welder: 'ISO 9606-1', confirmed: false }
  ];
  const SOCIETIES = [
    { code: 'DNV', name: 'DNV', doc: 'DNV Rules for Ships (DNV-RU-SHIP) Pt.2 Ch.4 – Fabrication and testing' },
    { code: 'ABS', name: 'American Bureau of Shipping', doc: 'ABS Rules for Materials and Welding, Part 2', link: 'https://ww2.eagle.org/content/dam/eagle/rules-and-guides/current/generic/generics-2024/00-part-2-jul24.pdf' },
    { code: 'NK', name: 'ClassNK', doc: 'ClassNK Rules for the Survey and Construction of Steel Ships, Part M (Welding)' },
    { code: 'LR', name: "Lloyd's Register", doc: 'LR Rules for the Manufacture, Testing and Certification of Materials (Welding qualifications)', link: 'https://www.lr.org/en-in/rules-for-the-manufacture-testing-and-certification-of-materials/' },
    { code: 'BV', name: 'Bureau Veritas', doc: 'BV NR216 Rules on Materials and Welding for the Classification of Marine Units (01/2025)', link: 'https://rulesexplorer-docs.bureauveritas.com/documents/nr216/jan2025/216NR_2025-01.pdf' },
    { code: 'VR', name: 'Đăng kiểm Việt Nam', doc: 'QCVN 21:2015/BGTVT Phần 6 – Hàn (và các sửa đổi)' }
  ];
  const fam = s => { s = String(s || ''); return /W28|IACS|DNV-RU|ĐK|đăng kiểm/i.test(s) ? 'IACS' : /F101/i.test(s) ? 'F101' : /API/i.test(s) ? 'API' : /AWS/i.test(s) ? 'AWS' : /ISO/i.test(s) ? 'ISO' : 'ASME'; };
  const CLASS_RULES = [
    { id: 'C-STD', std: 'Hợp đồng/Spec', ed: '', clause: 'Tiêu chuẩn áp dụng của dự án', cat: 'Chung', title: 'PQR/WPQR phải theo đúng tiêu chuẩn dự án', desc: 'PQR lập theo tiêu chuẩn khác (ví dụ ASME IX cho dự án đăng kiểm tàu) không tự động dùng được; cần đăng kiểm/khách hàng chấp nhận bằng văn bản.', confirmed: false },
    { id: 'C-SOC', std: 'Đăng kiểm', ed: '', clause: 'Quy phạm của đăng kiểm dự án', cat: 'IACS', title: 'WPQR do đăng kiểm của dự án chứng kiến/chấp nhận', desc: 'WPQR chứng kiến bởi đăng kiểm khác phải được đăng kiểm của dự án xem xét chấp nhận.', confirmed: false },
    { id: 'W-THK', std: 'IACS UR W28', ed: 'Rev.3 (9/2025)', clause: '§5.3.1 Table 2', cat: 'IACS', title: 'Dải chiều dày (giáp mối, T)', desc: 'Nhiều lượt: 3<t≤12: 3–2t; 12<t≤100: 0,5t–2t; t>100: 50–2t. Một lượt: 3<t≤12: 0,5t(≥3)–1,3t; 12<t≤40: 0,5t–1,1t; 40<t≤100: 0,7t–1,1t.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'IACS UR W28 Rev.3 (9/2025), §5.3.1 Table 2 (tr. 14)' },
    { id: 'W-GRADE', std: 'IACS UR W28', ed: 'Rev.3 (9/2025)', clause: '§5.2.1, §5.2.3', cat: 'IACS', title: 'Cấp thép được chứng nhận', desc: 'Thép thường/cường độ cao hơn: cùng và thấp hơn cấp độ dai (A<B<D<E<F), cùng và hai mức bền thấp hơn. Thép cường độ cao (≥420): cùng và một mức bền thấp hơn.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'IACS UR W28 Rev.3, §5.2.1 (tr. 12), §5.2.3 (tr. 13)' },
    { id: 'W-POS', std: 'IACS UR W28', ed: 'Rev.3 (9/2025)', clause: '§5.4', cat: 'IACS', title: 'Tư thế hàn', desc: 'Chỉ chứng nhận tư thế đã thử; PC (2G) chứng nhận cả PA (1G) nếu nhiệt lượng trong dải §5.7. Hàn đứng xuống phải chứng nhận riêng.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'IACS UR W28 Rev.3, §5.4 (tr. 16)' },
    { id: 'W-HI', std: 'IACS UR W28', ed: 'Rev.3 (9/2025)', clause: '§5.7', cat: 'IACS', title: 'Nhiệt lượng', desc: 'Cận trên: +25% nhiệt lượng thử hoặc 55 kJ/cm (thép thường/cao hơn), 38,5 kJ/cm với thép cường độ cao QT; cận dưới: −25%. Cấp 890/960: ±10%.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'IACS UR W28 Rev.3, §5.7 (tr. 17)' },
    { id: 'W-PRE', std: 'IACS UR W28', ed: 'Rev.3 (9/2025)', clause: '§5.8', cat: 'IACS', title: 'Preheat và giữa lớp', desc: 'Preheat tối thiểu không thấp hơn khi thử; nhiệt độ giữa lớp tối đa không cao hơn khi thử.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'IACS UR W28 Rev.3, §5.8 (tr. 17)' },
    { id: 'W-CONS', std: 'IACS UR W28', ed: 'Rev.3 (9/2025)', clause: '§5.6', cat: 'IACS', title: 'Vật liệu hàn', desc: 'Đổi tên thương mại chỉ khi nhiệt lượng ≤ 50 kJ/cm (≤ 35 kJ/cm với thép QT ≥ 420), cùng dấu cấp phê duyệt, hydro bằng/thấp hơn, cùng hậu tố.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'IACS UR W28 Rev.3, §5.6.1 (tr. 16)' },
    { id: 'W-TEST', std: 'IACS UR W28', ed: 'Rev.3 (9/2025)', clause: '§4.2.2', cat: 'IACS', title: 'Thử nghiệm mẫu giáp mối', desc: 'VT 100%, kiểm tra nứt bề mặt 100%, RT/UT 100%; 2 kéo ngang; 4 uốn (2 chân + 2 mặt; khi t ≥ 12 mm được thay bằng 4 uốn cạnh); va đập Charpy (tâm mối hàn, đường chảy, HAZ +2 mm); 1 macro; độ cứng khi ReH ≥ 355 (HV10 ≤ 350 với ReH ≤ 420; ≤ 420 với 420 < ReH ≤ 690). Nghiệm thu khuyết tật: ISO 5817 mức B (một số mức C).', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'IACS UR W28 Rev.3, §4.2.2 (tr. 4–8)' },
    { id: 'P-API', std: 'API 1104', ed: '22nd ed. 7/2021', clause: '§5.4, Table 1', cat: 'Đường ống', title: 'Biến số cốt yếu API 1104 (Table 1)', desc: 'Nhóm I (không yêu cầu độ cứng/dai) và nhóm II (có yêu cầu độ cứng/dai). Phải chứng nhận lại khi: đổi quá trình hoặc thủ công↔bán tự động; SMYS danh định cao hơn mẫu; chiều dày thành ngoài dải (t < 3,9: t–2t; 3,9 ≤ t ≤ 25,4: 3,9–2t; t > 25,4: 0,5t–không giới hạn), nhóm II thêm ±25% t; đổi góc→rãnh, đổi kiểu mối nối lớn; bỏ/đổi lót; từ hàn xoay sang hàn cố định; đổi nhóm vật liệu hàn (Table 2) hoặc mác khi ≥ X65; đổi khí theo AWS A5.32, lưu lượng giảm > 20%; đổi dòng/cực tính, dạng sóng, nhóm II nhiệt lượng ±20%; preheat giảm; giữa lớp > 260 °C (nhóm II: +55 °C); làm nguội cưỡng bức, hậu nhiệt, PWHT. Ứng dụng chỉ nhắc – kỹ sư xét đủ bảng.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'API 1104 22nd ed. 2021, §5.4 Table 1 (tr. PDF 29–30)' },
    { id: 'P-F101', std: 'DNV-ST-F101', ed: '8/2021 (sửa 12/2021)', clause: 'App.C, Table C-3', cat: 'Đường ống ngầm', title: 'Biến số cốt yếu ống ngầm (Table C-3)', desc: 'Phải chứng nhận lại khi: đổi nhà thầu hàn, quá trình, thứ tự quá trình, mức cơ giới hoá, thiết bị (với hàn cơ giới/tự động); cấp thép cao hơn, đổi trạng thái cung cấp (TMCP/QT/N); chiều dày ngoài 0,75t–1,5t (t ≤ 25) hoặc 0,75t–1,25t (t > 25, không H2S); ID ngoài 0,5–2 ID; đổi dạng vát, lót; đổi đường kính/mác/nhãn hiệu que dây; khí theo ISO 14175; cực tính, dòng xung; góc ống lệch > ±15° (L045 chứng nhận mọi tư thế); đổi hướng hàn lên↔xuống; preheat giảm; giữa lớp tăng; nhiệt lượng ±15% (SMYS ≤ 450, không H2S) hoặc ±10% (SMYS > 450, H2S, CRA); PWHT ±20 °C. AUT mối hàn vòng: DNV-RP-F118 (không thay chứng nhận quy trình).', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'DNV-ST-F101 (2021), App.C Table C-3 (tr. 350–352)' }
  ];
  // Cấp thép đóng tàu: A, B, D, E, AH32, DH36, EH40, FH36, D420…
  function parseGrade(g) {
    const m = String(g || '').toUpperCase().replace(/\s|GRADE|GR\.?/g, '').match(/^([ABDEF])H?(\d{2,3})?$/); if (!m) return null;
    const tough = 'ABDEF'.indexOf(m[1]); const s = m[2] ? +m[2] : 0;
    const NORMAL = [0, 32, 36, 40], HIGH = [420, 460, 500, 550, 620, 690, 890, 960];
    if (NORMAL.includes(s)) return { tough, group: 'N', lvl: NORMAL.indexOf(s), txt: m[0] };
    if (HIGH.includes(s)) return { tough, group: 'H', lvl: HIGH.indexOf(s), s, txt: m[0] };
    return null;
  }
  function gradeCovers(pqrGrade, reqGrade) {
    const p = parseGrade(pqrGrade), r = parseGrade(reqGrade); if (!p || !r) return null;
    if (r.tough > p.tough) return false;
    if (p.group === 'N' && r.group === 'N') return r.lvl <= p.lvl && p.lvl - r.lvl <= 2;
    if (p.group === 'H' && r.group === 'H') { if (p.s === 890) return r.s === 890; if (p.s === 960) return r.s === 960 || r.s === 890; return r.lvl <= p.lvl && p.lvl - r.lvl <= 1; }
    return false;
  }
  function w28Range(t, single) {
    t = num(t); if (t === null || t <= 3) return null;
    let min, max;
    if (single) { if (t <= 12) { min = Math.max(3, 0.5 * t); max = 1.3 * t; } else if (t <= 40) { min = 0.5 * t; max = 1.1 * t; } else if (t <= 100) { min = 0.7 * t; max = 1.1 * t; } else return null; }
    else { if (t <= 12) { min = 3; max = 2 * t; } else if (t <= 100) { min = 0.5 * t; max = 2 * t; } else { min = 50; max = 2 * t; } }
    return { min: round(min), max: round(max), clauses: ['IACS UR W28 §5 Table 2'] };
  }
  function qualifiedRange(pqr) { return fam(pqr.std) === 'IACS' ? w28Range(pqr.T, pqr.singleRun) : (['ASME', 'AWS', 'ISO'].includes(fam(pqr.std)) ? thicknessRange(pqr.T, pqr.impact) : null); }
  const G = s => { const map = { PA: '1G', PC: '2G', PF: '3G', PG: '3G', PE: '4G' }; return (String(s || '').toUpperCase().match(/\b([1-6]G|P[A-G])\b/g) || []).map(x => map[x] || x); };

  function missingClass(pqr, isReq) {
    const miss = [];
    if (!isReq && !pqr.pqrNo) miss.push('Số WPQR/PQR');
    if (!pqr.grade) miss.push('Cấp thép (Grade, ví dụ AH36)');
    if (num(pqr.T) === null) miss.push('Chiều dày T');
    if (!pqr.processes || !pqr.processes.length) miss.push('Quá trình hàn');
    if (num(pqr.preheat) === null) miss.push('Preheat (§5.8)');
    if (!pqr.position) miss.push('Tư thế hàn (§5.4)');
    if (!isReq) { if (!pqr.society) miss.push('Đăng kiểm chứng kiến'); if (!pqr.impact) miss.push('Thử va đập (bắt buộc theo §4.2.2.5)'); (pqr.processes || []).forEach((p, i) => { if (!p.aws) miss.push(`Quá trình ${i + 1}: vật liệu hàn (cấp phê duyệt)`); if (num(p.heatInput) === null) miss.push(`Quá trình ${i + 1}: nhiệt lượng (§5.7)`); }); }
    return miss;
  }
  function missingPipe(pqr, isReq) {
    const miss = [];
    if (!isReq && !pqr.pqrNo) miss.push('Số PQR');
    if (!pqr.grade) miss.push('Mác ống (ví dụ API 5L X52)');
    if (num(pqr.T) === null) miss.push('Chiều dày thành ống');
    if (num(pqr.od) === null) miss.push('Đường kính ngoài');
    if (!pqr.processes || !pqr.processes.length) miss.push('Quá trình hàn');
    if (num(pqr.preheat) === null) miss.push('Preheat');
    return miss;
  }

  function checkClass(req, pqr, rules, opts, rows, add) {
    const rT = num(req.T), rg = w28Range(pqr.T, pqr.singleRun);
    if (rT !== null && rg) { const ok = rT >= rg.min - 1e-9 && rT <= rg.max + 1e-9; add('W-THK', 'Chiều dày T (mm)', rT, `${pqr.T}${pqr.singleRun ? ' (1 lượt)' : ''} → dải ${rg.min}–${rg.max}`, ok ? 'pass' : 'fail', ok ? '' : (rT > rg.max ? 'Vượt dải chiều dày tối đa' : 'Nhỏ hơn chiều dày tối thiểu')); }
    else if (rT !== null) add('W-THK', 'Chiều dày T (mm)', rT, pqr.T, 'missing', 'Ngoài bảng §5 Table 2 – kỹ sư xét');
    if (req.grade && pqr.grade) { const c = gradeCovers(pqr.grade, req.grade); add('W-GRADE', 'Cấp thép', req.grade, pqr.grade, c === null ? 'missing' : c ? 'pass' : 'fail', c === null ? 'Không nhận dạng được cấp thép' : c ? '' : 'Cấp thép vượt phạm vi chứng nhận'); }
    if (req.society) add('C-SOC', 'Đăng kiểm', req.society, pqr.society || '—', !pqr.society ? 'missing' : pqr.society === req.society ? 'pass' : 'missing', !pqr.society ? 'PQR chưa ghi đăng kiểm chứng kiến' : pqr.society === req.society ? '' : `Cần ${req.society} xem xét chấp nhận WPQR do ${pqr.society} chứng kiến`);
    const rp = G(req.position), pp = G(pqr.position);
    if (rp.length && pp.length) { const cov = new Set(pp); if (pp.includes('2G')) cov.add('1G'); const out = rp.filter(x => !cov.has(x)); add('W-POS', 'Tư thế hàn', rp.join(', '), pp.join(', '), out.length ? 'fail' : 'pass', out.length ? 'Tư thế chưa được chứng nhận: ' + out.join(', ') : ''); }
    (req.processes || []).forEach(rq => {
      const pq = (pqr.processes || []).find(x => x.code === rq.code); const lbl = `[${rq.code}] `;
      if (!pq) { add('R-PROC', lbl + 'Quá trình hàn', rq.code, (pqr.processes || []).map(x => x.code).join(', ') || '—', 'fail', 'PQR không có quá trình này'); return; }
      add('R-PROC', lbl + 'Quá trình hàn', rq.code, pq.code, 'pass');
      if (rq.aws && pq.aws) { const same = norm(rq.aws) === norm(pq.aws); add('W-CONS', lbl + 'Vật liệu hàn', rq.aws, pq.aws, same ? 'pass' : 'missing', same ? '' : 'Khác vật liệu hàn – chỉ được đổi khi đủ điều kiện §5.6'); }
      const ph = num(pq.heatInput), rh = num(rq.heatInput);
      if (ph !== null) { const lo = round(ph * 0.75), hi = round(Math.min(ph * 1.25, 5.5));
        if (rh === null) { if (opts.mode === 'wps') add('W-HI', lbl + 'Nhiệt lượng (kJ/mm)', '—', `${lo}–${hi}`, 'missing', 'WPS phải giới hạn nhiệt lượng trong dải'); }
        else add('W-HI', lbl + 'Nhiệt lượng (kJ/mm)', rh, `${lo}–${hi}`, rh >= lo - 1e-9 && rh <= hi + 1e-9 ? 'pass' : 'fail', rh >= lo - 1e-9 && rh <= hi + 1e-9 ? '' : 'Ngoài dải nhiệt lượng'); }
    });
    const rpre = num(req.preheat), ppre = num(pqr.preheat);
    if (rpre !== null && ppre !== null) add('W-PRE', 'Preheat tối thiểu (°C)', rpre, '≥ ' + ppre, rpre >= ppre ? 'pass' : 'fail', rpre >= ppre ? '' : 'Thấp hơn preheat khi thử');
    const rip = num(req.interpass), pip = num(pqr.interpass);
    if (rip !== null && pip !== null) add('W-PRE', 'Giữa lớp tối đa (°C)', rip, '≤ ' + pip, rip <= pip ? 'pass' : 'fail', rip <= pip ? '' : 'Cao hơn nhiệt độ giữa lớp khi thử');
    if (req.pwht && pqr.pwht) add('R-PWHT', 'Điều kiện PWHT', pwhtName(req.pwht), pwhtName(pqr.pwht), req.pwht === pqr.pwht ? 'pass' : 'fail', req.pwht === pqr.pwht ? '' : 'Khác điều kiện PWHT');
    if (!pqr.impact) add('W-TEST', 'Thử va đập Charpy', 'Bắt buộc', 'Không', 'fail', 'WPQR không có thử va đập');
  }
  function checkPipe(req, pqr, rules, opts, rows, add) {
    const rid = fam(req.std) === 'F101' ? 'P-F101' : 'P-API';
    (req.processes || []).forEach(rq => { const pq = (pqr.processes || []).find(x => x.code === rq.code); add('R-PROC', `[${rq.code}] Quá trình hàn`, rq.code, pq ? pq.code : (pqr.processes || []).map(x => x.code).join(', '), pq ? 'pass' : 'fail', pq ? '' : 'PQR không có quá trình này'); });
    if (req.grade && pqr.grade) { const same = norm(req.grade) === norm(pqr.grade); add(rid, 'Mác vật liệu ống', req.grade, pqr.grade, same ? 'pass' : 'missing', same ? '' : 'Khác mác – kỹ sư xét theo nhóm vật liệu của tiêu chuẩn'); }
    const rpre = num(req.preheat), ppre = num(pqr.preheat);
    if (rpre !== null && ppre !== null) add(rid, 'Preheat tối thiểu (°C)', rpre, '≥ ' + ppre, rpre >= ppre ? 'pass' : 'fail', rpre >= ppre ? '' : 'Giảm preheat dưới mức đã chứng nhận');
    if (req.pwht && pqr.pwht) add(rid, 'PWHT', pwhtName(req.pwht), pwhtName(pqr.pwht), req.pwht === pqr.pwht ? 'pass' : 'fail', req.pwht === pqr.pwht ? '' : 'Khác điều kiện PWHT');
    add(rid, 'Chiều dày thành, đường kính, mối nối, tư thế, đặc tính điện, thời gian giữa lượt, hướng hàn, tốc độ', `T ${req.T ?? '—'}, OD ${req.od ?? '—'}`, `T ${pqr.T ?? '—'}, OD ${pqr.od ?? '—'}`, 'missing', 'Kỹ sư đối chiếu với bảng biến số cốt yếu của tiêu chuẩn (ứng dụng chưa có dải số)');
  }

  function missingEssentials(pqr) { const f = fam(pqr.std); return f === 'IACS' ? missingClass(pqr, false) : (f === 'API' || f === 'F101') ? missingPipe(pqr, false) : missingASME(pqr); }
  function missingRequirement(req) { const f = fam(req.std); return f === 'IACS' ? missingClass(req, true) : (f === 'API' || f === 'F101') ? missingPipe(req, true) : missingReqASME(req); }
  function ruleOf(id, rules) { return (rules || RULES).find(r => r.id === id) || {}; }

  // ---------------- So khớp 1 PQR với 1 yêu cầu ----------------
  // Kết quả mỗi dòng: {rule, clause, item, req, pqr, status: 'pass'|'fail'|'missing', confirm:bool, note}
  function checkPQR(req, pqr, rules, opts) {
    rules = rules || RULES; opts = opts || {};
    const rows = [];
    const add = (rid, item, rv, pv, status, note) => {
      const r = ruleOf(rid, rules);
      rows.push({ rule: rid, std: r.std || 'ASME IX', clause: r.clause, item, req: rv, pqr: pv, status, confirm: !r.confirmed, note: note || '' });
    };
    const impact = !!req.impact;
    const fr = fam(req.std), fp = fam(pqr.std);
    if (fr !== fp) add('C-STD', 'Tiêu chuẩn của PQR', req.std || 'ASME IX', pqr.std || 'ASME IX', 'fail', 'PQR theo tiêu chuẩn khác dự án');
    if (fr === 'IACS' || fr === 'API' || fr === 'F101') {
      missingEssentials(pqr).forEach(m => add('C-STD', 'PQR thiếu: ' + m, '', '—', 'missing', 'Thiếu biến số cần cho tiêu chuẩn ' + (pqr.std || '')));
      missingRequirement(req).forEach(m => add('C-STD', 'Yêu cầu thiếu: ' + m, '—', '', 'missing', 'Bổ sung yêu cầu dự án'));
      if (fr === 'IACS') checkClass(req, pqr, rules, opts, rows, add); else checkPipe(req, pqr, rules, opts, rows, add);
      const summary = rows.some(r => r.status === 'fail') ? 'fail' : rows.some(r => r.status === 'missing') ? 'missing' : 'pass';
      return { summary, rows, needsConfirm: rows.some(r => r.confirm) };
    }
    if (fr === 'AWS' || fr === 'ISO') add('C-STD', 'Bộ quy tắc', req.std, 'tạm dùng quy tắc ASME IX', 'missing', 'Chưa có bộ quy tắc riêng cho ' + req.std + ' – kỹ sư xét');

    // Thiếu dữ liệu cốt yếu ở PQR
    const pm = missingEssentials(pqr);
    pm.forEach(m => add('R-PROC', 'PQR thiếu: ' + m, '', '—', 'missing', 'Thiếu biến số cốt yếu trong PQR'));
    const rm = missingRequirement(req);
    rm.forEach(m => add('R-PROC', 'Yêu cầu thiếu: ' + m, '—', '', 'missing', 'Bổ sung yêu cầu dự án'));

    // Chiều dày
    const rT = num(req.T), pT = num(pqr.T);
    if (rT !== null && pT !== null) {
      const rg = thicknessRange(pT, impact);
      const ok = rT >= rg.min - 1e-9 && rT <= rg.max + 1e-9;
      add(impact ? 'R-IMP-T' : 'R-THK', 'Chiều dày T (mm)', rT, `${pT} → dải ${rg.min}–${rg.max}`, ok ? 'pass' : 'fail',
        ok ? '' : (rT > rg.max ? 'Vượt dải chiều dày tối đa' : 'Nhỏ hơn chiều dày tối thiểu'));
      if (impact) { const r = ruleOf('R-THK', rules); rows[rows.length - 1].clause = rg.clauses.join(', '); rows[rows.length - 1].confirm = !r.confirmed || !ruleOf('R-IMP-T', rules).confirmed; }
    }

    // P-No.
    if (req.bm1 && req.bm1.pno && req.bm2 && req.bm2.pno && pqr.bm1 && pqr.bm1.pno && pqr.bm2 && pqr.bm2.pno) {
      const a = pairKey(req.bm1.pno, req.bm2.pno), b = pairKey(pqr.bm1.pno, pqr.bm2.pno);
      add('R-PNO', 'Nhóm vật liệu P-No.', a.replace('|', ' + '), b.replace('|', ' + '), a === b ? 'pass' : 'fail', a === b ? '' : 'Sai nhóm vật liệu');
      if (impact) {
        const rg = pairKey(req.bm1.gno, req.bm2.gno), pg = pairKey(pqr.bm1.gno, pqr.bm2.gno);
        const has = (req.bm1.gno || req.bm2.gno) && (pqr.bm1.gno || pqr.bm2.gno);
        add('R-GNO', 'Group No. (có va đập)', rg.replace('|', ' + '), pg.replace('|', ' + '), !has ? 'missing' : (rg === pg ? 'pass' : 'fail'), !has ? 'Thiếu Group No.' : (rg === pg ? '' : 'Khác Group No.'));
      }
    }

    // Từng quá trình
    (req.processes || []).forEach((rp, i) => {
      const pp = (pqr.processes || []).find(x => x.code === rp.code);
      const lbl = `[${rp.code}] `;
      if (!pp) { add('R-PROC', lbl + 'Quá trình hàn', rp.code, (pqr.processes || []).map(x => x.code).join(', ') || '—', 'fail', 'PQR không có quá trình này'); return; }
      add('R-PROC', lbl + 'Quá trình hàn', rp.code, pp.code, 'pass');
      // t đắp
      let rt = num(rp.t);
      if (rt === null && (req.processes || []).length === 1) rt = rT;
      const tmax = depositMax(pp.t, pT);
      if (rt === null) add('R-MULTI', lbl + 'Chiều dày đắp t (mm)', '—', tmax === null ? '—' : '≤ ' + tmax, 'missing', 'Nhập t cho từng quá trình khi dùng nhiều quá trình');
      else if (tmax !== null) add('R-DEP', lbl + 'Chiều dày đắp t (mm)', rt, `${pp.t} → t max ${tmax}`, rt <= tmax + 1e-9 ? 'pass' : 'fail', rt <= tmax + 1e-9 ? '' : 'Vượt chiều dày đắp tối đa');
      // F-No, A-No
      if (rp.fno && pp.fno) add('R-FNO', lbl + 'F-No.', rp.fno, pp.fno, String(rp.fno).trim() === String(pp.fno).trim() ? 'pass' : 'fail', String(rp.fno).trim() === String(pp.fno).trim() ? '' : 'Sai nhóm F-No.');
      if (rp.ano && pp.ano) { const a = String(rp.ano).trim(), b = String(pp.ano).trim(); const okA = a === b || (['1', '2'].includes(a) && ['1', '2'].includes(b)); add('R-ANO', lbl + 'A-No.', rp.ano, pp.ano, okA ? 'pass' : 'fail', okA ? (a === b ? '' : 'A-No. 1 và 2 chứng nhận lẫn nhau (QW-404.5)') : 'Sai A-No.'); }
      // Khí
      const pr = PROCESSES.find(x => x.code === rp.code);
      if (pr && pr.gas) {
        if (!rp.gas) add('R-GAS', lbl + 'Khí bảo vệ', '—', pp.gas || '—', 'missing', 'Yêu cầu chưa nêu khí (sẽ lấy theo PQR)');
        else if (pp.gas) { const same = norm(rp.gas) === norm(pp.gas); add('R-GAS', lbl + 'Khí bảo vệ', rp.gas, pp.gas, same ? 'pass' : 'fail', same ? '' : 'Khác khí bảo vệ'); }
      }
      if (impact) {
        const rh = num(rp.heatInput), ph = num(pp.heatInput);
        if (rh === null) add('R-HI', lbl + 'Nhiệt lượng (kJ/mm)', '—', ph === null ? '—' : '≤ ' + ph, 'missing', 'Không nhập: WPS giới hạn ≤ PQR');
        else if (ph !== null) add('R-HI', lbl + 'Nhiệt lượng (kJ/mm)', rh, '≤ ' + ph, rh <= ph + 1e-9 ? 'pass' : 'fail', rh <= ph ? '' : 'Vượt nhiệt lượng PQR');
      }
    });

    // Preheat
    const rpre = num(req.preheat), ppre = num(pqr.preheat);
    if (rpre !== null && ppre !== null) {
      const drop = (ruleOf('R-PRE', rules).data || {}).maxDrop || 55;
      const ok = rpre >= ppre - drop;
      add('R-PRE', 'Preheat tối thiểu (°C)', rpre, `${ppre} (cho phép ≥ ${ppre - drop})`, ok ? 'pass' : 'fail', ok ? '' : 'Giảm preheat quá giới hạn');
    }
    // PWHT
    if (req.pwht && pqr.pwht) add('R-PWHT', 'Điều kiện PWHT', pwhtName(req.pwht), pwhtName(pqr.pwht), req.pwht === pqr.pwht ? 'pass' : 'fail', req.pwht === pqr.pwht ? '' : 'Khác điều kiện PWHT');

    if (impact) {
      if (!pqr.impact) add('R-IMP-T', 'PQR có thử va đập', 'Có', 'Không', 'fail', 'PQR không thử va đập, không dùng được khi dự án yêu cầu va đập');
      const rip = num(req.interpass), pip = num(pqr.interpass);
      const rise = (ruleOf('R-IP', rules).data || {}).maxRise || 55;
      if (rip !== null && pip !== null) add('R-IP', 'Nhiệt độ giữa lớp max (°C)', rip, `${pip} (cho phép ≤ ${pip + rise})`, rip <= pip + rise ? 'pass' : 'fail', rip <= pip + rise ? '' : 'Vượt nhiệt độ giữa lớp');
      // QW-405.2 (hàn đứng lên) không còn trong ASME IX 2025 (bảng QW-253 chỉ có QW-405.1, .3 không cốt yếu) → không kiểm.
    }

    const summary = rows.some(r => r.status === 'fail') ? 'fail' : rows.some(r => r.status === 'missing') ? 'missing' : 'pass';
    return { summary, rows, needsConfirm: rows.some(r => r.confirm) };
  }
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, '');
  const pwhtName = c => (PWHT_CLASSES.find(x => x.code === c) || { name: c }).name;

  // Xếp hạng toàn kho
  function matchAll(req, pqrs, rules) {
    return pqrs.map(p => ({ pqr: p, res: checkPQR(req, p, rules) }))
      .map(x => ({ ...x, fails: x.res.rows.filter(r => r.status === 'fail').length, miss: x.res.rows.filter(r => r.status === 'missing').length }))
      .sort((a, b) => a.fails - b.fails || a.miss - b.miss);
  }

  // Kiểm tra WPS so với PQR hỗ trợ: dùng cùng logic, WPS đóng vai yêu cầu
  function checkWPS(wps, pqrs, rules) {
    const out = [];
    const supp = (wps.pqrIds || []).map(id => pqrs.find(p => p.id === id)).filter(Boolean);
    if (!supp.length) return { summary: 'missing', rows: [{ rule: 'R-PROC', clause: 'QW-200.2', item: 'PQR hỗ trợ', req: '—', pqr: '—', status: 'missing', confirm: false, note: 'WPS chưa có PQR hỗ trợ' }] };
    // mỗi quá trình của WPS phải được 1 PQR hỗ trợ đạt
    const wm = missingRequirement(wps);
    wm.forEach(m => out.push({ rule: 'R-PROC', clause: 'QW-200.1', item: 'WPS thiếu: ' + m, req: '—', pqr: '', status: 'missing', confirm: false, note: 'Thiếu thông số cốt yếu' }));
    (wps.processes || []).forEach(wp => {
      const sub = { ...wps, processes: [wp] };
      if (num(wp.t) === null && (wps.processes || []).length === 1) wp = { ...wp, t: wps.T };
      sub.processes = [wp];
      let best = null;
      supp.forEach(p => { if (!(p.processes || []).some(x => x.code === wp.code)) return; const r = checkPQR(sub, p, rules, { mode: 'wps' }); if (!best || rank(r) < rank(best.r)) best = { p, r }; });
      if (!best) out.push({ rule: 'R-PROC', clause: 'QW-200.4', item: `[${wp.code}] Quá trình hàn`, req: wp.code, pqr: '—', status: 'fail', confirm: !ruleOf('R-PROC', rules).confirmed, note: 'Không PQR hỗ trợ nào có quá trình này' });
      else best.r.rows.filter(r => !/^Yêu cầu thiếu/.test(r.item)).forEach(r => out.push({ ...r, item: r.item + ` (PQR ${best.p.pqrNo})` }));
    });
    // khử trùng các dòng chung
    const seen = new Set(); const rows = out.filter(r => { const k = r.item + r.status + r.req; if (seen.has(k)) return false; seen.add(k); return true; });
    const summary = rows.some(r => r.status === 'fail') ? 'fail' : rows.some(r => r.status === 'missing') ? 'missing' : 'pass';
    return { summary, rows, needsConfirm: rows.some(r => r.confirm) };
  }
  const rank = r => r.rows.filter(x => x.status === 'fail').length * 100 + r.rows.filter(x => x.status === 'missing').length;

  // ---------------- Tính vật tư ----------------
  const JOINTS = [
    { code: 'V', name: 'Vát chữ V một phía', fields: ['t', 'b', 'c', 'alpha'] },
    { code: 'X', name: 'Vát chữ X hai phía (đối xứng)', fields: ['t', 'b', 'c', 'alpha'] },
    { code: 'HV', name: 'Vát nửa V (một mép)', fields: ['t', 'b', 'c', 'alpha'] },
    { code: 'I', name: 'Giáp mối không vát (chữ I)', fields: ['t', 'b'] },
    { code: 'FW', name: 'Mối hàn góc (cạnh z)', fields: ['z'] }
  ];
  const tan = deg => Math.tan(deg * Math.PI / 180);
  function grooveArea(j) {
    const t = num(j.t) || 0, b = num(j.b) || 0, c = num(j.c) || 0, a = num(j.alpha) || 0, z = num(j.z) || 0;
    switch (j.type) {
      case 'V': return { area: b * t + Math.pow(Math.max(t - c, 0), 2) * tan(a / 2), formula: 'b·t + (t−c)²·tan(α/2)' };
      case 'X': { const h = Math.max(t - c, 0) / 2; return { area: b * t + 2 * h * h * tan(a / 2), formula: 'b·t + 2·((t−c)/2)²·tan(α/2)' }; }
      case 'HV': return { area: b * t + Math.pow(Math.max(t - c, 0), 2) * tan(a) / 2, formula: 'b·t + (t−c)²·tan(β)/2 (β = góc vát một mép)' };
      case 'I': return { area: b * t, formula: 'b·t' };
      case 'FW': return { area: z * z / 2, formula: 'z²/2' };
      default: return { area: 0, formula: '?' };
    }
  }
  function jointLength(j) {
    const L = num(j.length), D = num(j.od), n = num(j.qty) || 1;
    if (D) return { L: Math.PI * D / 1000 * n, how: `π·${D} mm × ${n}` };
    return { L: (L || 0) * n, how: `${L || 0} m × ${n}` };
  }
  // j: {id, type, t,b,c,alpha,z, reinf (mm²), length(m) | od(mm), qty, material, process, consumable}
  function calcJoint(j, f) {
    f = f || FACTORS;
    const g = grooveArea(j), reinf = num(j.reinf) || 0, A = g.area + reinf;
    const { L, how } = jointLength(j);
    const rho = num(j.density) || f.density[j.material] || null;
    const eff = num(j.efficiency) || f.efficiency[j.process] || null;
    const dep = rho ? A * L * rho / 1000 : null; // mm² × m × g/cm³ /1000 = kg
    const cons = dep !== null && eff ? dep / eff : null;
    const flux = j.process === 'SAW' && cons !== null ? cons * (num(j.fluxRatio) || f.sawFluxRatio) : null;
    let gas = null, arc = null;
    if (num(j.depRate) && dep !== null) { arc = dep / num(j.depRate); if (num(j.gasFlow)) gas = num(j.gasFlow) * 60 * arc / 1000; }
    return { grooveArea: g.area, formula: g.formula, reinf, area: A, L, lengthHow: how, rho, eff, deposited: dep, consumed: cons, flux, arcHours: arc, gas,
      missing: [!rho && 'khối lượng riêng', !eff && 'hiệu suất đắp'].filter(Boolean) };
  }
  function calcBOM(joints, opts, f) {
    f = f || FACTORS; opts = opts || {};
    const cont = num(opts.contingency) !== null ? num(opts.contingency) : f.contingency;
    const lines = joints.map(j => ({ j, r: calcJoint(j, f) }));
    const totals = {};
    lines.forEach(({ j, r }) => {
      const key = (j.consumable || '(chưa chọn vật liệu hàn)') + ' | ' + (j.process || '');
      const t = totals[key] || (totals[key] = { consumable: j.consumable || '', process: j.process || '', deposited: 0, consumed: 0, flux: 0, gas: 0, pack: num(j.pack) });
      t.deposited += r.deposited || 0; t.consumed += r.consumed || 0; t.flux += r.flux || 0; t.gas += r.gas || 0;
      if (num(j.pack)) t.pack = num(j.pack);
    });
    Object.values(totals).forEach(t => {
      t.toBuy = t.consumed * (1 + cont);
      t.packs = t.pack ? Math.ceil(t.toBuy / t.pack - 1e-9) : null;
      t.toBuyRounded = t.pack ? t.packs * t.pack : null;
      t.fluxToBuy = t.flux ? t.flux * (1 + cont) : 0;
    });
    return { lines, totals: Object.values(totals), contingency: cont };
  }

  RULES.push(...RULES0, ...CLASS_RULES);
  const api = { STANDARDS, SOCIETIES, fam, parseGrade, gradeCovers, w28Range, qualifiedRange, PROCESSES, PWHT_CLASSES, POSITIONS, QW451_1, RULES, FACTORS, JOINTS,
    thicknessRange, depositMax, missingEssentials, missingRequirement, checkPQR, checkWPS, matchAll,
    grooveArea, calcJoint, calcBOM, pwhtName, round, num };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KSCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
