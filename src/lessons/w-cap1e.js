/* Widget cho mô-đun 1.12–1.13 và TH-1: trình tự sửa chữa, mô phỏng khoét bỏ khuyết tật, thẻ từ vựng Anh – Việt, câu báo cáo song ngữ, bài thực hành VT ảo */
(function () {
  const K = KSLesson, esc = K.esc;

  /* ---------- 1.12 Sắp xếp trình tự sửa chữa ---------- */
  K.widget('repair_order', (el) => {
    const S = ['Phát hiện, đánh dấu vị trí và kích thước khuyết tật', 'Ghi nhận vào báo cáo / NCR, báo người có thẩm quyền', 'Người có thẩm quyền quyết định sửa và chỉ định quy trình sửa (WPS) đã duyệt', 'Khoét / mài bỏ khuyết tật, tạo rãnh có góc mở phù hợp', 'Kiểm tra rãnh khoét bằng VT và MT/PT – xác nhận đã loại hết', 'Gia nhiệt (nếu WPS yêu cầu) và hàn lại theo WPS bằng thợ có chứng chỉ phù hợp', 'Kiểm tra lại: VT và NDT như ban đầu (hoặc theo yêu cầu tăng thêm)', 'Cập nhật hồ sơ: bản đồ mối hàn, số lần sửa, kết quả'];
    let pick = [];
    const sh = S.map((s, i) => i).sort(() => Math.random() - .5);
    el.innerHTML = `<p class="mu">Bấm các bước theo đúng thứ tự.</p><div class="bar ro">${sh.map(i => `<button class="btn sm" data-i="${i}">${esc(S[i])}</button>`).join('')}</div><ol class="ol"></ol><button class="btn rs">Làm lại</button> <span class="r"></span>`;
    const ol = el.querySelector('.ol');
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const i = +b.dataset.i, need = pick.length; if (b.disabled) return;
      if (i === need) { pick.push(i); b.disabled = true; b.classList.add('pri'); ol.insertAdjacentHTML('beforeend', `<li>${esc(S[i])}</li>`); if (pick.length === S.length) el.querySelector('.r').innerHTML = '<span class="ok">Hoàn thành đúng trình tự!</span>'; }
      else { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 600); el.querySelector('.r').innerHTML = `Chưa đúng – bước ${need + 1} là gì? ${need === 2 ? 'Gợi ý: ai được quyết định sửa?' : need === 4 ? 'Gợi ý: trước khi hàn lại phải chắc chắn điều gì?' : ''}`; }
    });
    el.querySelector('.rs').onclick = () => { pick = []; ol.innerHTML = ''; el.querySelector('.r').textContent = ''; el.querySelectorAll('[data-i]').forEach(b => { b.disabled = false; b.classList.remove('pri'); }); };
  });

  /* ---------- 1.12 Mô phỏng khoét bỏ khuyết tật ---------- */
  K.widget('excavate', (el) => {
    let dep = 0, yd = 9 + Math.round(Math.random() * 8), tested = false;
    el.innerHTML = `<div class="pic" style="max-width:520px"></div><div class="ctl"></div><div class="bar"><button class="btn pt">Kiểm tra rãnh khoét bằng PT</button><button class="btn nx">Mẫu khác</button></div><p class="out"></p>`;
    const draw = () => {
      const S = 8, y0 = 40, T = 25, cx = 200, w = 14 + dep * 1.6;
      const removed = dep >= yd + 1.2;
      el.querySelector('.pic').innerHTML = K.svg(400, 270, `<rect x="20" y="${y0}" width="360" height="${T * S}" fill="#a3adb8"/>
        <path d="M150 ${y0} L196 ${y0 + T * S} L204 ${y0 + T * S} L250 ${y0} Z" fill="#e8a06a" opacity=".85"/>
        ${removed ? '' : `<path d="M${cx - 12} ${y0 + yd * S} q8 -5 18 0 q6 4 -2 6 q-10 3 -16 -6 Z" fill="#4a3b2a"/>`}
        ${dep > 0 ? `<path d="M${cx - w / 2 - dep * 1.2} ${y0} Q${cx} ${y0 + dep * S * 2} ${cx + w / 2 + dep * 1.2} ${y0} Z" style="fill:var(--card)" stroke="#495057"/>` : ''}
        ${tested && !removed ? `<path d="M${cx - 6} ${y0 + dep * S} l6 0" stroke="#e03131" stroke-width="5"/>` : ''}
        <text x="24" y="${y0 + T * S + 18}" font-size="11">Mặt cắt – ngậm xỉ ở độ sâu ≈ ${yd} mm (theo báo cáo UT/RT)</text>`);
      el.querySelector('.out').innerHTML = !tested ? (dep ? `Đã khoét sâu ${dep} mm.` : 'Khoét dần từ mặt mối hàn. Rãnh phải đủ rộng, thoải để hàn lại ngấu tốt.') :
        removed ? '<span class="ok">PT không còn chỉ thị: khuyết tật đã được loại bỏ – có thể chuyển sang hàn lại theo WPS sửa chữa.</span>' : '<b>PT/MT còn chỉ thị ở đáy rãnh – khuyết tật chưa hết, khoét tiếp.</b> (Khi khuyết tật nằm bên trong, ở đáy rãnh chỉ thấy khi đã chạm tới nó; nếu đã khoét quá độ sâu dự kiến mà vẫn chưa thấy, dùng lại UT để định vị.)';
    };
    el.querySelector('.ctl').append(K.slider('Độ sâu khoét', 0, 22, 0.5, 0, ' mm', x => { dep = x; tested = false; draw(); }));
    el.querySelector('.pt').onclick = () => { tested = true; draw(); if (dep < yd - 0.5) el.querySelector('.out').innerHTML = '<b>Chưa chạm tới khuyết tật</b> – PT chỉ thấy khuyết tật hở bề mặt rãnh, nên chưa có chỉ thị nhưng khuyết tật vẫn nằm sâu hơn. Đối chiếu độ sâu theo báo cáo UT/RT trước khi kết luận.'; };
    el.querySelector('.nx').onclick = () => { yd = 9 + Math.round(Math.random() * 8); dep = 0; tested = false; el.querySelector('.ctl input').value = 0; el.querySelector('.ctl b').textContent = '0 mm'; draw(); };
    draw();
  });

  /* ---------- 1.13 Từ vựng Anh – Việt ---------- */
  const G = [
    ['Chung', 'welding inspector', 'giám sát viên / thanh tra hàn'], ['Chung', 'inspection and test plan (ITP)', 'kế hoạch kiểm tra và thử nghiệm'], ['Chung', 'hold point', 'điểm dừng (chờ kiểm tra)'], ['Chung', 'witness point', 'điểm chứng kiến'], ['Chung', 'non-conformance report (NCR)', 'báo cáo không phù hợp'], ['Chung', 'acceptance criteria', 'tiêu chí chấp nhận'], ['Chung', 'traceability', 'khả năng truy xuất'], ['Chung', 'heat number', 'số mẻ nấu'], ['Chung', 'mill certificate / inspection certificate', 'chứng chỉ vật liệu của nhà máy'], ['Chung', 'calibration', 'hiệu chuẩn'],
    ['Quá trình', 'shielded metal arc welding (SMAW)', 'hàn hồ quang tay que bọc thuốc'], ['Quá trình', 'gas metal arc welding (GMAW)', 'hàn MIG/MAG'], ['Quá trình', 'flux-cored arc welding (FCAW)', 'hàn dây lõi thuốc'], ['Quá trình', 'gas tungsten arc welding (GTAW)', 'hàn TIG'], ['Quá trình', 'submerged arc welding (SAW)', 'hàn hồ quang chìm'], ['Quá trình', 'electrode', 'que hàn / điện cực'], ['Quá trình', 'filler wire / rod', 'dây hàn / que bù'], ['Quá trình', 'shielding gas', 'khí bảo vệ'], ['Quá trình', 'flux', 'thuốc hàn'], ['Quá trình', 'travel speed', 'tốc độ hàn'], ['Quá trình', 'heat input', 'nhiệt đầu vào'], ['Quá trình', 'preheat temperature', 'nhiệt độ gia nhiệt sơ bộ'], ['Quá trình', 'interpass temperature', 'nhiệt độ giữa các lớp'], ['Quá trình', 'polarity (DCEP / DCEN)', 'cực tính (điện cực dương / âm)'],
    ['Liên kết', 'butt joint', 'liên kết giáp mối'], ['Liên kết', 'T-joint', 'liên kết chữ T'], ['Liên kết', 'lap joint', 'liên kết chồng'], ['Liên kết', 'fillet weld', 'mối hàn góc'], ['Liên kết', 'groove weld / butt weld', 'mối hàn rãnh / giáp mối'], ['Liên kết', 'bevel angle', 'góc vát mép'], ['Liên kết', 'root face', 'mặt cùn'], ['Liên kết', 'root gap / root opening', 'khe hở gốc'], ['Liên kết', 'backing', 'đệm lót'], ['Liên kết', 'root pass', 'lớp lót'], ['Liên kết', 'fill pass', 'lớp điền'], ['Liên kết', 'cap pass', 'lớp phủ'], ['Liên kết', 'weld toe', 'chân mối hàn'], ['Liên kết', 'leg length', 'cạnh mối hàn góc'], ['Liên kết', 'throat thickness', 'chiều cao tính toán'], ['Liên kết', 'heat affected zone (HAZ)', 'vùng ảnh hưởng nhiệt'], ['Liên kết', 'tack weld', 'mối hàn đính'], ['Liên kết', 'welding position', 'tư thế hàn'], ['Liên kết', 'vertical up / vertical down', 'hàn đứng hướng lên / hướng xuống'],
    ['Khuyết tật', 'crack', 'nứt'], ['Khuyết tật', 'porosity', 'rỗ khí'], ['Khuyết tật', 'slag inclusion', 'ngậm xỉ'], ['Khuyết tật', 'lack of fusion', 'không ngấu (không nóng chảy)'], ['Khuyết tật', 'incomplete penetration', 'không ngấu gốc'], ['Khuyết tật', 'undercut', 'cháy chân'], ['Khuyết tật', 'overlap', 'chảy tràn'], ['Khuyết tật', 'excess weld metal / reinforcement', 'phần nhô quá mức'], ['Khuyết tật', 'root concavity', 'lõm gốc'], ['Khuyết tật', 'burn through', 'cháy thủng'], ['Khuyết tật', 'misalignment (hi-lo)', 'lệch mép'], ['Khuyết tật', 'arc strike', 'vết gây hồ quang'], ['Khuyết tật', 'spatter', 'bắn toé'], ['Khuyết tật', 'crater', 'lõm miệng hàn'], ['Khuyết tật', 'distortion', 'biến dạng'],
    ['Kiểm tra', 'visual testing (VT)', 'kiểm tra bằng mắt'], ['Kiểm tra', 'penetrant testing (PT)', 'kiểm tra thẩm thấu'], ['Kiểm tra', 'magnetic particle testing (MT)', 'kiểm tra bột từ'], ['Kiểm tra', 'ultrasonic testing (UT)', 'kiểm tra siêu âm'], ['Kiểm tra', 'radiographic testing (RT)', 'kiểm tra chụp ảnh bức xạ'], ['Kiểm tra', 'indication', 'chỉ thị'], ['Kiểm tra', 'accept / reject', 'chấp nhận / loại bỏ'], ['Kiểm tra', 'repair', 'sửa chữa'], ['Kiểm tra', 'datum point', 'điểm mốc'], ['Kiểm tra', 'weld map', 'bản đồ mối hàn'],
    ['Hồ sơ', 'welding procedure specification (WPS)', 'đặc tính quy trình hàn'], ['Hồ sơ', 'procedure qualification record (PQR)', 'biên bản chứng nhận quy trình'], ['Hồ sơ', 'welder qualification (WPQ)', 'chứng nhận thợ hàn'], ['Hồ sơ', 'range of qualification', 'phạm vi chứng nhận'], ['Hồ sơ', 'essential variable', 'biến số cơ bản'], ['Hồ sơ', 'continuity record', 'hồ sơ duy trì hiệu lực'],
  ];
  K.GLOSS = G;
  K.widget('flashcards', (el) => {
    const cats = ['Tất cả', ...new Set(G.map(g => g[0]))];
    let cat = 'Tất cả', list = G, i = 0, flip = false, mode = 'card', sc = 0, n = 0;
    el.innerHTML = `<div class="bar">${cats.map((c, k) => `<button class="btn sm ${k ? '' : 'pri'}" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="bar"><button class="btn sm pri" data-m="card">Thẻ lật</button><button class="btn sm" data-m="quiz">Trắc nghiệm Anh → Việt</button><button class="btn sm" data-m="list">Bảng từ</button></div><div class="fc"></div>`;
    const box = el.querySelector('.fc');
    const show = () => {
      if (mode === 'list') { box.innerHTML = `<table class="cc"><tr><th>Tiếng Anh</th><th>Tiếng Việt</th><th>Nhóm</th></tr>${list.map(g => `<tr><td><b>${esc(g[1])}</b></td><td>${esc(g[2])}</td><td class="mu">${esc(g[0])}</td></tr>`).join('')}</table>`; return; }
      const g = list[i % list.length];
      if (mode === 'card') { box.innerHTML = `<div class="flash" title="Bấm để lật">${flip ? `<div class="fv">${esc(g[2])}</div><div class="mu">${esc(g[1])}</div>` : `<div class="fe">${esc(g[1])}</div><div class="mu">bấm để xem nghĩa</div>`}</div><div class="bar"><button class="btn pv">‹ Trước</button><span class="mu">${i % list.length + 1}/${list.length}</span><button class="btn pri nx">Tiếp ›</button><button class="btn sf">Xáo trộn</button></div>`;
        box.querySelector('.flash').onclick = () => { flip = !flip; show(); }; box.querySelector('.nx').onclick = () => { i++; flip = false; show(); }; box.querySelector('.pv').onclick = () => { i = (i - 1 + list.length) % list.length; flip = false; show(); }; box.querySelector('.sf').onclick = () => { list = list.slice().sort(() => Math.random() - .5); i = 0; flip = false; show(); }; return; }
      const opts = [g]; while (opts.length < 4) { const x = G[Math.floor(Math.random() * G.length)]; if (!opts.includes(x)) opts.push(x); } opts.sort(() => Math.random() - .5);
      box.innerHTML = `<div class="flash"><div class="fe">${esc(g[1])}</div></div><div class="bar">${opts.map((o, k) => `<button class="btn" data-k="${k}">${esc(o[2])}</button>`).join('')}</div><p class="r">Điểm: <b>${sc}/${n}</b></p>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (box.dataset.d) return; box.dataset.d = 1; n++; const ok = opts[+b.dataset.k] === g; if (ok) sc++; b.classList.add(ok ? 'pri' : 'bad'); box.querySelector('.r').innerHTML = `${ok ? '<span class="ok">Đúng</span>' : `Sai – <b>${esc(g[2])}</b>`}. Điểm: <b>${sc}/${n}</b> <button class="btn sm nx2">Câu tiếp ›</button>`; box.querySelector('.nx2').onclick = () => { i = Math.floor(Math.random() * list.length); delete box.dataset.d; show(); }; });
      delete box.dataset.d;
    };
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cat = b.dataset.c; list = cat === 'Tất cả' ? G : G.filter(g => g[0] === cat); i = 0; flip = false; el.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('pri', x === b)); show(); });
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); show(); });
    show();
  });

  /* ---------- 1.13 Câu báo cáo song ngữ ---------- */
  const DEF = { undercut: ['cháy chân', 'undercut', 'depth', 'sâu'], spore: ['rỗ bề mặt', 'surface porosity', 'diameter', 'đường kính'], crack: ['nứt dọc', 'longitudinal crack', 'length', 'dài'], overlap: ['chảy tràn', 'overlap', 'length', 'dài'], arc: ['vết gây hồ quang', 'arc strike', 'diameter', 'đường kính'], excess: ['phần nhô quá mức', 'excess weld metal', 'height', 'cao'], spatter: ['bắn toé', 'spatter', 'area', 'vùng'], crater: ['lõm miệng hàn', 'crater pipe', 'depth', 'sâu'] };
  K.REPDEF = DEF;
  K.widget('report_phrase', (el) => {
    el.innerHTML = `<div class="wgrow"><div>
      <label class="wgs"><span>Mối hàn</span><input class="inp w" value="W-12"></label>
      <label class="wgs"><span>Khuyết tật</span><select class="d">${Object.keys(DEF).map(k => `<option value="${k}">${DEF[k][0]} – ${DEF[k][1]}</option>`).join('')}</select></label>
      <label class="wgs"><span>Vị trí từ mốc A (mm)</span><input class="inp x" value="120"></label>
      <label class="wgs"><span>Dài (mm)</span><input class="inp l" value="30"></label>
      <label class="wgs"><span>Kích thước (mm)</span><input class="inp s" value="0.8"></label>
      <label class="wgs"><span>Phía</span><select class="f"><option value="0">mặt (cap side)</option><option value="1">gốc (root side)</option></select></label>
      <label class="wgs"><span>Kết luận</span><select class="a"><option value="0">không chấp nhận – reject</option><option value="1">chấp nhận – accept</option></select></label></div><div class="out box"></div></div>`;
    const go = () => {
      const v = c => el.querySelector(c).value, d = DEF[v('.d')], side = v('.f') === '1', acc = v('.a') === '1';
      el.querySelector('.out').innerHTML = `<p><b>VI:</b> Mối hàn ${esc(v('.w'))}: ${d[0]} phía ${side ? 'gốc' : 'mặt'}, cách mốc A ${esc(v('.x'))} mm, dài ${esc(v('.l'))} mm, ${d[3]} ${esc(v('.s'))} mm – ${acc ? 'chấp nhận' : 'không chấp nhận, yêu cầu sửa'}.</p>
        <p><b>EN:</b> Weld ${esc(v('.w'))}: ${d[1]} on ${side ? 'root' : 'cap'} side, ${esc(v('.x'))} mm from datum A, ${esc(v('.l'))} mm long, ${d[2]} ${esc(v('.s'))} mm – ${acc ? 'accepted' : 'rejected, repair required'}.</p>`;
    };
    el.querySelectorAll('input,select').forEach(x => x.oninput = x.onchange = go); go();
  });

  /* ---------- TH-1 Bài kiểm tra VT ảo ---------- */
  K.widget('vt_practice', (el) => {
    const LEN = 400, CR = { undercut: [0.5, 'sâu ≤ 0,5 mm'], spore: [0, 'không cho phép'], crack: [0, 'không cho phép'], overlap: [0, 'không cho phép'], arc: [0, 'không cho phép (mài + MT)'], excess: [3, 'cao ≤ 3 mm'], spatter: [null, 'làm sạch, ghi nhận'], crater: [0, 'không cho phép'] };
    let defs = [], marks = [], done = false;
    const gen = () => {
      const pool = Object.keys(CR).sort(() => Math.random() - .5).slice(0, 5 + Math.floor(Math.random() * 2)); let xs = [];
      defs = pool.map(k => { let x; do { x = 30 + Math.round(Math.random() * 340); } while (xs.some(y => Math.abs(y - x) < 40) || (k === 'crater' && false)); xs.push(x); const sz = k === 'undercut' ? [0.3, 0.8, 1.0][Math.floor(Math.random() * 3)] : k === 'excess' ? [2.5, 4][Math.floor(Math.random() * 2)] : k === 'spore' ? 1.5 : k === 'crack' ? 12 : k === 'arc' ? 6 : k === 'overlap' ? 20 : k === 'crater' ? 1 : 25; return { k, x: k === 'crater' ? 392 : x, sz, len: k === 'undercut' ? 25 : k === 'overlap' ? 20 : k === 'crack' ? 12 : k === 'excess' ? 40 : 0 }; });
      if (defs.filter(d => d.k === 'crater').length) { const c = defs.find(d => d.k === 'crater'); defs.forEach(d => { if (d !== c && Math.abs(d.x - 392) < 40) d.x = 330 - Math.random() * 40; }); }
      marks = []; done = false;
    };
    const S = 1.8, ox = 20, cy = 110;
    const X = x => ox + x * S;
    const drawDef = d => {
      const x = X(d.x);
      switch (d.k) {
        case 'undercut': return `<path d="M${x} ${cy - 15} L${x + d.len * S} ${cy - 15}" stroke="#2b2b2b" stroke-width="${1 + d.sz * 1.6}" opacity=".75"/>`;
        case 'spore': return [0, 1, 2].map(i => `<circle cx="${x + i * 7}" cy="${cy - 3 + i * 3}" r="2.2" fill="#222"/>`).join('');
        case 'crack': return `<path d="M${x} ${cy} l5 -1 l5 2 l6 -2 l6 1" stroke="#111" stroke-width="1.2" fill="none"/>`;
        case 'overlap': return `<path d="M${x} ${cy + 15} q${d.len * S / 2} 12 ${d.len * S} 0" fill="#c8743a" stroke="#7a4a20"/>`;
        case 'arc': return `<circle cx="${x}" cy="${cy + 45}" r="4" fill="#333" opacity=".8"/>`;
        case 'excess': return `<rect x="${x}" y="${cy - 14}" width="${d.len * S}" height="28" rx="12" fill="#d08850" opacity=".9"/><path d="M${x + 6} ${cy} l${d.len * S - 12} 0" stroke="#fff" opacity=".5"/>`;
        case 'spatter': return [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${x + (i * 13) % 40}" cy="${cy - 40 - (i * 7) % 20}" r="1.8" fill="#6b4a2b"/>`).join('');
        case 'crater': return `<ellipse cx="${x}" cy="${cy}" rx="7" ry="6" fill="#7a4a20"/>`;
      }
    };
    const near = (d, m) => Math.abs(d.x - m.x) <= 15 + (d.len || 0);
    const draw = () => {
      let rip = ''; for (let x = 0; x < 390; x += 4) rip += `<path d="M${X(x)} ${cy - 13} q6 13 0 26" stroke="#9c5a2c" fill="none" opacity=".45"/>`;
      let ticks = ''; for (let x = 0; x <= LEN; x += 50) ticks += `<line x1="${X(x)}" y1="200" x2="${X(x)}" y2="208" stroke="#000"/><text x="${X(x) - 6}" y="222" font-size="11">${x}</text>`;
      el.querySelector('.pic').innerHTML = K.svg(760, 230, `<rect x="${ox}" y="30" width="${LEN * S}" height="160" fill="#b7c0c9"/><rect x="${ox}" y="${cy - 14}" width="${392 * S}" height="28" rx="10" fill="#c8743a"/>${rip}
        ${defs.map(drawDef).join('')}
        <text x="${ox}" y="24" font-size="12">Mốc A (0 mm) → · Mẫu VT-${String(defs.length * 7 + 3).padStart(3, '0')} · dài ${LEN} mm · mặt mối hàn</text>
        ${ticks}<line x1="${ox}" y1="200" x2="${X(LEN)}" y2="200" stroke="#000"/>
        ${marks.map((m, i) => `<g><line x1="${X(m.x)}" y1="40" x2="${X(m.x)}" y2="180" stroke="#1c5d99" stroke-dasharray="3 3"/><circle cx="${X(m.x)}" cy="40" r="9" fill="#1c5d99"/><text x="${X(m.x) - 4}" y="44" font-size="11" fill="#fff">${i + 1}</text></g>`).join('')}
        ${done ? defs.map(d => `<rect x="${X(d.x) - 10}" y="${d.k === 'arc' ? cy + 33 : d.k === 'spatter' ? cy - 66 : cy - 22}" width="${(d.len || 6) * S + 20}" height="${d.k === 'spatter' ? 36 : 44}" fill="none" stroke="${marks.some(m => m.k === d.k && near(d, m)) ? '#2b8a3e' : '#e03131'}" stroke-width="2"/>`).join('') : ''}
        <rect class="hit" x="${ox}" y="30" width="${LEN * S}" height="160" fill="transparent" style="cursor:crosshair"/>`);
      el.querySelector('.hit').onclick = e => { if (done) return; const r = e.target.getBoundingClientRect(), x = Math.round((e.clientX - r.left) / r.width * LEN); marks.push({ x, k: '' }); draw(); list(); };
    };
    const list = () => {
      el.querySelector('.mk').innerHTML = marks.length ? marks.map((m, i) => `<tr><td>${i + 1}</td><td>${m.x} mm</td><td><select data-i="${i}"><option value="">– chọn loại –</option>${Object.keys(DEF).map(k => `<option value="${k}" ${m.k === k ? 'selected' : ''}>${DEF[k][0]} (${DEF[k][1]})</option>`).join('')}</select></td><td><button class="btn sm" data-del="${i}">Xoá</button></td></tr>`).join('') : '<tr><td colspan="4" class="mu">Bấm lên hình tại chỗ thấy khuyết tật để đánh dấu.</td></tr>';
      el.querySelectorAll('.mk select').forEach(s => s.onchange = () => marks[+s.dataset.i].k = s.value);
      el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { marks.splice(+b.dataset.del, 1); draw(); list(); });
    };
    const DEF = K.REPDEF;
    el.innerHTML = `<div class="pic"></div><table class="cc"><tr><th>#</th><th>Vị trí</th><th>Loại khuyết tật</th><th></th></tr><tbody class="mk"></tbody></table>
      <div class="bar"><button class="btn pri sub">Nộp và chấm điểm</button><button class="btn nw">Mẫu mới</button></div><div class="res"></div>`;
    el.querySelector('.nw').onclick = () => { gen(); draw(); list(); el.querySelector('.res').innerHTML = ''; };
    el.querySelector('.sub').onclick = () => {
      done = true; draw();
      const used = new Set(); let hit = 0;
      const rows = defs.slice().sort((a, b) => a.x - b.x).map(d => { const mi = marks.findIndex((m, i) => !used.has(i) && m.k === d.k && near(d, m)); if (mi >= 0) { used.add(mi); hit++; } const c = CR[d.k], ok = c[0] == null ? null : d.sz <= c[0] && c[0] > 0; return { d, found: mi >= 0, ok }; });
      const opt = rows.filter(r => r.d.k === 'excess' && r.ok); // phần nhô trong giới hạn: không bắt buộc ghi
      const need = defs.length - opt.length, hitN = hit - opt.filter(r => r.found).length;
      const fp = marks.length - used.size, score = Math.max(0, Math.round((hitN / need) * 100 - fp * 10));
      const meas = d => d.k === 'undercut' ? `sâu ${String(d.sz).replace('.', ',')} mm, dài ${d.len} mm` : d.k === 'excess' ? `cao ${String(d.sz).replace('.', ',')} mm, dài ${d.len} mm` : d.k === 'crack' ? `dài ${d.sz} mm` : d.k === 'overlap' ? `dài ${d.len} mm` : d.k === 'spore' ? `3 lỗ, Ø ≤ ${String(d.sz).replace('.', ',')} mm` : d.k === 'arc' ? `Ø ${d.sz} mm, ngoài mối hàn` : d.k === 'crater' ? 'cuối đường hàn' : 'rải rác trên tấm';
      el.querySelector('.res').innerHTML = `<h3>Kết quả: ${hitN}/${need} khuyết tật cần ghi đã tìm đúng, ${fp} đánh dấu thừa/sai → điểm <b>${score}/100</b> ${score >= 70 ? '<span class="ok">(đạt – ngưỡng bài tập 70)</span>' : '(chưa đạt – ngưỡng bài tập 70)'}</h3>
        <p class="mu">Khung xanh = đã tìm đúng, khung đỏ = bỏ sót. Tiêu chí dùng trong bài tập là giả định cho luyện tập, không thay tiêu chuẩn dự án.</p>
        <div class="box rp"><h3 style="margin-top:0">BÁO CÁO KIỂM TRA BẰNG MẮT / VISUAL INSPECTION REPORT (bài tập)</h3>
        <p>Mẫu: VT-${String(defs.length * 7 + 3).padStart(3, '0')} · Liên kết giáp mối, dài ${LEN} mm · Mốc A ở đầu trái · Tiêu chuẩn kiểm tra: ISO 17637 · Tiêu chí: bảng bài tập · Dụng cụ: thước hàn GA-0xx, đèn, kính lúp 3× · Độ rọi ≥ 500 lx</p>
        <table class="cc"><tr><th>#</th><th>Vị trí từ A (mm)</th><th>Khuyết tật / Imperfection</th><th>Kích thước</th><th>Tiêu chí</th><th>Kết luận</th><th>Học viên</th></tr>
        ${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.d.x}${r.d.len ? '–' + (r.d.x + r.d.len) : ''}</td><td>${esc(DEF[r.d.k][0])} / ${esc(DEF[r.d.k][1])}</td><td>${meas(r.d)}</td><td>${esc(CR[r.d.k][1])}</td><td>${r.ok == null ? 'Làm sạch' : r.ok ? 'Chấp nhận / Accept' : '<b>Không chấp nhận / Reject</b>'}</td><td>${r.found ? '<span class="ok">tìm thấy</span>' : opt.includes(r) ? 'không bắt buộc' : '<b>bỏ sót</b>'}</td></tr>`).join('')}</table>
        <p><b>Kết luận chung:</b> ${rows.some(r => r.ok === false) ? 'KHÔNG CHẤP NHẬN – lập yêu cầu sửa chữa cho các vị trí "Reject" và kiểm tra lại sau sửa.' : 'Chấp nhận sau khi làm sạch.'}</p>
        <p>Người kiểm tra: ………… Ngày: ………… Chữ ký: …………</p></div><button class="btn pr">In báo cáo</button>`;
      el.querySelector('.pr').onclick = () => { const w = window.open('', '_blank'); if (!w) return; w.document.write(`<html><head><meta charset="utf-8"><title>Báo cáo VT</title><style>body{font:14px sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px 6px}</style></head><body>${el.querySelector('.rp').innerHTML}</body></html>`); w.document.close(); w.print(); };
    };
    gen(); draw(); list();
  });
})();
