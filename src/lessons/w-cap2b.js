/* Widget Cấp 2 (2.6–2.9): thử kéo, uốn, va đập, độ cứng, đánh giá macro, xem xét báo cáo RT, chuyển số mẻ khi cắt */
(function () {
  const K = KSLesson, esc = K.esc;
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- Thử kéo ngang mối hàn ---------- */
  K.widget('tensile_sim', (el) => {
    const W = 20, Th = 12, A0 = W * Th, Rmin = 485; let sc, raf;
    el.innerHTML = `<p class="mu">Mẫu kéo ngang mối hàn, phần thu hẹp ${W} × ${Th} mm. Vật liệu SA-516 Gr.70, độ bền kéo tối thiểu quy định ${Rmin} MPa. Bấm "Kéo mẫu", đọc lực lớn nhất, tự tính độ bền kéo và kết luận.</p>
      <div class="pic"></div><div class="bar"><button class="btn pri go">Kéo mẫu</button><button class="btn nx">Mẫu khác</button></div>
      <div class="bar"><label>Rm tính được (MPa): <input class="inp rm" style="width:90px" inputmode="decimal"></label><select class="vd"><option value="">Kết luận…</option><option value="1">Đạt</option><option value="0">Không đạt</option></select><button class="btn ck">Kiểm</button></div><p class="r"></p>`;
    const newS = () => { const loc = ['base', 'base', 'weld', 'weld'][Math.floor(Math.random() * 4)]; const Rm = Math.round(loc === 'base' ? rnd(455, 540) : rnd(450, 545)); sc = { loc, Rm, Re: Math.round(Rm * 0.68), F: Math.round(Rm * A0 / 100) / 10 }; draw(0); el.querySelector('.r').textContent = ''; el.querySelector('.rm').value = ''; };
    const draw = (u) => { // u 0..1 tiến trình
      const e = u * 0.28, eu = 0.18, ey = 0.0025;
      const sig = x => x < ey ? sc.Re * x / ey : x < eu ? sc.Re + (sc.Rm - sc.Re) * Math.sin(((x - ey) / (eu - ey)) * Math.PI / 2) : sc.Rm - (sc.Rm * 0.25) * ((x - eu) / 0.1) ** 2;
      let pts = ''; for (let i = 0; i <= 100; i++) { const x = (i / 100) * e; pts += `${40 + x * 1100},${200 - sig(x) * 0.3} `; }
      const brk = u >= 1, neck = Math.max(0, (e - eu) / 0.1), fx = sc.loc === 'weld' ? 520 + e * 25 : 470 + e * 8;
      el.querySelector('.pic').innerHTML = K.svg(700, 240, `<line x1="40" y1="200" x2="360" y2="200" stroke="#888"/><line x1="40" y1="200" x2="40" y2="20" stroke="#888"/>
        <text x="44" y="16" font-size="11">σ (MPa)</text><text x="300" y="216" font-size="11">ε</text>
        <polyline points="${pts}" fill="none" stroke="#c92a2a" stroke-width="2"/>
        <line x1="40" y1="${200 - Rmin * 0.3}" x2="360" y2="${200 - Rmin * 0.3}" stroke="#2b8a3e" stroke-dasharray="4 3"/><text x="250" y="${196 - Rmin * 0.3}" font-size="10" fill="#2b8a3e">Rm tối thiểu ${Rmin}</text>
        <rect x="380" y="60" width="50" height="50" fill="#a3adb8"/><rect x="${610 + e * 50}" y="60" width="50" height="50" fill="#a3adb8"/>
        <rect x="430" y="75" width="${180 + e * 50}" height="20" fill="#a3adb8"/><rect x="${513 + e * 25}" y="75" width="14" height="20" fill="#e8a06a"/>
        ${neck > 0 ? `<path d="M${fx - 12} 75 q12 ${neck * 6} 24 0 M${fx - 12} 95 q12 ${-neck * 6} 24 0" stroke="#a3adb8" stroke-width="3" fill="none"/>` : ''}
        ${brk ? `<line x1="${fx}" y1="70" x2="${fx + 3}" y2="100" stroke="#111" stroke-width="3"/>` : ''}
        <text x="390" y="140" font-size="12">${brk ? `Gãy tại: <tspan font-weight="bold">${sc.loc === 'weld' ? 'kim loại mối hàn' : 'kim loại cơ bản (ngoài mối hàn)'}</tspan>` : 'Đang kéo…'}</text>
        <text x="390" y="160" font-size="12">Lực lớn nhất: <tspan font-weight="bold">${brk ? sc.F + ' kN' : '–'}</tspan></text>
        <text x="390" y="200" font-size="10" fill="#666">vùng cam = mối hàn</text>`);
    };
    el.querySelector('.go').onclick = () => { cancelAnimationFrame(raf); const t0 = performance.now(); const step = t => { const u = Math.min(1, (t - t0) / 2500); draw(u); if (u < 1 && document.body.contains(el)) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
    el.querySelector('.nx').onclick = newS;
    el.querySelector('.ck').onclick = () => {
      const r = parseFloat(String(el.querySelector('.rm').value).replace(',', '.')), v = el.querySelector('.vd').value;
      const pass = sc.loc === 'base' ? sc.Rm >= 0.95 * Rmin : sc.Rm >= Rmin;
      el.querySelector('.r').innerHTML = `Rm = F / A = ${sc.F} × 1000 / ${A0} = <b>${Math.round(sc.F * 1000 / A0)} MPa</b> ${!isNaN(r) && Math.abs(r - sc.F * 1000 / A0) < 3 ? '<span class="ok">(bạn tính đúng)</span>' : ''}. ` +
        `${sc.loc === 'base' ? `Gãy ở kim loại cơ bản ngoài mối hàn: ASME IX QW-153 chấp nhận nếu không thấp hơn 5% so với Rm tối thiểu (≥ ${Math.round(0.95 * Rmin)} MPa).` : `Gãy ở mối hàn: phải ≥ Rm tối thiểu của kim loại cơ bản (${Rmin} MPa).`} → <b>${pass ? 'Đạt' : 'Không đạt'}</b>. ${v === '' ? '' : (v === '1') === pass ? '<span class="ok">Kết luận của bạn đúng.</span>' : '<b>Kết luận của bạn chưa đúng.</b>'}`;
    };
    newS();
  });

  /* ---------- Thử uốn ---------- */
  K.widget('bend_sim', (el) => {
    let L = 0, raf, ang = 0;
    el.innerHTML = `<p class="mu">Mẫu uốn mặt (face bend) quanh chày. Tiêu chí bài tập theo ASME IX QW-163: trên mặt lồi sau uốn không có bất liên tục hở nào dài quá 3 mm theo bất kỳ phương nào (bỏ qua vết nứt ở góc mẫu nếu không do khuyết tật hàn).</p>
      <div class="pic"></div><div class="bar"><button class="btn pri go">Uốn 180°</button><button class="btn nx">Mẫu khác</button><select class="vd"><option value="">Kết luận…</option><option value="1">Đạt</option><option value="0">Không đạt</option></select><button class="btn ck">Kiểm</button></div><p class="r"></p>`;
    const draw = () => {
      const th = ang * Math.PI / 180, R = 56, cx = 300, cy = 110, leg = 110, open = L * Math.min(1, ang / 180);
      const P = f => [cx + R * Math.sin(f), cy - R * Math.cos(f)], pts = [];
      const e1 = P(-th / 2), e2 = P(th / 2);
      pts.push([e1[0] - leg * Math.cos(th / 2), e1[1] + leg * Math.sin(th / 2)]);
      for (let i = 0; i <= 24; i++) pts.push(P(-th / 2 + th * i / 24));
      pts.push([e2[0] + leg * Math.cos(th / 2), e2[1] + leg * Math.sin(th / 2)]);
      el.querySelector('.pic').innerHTML = K.svg(600, 290, `<circle cx="${cx}" cy="${cy}" r="${R - 8}" fill="#495057"/><text x="${cx - 14}" y="${cy + 4}" font-size="11" fill="#fff">chày</text>
        <polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#a3adb8" stroke-width="12"/>
        <path d="M${P(-0.08).join(' ')} A${R} ${R} 0 0 1 ${P(0.08).join(' ')}" stroke="#e8a06a" stroke-width="12" fill="none"/>
        ${open > 0.2 ? `<ellipse cx="${cx}" cy="${cy - R - 5}" rx="${open * 3}" ry="2.5" fill="#111"/>` : ''}
        <text x="20" y="284" font-size="12">Góc uốn: ${Math.round(ang)}° ${ang >= 180 ? `· Bất liên tục hở đo được trên mặt lồi: <tspan font-weight="bold">${L ? L.toFixed(1) + ' mm' : 'không có'}</tspan>` : ''}</text>`);
    };
    const newS = () => { L = [0, 0, 1.5, 2.5, 3.5, 5][Math.floor(Math.random() * 6)]; ang = 0; draw(); el.querySelector('.r').textContent = ''; };
    el.querySelector('.go').onclick = () => { cancelAnimationFrame(raf); const step = () => { ang = Math.min(180, ang + 3); draw(); if (ang < 180 && document.body.contains(el)) raf = requestAnimationFrame(step); }; step(); };
    el.querySelector('.nx').onclick = newS;
    el.querySelector('.ck').onclick = () => { if (ang < 180) { el.querySelector('.r').textContent = 'Hãy uốn mẫu trước.'; return; } const pass = L <= 3, v = el.querySelector('.vd').value; el.querySelector('.r').innerHTML = `${L ? `Bất liên tục ${L} mm ${pass ? '≤' : '>'} 3 mm` : 'Không có bất liên tục'} → <b>${pass ? 'Đạt' : 'Không đạt'}</b>. ${v === '' ? '' : (v === '1') === pass ? '<span class="ok">Bạn đúng.</span>' : '<b>Bạn chưa đúng.</b>'}`; };
    newS();
  });

  /* ---------- Thử va đập Charpy ---------- */
  K.widget('charpy_sim', (el) => {
    const AV = 27, SG = 19; let E = [], raf;
    el.innerHTML = `<p class="mu">Bộ 3 mẫu Charpy V khía ở vùng HAZ, thử ở −20 °C. Yêu cầu của bài tập (giả định): trung bình ≥ ${AV} J, không mẫu nào < ${SG} J (khoảng 70%). Yêu cầu thật lấy theo tiêu chuẩn vật liệu/spec.</p>
      <div class="pic"></div><div class="bar"><button class="btn pri go">Thả búa 3 mẫu</button><button class="btn nx">Bộ mẫu khác</button><select class="vd"><option value="">Kết luận…</option><option value="1">Đạt</option><option value="0">Không đạt</option></select><button class="btn ck">Kiểm</button></div><p class="r"></p>`;
    const draw = (a, k) => {
      const cx = 200, cy = 100, Lp = 100, ang = a * Math.PI / 180, hx = cx + Lp * Math.sin(ang), hy = cy + Lp * Math.cos(ang);
      el.querySelector('.pic').innerHTML = K.svg(600, 240, `<line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#495057" stroke-width="5"/><circle cx="${hx}" cy="${hy}" r="16" fill="#c92a2a"/><circle cx="${cx}" cy="${cy}" r="5" fill="#000"/>
        <rect x="${cx - 8}" y="${cy + Lp + 4}" width="16" height="10" fill="#a3adb8"/><rect x="${cx - 40}" y="${cy + Lp + 14}" width="80" height="10" fill="#555"/>
        <text x="360" y="40" font-size="13">Kết quả (J):</text>${E.map((e, i) => `<text x="360" y="${66 + i * 22}" font-size="13">Mẫu ${i + 1}: ${i < k ? '<tspan font-weight="bold">' + e + '</tspan>' : '…'}</text>`).join('')}
        ${k >= 3 ? `<text x="360" y="140" font-size="13">Trung bình: <tspan font-weight="bold">${(E.reduce((s, x) => s + x, 0) / 3).toFixed(1)} J</tspan></text>` : ''}`);
    };
    const newS = () => { const base = rnd(22, 60); E = [0, 1, 2].map(() => Math.round(base + rnd(-8, 8))); if (Math.random() < .3) E[Math.floor(Math.random() * 3)] = Math.round(rnd(14, 20)); draw(-120, 0); el.querySelector('.r').textContent = ''; };
    el.querySelector('.go').onclick = () => { cancelAnimationFrame(raf); let k = 0, a = -120, ph = 0; const step = () => { if (!document.body.contains(el)) return; if (ph === 0) { a += 6; if (a >= 0) ph = 1; } else { a += 6; const top = 120 - E[k] * 0.9; if (a >= top) { k++; a = -120; ph = 0; } } draw(Math.min(a, 120), k); if (k < 3) raf = requestAnimationFrame(step); else draw(-120, 3); }; step(); };
    el.querySelector('.nx').onclick = newS;
    el.querySelector('.ck').onclick = () => { const av = E.reduce((s, x) => s + x, 0) / 3, mn = Math.min(...E), pass = av >= AV && mn >= SG, v = el.querySelector('.vd').value; el.querySelector('.r').innerHTML = `Trung bình ${av.toFixed(1)} J ${av >= AV ? '≥' : '<'} ${AV}; nhỏ nhất ${mn} J ${mn >= SG ? '≥' : '<'} ${SG} → <b>${pass ? 'Đạt' : 'Không đạt'}</b>. ${v === '' ? '' : (v === '1') === pass ? '<span class="ok">Bạn đúng.</span>' : '<b>Bạn chưa đúng.</b>'} <span class="mu">Năng lượng hấp thụ = chênh lệch thế năng búa trước và sau khi đập (búa vung lên thấp hơn khi mẫu hấp thụ nhiều).</span>`; };
    newS();
  });

  /* ---------- Độ cứng Vickers trên mặt cắt ---------- */
  K.widget('hardness_sim', (el) => {
    const LIM = 380, F = 10; let P = [];
    const zones = [['KL cơ bản trái', 40], ['HAZ trái', 140], ['Mối hàn', 200], ['HAZ phải', 260], ['KL cơ bản phải', 360]];
    el.innerHTML = `<p class="mu">Đường đo độ cứng HV10 qua mối hàn (cách mặt 2 mm). Bấm từng điểm để "đo" hai đường chéo vết đâm; HV = 1,8544 × F / d² (F = ${F} kgf, d = trung bình hai đường chéo, mm). Giới hạn bài tập: ${LIM} HV10 (vd. ISO 15614-1 nhóm thép 1–3 không xử lý nhiệt – đối chiếu bản gốc).</p>
      <div class="pic"></div><table class="cc"><tr><th>Điểm</th><th>Vùng</th><th>d1 (mm)</th><th>d2 (mm)</th><th>HV10</th></tr><tbody class="tb"></tbody></table><div class="bar"><button class="btn nx">Mẫu khác</button></div><p class="r"></p>`;
    const newS = () => { const peak = Math.random() < .4 ? rnd(385, 420) : rnd(250, 360); P = zones.map((z, i) => { const hv = i === 0 || i === 4 ? rnd(150, 175) : i === 2 ? rnd(190, 230) : (i === 1 ? peak : rnd(220, peak)); const d = Math.sqrt(1.8544 * F / hv); return { z: z[0], x: z[1], d1: +(d * (1 + rnd(-.01, .01))).toFixed(3), d2: +(d * (1 + rnd(-.01, .01))).toFixed(3), done: false }; }); draw(); };
    const hv = p => 1.8544 * F / (((p.d1 + p.d2) / 2) ** 2);
    const draw = () => {
      el.querySelector('.pic').innerHTML = K.svg(400, 150, `<rect x="10" y="40" width="380" height="60" fill="#c4ccd4"/><path d="M160 40 L240 40 L210 100 L190 100 Z" fill="#e8a06a"/><path d="M120 40 L160 40 L190 100 L150 100 Z M240 40 L280 40 L250 100 L210 100 Z" fill="#9ea9b5" opacity=".7"/>
        <line x1="10" y1="56" x2="390" y2="56" stroke="#1c5d99" stroke-dasharray="3 3"/>
        ${P.map((p, i) => `<g data-i="${i}" style="cursor:pointer"><rect x="${p.x - 4}" y="52" width="8" height="8" transform="rotate(45 ${p.x} 56)" fill="${p.done ? (hv(p) > LIM ? '#e03131' : '#2b8a3e') : '#000'}"/><text x="${p.x - 4}" y="125" font-size="11">${i + 1}</text></g>`).join('')}
        <text x="10" y="20" font-size="11">Mặt cắt macro – vùng xám đậm là HAZ</text>`);
      el.querySelectorAll('[data-i]').forEach(g => g.onclick = () => { P[+g.dataset.i].done = true; draw(); });
      el.querySelector('.tb').innerHTML = P.map((p, i) => `<tr><td>${i + 1}</td><td>${p.z}</td><td>${p.done ? p.d1 : '–'}</td><td>${p.done ? p.d2 : '–'}</td><td>${p.done ? `<b>${Math.round(hv(p))}</b>` : '–'}</td></tr>`).join('');
      const all = P.every(p => p.done), mx = Math.max(...P.map(hv));
      el.querySelector('.r').innerHTML = all ? `Cao nhất ${Math.round(mx)} HV10 tại ${P.find(p => hv(p) === mx).z} → <b>${mx > LIM ? 'vượt giới hạn – không đạt' : 'đạt'}</b>. <span class="mu">HAZ thường cứng nhất do nguội nhanh; độ cứng cao báo hiệu nguy cơ nứt nguội.</span>` : 'Đo đủ 5 điểm để kết luận.';
    };
    el.querySelector('.nx').onclick = newS; newS();
  });

  /* ---------- Đánh giá mẫu macro ---------- */
  K.widget('macro_view', (el) => {
    const H = [[200, 30, 'cap', 'Lớp phủ (cap)'], [200, 128, 'root', 'Lớp lót (root)'], [150, 60, 'haz', 'Vùng ảnh hưởng nhiệt (HAZ)'], [176, 88, 'fl', 'Đường nóng chảy (fusion line)'], [60, 80, 'bm', 'Kim loại cơ bản'], [222, 96, 'lof', 'Không ngấu thành (khuyết tật)'], [205, 70, 'pore', 'Rỗ khí (khuyết tật)']];
    const names = H.map(h => h[3]);
    const runs = [[200, 125, 10], [190, 108, 14], [212, 106, 14], [180, 88, 18], [220, 86, 18], [200, 90, 12], [170, 66, 20], [200, 64, 18], [230, 64, 20], [165, 44, 22], [200, 42, 20], [236, 44, 22]];
    el.innerHTML = K.svg(400, 170, `<rect x="0" y="0" width="400" height="170" fill="#2b2b2b"/>
      <path d="M10 40 L150 40 L194 136 L10 136 Z" fill="#9aa4ad"/><path d="M390 40 L250 40 L206 136 L390 136 Z" fill="#9aa4ad"/>
      <path d="M128 40 L150 40 L194 136 L180 136 Z M272 40 L250 40 L206 136 L220 136 Z" fill="#7c8791"/>
      <path d="M146 40 Q200 18 254 40 L208 136 Q200 146 192 136 Z" fill="#c7b9a3"/>
      ${runs.map(r => `<ellipse cx="${r[0]}" cy="${r[1]}" rx="${r[2]}" ry="${r[2] * 0.55}" fill="none" stroke="#8f7f68" stroke-width="1"/>`).join('')}
      <line x1="218" y1="82" x2="228" y2="108" stroke="#000" stroke-width="2.5"/><circle cx="205" cy="70" r="2.5" fill="#000"/>
      ${H.map((h, i) => `<circle cx="${h[0]}" cy="${h[1]}" r="8" fill="none" stroke="#ffe066" stroke-width="1.5"/><text x="${h[0] + 9}" y="${h[1] - 6}" font-size="12" fill="#ffe066">${i + 1}</text>`).join('')}
      <text x="8" y="162" font-size="10" fill="#ccc">Mẫu macro tẩm thực (minh hoạ) – giáp mối V, ~12 lượt hàn</text>`) +
      `<table class="cc">${H.map((h, i) => `<tr><td>Điểm ${i + 1}</td><td><select data-i="${i}"><option value="">–</option>${names.slice().sort().map(n => `<option>${n}</option>`).join('')}</select></td><td class="why mu"></td></tr>`).join('')}</table>
      <p>Mẫu macro này có đạt không (theo mức C, không cho phép không ngấu)? <select class="vd"><option value="">–</option><option value="0">Đạt</option><option value="1">Không đạt</option></select></p><button class="btn pri ck">Kiểm tra</button> <span class="r"></span>`;
    el.querySelector('.ck').onclick = () => { let ok = 0; H.forEach((h, i) => { const s = el.querySelector(`select[data-i="${i}"]`), tr = s.closest('tr'), g = s.value === h[3]; tr.className = g ? 'qzok' : 'qzbad'; tr.querySelector('.why').textContent = g ? '' : 'Đúng là: ' + h[3]; if (g) ok++; }); const v = el.querySelector('.vd').value; el.querySelector('.r').innerHTML = `<b>${ok}/${H.length}</b> vị trí đúng. Kết luận: <b>Không đạt</b> do không ngấu thành (điểm 6) ${v === '1' ? '<span class="ok">– bạn đúng</span>' : v === '0' ? '– bạn chưa đúng' : ''}. Macro cũng dùng để đếm số lượt hàn, kiểm tra độ ngấu, kích thước mối hàn góc và HAZ.`; };
  });

  /* ---------- Xem xét báo cáo RT: tìm chỗ sai ---------- */
  K.widget('rt_report', (el) => {
    const F = [
      ['Mối hàn / chiều dài', 'W-12, giáp mối tấm 16 mm, dài 900 mm, yêu cầu RT 100%', true, ''],
      ['Số phim', '2 phim × 300 mm (vị trí 0–300, 300–600)', false, 'Thiếu đoạn 600–900 mm → chưa phủ 100% chiều dài.'],
      ['Kỹ thuật', 'Tia X 200 kV, một thành một ảnh (SWSI), lớp B theo ISO 17636-1', true, ''],
      ['IQI', 'Kiểu dây, nhìn thấy dây đạt yêu cầu cho chiều dày xuyên thấu', true, ''],
      ['Mật độ phim', '1,6 tại vùng đánh giá', false, 'ISO 17636-1 yêu cầu mật độ tối thiểu (khoảng 2,0 cho lớp A, 2,3 cho lớp B) – 1,6 quá thấp, phim không đạt chất lượng.'],
      ['Tiêu chí chấp nhận', 'ISO 10675-1 mức chấp nhận 3 (dự án yêu cầu ISO 5817 mức C)', false, 'ISO 5817 mức C tương ứng ISO 10675-1 mức chấp nhận 2 (mức 1 ↔ B, mức 3 ↔ D).'],
      ['Thời điểm chụp', '12 giờ sau khi hàn (spec yêu cầu chờ ≥ 48 giờ với thép cường độ cao)', false, 'Chụp sớm có thể bỏ sót nứt hydro xuất hiện muộn.'],
      ['Người đánh giá phim, ký', 'Nguyễn V. B – ISO 9712 RT cấp 1', false, 'Cấp 1 không được đánh giá và ký kết luận; cần cấp 2 trở lên.'],
      ['Kết luận', 'Rỗ khí cụm tại 120–135 mm – chấp nhận', true, '(nội dung kết luận có thể đúng, nhưng báo cáo vẫn không hợp lệ do các lỗi trên)'],
    ];
    el.innerHTML = `<p class="mu">Báo cáo RT (giả định). Bấm chọn các dòng <b>có vấn đề</b>, rồi Kiểm tra.</p><table class="cc"><tr><th>Mục</th><th>Nội dung báo cáo</th></tr>${F.map((f, i) => `<tr data-i="${i}" style="cursor:pointer"><td>${esc(f[0])}</td><td>${esc(f[1])}</td></tr>`).join('')}</table><button class="btn pri">Kiểm tra</button> <span class="r"></span><ul class="ex"></ul>`;
    const sel = new Set(); el.querySelectorAll('tr[data-i]').forEach(tr => tr.onclick = () => { const i = +tr.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); tr.classList.toggle('pick', sel.has(i)); });
    el.querySelector('button').onclick = () => { let ok = 0; F.forEach((f, i) => { const tr = el.querySelector(`tr[data-i="${i}"]`); tr.classList.toggle('qzok', !f[2]); tr.classList.toggle('qzbad', sel.has(i) && f[2]); if (sel.has(i) === !f[2]) ok++; }); el.querySelector('.r').innerHTML = `<b>${ok}/${F.length}</b> đúng`; el.querySelector('.ex').innerHTML = F.filter(f => !f[2]).map(f => `<li><b>${esc(f[0])}:</b> ${esc(f[3])}</li>`).join('') + '<li>Xử lý: trả báo cáo, yêu cầu chụp bổ sung/chụp lại phim không đạt, đánh giá lại theo đúng mức, người có thẩm quyền ký.</li>'; };
  });

  /* ---------- Chuyển số mẻ khi cắt tấm ---------- */
  K.widget('heat_transfer', (el) => {
    const parts = [[20, 20, 140, 60, 'P1'], [170, 20, 100, 60, 'P2'], [280, 20, 100, 100, 'P3'], [20, 90, 250, 40, 'P4'], [20, 140, 120, 40, 'P5'], [150, 140, 120, 40, 'P6']];
    const stamped = new Set();
    el.innerHTML = `<p class="mu">Tấm thép số mẻ <b>H-58213</b>, chứng chỉ 3.1, sẽ cắt thành 6 chi tiết. Bấm vào từng chi tiết để chuyển dấu (số mẻ + mã chi tiết) <b>trước khi cắt</b>. Bấm "Cắt" khi xong.</p><div class="pic"></div><button class="btn pri cut">Cắt</button> <span class="r"></span>`;
    const draw = (cut) => { el.querySelector('.pic').innerHTML = K.svg(400, 200, `<rect x="10" y="10" width="380" height="180" fill="${cut ? 'none' : '#a3adb8'}" stroke="#555" stroke-dasharray="${cut ? '4 4' : ''}"/>${parts.map((p, i) => `<g data-i="${i}" style="cursor:pointer" transform="${cut ? `translate(${(i % 3) * 4 - 4},${i > 2 ? 6 : -2})` : ''}"><rect x="${p[0]}" y="${p[1]}" width="${p[2]}" height="${p[3]}" fill="#c4ccd4" stroke="#333"/><text x="${p[0] + 6}" y="${p[1] + 16}" font-size="12">${p[4]}</text>${stamped.has(i) ? `<text x="${p[0] + 6}" y="${p[1] + 32}" font-size="11" fill="#1c5d99">H-58213</text>` : ''}</g>`).join('')}<text x="300" y="185" font-size="11">${cut ? '' : 'dấu gốc: H-58213'}</text>`);
      el.querySelectorAll('[data-i]').forEach(g => g.onclick = () => { if (cut) return; stamped.add(+g.dataset.i); draw(false); }); };
    el.querySelector('.cut').onclick = () => { draw(true); const miss = parts.filter((p, i) => !stamped.has(i)).map(p => p[4]); el.querySelector('.r').innerHTML = miss.length ? `<b>Mất truy xuất:</b> ${miss.join(', ')} không còn dấu số mẻ – phải cách ly, xác minh (có thể thử phân tích thành phần) hoặc loại bỏ.` : '<span class="ok">Tất cả chi tiết còn truy xuất được về chứng chỉ.</span> Ghi vào sổ cắt / sơ đồ cắt (nesting) để liên kết số mẻ.'; };
    draw(false);
  });
})();
