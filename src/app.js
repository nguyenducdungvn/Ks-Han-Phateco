/* Ks Hàn PHATECO – giao diện. Phụ thuộc: KSCore, KSIO, KSDocx, KSSample, KSStore */
(function () {
  'use strict';
  const C = window.KSCore, IO = window.KSIO;
  let S = null; // state
  const $ = s => document.querySelector(s);
  const esc = v => String(v === null || v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = p => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const now = () => new Date().toISOString();
  const fmtDate = s => s ? new Date(s).toLocaleString('vi-VN') : '';
  const clone = o => JSON.parse(JSON.stringify(o));
  const n2 = (x, d = 2) => x === null || x === undefined || x === '' || isNaN(x) ? '—' : Number(x).toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(() => t.style.display = 'none', ms || 2600); }
  const go = h => { if (location.hash === h) route(); else location.hash = h; };


  // ---------- hộp thoại trong trang (thay alert/confirm/prompt – chạy được cả trên điện thoại và khung nhúng) ----------
  const EMBED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  function uiDialog(msg, withInput, okOnly) {
    return new Promise(res => {
      const d = document.createElement('div'); d.className = 'modal';
      d.innerHTML = `<div class="mbox" role="dialog" aria-modal="true"><p>${esc(msg)}</p>${withInput ? `<input id="mdin" type="${withInput === 'pin' ? 'password' : 'text'}">` : ''}<div class="bar" style="justify-content:flex-end">${okOnly ? '' : '<button class="btn" id="mdno">Huỷ</button>'}<button class="btn pri" id="mdok">Đồng ý</button></div></div>`;
      document.body.appendChild(d);
      const inp = d.querySelector('#mdin'); (inp || d.querySelector('#mdok')).focus();
      const done = v => { d.remove(); res(v); };
      d.querySelector('#mdok').onclick = () => done(withInput ? inp.value : true);
      const no = d.querySelector('#mdno'); if (no) no.onclick = () => done(withInput ? null : false);
      d.addEventListener('keydown', e => { if (e.key === 'Enter') d.querySelector('#mdok').click(); if (e.key === 'Escape') done(withInput ? null : false); });
    });
  }
  const uiConfirm = m => uiDialog(m, false);
  const uiPrompt = (m, pin) => uiDialog(m, pin ? 'pin' : true);
  const uiAlert = m => uiDialog(m, false, true);
  const EMBED_MSG = 'Bản xem mẫu trên claude.ai không cho tải tệp hoặc in. Hãy dùng bản trên máy (mở index.html) để xuất Word, PDF, CSV và sao lưu.';
  const STATUS = { draft: 'Nháp', review: 'Chờ duyệt', issued: 'Ban hành', returned: 'Trả lại', superseded: 'Đã thay thế' };
  const stBadge = s => `<span class="b st-${s}">${STATUS[s] || s}</span>`;
  const resBadge = s => ({ pass: '<span class="b pass">Đạt</span>', fail: '<span class="b fail">Không đạt</span>', missing: '<span class="b missing">Thiếu dữ liệu</span>' })[s] || '';
  const CONF = '<span class="b conf" title="Quy tắc chưa được kỹ sư đối chiếu với bản tiêu chuẩn">Cần kỹ sư xác nhận</span>';
  const SAMPLE = '<span class="b sample">DỮ LIỆU MẪU</span>';

  // ---------- trạng thái ----------
  function blank() {
    return { schema: 1, created: now(), lastBackup: null,
      settings: { company: 'CÔNG TY PHATECO', address: '', logo: '', counters: {}, users: [
        { id: 'u-eng', name: 'Ks CNH (mẫu)', role: 'engineer', title: 'Kỹ sư Công nghệ hàn', pin: '', email: '' },
        { id: 'u-qa', name: 'Trưởng phòng CNH (mẫu)', role: 'approver', title: 'Trưởng phòng Công nghệ hàn', pin: '', email: '' }], currentUser: 'u-eng' },
      pqrs: [], reqs: [], wpss: [], boms: [], reviews: [], dossiers: [], rules: {}, factors: null };
  }
  function loadSample(st) {
    const sm = window.KSSample;
    sm.pqrs.forEach(p => { if (st.pqrs.some(x => x.pqrNo === p.pqrNo)) return; const d = clone(p); d.history = []; hist(d, 'Tạo dữ liệu mẫu', 'Nạp dữ liệu mẫu', 'Hệ thống'); d.issuedBy = 'Dữ liệu mẫu'; st.pqrs.push(d); });
    sm.reqs.forEach(r => { if (st.reqs.some(x => x.id === r.id)) return; const d = clone(r); d.history = []; hist(d, 'Tạo dữ liệu mẫu', '', 'Hệ thống'); st.reqs.push(d); });
    if (!st.boms.some(b => b.id === 'bom-s1')) st.boms.push({ id: 'bom-s1', sample: true, name: 'Dự toán mẫu – Bồn chứa 50 m³', reqId: 'req-s1', contingency: '', joints: clone(sm.joints), history: [] });
  }
  const ROLE = { engineer: 'Ks CNH', approver: 'Trưởng phòng CNH', admin: 'Quản trị + duyệt' };
  const me = () => S.settings.users.find(u => u.id === S.settings.currentUser) || S.settings.users[0];
  const isApprover = () => ['approver', 'admin'].includes(me().role);
  let cloudTimer = null, cloudState = '';
  // Áp bản đã gộp từ Drive vào máy này (giữ người dùng hiện tại của máy)
  function applyRemote(st, msg) {
    const cur = S.settings.currentUser; S = Object.assign(blank(), st); S.settings.currentUser = S.settings.users.some(u => u.id === cur) ? cur : S.settings.currentUser;
    KSStore.save(S).catch(() => { });
    if (msg) toast(msg, 6000);
    const ae = document.activeElement; const editing = !!document.querySelector('#app fieldset') || (ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName));
    if (!editing) route();
  }
  const conflictMsg = c => c.length ? ` ${c.length} mục cả hai cùng sửa – đã giữ bản của bạn: ${c.slice(0, 3).join('; ')}${c.length > 3 ? '…' : ''}` : '';
  function cloudSync() { if (!window.KSCloud || !KSCloud.user) return; clearTimeout(cloudTimer); cloudState = 'chờ đồng bộ…'; userBar(); cloudTimer = setTimeout(async () => { cloudTimer = null; try { cloudState = 'đang lưu…'; userBar(); S.savedAt = now(); const r = await KSCloud.save(S); if (r && r.merged) applyRemote(r.state, 'Đã gộp thay đổi mới của người khác.' + conflictMsg(r.conflicts)); cloudState = 'đã lưu Drive ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); } catch (e) { cloudState = 'LỖI lưu Drive'; toast('Không lưu được lên Drive: ' + e.message, 6000); } userBar(); }, 2500); }
  // Chế độ dùng chung: mỗi phút và khi quay lại cửa sổ thì lấy bản mới của người khác
  async function cloudPull() {
    if (!window.KSCloud || !KSCloud.user || KSCloud.mode !== 'shared' || cloudTimer || cloudPull.busy) return;
    cloudPull.busy = true;
    try { const r = await KSCloud.pull(S); if (r) { applyRemote(r.state, `Đã cập nhật dữ liệu mới${r.by ? ' của ' + r.by : ''}.` + conflictMsg(r.conflicts)); cloudState = 'đã đồng bộ ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); userBar(); } } catch (e) { console.warn(e); }
    cloudPull.busy = false;
  }
  setInterval(cloudPull, 60000); window.addEventListener('focus', cloudPull);
  async function save() { cloudSync(); try { await KSStore.save(S); } catch (e) { if (EMBED) { if (!save.warned) { save.warned = 1; toast('Bản xem mẫu: dữ liệu chỉ giữ đến khi đóng trang', 5000); } } else toast('LỖI: không lưu được dữ liệu – ' + e.message, 6000); } }
  function hist(doc, action, note, by) {
    doc.history = doc.history || [];
    const snap = clone(doc); delete snap.history;
    doc.history.push({ v: doc.history.length + 1, at: now(), by: by || me().name, action, note: note || '', snap });
  }
  function rules() { return [...C.RULES, ...(window.KSReview ? KSReview.REVIEW_RULES : [])].map(r => ({ ...r, ...(S.rules[r.id] || {}) })); }
  function factors() { const f = clone(C.FACTORS); const o = S.factors || {}; ['density', 'efficiency'].forEach(k => Object.assign(f[k], o[k] || {})); ['sawFluxRatio', 'contingency', 'confirmed', 'confirmedBy', 'confirmedAt'].forEach(k => { if (o[k] !== undefined) f[k] = o[k]; }); return f; }
  function nextNo(prefix) { const y = new Date().getFullYear(); const k = prefix + y; S.settings.counters[k] = (S.settings.counters[k] || 0) + 1; return `${prefix}-${y}-${String(S.settings.counters[k]).padStart(3, '0')}`; }

  // ---------- form helpers ----------
  const getp = (o, p) => p.split('.').reduce((a, k) => (a === null || a === undefined) ? undefined : a[k], o);
  function setp(o, p, v) { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach((k, i) => { if (a[k] === undefined || a[k] === null) a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; a = a[k]; }); a[ks[ks.length - 1]] = v; }
  function F(obj, label, path, o = {}) {
    const v = getp(obj, path); const id = 'f_' + path.replace(/\./g, '_');
    const cls = 'f' + (o.req ? ' req' : '');
    if (o.type === 'check') return `<label class="cb"><input type="checkbox" data-p="${path}" data-t="bool" ${v ? 'checked' : ''}> ${esc(label)}</label>`;
    if (o.options) return `<label class="${cls}"><span>${esc(label)}</span><select id="${id}" data-p="${path}">${o.blank === false ? '' : '<option value="">—</option>'}${o.options.map(x => { const [val, txt] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(val)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(txt)}</option>`; }).join('')}</select></label>`;
    if (o.type === 'area') return `<label class="${cls}" style="grid-column:1/-1"><span>${esc(label)}</span><textarea data-p="${path}">${esc(v)}</textarea></label>`;
    return `<label class="${cls}"><span>${esc(label)}</span><input id="${id}" data-p="${path}" ${o.type === 'num' ? 'data-t="num" inputmode="decimal"' : ''} ${o.type === 'date' ? 'type="date"' : ''} value="${esc(v)}" placeholder="${esc(o.ph || '')}"></label>`;
  }
  function readForm(root, base) {
    const o = clone(base || {});
    root.querySelectorAll('[data-p]').forEach(el => {
      let v;
      if (el.dataset.t === 'bool') v = el.checked;
      else if (el.dataset.t === 'num') { const s = el.value.trim(); v = s === '' ? '' : Number(s.replace(',', '.')); if (s !== '' && isNaN(v)) v = s; }
      else v = el.value;
      setp(o, el.dataset.p, v);
    });
    if (o.processes) o.processes = o.processes.filter(Boolean);
    return o;
  }
  const PROC_OPTS = C.PROCESSES.map(p => [p.code, `${p.code} – ${p.iso} – ${p.name}`]);
  const PWHT_OPTS = C.PWHT_CLASSES.map(p => [p.code, p.name]);
  const PNO_OPTS = ['1', '3', '4', '5A', '5B', '5C', '6', '7', '8', '9A', '9B', '10A', '10H', '11A', '15E', '21', '22', '23', '25', '31', '41', '51'];
  const FNO_OPTS = ['1', '2', '3', '4', '5', '6', '21', '22', '23', '31', '41', '43', '51'];
  const ANO_OPTS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

  function bmFields(o, k, lbl) {
    return `<fieldset><legend>${lbl}</legend><div class="fg">${F(o, 'Mác vật liệu (Spec/Grade)', k + '.spec', { ph: 'SA-516 Gr.70' })}${F(o, 'P-No. (QW-422)', k + '.pno', { options: PNO_OPTS, req: true })}${F(o, 'Group No.', k + '.gno', { ph: '1, 2…' })}</div></fieldset>`;
  }
  function procRows(o, mode) { // mode: pqr | req | wps
    const ps = o.processes && o.processes.length ? o.processes : [{}];
    return ps.map((p, i) => {
      const b = `processes.${i}.`;
      let h = `<div class="proc-row"><div class="bar"><b>Quá trình ${i + 1}</b>${ps.length > 1 ? `<button type="button" class="btn sm danger" data-delproc="${i}">Xoá</button>` : ''}</div><div class="fg">`;
      h += F(o, 'Quá trình hàn', b + 'code', { options: PROC_OPTS, req: true });
      h += F(o, mode === 'pqr' ? 'Chiều dày đắp t (mm)' : 'Chiều dày đắp t (mm) – để trống nếu 1 quá trình', b + 't', { type: 'num', req: mode === 'pqr' });
      h += F(o, 'F-No. (QW-432)', b + 'fno', { options: FNO_OPTS, req: true }) + F(o, 'A-No. (QW-442)', b + 'ano', { options: ANO_OPTS, req: true });
      h += F(o, 'Khí bảo vệ (Shielding gas)', b + 'gas', { ph: 'Ar 99.99% / CO2 100%' });
      if (mode === 'req') h += F(o, 'Vật liệu hàn (AWS / cấp phê duyệt đăng kiểm)', b + 'aws', { ph: 'E71T-1C 3YH10' });
      if (mode !== 'req') {
        h += F(o, 'SFA No.', b + 'sfa', { ph: '5.1' }) + F(o, 'AWS Class', b + 'aws', { ph: 'E7018' }) + F(o, 'Đường kính que/dây (mm)', b + 'dia') +
          F(o, 'Lưu lượng khí (L/phút)', b + 'gasFlow') + F(o, 'Loại dòng (AC/DC)', b + 'current', { options: ['AC', 'DC'] }) + F(o, 'Cực tính (Polarity)', b + 'polarity', { options: ['EP', 'EN', '—'] }) +
          F(o, 'Dòng điện (A)', b + 'amps', { ph: '90-160' }) + F(o, 'Điện áp (V)', b + 'volts', { ph: '20-26' }) + F(o, 'Tốc độ hàn (mm/phút)', b + 'speed', { ph: '80-150' });
      }
      h += F(o, mode === 'pqr' ? 'Nhiệt lượng thực tế (kJ/mm)' : 'Nhiệt lượng max (kJ/mm)', b + 'heatInput', { type: 'num' });
      return h + '</div></div>';
    }).join('') + `<button type="button" class="btn sm" id="addproc">+ Thêm quá trình</button>`;
  }
  function bindProc(root, getObj, rerender) {
    root.querySelectorAll('[data-delproc]').forEach(b => b.onclick = () => { const o = getObj(); o.processes.splice(+b.dataset.delproc, 1); rerender(o); });
    const a = root.querySelector('#addproc'); if (a) a.onclick = () => { const o = getObj(); o.processes = o.processes || []; o.processes.push({}); rerender(o); };
  }

  // ---------- bảng kết quả kiểm tra ----------
  function checkTable(res) {
    if (!res.rows.length) return '<p class="mu">Không có dòng kiểm tra.</p>';
    return `<div class="scroll"><table><tr><th>Biến số</th><th>Yêu cầu/WPS</th><th>PQR</th><th>Kết quả</th><th>Điều khoản</th><th>Ghi chú</th></tr>${res.rows.map(r =>
      `<tr><td>${esc(r.item)}</td><td>${esc(r.req)}</td><td>${esc(r.pqr)}</td><td>${resBadge(r.status)}${r.confirm ? '<br>' + CONF : ''}</td><td class="nowrap">${esc(r.std || 'ASME IX')} ${esc(r.clause)}</td><td>${esc(r.note)}</td></tr>`).join('')}</table></div>`;
  }

  // ---------- workflow ----------
  function workflowBar(doc, kind, canSubmit, why) {
    const st = doc.status || 'draft'; const b = [];
    if (st === 'draft' || st === 'returned') {
      b.push(`<button class="btn" data-wf="edit">Sửa</button>`);
      b.push(`<button class="btn pri" data-wf="submit" ${canSubmit ? '' : 'disabled'} title="${esc(why || '')}">Gửi duyệt</button>`);
      if (!(doc.history || []).some(h => /Ban hành/.test(h.action))) b.push(`<button class="btn danger" data-wf="delete">Xoá</button>`);
    }
    if (st === 'review') {
      if (isApprover()) { b.push(`<button class="btn ok" data-wf="approve">Duyệt – Ban hành</button>`); b.push(`<button class="btn danger" data-wf="return">Trả lại</button>`); }
      else b.push(`<span class="mu">Đang chờ người duyệt. Chọn người dùng có quyền duyệt ở góc trên để duyệt.</span>`);
      if (isApprover() || me().id === doc.submittedById || me().name === doc.submittedBy) b.push(`<button class="btn" data-wf="recall">Rút về nháp</button>`);
    }
    if (st === 'issued') b.push(`<button class="btn" data-wf="revise">Tạo sửa đổi (Rev ${(+doc.rev || 0) + 1})</button>`);
    let h = `<div class="bar">${b.join('')}</div>`;
    if (!canSubmit && (st === 'draft' || st === 'returned') && why) h += `<div class="err">Chưa gửi duyệt được: ${esc(why)}</div>`;
    if (st === 'returned' && doc.returnReason) h += `<div class="err">Bị trả lại: ${esc(doc.returnReason)}</div>`;
    return h;
  }
  function bindWorkflow(doc, coll, kind, onEdit) {
    document.querySelectorAll('[data-wf]').forEach(btn => btn.onclick = async () => {
      const a = btn.dataset.wf;
      if (a === 'edit') return onEdit();
      if (a === 'delete') { if (!await uiConfirm('Xoá tài liệu nháp này?')) return; S[coll] = S[coll].filter(x => x.id !== doc.id); await save(); toast('Đã xoá'); return go('#/' + kind); }
      if (a === 'submit') { doc.status = 'review'; doc.submittedBy = me().name; doc.submittedById = me().id; hist(doc, 'Gửi duyệt'); }
      if (a === 'recall') { if (!isApprover() && me().id !== doc.submittedById && me().name !== doc.submittedBy) return uiAlert('Chỉ người gửi duyệt hoặc người duyệt được rút về nháp.'); doc.status = 'draft'; hist(doc, 'Rút về nháp'); }
      if (a === 'approve') {
        if ([doc.createdBy, doc.submittedBy].includes(me().name) || [doc.createdById, doc.submittedById].includes(me().id)) return uiAlert('Người duyệt phải khác người lập và người gửi duyệt (' + [doc.createdBy, doc.submittedBy].filter(Boolean).join(', ') + ').');
        if (!await uiConfirm(`Xác nhận ${me().name} duyệt và ban hành? Sau khi ban hành, tài liệu bị khoá sửa.`)) return;
        doc.status = 'issued'; doc.issuedBy = me().name; doc.issuedTitle = me().title || ''; doc.issuedAt = now(); doc.returnReason = '';
        S[coll].forEach(x => { if (x.id !== doc.id && x.status === 'issued' && numberOf(x) === numberOf(doc)) { x.status = 'superseded'; hist(x, 'Đã thay thế', 'Bởi Rev ' + doc.rev); } });
        hist(doc, 'Ban hành', 'Duyệt bởi ' + me().name);
      }
      if (a === 'return') { const r = await uiPrompt('Lý do trả lại (bắt buộc):'); if (!r || !r.trim()) return toast('Phải nhập lý do'); doc.status = 'returned'; doc.returnReason = r.trim(); hist(doc, 'Trả lại', r.trim()); }
      if (a === 'revise') {
        const nd = clone(doc); nd.id = uid(kind); nd.rev = (+doc.rev || 0) + 1; nd.status = 'draft'; nd.prevId = doc.id; nd.issuedBy = ''; nd.issuedAt = ''; nd.createdBy = me().name; nd.createdById = me().id; nd.createdTitle = me().title || ''; nd.history = []; nd.sample = false;
        hist(nd, 'Tạo sửa đổi', 'Từ Rev ' + (doc.rev || 0)); S[coll].push(nd); await save(); toast('Đã tạo Rev ' + nd.rev); return go(`#/${kind}/${nd.id}`);
      }
      await save(); route();
    });
  }
  const numberOf = d => d.pqrNo || d.wpsNo;
  function historyBox(doc) {
    const hs = (doc.history || []).slice().reverse();
    return `<details class="box"><summary><b>Lịch sử phiên bản (${hs.length})</b></summary><div class="scroll"><table><tr><th>#</th><th>Thời gian</th><th>Người</th><th>Hành động</th><th>Ghi chú</th><th>Thay đổi</th></tr>${hs.map((h, i) => {
      const prev = hs[i + 1]; const diff = prev ? diffKeys(prev.snap, h.snap) : '';
      return `<tr><td>${h.v}</td><td class="nowrap">${fmtDate(h.at)}</td><td>${esc(h.by)}</td><td>${esc(h.action)}</td><td>${esc(h.note)}</td><td class="mu">${esc(diff)}</td></tr>`;
    }).join('')}</table></div></details>`;
  }
  function diffKeys(a, b) {
    const out = []; const walk = (x, y, p) => {
      if (typeof x === 'object' && x && typeof y === 'object' && y) { new Set([...Object.keys(x), ...Object.keys(y)]).forEach(k => walk(x[k], y[k], p ? p + '.' + k : k)); }
      else if (JSON.stringify(x) !== JSON.stringify(y) && !/^(status|history|submittedBy|issued|returnReason)/.test(p)) out.push(`${p}: ${x === undefined ? '' : x} → ${y === undefined ? '' : y}`);
    }; walk(a || {}, b || {}, ''); return out.slice(0, 8).join('; ') + (out.length > 8 ? ` (+${out.length - 8})` : '');
  }

  // ---------- Tổng quan ----------
  function pageHome() {
    const unconf = rules().filter(r => !r.confirmed).length;
    const cnt = (arr, f) => arr.filter(f).length;
    const days = S.lastBackup ? Math.floor((Date.now() - new Date(S.lastBackup)) / 864e5) : null;
    const cloudOn = window.KSCloud && KSCloud.user;
    const docs = [...S.pqrs.map(d => ({ d, t: 'PQR', no: d.pqrNo, h: '#/pqr/' + d.id })), ...S.wpss.map(d => ({ d, t: d.kind || 'WPS', no: d.wpsNo, h: '#/wps/' + d.id }))];
    const waiting = docs.filter(x => x.d.status === 'review'), returned = docs.filter(x => x.d.status === 'returned' && (x.d.createdById === me().id || !x.d.createdById)), drafts = docs.filter(x => x.d.status === 'draft' && x.d.createdById === me().id);
    const todo = [...(isApprover() ? waiting.map(x => ({ ...x, why: 'Chờ bạn duyệt' })) : []), ...returned.map(x => ({ ...x, why: 'Bị trả lại – cần sửa' })), ...drafts.map(x => ({ ...x, why: 'Nháp của bạn' }))];
    const act = [];
    [...docs, ...(S.reqs || []).map(d => ({ d, t: 'Yêu cầu', no: d.project || d.name || '', h: '#/req/' + d.id })), ...(S.reviews || []).map(d => ({ d, t: 'Xem xét', no: d.title || d.fileName || d.type || '', h: '#/review/' + d.id }))]
      .forEach(x => (x.d.history || []).forEach(hh => act.push({ at: hh.at, by: hh.by, a: hh.action, t: x.t, no: x.no, h: x.h })));
    act.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    const step = (n, href, ic, t, d, who) => `<a class="fstep ${who}" href="${href}"><span class="fn">${n}</span><b>${ic} ${t}</b><small>${d}</small></a>`;
    const arrow = '<div class="farr" aria-hidden="true">➜</div>';
    return `<section class="hero"><h1>Trợ lý Kỹ sư Công nghệ hàn</h1><p>Từ yêu cầu dự án đến preWPS, WPS và dự toán vật tư hàn – có kiểm soát, truy được điều khoản và PQR. ASME IX, đăng kiểm tàu (IACS UR W28: DNV, ABS, NK, LR, BV, VR), API 1104, DNV-ST-F101. Lăn tăn chỗ nào thì bấm nút <b class="qmark">?</b> ở góc dưới để hỏi.</p></section>
    ${unconf ? `<div class="warn">${unconf}/${rules().length} quy tắc chưa có tài liệu đối chiếu, kết quả dùng chúng mang nhãn ${CONF}. <a href="#/rules">Xem</a></div>` : ''}
    ${!cloudOn && (days === null || days > 7) ? `<div class="warn">Chưa đăng nhập: dữ liệu chỉ lưu trên trình duyệt máy này. ${days === null ? 'Chưa sao lưu lần nào.' : 'Sao lưu gần nhất ' + days + ' ngày trước.'} <a href="#/settings">Đăng nhập / sao lưu</a></div>` : ''}
    <div class="stats">
      <a class="stat" href="#/pqr"><b>${cnt(S.pqrs, p => p.status === 'issued')}</b><small>PQR ban hành / ${S.pqrs.length}</small></a>
      <a class="stat" href="#/req"><b>${S.reqs.length}</b><small>Yêu cầu dự án</small></a>
      <a class="stat" href="#/wps"><b>${cnt(S.wpss, w => w.kind === 'preWPS' && w.status !== 'superseded')}</b><small>preWPS</small></a>
      <a class="stat" href="#/wps"><b>${cnt(S.wpss, w => w.kind === 'WPS' && w.status === 'issued')}</b><small>WPS ban hành</small></a>
      <a class="stat ${waiting.length ? 'hot' : ''}" href="#/wps"><b>${waiting.length}</b><small>Chờ duyệt</small></a>
      <a class="stat" href="#/review"><b>${(S.reviews || []).length}</b><small>Tài liệu đã xem xét</small></a>
      <a class="stat" href="#/bom"><b>${S.boms.length}</b><small>Dự toán vật tư</small></a>
    </div>
    <div class="dash2"><div class="box"><h2 style="margin-top:0">Việc của bạn <span class="mu" style="font-weight:400">(${esc(me().name)} – ${esc(ROLE[me().role] || '')})</span></h2>
      ${todo.length ? `<table>${todo.slice(0, 8).map(x => `<tr class="click" data-href="${x.h}"><td>${x.t} <b>${esc(x.no)}</b></td><td>${stBadge(x.d.status)}</td><td class="mu">${x.why}</td></tr>`).join('')}</table>` : '<p class="mu">Không có việc tồn. Bắt đầu theo lưu đồ bên dưới.</p>'}</div>
      <div class="box"><h2 style="margin-top:0">Hoạt động gần đây</h2>${act.length ? `<table>${act.slice(0, 8).map(x => `<tr class="click" data-href="${x.h}"><td class="nowrap mu">${fmtDate(x.at)}</td><td>${esc(x.by || '')}</td><td>${esc(x.a)} – ${x.t} ${esc(x.no)}</td></tr>`).join('')}</table>` : '<p class="mu">Chưa có.</p>'}</div></div>

    <h2>Lưu đồ thực hiện công việc</h2>
    <div class="box flow"><div class="flegend"><span class="fstep eng mini">Ks CNH</span><span class="fstep apr mini">Trưởng phòng CNH</span><span class="fstep sys mini">Ứng dụng tự làm</span><span class="mu">Bấm vào từng bước để làm.</span></div>
      <h3>A. Lập WPS cho dự án</h3>
      <div class="frow">${step(1, '#/pqr', '📁', 'Kho PQR', 'Nhập PQR hiện có (tay/CSV), tệp gốc để Drive 01_PQR', 'eng')}${arrow}${step(2, '#/req/new', '📝', 'Yêu cầu dự án', 'Vật liệu, chiều dày, quá trình, va đập, PWHT, tiêu chuẩn/đăng kiểm', 'eng')}${arrow}${step(3, '#/req', '🔎', 'So khớp PQR', 'Ứng dụng kiểm dải chứng nhận theo điều khoản, chỉ ra chỗ không đạt', 'sys')}${arrow}${step(4, '#/wps', '🧾', 'Lập preWPS', 'Từ PQR đáp ứng; thiếu PQR → lập kế hoạch thử PQR mới', 'eng')}</div>
      <div class="frow">${step(5, '#/wps', '📤', 'Gửi duyệt', 'Ks CNH gửi; người duyệt phải khác người lập', 'eng')}${arrow}${step(6, '#/wps', '✅', 'Duyệt / trả lại', 'Trưởng phòng CNH duyệt hoặc trả lại kèm lý do (quay lại bước 4)', 'apr')}${arrow}${step(7, '#/wps', '🏁', 'Ban hành WPS', 'Xuất Word/PDF, ký, lưu Drive 02_WPS và 04_Du-an', 'apr')}${arrow}${step(8, '#/bom/new', '📦', 'Dự toán vật tư', 'Danh mục mối hàn → que/dây/thuốc cần mua', 'eng')}</div>
      <h3>B. Chứng nhận quy trình mới (thử PQR) – hồ sơ WPS/PQR</h3>
      <div class="frow">${step(1, '#/dossier/new', '🧪', 'pWPS + kế hoạch thử', 'Spec, vật liệu, chứng chỉ 3.1; pWPS được duyệt trước khi hàn', 'eng')}${arrow}${step(2, '#/dossier', '🔥', 'Hàn mẫu, ghi nhật ký', 'Từng lượt: A, V, dài, thời gian, nhiệt độ, mã thợ; TPI chứng kiến', 'eng')}${arrow}${step(3, '#/dossier', '🔬', 'VT, NDT, thử cơ lý', 'NDT sau ≥ 24 h; nhập kết quả thử', 'eng')}${arrow}${step(4, '#/dossier', '📐', 'PCS + đánh giá F101', 'Ứng dụng tính phạm vi WPS và so kết quả thử với App.C', 'sys')}${arrow}${step(5, '#/dossier', '📚', 'Đóng hồ sơ, trình ký', 'Danh mục mục 0–12, xuất Word; PHATECO, nhà thầu, TPI, CA ký', 'apr')}</div>
      <h3>C. Xem xét tài liệu nhận từ khách hàng / nhà thầu phụ</h3>
      <div class="frow">${step(1, '#/review/new', '📷', 'Thả / chụp tài liệu', 'PQR, WPS, chứng chỉ thợ (PDF, ảnh, Excel)', 'eng')}${arrow}${step(2, '#/review/new', '🤖', 'Đọc và đối chiếu', 'OCR + bộ quy tắc; nhờ AI Claude nhận xét thêm', 'sys')}${arrow}${step(3, '#/review', '🗂', 'Báo cáo xem xét', 'Xuất Word, lưu Drive 04_Du-an/…/04_Xem-xet-tai-lieu', 'eng')}${arrow}${step(4, '#/review', '✍️', 'Kết luận', 'Người có thẩm quyền quyết định chấp nhận / yêu cầu sửa', 'apr')}</div>
      <h3>Khi lăn tăn</h3>
      <div class="frow">${step('?', 'javascript:KSAsk.open()', '💬', 'Hỏi Ks Hàn PHATECO', 'Tra kho tri thức nội bộ → nguồn tin cậy trên mạng → gợi ý xử lý; chụp ảnh/thả tệp để hỏi', 'sys')}${arrow}${step('i', '#/help', '📘', 'Hướng dẫn', 'Cách dùng, dữ liệu, cây thư mục Drive chung', 'sys')}</div>
    </div>
    ${serviceFlows()}
    <p class="mu" style="margin-top:16px">Nguyên tắc: AI và ứng dụng chỉ đề xuất; PQR, WPS chỉ có hiệu lực khi người có thẩm quyền duyệt ban hành.</p>`;
  }

  // Lưu đồ dịch vụ hàn cho khách hàng (bản khung v0.1 – 08/12/2026; vai trò, thời lượng là giả định chờ xác nhận)
  function serviceFlows() {
    const s = (n, ic, t, d, who, href) => href
      ? `<a class="fstep ${who}" href="${href}"><span class="fn">${n}</span><b>${ic} ${t}</b><small>${d}</small></a>`
      : `<div class="fstep ${who}"><span class="fn">${n}</span><b>${ic} ${t}</b><small>${d}</small></div>`;
    const ar = '<div class="farr" aria-hidden="true">➜</div>';
    const row = (...x) => `<div class="frow">${x.join(ar)}</div>`;
    const lad = (t, xs) => `<div class="flad"><b>${t}</b>${xs.map(x => `<span>${x}</span>`).join('<i>›</i>')}</div>`;
    return `<h2>Lưu đồ dịch vụ hàn cho khách hàng</h2>
    <div class="box flow"><div class="flegend"><span class="fstep eng mini">Ks CNH / Giám sát viên</span><span class="fstep apr mini">Trưởng phòng CNH / duyệt</span><span class="fstep sys mini">Ứng dụng</span><span class="fstep ext mini">Khách / Đăng kiểm / PTN</span><span class="mu">Bản khung – vai trò và thời lượng là giả định, sẽ cập nhật.</span></div>
    <details class="fsvc" open><summary>D. Đánh giá và chứng nhận thợ hàn</summary>
      ${row(s(1, '📨', 'Tiếp nhận yêu cầu', 'Tiêu chuẩn (ASME IX, ISO 9606-1, AWS D1.1, đăng kiểm), quá trình, vật liệu, chiều dày, tư thế, số thợ', 'ext'), s(2, '🔎', 'Xem xét yêu cầu', 'Đủ thông tin và năng lực? Thiếu → hỏi lại khách. Có ĐK chứng kiến không?', 'eng'), s(3, '📑', 'Báo giá, lịch thi', 'Hợp đồng, ngày thi, mời ĐK/TPI', 'eng'), s(4, '🧰', 'Chuẩn bị', 'WPS thi, vật liệu mẫu + chứng chỉ, máy hiệu chuẩn, giấy tờ thợ. Thợ yếu → luyện trước (F)', 'eng', '#/wps'))}
      ${row(s(5, '👁', 'Chứng kiến hàn', 'Kiểm danh tính, đóng số mẫu, ghi thông số thực tế theo WPS', 'eng'), s(6, '🔍', 'VT sau hàn', 'Không đạt → ghi nhận, thi lại theo điều khoản tiêu chuẩn', 'eng'), s(7, '🧪', 'Cắt mẫu, thử', 'Uốn / RT hoặc UT / gãy / macro tại PTN', 'ext'), s(8, '🧾', 'Lập WPQ / chứng chỉ', 'Biến số thực tế + phạm vi chấp nhận', 'eng'))}
      ${row(s(9, '✅', 'Duyệt', 'TP CNH duyệt; ĐK/TPI ký nếu hợp đồng yêu cầu', 'apr'), s(10, '🗂', 'Bàn giao, lưu hồ sơ', 'Nhập ứng dụng, lưu Drive', 'sys'), s(11, '⏰', 'Theo dõi hiệu lực', 'Xác nhận định kỳ (ISO 9606-1: 6 tháng), nhắc gia hạn / thi lại', 'sys'))}
    </details>
    <details class="fsvc"><summary>E. Tư vấn, lập quy trình hàn (WPS/PQR) và giám sát</summary>
      ${row(s(1, '🏭', 'Khảo sát nhà máy', 'Thiết bị, nhân sự, thợ có chứng chỉ, hệ thống chất lượng so với ISO 3834', 'eng'), s(2, '📚', 'Tiêu chuẩn áp dụng', 'Hợp đồng → quy phạm ĐK → ASME IX / ISO 15614-1 / AWS D1.1 / IACS UR W28', 'eng', '#/req/new'), s(3, '🧮', 'Ma trận WPS', 'Vật liệu × chiều dày × quá trình × tư thế × liên kết', 'eng', '#/req'), s(4, '🔎', 'So khớp PQR sẵn có', 'Đủ → lập WPS (bước 9). Thiếu → pWPS và thử PQR mới', 'sys', '#/req'))}
      ${row(s(5, '🧾', 'Lập pWPS + kế hoạch thử', 'Mời ĐK/TPI chứng kiến', 'eng', '#/dossier/new'), s(6, '🔥', 'Hàn mẫu PQR', 'Ghi nhật ký lượt hàn: A, V, tốc độ, gia nhiệt, nhiệt độ giữa lớp, mã thợ', 'eng', '#/dossier'), s(7, '🧪', 'NDT + thử phá huỷ', 'VT, RT/UT, MT/PT; kéo, uốn, va đập, độ cứng, macro; nhập kết quả để đánh giá', 'ext', '#/dossier'), s(8, '📄', 'PQR / WPQR', 'Không đạt → phân tích nguyên nhân, sửa pWPS, thử lại', 'eng', '#/pqr'))}
      ${row(s(9, '🧾', 'Lập WPS', 'Trong phạm vi PQR', 'eng', '#/wps'), s(10, '✅', 'Duyệt 2 cấp + khách/ĐK', 'Ks CNH lập → TP CNH duyệt → khách/ĐK phê duyệt', 'apr', '#/wps'), s(11, '📢', 'Ban hành, phổ biến', 'Phổ biến WPS cho thợ; thiếu thợ có chứng chỉ → lưu đồ D', 'apr'), s(12, '📋', 'ITP + weld map', 'Điểm dừng (H), chứng kiến (W), xem xét (R)', 'eng'))}
      ${row(s(13, '👷', 'Giám sát sản xuất', 'Trước hàn – trong hàn – sau hàn', 'eng'), s(14, '🔬', 'NDT sản xuất', 'Theo tỷ lệ quy định', 'ext'), s(15, '⚠️', 'NCR, hàn sửa chữa', 'Khoét, NDT xác nhận, hàn lại theo quy trình sửa, kiểm tra lại', 'eng'), s(16, '🗂', 'Hồ sơ bàn giao', 'WPS/PQR, WPQ, weld map, VT, NDT, PWHT, NCR, chứng chỉ vật liệu', 'sys'))}
    </details>
    <details class="fsvc"><summary>F. Đào tạo thợ hàn (SMAW, MIG/MAG, FCAW, SAW, TIG)</summary>
      ${row(s(1, '📝', 'Đăng ký, kiểm tra đầu vào', 'Sức khoẻ, thị lực, tay nghề hiện có, chứng chỉ khách cần', 'eng'), s(2, '🧭', 'Xếp lớp', 'Theo quá trình và bậc tư thế bắt đầu', 'eng'), s(3, '🦺', 'An toàn + lý thuyết', 'An toàn hàn, máy hàn, vật liệu hàn, khuyết tật', 'eng'), s(4, '🔁', 'Luyện từng bậc', 'Tự kiểm VT → giảng viên đánh giá VT + gãy/uốn/macro; đạt 2 mẫu liên tiếp mới lên bậc', 'eng'))}
      ${row(s(5, '🎯', 'Thi thử theo WPS thật', 'Chưa đạt → quay lại luyện', 'eng'), s(6, '🏅', 'Thi chứng chỉ chính thức', 'Theo lưu đồ D', 'apr'), s(7, '📜', 'Chứng nhận hoàn thành', 'Cấp chứng nhận khoá học; chứng chỉ thợ nếu thi đạt', 'apr'))}
      <h3>Lộ trình tư thế (từ đơn giản đến 6G)</h3>
      ${lad('Bậc 0 – Nền', ['An toàn', 'Gây hồ quang', 'Đường hàn trên tấm 1G'])}
      ${lad('Bậc 1 – Hàn góc tấm', ['1F (PA)', '2F (PB)', '3F (PF)', '4F (PD)'])}
      ${lad('Bậc 2 – Giáp mối tấm có đệm', ['1G (PA)', '2G (PC)', '3G (PF)', '4G (PE)'])}
      ${lad('Bậc 3 – Giáp mối tấm không đệm', ['1G', '2G', '3G', '4G'])}
      ${lad('Bậc 4 – Ống', ['1G ống xoay (PA)', '2G (PC)', '5G (PH/PJ)', '6G (H-L045/J-L045)'])}
      <table class="fproc"><tr><th>Quá trình</th><th>Bậc</th><th>Ghi chú</th></tr>
        <tr><td>Hàn tay SMAW</td><td>0 → 4 (6G)</td><td>Que rutile cho bậc đầu; que bazơ ít hydro cho giáp mối, sấy que theo nhà sản xuất</td></tr>
        <tr><td>MIG/MAG (GMAW)</td><td>0 → 4</td><td>Ngắn mạch cho hàn tư thế và lớp lót; chú ý không ngấu, khí bảo vệ</td></tr>
        <tr><td>Dây lõi thuốc FCAW</td><td>0 → 3, bậc 4 khi khách cần</td><td>Phổ biến ở nhà máy đóng tàu: 2F, 3F, 3G, 4G trên đệm sứ</td></tr>
        <tr><td>Tự động SAW</td><td>1F/2F, 1G, 2G; ống xoay</td><td>Đào tạo thợ vận hành (ISO 14732 / ASME IX QW-361): chỉnh xe hàn, thuốc hàn, thông số</td></tr>
        <tr><td>TIG (GTAW)</td><td>0 → 4 (6G)</td><td>Tấm mỏng trước; inox và lớp lót ống; khí bảo vệ mặt sau; TIG lót + SMAW/FCAW phủ</td></tr>
      </table>
      <p class="mu">Phạm vi tư thế được chứng nhận phải tra bảng của tiêu chuẩn (ASME IX QW-461.9, ISO 9606-1, AWS D1.1). Thời lượng từng bậc chưa chốt.</p>
    </details>
    </div>`;
  }


  // ---------- PQR ----------
  function pqrList() {
    const q = pqrList.q || (pqrList.q = {});
    const procs = [...new Set(S.pqrs.flatMap(p => (p.processes || []).map(x => x.code)))];
    let list = S.pqrs.filter(p => {
      if (q.text && !JSON.stringify([p.pqrNo, p.bm1, p.bm2, (p.processes || []).map(x => x.aws)]).toLowerCase().includes(q.text.toLowerCase())) return false;
      if (q.proc && !(p.processes || []).some(x => x.code === q.proc)) return false;
      if (q.pno && ![p.bm1 && p.bm1.pno, p.bm2 && p.bm2.pno].includes(q.pno)) return false;
      if (q.fno && !(p.processes || []).some(x => String(x.fno) === q.fno)) return false;
      if (q.thk !== undefined && q.thk !== '') { const rg = C.fam(p.std) === 'IACS' ? C.w28Range(p.T, p.singleRun) : C.thicknessRange(p.T, q.impact === 'y'); const tk = Number(String(q.thk).replace(',', '.')); if (!rg || isNaN(tk) || tk < rg.min || tk > rg.max) return false; }
      if (q.impact === 'y' && !p.impact) return false;
      if (q.pwht && p.pwht !== q.pwht) return false;
      if (q.status && p.status !== q.status) return false;
      return true;
    });
    const sel = (k, opts, lbl) => `<label class="f"><span>${lbl}</span><select data-q="${k}"><option value="">Tất cả</option>${opts.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${q[k] === v ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select></label>`;
    return `<h1>Kho PQR</h1><div class="bar"><a class="btn pri" href="#/pqr/new">+ Nhập PQR</a><a class="btn" href="#/pqr/import">Nhập từ Excel/CSV</a></div>
    <div class="box"><div class="filters">
      <label class="f"><span>Tìm (số PQR, mác vật liệu, AWS)</span><input data-q="text" value="${esc(q.text || '')}"></label>
      ${sel('proc', procs, 'Quá trình')}${sel('pno', PNO_OPTS, 'P-No.')}${sel('fno', FNO_OPTS, 'F-No.')}
      <label class="f"><span>Chiều dày cần hàn (mm) nằm trong dải</span><input data-q="thk" inputmode="decimal" value="${esc(q.thk || '')}"></label>
      ${sel('impact', [['y', 'Có thử va đập']], 'Va đập')}${sel('pwht', PWHT_OPTS, 'PWHT')}${sel('status', Object.entries(STATUS), 'Trạng thái')}
    </div><button class="btn sm" id="qclear">Xoá bộ lọc</button> <span class="mu">${list.length}/${S.pqrs.length} PQR</span></div>
    <div class="box scroll"><table><tr><th>Số PQR</th><th>Rev</th><th>Quá trình</th><th>Vật liệu (P-No.)</th><th>T mẫu</th><th>Dải T (QW-451.1)${rules().find(r => r.id === 'R-THK').confirmed ? '' : '<br>' + CONF}</th><th>F-No.</th><th>Va đập</th><th>PWHT</th><th>Trạng thái</th></tr>
    ${list.map(p => { const rg = C.qualifiedRange(p); return `<tr class="click" data-href="#/pqr/${p.id}"><td><b>${esc(p.pqrNo)}</b> ${p.sample ? SAMPLE : ''}</td><td>${esc(p.rev)}</td><td>${(p.processes || []).map(x => esc(x.code)).join(' + ')}</td><td>${esc(p.bm1 && p.bm1.spec)} (P${esc(p.bm1 && p.bm1.pno)}${p.bm2 && p.bm2.pno !== p.bm1.pno ? ' – P' + esc(p.bm2.pno) : ''})</td><td>${n2(p.T)}</td><td class="nowrap">${rg ? n2(rg.min) + ' – ' + n2(rg.max) : '—'}</td><td>${(p.processes || []).map(x => esc(x.fno)).join('/')}</td><td>${p.impact ? 'Có' : ''}</td><td>${esc(C.pwhtName(p.pwht) || '').slice(0, 18)}</td><td>${stBadge(p.status)}</td></tr>`; }).join('') || '<tr><td colspan="10" class="mu">Không có PQR phù hợp.</td></tr>'}</table></div>`;
  }
  function bindPqrList() {
    document.querySelectorAll('[data-q]').forEach(el => el.oninput = el.onchange = () => { pqrList.q[el.dataset.q] = el.value; const f = document.activeElement && document.activeElement.dataset.q; render(pqrList()); bindPqrList(); if (f) { const e = document.querySelector(`[data-q="${f}"]`); e.focus(); if (e.setSelectionRange && e.type !== 'select-one') e.setSelectionRange(e.value.length, e.value.length); } });
    $('#qclear').onclick = () => { pqrList.q = {}; route(); };
  }

  const STD_OPTS = C.STANDARDS.map(x => [x.id, x.id + ' – ' + x.scope.split(/[–(,]/)[0].trim()]);
  const SOC_OPTS = C.SOCIETIES.map(x => [x.code, x.code + ' – ' + x.name]);
  function classFields(o, kind) {
    return `<fieldset><legend>Đăng kiểm tàu / đường ống (khi tiêu chuẩn là IACS UR W28, API 1104 hoặc DNV-ST-F101)</legend><div class="fg">${F(o, kind === 'pqr' ? 'Đăng kiểm chứng kiến' : 'Đăng kiểm của dự án', 'society', { options: SOC_OPTS })}${F(o, 'Cấp thép / mác ống', 'grade', { ph: 'AH36, EH36, API 5L X52…' })}${F(o, 'Hàn một lượt mỗi phía (single-run)', 'singleRun', { type: 'check' })}</div>
    <p class="mu">Với dự án đăng kiểm, dải chiều dày/cấp thép/tư thế/nhiệt lượng kiểm theo IACS UR W28 (nền chung của DNV, ABS, NK, LR, BV; VR theo QCVN 21). Quy phạm riêng của từng đăng kiểm có thể khác – ${CONF}</p></fieldset>`;
  }
  function pqrForm(p) {
    return `<h1>${p.id ? 'Sửa PQR ' + esc(p.pqrNo) : 'Nhập PQR'}</h1><form id="frm" class="box">
    <fieldset><legend>Chung</legend><div class="fg">${F(p, 'Số PQR', 'pqrNo', { req: true })}${F(p, 'Rev', 'rev', { type: 'num' })}${F(p, 'Tiêu chuẩn', 'std', { options: STD_OPTS, blank: false })}${F(p, 'Ngày hàn', 'date', { type: 'date' })}${F(p, 'WPS hỗ trợ (pWPS)', 'wpsRef')}${F(p, 'Kiểu liên kết (Joint)', 'jointType', { ph: 'Giáp mối vát V' })}${F(p, 'Dạng', 'form', { options: ['Tấm', 'Ống'] })}${F(p, 'Đường kính ngoài ống (mm)', 'od', { type: 'num' })}</div></fieldset>
    ${classFields(p, 'pqr')}${bmFields(p, 'bm1', 'Vật liệu cơ bản 1 (QW-403)')}${bmFields(p, 'bm2', 'Vật liệu cơ bản 2')}
    <fieldset><legend>Chiều dày, vị trí, nhiệt</legend><div class="fg">${F(p, 'Chiều dày mẫu T (mm)', 'T', { type: 'num', req: true })}${F(p, 'Vị trí hàn (QW-405)', 'position', { options: C.POSITIONS })}${F(p, 'Hàn đứng lên (uphill)', 'uphill', { type: 'check' })}
      ${F(p, 'Preheat tối thiểu (°C) – QW-406.1', 'preheat', { type: 'num', req: true })}${F(p, 'Nhiệt độ giữa lớp max (°C)', 'interpass', { type: 'num' })}${F(p, 'PWHT (QW-407.1)', 'pwht', { options: PWHT_OPTS, req: true })}${F(p, 'Nhiệt độ PWHT (°C)', 'pwhtTemp')}${F(p, 'Thời gian PWHT (h)', 'pwhtTime')}
      ${F(p, 'Có thử va đập (Impact)', 'impact', { type: 'check' })}${F(p, 'Nhiệt độ thử va đập (°C)', 'impactTemp', { type: 'num' })}</div></fieldset>
    <fieldset><legend>Quá trình hàn và vật liệu hàn (QW-404, QW-408, QW-409)</legend>${procRows(p, 'pqr')}</fieldset>
    <fieldset><legend>Kết quả thử và đính kèm</legend><div class="fg">${F(p, 'Tóm tắt kết quả thử (kéo, uốn, va đập, độ cứng, macro, NDT)', 'tests', { type: 'area' })}${F(p, 'Ghi chú', 'note', { type: 'area' })}</div>
      <p class="mu">Đính kèm (ảnh, PDF, Word, Excel ≤ 3 MB/tệp): <input type="file" id="att" multiple style="width:auto"></p>${attList(p, true)}</fieldset>
    <div id="frmmsg"></div>
    <div class="bar"><button type="button" class="btn pri" id="saveC">Lưu</button><button type="button" class="btn" id="saveD">Lưu nháp</button><a class="btn" href="${p.id ? '#/pqr/' + p.id : '#/pqr'}">Huỷ</a></div></form>`;
  }
  function attList(d, edit) { return (d.attachments || []).length ? `<ul>${d.attachments.map((a, i) => `<li><a href="${a.data}" download="${esc(a.name)}">${esc(a.name)}</a> <span class="mu">${n2(a.size / 1024, 0)} KB</span>${edit ? ` <button type="button" class="btn sm danger" data-delatt="${i}">Xoá</button>` : ''}</li>`).join('')}</ul>` : '<p class="mu">Chưa có tệp.</p>'; }
  function bindPqrForm(p) {
    const root = $('#frm'); let atts = clone(p.attachments || []);
    const cur = () => { const o = readForm(root, p); o.attachments = atts; return o; };
    const rer = o => { render(pqrForm(o)); bindPqrForm(o); };
    bindProc(root, cur, rer);
    root.querySelectorAll('[data-delatt]').forEach(b => b.onclick = () => { atts.splice(+b.dataset.delatt, 1); rer(cur()); });
    $('#att').onchange = e => { const fs = [...e.target.files]; let left = fs.length; fs.forEach(f => { if (f.size > 3 * 1024 * 1024) { toast('Tệp quá 3 MB: ' + f.name); if (!--left) rer(cur()); return; } const r = new FileReader(); r.onload = () => { atts.push({ name: f.name, size: f.size, type: f.type, data: r.result }); if (!--left) rer(cur()); }; r.readAsDataURL(f); }); };
    const doSave = async complete => {
      const o = cur();
      if (!o.pqrNo) return $('#frmmsg').innerHTML = '<div class="err">Phải nhập Số PQR.</div>';
      if (S.pqrs.some(x => x.pqrNo === o.pqrNo && x.id !== o.id && +x.rev === +o.rev)) return $('#frmmsg').innerHTML = '<div class="err">Số PQR và Rev đã tồn tại.</div>';
      const miss = C.missingEssentials(o);
      if (complete && miss.length) { $('#frmmsg').innerHTML = `<div class="err"><b>Chưa lưu được ở trạng thái hoàn chỉnh – thiếu biến số cốt yếu:</b><ul>${miss.map(m => '<li>' + esc(m) + '</li>').join('')}</ul>Bổ sung hoặc bấm "Lưu nháp".</div>`; return; }
      const isNew = !o.id;
      if (isNew) { o.id = uid('pqr'); o.createdBy = me().name; o.createdById = me().id; o.createdTitle = me().title || ''; o.status = 'draft'; o.rev = o.rev === '' ? 0 : o.rev; S.pqrs.push(o); }
      else { const i = S.pqrs.findIndex(x => x.id === o.id); S.pqrs[i] = o; }
      o.complete = miss.length === 0;
      hist(o, isNew ? 'Tạo' : 'Sửa', complete ? 'Lưu hoàn chỉnh' : 'Lưu nháp' + (miss.length ? ` (thiếu ${miss.length} biến số)` : ''));
      await save(); toast('Đã lưu'); go('#/pqr/' + o.id);
    };
    $('#saveC').onclick = () => doSave(true); $('#saveD').onclick = () => doSave(false);
  }
  function pqrViewClass(p, fm) {
    const miss = C.missingEssentials(p); const R = rules(); const conf = id => (R.find(r => r.id === id) || {}).confirmed ? '' : ' ' + CONF;
    const rg = C.w28Range(p.T, p.singleRun); const soc = C.SOCIETIES.find(x => x.code === p.society); const sd = C.STANDARDS.find(x => x.id === p.std) || {};
    const pg = C.parseGrade(p.grade);
    const range = fm === 'IACS' ? `
      <div>Chiều dày</div><div>${rg ? `${n2(rg.min)} – ${n2(rg.max)} mm (IACS UR W28 §5 Table 2${p.singleRun ? ', một lượt' : ', nhiều lượt'})${conf('W-THK')}` : 'Ngoài bảng – kỹ sư xét'}</div>
      <div>Cấp thép</div><div>${pg ? `${esc(p.grade)} và các cấp có độ dai thấp hơn; ${pg.group === 'N' ? 'cùng và tối đa hai mức bền thấp hơn' : 'cùng và một mức bền thấp hơn'} (§5.2.1)` : 'Không nhận dạng được cấp thép'}${conf('W-GRADE')}</div>
      <div>Tư thế</div><div>${esc(p.position)}${/2G|PC/i.test(p.position || '') ? ' (kèm 1G/PA)' : ''} (§5.4)${conf('W-POS')}</div>
      <div>Nhiệt lượng</div><div>${(p.processes || []).map(x => (x.heatInput === '' || x.heatInput == null || isNaN(+x.heatInput)) ? esc(x.code) + ': chưa có' : `${esc(x.code)}: ${n2(x.heatInput * 0.75)} – ${n2(Math.min(x.heatInput * 1.25, 5.5))} kJ/mm`).join('; ')} (§5.7)${conf('W-HI')}</div>
      <div>Preheat / giữa lớp</div><div>≥ ${n2(p.preheat)} °C / ≤ ${n2(p.interpass)} °C (§5.8)${conf('W-PRE')}</div>
      <div>Thử nghiệm bắt buộc</div><div>2 kéo ngang, 4 uốn${+p.T >= 12 ? ' cạnh' : ''}, Charpy, macro, độ cứng HV10 (§4.2.2)${p.impact ? '' : ' – <b>PQR chưa có va đập</b>'}${conf('W-TEST')}</div>`
      : `<div>Dải áp dụng</div><div>Ứng dụng chưa có dải số cho ${esc(p.std)}. Kỹ sư đối chiếu bảng biến số cốt yếu (${fm === 'API' ? 'API 1104' : 'DNV-ST-F101 Appendix C'}).${conf(fm === 'API' ? 'P-API' : 'P-F101')}</div>${fm === 'F101' ? '<div>AUT</div><div>Kiểm tra siêu âm tự động mối hàn vòng: DNV-RP-F118 (chứng nhận hệ thống AUT, không phải quy trình hàn).</div>' : ''}`;
    return `<h1>${fm === 'IACS' ? 'WPQR' : 'PQR'} ${esc(p.pqrNo)} – Rev ${esc(p.rev)} ${stBadge(p.status)} ${p.sample ? SAMPLE : ''}</h1>
    ${workflowBar(p, 'pqr', miss.length === 0, miss.length ? 'Thiếu biến số: ' + miss.join(', ') : '')}
    <div class="bar"><button class="btn" id="prt">In / Lưu PDF</button><button class="btn" id="dcx">Xuất Word</button><a class="btn" href="#/pqr">← Danh sách</a></div>
    ${miss.length ? `<div class="err"><b>Thiếu thông tin – chỉ ở trạng thái nháp:</b><ul>${miss.map(m => '<li>' + esc(m) + '</li>').join('')}</ul></div>` : ''}
    <div class="box"><h2 style="margin-top:0">Phạm vi chứng nhận suy ra (đề xuất – kỹ sư kiểm tra)</h2><div class="kv">
      <div>Tiêu chuẩn</div><div>${esc(sd.name || p.std)}${sd.note ? `<br><span class="mu">${esc(sd.note)}</span>` : ''}</div>
      <div>Đăng kiểm</div><div>${soc ? esc(soc.code + ' – ' + soc.doc) : '—'}</div>${range}
      <div>PWHT</div><div>${esc(C.pwhtName(p.pwht))}</div></div></div>
    <div class="box"><h2 style="margin-top:0">Dữ liệu</h2><div class="kv">
      <div>Ngày hàn</div><div>${esc(p.date)}</div><div>Liên kết / dạng</div><div>${esc(p.jointType)} – ${esc(p.form)} ${p.od ? 'OD ' + esc(p.od) + ' mm' : ''}</div>
      <div>Cấp thép / mác</div><div>${esc(p.grade)}</div><div>T mẫu</div><div>${n2(p.T)} mm${p.singleRun ? ' (một lượt)' : ''}</div><div>Vị trí</div><div>${esc(p.position)} ${p.uphill ? '(đứng lên)' : ''}</div>
      <div>Preheat / giữa lớp</div><div>${n2(p.preheat)} / ${n2(p.interpass)} °C</div><div>Va đập</div><div>${p.impact ? 'Có, ' + n2(p.impactTemp) + ' °C' : 'Không'}</div>
      <div>Kết quả thử</div><div>${esc(p.tests)}</div><div>Ghi chú</div><div>${esc(p.note)}</div>
      <div>Người lập / duyệt</div><div>${esc(p.createdBy || '')} / ${esc(p.issuedBy || '')} ${p.issuedAt ? fmtDate(p.issuedAt) : ''}</div></div>
      ${procTable(p.processes)}<h3>Đính kèm</h3>${attList(p, false)}</div>${historyBox(p)}`;
  }
  function pqrView(p) {
    const fm = C.fam(p.std); if (fm !== 'ASME' && fm !== 'AWS' && fm !== 'ISO') return pqrViewClass(p, fm);
    const rg = C.thicknessRange(p.T, p.impact); const miss = C.missingEssentials(p); const R = rules();
    const conf = id => (R.find(r => r.id === id) || {}).confirmed ? '' : ' ' + CONF;
    return `<h1>PQR ${esc(p.pqrNo)} – Rev ${esc(p.rev)} ${stBadge(p.status)} ${p.sample ? SAMPLE : ''}</h1>
    ${workflowBar(p, 'pqr', miss.length === 0, miss.length ? 'Thiếu biến số cốt yếu: ' + miss.join(', ') : '')}
    <div class="bar"><button class="btn" id="prt">In / Lưu PDF</button><button class="btn" id="dcx">Xuất Word</button><a class="btn" href="#/pqr">← Danh sách</a></div>
    ${miss.length ? `<div class="err"><b>Thiếu biến số cốt yếu (QW-200.2) – PQR chỉ ở trạng thái nháp, không dùng để hỗ trợ WPS:</b><ul>${miss.map(m => '<li>' + esc(m) + '</li>').join('')}</ul></div>` : ''}
    <div class="box"><h2 style="margin-top:0">Dải áp dụng suy ra (đề xuất – kỹ sư kiểm tra)</h2><div class="kv">
      <div>Chiều dày kim loại cơ bản</div><div>${rg ? `${n2(rg.min)} – ${n2(rg.max)} mm (ASME IX ${rg.clauses.join(', ')})${conf('R-THK')}` : '—'}</div>
      ${(p.processes || []).map(x => `<div>t đắp tối đa ${esc(x.code)}</div><div>${n2(C.depositMax(x.t, p.T))} mm (QW-451.1, QW-404.30)${conf('R-DEP')}</div>`).join('')}
      <div>Vật liệu cơ bản</div><div>P-No. ${esc(p.bm1 && p.bm1.pno)} + P-No. ${esc(p.bm2 && p.bm2.pno)}${p.impact ? `, Group ${esc(p.bm1 && p.bm1.gno)}/${esc(p.bm2 && p.bm2.gno)} (QW-403.5)` : ''} (QW-403.11, QW-424.1)${conf('R-PNO')}</div>
      <div>Preheat</div><div>${(+p.preheat || 0) - 55 > 0 ? `≥ ${n2((+p.preheat || 0) - 55)} °C` : 'PQR không đặt giới hạn dưới có nghĩa (' + n2(p.preheat) + ' − 55 °C ≤ 0); áp dụng preheat tối thiểu của tiêu chuẩn sản phẩm/spec khách hàng'} (giảm tối đa 55 °C so với PQR, QW-406.1)${conf('R-PRE')}</div>
      <div>PWHT</div><div>${esc(C.pwhtName(p.pwht))} (QW-407.1)${conf('R-PWHT')}</div>
      ${p.impact ? `<div>Nhiệt lượng (va đập)</div><div>${(p.processes || []).map(x => `${esc(x.code)} ≤ ${n2(x.heatInput)} kJ/mm`).join('; ')} (QW-409.1)${conf('R-HI')}</div><div>Giữa lớp (va đập)</div><div>≤ ${n2((+p.interpass || 0) + 55)} °C (QW-406.3)${conf('R-IP')}</div>` : ''}
    </div></div>
    <div class="box"><h2 style="margin-top:0">Dữ liệu PQR</h2><div class="kv">
      <div>Tiêu chuẩn</div><div>${esc(p.std)}</div><div>Ngày hàn</div><div>${esc(p.date)}</div><div>pWPS</div><div>${esc(p.wpsRef)}</div><div>Liên kết / dạng</div><div>${esc(p.jointType)} – ${esc(p.form)} ${p.od ? 'OD ' + esc(p.od) + ' mm' : ''}</div>
      <div>Vật liệu 1</div><div>${esc(p.bm1 && p.bm1.spec)} – P${esc(p.bm1 && p.bm1.pno)} G${esc(p.bm1 && p.bm1.gno)}</div><div>Vật liệu 2</div><div>${esc(p.bm2 && p.bm2.spec)} – P${esc(p.bm2 && p.bm2.pno)} G${esc(p.bm2 && p.bm2.gno)}</div>
      <div>T mẫu</div><div>${n2(p.T)} mm</div><div>Vị trí</div><div>${esc(p.position)} ${p.uphill ? '(đứng lên)' : ''}</div><div>Preheat / giữa lớp</div><div>${n2(p.preheat)} / ${n2(p.interpass)} °C</div>
      <div>PWHT</div><div>${esc(C.pwhtName(p.pwht))} ${esc(p.pwhtTemp)} ${p.pwhtTime ? esc(p.pwhtTime) + ' h' : ''}</div><div>Va đập</div><div>${p.impact ? 'Có, ' + n2(p.impactTemp) + ' °C' : 'Không'}</div>
      <div>Kết quả thử</div><div>${esc(p.tests)}</div><div>Ghi chú</div><div>${esc(p.note)}</div>
      <div>Người lập / duyệt</div><div>${esc(p.createdBy || '')} / ${esc(p.issuedBy || '')} ${p.issuedAt ? fmtDate(p.issuedAt) : ''}</div></div>
      ${procTable(p.processes)}
      <h3>Đính kèm</h3>${attList(p, false)}</div>${historyBox(p)}`;
  }
  function procTable(ps) {
    return `<div class="scroll"><table><tr><th>Quá trình</th><th>t (mm)</th><th>F-No.</th><th>A-No.</th><th>SFA</th><th>AWS</th><th>Ø (mm)</th><th>Khí</th><th>Dòng/cực</th><th>I (A)</th><th>U (V)</th><th>v (mm/ph)</th><th>Q (kJ/mm)</th></tr>${(ps || []).map(x =>
      `<tr><td>${esc(x.code)}</td><td>${esc(x.t)}</td><td>${esc(x.fno)}</td><td>${esc(x.ano)}</td><td>${esc(x.sfa)}</td><td>${esc(x.aws)}</td><td>${esc(x.dia)}</td><td>${esc(x.gas)} ${x.gasFlow ? esc(x.gasFlow) + ' L/ph' : ''}</td><td>${esc(x.current)} ${esc(x.polarity)}</td><td>${esc(x.amps)}</td><td>${esc(x.volts)}</td><td>${esc(x.speed)}</td><td>${esc(x.heatInput)}</td></tr>`).join('')}</table></div>`;
  }
  function pqrImport() {
    return `<h1>Nhập nhiều PQR từ Excel/CSV</h1><div class="box"><ol><li>Tải tệp mẫu, mở bằng Excel, điền mỗi PQR một dòng (tối đa 2 quá trình/PQR).</li><li>Lưu dạng CSV (UTF-8) rồi chọn tệp ở dưới.</li><li>Dòng lỗi sẽ bị bỏ qua và báo số dòng; PQR thiếu biến số cốt yếu được nhập ở trạng thái nháp.</li></ol>
    <div class="bar"><button class="btn" id="tpl">Tải tệp mẫu CSV</button> <input type="file" id="csv" accept=".csv,text/csv" style="width:auto"></div><div id="impres"></div></div>`;
  }
  function bindPqrImport() {
    $('#tpl').onclick = () => download('mau-nhap-PQR.csv', IO.pqrTemplate(), 'text/csv');
    $('#csv').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = async () => {
      const res = IO.importPQRs(r.result, S.pqrs.map(p => p.pqrNo));
      res.items.forEach(it => { delete it._line; it.id = uid('pqr'); it.status = 'draft'; it.createdBy = me().name; it.createdById = me().id; it.createdTitle = me().title || ''; it.complete = C.missingEssentials(it).length === 0; hist(it, 'Nhập từ CSV', f.name); S.pqrs.push(it); });
      await save();
      $('#impres').innerHTML = `<div class="okbox">Đã nhập ${res.items.length} PQR (trạng thái nháp, cần gửi duyệt).</div>` + (res.errors.length ? `<div class="err"><b>${res.errors.length} dòng lỗi, không nhập:</b><ul>${res.errors.map(x => `<li>Dòng ${x.line}: ${esc(x.msg)}</li>`).join('')}</ul></div>` : '') + '<a class="btn" href="#/pqr">Xem kho PQR</a>';
    }; r.readAsText(f, 'utf-8'); };
  }

  // ---------- Yêu cầu dự án ----------
  function reqList() {
    return `<h1>Yêu cầu dự án</h1><div class="bar"><a class="btn pri" href="#/req/new">+ Nhập yêu cầu</a></div><div class="box scroll"><table><tr><th>Dự án</th><th>Khách hàng</th><th>Tiêu chuẩn</th><th>Vật liệu</th><th>T (mm)</th><th>Quá trình</th><th>PQR đáp ứng${rules().some(r => !r.confirmed) ? '<br>' + CONF : ''}</th></tr>
    ${S.reqs.map(r => { const m = C.matchAll(r, usablePqrs(), rules()).filter(x => x.res.summary === 'pass').length; return `<tr class="click" data-href="#/req/${r.id}"><td><b>${esc(r.name)}</b> ${r.sample ? SAMPLE : ''}</td><td>${esc(r.customer)}</td><td>${esc(r.std)}</td><td>${esc(r.bm1 && r.bm1.spec)} P${esc(r.bm1 && r.bm1.pno)}</td><td>${n2(r.T)}</td><td>${(r.processes || []).map(x => esc(x.code)).join(' + ')}</td><td>${m ? `<span class="b pass">${m}</span>` : '<span class="b fail">0</span>'}</td></tr>`; }).join('') || '<tr><td colspan="7" class="mu">Chưa có yêu cầu.</td></tr>'}</table></div>`;
  }
  const usablePqrs = () => S.pqrs.filter(p => p.status !== 'superseded' && p.status !== 'draft' || (p.status === 'draft' && C.missingEssentials(p).length === 0));
  function reqForm(r) {
    return `<h1>${r.id ? 'Sửa yêu cầu' : 'Nhập yêu cầu dự án'}</h1><form id="frm" class="box">
    <fieldset><legend>Dự án</legend><div class="fg">${F(r, 'Tên dự án / hạng mục', 'name', { req: true })}${F(r, 'Khách hàng', 'customer')}${F(r, 'Tiêu chuẩn', 'std', { options: STD_OPTS, blank: false })}${F(r, 'Spec khách hàng', 'spec')}${F(r, 'Điều kiện làm việc', 'service', { ph: 'Nhiệt độ, áp suất, môi chất…' })}</div></fieldset>
    ${classFields(r, 'req')}${bmFields(r, 'bm1', 'Vật liệu cơ bản 1')}${bmFields(r, 'bm2', 'Vật liệu cơ bản 2')}
    <fieldset><legend>Liên kết và nhiệt</legend><div class="fg">${F(r, 'Chiều dày T (mm)', 'T', { type: 'num', req: true })}${F(r, 'Dạng', 'form', { options: ['Tấm', 'Ống'] })}${F(r, 'Đường kính ngoài (mm)', 'od', { type: 'num' })}${F(r, 'Kiểu liên kết', 'jointType')}${F(r, 'Vị trí hàn', 'position', { ph: '1G, 2G, 3G' })}${F(r, 'Có hàn đứng lên', 'uphill', { type: 'check' })}
      ${F(r, 'Preheat tối thiểu (°C)', 'preheat', { type: 'num', req: true })}${F(r, 'Nhiệt độ giữa lớp max (°C)', 'interpass', { type: 'num' })}${F(r, 'PWHT', 'pwht', { options: PWHT_OPTS, req: true })}${F(r, 'Yêu cầu va đập', 'impact', { type: 'check' })}${F(r, 'Nhiệt độ va đập (°C)', 'impactTemp', { type: 'num' })}</div></fieldset>
    <fieldset><legend>Quá trình hàn dự kiến</legend>${procRows(r, 'req')}</fieldset>
    ${F(r, 'Ghi chú', 'note', { type: 'area' })}<div id="frmmsg"></div>
    <div class="bar"><button type="button" class="btn pri" id="saveC">Lưu và tìm PQR</button><a class="btn" href="${r.id ? '#/req/' + r.id : '#/req'}">Huỷ</a></div></form>`;
  }
  function bindReqForm(r) {
    const root = $('#frm'); const cur = () => readForm(root, r); const rer = o => { render(reqForm(o)); bindReqForm(o); };
    bindProc(root, cur, rer);
    $('#saveC').onclick = async () => { const o = cur(); if (!o.name) return $('#frmmsg').innerHTML = '<div class="err">Phải nhập tên dự án.</div>';
      const isNew = !o.id; if (isNew) { o.id = uid('req'); o.createdBy = me().name; o.createdById = me().id; o.createdTitle = me().title || ''; S.reqs.push(o); } else S.reqs[S.reqs.findIndex(x => x.id === o.id)] = o;
      hist(o, isNew ? 'Tạo' : 'Sửa'); await save(); go('#/req/' + o.id); };
  }
  function reqView(r) {
    const R = rules(); const all = C.matchAll(r, usablePqrs(), R); const ok = all.filter(x => x.res.summary === 'pass'); const rm = C.missingRequirement(r);
    let combo = '';
    if ((r.processes || []).length > 1) {
      combo = `<h2>Kết hợp theo từng quá trình (QW-200.4)</h2><div class="box scroll"><table><tr><th>Quá trình</th><th>PQR đáp ứng riêng quá trình này</th></tr>${r.processes.map(rp => {
        const sub = { ...r, processes: [rp] }; const okp = all.filter(x => C.checkPQR(sub, x.pqr, R).summary === 'pass');
        return `<tr><td>${esc(rp.code)} (t = ${esc(rp.t || '?')} mm)</td><td>${okp.map(x => esc(x.pqr.pqrNo)).join(', ') || '<span class="b fail">Chưa có</span>'}</td></tr>`; }).join('')}</table></div>`;
    }
    const proposal = ok.length ? '' : `<div class="box"><h2 style="margin-top:0">Đề xuất PQR mới cần thực hiện</h2><p>Không PQR nào trong kho đáp ứng đủ. PQR mới cần chứng nhận tối thiểu các biến số sau (giá trị lấy từ yêu cầu dự án; thông số điện do kỹ sư lập pWPS):</p>
      <div class="kv"><div>Vật liệu</div><div>P-No. ${esc(r.bm1 && r.bm1.pno)} + P-No. ${esc(r.bm2 && r.bm2.pno)}${r.impact ? ' (Group ' + esc(r.bm1 && r.bm1.gno) + '/' + esc(r.bm2 && r.bm2.gno) + ')' : ''}</div>
      <div>Chiều dày mẫu</div><div>Chọn T mẫu sao cho dải QW-451.1${r.impact ? ' và QW-403.6' : ''} bao được ${n2(r.T)} mm – cần kỹ sư xác nhận</div>
      <div>Quá trình / vật liệu hàn</div><div>${(r.processes || []).map(x => `${esc(x.code)} F${esc(x.fno)} A${esc(x.ano)} ${esc(x.gas)}`).join('; ')}</div>
      <div>Nhiệt</div><div>Preheat PQR ≤ ${n2((+r.preheat || 0) + 55)} °C (để WPS dùng được ${n2(r.preheat)} °C, QW-406.1); PWHT (QW-407.1): ${esc(C.pwhtName(r.pwht))}${r.impact ? `; thử va đập ở ${n2(r.impactTemp)} °C` : ''}</div>
      <div>Lý do PQR gần nhất không đạt</div><div>${all[0] ? esc(all[0].pqr.pqrNo) + ': ' + all[0].res.rows.filter(x => x.status !== 'pass').map(x => esc(x.item + ' – ' + (x.note || C.pwhtName(''))) + ' (' + esc(x.clause) + ')').join('; ') : 'Kho PQR trống'}</div></div>${CONF}</div>`;
    return `<h1>${esc(r.name)} ${r.sample ? SAMPLE : ''}</h1><div class="bar"><button class="btn" id="edit">Sửa yêu cầu</button><a class="btn" href="#/bom/new?req=${r.id}">Dự toán vật tư</a><a class="btn" href="#/req">← Danh sách</a></div>
    <div class="box"><div class="kv"><div>Khách hàng / tiêu chuẩn</div><div>${esc(r.customer)} – ${esc(r.std)} ${esc(r.spec)}${r.society ? ' – đăng kiểm ' + esc(r.society) : ''}</div><div>Vật liệu</div><div>${r.grade ? 'Cấp thép/mác ' + esc(r.grade) + (C.fam(r.std) === 'ASME' ? ' – ' : '') : ''}${C.fam(r.std) === 'ASME' || !r.grade ? `${esc(r.bm1 && r.bm1.spec)} P${esc(r.bm1 && r.bm1.pno)} + ${esc(r.bm2 && r.bm2.spec)} P${esc(r.bm2 && r.bm2.pno)}` : ''}</div>
    <div>T / dạng</div><div>${n2(r.T)} mm – ${esc(r.form)} ${r.od ? 'OD ' + esc(r.od) : ''} – ${esc(r.jointType)}</div><div>Quá trình</div><div>${(r.processes || []).map(x => `${esc(x.code)} F${esc(x.fno)}/A${esc(x.ano)} ${x.t ? 't=' + esc(x.t) : ''}`).join(' + ')}</div>
    <div>Nhiệt</div><div>Preheat ${n2(r.preheat)} °C, giữa lớp ${n2(r.interpass)} °C, ${esc(C.pwhtName(r.pwht))}</div><div>Va đập</div><div>${r.impact ? 'Có, ' + n2(r.impactTemp) + ' °C' : 'Không'}</div></div>
    ${rm.length ? `<div class="err">Yêu cầu còn thiếu: ${rm.map(esc).join(', ')}</div>` : ''}</div>
    <h2>So khớp với kho PQR (${ok.length} PQR đáp ứng đủ / ${all.length} xét)</h2>
    <p class="mu">Chỉ xét PQR đủ biến số cốt yếu (ban hành, chờ duyệt hoặc nháp hoàn chỉnh). Đánh dấu PQR dùng để lập preWPS.</p>
    <div class="box scroll"><table><tr><th></th><th>PQR</th><th>Trạng thái</th><th>Kết quả</th><th>Lý do không đạt / thiếu</th><th></th></tr>${all.map((x, i) => `<tr><td><input type="checkbox" data-sel="${x.pqr.id}" ${x.res.summary === 'pass' && i === 0 ? 'checked' : ''}></td><td><a href="#/pqr/${x.pqr.id}">${esc(x.pqr.pqrNo)}</a> ${x.pqr.sample ? SAMPLE : ''}<br><span class="mu">${(x.pqr.processes || []).map(p => p.code).join('+')}, T ${n2(x.pqr.T)}</span></td><td>${stBadge(x.pqr.status)}</td><td>${resBadge(x.res.summary)}${x.res.needsConfirm ? '<br>' + CONF : ''}</td>
      <td>${x.res.rows.filter(y => y.status !== 'pass').map(y => `${esc(y.item)}: ${esc(y.note || y.status)} <span class="mu">(${esc(y.clause)})</span>`).join('<br>') || '—'}</td><td><button class="btn sm" data-det="${i}">Chi tiết</button></td></tr><tr id="det${i}" style="display:none"><td colspan="6">${checkTable(x.res)}</td></tr>`).join('') || '<tr><td colspan="6" class="mu">Kho PQR trống.</td></tr>'}</table></div>
    ${combo}${proposal}
    <div class="bar"><button class="btn pri" id="mkpwps">Lập preWPS từ PQR đã chọn</button></div>`;
  }
  function bindReqView(r) {
    $('#edit').onclick = () => { render(reqForm(clone(r))); bindReqForm(clone(r)); };
    document.querySelectorAll('[data-det]').forEach(b => b.onclick = () => { const e = $('#det' + b.dataset.det); e.style.display = e.style.display === 'none' ? '' : 'none'; });
    $('#mkpwps').onclick = async () => {
      const ids = [...document.querySelectorAll('[data-sel]:checked')].map(e => e.dataset.sel);
      const w = makeWps(r, ids, 'preWPS'); S.wpss.push(w); await save(); toast('Đã lập ' + w.wpsNo); go('#/wps/' + w.id);
    };
  }
  function makeWps(r, pqrIds, kind) {
    const pq = pqrIds.map(id => S.pqrs.find(p => p.id === id)).filter(Boolean);
    const w = { id: uid('wps'), kind, wpsNo: nextNo(kind === 'WPS' ? 'WPS' : 'pWPS'), rev: 0, status: 'draft', reqId: r.id, pqrIds, createdBy: me().name, createdById: me().id, createdTitle: me().title || '', date: new Date().toISOString().slice(0, 10),
      std: r.std || 'ASME IX', society: r.society, grade: r.grade, singleRun: r.singleRun, bm1: clone(r.bm1 || {}), bm2: clone(r.bm2 || {}), T: r.T, form: r.form, od: r.od, jointType: r.jointType, position: r.position, uphill: r.uphill,
      preheat: r.preheat, interpass: r.interpass, pwht: r.pwht, impact: r.impact, impactTemp: r.impactTemp,
      processes: (r.processes || []).map(rp => { const src = pq.find(p => (p.processes || []).some(x => x.code === rp.code)); const sp = src ? src.processes.find(x => x.code === rp.code) : {};
        return { code: rp.code, t: rp.t, fno: rp.fno || sp.fno, ano: rp.ano || sp.ano, gas: rp.gas || sp.gas || '', sfa: sp.sfa || '', aws: sp.aws || '', dia: sp.dia || '', gasFlow: sp.gasFlow || '', current: sp.current || '', polarity: sp.polarity || '', amps: sp.amps || '', volts: sp.volts || '', speed: sp.speed || '', heatInput: rp.heatInput || (r.impact ? sp.heatInput : '') || '', src: src ? src.pqrNo : '' }; }),
      tech: { bead: '', cleaning: 'Mài/chải sạch xỉ giữa các lớp', backGouging: '', note: '' } };
    hist(w, 'Tạo', 'Từ yêu cầu "' + r.name + '"' + (pq.length ? ', PQR: ' + pq.map(p => p.pqrNo).join(', ') : ''));
    return w;
  }

  // ---------- WPS ----------
  function wpsList() {
    return `<h1>preWPS / WPS</h1><p class="mu">preWPS lập từ trang Yêu cầu dự án. WPS lập từ preWPS hoặc trực tiếp từ PQR.</p><div class="bar"><a class="btn pri" href="#/wps/new">+ WPS từ PQR</a></div>
    <div class="box scroll"><table><tr><th>Số</th><th>Loại</th><th>Rev</th><th>Dự án</th><th>PQR hỗ trợ</th><th>Kiểm tra dải</th><th>Trạng thái</th></tr>${S.wpss.map(w => { const c = C.checkWPS(w, S.pqrs, rules()); const rq = S.reqs.find(x => x.id === w.reqId);
      return `<tr class="click" data-href="#/wps/${w.id}"><td><b>${esc(w.wpsNo)}</b></td><td>${esc(w.kind)}</td><td>${esc(w.rev)}</td><td>${esc(rq ? rq.name : '')}</td><td>${(w.pqrIds || []).map(id => esc((S.pqrs.find(p => p.id === id) || {}).pqrNo)).join(', ')}</td><td>${resBadge(c.summary)}</td><td>${stBadge(w.status)}</td></tr>`; }).join('') || '<tr><td colspan="7" class="mu">Chưa có.</td></tr>'}</table></div>`;
  }
  function wpsNew() {
    return `<h1>Lập WPS trực tiếp từ PQR</h1><div class="box"><p>Chọn PQR (đã ban hành hoặc hoàn chỉnh). Thông số được chép từ PQR; kỹ sư sửa trong dải cho phép.</p>
    <label class="f"><span>PQR</span><select id="pq">${S.pqrs.filter(p => C.missingEssentials(p).length === 0 && p.status !== 'superseded').map(p => `<option value="${p.id}">${esc(p.pqrNo)} Rev ${esc(p.rev)} – ${(p.processes || []).map(x => x.code).join('+')} T${n2(p.T)} – ${STATUS[p.status]}</option>`).join('')}</select></label>
    <div class="bar"><button class="btn pri" id="mk">Lập WPS</button></div></div>`;
  }
  function bindWpsNew() {
    $('#mk').onclick = async () => { const p = S.pqrs.find(x => x.id === $('#pq').value); if (!p) return;
      const r = { id: '', name: 'PQR ' + p.pqrNo, ...clone(p), processes: p.processes.map(x => ({ code: x.code, t: '', fno: x.fno, ano: x.ano, gas: x.gas })) };
      const w = makeWps(r, [p.id], 'WPS'); w.reqId = ''; S.wpss.push(w); await save(); go('#/wps/' + w.id); };
  }
  function wpsForm(w) {
    const opts = S.pqrs.filter(p => p.status !== 'superseded').map(p => [p.id, `${p.pqrNo} Rev ${p.rev} (${(p.processes || []).map(x => x.code).join('+')}, T ${p.T})`]);
    return `<h1>Sửa ${esc(w.kind)} ${esc(w.wpsNo)}</h1><form id="frm" class="box">
    <fieldset><legend>Chung</legend><div class="fg">${F(w, 'Số WPS', 'wpsNo', { req: true })}${F(w, 'Ngày', 'date', { type: 'date' })}${F(w, 'Tiêu chuẩn', 'std', { options: STD_OPTS, blank: false })}${F(w, 'Kiểu liên kết', 'jointType')}${F(w, 'Dạng', 'form', { options: ['Tấm', 'Ống'] })}${F(w, 'Đường kính ngoài (mm)', 'od', { type: 'num' })}</div>
      <p class="f"><span class="mu">PQR hỗ trợ (giữ Ctrl để chọn nhiều)</span><select multiple id="pqrIds" size="${Math.min(6, opts.length || 1)}">${opts.map(([v, t]) => `<option value="${v}" ${(w.pqrIds || []).includes(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></p></fieldset>
    ${classFields(w, 'wps')}${bmFields(w, 'bm1', 'Vật liệu cơ bản 1')}${bmFields(w, 'bm2', 'Vật liệu cơ bản 2')}
    <fieldset><legend>Chiều dày, vị trí, nhiệt</legend><div class="fg">${F(w, 'Chiều dày áp dụng T (mm)', 'T', { type: 'num', req: true })}${F(w, 'Vị trí hàn', 'position')}${F(w, 'Hàn đứng lên', 'uphill', { type: 'check' })}${F(w, 'Preheat tối thiểu (°C)', 'preheat', { type: 'num', req: true })}${F(w, 'Giữa lớp max (°C)', 'interpass', { type: 'num' })}${F(w, 'PWHT', 'pwht', { options: PWHT_OPTS, req: true })}${F(w, 'Yêu cầu va đập', 'impact', { type: 'check' })}${F(w, 'Nhiệt độ va đập (°C)', 'impactTemp', { type: 'num' })}</div></fieldset>
    <fieldset><legend>Quá trình, vật liệu hàn, đặc tính điện</legend>${procRows(w, 'wps')}</fieldset>
    <fieldset><legend>Kỹ thuật (QW-410)</legend><div class="fg">${F(w, 'Đường hàn thẳng/lắc (Bead)', 'tech.bead')}${F(w, 'Làm sạch giữa lớp', 'tech.cleaning')}${F(w, 'Dũi chân (Back gouging)', 'tech.backGouging')}${F(w, 'Ghi chú kỹ thuật', 'tech.note', { type: 'area' })}</div></fieldset>
    <div id="frmmsg"></div><div class="bar"><button type="button" class="btn pri" id="saveC">Lưu và kiểm tra dải</button><a class="btn" href="#/wps/${w.id}">Huỷ</a></div></form>`;
  }
  function bindWpsForm(w) {
    const root = $('#frm'); const cur = () => { const o = readForm(root, w); o.pqrIds = [...$('#pqrIds').selectedOptions].map(x => x.value); return o; };
    const rer = o => { render(wpsForm(o)); bindWpsForm(o); }; bindProc(root, cur, rer);
    $('#saveC').onclick = async () => { const o = cur(); const i = S.wpss.findIndex(x => x.id === o.id); S.wpss[i] = o; const c = C.checkWPS(o, S.pqrs, rules());
      hist(o, 'Sửa', c.summary === 'pass' ? 'Trong dải PQR' : `Kiểm tra: ${c.rows.filter(r => r.status !== 'pass').length} mục chưa đạt`); await save(); go('#/wps/' + o.id); };
  }
  function wpsView(w) {
    const c = C.checkWPS(w, S.pqrs, rules()); const rq = S.reqs.find(x => x.id === w.reqId);
    const why = c.summary === 'pass' ? '' : c.rows.filter(r => r.status !== 'pass').map(r => r.item + ' – ' + (r.note || STATUS[r.status] || r.status)).join('; ');
    return `<h1>${esc(w.kind)} ${esc(w.wpsNo)} – Rev ${esc(w.rev)} ${stBadge(w.status)}</h1>
    ${workflowBar(w, 'wps', c.summary === 'pass', why)}
    <div class="bar"><button class="btn" id="prt">In / Lưu PDF</button><button class="btn" id="dcx">Xuất Word</button>${w.kind === 'preWPS' ? '<button class="btn" id="towps">Chuyển thành WPS</button>' : ''}<a class="btn" href="#/wps">← Danh sách</a></div>
    <div class="box"><h2 style="margin-top:0">Kiểm tra dải áp dụng so với PQR hỗ trợ ${resBadge(c.summary)} ${c.needsConfirm ? CONF : ''}</h2>${c.summary === 'fail' ? '<div class="err">Có giá trị ngoài dải PQR – không gửi duyệt được. Sửa WPS hoặc chọn/lập PQR khác.</div>' : ''}${checkTable(c)}</div>
    <div class="box"><h2 style="margin-top:0">Nội dung</h2><div class="kv"><div>Dự án</div><div>${rq ? `<a href="#/req/${rq.id}">${esc(rq.name)}</a>` : '—'}</div><div>PQR hỗ trợ</div><div>${(w.pqrIds || []).map(id => { const p = S.pqrs.find(x => x.id === id); return p ? `<a href="#/pqr/${p.id}">${esc(p.pqrNo)} Rev ${esc(p.rev)}</a> ${stBadge(p.status)}` : ''; }).join(', ') || '—'}</div>
    <div>Vật liệu</div><div>${w.grade ? esc(w.grade) + (w.society ? ' (' + esc(w.society) + ')' : '') + ' – ' : ''}${esc(w.bm1 && w.bm1.spec)} P${esc(w.bm1 && w.bm1.pno)} + ${esc(w.bm2 && w.bm2.spec)} P${esc(w.bm2 && w.bm2.pno)}</div><div>T áp dụng</div><div>${n2(w.T)} mm</div><div>Vị trí</div><div>${esc(w.position)}</div>
    <div>Nhiệt</div><div>Preheat ≥ ${n2(w.preheat)} °C; giữa lớp ≤ ${n2(w.interpass)} °C; ${esc(C.pwhtName(w.pwht))}</div><div>Kỹ thuật</div><div>${esc([w.tech && w.tech.bead, w.tech && w.tech.cleaning, w.tech && w.tech.backGouging, w.tech && w.tech.note].filter(Boolean).join('; '))}</div>
    <div>Người lập / duyệt</div><div>${esc(w.createdBy)} / ${esc(w.issuedBy || '')} ${w.issuedAt ? fmtDate(w.issuedAt) : ''}</div></div>${procTable(w.processes)}
    <p class="mu">Thông số điện chép từ PQR (cột nguồn: ${(w.processes || []).map(p => esc(p.code + ' ← ' + (p.src || '—'))).join('; ')}). Kỹ sư đặt dải WPS phù hợp.</p></div>${historyBox(w)}`;
  }

  // ---------- In / Word ----------
  function docSections(d, kind) {
    const isW = kind === 'wps'; const pq = isW ? (d.pqrIds || []).map(id => S.pqrs.find(p => p.id === id)).filter(Boolean) : [];
    const c = isW ? C.checkWPS(d, S.pqrs, rules()) : null;
    const status = d.status === 'issued' ? 'BAN HÀNH' : 'BẢN NHÁP – CHƯA BAN HÀNH';
    const title = isW ? (d.kind === 'preWPS' ? 'ĐẶC TẢ QUY TRÌNH HÀN SƠ BỘ (preWPS)' : 'ĐẶC TẢ QUY TRÌNH HÀN (WPS)') : 'BIÊN BẢN CHẤP NHẬN QUY TRÌNH HÀN (PQR)';
    const fmD = C.fam(d.std); const soc = C.SOCIETIES.find(x => x.code === d.society);
    const form = fmD !== 'ASME' && fmD !== 'AWS' && fmD !== 'ISO' ? `Theo ${d.std}${soc ? ' – đăng kiểm ' + soc.code : ''} (mẫu tạm theo bố cục QW-48x, chờ mẫu PHATECO/mẫu của đăng kiểm)` : (isW ? 'Theo bố cục ASME IX QW-482 (mẫu tạm, chờ mẫu PHATECO)' : 'Theo bố cục ASME IX QW-483 (mẫu tạm, chờ mẫu PHATECO)');
    const S2 = [];
    S2.push({ head: true, rows: [[S.settings.company, title], [`Số: ${isW ? d.wpsNo : d.pqrNo}   Rev: ${d.rev}`, `Ngày: ${d.date || ''}   Trạng thái: ${status}`], [isW ? 'PQR hỗ trợ: ' + (pq.map(p => p.pqrNo + ' Rev ' + p.rev).join(', ') || '—') : 'pWPS: ' + (d.wpsRef || ''), form]] });
    S2.push({ h: 'Liên kết (QW-402)', rows: [['Kiểu liên kết', d.jointType || ''], ['Dạng', `${d.form || ''} ${d.od ? 'OD ' + d.od + ' mm' : ''}`]] });
    const rg = !isW ? C.qualifiedRange(d) : null;
    S2.push({ h: 'Vật liệu cơ bản (QW-403)', rows: [...(d.grade || d.society ? [['Cấp thép / mác – đăng kiểm', `${d.grade || ''}${soc ? ' – ' + soc.code + ' (' + soc.doc + ')' : ''}`]] : []), ['Vật liệu 1', `${(d.bm1 || {}).spec || ''}  P-No. ${(d.bm1 || {}).pno || ''}  Group ${(d.bm1 || {}).gno || ''}`], ['Vật liệu 2', `${(d.bm2 || {}).spec || ''}  P-No. ${(d.bm2 || {}).pno || ''}  Group ${(d.bm2 || {}).gno || ''}`],
      [isW ? 'Chiều dày áp dụng T' : 'Chiều dày mẫu T', `${d.T} mm` + (rg ? `  → dải chứng nhận ${rg.min}–${rg.max} mm (${rg.clauses.join(', ')})` : '')],
      ...(isW ? [['Dải chiều dày được chứng nhận', pq.map(p => { const r2 = C.fam(p.std) === 'IACS' ? C.w28Range(p.T, p.singleRun) : C.thicknessRange(p.T, d.impact); return r2 ? `${p.pqrNo}: ${r2.min}–${r2.max} mm (${C.fam(p.std) === 'IACS' ? '' : 'ASME IX '}${r2.clauses.join(', ')})` : `${p.pqrNo}: kỹ sư xác định`; }).join('; ') + (rules().find(r => r.id === 'R-THK').confirmed ? '' : ' – cần kỹ sư xác nhận')]] : [])] });
    S2.push({ h: 'Vị trí (QW-405) – Nhiệt (QW-406, QW-407)', rows: [['Vị trí hàn', `${d.position || ''}${d.uphill ? ' – đứng lên' : ''}`], ['Preheat tối thiểu', `${d.preheat} °C`], ['Nhiệt độ giữa lớp tối đa', d.interpass !== '' && d.interpass !== undefined ? d.interpass + ' °C' : ''], ['PWHT', `${C.pwhtName(d.pwht)} ${d.pwhtTemp || ''} ${d.pwhtTime ? d.pwhtTime + ' h' : ''}`], ['Va đập', d.impact ? 'Có, ' + d.impactTemp + ' °C' : 'Không']] });
    S2.push({ h: 'Quá trình, vật liệu hàn (QW-404), khí (QW-408), đặc tính điện (QW-409)', table: [['Quá trình', 't max (mm)', 'F-No.', 'A-No.', 'SFA / AWS', 'Ø (mm)', 'Khí / L/ph', 'Dòng / cực', 'I (A)', 'U (V)', 'v (mm/ph)', 'Q (kJ/mm)'],
      ...(d.processes || []).map(x => [x.code, isW ? (x.t || d.T) : x.t, x.fno, x.ano, `${x.sfa || ''} ${x.aws || ''}`, x.dia, `${x.gas || ''} ${x.gasFlow || ''}`, `${x.current || ''} ${x.polarity || ''}`, x.amps, x.volts, x.speed, x.heatInput])].map(r => r.map(v => v === undefined || v === null ? '' : String(v))) });
    if (isW) S2.push({ h: 'Kỹ thuật (QW-410)', rows: [['Đường hàn', (d.tech || {}).bead || ''], ['Làm sạch', (d.tech || {}).cleaning || ''], ['Dũi chân', (d.tech || {}).backGouging || ''], ['Ghi chú', (d.tech || {}).note || '']] });
    else S2.push({ h: 'Kết quả thử (QW-150 … QW-190)', rows: [['Tóm tắt', d.tests || ''], ['Tệp đính kèm', (d.attachments || []).map(a => a.name).join(', ')]] });
    if (isW) S2.push({ h: 'Kiểm tra dải áp dụng so với PQR (do ứng dụng đề xuất)', table: [['Biến số', 'WPS', 'PQR', 'Kết quả', 'Điều khoản'], ...c.rows.map(r => [r.item, String(r.req), String(r.pqr), { pass: 'Đạt', fail: 'KHÔNG ĐẠT', missing: 'Thiếu' }[r.status] + (r.confirm ? ' – cần KS xác nhận' : ''), (r.std || 'ASME IX') + ' ' + r.clause])] });
    S2.push({ h: 'Phê duyệt', table: [['', 'Người lập', 'Người duyệt'], ['Họ tên', d.createdBy || '', d.issuedBy || ''], ['Chức danh', d.createdTitle || '', d.issuedTitle || ''], ['Ngày', d.history && d.history[0] ? new Date(d.history[0].at).toLocaleDateString('vi-VN') : (d.date || ''), d.issuedAt ? new Date(d.issuedAt).toLocaleDateString('vi-VN') : ''], ['Chữ ký', '', '']] });
    const notes = [];
    if (d.status !== 'issued') notes.push('Tài liệu chưa được người có thẩm quyền duyệt – không dùng cho sản xuất.');
    if (rules().some(r => !r.confirmed)) notes.push('Một số quy tắc kiểm tra dải chưa được kỹ sư đối chiếu với bản tiêu chuẩn – cần kỹ sư xác nhận.');
    if (d.sample) notes.push('DỮ LIỆU MẪU – không phải tài liệu thật.');
    return { sections: S2, notes, name: (isW ? d.wpsNo : d.pqrNo) + '_Rev' + d.rev };
  }
  function printDoc(d, kind) {
    const { sections, notes } = docSections(d, kind);
    let h = '';
    sections.forEach(s => {
      if (s.head) { h += `<table><tr><td style="width:45%">${S.settings.logo ? `<img src="${S.settings.logo}" style="max-height:40px"><br>` : ''}<b>${esc(s.rows[0][0])}</b></td><td><h1>${esc(s.rows[0][1])}</h1></td></tr>${s.rows.slice(1).map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`; return; }
      h += `<h2>${esc(s.h)}</h2>`;
      if (s.rows) h += `<table>${s.rows.map(r => `<tr><th style="width:30%;text-align:left">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</table>`;
      if (s.table) h += `<table><tr>${s.table[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr>${s.table.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    });
    if (notes.length) h += `<p style="color:#a00;font-size:9pt">${notes.map(esc).join('<br>')}</p>`;
    if (EMBED) return uiAlert(EMBED_MSG); $('#print').innerHTML = h; window.print();
  }
  function wordDoc(d, kind) {
    const { sections, notes, name } = docSections(d, kind); const blocks = [];
    sections.forEach(s => {
      if (s.head) { blocks.push({ table: s.rows.map((r, i) => i === 0 ? [{ t: r[0], bold: true }, { t: r[1], bold: true }] : r), widths: [1, 1.3] }); return; }
      blocks.push({ h: s.h, size: 20 });
      if (s.rows) blocks.push({ table: s.rows.map(r => [{ t: r[0], head: true }, r[1]]), widths: [1, 2.3] });
      if (s.table) blocks.push({ table: s.table, header: true });
    });
    notes.forEach(n => blocks.push({ p: n, color: 'AA0000', size: 16 }));
    download(name + '.docx', KSDocx.build(blocks), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }
  function download(name, data, type) { if (EMBED) return uiAlert(EMBED_MSG); const blob = data instanceof Blob ? data : new Blob([data], { type }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }

  // ---------- Vật tư ----------
  function bomList() {
    return `<h1>Dự toán vật tư hàn</h1><div class="bar"><a class="btn pri" href="#/bom/new">+ Dự toán mới</a></div><div class="box scroll"><table><tr><th>Tên</th><th>Số mối</th><th>Tổng vật liệu hàn cần mua (kg)${factors().confirmed ? '' : '<br>' + CONF}</th></tr>${S.boms.map(b => { const r = C.calcBOM(b.joints || [], { contingency: b.contingency === '' ? null : b.contingency / 100 }, factors());
      return `<tr class="click" data-href="#/bom/${b.id}"><td><b>${esc(b.name)}</b> ${b.sample ? SAMPLE : ''}</td><td>${(b.joints || []).length}</td><td>${n2(r.totals.reduce((a, t) => a + t.toBuy, 0))}</td></tr>`; }).join('') || '<tr><td colspan="3" class="mu">Chưa có.</td></tr>'}</table></div>`;
  }
  const JF = [['id', 'Mã', 60], ['desc', 'Mô tả', 130], ['type', 'Kiểu', 0], ['t', 't', 50], ['b', 'b', 45], ['c', 'c', 45], ['alpha', 'α/β°', 50], ['z', 'z', 45], ['reinf', 'Nhô mm²', 60], ['length', 'Dài m', 55], ['od', 'OD ống', 60], ['qty', 'SL', 45], ['material', 'Vật liệu', 0], ['process', 'Quá trình', 0], ['consumable', 'Vật liệu hàn', 120], ['pack', 'Quy cách kg', 55], ['depRate', 'Tốc độ đắp kg/h', 60], ['gasFlow', 'Khí L/ph', 55]];
  function bomPage(b) {
    const f = factors();
    const cell = (j, i, k, w) => {
      if (k === 'type') return `<select data-j="${i}.${k}">${C.JOINTS.map(x => `<option value="${x.code}" ${j.type === x.code ? 'selected' : ''}>${x.code}</option>`).join('')}</select>`;
      if (k === 'material') return `<select data-j="${i}.${k}">${Object.keys(f.density).map(x => `<option ${j.material === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
      if (k === 'process') return `<select data-j="${i}.${k}">${Object.keys(f.efficiency).map(x => `<option ${j.process === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
      return `<input data-j="${i}.${k}" value="${esc(j[k])}" style="width:${w}px">`;
    };
    return `<h1>Dự toán vật tư: ${esc(b.name)} ${b.sample ? SAMPLE : ''}</h1>
    <div class="box"><div class="fg"><label class="f"><span>Tên dự toán</span><input id="bname" value="${esc(b.name)}"></label><label class="f"><span>Dự án</span><select id="breq"><option value="">—</option>${S.reqs.map(r => `<option value="${r.id}" ${b.reqId === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>
    <label class="f"><span>Dự phòng mua thêm (%) – trống = ${n2(f.contingency * 100)}% mặc định</span><input id="bcont" value="${esc(b.contingency)}" inputmode="decimal"></label></div>
    <p class="mu">Kiểu: ${C.JOINTS.map(x => `<b>${x.code}</b> ${esc(x.name)}`).join('; ')}. Đơn vị mm. Nhập <b>Dài</b> (m) cho mối thẳng hoặc <b>OD ống</b> (mm) cho mối vòng; SL = số mối. Góc: α (V, X) là góc rãnh tổng; β (HV) là góc vát một mép.</p></div>
    <div class="box scroll"><table id="jt"><tr>${JF.map(x => `<th>${x[1]}</th>`).join('')}<th></th></tr>${(b.joints || []).map((j, i) => `<tr>${JF.map(([k, , w]) => `<td>${cell(j, i, k, w)}</td>`).join('')}<td><button class="btn sm danger" data-deljoint="${i}">×</button></td></tr>`).join('')}</table>
    <div class="bar"><button class="btn" id="addj">+ Thêm mối</button><button class="btn" id="calc">Tính lại</button><button class="btn pri" id="bsave">Lưu</button><button class="btn" id="bimp">Nhập CSV</button><input type="file" id="bfile" accept=".csv" style="display:none"><button class="btn" id="bexp">Xuất Excel (CSV)</button><button class="btn" id="bprt">In / PDF</button>${b.id && !b.sample ? '' : ''}<button class="btn danger" id="bdel">Xoá dự toán</button></div></div>
    <div id="bres"></div>`;
  }
  function bomResult(b) {
    const f = factors(); const r = C.calcBOM(b.joints || [], { contingency: b.contingency === '' || b.contingency === undefined ? null : b.contingency / 100 }, f);
    const conf = f.confirmed ? '' : CONF;
    return `<h2>Kết quả theo mối</h2><div class="box scroll"><table><tr><th>Mã</th><th>Công thức tiết diện</th><th>Rãnh mm²</th><th>+Nhô</th><th>Tổng mm²</th><th>Chiều dài m</th><th>ρ g/cm³</th><th>Kim loại đắp kg</th><th>Hiệu suất</th><th>Tiêu thụ kg</th><th>Thuốc kg</th><th>Khí m³</th></tr>
    ${r.lines.map(({ j, r: x }) => `<tr><td>${esc(j.id)}</td><td class="mu">${esc(x.formula)}</td><td>${n2(x.grooveArea, 1)}</td><td>${n2(x.reinf, 1)}</td><td>${n2(x.area, 1)}</td><td>${n2(x.L, 3)} <span class="mu">(${esc(x.lengthHow)})</span></td><td>${n2(x.rho)}</td><td><b>${n2(x.deposited, 3)}</b></td><td>${n2(x.eff)}</td><td><b>${n2(x.consumed, 3)}</b></td><td>${x.flux ? n2(x.flux, 2) : ''}</td><td>${x.gas !== null ? n2(x.gas, 2) : '<span class="mu">cần tốc độ đắp</span>'}</td></tr>`).join('')}</table>
    <p class="mu">Kim loại đắp = tiết diện × chiều dài × ρ. Tiêu thụ = kim loại đắp ÷ hiệu suất đắp. Khí = lưu lượng × thời gian hồ quang (= kim loại đắp ÷ tốc độ đắp, chỉ tính khi nhập tốc độ đắp). Hệ số: ${esc(f.source)} ${conf}</p></div>
    <h2>Tổng hợp cần mua (dự phòng ${n2(r.contingency * 100)}%)</h2><div class="box scroll"><table><tr><th>Vật liệu hàn</th><th>Quá trình</th><th>Kim loại đắp kg</th><th>Tiêu thụ kg</th><th>Cần mua kg</th><th>Quy cách kg</th><th>Số đơn vị đóng gói</th><th>Mua (làm tròn) kg</th><th>Thuốc SAW kg</th><th>Khí m³</th></tr>
    ${r.totals.map(t => `<tr><td><b>${esc(t.consumable)}</b></td><td>${esc(t.process)}</td><td>${n2(t.deposited, 2)}</td><td>${n2(t.consumed, 2)}</td><td><b>${n2(t.toBuy, 2)}</b></td><td>${n2(t.pack)}</td><td>${t.packs === null ? '' : t.packs}</td><td><b>${t.toBuyRounded === null ? '' : n2(t.toBuyRounded)}</b></td><td>${t.fluxToBuy ? n2(t.fluxToBuy, 1) : ''}</td><td>${t.gas ? n2(t.gas, 2) : ''}</td></tr>`).join('')}</table></div>`;
  }
  function bindBom(b) {
    const readJ = () => { document.querySelectorAll('[data-j]').forEach(el => { const [i, k] = el.dataset.j.split('.'); const nk = ['t', 'b', 'c', 'alpha', 'z', 'reinf', 'length', 'od', 'qty', 'pack', 'depRate', 'gasFlow'];
      let v = el.value; if (nk.includes(k)) { v = v.trim() === '' ? '' : Number(v.replace(',', '.')); if (isNaN(v)) v = ''; } b.joints[+i][k] = v; });
      b.name = $('#bname').value; b.reqId = $('#breq').value; const c = $('#bcont').value.trim(); b.contingency = c === '' ? '' : Number(c.replace(',', '.')); };
    const upd = () => { readJ(); $('#bres').innerHTML = bomResult(b); };
    const rer = () => { render(bomPage(b)); bindBom(b); };
    $('#bres').innerHTML = bomResult(b);
    document.querySelectorAll('[data-j]').forEach(el => el.onchange = upd);
    $('#calc').onclick = upd;
    $('#addj').onclick = () => { readJ(); const last = b.joints[b.joints.length - 1] || {}; b.joints.push({ id: 'J' + (b.joints.length + 1), type: 'V', t: '', b: 2, c: 2, alpha: 60, reinf: '', length: '', qty: 1, material: last.material || 'Thép C-Mn', process: last.process || 'SMAW', consumable: last.consumable || '', pack: last.pack || '' }); rer(); };
    document.querySelectorAll('[data-deljoint]').forEach(x => x.onclick = () => { readJ(); b.joints.splice(+x.dataset.deljoint, 1); rer(); });
    $('#bsave').onclick = async () => { readJ(); const i = S.boms.findIndex(x => x.id === b.id); if (i < 0) S.boms.push(b); else S.boms[i] = b; hist(b, 'Lưu'); await save(); toast('Đã lưu dự toán'); if (location.hash !== '#/bom/' + b.id) go('#/bom/' + b.id); };
    $('#bdel').onclick = async () => { if (!await uiConfirm('Xoá dự toán này?')) return; S.boms = S.boms.filter(x => x.id !== b.id); await save(); go('#/bom'); };
    $('#bimp').onclick = () => $('#bfile').click();
    $('#bfile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { readJ(); const res = IO.importJoints(r.result); b.joints.push(...res.items); rer(); toast(`Nhập ${res.items.length} mối` + (res.errors.length ? `; lỗi: ${res.errors.map(x => 'dòng ' + x.line + ' ' + x.msg).join('; ')}` : ''), 7000); }; r.readAsText(f, 'utf-8'); };
    $('#bexp').onclick = () => { readJ(); const r = C.calcBOM(b.joints, { contingency: b.contingency === '' ? null : b.contingency / 100 }, factors());
      const rows = [['DỰ TOÁN VẬT TƯ HÀN', b.name], [], ['Mã', 'Mô tả', 'Kiểu', 't', 'b', 'c', 'góc', 'z', 'Nhô mm2', 'Tiết diện mm2', 'Chiều dài m', 'Vật liệu', 'Quá trình', 'Vật liệu hàn', 'Kim loại đắp kg', 'Hiệu suất', 'Tiêu thụ kg']];
      r.lines.forEach(({ j, r: x }) => rows.push([j.id, j.desc, j.type, j.t, j.b, j.c, j.alpha, j.z, x.reinf, x.area.toFixed(2), x.L.toFixed(3), j.material, j.process, j.consumable, x.deposited === null ? '' : x.deposited.toFixed(3), x.eff, x.consumed === null ? '' : x.consumed.toFixed(3)]));
      rows.push([], ['TỔNG HỢP', 'Dự phòng ' + (r.contingency * 100) + '%'], ['Vật liệu hàn', 'Quá trình', 'Kim loại đắp kg', 'Tiêu thụ kg', 'Cần mua kg', 'Quy cách kg', 'Số đơn vị', 'Mua làm tròn kg', 'Thuốc kg', 'Khí m3']);
      r.totals.forEach(t => rows.push([t.consumable, t.process, t.deposited.toFixed(2), t.consumed.toFixed(2), t.toBuy.toFixed(2), t.pack || '', t.packs === null ? '' : t.packs, t.toBuyRounded === null ? '' : t.toBuyRounded, t.fluxToBuy ? t.fluxToBuy.toFixed(1) : '', t.gas ? t.gas.toFixed(2) : '']));
      rows.push([], ['Hệ số: ' + factors().source + (factors().confirmed ? '' : ' – CẦN KỸ SƯ XÁC NHẬN')]);
      download((b.name || 'du-toan').replace(/[^\p{L}\p{N}_-]+/gu, '_') + '.csv', IO.toCSV(rows), 'text/csv'); };
    $('#bprt').onclick = () => { upd(); if (EMBED) return uiAlert(EMBED_MSG); $('#print').innerHTML = `<h1>${esc(S.settings.company)} – Dự toán vật tư hàn</h1><p>${esc(b.name)} – ${new Date().toLocaleDateString('vi-VN')}</p>` + $('#bres').innerHTML.replace(/<span class="b conf"[^>]*>[^<]*<\/span>/g, '<b>(Cần kỹ sư xác nhận)</b>'); window.print(); };
  }

  // ---------- Quy tắc ----------
  function pageRules() {
    const R = rules(); const f = factors(); const ap = isApprover();
    return `<h1>Quy tắc kỹ thuật và hệ số</h1><div class="warn">Bảng quy tắc ban đầu do AI soạn từ hiểu biết chung về ASME IX và bản IACS UR W28 (qua Classification Notes của IRS 7/2026), <b>chưa được đối chiếu với bản tiêu chuẩn PHATECO đang dùng</b>. Người duyệt (Trưởng phòng CNH) đối chiếu từng quy tắc với bản gốc rồi tích "Đã xác nhận". ${ap ? '' : 'Chọn người dùng có quyền duyệt để xác nhận.'}</div>
    <div class="box scroll"><table><tr><th>Mã</th><th>Điều khoản</th><th>Loại</th><th>Nội dung</th><th>Xác nhận</th></tr>${R.map(r => `<tr><td>${r.id}</td><td class="nowrap">${esc(r.std)} ${esc(r.clause)}<br><span class="mu">${esc(r.ed)}</span></td><td>${esc(r.cat)}</td><td><b>${esc(r.title)}</b><br>${esc(r.desc)}${r.src ? `<br><span class="b pass">Đã đối chiếu: ${esc(r.src)}</span>` : ''}</td><td class="nowrap"><label class="cb"><input type="checkbox" data-rule="${r.id}" ${r.confirmed ? 'checked' : ''} ${ap ? '' : 'disabled'}> Đã xác nhận</label>${r.confirmed ? `<span class="mu">${esc(r.by || '')}<br>${fmtDate(r.at)}</span>` : CONF}</td></tr>`).join('')}</table></div>
    <h2>Danh mục tiêu chuẩn và đăng kiểm</h2><div class="box scroll"><table><tr><th>Tiêu chuẩn</th><th>Phạm vi</th><th>Chứng chỉ thợ hàn</th><th>Ghi chú / nguồn</th></tr>${C.STANDARDS.map(x => `<tr><td><b>${esc(x.id)}</b><br><span class="mu">${esc(x.name)}</span></td><td>${esc(x.scope)}</td><td>${esc(x.welder)}</td><td>${esc(x.note || '')}${x.link ? ` <a href="${esc(x.link)}" target="_blank" rel="noopener">nguồn</a>` : ''} ${CONF}</td></tr>`).join('')}</table>
    <table><tr><th>Đăng kiểm</th><th>Quy phạm hàn tham chiếu</th></tr>${C.SOCIETIES.map(x => `<tr><td><b>${esc(x.code)}</b> – ${esc(x.name)}</td><td>${esc(x.doc)}${x.link ? ` <a href="${esc(x.link)}" target="_blank" rel="noopener">nguồn</a>` : ''}</td></tr>`).join('')}</table>
    <p class="mu">DNV, ABS, NK, LR, BV là thành viên IACS nên quy phạm hàn dựa trên UR W28; mỗi đăng kiểm có thể có yêu cầu bổ sung. VR không là thành viên IACS – áp dụng QCVN 21. Kỹ sư phải đối chiếu bản quy phạm hiện hành của đăng kiểm dự án.</p></div>
    <h2>IACS UR W28 – dải chiều dày (§5 Table 2)</h2><div class="box scroll"><table><tr><th>t mẫu (mm)</th><th>Nhiều lượt</th><th>Một lượt mỗi phía</th></tr><tr><td>3 &lt; t ≤ 12</td><td>3 – 2t</td><td>0,5t (≥ 3) – 1,3t</td></tr><tr><td>12 &lt; t ≤ 40</td><td>0,5t – 2t</td><td>0,5t – 1,1t</td></tr><tr><td>40 &lt; t ≤ 100</td><td>0,5t – 2t</td><td>0,7t – 1,1t</td></tr><tr><td>t &gt; 100</td><td>50 – 2t</td><td>—</td></tr></table>${CONF}</div>
    <h2>Bảng QW-451.1 dùng trong ứng dụng (mm, quy đổi từ inch)</h2><div class="box scroll"><table><tr><th>T mẫu PQR (mm)</th><th>T min chứng nhận</th><th>T max chứng nhận</th><th>t max (t &lt; 19 mm)</th><th>t max (t ≥ 19 mm)</th></tr>${C.QW451_1.map(r => `<tr><td>${r.Tfrom} ≤ T &lt; ${r.Tto > 1e8 ? '∞' : r.Tto}</td><td>${r.minT}</td><td>${r.maxT}</td><td>${r.tMax}</td><td>${r.tMaxThick || '2t'}</td></tr>`).join('')}</table><p class="mu">Khi có va đập: min T theo QW-403.6. Các trường hợp đặc biệt (GMAW ngắn mạch QW-403.10, mẫu thử dọc, hàn sửa…) chưa đưa vào – kỹ sư xem xét riêng.</p></div>
    <h2>Hệ số tính vật tư ${f.confirmed ? `<span class="b pass">Đã xác nhận – ${esc(f.confirmedBy || '')}</span>` : CONF}</h2><div class="box"><p class="mu">${esc(f.source)}</p><div class="fg" id="fac">
      ${Object.entries(f.density).map(([k, v]) => `<label class="f"><span>ρ ${esc(k)} (g/cm³)</span><input data-fd="${esc(k)}" value="${v}" ${ap ? '' : 'disabled'}></label>`).join('')}
      ${Object.entries(f.efficiency).map(([k, v]) => `<label class="f"><span>Hiệu suất đắp ${k}</span><input data-fe="${k}" value="${v}" ${ap ? '' : 'disabled'}></label>`).join('')}
      <label class="f"><span>Tỉ lệ thuốc/dây SAW</span><input id="ffl" value="${f.sawFluxRatio}" ${ap ? '' : 'disabled'}></label><label class="f"><span>Dự phòng mặc định (0,10 = 10%)</span><input id="fct" value="${f.contingency}" ${ap ? '' : 'disabled'}></label></div>
      ${ap ? `<div class="bar"><button class="btn pri" id="fsave">Lưu hệ số</button><label class="cb"><input type="checkbox" id="fconf" ${f.confirmed ? 'checked' : ''}> Đã đối chiếu, xác nhận hệ số</label></div>` : ''}</div>`;
  }
  function bindRules() {
    document.querySelectorAll('[data-rule]').forEach(cb => cb.onchange = async () => { S.rules[cb.dataset.rule] = cb.checked ? { confirmed: true, by: me().name, at: now() } : { confirmed: false }; await save(); route(); });
    const fs = $('#fsave'); if (fs) fs.onclick = async () => { const num = v => Number(String(v).replace(',', '.'));
      const o = { density: {}, efficiency: {} }; let bad = false;
      document.querySelectorAll('[data-fd]').forEach(e => { const v = num(e.value); if (!(v > 0)) bad = true; o.density[e.dataset.fd] = v; });
      document.querySelectorAll('[data-fe]').forEach(e => { const v = num(e.value); if (!(v > 0 && v <= 1)) bad = true; o.efficiency[e.dataset.fe] = v; });
      o.sawFluxRatio = num($('#ffl').value); o.contingency = num($('#fct').value);
      if (bad || !(o.sawFluxRatio >= 0) || !(o.contingency >= 0)) return toast('Giá trị không hợp lệ (hiệu suất trong 0–1)');
      o.confirmed = $('#fconf').checked; if (o.confirmed) { o.confirmedBy = me().name; o.confirmedAt = now(); }
      S.factors = o; await save(); toast('Đã lưu hệ số'); route(); };
  }

  // ---------- Cài đặt ----------
  function pageSettings() {
    const ap = isApprover() || me().role === 'admin';
    return `<h1>Cài đặt</h1><div class="box"><h2 style="margin-top:0">Công ty</h2><div class="fg"><label class="f"><span>Tên công ty (in trên tài liệu)</span><input id="cname" value="${esc(S.settings.company)}"></label><label class="f"><span>Địa chỉ</span><input id="caddr" value="${esc(S.settings.address)}"></label><label class="f"><span>Logo</span><input type="file" id="clogo" accept="image/*"></label></div>${S.settings.logo ? `<img src="${S.settings.logo}" style="max-height:50px">` : ''}<div class="bar"><button class="btn pri" id="csave">Lưu</button></div></div>
    <div class="box"><h2 style="margin-top:0">Người dùng</h2><p class="mu">Vai trò: <b>Ks CNH</b> lập tài liệu, <b>Trưởng phòng CNH</b> duyệt; người duyệt phải khác người lập. Khi đăng nhập bằng Google, ứng dụng chọn người dùng theo email. Chưa đăng nhập: chọn tên + mã PIN chỉ để ghi lịch sử, <b>không phải bảo mật thật</b>.</p>
    <div class="scroll"><table><tr><th>Họ tên</th><th>Email @phateco.com</th><th>Chức danh</th><th>Vai trò</th><th>PIN</th><th></th></tr>${S.settings.users.map((u, i) => `<tr><td><input data-u="${i}.name" value="${esc(u.name)}"></td><td><input data-u="${i}.email" value="${esc(u.email || '')}" placeholder="ten@phateco.com"></td><td><input data-u="${i}.title" value="${esc(u.title)}"></td><td><select data-u="${i}.role">${Object.entries(ROLE).map(([v, t]) => `<option value="${v}" ${u.role === v ? 'selected' : ''}>${t}</option>`).join('')}</select></td><td><input data-u="${i}.pin" type="password" value="${esc(u.pin)}" style="width:80px"></td><td>${S.settings.users.length > 1 ? `<button class="btn sm danger" data-delu="${i}">Xoá</button>` : ''}</td></tr>`).join('')}</table></div>
    <div class="bar"><button class="btn" id="uadd">+ Thêm người dùng</button><button class="btn pri" id="usave" ${ap ? '' : 'disabled title="Chỉ người duyệt/quản trị"'}>Lưu người dùng</button></div></div>
    <div class="box"><h2 style="margin-top:0">Đăng nhập Google và lưu trên Drive</h2>
      <p>Đăng nhập bằng tài khoản <b>@phateco.com</b>; dữ liệu lưu vào thư mục <b>Ks Han PHATECO</b> trên Google Drive của chính người đăng nhập (tự lưu sau mỗi thay đổi). Ứng dụng chỉ xem được tệp do nó tạo.</p>
      ${window.KSCloud && KSCloud.user ? `<div class="okbox">Đang đăng nhập: ${esc(KSCloud.user.email)}</div>` : ''}
      <div class="fg"><label class="f"><span>Google OAuth Client ID (do quản trị nhập một lần)</span><input id="gcid" value="${esc((window.KSCloud && KSCloud.clientId) || '')}" placeholder="xxxx.apps.googleusercontent.com" ${ap ? '' : 'disabled'}></label></div>
      <div class="bar">${ap ? '<button class="btn" id="gsave">Lưu Client ID</button>' : ''}${window.KSCloud && KSCloud.clientId && !KSCloud.user ? '<button class="btn pri" id="glogin">Đăng nhập @phateco.com</button>' : ''}</div></div>
    <div class="box"><h2 style="margin-top:0">Thư mục dữ liệu chung của phòng (Drive công ty)</h2>
      <p>Cả phòng dùng chung một bộ dữ liệu trong một thư mục Drive công ty (nên là Drive dùng chung). Ai được chia sẻ thư mục đó và đăng nhập @phateco.com thì cùng xem, cùng sửa; ứng dụng tự gộp thay đổi và sao lưu mỗi ngày. Xem <a href="#/help">Hướng dẫn</a> mục 4–5.</p>
      ${window.KSCloud && KSCloud.sharedFolder ? `<div class="okbox">Đang dùng thư mục chung: <b>${esc(KSCloud.sharedName || KSCloud.sharedFolder)}</b> – <a href="https://drive.google.com/drive/folders/${esc(KSCloud.sharedFolder)}" target="_blank" rel="noopener">mở trên Drive ↗</a></div>` : '<p class="mu">Máy này đang dùng chế độ cá nhân.</p>'}
      <div class="fg"><label class="f"><span>Đường dẫn thư mục chung (…/drive/folders/…)</span><input id="shf" value="${esc(window.KSCloud && KSCloud.sharedFolder ? 'https://drive.google.com/drive/folders/' + KSCloud.sharedFolder : '')}" placeholder="https://drive.google.com/drive/folders/…"></label></div>
      <div class="bar"><button class="btn pri" id="shset">Dùng thư mục chung</button>${window.KSCloud && KSCloud.sharedFolder ? `<button class="btn" id="shlink">Sao chép link mời</button>${ap ? '<button class="btn" id="shtree">Tạo cây thư mục chuẩn</button>' : ''}<button class="btn danger" id="shoff">Về chế độ cá nhân</button>` : ''}</div><div id="shmsg"></div></div>
    <div class="box"><h2 style="margin-top:0">Trí tuệ nhân tạo Claude</h2>
      <p>Dùng để nhận xét bổ sung khi xem xét tài liệu. Khoá API chỉ lưu trong trình duyệt của máy này, không đồng bộ lên Drive, không nằm trong tệp sao lưu. <b>Khi dùng, văn bản tài liệu được gửi tới Anthropic</b> để xử lý.</p>
      <div class="fg"><label class="f"><span>Khoá API Claude (sk-ant-…)</span><input id="aikey" type="password" value="${esc((window.KSAI && KSAI.key) || '')}" placeholder="sk-ant-api03-…" autocomplete="off"></label><label class="f"><span>Mô hình</span><input disabled value="${esc((window.KSAI && KSAI.MODEL) || '')}"></label></div>
      <div class="bar"><button class="btn pri" id="aisave">Lưu khoá</button><button class="btn" id="aitest">Kiểm tra khoá</button><button class="btn danger" id="aidel">Xoá khoá</button><a class="btn" href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">Lấy khoá ở Claude Console ↗</a></div>
      <details><summary>Cách lấy khoá API</summary><ol><li>Mở <a href="https://console.anthropic.com" target="_blank" rel="noopener">console.anthropic.com</a>, đăng nhập bằng email công ty (tài khoản Console khác tài khoản Claude Team).</li><li>Billing: nạp tín dụng (trả trước) và đặt giới hạn chi tiêu hằng tháng.</li><li>API keys → Create key, đặt tên "Ks Han PHATECO" → sao chép khoá (chỉ hiện một lần).</li><li>Dán vào ô trên, bấm Lưu khoá rồi Kiểm tra khoá. Không gửi khoá qua email/chat.</li></ol></details>
      <div id="aimsg"></div></div>
    <div class="box"><h2 style="margin-top:0">Kho tri thức cho "Hỏi Ks Hàn PHATECO"</h2>
      <p>Gói kho (.json.gz) đóng gói từ tiêu chuẩn, giáo trình IWE và tài liệu PHATECO (có bản quyền – chỉ dùng nội bộ, không có trên web công khai). Lưu trên trình duyệt máy này. Ở chế độ dùng chung, ứng dụng tự tải gói mới từ Drive <i>00_Du-lieu-ung-dung/kho-tri-thuc</i>.</p>
      <div id="kbstat" class="mu">Đang đọc…</div>
      <div class="bar"><label class="btn pri">Nạp tệp kho (.json.gz)<input type="file" id="kbfile" accept=".gz,.json,application/gzip,application/json" multiple hidden></label>${window.KSCloud && KSCloud.sharedFolder ? '<button class="btn" id="kbsync">Cập nhật từ Drive chung</button>' : ''}<button class="btn danger" id="kbclear">Xoá kho trên máy này</button></div>
      <p class="mu">Tệp kho nằm ở máy anh Dũng: Tai-lieu-nguon\\_kho-tri-thuc (kho-co-ban ~2 MB; kho-mo-rong ~6 MB gồm ASME II/V/VIII/B31, nên nạp trên máy tính). Đóng gói lại: python3 Tai-lieu-nguon/_md_log/dung_kho_tri_thuc.py Tai-lieu-nguon. Trưởng phòng nạp tệp khi đang dùng thư mục chung thì tệp được tải lên Drive cho cả phòng.</p><div id="kbmsg"></div></div>
    <div class="box"><h2 style="margin-top:0">Sao lưu và khôi phục</h2><p>${window.KSCloud && KSCloud.user ? 'Dữ liệu đang được lưu trên Drive và trên máy này. Có thể sao lưu thêm' : 'Chưa đăng nhập: dữ liệu chỉ nằm trong trình duyệt của máy này. Sao lưu'} định kỳ ra tệp JSON và cất ở nơi an toàn. ${S.lastBackup ? 'Lần gần nhất: ' + fmtDate(S.lastBackup) : 'Chưa sao lưu lần nào.'}</p>
    <div class="bar"><button class="btn pri" id="bk">Sao lưu ra tệp JSON</button><button class="btn" id="rs">Khôi phục từ JSON</button><input type="file" id="rsf" accept=".json,application/json" style="display:none"></div>
    <div class="bar"><button class="btn" id="smp">Nạp lại dữ liệu mẫu</button><button class="btn danger" id="wipe">Xoá toàn bộ dữ liệu</button></div></div>
    <p class="mu">Ks Hàn PHATECO – © ${new Date().getFullYear()} PHATECO – <a href="#/about">Giới thiệu</a></p>`;
  }
  function bindSettings() {
    const gs = $('#gsave'); if (gs) gs.onclick = () => { KSCloud.setClientId($('#gcid').value); toast('Đã lưu Client ID'); userBar(); route(); };
    const gl = $('#glogin'); if (gl) gl.onclick = login;
    const kbShow = () => { const st = KSKB.stats(); $('#kbstat').innerHTML = st.length ? st.map(x => `<div>📚 <b>${esc(x.name)}</b>: ${x.docs} tài liệu, ${x.chunks} đoạn – đóng gói ${fmtDate(x.built)}${x.src ? ' – nguồn ' + esc(x.src) : ''}</div>`).join('') : 'Chưa nạp kho tri thức trên máy này.'; };
    if (window.KSKB) KSKB.loadAll().then(kbShow).catch(e => { $('#kbstat').textContent = 'Lỗi: ' + e.message; });
    $('#kbfile').onchange = async e => {
      for (const f of e.target.files) {
        $('#kbmsg').innerHTML = `<p class="mu">Đang nạp ${esc(f.name)}…</p>`;
        try { const buf = await f.arrayBuffer(); const pk = await KSKB.addPack(buf, 'Tệp ' + f.name); kbShow();
          if (KSCloud.user && KSCloud.mode === 'shared' && isApprover()) { $('#kbmsg').innerHTML = `<p class="mu">Đang tải ${esc(f.name)} lên Drive chung…</p>`; await KSCloud.kbUpload(pk.name + '.json.gz', new Blob([buf])); toast('Đã tải kho lên Drive chung cho cả phòng'); }
          $('#kbmsg').innerHTML = `<div class="okbox">Đã nạp ${esc(pk.name)} (${pk.chunks.length} đoạn).</div>`;
        } catch (er) { $('#kbmsg').innerHTML = `<div class="err">${esc(f.name)}: ${esc(er.message)}</div>`; }
      }
      e.target.value = '';
    };
    const ks = $('#kbsync'); if (ks) ks.onclick = async () => { if (!KSCloud.user) return uiAlert('Đăng nhập trước.'); $('#kbmsg').innerHTML = '<p class="mu">Đang kiểm tra Drive…</p>'; try { const r = await KSKB.syncDrive(); kbShow(); $('#kbmsg').innerHTML = `<div class="okbox">Drive có ${r.total || 0} gói; tải mới ${r.updated || 0}.</div>`; } catch (er) { $('#kbmsg').innerHTML = `<div class="err">${esc(er.message)}</div>`; } };
    $('#kbclear').onclick = async () => { if (!await uiConfirm('Xoá kho tri thức trên máy này? (Không ảnh hưởng Drive)')) return; await KSKB.clear(); kbShow(); };
    $('#shset').onclick = async () => {
      const id = KSCloud.parseFolder($('#shf').value); if (!id) return uiAlert('Đường dẫn không đúng. Mở thư mục trên Google Drive và sao chép đường dẫn trên thanh địa chỉ (dạng https://drive.google.com/drive/folders/…).');
      KSCloud.setShared(id, '');
      if (!KSCloud.clientId) { toast('Đã lưu thư mục chung. Cần Google Client ID và đăng nhập để dùng.', 6000); return route(); }
      $('#shmsg').innerHTML = '<p class="mu">Đang kiểm tra thư mục…</p>';
      try {
        if (!KSCloud.user) await KSCloud.signIn();
        const f = await KSCloud.checkShared(id); KSCloud.setShared(id, f.name);
        if (!f.canWrite) toast('Bạn chỉ có quyền xem thư mục này – thay đổi sẽ không lưu được lên Drive.', 7000);
        if (!f.sharedDrive) toast('Lưu ý: thư mục nằm trong My Drive của một người. Nên dùng Drive dùng chung (Shared drive) của công ty.', 7000);
        await login();
      } catch (e) { $('#shmsg').innerHTML = `<div class="err">${esc(e.message)}</div>`; }
    };
    const sl = $('#shlink'); if (sl) sl.onclick = async () => { const l = location.origin + location.pathname + '?drive=' + KSCloud.sharedFolder; try { await navigator.clipboard.writeText(l); toast('Đã sao chép link mời: ' + l, 6000); } catch (e) { uiAlert('Link mời: ' + l); } };
    const so = $('#shoff'); if (so) so.onclick = async () => { if (!await uiConfirm('Ngừng dùng thư mục chung trên máy này? Dữ liệu chung trên Drive vẫn giữ nguyên.')) return; KSCloud.setShared('', ''); if (KSCloud.user) KSCloud.signOut(); cloudState = ''; userBar(); route(); };
    const st = $('#shtree'); if (st) st.onclick = async () => {
      if (!KSCloud.user) return uiAlert('Đăng nhập trước.');
      $('#shmsg').innerHTML = '<p class="mu">Đang tạo thư mục…</p>';
      try { const r = await KSCloud.makeTree(KSGuide.TREE, KSGuide.ROOT_NOTE, p => { $('#shmsg').innerHTML = `<p class="mu">Đang tạo ${esc(p)}…</p>`; }); $('#shmsg').innerHTML = `<div class="okbox">Xong: tạo mới ${r.nDir} thư mục, ${r.nFile} tệp hướng dẫn (thư mục đã có thì giữ nguyên).</div>`; }
      catch (e) { $('#shmsg').innerHTML = `<div class="err">${esc(e.message)}</div>`; }
    };
    $('#aisave').onclick = () => { const k = $('#aikey').value.trim(); if (k && !/^sk-ant-/.test(k)) return uiAlert('Khoá API Claude bắt đầu bằng "sk-ant-".'); KSAI.setKey(k); toast('Đã lưu khoá trên máy này'); };
    $('#aidel').onclick = () => { KSAI.clearKey(); $('#aikey').value = ''; toast('Đã xoá khoá'); };
    $('#aitest').onclick = async () => { KSAI.setKey($('#aikey').value); $('#aimsg').innerHTML = '<p class="mu">Đang kiểm tra…</p>'; try { await KSAI.test(); $('#aimsg').innerHTML = '<div class="okbox">Khoá hoạt động.</div>'; } catch (e) { $('#aimsg').innerHTML = `<div class="err">${esc(e.message)}</div>`; } };
    $('#csave').onclick = async () => { S.settings.company = $('#cname').value; S.settings.address = $('#caddr').value; await save(); toast('Đã lưu'); };
    $('#clogo').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { S.settings.logo = r.result; await save(); route(); }; r.readAsDataURL(f); };
    const readU = () => document.querySelectorAll('[data-u]').forEach(el => { const [i, k] = el.dataset.u.split('.'); S.settings.users[+i][k] = el.value; });
    $('#uadd').onclick = () => { readU(); S.settings.users.push({ id: uid('u'), name: 'Người dùng mới', title: 'Kỹ sư Công nghệ hàn', role: 'engineer', pin: '', email: '' }); render(pageSettings()); bindSettings(); };
    document.querySelectorAll('[data-delu]').forEach(b => b.onclick = () => { readU(); S.settings.users.splice(+b.dataset.delu, 1); if (!S.settings.users.some(u => u.id === S.settings.currentUser)) S.settings.currentUser = S.settings.users[0].id; render(pageSettings()); bindSettings(); });
    $('#usave').onclick = async () => { readU(); await save(); userBar(); toast('Đã lưu người dùng'); };
    $('#bk').onclick = async () => { S.lastBackup = now(); await save(); download(`kshan-saoluu-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(S, null, 1), 'application/json'); route(); };
    $('#rs').onclick = () => $('#rsf').click();
    $('#rsf').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { try { const o = JSON.parse(r.result); if (!o || !Array.isArray(o.pqrs) || !o.settings) throw new Error('Không đúng định dạng sao lưu'); if (!await uiConfirm(`Khôi phục: ${o.pqrs.length} PQR, ${(o.wpss || []).length} WPS, ${(o.reqs || []).length} yêu cầu, ${(o.boms || []).length} dự toán. Dữ liệu hiện tại sẽ bị thay thế. Tiếp tục?`)) return; S = Object.assign(blank(), o); await save(); userBar(); toast('Đã khôi phục'); go('#/'); } catch (err) { uiAlert('Lỗi khôi phục: ' + err.message); } }; r.readAsText(f); };
    $('#smp').onclick = async () => { loadSample(S); await save(); toast('Đã nạp dữ liệu mẫu (không ghi đè dữ liệu cùng số)'); };
    $('#wipe').onclick = async () => { if (!await uiConfirm('Xoá TOÀN BỘ dữ liệu trên máy này? Nên sao lưu trước.')) return; if (await uiPrompt('Gõ XOA để xác nhận') !== 'XOA') return; await KSStore.clear(); S = blank(); await save(); userBar(); go('#/'); route(); };
  }

  // ---------- Xem xét tài liệu ----------
  const LV = { error: '<span class="b fail">Lỗi</span>', warn: '<span class="b missing">Cảnh báo</span>', info: '<span class="b grey">Thông tin</span>', ok: '<span class="b pass">Phù hợp</span>' };
  const TYPE_NAME = { PQR: 'PQR', WPS: 'WPS', WPQ: 'Chứng chỉ thợ hàn (WPQ)', RPT: 'Báo cáo VT/NDT/thử cơ lý' };
  function reviewList() {
    const rs = (S.reviews || []).slice().reverse();
    return `<h1>Xem xét tài liệu</h1><p class="mu">Thả hoặc chụp ảnh PQR, WPS, chứng chỉ thợ hàn (ảnh, PDF, Word, Excel). Ứng dụng đọc chữ ngay trong trình duyệt, bạn kiểm tra lại số đọc được, rồi ứng dụng đối chiếu với bộ quy tắc có điều khoản và đưa ra nhận xét.</p>
    <div class="bar"><a class="btn pri" href="#/review/new">+ Xem xét tài liệu mới</a></div>
    <div class="box scroll"><table><tr><th>Thời gian</th><th>Tệp</th><th>Loại</th><th>Số tài liệu</th><th>Kết luận</th><th>Người xem xét</th></tr>${rs.map(r => `<tr class="click" data-href="#/review/${r.id}"><td class="nowrap">${fmtDate(r.at)}</td><td>${esc(r.fileName)}</td><td>${esc(TYPE_NAME[r.type] || r.type)}</td><td>${esc(r.fields && r.fields.docNo ? r.fields.docNo.value : '')}</td><td>${r.result ? `${r.result.counts.error ? '<span class="b fail">' + r.result.counts.error + ' lỗi</span> ' : ''}${r.result.counts.warn ? '<span class="b missing">' + r.result.counts.warn + ' cảnh báo</span>' : ''}${!r.result.counts.error && !r.result.counts.warn ? '<span class="b pass">Không phát hiện lỗi</span>' : ''}` : ''}</td><td>${esc(r.by)}</td></tr>`).join('') || '<tr><td colspan="6" class="mu">Chưa có.</td></tr>'}</table></div>`;
  }
  function reviewPage(rv) {
    const step1 = `<div class="box" id="drop" style="border:2px dashed var(--bd);text-align:center;padding:26px">
      <p style="margin:0 0 10px"><b>Thả tệp vào đây</b> hoặc</p>
      <div class="bar" style="justify-content:center"><label class="btn pri">📷 Chụp ảnh<input type="file" id="cam" accept="image/*" capture="environment" hidden></label><label class="btn">Chọn tệp (ảnh, PDF, Word, Excel)<input type="file" id="pick" accept="image/*,.pdf,.docx,.xlsx,.xls,.csv,.txt" hidden></label></div>
      ${location.protocol === 'file:' ? '<div class="warn" style="text-align:left">Đang mở trực tiếp từ tệp: đọc ảnh và PDF scan cần mở ứng dụng qua trang web (GitHub Pages hoặc máy chủ cục bộ). Word, Excel, PDF có chữ và văn bản dán vẫn dùng được.</div>' : ''}
      <p class="mu">Chữ được đọc ngay trên máy bạn (Tesseract OCR, tiếng Việt + Anh), không gửi tài liệu lên máy chủ. Lần đầu dùng sẽ tải bộ đọc chữ (~12 MB) từ chính ứng dụng.</p>
      <details style="text-align:left"><summary>Hoặc dán văn bản của tài liệu</summary><textarea id="paste" style="min-height:120px"></textarea><button class="btn" id="usepaste">Dùng văn bản này</button></details>
      <div id="prog" class="mu"></div></div>`;
    if (!rv.text && !rv.fields) return `<h1>Xem xét tài liệu mới</h1>${step1}`;
    const defs = KSReview.FIELDS[rv.type] || [];
    const lowConf = rv.conf !== null && rv.conf !== undefined && rv.conf < 75;
    return `<h1>Xem xét: ${esc(rv.fileName || 'văn bản dán')} ${rv.saved ? '<span class="b pass">Đã lưu</span>' : ''}</h1>
    <div class="bar"><a class="btn" href="#/review">← Danh sách</a><button class="btn" id="again">Xem xét tài liệu khác</button></div>
    ${lowConf ? `<div class="warn">Độ tin cậy đọc chữ thấp (${Math.round(rv.conf)}%). Ảnh mờ, nghiêng hoặc thiếu sáng làm sai số. Hãy kiểm tra kỹ từng số, hoặc chụp lại thẳng, đủ sáng.</div>` : ''}
    <div class="box"><div class="fg"><label class="f"><span>Loại tài liệu (tự nhận diện – sửa nếu sai)</span><select id="rtype">${[['', '—'], ['PQR', 'PQR'], ['WPS', 'WPS'], ['WPQ', 'Chứng chỉ thợ hàn (WPQ)'], ['RPT', 'Báo cáo VT/NDT/thử cơ lý']].map(([v, t]) => `<option value="${v}" ${rv.type === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="f"><span>Nguồn</span><input disabled value="${esc((rv.kind || '') + (rv.ocr ? ' – đọc bằng OCR' : ''))}"></label></div>
      ${rv.thumb ? `<details><summary>Xem ảnh tài liệu</summary><img src="${rv.thumb}" style="max-width:100%;border:1px solid var(--bd);border-radius:8px"></details>` : ''}
      <details><summary>Văn bản đọc được (sửa được, rồi bấm "Trích lại")</summary><textarea id="rtext" style="min-height:200px;font-family:monospace;font-size:12px">${esc(rv.text || '')}</textarea><button class="btn sm" id="reext">Trích lại thông số từ văn bản</button></details></div>
    <h2>Bước 1 – Kiểm tra số liệu đọc được</h2><div class="warn">Đọc từ ảnh có thể sai. Hãy so từng ô với tài liệu gốc và sửa trước khi xem xét. Ô trống = không tìm thấy trên tài liệu.</div>
    <div class="box scroll"><table><tr><th>Thông số</th><th>Giá trị (sửa được)</th><th>Đọc được từ</th><th>Điều khoản</th></tr>${defs.map(([k, lbl, cl]) => { const fv = (rv.fields || {})[k] || { value: '', raw: '' };
      return `<tr><td>${esc(lbl)}</td><td><input data-fk="${k}" value="${esc(fv.value)}" ${rv.saved ? 'disabled' : ''}></td><td class="mu" style="max-width:280px">${esc(String(fv.raw || '').slice(0, 90))}</td><td class="mu nowrap">${esc(cl)}</td></tr>`; }).join('') || '<tr><td colspan="4" class="mu">Chọn loại tài liệu.</td></tr>'}</table></div>
    ${rv.saved ? '' : '<div class="bar"><button class="btn pri" id="dorev">Đã kiểm tra số liệu – Xem xét</button></div>'}
    <div id="rres">${rv.result ? reviewResult(rv) : ''}</div>`;
  }
  function reviewResult(rv) {
    const r = rv.result; const order = { error: 0, warn: 1, ok: 2, info: 3 };
    const f = r.findings.slice().sort((a, b) => order[a.level] - order[b.level]);
    return `<h2>Bước 2 – Nhận xét, đánh giá</h2><div class="${r.counts.error ? 'err' : r.counts.warn ? 'warn' : 'okbox'}"><b>${esc(r.verdict)}</b> – ${r.counts.error} lỗi, ${r.counts.warn} cảnh báo, ${r.counts.ok} phù hợp, ${r.counts.info} thông tin. ${r.needsConfirm ? CONF : ''}<br><span class="mu">Đây là đề xuất của ứng dụng theo bộ quy tắc hiện có; kết luận chính thức do kỹ sư có thẩm quyền đưa ra.</span></div>
    <div class="box scroll"><table><tr><th>Mức</th><th>Mục</th><th>Nhận xét</th><th>Điều khoản</th></tr>${f.map(x => `<tr><td>${LV[x.level]}${x.confirm ? '<br>' + CONF : ''}</td><td>${esc(x.item)}</td><td>${esc(x.msg)}</td><td class="nowrap">${x.clause ? 'ASME ' + esc(x.clause.replace(/^ASME\s*/, '')) : ''}</td></tr>`).join('')}</table></div>
    <div class="box"><h3 style="margin-top:0">Nhận xét bổ sung bằng AI Claude</h3>${rv.ai ? `<div style="white-space:pre-wrap">${esc(rv.ai.text)}</div><p class="mu">${esc(rv.ai.model)} – ${fmtDate(rv.ai.at)}. AI có thể sai; kỹ sư kiểm tra từng ý trước khi dùng.</p>` : `<p class="mu">Gửi văn bản tài liệu và thông số đã kiểm tra tới Claude để nhận xét thêm (cần khoá API trong Cài đặt). Tài liệu mật thì không dùng chức năng này.</p>`}${rv.saved && rv.ai ? '' : `<button class="btn" id="raibtn">${rv.ai ? 'Hỏi lại AI' : 'Nhận xét bằng AI Claude'}</button>`}<div id="raimsg"></div></div>
    <div class="box"><label class="f"><span>Ý kiến của kỹ sư xem xét</span><textarea id="rnote" ${rv.saved ? 'disabled' : ''}>${esc(rv.note || '')}</textarea></label></div>
    <div class="bar">${rv.saved ? '' : '<button class="btn pri" id="rsave">Lưu kết quả xem xét</button>'}<button class="btn" id="rword">Xuất báo cáo Word</button><button class="btn" id="rprint">In / PDF</button>${rv.type === 'PQR' ? '<button class="btn" id="rtopqr">Tạo PQR nháp trong kho từ tài liệu này</button>' : ''}</div>`;
  }
  function reviewBlocks(rv) {
    const r = rv.result; const defs = KSReview.FIELDS[rv.type] || [];
    return [{ h: `${S.settings.company} – BÁO CÁO XEM XÉT TÀI LIỆU`, size: 24 }, { table: [[{ t: 'Tài liệu', head: true }, rv.fileName || 'văn bản dán'], [{ t: 'Loại', head: true }, TYPE_NAME[rv.type] || ''], [{ t: 'Người xem xét', head: true }, rv.by || me().name], [{ t: 'Thời gian', head: true }, fmtDate(rv.at || now())], [{ t: 'Kết luận đề xuất', head: true }, `${r.verdict} (${r.counts.error} lỗi, ${r.counts.warn} cảnh báo)`]], widths: [1, 3] },
      { h: 'Thông số đã xác nhận', size: 20 }, { table: [['Thông số', 'Giá trị', 'Điều khoản'], ...defs.map(([k, l, c]) => [l, ((rv.fields || {})[k] || {}).value || '—', c])], header: true, widths: [2, 3, 1.3] },
      { h: 'Nhận xét', size: 20 }, { table: [['Mức', 'Mục', 'Nhận xét', 'Điều khoản'], ...r.findings.map(x => [{ error: 'Lỗi', warn: 'Cảnh báo', ok: 'Phù hợp', info: 'Thông tin' }[x.level] + (x.confirm ? ' – cần KS xác nhận' : ''), x.item, x.msg, x.clause])], header: true, widths: [1.2, 1.6, 4, 1.4] },
      ...(rv.ai ? [{ h: 'Nhận xét bổ sung của AI Claude (tham khảo, kỹ sư đã kiểm tra)', size: 20 }, ...rv.ai.text.split('\n').filter(Boolean).map(t => ({ p: t }))] : []),
      { h: 'Ý kiến kỹ sư', size: 20 }, { p: rv.note || '' }, { p: 'Báo cáo do ứng dụng đề xuất từ văn bản đọc được; số liệu đã được người xem xét kiểm tra. Kết luận chính thức thuộc người có thẩm quyền.', color: 'AA0000', size: 16 }];
  }
  function bindReview(rv) {
    const prog = (msg, p) => { const e = $('#prog'); if (e) e.textContent = `${msg}${p !== undefined && p !== null ? ' – ' + Math.round(p * 100) + '%' : ''}`; };
    const after = () => { render(reviewPage(rv)); bindReview(rv); };
    const ag = $('#again'); if (ag) ag.onclick = () => go('#/review/new');
    const runExtract = () => { const d = KSReview.detectType(rv.text); rv.type = rv.type || d.type; rv.fields = KSReview.extract(rv.text, rv.type); };
    const handle = async file => {
      if (!file) return; if (file.size > 25 * 1024 * 1024) return uiAlert('Tệp quá 25 MB.');
      try {
        rv.fileName = file.name || 'anh-chup.jpg'; prog('Đang đọc tệp…', 0);
        const r = await KSExtract.fromFile(file, prog);
        rv.text = r.text; rv.conf = r.conf === undefined ? null : r.conf; rv.ocr = !!r.ocr; rv.kind = r.kind; rv.type = '';
        if (/^image\//.test(file.type)) rv.thumb = await thumbOf(file);
        if (!rv.text || rv.text.replace(/\s/g, '').length < 20) { prog(''); return uiAlert('Không đọc được chữ nào đáng kể từ tệp này. Hãy chụp lại rõ hơn hoặc dán văn bản.'); }
        runExtract(); after();
      } catch (e) { prog(''); uiAlert('Lỗi đọc tệp: ' + e.message); }
    };
    const pick = $('#pick'); if (pick) pick.onchange = e => handle(e.target.files[0]);
    const cam = $('#cam'); if (cam) cam.onchange = e => handle(e.target.files[0]);
    const dz = $('#drop'); if (dz) { ['dragover', 'dragenter'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.style.borderColor = 'var(--ac)'; })); dz.addEventListener('dragleave', () => dz.style.borderColor = ''); dz.addEventListener('drop', e => { e.preventDefault(); dz.style.borderColor = ''; handle(e.dataTransfer.files[0]); }); }
    const up = $('#usepaste'); if (up) up.onclick = () => { const t = $('#paste').value; if (t.trim().length < 20) return toast('Văn bản quá ngắn'); rv.text = t; rv.fileName = 'Văn bản dán'; rv.kind = 'Văn bản'; rv.conf = null; runExtract(); after(); };
    const readF = () => { document.querySelectorAll('[data-fk]').forEach(el => { rv.fields[el.dataset.fk] = { ...(rv.fields[el.dataset.fk] || {}), value: el.value }; }); const n = $('#rnote'); if (n) rv.note = n.value; };
    const rt = $('#rtype'); if (rt) rt.onchange = () => { if (rv.saved) return; rv.type = rt.value; rv.fields = KSReview.extract(rv.text || '', rv.type); rv.result = null; after(); };
    const re = $('#reext'); if (re) re.onclick = () => { rv.text = $('#rtext').value; rv.fields = KSReview.extract(rv.text, rv.type); rv.result = null; after(); };
    const dr = $('#dorev'); if (dr) dr.onclick = () => { readF(); rv.result = KSReview.review(rv.type, rv.fields, { pqrs: S.pqrs, wpss: S.wpss, rules: rules(), text: rv.text }); $('#rres').innerHTML = reviewResult(rv); bindReview(rv); $('#rres').scrollIntoView({ behavior: 'smooth' }); };
    const ab = $('#raibtn'); if (ab) ab.onclick = async () => { readF(); if (!KSAI.key) return uiAlert('Chưa có khoá API Claude. Vào Cài đặt → Trí tuệ nhân tạo Claude.'); ab.disabled = true; $('#raimsg').innerHTML = '<p class="mu">Claude đang đọc tài liệu (có thể mất 30–90 giây)…</p>';
      try { const r = await KSAI.reviewDoc(rv); rv.ai = { text: r.text + (r.truncated ? '\n(… trả lời bị cắt do quá dài)' : ''), model: KSAI.MODEL, at: now() }; if (rv.saved) { const i = (S.reviews || []).findIndex(x => x.id === rv.id); if (i >= 0) { S.reviews[i].ai = rv.ai; await save(); } } $('#rres').innerHTML = reviewResult(rv); bindReview(rv); }
      catch (e) { ab.disabled = false; $('#raimsg').innerHTML = `<div class="err">${esc(e.message)}</div>`; } };
    const rs = $('#rsave'); if (rs) rs.onclick = async () => { readF(); rv.at = now(); rv.by = me().name; rv.saved = true; if (!rv.id) rv.id = uid('rv'); S.reviews = S.reviews || []; const i = S.reviews.findIndex(x => x.id === rv.id); if (i < 0) S.reviews.push(rv); else S.reviews[i] = rv; hist(rv, 'Lưu xem xét', rv.result.verdict); await save(); toast('Đã lưu kết quả xem xét'); go('#/review/' + rv.id); };
    const rw = $('#rword'); if (rw) rw.onclick = () => { readF(); download(`XemXet_${(rv.fields.docNo && rv.fields.docNo.value) || rv.type}.docx`.replace(/[^\p{L}\p{N}_.-]+/gu, '_'), KSDocx.build(reviewBlocks(rv)), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'); };
    const rp = $('#rprint'); if (rp) rp.onclick = () => { if (EMBED) return uiAlert(EMBED_MSG); readF(); const bl = reviewBlocks(rv); $('#print').innerHTML = bl.map(b => b.h ? `<h2>${esc(b.h)}</h2>` : b.table ? `<table>${b.table.map((r, i) => `<tr>${r.map(c => { const t = c && typeof c === 'object' ? c.t : c; return (i === 0 && b.header) || (c && c.head) ? `<th>${esc(t)}</th>` : `<td>${esc(t)}</td>`; }).join('')}</tr>`).join('')}</table>` : `<p>${esc(b.p)}</p>`).join(''); window.print(); };
    const tp = $('#rtopqr'); if (tp) tp.onclick = async () => { readF(); const p = KSReview.toPQR(rv.fields); if (!p.pqrNo) return uiAlert('Chưa có số PQR.'); if (S.pqrs.some(x => x.pqrNo === p.pqrNo && +x.rev === +p.rev)) return uiAlert(`PQR ${p.pqrNo} Rev ${p.rev} đã có trong kho.`);
      p.id = uid('pqr'); p.status = 'draft'; p.createdBy = me().name; p.createdById = me().id; p.note = 'Tạo từ xem xét tài liệu ' + (rv.fileName || ''); p.attachments = rv.thumb ? [{ name: rv.fileName, size: rv.thumb.length * 0.75, type: 'image/jpeg', data: rv.thumb }] : []; hist(p, 'Tạo từ xem xét tài liệu', rv.fileName); S.pqrs.push(p); await save(); toast('Đã tạo PQR nháp – kiểm tra và bổ sung'); go('#/pqr/' + p.id); };
  }
  function thumbOf(file) { return new Promise(res => { const img = new Image(); img.onload = () => { const k = Math.min(1, 1200 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); res(c.toDataURL('image/jpeg', 0.75)); }; img.onerror = () => res(''); img.src = URL.createObjectURL(file); }); }

  // ---------- người dùng ----------
  function userBar() {
    const u = me();
    const cu = window.KSCloud && KSCloud.user;
    if (cu) { $('#user').innerHTML = `<span title="${esc(cu.email)}">☁ ${esc(me().name)} – ${esc(ROLE[me().role] || '')}</span> <span class="mu">${esc(cloudState)}</span> <button class="btn sm" id="lout">Đăng xuất</button>`; $('#lout').onclick = () => { KSCloud.signOut(); cloudState = ''; userBar(); toast('Đã đăng xuất – dữ liệu vẫn còn trên máy này và trên Drive'); }; return; }
    const canLogin = window.KSCloud && KSCloud.clientId;
    $('#user').innerHTML = `${canLogin ? '<button class="btn sm pri" id="lin">Đăng nhập @phateco.com</button> ' : ''}Người dùng: <select id="usel">${S.settings.users.map(x => `<option value="${x.id}" ${x.id === u.id ? 'selected' : ''}>${esc(x.name)} (${ROLE[x.role] || x.role})</option>`).join('')}</select>`;
    const li = $('#lin'); if (li) li.onclick = login;
    $('#usel').onchange = async e => { const t = S.settings.users.find(x => x.id === e.target.value); if (t.pin && await uiPrompt('Mã PIN của ' + t.name, true) !== t.pin) { toast('Sai PIN'); return userBar(); } S.settings.currentUser = t.id; await save(); userBar(); route(); };
  }

  async function login() {
    try {
      const u = await KSCloud.signIn(); toast('Đã đăng nhập ' + u.email);
      const sharedMode = KSCloud.mode === 'shared';
      let remote = null; try { remote = await KSCloud.load(); } catch (e) { toast(e.message, 6000); }
      const rs = remote && remote.state;
      const localReal = S.pqrs.some(p => !p.sample) || S.wpss.length || (S.reviews || []).length;
      if (rs && rs.settings && Array.isArray(rs.pqrs)) {
        const desc = `${rs.pqrs.length} PQR, ${(rs.wpss || []).length} WPS, lưu lúc ${remote.at ? fmtDate(remote.at) : '—'}${remote.by ? ' bởi ' + remote.by : ''}`;
        if (sharedMode) {
          if (!localReal || await uiConfirm(`Dữ liệu chung của phòng: ${desc}.\nDùng dữ liệu chung trên máy này? (Chọn Huỷ để GỘP dữ liệu riêng của máy này vào dữ liệu chung.)`)) S = Object.assign(blank(), rs);
          else { const m = KSSync.merge({}, S, rs); S = Object.assign(blank(), m.state); toast('Đã gộp dữ liệu máy này vào dữ liệu chung', 5000); }
        } else if (!localReal || await uiConfirm(`Trên Drive của ${u.email} đã có dữ liệu (${desc}). Dùng dữ liệu trên Drive thay cho dữ liệu trên máy này?\n(Chọn Huỷ để giữ dữ liệu máy này và ghi đè lên Drive.)`)) { S = Object.assign(blank(), rs); }
      } else if (sharedMode) toast('Thư mục chung chưa có dữ liệu – dữ liệu trên máy này sẽ được đưa lên làm dữ liệu chung.', 6000);
      let usr = S.settings.users.find(x => (x.email || '').toLowerCase() === u.email);
      if (!usr) { usr = { id: uid('u'), name: u.name, email: u.email, title: 'Kỹ sư Công nghệ hàn', role: 'engineer', pin: '' }; S.settings.users.push(usr); toast('Đã thêm ' + u.name + ' với vai trò Ks CNH. Trưởng phòng CNH đổi vai trò trong Cài đặt.', 6000); }
      S.settings.currentUser = usr.id; await save(); userBar(); route();
      if (window.KSKB && KSCloud.mode === 'shared') KSKB.syncDrive().then(r => { if (r && r.updated) toast(`Đã tải ${r.updated} gói kho tri thức từ Drive chung`, 5000); }).catch(e => console.warn(e));
    } catch (e) { uiAlert(e.message); }
  }


  // ---------- Ngữ cảnh màn hình cho "Hỏi Ks Hàn PHATECO" ----------
  function screenContext() {
    const h = location.hash.replace(/^#\/?/, '').split('?')[0]; const [a, b] = h.split('/');
    const NAMES = { '': 'Tổng quan (dashboard + lưu đồ)', pqr: 'PQR', req: 'Yêu cầu dự án', wps: 'preWPS/WPS', bom: 'Dự toán vật tư', review: 'Xem xét tài liệu', rules: 'Quy tắc kiểm tra', settings: 'Cài đặt', help: 'Hướng dẫn', about: 'Giới thiệu', training: 'Đào tạo giám sát hàn (3 cấp) và thợ hàn, ôn tập trắc nghiệm' };
    let out = `Trang đang mở: ${NAMES[a || ''] || a}${b ? ' / ' + b : ''}. Người dùng: ${me().name} (${ROLE[me().role] || me().role}).`;
    const strip = o => { const c = clone(o); delete c.history; delete c.text; delete c.ocr; delete c.ai; return JSON.stringify(c).slice(0, 6000); };
    const rec = a === 'pqr' ? S.pqrs.find(x => x.id === b) : a === 'wps' ? S.wpss.find(x => x.id === b) : a === 'req' ? S.reqs.find(x => x.id === b) : a === 'review' ? (S.reviews || []).find(x => x.id === b) : a === 'bom' ? S.boms.find(x => x.id === b) : null;
    if (rec) out += `\nBản ghi đang xem: ${strip(rec)}`;
    else if (document.querySelector('#app fieldset')) { const vals = [...document.querySelectorAll('#app fieldset')].map(f => (f.querySelector('legend') || {}).textContent + ': ' + [...f.querySelectorAll('label.f')].map(l => (l.querySelector('span') || {}).textContent + '=' + ((l.querySelector('input,select,textarea') || {}).value || '')).join('; ')).join('\n'); out += `\nBiểu mẫu đang nhập:\n${vals.slice(0, 5000)}`; }
    return out;
  }

  // ---------- Cài lên máy / điện thoại + chào mừng lần đầu ----------
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; const b = $('#instbtn'); if (b) b.hidden = false; });
  window.addEventListener('appinstalled', () => { installEvt = null; toast('Đã cài Ks Hàn PHATECO lên máy'); });
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const platform = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /android/i.test(navigator.userAgent) ? 'android' : 'desktop';
  function installHtml() {
    const p = platform();
    const ios = `<ol><li>Mở <b>cnh.phateco.vn</b> bằng <b>Safari</b>.</li><li>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên) ở thanh dưới.</li><li>Chọn <b>Thêm vào MH chính</b> (Add to Home Screen) → <b>Thêm</b>.</li><li>Mở ứng dụng từ biểu tượng mũ hàn vàng trên màn hình chính.</li></ol>`;
    const and = `<ol><li>Mở <b>cnh.phateco.vn</b> bằng <b>Chrome</b>.</li><li>Bấm nút <b>Cài đặt ứng dụng</b> bên dưới, hoặc menu ⋮ → <b>Cài đặt ứng dụng</b> / <b>Thêm vào màn hình chính</b>.</li><li>Mở từ biểu tượng mũ hàn vàng trên màn hình chính.</li></ol>`;
    const dk = `<ol><li>Mở bằng <b>Chrome</b> hoặc <b>Edge</b>.</li><li>Bấm nút <b>Cài đặt ứng dụng</b> bên dưới, hoặc biểu tượng cài đặt (màn hình có mũi tên) ở cuối thanh địa chỉ.</li><li>Ứng dụng mở trong cửa sổ riêng, có biểu tượng trên Start/Dock.</li></ol>`;
    const T = { ios: `<div class="on"><b>📱 iPhone / iPad</b>${ios}</div>`, android: `<div class="on"><b>📱 Android</b>${and}</div>`, desktop: `<div class="on"><b>💻 Máy tính</b>${dk}</div>` };
    const others = Object.keys(T).filter(k => k !== p).map(k => T[k].replace('class="on"', '')).join('');
    return `<div class="tabs3 one">${T[p]}<details><summary>Hướng dẫn cho thiết bị khác</summary><div class="tabs3">${others}</div></details></div>
      <div class="bar"><button class="btn pri" id="instbtn" ${installEvt ? '' : 'hidden'}>⬇ Cài đặt ứng dụng</button>${isStandalone() ? '<span class="b pass">Đang chạy như ứng dụng đã cài</span>' : ''}</div>
      <p class="mu">Sau khi cài, ứng dụng chạy được cả khi mất mạng (dữ liệu trên máy); có mạng thì tự đồng bộ Drive và tự cập nhật bản mới.</p>`;
  }
  function bindInstall() { const b = $('#instbtn'); if (b) b.onclick = async () => { if (!installEvt) return uiAlert('Trình duyệt này chưa cho cài tự động – làm theo hướng dẫn bên trên.'); installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null; b.hidden = true; if (r.outcome === 'accepted') toast('Đang cài…'); }; }
  function welcome(force) {
    if (!force && (localStorage.getItem('kshan-welcome') || EMBED)) return;
    const d = document.createElement('div'); d.className = 'modal'; let step = 0;
    const pages = [
      `<div style="text-align:center"><img src="icon.svg" width="88" height="88" alt=""><h2>Chào mừng đến Ks Hàn PHATECO</h2><p>Trợ lý cho phòng Công nghệ hàn: quản lý PQR, so khớp yêu cầu dự án, lập và duyệt preWPS/WPS, xem xét tài liệu, dự toán vật tư hàn – mọi kết quả đều ghi điều khoản tiêu chuẩn.</p><p>Lăn tăn chỗ nào thì bấm nút <b class="qmark">?</b> ở góc dưới bên phải để <b>hỏi Ks Hàn PHATECO</b> (chụp ảnh, thả tệp được).</p></div>`,
      `<h2>1. Cài lên điện thoại / máy tính</h2>${installHtml()}`,
      `<h2>2. Đăng nhập và dữ liệu</h2><ul><li>Bấm <b>Đăng nhập @phateco.com</b> ở góc trên (khi quản trị đã cấu hình). Chưa đăng nhập vẫn dùng được, dữ liệu chỉ ở máy này.</li><li>Phòng dùng chung dữ liệu qua thư mục Drive công ty: mở <b>link mời</b> Trưởng phòng gửi rồi đăng nhập.</li><li>Vai trò: <b>Ks CNH</b> lập, <b>Trưởng phòng CNH</b> duyệt.</li></ul>`,
      `<h2>3. Làm việc theo lưu đồ</h2><p>Trang <b>Tổng quan</b> có lưu đồ: Kho PQR → Yêu cầu dự án → So khớp → preWPS → Gửi duyệt → Duyệt → Ban hành → Dự toán vật tư; và luồng Xem xét tài liệu; thêm 3 lưu đồ dịch vụ cho khách: đánh giá thợ hàn, tư vấn – lập quy trình – giám sát, đào tạo thợ hàn (1F đến 6G). Bấm vào từng bước để làm.</p><p>Xem chi tiết ở menu <b>Hướng dẫn</b>. Có thể mở lại phần chào mừng này ở Hướng dẫn.</p>`];
    const draw = () => { d.innerHTML = `<div class="mbox wel" role="dialog" aria-modal="true">${pages[step]}<div class="dots">${pages.map((_, i) => `<span class="${i === step ? 'on' : ''}"></span>`).join('')}</div><div class="bar" style="justify-content:space-between"><button class="btn" id="wskip">${step === pages.length - 1 ? '' : 'Bỏ qua'}</button><span>${step ? '<button class="btn" id="wprev">Trước</button>' : ''}<button class="btn pri" id="wnext">${step === pages.length - 1 ? 'Bắt đầu' : 'Tiếp'}</button></span></div></div>`;
      const end = () => { localStorage.setItem('kshan-welcome', '1'); d.remove(); };
      d.querySelector('#wskip').onclick = end; d.querySelector('#wnext').onclick = () => { if (step === pages.length - 1) return end(); step++; draw(); };
      const pv = d.querySelector('#wprev'); if (pv) pv.onclick = () => { step--; draw(); }; bindInstall(); };
    draw(); document.body.appendChild(d);
  }

  // ---------- Giới thiệu ----------
  function pageAbout() {
    const k = window.KS_CONFIG || {};
    return `<div class="box" style="max-width:760px"><div style="display:flex;gap:18px;align-items:center"><img src="icon.svg" width="96" height="96" alt=""><div><h1 style="margin:0">Ks Hàn PHATECO</h1><p style="margin:4px 0;color:#DA251D;font-weight:700">Trợ lý Kỹ sư Công nghệ hàn</p><p class="mu" style="margin:0">Phiên bản ${esc(k.version || '')}</p></div></div>
    <p>Quản lý PQR, so khớp yêu cầu dự án, lập preWPS/WPS có kiểm tra dải áp dụng và luồng duyệt, dự toán vật tư hàn, xem xét tài liệu (PQR, WPS, chứng chỉ thợ). Hỗ trợ ASME IX, IACS UR W28 (DNV, ABS, NK, LR, BV, VR), API 1104, DNV-ST-F101.</p>
    <p><b>© ${new Date().getFullYear()} PHATECO.</b> Bảo lưu mọi quyền. Ứng dụng nội bộ của PHATECO; không sao chép, phân phối khi chưa được PHATECO cho phép.</p>
    <p>Liên hệ, góp ý: <a href="mailto:${esc(k.contact || '')}">${esc(k.contact || '')}</a></p>
    <p class="mu">Kết quả của ứng dụng là đề xuất dựa trên bộ quy tắc có ghi điều khoản; quy tắc chưa được kỹ sư xác nhận mang nhãn "Cần kỹ sư xác nhận". Kết luận chính thức thuộc người có thẩm quyền.</p>
    <p class="mu">Thư viện mã nguồn mở dùng trong ứng dụng: Tesseract.js (Apache-2.0), pdf.js (Apache-2.0), SheetJS Community Edition (Apache-2.0).</p></div>`;
  }

  // ---------- Hồ sơ WPS/PQR (DNV-ST-F101) ----------
  const DX = window.KSDossier;
  const getP = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const setP = (o, p, v) => { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach((k, i) => { if (a[k] == null) a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; a = a[k]; }); a[ks[ks.length - 1]] = v; };
  const SEV = { error: ['fail', 'Không đạt'], warn: ['missing', 'Cần xem'], pass: ['pass', 'Đạt'], info: ['grey', 'Lưu ý'] };
  function dossierList() {
    const L = S.dossiers || [];
    return `<h1>Hồ sơ WPS/PQR</h1><p class="mu">Một bộ hồ sơ chứng nhận quy trình hàn đường ống theo DNV-ST-F101: danh mục hồ sơ, nhật ký lượt hàn, bảng tính thông số (PCS) và đánh giá kết quả thử. Số liệu thật của dự án chỉ lưu trên máy và Drive công ty.</p>
    <div class="bar"><a class="btn pri" href="#/dossier/new">+ Hồ sơ mới</a><a class="btn" href="#/dossier/new?sample=1">+ Hồ sơ mẫu (giả định)</a></div>
    <div class="box scroll"><table><tr><th>Số hồ sơ</th><th>Dự án</th><th>Vật liệu</th><th>Danh mục</th><th>Kết quả thử</th></tr>${L.map(d => { const c = DX.contents(d), t = DX.checkTests(d);
      return `<tr class="click" data-href="#/dossier/${d.id}"><td><b>${esc(d.no)}</b> Rev.${esc(d.rev || 0)} ${d.assumed ? '<span class="b missing">Giả định</span>' : ''}</td><td>${esc(d.project || '')}</td><td>${esc((d.matA || {}).spec || '')}<br><span class="mu">${esc((d.matB || {}).spec || '')}</span></td><td>${c.filter(x => x.have).length}/${c.length}</td><td>${t.sum.error ? `<span class="b fail">${t.sum.error} không đạt</span> ` : ''}${t.sum.warn ? `<span class="b missing">${t.sum.warn} cần xem</span>` : ''}${!t.sum.error && !t.sum.warn && t.sum.pass ? '<span class="b pass">Đạt</span>' : ''}</td></tr>`; }).join('') || '<tr><td colspan="5" class="mu">Chưa có hồ sơ. Bấm “Hồ sơ mẫu” để xem ví dụ (số liệu bịa, chỉ để minh hoạ).</td></tr>'}</table></div>`;
  }
  function dIn(d, k, label, o = {}) {
    const v = getP(d, k);
    if (o.check) return `<label class="f chk"><input type="checkbox" data-k="${k}" ${v ? 'checked' : ''}> <span>${label}</span></label>`;
    return `<label class="f"><span>${label}</span><input data-k="${k}" value="${esc(v === undefined || v === null ? '' : v)}" ${o.num ? 'inputmode="decimal"' : ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}></label>`;
  }
  // bảng sửa được: cols [[field, label, width]]
  function dTable(d, path, cols, addLabel) {
    const rows = getP(d, path) || [];
    return `<div class="scroll"><table class="dt"><tr><th>#</th>${cols.map(c => `<th>${c[1]}</th>`).join('')}<th></th></tr>${rows.map((r, i) => `<tr><td class="mu">${i + 1}</td>${cols.map(([f, , w, t]) => `<td>${t === 'check' ? `<input type="checkbox" data-k="${path}.${i}.${f}" ${r[f] ? 'checked' : ''}>` : `<input data-k="${path}.${i}.${f}" value="${esc(r[f] === undefined ? '' : r[f])}" style="width:${w || 70}px">`}</td>`).join('')}<td><button type="button" class="btn sm danger" data-drow="${path}.${i}">×</button></td></tr>`).join('')}</table></div>
    <button type="button" class="btn sm" data-dadd="${path}">+ ${addLabel}</button>`;
  }
  const RUNC = [['pass', 'Lượt', 60], ['process', 'Quá trình', 55], ['dia', 'Ø mm', 45], ['cls', 'Phân loại', 95], ['pol', 'Cực', 50], ['amin', 'A min', 50], ['amax', 'A max', 50], ['vmin', 'V min', 45], ['vmax', 'V max', 45], ['len', 'Dài mm', 55], ['time', 'Thời gian s', 60], ['ipt', 'T° giữa lớp', 55], ['welder', 'Mã thợ', 55]];
  const TCOL = {
    tt: [[['id', 'Mẫu', 60], ['rm', 'Rm MPa', 60], ['loc', 'Vị trí đứt', 110]], 'Kéo ngang mối hàn', 'mẫu kéo ngang'],
    aw: [[['id', 'Mẫu', 60], ['rp', 'Rt0,5 MPa', 65], ['rm', 'Rm MPa', 60], ['a', 'A %', 50]], 'Kéo kim loại đắp (all-weld)', 'mẫu kéo đắp'],
    taw: [[['id', 'Mẫu', 60], ['rp', 'Rt0,5 MPa', 65], ['rm', 'Rm MPa', 60], ['a', 'A %', 50]], 'Kéo ngang kim loại đắp', 'mẫu kéo ngang đắp'],
    bend: [[['id', 'Mẫu', 50], ['type', 'Kiểu uốn', 90], ['defect', 'Khuyết tật hở lớn nhất mm', 70], ['result', 'Kết quả', 70]], 'Uốn', 'mẫu uốn'],
    cvn: [[['pos', 'Vị trí (WM/FL/FL+2/FL+5)', 70], ['side', 'Phía / lớp', 60], ['temp', 'T °C', 45], ['v1', 'J 1', 45], ['v2', 'J 2', 45], ['v3', 'J 3', 45]], 'Va đập Charpy (mỗi dòng 1 bộ 3 mẫu)', 'bộ Charpy'],
    hv: [[['id', 'Mẫu', 50], ['max', 'HV10 lớn nhất', 65], ['full', 'Có sơ đồ + đủ điểm', 0, 'check']], 'Độ cứng', 'mẫu độ cứng'],
    macro: [[['id', 'Mẫu', 50], ['note', 'Nhận xét', 180], ['seam', 'Qua mối dọc', 0, 'check']], 'Macro', 'mẫu macro']
  };
  function dossierCalc(d) {
    const p = DX.pcs(d), st = p.stats, iss = DX.logIssues(d), t = DX.checkTests(d), c = DX.contents(d);
    return {
      log: `<table><tr><th>Nhóm lượt</th><th>Số lượt</th><th>Ø</th><th>A</th><th>V</th><th>Tốc độ mm/ph</th><th>Nhiệt lượng kJ/mm</th><th>Thợ</th></tr>${st.groups.map(g => `<tr><td><b>${esc(g.group)}</b></td><td>${g.n}</td><td>${esc(g.dia)}</td><td>${n2(g.amin, 0)}–${n2(g.amax, 0)}</td><td>${n2(g.vmin, 1)}–${n2(g.vmax, 1)}</td><td>${n2(g.smin, 0)}–${n2(g.smax, 0)}</td><td><b>${n2(g.himin, 2)}–${n2(g.himax, 2)}</b></td><td>${esc(g.welders)}</td></tr>`).join('') || '<tr><td colspan="8" class="mu">Chưa có lượt hàn.</td></tr>'}</table>
        <p class="mu">Tốc độ = chiều dài ÷ thời gian. Nhiệt lượng = k × V × A × 60 ÷ (tốc độ × 1000), k mặc định 1.</p>${iss.map(x => `<div class="${x.sev === 'error' ? 'err' : 'warn'}">${esc(x.text)}</div>`).join('')}`,
      pcs: `<table><tr><th>Thông số</th><th>PQR</th><th>F101 cho phép</th><th>WPS áp dụng</th><th>Căn cứ</th></tr>${p.rows.map(x => `<tr><td>${esc(x.name)}</td><td>${esc(x.pqr)}</td><td>${esc(x.f101)}</td><td><b>${esc(x.wps)}</b></td><td class="mu">${esc(x.basis)}${x.ref ? '<br>DNV-ST-F101 (2021) ' + esc(x.ref) : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="mu">Nhập chiều dày, đường kính, vật liệu và lượt hàn để tính.</td></tr>'}</table>
        ${p.assumed.map(a => `<div class="warn">${esc(a)}</div>`).join('')}<p class="mu">WPS lấy phạm vi hẹp hơn giữa F101 và spec dự án. Biến số khác của Table C-3 (quá trình, vật liệu hàn, khí, tư thế, hướng hàn…) xem quy tắc P-F101.</p>`,
      chk: `<p>${t.sum.error ? `<span class="b fail">${t.sum.error} không đạt</span> ` : ''}${t.sum.warn ? `<span class="b missing">${t.sum.warn} cần xem</span> ` : ''}<span class="b pass">${t.sum.pass} đạt</span> <span class="mu">Yêu cầu: Rm ≥ ${n2(t.smts, 0)} MPa; Charpy TB ≥ ${n2(t.kvA, 0)} J, đơn lẻ ≥ ${n2(t.kvM, 0)} J.</span></p>
        <table><tr><th>Mức</th><th>Nội dung</th><th>Điều khoản</th></tr>${t.items.map(x => `<tr><td><span class="b ${SEV[x.sev][0]}">${SEV[x.sev][1]}</span></td><td>${esc(x.text)}</td><td class="mu">${esc(x.ref)}</td></tr>`).join('') || '<tr><td colspan="3" class="mu">Chưa có kết quả thử.</td></tr>'}</table>`,
      cnt: `${c.filter(x => x.have).length}/${c.length}`
    };
  }
  function dossierPage(d) {
    const c = DX.contents(d);
    const sec = (id, title, body, open) => `<details class="box" ${open ? 'open' : ''} id="${id}"><summary><b>${title}</b></summary>${body}</details>`;
    return `<h1>Hồ sơ ${esc(d.no || 'mới')} <span class="mu">Rev.${esc(d.rev || 0)}</span> ${d.assumed ? '<span class="b missing">Có thông tin giả định</span>' : ''}</h1>
    <div class="bar"><button class="btn pri" id="dsave">Lưu</button><button class="btn" id="ddoc">Xuất cả bộ (Word)</button><select id="dform" title="Biểu mẫu PHATECO (giả định)">${DX.FORMS.map(f => `<option value="${f.k}">${f.code} – ${esc(f.title)}</option>`).join('')}</select><button class="btn" id="dformb">Xuất biểu mẫu</button><button class="btn" id="dpqr">Tạo PQR trong kho</button>${d.id && (S.dossiers || []).some(x => x.id === d.id) ? '<button class="btn danger" id="ddel">Xoá</button>' : ''}<a class="btn" href="#/dossier">Đóng</a></div>
    ${sec('d1', '1. Thông tin chung và vật liệu', `<div class="fg">${dIn(d, 'no', 'Số WPS (gốc đánh số cả bộ)', { ph: 'PTC-WPS-DNV-001' })}${dIn(d, 'rev', 'Rev.', { num: 1 })}${dIn(d, 'project', 'Dự án')}${dIn(d, 'owner', 'Chủ đầu tư')}${dIn(d, 'contractor', 'Nhà thầu')}${dIn(d, 'code', 'Tiêu chuẩn', { ph: 'DNV-ST-F101 (2021)' })}${dIn(d, 'spec.name', 'Spec dự án')}${dIn(d, 'purpose', 'Mục đích / loại mối')}${dIn(d, 'position', 'Tư thế, hướng hàn')}${dIn(d, 'od', 'OD (mm)', { num: 1 })}${dIn(d, 't', 'Chiều dày t (mm)', { num: 1 })}${dIn(d, 'tmin', 'Nhiệt độ thiết kế tối thiểu Tmin (°C)', { num: 1 })}${dIn(d, 'preheat', 'Nung sơ bộ PQR (°C)', { num: 1 })}${dIn(d, 'iptMax', 'Giữa lớp tối đa PQR (°C) – trống = lấy từ nhật ký', { num: 1 })}${dIn(d, 'k', 'Hệ số hiệu suất k – trống = 1', { num: 1 })}${dIn(d, 'mandrel', 'Đường kính chày uốn (mm)', { num: 1 })}${dIn(d, 'labMethod', 'Phương pháp thử ghi trên báo cáo')}</div>
      <div class="fg">${dIn(d, 'sour', 'Môi trường có H2S (sour)', { check: 1 })}${dIn(d, 'cra', 'Vật liệu CRA', { check: 1 })}${dIn(d, 'eca', 'Có làm ECA', { check: 1 })}${dIn(d, 'strainHigh', 'Biến dạng ≥ 0,4%', { check: 1 })}${dIn(d, 'longSeam', 'Ống có mối hàn dọc', { check: 1 })}${dIn(d, 'assumed', 'Hồ sơ có thông tin giả định', { check: 1 })}</div>
      <h3>Spec dự án (để trống nếu theo F101)</h3><div class="fg">${dIn(d, 'spec.hiTol', 'Dung sai nhiệt lượng ±%', { num: 1, ph: 'F101: 15 hoặc 10' })}${dIn(d, 'spec.thkLo', 'Chiều dày dưới (× t)', { num: 1, ph: '0.75' })}${dIn(d, 'spec.thkHi', 'Chiều dày trên (× t)', { num: 1, ph: '1.5' })}${dIn(d, 'spec.ceInc', 'CE tăng tối đa', { num: 1, ph: '0.03' })}${dIn(d, 'kvAvg', 'Charpy TB yêu cầu (J) – trống = Table 7-5', { num: 1 })}${dIn(d, 'kvMin', 'Charpy đơn lẻ (J)', { num: 1 })}</div>
      ${['matA', 'matB'].map((m, i) => `<h3>Vật liệu ${i ? 'B' : 'A'}</h3><div class="fg">${dIn(d, m + '.spec', 'Tiêu chuẩn, mác')}${dIn(d, m + '.heat', 'Heat / lot')}${dIn(d, m + '.smys', 'SMYS (MPa)', { num: 1 })}${dIn(d, m + '.smts', 'SMTS (MPa) – trống = Table 7-5', { num: 1 })}${dIn(d, m + '.pcmCert', 'Pcm ghi trên hồ sơ', { num: 1 })}</div><div class="fg">${['C', 'Si', 'Mn', 'Cr', 'Mo', 'Ni', 'Cu', 'V', 'B'].map(e => dIn(d, m + '.chem.' + e, e + ' %', { num: 1 })).join('')}</div>`).join('')}`, !d.id)}
    ${sec('d2', `2. Danh mục hồ sơ <span class="mu" id="dcnt">${c.filter(x => x.have).length}/${c.length}</span>`, `<div class="scroll"><table><tr><th>Mục</th><th>Tài liệu</th><th>Số tài liệu</th><th>Bên lập</th><th>Đã có</th><th>Ghi chú</th></tr>${c.map(x => `<tr><td>${x.i}</td><td>${esc(x.title)}${x.ref ? `<br><span class="mu">DNV-ST-F101 ${esc(x.ref)}</span>` : ''}</td><td><input data-k="docs.${x.k}.no" value="${esc(x.no)}" style="width:210px"></td><td class="mu">${esc(x.by)}</td><td><input type="checkbox" data-k="docs.${x.k}.have" ${x.have ? 'checked' : ''}></td><td><input data-k="docs.${x.k}.note" value="${esc(x.note)}" style="width:160px"></td></tr>`).join('')}</table></div><p class="mu">Số tài liệu tự sinh từ số WPS; sửa được từng dòng. Thứ tự đóng tập: bìa → WPS → PCS → pWPS → PQR → nhật ký → VT → NDT → phòng thí nghiệm → chứng chỉ.</p>`, true)}
    ${sec('d3', '3. Thợ hàn và nhật ký lượt hàn', `<p class="mu">Chỉ ghi mã thợ (stamp), không ghi số CMND/CCCD.</p>${dTable(d, 'welders', [['stamp', 'Mã thợ', 70], ['name', 'Họ tên', 150]], 'Thêm thợ')}<h3>Nhật ký</h3>${dTable(d, 'runs', RUNC, 'Thêm lượt')}<h3>Tổng hợp</h3><div class="scroll" id="dlog"></div>`, true)}
    ${sec('d4', '4. Bảng tính thông số (PCS) → phạm vi WPS', '<div class="scroll" id="dpcs"></div>', true)}
    ${sec('d5', '5. Kết quả thử', Object.keys(TCOL).map(k => `<h3>${TCOL[k][1]}</h3>${dTable(d, 'tests.' + k, TCOL[k][0], 'Thêm ' + TCOL[k][2])}`).join(''), false)}
    ${sec('d6', '6. Đánh giá kết quả thử theo DNV-ST-F101 (2021) App.C', '<div class="scroll" id="dchk"></div>', true)}`;
  }
  function bindDossier(d) {
    const upd = () => { const r = dossierCalc(d); $('#dlog').innerHTML = r.log; $('#dpcs').innerHTML = r.pcs; $('#dchk').innerHTML = r.chk; const ct = $('#dcnt'); if (ct) ct.textContent = r.cnt; };
    const rer = () => { const open = [...document.querySelectorAll('details.box')].map(x => x.open); render(dossierPage(d)); document.querySelectorAll('details.box').forEach((x, i) => { if (open[i] !== undefined) x.open = open[i]; }); bindDossier(d); };
    document.querySelectorAll('[data-k]').forEach(el => el.onchange = () => { setP(d, el.dataset.k, el.type === 'checkbox' ? el.checked : el.value.trim()); upd(); });
    document.querySelectorAll('[data-dadd]').forEach(b => b.onclick = () => { const p = b.dataset.dadd; const a = getP(d, p) || []; const last = a[a.length - 1] || {}; const n = {}; if (p === 'runs') ['process', 'dia', 'cls', 'pol', 'welder'].forEach(k => n[k] = last[k] || ''); a.push(n); setP(d, p, a); rer(); });
    document.querySelectorAll('[data-drow]').forEach(b => b.onclick = () => { const ks = b.dataset.drow.split('.'); const i = +ks.pop(); const a = getP(d, ks.join('.')); a.splice(i, 1); rer(); });
    $('#dsave').onclick = async () => { if (!d.no) return toast('Nhập số WPS trước'); S.dossiers = S.dossiers || []; if (!d.id) { d.id = uid('dos'); d.createdBy = me().name; } const i = S.dossiers.findIndex(x => x.id === d.id); if (i < 0) S.dossiers.push(d); else S.dossiers[i] = d; hist(d, 'Lưu hồ sơ'); await save(); toast('Đã lưu hồ sơ'); if (location.hash !== '#/dossier/' + d.id) go('#/dossier/' + d.id); };
    $('#ddoc').onclick = () => { const name = (d.no || 'ho-so').replace(/[^\p{L}\p{N}_-]+/gu, '_') + '_Rev' + (d.rev || 0) + '_ho-so.docx'; download(name, KSDocx.build(DX.docBlocks(d, S.settings.company)), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'); };
    $('#dformb').onclick = () => { const k = $('#dform').value, f = DX.FORMS.find(x => x.k === k); download(`${f.code}_${(d.no || 'ho-so').replace(/[^\p{L}\p{N}_-]+/gu, '_')}.docx`, KSDocx.build(DX.formBlocks(k, d, S.settings.company)), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'); };
    $('#dpqr').onclick = async () => { if (!d.no) return toast('Nhập số WPS trước'); const p = DX.toPQR(d); if (S.pqrs.some(x => x.pqrNo === p.pqrNo && +x.rev === +p.rev)) return uiAlert(`PQR ${p.pqrNo} Rev ${p.rev} đã có trong kho.`); if (!await uiConfirm(`Tạo PQR nháp ${p.pqrNo} trong Kho PQR từ hồ sơ này? Kiểm tra lại P-No., F-No., A-No. sau khi tạo.`)) return; Object.assign(p, { id: uid('pqr'), status: 'draft', createdBy: me().name, createdById: me().id, history: [] }); hist(p, 'Tạo từ hồ sơ WPS/PQR', d.no); S.pqrs.push(p); d.pqrId = p.id; S.dossiers = S.dossiers || []; if (!d.id) d.id = uid('dos'); const i = S.dossiers.findIndex(x => x.id === d.id); if (i < 0) S.dossiers.push(d); else S.dossiers[i] = d; await save(); toast('Đã tạo PQR nháp – từ PQR bấm lập WPS'); go('#/pqr/' + p.id); };
    const dl = $('#ddel'); if (dl) dl.onclick = async () => { if (!await uiConfirm('Xoá hồ sơ ' + d.no + '?')) return; S.dossiers = S.dossiers.filter(x => x.id !== d.id); await save(); go('#/dossier'); };
    upd();
  }

  // ---------- router ----------
  function render(html) { $('#app').innerHTML = html; document.querySelectorAll('tr.click').forEach(tr => tr.onclick = e => { if (e.target.closest('a,button,input')) return; go(tr.dataset.href); }); }
  function route() {
    const h = location.hash.replace(/^#\/?/, ''); const [path, qs] = h.split('?'); const [a, b] = path.split('/'); const q = new URLSearchParams(qs || '');
    document.querySelectorAll('#menu a').forEach(x => x.classList.toggle('on', x.getAttribute('href') === '#/' + (a || '') || (a === 'training' && x.getAttribute('href') === '#/training/1')));
    window.scrollTo(0, 0);
    try {
      if (!a) return render(pageHome());
      if (a === 'pqr') {
        if (!b) { render(pqrList()); return bindPqrList(); }
        if (b === 'new') { const p = { std: 'ASME IX', rev: 0, processes: [{}], bm1: {}, bm2: {} }; render(pqrForm(p)); return bindPqrForm(p); }
        if (b === 'import') { render(pqrImport()); return bindPqrImport(); }
        const p = S.pqrs.find(x => x.id === b); if (!p) return render('<p>Không tìm thấy PQR.</p>');
        render(pqrView(p)); bindWorkflow(p, 'pqrs', 'pqr', () => { if (p.status === 'issued') return; render(pqrForm(clone(p))); bindPqrForm(clone(p)); });
        $('#prt').onclick = () => printDoc(p, 'pqr'); $('#dcx').onclick = () => wordDoc(p, 'pqr'); return;
      }
      if (a === 'req') {
        if (!b) return render(reqList());
        if (b === 'new') { const r = { std: 'ASME IX', processes: [{}], bm1: {}, bm2: {}, pwht: 'NONE' }; render(reqForm(r)); return bindReqForm(r); }
        const r = S.reqs.find(x => x.id === b); if (!r) return render('<p>Không tìm thấy.</p>'); render(reqView(r)); return bindReqView(r);
      }
      if (a === 'wps') {
        if (!b) return render(wpsList());
        if (b === 'new') { render(wpsNew()); return bindWpsNew(); }
        const w = S.wpss.find(x => x.id === b); if (!w) return render('<p>Không tìm thấy.</p>');
        render(wpsView(w)); bindWorkflow(w, 'wpss', 'wps', () => { render(wpsForm(clone(w))); bindWpsForm(clone(w)); });
        $('#prt').onclick = () => printDoc(w, 'wps'); $('#dcx').onclick = () => wordDoc(w, 'wps');
        const tw = $('#towps'); if (tw) tw.onclick = async () => { const nw = clone(w); nw.id = uid('wps'); nw.kind = 'WPS'; nw.wpsNo = nextNo('WPS'); nw.rev = 0; nw.status = 'draft'; nw.fromId = w.id; nw.createdBy = me().name; nw.createdById = me().id; nw.createdTitle = me().title || ''; nw.issuedBy = ''; nw.issuedAt = ''; nw.history = []; hist(nw, 'Tạo', 'Từ preWPS ' + w.wpsNo); S.wpss.push(nw); await save(); go('#/wps/' + nw.id); };
        return;
      }
      if (a === 'bom') {
        if (!b) return render(bomList());
        let bo;
        if (b === 'new') { const rq = S.reqs.find(x => x.id === q.get('req')); bo = { id: uid('bom'), name: rq ? 'Dự toán – ' + rq.name : 'Dự toán mới', reqId: rq ? rq.id : '', contingency: '', joints: [{ id: 'J1', type: 'V', t: rq ? rq.T : '', b: 2, c: 2, alpha: 60, reinf: '', length: '', qty: 1, material: 'Thép C-Mn', process: rq && rq.processes && rq.processes[0] ? rq.processes[0].code : 'SMAW', consumable: '', pack: '' }], history: [] }; }
        else { bo = S.boms.find(x => x.id === b); if (!bo) return render('<p>Không tìm thấy.</p>'); bo = clone(bo); }
        render(bomPage(bo)); return bindBom(bo);
      }
      if (a === 'review') {
        if (!b) return render(reviewList());
        let rv; if (b === 'new') rv = { fields: null, text: '' }; else { rv = (S.reviews || []).find(x => x.id === b); if (!rv) return render('<p>Không tìm thấy.</p>'); rv = clone(rv); }
        render(reviewPage(rv)); return bindReview(rv);
      }
      if (a === 'dossier') {
        if (!b) return render(dossierList());
        let dd; if (b === 'new') { dd = q.get('sample') ? DX.sample() : { no: '', rev: 0, code: 'DNV-ST-F101 (2021)', spec: {}, matA: { chem: {} }, matB: { chem: {} }, welders: [], runs: [{}], tests: {}, docs: {} }; }
        else { dd = (S.dossiers || []).find(x => x.id === b); if (!dd) return render('<p>Không tìm thấy hồ sơ.</p>'); dd = clone(dd); }
        render(dossierPage(dd)); return bindDossier(dd);
      }
      if (a === 'rules') { render(pageRules()); return bindRules(); }
      if (a === 'settings') { render(pageSettings()); return bindSettings(); }
      if (a === 'about') return render(pageAbout());
      if (a === 'training') { const c = path.split('/')[2]; if (c) { render(KSLesson.page(b, decodeURIComponent(c))); return KSLesson.bind(document.getElementById('app')); } render(KSTraining.html(b)); return KSTraining.bind(); }
      if (a === 'help') { render(`<div class="box"><h2 style="margin-top:0">Cài ứng dụng lên điện thoại / máy tính</h2>${installHtml()}<div class="bar"><button class="btn" id="wagain">Xem lại phần chào mừng</button><button class="btn" onclick="KSAsk.open()">💬 Hỏi Ks Hàn PHATECO</button></div></div>` + KSGuide.html({ shared: window.KSCloud && KSCloud.sharedFolder, sharedName: window.KSCloud && KSCloud.sharedName })); bindInstall(); $('#wagain').onclick = () => welcome(true); return; }
      render('<p>Không có trang này.</p>');
    } catch (e) { console.error(e); render(`<div class="err">Lỗi hiển thị: ${esc(e.message)}</div>`); }
  }

  async function init() {
    try { const jp = new URLSearchParams(location.search).get('drive'); if (jp && window.KSCloud) { const id = KSCloud.parseFolder(jp); if (id) { KSCloud.setShared(id, ''); setTimeout(() => toast('Đã nhận thư mục dữ liệu chung của phòng. Bấm Đăng nhập @phateco.com để dùng.', 8000), 800); } history.replaceState(null, '', location.pathname + location.hash); } } catch (e) { }
    S = await KSStore.load();
    if (!S) { S = blank(); loadSample(S); await save(); }
    S = Object.assign(blank(), S);
    S.settings.users.forEach(u => { if (u.id === 'u-eng' && u.name === 'Kỹ sư hàn (mẫu)') { u.name = 'Ks CNH (mẫu)'; u.title = 'Kỹ sư Công nghệ hàn'; } if (u.id === 'u-qa' && u.name === 'Trưởng phòng QA/QC (mẫu)') { u.name = 'Trưởng phòng CNH (mẫu)'; u.title = 'Trưởng phòng Công nghệ hàn'; } });
    if (EMBED) { const bn = document.createElement('div'); bn.className = 'warn'; bn.style.margin = '0'; bn.style.borderRadius = '0'; bn.textContent = 'BẢN XEM MẪU – dữ liệu giả định, chỉ lưu trên trình duyệt của người xem. Xuất Word/PDF/CSV, in và chạy offline chỉ có ở bản trên máy.'; document.body.insertBefore(bn, document.body.firstChild); }
    userBar(); window.addEventListener('hashchange', route); route();
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
    window.KSApp = { get state() { return S; }, save, route, context: screenContext };
    if (window.KSAsk) KSAsk.mount();
    if (window.KSKB) KSKB.loadAll().catch(() => { });
    setTimeout(() => welcome(false), 400);
  }
  init();
})();
