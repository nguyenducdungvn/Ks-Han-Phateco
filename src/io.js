/* Nhập/xuất CSV (mở bằng Excel). Chạy cả trình duyệt và Node. */
(function (root) {
  'use strict';
  function parseCSV(text) {
    text = String(text || '').replace(/^﻿/, '');
    const first = text.split(/\r?\n/)[0] || '';
    const delim = (first.split(';').length > first.split(',').length) ? ';' : ',';
    const rows = []; let row = [], cell = '', q = false, line = 1, start = 1; rows.lines = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else { if (ch === '\n') line++; cell += ch; } }
      else if (ch === '"') q = true;
      else if (ch === delim) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); rows.lines.push(start); line++; start = line; row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); rows.lines.push(start); }
    return rows;
  }
  const esc = v => { const s = v === null || v === undefined ? '' : String(v); return /[",;\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const toCSV = rows => '﻿' + rows.map(r => r.map(esc).join(',')).join('\r\n');
  const parseNum = s => { s = String(s === null || s === undefined ? '' : s).trim(); if (!s) return ''; const n = Number(s.replace(',', '.')); return isNaN(n) ? NaN : n; };
  const yes = s => /^(1|x|có|co|yes|y|true|đúng)$/i.test(String(s || '').trim());

  const PQR_COLS = ['pqrNo', 'rev', 'std', 'date', 'jointType', 'form', 'bm1_spec', 'bm1_pno', 'bm1_gno', 'bm2_spec', 'bm2_pno', 'bm2_gno', 'T', 'position', 'uphill',
    'preheat', 'interpass', 'pwht', 'impact', 'impactTemp',
    'p1_code', 'p1_t', 'p1_fno', 'p1_ano', 'p1_sfa', 'p1_aws', 'p1_dia', 'p1_gas', 'p1_amps', 'p1_volts', 'p1_speed', 'p1_heatInput',
    'p2_code', 'p2_t', 'p2_fno', 'p2_ano', 'p2_sfa', 'p2_aws', 'p2_dia', 'p2_gas', 'p2_amps', 'p2_volts', 'p2_speed', 'p2_heatInput', 'tests', 'note'];
  const NUMERIC = ['rev', 'T', 'preheat', 'interpass', 'impactTemp', 'p1_t', 'p1_heatInput', 'p2_t', 'p2_heatInput'];
  const PWHT_CODES = ['NONE', 'BELOW', 'ABOVE', 'ABOVE_BELOW', 'BETWEEN'];

  function pqrTemplate() {
    return toCSV([PQR_COLS, ['PQR-VD-01', 0, 'ASME IX', '2026-01-01', 'Giáp mối vát V', 'Tấm', 'SA-516 Gr.70', '1', '2', 'SA-516 Gr.70', '1', '2', 12, '1G', 'không',
      10, 250, 'NONE', 'không', '', 'SMAW', 12, '4', '1', '5.1', 'E7018', '3.2', '', '90-160', '20-26', '80-150', 1.6,
      '', '', '', '', '', '', '', '', '', '', '', '', 'Kéo, uốn: đạt', 'pwht: NONE|BELOW|ABOVE|ABOVE_BELOW|BETWEEN']]);
  }
  // Trả {items, errors:[{line, msg}]}; line = số dòng trong tệp (dòng tiêu đề = 1)
  function importPQRs(text, existingNos) {
    const rows = parseCSV(text).filter((r, i) => i === 0 || r.some(c => String(c).trim() !== ''));
    const errors = [], items = [];
    if (!rows.length) return { items, errors: [{ line: 1, msg: 'Tệp rỗng' }] };
    const head = rows[0].map(h => h.trim());
    const idx = k => head.indexOf(k);
    if (idx('pqrNo') < 0) return { items, errors: [{ line: 1, msg: 'Thiếu cột pqrNo – hãy dùng tệp mẫu' }] };
    const seen = new Set((existingNos || []).map(s => String(s).trim()));
    // giữ số dòng thật trong tệp
    const raw = parseCSV(text);
    raw.forEach((r, li) => {
      if (li === 0 || !r.some(c => String(c).trim() !== '')) return;
      const line = raw.lines[li] || li + 1, g = k => idx(k) >= 0 ? String(r[idx(k)] === undefined ? '' : r[idx(k)]).trim() : '';
      const errs = [];
      const no = g('pqrNo');
      if (!no) errs.push('thiếu số PQR');
      else if (seen.has(no)) errs.push(`trùng số PQR "${no}"`);
      const v = {};
      NUMERIC.forEach(k => { const n = parseNum(g(k)); if (Number.isNaN(n)) errs.push(`cột ${k} không phải số ("${g(k)}")`); v[k] = n; });
      const pw = g('pwht').toUpperCase();
      if (pw && !PWHT_CODES.includes(pw)) errs.push(`cột pwht không hợp lệ ("${g('pwht')}")`);
      if (errs.length) { errors.push({ line, msg: errs.join('; ') }); return; }
      seen.add(no);
      const proc = n => g(`p${n}_code`) ? { code: g(`p${n}_code`).toUpperCase(), t: v[`p${n}_t`], fno: g(`p${n}_fno`), ano: g(`p${n}_ano`), sfa: g(`p${n}_sfa`), aws: g(`p${n}_aws`), dia: g(`p${n}_dia`), gas: g(`p${n}_gas`), amps: g(`p${n}_amps`), volts: g(`p${n}_volts`), speed: g(`p${n}_speed`), heatInput: v[`p${n}_heatInput`] } : null;
      items.push({ pqrNo: no, rev: v.rev === '' ? 0 : v.rev, std: g('std') || 'ASME IX', date: g('date'), jointType: g('jointType'), form: g('form'),
        bm1: { spec: g('bm1_spec'), pno: g('bm1_pno'), gno: g('bm1_gno') }, bm2: { spec: g('bm2_spec'), pno: g('bm2_pno'), gno: g('bm2_gno') },
        T: v.T, position: g('position'), uphill: yes(g('uphill')), preheat: v.preheat, interpass: v.interpass, pwht: pw, impact: yes(g('impact')), impactTemp: v.impactTemp,
        processes: [proc(1), proc(2)].filter(Boolean), tests: g('tests'), note: g('note'), _line: line });
    });
    return { items, errors };
  }

  const JOINT_COLS = ['id', 'desc', 'type', 't', 'b', 'c', 'alpha', 'z', 'reinf', 'length', 'od', 'qty', 'material', 'process', 'consumable', 'pack', 'depRate', 'gasFlow'];
  function importJoints(text) {
    const raw = parseCSV(text); const errors = [], items = [];
    if (!raw.length) return { items, errors };
    const head = raw[0].map(h => h.trim());
    raw.forEach((r, li) => {
      if (li === 0 || !r.some(c => String(c).trim() !== '')) return;
      const o = {}; const errs = [];
      head.forEach((h, i) => { if (!JOINT_COLS.includes(h)) return; const s = String(r[i] || '').trim();
        if (['t', 'b', 'c', 'alpha', 'z', 'reinf', 'length', 'od', 'qty', 'pack', 'depRate', 'gasFlow'].includes(h)) { const n = parseNum(s); if (Number.isNaN(n)) errs.push(`cột ${h} không phải số`); o[h] = n; } else o[h] = s; });
      if (!['V', 'X', 'HV', 'I', 'FW'].includes(String(o.type || '').toUpperCase())) errs.push('kiểu liên kết phải là V, X, HV, I hoặc FW');
      else o.type = o.type.toUpperCase();
      if (errs.length) errors.push({ line: raw.lines[li] || li + 1, msg: errs.join('; ') }); else items.push(o);
    });
    return { items, errors };
  }

  const api = { parseCSV, toCSV, pqrTemplate, importPQRs, importJoints, PQR_COLS, JOINT_COLS, parseNum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KSIO = api;
})(typeof window !== 'undefined' ? window : globalThis);
