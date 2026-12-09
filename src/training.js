/* Trang Đào tạo: khung đào tạo giám sát hàn 3 cấp + liên kết lộ trình đào tạo thợ hàn.
   Dữ liệu ở data/training.js (KS_TRAINING). Tài liệu nguồn CSWIP/IWE và ngân hàng câu hỏi chỉ lưu nội bộ, không đưa lên đây. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = () => window.KS_TRAINING || { levels: {}, gs: {} };
  const MAP = [
    ['Cấp 1', 'Giám sát viên hàn sơ cấp (kiểm tra bằng mắt)', 'CSWIP 3.0', 'AWS CAWI', 'IWI-B'],
    ['Cấp 2', 'Giám sát viên hàn', 'CSWIP 3.1', 'AWS CWI', 'IWI-S'],
    ['Cấp 3', 'Giám sát hàn cao cấp / Trưởng nhóm QC hàn', 'CSWIP 3.2', 'AWS SCWI', 'IWI-C (+ IWE)'],
  ];
  function level(cap) {
    const L = T().levels[cap]; if (!L) return '<p>Không có cấp này.</p>';
    const nb = window.KSLesson ? KSLesson.list(cap).length : 0;
    const tot = L.mods.reduce((s, m) => s + m.gio, 0);
    return `<div class="box"><h2 style="margin-top:0">${esc(L.ten)}</h2>
      <p><b>Thời lượng:</b> ${esc(L.gio)} · <b>Gần tương đương:</b> ${esc(L.tuong_duong)}</p>${nb ? `<p><a class="btn pri" href="#/training/${cap}/${KSLesson.list(cap)[0].ma}">📖 Vào học bài giảng tương tác (${nb} bài)</a></p>` : ''}
      <div class="scroll"><table><tr><th>Mô-đun</th><th>Nội dung</th><th>Mục tiêu – sau mô-đun học viên</th><th>Chủ đề</th><th>Giờ</th></tr>
      ${L.mods.map(m => `<tr><td class="nowrap"><b>${esc(m.ma)}</b></td><td>${esc(m.ten)}${window.KSLesson && KSLesson.has(cap, m.ma) ? `<br><a class="btn sm pri" href="#/training/${cap}/${m.ma}">Học bài ›</a>` : ''}</td><td><ul class="tmt">${m.mt.map(x => `<li>${esc(x)}</li>`).join('')}</ul></td><td class="mu">${m.gs.map(g => `<span title="${esc(T().gs[g] || '')}">${esc(g)}</span>`).join(', ')}</td><td>${m.gio}</td></tr>`).join('')}
      <tr><td></td><td><b>Tổng</b></td><td></td><td></td><td><b>${tot}</b></td></tr></table></div></div>`;
  }
  function html(cap) {
    cap = String(cap || '1');
    const tabs = ['1', '2', '3', 'T'].map(c => `<a class="btn ${c === cap ? 'pri' : ''}" href="#/training/${c}">${c === 'T' ? 'Thợ hàn' : 'Cấp ' + c}</a>`).join('');
    return `<h1>Đào tạo giám sát hàn và thợ hàn</h1>
    <p>Khung đào tạo PHATECO 3 cấp, dựa trên khung kiến thức CSWIP (TWI), AWS CWI và IIW/IWE. Bản v0.2 (08/12/2026); thời lượng và ngưỡng đạt sẽ cập nhật theo thực tế giảng dạy.</p>
    <div class="warn">Chứng nhận nội bộ PHATECO không thay thế chứng chỉ CSWIP, AWS CWI hay IIW. Khoá học giúp chuẩn bị năng lực và ôn thi; chứng chỉ quốc tế do tổ chức cấp tương ứng tổ chức thi.</div>
    <div class="box"><h2 style="margin-top:0">Ba cấp và đối chiếu quốc tế</h2>
      <div class="scroll"><table><tr><th>Cấp PHATECO</th><th>Vai trò</th><th>CSWIP</th><th>AWS (QC1)</th><th>IIW</th></tr>
      ${MAP.map(r => `<tr>${r.map((x, i) => `<td>${i ? esc(x) : '<b>' + esc(x) + '</b>'}</td>`).join('')}</tr>`).join('')}</table></div>
      <p class="mu">Các hệ không tương đương 1–1, bảng chỉ cho biết mức trách nhiệm gần nhất. Dạy song song hệ ISO (ISO 9606, ISO 15614, ISO 5817) và hệ Mỹ (ASME IX, AWS D1.1), cộng quy phạm đăng kiểm (IACS UR W28, DNV, ABS, LR, NK, BV, VR).</p>
      <p><b>Đánh giá cuối khoá:</b> Cấp 1 trắc nghiệm + thực hành VT mẫu tấm/hàn góc; Cấp 2 trắc nghiệm chung + tiêu chuẩn, VT tấm/ống, macro, đọc WPS; Cấp 3 trắc nghiệm, bài viết tình huống, đánh giá hồ sơ WPS/PQR và báo cáo NDT. Đạt ≥ 70% mỗi phần.</p>
    </div>
    <div class="bar">${tabs}</div>
    ${level(cap)}
    ${cap === 'T' ? '' : '<div class="box"><h2 style="margin-top:0">Đào tạo thợ hàn</h2><p>Chương trình và bài giảng tương tác cho thợ hàn SMAW, MIG/MAG, FCAW, TIG và thợ vận hành SAW, lộ trình 1F → 6G: bấm thẻ <a href="#/training/T">Thợ hàn</a>. Lưu đồ khoá học ở <a href="#/">Tổng quan</a>.</p></div>'}
    <div class="box"><h2 style="margin-top:0">Ôn tập trắc nghiệm</h2>
      <p class="mu">${(window.KS_QUIZ || []).length} câu tự soạn theo 3 cấp. Câu hỏi và phương án được xáo mỗi lần làm. Câu dẫn tiêu chuẩn: đối chiếu bản hiện hành.</p>
      <div class="filters"><label class="f"><span>Cấp</span><select id="qzcap">${['1', '2', '3'].map(c => `<option ${c === cap ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      <label class="f"><span>Chủ đề</span><select id="qzgs"><option value="">Tất cả</option>${Object.entries(T().gs).map(([k, v]) => `<option value="${k}">${k} – ${esc(v)}</option>`).join('')}</select></label>
      <label class="f"><span>Số câu</span><select id="qzn"><option>10</option><option selected>20</option><option>40</option><option>60</option></select></label></div>
      <button class="btn pri" id="qzgo">Bắt đầu</button><div id="qzbox"></div></div>
    <p class="mu">Giáo án chi tiết (kèm trang giáo trình nguồn), đề thi chính thức và bộ mẫu VT là tài liệu nội bộ, lưu ở kho tri thức của phòng.</p>`;
  }
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function bind() {
    const go = document.getElementById('qzgo'); if (!go) return;
    go.onclick = () => {
      const cap = +document.getElementById('qzcap').value, gs = document.getElementById('qzgs').value, n = +document.getElementById('qzn').value;
      const pool = shuffle((window.KS_QUIZ || []).filter(q => q[0] === cap && (!gs || q[1] === gs))).slice(0, n);
      const box = document.getElementById('qzbox');
      if (!pool.length) { box.innerHTML = '<p class="mu">Không có câu nào cho lựa chọn này.</p>'; return; }
      const set = pool.map(q => { const o = shuffle(q[3].map((t, i) => ({ t, ok: i === q[4] }))); return { q, o }; });
      box.innerHTML = `<ol class="qz">${set.map((x, i) => `<li data-i="${i}"><p>${esc(x.q[2])} <span class="mu">${esc(x.q[1])}</span></p>${x.o.map((o, j) => `<label class="qzo"><input type="radio" name="qz${i}" value="${j}"> ${'ABCD'[j]}. ${esc(o.t)}</label>`).join('')}</li>`).join('')}</ol><button class="btn pri" id="qzsub">Nộp bài</button> <span id="qzres"></span>`;
      document.getElementById('qzsub').onclick = () => {
        let ok = 0;
        set.forEach((x, i) => {
          const li = box.querySelector(`li[data-i="${i}"]`); const sel = li.querySelector('input:checked');
          li.querySelectorAll('.qzo').forEach((lb, j) => { lb.classList.toggle('qzok', x.o[j].ok); lb.classList.toggle('qzbad', !!sel && +sel.value === j && !x.o[j].ok); });
          if (sel && x.o[+sel.value].ok) ok++;
        });
        const pct = Math.round(ok * 100 / set.length);
        document.getElementById('qzres').innerHTML = `<b>${ok}/${set.length} (${pct}%)</b> – ${pct >= 70 ? 'Đạt ngưỡng 70%' : 'Chưa đạt 70%, ôn thêm các chủ đề sai'}`;
      };
      box.scrollIntoView({ behavior: 'smooth' });
    };
  }
  window.KSTraining = { html, bind };
})();
