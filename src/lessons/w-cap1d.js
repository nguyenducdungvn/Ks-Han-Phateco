/* Widget cho mô-đun 1.10–1.11: đối chiếu thông số sản xuất với WPS, kiểm phạm vi chứng chỉ thợ, mô phỏng PT, MT, UT (A-scan), đọc phim RT */
(function () {
  const K = KSLesson, esc = K.esc;
  const judge = (el, rows, render) => {
    el.querySelector('.ck').onclick = () => {
      let ok = 0; rows.forEach((r, i) => { const s = el.querySelector(`select[data-i="${i}"]`), tr = s.closest('tr'), good = s.value !== '' && (s.value === '1') === r.ok; tr.className = good ? 'qzok' : 'qzbad'; tr.querySelector('.why').innerHTML = esc(r.why); if (good) ok++; });
      el.querySelector('.r').innerHTML = `<b>${ok}/${rows.length}</b> đúng`;
    };
  };
  const table = rows => `<table class="cc"><tr><th>#</th><th>Tình huống</th><th>Đánh giá</th><th>Giải thích</th></tr>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.q}</td><td><select data-i="${i}"><option value="">–</option><option value="1">Đạt / được phép</option><option value="0">Không</option></select></td><td class="why mu"></td></tr>`).join('')}</table><button class="btn pri ck">Kiểm tra</button> <span class="r"></span>`;

  /* ---------- 1.10 WPS minh hoạ + đối chiếu số đo ---------- */
  K.widget('wps_check', (el) => {
    const wps = `<div class="wpsdemo"><p><b>WPS số: DEMO-WPS-01 (minh hoạ cho bài học – không dùng sản xuất)</b> · Hỗ trợ bởi PQR: DEMO-PQR-01 · Tiêu chuẩn: ASME IX</p>
      <table><tr><th>Quá trình</th><td>141 (GTAW) lớp lót + 111 (SMAW) lớp điền, phủ</td><th>Liên kết</th><td>Giáp mối vát V 60° ± 5°, mặt cùn 1–2 mm, khe hở 2–4 mm, không đệm lót</td></tr>
      <tr><th>Kim loại cơ bản</th><td>P-No. 1 Gr. 2 (vd. SA-516 Gr.70), dày 6–24 mm</td><th>Tư thế</th><td>1G, 2G, 3G – hàn đứng <b>hướng lên</b></td></tr>
      <tr><th>Gia nhiệt sơ bộ</th><td>≥ 50 °C</td><th>Nhiệt độ giữa lớp</th><td>≤ 250 °C</td></tr>
      <tr><th>Khí bảo vệ (TIG)</th><td>Ar 99,99 %, 8–12 L/ph</td><th>Xử lý nhiệt sau hàn</th><td>Không</td></tr></table>
      <table><tr><th>Lớp</th><th>Quá trình</th><th>Vật liệu hàn</th><th>Ø (mm)</th><th>Dòng / cực</th><th>I (A)</th><th>U (V)</th><th>v (mm/ph)</th></tr>
      <tr><td>Lót</td><td>141</td><td>ER70S-6</td><td>2,4</td><td>DCEN</td><td>90–130</td><td>10–14</td><td>50–90</td></tr>
      <tr><td>Điền</td><td>111</td><td>E7018</td><td>3,2</td><td>DCEP</td><td>100–140</td><td>21–25</td><td>80–160</td></tr>
      <tr><td>Phủ</td><td>111</td><td>E7018</td><td>4,0</td><td>DCEP</td><td>140–180</td><td>22–26</td><td>100–180</td></tr></table></div>`;
    const rows = [
      { q: 'Lớp lót TIG: 110 A, 12 V, 70 mm/ph, argon 10 L/ph', ok: true, why: 'Tất cả nằm trong dải của lớp lót.' },
      { q: 'Lớp điền E7018 Ø3,2: 150 A, 23 V', ok: false, why: 'Dòng 150 A vượt dải 100–140 A của lớp điền.' },
      { q: 'Lớp phủ E7018 Ø4,0 tư thế 2G: 160 A, 24 V, 140 mm/ph', ok: true, why: 'Trong dải; 2G có trong WPS.' },
      { q: 'Lớp phủ tư thế 3G, thợ hàn đứng hướng xuống cho nhanh', ok: false, why: 'WPS chỉ cho phép hàn đứng hướng lên.' },
      { q: 'Lớp điền dùng que E6013 vì hết E7018', ok: false, why: 'Vật liệu hàn khác WPS – không được tự thay.' },
      { q: 'Nhiệt độ giữa lớp đo được 280 °C, thợ muốn hàn tiếp', ok: false, why: 'Vượt tối đa 250 °C – chờ nguội.' },
      { q: 'Lắp ghép: khe hở 3 mm, mặt cùn 1,5 mm, góc rãnh 60°', ok: true, why: 'Trong dung sai của WPS.' },
      { q: 'Tấm dày 30 mm cùng loại thép', ok: false, why: 'Ngoài dải chiều dày 6–24 mm của WPS này.' },
    ];
    el.innerHTML = wps + `<p class="mu">Giám sát viên đo được các giá trị sau trong sản xuất. Đánh giá từng tình huống theo WPS ở trên.</p>` + table(rows);
    judge(el, rows);
  });

  /* ---------- 1.10 Chứng chỉ thợ hàn: phạm vi ---------- */
  K.widget('welder_card', (el) => {
    const card = `<div class="wcard"><div class="wc-h">CHỨNG CHỈ THỢ HÀN (WPQ – minh hoạ)</div>
      <table><tr><th>Mã thợ</th><td>W-015</td><th>Tiêu chuẩn</th><td>ASME IX</td></tr>
      <tr><th>Quá trình</th><td>SMAW (111)</td><th>Vật liệu hàn</th><td>E7018 (F-No. 4)</td></tr>
      <tr><th>Mẫu thử</th><td>Tấm, giáp mối vát V, có đệm lót</td><th>Chiều dày đắp t</th><td>12 mm (2 lớp + phủ)</td></tr>
      <tr><th>Tư thế thử</th><td>3G hướng lên</td><th>Kiểm tra</th><td>RT – đạt</td></tr>
      <tr><th>Ngày thử</th><td>05/03/2026</td><th>Lần hàn SMAW gần nhất có hồ sơ</th><td>xem từng tình huống</td></tr></table></div>`;
    const rows = [
      { q: 'Hàn rãnh tấm tư thế 3G, SMAW E7018, chiều dày đắp 20 mm (hàn SMAW gần nhất cách 1 tháng)', ok: true, why: 'Tư thế 3G có trong phạm vi; t = 12 mm < 13 mm → tối đa 2t = 24 mm ≥ 20 mm (QW-452.1(b)).' },
      { q: 'Hàn rãnh tấm tư thế 2G, SMAW E7018, 16 mm', ok: false, why: 'Thử 3G chỉ chứng nhận rãnh F và V; không có H (QW-461.9).' },
      { q: 'Hàn rãnh tấm 1G, SMAW E7018, đắp 30 mm', ok: false, why: '30 mm vượt tối đa 2t = 24 mm (t = 12 mm chưa đạt 13 mm và ≥ 3 lớp để không giới hạn).' },
      { q: 'Hàn góc ngang 2F bằng SMAW E7018', ok: true, why: 'Thử rãnh 3G chứng nhận cả mối hàn góc tư thế F, H, V.' },
      { q: 'Hàn rãnh 3G bằng FCAW', ok: false, why: 'Khác quá trình – chứng chỉ chỉ cho SMAW.' },
      { q: 'Hàn rãnh 3G SMAW; nhưng 7 tháng qua thợ không hàn SMAW lần nào (có hồ sơ theo dõi)', ok: false, why: 'Quá 6 tháng không dùng quá trình → hết hiệu lực (QW-322.1), phải thử lại.' },
    ];
    el.innerHTML = card + `<p class="mu">Thợ W-015 được phân công các việc dưới đây. Việc nào nằm trong phạm vi chứng chỉ?</p>` + table(rows) +
      `<p class="mu">Phạm vi trích ASME IX 2025: QW-461.9 (tư thế), QW-452.1(b) (chiều dày), QW-322.1 (duy trì hiệu lực). Hệ ISO 9606-1 có bảng phạm vi khác – tra đúng tiêu chuẩn ghi trên chứng chỉ.</p>`;
    judge(el, rows);
  });

  /* ---------- 1.11 PT: 6 bước ---------- */
  K.widget('pt_steps', (el) => {
    const S = [
      ['1. Làm sạch sơ bộ', 'Loại bỏ xỉ, sơn, dầu mỡ, gỉ bằng dung môi/bàn chải. Bề mặt khô. Khuyết tật bị bịt kín thì chất thấm không vào được.'],
      ['2. Phủ chất thấm', 'Phun hoặc quét chất thấm màu đỏ (hoặc huỳnh quang) phủ kín vùng kiểm tra.'],
      ['3. Thời gian thấm', 'Chờ để chất thấm ngấm vào vết nứt hở bề mặt – thường 5–60 phút tuỳ quy trình và nhiệt độ bề mặt (theo quy trình PT áp dụng, vd. ISO 3452-1).'],
      ['4. Lau chất thấm thừa', 'Lau bằng giẻ sạch, sau đó giẻ thấm dung môi – không xịt dung môi trực tiếp vì sẽ rửa trôi chất thấm trong vết nứt.'],
      ['5. Phủ chất hiện', 'Phun lớp mỏng, đều chất hiện màu trắng. Chất hiện hút chất thấm từ vết nứt ra.'],
      ['6. Quan sát, đánh giá', 'Sau thời gian hiện (thường 10–30 phút), vết đỏ xuất hiện trên nền trắng tại vị trí khuyết tật. Ghi nhận, đo, đánh giá, rồi làm sạch sau kiểm tra.'],
    ];
    let k = 0;
    el.innerHTML = `<div class="bar">${S.map((s, i) => `<button class="btn sm" data-s="${i}">${esc(s[0])}</button>`).join('')}</div><div class="pic"></div><p class="d"></p><button class="btn pri nx">Bước tiếp ›</button>`;
    const draw = () => {
      el.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('pri', +b.dataset.s === k));
      const dirt = k === 0 ? '' : '', red = k >= 1, surfRed = k >= 1 && k <= 3, white = k >= 4, bleed = k === 5;
      const crack = `M180 60 l4 30 l-3 25 l4 30`;
      el.querySelector('.pic').innerHTML = K.svg(520, 220, `
        <text x="10" y="18" font-size="12">Mặt cắt</text><text x="300" y="18" font-size="12">Nhìn từ trên</text>
        <rect x="10" y="60" width="260" height="140" fill="#a3adb8"/>
        ${k === 0 ? '<rect x="40" y="52" width="80" height="8" fill="#6b5b3e"/><rect x="200" y="54" width="50" height="6" fill="#444" opacity=".7"/><text x="40" y="46" font-size="11">bẩn, xỉ, dầu</text>' : ''}
        <path d="${crack}" stroke="${red ? '#c92a2a' : '#222'}" stroke-width="${red ? 4 : 2}" fill="none"/>
        ${surfRed ? '<rect x="10" y="54" width="260" height="6" fill="#e03131"/>' : ''}
        ${white ? '<rect x="10" y="52" width="260" height="8" fill="#f8f9fa" stroke="#ccc"/>' : ''}
        ${bleed ? '<ellipse cx="182" cy="56" rx="10" ry="5" fill="#e03131"/>' : ''}
        ${k === 2 ? '<text x="60" y="130" font-size="13" fill="#fff">chất thấm ngấm vào vết nứt…</text>' : ''}
        <rect x="300" y="30" width="210" height="170" fill="${white ? '#f8f9fa' : surfRed ? '#e03131' : '#a3adb8'}" stroke="#888"/>
        ${k === 0 ? '<circle cx="350" cy="80" r="14" fill="#6b5b3e" opacity=".7"/><circle cx="450" cy="160" r="10" fill="#444" opacity=".5"/>' : ''}
        ${!surfRed ? `<path d="M400 50 l6 40 l-4 40 l5 50" stroke="${bleed ? '#e03131' : white ? '#f1f3f5' : '#555'}" stroke-width="${bleed ? 6 : 1}" fill="none" opacity="${bleed ? .85 : 1}"/>` : ''}
        ${bleed ? '<text x="310" y="215" font-size="11" fill="#c92a2a">chỉ thị đỏ = vết nứt hở bề mặt</text>' : ''}`);
      el.querySelector('.d').innerHTML = `<b>${esc(S[k][0])}:</b> ${esc(S[k][1])}`;
    };
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { k = +b.dataset.s; draw(); });
    el.querySelector('.nx').onclick = () => { k = (k + 1) % S.length; draw(); }; draw();
  });

  /* ---------- 1.11 MT: hướng từ trường so với vết nứt ---------- */
  K.widget('mt_sim', (el) => {
    let fa = 0, ca = 90;
    el.innerHTML = `<div class="wgrow"><div class="pic"></div><div class="ctl"></div></div><p class="out"></p>`;
    const ctl = el.querySelector('.ctl');
    const draw = () => {
      const r = a => a * Math.PI / 180, cx = 200, cy = 130, s = Math.abs(Math.sin(r(ca - fa)));
      let lines = ''; for (let i = -4; i <= 4; i++) { const ox = -Math.sin(r(fa)) * i * 22, oy = Math.cos(r(fa)) * i * 22, dx = Math.cos(r(fa)) * 170, dy = Math.sin(r(fa)) * 170; lines += `<line x1="${cx + ox - dx}" y1="${cy + oy - dy}" x2="${cx + ox + dx}" y2="${cy + oy + dy}" stroke="#4dabf7" stroke-width="1" opacity=".55" marker-end="url(#ar)"/>`; }
      const cdx = Math.cos(r(ca)) * 50, cdy = Math.sin(r(ca)) * 50;
      const yk = (sg) => { const px = cx + sg * Math.cos(r(fa)) * 120, py = cy + sg * Math.sin(r(fa)) * 120; return `<circle cx="${px}" cy="${py}" r="14" fill="#495057"/><text x="${px - 4}" y="${py + 4}" font-size="11" fill="#fff">${sg > 0 ? 'S' : 'N'}</text>`; };
      let parts = ''; const n = Math.round(30 * s); for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * 2 - 1; parts += `<circle cx="${cx + cdx * t + (Math.random() - .5) * 6 * s}" cy="${cy + cdy * t + (Math.random() - .5) * 6 * s}" r="2" fill="#111"/>`; }
      el.querySelector('.pic').innerHTML = K.svg(400, 260, `<defs><marker id="ar" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#4dabf7"/></marker></defs>
        <rect x="10" y="10" width="380" height="240" fill="#ced4da"/>${lines}
        <line x1="${cx - cdx}" y1="${cy - cdy}" x2="${cx + cdx}" y2="${cy + cdy}" stroke="#868e96" stroke-width="1"/>${parts}${yk(-1)}${yk(1)}
        <text x="16" y="244" font-size="11">Gông từ (N–S) · đường xanh = từ trường · chấm đen = bột từ tụ lại</text>`);
      el.querySelector('.out').innerHTML = `Góc giữa từ trường và vết nứt: <b>${Math.round(Math.abs(((ca - fa) % 180 + 180) % 180))}°</b> → độ rõ chỉ thị <b>${Math.round(s * 100)} %</b>. ${s > .85 ? '<span class="ok">Rõ nhất khi từ trường vuông góc với vết nứt.</span>' : s < .3 ? '<b>Gần như không thấy – vết nứt song song với từ trường sẽ bị bỏ sót.</b>' : 'Chỉ thị yếu.'}<br><span class="mu">Vì vậy MT bằng gông từ phải từ hoá ít nhất hai hướng xấp xỉ vuông góc nhau tại mỗi vị trí. MT chỉ dùng cho vật liệu sắt từ (thép cacbon, thép hợp kim thấp), không dùng cho thép không gỉ austenit, nhôm, đồng.</span>`;
    };
    ctl.append(K.slider('Hướng từ trường', 0, 180, 5, fa, '°', x => { fa = x; draw(); }));
    ctl.append(K.slider('Hướng vết nứt', 0, 180, 5, ca, '°', x => { ca = x; draw(); }));
  });

  /* ---------- 1.11 UT: đầu dò góc, A-scan ---------- */
  K.widget('ut_sim', (el) => {
    const T = 25; let th = 60, p = 20, xd = 75, yd = 14, kind = 'lofs';
    el.innerHTML = `<div class="bar"><button class="btn sm nx">Đổi vị trí khuyết tật</button></div><div class="pic"></div><div class="ctl"></div><p class="out"></p>`;
    const ctl = el.querySelector('.ctl');
    const draw = () => {
      const t = th * Math.PI / 180, S = 4, ox = 20, oy = 30, tn = Math.tan(t), c = Math.cos(t);
      const legs = [[p, 0, p + T * tn, T], [p + T * tn, T, p + 2 * T * tn, 0]];
      const d1 = Math.abs(xd - (p + yd * tn)) * c, s1 = yd / c, d2 = Math.abs(xd - (p + (2 * T - yd) * tn)) * c, s2 = (2 * T - yd) / c;
      const a1 = Math.exp(-(((d1 / 2.5)) ** 2)), a2 = 0.7 * Math.exp(-(((d2 / 2.5)) ** 2)), amp = Math.max(a1, a2), sp = a1 >= a2 ? s1 : s2;
      const X = x => ox + x * S, Y = y => oy + y * S;
      const sec = `<rect x="${X(0)}" y="${Y(0)}" width="${160 * S}" height="${T * S}" fill="#a3adb8"/>
        <path d="M${X(70)} ${Y(0)} L${X(78)} ${Y(T)} L${X(82)} ${Y(T)} L${X(90)} ${Y(0)} Z" fill="#e8a06a" opacity=".8"/>
        ${legs.map(l => `<line x1="${X(l[0])}" y1="${Y(l[1])}" x2="${X(l[2])}" y2="${Y(l[3])}" stroke="#e03131" stroke-width="2" opacity=".8"/>`).join('')}
        <rect x="${X(p) - 22}" y="${Y(0) - 18}" width="28" height="18" fill="#343a40"/><text x="${X(p) - 22}" y="${Y(0) - 22}" font-size="10">${th}°</text>
        ${kind === 'lofs' ? `<line x1="${X(xd - 2)}" y1="${Y(yd - 4)}" x2="${X(xd + 0.5)}" y2="${Y(yd + 4)}" stroke="#111" stroke-width="3"/>` : `<circle cx="${X(xd)}" cy="${Y(yd)}" r="6" fill="#ced4da" stroke="#111"/>`}
        <text x="${X(0)}" y="${Y(T) + 14}" font-size="11">Mặt cắt tấm dày ${T} mm – tia: chân 1 (đi xuống), chân 2 (sau phản xạ đáy)</text>`;
      let pts = `M50 ${270} `; const base = 270, H = 90, W = 460, smax = 2 * T / c * 1.2;
      for (let i = 0; i <= 230; i++) { const s = i / 230 * smax; let a = Math.exp(-((((s - 0) / 1.2)) ** 2)) * 1.0 + amp * Math.exp(-((((s - sp) / 1.0)) ** 2)) + Math.random() * 0.03; pts += `L${50 + i / 230 * W} ${base - Math.min(1, a) * H} `; }
      let tk = ''; for (let s = 0; s <= smax; s += 10) tk += `<line x1="${50 + s / smax * W}" y1="${base}" x2="${50 + s / smax * W}" y2="${base + 5}" stroke="#000"/><text x="${46 + s / smax * W}" y="${base + 17}" font-size="10">${s}</text>`;
      el.querySelector('.pic').innerHTML = K.svg(680, 300, `${sec}<rect x="50" y="${base - H - 10}" width="${W}" height="${H + 10}" fill="#0b2e13"/><path d="${pts}" stroke="#69db7c" fill="none" stroke-width="1.5"/>${tk}
        <text x="520" y="${base - 60}" font-size="11">A-scan</text><text x="520" y="${base - 44}" font-size="11">trục ngang:</text><text x="520" y="${base - 30}" font-size="11">quãng đường âm (mm)</text>`);
      el.querySelector('.out').innerHTML = amp > 0.2 ? `Có tín hiệu phản xạ: quãng đường âm ≈ <b>${sp.toFixed(1)} mm</b> → độ sâu ≈ <b>${(a1 >= a2 ? yd : yd).toFixed(0)} mm</b>, cách điểm ra tia ≈ <b>${(sp * Math.sin(t)).toFixed(0)} mm</b> theo mặt (${a1 >= a2 ? 'chân 1' : 'chân 2, sau phản xạ đáy'}). Biên độ ${Math.round(amp * 100)} %.` : 'Chưa có tín hiệu – di chuyển đầu dò để tia quét qua khuyết tật. (Với đầu dò góc không có tiếng vọng đáy.)';
    };
    ctl.append(K.slider('Vị trí đầu dò', 0, 70, 1, p, ' mm', x => { p = x; draw(); }));
    const sel = document.createElement('label'); sel.className = 'wgs'; sel.innerHTML = '<span>Góc đầu dò</span><select><option>45</option><option selected>60</option><option>70</option></select>'; ctl.append(sel);
    sel.querySelector('select').onchange = e => { th = +e.target.value; draw(); };
    el.querySelector('.nx').onclick = () => { kind = Math.random() < .5 ? 'lofs' : 'pore'; yd = 5 + Math.round(Math.random() * 16); xd = 70 + 8 * (yd / T) + (kind === 'pore' ? 3 : 0); draw(); };
    draw();
  });

  /* ---------- 1.11 RT: đọc phim ---------- */
  K.widget('rt_film', (el) => {
    const I = [
      { x: 80, k: 'pore', a: 'Rỗ khí (cụm)', s: (x) => [0, 1, 2, 3].map(i => `<circle cx="${x + i * 9 - 10}" cy="${86 + (i % 2) * 8}" r="${3 + (i % 2)}" fill="#111" opacity=".75"/>`).join('') },
      { x: 190, k: 'lop', a: 'Không ngấu gốc', s: (x) => `<rect x="${x - 30}" y="88" width="60" height="3" fill="#111" opacity=".8"/>` },
      { x: 300, k: 'tung', a: 'Ngậm vonfram', s: (x) => `<circle cx="${x}" cy="84" r="4" fill="#fff"/>` },
      { x: 400, k: 'slag', a: 'Ngậm xỉ', s: (x) => `<path d="M${x - 18} 76 q10 -3 20 1 q10 4 16 0 l-2 5 q-14 3 -34 -1 Z" fill="#111" opacity=".7"/>` },
      { x: 500, k: 'uc', a: 'Cháy chân', s: (x) => `<rect x="${x - 25}" y="66" width="50" height="3" fill="#111" opacity=".6"/>` },
      { x: 590, k: 'crack', a: 'Nứt', s: (x) => `<path d="M${x - 20} 90 l8 -3 l7 4 l9 -4 l8 3 l8 -2" stroke="#111" stroke-width="1.3" fill="none" opacity=".9"/>` },
    ];
    const opts = ['Rỗ khí (cụm)', 'Không ngấu gốc', 'Ngậm vonfram', 'Ngậm xỉ', 'Cháy chân', 'Nứt'];
    const film = K.svg(680, 170, `<rect width="680" height="170" fill="#495057"/><rect x="0" y="62" width="680" height="50" fill="#6c757d"/><rect x="0" y="80" width="680" height="16" fill="#5c636a"/>
      ${I.map(i => i.s(i.x)).join('')}${I.map((i, n) => `<text x="${i.x - 4}" y="140" font-size="14" fill="#ffe066">${n + 1}</text><line x1="${i.x}" y1="126" x2="${i.x}" y2="114" stroke="#ffe066"/>`).join('')}
      <text x="8" y="20" font-size="12" fill="#f8f9fa">Phim chụp mối hàn (minh hoạ): chỗ tối = ít vật liệu cản tia; chỗ sáng = vật liệu đặc hơn thép (vd. vonfram)</text>
      <text x="8" y="160" font-size="11" fill="#dee2e6">vùng sáng giữa = mối hàn (dày hơn do phần nhô)</text>`);
    el.innerHTML = film + `<table class="cc">${I.map((i, n) => `<tr><td>Chỉ thị ${n + 1}</td><td><select data-i="${n}"><option value="">–</option>${opts.map(o => `<option>${o}</option>`).join('')}</select></td><td class="why mu"></td></tr>`).join('')}</table><button class="btn pri ck">Kiểm tra</button> <span class="r"></span>`;
    const why = { pore: 'Đốm tròn tối, ranh giới rõ.', lop: 'Đường thẳng tối, sắc nét ở giữa mối hàn (gốc).', tung: 'Đốm sáng – vonfram cản tia mạnh hơn thép.', slag: 'Vệt tối hình dạng không đều, thường dọc theo cạnh lớp hàn.', uc: 'Vệt tối dọc mép (chân) mối hàn.', crack: 'Đường tối mảnh, gấp khúc, có thể phân nhánh.' };
    el.querySelector('.ck').onclick = () => { let ok = 0; I.forEach((i, n) => { const s = el.querySelector(`select[data-i="${n}"]`), tr = s.closest('tr'), g = s.value === i.a; tr.className = g ? 'qzok' : 'qzbad'; tr.querySelector('.why').textContent = (g ? '' : `Đúng là: ${i.a}. `) + why[i.k]; if (g) ok++; }); el.querySelector('.r').innerHTML = `<b>${ok}/${I.length}</b> đúng`; };
  });
})();
