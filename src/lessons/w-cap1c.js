/* Widget cho mô-đun 1.7–1.9: thư viện khuyết tật (mặt cắt), mô phỏng nguyên nhân, khuyết tật 3D, mô phỏng gia nhiệt, thước hàn ảo, điều kiện quan sát, kiểm hạn hiệu chuẩn */
(function () {
  const K = KSLesson, esc = K.esc;

  /* ---------- Thư viện khuyết tật: mặt cắt ngang mối giáp mối vát V ---------- */
  const D = {
    crack: { n: 'Nứt dọc (nứt tâm mối hàn)', en: 'Longitudinal crack', iso: '1011', vt: 'Có, nếu hở ra bề mặt', c: 'Nứt đông đặc (vũng hàn sâu và hẹp, tạp chất S, P), nứt hydro (que ẩm, không gia nhiệt, thép cứng), ứng suất co ngót lớn.', g: 'Hầu như mọi tiêu chuẩn KHÔNG cho phép nứt.' },
    tcrack: { n: 'Nứt ngang', en: 'Transverse crack', iso: '1021', vt: 'Có, nếu hở ra bề mặt', c: 'Thường là nứt hydro (nứt nguội) trong kim loại hàn có độ bền cao; ứng suất dọc trục mối hàn.', g: 'Không cho phép. Có thể xuất hiện muộn (sau 24–48 giờ) nên một số tiêu chuẩn quy định thời gian chờ trước khi kiểm tra.' },
    crater: { n: 'Lõm miệng hàn / nứt miệng hàn', en: 'Crater pipe / crater crack', iso: '2025 / 104', vt: 'Có', c: 'Ngắt hồ quang đột ngột, không điền đầy miệng hàn; kim loại co ngót cuối đường hàn.', g: 'Lõm miệng hàn bị giới hạn; nứt miệng hàn không cho phép.' },
    pore: { n: 'Rỗ khí (bên trong)', en: 'Gas pore / porosity', iso: '2011–2014', vt: 'Không (bên trong) – cần RT/UT', c: 'Mất khí bảo vệ (gió, lưu lượng sai, chụp khí bẩn), que/thuốc ẩm, bề mặt dầu mỡ/gỉ/sơn, hồ quang quá dài.', g: 'Giới hạn theo kích thước và mật độ.' },
    spore: { n: 'Rỗ bề mặt', en: 'Surface pore', iso: '2017', vt: 'Có', c: 'Như rỗ khí nhưng nổi lên bề mặt; thường do gió hoặc bề mặt bẩn.', g: 'Mức chất lượng cao thường không cho phép.' },
    slag: { n: 'Ngậm xỉ', en: 'Slag inclusion', iso: '301', vt: 'Không (bên trong)', c: 'Làm sạch xỉ giữa các lớp kém, rãnh quá hẹp, dòng thấp, profile lớp trước lồi tạo khe kẹt xỉ.', g: 'Giới hạn theo chiều dài.' },
    tung: { n: 'Ngậm vonfram', en: 'Tungsten inclusion', iso: '3041', vt: 'Không – thấy rõ trên phim RT (đốm sáng)', c: 'Điện cực TIG chạm vũng hàn, dòng quá cao so với cỡ điện cực, mài điện cực sai.', g: 'Giới hạn như ngậm chất rắn.' },
    lofs: { n: 'Không ngấu thành (không nóng chảy với mép)', en: 'Lack of sidewall fusion', iso: '4011', vt: 'Không – cần UT', c: 'Dòng thấp, tốc độ nhanh, góc mỏ/que sai, MAG chuyển dịch ngắn mạch, vũng hàn chảy trước hồ quang.', g: 'Mức B, C thường không cho phép.' },
    lop: { n: 'Không ngấu gốc (thiếu ngấu)', en: 'Incomplete root penetration', iso: '402', vt: 'Có, nếu nhìn được mặt gốc', c: 'Khe hở nhỏ, mặt cùn lớn, dòng thấp, que quá to, tốc độ nhanh, lệch mép.', g: 'Mức cao không cho phép; mức D giới hạn ngắn.' },
    undercut: { n: 'Cháy chân', en: 'Undercut', iso: '5011 / 5012', vt: 'Có – đo chiều sâu', c: 'Dòng hoặc điện áp quá cao, tốc độ quá nhanh, góc que sai, dao động không dừng ở mép.', g: 'Giới hạn chiều sâu (vd. vài phần mười mm) – theo tiêu chuẩn chấp nhận.' },
    overlap: { n: 'Chảy tràn', en: 'Overlap', iso: '506', vt: 'Có', c: 'Dòng thấp, tốc độ quá chậm, kim loại lỏng nhiều chảy lên bề mặt nguội (hay gặp ở hàn góc ngang).', g: 'Mức cao không cho phép; chảy tràn che giấu không ngấu ở chân.' },
    excess: { n: 'Phần nhô (độ lồi) quá mức', en: 'Excess weld metal', iso: '502', vt: 'Có – đo chiều cao', c: 'Tốc độ chậm, đắp quá nhiều lớp phủ, que/dây quá to.', g: 'Giới hạn chiều cao theo chiều rộng mối hàn.' },
    underfill: { n: 'Điền không đầy rãnh', en: 'Incompletely filled groove', iso: '511', vt: 'Có', c: 'Thiếu lớp phủ, tốc độ quá nhanh, dừng hàn sớm.', g: 'Giới hạn; mức B thường không cho phép.' },
    excpen: { n: 'Ngấu gốc quá mức', en: 'Excessive penetration', iso: '504', vt: 'Có, ở mặt gốc', c: 'Khe hở lớn, dòng cao, tốc độ chậm khi hàn lót.', g: 'Giới hạn chiều cao gốc.' },
    rootcon: { n: 'Lõm gốc', en: 'Root concavity', iso: '515', vt: 'Có, ở mặt gốc', c: 'Kim loại lỏng ở gốc bị hút lên (hàn trần, khí bảo vệ mặt sau áp lực cao), dòng lót quá cao.', g: 'Giới hạn chiều sâu.' },
    burn: { n: 'Cháy thủng', en: 'Burn through', iso: '510', vt: 'Có', c: 'Khe hở lớn, mặt cùn nhỏ, dòng cao, dừng lâu một chỗ.', g: 'Không cho phép, phải sửa.' },
    misalign: { n: 'Lệch mép', en: 'Linear misalignment', iso: '507', vt: 'Có – đo bằng thước', c: 'Lắp ghép sai, chiều dày hai tấm khác nhau, đính không chắc, biến dạng.', g: 'Giới hạn theo chiều dày (vd. tỷ lệ t, có trị số tối đa).' },
    arc: { n: 'Vết gây hồ quang', en: 'Stray arc / arc strike', iso: '601', vt: 'Có', c: 'Gây hồ quang ngoài rãnh hàn, kẹp mát chạm không chắc, cáp hở.', g: 'Có thể tạo vùng cứng và nứt nhỏ; thường phải mài và kiểm tra MT/PT.' },
    spatter: { n: 'Bắn toé', en: 'Spatter', iso: '602', vt: 'Có', c: 'Hồ quang dài, dòng/áp không phù hợp, khí CO2 100%, thổi lệch hồ quang.', g: 'Thường phải làm sạch trước sơn; có thể che khuyết tật.' },
  };
  const DK = Object.keys(D);
  /* Vẽ mặt cắt với tập khuyết tật s (Set) */
  function xs(s, w) {
    const has = k => s.has(k), mis = has('misalign') ? 10 : 0, bg = 'style="fill:var(--card)"';
    let cap = has('excess') ? 'M160 60 Q200 22 240 60' : has('underfill') ? `M160 60 Q200 74 240 ${60 + mis}` : `M160 60 Q200 46 240 ${60 + mis}`;
    if (has('undercut')) cap = cap.replace('M160 60', 'M162 60');
    const rootY = has('excpen') ? 168 : has('rootcon') ? 132 : 148;
    const root = has('lop') ? `L208 ${130 + mis} L192 130` : has('burn') ? `L204 ${140 + mis} Q200 ${rootY} 196 140` : `L204 ${140 + mis} Q200 ${rootY} 196 140`;
    let o = `<rect x="0" y="0" width="400" height="${w ? 200 : 200}" ${bg}/>
      <path d="M20 60 L160 60 L196 136 L196 140 L20 140 Z" fill="#a3adb8" stroke="#68727c"/>
      <path d="M380 ${60 + mis} L240 ${60 + mis} L204 ${136 + mis} L204 ${140 + mis} L380 ${140 + mis} Z" fill="#a3adb8" stroke="#68727c"/>
      <path d="${cap} L204 ${136 + mis} ${root} L196 136 Z" fill="#e8a06a" stroke="#b5651d"/>
      <path d="M170 64 Q200 56 232 ${64 + mis}" stroke="#b5651d" fill="none" stroke-dasharray="3 3" opacity=".6"/><path d="M180 88 Q200 82 222 ${88 + mis}" stroke="#b5651d" fill="none" stroke-dasharray="3 3" opacity=".6"/>`;
    if (has('lop')) o += `<path d="M196 130 L196 140 M204 ${130 + mis} L204 ${140 + mis}" stroke="#222" stroke-width="2"/>`;
    if (has('burn')) o += `<path d="M190 150 Q186 128 194 116 Q200 110 206 116 Q214 128 210 150 Z" ${bg} stroke="#222"/>`;
    if (has('undercut')) o += `<path d="M150 60 Q156 70 163 60 Z" ${bg} stroke="#222"/><path d="M238 ${60 + mis} Q244 ${69 + mis} 250 ${60 + mis} Z" ${bg} stroke="#222"/>`;
    if (has('overlap')) o += `<path d="M160 60 Q150 50 128 58 Q140 61 160 60 Z" fill="#e8a06a" stroke="#b5651d"/><path d="M130 60 L160 60" stroke="#222" stroke-width="2"/>`;
    if (has('lofs')) o += `<path d="M168 72 L188 116" stroke="#222" stroke-width="3"/>`;
    if (has('slag')) o += `<path d="M206 96 q6 -6 14 -2 q4 6 -2 10 q-8 4 -12 -8 Z" fill="#4a3b2a"/>`;
    if (has('pore')) o += [[190, 80, 4], [210, 92, 3], [198, 104, 3.5], [214, 76, 2.5]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" ${bg} stroke="#222"/>`).join('');
    if (has('spore')) o += `<path d="M214 ${55} a5 5 0 1 0 10 0" ${bg} stroke="#222"/>`;
    if (has('tung')) o += `<circle cx="199" cy="120" r="3" fill="#f8f9fa" stroke="#555"/>`;
    if (has('crack') || has('tcrack')) o += `<path d="M200 52 l3 10 l-4 9 l3 10 l-3 9 l2 8" stroke="#111" stroke-width="2" fill="none"/>`;
    if (has('crater')) o += `<path d="M186 54 Q200 70 214 54" ${bg} stroke="#222"/>`;
    if (has('spatter')) o += [[60, 56], [90, 57], [300, 56], [330, 57], [120, 56]].map(p => `<circle cx="${p[0]}" cy="${p[1] + (p[0] > 200 ? mis : 0)}" r="3" fill="#b5651d"/>`).join('');
    if (has('arc')) o += `<path d="M70 60 q6 6 12 0" ${bg} stroke="#222"/><circle cx="76" cy="60" r="7" fill="none" stroke="#c92a2a" stroke-dasharray="2 2"/>`;
    if (has('misalign')) o += `<path d="M370 60 L390 60 M370 70 L390 70" stroke="#1c5d99"/><text x="300" y="185" font-size="11" fill="#1c5d99">lệch mép</text>`;
    o += `<text x="20" y="190" font-size="11" fill="#666">Mặt cắt ngang – minh hoạ (không theo tỷ lệ)</text>`;
    return K.svg(400, 200, o);
  }

  K.widget('defect_gallery', (el) => {
    el.innerHTML = `<div class="bar dgb">${DK.map(k => `<button class="btn sm" data-k="${k}">${esc(D[k].n)}</button>`).join('')}</div><div class="wgrow"><div class="pic"></div><div class="info"></div></div>
      <hr><b>Tự kiểm tra:</b> <button class="btn sm pri qz1">Hình ngẫu nhiên</button><div class="qzb"></div>`;
    const set = k => {
      el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('pri', b.dataset.k === k)); const d = D[k];
      el.querySelector('.pic').innerHTML = xs(new Set([k]));
      el.querySelector('.info').innerHTML = `<h3 style="margin-top:0">${esc(d.n)}</h3><p><i>${esc(d.en)}</i> · ISO 6520-1: <b>${esc(d.iso)}</b></p><p><b>Phát hiện bằng VT:</b> ${esc(d.vt)}</p><p><b>Nguyên nhân thường gặp:</b> ${esc(d.c)}</p><p><b>Chấp nhận:</b> ${esc(d.g)}</p>`;
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => set(b.dataset.k)); set('undercut');
    let score = 0, n = 0;
    el.querySelector('.qz1').onclick = () => {
      const k = DK[Math.floor(Math.random() * DK.length)], opts = [k]; while (opts.length < 4) { const x = DK[Math.floor(Math.random() * DK.length)]; if (!opts.includes(x) && !(k === 'crack' && x === 'tcrack') && !(k === 'tcrack' && x === 'crack')) opts.push(x); }
      opts.sort(() => Math.random() - .5);
      const box = el.querySelector('.qzb'); box.innerHTML = `<div style="max-width:420px">${xs(new Set([k]))}</div><p>Đây là khuyết tật gì?</p><div class="bar">${opts.map(x => `<button class="btn sm" data-a="${x}">${esc(D[x].n)}</button>`).join('')}</div><p class="r"></p>`;
      box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (box.dataset.done) return; box.dataset.done = 1; n++; const ok = b.dataset.a === k; if (ok) score++; b.classList.add(ok ? 'pri' : 'bad'); box.querySelector('.r').innerHTML = `${ok ? '<span class="ok">Đúng.</span>' : `Chưa đúng – đây là <b>${esc(D[k].n)}</b>.`} Điểm: <b>${score}/${n}</b>`; });
      delete box.dataset.done;
    };
  });

  /* ---------- Mô phỏng nguyên nhân → khuyết tật ---------- */
  K.widget('cause_sim', (el) => {
    const C = [
      ['Dòng điện quá cao', ['undercut', 'excpen', 'burn']], ['Dòng điện quá thấp', ['lofs', 'overlap', 'slag']], ['Tốc độ hàn quá nhanh', ['undercut', 'underfill', 'lofs']],
      ['Tốc độ hàn quá chậm', ['overlap', 'excess']], ['Hồ quang quá dài / điện áp cao', ['undercut', 'pore', 'spatter']], ['Que / thuốc / dây bị ẩm', ['pore', 'crack']],
      ['Gió, mất khí bảo vệ', ['pore', 'spore']], ['Không làm sạch xỉ giữa lớp', ['slag']], ['Khe hở gốc quá lớn', ['excpen', 'burn']],
      ['Khe hở nhỏ / mặt cùn quá lớn', ['lop']], ['Góc que / mỏ hàn sai', ['lofs', 'undercut']], ['Ngắt hồ quang đột ngột', ['crater']],
      ['Bề mặt dầu, gỉ, sơn', ['pore']], ['Lắp ghép sai, đính không chắc', ['misalign']], ['Gây hồ quang ngoài rãnh', ['arc']], ['Điện cực TIG chạm vũng hàn', ['tung']],
    ];
    el.innerHTML = `<p class="mu">Chọn một hoặc vài điều kiện hàn sai, xem khuyết tật có thể xuất hiện. (Mô hình đơn giản hoá để học nguyên nhân – thực tế một khuyết tật có nhiều nguyên nhân kết hợp.)</p>
      <div class="wgrow"><div class="cbx">${C.map((c, i) => `<label class="qzo"><input type="checkbox" data-i="${i}"> ${esc(c[0])}</label>`).join('')}</div><div><div class="pic"></div><ul class="out"></ul></div></div>`;
    const go = () => {
      const s = new Set(); el.querySelectorAll('input:checked').forEach(c => C[c.dataset.i][1].forEach(k => s.add(k)));
      if (s.has('burn')) s.delete('excpen'); if (s.has('excess')) s.delete('underfill');
      el.querySelector('.pic').innerHTML = xs(s);
      el.querySelector('.out').innerHTML = s.size ? [...s].map(k => `<li><b>${esc(D[k].n)}</b> (${esc(D[k].iso)}) – ${esc(D[k].vt.startsWith('Có') ? 'thấy được bằng mắt' : 'nằm bên trong, cần NDT')}</li>`).join('') : '<li class="mu">Chưa chọn điều kiện nào – mối hàn đạt (minh hoạ).</li>';
    };
    el.querySelectorAll('input').forEach(c => c.onchange = go); go();
  });

  /* ---------- Khuyết tật bề mặt trên mẫu 3D ---------- */
  K.widget('defect_3d', async (el) => {
    const v = await K.scene3d(el, { r: 9, az: 0.5, el: 0.7 }); const { T, root } = v;
    const L = 8, gr = new T.Group(); root.add(gr);
    const pl = (x) => { const m = new T.Mesh(new T.BoxGeometry(3, 0.4, L), K.mat(T, 0xb7c0c9)); m.position.set(x, -0.2, 0); gr.add(m); };
    pl(-1.6); pl(1.6);
    /* đường hàn có vảy */
    const beadMat = K.mat(T, 0xc8743a, { m: .55, r: .4 });
    for (let i = 0; i < 40; i++) { const z = -L / 2 + 0.1 + i * (L - 0.2) / 40; if (z > 3.3) break; const s = new T.Mesh(new T.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), beadMat); s.scale.set(1.15, 0.45, 0.5); s.position.set(0, 0, z); gr.add(s); }
    const dark = K.mat(T, 0x222222, { m: .1, r: .9 }), marks = {};
    const add = (k, obj, pos, view) => { gr.add(obj); marks[k] = { pos, view }; };
    /* cháy chân: rãnh tối dọc chân trái */
    const uc = new T.Mesh(new T.BoxGeometry(0.08, 0.03, 1.6), dark); uc.position.set(-0.52, 0.005, -2.4); add('undercut', uc, [-0.52, 0, -2.4], [0.0, 0.9, 4]);
    /* rỗ bề mặt */
    const pg = new T.Group(); [[0.1, -0.6], [-0.12, -0.35], [0.05, -0.1]].forEach(p => { const m = new T.Mesh(new T.CircleGeometry(0.05, 14), dark); m.rotation.x = -Math.PI / 2; m.position.set(p[0], 0.19, p[1]); pg.add(m); }); add('spore', pg, [0, 0.2, -0.35], [0.3, 1.0, 3.5]);
    /* nứt dọc */
    const cp = []; for (let i = 0; i <= 12; i++) cp.push(new T.Vector3((Math.random() - .5) * 0.06, 0.195, 0.6 + i * 0.08));
    const cr = new T.Line(new T.BufferGeometry().setFromPoints(cp), new T.LineBasicMaterial({ color: 0x000000 })); add('crack', cr, [0, 0.2, 1.1], [0.2, 1.2, 3.5]);
    /* bắn toé */
    const sg = new T.Group(); for (let i = 0; i < 14; i++) { const m = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), K.mat(T, 0x6b4a2b)); m.position.set(0.7 + Math.random() * 1.4, 0.01, 1.6 + Math.random() * 1.2); sg.add(m); } add('spatter', sg, [1.3, 0, 2.2], [1.2, 0.9, 4]);
    /* vết gây hồ quang */
    const as = new T.Mesh(new T.CircleGeometry(0.12, 16), K.mat(T, 0x3a3a3a, { r: .9 })); as.rotation.x = -Math.PI / 2; as.position.set(-1.8, 0.004, 0.8); add('arc', as, [-1.8, 0, 0.8], [-1.0, 0.9, 4]);
    /* chảy tràn: phần kim loại phủ lên tấm phải */
    const ov = new T.Mesh(new T.SphereGeometry(0.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), beadMat); ov.scale.set(0.8, 0.25, 1.6); ov.position.set(0.62, 0, -1.2); add('overlap', ov, [0.6, 0, -1.2], [1.2, 0.5, 4]);
    /* lõm miệng hàn ở cuối */
    const cm = new T.Mesh(new T.CircleGeometry(0.15, 18), dark); cm.rotation.x = -Math.PI / 2; cm.position.set(0, 0.12, 3.35); add('crater', cm, [0, 0.1, 3.35], [0, 1.1, 3.5]);
    /* vòng đánh dấu */
    const ring = new T.Mesh(new T.TorusGeometry(0.4, 0.03, 8, 32), new T.MeshBasicMaterial({ color: 0xe03131 })); ring.rotation.x = -Math.PI / 2; ring.visible = false; root.add(ring);
    const bar = document.createElement('div'); bar.className = 'bar';
    bar.innerHTML = Object.keys(marks).map(k => `<button class="btn sm" data-k="${k}">${esc(D[k].n)}</button>`).join('') + '<button class="btn sm" data-k="all">Toàn cảnh</button>';
    const info = document.createElement('p'); info.className = 'mu'; info.textContent = 'Mẫu tấm giáp mối có 7 khuyết tật bề mặt. Bấm tên để khoanh vùng, hoặc tự xoay mẫu để tìm.';
    el.prepend(info); el.prepend(bar);
    bar.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      bar.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b));
      if (b.dataset.k === 'all') { ring.visible = false; v.setView(0.5, 0.7, 9); info.textContent = 'Toàn cảnh mẫu.'; return; }
      const m = marks[b.dataset.k]; ring.visible = true; ring.position.set(m.pos[0], m.pos[1] + 0.02, m.pos[2]); v.setView(m.view[0], m.view[1], m.view[2] + 1.5);
      info.innerHTML = `<b>${esc(D[b.dataset.k].n)}</b> (${esc(D[b.dataset.k].en)}, ISO 6520-1: ${esc(D[b.dataset.k].iso)}) – ${esc(D[b.dataset.k].c)}`;
    });
    v.onTick(t => { if (ring.visible) ring.scale.setScalar(1 + 0.15 * Math.sin(t / 200)); });
  });

  /* ---------- 1.8 Mô phỏng gia nhiệt và đo nhiệt độ ---------- */
  K.widget('preheat_sim', (el) => {
    const dx = 2, N = 201, x0 = 100; // ô 2 mm, x từ −200..200 mm; ô x0 = rãnh hàn
    let T = new Float64Array(N).fill(25), t = 0, heat = false, offAt = null, run = true;
    let th = 25, band = 75, A = 50, req = 100, stick = 100, log = [];
    el.innerHTML = `<div class="wgrow"><div><div class="pic"></div><div class="bar"><button class="btn pri hb">Bật mỏ gia nhiệt</button><button class="btn rs">Làm lại</button><button class="btn ms">Đo và ghi</button></div><p class="rd"></p></div><div class="ctl"><p class="mu">Thời gian mô phỏng chạy nhanh gấp 30 lần thực tế.</p></div></div>
      <table class="cc lg"><tr><th>Thời điểm</th><th>Khoảng cách đo</th><th>Nhiệt kế tiếp xúc</th><th>Bút nhiệt ${stick} °C</th><th>Nhận xét</th></tr></table>`;
    const ctl = el.querySelector('.ctl');
    ctl.append(K.slider('Chiều dày t', 10, 80, 5, th, ' mm', x => { th = x; }));
    ctl.append(K.slider('Vùng nung mỗi bên', 25, 150, 5, band, ' mm', x => { band = x; }));
    ctl.append(K.slider('Điểm đo cách mép rãnh', 0, 150, 5, A, ' mm', x => { A = x; draw(); }));
    ctl.append(K.slider('Gia nhiệt yêu cầu (WPS)', 50, 200, 10, req, ' °C', x => { req = x; }));
    const reqA = () => th <= 50 ? Math.min(4 * th, 50) : 75;
    const step = (dt) => {
      const a = 12, k = 30 / (3.6e6 * th / 1000), q = 0.055 / (3.6e-3 * th); // °C/s khi nung: 0,055 W/mm² chia ρc·t (giản lược)
      const n = new Float64Array(N);
      for (let i = 0; i < N; i++) {
        const l = T[Math.max(0, i - 1)], r = T[Math.min(N - 1, i + 1)];
        let v = T[i] + a * dt * (l - 2 * T[i] + r) / (dx * dx) - k * dt * (T[i] - 25);
        if (heat && Math.abs((i - x0) * dx) <= band) v += q * dt;
        n[i] = v;
      }
      T = n; t += dt;
    };
    const at = mm => { const i = x0 + Math.round(mm / dx); return T[Math.max(0, Math.min(N - 1, i))]; };
    const col = v => { const f = Math.max(0, Math.min(1, (v - 25) / 275)); return `hsl(${220 - 220 * f},80%,${45 + 10 * f}%)`; };
    const draw = () => {
      let cells = ''; for (let i = 0; i < N; i += 2) cells += `<rect x="${20 + i * 2}" y="40" width="4.2" height="50" fill="${col(T[i])}"/>`;
      const xa = 20 + (x0 + A / dx) * 2, Ta = at(A), Tmax = Math.max(...T);
      let pts = ''; for (let i = 0; i < N; i += 2) pts += `${20 + i * 2},${210 - Math.min(300, T[i] - 25) * 0.33} `;
      const ry = 210 - (req - 25) * 0.33;
      el.querySelector('.pic').innerHTML = K.svg(440, 240, `
        <text x="20" y="30" font-size="12">Nhìn từ trên: hai tấm, rãnh hàn ở giữa (màu = nhiệt độ)</text>${cells}
        <rect x="${20 + x0 * 2 - 2}" y="40" width="4" height="50" fill="#222"/>
        ${heat ? `<rect x="${20 + (x0 - band / dx) * 2}" y="34" width="${band / dx * 4}" height="4" fill="#e8590c"/><text x="${20 + x0 * 2 - 30}" y="104" font-size="11" fill="#e8590c">đang nung</text>` : ''}
        <line x1="${xa}" y1="36" x2="${xa}" y2="96" stroke="#000" stroke-width="2"/><circle cx="${xa}" cy="36" r="5" fill="#fff" stroke="#000"/>
        <polyline points="${pts}" fill="none" stroke="#c92a2a" stroke-width="2"/><line x1="20" y1="210" x2="420" y2="210" stroke="#888"/>
        <line x1="20" y1="${ry}" x2="420" y2="${ry}" stroke="#2b8a3e" stroke-dasharray="5 4"/><text x="300" y="${ry - 4}" font-size="11" fill="#2b8a3e">yêu cầu ${req} °C</text>
        <text x="20" y="232" font-size="11">−200 mm</text><text x="${20 + x0 * 2 - 8}" y="232" font-size="11">rãnh</text><text x="370" y="232" font-size="11">+200 mm</text>
        <text x="20" y="122" font-size="11">Biểu đồ nhiệt độ theo khoảng cách (đỉnh ${Math.round(Tmax)} °C)</text>`);
      const eq = Math.ceil(th / 25) * 2 * 60;
      el.querySelector('.rd').innerHTML = `t = <b>${Math.floor(t / 60)} ph ${Math.floor(t % 60)} s</b> · Nhiệt kế tại ${A} mm: <b>${Math.round(Ta)} °C</b> · Bút nhiệt ${stick} °C: <b>${Ta >= stick ? 'CHẢY (≥ ' + stick + ' °C)' : 'không chảy'}</b><br><span class="mu">Vị trí đo theo ISO 13916: ${th <= 50 ? `A = 4t nhưng không quá 50 mm → <b>${reqA()} mm</b>` : '<b>tối thiểu 75 mm</b> (t > 50 mm)'}; đo trên mặt nung cần chờ cân bằng ≈ ${eq / 60} phút (2 phút cho mỗi 25 mm chiều dày).</span>`;
    };
    const loop = () => { if (!run || !document.body.contains(el)) return; for (let i = 0; i < 30; i++) step(0.1); draw(); setTimeout(loop, 100); };
    el.querySelector('.hb').onclick = e => { heat = !heat; e.target.textContent = heat ? 'Tắt mỏ gia nhiệt' : 'Bật mỏ gia nhiệt'; offAt = heat ? null : t; };
    el.querySelector('.rs').onclick = () => { T.fill(25); t = 0; heat = false; offAt = null; el.querySelector('.hb').textContent = 'Bật mỏ gia nhiệt'; el.querySelectorAll('.lg tr.r').forEach(r => r.remove()); };
    el.querySelector('.ms').onclick = () => {
      const Ta = at(A), notes = [], eq = Math.ceil(th / 25) * 2 * 60;
      if (th <= 50 ? A < reqA() - 0.1 || A > 50 : A < 75) notes.push(th <= 50 ? `vị trí đo nên là ${reqA()} mm` : 'phải đo cách ≥ 75 mm');
      if (heat) notes.push('đang nung – tắt mỏ rồi chờ cân bằng');
      else if (offAt != null && t - offAt < eq) notes.push(`mới tắt ${Math.round(t - offAt)} s, chưa đủ ${eq / 60} phút cân bằng (nếu đo mặt nung)`);
      notes.push(Ta >= req ? `<span class="ok">đạt ≥ ${req} °C</span>` : `<b>chưa đạt ${req} °C – không cho hàn</b>`);
      el.querySelector('.lg').insertAdjacentHTML('beforeend', `<tr class="r"><td>${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}</td><td>${A} mm</td><td>${Math.round(Ta)} °C</td><td>${Ta >= stick ? 'chảy' : 'không chảy'}</td><td>${notes.join('; ')}</td></tr>`);
    };
    draw(); loop();
    window.addEventListener('hashchange', () => run = false, { once: true });
  });

  /* ---------- 1.9 Thước hàn ảo ---------- */
  K.widget('gauge_sim', (el) => {
    const S = 14; // px/mm
    const M = { reinf: 'Chiều cao phần nhô mối giáp mối', uc: 'Chiều sâu cháy chân', hilo: 'Lệch mép (hi-lo)' };
    let mode = 'reinf', val = 0, p = 8, score = 0, n = 0;
    el.innerHTML = `<div class="bar">${Object.keys(M).map((k, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-m="${k}">${M[k]}</button>`).join('')}</div>
      <p class="mu">Kéo thanh trượt để đưa kim đo tới khi <b>vừa chạm</b> bề mặt (đèn xanh). Đọc số tại vạch đỏ trên thang (vạch nhỏ 0,5 mm), nhập kết quả rồi bấm Kiểm.</p>
      <div class="pic"></div><div class="ctl"></div><div class="bar"><label>Giá trị đọc được (mm): <input class="inp rv" style="width:90px" inputmode="decimal"></label><button class="btn pri ck">Kiểm</button><button class="btn nx">Mẫu khác</button></div><p class="r"></p>`;
    const sl = K.slider('Kim đo', 0, 8, 0.1, p, '', x => { p = x; draw(); }); sl.querySelector('b').style.visibility = 'hidden'; el.querySelector('.ctl').append(sl);
    const inp = sl.querySelector('input');
    const newV = () => {
      val = mode === 'uc' ? Math.round((0.5 + Math.random() * 1.5) * 2) / 2 : Math.round((1 + Math.random() * 4) * 2) / 2;
      p = mode === 'reinf' ? 8 : 0; inp.value = p; el.querySelector('.rv').value = ''; el.querySelector('.r').textContent = ''; draw();
    };
    const draw = () => {
      const up = mode === 'reinf', y0 = up ? 200 : 90, cx = 230;
      const act = up ? Math.max(p, val) : Math.min(p, val), ok = Math.abs(p - val) < 0.15, tipY = up ? y0 - act * S : y0 + act * S;
      let surf;
      if (up) surf = `<path d="M20 ${y0} L170 ${y0} Q${cx} ${y0 - val * S * 2} 290 ${y0} L500 ${y0} L500 260 L20 260 Z" fill="#a3adb8"/><path d="M170 ${y0} Q${cx} ${y0 - val * S * 2} 290 ${y0} Z" fill="#e8a06a" stroke="#b5651d"/>`;
      else if (mode === 'uc') surf = `<path d="M20 ${y0} L${cx - 16} ${y0} Q${cx} ${y0 + val * S * 2} ${cx + 16} ${y0} L280 ${y0} Q340 ${y0 - 26} 420 ${y0 - 6} L500 ${y0 - 6} L500 260 L20 260 Z" fill="#a3adb8"/><path d="M${cx + 16} ${y0} L280 ${y0} Q340 ${y0 - 26} 420 ${y0 - 6} L420 ${y0} Z" fill="#e8a06a"/><text x="300" y="${y0 + 30}" font-size="12">mối hàn</text>`;
      else surf = `<rect x="20" y="${y0}" width="${cx - 20}" height="${260 - y0}" fill="#a3adb8"/><rect x="${cx}" y="${y0 + val * S}" width="${500 - cx}" height="${260 - y0 - val * S}" fill="#a3adb8"/><path d="M${cx - 10} ${y0} Q${cx + 5} ${y0 - 8} ${cx + 20} ${y0 + val * S}" fill="#e8a06a" stroke="#b5651d"/>`;
      const px = mode === 'hilo' ? cx + 40 : cx;
      const body = up ? `<rect x="110" y="${y0 - 8 * S - 26}" width="240" height="14" fill="#495057"/><rect x="110" y="${y0 - 8 * S - 12}" width="10" height="${8 * S + 12}" fill="#495057"/><rect x="340" y="${y0 - 8 * S - 12}" width="10" height="${8 * S + 12}" fill="#495057"/>`
        : `<rect x="${px - 150}" y="${y0 - 14}" width="158" height="14" fill="#495057"/><rect x="${px - 8}" y="${y0 - 30}" width="16" height="16" fill="#495057"/>`;
      const pin = up ? `<rect x="${px - 3}" y="${y0 - 8 * S - 12}" width="6" height="${tipY - (y0 - 8 * S - 12)}" fill="#868e96"/>` : `<rect x="${px - 3}" y="${y0 - 14}" width="6" height="${tipY - y0 + 14}" fill="#868e96"/>`;
      let ticks = ''; const sx = up ? 375 : px + 70;
      for (let i = 0; i <= 16; i++) { const v = i / 2, y = up ? y0 - v * S : y0 + v * S; if (!up && v > 6) break; ticks += `<line x1="${sx}" y1="${y}" x2="${sx + (i % 2 ? 8 : 14)}" y2="${y}" stroke="#000"/>${i % 2 ? '' : `<text x="${sx + 18}" y="${y + 4}" font-size="11">${v}</text>`}`; }
      el.querySelector('.pic').innerHTML = K.svg(520, 270, `${surf}${body}${pin}
        <rect x="${sx - 4}" y="${up ? y0 - 8 * S - 6 : y0 - 6}" width="44" height="${(up ? 8 : 6) * S + 12}" fill="#f1f3f5" stroke="#495057" opacity=".9"/>${ticks}
        <line x1="${px + 3}" y1="${tipY}" x2="${sx + 14}" y2="${tipY}" stroke="#c92a2a" stroke-width="1.5" stroke-dasharray="${ok ? '' : '3 3'}"/>
        <circle cx="30" cy="22" r="7" fill="${ok ? '#2b8a3e' : '#adb5bd'}"/><text x="42" y="26" font-size="12">${ok ? 'kim vừa chạm bề mặt' : (up ? (p < val ? 'kim bị đội lên – đã chạm, nâng lại một chút' : 'kim chưa chạm') : (p > val ? 'kim đã chạm đáy – không xuống thêm được' : 'kim chưa chạm'))}</text>`);
    };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); sl.querySelector('input').max = mode === 'reinf' ? 8 : 6; newV(); });
    el.querySelector('.nx').onclick = newV;
    el.querySelector('.ck').onclick = () => {
      const r = parseFloat(String(el.querySelector('.rv').value).replace(',', '.')); if (isNaN(r)) return; n++;
      const good = Math.abs(r - val) <= 0.25; if (good) score++;
      el.querySelector('.r').innerHTML = `${good ? '<span class="ok">Đúng</span>' : '<b>Chưa đúng</b>'} – giá trị thật ${String(val).replace('.', ',')} mm. Điểm: <b>${score}/${n}</b>.`;
    };
    newV();
  });

  /* ---------- 1.9 Điều kiện quan sát khi VT ---------- */
  K.widget('view_check', (el) => {
    let d = 400, ang = 45, lx = 300;
    el.innerHTML = `<div class="wgrow"><div class="pic"></div><div class="ctl"></div></div><p class="out"></p>`;
    const ctl = el.querySelector('.ctl');
    const draw = () => {
      const rad = ang * Math.PI / 180, L = 60 + d * 0.25, ex = 200 - L * Math.cos(rad), ey = 200 - L * Math.sin(rad);
      el.querySelector('.pic').innerHTML = K.svg(400, 240, `<rect x="40" y="200" width="320" height="20" fill="#a3adb8"/><path d="M180 200 Q200 190 220 200 Z" fill="#e8a06a"/>
        <line x1="200" y1="198" x2="${ex}" y2="${ey}" stroke="#1c5d99" stroke-dasharray="5 4"/><circle cx="${ex}" cy="${ey}" r="10" fill="#fff" stroke="#000"/><circle cx="${ex + 3 * Math.cos(rad)}" cy="${ey + 3 * Math.sin(rad)}" r="4" fill="#000"/>
        <path d="M${200 - 40} 200 A40 40 0 0 1 ${200 - 40 * Math.cos(rad)} ${200 - 40 * Math.sin(rad)}" fill="none" stroke="#e8590c"/><text x="${150 - 40}" y="192" font-size="12" fill="#e8590c">${ang}°</text>
        <circle cx="340" cy="40" r="${8 + lx / 100}" fill="#ffe066" opacity="${Math.min(1, lx / 800)}"/><text x="290" y="80" font-size="12">${lx} lx</text>
        <text x="${(200 + ex) / 2 + 8}" y="${(200 + ey) / 2}" font-size="12" fill="#1c5d99">${d} mm</text>`);
      const w = [];
      w.push(lx >= 500 ? '<span class="ok">Độ rọi ≥ 500 lx: tốt (khuyến nghị).</span>' : lx >= 350 ? 'Độ rọi đạt mức tối thiểu 350 lx, nên tăng lên 500 lx.' : '<b>Độ rọi dưới 350 lx: không đủ để kiểm tra.</b>');
      w.push(d <= 600 ? '<span class="ok">Khoảng cách mắt – bề mặt ≤ 600 mm: đạt.</span>' : '<b>Khoảng cách quá 600 mm: phải lại gần hoặc dùng gương/kính lúp, nội soi.</b>');
      w.push(ang >= 30 ? '<span class="ok">Góc nhìn ≥ 30° so với bề mặt: đạt.</span>' : '<b>Góc nhìn dưới 30°: dễ bỏ sót cháy chân, rỗ; đổi vị trí hoặc dùng gương.</b>');
      el.querySelector('.out').innerHTML = w.join('<br>') + '<br><span class="mu">Theo ISO 17637 (kiểm tra bằng mắt mối hàn nóng chảy). Kiểm tra lại giá trị theo bản tiêu chuẩn/quy trình VT áp dụng.</span>';
    };
    ctl.append(K.slider('Khoảng cách mắt', 100, 1000, 50, d, ' mm', x => { d = x; draw(); }));
    ctl.append(K.slider('Góc nhìn', 5, 90, 5, ang, '°', x => { ang = x; draw(); }));
    ctl.append(K.slider('Độ rọi', 100, 1500, 50, lx, ' lx', x => { lx = x; draw(); }));
  });

  /* ---------- 1.9 Kiểm hạn hiệu chuẩn dụng cụ ---------- */
  K.widget('cal_check', (el) => {
    const F = [
      ['Thước hàn đa năng GA-012', 'Hạn hiệu chuẩn 30/11/2026', false, 'Đã quá hạn hiệu chuẩn.'],
      ['Nhiệt kế tiếp xúc TC-03', 'Hạn hiệu chuẩn 15/01/2027', true, 'Còn hạn.'],
      ['Ampe kìm AM-07', 'Hạn hiệu chuẩn 01/12/2026', false, 'Đã quá hạn.'],
      ['Máy đo độ rọi LX-01', 'Hạn hiệu chuẩn 10/06/2027', true, 'Còn hạn.'],
      ['Thước cặp CL-05', 'Tem hiệu chuẩn rách, không đọc được', false, 'Không xác định được tình trạng → không dùng, đưa đi xác nhận.'],
      ['Bút đo nhiệt 100 °C', 'Hạn sử dụng 08/2028, nhãn đúng nhiệt độ', true, 'Dùng được (bút nhiệt không hiệu chuẩn, kiểm tra nhãn và hạn dùng).'],
      ['Thước lá thép 300 mm', 'Vạch chia mờ phần đầu 0–20 mm', false, 'Hỏng vạch → không dùng để đo.'],
    ];
    el.innerHTML = `<p class="mu">Ngày kiểm tra: <b>10/12/2026</b>. Bấm chọn các dụng cụ <b>KHÔNG được dùng</b>, rồi bấm Kiểm tra.</p>
      <table class="cc"><tr><th>Dụng cụ</th><th>Tình trạng</th></tr>${F.map((f, i) => `<tr data-i="${i}" style="cursor:pointer"><td>${esc(f[0])}</td><td>${esc(f[1])}</td></tr>`).join('')}</table><button class="btn pri">Kiểm tra</button> <span class="r"></span><ul class="ex"></ul>`;
    const sel = new Set();
    el.querySelectorAll('tr[data-i]').forEach(tr => tr.onclick = () => { const i = +tr.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); tr.classList.toggle('pick', sel.has(i)); });
    el.querySelector('button').onclick = () => {
      let ok = 0; F.forEach((f, i) => { const tr = el.querySelector(`tr[data-i="${i}"]`); tr.classList.toggle('qzok', !f[2]); tr.classList.toggle('qzbad', sel.has(i) && f[2]); if (sel.has(i) === !f[2]) ok++; });
      el.querySelector('.r').innerHTML = `<b>${ok}/${F.length}</b> đúng`;
      el.querySelector('.ex').innerHTML = F.map(f => `<li>${esc(f[0])}: ${esc(f[3])}</li>`).join('');
    };
  });

  K.xsDefect = xs; K.DEFECTS = D;
})();
