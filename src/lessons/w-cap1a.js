/* Widget cho mô-đun 1.1–1.3: phân loại việc theo giai đoạn, cảnh mối nguy, liên kết 3D, tư thế hàn 3D, mối hàn góc 2D, rãnh hàn 2D */
(function () {
  const K = KSLesson, esc = K.esc;

  /* 1.1 – Xếp việc vào giai đoạn trước / trong / sau hàn */
  K.widget('phase_sort', (el) => {
    const tasks = [
      ['Kiểm tra WPS đã duyệt, còn hiệu lực', 0], ['Kiểm tra chứng chỉ thợ hàn đúng phạm vi', 0], ['Đo góc vát, mặt cùn, khe hở, lệch mép', 0],
      ['Kiểm tra vật liệu, số mẻ, chứng chỉ vật liệu', 0], ['Kiểm tra que đã sấy, lò giữ nhiệt', 0], ['Đo nhiệt độ gia nhiệt trước khi gây hồ quang', 0],
      ['Đo dòng, áp, tốc độ hàn so với WPS', 1], ['Kiểm tra làm sạch xỉ giữa các lớp', 1], ['Đo nhiệt độ giữa các lớp', 1], ['Kiểm tra khí bảo vệ, lưu lượng khí', 1],
      ['Kiểm tra bằng mắt mối hàn hoàn thiện', 2], ['Đo kích thước mối hàn (cạnh, phần nhô)', 2], ['Lập báo cáo VT, ghi khuyết tật', 2], ['Yêu cầu NDT theo kế hoạch kiểm tra', 2],
    ];
    const order = tasks.map((t, i) => i).sort(() => Math.random() - .5);
    el.innerHTML = `<p class="mu">Chọn giai đoạn cho từng việc, rồi bấm Kiểm tra.</p><table class="psort">${order.map(i => `<tr><td>${esc(tasks[i][0])}</td><td><select data-i="${i}"><option value="">–</option><option value="0">Trước hàn</option><option value="1">Trong hàn</option><option value="2">Sau hàn</option></select></td></tr>`).join('')}</table><button class="btn pri">Kiểm tra</button> <span class="r"></span>`;
    el.querySelector('button').onclick = () => {
      let ok = 0; el.querySelectorAll('select').forEach(s => { const good = +s.value === tasks[s.dataset.i][1] && s.value !== ''; s.parentNode.parentNode.className = good ? 'qzok' : 'qzbad'; if (good) ok++; });
      el.querySelector('.r').innerHTML = `<b>${ok}/${tasks.length}</b> đúng`;
    };
  });

  /* 1.2 – Tìm mối nguy trong xưởng hàn */
  K.widget('hazard_scene', (el) => {
    const hz = [
      [95, 215, 'Cáp hàn bị tróc vỏ nằm trên sàn ướt', 'Nguy cơ điện giật. Thay/bọc cáp đạt yêu cầu, giữ sàn khô, đi cáp gọn.'],
      [250, 120, 'Chai khí đứng tự do, không xích', 'Chai đổ có thể gãy van và văng như tên lửa. Chai phải đứng thẳng, cố định chắc, đóng van khi không dùng.'],
      [400, 150, 'Không có màn che hồ quang', 'Người xung quanh bị tia cực tím làm viêm mắt. Đặt màn hàn quanh vị trí hàn.'],
      [520, 205, 'Thùng sơn/giẻ dầu sát chỗ hàn', 'Tia lửa, xỉ nóng có thể gây cháy. Dọn vật dễ cháy hoặc che chắn, có bình chữa cháy, người canh lửa khi quy định.'],
      [640, 100, 'Thợ hàn trong két kín không quạt hút', 'Thiếu oxy, khí độc, khói hàn tích tụ. Cần giấy phép làm việc, đo khí, thông gió, người giám sát bên ngoài.'],
      [330, 60, 'Người đứng xem không đeo kính', 'Không nhìn trực tiếp hồ quang; dùng kính/mặt nạ đúng cấp lọc.'],
    ];
    const s = K.svg(760, 260, `
      <rect x="0" y="0" width="760" height="260" fill="#e9e6df"/><rect x="0" y="200" width="760" height="60" fill="#c9c4b8"/>
      <ellipse cx="110" cy="228" rx="70" ry="12" fill="#8fb3d9" opacity=".6"/>
      <path d="M20 225 C70 205, 120 245, 170 222 S260 230, 300 215" stroke="#222" stroke-width="5" fill="none"/>
      <rect x="88" y="208" width="18" height="10" fill="#d9480f"/>
      <rect x="235" y="70" width="30" height="130" rx="12" fill="#2f6f4e"/><rect x="243" y="58" width="14" height="14" fill="#555"/>
      <rect x="360" y="150" width="90" height="50" fill="#777"/><circle cx="405" cy="140" r="9" fill="#fff6a0"/><circle cx="405" cy="140" r="20" fill="#fff6a0" opacity=".35"/>
      <rect x="380" y="95" width="30" height="45" rx="6" fill="#3b4a5a"/><circle cx="395" cy="85" r="12" fill="#3b4a5a"/>
      <rect x="500" y="170" width="40" height="32" fill="#c92a2a"/><text x="503" y="190" font-size="10" fill="#fff">SƠN</text>
      <rect x="590" y="40" width="150" height="160" fill="#9aa3ad" stroke="#555"/><text x="600" y="58" font-size="11">KÉT KÍN</text><circle cx="650" cy="120" r="10" fill="#3b4a5a"/><rect x="642" y="130" width="16" height="35" fill="#3b4a5a"/>
      <circle cx="330" cy="70" r="11" fill="#e0b48a"/><rect x="320" y="82" width="20" height="45" fill="#1c5d99"/>
      ${hz.map((h, i) => `<circle class="hz" data-i="${i}" cx="${h[0]}" cy="${h[1]}" r="26" fill="transparent" stroke="transparent" stroke-width="3"/>`).join('')}`);
    el.innerHTML = `<p class="mu">Bấm vào chỗ bạn thấy nguy hiểm trong hình (có ${hz.length} mối nguy).</p>${s}<p class="r"><b>Đã tìm: 0/${hz.length}</b></p><ul class="hzl"></ul><button class="btn sm">Hiện tất cả</button>`;
    const found = new Set();
    const show = i => { if (found.has(i)) return; found.add(i); const c = el.querySelector(`.hz[data-i="${i}"]`); c.setAttribute('stroke', '#c92a2a'); el.querySelector('.hzl').insertAdjacentHTML('beforeend', `<li><b>${esc(hz[i][2])}</b> – ${esc(hz[i][3])}</li>`); el.querySelector('.r').innerHTML = `<b>Đã tìm: ${found.size}/${hz.length}</b>`; };
    el.querySelectorAll('.hz').forEach(c => { c.style.cursor = 'pointer'; c.onclick = () => show(+c.dataset.i); });
    el.querySelector('button').onclick = () => hz.forEach((h, i) => show(i));
  });

  /* Hình dựng 3D các liên kết */
  function joint(T, kind, M) {
    const g = new T.Group(), L = 6;
    const plate = (x0, x1, y0, y1, c) => { const m = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, L), K.mat(T, c || 0xa3adb8)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); g.add(m); return m; };
    const bead = (pts) => { const s = new T.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach(p => s.lineTo(...p)); const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }), K.mat(T, 0xd9480f, { m: .6, r: .35 })); m.position.z = -L / 2; g.add(m); return m; };
    if (kind === 'butt') { plate(-3.05, -0.06, 0, 0.5); plate(0.06, 3.05, 0, 0.5); bead([[-0.08, -0.06], [0.08, -0.06], [0.38, 0.5], [0.3, 0.62], [0, 0.67], [-0.3, 0.62], [-0.38, 0.5]]); }
    if (kind === 'tee') { plate(-3, 3, 0, 0.5); plate(-0.25, 0.25, 0.5, 3.5, 0x95a0ab); bead([[0.25, 0.5], [0.85, 0.5], [0.25, 1.1]]); bead([[-0.25, 0.5], [-0.25, 1.1], [-0.85, 0.5]]); }
    if (kind === 'lap') { plate(-3, 0.8, 0, 0.5); plate(-0.8, 3, 0.5, 1.0, 0x95a0ab); bead([[-0.8, 0.5], [-0.8, 1.0], [-1.3, 0.5]]); bead([[0.8, 0.5], [0.8, 0], [1.3, 0.5]]); }
    if (kind === 'corner') { plate(0, 3, 2.5, 3.0); plate(0, 0.5, -0.5, 2.5, 0x95a0ab); bead([[0.5, 2.5], [1.1, 2.5], [0.5, 1.9]]); }
    if (kind === 'edge') { plate(-3, 0, 0, 0.5); plate(-3, 0, 0.5, 1.0, 0x95a0ab); bead([[0, -0.02], [0.22, 0.2], [0.3, 0.5], [0.22, 0.8], [0, 1.02]]); }
    return g;
  }
  K.widget('joint3d', async (el) => {
    const kinds = [['butt', 'Giáp mối', 'Hai chi tiết đặt cùng mặt phẳng, mép đối đầu nhau. Thường hàn rãnh (vát chữ V, X, U...).'], ['tee', 'Chữ T', 'Một tấm đặt vuông góc lên mặt tấm kia. Thường hàn góc hai phía, hoặc vát mép để ngấu hoàn toàn.'], ['lap', 'Chồng', 'Hai tấm chồng lên nhau một đoạn, hàn góc ở mép.'], ['corner', 'Góc', 'Hai tấm gặp nhau ở mép tạo thành góc (thường 90°).'], ['edge', 'Mép', 'Hai tấm đặt song song, hàn ở mép chung. Dùng cho tấm mỏng, ít chịu lực.']];
    el.innerHTML = `<div class="bar">${kinds.map((k, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-k="${k[0]}">${k[1]}</button>`).join('')}</div><p class="jd mu"></p><div class="v"></div>`;
    const S = await K.scene3d(el.querySelector('.v'), { r: 11, az: 0.6, el: 0.5, target: [0, 0.8, 0] });
    const set = k => { S.root.clear(); S.root.add(joint(S.T, k)); el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('pri', b.dataset.k === k)); el.querySelector('.jd').textContent = kinds.find(x => x[0] === k)[2] + ' Màu cam là kim loại mối hàn.'; };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => set(b.dataset.k)); set('butt');
  });

  /* Tư thế hàn 1F–4F, 1G–4G, ống 1G/2G/5G/6G */
  K.widget('pos3d', async (el) => {
    const P = [
      ['1F', 'PA', 'tee', 'Hàn góc sấp: chi tiết xoay 45°, mối hàn nằm ngửa phía trên.'],
      ['2F', 'PB', 'tee', 'Hàn góc ngang: tấm đáy nằm ngang, tấm đứng thẳng đứng.'],
      ['3F', 'PF / PG', 'tee', 'Hàn góc đứng: trục mối hàn thẳng đứng; PF hàn từ dưới lên, PG từ trên xuống.'],
      ['4F', 'PD', 'tee', 'Hàn góc trần: mối hàn ở mặt dưới, thợ hàn ngửa lên.'],
      ['1G', 'PA', 'butt', 'Giáp mối sấp: tấm nằm ngang, hàn từ trên xuống.'],
      ['2G', 'PC', 'butt', 'Giáp mối ngang: tấm đứng, trục mối hàn nằm ngang.'],
      ['3G', 'PF / PG', 'butt', 'Giáp mối đứng: tấm đứng, trục mối hàn thẳng đứng.'],
      ['4G', 'PE', 'butt', 'Giáp mối trần: mặt mối hàn hướng xuống dưới.'],
      ['1G ống', 'PA', 'p1', 'Ống nằm ngang, xoay ống để luôn hàn ở đỉnh (tư thế sấp).'],
      ['2G ống', 'PC', 'p2', 'Ống đứng, mối hàn vòng nằm ngang.'],
      ['5G ống', 'PH / PJ', 'p5', 'Ống nằm ngang cố định: hàn vòng quanh ống qua các tư thế sấp, đứng, trần.'],
      ['6G ống', 'H-L045 / J-L045', 'p6', 'Ống nghiêng 45° cố định: khó nhất, gồm mọi tư thế. Thường cho phạm vi tư thế rộng nhất khi thi (tra bảng của tiêu chuẩn).'],
    ];
    el.innerHTML = `<div class="bar">${P.map((p, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-i="${i}">${p[0]}</button>`).join('')}</div><p class="pd"></p><div class="v"></div>`;
    const S = await K.scene3d(el.querySelector('.v'), { r: 13, az: 0.8, el: 0.35, target: [0, 1, 0] });
    const T = S.T; let spin = null;
    // mũi tên trọng lực cố định
    const arrow = new T.ArrowHelper(new T.Vector3(0, -1, 0), new T.Vector3(-4.5, 4, -3), 2.2, 0x1c5d99, 0.5, 0.3); S.scene.add(arrow);
    const pipe = () => { const g = new T.Group(); const m = K.mat(T, 0x8a96a3, { ds: true }); const a = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 2.6, 40, 1, true), m); a.position.y = 1.36; const b = a.clone(); b.position.y = -1.36; const w = new T.Mesh(new T.TorusGeometry(1.22, 0.12, 12, 48), K.mat(T, 0xd9480f, { m: .6, r: .35 })); w.rotation.x = Math.PI / 2; g.add(a, b, w); return g; };
    const set = i => {
      const p = P[i]; S.root.clear(); spin = null; el.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('pri', +b.dataset.i === i));
      el.querySelector('.pd').innerHTML = `<b>${p[0]}</b> (ISO 6947: <b>${p[1]}</b>) – ${p[3]} <span class="mu">Mũi tên xanh: hướng trọng lực.</span>`;
      const outer = new T.Group(), inner = new T.Group(); outer.add(inner); S.root.add(outer); outer.position.y = 1;
      if (p[2] === 'tee' || p[2] === 'butt') {
        const j = joint(T, p[2]); j.position.y = p[2] === 'tee' ? -1.2 : -0.3; inner.add(j);
        const n = p[0];
        S.setView(n === '1F' ? 0.2 : 0.8, n === '1F' ? 0.55 : 0.35, 13);
        if (n === '1F') { inner.rotation.z = Math.PI / 4; j.remove(j.children[j.children.length - 1]); } // chỉ giữ mối hàn có mặt hướng lên
        if (n === '3F' || n === '3G') { outer.rotation.x = -Math.PI / 2; if (n === '3G') inner.rotation.z = -Math.PI / 2; }
        if (n === '4F' || n === '4G') inner.rotation.z = Math.PI;
        if (n === '2G') inner.rotation.z = -Math.PI / 2;
      } else {
        const g = pipe(); inner.add(g);
        if (p[2] === 'p1' || p[2] === 'p5') inner.rotation.z = Math.PI / 2;
        if (p[2] === 'p6') inner.rotation.z = Math.PI / 4;
        if (p[2] === 'p1') spin = g;
      }
    };
    S.onTick(() => { if (spin) spin.rotation.y += 0.01; });
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => set(+b.dataset.i)); set(0);
  });

  /* Mối hàn góc: cạnh z, chiều cao tính toán a, biên dạng lồi/phẳng/lõm */
  K.widget('fillet2d', (el) => {
    el.innerHTML = `<div class="wgrow"><div class="pic"></div><div class="ctl"></div></div>`;
    const ctl = el.querySelector('.ctl'); let z = 8, prof = 0;
    const draw = () => {
      const s = 14, ox = 70, oy = 230, zz = z * s, c = prof * s * 0.12 * z / 8; // c: độ lồi/lõm (px)
      const mx = ox + zz / 2, my = oy - zz / 2, nx = Math.SQRT1_2, ny = -Math.SQRT1_2; // pháp tuyến ra ngoài
      const cx = mx + nx * c * 2, cy = my + ny * c * 2;
      const a = z / Math.SQRT2, aAct = a + prof * 0.12 * z / 8; // xấp xỉ minh hoạ
      el.querySelector('.pic').innerHTML = K.svg(360, 260, `
        <rect x="${ox}" y="${oy}" width="270" height="24" fill="#8a96a3"/><rect x="${ox - 24}" y="20" width="24" height="234" fill="#7d8a96"/>
        <path d="M${ox} ${oy} L${ox + zz} ${oy} Q${cx} ${cy} ${ox} ${oy - zz} Z" fill="#d9480f" opacity=".85"/>
        <line x1="${ox}" y1="${oy}" x2="${ox + zz}" y2="${oy - 0}" stroke="#000" stroke-dasharray="3 3" opacity=".0"/>
        <line x1="${ox + zz}" y1="${oy}" x2="${ox}" y2="${oy - zz}" stroke="#1b1f24" stroke-dasharray="4 3"/>
        <line x1="${ox}" y1="${oy}" x2="${mx}" y2="${my}" stroke="#1c5d99" stroke-width="2.5"/>
        <text x="${mx - 6}" y="${my + 30}" font-size="13" fill="#1c5d99">a</text>
        <text x="${ox + zz / 2 - 4}" y="${oy + 40}" font-size="13">z</text><line x1="${ox}" y1="${oy + 28}" x2="${ox + zz}" y2="${oy + 28}" stroke="#333" marker-end="url(#ar)" marker-start="url(#ar)"/>
        <text x="${ox - 48}" y="${oy - zz / 2}" font-size="13">z</text><line x1="${ox - 32}" y1="${oy}" x2="${ox - 32}" y2="${oy - zz}" stroke="#333" marker-end="url(#ar)" marker-start="url(#ar)"/>
        <defs><marker id="ar" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto-start-reverse"><path d="M0 0 L6 3 L0 6 z" fill="#333"/></marker></defs>`);
      el.querySelector('.out').innerHTML = `Cạnh z = <b>${z} mm</b> → chiều cao tính toán danh nghĩa a = z × 0,707 ≈ <b>${a.toFixed(1)} mm</b>.<br>${prof > 0 ? 'Biên dạng <b>lồi</b>: chiều cao thực lớn hơn a, nhưng phần lồi quá lớn làm tăng tập trung ứng suất ở chân mối hàn và tốn kim loại.' : prof < 0 ? `Biên dạng <b>lõm</b>: chiều cao thực ≈ <b>${Math.max(0, aAct).toFixed(1)} mm</b>, nhỏ hơn a → có thể thiếu kích thước dù cạnh đủ. Phải đo chiều cao tính toán.` : 'Biên dạng <b>phẳng</b>: mặt mối hàn thẳng, a đo từ gốc tới mặt mối hàn.'}`;
    };
    ctl.append(K.slider('Cạnh z (mm)', 3, 14, 1, z, '', v => { z = v; draw(); }));
    const sel = document.createElement('label'); sel.className = 'wgs'; sel.innerHTML = `<span>Biên dạng</span><select><option value="1">Lồi</option><option value="0" selected>Phẳng</option><option value="-1">Lõm</option></select>`;
    sel.querySelector('select').onchange = e => { prof = +e.target.value; draw(); }; ctl.append(sel);
    ctl.insertAdjacentHTML('beforeend', '<p class="out"></p>'); draw();
  });

  /* Rãnh hàn chữ V: góc vát, mặt cùn, khe hở */
  K.widget('groove2d', (el) => {
    el.innerHTML = `<div class="wgrow"><div class="pic"></div><div class="ctl"></div></div>`;
    const ctl = el.querySelector('.ctl'); let ang = 30, rf = 1.5, gap = 2; const t = 12;
    const draw = () => {
      const s = 11, cx = 180, y0 = 40, y1 = y0 + t * s, g = gap * s / 2, rfp = rf * s, dx = Math.tan(ang * Math.PI / 180) * (t - rf) * s;
      el.querySelector('.pic').innerHTML = K.svg(360, 220, `
        <path d="M10 ${y0} L${cx - g - dx} ${y0} L${cx - g} ${y1 - rfp} L${cx - g} ${y1} L10 ${y1} Z" fill="#8a96a3"/>
        <path d="M350 ${y0} L${cx + g + dx} ${y0} L${cx + g} ${y1 - rfp} L${cx + g} ${y1} L350 ${y1} Z" fill="#7d8a96"/>
        <text x="${cx - 14}" y="${y0 - 8}" font-size="12">${2 * ang}°</text>
        <text x="${cx + g + 6}" y="${y1 - rfp / 2 + 4}" font-size="11" fill="#1c5d99">mặt cùn ${rf} mm</text>
        <text x="${cx - 30}" y="${y1 + 18}" font-size="11" fill="#c92a2a">khe hở ${gap} mm</text>
        <text x="14" y="${y0 + 16}" font-size="11">t = ${t} mm</text>`);
      const w = [];
      if (rf > 2.5 && gap < 1.5) w.push('Mặt cùn lớn, khe hở nhỏ → nguy cơ <b>không ngấu gốc</b>.');
      if (gap > 3.5 || (rf < 0.5 && gap > 2.5)) w.push('Khe hở lớn / mặt cùn quá mỏng → nguy cơ <b>cháy thủng, ngấu gốc quá mức</b>.');
      if (ang < 25) w.push('Góc vát nhỏ → khó đưa que/súng vào gốc, nguy cơ <b>không ngấu thành rãnh, ngậm xỉ</b>.');
      if (ang > 35) w.push('Góc vát lớn → tốn kim loại đắp, tăng biến dạng và nhiệt đầu vào.');
      el.querySelector('.out').innerHTML = `Góc rãnh = 2 × góc vát = <b>${2 * ang}°</b>. ${w.length ? '<br>' + w.join('<br>') : '<br><span class="ok">Thông số trong vùng thông dụng (minh hoạ). Giá trị thật lấy theo WPS.</span>'}`;
    };
    ctl.append(K.slider('Góc vát mỗi mép', 15, 45, 2.5, ang, '°', v => { ang = v; draw(); }));
    ctl.append(K.slider('Mặt cùn', 0, 4, 0.5, rf, ' mm', v => { rf = v; draw(); }));
    ctl.append(K.slider('Khe hở gốc', 0, 5, 0.5, gap, ' mm', v => { gap = v; draw(); }));
    ctl.insertAdjacentHTML('beforeend', '<p class="out"></p>'); draw();
  });
})();
