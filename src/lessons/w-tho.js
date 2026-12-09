/* Widget đào tạo thợ hàn: luyện tay hàn ảo, góc que/mỏ 3D theo tư thế, điện cực TIG, hàn ống theo giờ, sổ theo dõi tay nghề */
(function () {
  const K = KSLesson, esc = K.esc;

  /* ---------- Luyện tay hàn ảo: kéo theo đường hàn với tốc độ đều ---------- */
  K.widget('weld_practice', (el) => {
    const PR = { SMAW: ['Hàn que SMAW', '#7a4a1f', 1.0], MAG: ['MIG/MAG', '#8a5a2b', 1.35], TIG: ['TIG', '#9aa0a6', 0.75] };
    let pr = 'SMAW', cur = 2, arc = 2, pts = [], drawing = false, lastT = 0, done = false;
    el.innerHTML = `<p class="mu">Giữ chuột (hoặc ngón tay) ở đầu trái đường hàn, kéo sang phải <b>đều tay</b>, bám sát đường giữa. Tốc độ phù hợp phụ thuộc quá trình và dòng điện. Bấm "Xem mẫu" để xem tốc độ đúng.</p>
      <div class="bar"><label class="wgs" style="width:auto"><span>Quá trình</span><select class="pr">${Object.keys(PR).map(k => `<option value="${k}">${PR[k][0]}</option>`).join('')}</select></label>
      <label class="wgs" style="width:auto"><span>Dòng điện</span><select class="cu"><option value="1">Thấp</option><option value="2" selected>Vừa (theo WPS)</option><option value="3">Cao</option></select></label>
      <label class="wgs" style="width:auto"><span>Hồ quang</span><select class="ar"><option value="1">Ngắn</option><option value="2" selected>Vừa</option><option value="3">Dài</option></select></label></div>
      <canvas class="wpc" style="width:100%;touch-action:none;border-radius:8px;cursor:crosshair"></canvas>
      <div class="bar"><button class="btn rs">Làm lại</button><button class="btn demo">Xem mẫu</button> <span class="spd mu"></span></div><div class="out"></div>`;
    const cv = el.querySelector('.wpc'), W = 700, H = 170, X0 = 40, X1 = 660, Y0 = 90;
    cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d'); g.scale(2, 2);
    const vt = () => 110 * PR[pr][2] * [0, 0.75, 1, 1.3][cur]; // tốc độ mục tiêu (px/s) theo quá trình và dòng
    const bg = () => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#b8c0c8'); gr.addColorStop(1, '#8d969f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#495057'; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1, Y0); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#2b8a3e'; g.fillRect(X0 - 6, Y0 - 16, 4, 32); g.fillStyle = '#e03131'; g.fillRect(X1 + 2, Y0 - 16, 4, 32);
      g.fillStyle = '#212529'; g.font = '12px sans-serif'; g.fillText('Bắt đầu', X0 - 20, Y0 - 22); g.fillText('Kết thúc', X1 - 22, Y0 - 22);
    };
    const bead = () => {
      bg(); if (pts.length < 2) return;
      const c = PR[pr][1];
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i], r = p.r;
        g.fillStyle = c; g.beginPath(); g.ellipse(p.x, p.y, Math.max(2, r * 0.55), r, 0, 0, Math.PI * 2); g.fill();
        if (i % 3 === 0) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(p.x - r * 0.6, p.y, r * 0.9, -0.9, 0.9); g.stroke(); }
        if (p.uc) { g.strokeStyle = '#1b1b1b'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p.x - 2, p.y - r - 1.5); g.lineTo(p.x + 2, p.y - r - 1.5); g.moveTo(p.x - 2, p.y + r + 1.5); g.lineTo(p.x + 2, p.y + r + 1.5); g.stroke(); }
        if (p.sp) { g.fillStyle = '#3b2a1a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(p.x + (Math.random() - .5) * 30, p.y + (Math.random() - .5) * 50, 1.3, 0, 7); g.fill(); } }
        if (p.po) { g.fillStyle = '#111'; g.beginPath(); g.arc(p.x, p.y + (Math.random() - .5) * r, 1.4, 0, 7); g.fill(); }
      }
    };
    const add = (x, y, t) => {
      const last = pts[pts.length - 1]; if (last && x <= last.x) return;
      const dt = last ? Math.max(1, t - last.t) / 1000 : 0.016, v = last ? (x - last.x) / dt : vt();
      const vs = last ? last.vs * 0.7 + v * 0.3 : v, ratio = vs / vt();
      const r = Math.max(2.5, Math.min(14, 7.5 / Math.sqrt(Math.max(0.2, ratio)) * (pr === 'TIG' ? 0.8 : 1)));
      pts.push({ x, y, t, v, vs, r, uc: ratio > 1.35 || arc === 3 && Math.random() < .25 || cur === 3 && Math.random() < .15, sp: arc === 3 && pr !== 'TIG' && Math.random() < .3 || cur === 3 && pr === 'MAG' && Math.random() < .15, po: arc === 3 && Math.random() < .08 });
      el.querySelector('.spd').textContent = `Tốc độ: ${Math.round(vs)} (mục tiêu ${Math.round(vt() * 0.8)}–${Math.round(vt() * 1.2)})`;
    };
    const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
    cv.addEventListener('pointerdown', e => { if (done) return; const [x, y] = pos(e); if (x > X0 + 40) { el.querySelector('.out').innerHTML = '<p class="bad">Bắt đầu từ vạch xanh ở đầu trái.</p>'; return; } drawing = true; pts = []; cv.setPointerCapture(e.pointerId); add(Math.max(X0, x), y, performance.now()); });
    cv.addEventListener('pointermove', e => { if (!drawing) return; const [x, y] = pos(e); add(Math.min(X1, x), y, performance.now()); bead(); if (x >= X1) finish(); });
    cv.addEventListener('pointerup', () => { if (drawing) finish(); });
    const finish = () => {
      drawing = false; done = true; bead(); if (pts.length < 5) { done = false; return; }
      const xs = pts.slice(2), cov = (pts[pts.length - 1].x - X0) / (X1 - X0), inW = xs.filter(p => p.vs > vt() * 0.8 && p.vs < vt() * 1.2).length / xs.length;
      const dev = xs.reduce((s, p) => s + Math.abs(p.y - Y0), 0) / xs.length, mv = xs.reduce((s, p) => s + p.vs, 0) / xs.length, sd = Math.sqrt(xs.reduce((s, p) => s + (p.vs - mv) ** 2, 0) / xs.length) / mv;
      const score = Math.round(Math.max(0, Math.min(100, cov * 30 + inW * 40 + Math.max(0, 20 - dev * 2) + Math.max(0, 10 - sd * 20) - (arc !== 2 ? 10 : 0) - (cur !== 2 ? 10 : 0))));
      const fb = [];
      if (cov < 0.95) fb.push('Chưa hàn hết chiều dài: dừng giữa chừng tạo điểm nối, cần xử lý miệng hàn (crater).');
      if (mv < vt() * 0.8) fb.push('Đi <b>chậm</b>: đường hàn to, dễ <b>chảy tràn</b>, lồi quá mức, tốn nhiệt (biến dạng).');
      if (mv > vt() * 1.2) fb.push('Đi <b>nhanh</b>: đường hàn nhỏ, dễ <b>cháy cạnh</b> (vạch đen ở mép), thiếu ngấu.');
      if (sd > 0.35) fb.push('Tốc độ <b>không đều</b>: đường hàn to nhỏ thất thường. Tập thở đều, tựa tay, di chuyển cả cánh tay.');
      if (dev > 6) fb.push('Lệch khỏi đường giữa: mép bên kia có thể <b>không ngấu</b>. Nhìn mép vũng hàn, không nhìn hồ quang.');
      if (arc === 3) fb.push('Hồ quang <b>dài</b>: bắn toé, rỗ khí, cháy cạnh (mất bảo vệ, áp tăng).');
      if (arc === 1 && pr === 'SMAW') fb.push('Hồ quang <b>ngắn quá</b> với que: dễ dính que, tắt hồ quang. Chiều dài hồ quang ≈ đường kính lõi que.');
      if (cur === 1) fb.push('Dòng <b>thấp</b>: ngấu kém, xỉ lẫn, chảy tràn. Dòng theo WPS và vị trí hàn.');
      if (cur === 3) fb.push('Dòng <b>cao</b>: cháy cạnh, bắn toé, có thể thủng (tấm mỏng/lớp lót).');
      if (!fb.length) fb.push('Rất tốt: tốc độ đều, bám đường giữa, thông số đúng.');
      el.querySelector('.out').innerHTML = `<h3>Điểm: ${score}/100</h3><table class="cc"><tr><td>Phủ chiều dài</td><td>${Math.round(cov * 100)}%</td></tr><tr><td>Thời gian trong vùng tốc độ đúng</td><td>${Math.round(inW * 100)}%</td></tr><tr><td>Lệch đường giữa trung bình</td><td>${dev.toFixed(1)} px</td></tr><tr><td>Độ đều tốc độ (hệ số biến thiên)</td><td>${Math.round(sd * 100)}%</td></tr></table><ul>${fb.map(x => `<li>${x}</li>`).join('')}</ul><p class="mu">Mô phỏng giúp làm quen nhịp tay, không thay thế luyện tập thật dưới hướng dẫn của giảng viên.</p>`;
    };
    const reset = () => { pts = []; done = false; drawing = false; bg(); el.querySelector('.out').innerHTML = ''; el.querySelector('.spd').textContent = `Tốc độ mục tiêu: ${Math.round(vt() * 0.8)}–${Math.round(vt() * 1.2)}`; };
    el.querySelector('.rs').onclick = reset;
    el.querySelector('.pr').onchange = e => { pr = e.target.value; reset(); };
    el.querySelector('.cu').onchange = e => { cur = +e.target.value; reset(); };
    el.querySelector('.ar').onchange = e => { arc = +e.target.value; reset(); };
    el.querySelector('.demo').onclick = () => {
      reset(); let x = X0, t = performance.now(); add(x, Y0, t);
      const step = () => { t += 16; x += vt() * 0.016; add(Math.min(X1, x), Y0 + Math.sin(x / 9) * 1.5, t); bead(); if (x < X1) requestAnimationFrame(step); else finish(); };
      requestAnimationFrame(step);
    };
    reset();
  });

  /* ---------- Góc que / mỏ hàn theo tư thế (3D) ---------- */
  K.widget('angle3d', async (el) => {
    // [mã, ISO, loại liên kết, góc nghiêng ngang (work), góc dọc (travel), ghi chú] – giá trị tham khảo thường dùng khi dạy SMAW, giảng viên/WPS quyết định
    const P = [
      ['1F', 'PA', 'tee', 45, 15, 'Chi tiết xoay để mối hàn nằm sấp. Que chia đều hai tấm (45°), nghiêng kéo 10–20°.'],
      ['2F', 'PB', 'tee', 45, 15, 'Hàn góc ngang: hướng que hơi nhiều vào tấm đáy (khoảng 40–45° so với tấm đứng) để tránh cháy cạnh tấm đứng, chảy tràn tấm đáy.'],
      ['3F', 'PF', 'tee', 45, -10, 'Hàn đứng từ dưới lên: que chúc lên khoảng 5–15° (đầu que hướng lên), dao động tam giác hoặc ngang, dừng ở hai mép.'],
      ['4F', 'PD', 'tee', 45, 10, 'Hàn góc trần: hồ quang ngắn, dòng thấp hơn hàn sấp, đường hàn nhỏ, tránh vũng hàn quá to rơi xuống.'],
      ['1G', 'PA', 'butt', 90, 15, 'Giáp mối sấp: que vuông góc mặt tấm theo phương ngang, nghiêng kéo 10–20°.'],
      ['2G', 'PC', 'butt', 80, 10, 'Giáp mối ngang: que hơi hất lên (khoảng 5–15°) để đỡ kim loại lỏng; đường hàn xếp từ dưới lên.'],
      ['3G', 'PF', 'butt', 90, -10, 'Giáp mối đứng lên: que chúc lên 5–15°, dao động ngang, dừng ở mép rãnh chống cháy cạnh.'],
      ['4G', 'PE', 'butt', 90, 10, 'Giáp mối trần: hồ quang ngắn, đường hàn mỏng, cẩn thận lõm chân phía gốc.'],
    ];
    let cur = 0, vw = 'cross';
    el.innerHTML = `<div class="bar">${P.map((p, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-i="${i}">${p[0]} / ${p[1]}</button>`).join('')}</div><div class="bar"><button class="btn sm pri" data-v="cross">Nhìn dọc đường hàn (góc ngang)</button><button class="btn sm" data-v="side">Nhìn từ bên (góc dọc)</button></div><div class="v"></div><div class="out"></div>
      <p class="mu">Góc là giá trị tham khảo thường dùng khi dạy hàn que; MIG/MAG thường đẩy hoặc kéo 10–15°, TIG mỏ nghiêng 10–20° và que bù 15–20° so với mặt tấm. Giảng viên và WPS quyết định cụ thể.</p>`;
    const S = await K.scene3d(el.querySelector('.v'), { r: 10, az: 0.3, el: 0.3, target: [0, 0, 0] }); const T = S.T;
    const pm = K.mat(T, 0xa3adb8), bm = K.mat(T, 0xd9480f, { m: .6, r: .35 }), em = K.mat(T, 0x495057), fm = K.mat(T, 0xb08968);
    const build = () => {
      S.root.clear(); const p = P[cur], g = new T.Group();
      if (p[2] === 'tee') { const a = new T.Mesh(new T.BoxGeometry(4, 0.3, 6), pm); a.position.set(0, -0.15, 0); const b = new T.Mesh(new T.BoxGeometry(0.3, 3, 6), pm); b.position.set(-1.2, 1.5, 0); g.add(a, b); const w = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 2.4, 14), bm); w.rotation.x = Math.PI / 2; w.position.set(-0.98, 0.07, 1.8); g.add(w); }
      else { [-1, 1].forEach(s => { const a = new T.Mesh(new T.BoxGeometry(2.6, 0.4, 6), pm); a.position.set(s * 1.4, -0.2, 0); g.add(a); }); const w = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 2.4, 16, 1, false, 0, Math.PI), bm); w.rotation.x = Math.PI / 2; w.rotation.y = Math.PI / 2; w.position.set(0, 0, 1.8); g.add(w); }
      // que hàn: vị trí đầu que tại giữa mối, nghiêng theo work (quanh trục z) và travel (quanh trục x)
      const rod = new T.Group(), core = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3.2, 12), fm), hold = new T.Mesh(new T.BoxGeometry(0.3, 0.8, 0.3), em);
      core.position.y = 1.7; hold.position.y = 3.5; rod.add(core, hold);
      const tip = p[2] === 'tee' ? new T.Vector3(-0.85, 0.25, 0.6) : new T.Vector3(0, 0.15, 0.6);
      rod.position.copy(tip);
      rod.rotation.z = p[2] === 'tee' ? -Math.PI / 4 : (90 - p[3]) * Math.PI / 180;
      rod.rotation.x = -p[4] * Math.PI / 180;
      g.add(rod);
      const arr = new T.ArrowHelper(new T.Vector3(0, 0, -1), new T.Vector3(1.8, 0.5, 2.6), 2.2, 0x1c5d99, 0.4, 0.25); g.add(arr);
      // đặt cả cụm theo tư thế
      const o = new T.Group(); o.add(g);
      const pos = p[0];
      if (pos === '1F') g.rotation.z = Math.PI / 4;
      if (pos === '3F' || pos === '3G') { g.rotation.x = Math.PI / 2; }
      if (pos === '4F' || pos === '4G') { g.rotation.z = Math.PI; }
      if (pos === '2G') { g.rotation.z = Math.PI / 2; }
      S.root.add(o);
      const vert = pos === '3F' || pos === '3G';
      if (vw === 'cross') S.setView(vert ? 0.3 : 0.25, vert ? 1.3 : 0.3, 10); else S.setView(Math.PI / 2, vert ? 0.05 : 0.2, 10);
      el.querySelector('.out').innerHTML = `<p><b>${p[0]} (${p[1]})</b>: ${p[5]}</p><p class="mu">Góc ngang ≈ ${p[3]}°; góc dọc ≈ ${Math.abs(p[4])}° ${p[4] < 0 ? '(que chúc lên, hàn đứng lên)' : '(kéo, ngược chiều hàn)'}. Mũi tên xanh: chiều hàn.</p>`;
    };
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { cur = +b.dataset.i; el.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('pri', x === b)); build(); });
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vw = b.dataset.v; el.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('pri', x === b)); build(); });
    build();
  });

  /* ---------- Điện cực vonfram TIG ---------- */
  K.widget('tungsten_prep', (el) => {
    const E = [['WP', 'Vonfram nguyên chất', '#2f9e44', 'Chủ yếu hàn AC nhôm (máy đời cũ).'], ['WCe20', 'Xeri 2%', '#868e96', 'Dòng DC nhỏ, gây hồ quang dễ.'], ['WLa15', 'Lantan 1,5%', '#f0b400', 'Dùng tốt cả DC và AC, không phóng xạ.'], ['WLa20', 'Lantan 2%', '#1c7ed6', 'Thông dụng cho DC thép và inox; cả AC trên máy inverter.'], ['WTh20', 'Thori 2%', '#e03131', 'Có tính phóng xạ: mài phải có hút bụi, đang được thay bằng loại lantan/xeri.'], ['WZr8', 'Ziricon 0,8%', '#f8f9fa', 'Hàn AC nhôm, đầu tròn ổn định.']];
    let ang = 30;
    el.innerHTML = `<table class="cc"><tr><th>Màu đầu</th><th>Ký hiệu (ISO 6848)</th><th>Loại</th><th>Dùng cho</th></tr>${E.map(e => `<tr><td><span style="display:inline-block;width:40px;height:12px;border:1px solid #888;background:${e[2]}"></span></td><td><b>${e[0]}</b></td><td>${e[1]}</td><td>${e[3]}</td></tr>`).join('')}</table>
      <div class="ctl"></div><div class="g"></div><div class="out"></div><p class="mu">Màu theo ISO 6848 – đối chiếu nhãn hộp điện cực. Mài dọc theo trục điện cực (vết mài song song trục), dùng đá riêng cho vonfram.</p>`;
    const draw = () => {
      const L = 10 / Math.tan(ang / 2 * Math.PI / 180), w = 18 + ang * 1.4, d = 20 + (90 - ang) * 0.9;
      let s = `<rect x="80" y="20" width="20" height="120" fill="#adb5bd"/><path d="M80 140 L90 ${140 + Math.min(80, L * 4)} L100 140 Z" fill="#868e96"/>`;
      for (let i = 0; i < 6; i++) s += `<line x1="${84 + i * 2.5}" y1="140" x2="90" y2="${140 + Math.min(80, L * 4) - 4}" stroke="#ced4da"/>`;
      const ty = 140 + Math.min(80, L * 4);
      s += `<path d="M90 ${ty} L${90 - w / 2} 255 L${90 + w / 2} 255 Z" fill="#ffe066" opacity=".8"/><rect x="20" y="255" width="140" height="20" fill="#a3adb8"/><path d="M${90 - w / 2 + 4} 255 Q90 ${255 + d * 0.6} ${90 + w / 2 - 4} 255 Z" fill="#d9480f"/>`;
      s += `<text x="200" y="60" font-size="13">Góc mài: ${ang}°</text><text x="200" y="85" font-size="12">Hồ quang: ${ang < 30 ? 'hẹp, tập trung' : ang < 60 ? 'trung bình' : 'rộng, toả'}</text><text x="200" y="110" font-size="12">Ngấu: ${ang < 30 ? 'sâu hơn, hẹp' : ang < 60 ? 'vừa' : 'nông, rộng'}</text><text x="200" y="135" font-size="12">Tuổi thọ đầu nhọn: ${ang < 25 ? 'ngắn (dễ chảy đầu)' : 'tốt hơn'}</text>`;
      el.querySelector('.g').innerHTML = K.svg(420, 290, s);
      el.querySelector('.out').innerHTML = `<p>Góc nhỏ (đầu nhọn dài) cho hồ quang hẹp, dễ hướng – hợp dòng nhỏ, tấm mỏng. Góc lớn cho hồ quang rộng, đầu bền hơn ở dòng lớn. Nhiều xưởng mài đầu nhọn rồi làm cùn nhẹ mũi để chống chảy đầu. Hình minh hoạ giản lược.</p>`;
    };
    el.querySelector('.ctl').append(K.slider('Góc mài đầu điện cực', 15, 90, 5, ang, '°', v => { ang = v; draw(); }));
  });

  /* ---------- Hàn ống cố định 5G theo vị trí giờ ---------- */
  K.widget('pipe_clock', (el) => {
    let pg = 0;
    el.innerHTML = `<p class="mu">Ống nằm ngang cố định (5G), hàn từ dưới lên theo hai nửa: nửa thứ nhất từ 6 giờ qua 3 giờ lên 12 giờ, nửa thứ hai từ 6 giờ qua 9 giờ lên 12 giờ, chồng lên điểm đầu và điểm cuối của nửa trước. Kéo thanh trượt để xem tư thế và góc que tại từng vị trí (nhìn theo một chiều quy ước).</p><div class="ctl"></div><div class="g"></div><div class="out"></div>`;
    const zone = x => { const a = ((x % 12) + 12) % 12; if (a >= 4.5 && a <= 7.5) return ['Hàn trần', 'Hồ quang ngắn, đẩy que vào chân để chống lõm chân; vũng hàn nhỏ.']; if (a >= 1.5 && a < 4.5 || a > 7.5 && a <= 10.5) return ['Hàn đứng', 'Dao động nhẹ, dừng ở mép rãnh, giữ que gần hướng kính, chúc lên một chút.']; return ['Hàn sấp', 'Tăng tốc độ một chút, tránh thủng và lồi chân quá mức ở đỉnh ống.']; };
    const XY = (c, r) => { const b = c / 12 * Math.PI * 2; return [200 + r * Math.sin(b), 150 - r * Math.cos(b)]; };
    const draw = () => {
      const right = pg <= 6, h = right ? 6 - pg : pg, R = 100;
      let s = `<circle cx="200" cy="150" r="${R}" fill="none" stroke="#868e96" stroke-width="18"/>`;
      const path = (from, to) => { let d = ''; const n = 40; for (let k = 0; k <= n; k++) { const c = from + (to - from) * k / n, [x, y] = XY(c, R); d += `${k ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; } return d; };
      if (right) s += `<path d="${path(6, h)}" fill="none" stroke="#d9480f" stroke-width="6"/>`;
      else s += `<path d="${path(6, 0)}" fill="none" stroke="#c0581f" stroke-width="6" opacity=".6"/><path d="${path(6, h)}" fill="none" stroke="#d9480f" stroke-width="6"/>`;
      for (let i = 1; i <= 12; i++) { const [x, y] = XY(i, R + 28); s += `<text x="${x}" y="${y + 4}" font-size="12" text-anchor="middle">${i}</text>`; }
      const [px, py] = XY(h, R), b = h / 12 * Math.PI * 2, nx = Math.sin(b), ny = -Math.cos(b), dir = right ? -1 : 1, tx = Math.cos(b) * dir, ty = Math.sin(b) * dir;
      const ex = px + (nx - tx * 0.2) * 110, ey = py + (ny - ty * 0.2) * 110;
      s += `<line x1="${px}" y1="${py}" x2="${ex}" y2="${ey}" stroke="#495057" stroke-width="5"/><circle cx="${px}" cy="${py}" r="7" fill="#ffd43b"/><text x="200" y="154" font-size="12" text-anchor="middle">Mặt cắt ống</text>`;
      el.querySelector('.g').innerHTML = K.svg(420, 310, s);
      const [zn, tip] = zone(h), hh = h === 0 ? 12 : h;
      el.querySelector('.out').innerHTML = `<p><b>${right ? 'Nửa thứ nhất' : 'Nửa thứ hai'}, vị trí ${String(+hh.toFixed(1)).replace('.', ',')} giờ – ${zn}.</b> ${tip}</p><p class="mu">Nối que: mài vát điểm dừng trước khi nối, gây hồ quang phía trước rồi lùi về điểm nối. Không để điểm dừng của lớp sau trùng lớp trước. 6G (ống nghiêng 45°) khó hơn vì mặt rãnh nghiêng – phải xoay cổ tay theo mặt vát.</p>`;
    };
    el.querySelector('.ctl').append(K.slider('Tiến trình hàn (0–6 nửa thứ nhất, 6–12 nửa thứ hai)', 0, 12, 0.5, 0, '', v => { pg = v; draw(); }));
  });

  /* ---------- Sổ theo dõi tay nghề theo bậc (lưu trên máy) ---------- */
  K.widget('welder_log', (el) => {
    const ST = [['0', 'Nền: gây hồ quang, đường hàn trên tấm'], ['1', 'Hàn góc 1F → 4F'], ['2', 'Giáp mối có đệm lót 1G → 4G'], ['3', 'Giáp mối không đệm, ngấu một phía 1G → 4G'], ['4', 'Ống 1G xoay → 2G → 5G → 6G']];
    const CR = ['Kích thước mối hàn đúng bản vẽ/WPS', 'Không cháy cạnh, chảy tràn, rỗ, nứt nhìn thấy', 'Đường hàn đều, nối que/điểm dừng tốt', 'Mẫu thử gãy/uốn/macro nội bộ đạt', 'Đạt 2 mẫu liên tiếp (điều kiện lên bậc [GĐ])'];
    const KEY = 'kshan-welder-log';
    let D = {}; try { D = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } };
    el.innerHTML = `<p class="mu">Học viên tự đánh dấu, giảng viên xác nhận. Dữ liệu chỉ lưu trên trình duyệt của máy này (không gửi đi đâu).</p>
      <div class="bar"><label class="wgs" style="width:auto"><span>Họ tên / mã học viên</span><input class="nm" value="${esc(D.nm || '')}" placeholder="VD: HV-01"></label><label class="wgs" style="width:auto"><span>Quá trình</span><select class="pr">${['SMAW', 'MIG/MAG', 'FCAW', 'TIG', 'SAW (vận hành)'].map(p => `<option ${D.pr === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label></div>
      <div class="o"></div><div class="bar"><button class="btn pr2">In / lưu PDF</button><button class="btn clr">Xoá dữ liệu</button></div>`;
    const draw = () => {
      el.querySelector('.o').innerHTML = `<table class="cc"><tr><th>Bậc</th>${CR.map(c => `<th style="font-weight:normal;font-size:12px">${c}</th>`).join('')}<th>GV xác nhận</th></tr>${ST.map(s => `<tr><td><b>${s[0]}</b> ${s[1]}</td>${CR.map((c, j) => `<td style="text-align:center"><input type="checkbox" data-k="${s[0]}-${j}" ${D[s[0] + '-' + j] ? 'checked' : ''}></td>`).join('')}<td><input data-gv="${s[0]}" value="${esc(D['gv' + s[0]] || '')}" placeholder="tên, ngày" style="width:8em"></td></tr>`).join('')}</table>`;
      el.querySelectorAll('[data-k]').forEach(c => c.onchange = () => { D[c.dataset.k] = c.checked; save(); });
      el.querySelectorAll('[data-gv]').forEach(i => i.oninput = () => { D['gv' + i.dataset.gv] = i.value; save(); });
    };
    el.querySelector('.nm').oninput = e => { D.nm = e.target.value; save(); };
    el.querySelector('.pr').onchange = e => { D.pr = e.target.value; save(); };
    el.querySelector('.pr2').onclick = () => window.print();
    el.querySelector('.clr').onclick = () => { if (confirm('Xoá sổ theo dõi trên máy này?')) { D = {}; save(); el.querySelector('.nm').value = ''; draw(); } };
    draw();
  });
})();
