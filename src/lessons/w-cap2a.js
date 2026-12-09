/* Widget Cấp 2 (2.1–2.5): bảng đánh giá tình huống dùng chung, trò sắp xếp trình tự dùng chung, rãnh hàn 3D, ký hiệu hàn ISO 2553 / AWS A2.4, tiêu chí ISO 5817 */
(function () {
  const K = KSLesson, esc = K.esc;

  /* ---- Bảng tình huống dùng chung: rows [{q, a, why}], opts = nhãn lựa chọn (mặc định Đạt/Không) ---- */
  K.judge = (el, intro, rows, opts) => {
    opts = opts || ['Đạt / được phép', 'Không'];
    el.innerHTML = (intro ? `<p class="mu">${intro}</p>` : '') + `<table class="cc"><tr><th>#</th><th>Tình huống</th><th>Đánh giá</th><th>Giải thích</th></tr>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.q}</td><td><select data-i="${i}"><option value="">–</option>${opts.map((o, j) => `<option value="${j}">${esc(o)}</option>`).join('')}</select></td><td class="why mu"></td></tr>`).join('')}</table><button class="btn pri ck">Kiểm tra</button> <span class="r"></span>`;
    el.querySelector('.ck').onclick = () => {
      let ok = 0; rows.forEach((r, i) => { const s = el.querySelector(`select[data-i="${i}"]`), tr = s.closest('tr'), g = s.value !== '' && +s.value === r.a; tr.className = g ? 'qzok' : 'qzbad'; tr.querySelector('.why').innerHTML = (g ? '' : `Đáp án: <b>${esc(opts[r.a])}</b>. `) + r.why; if (g) ok++; });
      el.querySelector('.r').innerHTML = `<b>${ok}/${rows.length}</b> đúng`;
    };
  };
  K.JUDGE = {};
  K.widget('judge', (el, o) => { const d = K.JUDGE[o.k]; if (!d) { el.textContent = 'Thiếu dữ liệu ' + o.k; return; } K.judge(el, d.intro, d.rows, d.opts); });

  /* ---- Trò sắp xếp trình tự dùng chung: K.ORDER[k] = {intro, steps[]} ---- */
  K.ORDER = {};
  K.widget('order_game', (el, o) => {
    const d = K.ORDER[o.k], S = d.steps; let n = 0;
    const sh = S.map((s, i) => i).sort(() => Math.random() - .5);
    el.innerHTML = `<p class="mu">${d.intro || 'Bấm các bước theo đúng thứ tự.'}</p><div class="bar ro">${sh.map(i => `<button class="btn sm" data-i="${i}">${esc(S[i])}</button>`).join('')}</div><ol class="ol"></ol><button class="btn rs">Làm lại</button> <span class="r"></span>`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      if (b.disabled) return; const i = +b.dataset.i;
      if (i === n) { n++; b.disabled = true; b.classList.add('pri'); el.querySelector('.ol').insertAdjacentHTML('beforeend', `<li>${esc(S[i])}</li>`); el.querySelector('.r').innerHTML = n === S.length ? '<span class="ok">Đúng trình tự!</span>' : ''; }
      else { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 600); el.querySelector('.r').textContent = `Chưa đúng – bước ${n + 1} là gì?`; }
    });
    el.querySelector('.rs').onclick = () => { n = 0; el.querySelector('.ol').innerHTML = ''; el.querySelector('.r').textContent = ''; el.querySelectorAll('[data-i]').forEach(b => { b.disabled = false; b.classList.remove('pri'); }); };
  });

  /* ---- 2.2 Các dạng rãnh hàn 3D ---- */
  K.widget('groove3d', async (el) => {
    const G = {
      I: ['Rãnh I (vuông, không vát)', 'Tấm mỏng; hàn một hoặc hai phía. Khe hở quyết định độ ngấu.'],
      V: ['Rãnh V một phía', 'Phổ biến nhất cho tấm trung bình. Lượng kim loại đắp tăng nhanh theo chiều dày; dễ biến dạng góc.'],
      X: ['Rãnh X (V hai phía)', 'Tấm dày hàn được hai phía: ít kim loại đắp hơn V, cân bằng biến dạng. Phải khoét gốc phía sau.'],
      HV: ['Rãnh nửa V (vát một mép)', 'Liên kết chữ T, góc giáp mối có ngấu hoàn toàn. Mép không vát dễ không ngấu thành.'],
      K: ['Rãnh K (nửa V hai phía)', 'Chữ T dày hàn hai phía, ngấu hoàn toàn.'],
      U: ['Rãnh U', 'Tấm rất dày: ít kim loại đắp hơn V, cần gia công cơ khí, đắt hơn.'],
      J: ['Rãnh J', 'Như U nhưng một mép; dùng cho chữ T hoặc giáp mối dày.'],
    };
    el.innerHTML = `<div class="bar">${Object.keys(G).map((k, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-k="${k}">${G[k][0]}</button>`).join('')}</div><p class="pd"></p><div class="v"></div>`;
    const S = await K.scene3d(el.querySelector('.v'), { r: 9, az: 0.08, el: 0.3, target: [0, 0.8, 0] }); const T = S.T, L = 5, t = 1.2;
    const ext = (pts, c) => { const s = new T.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach(p => s.lineTo(...p)); const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: L, bevelEnabled: false, curveSegments: 12 }), K.mat(T, c || 0xa3adb8)); m.position.z = -L / 2; return m; };
    const arc = (cx, cy, r, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    const g = 0.08, rf = 0.15, w = 3;
    const build = k => {
      const out = new T.Group(); const R = (pts) => out.add(ext(pts)), Lf = pts => out.add(ext(pts, 0x95a0ab));
      if (k === 'I') { Lf([[-w, 0], [-g, 0], [-g, t], [-w, t]]); R([[g, 0], [w, 0], [w, t], [g, t]]); }
      if (k === 'V') { const o = (t - rf) * Math.tan(Math.PI / 6); Lf([[-w, 0], [-g, 0], [-g, rf], [-g - o, t], [-w, t]]); R([[g, 0], [w, 0], [w, t], [g + o, t], [g, rf]]); }
      if (k === 'X') { const h = (t - rf) / 2, o = h * Math.tan(Math.PI / 6), m = t / 2; Lf([[-w, 0], [-g - o, 0], [-g, m - rf / 2], [-g, m + rf / 2], [-g - o, t], [-w, t]]); R([[g + o, 0], [w, 0], [w, t], [g + o, t], [g, m + rf / 2], [g, m - rf / 2]]); }
      if (k === 'HV' || k === 'K') { // tấm đáy nằm ngang, tấm đứng vát mép dưới
        R([[-w, -t], [w, -t], [w, 0], [-w, 0]]);
        if (k === 'HV') Lf([[-t / 2, 3], [-t / 2, g], [-t / 2 + rf, g], [t / 2, g + t - rf], [t / 2, 3]]);
        else { const h = (t - rf) / 2; Lf([[-t / 2, 3], [-t / 2, g + h], [-rf / 2, g], [rf / 2, g], [t / 2, g + h], [t / 2, 3]]); }
      }
      if (k === 'U' || k === 'J') {
        const Rr = 0.45, a0 = -Math.PI / 2 - Math.asin(g / Rr), fl = Math.tan(Math.PI / 18), top = t - rf - Rr;
        const left = [[-g, rf], ...arc(0, rf + Rr, Rr, a0, -Math.PI, 8).slice(1), [-Rr - top * fl, t]];
        const right = left.map(q => [-q[0], q[1]]);
        if (k === 'U') Lf([[-w, 0], [-g, 0], ...left, [-w, t]]); else Lf([[-w, 0], [-g, 0], [-g, t], [-w, t]]);
        R([[g, 0], [w, 0], [w, t], ...right.slice().reverse()]);
      }
      return out;
    };
    const set = k => { el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('pri', b.dataset.k === k)); S.root.clear(); S.root.add(build(k)); el.querySelector('.pd').innerHTML = `<b>${G[k][0]}</b> – ${G[k][1]}`; };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => set(b.dataset.k)); set('V');
  });

  /* ---- 2.3 Ký hiệu hàn ---- */
  const SYM = { fillet: 'Hàn góc', V: 'Rãnh V', bevel: 'Rãnh nửa V', I: 'Rãnh I', U: 'Rãnh U' };
  function glyph(k, x, y, up) { // up = vẽ phía trên đường chuẩn
    const s = up ? -1 : 1, Y = d => y + s * d;
    switch (k) {
      case 'fillet': return `<path d="M${x} ${y} L${x} ${Y(16)} L${x + 16} ${y} Z" fill="none" stroke="#000" stroke-width="2"/>`;
      case 'V': return `<path d="M${x - 9} ${Y(16)} L${x} ${y} L${x + 9} ${Y(16)}" fill="none" stroke="#000" stroke-width="2"/>`;
      case 'bevel': return `<path d="M${x} ${Y(16)} L${x} ${y} L${x + 11} ${Y(16)}" fill="none" stroke="#000" stroke-width="2"/>`;
      case 'I': return `<path d="M${x - 4} ${y} L${x - 4} ${Y(16)} M${x + 4} ${y} L${x + 4} ${Y(16)}" stroke="#000" stroke-width="2"/>`;
      case 'U': return `<path d="M${x} ${y} L${x} ${Y(7)} M${x - 9} ${Y(16)} Q${x - 9} ${Y(6)} ${x} ${Y(7)} Q${x + 9} ${Y(6)} ${x + 9} ${Y(16)}" fill="none" stroke="#000" stroke-width="2"/>`;
    }
  }
  function symbol(c) { // c: {sys:'ISO'|'AWS', k, side:'arrow'|'other'|'both', size, len, field, round, proc}
    const y = 70, x0 = 110, x1 = 330, sx = 190;
    let o = `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#000" stroke-width="2"/><line x1="${x0}" y1="${y}" x2="40" y2="140" stroke="#000" stroke-width="2"/><path d="M40 140 l4 -14 l8 8 Z" fill="#000"/>`;
    const iso = c.sys === 'ISO';
    if (iso && c.side !== 'both') o += `<line x1="${x0 + 10}" y1="${y + 6}" x2="${x1}" y2="${y + 6}" stroke="#000" stroke-width="1.5" stroke-dasharray="7 4"/>`;
    const sides = c.side === 'both' ? ['arrow', 'other'] : [c.side];
    sides.forEach(sd => {
      const up = iso ? sd === 'arrow' : sd === 'other', yy = iso && !up && c.side !== 'both' ? y + 6 : y;
      o += glyph(c.k, sx, yy, up);
      const ty = up ? yy - 6 : yy + 16;
      const sz = c.k === 'fillet' ? (iso ? 'a' + c.size : String(Math.round(c.size * 1.414))) : (iso ? 's' + c.size : `(${c.size})`);
      o += `<text x="${sx - 12}" y="${ty}" font-size="13" text-anchor="end">${sz}</text>`;
      if (c.len) o += `<text x="${sx + 22}" y="${ty}" font-size="13">${iso ? '3 × 50 (150)' : '50-150'}</text>`;
    });
    if (c.field) o += `<line x1="${x0}" y1="${y}" x2="${x0}" y2="${y - 34}" stroke="#000" stroke-width="2"/><path d="M${x0} ${y - 34} l18 6 l-18 6 Z" fill="#000"/>`;
    if (c.round) o += `<circle cx="${x0}" cy="${y}" r="7" fill="none" stroke="#000" stroke-width="2"/>`;
    if (c.proc) o += `<path d="M${x1} ${y} l12 -10 M${x1} ${y} l12 10" stroke="#000" stroke-width="2"/><text x="${x1 + 16}" y="${y + 5}" font-size="13">${c.proc}</text>`;
    o += `<text x="10" y="20" font-size="12" fill="#666">${iso ? 'ISO 2553 (hệ A): nét liền + nét đứt' : 'AWS A2.4: một đường chuẩn'}</text>`;
    return K.svg(400, 170, o);
  }
  function sketch(c) { // mặt cắt thật: mũi tên chỉ vào phía trên/trái
    const sides = c.side === 'both' ? ['arrow', 'other'] : [c.side];
    let o = '';
    if (c.k === 'fillet') {
      o += `<rect x="60" y="120" width="180" height="22" fill="#a3adb8"/><rect x="140" y="30" width="20" height="90" fill="#95a0ab"/>`;
      if (sides.includes('arrow')) o += `<path d="M140 120 L118 120 L140 98 Z" fill="#d9480f"/>`;
      if (sides.includes('other')) o += `<path d="M160 120 L182 120 L160 98 Z" fill="#d9480f"/>`;
      o += `<line x1="70" y1="70" x2="136" y2="114" stroke="#1c5d99" stroke-width="2"/><path d="M138 116 l-12 -2 l6 -8 Z" fill="#1c5d99"/><text x="20" y="64" font-size="11" fill="#1c5d99">mũi tên</text><text x="76" y="170" font-size="11">phía mũi tên = trái · phía bên kia = phải</text>`;
    } else {
      o += `<rect x="30" y="80" width="113" height="30" fill="#a3adb8"/><rect x="157" y="80" width="113" height="30" fill="#a3adb8"/>`;
      if (sides.includes('arrow')) o += `<path d="M143 80 L157 80 L170 66 L130 66 Z" fill="#d9480f"/>`;
      if (sides.includes('other')) o += `<path d="M143 110 L157 110 L170 124 L130 124 Z" fill="#d9480f"/>`;
      o += `<line x1="80" y1="30" x2="132" y2="64" stroke="#1c5d99" stroke-width="2"/><path d="M134 66 l-12 -2 l6 -8 Z" fill="#1c5d99"/><text x="30" y="26" font-size="11" fill="#1c5d99">mũi tên</text><text x="30" y="160" font-size="11">phía mũi tên = mặt trên · phía bên kia = mặt dưới</text>`;
    }
    return K.svg(300, 180, o);
  }
  K.widget('symbol_builder', (el) => {
    const c = { sys: 'ISO', k: 'fillet', side: 'arrow', size: 5, len: '', field: false, round: false, proc: '' };
    el.innerHTML = `<div class="wgrow"><div><div class="s1"></div><div class="s2"></div></div><div>
      <label class="wgs"><span>Hệ ký hiệu</span><select data-f="sys"><option>ISO</option><option>AWS</option></select></label>
      <label class="wgs"><span>Loại mối hàn</span><select data-f="k">${Object.keys(SYM).map(k => `<option value="${k}">${SYM[k]}</option>`).join('')}</select></label>
      <label class="wgs"><span>Phía hàn</span><select data-f="side"><option value="arrow">Phía mũi tên</option><option value="other">Phía bên kia</option><option value="both">Cả hai phía</option></select></label>
      <label class="wgs"><span>Kích thước (mm)</span><select data-f="size"><option>4</option><option selected>5</option><option>6</option><option>8</option></select></label>
      <label class="wgs"><span>Hàn gián đoạn</span><select data-f="len"><option value="">Liên tục</option><option value="3-150">3 đoạn × 50, bước 150</option></select></label>
      <label class="wgs"><span>Quá trình (đuôi)</span><select data-f="proc"><option value="">–</option><option>111</option><option>135</option><option>141</option></select></label>
      <label class="qzo"><input type="checkbox" data-f="field"> Hàn tại hiện trường (cờ)</label><label class="qzo"><input type="checkbox" data-f="round"> Hàn vòng quanh</label></div></div><p class="out"></p>`;
    const go = () => {
      el.querySelector('.s1').innerHTML = symbol(c); el.querySelector('.s2').innerHTML = sketch(c);
      const iso = c.sys === 'ISO', f = c.k === 'fillet';
      el.querySelector('.out').innerHTML = `<b>Đọc:</b> ${SYM[c.k]}, ${c.side === 'arrow' ? 'phía mũi tên' : c.side === 'other' ? 'phía bên kia' : 'cả hai phía'}; ${f ? (iso ? `chiều cao tính toán a = ${c.size} mm (z ≈ ${Math.round(c.size * 1.414)} mm)` : `cạnh mối hàn ≈ ${Math.round(c.size * 1.414)} mm (AWS ghi cạnh)`) : (iso ? `chiều sâu ngấu s = ${c.size} mm` : `kích thước mối hàn (độ ngấu hiệu dụng) ${c.size} mm`)}${c.len ? '; hàn gián đoạn 3 đoạn dài 50 mm, bước 150 mm' : ''}${c.field ? '; hàn tại hiện trường' : ''}${c.round ? '; hàn vòng quanh' : ''}${c.proc ? `; quá trình ${c.proc}` : ''}.<br><span class="mu">${iso ? 'ISO: ký hiệu đặt trên nét liền = phía mũi tên; đặt về phía nét đứt = phía bên kia. Mối hàn góc ghi a (chiều cao tính toán) hoặc z (cạnh) trước số.' : 'AWS: ký hiệu dưới đường chuẩn = phía mũi tên; trên đường chuẩn = phía bên kia. Mối hàn góc ghi cạnh (leg) bên trái ký hiệu; chiều dài–bước bên phải.'}</span>`;
    };
    el.querySelectorAll('[data-f]').forEach(s => s.onchange = () => { const f = s.dataset.f; c[f] = s.type === 'checkbox' ? s.checked : f === 'size' ? +s.value : s.value; go(); });
    go();
  });
  K.widget('symbol_quiz', (el) => {
    let sc = 0, n = 0;
    el.innerHTML = `<button class="btn pri nx">Ký hiệu ngẫu nhiên</button><div class="q"></div>`;
    el.querySelector('.nx').onclick = () => {
      const c = { sys: Math.random() < .5 ? 'ISO' : 'AWS', k: Object.keys(SYM)[Math.floor(Math.random() * 5)], side: ['arrow', 'other', 'both'][Math.floor(Math.random() * 3)], size: 5, len: '', field: Math.random() < .3, round: false, proc: '' };
      const q = el.querySelector('.q'); q.innerHTML = `<div style="max-width:420px">${symbol(c)}</div><p>Mối hàn nằm ở đâu?</p><div class="bar">${['Phía mũi tên', 'Phía bên kia', 'Cả hai phía'].map((t, i) => `<button class="btn" data-a="${['arrow', 'other', 'both'][i]}">${t}</button>`).join('')}</div><p class="r"></p>`;
      q.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (q.dataset.d) return; q.dataset.d = 1; n++; const ok = b.dataset.a === c.side; if (ok) sc++; b.classList.add(ok ? 'pri' : 'bad'); q.querySelector('.r').innerHTML = `${ok ? '<span class="ok">Đúng.</span>' : 'Chưa đúng.'} ${c.sys === 'ISO' ? 'ISO: nét liền = phía mũi tên.' : 'AWS: dưới đường = phía mũi tên.'} ${c.field ? 'Lá cờ = hàn tại hiện trường.' : ''} Điểm <b>${sc}/${n}</b>`; });
    };
    el.querySelector('.nx').click();
  });

  /* ---- 2.5 Tiêu chí ISO 5817 (một số khuyết tật, t > 3 mm) ---- */
  const L5817 = {
    uc: { n: 'Cháy chân (5011/5012), t > 3 mm', p: 'h = chiều sâu', f: { D: (t) => Math.min(0.2 * t, 1), C: (t) => Math.min(0.1 * t, 0.5), B: (t) => Math.min(0.05 * t, 0.5) }, fs: { D: 'h ≤ 0,2t, tối đa 1 mm', C: 'h ≤ 0,1t, tối đa 0,5 mm', B: 'h ≤ 0,05t, tối đa 0,5 mm' } },
    ex: { n: 'Phần nhô mối giáp mối (502)', p: 'h = chiều cao, b = chiều rộng mối hàn', f: { D: (t, b) => Math.min(1 + 0.25 * b, 10), C: (t, b) => Math.min(1 + 0.15 * b, 7), B: (t, b) => Math.min(1 + 0.1 * b, 5) }, fs: { D: 'h ≤ 1 + 0,25b, tối đa 10 mm', C: 'h ≤ 1 + 0,15b, tối đa 7 mm', B: 'h ≤ 1 + 0,1b, tối đa 5 mm' } },
    pen: { n: 'Ngấu gốc quá mức (504)', p: 'h = chiều cao gốc, b = chiều rộng gốc', f: { D: (t, b) => Math.min(1 + b, 5), C: (t, b) => Math.min(1 + 0.6 * b, 4), B: (t, b) => Math.min(1 + 0.2 * b, 3) }, fs: { D: 'h ≤ 1 + 1,0b, tối đa 5 mm', C: 'h ≤ 1 + 0,6b, tối đa 4 mm', B: 'h ≤ 1 + 0,2b, tối đa 3 mm' } },
    mis: { n: 'Lệch mép tấm (507)', p: 'h = độ lệch', f: { D: (t) => Math.min(0.25 * t, 5), C: (t) => Math.min(0.15 * t, 4), B: (t) => Math.min(0.1 * t, 3) }, fs: { D: 'h ≤ 0,25t, tối đa 5 mm', C: 'h ≤ 0,15t, tối đa 4 mm', B: 'h ≤ 0,1t, tối đa 3 mm' } },
    crack: { n: 'Nứt (100)', p: '–', f: { D: () => -1, C: () => -1, B: () => -1 }, fs: { D: 'không cho phép', C: 'không cho phép', B: 'không cho phép' } },
    ov: { n: 'Chảy tràn (506)', p: 'h = chiều rộng chảy tràn, b = chiều rộng mối hàn', f: { D: (t, b) => 0.2 * b, C: () => -1, B: () => -1 }, fs: { D: 'h ≤ 0,2b', C: 'không cho phép', B: 'không cho phép' } },
  };
  K.widget('iso5817', (el) => {
    let k = 'uc', lv = 'C', t = 12, b = 16, h = 0.6;
    el.innerHTML = `<div class="wgrow"><div class="ctl"><label class="wgs"><span>Khuyết tật</span><select class="kk">${Object.keys(L5817).map(x => `<option value="${x}">${L5817[x].n}</option>`).join('')}</select></label><label class="wgs"><span>Mức chất lượng</span><select class="lv"><option>B</option><option selected>C</option><option>D</option></select></label></div><div class="out box"></div></div>
      <p class="mu">Giới hạn tóm tắt theo ISO 5817 Bảng 1 cho một số khuyết tật thường gặp (t = chiều dày danh nghĩa). Khi dùng thật phải tra bảng gốc bản được hợp đồng chỉ định, có điều kiện kèm theo (vd. "chuyển tiếp êm", giới hạn chiều dài).</p>`;
    const ctl = el.querySelector('.ctl');
    const go = () => {
      const d = L5817[k], lim = d.f[lv](t, b);
      el.querySelector('.out').innerHTML = `<b>${d.n}</b>, mức <b>${lv}</b><br>Công thức: ${d.fs[lv]} (${d.p})<br>` + (lim < 0 ? '<b>Không cho phép ở mức này → loại (reject)</b>' : `Giới hạn với t = ${t}, b = ${b}: <b>${lim.toFixed(2)} mm</b><br>Đo được h = ${h} mm → ${h <= lim + 1e-9 ? '<span class="ok"><b>Chấp nhận</b></span>' : '<b>Không chấp nhận</b>'}`) +
        `<br><span class="mu">So sánh ba mức: B ${d.fs.B}; C ${d.fs.C}; D ${d.fs.D}.</span>`;
    };
    el.querySelector('.kk').onchange = e => { k = e.target.value; go(); }; el.querySelector('.lv').onchange = e => { lv = e.target.value; go(); };
    ctl.append(K.slider('Chiều dày t', 4, 40, 1, t, ' mm', x => { t = x; go(); }));
    ctl.append(K.slider('Chiều rộng b', 2, 30, 1, b, ' mm', x => { b = x; go(); }));
    ctl.append(K.slider('Đo được h', 0, 8, 0.1, h, ' mm', x => { h = x; go(); }));
  });
})();
