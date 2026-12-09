/* Widget Cấp 3 (3.7, 3.9, 3.10): bề mặt gãy 3D, đường cong chuyển tiếp dẻo–giòn, đường cong mỏi S–N */
(function () {
  const K = KSLesson, esc = K.esc;

  /* ---- Bề mặt gãy 3D ---- */
  K.widget('fracture3d', async (el) => {
    const F = {
      duc: ['Gãy dẻo (cốc – nón)', 'Thanh bị thắt lại (co thắt) trước khi đứt. Vùng giữa xám xơ (lỗ rỗ tế vi – dimple), vành ngoài nhẵn nghiêng 45° (môi cắt). Năng lượng lớn, biến dạng rõ.', 'Quá tải ở nhiệt độ trên vùng chuyển tiếp; vật liệu đủ dai. Thường là kết quả mong muốn trong thử kéo.'],
      bri: ['Gãy giòn (tách)', 'Không co thắt, mặt gãy phẳng, sáng lấp lánh (mặt tách tinh thể), có vân hình chữ V (chevron) hoặc vân tia chỉ về điểm khởi đầu.', 'Nhiệt độ thấp dưới vùng chuyển tiếp, tốc độ tải cao, có rãnh khía/nứt, vật liệu hoặc HAZ dai kém (nhiệt đầu vào quá lớn, tổ chức thô).'],
      fat: ['Gãy mỏi', 'Vùng nhẵn có các vân sóng (beach marks) đồng tâm quanh điểm khởi đầu ở bề mặt (thường ở chân mối hàn), sau đó vùng gãy cuối thô ráp do quá tải.', 'Tải thay đổi theo chu kỳ, tập trung ứng suất ở chân mối hàn, cháy cạnh, lồi quá mức, khuyết tật chân. Vùng gãy cuối càng nhỏ thì ứng suất danh nghĩa càng thấp.'],
    };
    let mode = 'duc';
    el.innerHTML = `<div class="bar">${Object.keys(F).map((k, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-m="${k}">${F[k][0]}</button>`).join('')}</div><div class="v"></div><div class="out"></div>`;
    const S = await K.scene3d(el.querySelector('.v'), { r: 5.6, az: 0.15, el: 0.85, target: [0, -0.5, 0] }); const T = S.T;
    const g = new T.Group(); S.root.add(g);
    const tex = m => {
      const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), R = 256, rnd = (a, b) => a + Math.random() * (b - a);
      x.fillStyle = '#8a9099'; x.beginPath(); x.arc(R, R, R, 0, 7); x.fill();
      if (m === 'duc') {
        for (let i = 0; i < 4000; i++) { const a = rnd(0, 7), r = Math.sqrt(Math.random()) * R * 0.72; x.fillStyle = `rgba(${Math.random() < .5 ? '60,64,70' : '170,175,182'},.5)`; x.beginPath(); x.arc(R + r * Math.cos(a), R + r * Math.sin(a), rnd(1, 3.5), 0, 7); x.fill(); }
        const gr = x.createRadialGradient(R, R, R * 0.72, R, R, R); gr.addColorStop(0, '#9aa1a9'); gr.addColorStop(1, '#d3d7dc'); x.fillStyle = gr; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.moveTo(R + R * 0.72, R); x.arc(R, R, R * 0.72, 0, Math.PI * 2, true); x.fill();
      } else if (m === 'bri') {
        for (let i = 0; i < 1600; i++) { const a = rnd(0, 7), r = Math.sqrt(Math.random()) * R; const l = Math.random() < .35 ? 235 : rnd(120, 190); x.fillStyle = `rgb(${l},${l},${l + 6})`; x.beginPath(); const px = R + r * Math.cos(a), py = R + r * Math.sin(a), s = rnd(3, 9); x.moveTo(px, py); x.lineTo(px + s, py + rnd(-4, 4)); x.lineTo(px + rnd(-3, 3), py + s); x.fill(); }
        x.strokeStyle = 'rgba(40,40,50,.8)'; x.lineWidth = 3; const ox = R, oy = 40;
        for (let k = -6; k <= 6; k++) { x.beginPath(); x.moveTo(ox, oy); for (let s = 0; s <= 1; s += 0.1) { const yy = oy + s * 440, xx = ox + k * s * 38 + Math.sin(s * 9 + k) * 4; x.lineTo(xx, yy); } x.stroke(); }
        x.fillStyle = '#d9480f'; x.beginPath(); x.arc(ox, oy, 12, 0, 7); x.fill();
      } else {
        x.save(); x.beginPath(); x.arc(R, R, R, 0, 7); x.clip();
        x.fillStyle = '#5c636b'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#c9ced4'; x.beginPath(); x.arc(R, 512, 330, 0, 7); x.fill();
        for (let i = 0; i < 2500; i++) { const px = rnd(0, 512), py = rnd(0, 512); if (Math.hypot(px - R, py - 512) < 330) continue; x.fillStyle = `rgba(${Math.random() < .5 ? '30,32,36' : '150,155,160'},.7)`; x.fillRect(px, py, rnd(2, 6), rnd(2, 6)); }
        x.strokeStyle = 'rgba(40,44,50,.8)'; x.lineWidth = 3; for (let r = 40; r < 330; r += 26 + Math.random() * 10) { x.beginPath(); x.arc(R, 512, r, Math.PI, 2 * Math.PI); x.stroke(); }
        x.restore(); x.fillStyle = '#d9480f'; x.beginPath(); x.arc(R, 500, 12, 0, 7); x.fill();
      }
      return new T.CanvasTexture(c);
    };
    const build = () => {
      g.clear(); const R0 = 1, neck = mode === 'duc' ? 0.62 : 0.99, m = K.mat(T, 0x9aa4ad, { m: .5, r: .45 });
      const prof = []; for (let i = 0; i <= 20; i++) { const y = -2 + i * 0.1, s = Math.exp(-((y) ** 2) / 0.35); prof.push(new T.Vector2(R0 - (R0 - neck) * s, y)); }
      const tm = new T.MeshBasicMaterial({ map: tex(mode) });
      [0, 1].forEach(k => {
        const p = new T.Group(); const body = new T.Mesh(new T.LatheGeometry(prof, 48), m); p.add(body);
        const face = new T.Mesh(new T.CircleGeometry(neck, 48), tm); face.rotation.x = -Math.PI / 2; face.position.y = 0.001; p.add(face);
        p.position.set(k ? 1.4 : -1.4, 0, 0); if (k) p.rotation.y = Math.PI;
        g.add(p);
      });
      el.querySelector('.out').innerHTML = `<p><b>Dấu hiệu:</b> ${F[mode][1]}</p><p><b>Nguyên nhân thường gặp:</b> ${F[mode][2]}</p><p class="mu">Hai nửa mẫu đặt cạnh nhau, mặt gãy hướng lên. Chấm cam = điểm khởi đầu phá huỷ. Hình minh hoạ giản lược; đánh giá thật cần kính lúp/kính hiển vi điện tử (SEM) và phòng thử nghiệm.</p>`;
    };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); build(); });
    build();
  });

  /* ---- Đường cong chuyển tiếp dẻo – giòn (Charpy) ---- */
  K.widget('transition_curve', (el) => {
    const M = {
      bm: ['Kim loại cơ bản (ví dụ)', 15, 220, -35, 12, '#1c5d99'],
      wm: ['Kim loại mối hàn (ví dụ)', 12, 160, -45, 14, '#2b8a3e'],
      haz: ['HAZ nhiệt đầu vào cao (ví dụ)', 10, 180, 5, 12, '#d9480f'],
      aus: ['Thép không gỉ austenit (ví dụ)', 150, 160, -300, 50, '#7048e8'],
    };
    let tt = -20, req = 27, on = { bm: 1, wm: 1, haz: 1, aus: 0 };
    el.innerHTML = `<div class="bar">${Object.keys(M).map(k => `<label><input type="checkbox" data-k="${k}" ${on[k] ? 'checked' : ''}> <span style="color:${M[k][5]}">■</span> ${M[k][0]}</label>`).join(' ')}</div><div class="g"></div><div class="ctl"></div><div class="out"></div>
      <p class="mu">Đường cong minh hoạ dạng chữ S (số liệu giả định, không phải của vật liệu cụ thể). Năng lượng yêu cầu và nhiệt độ thử lấy theo specification/tiêu chuẩn dự án.</p>`;
    const E = (k, t) => { const [, lo, hi, t0, w] = M[k]; return lo + (hi - lo) / (1 + Math.exp(-(t - t0) / w)); };
    const X = t => 50 + (t + 100) / 160 * 520, Y = e => 250 - e / 240 * 220;
    const draw = () => {
      let s = `<line x1="50" y1="250" x2="570" y2="250" stroke="#888"/><line x1="50" y1="20" x2="50" y2="250" stroke="#888"/>`;
      for (let t = -100; t <= 60; t += 20) s += `<text x="${X(t)}" y="266" font-size="11" text-anchor="middle">${t}</text>`;
      for (let e = 0; e <= 240; e += 40) s += `<text x="44" y="${Y(e) + 4}" font-size="11" text-anchor="end">${e}</text>`;
      s += `<text x="310" y="284" font-size="12" text-anchor="middle">Nhiệt độ thử (°C)</text><text x="14" y="135" font-size="12" transform="rotate(-90 14 135)" text-anchor="middle">Năng lượng (J)</text>`;
      s += `<line x1="50" x2="570" y1="${Y(req)}" y2="${Y(req)}" stroke="#e03131" stroke-dasharray="5 4"/><text x="566" y="${Y(req) - 4}" font-size="11" fill="#e03131" text-anchor="end">yêu cầu ${req} J</text>`;
      s += `<line x1="${X(tt)}" x2="${X(tt)}" y1="20" y2="250" stroke="#555" stroke-dasharray="3 3"/>`;
      Object.keys(M).filter(k => on[k]).forEach(k => { let p = ''; for (let t = -100; t <= 60; t += 2) p += `${t === -100 ? 'M' : 'L'}${X(t).toFixed(1)},${Y(E(k, t)).toFixed(1)}`; s += `<path d="${p}" fill="none" stroke="${M[k][5]}" stroke-width="2.5"/><circle cx="${X(tt)}" cy="${Y(E(k, tt))}" r="4" fill="${M[k][5]}"/>`; });
      el.querySelector('.g').innerHTML = K.svg(600, 290, s);
      el.querySelector('.out').innerHTML = `<table class="cc"><tr><th>Vùng</th><th>Năng lượng tại ${tt} °C</th><th>So với ${req} J</th></tr>${Object.keys(M).filter(k => on[k]).map(k => { const v = E(k, tt); return `<tr class="${v >= req ? 'qzok' : 'qzbad'}"><td>${M[k][0]}</td><td>${v.toFixed(0)} J</td><td>${v >= req ? 'Đạt' : 'Không đạt'}</td></tr>`; }).join('')}</table>
        <p>HAZ với nhiệt đầu vào cao có hạt thô, vùng chuyển tiếp dịch sang phải (nhiệt độ cao hơn) → dễ không đạt khi thử ở nhiệt độ thấp. Biện pháp: giới hạn nhiệt đầu vào, hàn nhiều lớp mỏng, chọn vật liệu hàn phù hợp. Thép austenit không có chuyển tiếp dẻo–giòn rõ rệt.</p>`;
    };
    const ctl = el.querySelector('.ctl');
    ctl.append(K.slider('Nhiệt độ thử', -100, 60, 5, tt, ' °C', v => { tt = v; draw(); }), K.slider('Năng lượng yêu cầu (trung bình)', 20, 60, 1, req, ' J', v => { req = v; draw(); }));
    el.querySelectorAll('[data-k]').forEach(c => c.onchange = () => { on[c.dataset.k] = c.checked ? 1 : 0; draw(); });
    draw();
  });

  /* ---- Đường cong mỏi S–N (dạng IIW, m = 3) ---- */
  K.widget('sn_curve', (el) => {
    const D = [
      [160, 'Kim loại cơ bản cán, mép gia công'],
      [112, 'Giáp mối ngang, mài phẳng, đã NDT'],
      [80, 'Giáp mối ngang hàn hai phía, nguyên trạng'],
      [71, 'Hàn góc chịu tải, phá huỷ từ chân mối (toe)'],
      [56, 'Gân dọc hàn góc (đầu gân)'],
      [36, 'Hàn góc chịu tải, phá huỷ từ gốc (root)'],
    ];
    let ds = 80, sel = 2, imp = false;
    el.innerHTML = `<label class="wgs"><span>Chi tiết hàn</span><select class="d">${D.map((d, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>FAT ${d[0]} – ${d[1]}</option>`).join('')}</select></label>
      <label><input type="checkbox" class="im"> Cải thiện chân mối bằng mài (ước lượng tăng ×1,3)</label><div class="g"></div><div class="ctl"></div><div class="out"></div>
      <p class="mu">Dạng đường cong theo khuyến nghị IIW: N = 2·10⁶·(FAT/Δσ)³, giới hạn mỏi biên độ không đổi tại 10⁷ chu kỳ. Lớp FAT ở đây là ví dụ để học; khi tính thật phải tra bảng chi tiết, hệ số chiều dày, hệ số an toàn trong IIW/DNV-RP-C203/Eurocode 3-1-9 bản gốc.</p>`;
    const lx = n => 50 + (Math.log10(n) - 4) / 4 * 520, ly = s => 250 - (Math.log10(s) - 1) / (Math.log10(400) - 1) * 230;
    const draw = () => {
      let s = `<line x1="50" y1="250" x2="570" y2="250" stroke="#888"/><line x1="50" y1="20" x2="50" y2="250" stroke="#888"/>`;
      [1e4, 1e5, 1e6, 1e7, 1e8].forEach(n => s += `<line x1="${lx(n)}" x2="${lx(n)}" y1="20" y2="250" stroke="#ddd"/><text x="${lx(n)}" y="266" font-size="11" text-anchor="middle">10^${Math.log10(n)}</text>`);
      [10, 20, 50, 100, 200, 400].forEach(v => s += `<line x1="50" x2="570" y1="${ly(v)}" y2="${ly(v)}" stroke="#eee"/><text x="44" y="${ly(v) + 4}" font-size="11" text-anchor="end">${v}</text>`);
      s += `<text x="310" y="284" font-size="12" text-anchor="middle">Số chu kỳ N</text><text x="14" y="135" font-size="12" transform="rotate(-90 14 135)" text-anchor="middle">Δσ (MPa)</text>`;
      D.forEach((d, i) => {
        const fat = d[0] * (i === sel && imp ? 1.3 : 1), sMax = Math.min(400, fat * Math.cbrt(2e6 / 1e4)), nA = 2e6 * (fat / sMax) ** 3, sK = fat * Math.cbrt(2e6 / 1e7);
        s += `<path d="M${lx(nA)},${ly(sMax)} L${lx(1e7)},${ly(sK)} L${lx(1e8)},${ly(sK)}" fill="none" stroke="${i === sel ? '#d9480f' : '#adb5bd'}" stroke-width="${i === sel ? 3 : 1.5}"/>`;
        s += `<text x="572" y="${ly(sK) + 4}" font-size="10" fill="${i === sel ? '#d9480f' : '#868e96'}" text-anchor="end">${Math.round(fat)}</text>`;
      });
      const fat = D[sel][0] * (imp ? 1.3 : 1), sK = fat * Math.cbrt(2e6 / 1e7), N = ds <= sK ? Infinity : 2e6 * (fat / ds) ** 3;
      const nx = Math.min(1e8, Math.max(1e4, N === Infinity ? 1e8 : N));
      s += `<line x1="50" x2="570" y1="${ly(ds)}" y2="${ly(ds)}" stroke="#1c5d99" stroke-dasharray="5 4"/><circle cx="${lx(nx)}" cy="${ly(ds)}" r="5" fill="#1c5d99"/>`;
      el.querySelector('.g').innerHTML = K.svg(600, 290, s);
      el.querySelector('.out').innerHTML = `<p>Với Δσ = <b>${ds} MPa</b> và chi tiết FAT ${Math.round(fat)}: tuổi thọ ước lượng <b>${N === Infinity ? 'trên giới hạn mỏi (biên độ không đổi)' : N.toExponential(2).replace('e+', '·10^') + ' chu kỳ'}</b>.</p>
        <p>Nhận xét: cùng một ứng suất, chi tiết hàn kém (FAT thấp) có tuổi thọ ngắn hơn nhiều lần, vì N tỷ lệ với FAT³. Giảm ứng suất 20% làm tuổi thọ tăng khoảng ${(1 / 0.8 ** 3).toFixed(1)} lần. Vì vậy giám sát viên cấp cao phải chú ý biên dạng chân mối, cháy cạnh, lệch mép ở kết cấu chịu tải lặp.</p>`;
    };
    el.querySelector('.ctl').append(K.slider('Phạm vi ứng suất Δσ', 20, 250, 5, ds, ' MPa', v => { ds = v; draw(); }));
    el.querySelector('.d').onchange = e => { sel = +e.target.value; draw(); };
    el.querySelector('.im').onchange = e => { imp = e.target.checked; draw(); };
    draw();
  });
})();
