/* Widget Cấp 2 (2.10–2.14): kiểu chuyển dịch kim loại MAG, giải mã ISO 2560-A, phiếu tính nhiệt đầu vào, đương lượng cacbon, các dạng nứt, biểu đồ PWHT */
(function () {
  const K = KSLesson, esc = K.esc;
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- Kiểu chuyển dịch kim loại MIG/MAG ---------- */
  K.widget('transfer_modes', (el) => {
    const M = {
      short: ['Ngắn mạch (short-circuit / dip)', 'Dòng và áp thấp. Giọt chạm vũng hàn gây ngắn mạch, hồ quang tắt – bật khoảng 20–200 lần/giây. Nhiệt thấp: hợp tấm mỏng, hàn tư thế, lớp lót. Dễ <b>không ngấu thành</b> ở tấm dày – nhiều tiêu chuẩn hạn chế (vd. ASME coi là biến số riêng).', 1.0],
      glob: ['Giọt lớn (globular)', 'Dòng trung bình, khí giàu CO2. Giọt to hơn đường kính dây, rơi do trọng lực, không đều. Bắn toé nhiều; chủ yếu hàn sấp. Thường tránh dùng.', 0.5],
      spray: ['Phun (spray)', 'Dòng cao vượt dòng chuyển tiếp, khí giàu argon (≥ khoảng 80% Ar). Dòng giọt rất nhỏ bắn thẳng, ít bắn toé, ngấu sâu. Nhiệt cao: chỉ hàn sấp/ngang, tấm dày.', 6],
      pulse: ['Xung (pulsed)', 'Nguồn tạo xung dòng: mỗi xung tách một giọt kiểu phun, giữa các xung dòng nền thấp. Nhiệt trung bình thấp mà vẫn chuyển dịch kiểu phun: hàn được mọi tư thế, ít bắn toé. Nhiệt đầu vào nên tính theo công suất tức thời (ISO/TR 18491).', 2],
    };
    let k = 'short', t = 0, run = true;
    el.innerHTML = `<div class="bar">${Object.keys(M).map((x, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-k="${x}">${M[x][0]}</button>`).join('')}</div><div class="pic"></div><p class="d"></p>`;
    const draw = () => {
      const tt = t / 60; let drops = '', arc = true, wave = '';
      const wireEnd = 120;
      if (k === 'short') { const ph = (tt * M.short[2]) % 1; const len = ph < .7 ? ph / .7 : 1; drops = `<ellipse cx="200" cy="${wireEnd + 8 + len * 40}" rx="${7 + len * 3}" ry="${8 + len * 14}" fill="#ff8c42"/>`; arc = ph < .7; }
      if (k === 'glob') { const ph = (tt * M.glob[2]) % 1; drops = `<circle cx="${200 + Math.sin(tt * 7) * 6}" cy="${wireEnd + 14 + ph * 70}" r="13" fill="#ff8c42"/>`; }
      if (k === 'spray') { for (let i = 0; i < 9; i++) { const ph = ((tt * M.spray[2]) + i / 9) % 1; drops += `<circle cx="200" cy="${wireEnd + 6 + ph * 80}" r="3" fill="#ff8c42"/>`; } }
      if (k === 'pulse') { const ph = (tt * M.pulse[2]) % 1; drops = `<circle cx="200" cy="${wireEnd + 10 + ph * 80}" r="6" fill="#ff8c42"/>`; }
      let pts = ''; for (let i = 0; i <= 120; i++) { const x = i / 120 * 2, v = k === 'short' ? ((x * M.short[2]) % 1 < .7 ? 18 : 4) : k === 'pulse' ? ((x * M.pulse[2]) % 1 < .3 ? 30 : 10) : k === 'spray' ? 28 : 22 + Math.sin(x * 20) * 3; pts += `${380 + i * 2.6},${200 - v * 4} `; }
      el.querySelector('.pic').innerHTML = K.svg(720, 240, `<rect x="0" y="205" width="360" height="35" fill="#a3adb8"/><ellipse cx="200" cy="205" rx="60" ry="10" fill="#ffb347"/>
        <path d="M160 20 L240 20 L230 110 L170 110 Z" fill="#8a8f96"/><rect x="195" y="20" width="10" height="${wireEnd - 20}" fill="#b87333"/>
        ${arc ? `<path d="M200 ${wireEnd} L170 200 L230 200 Z" fill="#fff6a0" opacity=".55"/>` : '<text x="240" y="170" font-size="11" fill="#c92a2a">ngắn mạch – hồ quang tắt</text>'}${drops}
        <text x="380" y="40" font-size="12">${k === 'short' || k === 'pulse' ? 'Dòng điện theo thời gian (minh hoạ)' : 'Dòng điện gần như ổn định'}</text><polyline points="${pts}" fill="none" stroke="#1c5d99" stroke-width="2"/><line x1="380" y1="200" x2="700" y2="200" stroke="#888"/>`);
      el.querySelector('.d').innerHTML = M[k][1];
    };
    const loop = () => { if (!run || !document.body.contains(el)) return; t++; draw(); requestAnimationFrame(loop); };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = b.dataset.k; el.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); });
    loop(); window.addEventListener('hashchange', () => run = false, { once: true });
  });

  /* ---------- Giải mã ISO 2560-A ---------- */
  K.widget('iso2560', (el) => {
    const ys = { 35: 355, 38: 380, 42: 420, 46: 460, 50: 500 }, imp = { Z: 'không yêu cầu', A: '+20', 0: '0', 2: '−20', 3: '−30', 4: '−40', 5: '−50', 6: '−60' };
    const cov = { A: 'axit', C: 'cellulose', R: 'rutile', RR: 'rutile dày', RC: 'rutile – cellulose', RA: 'rutile – axit', RB: 'rutile – bazơ', B: 'bazơ (ít hydro)' };
    const rec = { 1: '≤ 105 %, AC và DC', 2: '≤ 105 %, DC', 3: '> 105–125 %, AC và DC', 4: '> 105–125 %, DC', 5: '> 125–160 %, AC và DC', 6: '> 125–160 %, DC', 7: '> 160 %, AC và DC', 8: '> 160 %, DC' };
    const pos = { 1: 'mọi tư thế', 2: 'mọi tư thế trừ đứng hướng xuống', 3: 'giáp mối sấp, góc sấp, góc ngang', 4: 'giáp mối sấp, góc sấp', 5: 'đứng hướng xuống và như số 3' };
    const dec = s => {
      const m = s.toUpperCase().replace(/^ISO\s*2560-A\s*[-:]?\s*/, '').trim().match(/^E\s*(\d{2})\s*([ZA0-6])\s*([A-Z0-9]*?)\s*(RR|RC|RA|RB|A|C|R|B)\s*(\d)?\s*(\d)?\s*(H\d+)?$/);
      if (!m) return ['Chưa nhận dạng được. Ví dụ: E 46 3 1Ni B 3 2 H5; E 42 0 RR 1 2; E 38 2 B 4 2 H10'];
      return [`<b>ISO 2560-A</b> (que hàn tay thép không hợp kim/hạt mịn, phân loại theo giới hạn chảy và năng lượng va đập 47 J)`, `E = que hàn tay`, `${m[1]} = giới hạn chảy tối thiểu ${ys[m[1]] || '?'} MPa`, `${m[2]} = nhiệt độ đạt 47 J trung bình: ${imp[m[2]]}${m[2] === 'Z' ? '' : ' °C'}`, m[3] ? `${m[3]} = ký hiệu thành phần hoá kim loại hàn (vd. 1Ni ≈ 1% Ni, Mo, MnMo…)` : 'không có ký hiệu thành phần = thép C-Mn', `${m[4]} = loại thuốc bọc: ${cov[m[4]]}`, m[5] ? `${m[5]} = hiệu suất đắp và loại dòng: ${rec[m[5]]}` : '', m[6] ? `${m[6]} = tư thế: ${pos[m[6]] || '?'}` : '', m[7] ? `${m[7]} = hydro khuếch tán ≤ ${m[7].slice(1)} ml/100 g kim loại hàn` : ''].filter(Boolean);
    };
    el.innerHTML = `<div class="bar">${['E 46 3 1Ni B 3 2 H5', 'E 42 0 RR 1 2', 'E 38 2 B 4 2 H10', 'E 50 6 Mn1Ni B 4 2 H5'].map(x => `<button class="btn sm" data-x="${x}">${x}</button>`).join('')}</div><label class="wgs"><span>Ký hiệu</span><input class="inp" value="E 46 3 1Ni B 3 2 H5"></label><ul class="out"></ul><p class="mu">So với AWS A5.1 (bài 1.5): ISO 2560-A phân loại theo <b>giới hạn chảy</b> và nhiệt độ đạt 47 J; AWS theo <b>độ bền kéo</b>. ISO 2560-B là hệ theo độ bền kéo gần với AWS. Bảng giá trị tóm tắt – đối chiếu ISO 2560 bản hiện hành.</p>`;
    const inp = el.querySelector('.inp'), go = () => el.querySelector('.out').innerHTML = dec(inp.value).map(x => `<li>${x}</li>`).join('');
    inp.oninput = go; el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { inp.value = b.dataset.x; go(); }); go();
  });

  /* ---------- Phiếu tính nhiệt đầu vào từ số đo ---------- */
  K.widget('hi_calc', (el) => {
    const kf = { SMAW: 0.8, MAG: 0.8, FCAW: 0.8, TIG: 0.6, SAW: 1.0 }; let c;
    el.innerHTML = `<div class="box q"></div><div class="bar"><label>v (mm/ph) <input class="inp v" style="width:80px"></label><label>Q (kJ/mm) <input class="inp qq" style="width:80px"></label><label>HI (kJ/mm) <input class="inp hi" style="width:80px"></label><select class="vd"><option value="">Kết luận…</option><option value="1">Trong giới hạn WPS</option><option value="0">Vượt giới hạn</option></select></div><div class="bar"><button class="btn pri ck">Kiểm</button><button class="btn nx">Số đo khác</button></div><p class="r"></p>`;
    const newC = () => { const p = Object.keys(kf)[Math.floor(Math.random() * 5)], I = Math.round(rnd(p === 'SAW' ? 450 : p === 'TIG' ? 100 : 140, p === 'SAW' ? 700 : p === 'TIG' ? 180 : 280)), U = +rnd(p === 'TIG' ? 11 : p === 'SAW' ? 28 : 22, p === 'TIG' ? 14 : p === 'SAW' ? 34 : 30).toFixed(1), L = Math.round(rnd(150, 400) / 10) * 10, t = Math.round(rnd(40, 120)); const v = L / t * 60, Q = U * I * 60 / (1000 * v), H = kf[p] * Q, lim = +(H * (Math.random() < .5 ? rnd(0.8, 0.98) : rnd(1.02, 1.3))).toFixed(1); c = { p, I, U, L, t, v, Q, H, lim };
      el.querySelector('.q').innerHTML = `<b>Số đo tại hiện trường:</b> quá trình <b>${p}</b>, I = <b>${I} A</b>, U = <b>${U} V</b>, đường hàn dài <b>${L} mm</b> hàn trong <b>${t} s</b>. WPS giới hạn nhiệt đầu vào tối đa <b>${String(lim).replace('.', ',')} kJ/mm</b> (theo ISO/TR 17671-1, k = ${kf[p]}).`;
      el.querySelectorAll('.v,.qq,.hi').forEach(x => x.value = ''); el.querySelector('.r').textContent = ''; };
    const num = s => parseFloat(String(s).replace(',', '.'));
    el.querySelector('.ck').onclick = () => {
      const near = (a, b, tol) => !isNaN(a) && Math.abs(a - b) <= tol * b, ok = c.H <= c.lim, vd = el.querySelector('.vd').value;
      el.querySelector('.r').innerHTML = `v = ${c.L} / ${c.t} × 60 = <b>${c.v.toFixed(0)} mm/ph</b> ${near(num(el.querySelector('.v').value), c.v, .03) ? '✓' : '✗'}; Q = ${c.U} × ${c.I} × 60 / (1000 × ${c.v.toFixed(0)}) = <b>${c.Q.toFixed(2)} kJ/mm</b> ${near(num(el.querySelector('.qq').value), c.Q, .04) ? '✓' : '✗'}; HI = ${kf[c.p]} × Q = <b>${c.H.toFixed(2)} kJ/mm</b> ${near(num(el.querySelector('.hi').value), c.H, .04) ? '✓' : '✗'} → <b>${ok ? 'trong giới hạn' : 'vượt giới hạn WPS'}</b> ${vd === '' ? '' : (vd === '1') === ok ? '<span class="ok">(bạn đúng)</span>' : '(bạn chưa đúng)'}.${ok ? '' : ' Xử lý: dừng, yêu cầu tăng tốc độ/giảm dòng, đánh giá các đường đã hàn (nếu có yêu cầu va đập có thể cần thử bổ sung), lập NCR.'}`;
    };
    el.querySelector('.nx').onclick = newC; newC();
  });

  /* ---------- Đương lượng cacbon ---------- */
  K.widget('ce_calc', (el) => {
    const f = { C: 0.16, Mn: 1.40, Cr: 0.05, Mo: 0.02, V: 0.01, Ni: 0.10, Cu: 0.10 };
    el.innerHTML = `<div class="wgrow"><div class="ctl"></div><div class="out box"></div></div>`;
    const ctl = el.querySelector('.ctl');
    const go = () => {
      const ce = f.C + f.Mn / 6 + (f.Cr + f.Mo + f.V) / 5 + (f.Ni + f.Cu) / 15;
      const lvl = ce < 0.35 ? ['thấp', 'Thường hàn dễ; gia nhiệt chủ yếu khi tấm rất dày, kìm giữ mạnh hoặc trời lạnh.', '#2b8a3e'] : ce < 0.45 ? ['trung bình', 'Cần xét chiều dày tổng, hydro, nhiệt đầu vào để chọn gia nhiệt (vd. theo EN 1011-2 phương pháp A).', '#e67700'] : ['cao', 'Nguy cơ HAZ cứng và nứt nguội cao: thường cần gia nhiệt, vật liệu hàn ít hydro, kiểm soát nhiệt đầu vào, có thể giữ nhiệt sau hàn.', '#c92a2a'];
      el.querySelector('.out').innerHTML = `CE(IIW) = C + Mn/6 + (Cr + Mo + V)/5 + (Ni + Cu)/15<br>= ${f.C} + ${f.Mn}/6 + (${f.Cr} + ${f.Mo} + ${f.V})/5 + (${f.Ni} + ${f.Cu})/15 = <b style="font-size:20px;color:${lvl[2]}">${ce.toFixed(3)}</b><br>Mức: <b>${lvl[0]}</b>. ${lvl[1]}<br><span class="mu">Các ngưỡng 0,35 / 0,45 chỉ để định hướng khi học. Gia nhiệt thật lấy theo WPS (đã chứng nhận) hoặc phương pháp của tiêu chuẩn (EN 1011-2, AWS D1.1 phụ lục). Lấy thành phần từ chứng chỉ vật liệu (phân tích mẻ).</span>`;
    };
    Object.keys(f).forEach(k => ctl.append(K.slider(k + ' (%)', 0, k === 'Mn' ? 2 : k === 'C' ? 0.3 : 1, 0.01, f[k], '', x => { f[k] = x; go(); })));
    go();
  });

  /* ---------- Các dạng nứt ---------- */
  K.widget('crack_types', (el) => {
    const C = {
      h: ['Nứt nguội / nứt hydro', 'HAZ (dưới mối hàn, chân mối hàn, gốc), đôi khi kim loại hàn', 'Xuất hiện sau khi nguội, có thể sau nhiều giờ (chờ 24–48 h trước NDT).', 'Đủ 4 yếu tố: hydro + tổ chức nhạy (cứng, martensit) + ứng suất kéo + nhiệt độ thấp (< khoảng 200–300 °C).', 'Vật liệu hàn ít hydro, sấy đúng; gia nhiệt sơ bộ và giữ nhiệt; nhiệt đầu vào đủ; giảm kìm giữ; khử hydro sau hàn.'],
      s: ['Nứt đông đặc (nứt nóng)', 'Tâm mối hàn, dọc trục', 'Khi kim loại hàn đang đông đặc.', 'Vũng hàn sâu và hẹp (tỷ lệ sâu/rộng > khoảng 2), tạp chất S, P, C cao, ứng suất co ngót.', 'Giảm dòng/tăng áp để mối hàn rộng hơn, giảm tốc độ, chọn vật liệu hàn Mn cao, kiểm soát pha loãng.'],
      l: ['Rách tầng (lamellar tearing)', 'Kim loại cơ bản dưới mối hàn chữ T/góc, dạng bậc thang song song bề mặt tấm', 'Trong hoặc ngay sau khi hàn.', 'Ứng suất theo chiều dày tấm + tạp chất phi kim dạng dải (MnS) + độ dẻo theo chiều dày thấp.', 'Dùng thép có chỉ định chiều dày (Z15/Z25/Z35, EN 10164), đổi thiết kế liên kết, đắp lớp đệm (buttering).'],
      r: ['Nứt tái nhiệt (reheat)', 'HAZ hạt thô của thép hợp kim (Cr-Mo-V)', 'Khi PWHT hoặc làm việc ở nhiệt độ cao.', 'Hoá bền do tiết pha khi nung lại, ứng suất dư giải phóng qua biên hạt.', 'Chọn vật liệu, mài chân mối hàn, kiểm soát chu trình PWHT.'],
    };
    const draw = k => {
      const base = `<rect x="20" y="130" width="360" height="40" fill="#a3adb8"/><rect x="180" y="20" width="40" height="110" fill="#95a0ab"/><path d="M180 130 L140 130 L180 90 Z M220 130 L260 130 L220 90 Z" fill="#e8a06a"/>`;
      const mark = { h: '<path d="M144 132 l6 10 l-4 8 l6 10" stroke="#111" stroke-width="2.5" fill="none"/><path d="M181 92 l-8 -10 l4 -8" stroke="#111" stroke-width="2.5" fill="none"/>', s: '<path d="M240 112 l-4 4 l3 4 l-3 4" stroke="#111" stroke-width="2.5" fill="none"/><text x="250" y="80" font-size="11">tâm mối hàn</text>', l: '<path d="M200 132 l0 6 l20 0 l0 6 l20 0 l0 6 l15 0" stroke="#111" stroke-width="2.5" fill="none"/><text x="270" y="160" font-size="11">tấm đáy chịu kéo theo chiều dày</text>', r: '<path d="M262 132 l4 6 l-3 6 l4 6" stroke="#111" stroke-width="2.5" fill="none"/>' }[k];
      return K.svg(400, 180, base + mark);
    };
    el.innerHTML = `<div class="bar">${Object.keys(C).map((k, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-k="${k}">${C[k][0]}</button>`).join('')}</div><div class="wgrow"><div class="pic"></div><div class="info"></div></div>`;
    const set = k => { el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('pri', b.dataset.k === k)); el.querySelector('.pic').innerHTML = draw(k); const c = C[k]; el.querySelector('.info').innerHTML = `<h3 style="margin-top:0">${c[0]}</h3><p><b>Vị trí:</b> ${c[1]}</p><p><b>Thời điểm:</b> ${c[2]}</p><p><b>Nguyên nhân:</b> ${c[3]}</p><p><b>Phòng ngừa:</b> ${c[4]}</p>`; };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => set(b.dataset.k)); set('h');
  });

  /* ---------- Đọc biểu đồ PWHT ---------- */
  K.widget('pwht_chart', (el) => {
    const SPEC = { load: 300, rate: 150, hold: [580, 620], time: 60, cool: 150, unload: 300 };
    let c, sc = 0, n = 0;
    const opts = ['Đạt', 'Tốc độ nung quá nhanh', 'Nhiệt độ giữ ngoài dải', 'Thời gian giữ không đủ', 'Tốc độ nguội quá nhanh'];
    el.innerHTML = `<p class="mu">Spec bài tập (giả định, dạng thường gặp với thép C-Mn dày 25 mm): nạp lò/bắt đầu kiểm soát dưới ${SPEC.load} °C; tốc độ nung trên ${SPEC.load} °C ≤ ${SPEC.rate} °C/h; giữ ${SPEC.hold[0]}–${SPEC.hold[1]} °C ít nhất ${SPEC.time} phút; tốc độ nguội ≤ ${SPEC.cool} °C/h tới ${SPEC.unload} °C. Đọc biểu đồ của từng cặp nhiệt (TC), chọn kết luận.</p><div class="pic"></div><div class="bar">${opts.map((o, i) => `<button class="btn sm" data-a="${i}">${o}</button>`).join('')}</div><p class="r"></p><button class="btn nx">Biểu đồ khác</button>`;
    const newC = () => {
      const bad = Math.floor(Math.random() * 5); const r = bad === 1 ? 230 : 120, hold = bad === 2 ? 640 : 600, ht = bad === 3 ? 40 : 75, cr = bad === 4 ? 260 : 110;
      const pts = [[0, 30], [1.5, 300]]; let t = 1.5; t += (hold - 300) / r; pts.push([t, hold]); t += ht / 60; pts.push([t, hold]); const t2 = t + (hold - 300) / cr; pts.push([t2, 300]); pts.push([t2 + 2, 80]);
      c = { bad, pts, r, hold, ht, cr }; draw(); el.querySelector('.r').textContent = '';
    };
    const draw = () => {
      const X = h => 50 + h * 46, Y = T => 220 - T * 0.3; let g = '';
      for (let h = 0; h <= 12; h++) g += `<line x1="${X(h)}" y1="20" x2="${X(h)}" y2="220" stroke="#eee"/><text x="${X(h) - 3}" y="236" font-size="10">${h}</text>`;
      for (let T = 0; T <= 700; T += 100) g += `<line x1="50" y1="${Y(T)}" x2="610" y2="${Y(T)}" stroke="#eee"/><text x="14" y="${Y(T) + 4}" font-size="10">${T}</text>`;
      const tc2 = c.pts.map(p => [p[0] + 0.05, p[1] - (p[1] > 250 ? 6 : 0)]);
      el.querySelector('.pic').innerHTML = K.svg(640, 250, `${g}<rect x="50" y="${Y(620)}" width="560" height="${Y(580) - Y(620)}" fill="#d3f9d8" opacity=".6"/>
        <polyline points="${c.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" fill="none" stroke="#c92a2a" stroke-width="2"/><polyline points="${tc2.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" fill="none" stroke="#1c5d99" stroke-width="1.5"/>
        <text x="520" y="30" font-size="11" fill="#c92a2a">TC1</text><text x="560" y="30" font-size="11" fill="#1c5d99">TC2</text><text x="560" y="248" font-size="10">giờ</text><text x="40" y="12" font-size="10">°C</text><text x="${X(0.2)}" y="${Y(625)}" font-size="10" fill="#2b8a3e">dải giữ 580–620</text>`);
    };
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { n++; const ok = +b.dataset.a === c.bad; if (ok) sc++; el.querySelector('.r').innerHTML = `${ok ? '<span class="ok">Đúng.</span>' : `Chưa đúng – đáp án: <b>${opts[c.bad]}</b>.`} Số liệu: nung ${c.r} °C/h, giữ ${c.hold} °C trong ${c.ht} phút, nguội ${c.cr} °C/h. Điểm <b>${sc}/${n}</b>${c.bad ? '. Xử lý: lập NCR, kỹ sư đánh giá (có thể PWHT lại, thử độ cứng hoặc cơ tính).' : ''}`; });
    el.querySelector('.nx').onclick = newC; newC();
  });
})();
