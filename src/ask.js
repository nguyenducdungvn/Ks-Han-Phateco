/* "Hỏi Ks Hàn PHATECO": nút "?" ở góc màn hình, hỏi đáp bằng Claude.
   Thứ tự căn cứ: (1) kho tri thức nội bộ (công cụ tra_kho_tri_thuc chạy ngay trên máy, dữ liệu ứng dụng),
   (2) tìm trên mạng (web_search, ưu tiên nguồn chính thức), (3) gợi ý cách xử lý + "cần kỹ sư xác nhận".
   Đính kèm: chụp ảnh, ảnh, PDF (gửi thẳng cho Claude), Excel/Word/văn bản (đọc chữ trên máy rồi gửi).
   Khoá API chỉ ở trình duyệt máy này (xem ai.js). */
(function (root) {
  'use strict';
  const LS = 'kshan-claude';
  const MODEL = 'claude-opus-5-5';
  const key = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}').key || ''; } catch (e) { return ''; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => document.querySelector(s);

  const SYS = `Bạn là "Ks Hàn PHATECO" – trợ lý kỹ sư công nghệ hàn (IWE/CWI) của phòng Công nghệ hàn (CNH), Công ty PHATECO. Người hỏi là kỹ sư CNH đang dùng ứng dụng Ks Hàn PHATECO (quản lý PQR, WPS, chứng chỉ thợ, so khớp yêu cầu dự án, xem xét tài liệu, dự toán vật tư hàn) theo ASME IX, AWS D1.1, ISO 15614-1/9606-1, IACS UR W28/W32, quy phạm đăng kiểm (DNV, ABS, NK, LR, BV, VR/QCVN 21), API 1104, DNV-ST-F101.

THỨ TỰ CĂN CỨ (bắt buộc):
1. KHO TRI THỨC NỘI BỘ trước: đã có sẵn vài đoạn trích [K…] trong câu hỏi; dùng công cụ tra_kho_tri_thuc để tra thêm (truy vấn bằng tiếng Anh cho tiêu chuẩn tiếng Anh, kèm mã điều khoản như "QW-451.1", "W28 5.7"; tiếng Việt cho QCVN và giáo trình IWE). Tra 1–4 lần nếu cần.
2. Chỉ khi kho không có hoặc không đủ: dùng web_search. Chỉ lấy làm căn cứ các nguồn tin cậy: trang chính thức của tổ chức tiêu chuẩn và đăng kiểm (ASME, AWS, ISO, IACS, DNV, ABS, ClassNK, LR, BV, Cục Đăng kiểm VN), API, cơ quan nhà nước, TWI, nhà sản xuất vật liệu/thiết bị hàn lớn (Lincoln Electric, ESAB, Kobelco, Hyundai Welding…), tài liệu học thuật. Không dùng diễn đàn, blog không rõ tác giả làm căn cứ chính.
3. Nếu vẫn không có căn cứ: nói rõ là không tìm thấy, rồi gợi ý cách xử lý (tra điều khoản nào, hỏi khách hàng/đăng kiểm/nhà sản xuất gì, cần thử nghiệm gì) và ghi "(cần kỹ sư xác nhận)".

CÁCH TRÌNH BÀY (tiếng Việt, ngắn gọn, Markdown):
- Dòng đầu: câu trả lời trực tiếp.
- "Theo kho tri thức": các ý kèm [K số] và tên tài liệu, trang, điều khoản.
- "Theo nguồn trên mạng": chỉ khi đã dùng web_search; nêu tên nguồn.
- "Gợi ý xử lý": khi cần hành động hoặc khi chưa có căn cứ.
QUY TẮC: Không bịa số liệu, điều khoản, giá trị. Đoạn trích kho có thể là bản OCR/ấn bản cũ – nếu nghi ngờ thì nói. Ảnh/tệp đính kèm: đọc kỹ, chỉ ra vấn đề (khuyết tật hàn, thông số thiếu/sai, không phù hợp tiêu chuẩn), nêu mức độ chắc chắn; không kết luận chất lượng mối hàn chỉ qua ảnh. Kết luận chính thức thuộc người có thẩm quyền của PHATECO.`;

  const TOOLS = [
    { name: 'tra_kho_tri_thuc', description: 'Tra kho tri thức nội bộ của phòng CNH PHATECO (ASME IX 2025, IACS UR W28/W17/W32, QCVN 21, API 1104, DNV-ST-F101, AWS D1.1, ISO 15614-1, ISO 9606-1, giáo trình IWE tiếng Việt, WPS/biểu mẫu PHATECO, kho mở rộng ASME II/V/VIII/B31 nếu máy đã nạp) và dữ liệu trong ứng dụng (PQR, WPS, quy tắc kiểm tra đã đối chiếu). Trả về các đoạn trích có tên tài liệu và trang. Dùng truy vấn ngắn, nhiều từ khoá, có mã điều khoản.',
      input_schema: { type: 'object', properties: { truy_van: { type: 'string', description: 'Từ khoá tìm, ví dụ "QW-451.1 thickness range groove" hoặc "W28 heat input range of approval"' }, so_doan: { type: 'integer', description: 'Số đoạn cần (mặc định 8, tối đa 15)' } }, required: ['truy_van'] } },
    { type: 'web_search_20260318', name: 'web_search', max_uses: 5 }
  ];

  let msgs = [];       // lịch sử gửi API (đã rút gọn)
  let view = [];       // lịch sử hiển thị
  let files = [];      // tệp đính kèm chờ gửi
  let kcount = 0;      // đánh số [K…] trong cuộc hỏi
  let busy = false;

  // ---------- nguồn tri thức trong ứng dụng ----------
  function appChunks() {
    const out = []; const S = root.KSApp && KSApp.state; const C = root.KSCore;
    const R = [...((C && C.RULES) || []), ...((root.KSReview && KSReview.REVIEW_RULES) || [])];
    R.forEach(r => { const t = `${r.id} ${r.std} ${r.ed || ''} ${r.clause}: ${r.title}. ${r.desc}${r.src ? ' (Đã đối chiếu: ' + r.src + ')' : ' (cần kỹ sư xác nhận)'}`; out.push({ d: 'Quy tắc ứng dụng Ks Hàn', p: r.id, t, n: KSKB.fold(t), dn: 'quy tac ung dung' }); });
    if (S) {
      (S.pqrs || []).forEach(p => { const t = `PQR ${p.pqrNo} rev ${p.rev || 0} (${p.status || ''}) ${p.std || ''}: quá trình ${(p.processes || []).map(x => x.code + (x.fno ? ' F' + x.fno : '') + (x.t ? ' t=' + x.t : '')).join('+')}; P-No ${(p.bm1 || {}).pno || ''}-${(p.bm2 || {}).pno || ''}; T=${p.T} mm; vị trí ${p.position || ''}; preheat ${p.preheat || ''}; PWHT ${p.pwht || ''}; va đập ${p.impact ? 'có' : 'không'}${p.sample ? ' (dữ liệu mẫu)' : ''}`; out.push({ d: 'Dữ liệu PQR trong ứng dụng', p: p.pqrNo, t, n: KSKB.fold(t), dn: 'pqr du lieu' }); });
      (S.wpss || []).forEach(w => { const t = `${w.kind || 'WPS'} ${w.wpsNo} rev ${w.rev || 0} (${w.status || ''}) ${w.std || ''}: dự án ${w.project || ''}; PQR hỗ trợ ${(w.pqrIds || []).length}; T ${w.Tmin || ''}–${w.Tmax || ''} mm`; out.push({ d: 'Dữ liệu WPS trong ứng dụng', p: w.wpsNo, t, n: KSKB.fold(t), dn: 'wps du lieu' }); });
    }
    return out;
  }
  function kb(q, k) { return KSKB.search(q, k || 8, appChunks()); }
  function fmtK(list) { return list.map(x => { kcount++; x.k = kcount; return `[K${kcount}] ${x.d}${x.p ? ', tr./mục ' + x.p : ''}\n${x.t}`; }).join('\n\n---\n\n'); }

  // ---------- tệp đính kèm ----------
  const b64 = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  async function imageBlock(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Không đọc được ảnh ' + file.name)); i.src = url; });
      const sc = Math.min(1, 1568 / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.85).split(',')[1] } };
    } finally { URL.revokeObjectURL(url); }
  }
  async function fileBlocks(file) {
    const name = file.name || 'tep';
    if (/^image\//.test(file.type) || /\.(jpe?g|png|webp|gif|bmp|heic)$/i.test(name)) return [{ type: 'text', text: `Ảnh đính kèm: ${name}` }, await imageBlock(file)];
    if (file.type === 'application/pdf' || /\.pdf$/i.test(name)) {
      if (file.size > 25e6) throw new Error(`${name} quá lớn (> 25 MB).`);
      return [{ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: b64(await file.arrayBuffer()) }, title: name }];
    }
    let text = '';
    if (/\.(txt|md|csv|json)$/i.test(name)) text = await file.text();
    else if (root.KSExtract) text = (await KSExtract.fromFile(file)).text || '';
    if (!text.trim()) throw new Error('Không đọc được nội dung ' + name);
    return [{ type: 'text', text: `<tep ten="${name}">\n${text.slice(0, 80000)}\n</tep>` }];
  }

  // ---------- gọi Claude ----------
  async function post(body) {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key(), 'anthropic-version': '2026-10-21', 'anthropic-beta': 'server-side-fallback-2026-07-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = (j.error && j.error.message) || r.statusText;
      if (r.status === 401) throw new Error('Khoá API không đúng hoặc đã bị thu hồi (Cài đặt → Trí tuệ nhân tạo Claude).');
      if (r.status === 402 || /credit|billing/i.test(m)) throw new Error('Tài khoản API hết tín dụng: nạp thêm trong Claude Console → Billing.');
      if (r.status === 429 || r.status === 529) throw new Error('Máy chủ đang bận hoặc vượt hạn mức, thử lại sau ít phút.');
      throw new Error(`Lỗi ${r.status}: ${m}`);
    }
    return j;
  }
  async function run(userContent, onStep) {
    const convo = msgs.concat([{ role: 'user', content: userContent }]);
    let container = null; const used = []; const cites = new Map(); let text = '';
    for (let i = 0; i < 10; i++) {
      const body = { model: MODEL, max_tokens: 16000, fallbacks: 'default', output_config: { effort: 'medium' }, system: SYS, tools: TOOLS, messages: convo };
      if (container) body.container = container;
      const j = await post(body);
      if (j.container && j.container.id) container = j.container.id;
      if (j.stop_reason === 'refusal') throw new Error('Claude từ chối xử lý nội dung này.');
      convo.push({ role: 'assistant', content: j.content });
      (j.content || []).forEach(b => {
        if (b.type === 'text') { text += b.text; (b.citations || []).forEach(c => { if (c.url) cites.set(c.url, c.title || c.url); }); }
        if (b.type === 'server_tool_use' && b.name === 'web_search') onStep('Đang tìm trên mạng: ' + ((b.input || {}).query || ''));
      });
      if (j.stop_reason === 'pause_turn') continue;
      if (j.stop_reason !== 'tool_use') break;
      const results = (j.content || []).filter(b => b.type === 'tool_use').map(b => {
        const q = (b.input || {}).truy_van || ''; onStep('Đang tra kho tri thức: ' + q);
        const r = kb(q, Math.min(15, (b.input || {}).so_doan || 8)); used.push(...r);
        return { type: 'tool_result', tool_use_id: b.id, content: r.length ? fmtK(r) : 'Không tìm thấy đoạn nào phù hợp trong kho tri thức' + (KSKB.ready ? '.' : ' (máy này chưa nạp kho tri thức – chỉ có quy tắc và dữ liệu ứng dụng).') };
      });
      convo.push({ role: 'user', content: results }); text = '';
    }
    return { text: text.trim(), used, cites: [...cites.entries()] };
  }

  // ---------- hiển thị ----------
  function md(s) {
    const lines = esc(s).split('\n'); let html = '', list = null;
    const inline = t => t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[(K\d+)\]/g, '<span class="kref">[$1]</span>').replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    const close = () => { if (list) { html += `</${list}>`; list = null; } };
    lines.forEach(l => {
      let m;
      if ((m = l.match(/^#{1,4}\s+(.*)/))) { close(); html += `<h4>${inline(m[1])}</h4>`; }
      else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; }
      else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; }
      else if (/^\|/.test(l)) { close(); html += `<div class="mono">${inline(l)}</div>`; }
      else if (!l.trim()) { close(); }
      else { close(); html += `<p>${inline(l)}</p>`; }
    });
    close(); return html;
  }
  function render() {
    const box = $('#askmsgs'); if (!box) return;
    box.innerHTML = view.length ? view.map(v => v.role === 'user'
      ? `<div class="am u">${esc(v.text)}${v.files && v.files.length ? `<div class="mu">📎 ${v.files.map(esc).join(', ')}</div>` : ''}</div>`
      : v.role === 'err' ? `<div class="am e">${esc(v.text)}</div>`
      : v.role === 'wait' ? `<div class="am a mu">⏳ ${esc(v.text)}</div>`
      : `<div class="am a">${md(v.text)}${v.cites && v.cites.length ? `<div class="src"><b>Nguồn trên mạng:</b><ol>${v.cites.map(([u, t]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol></div>` : ''}${v.used && v.used.length ? `<details class="src"><summary>Đoạn trích kho tri thức đã dùng (${v.used.length})</summary><ol>${v.used.map(x => `<li><b>[K${x.k}] ${esc(x.d)}${x.p ? ', tr./mục ' + esc(x.p) : ''}</b><br><span class="mu">${esc(x.t.slice(0, 400))}${x.t.length > 400 ? '…' : ''}</span></li>`).join('')}</ol></details>` : ''}<div class="mu sm">AI chỉ đề xuất – kết luận chính thức thuộc người có thẩm quyền.</div></div>`).join('')
      : `<div class="am a"><p><b>Xin chào!</b> Hỏi bất cứ điều gì về hàn, tiêu chuẩn, PQR/WPS, thợ hàn hay cách dùng ứng dụng. Có thể <b>chụp ảnh</b> mối hàn, tài liệu hoặc <b>thả tệp</b> (PDF, ảnh, Excel, Word) vào đây.</p><p class="mu">Trả lời theo thứ tự: kho tri thức nội bộ → nguồn tin cậy trên mạng → gợi ý xử lý. ${KSKB.ready ? 'Kho tri thức: ' + KSKB.stats().map(s => s.name + ' (' + s.chunks + ' đoạn)').join(', ') + '.' : '<b>Máy này chưa nạp kho tri thức</b> (Cài đặt → Kho tri thức) – hiện chỉ dùng quy tắc và dữ liệu ứng dụng.'}</p>${key() ? '' : '<p class="err">Chưa có khoá API Claude: <a href="#/settings">Cài đặt → Trí tuệ nhân tạo Claude</a>.</p>'}<div class="sugg">${['Thợ thi 6G được hàn những tư thế nào theo ASME IX?', 'W28: dải nhiệt lượng được chứng nhận?', 'Màn hình này cần nhập gì?', 'Cách lập WPS từ PQR trong ứng dụng?'].map(q => `<button class="btn sm" data-sg="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`;
    box.querySelectorAll('[data-sg]').forEach(b => b.onclick = () => { $('#askin').value = b.dataset.sg; send(); });
    box.scrollTop = box.scrollHeight;
    const fl = $('#askfiles'); if (fl) fl.innerHTML = files.map((f, i) => `<span class="chip">${esc(f.name)} <a href="#" data-rmf="${i}">✕</a></span>`).join('');
    document.querySelectorAll('[data-rmf]').forEach(a => a.onclick = e => { e.preventDefault(); files.splice(+a.dataset.rmf, 1); render(); });
  }
  function addFiles(list) { [...list].forEach(f => { if (f && f.size) files.push(f); }); render(); }

  async function send() {
    if (busy) return; const inp = $('#askin'); const q = inp.value.trim();
    if (!q && !files.length) return;
    if (!key()) { view.push({ role: 'err', text: 'Chưa có khoá API Claude. Vào Cài đặt → Trí tuệ nhân tạo Claude để nhập khoá.' }); return render(); }
    busy = true; inp.value = ''; const fs = files; files = [];
    const question = q || 'Hãy xem xét tệp/ảnh đính kèm và cho biết các vấn đề cần lưu ý.';
    view.push({ role: 'user', text: question, files: fs.map(f => f.name) }); const wait = { role: 'wait', text: 'Đang tra kho tri thức…' }; view.push(wait); render();
    try {
      const blocks = []; for (const f of fs) { wait.text = 'Đang đọc ' + f.name + '…'; render(); blocks.push(...await fileBlocks(f)); }
      const ctx = root.KSApp && KSApp.context ? KSApp.context() : null;
      const pre = kb(question, 6);
      const text = `${ctx ? `<man_hinh_dang_mo>\n${ctx}\n</man_hinh_dang_mo>\n\n` : ''}<kho_tri_thuc_tra_san>\n${pre.length ? fmtK(pre) : '(không có đoạn phù hợp – hãy tra lại bằng từ khoá tiếng Anh/mã điều khoản)'}\n</kho_tri_thuc_tra_san>\n\n<cau_hoi>\n${question}\n</cau_hoi>`;
      wait.text = 'Ks Hàn PHATECO đang suy nghĩ…'; render();
      const r = await run([...blocks, { type: 'text', text }], s => { wait.text = s; render(); });
      view.pop(); view.push({ role: 'a', text: r.text || '(không có nội dung)', cites: r.cites, used: [...pre, ...r.used] });
      // lưu lịch sử gọn: câu hỏi (không kèm trích đoạn/tệp) + câu trả lời
      msgs.push({ role: 'user', content: question + (fs.length ? `\n(Đã đính kèm: ${fs.map(f => f.name).join(', ')})` : '') }, { role: 'assistant', content: r.text || '…' });
      if (msgs.length > 16) msgs = msgs.slice(-16);
    } catch (e) { view.pop(); view.push({ role: 'err', text: e.message }); }
    busy = false; render();
  }

  // ---------- khung giao diện ----------
  function mount() {
    if ($('#askfab')) return;
    const fab = document.createElement('button'); fab.id = 'askfab'; fab.title = 'Hỏi Ks Hàn PHATECO'; fab.setAttribute('aria-label', 'Hỏi Ks Hàn PHATECO'); fab.textContent = '?';
    const pn = document.createElement('div'); pn.id = 'askpanel'; pn.hidden = true;
    pn.innerHTML = `<div class="askhd"><img src="icon.svg" width="26" height="26" alt=""><b>Hỏi Ks Hàn PHATECO</b><span style="flex:1"></span><button class="btn sm" id="asknew" title="Bắt đầu cuộc hỏi mới">Mới</button><button class="btn sm" id="askx" aria-label="Đóng">✕</button></div>
      <div id="askmsgs"></div><div id="askfiles"></div>
      <div class="askin"><textarea id="askin" rows="2" placeholder="Nhập câu hỏi… (Enter để gửi, Shift+Enter xuống dòng). Có thể dán ảnh hoặc thả tệp vào đây."></textarea>
      <div class="bar" style="margin:4px 0 0"><label class="btn sm" title="Chụp ảnh bằng camera">📷 Chụp ảnh<input type="file" accept="image/*" capture="environment" id="askcam" hidden></label><label class="btn sm" title="Chọn ảnh/tệp">📎 Tệp<input type="file" multiple accept="image/*,.pdf,.xlsx,.xls,.csv,.docx,.txt,.md" id="askfile" hidden></label><span style="flex:1"></span><button class="btn pri" id="asksend">Gửi</button></div>
      <div class="mu sm">Câu hỏi, tệp và trích đoạn liên quan được gửi tới Anthropic (Claude) để xử lý.</div></div>`;
    document.body.append(fab, pn);
    const toggle = open => { pn.hidden = !open; fab.classList.toggle('on', open); if (open) { render(); setTimeout(() => $('#askin').focus(), 50); } };
    fab.onclick = () => toggle(pn.hidden);
    $('#askx').onclick = () => toggle(false);
    $('#asknew').onclick = () => { msgs = []; view = []; files = []; kcount = 0; render(); };
    $('#asksend').onclick = send;
    $('#askin').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } };
    $('#askcam').onchange = e => { addFiles(e.target.files); e.target.value = ''; };
    $('#askfile').onchange = e => { addFiles(e.target.files); e.target.value = ''; };
    $('#askin').onpaste = e => { const fl = [...(e.clipboardData || {}).files || []]; if (fl.length) { e.preventDefault(); addFiles(fl); } };
    pn.ondragover = e => { e.preventDefault(); pn.classList.add('drag'); };
    pn.ondragleave = () => pn.classList.remove('drag');
    pn.ondrop = e => { e.preventDefault(); pn.classList.remove('drag'); addFiles(e.dataTransfer.files); };
    root.KSAsk.open = (q) => { toggle(true); if (q) { $('#askin').value = q; } };
  }
  root.KSAsk = { mount, open: () => { } };
})(window);
