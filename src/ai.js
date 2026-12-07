/* Nhận xét bổ sung bằng Claude (Anthropic Messages API, gọi thẳng từ trình duyệt bằng khoá API của người dùng).
   Khoá chỉ lưu ở trình duyệt máy này (localStorage), không nằm trong dữ liệu đồng bộ Drive hay tệp sao lưu. */
(function (root) {
  'use strict';
  const LS = 'kshan-claude';
  const MODEL = 'claude-opus-5-5';
  const cfg = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } };
  const setCfg = o => localStorage.setItem(LS, JSON.stringify(Object.assign(cfg(), o)));

  async function call(system, userText, maxTokens) {
    const key = cfg().key; if (!key) throw new Error('Chưa nhập khoá API Claude (Cài đặt → Trí tuệ nhân tạo Claude).');
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2026-10-21',
        'anthropic-beta': 'server-side-fallback-2026-07-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: MODEL, max_tokens: maxTokens || 16000, fallbacks: 'default', output_config: { effort: 'medium' },
        system, messages: [{ role: 'user', content: userText }] })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = (j.error && j.error.message) || r.statusText;
      if (r.status === 401) throw new Error('Khoá API không đúng hoặc đã bị thu hồi.');
      if (r.status === 402 || /credit|billing/i.test(m)) throw new Error('Tài khoản API hết tín dụng: nạp thêm trong Claude Console → Billing.');
      if (r.status === 429) throw new Error('Gọi quá nhanh hoặc vượt hạn mức, thử lại sau ít phút.');
      throw new Error(`Lỗi ${r.status}: ${m}`);
    }
    if (j.stop_reason === 'refusal') throw new Error('Claude từ chối xử lý nội dung này.');
    const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
    return { text, usage: j.usage || {}, truncated: j.stop_reason === 'max_tokens' };
  }

  const SYS = `Bạn là kỹ sư hàn giàu kinh nghiệm (IWE/CWI), hỗ trợ phòng Công nghệ hàn (CNH) của PHATECO xem xét PQR, WPS, chứng chỉ thợ hàn theo ASME IX, AWS D1.1, ISO 15614-1/9606-1, IACS UR W28/W32 và quy phạm đăng kiểm (DNV, ABS, NK, LR, BV, VR), API 1104, DNV-ST-F101.
Nguyên tắc bắt buộc:
- Chỉ dựa trên văn bản tài liệu và thông số được cung cấp. KHÔNG bịa số liệu, không đoán giá trị không có trong tài liệu.
- Mỗi nhận xét nêu điều khoản tham chiếu (ví dụ "ASME IX QW-451.1"). Điều khoản hoặc giá trị bạn không chắc chắn thì ghi rõ "(cần kỹ sư xác nhận)".
- Văn bản có thể do OCR đọc sai; nếu số liệu bất thường, nói là nghi đọc sai thay vì kết luận lỗi.
- Không lặp lại các nhận xét mà bộ quy tắc của ứng dụng đã nêu, trừ khi bạn không đồng ý (khi đó nói rõ lý do).
- Kết luận chính thức thuộc người có thẩm quyền; bạn chỉ đề xuất.
Trả lời bằng tiếng Việt, ngắn gọn, dạng danh sách gạch đầu dòng, chia 3 mục: "Lỗi / không phù hợp", "Cần làm rõ / bổ sung", "Nhận xét khác".`;

  async function reviewDoc(rv) {
    const f = Object.entries(rv.fields || {}).filter(([, v]) => v && v.value).map(([k, v]) => `${k}: ${v.value}`).join('\n');
    const fi = ((rv.result || {}).findings || []).map(x => `[${x.level}] ${x.item}: ${x.msg} (${x.clause || ''})`).join('\n');
    const text = String(rv.text || '').slice(0, 60000);
    const u = `Loại tài liệu: ${rv.type || 'chưa rõ'}\n\n<thong_so_da_xac_nhan>\n${f}\n</thong_so_da_xac_nhan>\n\n<nhan_xet_cua_bo_quy_tac>\n${fi}\n</nhan_xet_cua_bo_quy_tac>\n\n<van_ban_tai_lieu>\n${text}\n</van_ban_tai_lieu>\n\nHãy xem xét tài liệu và đưa ra nhận xét bổ sung.`;
    return call(SYS, u, 16000);
  }
  async function test() { const r = await call("Trả lời đúng một từ.", "Trả lời: OK", 2000); return r.text; }

  root.KSAI = { MODEL, get key() { return cfg().key || ''; }, setKey: k => setCfg({ key: String(k || '').trim() }), clearKey: () => setCfg({ key: '' }), reviewDoc, test };
})(window);
