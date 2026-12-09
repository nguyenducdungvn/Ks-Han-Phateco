/* Widget Cấp 3 (3.9, 3.10): thời gian nguội t8/5 và tổ chức HAZ, hàn khác loại (pha loãng), gia nhiệt theo CET, đánh giá biểu đồ PWHT */
(function () {
  const K = KSLesson, esc = K.esc;

  /* ---- t8/5 và tổ chức HAZ (sơ đồ CCT giản lược) ---- */
  K.widget('t85_sim', (el) => {
    let Q = 1.5, T0 = 20, d = 20, ce = 0.42;
    el.innerHTML = `<div class="ctl"></div><div class="g"></div><div class="out"></div>
      <p class="mu">t8/5 tính theo công thức truyền nhiệt 2D/3D của EN 1011-2 (Phụ lục D) với hệ số hình dạng = 1; Q là nhiệt đầu vào đã nhân hiệu suất (kJ/mm). Vùng tổ chức trên giản đồ là <b>sơ đồ minh hoạ</b> cho thấy xu hướng (CE cao đẩy vùng mactenxit sang phải), không phải giản đồ CCT của mác thép cụ thể. Đối chiếu bản gốc trước khi dùng.</p>`;
    const t85 = () => {
      const a = 1 / (500 - T0) - 1 / (800 - T0), b = 1 / (500 - T0) ** 2 - 1 / (800 - T0) ** 2;
      const t3 = (6700 - 5 * T0) * Q * a, t2 = (4300 - 4.3 * T0) * 1e5 * Q * Q / (d * d) * b;
      const dt = Math.sqrt((4300 - 4.3 * T0) * 1e5 * Q * b / ((6700 - 5 * T0) * a));
      return d >= dt ? [t3, '3D (tấm dày)', dt] : [t2, '2D (tấm mỏng)', dt];
    };
    const draw = () => {
      const [t, mode, dt] = t85(), sh = Math.exp(6 * (ce - 0.35)), t1 = 2 * sh, t2 = 8 * sh;
      const X = s => 60 + (Math.log10(s) - 0) / 3 * 500, Y = T => 30 + (900 - T) / 800 * 220;
      let s = `<rect x="60" y="${Y(500)}" width="${X(t1) - 60}" height="${Y(200) - Y(500)}" fill="#ffc9c9"/><rect x="${X(t1)}" y="${Y(500)}" width="${X(t2) - X(t1)}" height="${Y(200) - Y(500)}" fill="#ffec99"/><rect x="${X(t2)}" y="${Y(500)}" width="${560 - X(t2)}" height="${Y(200) - Y(500)}" fill="#d3f9d8"/>`;
      s += `<text x="${(60 + X(t1)) / 2}" y="${Y(320)}" font-size="11" text-anchor="middle">Mactenxit</text><text x="${(X(t1) + X(t2)) / 2}" y="${Y(320)}" font-size="11" text-anchor="middle">Bainit</text><text x="${(X(t2) + 560) / 2}" y="${Y(320)}" font-size="11" text-anchor="middle">Ferit + peclit</text>`;
      s += `<line x1="60" y1="${Y(800)}" x2="560" y2="${Y(800)}" stroke="#bbb" stroke-dasharray="3 3"/><line x1="60" y1="${Y(500)}" x2="560" y2="${Y(500)}" stroke="#bbb" stroke-dasharray="3 3"/><text x="56" y="${Y(800) + 4}" font-size="11" text-anchor="end">800</text><text x="56" y="${Y(500) + 4}" font-size="11" text-anchor="end">500</text>`;
      [1, 10, 100, 1000].forEach(v => s += `<text x="${X(v)}" y="268" font-size="11" text-anchor="middle">${v}</text>`);
      s += `<text x="310" y="284" font-size="12" text-anchor="middle">Thời gian từ 800 °C (s, thang log)</text>`;
      // đường nguội giản lược: qua 500 °C đúng tại t8/5
      let p = ''; for (let k = 0; k <= 90; k++) { const tt = Math.pow(1000, k / 90), T = 800 - 300 * Math.pow(tt / t, 0.6); if (T < 150) break; p += `${k ? 'L' : 'M'}${X(tt).toFixed(1)},${Y(T).toFixed(1)}`; }
      s += `<path d="${p}" fill="none" stroke="#1c5d99" stroke-width="3"/><circle cx="${X(Math.max(1, t))}" cy="${Y(500)}" r="5" fill="#1c5d99"/>`;
      el.querySelector('.g').innerHTML = K.svg(600, 290, s);
      const zone = t < t1 ? ['Nguy cơ mactenxit cứng, giòn → nứt nguội HAZ nếu có hydro và ứng suất.', 'qzbad'] : t < t2 ? ['Chủ yếu bainit: độ cứng trung bình, thường chấp nhận được.', ''] : ['Ferit + peclit: mềm hơn; nếu t8/5 quá dài, hạt thô → độ dai va đập HAZ giảm.', t > 60 ? 'qzbad' : 'qzok'];
      el.querySelector('.out').innerHTML = `<table class="cc"><tr><td>t8/5</td><td><b>${t.toFixed(1)} s</b> (dẫn nhiệt ${mode}; chiều dày chuyển tiếp ≈ ${dt.toFixed(0)} mm)</td></tr><tr class="${zone[1]}"><td>Xu hướng tổ chức HAZ</td><td>${zone[0]}</td></tr></table>
        <p>Nhận xét: tăng gia nhiệt hoặc nhiệt đầu vào → t8/5 dài hơn → ít mactenxit hơn nhưng hạt thô hơn. Quyết định kỹ thuật là chọn "cửa sổ" t8/5 vừa tránh nứt nguội vừa giữ độ dai, và ghi giới hạn vào WPS.</p>`;
    };
    el.querySelector('.ctl').append(
      K.slider('Nhiệt đầu vào Q', 0.5, 4, 0.1, Q, ' kJ/mm', v => { Q = v; draw(); }),
      K.slider('Gia nhiệt / giữa lớp T0', 0, 250, 5, T0, ' °C', v => { T0 = v; draw(); }),
      K.slider('Chiều dày', 5, 80, 1, d, ' mm', v => { d = v; draw(); }),
      K.slider('CE (IIW) của thép', 0.30, 0.60, 0.01, ce, '', v => { ce = v; draw(); }));
  });

  /* ---- Hàn khác loại: pha loãng thép C–Mn với thép không gỉ ---- */
  K.widget('dissimilar_mix', (el) => {
    // thành phần danh nghĩa điển hình (%), chỉ để minh hoạ
    const B = { cs: ['Thép C–Mn (ví dụ)', { C: .15, Cr: 0, Ni: 0, Mo: 0, Mn: 1.2, Si: .3, Nb: 0 }], ss: ['Thép 304L (ví dụ)', { C: .02, Cr: 18.5, Ni: 9.5, Mo: 0, Mn: 1.5, Si: .5, Nb: 0 }] };
    const F = { '308L': { C: .02, Cr: 20, Ni: 10, Mo: 0, Mn: 1.5, Si: .5, Nb: 0 }, '309L': { C: .02, Cr: 24, Ni: 13, Mo: 0, Mn: 1.5, Si: .5, Nb: 0 }, 'ENiCrFe-3 (gốc niken)': { C: .05, Cr: 15, Ni: 68, Mo: 0, Mn: 7, Si: .5, Nb: 2 } };
    let f = '309L', dil = 30;
    const cr = c => c.Cr + c.Mo + 1.5 * c.Si + 0.5 * c.Nb, ni = c => c.Ni + 30 * c.C + 0.5 * c.Mn;
    el.innerHTML = `<label class="wgs"><span>Vật liệu hàn</span><select class="f">${Object.keys(F).map(k => `<option ${k === f ? 'selected' : ''}>${k}</option>`).join('')}</select></label><div class="ctl"></div><div class="g"></div><div class="out"></div>
      <p class="mu">Cr tương đương = Cr + Mo + 1,5Si + 0,5Nb; Ni tương đương = Ni + 30C + 0,5Mn (công thức Schaeffler). Thành phần là giá trị danh nghĩa ví dụ. Để đọc % ferit và vùng tổ chức, đặt điểm "mối hàn" lên giản đồ Schaeffler / WRC-1992 bản gốc.</p>`;
    const draw = () => {
      const fc = F[f], mix = {}; Object.keys(fc).forEach(k => mix[k] = (1 - dil / 100) * fc[k] + dil / 200 * (B.cs[1][k] + B.ss[1][k]));
      const pts = [['Thép C–Mn', B.cs[1], '#495057'], ['304L', B.ss[1], '#1c5d99'], [f, fc, '#2b8a3e'], ['Mối hàn', mix, '#d9480f']];
      const X = v => 50 + v / 40 * 520, Y = v => 250 - v / 40 * 230;
      let s = `<line x1="50" y1="250" x2="570" y2="250" stroke="#888"/><line x1="50" y1="20" x2="50" y2="250" stroke="#888"/>`;
      for (let v = 0; v <= 40; v += 10) s += `<text x="${X(v)}" y="266" font-size="11" text-anchor="middle">${v}</text><text x="44" y="${Y(v) + 4}" font-size="11" text-anchor="end">${v}</text>`;
      s += `<text x="310" y="284" font-size="12" text-anchor="middle">Cr tương đương (%)</text><text x="14" y="135" font-size="12" transform="rotate(-90 14 135)" text-anchor="middle">Ni tương đương (%)</text>`;
      const mid = { x: (cr(B.cs[1]) + cr(B.ss[1])) / 2, y: (ni(B.cs[1]) + ni(B.ss[1])) / 2 };
      s += `<line x1="${X(cr(B.cs[1]))}" y1="${Y(ni(B.cs[1]))}" x2="${X(cr(B.ss[1]))}" y2="${Y(ni(B.ss[1]))}" stroke="#adb5bd" stroke-dasharray="4 3"/><line x1="${X(mid.x)}" y1="${Y(mid.y)}" x2="${X(Math.min(40, cr(fc)))}" y2="${Y(Math.min(40, ni(fc)))}" stroke="#adb5bd" stroke-dasharray="4 3"/>`;
      pts.forEach(([n, c, col]) => { const x = X(Math.min(40, cr(c))), y = Y(Math.min(40, ni(c))); s += `<circle cx="${x}" cy="${y}" r="6" fill="${col}"/><text x="${x + 8}" y="${n === 'Mối hàn' ? y + 18 : y - 6}" font-size="11" fill="${col}">${esc(n)}${ni(c) > 40 ? ' (Ni_eq > 40)' : ''}</text>`; });
      el.querySelector('.g').innerHTML = K.svg(600, 290, s);
      const note = { '308L': 'Khi hàn thép C–Mn với thép không gỉ, 308L bị pha loãng bởi thép cacbon thường làm mối hàn thiếu Cr, Ni → nguy cơ có mactenxit và nứt. Ít được khuyến nghị cho liên kết khác loại.', '309L': 'Lựa chọn thông dụng cho thép C–Mn với thép austenit: hàm lượng Cr, Ni cao bù cho pha loãng, mối hàn vẫn là austenit có một ít ferit chống nứt nóng. Cần khống chế pha loãng.', 'ENiCrFe-3 (gốc niken)': 'Dùng khi làm việc ở nhiệt độ cao hoặc chu trình nhiệt (giảm chênh lệch giãn nở, hạn chế khuếch tán cacbon), hoặc khi có PWHT. Đắt hơn, dễ nứt nóng nếu nhiễm bẩn.' }[f];
      el.querySelector('.out').innerHTML = `<table class="cc"><tr><th></th><th>Cr tđ</th><th>Ni tđ</th></tr>${pts.map(([n, c]) => `<tr><td>${esc(n)}</td><td>${cr(c).toFixed(1)}</td><td>${ni(c).toFixed(1)}</td></tr>`).join('')}</table><p>${note}</p><p>Pha loãng tăng (nhiệt đầu vào cao, rãnh hẹp, hàn lớp lót) kéo điểm mối hàn về phía hai kim loại cơ bản. Vì vậy WPS hàn khác loại thường giới hạn nhiệt đầu vào và kỹ thuật đặt đường hàn.</p>`;
    };
    el.querySelector('.ctl').append(K.slider('Pha loãng (tổng hai kim loại cơ bản)', 10, 50, 1, dil, ' %', v => { dil = v; draw(); }));
    el.querySelector('.f').onchange = e => { f = e.target.value; draw(); };
  });

  /* ---- Nhiệt độ gia nhiệt theo CET (EN 1011-2, phương pháp B) ---- */
  K.widget('cet_preheat', (el) => {
    const c = { C: 0.16, Mn: 1.4, Mo: 0, Cr: 0.05, Cu: 0.1, Ni: 0.05 }; let d = 30, HD = 5, Q = 1.5;
    el.innerHTML = `<div class="bar">${Object.keys(c).map(k => `<label class="wgs" style="width:auto"><span>${k} %</span><input type="number" step="0.01" min="0" style="width:5.5em" data-k="${k}" value="${c[k]}"></label>`).join('')}</div><div class="ctl"></div><div class="out"></div><div class="g"></div>
      <p class="mu">CET = C + (Mn+Mo)/10 + (Cr+Cu)/20 + Ni/40. Tp = 697·CET + 160·tanh(d/35) + 62·HD^0,35 + (53·CET − 32)·Q − 330 (°C), phạm vi áp dụng khoảng CET 0,2–0,5; d 10–90 mm; HD 1–20 ml/100 g; Q 0,5–4 kJ/mm. Công thức tóm tắt từ EN 1011-2 Phụ lục C – <b>đối chiếu bản gốc</b>; nhiệt độ gia nhiệt cuối cùng là giá trị trong WPS đã được đánh giá.</p>`;
    const draw = () => {
      const cet = c.C + (c.Mn + c.Mo) / 10 + (c.Cr + c.Cu) / 20 + c.Ni / 40, tp = x => 697 * cet + 160 * Math.tanh(x / 35) + 62 * HD ** 0.35 + (53 * cet - 32) * Q - 330, T = tp(d);
      const warn = []; if (cet < 0.2 || cet > 0.5) warn.push('CET ngoài phạm vi áp dụng'); if (d < 10 || d > 90) warn.push('chiều dày ngoài phạm vi');
      el.querySelector('.out').innerHTML = `<p>CET = <b>${cet.toFixed(3)}</b> → nhiệt độ gia nhiệt tối thiểu ước tính <b>${T <= 0 ? 'không cần (≤ 0 °C)' : Math.ceil(T) + ' °C'}</b>${warn.length ? ` <span class="bad">(${warn.join(', ')})</span>` : ''}.</p>`;
      const X = x => 50 + (x - 10) / 80 * 520, Y = v => 250 - (v + 50) / 300 * 230; let s = `<line x1="50" y1="250" x2="570" y2="250" stroke="#888"/><line x1="50" y1="20" x2="50" y2="250" stroke="#888"/><line x1="50" x2="570" y1="${Y(0)}" y2="${Y(0)}" stroke="#ccc"/>`;
      for (let x = 10; x <= 90; x += 20) s += `<text x="${X(x)}" y="266" font-size="11" text-anchor="middle">${x}</text>`; for (let v = 0; v <= 250; v += 50) s += `<text x="44" y="${Y(v) + 4}" font-size="11" text-anchor="end">${v}</text>`;
      [1, 2, 5, 10, 20].forEach(h => { let p = ''; for (let x = 10; x <= 90; x += 2) { const v = 697 * cet + 160 * Math.tanh(x / 35) + 62 * h ** 0.35 + (53 * cet - 32) * Q - 330; p += `${x === 10 ? 'M' : 'L'}${X(x)},${Y(Math.max(-50, Math.min(250, v)))}`; } s += `<path d="${p}" fill="none" stroke="${h === HD ? '#d9480f' : '#adb5bd'}" stroke-width="${h === HD ? 3 : 1.5}"/><text x="572" y="${Y(Math.max(-50, Math.min(250, 697 * cet + 160 * Math.tanh(90 / 35) + 62 * h ** 0.35 + (53 * cet - 32) * Q - 330))) + 4}" font-size="10" text-anchor="end">HD${h}</text>`; });
      s += `<circle cx="${X(Math.max(10, Math.min(90, d)))}" cy="${Y(Math.max(-50, Math.min(250, T)))}" r="5" fill="#1c5d99"/><text x="310" y="284" font-size="12" text-anchor="middle">Chiều dày d (mm)</text><text x="14" y="135" font-size="12" transform="rotate(-90 14 135)" text-anchor="middle">Tp (°C)</text>`;
      el.querySelector('.g').innerHTML = K.svg(600, 290, s);
    };
    el.querySelector('.ctl').append(K.slider('Chiều dày d', 10, 90, 1, d, ' mm', v => { d = v; draw(); }), K.slider('Hydro khuếch tán HD', 1, 20, 1, HD, ' ml/100 g', v => { HD = v; draw(); }), K.slider('Nhiệt đầu vào Q', 0.5, 4, 0.1, Q, ' kJ/mm', v => { Q = v; draw(); }));
    el.querySelectorAll('[data-k]').forEach(i => i.oninput = () => { c[i.dataset.k] = +i.value || 0; draw(); });
  });

  /* ---- Đánh giá biểu đồ ghi nhiệt PWHT ---- */
  K.widget('pwht_record', (el) => {
    const t = 40, rH = Math.min(222, 5500 / t), rC = Math.min(278, 7000 / t), hold = Math.max(t / 25, 0.25);
    let sc;
    el.innerHTML = `<p class="mu">Ví dụ yêu cầu (theo cách quy định của ASME VIII-1 UCS-56 cho thép P-No.1, chiều dày ${t} mm – <b>đối chiếu bản hiện hành</b>): trên 425 °C tốc độ nung ≤ ${rH.toFixed(0)} °C/h, tốc độ nguội ≤ ${rC.toFixed(0)} °C/h; giữ ≥ 595 °C trong ≥ ${(hold).toFixed(1)} h (1 h/25 mm); chênh lệch giữa các điểm đo khi giữ ≤ 83 °C. Đọc biểu đồ 3 cặp nhiệt (TC1–TC3) và đánh giá từng tiêu chí.</p>
      <div class="g"></div><table class="cc"><tr><th>Tiêu chí</th><th>Đọc từ biểu đồ</th><th>Đánh giá của bạn</th><th></th></tr><tbody class="o"></tbody></table><div class="bar"><button class="btn pri ck">Chấm</button><button class="btn nw">Biểu đồ khác</button> <span class="r"></span></div>`;
    const gen = () => {
      const hr = [110, 125, 160][Math.floor(Math.random() * 3)], cr = [150, 165, 230][Math.floor(Math.random() * 3)], hd = [2, 1.8, 1.0][Math.floor(Math.random() * 3)], off = [-10, -15, -32][Math.floor(Math.random() * 3)], spread = Math.random() < .3 ? 95 : 20;
      const top = 620; sc = { hr, cr, hd, off, spread, top };
      const curve = (dT) => { const P = []; let T = 50; const t1 = (425 - 50) / 250, t2 = t1 + (top + dT - 425) / hr, t3 = t2 + hd, t4 = t3 + (top + dT - 300) / cr; for (let x = 0; x <= t4 + 0.5; x += 0.05) { T = x < t1 ? 50 + 250 * x : x < t2 ? 425 + hr * (x - t1) : x < t3 ? top + dT : x < t4 ? top + dT - cr * (x - t3) : 300 - 150 * (x - t4); P.push([x, T]); } return P; };
      sc.tc = [curve(0), curve(-8), curve(off)]; if (spread > 80) sc.tc[0] = curve(spread - 40);
      const all = sc.tc.map(c => c.filter(p => p[1] > 595).length * 0.05);
      sc.hm = Math.min(...all); sc.real = { hr: hr <= rH, cr: cr <= rC, hold: Math.min(...all) >= hold, min: top + off >= 595, sp: Math.abs((spread > 80 ? spread - 40 : 0) - off) <= 83 };
      draw();
    };
    const draw = () => {
      const tmax = Math.max(...sc.tc.map(c => c[c.length - 1][0])), X = x => 50 + x / tmax * 520, Y = T => 250 - T / 750 * 230, col = ['#1c5d99', '#2b8a3e', '#d9480f'];
      let s = `<line x1="50" y1="250" x2="570" y2="250" stroke="#888"/><line x1="50" y1="20" x2="50" y2="250" stroke="#888"/><line x1="50" x2="570" y1="${Y(595)}" y2="${Y(595)}" stroke="#e03131" stroke-dasharray="5 4"/><text x="566" y="${Y(595) + 14}" font-size="11" fill="#e03131" text-anchor="end">595 °C</text><line x1="50" x2="570" y1="${Y(425)}" y2="${Y(425)}" stroke="#adb5bd" stroke-dasharray="3 3"/><text x="566" y="${Y(425) - 4}" font-size="11" text-anchor="end">425 °C</text>`;
      for (let h = 0; h <= tmax; h++) s += `<line x1="${X(h)}" x2="${X(h)}" y1="248" y2="252" stroke="#888"/><text x="${X(h)}" y="266" font-size="10" text-anchor="middle">${h}</text>`;
      for (let T = 0; T <= 700; T += 100) s += `<text x="44" y="${Y(T) + 4}" font-size="10" text-anchor="end">${T}</text>`;
      sc.tc.forEach((c, i) => { s += `<path d="${c.map((p, k) => `${k ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('')}" fill="none" stroke="${col[i]}" stroke-width="2"/><text x="${60 + i * 50}" y="36" font-size="11" fill="${col[i]}">TC${i + 1}</text>`; });
      s += `<text x="310" y="284" font-size="12" text-anchor="middle">Thời gian (h)</text>`;
      el.querySelector('.g').innerHTML = K.svg(600, 290, s);
      const rows = [['hr', 'Tốc độ nung trên 425 °C', `≈ ${sc.hr} °C/h`], ['cr', 'Tốc độ nguội trên 425 °C', `≈ ${sc.cr} °C/h`], ['min', 'Nhiệt độ giữ thấp nhất (mọi TC) ≥ 595 °C', `TC thấp nhất ≈ ${sc.top + Math.min(0, sc.off, -8)} °C`], ['hold', `Thời gian giữ ≥ ${hold.toFixed(1)} h (tính khi mọi TC ≥ 595 °C)`, `≈ ${sc.hm.toFixed(1)} h${sc.top + sc.off < 595 ? ' (nhưng có TC chưa tới 595 °C)' : ''}`], ['sp', 'Chênh lệch giữa các TC khi giữ ≤ 83 °C', `≈ ${Math.abs((sc.spread > 80 ? sc.spread - 40 : 0) - Math.min(sc.off, -8))} °C`]];
      sc.rows = rows;
      el.querySelector('.o').innerHTML = rows.map(r => `<tr data-k="${r[0]}"><td>${r[1]}</td><td>${r[2]}</td><td><select><option value="">– chọn –</option><option value="1">Đạt</option><option value="0">Không đạt</option></select></td><td class="why"></td></tr>`).join('');
      el.querySelector('.r').textContent = '';
    };
    el.querySelector('.ck').onclick = () => {
      let ok = 0; el.querySelectorAll('.o tr').forEach(tr => { const k = tr.dataset.k, v = tr.querySelector('select').value, real = sc.real[k], g = v !== '' && (+v === 1) === real; if (g) ok++; tr.className = g ? 'qzok' : 'qzbad'; tr.querySelector('.why').textContent = g ? '' : `Đáp án: ${real ? 'Đạt' : 'Không đạt'}`; });
      const all = Object.values(sc.real).every(Boolean);
      el.querySelector('.r').innerHTML = `<b>${ok}/5</b> đúng. Kết luận chu trình: <b>${all ? 'chấp nhận' : 'không phù hợp → NCR; kỹ sư quyết định làm lại PWHT, thử độ cứng/cơ tính bổ sung hoặc chấp nhận có điều kiện với sự đồng ý của khách hàng/đăng kiểm'}</b>.`;
    };
    el.querySelector('.nw').onclick = gen;
    gen();
  });
})();
