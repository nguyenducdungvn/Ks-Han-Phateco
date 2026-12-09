/* Hồ sơ chứng nhận quy trình hàn (bộ WPS/PQR) theo DNV-ST-F101 (2021) App.C.
 * KSDossier: danh mục hồ sơ, bảng tính thông số (PCS), nhật ký lượt hàn, kiểm kết quả thử.
 * Thuần logic, không đụng DOM. Mọi ngưỡng ghi điều khoản + trang PDF của bản 8/2021 (sửa 12/2021).
 */
(function (root) {
  'use strict';
  const SRC = 'DNV-ST-F101 (2021)';
  const num = v => { if (v === null || v === undefined || v === '') return NaN; const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : NaN; };
  const ok = v => isFinite(v);
  const r = (v, d = 2) => ok(v) ? Math.round(v * 10 ** d) / 10 ** d : '';

  // ---------- Danh mục hồ sơ (mục 0–12) ----------
  // {k, title, no(base), by, need: 'bắt buộc'|'nên có'}
  const ITEMS = [
    { k: 'CV', title: 'Bìa, danh mục hồ sơ và bảng chữ ký duyệt', no: b => b + '-CV', by: 'PHATECO' },
    { k: 'WPS', title: 'Quy trình hàn (WPS)', no: b => b, by: 'PHATECO' },
    { k: 'PCS', title: 'Bảng tính thông số (Parameter Calculation Sheet)', no: b => b.replace(/-WPS-/, '-PCS-'), by: 'PHATECO' },
    { k: 'pWPS', title: 'pWPS đã được chấp thuận trước khi hàn thử', no: b => b.replace(/-WPS-/, '-pWPS-'), by: 'PHATECO', ref: '[C.4] (tr. 346–349)' },
    { k: 'PQR', title: 'Biên bản chứng nhận quy trình (PQR/WPQR)', no: b => b.replace(/-WPS-/, '-PQR-'), by: 'PHATECO' },
    { k: 'WL', title: 'Nhật ký thông số từng lượt hàn (có chữ ký TPI)', no: b => b.replace(/-WPS-/, '-PQR-') + '-WL', by: 'PHATECO + TPI' },
    { k: 'VT', title: 'Báo cáo kiểm tra ngoại dạng (VT)', no: b => 'VT-' + b.replace(/-WPS-/, '-PQR-'), by: 'Đơn vị kiểm tra' },
    { k: 'NDT', title: 'Báo cáo NDT: RT / UT / MT (mỗi phép một số)', no: b => ['RT', 'UT', 'MT'].map(x => x + '-' + b.replace(/-WPS-/, '-PQR-')).join(', '), by: 'Đơn vị NDT' },
    { k: 'LAB', title: 'Báo cáo thử cơ lý và hoá (kèm ảnh macro, sơ đồ độ cứng)', no: () => '(số của phòng thí nghiệm)', by: 'Phòng thí nghiệm' },
    { k: 'MTC', title: 'Chứng chỉ vật liệu cơ bản 3.1/3.2 (đúng heat/lot)', no: () => '(theo nhà sản xuất)', by: 'Nhà cung cấp' },
    { k: 'CON', title: 'Chứng chỉ vật liệu hàn và khí (đúng lô đã dùng)', no: () => '(theo nhà sản xuất)', by: 'Nhà cung cấp' },
    { k: 'CAL', title: 'Chứng chỉ hiệu chuẩn thiết bị (máy hàn, kẹp ampe, nhiệt kế)', no: () => '(theo đơn vị hiệu chuẩn)', by: 'PHATECO' },
    { k: 'ACC', title: 'Năng lực phòng thí nghiệm / chứng chỉ nhân viên NDT', no: () => '', by: 'Đơn vị thử' }
  ];
  function contents(d) {
    const base = (d.no || 'PTC-WPS-XXX-000').trim();
    return ITEMS.map((it, i) => { const st = (d.docs || {})[it.k] || {}; return { i, k: it.k, title: it.title, no: st.no || it.no(base), by: it.by, have: !!st.have, note: st.note || '', ref: it.ref || '' }; });
  }

  // ---------- Vật liệu ----------
  // Table 7-5 (tr. 155): SMYS → [SMYS, Rt0.5 max, SMTS, KVT TB, KVT đơn lẻ]
  const T75 = { 245: [245, 450, 415, 27, 22], 290: [290, 495, 415, 30, 24], 320: [320, 520, 435, 32, 27], 360: [360, 525, 460, 36, 30], 390: [390, 540, 490, 39, 33], 415: [415, 565, 520, 42, 35], 450: [450, 570, 535, 45, 38] };
  function grade(m) {
    m = m || {}; const smys = num(m.smys), row = T75[smys];
    return { smys, ymax: ok(num(m.ymax)) ? num(m.ymax) : row ? row[1] : NaN, smts: ok(num(m.smts)) ? num(m.smts) : row ? row[2] : NaN, kvAvg: row ? row[3] : NaN, kvMin: row ? row[4] : NaN, fromTable: !!row };
  }
  function ce(c) { // IIW
    c = c || {}; const g = k => ok(num(c[k])) ? num(c[k]) : 0;
    if (!ok(num(c.C)) || !ok(num(c.Mn))) return NaN;
    return g('C') + g('Mn') / 6 + (g('Cr') + g('Mo') + g('V')) / 5 + (g('Ni') + g('Cu')) / 15;
  }
  function pcm(c) {
    c = c || {}; const g = k => ok(num(c[k])) ? num(c[k]) : 0;
    if (!ok(num(c.C)) || !ok(num(c.Mn))) return NaN;
    return g('C') + g('Si') / 30 + (g('Mn') + g('Cu') + g('Cr')) / 20 + g('Ni') / 60 + g('Mo') / 15 + g('V') / 10 + 5 * g('B');
  }

  // ---------- Nhật ký lượt hàn ----------
  // run: {pass, process, dia, cls, pol, amin, amax, vmin, vmax, len (mm), time (giây), ipt, welder}
  function heatInput(V, A, speedMmMin, k) { V = num(V); A = num(A); const s = num(speedMmMin); const kk = ok(num(k)) ? num(k) : 1; return ok(V) && ok(A) && ok(s) && s > 0 ? kk * V * A * 60 / (s * 1000) : NaN; }
  function runCalc(run, k) {
    const len = num(run.len), t = num(run.time);
    const speed = ok(len) && ok(t) && t > 0 ? len / (t / 60) : num(run.speed);
    const a = [num(run.amin), num(run.amax)], v = [num(run.vmin), num(run.vmax)];
    const amin = ok(a[0]) ? a[0] : a[1], amax = ok(a[1]) ? a[1] : a[0], vmin = ok(v[0]) ? v[0] : v[1], vmax = ok(v[1]) ? v[1] : v[0];
    return { speed, hiMin: heatInput(vmin, amin, speed, k), hiMax: heatInput(vmax, amax, speed, k) };
  }
  function passGroup(p) { p = String(p || '').toLowerCase(); return /root|ch[aâ]n|^r$|^1$/.test(p) ? 'Root' : /hot|n[oó]ng|^h$|^2$/.test(p) ? 'Hot' : /cap|m[aặ]t|ph[uủ]/.test(p) ? 'Cap' : 'Fill'; }
  function logStats(d) {
    const k = d.k; const groups = {};
    (d.runs || []).forEach(run => {
      const c = runCalc(run, k), g = passGroup(run.pass) + ' · ' + (run.process || '?');
      const o = groups[g] || (groups[g] = { group: g, process: run.process || '', n: 0, amin: Infinity, amax: -Infinity, vmin: Infinity, vmax: -Infinity, smin: Infinity, smax: -Infinity, himin: Infinity, himax: -Infinity, dia: new Set(), welders: new Set() });
      o.n++;
      [['amin', 'amax', run.amin, run.amax], ['vmin', 'vmax', run.vmin, run.vmax]].forEach(([lo, hi, x, y]) => { [num(x), num(y)].filter(ok).forEach(z => { o[lo] = Math.min(o[lo], z); o[hi] = Math.max(o[hi], z); }); });
      if (ok(c.speed)) { o.smin = Math.min(o.smin, c.speed); o.smax = Math.max(o.smax, c.speed); }
      if (ok(c.hiMin)) o.himin = Math.min(o.himin, c.hiMin); if (ok(c.hiMax)) o.himax = Math.max(o.himax, c.hiMax);
      if (run.dia) o.dia.add(String(run.dia)); if (run.welder) o.welders.add(String(run.welder));
    });
    const fix = x => isFinite(x) ? x : NaN;
    const list = Object.values(groups).map(o => Object.assign({}, o, { amin: fix(o.amin), amax: fix(o.amax), vmin: fix(o.vmin), vmax: fix(o.vmax), smin: fix(o.smin), smax: fix(o.smax), himin: fix(o.himin), himax: fix(o.himax), dia: [...o.dia].join(', '), welders: [...o.welders].join(', ') }));
    const order = { Root: 0, Hot: 1, Fill: 2, Cap: 3 }; list.sort((a, b) => (order[a.group.split(' ')[0]] - order[b.group.split(' ')[0]]) || a.group.localeCompare(b.group));
    const ipts = (d.runs || []).map(x => num(x.ipt)).filter(ok);
    return { groups: list, iptMax: ipts.length ? Math.max(...ipts) : NaN, iptMin: ipts.length ? Math.min(...ipts) : NaN };
  }
  // Kiểm tra lỗi nhập nhật ký: mã thợ phải có trong danh sách, không dùng số CCCD
  function logIssues(d) {
    const out = []; const stamps = new Set((d.welders || []).map(w => String(w.stamp || '').trim()).filter(Boolean));
    (d.runs || []).forEach((run, i) => {
      const w = String(run.welder || '').trim();
      if (/^\d{9,12}$/.test(w)) out.push({ sev: 'error', text: `Lượt ${i + 1}: mã thợ "${w}" giống số CMND/CCCD. Dùng mã thợ (stamp) để bảo vệ thông tin cá nhân.` });
      else if (w && stamps.size && !stamps.has(w)) out.push({ sev: 'warn', text: `Lượt ${i + 1}: mã thợ "${w}" chưa có trong danh sách thợ của hồ sơ.` });
      if (!ok(num(run.amin)) && !ok(num(run.amax))) out.push({ sev: 'warn', text: `Lượt ${i + 1}: thiếu dòng điện.` });
      if (!ok(runCalc(run, d.k).speed)) out.push({ sev: 'warn', text: `Lượt ${i + 1}: thiếu chiều dài/thời gian để tính tốc độ hàn.` });
    });
    (d.welders || []).forEach(w => { if (/^\d{9,12}$/.test(String(w.id || w.stamp || '').trim())) out.push({ sev: 'error', text: `Thợ ${w.name || ''}: đang ghi số giống CMND/CCCD. Chỉ ghi mã thợ.` }); });
    return out;
  }

  // ---------- Bảng tính thông số → phạm vi WPS (Table C-3, tr. 350–352) ----------
  function pcs(d) {
    const a = grade(d.matA), b = grade(d.matB);
    const smys = Math.max(...[a.smys, b.smys].filter(ok), NaN);
    const t = num(d.t), od = num(d.od), id = ok(od) && ok(t) ? od - 2 * t : num(d.id);
    const sour = !!d.sour, cra = !!d.cra;
    const assumed = [];
    const rows = [];
    const ref = 'Table C-3 (tr. 350–352)';
    // Chiều dày
    if (ok(t)) {
      const f101 = t <= 25 ? [0.75 * t, 1.5 * t] : [0.75 * t, 1.25 * t];
      const sp = [num(d.spec && d.spec.thkLo), num(d.spec && d.spec.thkHi)];
      const use = [ok(sp[0]) ? Math.max(f101[0], sp[0] * t) : f101[0], ok(sp[1]) ? Math.min(f101[1], sp[1] * t) : f101[1]];
      if (sour) assumed.push('Phạm vi chiều dày khi có H2S: bản md chỉ ghi rõ cho môi trường không H2S; đang dùng cùng công thức, cần kỹ sư xác nhận.');
      rows.push({ k: 'thk', name: 'Chiều dày thành (mm)', pqr: r(t, 1), f101: `${r(f101[0], 1)} – ${r(f101[1], 1)}`, wps: `${r(use[0], 1)} – ${r(use[1], 1)}`, basis: (ok(sp[0]) || ok(sp[1]) ? 'Spec dự án chặt hơn: ' + [ok(sp[0]) ? sp[0] + 't' : '', ok(sp[1]) ? sp[1] + 't' : ''].filter(Boolean).join(' – ') + '; ' : '') + (t <= 25 ? 't ≤ 25: 0,75t – 1,5t' : 't > 25: 0,75t – 1,25t'), ref });
    }
    if (ok(id)) {
      const lo = 0.5 * id, hi = ok(t) && t > 25 ? Infinity : 2 * id;
      rows.push({ k: 'dia', name: 'Đường kính trong ID (mm)', pqr: r(id, 1), f101: `${r(lo, 1)} – ${hi === Infinity ? 'không giới hạn' : r(hi, 1)}`, wps: `${r(lo, 1)} – ${hi === Infinity ? 'không giới hạn' : r(hi, 1)}`, basis: ok(t) && t > 25 ? 't > 25: 0,5 ID – ∞' : '0,5 ID – 2 ID', ref });
    }
    // Nhiệt lượng
    const hiF101 = (ok(smys) && smys > 450) || sour || cra ? 10 : 15;
    const hiSpec = num(d.spec && d.spec.hiTol); const hiUse = ok(hiSpec) ? Math.min(hiSpec, hiF101) : hiF101;
    const st = logStats(d);
    st.groups.forEach(g => {
      if (!ok(g.himin) && !ok(g.himax)) return;
      rows.push({ k: 'hi', name: `Nhiệt lượng ${g.group} (kJ/mm)`, pqr: `${r(g.himin)} – ${r(g.himax)}`, f101: `${r(g.himin * (1 - hiF101 / 100))} – ${r(g.himax * (1 + hiF101 / 100))} (±${hiF101}%)`, wps: `${r(g.himin * (1 - hiUse / 100))} – ${r(g.himax * (1 + hiUse / 100))} (±${hiUse}%)`, basis: (hiUse < hiF101 ? `Spec dự án ±${hiUse}% chặt hơn F101; ` : '') + (hiF101 === 10 ? '±10% vì SMYS > 450, H2S hoặc CRA' : '±15% vì SMYS ≤ 450, không H2S'), ref });
      if (ok(g.smin)) rows.push({ k: 'spd', name: `Tốc độ hàn ${g.group} (mm/phút)`, pqr: `${r(g.smin, 0)} – ${r(g.smax, 0)}`, f101: 'theo nhiệt lượng', wps: `${r(g.smin, 0)} – ${r(g.smax, 0)}`, basis: 'Ghi theo dải đo được; nhiệt lượng là biến kiểm soát', ref: '' });
    });
    if (!ok(num(d.k))) assumed.push('Nhiệt lượng tính với hệ số hiệu suất k = 1 (năng lượng hồ quang). Cần kỹ sư xác nhận cách tính theo spec dự án.');
    // Nhiệt độ
    if (ok(num(d.preheat))) rows.push({ k: 'pre', name: 'Nhiệt độ nung sơ bộ tối thiểu (°C)', pqr: d.preheat, f101: '≥ ' + d.preheat, wps: '≥ ' + d.preheat, basis: 'Giảm nhiệt độ nung là biến số cốt yếu', ref });
    const iptMax = ok(num(d.iptMax)) ? num(d.iptMax) : st.iptMax;
    if (ok(iptMax)) rows.push({ k: 'ipt', name: 'Nhiệt độ giữa lớp tối đa (°C)', pqr: iptMax, f101: '≤ ' + iptMax, wps: '≤ ' + iptMax, basis: 'Tăng nhiệt độ giữa lớp là biến số cốt yếu', ref });
    // Hoá học
    ['matA', 'matB'].forEach((key, i) => {
      const m = d[key] || {}; const c = ce(m.chem), p = pcm(m.chem), C = num((m.chem || {}).C);
      const lab = i ? 'vật liệu B' : 'vật liệu A';
      const ceInc = ok(num(d.spec && d.spec.ceInc)) ? Math.min(num(d.spec.ceInc), 0.03) : 0.03;
      if (ok(C)) rows.push({ k: 'c' + i, name: `C ${lab} (%)`, pqr: r(C, 3), f101: '≤ ' + r(C + 0.02, 3), wps: '≤ ' + r(C + 0.02, 3), basis: 'Tăng C > 0,02', ref });
      if (ok(c)) rows.push({ k: 'ce' + i, name: `CE(IIW) ${lab}`, pqr: r(c, 3), f101: '≤ ' + r(c + 0.03, 3), wps: '≤ ' + r(c + ceInc, 3), basis: (ceInc < 0.03 ? `Spec dự án +${ceInc}; ` : '') + 'Tăng CE > 0,030', ref });
      if (ok(p)) rows.push({ k: 'pcm' + i, name: `Pcm ${lab}`, pqr: r(p, 3), f101: '≤ ' + r(p + 0.02, 3), wps: '≤ ' + r(p + 0.02, 3), basis: 'Tăng Pcm > 0,020', ref });
      const pin = num(m.pcmCert); if (ok(pin) && ok(p) && Math.abs(pin - p) > 0.01) assumed.push(`Pcm ${lab} ghi trên hồ sơ (${pin}) khác Pcm tính từ thành phần hoá (${r(p, 3)}). Kiểm tra lại chứng chỉ vật liệu.`);
    });
    const vn = x => String(x).replace(/(\d)\.(\d)/g, '$1,$2');
    rows.forEach(x => { x.pqr = vn(x.pqr); x.f101 = vn(x.f101); x.wps = vn(x.wps); });
    return { rows, hiF101, hiUse, smys, assumed: assumed.map(vn), stats: st };
  }

  // ---------- Kiểm kết quả thử (C.6.3, tr. 364–365; Table C-4, tr. 356) ----------
  function checkTests(d) {
    const T = d.tests || {}; const out = [];
    const push = (id, sev, text, ref) => out.push({ id, sev, text, ref: ref ? SRC + ', ' + ref : '' });
    const a = grade(d.matA), b = grade(d.matB);
    const lower = [a, b].filter(x => ok(x.smys)).sort((x, y) => x.smys - y.smys)[0] || a;
    const t = num(d.t), od = num(d.od);
    // Số lượng mẫu
    const cnt = k => (T[k] || []).filter(x => x && Object.values(x).some(v => v !== '' && v !== undefined)).length;
    if (ok(t)) {
      const need = t <= 25 ? { tt: 2, taw: 2, aw: 2, cvn: 4, macro: 2, hv: 2 } : { tt: 2, taw: 2, aw: 2, cvn: 6, macro: 2, hv: 2 };
      const bendNeed = t > 25 ? 4 : (ok(od) && od > 300 ? 8 : 4);
      const names = { tt: 'kéo ngang mối hàn', taw: 'kéo ngang đắp', aw: 'kéo đắp', cvn: 'bộ Charpy', macro: 'macro', hv: 'mẫu độ cứng' };
      Object.keys(need).forEach(k => { if (k === 'cvn' && t < 6) return; const n = k === 'cvn' ? new Set((T.cvn || []).map(x => x.pos).filter(Boolean)).size : cnt(k); if (n < need[k]) push('F-CNT-' + k, 'warn', `Số ${names[k]}: có ${n}, Table C-4 yêu cầu tối thiểu ${need[k]}${k === 'cvn' ? ' (vị trí WM, FL, FL+2, FL+5' + (t > 25 ? ', thêm vị trí theo ghi chú 5' : '') + ')' : ''}.`, 'Table C-4 (tr. 356–357)'); });
      if (cnt('bend') < bendNeed) push('F-CNT-bend', 'warn', `Số mẫu uốn: có ${cnt('bend')}, cần ${bendNeed} (với GTAW, GMAW, FCAW, SMAW dùng uốn cạnh thay uốn chân/mặt).`, 'Table C-4 ghi chú 2 (tr. 357)');
    }
    // Kéo ngang
    (T.tt || []).forEach(x => {
      const rm = num(x.rm); if (!ok(rm)) return;
      if (ok(lower.smts) && rm < lower.smts) push('F-TT', 'error', `Kéo ngang ${x.id || ''}: Rm ${rm} MPa < SMTS ${lower.smts} MPa.`, '[C.6.3.2] (tr. 364)');
      else if (ok(lower.smts)) push('F-TT', 'pass', `Kéo ngang ${x.id || ''}: Rm ${rm} ≥ ${lower.smts} MPa.`, '[C.6.3.2] (tr. 364)');
      if (/wm|weld metal|kim lo[aạ]i h[aà]n|m[oố]i h[aà]n/i.test(x.loc || '')) push('F-TT-LOC', d.strainHigh ? 'error' : 'warn', `Kéo ngang ${x.id || ''}: đứt ở kim loại hàn. ${d.strainHigh ? 'Không chấp nhận khi biến dạng ≥ 0,4%.' : 'Khuyến nghị không đứt ở kim loại hàn.'}`, '[C.6.3.2] (tr. 364)');
      if (!x.loc) push('F-TT-LOC', 'warn', `Kéo ngang ${x.id || ''}: chưa ghi vị trí đứt.`, '[C.6.3.2] (tr. 364)');
    });
    // Kéo đắp
    (T.aw || []).forEach(x => {
      const rp = num(x.rp), el = num(x.a);
      if (ok(rp) && ok(lower.smys) && !d.eca) { const need = lower.smys + 80; push('F-AW', rp < need ? 'warn' : 'pass', `Kéo đắp ${x.id || ''}: Rt0,5 ${rp} MPa ${rp < need ? '<' : '≥'} SMYS + 80 = ${need} MPa${rp < need ? ' (điều khoản dùng "should": cần kỹ sư xác nhận theo spec dự án)' : ''}.`, '[C.6.3.3] (tr. 364)'); }
      if (ok(el)) push('F-AW-A', el < 18 ? 'error' : 'pass', `Kéo đắp ${x.id || ''}: độ giãn dài ${el}% ${el < 18 ? '< 18%' : '≥ 18%'}.`, '[C.6.3.3] (tr. 364)');
    });
    (T.taw || []).forEach(x => {
      const rp = num(x.rp), el = num(x.a);
      if (ok(rp) && d.eca && ok(lower.ymax)) { const need = lower.ymax - 20; push('F-TAW', rp < need ? 'error' : 'pass', `Kéo ngang đắp ${x.id || ''}: Rt0,5 ${rp} MPa ${rp < need ? '<' : '≥'} giới hạn chảy tối đa − 20 = ${need} MPa.`, '[C.6.3.4] (tr. 364)'); }
      if (ok(el)) push('F-TAW-A', el < 18 ? 'error' : el > 45 ? 'warn' : 'pass', `Kéo ngang đắp ${x.id || ''}: độ giãn dài ${el}%${el < 18 ? ' < 18%' : el > 45 ? ', cao bất thường, kiểm tra chiều dài cữ đo và kích thước mẫu' : ''}.`, '[C.6.3.4] (tr. 364)');
    });
    // Uốn
    (T.bend || []).forEach(x => { const dfx = num(x.defect); if (ok(dfx) && dfx > 3) push('F-BEND', 'error', `Uốn ${x.id || ''}: khuyết tật hở ${dfx} mm > 3 mm.`, '[C.6.3.6] (tr. 365)'); else if (/fail|kh[oô]ng [dđ][aạ]t|rej/i.test(x.result || '')) push('F-BEND', 'error', `Uốn ${x.id || ''}: không đạt.`, '[C.6.3.6] (tr. 365)'); });
    if ((T.bend || []).length && !d.mandrel) push('F-BEND-M', 'warn', 'Chưa ghi đường kính chày uốn.', '[B.2.5.4] (tr. 322)');
    // Charpy
    const kvT = [a, b].filter(x => ok(x.kvAvg)).sort((x, y) => x.kvAvg - y.kvAvg)[0] || {}; // nối hai mác: kim loại hàn theo yêu cầu thấp hơn [C.6.3.8]
    const kvA = ok(num(d.kvAvg)) ? num(d.kvAvg) : kvT.kvAvg, kvM = ok(num(d.kvMin)) ? num(d.kvMin) : kvT.kvMin;
    if ((T.cvn || []).length && !ok(kvA)) push('F-CVN-REQ', 'warn', 'Chưa xác định được yêu cầu KVT (SMYS không có trong Table 7-5). Nhập yêu cầu Charpy trong hồ sơ.', 'Table 7-5 (tr. 155)');
    (T.cvn || []).forEach(x => {
      const v = [x.v1, x.v2, x.v3].map(num).filter(ok); if (!v.length || !ok(kvA)) return;
      const avg = v.reduce((p, q) => p + q, 0) / v.length, mn = Math.min(...v), below = v.filter(z => z < kvA).length;
      const bad = avg < kvA || mn < kvM || below > 1;
      push('F-CVN', bad ? 'error' : 'pass', `Charpy ${x.pos || ''} ${x.side || ''} ${x.temp !== undefined && x.temp !== '' ? x.temp + ' °C' : ''}: TB ${r(avg, 1)} J, nhỏ nhất ${r(mn, 1)} J; yêu cầu TB ≥ ${kvA} J, đơn lẻ ≥ ${kvM} J, tối đa 1 mẫu dưới TB.`, '[C.6.3.7] (tr. 365), Table 7-5 (tr. 155), [7.2.4.11] (tr. 153)');
    });
    const tmin = num(d.tmin);
    if ((T.cvn || []).length && ok(tmin) && ok(t)) {
      const t0 = t <= 20 ? tmin : t <= 40 ? tmin - 10 : NaN;
      const temps = (T.cvn || []).map(x => num(x.temp)).filter(ok);
      if (ok(t0) && temps.some(z => z > t0)) push('F-CVN-T', 'error', `Nhiệt độ thử Charpy cao hơn T0 = ${t0} °C (Tmin ${tmin} °C, t = ${t} mm).`, 'Table 7-6 (tr. 156)');
      else if (ok(t0) && temps.length) push('F-CVN-T', 'pass', `Nhiệt độ thử Charpy ≤ T0 = ${t0} °C.`, 'Table 7-6 (tr. 156)');
    } else if ((T.cvn || []).length && !ok(tmin)) push('F-CVN-T', 'warn', 'Chưa có nhiệt độ thiết kế tối thiểu (Tmin) để kiểm nhiệt độ thử Charpy.', 'Table 7-6 (tr. 156)');
    // Độ cứng
    const hvs = (T.hv || []).map(x => num(x.max)).filter(ok);
    if (hvs.length) {
      const mx = Math.max(...hvs), lim = d.sour ? 250 : 325;
      push('F-HV', mx > lim ? 'error' : mx >= lim - 5 ? 'warn' : 'pass', `Độ cứng lớn nhất ${mx} HV10 ${mx > lim ? '>' : '≤'} ${lim} HV10 (${d.sour ? 'có H2S' : 'không H2S'})${mx <= lim && mx >= lim - 5 ? ', sát giới hạn' : ''}.`, '[C.6.3.12] (tr. 365)');
      if (!d.sour && mx > 250) push('F-HV-S', 'info', 'Nếu dự án là môi trường H2S thì giới hạn là 250 HV10 (mặt ngoài có thể thoả thuận 275 HV10 khi t > 9 mm).', '[C.6.3.12] (tr. 365)');
    }
    (T.hv || []).forEach(x => { if (x && x.max !== '' && !x.full) push('F-HV-MAP', 'warn', `Độ cứng ${x.id || ''}: mới có giá trị lớn nhất, cần đính kèm sơ đồ và toàn bộ điểm đo.`, '[C.6.3.12] (tr. 365)'); });
    // Macro
    (T.macro || []).forEach(x => { if (/x[iỉ]|slag|r[oỗ]|pore|n[uứ]t|crack|lof|kh[oô]ng ng[aấ]u/i.test(x.note || '') && !/5817/.test(x.note || '')) push('F-MAC', 'warn', `Macro ${x.id || ''}: có ghi nhận "${x.note}". Cần ghi căn cứ chấp nhận theo mức C ISO 5817.`, '[C.6.3.10] (tr. 365)'); });
    if ((T.macro || []).length && d.longSeam && !(T.macro || []).some(x => x.seam)) push('F-MAC-L', 'warn', 'Ống hàn dọc: cần một mẫu macro cắt qua mối hàn dọc.', '[C.6.3.11] (tr. 365)');
    // Phương pháp thử
    if (d.labMethod !== undefined && /^\s*dnv rules?\s*$/i.test(d.labMethod || '')) push('F-METHOD', 'warn', 'Phương pháp thử chỉ ghi "DNV Rules". Ghi tiêu chuẩn thử cụ thể (ISO 6892-1, ISO 7438/5173, ISO 148-1, ISO 6507-1, ISO 17639).', 'App.B (tr. 318–330)');
    const sum = { error: out.filter(x => x.sev === 'error').length, warn: out.filter(x => x.sev === 'warn').length, pass: out.filter(x => x.sev === 'pass').length };
    return { items: out, sum, kvA, kvM, smts: lower.smts, smys: lower.smys };
  }

  // ---------- Dữ liệu mẫu (bịa, chỉ minh hoạ) ----------
  function sample() { // số liệu bịa hoàn toàn, chỉ để minh hoạ cách dùng
    return {
      no: 'PTC-WPS-DNV-901', rev: 0, assumed: true, project: 'Dự án đường ống mẫu (giả định)', owner: 'Chủ đầu tư (giả định)', contractor: 'Nhà thầu (giả định)',
      spec: { name: 'Spec dự án (giả định)', hiTol: 10, thkLo: 0.75, thkHi: 1.25, ceInc: 0.02 }, code: 'DNV-ST-F101 (2021)', purpose: 'Ống nối phụ kiện, hàn vòng (giả định)',
      sour: false, cra: false, eca: false, strainHigh: false, longSeam: true, tmin: 0, k: '', preheat: 50, iptMax: '', mandrel: '', labMethod: '',
      t: 16, od: 610, position: '5G (lên)',
      matA: { spec: 'Ống thép L450 (giả định)', smys: 450, chem: { C: 0.07, Si: 0.2, Mn: 1.5, Cr: 0.02, Mo: 0.01, Ni: 0.02, Cu: 0.02, V: 0.002, B: 0.0002 } },
      matB: { spec: 'Phụ kiện rèn Y65 (giả định)', smys: 448, smts: 530, chem: { C: 0.11, Si: 0.28, Mn: 1.35, Cr: 0.04, Mo: 0.02, Ni: 0.04, Cu: 0.03, V: 0.03, B: 0.0003 }, pcmCert: 0.25 },
      welders: [{ stamp: 'W-01', name: 'Thợ A' }, { stamp: 'W-02', name: 'Thợ B' }],
      runs: [
        { pass: 'Root', process: '141', dia: '2.4', cls: 'ER70S-6', pol: 'DCEN', amin: 85, amax: 105, vmin: 10, vmax: 12, len: 480, time: 540, ipt: 55, welder: 'W-01' },
        { pass: 'Hot', process: '141', dia: '2.4', cls: 'ER70S-6', pol: 'DCEN', amin: 115, amax: 135, vmin: 11, vmax: 13, len: 480, time: 270, ipt: 100, welder: 'W-02' },
        { pass: 'Fill 1', process: '136', dia: '1.2', cls: 'E81T1-Ni1M', pol: 'DCEP', amin: 165, amax: 185, vmin: 22, vmax: 24, len: 480, time: 160, ipt: 130, welder: 'W-01' },
        { pass: 'Cap', process: '136', dia: '1.2', cls: 'E81T1-Ni1M', pol: 'DCEP', amin: 150, amax: 170, vmin: 21, vmax: 23, len: 480, time: 180, ipt: 145, welder: 'W-02' }
      ],
      tests: {
        tt: [{ id: 'TT1', rm: 590, loc: 'HAZ' }, { id: 'TT2', rm: 584, loc: '' }],
        aw: [{ id: 'AW1', rp: 512, rm: 596, a: 23 }, { id: 'AW2', rp: 545, rm: 615, a: 25 }],
        taw: [{ id: 'TAW1', rp: 552, rm: 630, a: 50 }, { id: 'TAW2', rp: 548, rm: 626, a: 27 }],
        bend: Array.from({ length: 8 }, (_, i) => ({ id: 'B' + (i + 1), type: 'Uốn cạnh', result: 'Đạt', defect: '' })),
        cvn: [{ pos: 'WM', side: 'Chân', temp: 0, v1: 110, v2: 120, v3: 125 }, { pos: 'FL', side: 'A', temp: 0, v1: 160, v2: 150, v3: 170 }, { pos: 'FL+2', side: 'A', temp: 0, v1: 250, v2: 260, v3: 240 }, { pos: 'FL+5', side: 'A', temp: 0, v1: 300, v2: 310, v3: 290 }],
        hv: [{ id: 'H1', max: 247, full: false }, { id: 'H2', max: 236, full: false }],
        macro: [{ id: 'M1', note: 'Đạt' }, { id: 'M2', note: 'Đạt' }, { id: 'M3', note: 'Xỉ 1,2 mm', seam: true }]
      },
      docs: {}
    };
  }

  // ---------- Xuất Word ----------
  function docBlocks(d, company) {
    const c = contents(d), p = pcs(d), tst = checkTests(d), st = p.stats;
    const B = [];
    B.push({ p: company || 'PHATECO', bold: true, size: 20 });
    B.push({ h: 'HỒ SƠ CHỨNG NHẬN QUY TRÌNH HÀN – ' + (d.no || '') + ' Rev.' + (d.rev || 0) });
    if (d.assumed) B.push({ p: 'LƯU Ý: hồ sơ có thông tin GIẢ ĐỊNH, chưa dùng để trình duyệt.', bold: true, color: 'C00000' });
    B.push({ table: [['Dự án', d.project || ''], ['Chủ đầu tư', d.owner || ''], ['Nhà thầu', d.contractor || ''], ['Tiêu chuẩn', d.code || ''], ['Spec dự án', (d.spec && d.spec.name) || ''], ['Mục đích', d.purpose || ''], ['Vật liệu A', (d.matA && d.matA.spec) || ''], ['Vật liệu B', (d.matB && d.matB.spec) || ''], ['Kích thước', `OD ${d.od || ''} mm × t ${d.t || ''} mm, ${d.position || ''}`]], widths: [1, 3] });
    B.push({ h: '1. Danh mục hồ sơ' });
    B.push({ table: [['Mục', 'Tài liệu', 'Số tài liệu', 'Bên lập', 'Có'], ...c.map(x => [String(x.i), x.title, x.no, x.by, x.have ? '✓' : '—'])], widths: [0.5, 4, 3, 1.5, 0.6], header: true });
    B.push({ h: '2. Bảng tính thông số (PCS)' });
    B.push({ table: [['Thông số', 'PQR', 'F101 cho phép', 'WPS áp dụng', 'Căn cứ'], ...p.rows.map(x => [x.name, String(x.pqr), x.f101, x.wps, x.basis + (x.ref ? ' – ' + SRC + ' ' + x.ref : '')])], widths: [2.2, 1.3, 1.8, 1.8, 3], header: true });
    B.push({ h: '3. Tổng hợp nhật ký lượt hàn' });
    B.push({ table: [['Nhóm lượt', 'Số lượt', 'Ø (mm)', 'A', 'V', 'Tốc độ (mm/ph)', 'Nhiệt lượng (kJ/mm)', 'Thợ'], ...st.groups.map(g => [g.group, String(g.n), g.dia, `${r(g.amin, 0)}–${r(g.amax, 0)}`, `${r(g.vmin, 1)}–${r(g.vmax, 1)}`, `${r(g.smin, 0)}–${r(g.smax, 0)}`, `${r(g.himin)}–${r(g.himax)}`, g.welders])], header: true });
    B.push({ h: '4. Đánh giá kết quả thử theo ' + SRC });
    const sv = { error: 'Không đạt', warn: 'Cần xem', pass: 'Đạt', info: 'Lưu ý' };
    B.push({ table: [['Mức', 'Nội dung', 'Điều khoản'], ...tst.items.map(x => [sv[x.sev], x.text, x.ref])], widths: [1, 5, 2.4], header: true });
    if (p.assumed.length) { B.push({ h: 'Giả định / cần kỹ sư xác nhận' }); p.assumed.forEach(a => B.push({ p: '• ' + a })); }
    B.push({ h: 'Ký duyệt' });
    B.push({ table: [['', 'PHATECO lập', 'PHATECO duyệt', 'Nhà thầu', 'TPI', 'CA / Chủ đầu tư'], ['Họ tên', '', '', '', '', ''], ['Chữ ký', '', '', '', '', ''], ['Ngày', '', '', '', '', '']], header: true });
    return B;
  }


  // ---------- Biểu mẫu PHATECO (GIẢ ĐỊNH – chờ mẫu Word/Excel gốc của công ty) ----------
  const FORMS = [
    { k: 'cover', code: 'BM-CNH-01', title: 'Bìa và danh mục hồ sơ chứng nhận quy trình hàn' },
    { k: 'pcs', code: 'BM-CNH-02', title: 'Bảng tính thông số (PCS)' },
    { k: 'pqr', code: 'BM-CNH-03', title: 'Biên bản chứng nhận quy trình hàn (PQR)' },
    { k: 'log', code: 'BM-CNH-04', title: 'Nhật ký thông số lượt hàn (mẫu trống để in)' },
    { k: 'eval', code: 'BM-CNH-05', title: 'Đánh giá kết quả thử theo DNV-ST-F101' }
  ];
  const PROC = { 111: 'SMAW', 121: 'SAW', 135: 'GMAW', 136: 'FCAW', 138: 'GMAW', 141: 'GTAW', 15: 'PAW' };
  const procName = c => { c = String(c || '').trim(); return PROC[c] || c.toUpperCase(); };
  function head(f, d, company) {
    const docNo = f.k === 'cover' ? d.no + '-CV' : f.k === 'pcs' ? String(d.no).replace(/-WPS-/, '-PCS-') : f.k === 'pqr' ? String(d.no).replace(/-WPS-/, '-PQR-') : f.k === 'log' ? String(d.no).replace(/-WPS-/, '-PQR-') + '-WL' : String(d.no) + '-EV';
    return [
      { table: [[{ t: company || 'PHATECO', head: true }, f.title.toUpperCase(), 'Biểu mẫu: ' + f.code + ' (giả định)\nSố: ' + docNo + '\nRev.: ' + (d.rev || 0)], ['Dự án: ' + (d.project || ''), 'Chủ đầu tư: ' + (d.owner || '') + '\nNhà thầu: ' + (d.contractor || ''), 'Tiêu chuẩn: ' + (d.code || '') + '\nSpec: ' + ((d.spec || {}).name || '')]], widths: [1.4, 3, 1.8] },
      ...(d.assumed ? [{ p: 'Hồ sơ có thông tin GIẢ ĐỊNH – không dùng để trình duyệt.', bold: true, color: 'C00000' }] : [])
    ];
  }
  const sign = (cols) => ({ table: [['', ...cols], ['Họ tên', ...cols.map(() => '')], ['Chữ ký', ...cols.map(() => '')], ['Ngày', ...cols.map(() => '')]], header: true });
  function formBlocks(kind, d, company) {
    const f = FORMS.find(x => x.k === kind); if (!f) return [];
    const B = head(f, d, company), all = docBlocks(d, company);
    const sect = h => { const i = all.findIndex(b => b.h && b.h.indexOf(h) === 0); if (i < 0) return []; const j = all.findIndex((b, k) => k > i && b.h); return all.slice(i, j < 0 ? all.length : j); };
    if (kind === 'cover') { B.push({ table: [['Mục đích', d.purpose || ''], ['Vật liệu A', (d.matA || {}).spec || ''], ['Vật liệu B', (d.matB || {}).spec || ''], ['Kích thước, tư thế', `OD ${d.od || ''} mm × t ${d.t || ''} mm, ${d.position || ''}`]], widths: [1, 3] }); B.push(...sect('1.')); B.push(sign(['PHATECO lập', 'PHATECO duyệt', 'Nhà thầu', 'TPI', 'CA / Chủ đầu tư'])); }
    if (kind === 'pcs') { B.push(...sect('2.'), ...sect('3.')); const p = pcs(d); if (p.assumed.length) { B.push({ h: 'Giả định / cần kỹ sư xác nhận' }); p.assumed.forEach(a => B.push({ p: '• ' + a })); } B.push(sign(['Lập', 'Kiểm tra', 'Duyệt'])); }
    if (kind === 'eval') { B.push(...sect('4.')); B.push(sign(['Lập', 'Duyệt', 'TPI'])); }
    if (kind === 'pqr') {
      const st = logStats(d);
      B.push({ h: '1. Liên kết và vật liệu' });
      B.push({ table: [['Vật liệu A', (d.matA || {}).spec || '', 'Heat/lot', (d.matA || {}).heat || ''], ['Vật liệu B', (d.matB || {}).spec || '', 'Heat/lot', (d.matB || {}).heat || ''], ['OD × t (mm)', `${d.od || ''} × ${d.t || ''}`, 'Tư thế, hướng', d.position || ''], ['Nung sơ bộ (°C)', String(d.preheat || ''), 'Giữa lớp max (°C)', String(ok(num(d.iptMax)) ? d.iptMax : (ok(st.iptMax) ? st.iptMax : ''))], ['Kẹp định tâm', (d.clamp || '(ghi loại kẹp)'), 'Hàn đính / tháo kẹp', (d.tack || '(ghi cách hàn đính, thời điểm tháo kẹp)')]], widths: [1.3, 2.2, 1.3, 2.2] });
      B.push({ h: '2. Thợ hàn (chỉ ghi mã thợ)' });
      B.push({ table: [['Mã thợ', 'Họ tên'], ...(d.welders || []).map(w => [w.stamp || '', w.name || ''])], header: true });
      B.push({ h: '3. Thông số từng lượt hàn' });
      B.push({ table: [['Lượt', 'QT', 'Ø', 'Phân loại', 'Cực', 'A', 'V', 'Tốc độ mm/ph', 'kJ/mm', 'T° giữa lớp', 'Thợ'], ...(d.runs || []).map(r0 => { const c = runCalc(r0, d.k); return [r0.pass || '', r0.process || '', r0.dia || '', r0.cls || '', r0.pol || '', `${r0.amin || ''}–${r0.amax || ''}`, `${r0.vmin || ''}–${r0.vmax || ''}`, String(r(c.speed, 0)), `${r(c.hiMin)}–${r(c.hiMax)}`, String(r0.ipt || ''), r0.welder || ''].map(x => String(x).replace(/(\d)\.(\d)/g, '$1,$2')); })], header: true });
      B.push(...sect('4.'));
      B.push({ p: 'Chúng tôi xác nhận các số liệu trong biên bản này là đúng và mẫu thử đã được chuẩn bị, hàn và thử theo ' + (d.code || 'tiêu chuẩn áp dụng') + '.' });
      B.push(sign(['PHATECO lập', 'PHATECO duyệt', 'TPI', 'CA / Chủ đầu tư']));
    }
    if (kind === 'log') {
      B.push({ table: [['Mẫu / mối số', '', 'Ngày hàn', ''], ['pWPS', String(d.no || '').replace(/-WPS-/, '-pWPS-'), 'Nhiệt độ môi trường (°C)', ''], ['Nung sơ bộ đo được (°C)', '', 'Thiết bị đo nhiệt (số hiệu chuẩn)', ''], ['Máy hàn (số hiệu chuẩn)', '', 'Kẹp ampe (số hiệu chuẩn)', '']], widths: [1.4, 2, 1.6, 2] });
      const cols = ['Lượt', 'QT', 'Ø mm', 'Lô que/dây', 'Cực', 'A', 'V', 'Dài mm', 'Bắt đầu', 'Kết thúc', 'Giây', 'T° giữa lớp', 'Mã thợ'];
      B.push({ table: [cols, ...Array.from({ length: 16 }, () => cols.map(() => ' '))], header: true });
      B.push({ p: 'Ghi tại chỗ bằng bút bi đen, không tẩy xoá; sửa thì gạch một nét và ký tắt. Chỉ ghi mã thợ. Tốc độ và nhiệt lượng tính sau trong ứng dụng.', size: 16 });
      B.push(sign(['Ks CNH ghi', 'Thợ hàn', 'TPI chứng kiến']));
    }
    return B;
  }
  // PQR nháp cho Kho PQR của ứng dụng
  function toPQR(d) {
    const procs = [...new Set((d.runs || []).map(x => procName(x.process)).filter(Boolean))];
    const st = logStats(d), t = num(d.t);
    const tests = checkTests(d);
    return { pqrNo: String(d.no || '').replace(/-WPS-/, '-PQR-'), rev: d.rev || 0, std: 'DNV-ST-F101', date: '', wpsRef: String(d.no || '').replace(/-WPS-/, '-pWPS-'), form: 'Ống', od: num(d.od) || '', jointType: d.purpose || '', grade: [(d.matA || {}).spec, (d.matB || {}).spec].filter(Boolean).join(' / '),
      bm1: { spec: (d.matA || {}).spec || '' }, bm2: { spec: (d.matB || {}).spec || '' }, T: ok(t) ? t : '', position: String(d.position || '').split(/[ (]/)[0], uphill: /lên|up/i.test(d.position || ''), preheat: num(d.preheat) || '', interpass: ok(num(d.iptMax)) ? num(d.iptMax) : (ok(st.iptMax) ? st.iptMax : ''), pwht: 'NONE', impact: (d.tests && (d.tests.cvn || []).length) ? true : false,
      processes: procs.map(c => { const g = st.groups.filter(x => procName(x.process) === c); return { code: c, t: '', fno: '', ano: '', aws: [...new Set((d.runs || []).filter(x => procName(x.process) === c).map(x => x.cls).filter(Boolean))].join(', '), heatInput: g.length ? r(Math.max(...g.map(x => x.himax).filter(ok)), 2) : '' }; }),
      tests: `Đánh giá theo DNV-ST-F101 App.C: ${tests.sum.pass} đạt, ${tests.sum.warn} cần xem, ${tests.sum.error} không đạt (xem hồ sơ ${d.no}).`, note: 'Tạo từ hồ sơ WPS/PQR ' + (d.no || '') + (d.assumed ? ' – CÓ THÔNG TIN GIẢ ĐỊNH' : '') };
  }

  root.KSDossier = { ITEMS, T75, contents, grade, ce, pcm, heatInput, runCalc, passGroup, logStats, logIssues, pcs, checkTests, sample, docBlocks, num, FORMS, formBlocks, toPQR, procName };
  if (typeof module !== 'undefined') module.exports = root.KSDossier;
})(typeof window !== 'undefined' ? window : globalThis);
