/* Widget Cấp 3 (3.1–3.8): lập ITP, rà soát hồ sơ (đánh dấu sai sót), chọn phương pháp NDT */
(function () {
  const K = KSLesson, esc = K.esc;

  /* ---- Lập ITP: chọn mức can thiệp H/W/R/M cho từng hoạt động; đáp án tham khảo có thể nhiều mức ---- */
  K.ITP = {};
  K.widget('itp_builder', (el, o) => {
    const d = K.ITP[o.k], C = { H: 'H – Điểm dừng', W: 'W – Chứng kiến', R: 'R – Xem hồ sơ', M: 'M – Giám sát ngẫu nhiên' };
    el.innerHTML = `<p class="mu">${d.intro}</p><table class="cc"><tr><th>#</th><th>Giai đoạn</th><th>Hoạt động</th><th>Tài liệu / tiêu chí</th><th>Mức can thiệp của chủ đầu tư / đăng kiểm</th><th></th></tr>
      ${d.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.st)}</td><td>${esc(r.act)}</td><td class="mu">${esc(r.doc)}</td><td><select data-i="${i}"><option value="">– chọn –</option>${Object.keys(C).map(c => `<option value="${c}">${C[c]}</option>`).join('')}</select></td><td class="why"></td></tr>`).join('')}</table>
      <div class="bar"><button class="btn pri ck">So với đáp án tham khảo</button> <span class="r"></span></div>
      <p class="mu">H: công việc không được làm tiếp nếu bên kiểm tra vắng mặt hoặc chưa chấp thuận. W: báo trước, bên kiểm tra có thể không đến và công việc vẫn tiếp tục. R: xem xét hồ sơ. M: giám sát theo xác suất. Mức thật do hợp đồng và đăng kiểm quyết định.</p>`;
    el.querySelector('.ck').onclick = () => {
      let ok = 0;
      d.rows.forEach((r, i) => {
        const s = el.querySelector(`select[data-i="${i}"]`), tr = s.closest('tr'), g = r.a.includes(s.value);
        if (g) ok++; tr.className = g ? 'qzok' : 'qzbad';
        tr.querySelector('.why').innerHTML = `${g ? '' : `Tham khảo: <b>${r.a.join(' hoặc ')}</b>. `}${r.why}`;
      });
      el.querySelector('.r').innerHTML = `<b>${ok}/${d.rows.length}</b> khớp đáp án tham khảo`;
    };
  });

  /* ---- Rà soát hồ sơ: bấm vào dòng nghi sai sót, rồi chấm ---- */
  K.REVIEW = {};
  K.widget('doc_review', (el, o) => {
    const d = K.REVIEW[o.k]; let flag = new Set(), done = false;
    const total = d.docs.reduce((n, D) => n + D.rows.filter(r => r[2]).length, 0);
    const draw = () => {
      el.innerHTML = `<p class="mu">${d.intro} Bấm vào dòng bạn cho là <b>sai, thiếu hoặc vượt phạm vi</b> (bấm lại để bỏ), rồi bấm Chấm.</p>
        <div class="rvgrid">${d.docs.map((D, di) => `<div class="rvdoc"><h4>${esc(D.name)}</h4><table class="cc">${D.rows.map((r, ri) => {
          const id = di + ':' + ri, f = flag.has(id), bad = !!r[2];
          const cls = done ? (bad && f ? 'qzok' : bad ? 'qzbad' : f ? 'qzbad' : '') : f ? 'rvf' : '';
          return `<tr class="${cls}" data-id="${id}" style="cursor:pointer"><td>${esc(r[0])}</td><td>${esc(r[1])}${done && bad ? `<div class="mu">⚑ ${d.issues[r[2]]}</div>` : ''}${done && f && !bad ? '<div class="mu">Dòng này không sai.</div>' : ''}</td></tr>`;
        }).join('')}</table></div>`).join('')}</div>
        <div class="bar"><button class="btn pri ck">${done ? 'Làm lại' : 'Chấm'}</button> <span class="r"></span></div>`;
      el.querySelectorAll('tr[data-id]').forEach(tr => tr.onclick = () => { if (done) return; const id = tr.dataset.id; flag.has(id) ? flag.delete(id) : flag.add(id); tr.classList.toggle('rvf'); });
      el.querySelector('.ck').onclick = () => { if (done) { done = false; flag = new Set(); draw(); return; } done = true; draw(); };
      if (done) {
        let hit = 0, fp = 0; d.docs.forEach((D, di) => D.rows.forEach((r, ri) => { const f = flag.has(di + ':' + ri); if (f && r[2]) hit++; if (f && !r[2]) fp++; }));
        el.querySelector('.r').innerHTML = `Tìm đúng <b>${hit}/${total}</b> sai sót, ${fp} đánh dấu nhầm. Xanh = tìm đúng, đỏ = bỏ sót hoặc đánh nhầm.`;
      }
    };
    draw();
  });

  /* ---- Chọn phương pháp NDT theo vật liệu, chiều dày, liên kết, khuyết tật cần tìm ---- */
  K.widget('ndt_select', (el) => {
    const st = { m: 'cs', t: 20, j: 'butt', d: 'planar' };
    const sel = (k, lbl, opts) => `<label class="wgs"><span>${lbl}</span><select data-k="${k}">${Object.entries(opts).map(([v, t]) => `<option value="${v}" ${st[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
    el.innerHTML = `${sel('m', 'Vật liệu', { cs: 'Thép C–Mn / thép hợp kim thấp (sắt từ)', ss: 'Thép không gỉ austenit', al: 'Nhôm' })}
      ${sel('j', 'Liên kết', { butt: 'Giáp mối ngấu hoàn toàn', tee: 'Chữ T ngấu hoàn toàn', fillet: 'Hàn góc' })}
      ${sel('d', 'Khuyết tật cần tìm', { surf: 'Nứt bề mặt', vol: 'Rỗ, xỉ (dạng khối)', planar: 'Không ngấu, nứt bên trong (dạng phẳng)' })}
      <div class="ctl"></div><table class="cc"><tr><th>Phương pháp</th><th>Mức phù hợp</th><th>Lý do</th></tr><tbody class="o"></tbody></table>
      <p class="mu">Đánh giá giản lược để học cách lập luận; giới hạn cụ thể (ví dụ UT theo ISO 17640 áp dụng từ 8 mm, UT thép austenit theo ISO 22825, RT theo ISO 17636) cần đối chiếu bản gốc và specification dự án.</p>`;
    el.querySelector('.ctl').append(K.slider('Chiều dày', 3, 120, 1, st.t, ' mm', v => { st.t = v; calc(); }));
    el.querySelectorAll('select[data-k]').forEach(s => s.onchange = () => { st[s.dataset.k] = s.value; calc(); });
    const calc = () => {
      const { m, t, j, d } = st, R = [];
      const add = (n, s, why) => R.push([n, s, why]);
      add('VT', 3, 'Luôn làm trước mọi phương pháp khác; chỉ thấy bề mặt.');
      if (m === 'cs') add('MT', d === 'surf' ? 3 : 1, d === 'surf' ? 'Tốt nhất cho nứt bề mặt và sát bề mặt trên vật liệu sắt từ.' : 'Chỉ phát hiện bề mặt/sát bề mặt.');
      else add('MT', 0, 'Không dùng được: vật liệu không sắt từ.');
      add('PT', d === 'surf' ? (m === 'cs' ? 2 : 3) : 1, d === 'surf' ? (m === 'cs' ? 'Dùng được; trên thép sắt từ MT thường nhạy hơn với nứt.' : 'Phương pháp bề mặt chính cho vật liệu không sắt từ.') : 'Chỉ khuyết tật hở ra bề mặt.');
      let rt = d === 'vol' ? 3 : d === 'planar' ? 1 : 0, rtw = d === 'vol' ? 'Rất tốt cho rỗ, xỉ; có phim/ảnh lưu hồ sơ.' : d === 'planar' ? 'Khuyết tật phẳng chỉ thấy khi gần song song chùm tia; dễ bỏ sót không ngấu thành.' : 'Không dành cho nứt bề mặt.';
      if (j !== 'butt') { rt = Math.min(rt, 1); rtw += ' Liên kết chữ T/góc: hình học khó chụp, khó đánh giá.'; }
      if (t > 60 && rt) { rt = Math.max(1, rt - 1); rtw += ' Chiều dày lớn: cần nguồn năng lượng cao (Co-60/máy gia tốc), độ nhạy giảm, an toàn bức xạ.'; }
      add('RT', rt, rtw);
      let ut = d === 'planar' ? 3 : d === 'vol' ? 2 : 0, utw = d === 'planar' ? 'Tốt nhất cho khuyết tật phẳng; xác định được chiều sâu, chiều cao.' : d === 'vol' ? 'Phát hiện được nhưng khó phân loại rỗ/xỉ.' : 'Không dành cho nứt bề mặt.';
      if (t < 8) { ut = Math.min(ut, 1); utw += ' Dưới khoảng 8 mm UT thông thường khó áp dụng (đối chiếu ISO 17640).'; }
      if (m === 'ss') { ut = Math.min(ut, 1); utw += ' Hạt thô kim loại hàn austenit gây tán xạ, lệch chùm tia: cần đầu dò sóng dọc góc, quy trình và mẫu chuẩn riêng.'; }
      if (j === 'fillet') { ut = Math.min(ut, 1); utw += ' Hàn góc: UT hạn chế, thường chỉ kiểm tra tấm/vùng ngấu.'; }
      if (t >= 40 && m === 'cs' && d === 'planar') utw += ' Dày lớn: thường thay RT bằng UT/PAUT/TOFD (cần specification cho phép).';
      add('UT', ut, utw);
      add('PAUT / TOFD', m === 'cs' && t >= 6 && j !== 'fillet' && d !== 'surf' ? 3 : d === 'surf' ? 0 : 1, m === 'cs' && t >= 6 && j !== 'fillet' && d !== 'surf' ? 'Ghi dữ liệu, định cỡ tốt; dùng thay RT cho dày lớn khi được chấp thuận (ví dụ ASME Code Case, ISO 13588/10863).' : 'Hạn chế với điều kiện đã chọn.');
      const lv = ['Không dùng', 'Hạn chế', 'Dùng được', 'Phù hợp nhất'], cl = ['qzbad', '', '', 'qzok'];
      el.querySelector('.o').innerHTML = R.map(r => `<tr class="${cl[r[1]]}"><td><b>${r[0]}</b></td><td>${lv[r[1]]}</td><td>${r[2]}</td></tr>`).join('');
    };
  });
})();
