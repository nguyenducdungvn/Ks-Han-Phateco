/* Ks Hàn PHATECO – xem xét tài liệu PQR / WPS / WPQ từ văn bản trích ra (OCR, PDF, Word, Excel).
 * Chỉ dùng quy tắc có điều khoản; mọi kết luận là ĐỀ XUẤT, quy tắc chưa xác nhận -> "Cần kỹ sư xác nhận".
 * Chạy được trong trình duyệt (window.KSReview) và Node. Phụ thuộc KSCore (thicknessRange, checkPQR...).
 */
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./core.js') : root.KSCore;

  // ----- Quy tắc xem xét (hiển thị chung với trang Quy tắc) -----
  const REVIEW_RULES = [
    { id: 'RV-483', std: 'ASME IX', ed: '2025', clause: 'QW-200.2, QW-483', cat: 'Xem xét PQR', title: 'PQR ghi đủ biến số và kết quả thử', desc: 'PQR phải ghi các biến số cốt yếu (và cốt yếu bổ sung khi có va đập) thực tế đã dùng, kết quả thử và xác nhận của nhà sản xuất (QW-200.2).', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-200.2 (tr. 150)' },
    { id: 'RV-TEN', std: 'ASME IX', ed: '2025', clause: 'QW-451.1, QW-153', cat: 'Xem xét PQR', title: 'Số mẫu kéo và tiêu chí kéo', desc: 'Giáp mối: 2 mẫu kéo. UTS ≥ UTS tối thiểu quy định của vật liệu cơ bản (hoặc ≥ 95% nếu đứt ở kim loại cơ bản ngoài vùng hàn).', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-153.1 (tr. 68), Table QW-451.1 (tr. 257)' },
    { id: 'RV-BEND', std: 'ASME IX', ed: '2025', clause: 'QW-451.1, QW-163', cat: 'Xem xét PQR', title: 'Số mẫu uốn và tiêu chí uốn', desc: 'Giáp mối: 4 mẫu uốn (2 mặt + 2 chân); T ≥ 10 mm được thay bằng 4 uốn cạnh; T ≥ 19 mm dùng uốn cạnh. Không có vết hở > 3 mm theo mọi hướng.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-163 (tr. 69), Table QW-451.1 ghi chú (5)' },
    { id: 'RV-UTS', std: 'ASME II-A', ed: '2023', clause: 'Bảng UTS tối thiểu (SA-516, SA-106, SA-36, SA-312, SA-240…)', cat: 'Xem xét PQR', title: 'UTS tối thiểu của vật liệu phổ biến', desc: 'Giá trị UTS tối thiểu danh định theo tiêu chuẩn vật liệu, dùng để so kết quả kéo.', confirmed: false,
      data: { 'SA-516 GR.70': 485, 'SA-516 GR.60': 415, 'SA-106 GR.B': 415, 'SA-53 GR.B': 415, 'SA-36': 400, 'A36': 400, 'SA-312 TP304': 515, 'SA-312 TP316': 515, 'SA-240 304': 515, 'SA-240 316': 515, 'SA-333 GR.6': 415 } },
    { id: 'RV-482', std: 'ASME IX', ed: '2025', clause: 'QW-200.1, QW-482', cat: 'Xem xét WPS', title: 'WPS ghi đủ biến số và PQR hỗ trợ', desc: 'WPS phải nêu biến số cốt yếu, không cốt yếu (và cốt yếu bổ sung khi cần) và số PQR hỗ trợ.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-200.1 (tr. 80)' },
    { id: 'RV-484', std: 'ASME IX', ed: '2025', clause: 'QW-301.4, QW-484', cat: 'Xem xét chứng chỉ thợ', title: 'WPQ ghi đủ thông tin', desc: 'Ghi biến số thực tế, dải chứng nhận, kết quả kiểm tra, WPS áp dụng, xác nhận của nhà sản xuất.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-301.4 (tr. 125)' },
    { id: 'RV-POS', std: 'ASME IX', ed: '2025', clause: 'QW-461.9', cat: 'Xem xét chứng chỉ thợ', title: 'Tư thế được chứng nhận (giáp mối)', desc: '1G→F; 2G→F,H; 3G→F,V; 4G→F,O; 3G+4G→F,V,O; 2G+3G+4G→mọi tư thế; 5G→F,V,O; 6G→mọi tư thế; 2G+5G→mọi tư thế (rãnh, ống ≤ 610 mm theo bảng).', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, Table QW-461.9 (tr. 267)',
      data: { '1G': ['F'], '2G': ['F', 'H'], '3G': ['F', 'V'], '4G': ['F', 'O'], '5G': ['F', 'V', 'O'], '6G': ['F', 'H', 'V', 'O'] } },
    { id: 'RV-WT', std: 'ASME IX', ed: '2025', clause: 'QW-452.1(b)', cat: 'Xem xét chứng chỉ thợ', title: 'Chiều dày đắp được chứng nhận cho thợ', desc: 'Mọi t → tối đa 2t; t ≥ 13 mm và ≥ 3 lớp → tối đa theo chiều dày hàn.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, Table QW-452.1(b) (tr. 259)' },
    { id: 'RV-OD', std: 'ASME IX', ed: '2025', clause: 'QW-452.3', cat: 'Xem xét chứng chỉ thợ', title: 'Đường kính ống được chứng nhận cho thợ', desc: 'OD mẫu < 25 mm → min = OD mẫu; 25–73 mm → min 25 mm; > 73 mm → min 73 mm.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, Table QW-452.3 (tr. 259)' },
    { id: 'RV-RPT-ID', std: 'Bảo vệ dữ liệu cá nhân', ed: '', clause: 'Thực hành PHATECO', cat: 'Xem xét báo cáo thử / NDT', title: 'Không ghi số CMND/CCCD của thợ', desc: 'Báo cáo, PQR chỉ ghi mã thợ (stamp). Số giấy tờ tuỳ thân 9–12 chữ số không đưa vào hồ sơ trình khách.', confirmed: true, by: 'Quy định nội bộ (giả định)', at: '2026-12-09', src: 'Quy định nội bộ PHATECO (giả định, chờ anh Dũng xác nhận)' },
    { id: 'RV-RPT-METHOD', std: 'DNV-ST-F101', ed: '2021', clause: 'App.B', cat: 'Xem xét báo cáo thử / NDT', title: 'Ghi tiêu chuẩn phương pháp thử', desc: 'Báo cáo thử phải ghi tiêu chuẩn phương pháp cụ thể (ví dụ ISO 6892-1 kéo, ISO 7438 / ISO 5173 uốn, ISO 148-1 va đập, ISO 6507-1 độ cứng, ISO 17639 macro, ASTM E415 hoá). Ghi chung "DNV Rules" là chưa đủ.', confirmed: false, src: 'DNV-ST-F101 (2021) App.B; [B.2.5.4] (tr. 322) dẫn ISO 7438. Danh sách tiêu chuẩn khác là giả định, cần kỹ sư xác nhận' },
    { id: 'RV-RPT-NDT', std: 'DNV-ST-F101', ed: '2021', clause: 'App.D', cat: 'Xem xét báo cáo thử / NDT', title: 'Báo cáo NDT ghi quy trình, tiêu chuẩn chấp nhận, nhân viên', desc: 'Báo cáo NDT ghi số quy trình NDT đã duyệt, tiêu chuẩn chấp nhận, thời điểm kiểm tra so với lúc hàn xong, và tên + cấp chứng chỉ người thực hiện / đánh giá.', confirmed: false, src: 'DNV-ST-F101 (2021) App.D – cần kỹ sư xác nhận điều khoản cụ thể' },
    { id: 'RV-RPT-REQ', std: 'DNV-ST-F101', ed: '2021', clause: '[C.6.3]', cat: 'Xem xét báo cáo thử / NDT', title: 'Kết quả ghi kèm giá trị yêu cầu', desc: 'Mỗi kết quả "đạt" nên ghi kèm giá trị yêu cầu và điều khoản (Rm ≥ SMTS, Charpy TB / đơn lẻ, HV10 tối đa…), đính kèm số liệu gốc, ảnh macro, sơ đồ đo cứng.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-09', src: 'DNV-ST-F101 (2021) [C.6.3.2]–[C.6.3.12] (tr. 364–365)' },
    { id: 'RV-RPT-TXT', std: 'Trình bày', ed: '', clause: '', cat: 'Xem xét báo cáo thử / NDT', title: 'Lỗi chính tả, lỗi bảng tính', desc: 'Phát hiện lỗi chính tả hay gặp và lỗi công thức Excel (#DIV/0!, #REF!, #VALUE!) trong tài liệu.', confirmed: true, by: 'Quy định nội bộ (giả định)', at: '2026-12-09', src: 'Danh sách từ sai hay gặp (giả định)' },
    { id: 'RV-CONT', std: 'ASME IX', ed: '2025', clause: 'QW-322.1', cat: 'Xem xét chứng chỉ thợ', title: 'Duy trì hiệu lực (continuity)', desc: 'Chứng nhận hết hiệu lực nếu thợ không hàn bằng quá trình đó trong 6 tháng; cần hồ sơ duy trì.', confirmed: true, by: 'Đối chiếu tài liệu gốc', at: '2026-12-07', src: 'ASME IX 2025, QW-322.1 (tr. 128)' }
  ];

  // ----- tiện ích -----
  const norm = t => String(t || '').replace(/\r/g, '').replace(/[‐‑–—]/g, '-').replace(/[“”″]/g, '"').replace(/[ \t]+/g, ' ');
  function toNum(s) {
    if (s === null || s === undefined) return null; s = String(s).trim().replace(',', '.');
    let m = s.match(/^(\d+)-(\d+)\/(\d+)$/); if (m) return +m[1] + m[2] / m[3];
    m = s.match(/^(\d+)\/(\d+)$/); if (m) return m[1] / m[2];
    const n = parseFloat(s); return isNaN(n) ? null : n;
  }
  const mmOf = (v, unit) => v === null ? null : (/in|"/i.test(unit || '') ? Math.round(v * 25.4 * 10) / 10 : v);
  const uniq = a => [...new Set(a.filter(x => x !== null && x !== undefined && x !== ''))];
  const all = (t, re) => [...t.matchAll(re)];
  function first(t, re) { const m = t.match(re); return m ? m : null; }
  const lineOf = (t, re) => (t.split('\n').find(l => re.test(l)) || '');

  const PROC_WORDS = [['SMAW', /\bSMAW\b|\b111\b(?=[^\d])|hồ quang tay|que bọc/i], ['GTAW', /\bGTAW\b|\bTIG\b|\b141\b/i], ['GMAW', /\bGMAW\b|\bMAG\b(?! dây lõi)|\b135\b/i],
    ['FCAW', /\bFCAW\b|\b136\b|lõi thuốc/i], ['SAW', /\bSAW\b|\b121\b|dưới lớp thuốc/i], ['PAW', /\bPAW\b|plasma/i]];

  function detectType(text) {
    const t = norm(text); const s = { PQR: 0, WPS: 0, WPQ: 0, RPT: 0 };
    const add = (k, re, w) => { s[k] += (t.match(re) || []).length * w; };
    add('PQR', /Procedure Qualification Record|QW-483|\bPQR\b/gi, 2); add('PQR', /tensile test|guided[- ]bend|tension test|toughness test|ultimate/gi, 1);
    add('WPS', /Welding Procedure Specification|QW-482|\bWPS\b/gi, 1); add('WPS', /supporting PQR/gi, 4);
    add('WPQ', /Welder Performance Qualification|QW-484|\bWPQ\b|welder'?s name|stamp no|range qualified|chứng chỉ thợ|thẻ thợ/gi, 3);
    add('RPT', /acceptance (?:criteria|standard)|examination (?:direct|method)|date of (?:inspection|testing)/gi, 3);
    add('RPT', /testing laboratory|test(?:ing)? laboratory|NDT report|lab(?:oratory)? test report/gi, 8);
    add('RPT', /test(?:ing)? report|testing laboratory|radiograph(?:ic)? (?:test|examination)|ultrasonic (?:test|examination)|magnetic particle|visual (?:examination|inspection) report|NDT report|báo cáo (?:thử|kiểm tra)|phòng thí nghiệm|film density|IQI|yoke|lifting power|probe/gi, 3);
    const best = Object.entries(s).sort((a, b) => b[1] - a[1])[0];
    return { type: best[1] ? best[0] : '', scores: s };
  }

  // ----- trích thông số -----
  function extract(text, type) {
    const t = norm(text).replace(/\(?\bQW-\d+(?:\.\d+)*(?:\([a-z]\))?\)?/gi, ' ');
    const f = {};
    const set = (k, v, raw) => { f[k] = { value: v === null || v === undefined ? '' : String(v), raw: raw || '' }; };
    const num1 = (re, conv) => { const m = first(t, re); if (!m) return null; const v = toNum(m[1]); return { v: conv ? conv(v, m[2]) : v, raw: m[0].trim() }; };
    const idRe = k => new RegExp(k + '\\s*(?:No\\.?|Number|Num|#|số)\\s*[:#.]?\\s*([A-Z0-9][A-Z0-9\\-\\/\\.]*[A-Z0-9])', 'i');
    if (type === 'PQR') { const m = first(t, idRe('PQR')); set('docNo', m && m[1], m && m[0]); }
    if (type === 'WPS') { const m = first(t, idRe('WPS')); set('docNo', m && m[1], m && m[0]); }
    if (type === 'WPQ') { const m = first(t, /(?:WPQ|Certificate|Cert\.|Chứng chỉ)\s*(?:No\.?|số|#)\s*[:#]?\s*([A-Z0-9][\w\-\/\.]*)/i); set('docNo', m && m[1], m && m[0]); }
    if (type !== 'WPS') { const m = first(t, /WPS\s*(?:No\.?|Number|Identification|followed|số)?\s*[:#.]?\s*([A-Z0-9][A-Z0-9\-\/\.]*[A-Z0-9])/i); set('wpsRef', m && m[1], m && m[0]); }
    if (type === 'WPS') { const m = first(t, /(?:Supporting\s*PQR|PQR\s*hỗ\s*trợ)[^\n:]*[:#]?\s*([A-Z0-9][\w\-\/\., ]*)/i); set('supportPqr', m && m[1].replace(/[ ,]+$/, ''), m && m[0]); }
    { const m = first(t, /\bRev(?:ision)?\.?\s*(?:No\.?)?\s*[:#]?\s*(\d{1,2}|[A-Z])\b/i); set('rev', m && m[1], m && m[0]); }
    { const m = first(t, /(?:Date|Ngày)[^\n\d]{0,25}((?:[0-3]?\d)[\/.\-](?:[01]?\d)[\/.\-](?:19|20)?\d\d|(?:19|20)\d\d[\/.\-][01]?\d[\/.\-][0-3]?\d)/i); set('date', m && m[1], m && m[0]); }
    { const s = /F\s*-?\s*101/i.test(t) ? 'DNV-ST-F101' : /API\s*(?:Std\.?\s*)?1104/i.test(t) ? 'API 1104' : /UR\s*W\s*28|\bIACS\b|\bDNV\b|\bABS\b|American Bureau|ClassNK|Nippon Kaiji|Lloyd'?s Register|Bureau Veritas|Đăng kiểm Việt Nam|\bVR\b|QCVN\s*21/i.test(t) ? 'IACS UR W28' : /ASME\s*(?:BPVC\s*)?(?:Sec(?:tion)?\.?\s*)?IX/i.test(t) ? 'ASME IX' : /AWS\s*D1\.1/i.test(t) ? 'AWS D1.1' : /ISO\s*9606/i.test(t) ? 'ISO 9606-1' : /ISO\s*15614/i.test(t) ? 'ISO 15614-1' : ''; set('std', s); }
    { const socs = [['DNV', /\bDNV\b|Det Norske/i], ['ABS', /\bABS\b|American Bureau/i], ['NK', /ClassNK|Nippon Kaiji|\bNKK\b/i], ['LR', /Lloyd'?s Register|\bLRS?\b/], ['BV', /Bureau Veritas|\bBV\b/], ['VR', /Đăng kiểm Việt Nam|Vietnam Register|\bVR\b/]].filter(([, re]) => re.test(t)).map(([c]) => c); set('society', socs.join(', ')); }
    { const g = uniq(all(t, /\b(?:Grade\s*)?([ABDEF]H(?:32|36|40)|[ADEF]H?(?:420|460|500|550|620|690)|X\s?(?:42|46|52|56|60|65|70|80))\b/g).map(m => m[1].replace(/\s/g, ''))); set('grade', g.join(', ')); }
    { const hv = all(t, /HV\s*10[^\d\n]{0,25}(\d{3})|(\d{3})\s*HV\s*10/gi).map(m => +(m[1] || m[2])); set('hardness', hv.length ? Math.max(...hv) : ''); }
    set('processes', PROC_WORDS.filter(([, re]) => re.test(t)).map(([c]) => c).join(', '));
    const specs = uniq(all(t, /\b(S?A)[\s\-]?(36|53|105|106|179|192|240|283|285|312|333|335|516|537)\b(?:\s*(?:Gr(?:ade)?\.?|TP|Type)\s*([A-Z0-9]+))?/gi).map(m => `${m[1].toUpperCase()}-${m[2]}${m[3] ? (/^(TP|Type)/i.test(m[0].slice(m[0].indexOf(m[2]) + m[2].length).trim()) ? ' TP' : ' Gr.') + m[3].toUpperCase() : ''}`));
    set('specs', specs.join('; '));
    const pnos = uniq(all(t, /\bP[\s\-]*No\.?\s*[:#]?\s*(\d{1,2}[A-H]?)\b/gi).map(m => m[1].toUpperCase()));
    set('pno', pnos.join(', '));
    set('gno', uniq(all(t, /\bGr(?:ou)?p\.?\s*No\.?\s*[:#]?\s*(\d)\b/gi).map(m => m[1])).join(', '));
    set('fno', uniq(all(t, /\bF[\s\-]*No\.?\s*[:#]?\s*(\d{1,2})\b/gi).map(m => m[1])).join(', '));
    set('ano', uniq(all(t, /\bA[\s\-]*No\.?\s*[:#]?\s*(\d{1,2})\b/gi).map(m => m[1])).join(', '));
    set('sfa', uniq(all(t, /\bSFA\s*(?:No\.?)?\s*[:#]?\s*(5\.\d{1,2})\b/gi).map(m => m[1])).join(', '));
    set('aws', uniq(all(t, /\b(E\d{4,5}(?:-[A-Z0-9]+)?|ER\d{2,3}[A-Z]{0,2}(?:-\w+)?|E\d{2}T-?\d+[A-Z0-9\-]*|F\d[A-Z]\d+-E[A-Z0-9]+)\b/g).map(m => m[1])).join(', '));
    if (type === 'WPS') {
      const m = first(t, /(?:Thickness|Chiều dày)[^\n]{0,40}?(?:range|dải|qualified|base metal)?[^\n\d]{0,20}(\d+(?:[.,]\d+)?|\d+\/\d+)\s*(mm|in\.?|")?\s*(?:-|to|đến|÷)\s*(\d+(?:[.,]\d+)?|\d+\/\d+)\s*(mm|in\.?|")?/i);
      set('Tmin', m && mmOf(toNum(m[1]), m[2] || m[4]), m && m[0]); set('Tmax', m && mmOf(toNum(m[3]), m[4] || m[2]), m && m[0]);
    } else {
      const m = num1(/(?:Coupon\s*)?(?:Thickness|Chiều dày|\bT\s*=)[^\n\d]{0,40}?(\d+(?:[.,]\d+)?|\d+-\d+\/\d+|\d+\/\d+)\s*(mm|in\.?|")?/i, mmOf);
      set('T', m && m.v, m && m.raw);
    }
    { const m = num1(/(?:Deposited\s*(?:weld\s*)?(?:metal\s*)?thickness|\bt\s*=|chiều dày đắp)[^\n\d]{0,25}(\d+(?:[.,]\d+)?)\s*(mm|in\.?|")?/i, mmOf); set('t', m && m.v, m && m.raw); }
    { const m = num1(/(?:\bOD\b|Outside\s*Diameter|Đường kính ngoài|Pipe\s*(?:size|dia))[^\n\d]{0,20}(\d+(?:[.,]\d+)?)\s*(mm|in\.?|")?/i, mmOf); set('od', m && m.v, m && m.raw); }
    const qRe = /position[s]?\s*qualified|tư thế (?:được )?chứng nhận|range qualified.*position/i;
    const qLine0 = lineOf(t, qRe); const qi = qLine0.search(qRe); const qLine = qi >= 0 ? qLine0.slice(qi) : '';
    const posTested = uniq(all(qLine ? t.replace(qLine, '') : t, /\b([1-6]G(?:R)?|[1-5]F)\b/g).map(m => m[1]));
    const allPos = /position[s]?[^\n]{0,15}\b(all|tất cả)\b/i.test(t) && !qLine;
    set('positions', posTested.length ? posTested.join(', ') : (allPos ? 'All' : ''));
    if (type === 'WPQ') set('posQualified', uniq((qLine.match(/\b(F|H|V|O|All|Tất cả)\b/gi) || []).map(x => x.length > 1 ? 'ALL' : x.toUpperCase())).join(', '), qLine);
    set('uphill', /uphill|vertical\s*up|progression\s*[:\-]?\s*up|đứng lên/i.test(t) ? 'Có' : (/downhill|vertical\s*down/i.test(t) ? 'Không (xuống)' : ''));
    const tc = (v, u) => (v !== null && /F/i.test(u || '') ? Math.round((v - 32) * 5 / 9) : v);
    { const m = num1(/Pre[- ]?heat[^\n\d]{0,40}(\d{1,3})\s*°?\s*([CF])?\b/i, tc); set('preheat', m && m.v, m && m.raw); }
    { const m = num1(/Interpass[^\n\d]{0,40}(\d{2,3})\s*°?\s*([CF])?\b/i, tc); set('interpass', m && m.v, m && m.raw); }
    { const l = lineOf(t, /PWHT|Post\s*weld\s*heat|nhiệt luyện sau hàn/i); const none = /none|n\/a|not\s*applicable|không|\bnil\b|—\s*$/i.test(l);
      const tm = l.match(/(\d{3})\s*°?\s*([CF])/); set('pwht', none ? 'NONE' : (tm ? `${tc(+tm[1], tm[2])} °C` : (l ? '?' : '')), l.trim()); }
    { const m = first(t, /(\bAr(?:gon)?\b\s*(?:99[.,]9+\s*%)?(?:\s*\+\s*\d+\s*%\s*CO2)?|\d+\s*%\s*Ar\s*\+\s*\d+\s*%\s*CO2|100\s*%\s*CO2|CO2\s*(?:100\s*%)?)/i); set('gas', m && m[1].trim(), m && m[0]); }
    { const m = first(t, /\b(DCEP|DCEN|DC\s*\+|DC\s*-|DC\s*\(?\s*E[PN]\s*\)?|AC)\b/i); set('polarity', m && m[1].replace(/\s+/g, ''), m && m[0]); }
    { const m = first(t, /(?:Amp(?:s|ere|erage)?|Current\s*\(A\)|Dòng điện)[^\n\d]{0,20}(\d{2,4}\s*(?:-|to)\s*\d{2,4}|\d{2,4})/i); set('amps', m && m[1].replace(/\s+/g, ''), m && m[0]); }
    { const m = first(t, /(?:Volt(?:s|age)?|Điện áp)[^\n\d]{0,20}(\d{1,2}(?:[.,]\d)?\s*(?:-|to)\s*\d{1,2}(?:[.,]\d)?|\d{1,2}(?:[.,]\d)?)/i); set('volts', m && m[1].replace(/\s+/g, ''), m && m[0]); }
    { const m = num1(/Heat\s*input[^\n\d]{0,25}(\d+(?:[.,]\d+)?)\s*(kJ\/mm|kJ\/in|J\/in)?/i, (v, u) => /J\/in/i.test(u || '') ? (/kJ/i.test(u) ? Math.round(v / 25.4 * 100) / 100 : Math.round(v / 25400 * 100) / 100) : v); set('heatInput', m && m.v, m && m.raw); }
    set('impact', /Charpy|\bCVN\b|impact\s*test|toughness\s*test|va đập/i.test(t) ? 'Có' : '');
    // thử kéo
    const ten = all(t, /(\d{3}(?:[.,]\d+)?)\s*(MPa|N\/mm2|N\/mm²)/gi).map(m => toNum(m[1])).filter(v => v >= 250 && v <= 1200);
    const tenK = all(t, /(\d{2,3}(?:[.,]\d{3})?)\s*psi/gi).map(m => Math.round(toNum(m[1].replace(/[.,](?=\d{3}\b)/, '')) * 0.00689476)).filter(v => v >= 250 && v <= 1200);
    set('tensile', [...ten, ...tenK].join(', '));
    set('fracture', /base\s*metal|kim loại cơ bản|\bBM\b/i.test(lineOf(t, /fracture|failure|vị trí đứt|location/i)) ? 'Kim loại cơ bản' : (/weld|mối hàn|\bWM\b/i.test(lineOf(t, /fracture|failure|vị trí đứt|location/i)) ? 'Kim loại mối hàn' : ''));
    const bends = all(t, /\b(face|root|side|mặt|chân|cạnh)\s*(?:bend|uốn)|uốn\s*(mặt|chân|cạnh)/gi);
    set('bendCount', bends.length ? String(bends.length) : '');
    set('bendTypes', uniq(bends.map(m => (m[1] || m[2] || '').toLowerCase().replace('mặt', 'face').replace('chân', 'root').replace('cạnh', 'side'))).join(', '));
    const rej = /reject|\bfail(?:ed)?\b|không đạt|open\s*defect\s*>|crack(?:ed)?\b/i.test(t), acc = /accept(?:able|ed)?|\bpass(?:ed)?\b|\bđạt\b|satisfactory|no\s*(?:open\s*)?(?:defect|discontinuit)/i.test(t);
    set('result', rej ? 'Có ghi "không đạt/reject"' : (acc ? 'Ghi "đạt/accept"' : ''));
    if (type === 'WPQ') {
      const w = first(t, /(?:Welder'?s?\s*name|Họ tên thợ|Tên thợ)\s*[:\-]?\s*([A-ZÀ-Ỹa-zà-ỹ][^\n|:]{2,40}?)(?=\s{2,}|\s+(?:Stamp|ID\b|Identification|Cert|Mã)|\s*$)/im); set('welder', w && w[1].trim(), w && w[0]);
      const id = first(t, /(?:Stamp|Identification|Welder\s*ID|Mã thợ)\s*(?:No\.?)?\s*[:#]?\s*([A-Z0-9][\w\-]*)/i); set('welderId', id && id[1], id && id[0]);
      set('exam', [/visual|VT\b|ngoại quan/i.test(t) ? 'VT' : '', /radiograph|\bRT\b|chụp phim/i.test(t) ? 'RT' : '', /ultrason|\bUT\b|siêu âm/i.test(t) ? 'UT' : '', bends.length ? 'Uốn' : ''].filter(Boolean).join(', '));
    }
    if (type === 'RPT') {
      const u = t.replace(/<br\s*\/?>/gi, ' ').replace(/\*\*|^#+\s*/gm, '');
      const g = (re, i = 1) => { const m = first(u, re); return m ? [m[i].trim(), m[0]] : ['', '']; };
      let [rn, rr] = g(/Report\s*No\.?\s*[:#]?\s*([A-Z0-9][\w\-\/\.]*\d[\w\-\/\.]*)/i); if (!rn) [rn, rr] = g(/Báo cáo số\s*[:#]?\s*([A-Z0-9][\w\-\/\.]*\d[\w\-\/\.]*)/i); set('docNo', rn, rr);
      set('kind', [/visual|\bVT\b|ngoại quan/i.test(u) ? 'VT' : '', /radiograph|\bRT\b/i.test(u) ? 'RT' : '', /ultrason|\bUT\b/i.test(u) ? 'UT' : '', /magnetic particle|\bMT\b|\bMPI\b/i.test(u) ? 'MT' : '', /penetrant|\bPT\b/i.test(u) ? 'PT' : '', /tensile|bend test|charpy|impact|hardness|macro/i.test(u) ? 'Cơ lý' : '', /spectro|chemical|E415|QMatrix/i.test(u) ? 'Hoá' : ''].filter(Boolean).join(', '));
      const lb = g(/^\s*\|?\s*([^\n|]*(?:LABORATORY|Laboratory|OFFSHORE SERVICES|NDT[^\n|]*SERVICE|Phòng thí nghiệm)[^\n|]*)/m); set('lab', lb[0].slice(0, 80), lb[1]);
      const dt = g(/(?:Date of (?:testing|inspection|test|examination)|Test date|Ngày (?:thử|kiểm tra))\s*[:#]?\s*(\d{1,2}[\-\/\.](?:\d{1,2}|[A-Za-z]{3})[\-\/\.]\d{2,4})/i); const dt2 = dt[0] ? dt : g(/\b(\d{1,2}[\-\/](?:\d{1,2}|[A-Z][a-z]{2})[\-\/](?:20)?\d{2})\b/); set('date', dt2[0], dt2[1]);
      const cp = g(/(?:Coupon\s*(?:No|Name)|Weld\s*No|Joint\s*No|PQR\s*No)\.?\s*[:#]?\s*([A-Z][\w\-\/\.]*\d[\w\-\/\.]*)/i); set('coupon', cp[0], cp[1]);
      const mt = g(/(?:Test\s*method|Testing\s*method|Phương pháp thử)\s*[:#]?\s*([^\n|]{3,80})/i); set('method', mt[0], mt[1]);
      const pr = g(/Procedure[ \t]*No\.?[ \t]*[:#]?[ \t]*([A-Z0-9][\w\-\/\.]*\d[\w\-\/\.]*)/i); set('procNo', pr[0], pr[1]);
      const ac = g(/Acceptance[ \t]*(?:Standard|Criteria)[ \t]*[:#]?[ \t]*([A-Z][^\n|]{3,80})/i); set('acceptStd', /^(Page|Report|Procedure|Date)/i.test(ac[0]) ? '' : ac[0], ac[1]);
      const pe = g(/((?:Level\s*(?:I{1,3}|[123])\b|Cấp\s*[123]\b|PCN\b|ASNT\b|ISO\s*9712)[^\n]{0,40})/i); set('personnel', pe[0], pe[1]);
      const body = u.split('\n').filter(l => !/ABBREVIATION|Legend|Levend|Chú thích/i.test(l)).join('\n').replace(/\bREJ\s*:\s*Rejected/gi, '');
      const rj = /\breject(?:ed)?\b|\bfail(?:ed)?\b|không đạt/i.test(body), acc = /accept(?:able|ed)?|\bACC\b|\bpass(?:ed)?\b|\bđạt\b|satisfactory/i.test(body);
      set('result', rj ? 'Có ghi "không đạt/reject"' : acc ? 'Ghi "đạt/accept"' : '');
    }
    set('signature', /certif(?:y|ied)|approved|reviewed|signature|signed|người duyệt|ký|witness|inspector|examiner/i.test(t) ? 'Có' : '');
    return f;
  }

  // ----- trường cần có theo loại -----
  const FIELDS = {
    RPT: [['docNo', 'Số báo cáo', ''], ['kind', 'Loại báo cáo (VT, RT, UT, MT, PT, cơ lý, hoá)', ''], ['lab', 'Đơn vị thực hiện', ''], ['date', 'Ngày kiểm tra / thử', ''], ['coupon', 'Mẫu / mối hàn / PQR liên quan', ''], ['method', 'Tiêu chuẩn phương pháp thử', 'App.B'], ['procNo', 'Số quy trình NDT', 'App.D'], ['acceptStd', 'Tiêu chuẩn chấp nhận', 'App.D'], ['personnel', 'Người thực hiện / cấp chứng chỉ', 'App.D'], ['result', 'Kết luận ghi trên báo cáo', '']],
    PQR: [['docNo', 'Số PQR', 'QW-483'], ['date', 'Ngày', 'QW-483'], ['wpsRef', 'WPS/pWPS', 'QW-483'], ['std', 'Tiêu chuẩn', ''], ['society', 'Đăng kiểm chứng kiến', ''], ['grade', 'Cấp thép / mác ống', 'UR W28 §5.2'], ['hardness', 'Độ cứng HV10 lớn nhất', 'UR W28 §4.2.2'], ['processes', 'Quá trình (QW-401)', 'QW-401'], ['specs', 'Mác vật liệu', 'QW-403'], ['pno', 'P-No.', 'QW-403.11'], ['gno', 'Group No.', 'QW-403.5'], ['T', 'Chiều dày mẫu T (mm)', 'QW-451.1'], ['t', 'Chiều dày đắp t (mm)', 'QW-404.30'],
      ['fno', 'F-No.', 'QW-404.4'], ['ano', 'A-No.', 'QW-404.5'], ['sfa', 'SFA', 'QW-404.12'], ['aws', 'AWS class', 'QW-404.12'], ['positions', 'Vị trí hàn', 'QW-405'], ['uphill', 'Hàn đứng lên', 'QW-405.2'], ['preheat', 'Preheat (°C)', 'QW-406.1'], ['interpass', 'Giữa lớp (°C)', 'QW-406.3'], ['pwht', 'PWHT', 'QW-407.1'], ['gas', 'Khí bảo vệ', 'QW-408.2'], ['polarity', 'Dòng/cực', 'QW-409.4'],
      ['amps', 'Dòng điện (A)', 'QW-409'], ['volts', 'Điện áp (V)', 'QW-409'], ['heatInput', 'Nhiệt lượng (kJ/mm)', 'QW-409.1'], ['tensile', 'UTS các mẫu kéo (MPa)', 'QW-153'], ['fracture', 'Vị trí đứt', 'QW-153'], ['bendCount', 'Số mẫu uốn', 'QW-451.1'], ['bendTypes', 'Loại uốn', 'QW-160'], ['impact', 'Có thử va đập', 'QW-170'], ['result', 'Kết luận ghi trên tài liệu', ''], ['signature', 'Có ký xác nhận', 'QW-200.2']],
    WPS: [['docNo', 'Số WPS', 'QW-482'], ['rev', 'Rev', ''], ['date', 'Ngày', ''], ['supportPqr', 'PQR hỗ trợ', 'QW-200.1'], ['std', 'Tiêu chuẩn', ''], ['society', 'Đăng kiểm', ''], ['grade', 'Cấp thép / mác ống', ''], ['processes', 'Quá trình', 'QW-401'], ['specs', 'Mác vật liệu', 'QW-403'], ['pno', 'P-No.', 'QW-403.11'], ['Tmin', 'T min (mm)', 'QW-451.1'], ['Tmax', 'T max (mm)', 'QW-451.1'], ['fno', 'F-No.', 'QW-404.4'], ['ano', 'A-No.', 'QW-404.5'], ['sfa', 'SFA', 'QW-404.12'], ['aws', 'AWS class', 'QW-404.12'],
      ['positions', 'Vị trí', 'QW-405.1'], ['preheat', 'Preheat min (°C)', 'QW-406.1'], ['interpass', 'Giữa lớp max (°C)', 'QW-406.2'], ['pwht', 'PWHT', 'QW-407.1'], ['gas', 'Khí', 'QW-408'], ['polarity', 'Dòng/cực', 'QW-409.4'], ['amps', 'Dòng (A)', 'QW-409.8'], ['volts', 'Áp (V)', 'QW-409.8'], ['heatInput', 'Nhiệt lượng max', 'QW-409.1'], ['impact', 'Có yêu cầu va đập', ''], ['signature', 'Có ký duyệt', '']],
    WPQ: [['docNo', 'Số chứng chỉ', 'QW-484'], ['welder', 'Họ tên thợ', 'QW-301.4'], ['welderId', 'Mã/stamp thợ', 'QW-301.4'], ['wpsRef', 'WPS áp dụng', 'QW-301.2'], ['date', 'Ngày thử', 'QW-322'], ['std', 'Tiêu chuẩn', ''], ['society', 'Đăng kiểm', ''], ['processes', 'Quá trình', 'QW-353'], ['pno', 'P-No.', 'QW-423'], ['fno', 'F-No.', 'QW-433'], ['T', 'Chiều dày mẫu (mm)', 'QW-452'], ['t', 'Chiều dày đắp t (mm)', 'QW-452.1(b)'], ['od', 'OD mẫu (mm)', 'QW-452.3'],
      ['positions', 'Tư thế thử', 'QW-461'], ['posQualified', 'Tư thế ghi được chứng nhận', 'QW-461.9'], ['uphill', 'Hàn đứng lên', 'QW-405.3'], ['exam', 'Phương pháp kiểm tra', 'QW-302'], ['result', 'Kết quả ghi', 'QW-304/QW-163'], ['signature', 'Có ký xác nhận', 'QW-301.4']]
  };

  // ----- xem xét -----
  function review(type, F, ctx) {
    ctx = ctx || {}; const rules = [...(ctx.rules || C.RULES), ...REVIEW_RULES.map(r => ({ ...r, ...((ctx.ruleState || {})[r.id] || {}) }))];
    const conf = id => !(rules.find(r => r.id === id) || {}).confirmed;
    const v = k => (F[k] && F[k].value !== undefined) ? String(F[k].value).trim() : '';
    const n = k => toNum(v(k));
    const out = []; const add = (level, item, msg, rid, clause) => out.push({ level, item, msg, rule: rid, clause: clause || (rules.find(r => r.id === rid) || {}).clause || '', confirm: rid ? conf(rid) : false });
    const need = (keys, rid) => keys.forEach(k => { const d = FIELDS[type].find(x => x[0] === k); if (!v(k)) add('error', d[1], 'Không tìm thấy trên tài liệu (hoặc chưa nhập khi xác nhận).', rid, d[2]); });
    const procs = v('processes').split(/[,;+ ]+/).filter(Boolean);
    const gasProc = procs.some(p => ['GTAW', 'GMAW', 'FCAW', 'PAW'].includes(p));
    if (!type) { add('error', 'Loại tài liệu', 'Không nhận ra là PQR, WPS hay chứng chỉ thợ. Hãy chọn loại.', null, ''); return summarize(out); }

    const fmS = C.fam(v('std')); const special = fmS === 'IACS' || fmS === 'API' || fmS === 'F101';
    if (type === 'PQR' && special) {
      const pipe = fmS !== 'IACS'; const rid = fmS === 'IACS' ? 'W-TEST' : fmS === 'API' ? 'P-API' : 'P-F101';
      need(['docNo', 'date', 'processes', 'grade', 'T', 'preheat', 'tensile', 'signature'], rid);
      if (!pipe && !v('society')) add('warn', 'Đăng kiểm', 'Chưa thấy đăng kiểm chứng kiến (DNV, ABS, NK, LR, BV, VR) – WPQR đăng kiểm phải có xác nhận của đăng kiểm.', 'C-SOC');
      if (gasProc && !v('gas')) add('error', 'Khí bảo vệ', `Quá trình ${procs.join('+')} cần ghi khí bảo vệ.`, rid);
      if (!v('heatInput') && !pipe) add('warn', 'Nhiệt lượng', 'Chưa thấy nhiệt lượng – cần để xác định dải 0,75–1,25×.', 'W-HI');
      const T = n('T');
      if (!pipe) {
        if (T !== null) { const rg = C.w28Range(T, false); if (rg) add('info', 'Dải chiều dày được chứng nhận', `T = ${T} mm → ${rg.min}–${rg.max} mm (nhiều lượt; hàn một lượt mỗi phía dải hẹp hơn).`, 'W-THK'); }
        if (v('grade')) add('info', 'Cấp thép được chứng nhận', `${v('grade')}: cùng và thấp hơn cấp độ dai; cùng và tối đa hai mức bền thấp hơn (thép cường độ cao: một mức).`, 'W-GRADE');
        if (!v('impact')) add('error', 'Thử va đập', 'WPQR thép thân tàu phải có thử va đập Charpy (tâm mối hàn, đường chảy, HAZ).', 'W-TEST');
        const bc = n('bendCount'); if (bc !== null && bc < 4) add('error', 'Số mẫu uốn', `Đọc được ${bc} mẫu uốn; cần 4 mẫu.`, 'W-TEST');
        if (T !== null && T >= 12 && v('bendTypes') && !/side/.test(v('bendTypes'))) add('info', 'Loại uốn', `T = ${T} mm ≥ 12 mm: được phép thay 2 uốn chân + 2 uốn mặt bằng 4 uốn cạnh (không bắt buộc).`, 'W-TEST');
        const g = C.parseGrade(v('grade')); const reh = g ? (g.group === 'H' ? g.s : [235, 315, 355, 390][g.lvl]) : null;
        const lim = reh === null ? 350 : reh <= 420 ? 350 : reh <= 690 ? 420 : null;
        const hv = n('hardness');
        if (reh !== null && reh < 355) { if (hv !== null) add('info', 'Độ cứng', `Cấp ${v('grade')} (ReH ${reh} MPa < 355): không bắt buộc đo độ cứng.`, 'W-TEST'); }
        else if (hv === null) add('warn', 'Độ cứng', `Chưa thấy kết quả độ cứng HV10 (bắt buộc với thép ReH ≥ 355 MPa${reh ? ', cấp ' + v('grade') + ' ReH ' + reh : ''}).`, 'W-TEST');
        else if (lim === null) add('info', 'Độ cứng', `HV10 lớn nhất ${hv}; cấp ReH > 690 – giới hạn theo thoả thuận/đăng kiểm.`, 'W-TEST');
        else if (hv > lim) add('error', 'Độ cứng', `HV10 lớn nhất ${hv} > ${lim} (giới hạn cho ${lim === 350 ? 'ReH ≤ 420' : '420 < ReH ≤ 690'} MPa).`, 'W-TEST');
        else add('ok', 'Độ cứng', `HV10 lớn nhất ${hv} ≤ ${lim}.`, 'W-TEST');
      } else {
        add('info', 'Biến số cốt yếu', `${v('std')}: ứng dụng chưa có dải số – kỹ sư đối chiếu bảng biến số cốt yếu của tiêu chuẩn.`, rid);
        if (fmS === 'F101') add('info', 'AUT', 'Kiểm tra siêu âm tự động mối hàn vòng theo DNV-RP-F118 (chứng nhận hệ thống AUT, không thay WPQ).', 'P-F101');
      }
      const tens = v('tensile').split(/[,; ]+/).map(toNum).filter(x => x !== null);
      if (tens.length && tens.length < 2) add('error', 'Số mẫu kéo', `Đọc được ${tens.length} giá trị; cần ít nhất 2 mẫu kéo ngang.`, rid);
      if (/không đạt|reject/i.test(v('result'))) add('error', 'Kết luận', 'Tài liệu có ghi "không đạt/reject/crack" – kiểm tra lại kết quả từng mẫu.', rid);
      if (ctx.pqrs && v('docNo') && ctx.pqrs.some(p => p.pqrNo === v('docNo'))) add('info', 'Kho PQR', `PQR ${v('docNo')} đã có trong kho – đối chiếu số liệu với bản trong kho.`, null, '');
    }
    if (type === 'WPS' && special) {
      need(['docNo', 'supportPqr', 'processes', 'grade', 'preheat', 'amps', 'volts'], fmS === 'IACS' ? 'W-THK' : fmS === 'API' ? 'P-API' : 'P-F101');
      if (!v('positions')) add('warn', 'Vị trí', 'Chưa thấy vị trí hàn áp dụng.', fmS === 'IACS' ? 'W-POS' : null, '');
      if (fmS === 'IACS' && !v('heatInput')) add('warn', 'Nhiệt lượng', 'WPS đăng kiểm cần giới hạn nhiệt lượng trong 0,75–1,25× giá trị WPQR.', 'W-HI');
      if (!v('signature')) add('warn', 'Phê duyệt', 'Chưa thấy chữ ký/duyệt (và xác nhận của đăng kiểm nếu quy phạm yêu cầu).', null, '');
      add('info', 'Đối chiếu WPQR', 'Đối chiếu dải chi tiết: nhập WPQR vào kho rồi lập WPS từ Yêu cầu dự án để ứng dụng kiểm theo tiêu chuẩn tương ứng.', null, '');
    }
    if (type === 'WPQ' && special) {
      need(['welder', 'welderId', 'date', 'processes', 'positions', 'result', 'signature'], null);
      add('info', 'Chứng chỉ thợ', fmS === 'IACS' ? 'Chứng chỉ thợ cho đăng kiểm tàu: kiểm theo IACS UR W32 / ISO 9606-1 và quy phạm đăng kiểm – ứng dụng chưa có bảng dải; kỹ sư xét.' : `Chứng chỉ thợ theo ${v('std')}: kỹ sư xét theo phần chứng nhận thợ của tiêu chuẩn.`, null, '');
      if (/không đạt|reject/i.test(v('result'))) add('error', 'Kết quả', 'Có ghi "không đạt/reject" – không cấp chứng chỉ.', null, '');
    }

    if (type === 'PQR' && !special) {
      need(['docNo', 'date', 'processes', 'pno', 'T', 'fno', 'ano', 'preheat', 'pwht', 'tensile', 'bendCount', 'signature'], 'RV-483');
      if (gasProc && !v('gas')) add('error', 'Khí bảo vệ', `Quá trình ${procs.join('+')} cần ghi khí bảo vệ.`, 'RV-483', 'QW-408.2');
      if (!v('amps') || !v('volts')) add('warn', 'Đặc tính điện', 'Chưa thấy dòng/áp thực tế đã dùng.', 'RV-483', 'QW-409');
      if (v('impact') && !v('heatInput')) add('warn', 'Nhiệt lượng', 'Có thử va đập nhưng chưa thấy nhiệt lượng (biến số cốt yếu bổ sung).', 'RV-483', 'QW-409.1');
      if (v('impact') && !v('gno')) add('warn', 'Group No.', 'Có thử va đập: cần ghi Group No. của vật liệu.', 'RV-483', 'QW-403.5');
      if (v('pwht') === '?') add('warn', 'PWHT', 'Có mục PWHT nhưng không đọc được nhiệt độ/thời gian hoặc "None".', 'RV-483', 'QW-407.1');
      const T = n('T');
      if (T !== null) { const rg = C.thicknessRange(T, !!v('impact')); add('info', 'Dải chiều dày được chứng nhận', `T = ${T} mm → ${rg.min}–${rg.max} mm.`, 'R-THK', rg.clauses.join(', ')); if (n('t') !== null) add('info', 'Chiều dày đắp tối đa', `t = ${n('t')} mm → t max ${C.depositMax(n('t'), T)} mm.`, 'R-DEP'); }
      const tens = v('tensile').split(/[,; ]+/).map(toNum).filter(x => x !== null);
      if (tens.length && tens.length < 2) add('error', 'Số mẫu kéo', `Đọc được ${tens.length} giá trị UTS; giáp mối cần 2 mẫu kéo.`, 'RV-TEN');
      const spec = v('specs').toUpperCase().split(/;\s*/)[0] || '';
      const utsTab = (REVIEW_RULES.find(r => r.id === 'RV-UTS').data);
      const key = Object.keys(utsTab).find(k => spec.replace(/\s+/g, ' ').startsWith(k) || spec.replace('SA-', 'A').startsWith(k));
      if (tens.length && key) {
        const minU = utsTab[key]; const low = tens.filter(x => x < minU);
        if (!low.length) add('ok', 'Kết quả kéo', `UTS ${tens.join(', ')} MPa ≥ ${minU} MPa (${key}).`, 'RV-UTS', 'QW-153.1');
        else add(v('fracture') === 'Kim loại cơ bản' && low.every(x => x >= 0.95 * minU) ? 'warn' : 'error', 'Kết quả kéo', `UTS ${low.join(', ')} MPa < ${minU} MPa (${key}). ${v('fracture') === 'Kim loại cơ bản' ? 'Đứt ở kim loại cơ bản: chấp nhận nếu ≥ 95% (' + Math.round(0.95 * minU) + ' MPa).' : 'Kiểm tra vị trí đứt.'}`, 'RV-UTS', 'QW-153.1');
      } else if (tens.length) add('info', 'Kết quả kéo', `UTS ${tens.join(', ')} MPa – chưa có UTS tối thiểu của vật liệu "${spec || '?'}" trong bảng; kỹ sư so với tiêu chuẩn vật liệu.`, 'RV-TEN', 'QW-153.1');
      const bc = n('bendCount');
      if (bc !== null && bc < 4) add('error', 'Số mẫu uốn', `Đọc được ${bc} mẫu uốn; giáp mối cần 4 mẫu.`, 'RV-BEND');
      if (T !== null && T >= 19 && v('bendTypes') && !/side/.test(v('bendTypes'))) add('error', 'Loại uốn', `T = ${T} mm ≥ 19 mm: cần uốn cạnh (side bend), tài liệu ghi ${v('bendTypes')}.`, 'RV-BEND');
      if (/không đạt|reject/i.test(v('result'))) add('error', 'Kết luận', 'Tài liệu có ghi "không đạt/reject/crack" – kiểm tra lại kết quả từng mẫu.', 'RV-483', 'QW-163');
      if (ctx.pqrs && v('docNo') && ctx.pqrs.some(p => p.pqrNo === v('docNo'))) add('info', 'Kho PQR', `PQR ${v('docNo')} đã có trong kho – đối chiếu số liệu với bản trong kho.`, null, '');
    }

    if (type === 'WPS' && !special) {
      need(['docNo', 'supportPqr', 'processes', 'pno', 'Tmin', 'Tmax', 'fno', 'ano', 'preheat', 'pwht', 'amps', 'volts'], 'RV-482');
      if (gasProc && !v('gas')) add('error', 'Khí bảo vệ', `Quá trình ${procs.join('+')} cần ghi khí.`, 'RV-482', 'QW-408.2');
      if (!v('positions')) add('warn', 'Vị trí', 'Chưa thấy vị trí hàn áp dụng.', 'RV-482', 'QW-405.1');
      if (!v('signature')) add('warn', 'Phê duyệt', 'Chưa thấy chữ ký/duyệt.', 'RV-482', 'QW-200.1');
      if (v('impact') && !v('heatInput')) add('warn', 'Nhiệt lượng', 'Có yêu cầu va đập: WPS cần giới hạn nhiệt lượng.', 'RV-482', 'QW-409.1');
      const ids = v('supportPqr').split(/[,; ]+/).filter(Boolean);
      const found = (ctx.pqrs || []).filter(p => ids.some(id => id.toUpperCase() === String(p.pqrNo).toUpperCase()));
      if (ids.length && !found.length) add('warn', 'Đối chiếu PQR', `PQR ${ids.join(', ')} chưa có trong kho – chưa đối chiếu dải được. Nhập PQR vào kho rồi xem xét lại.`, 'RV-482', 'QW-200.4');
      if (found.length) {
        const pn = v('pno').split(/[,; ]+/).filter(Boolean); const fn = v('fno').split(/[,; ]+/).filter(Boolean); const an = v('ano').split(/[,; ]+/).filter(Boolean);
        const w = { T: n('Tmax'), bm1: { pno: pn[0] || '' }, bm2: { pno: pn[1] || pn[0] || '' }, preheat: n('preheat'), pwht: v('pwht') === 'NONE' ? 'NONE' : (v('pwht') ? '' : ''), impact: !!v('impact'), interpass: n('interpass'),
          processes: procs.map((c, i) => ({ code: c, t: procs.length === 1 ? n('Tmax') : '', fno: fn[i] || fn[0] || '', ano: an[i] || an[0] || '', gas: v('gas') })), pqrIds: found.map(p => p.id) };
        const r = C.checkWPS(w, ctx.pqrs, ctx.rules || C.RULES);
        r.rows.filter(x => !/^WPS thiếu: (Điều kiện PWHT)/.test(x.item) || v('pwht') !== '?').forEach(x => {
          if (x.status === 'pass') return;
          add(x.status === 'fail' ? 'error' : 'warn', x.item.replace(/^WPS thiếu: /, 'Thiếu: '), `${x.note || ''} (WPS: ${x.req}; PQR: ${x.pqr})`, x.rule, x.clause);
        });
        const minT = n('Tmin'); if (minT !== null) found.forEach(p => { const rg = C.thicknessRange(p.T, !!v('impact')); if (minT < rg.min) add('error', 'T min', `T min ${minT} mm < ${rg.min} mm được PQR ${p.pqrNo} chứng nhận.`, 'R-THK', rg.clauses.join(', ')); });
        if (!r.rows.some(x => x.status === 'fail')) add('ok', 'Dải áp dụng', `Các biến số đọc được nằm trong dải của ${found.map(p => p.pqrNo).join(', ')}.`, 'R-THK', 'QW-451.1, QW-403, QW-404, QW-406, QW-407');
      }
    }

    if (type === 'RPT') {
      const T = norm(ctx.text || ''); const kind = v('kind');
      need(['docNo', 'lab', 'date', 'result'], 'RV-RPT-REQ');
      const isNdt = /VT|RT|UT|MT|PT/.test(kind), isLab = /Cơ lý|Hoá/.test(kind);
      if (isNdt) { if (!v('procNo')) add('error', 'Số quy trình NDT', 'Chưa ghi số quy trình NDT đã được duyệt.', 'RV-RPT-NDT'); if (!v('acceptStd')) add('error', 'Tiêu chuẩn chấp nhận', 'Ô tiêu chuẩn chấp nhận còn trống. Ghi spec dự án / tiêu chuẩn áp dụng.', 'RV-RPT-NDT'); if (!v('personnel')) add('warn', 'Nhân viên NDT', 'Chưa thấy tên và cấp chứng chỉ (ISO 9712 / ASNT, Level 2…) của người thực hiện, người đánh giá.', 'RV-RPT-NDT');
        if (/24\s*h|24\s*hrs|24\s*giờ|after\s*24/i.test(T) && !/\d{1,2}:\d{2}/.test(T)) add('warn', 'Thời điểm NDT', 'Ghi "sau 24 giờ" nhưng không có giờ hàn xong và giờ kiểm tra để chứng minh.', 'RV-RPT-NDT'); }
      if (isLab) { if (!v('method') || /^\s*DNV\s*Rules?\s*$/i.test(v('method')) || (/DNV\s*Rules/i.test(T) && !/ISO\s*(?:6892|7438|5173|148|6507|17639|9016)|ASTM\s*(?:A370|E8|E23|E92|E384)/i.test(T))) add('warn', 'Phương pháp thử', 'Chỉ ghi chung (ví dụ "DNV Rules"). Ghi tiêu chuẩn phương pháp cụ thể cho từng phép thử.', 'RV-RPT-METHOD');
        if (/tensile|kéo/i.test(T) && !/(?:broken|fracture|break)\s*(?:position|location)[^\n]*(?:HAZ|WM|BM|weld|base|parent)/i.test(T) && !/\bHAZ\b|\bBM\b|base metal|parent/i.test(T)) add('warn', 'Vị trí đứt', 'Không thấy vị trí đứt của mẫu kéo ngang ([C.6.3.2] cần biết đứt ở đâu).', 'RV-RPT-REQ', '[C.6.3.2]');
        if (/hardness|độ cứng/i.test(T) && !/(?:sketch|layout|location|traverse|sơ đồ)/i.test(T)) add('warn', 'Độ cứng', 'Chưa thấy sơ đồ vị trí đo cứng; nên đính kèm sơ đồ và toàn bộ giá trị.', 'RV-RPT-REQ', '[C.6.3.12]');
        if (/macro/i.test(T) && /slag|xỉ|porosity|rỗ|inclusion/i.test(T) && !/5817/.test(T)) add('warn', 'Macro', 'Có ghi nhận xỉ/rỗ nhưng không nêu căn cứ chấp nhận (ISO 5817 mức C theo [C.6.3.10]).', 'RV-RPT-REQ', '[C.6.3.10]');
        const ids = all(T, /\b(T\d|B\d|M\d|H\d)\b/g).map(m => m[1]); const tens = (T.match(/tensile test/gi) || []).length; if (tens >= 3 && ids.filter(x => x === 'T1').length >= 3) add('warn', 'Mã mẫu', 'Mã mẫu T1/T2 dùng lại cho nhiều loại thử kéo. Đặt mã riêng (TT, AW, TAW).', 'RV-RPT-REQ');
        if (/accept/i.test(T) && !/(?:require|min\.?|max\.?|criteria|yêu cầu|≥|>=)/i.test(T)) add('warn', 'Giá trị yêu cầu', 'Chỉ ghi "Accepted", không ghi giá trị yêu cầu để so sánh.', 'RV-RPT-REQ'); }
      const cc = uniq(all(T, /(?:ID|CCCD|CMND|Stamp)[^\n\d]{0,12}(\d{9,12})\b/gi).map(m => m[1])); if (cc.length) add('error', 'Thông tin cá nhân', `Có ${cc.length} số dạng CMND/CCCD (${cc.map(x => x.slice(0, 3) + '…' + x.slice(-2)).join(', ')}). Thay bằng mã thợ.`, 'RV-RPT-ID');
      const typos = [['Vissual', 'Visual'], ['Exxamination', 'Examination'], ['TREAMENT', 'TREATMENT'], ['Coper', 'Copper'], ['Depostit', 'Deposit'], ['Specsification', 'Specification'], ["N'A", 'N/A'], ['cofrrect', 'correct'], ['Ammended', 'Amended'], ['Photogragh', 'Photograph'], ['TESTTING', 'TESTING'], ['Manifying', 'Magnifying']].filter(([w]) => new RegExp('\\b' + w.replace("'", "\\'") + '\\b', 'i').test(T));
      if (typos.length) add('warn', 'Chính tả', typos.map(([a, b]) => `${a} → ${b}`).join('; '), 'RV-RPT-TXT');
      const xl = uniq(all(T, /#(?:DIV\/0!|REF!|VALUE!|N\/A|NAME\?)/g).map(m => m[0])); if (xl.length) add('error', 'Lỗi bảng tính', 'Còn lỗi công thức ' + xl.join(', ') + '.', 'RV-RPT-TXT');
      const cities = uniq(all(T, /\b(Ho Chi Minh City|Vung Tau City|Ha Noi|Hai Phong|Da Nang|Ba Ria)\b/gi).map(m => m[1].toLowerCase())); if (/(?:LABORATORY|Phòng thí nghiệm)/i.test(T) && cities.length > 1) add('warn', 'Địa chỉ đơn vị', 'Địa chỉ đơn vị thử ghi không thống nhất giữa các trang (' + cities.join(', ') + ').', 'RV-RPT-TXT');
      if (/không đạt|reject|\bREJ\b(?!\s*:)/i.test(v('result'))) add('error', 'Kết quả', 'Báo cáo có kết quả không đạt.', 'RV-RPT-REQ');
      return summarize(out);
    }
    if (type === 'WPQ' && !special) {
      need(['welder', 'welderId', 'wpsRef', 'date', 'processes', 'positions', 'exam', 'result', 'signature'], 'RV-484');
      if (/không đạt|reject/i.test(v('result'))) add('error', 'Kết quả', 'Có ghi "không đạt/reject" – không cấp chứng chỉ.', 'RV-484', 'QW-304');
      const tested = v('positions').toUpperCase().split(/[,; ]+/).filter(x => /^[1-6]G/.test(x)).map(x => x.slice(0, 2));
      const tab = REVIEW_RULES.find(r => r.id === 'RV-POS').data;
      if (tested.length) {
        let q = new Set(); tested.forEach(p => (tab[p] || []).forEach(x => q.add(x)));
        if ((tested.includes('2G') && tested.includes('3G') && tested.includes('4G')) || (tested.includes('2G') && tested.includes('5G'))) ['F', 'H', 'V', 'O'].forEach(x => q.add(x)); // QW-461.9: 3G+4G chỉ F,V,O
        const qs = [...q];
        add('info', 'Tư thế được chứng nhận', `Thử ${tested.join('+')} → ${qs.length === 4 ? 'mọi tư thế' : qs.join(', ')} (giáp mối).`, 'RV-POS');
        const claimed = v('posQualified').toUpperCase().split(/[,; ]+/).filter(Boolean);
        const over = claimed.includes('ALL') ? (qs.length < 4 ? ['ALL'] : []) : claimed.filter(x => !qs.includes(x));
        if (over.length) add('error', 'Tư thế ghi vượt', `Chứng chỉ ghi ${claimed.join(', ')} nhưng thử ${tested.join('+')} chỉ chứng nhận ${qs.join(', ')}.`, 'RV-POS');
      }
      const t = n('t'); if (t !== null) add('info', 'Chiều dày đắp được chứng nhận', t < 13 ? `t = ${t} mm → tối đa ${2 * t} mm.` : `t = ${t} mm ≥ 13 mm → tối đa theo chiều dày hàn, với điều kiện hàn ≥ 3 lớp (cần kiểm tra).`, 'RV-WT');
      const od = n('od'); if (od !== null) add('info', 'Đường kính ống được chứng nhận', `OD mẫu ${od} mm → OD tối thiểu ${od < 25 ? od : od <= 73 ? 25 : 73} mm.`, 'RV-OD');
      const d = parseDate(v('date')); const now = ctx.now ? new Date(ctx.now) : new Date();
      if (d) { const months = (now - d) / (30.44 * 864e5); if (months > 6) add('warn', 'Duy trì hiệu lực', `Ngày thử ${v('date')} đã quá ${Math.floor(months)} tháng: cần hồ sơ thợ có hàn bằng quá trình này trong mỗi 6 tháng.`, 'RV-CONT'); }
      if (ctx.wpss && v('wpsRef') && !ctx.wpss.some(w => String(w.wpsNo).toUpperCase() === v('wpsRef').toUpperCase())) add('info', 'WPS áp dụng', `WPS ${v('wpsRef')} chưa có trong ứng dụng – chưa đối chiếu được.`, null, '');
    }
    return summarize(out);
  }
  function parseDate(s) {
    s = String(s || '').trim(); let m = s.match(/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})$/); if (m) return new Date(+m[1], m[2] - 1, +m[3]);
    m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/); if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return new Date(y, m[2] - 1, +m[1]); } return null;
  }
  function summarize(findings) {
    const c = l => findings.filter(f => f.level === l).length;
    const verdict = c('error') ? 'Có lỗi cần sửa trước khi chấp nhận' : c('warn') ? 'Cần bổ sung / làm rõ' : 'Không phát hiện lỗi theo bộ quy tắc hiện có';
    return { findings, counts: { error: c('error'), warn: c('warn'), info: c('info'), ok: c('ok') }, verdict, needsConfirm: findings.some(f => f.confirm) };
  }

  // Chuyển thông số đã xác nhận thành bản ghi PQR nháp
  function toPQR(F) {
    const v = k => (F[k] && F[k].value !== undefined) ? String(F[k].value).trim() : '';
    const pn = v('pno').split(/[,; ]+/).filter(Boolean), gn = v('gno').split(/[,; ]+/).filter(Boolean), fn = v('fno').split(/[,; ]+/).filter(Boolean), an = v('ano').split(/[,; ]+/).filter(Boolean);
    const procs = v('processes').split(/[,;+ ]+/).filter(Boolean); const specs = v('specs').split(/;\s*/);
    return { pqrNo: v('docNo'), rev: toNum(v('rev')) || 0, std: v('std') || 'ASME IX', society: (v('society').split(/[,; ]+/)[0] || ''), grade: (v('grade').split(/[,; ]+/)[0] || ''), date: v('date'), wpsRef: v('wpsRef'), bm1: { spec: specs[0] || '', pno: pn[0] || '', gno: gn[0] || '' }, bm2: { spec: specs[1] || specs[0] || '', pno: pn[1] || pn[0] || '', gno: gn[1] || gn[0] || '' },
      T: toNum(v('T')) === null ? '' : toNum(v('T')), position: (v('positions').split(/[,; ]+/)[0] || ''), uphill: /^Có/.test(v('uphill')), preheat: toNum(v('preheat')) === null ? '' : toNum(v('preheat')), interpass: toNum(v('interpass')) === null ? '' : toNum(v('interpass')),
      pwht: v('pwht') === 'NONE' ? 'NONE' : '', impact: !!v('impact'), processes: procs.map((c, i) => ({ code: c, t: procs.length === 1 ? (toNum(v('t')) !== null ? toNum(v('t')) : (toNum(v('T')) === null ? '' : toNum(v('T')))) : '', fno: fn[i] || fn[0] || '', ano: an[i] || an[0] || '', aws: (v('aws').split(/[,; ]+/)[i] || ''), sfa: (v('sfa').split(/[,; ]+/)[i] || ''), gas: v('gas'), amps: v('amps'), volts: v('volts'), heatInput: toNum(v('heatInput')) === null ? '' : toNum(v('heatInput')) })),
      tests: [v('tensile') && 'UTS: ' + v('tensile') + ' MPa', v('bendCount') && 'Uốn: ' + v('bendCount') + ' mẫu ' + v('bendTypes'), v('result')].filter(Boolean).join('; ') };
  }

  const api = { REVIEW_RULES, FIELDS, detectType, extract, review, toPQR, toNum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KSReview = api;
})(typeof window !== 'undefined' ? window : globalThis);
