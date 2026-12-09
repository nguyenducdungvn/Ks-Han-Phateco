/* Widget Cấp 3 (3.11–3.16, TH-3): trình tự hàn tấm có gân, giám sát thông số hàn, ma trận rủi ro, xương cá nguyên nhân, viết TQ tiếng Anh */
(function () {
  const K = KSLesson, esc = K.esc;

  /* ---- Trình tự hàn tấm boong có gân ---- */
  K.widget('weld_sequence', (el) => {
    const W = { B1: 'B1 – mối giáp ngang (butt) hàng tấm trên', B2: 'B2 – mối giáp ngang hàng tấm dưới', S: 'S – mối giáp dọc (seam) giữa hai hàng', F1: 'F1 – gân ngoài trái', F2: 'F2 – gân giữa trái', F3: 'F3 – gân giữa phải', F4: 'F4 – gân ngoài phải' };
    let seq = [];
    el.innerHTML = `<p class="mu">Tấm boong gồm 4 tấm (2 hàng × 2) và 4 gân dọc. Bấm các mối hàn theo trình tự bạn đề xuất. Mô phỏng chấm theo các nguyên tắc chung trong đóng tàu và kết cấu (trình tự thật theo quy trình của nhà máy).</p>
      <div class="bar">${Object.keys(W).map(k => `<button class="btn sm" data-w="${k}">${W[k]}</button>`).join('')}</div><div class="g"></div><div class="bar"><button class="btn rs">Làm lại</button></div><div class="out"></div>`;
    const draw = () => {
      const x0 = 60, y0 = 30, w = 480, h = 200, done = new Set(seq), col = k => done.has(k) ? '#d9480f' : '#adb5bd', n = k => done.has(k) ? seq.indexOf(k) + 1 : '';
      let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#dee2e6" stroke="#868e96"/>`;
      s += `<line x1="${x0 + w / 2}" y1="${y0}" x2="${x0 + w / 2}" y2="${y0 + h / 2}" stroke="${col('B1')}" stroke-width="5"/><text x="${x0 + w / 2 + 6}" y="${y0 + 22}" font-size="12">B1 ${n('B1')}</text>`;
      s += `<line x1="${x0 + w / 2}" y1="${y0 + h / 2}" x2="${x0 + w / 2}" y2="${y0 + h}" stroke="${col('B2')}" stroke-width="5"/><text x="${x0 + w / 2 + 6}" y="${y0 + h - 10}" font-size="12">B2 ${n('B2')}</text>`;
      s += `<line x1="${x0}" y1="${y0 + h / 2}" x2="${x0 + w}" y2="${y0 + h / 2}" stroke="${col('S')}" stroke-width="5"/><text x="${x0 + 6}" y="${y0 + h / 2 - 6}" font-size="12">S ${n('S')}</text>`;
      ['F1', 'F2', 'F3', 'F4'].forEach((k, i) => { const y = y0 + [0.2, 0.4, 0.6, 0.8][i] * h + (i > 1 ? 4 : -4); s += `<line x1="${x0 + 10}" y1="${y}" x2="${x0 + w - 10}" y2="${y}" stroke="${col(k)}" stroke-width="3" stroke-dasharray="${done.has(k) ? '' : '6 4'}"/><text x="${x0 + w - 8}" y="${y - 4}" font-size="11" text-anchor="end">${k} ${n(k)}</text>`; });
      el.querySelector('.g').innerHTML = K.svg(600, 260, s);
      el.querySelectorAll('[data-w]').forEach(b => { b.disabled = done.has(b.dataset.w); b.classList.toggle('pri', done.has(b.dataset.w)); });
      if (seq.length < 7) { el.querySelector('.out').innerHTML = `<p>Đã chọn ${seq.length}/7: ${seq.join(' → ') || '–'}</p>`; return; }
      const p = k => seq.indexOf(k), R = [];
      R.push([p('B1') < p('S') && p('B2') < p('S'), 'Mối giáp ngang (butt) hàn trước mối giáp dọc (seam) cắt qua nó', 'Để mối giáp ngang co tự do; nếu seam hàn trước, butt sau bị kẹp cứng → ứng suất dư lớn, nứt ở chỗ giao nhau.']);
      R.push([['F1', 'F2', 'F3', 'F4'].every(f => p(f) > Math.max(p('B1'), p('B2'), p('S'))), 'Hàn xong các mối giáp của tấm rồi mới hàn gân', 'Hàn gân trước làm tấm bị giữ cứng, mối giáp sau đó co không tự do và tấm dễ gợn sóng.']);
      R.push([Math.max(p('F2'), p('F3')) < Math.min(p('F1'), p('F4')), 'Gân hàn từ giữa ra ngoài', 'Đẩy biến dạng và co ngót ra mép tự do, giảm gợn sóng ở giữa tấm.']);
      R.push([Math.abs(p('F2') - p('F3')) === 1 && Math.abs(p('F1') - p('F4')) === 1, 'Hàn đối xứng theo cặp (F2–F3, F1–F4)', 'Cân bằng co ngót hai bên trục tấm.']);
      const ok = R.filter(r => r[0]).length, amp = (4 - ok) * 6;
      let wv = ''; for (let x = 0; x <= 480; x += 8) wv += `${x ? 'L' : 'M'}${60 + x},${70 - amp * Math.sin(x / 480 * Math.PI * 3) ** 2}`;
      el.querySelector('.out').innerHTML = `${K.svg(600, 84, `<line x1="60" y1="70" x2="540" y2="70" stroke="#ccc"/><path d="${wv}" fill="none" stroke="${ok === 4 ? '#2b8a3e' : '#d9480f'}" stroke-width="3"/><text x="300" y="16" font-size="12" text-anchor="middle">Mặt cắt tấm sau hàn (phóng đại)${ok === 4 ? ' – phẳng' : ' – gợn sóng'}</text>`)}
        <table class="cc">${R.map(r => `<tr class="${r[0] ? 'qzok' : 'qzbad'}"><td>${r[0] ? '✓' : '✗'}</td><td><b>${r[1]}</b><br><span class="mu">${r[2]}</span></td></tr>`).join('')}</table><p><b>${ok}/4</b> nguyên tắc được tuân thủ.</p>`;
    };
    el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { if (!seq.includes(b.dataset.w)) seq.push(b.dataset.w); draw(); });
    el.querySelector('.rs').onclick = () => { seq = []; draw(); };
    draw();
  });

  /* ---- Giám sát thông số hàn: nhật ký lượt hàn so với WPS ---- */
  K.widget('param_monitor', (el) => {
    const WPS = { I: [110, 140], U: [21, 25], v: [100, 160], hi: [0.9, 1.8] }, k = 0.8;
    let P = [];
    el.innerHTML = `<p class="mu">Nhật ký lượt hàn SMAW (k = 0,8) cho một mối hàn, ghi bằng thiết bị giám sát hồ quang. WPS (ví dụ): dòng ${WPS.I.join('–')} A, áp ${WPS.U.join('–')} V, tốc độ ${WPS.v.join('–')} mm/min, nhiệt đầu vào ${WPS.hi.join('–')} kJ/mm. Đánh dấu các lượt hàn <b>ngoài phạm vi WPS</b>.</p>
      <div class="g"></div><table class="cc"><tr><th>Lượt</th><th>I (A)</th><th>U (V)</th><th>v (mm/min)</th><th>Q (kJ/mm)</th><th>Ngoài WPS?</th><th></th></tr><tbody class="o"></tbody></table>
      <div class="bar"><button class="btn pri ck">Chấm</button><button class="btn nw">Nhật ký khác</button> <span class="r"></span></div>`;
    const r = (a, b) => a + Math.random() * (b - a);
    const gen = () => {
      P = []; for (let i = 1; i <= 8; i++) { let I = Math.round(r(115, 138)), U = +r(21.5, 24.5).toFixed(1), v = Math.round(r(110, 150)); const e = Math.random(); if (e < .12) I = Math.round(r(145, 160)); else if (e < .22) v = Math.round(r(65, 90)); else if (e < .3) U = +r(26, 28).toFixed(1); P.push({ i, I, U, v, q: k * I * U * 60 / v / 1000 }); }
      P.forEach(p => { const why = []; if (p.I < WPS.I[0] || p.I > WPS.I[1]) why.push('dòng'); if (p.U < WPS.U[0] || p.U > WPS.U[1]) why.push('áp'); if (p.v < WPS.v[0] || p.v > WPS.v[1]) why.push('tốc độ'); if (p.q < WPS.hi[0] || p.q > WPS.hi[1]) why.push('nhiệt đầu vào'); p.why = why; });
      const X = i => 60 + (i - 1) / 7 * 480, Y = q => 240 - q / 2.6 * 210;
      let s = `<rect x="50" y="${Y(WPS.hi[1])}" width="500" height="${Y(WPS.hi[0]) - Y(WPS.hi[1])}" fill="#d3f9d8"/><line x1="50" y1="240" x2="550" y2="240" stroke="#888"/>`;
      [0, 0.5, 1, 1.5, 2, 2.5].forEach(q => s += `<text x="44" y="${Y(q) + 4}" font-size="11" text-anchor="end">${q}</text>`);
      s += `<path d="${P.map((p, j) => `${j ? 'L' : 'M'}${X(p.i)},${Y(p.q)}`).join('')}" fill="none" stroke="#1c5d99" stroke-width="2"/>` + P.map(p => `<circle cx="${X(p.i)}" cy="${Y(p.q)}" r="5" fill="#1c5d99"/><text x="${X(p.i)}" y="256" font-size="11" text-anchor="middle">${p.i}</text>`).join('');
      s += `<text x="300" y="274" font-size="12" text-anchor="middle">Lượt hàn – nhiệt đầu vào (kJ/mm), vùng xanh = phạm vi WPS</text>`;
      el.querySelector('.g').innerHTML = K.svg(600, 280, s);
      el.querySelector('.o').innerHTML = P.map(p => `<tr><td>${p.i}</td><td>${p.I}</td><td>${p.U}</td><td>${p.v}</td><td>${p.q.toFixed(2)}</td><td><input type="checkbox" data-i="${p.i}"></td><td class="why"></td></tr>`).join('');
      el.querySelector('.r').textContent = '';
    };
    el.querySelector('.ck').onclick = () => {
      let ok = 0; el.querySelectorAll('.o tr').forEach((tr, j) => { const p = P[j], f = tr.querySelector('input').checked, bad = p.why.length > 0, g = f === bad; if (g) ok++; tr.className = g ? 'qzok' : 'qzbad'; tr.querySelector('.why').textContent = bad ? 'Ngoài: ' + p.why.join(', ') : 'Trong phạm vi'; });
      el.querySelector('.r').innerHTML = `<b>${ok}/8</b> đúng. Lượt ngoài phạm vi → báo cáo/NCR; kỹ sư xem xét ảnh hưởng (độ dai, độ cứng) và quyết định NDT bổ sung, thử nghiệm hoặc sửa chữa.`;
    };
    el.querySelector('.nw').onclick = gen; gen();
  });

  /* ---- Ma trận rủi ro 5×5 ---- */
  K.widget('risk_matrix', (el) => {
    const H = [
      { h: 'Ngạt do khí argon/thiếu oxy trong két kín', L: 3, S: 5, c: [['Đo O2 liên tục, báo động', 1, 0], ['Thông gió cưỡng bức', 1, 0], ['Người canh + kế hoạch cứu hộ', 0, 1]] },
      { h: 'Điện giật nơi ẩm, kim loại bao quanh', L: 3, S: 5, c: [['Thiết bị giảm áp không tải (VRD)', 1, 0], ['Kiểm tra cáp, kìm hàn trước ca', 1, 0], ['Găng, giày cách điện khô', 1, 0]] },
      { h: 'Khói hàn thép không gỉ (Cr6+)', L: 4, S: 4, c: [['Hút khói cục bộ tại nguồn', 2, 0], ['Mặt nạ cấp khí / lọc P3', 1, 0], ['Luân phiên, giới hạn thời gian', 1, 0]] },
      { h: 'Cháy do tia lửa cắt hàn gần vật liệu cháy', L: 3, S: 4, c: [['Giấy phép làm việc nóng, dọn vật liệu cháy', 1, 0], ['Người canh lửa, bình chữa cháy', 0, 1], ['Che chắn bằng tấm chống cháy', 1, 0]] },
    ];
    let cur = 0; const sel = H.map(() => new Set());
    el.innerHTML = `<p class="mu">Chọn mối nguy, đánh dấu biện pháp kiểm soát áp dụng; xem rủi ro còn lại (khả năng × hậu quả). Điểm ban đầu và mức giảm là ví dụ để học; đánh giá thật theo quy trình HSE của dự án.</p>
      <div class="bar">${H.map((x, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-h="${i}">${esc(x.h)}</button>`).join('')}</div><div class="cols" style="display:flex;flex-wrap:wrap;gap:12px"><div class="g" style="flex:1 1 300px"></div><div class="c" style="flex:1 1 260px"></div></div>`;
    const lv = v => v >= 15 ? ['Cao – không được làm', '#e03131'] : v >= 8 ? ['Trung bình – cần thêm biện pháp, người có thẩm quyền chấp thuận', '#f59f00'] : ['Thấp – chấp nhận, duy trì kiểm soát', '#2b8a3e'];
    const draw = () => {
      const x = H[cur]; let L = x.L, S = x.S; sel[cur].forEach(j => { L -= x.c[j][1]; S -= x.c[j][2]; }); L = Math.max(1, L); S = Math.max(1, S);
      let s = ''; for (let l = 1; l <= 5; l++) for (let sv = 1; sv <= 5; sv++) { const v = l * sv; s += `<rect x="${40 + (sv - 1) * 50}" y="${10 + (5 - l) * 40}" width="48" height="38" fill="${lv(v)[1]}" opacity=".35"/><text x="${64 + (sv - 1) * 50}" y="${33 + (5 - l) * 40}" font-size="11" text-anchor="middle">${v}</text>`; }
      s += `<circle cx="${64 + (x.S - 1) * 50}" cy="${29 + (5 - x.L) * 40}" r="11" fill="none" stroke="#495057" stroke-width="3"/><circle cx="${64 + (S - 1) * 50}" cy="${29 + (5 - L) * 40}" r="9" fill="#1c5d99"/>`;
      s += `<text x="165" y="228" font-size="12" text-anchor="middle">Hậu quả →</text><text x="14" y="110" font-size="12" transform="rotate(-90 14 110)" text-anchor="middle">Khả năng →</text>`;
      el.querySelector('.g').innerHTML = K.svg(300, 236, s);
      const v = L * S, [t, c] = lv(v);
      el.querySelector('.c').innerHTML = `<p><b>${esc(x.h)}</b></p>${x.c.map((cc, j) => `<label style="display:block"><input type="checkbox" data-j="${j}" ${sel[cur].has(j) ? 'checked' : ''}> ${esc(cc[0])}</label>`).join('')}
        <p>Ban đầu: ${x.L}×${x.S} = <b>${x.L * x.S}</b> (vòng xám) → còn lại: ${L}×${S} = <b style="color:${c}">${v}</b> (chấm xanh)</p><p style="color:${c}"><b>${t}</b></p>`;
      el.querySelectorAll('[data-j]').forEach(i => i.onchange = () => { i.checked ? sel[cur].add(+i.dataset.j) : sel[cur].delete(+i.dataset.j); draw(); });
    };
    el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { cur = +b.dataset.h; el.querySelectorAll('[data-h]').forEach(x => x.classList.toggle('pri', x === b)); draw(); });
    draw();
  });

  /* ---- Xương cá (Ishikawa) phân tích nguyên nhân ---- */
  K.widget('fishbone', (el) => {
    const C = ['Con người', 'Máy – thiết bị', 'Vật liệu', 'Phương pháp', 'Đo lường – kiểm tra', 'Môi trường'];
    const X = [
      ['Thợ mới, chưa được hướng dẫn quy trình gia nhiệt', 0, 1], ['Que E7018 lấy từ hộp mở để qua đêm, không có ống giữ nhiệt', 2, 1], ['WPS không nêu nhiệt độ giữa lớp tối thiểu', 3, 1],
      ['Bút sáp đo nhiệt độ hết hạn, không có nhiệt kế', 4, 1], ['Hàn ngoài trời đêm, 18 °C, gió biển ẩm', 5, 1], ['Máy hàn mới hiệu chuẩn 2 tháng trước, kết quả đạt', 1, 0],
      ['Thép có chứng chỉ 3.1, CE 0,45 – đúng đặt hàng', 2, 0], ['Mỏ cắt khí dùng để gia nhiệt cục bộ, không đều', 1, 1],
    ];
    el.innerHTML = `<p class="mu"><b>NCR:</b> nứt dọc HAZ ở mối hàn góc gối đỡ (thép dày 40 mm) phát hiện bằng MT 48 giờ sau hàn. Xếp mỗi dữ kiện vào nhóm 6M và chọn xem đó có phải <b>yếu tố góp phần</b> hay không.</p>
      <table class="cc"><tr><th>Dữ kiện</th><th>Nhóm</th><th>Góp phần?</th><th></th></tr>${X.map((x, i) => `<tr data-i="${i}"><td>${esc(x[0])}</td><td><select class="cat"><option value="">–</option>${C.map((c, j) => `<option value="${j}">${c}</option>`).join('')}</select></td><td><select class="yn"><option value="">–</option><option value="1">Có</option><option value="0">Không</option></select></td><td class="why"></td></tr>`).join('')}</table>
      <div class="bar"><button class="btn pri ck">Chấm và vẽ xương cá</button> <span class="r"></span></div><div class="g"></div><div class="out"></div>`;
    el.querySelector('.ck').onclick = () => {
      let ok = 0; el.querySelectorAll('tr[data-i]').forEach(tr => { const x = X[+tr.dataset.i], c = tr.querySelector('.cat').value, y = tr.querySelector('.yn').value, g = c !== '' && +c === x[1] && y !== '' && +y === x[2]; if (g) ok++; tr.className = g ? 'qzok' : 'qzbad'; tr.querySelector('.why').textContent = g ? '' : `${C[x[1]]}; ${x[2] ? 'có góp phần' : 'không góp phần'}`; });
      el.querySelector('.r').innerHTML = `<b>${ok}/${X.length}</b> đúng.`;
      const leg = []; let s = `<line x1="40" y1="150" x2="520" y2="150" stroke="#495057" stroke-width="3"/><rect x="520" y="128" width="76" height="44" fill="#ffe3e3" stroke="#e03131"/><text x="558" y="148" font-size="11" text-anchor="middle">Nứt nguội</text><text x="558" y="162" font-size="11" text-anchor="middle">HAZ</text>`;
      C.forEach((c, j) => { const top = j % 2 === 0, x = 110 + Math.floor(j / 2) * 150, y = top ? 30 : 270; s += `<line x1="${x}" y1="${y}" x2="${x + 60}" y2="150" stroke="#868e96" stroke-width="2"/><text x="${x}" y="${top ? y - 8 : y + 16}" font-size="12" font-weight="bold" text-anchor="middle">${c}</text>`;
        X.filter(x2 => x2[1] === j && x2[2]).forEach((x2, k) => { const yy = top ? 70 + k * 30 : 230 - k * 30, xx = x + (yy - y) / (150 - y) * 60, no = leg.push(x2[0]); s += `<line x1="${xx - 34}" y1="${yy}" x2="${xx}" y2="${yy}" stroke="#d9480f" stroke-width="2"/><circle cx="${xx - 42}" cy="${yy}" r="9" fill="#d9480f"/><text x="${xx - 42}" y="${yy + 4}" font-size="11" fill="#fff" text-anchor="middle">${no}</text>`; }); });
      el.querySelector('.g').innerHTML = K.svg(600, 300, s) + `<ol class="mu">${leg.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
      el.querySelector('.out').innerHTML = `<p><b>Nguyên nhân gốc (đề xuất):</b> hệ thống kiểm soát nứt nguội không đủ – WPS thiếu yêu cầu giữa lớp, không kiểm soát que ít hydro và dụng cụ đo nhiệt, thợ chưa được đào tạo. Nứt chậm 48 h là dấu hiệu nứt do hydro.</p><p><b>Khắc phục:</b> khoét, MT xác nhận, hàn lại theo quy trình sửa chữa có gia nhiệt và giữ nhiệt sau hàn (nếu có). <b>Phòng ngừa:</b> sửa WPS, kiểm soát kho que, cấp nhiệt kế đã hiệu chuẩn, đào tạo thợ, che chắn nơi hàn, kiểm tra các mối hàn tương tự (mở rộng phạm vi).</p>`;
    };
  });

  /* ---- Viết Technical Query (TQ) song ngữ ---- */
  K.widget('tq_writer', (el) => {
    const T = {
      conf: ['Mâu thuẫn giữa specification và tiêu chuẩn', 'Specification yêu cầu thử va đập ở −40 °C, nhưng bản vẽ ghi cấp thép chỉ đảm bảo va đập ở −20 °C.', 'The specification requires impact testing at −40 °C, whereas the steel grade shown on the drawing is only impact-guaranteed at −20 °C.', 'Vui lòng xác nhận nhiệt độ thử va đập áp dụng, hoặc chấp thuận đổi cấp thép.', 'Please confirm the applicable impact test temperature, or approve a change of steel grade.'],
      alt: ['Đề xuất thay thế NDT', 'Mối hàn giáp mối dày 60 mm, specification yêu cầu RT 100%. Đề xuất thay bằng PAUT.', 'Butt welds of 60 mm thickness require 100% RT per the specification. We propose to substitute PAUT.', 'Vui lòng chấp thuận PAUT theo quy trình đính kèm, mức chấp nhận như đã nêu.', 'Please approve PAUT in accordance with the attached procedure and the stated acceptance criteria.'],
      wps: ['Áp dụng PQR có sẵn', 'Đề nghị dùng PQR đã được đăng kiểm chứng nhận cho dự án khác (cùng nhóm vật liệu, quá trình) để lập WPS cho dự án này.', 'We request acceptance of an existing class-approved PQR from another project (same material group and process) to support the WPS for this project.', 'Vui lòng xác nhận PQR được chấp nhận hoặc yêu cầu thử bổ sung.', 'Please confirm acceptance of the PQR or advise any additional testing required.'],
    };
    let k = 'conf', no = 'TQ-007', ref = 'Spec section 6.3 / Drawing D-101 rev.2';
    el.innerHTML = `<label class="wgs"><span>Chủ đề</span><select class="k">${Object.keys(T).map(x => `<option value="${x}">${T[x][0]}</option>`).join('')}</select></label>
      <label class="wgs"><span>Số TQ</span><input class="no" value="${no}"></label><label class="wgs"><span>Tham chiếu</span><input class="rf" value="${esc(ref)}"></label><div class="o"></div>
      <p class="mu">Một TQ tốt: một câu hỏi duy nhất, dẫn tài liệu và điều khoản, nêu đề xuất của nhà thầu, yêu cầu trả lời rõ ràng có/không và hạn trả lời. Nội dung ví dụ, không lấy từ dự án thật.</p>`;
    const draw = () => {
      const t = T[k];
      el.querySelector('.o').innerHTML = `<div class="box"><p><b>TECHNICAL QUERY ${esc(no)}</b> – Subject: ${esc(t[0])}</p><table class="cc"><tr><th></th><th>English</th><th>Tiếng Việt</th></tr>
        <tr><td>Reference</td><td>${esc(ref)}</td><td>${esc(ref)}</td></tr><tr><td>Query</td><td>${t[2]}</td><td>${t[1]}</td></tr><tr><td>Contractor's proposal / request</td><td>${t[4]}</td><td>${t[3]}</td></tr>
        <tr><td>Reply required by</td><td>(date) – work affected: (item)</td><td>(ngày) – hạng mục bị ảnh hưởng: (…)</td></tr></table><p class="mu">Raised by / Lập: … · Reviewed by / Kiểm tra: … · Client reply / Trả lời của khách hàng: …</p></div>`;
    };
    el.querySelector('.k').onchange = e => { k = e.target.value; draw(); };
    el.querySelector('.no').oninput = e => { no = e.target.value; draw(); };
    el.querySelector('.rf').oninput = e => { ref = e.target.value; draw(); };
    draw();
  });
})();
