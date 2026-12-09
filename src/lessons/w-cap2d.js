/* Widget Cấp 2 (2.15–2.19, TH-2): biến dạng hàn 3D, viết NCR song ngữ, kiểm tra VT ống 3D theo vị trí giờ */
(function () {
  const K = KSLesson, esc = K.esc;

  /* ---------- Biến dạng hàn 3D ---------- */
  K.widget('distortion3d', async (el) => {
    const M = { ang: 'Biến dạng góc (giáp mối V một phía)', tr: 'Co ngang', bow: 'Cong dọc (dầm chữ T)' };
    let mode = 'ang', amt = 10, fix = 'none';
    el.innerHTML = `<div class="bar">${Object.keys(M).map((k, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-m="${k}">${M[k]}</button>`).join('')}</div>
      <div class="bar">Biện pháp: <select class="fx"><option value="none">Không có</option><option value="preset">Đặt sẵn góc ngược (pre-set)</option><option value="balance">Rãnh X / hàn đối xứng hai phía</option><option value="clamp">Kẹp chặt / gá cứng</option></select></div>
      <div class="v"></div><div class="ctl"></div><p class="out"></p>`;
    const S = await K.scene3d(el.querySelector('.v'), { r: 11, az: 0.3, el: 0.3 }); const T = S.T;
    const ctl = el.querySelector('.ctl');
    const g = new T.Group(); S.root.add(g);
    const mk = () => {
      g.clear(); const pm = K.mat(T, 0xa3adb8), bm = K.mat(T, 0xd9480f, { m: .6, r: .35 });
      const k = mode === 'ang' ? (fix === 'balance' ? 0.08 : fix === 'clamp' ? 0.3 : 1) : 1;
      if (mode === 'ang' || mode === 'tr') {
        const th = mode === 'ang' ? amt * 0.025 * k - (fix === 'preset' ? 0.25 : 0) : 0, g0 = mode === 'tr' ? 0.35 : 0.05;
        const sh = mode === 'tr' ? amt * 0.03 * (fix === 'clamp' ? 0.5 : 1) - (fix === 'preset' ? 0.3 : 0) : 0;
        [-1, 1].forEach(s => { const p = new T.Group(); const b = new T.Mesh(new T.BoxGeometry(3, 0.4, 6), pm); b.position.x = s * (1.5 + g0); p.add(b); p.position.x = -s * sh; p.rotation.z = s * th; g.add(p); });
        const bead = new T.Mesh(new T.CylinderGeometry(mode === 'tr' ? 0.36 : 0.22, mode === 'tr' ? 0.36 : 0.22, 6, 16, 1, false, 0, Math.PI), bm); bead.rotation.x = Math.PI / 2; bead.rotation.y = Math.PI / 2; bead.position.y = 0.2; g.add(bead);
        if (mode === 'tr') { const ref = new T.Mesh(new T.BoxGeometry(6.7, 0.02, 0.05), new T.MeshBasicMaterial({ color: 0x1c5d99 })); ref.position.set(0, -0.3, 3.1); g.add(ref); }
      } else {
        const geo = new T.BoxGeometry(8, 0.3, 2, 40, 1, 1), geo2 = new T.BoxGeometry(8, 1.6, 0.25, 40, 4, 1);
        const kk = fix === 'clamp' ? 0.4 : fix === 'balance' ? 0.5 : 1, pre = fix === 'preset' ? -0.2 : 0;
        const bend = (geom, y0) => { const p = geom.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) + y0 + (amt * 0.02 * kk + pre) * (16 - x * x) / 4); } geom.computeVertexNormals(); };
        bend(geo, 0); bend(geo2, 0.95);
        g.add(new T.Mesh(geo, pm), new T.Mesh(geo2, K.mat(T, 0x95a0ab)));
        [-1, 1].forEach(s => { const w = new T.Mesh(new T.BoxGeometry(8, 0.18, 0.18, 40), bm); w.position.set(0, 0.22, s * 0.22); bend(w.geometry, 0); g.add(w); });
      }
      const txt = {
        ang: 'Mối hàn V một phía: kim loại co nhiều ở phía mặt (rộng) hơn phía gốc → hai tấm vểnh lên quanh trục mối hàn.',
        tr: 'Kim loại hàn co theo phương ngang mối hàn → hai tấm bị kéo lại gần nhau (vạch xanh là kích thước ban đầu). Thường cộng thêm lượng co khi cắt chi tiết.',
        bow: 'Hai mối hàn góc ở chân bản bụng (lệch dưới trục trung hoà) co dọc → phía có mối hàn ngắn lại, dầm cong và hai đầu cụp về phía cánh có mối hàn.',
      }[mode];
      const fx = { none: '', preset: ' <b>Đặt sẵn ngược / cộng lượng co:</b> chi tiết được đặt lệch trước (góc ngược, uốn ngược, hoặc cắt dư lượng co) để sau khi nguội trở về đúng kích thước.', balance: ' <b>Hàn đối xứng:</b> co ở hai phía triệt tiêu nhau (rãnh X, hàn xen kẽ hai phía, trình tự hàn cân bằng).', clamp: ' <b>Kẹp chặt:</b> giảm biến dạng nhưng <b>tăng ứng suất dư</b> – nguy cơ nứt với thép nhạy.' }[fix];
      el.querySelector('.out').innerHTML = txt + fx;
    };
    ctl.append(K.slider('Tiến trình (0 trước hàn → 10 nguội)', 0, 10, 0.5, 10, '', x => { amt = x; mk(); }));
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); mk(); });
    el.querySelector('.fx').onchange = e => { fix = e.target.value; mk(); };
    mk();
  });

  /* ---------- Viết NCR song ngữ ---------- */
  K.widget('ncr_writer', (el) => {
    const P = {
      wps: ['Thợ hàn dùng que E6013 thay cho E7018 ghi trong WPS', 'Welder used E6013 electrodes instead of E7018 specified in the WPS', 'WPS ' + 'DEMO-WPS-01, mục vật liệu hàn', 'WPS DEMO-WPS-01, filler metal'],
      pre: ['Mối hàn được thực hiện khi chưa gia nhiệt (đo 25 °C, yêu cầu ≥ 100 °C)', 'Welding was performed without preheat (measured 25 °C, required ≥ 100 °C)', 'WPS, mục gia nhiệt', 'WPS, preheat'],
      card: ['Thợ hàn W-021 hàn tư thế 2G khi chứng chỉ chỉ có 3G', 'Welder W-021 welded in 2G position while qualified in 3G only', 'ASME IX QW-461.9', 'ASME IX QW-461.9'],
      uc: ['Cháy chân sâu 0,8 mm dài 40 mm tại mối W-12', 'Undercut 0.8 mm deep, 40 mm long on weld W-12', 'ISO 5817 mức C', 'ISO 5817 level C'],
    };
    const D = { rep: ['Sửa chữa theo quy trình sửa được duyệt, kiểm tra lại', 'Repair per approved repair procedure and re-inspect'], cut: ['Cắt bỏ và hàn lại', 'Cut out and re-weld'], eval: ['Kỹ sư đánh giá, có thể thử bổ sung', 'Engineering evaluation, additional testing may be required'] };
    el.innerHTML = `<div class="wgrow"><div><label class="wgs"><span>Sự việc</span><select class="p">${Object.keys(P).map(k => `<option value="${k}">${P[k][0]}</option>`).join('')}</select></label><label class="wgs"><span>Đề xuất xử lý</span><select class="d">${Object.keys(D).map(k => `<option value="${k}">${D[k][0]}</option>`).join('')}</select></label><label class="wgs"><span>Số NCR</span><input class="inp n" value="NCR-024"></label></div><div class="out box"></div></div>`;
    const go = () => { const p = P[el.querySelector('.p').value], d = D[el.querySelector('.d').value], n = esc(el.querySelector('.n').value);
      el.querySelector('.out').innerHTML = `<b>${n} – BÁO CÁO KHÔNG PHÙ HỢP / NON-CONFORMANCE REPORT</b><table class="cc"><tr><th></th><th>Tiếng Việt</th><th>English</th></tr><tr><td>Mô tả</td><td>${p[0]}.</td><td>${p[1]}.</td></tr><tr><td>Yêu cầu bị vi phạm</td><td>${p[2]}</td><td>${p[3]}</td></tr><tr><td>Đề xuất xử lý</td><td>${d[0]}.</td><td>${d[1]}.</td></tr><tr><td>Hành động khắc phục</td><td>Tìm nguyên nhân gốc, đào tạo lại, kiểm soát …</td><td>Root cause analysis, retraining, control of …</td></tr></table><p class="mu">Raised by / Lập: … · Approved by / Duyệt: … · Closed by / Đóng: … · Date / Ngày: …</p>`; };
    el.querySelectorAll('select,input').forEach(x => x.oninput = x.onchange = go); go();
  });

  /* ---------- TH-2: VT mối hàn ống 3D, định vị theo giờ ---------- */
  K.widget('pipe_vt', async (el) => {
    const TY = { undercut: 'cháy chân / undercut', spore: 'rỗ bề mặt / surface porosity', crack: 'nứt / crack', arc: 'vết gây hồ quang / arc strike', spatter: 'bắn toé / spatter', overlap: 'chảy tràn / overlap' };
    el.innerHTML = `<p class="mu">Ống Ø 273 mm, mối hàn vòng W-P07. Quy ước: nhìn theo chiều mũi tên xanh (chiều dòng chảy), 12 giờ ở đỉnh, tính theo chiều kim đồng hồ. Xoay ống, <b>bấm (không kéo)</b> lên chỗ thấy khuyết tật để đánh dấu, chọn loại, rồi Nộp.</p><div class="v"></div><table class="cc"><tr><th>#</th><th>Vị trí (giờ)</th><th>Loại</th><th></th></tr><tbody class="mk"></tbody></table><div class="bar"><button class="btn pri sub">Nộp và chấm</button><button class="btn nw">Mẫu mới</button></div><div class="res"></div>`;
    const S = await K.scene3d(el.querySelector('.v'), { r: 11, az: 0.75, el: 0.4 }); const T = S.T;
    const R = 1.6, pipeM = K.mat(T, 0x9aa4ad, { ds: true }), beadM = K.mat(T, 0xc8743a, { m: .55, r: .4 }), dark = K.mat(T, 0x1b1b1b, { r: .9 });
    const grp = new T.Group(); S.root.add(grp);
    let defs = [], marks = [], pickables = [], done = false;
    const atAng = (h, r, z) => { const a = h / 12 * Math.PI * 2; return new T.Vector3(r * Math.sin(a), r * Math.cos(a), z); };
    const build = () => {
      grp.clear(); pickables = [];
      const p1 = new T.Mesh(new T.CylinderGeometry(R, R, 3, 48, 1, true), pipeM); p1.rotation.x = Math.PI / 2; p1.position.z = 1.55; const p2 = p1.clone(); p2.position.z = -1.55;
      const bead = new T.Mesh(new T.TorusGeometry(R + 0.02, 0.13, 12, 64), beadM);
      grp.add(p1, p2, bead); pickables = [p1, p2, bead];
      const arr = new T.ArrowHelper(new T.Vector3(0, 0, -1), new T.Vector3(0, R + 0.9, 2.6), 2, 0x1c5d99, 0.4, 0.25); grp.add(arr);
      for (let h = 0; h < 12; h += 3) { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#1c5d99'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText(h || 12, 32, 46); const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c) })); sp.scale.set(0.5, 0.5, 1); sp.position.copy(atAng(h, R + 0.6, 0.4)); grp.add(sp); }
      defs.forEach(d => {
        const a = d.h / 12 * Math.PI * 2, o = new T.Group(); o.rotation.z = -a;
        if (d.k === 'undercut') { const m = new T.Mesh(new T.TorusGeometry(R + 0.005, 0.045, 6, 24, 0.35), dark); m.position.z = 0.14; m.rotation.z = Math.PI / 2 - 0.175; o.add(m); }
        if (d.k === 'spore') [[-0.04, 0], [0.04, 0.05], [0, -0.05]].forEach(q => { const m = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), dark); m.position.set(q[0], R + 0.14, q[1]); o.add(m); });
        if (d.k === 'crack') { const m = new T.Mesh(new T.BoxGeometry(0.035, 0.03, 0.3), dark); m.position.set(0, R + 0.15, 0); m.rotation.y = 0.2; o.add(m); }
        if (d.k === 'arc') { const m = new T.Mesh(new T.CircleGeometry(0.08, 14), dark); m.position.set(0, R + 0.005, 0.9); m.rotation.x = -Math.PI / 2; o.add(m); }
        if (d.k === 'spatter') for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.SphereGeometry(0.025, 6, 5), K.mat(T, 0x5a3d22)); const da = (Math.random() - .5) * 0.25; m.position.set(Math.sin(da) * R, Math.cos(da) * R + 0.01, -0.4 - Math.random() * 0.6); o.add(m); }
        if (d.k === 'overlap') { const m = new T.Mesh(new T.SphereGeometry(0.16, 12, 8), beadM); m.scale.set(1.6, 0.4, 0.9); m.position.set(0, R + 0.05, -0.2); o.add(m); }
        grp.add(o);
      });
      marks.forEach((m, i) => { const s = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), new T.MeshBasicMaterial({ color: 0x1c5d99 })); s.position.copy(m.p); grp.add(s); });
      if (done) defs.forEach(d => { const ok = marks.some(m => m.k === d.k && hd(m.h, d.h) <= 1); const ring = new T.Mesh(new T.TorusGeometry(0.3, 0.025, 6, 24), new T.MeshBasicMaterial({ color: ok ? 0x2b8a3e : 0xe03131 })); ring.position.copy(atAng(d.h, R + 0.2, d.k === 'arc' ? 0.9 : d.k === 'spatter' ? -0.6 : 0)); ring.lookAt(atAng(d.h, R + 3, ring.position.z)); grp.add(ring); });
    };
    const hd = (a, b) => { const d = Math.abs(a - b) % 12; return Math.min(d, 12 - d); };
    const gen = () => { const ks = Object.keys(TY).sort(() => Math.random() - .5).slice(0, 4 + Math.floor(Math.random() * 2)); const hs = []; defs = ks.map(k => { let h; do { h = Math.round(Math.random() * 23) / 2; } while (hs.some(x => hd(x, h) < 2)); hs.push(h); return { k, h }; }); marks = []; done = false; el.querySelector('.res').innerHTML = ''; build(); list(); };
    const fmt = h => { const x = ((h % 12) + 12) % 12; const hh = Math.floor(x) || 12, mm = Math.round((x % 1) * 60); return `${hh}:${String(mm).padStart(2, '0')}`; };
    const list = () => {
      el.querySelector('.mk').innerHTML = marks.length ? marks.map((m, i) => `<tr><td>${i + 1}</td><td>${fmt(m.h)}</td><td><select data-i="${i}"><option value="">– chọn –</option>${Object.keys(TY).map(k => `<option value="${k}" ${m.k === k ? 'selected' : ''}>${TY[k]}</option>`).join('')}</select></td><td><button class="btn sm" data-del="${i}">Xoá</button></td></tr>`).join('') : '<tr><td colspan="4" class="mu">Chưa đánh dấu.</td></tr>';
      el.querySelectorAll('.mk select').forEach(s => s.onchange = () => marks[+s.dataset.i].k = s.value);
      el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { marks.splice(+b.dataset.del, 1); build(); list(); });
    };
    const cv = S.renderer.domElement; let down = null;
    cv.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
    cv.addEventListener('click', e => {
      if (done || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
      const r = cv.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), S.camera);
      const hit = ray.intersectObjects(pickables)[0]; if (!hit) return;
      const p = hit.point.clone(); S.root.worldToLocal(p); let h = Math.atan2(p.x, p.y) / (Math.PI * 2) * 12; if (h < 0) h += 12; h = Math.round(h * 2) / 2;
      marks.push({ h, k: '', p }); build(); list();
    });
    el.querySelector('.nw').onclick = gen;
    el.querySelector('.sub').onclick = () => {
      done = true; build(); const used = new Set(); let hit = 0;
      const rows = defs.slice().sort((a, b) => a.h - b.h).map(d => { const i = marks.findIndex((m, j) => !used.has(j) && m.k === d.k && hd(m.h, d.h) <= 1); if (i >= 0) { used.add(i); hit++; } return { d, ok: i >= 0 }; });
      const fp = marks.length - used.size, score = Math.max(0, Math.round(hit / defs.length * 100 - fp * 10));
      el.querySelector('.res').innerHTML = `<h3>${hit}/${defs.length} khuyết tật đúng loại và vị trí (±1 giờ), ${fp} đánh dấu thừa/sai → <b>${score}/100</b></h3><table class="cc"><tr><th>Vị trí</th><th>Khuyết tật thật</th><th>Kết quả</th></tr>${rows.map(r => `<tr><td>${fmt(r.d.h)}</td><td>${TY[r.d.k]}</td><td>${r.ok ? '<span class="ok">tìm thấy</span>' : '<b>bỏ sót</b>'}</td></tr>`).join('')}</table><p class="mu">Vòng xanh = tìm đúng, vòng đỏ = bỏ sót. Báo cáo VT ống ghi vị trí theo giờ (hoặc mm theo chu vi từ điểm 0 đã đánh dấu) và mặt nhìn quy ước.</p>`;
    };
    gen();
  });
})();
