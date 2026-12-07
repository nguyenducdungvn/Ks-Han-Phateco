/* Kho tri thức cho mục "Hỏi Ks Hàn PHATECO".
   - Gói kho (.json.gz) đóng gói từ tài liệu Markdown nội bộ (tiêu chuẩn, giáo trình IWE, WPS hiện có) bằng
     Tai-lieu-nguon/_md_log/dung_kho_tri_thuc.py. Có bản quyền → KHÔNG nằm trong kho GitHub, chỉ nạp từ tệp
     hoặc từ Drive chung của phòng, lưu trong IndexedDB của từng máy.
   - Tìm kiếm: khớp từ khoá (bỏ dấu tiếng Việt, giữ mã điều khoản như QW-451.1, §5.7), trọng số kiểu BM25.
   Chạy được trong trình duyệt (window.KSKB) và Node (module.exports, chỉ phần tìm kiếm). */
(function (root) {
  'use strict';
  const DB = 'kshan-kb', ST = 'packs';
  let packs = [];      // [{name, built, src, docs, chunks}]
  let flat = null;     // [{d, p, t, n}] gộp mọi gói, n = chữ đã bỏ dấu
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const STOP = new Set(('la va cua co cho khi thi duoc nhung cac mot nay do voi trong theo neu de ve tu nhu the nao gi bao nhieu hay khong can phai lam sao the nao a o e ' +
    'the and of to in for on is are be or by with what which how does do an as at from this that it can any shall should when').split(' '));
  function tokens(q) {
    const f = fold(q).replace(/§\s*/g, '§');
    const out = []; const re = /§?[a-z0-9]+(?:[.\-/][a-z0-9]+)*/g; let m;
    while ((m = re.exec(f))) { const t = m[0].replace(/[.\-/]+$/, ''); if (t.length < 2 && !/\d/.test(t)) continue; if (STOP.has(t)) continue; out.push(t); }
    return [...new Set(out)].slice(0, 20);
  }
  // Từ điển Việt → Anh để tìm trong tiêu chuẩn tiếng Anh
  const GLOSS = [['chieu day', 'thickness'], ['chung nhan', 'qualified qualification'], ['tu the', 'position'], ['nhiet luong', 'heat input'], ['nung nong so bo', 'preheat'], ['gia nhiet', 'preheat'],
    ['giua lop', 'interpass'], ['tho han', 'welder'], ['vat lieu han', 'filler metal consumable'], ['que han', 'electrode'], ['day han', 'wire'], ['kim loai co ban', 'base metal'], ['kim loai dap', 'weld metal deposit'],
    ['uon', 'bend'], ['keo', 'tensile tension'], ['va dap', 'impact charpy toughness'], ['do cung', 'hardness'], ['khuyet tat', 'imperfection defect discontinuity'], ['nut', 'crack'], ['ro khi', 'porosity'],
    ['khong ngau', 'lack of fusion incomplete penetration'], ['khi bao ve', 'shielding gas'], ['xu ly nhiet', 'heat treatment pwht'], ['bien so cot yeu', 'essential variable'], ['hieu luc', 'validity'],
    ['gia han', 'revalidation prolongation renewal'], ['dai', 'range'], ['duong kinh', 'diameter'], ['ong', 'pipe'], ['tam', 'plate'], ['moi han goc', 'fillet weld'], ['giap moi', 'butt groove'],
    ['chup phim', 'radiographic'], ['sieu am', 'ultrasonic'], ['tu tinh', 'magnetic particle'], ['tham thau', 'penetrant'], ['kiem tra', 'examination test'], ['nghiem thu', 'acceptance criteria'],
    ['quy trinh han', 'welding procedure'], ['mau thu', 'test coupon specimen'], ['tieu chuan', 'standard'], ['dang kiem', 'classification society'], ['thep khong gi', 'stainless steel'], ['cuong do', 'strength'],
    ['gioi han chay', 'yield strength'], ['do bo', 'reinforcement'], ['chan', 'root'], ['mat', 'face'], ['canh', 'side'], ['lop', 'layer pass'], ['dong dien', 'current amperage'], ['dien ap', 'voltage'], ['toc do han', 'travel speed']];
  function expand(q) { const f = ' ' + fold(q) + ' '; const add = []; GLOSS.forEach(([v, e]) => { if (f.includes(' ' + v + ' ')) add.push(e); }); return add.length ? q + ' ' + add.join(' ') : q; }
  function setPacks(list) { packs = list; flat = null; }
  function build() {
    if (flat) return flat; flat = [];
    packs.forEach((pk, pi) => pk.chunks.forEach(c => flat.push({ d: pk.docs[c[0]].t, p: c[1], t: c[2], n: fold(c[2]), dn: fold(pk.docs[c[0]].t) })));
    return flat;
  }
  function count(hay, needle) { let n = 0, i = 0; while (n < 6 && (i = hay.indexOf(needle, i)) !== -1) { n++; i += needle.length; } return n; }
  // Trả về k đoạn liên quan nhất: [{d, p, t, score}]
  function search(q, k, extra) {
    const F = build().concat(extra || []); if (!F.length) return [];
    const tk = tokens(expand(q)); if (!tk.length) return [];
    const N = F.length; const sc = new Float64Array(N);
    tk.forEach(t => {
      const w = /[a-z§].*\d|\d.*[a-z]/.test(t) && /[-.§]|^[a-z]+\d/.test(t) ? 4 : /^\d+$/.test(t) ? 0.5 : 1; // mã điều khoản (QW-451.1, W28, 6G) nặng ký, số trần nhẹ ký
      const tf = new Uint8Array(N); let df = 0;
      for (let i = 0; i < N; i++) { const c = count(F[i].n, t); if (c) { tf[i] = c; df++; } }
      if (!df) return; const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5)) * w;
      for (let i = 0; i < N; i++) if (tf[i]) { const len = F[i].n.length / 1200; sc[i] += idf * (tf[i] * 2.2) / (tf[i] + 1.2 * (0.25 + 0.75 * len)); if (F[i].dn.includes(t)) sc[i] += idf * 0.6; }
    });
    // cụm hai từ liền nhau
    for (let j = 0; j + 1 < tk.length; j++) { const ph = tk[j] + ' ' + tk[j + 1]; for (let i = 0; i < N; i++) if (sc[i] && F[i].n.includes(ph)) sc[i] += 1.5; }
    const idx = []; for (let i = 0; i < N; i++) if (sc[i] > 0) idx.push(i);
    idx.sort((a, b) => sc[b] - sc[a]);
    const out = []; const perDoc = {};
    for (const i of idx) { const d = F[i].d; if ((perDoc[d] = (perDoc[d] || 0) + 1) > 4) continue; out.push({ d, p: F[i].p, t: F[i].t, score: +sc[i].toFixed(2) }); if (out.length >= (k || 12)) break; }
    return out;
  }
  function stats() { return packs.map(p => ({ name: p.name, built: p.built, src: p.src, docs: p.docs.length, chunks: p.chunks.length })); }

  // ---- lưu trữ IndexedDB (trình duyệt) ----
  function open() { return new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function tx(mode, fn) { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(ST, mode); const r = fn(t.objectStore(ST)); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); }
  async function loadAll() { const all = await tx('readonly', s => s.getAll()); setPacks((all || []).filter(p => p && p.chunks)); return stats(); }
  async function parse(buf) {
    let bytes = new Uint8Array(buf);
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) { const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')); bytes = new Uint8Array(await new Response(ds).arrayBuffer()); }
    const pk = JSON.parse(new TextDecoder().decode(bytes));
    if (!pk || !Array.isArray(pk.docs) || !Array.isArray(pk.chunks)) throw new Error('Tệp không phải gói kho tri thức.');
    return pk;
  }
  async function addPack(buf, src, modified) {
    const pk = await parse(buf); pk.src = src || ''; pk.modified = modified || '';
    await tx('readwrite', s => s.put(pk, pk.name)); await loadAll(); return pk;
  }
  async function clear() { await tx('readwrite', s => s.clear()); setPacks([]); }
  // Đồng bộ từ Drive chung: tải gói mới hơn bản trên máy
  async function syncDrive() {
    if (!root.KSCloud || !KSCloud.user || KSCloud.mode !== 'shared') return { skipped: true };
    const files = await KSCloud.kbList(); let n = 0;
    for (const f of files) {
      const name = f.name.replace(/\.json(\.gz)?$/i, ''); const have = packs.find(p => p.name === name);
      if (have && have.modified === f.modifiedTime) continue;
      await addPack(await KSCloud.kbDownload(f.id), 'Drive chung', f.modifiedTime); n++;
    }
    return { updated: n, total: files.length };
  }
  const api = { fold, tokens, expand, search, setPacks, stats, loadAll, addPack, clear, syncDrive, parse, get ready() { return packs.length > 0; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KSKB = api;
})(typeof window !== 'undefined' ? window : globalThis);
