/* Ks Hàn PHATECO – lõi kỹ thuật: bảng quy tắc, kiểm tra dải, tính vật tư.
 * Chạy được cả trong trình duyệt (window.KSCore) và Node (module.exports).
 * NGUYÊN TẮC: mọi giới hạn kỹ thuật nằm trong RULES/FACTORS, có nguồn và cờ xác nhận.
 * Giá trị ban đầu do AI soạn từ hiểu biết chung -> confirmed:false = "Cần kỹ sư xác nhận".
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

  const RULES = [
    { id: 'R-THK', std: 'ASME IX', ed: '2023 (cần đối chiếu bản PHATECO dùng)', clause: 'QW-451.1, QW-403.8',
      cat: 'Cốt yếu', title: 'Dải chiều dày kim loại cơ bản T được chứng nhận',
      desc: 'Min/max T theo khoảng chiều dày mẫu PQR (bảng QW-451.1, quy đổi mm). Biên khoảng: T<1,5; 1,5–10; 10–19; 19–38; 38–150; >150 mm.', confirmed: false, data: QW451_1 },
    { id: 'R-DEP', std: 'ASME IX', ed: '2023', clause: 'QW-451.1, QW-404.30',
      cat: 'Cốt yếu', title: 'Chiều dày kim loại đắp t tối đa theo từng quá trình',
      desc: 't max = 2t; nếu t của PQR ≥ 19 mm thì t max = max T của dải (2T / 200 mm / 1,33T).', confirmed: false },
    { id: 'R-IMP-T', std: 'ASME IX', ed: '2023', clause: 'QW-403.6',
      cat: 'Cốt yếu bổ sung (khi có va đập)', title: 'Chiều dày nhỏ nhất khi có yêu cầu va đập',
      desc: 'Min T = T của PQR hoặc 16 mm, lấy giá trị nhỏ hơn; nếu T < 6 mm thì min = T/2.', confirmed: false },
    { id: 'R-PNO', std: 'ASME IX', ed: '2023', clause: 'QW-403.11, QW-424.1',
      cat: 'Cốt yếu', title: 'Nhóm vật liệu cơ bản (P-No.)',
      desc: 'Cặp P-No. của yêu cầu phải trùng cặp P-No. của PQR (không phân biệt thứ tự). Các trường hợp mở rộng khác của QW-424.1 chưa đưa vào → kỹ sư xem xét.', confirmed: false },
    { id: 'R-GNO', std: 'ASME IX', ed: '2023', clause: 'QW-403.5',
      cat: 'Cốt yếu bổ sung (khi có va đập)', title: 'Group No. khi có yêu cầu va đập',
      desc: 'Khi có va đập: Group No. của vật liệu phải trùng PQR.', confirmed: false },
    { id: 'R-FNO', std: 'ASME IX', ed: '2023', clause: 'QW-404.4, QW-432',
      cat: 'Cốt yếu', title: 'Nhóm vật liệu hàn F-No.', desc: 'F-No. phải trùng PQR.', confirmed: false },
    { id: 'R-ANO', std: 'ASME IX', ed: '2023', clause: 'QW-404.5, QW-442',
      cat: 'Cốt yếu', title: 'Thành phần kim loại đắp A-No. (thép)', desc: 'A-No. phải trùng PQR.', confirmed: false },
    { id: 'R-PROC', std: 'ASME IX', ed: '2023', clause: 'QW-401.1, QW-250',
      cat: 'Cốt yếu', title: 'Quá trình hàn', desc: 'Quá trình yêu cầu phải có trong PQR.', confirmed: false },
    { id: 'R-PRE', std: 'ASME IX', ed: '2023', clause: 'QW-406.1',
      cat: 'Cốt yếu', title: 'Giảm nhiệt độ gia nhiệt (Preheat)',
      desc: 'Preheat yêu cầu không được thấp hơn preheat PQR quá 55 °C (100 °F).', confirmed: false, data: { maxDrop: 55 } },
    { id: 'R-PWHT', std: 'ASME IX', ed: '2023', clause: 'QW-407.1',
      cat: 'Cốt yếu', title: 'Điều kiện PWHT', desc: 'Loại PWHT phải trùng PQR.', confirmed: false },
    { id: 'R-GAS', std: 'ASME IX', ed: '2023', clause: 'QW-408.2',
      cat: 'Cốt yếu', title: 'Khí bảo vệ', desc: 'Loại khí (đơn/hỗn hợp, thành phần danh định) phải trùng PQR.', confirmed: false },
    { id: 'R-UPHILL', std: 'ASME IX', ed: '2023', clause: 'QW-405.2',
      cat: 'Cốt yếu bổ sung (khi có va đập)', title: 'Hàn đứng lên (vertical uphill)',
      desc: 'Khi có va đập: đổi sang hàn đứng lên (3G/5G/6G uphill) mà PQR không hàn đứng lên → cần PQR mới.', confirmed: false },
    { id: 'R-HI', std: 'ASME IX', ed: '2023', clause: 'QW-409.1',
      cat: 'Cốt yếu bổ sung (khi có va đập)', title: 'Nhiệt lượng hàn (Heat input)',
      desc: 'Khi có va đập: nhiệt lượng không vượt nhiệt lượng PQR.', confirmed: false },
    { id: 'R-IP', std: 'ASME IX', ed: '2023', clause: 'QW-406.3',
      cat: 'Cốt yếu bổ sung (khi có va đập)', title: 'Nhiệt độ giữa lớp tối đa',
      desc: 'Khi có va đập: không vượt quá nhiệt độ giữa lớp PQR + 55 °C.', confirmed: false, data: { maxRise: 55 } },
    { id: 'R-MULTI', std: 'ASME IX', ed: '2023', clause: 'QW-200.4',
      cat: 'Cốt yếu', title: 'Kết hợp nhiều PQR / nhiều quá trình',
      desc: 'Mỗi quá trình chỉ được đắp trong dải t của PQR chứng nhận quá trình đó.', confirmed: false }
  ];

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
  function missingEssentials(pqr) {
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

  function missingRequirement(req) {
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

  function ruleOf(id, rules) { return (rules || RULES).find(r => r.id === id) || {}; }

  // ---------------- So khớp 1 PQR với 1 yêu cầu ----------------
  // Kết quả mỗi dòng: {rule, clause, item, req, pqr, status: 'pass'|'fail'|'missing', confirm:bool, note}
  function checkPQR(req, pqr, rules) {
    rules = rules || RULES;
    const rows = [];
    const add = (rid, item, rv, pv, status, note) => {
      const r = ruleOf(rid, rules);
      rows.push({ rule: rid, clause: r.clause, item, req: rv, pqr: pv, status, confirm: !r.confirmed, note: note || '' });
    };
    const impact = !!req.impact;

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
      if (rp.ano && pp.ano) add('R-ANO', lbl + 'A-No.', rp.ano, pp.ano, String(rp.ano).trim() === String(pp.ano).trim() ? 'pass' : 'fail', String(rp.ano).trim() === String(pp.ano).trim() ? '' : 'Sai A-No.');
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
      if (req.uphill && !pqr.uphill) add('R-UPHILL', 'Hàn đứng lên', 'Có', 'Không', 'fail', 'PQR không hàn đứng lên');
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
      supp.forEach(p => { if (!(p.processes || []).some(x => x.code === wp.code)) return; const r = checkPQR(sub, p, rules); if (!best || rank(r) < rank(best.r)) best = { p, r }; });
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

  const api = { PROCESSES, PWHT_CLASSES, POSITIONS, QW451_1, RULES, FACTORS, JOINTS,
    thicknessRange, depositMax, missingEssentials, missingRequirement, checkPQR, checkWPS, matchAll,
    grooveArea, calcJoint, calcBOM, pwhtName, round, num };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KSCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
