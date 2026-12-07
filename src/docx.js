/* Tạo tệp Word .docx tối giản (không cần thư viện, chạy offline).
 * KSDocx.build(blocks) -> Uint8Array. blocks: [{h:'..'} | {p:'..', bold, size, align} | {table:[[cell,...],...], widths:[...], header:true}]
 */
(function (root) {
  'use strict';
  const enc = s => new TextEncoder().encode(s);
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) { // [{name, data:Uint8Array}] - store, không nén
    const parts = [], central = []; let off = 0;
    files.forEach(f => {
      const name = enc(f.name), d = f.data, crc = crc32(d);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, d);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true);
      c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + d.length;
    });
    const cs = central.reduce((a, b) => a + b.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    const all = [...parts, ...central, new Uint8Array(e.buffer)];
    const out = new Uint8Array(all.reduce((a, b) => a + b.length, 0)); let p = 0; all.forEach(a => { out.set(a, p); p += a.length; });
    return out;
  }
  const x = s => String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const run = (text, o = {}) => String(text === null || text === undefined ? '' : text).split('\n').map((ln, i) =>
    `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${o.bold ? '<w:b/>' : ''}${o.color ? `<w:color w:val="${o.color}"/>` : ''}<w:sz w:val="${o.size || 18}"/></w:rPr>${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${x(ln)}</w:t></w:r>`).join('');
  const para = (text, o = {}) => `<w:p><w:pPr><w:spacing w:before="0" w:after="${o.after === undefined ? 60 : o.after}"/>${o.align ? `<w:jc w:val="${o.align}"/>` : ''}</w:pPr>${run(text, o)}</w:p>`;
  function table(rows, widths, header) {
    const total = 10466; // A4 trừ lề (twips)
    const n = Math.max(...rows.map(r => r.length));
    const w = widths || Array(n).fill(1); const sum = w.reduce((a, b) => a + b, 0);
    const tw = w.map(v => Math.round(v / sum * total));
    const b = '<w:top w:val="single" w:sz="4" w:color="808080"/><w:left w:val="single" w:sz="4" w:color="808080"/><w:bottom w:val="single" w:sz="4" w:color="808080"/><w:right w:val="single" w:sz="4" w:color="808080"/><w:insideH w:val="single" w:sz="4" w:color="808080"/><w:insideV w:val="single" w:sz="4" w:color="808080"/>';
    let s = `<w:tbl><w:tblPr><w:tblW w:w="${total}" w:type="dxa"/><w:tblBorders>${b}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="60" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${tw.map(v => `<w:gridCol w:w="${v}"/>`).join('')}</w:tblGrid>`;
    rows.forEach((r, ri) => {
      s += '<w:tr>';
      let ci = 0;
      r.forEach(cell => {
        const c = (cell && typeof cell === 'object') ? cell : { t: cell };
        const span = c.span || 1; const wd = tw.slice(ci, ci + span).reduce((a, b2) => a + b2, 0); ci += span;
        const shade = (header && ri === 0) || c.head ? '<w:shd w:val="clear" w:color="auto" w:fill="E7EEF7"/>' : '';
        s += `<w:tc><w:tcPr><w:tcW w:w="${wd}" w:type="dxa"/>${span > 1 ? `<w:gridSpan w:val="${span}"/>` : ''}${shade}</w:tcPr>${para(c.t, { bold: (header && ri === 0) || c.head || c.bold, size: 17, after: 0, color: c.color })}</w:tc>`;
      });
      s += '</w:tr>';
    });
    return s + '</w:tbl>' + para('', { after: 60 });
  }
  function build(blocks) {
    let body = '';
    blocks.forEach(b => {
      if (b.h) body += para(b.h, { bold: true, size: b.size || 22, after: 80, color: b.color || '1F3A5F' });
      else if (b.table) body += table(b.table, b.widths, b.header);
      else body += para(b.p, b);
    });
    const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
    const rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
    return zip([{ name: '[Content_Types].xml', data: enc(ct) }, { name: '_rels/.rels', data: enc(rels) }, { name: 'word/document.xml', data: enc(doc) }]);
  }
  const api = { build, zip, crc32 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KSDocx = api;
})(typeof window !== 'undefined' ? window : globalThis);
