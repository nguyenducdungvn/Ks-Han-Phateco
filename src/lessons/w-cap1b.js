/* Widget cho mô-đun 1.4–1.6: sơ đồ động các quá trình hàn, mô phỏng thông số – nhiệt đầu vào, giải mã ký hiệu vật liệu hàn, đối chiếu chứng chỉ vật liệu */
(function () {
  const K = KSLesson, esc = K.esc;

  /* Sơ đồ động các quá trình hàn */
  K.widget('process_anim', (el) => {
    const base = `<rect x="0" y="200" width="520" height="60" fill="#a3adb8"/><path d="M150 200 Q260 238 370 200 Z" fill="#ffb347"/><path d="M60 200 Q100 186 150 200 L150 200 Z" fill="#d9480f"/>
      <path d="M20 200 Q40 178 150 200" fill="#c0581f" stroke="#7a3a12"/><text x="380" y="252" font-size="12">kim loại cơ bản</text><text x="215" y="228" font-size="11">vũng hàn</text><text x="40" y="180" font-size="11">mối hàn đã đông đặc</text>
      <defs><radialGradient id="arc"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></radialGradient></defs>
      <circle cx="260" cy="195" r="26" fill="url(#arc)"><animate attributeName="r" values="22;30;22" dur="0.4s" repeatCount="indefinite"/></circle>`;
    const drops = (x, y0, y1, c) => [0, .25, .5].map(d => `<circle cx="${x}" cy="${y0}" r="4" fill="${c}"><animate attributeName="cy" values="${y0};${y1}" dur="0.75s" begin="${d}s" repeatCount="indefinite"/></circle>`).join('');
    const gas = (x) => [0, .4, .8].map(d => `<path d="M${x - 40} 110 Q${x} 150 ${x - 50} 190" stroke="#74c0fc" stroke-width="3" fill="none" opacity=".7"><animate attributeName="opacity" values=".1;.8;.1" dur="1.2s" begin="${d}s" repeatCount="indefinite"/></path><path d="M${x + 40} 110 Q${x} 150 ${x + 50} 190" stroke="#74c0fc" stroke-width="3" fill="none" opacity=".7"><animate attributeName="opacity" values=".1;.8;.1" dur="1.2s" begin="${d}s" repeatCount="indefinite"/></path>`).join('');
    const P = {
      SMAW: { t: 'Hàn hồ quang tay que bọc thuốc – SMAW / MMA (ISO 4063: 111)', s: `${base}
        <rect x="248" y="20" width="24" height="150" fill="#c9b58a"/><rect x="255" y="10" width="10" height="160" fill="#666"/><text x="282" y="60" font-size="12">que hàn: lõi thép + thuốc bọc</text>
        ${drops(260, 172, 196, '#ff8c42')}<path d="M150 200 L60 200 Q100 188 150 196 Z" fill="#6b5b3e"/><text x="70" y="196" font-size="10" fill="#fff">xỉ</text>
        <path d="M230 160 Q260 130 290 160" stroke="#ccc" stroke-width="6" fill="none" opacity=".6"><animate attributeName="opacity" values=".2;.7;.2" dur="1s" repeatCount="indefinite"/></path><text x="300" y="150" font-size="11">khí do thuốc cháy tạo ra</text>`,
        d: 'Thuốc bọc cháy tạo khí và xỉ bảo vệ vũng hàn, ổn định hồ quang, bổ sung hợp kim. Thiết bị đơn giản, dùng được ngoài trời, mọi tư thế. Năng suất thấp (phải thay que, gõ xỉ). Lỗi đặc trưng: ngậm xỉ, rỗ (que ẩm), vết gây hồ quang.' },
      MAG: { t: 'Hàn bán tự động dây đặc trong khí bảo vệ – MIG/MAG, GMAW (135 / 131)', s: `${base}
        <path d="M225 20 L295 20 L285 150 L235 150 Z" fill="#8a8f96"/><rect x="254" y="20" width="12" height="150" fill="#b87333"/><text x="300" y="60" font-size="12">chụp khí + bép tiếp điện</text><text x="300" y="80" font-size="12">dây hàn cấp liên tục</text>
        ${gas(260)}${drops(260, 172, 196, '#ff8c42')}`,
        d: 'Dây cấp liên tục qua súng hàn, khí (CO2 hoặc Ar + CO2 cho thép = MAG; Ar/He cho nhôm = MIG) bảo vệ vũng hàn. Năng suất cao, không xỉ (dây đặc). Nhạy với gió. Lỗi đặc trưng: rỗ do mất khí, không ngấu thành khi chuyển dịch ngắn mạch dùng sai.' },
      FCAW: { t: 'Hàn bán tự động dây lõi thuốc – FCAW (136 có khí / 114 tự bảo vệ)', s: `${base}
        <path d="M225 20 L295 20 L285 150 L235 150 Z" fill="#8a8f96"/><rect x="252" y="20" width="16" height="150" fill="#b87333"/><rect x="257" y="20" width="6" height="150" fill="#e5c07b"/><text x="300" y="60" font-size="12">dây ống, trong có thuốc</text>
        ${gas(260)}${drops(260, 172, 196, '#ff8c42')}<path d="M150 200 L60 200 Q100 190 150 196 Z" fill="#6b5b3e"/><text x="70" y="196" font-size="10" fill="#fff">xỉ</text>`,
        d: 'Giống MAG nhưng dây là ống chứa thuốc, tạo xỉ mỏng. Rất phổ biến ở nhà máy đóng tàu (hàn tư thế trên đệm sứ). Loại tự bảo vệ không cần khí, dùng ngoài trời. Lỗi đặc trưng: ngậm xỉ, rỗ, dây ẩm.' },
      TIG: { t: 'Hàn hồ quang điện cực vonfram trong khí trơ – TIG / GTAW (141)', s: `${base}
        <path d="M225 20 L295 20 L282 140 L238 140 Z" fill="#8a8f96"/><path d="M256 60 L264 60 L264 165 L260 178 L256 165 Z" fill="#9aa0a6"/><text x="300" y="60" font-size="12">điện cực vonfram (không chảy)</text>
        ${gas(260)}<rect x="120" y="120" width="110" height="6" fill="#b87333" transform="rotate(25 120 120)"/><text x="60" y="110" font-size="12">que bù (đưa tay)</text>`,
        d: 'Hồ quang cháy giữa điện cực vonfram và vật hàn; kim loại bù đưa riêng bằng tay. Khí argon bảo vệ. Mối hàn sạch, đẹp, kiểm soát tốt – dùng cho lớp lót ống, thép không gỉ, nhôm, tấm mỏng. Năng suất thấp, nhạy gió. Lỗi đặc trưng: ngậm vonfram, oxy hoá mặt gốc (inox không có khí bảo vệ mặt sau).' },
      SAW: { t: 'Hàn hồ quang chìm – SAW (121)', s: `${base}
        <path d="M150 196 L380 196 L350 150 L180 150 Z" fill="#c9b58a"/><text x="390" y="165" font-size="12">thuốc hàn dạng hạt phủ kín hồ quang</text>
        <rect x="254" y="10" width="12" height="150" fill="#b87333"/><rect x="230" y="20" width="60" height="40" fill="#8a8f96"/><text x="300" y="40" font-size="12">đầu hàn tự động</text>
        <path d="M60 200 L150 200 Q100 186 60 196 Z" fill="#6b5b3e"/><text x="70" y="196" font-size="10" fill="#fff">xỉ</text>
        <polygon points="430,120 470,120 470,112 490,125 470,138 470,130 430,130" fill="#1c5d99"><animate attributeName="opacity" values=".3;1;.3" dur="1.5s" repeatCount="indefinite"/></polygon><text x="420" y="105" font-size="11">hướng di chuyển</text>`,
        d: 'Hồ quang cháy dưới lớp thuốc hạt nên không nhìn thấy, không có tia hồ quang. Đầu hàn chạy trên xe/khung tự động. Năng suất đắp rất cao, chất lượng ổn định, chủ yếu tư thế sấp và góc ngang. Lỗi đặc trưng: nứt đông đặc (vũng hàn sâu, hẹp), ngậm xỉ giữa các lớp, rỗ do thuốc ẩm.' },
    };
    el.innerHTML = `<div class="bar">${Object.keys(P).map((k, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-k="${k}">${k}</button>`).join('')}</div><h3 class="pt"></h3><div class="pic"></div><p class="pd"></p>`;
    const set = k => { el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('pri', b.dataset.k === k)); el.querySelector('.pt').textContent = P[k].t; el.querySelector('.pic').innerHTML = K.svg(520, 260, P[k].s); el.querySelector('.pd').textContent = P[k].d; };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => set(b.dataset.k)); set('SMAW');
  });

  /* Mô phỏng định tính thông số → hình dạng mối hàn + năng lượng hồ quang / nhiệt đầu vào */
  K.widget('params_sim', (el) => {
    const kf = { SMAW: 0.8, MAG: 0.8, FCAW: 0.8, TIG: 0.6, SAW: 1.0 };
    let pr = 'MAG', I = 220, U = 25, v = 300;
    el.innerHTML = `<div class="wgrow"><div class="pic"></div><div class="ctl"><label class="wgs"><span>Quá trình</span><select>${Object.keys(kf).map(k => `<option ${k === pr ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div></div><p class="out"></p>`;
    const ctl = el.querySelector('.ctl');
    const draw = () => {
      const Q = U * I * 60 / (1000 * v), H = kf[pr] * Q; // kJ/mm
      const pen = Math.min(70, 8 + I * 0.16 - (v - 300) * 0.01), wid = Math.min(220, 40 + Q * 70 + U * 1.2), hgt = Math.max(4, Math.min(40, 12 + (I / v) * 20 - (U - 25) * 1.2));
      const cx = 200, y = 120;
      el.querySelector('.pic').innerHTML = K.svg(400, 230, `<rect x="0" y="${y}" width="400" height="110" fill="#a3adb8"/>
        <path d="M${cx - wid / 2} ${y} Q${cx} ${y + pen * 2} ${cx + wid / 2} ${y} Z" fill="#ffb347" opacity=".85"/>
        <path d="M${cx - wid / 2} ${y} Q${cx} ${y - hgt * 2} ${cx + wid / 2} ${y} Z" fill="#d9480f"/>
        <path d="M${cx - wid / 2 - 22} ${y} Q${cx} ${y + pen * 2 + 26} ${cx + wid / 2 + 22} ${y}" stroke="#1c5d99" stroke-dasharray="4 3" fill="none"/>
        <text x="8" y="${y + 104}" font-size="11">mặt cắt ngang (minh hoạ định tính)</text><text x="${cx + wid / 2 + 26}" y="${y + 30}" font-size="11" fill="#1c5d99">HAZ</text>`);
      const w = [];
      if (v > 520) w.push('Tốc độ quá nhanh → mối hàn hẹp, dễ <b>cháy chân</b>, thiếu ngấu.');
      if (v < 160) w.push('Tốc độ quá chậm → mối hàn to, nhiệt đầu vào cao, dễ <b>chảy tràn</b>, HAZ rộng, biến dạng lớn.');
      if (I > 320 && pr !== 'SAW') w.push('Dòng cao → ngấu sâu, dễ <b>cháy chân, cháy thủng</b> (tấm mỏng).');
      if (I < 120) w.push('Dòng thấp → nguy cơ <b>không ngấu</b>, chảy tràn.');
      if (U > 32) w.push('Điện áp cao (hồ quang dài) → mối hàn rộng, bắn toé, <b>rỗ</b>.');
      el.querySelector('.out').innerHTML = `Năng lượng hồ quang Q = U × I × 60 / (1000 × v) = <b>${Q.toFixed(2)} kJ/mm</b>; hệ số hiệu suất k = ${kf[pr]} (${pr}) → nhiệt đầu vào HI = k × Q = <b>${H.toFixed(2)} kJ/mm</b>.<br>${w.join('<br>') || '<span class="ok">Thông số cân đối (minh hoạ). Giá trị thật theo WPS.</span>'}`;
    };
    el.querySelector('select').onchange = e => { pr = e.target.value; draw(); };
    ctl.append(K.slider('Dòng I', 60, 600, 10, I, ' A', x => { I = x; draw(); }));
    ctl.append(K.slider('Điện áp U', 15, 40, 0.5, U, ' V', x => { U = x; draw(); }));
    ctl.append(K.slider('Tốc độ v', 80, 800, 10, v, ' mm/ph', x => { v = x; draw(); }));
  });

  /* Giải mã ký hiệu vật liệu hàn AWS */
  K.widget('consumable_decoder', (el) => {
    const coat = { '10': 'cellulose natri – DCEP; hàn lót ống xuống dốc, ngấu sâu', '11': 'cellulose kali – AC hoặc DCEP', '12': 'rutile natri – AC hoặc DCEN', '13': 'rutile kali – AC/DC; dễ hàn, xỉ dễ bong', '14': 'rutile + bột sắt – AC/DC', '15': 'bazơ ít hydro natri – DCEP', '16': 'bazơ ít hydro kali – AC hoặc DCEP', '18': 'bazơ ít hydro kali + bột sắt – AC hoặc DCEP; phổ biến nhất cho kết cấu', '19': 'oxit sắt – rutile kali – AC/DC', '20': 'oxit sắt cao – AC/DC', '24': 'rutile + bột sắt – AC/DC, năng suất cao', '27': 'oxit sắt + bột sắt – AC/DC', '28': 'bazơ ít hydro kali + bột sắt – AC/DCEP (sấp, góc ngang)', '48': 'bazơ ít hydro + bột sắt – AC/DCEP, có hàn đứng xuống' };
    const pos = { '1': 'mọi tư thế (trừ một số loại hạn chế đứng xuống)', '2': 'sấp và góc ngang', '4': 'sấp, ngang, trần, đứng xuống' };
    const dec = s => {
      s = s.toUpperCase().replace(/\s/g, ''); let m;
      if ((m = s.match(/^E(\d{2})(\d)(\d)(-1)?(M)?(H\d+)?(R)?$/))) {
        const yz = m[2] + m[3];
        return [`<b>AWS A5.1</b> (que hàn tay thép cacbon) – ${esc(s)}`, `E = que hàn (electrode)`, `${m[1]} = độ bền kéo tối thiểu ${m[1]} ksi (≈ ${Math.round(m[1] * 6.895)} MPa)`, `${m[2]} = tư thế: ${pos[m[2]] || 'xem tiêu chuẩn'}`, `${m[2]}${m[3]} = loại thuốc bọc và dòng điện: ${coat[yz] || 'xem bảng tiêu chuẩn'}`, m[4] ? '-1 = yêu cầu độ dai va đập cao hơn' : '', m[5] ? 'M = loại đáp ứng yêu cầu quân sự (độ ẩm, va đập…)' : '', m[6] ? `${m[6]} = hydro khuếch tán tối đa ${m[6].slice(1)} ml/100 g kim loại hàn` : '', m[7] ? 'R = chống hút ẩm (đạt thử độ ẩm sau phơi)' : ''].filter(Boolean);
      }
      if ((m = s.match(/^ER(\d{2})S-?(\w+)$/))) return [`<b>AWS A5.18</b> (dây/que đặc MIG-MAG, TIG cho thép cacbon) – ${esc(s)}`, 'ER = dùng làm điện cực (E) hoặc que bù (R)', `${m[1]} = độ bền kéo tối thiểu ${m[1]} ksi`, 'S = dây đặc (solid)', `${m[2]} = nhóm thành phần hoá (vd. 6: Mn, Si cao hơn, khử oxy tốt – dùng cho thép hơi bẩn/gỉ)`];
      if ((m = s.match(/^E(\d)(\d)T-?(\d+)([CM])?(J)?(-?H\d+)?$/))) return [`<b>AWS A5.20</b> (dây lõi thuốc thép cacbon) – ${esc(s)}`, `${m[1]} = độ bền kéo tối thiểu ${m[1]}0 ksi`, `${m[2]} = tư thế: ${m[2] === '1' ? 'mọi tư thế' : 'sấp và ngang'}`, 'T = dây ống lõi thuốc (tubular)', `${m[3]} = nhóm tính năng sử dụng (vd. 1: rutile có khí, nhiều lớp)`, m[4] ? `${m[4]} = khí bảo vệ: ${m[4] === 'C' ? '100% CO2' : 'hỗn hợp Ar + CO2 (75–80% Ar)'}` : 'không ghi khí = xem tiêu chuẩn (một số loại tự bảo vệ)', m[5] ? 'J = va đập đạt ở nhiệt độ thấp hơn (−40 °F)' : '', m[6] ? `${m[6].replace('-', '')} = giới hạn hydro khuếch tán` : ''].filter(Boolean);
      return ['Chưa nhận dạng được. Thử: E7018, E7018-1 H4R, E6013, E6010, ER70S-6, E71T-1C'];
    };
    el.innerHTML = `<div class="bar">${['E7018', 'E7018-1H4R', 'E6013', 'E6010', 'ER70S-6', 'E71T-1C'].map(x => `<button class="btn sm" data-x="${x}">${x}</button>`).join('')}</div><label class="wgs"><span>Ký hiệu</span><input class="inp" value="E7018"></label><ul class="out"></ul><p class="mu">Ký hiệu ISO tương đương (ISO 2560, ISO 14341, ISO 17632) có cấu trúc khác; khi đọc chứng chỉ phải xem đúng tiêu chuẩn được ghi.</p>`;
    const inp = el.querySelector('.inp'), go = () => el.querySelector('.out').innerHTML = dec(inp.value).map(x => `<li>${x}</li>`).join('');
    inp.oninput = go; el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { inp.value = b.dataset.x; go(); }); go();
  });

  /* Đối chiếu chứng chỉ vật liệu với dấu trên tấm: tìm chỗ sai */
  K.widget('cert_check', (el) => {
    const F = [
      ['Tiêu chuẩn / mác', 'Thép tàu cấp AH36', 'AH36', true],
      ['Số mẻ (heat no.)', 'H-23817', 'H-23871', false],
      ['Chiều dày', '16 mm', '16 mm', true],
      ['Kích thước tấm', '2000 × 6000', '2000 × 6000', true],
      ['Loại chứng chỉ', 'EN 10204 3.2 (yêu cầu của hợp đồng)', 'EN 10204 3.1', false],
      ['Va đập Charpy', 'yêu cầu ở 0 °C', 'thử ở +20 °C', false],
      ['Dấu nhà sản xuất', 'có', 'có', true],
    ];
    el.innerHTML = `<p class="mu">Cột trái: yêu cầu / dấu đóng trên tấm. Cột phải: nội dung chứng chỉ nhà máy (giả định). Bấm vào dòng mà bạn cho là <b>không khớp</b>, rồi bấm Kiểm tra.</p>
      <table class="cc"><tr><th>Mục</th><th>Yêu cầu / dấu trên tấm</th><th>Chứng chỉ</th></tr>${F.map((f, i) => `<tr data-i="${i}" style="cursor:pointer"><td>${esc(f[0])}</td><td>${esc(f[1])}</td><td>${esc(f[2])}</td></tr>`).join('')}</table>
      <button class="btn pri">Kiểm tra</button> <span class="r"></span><p class="ex mu"></p>`;
    const sel = new Set();
    el.querySelectorAll('tr[data-i]').forEach(tr => tr.onclick = () => { const i = +tr.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); tr.classList.toggle('pick', sel.has(i)); });
    el.querySelector('button').onclick = () => {
      let ok = 0; F.forEach((f, i) => { const tr = el.querySelector(`tr[data-i="${i}"]`); const good = sel.has(i) === !f[3]; tr.classList.toggle('qzok', !f[3]); tr.classList.toggle('qzbad', sel.has(i) && f[3]); if (good) ok++; });
      el.querySelector('.r').innerHTML = `<b>${ok}/${F.length}</b> dòng đánh giá đúng`;
      el.querySelector('.ex').innerHTML = 'Ba điểm không khớp: số mẻ đảo chữ số (23817 ≠ 23871) → không truy được; loại chứng chỉ 3.1 trong khi hợp đồng yêu cầu 3.2; nhiệt độ thử va đập không đúng yêu cầu. Xử lý: <b>cách ly tấm, ghi nhận, báo cáo</b>; chưa đưa vào sản xuất tới khi được giải quyết.';
    };
  });
})();
