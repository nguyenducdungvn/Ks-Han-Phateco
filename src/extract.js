/* Trích chữ từ tệp trong trình duyệt: ảnh (OCR Tesseract.js), PDF (pdf.js, OCR nếu là bản scan), Word .docx, Excel, CSV/TXT.
 * Thư viện nằm sẵn trong lib/ và chỉ tải khi cần. Dữ liệu tài liệu KHÔNG gửi lên máy chủ nào: OCR chạy trong trình duyệt.
 */
(function (root) {
  'use strict';
  const LIBS = { // thư viện đóng gói sẵn trong thư mục lib/ (không phụ thuộc CDN)
    tesseract: 'lib/tesseract/tesseract.min.js', tWorker: 'lib/tesseract/worker.min.js', tCore: 'lib/tesseract', tLang: 'lib/tessdata',
    pdf: 'lib/pdfjs/pdf.min.js', pdfWorker: 'lib/pdfjs/pdf.worker.min.js', xlsx: 'lib/xlsx/xlsx.full.min.js'
  };
  const abs = u => new URL(u, location.href).href;
  const loaded = {};
  function load(url) {
    if (loaded[url]) return loaded[url];
    return (loaded[url] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = abs(url); s.onload = res; s.onerror = () => { delete loaded[url]; rej(new Error('Không tải được thư viện đọc tài liệu: ' + url)); }; document.head.appendChild(s); }));
  }
  let worker = null;
  async function ocrWorker(progress) {
    await load(LIBS.tesseract);
    if (!worker) worker = await root.Tesseract.createWorker(['vie', 'eng'], 1, { workerPath: abs(LIBS.tWorker), corePath: abs(LIBS.tCore), langPath: abs(LIBS.tLang), logger: m => { if (m.status === 'recognizing text') progress && progress('Đang đọc chữ', m.progress); else progress && progress('Chuẩn bị OCR: ' + m.status, m.progress || 0); } });
    return worker;
  }
  async function ocrImage(src, progress) {
    const w = await ocrWorker(progress);
    const r = await w.recognize(src);
    return { text: r.data.text, conf: r.data.confidence };
  }
  // ảnh -> canvas phóng to cho OCR
  function imageToCanvas(file) {
    return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const k = Math.min(2.5, Math.max(1, 2200 / Math.max(img.width, img.height))); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); res(c); }; img.onerror = () => rej(new Error('Không đọc được ảnh (định dạng HEIC? hãy chụp/lưu dạng JPG hoặc PNG)')); img.src = URL.createObjectURL(file); });
  }
  async function pdfText(file, progress) {
    await load(LIBS.pdf); const pdfjs = root.pdfjsLib; pdfjs.GlobalWorkerOptions.workerSrc = abs(LIBS.pdfWorker);
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pages = []; let ocrUsed = false, confs = [];
    for (let i = 1; i <= Math.min(doc.numPages, 15); i++) {
      progress && progress(`Đọc trang ${i}/${doc.numPages}`, (i - 1) / doc.numPages);
      const pg = await doc.getPage(i); const tc = await pg.getTextContent();
      let lines = {}; tc.items.forEach(it => { const y = Math.round(it.transform[5] / 3); (lines[y] = lines[y] || []).push([it.transform[4], it.str]); });
      let txt = Object.keys(lines).sort((a, b) => b - a).map(y => lines[y].sort((a, b) => a[0] - b[0]).map(x => x[1]).join('  ')).join('\n');
      if (txt.replace(/\s/g, '').length < 40) { // bản scan -> OCR
        const vp = pg.getViewport({ scale: 2.2 }); const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
        await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; const r = await ocrImage(c, progress); txt = r.text; ocrUsed = true; confs.push(r.conf);
      }
      pages.push(txt);
    }
    return { text: pages.join('\n\n'), conf: confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : null, ocr: ocrUsed, pages: doc.numPages };
  }
  // giải nén zip (docx) bằng DecompressionStream có sẵn trong trình duyệt
  async function unzipEntry(buf, name) {
    const dv = new DataView(buf); let eocd = -1;
    for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Tệp Word hỏng hoặc không phải .docx');
    let p = dv.getUint32(eocd + 16, true); const n = dv.getUint16(eocd + 10, true); const dec = new TextDecoder();
    for (let k = 0; k < n; k++) {
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const fname = dec.decode(new Uint8Array(buf, p + 46, nl));
      if (fname === name) {
        const lnl = dv.getUint16(off + 26, true), lel = dv.getUint16(off + 28, true); const data = new Uint8Array(buf, off + 30 + lnl + lel, csize);
        if (method === 0) return dec.decode(data);
        const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return await new Response(ds).text();
      }
      p += 46 + nl + el + cl;
    }
    throw new Error('Không thấy ' + name);
  }
  async function docxText(file) {
    const xml = await unzipEntry(await file.arrayBuffer(), 'word/document.xml');
    const s = xml.replace(/<w:tab\/>/g, '  ').replace(/<\/w:tc>/g, '  | ').replace(/<\/w:p>/g, '\n').replace(/<\/w:tr>/g, '\n').replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    return { text: s.replace(/\n\s*\|\s*\n/g, '\n').replace(/\n{3,}/g, '\n\n') };
  }
  async function xlsxText(file) {
    await load(LIBS.xlsx); const wb = root.XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: 'array' });
    return { text: wb.SheetNames.map(n => '# ' + n + '\n' + root.XLSX.utils.sheet_to_csv(wb.Sheets[n], { FS: '  |  ', blankrows: false })).join('\n\n') };
  }
  async function fromFile(file, progress) {
    const name = (file.name || '').toLowerCase(), type = file.type || '';
    if (/^image\//.test(type) || /\.(jpe?g|png|webp|bmp|gif|tiff?)$/.test(name)) { progress && progress('Chuẩn bị ảnh', 0); const c = await imageToCanvas(file); const r = await ocrImage(c, progress); return { ...r, ocr: true, kind: 'Ảnh' }; }
    if (type === 'application/pdf' || name.endsWith('.pdf')) return { ...(await pdfText(file, progress)), kind: 'PDF' };
    if (name.endsWith('.docx')) return { ...(await docxText(file)), kind: 'Word' };
    if (name.endsWith('.doc')) throw new Error('Tệp .doc (Word cũ) chưa hỗ trợ – hãy lưu lại dạng .docx hoặc PDF');
    if (/\.(xlsx|xlsm|xls)$/.test(name)) return { ...(await xlsxText(file)), kind: 'Excel' };
    if (/\.(csv|txt)$/.test(name) || /^text\//.test(type)) return { text: await file.text(), kind: 'Văn bản' };
    throw new Error('Chưa hỗ trợ loại tệp này: ' + (file.name || type));
  }
  root.KSExtract = { fromFile, unzipEntry, LIBS };
})(window);
