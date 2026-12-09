/* Bài giảng Cấp 1 – mô-đun 1.4 đến 1.6 */
(function () {
  const A = (cap, b) => KSLesson.add(cap, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  A(1, {
    ma: '1.4', ten: 'Nhập môn quá trình hàn (SMAW, GMAW/FCAW, GTAW, SAW)', gio: 2,
    muc_tieu: ['Nhận biết 5 quá trình hàn thông dụng tại xưởng, số hiệu ISO 4063 và tên AWS', 'Nêu ưu nhược và lỗi đặc trưng của từng quá trình', 'Hiểu ảnh hưởng định tính của dòng, áp, tốc độ đến mối hàn; tính được năng lượng hồ quang'],
    phan: [
      { h: 'Hàn hồ quang là gì?', html: `
        <p>Hồ quang điện là dòng điện phóng qua khí bị ion hoá giữa điện cực và vật hàn, nhiệt độ rất cao làm nóng chảy kim loại tạo <b>vũng hàn</b>. Kim loại lỏng phải được <b>bảo vệ khỏi không khí</b> (oxy, nitơ, hơi ẩm) bằng khí, xỉ hoặc thuốc; nếu không mối hàn sẽ rỗ, giòn.</p>
        <p>Các quá trình khác nhau ở: loại điện cực (nóng chảy hay không), cách bảo vệ, mức tự động hoá.</p>` },
      { h: 'Năm quá trình thông dụng', html: `${wg('process_anim')}
        <table><tr><th>ISO 4063</th><th>AWS</th><th>Tên thường gọi</th><th>Bảo vệ</th><th>Mức tự động</th></tr>
        <tr><td>111</td><td>SMAW</td><td>Hàn que (MMA)</td><td>Thuốc bọc → khí + xỉ</td><td>Tay</td></tr>
        <tr><td>135 / 131</td><td>GMAW</td><td>MAG / MIG</td><td>Khí</td><td>Bán tự động</td></tr>
        <tr><td>136 / 114</td><td>FCAW</td><td>Dây lõi thuốc</td><td>Khí + xỉ / chỉ thuốc</td><td>Bán tự động</td></tr>
        <tr><td>141</td><td>GTAW</td><td>TIG</td><td>Khí trơ</td><td>Tay</td></tr>
        <tr><td>121</td><td>SAW</td><td>Hồ quang chìm</td><td>Thuốc hạt</td><td>Tự động / cơ khí hoá</td></tr></table>` },
      { h: 'Dòng điện, điện áp, tốc độ và nhiệt đầu vào', html: `
        <ul><li><b>Dòng điện I</b> chủ yếu quyết định <b>độ ngấu</b> và lượng kim loại đắp.</li>
        <li><b>Điện áp U</b> (chiều dài hồ quang) chủ yếu quyết định <b>chiều rộng</b> mối hàn.</li>
        <li><b>Tốc độ hàn v</b> quyết định kích thước mối hàn và lượng nhiệt đưa vào mỗi mm.</li></ul>
        <p><b>Năng lượng hồ quang</b> Q (kJ/mm) = U × I × 60 / (1000 × v), với v tính bằng mm/phút. <b>Nhiệt đầu vào</b> HI = k × Q, k là hệ số hiệu suất nhiệt của quá trình (SAW 1,0; SMAW, MAG, FCAW 0,8; TIG 0,6 – theo EN 1011-1 / ISO/TR 17671-1). Nhiều WPS giới hạn nhiệt đầu vào khi có yêu cầu va đập.</p>
        ${wg('params_sim')}
        <div class="callout">Ví dụ: U = 25 V, I = 200 A, v = 300 mm/ph → Q = 25 × 200 × 60 / (1000 × 300) = <b>1,0 kJ/mm</b>; với MAG HI = 0,8 kJ/mm.</div>` },
      { h: 'Dòng một chiều, xoay chiều và cực tính', html: `
        <p><b>DCEP</b> (điện cực dương, DC+): ngấu sâu hơn với que hàn, dùng cho que bazơ, MAG. <b>DCEN</b> (điện cực âm, DC−): TIG thép, thép không gỉ (điện cực ít nóng). <b>AC</b>: TIG nhôm (phá màng oxit), giảm thổi lệch hồ quang khi hàn que.</p>
        <p><b>Thổi lệch hồ quang</b> (arc blow) xảy ra với DC do từ trường không cân bằng: hồ quang bị đẩy lệch, gây không ngấu, rỗ. Khắc phục: đổi vị trí kẹp mát, nghiêng que, hàn về phía đã hàn, dùng AC.</p>` },
    ],
    ghi_nho: ['111 = SMAW, 135 = MAG, 136 = FCAW có khí, 141 = TIG, 121 = SAW.', 'Dòng → độ ngấu; áp → chiều rộng; tốc độ → kích thước và nhiệt.', 'Q = U·I·60/(1000·v); HI = k·Q.'],
    kiem_tra: [
      ['Quá trình nào dùng điện cực không nóng chảy?', ['SMAW', 'MAG', 'TIG', 'SAW'], 2],
      ['Quá trình nào nhạy với gió nhất?', ['MAG/TIG', 'SMAW', 'SAW', 'Như nhau'], 0],
      ['U = 30 V, I = 300 A, v = 600 mm/ph. Q =', ['0,5 kJ/mm', '0,9 kJ/mm', '1,5 kJ/mm', '9 kJ/mm'], 1],
      ['Tăng điện áp chủ yếu làm mối hàn:', ['Ngấu sâu hơn nhiều', 'Rộng hơn', 'Hẹp hơn', 'Không đổi'], 1],
    ],
    nguon: 'CSWIP 3.0 Section 5 (VWI-05); IWE 1.04–1.10; ISO 4063 (số hiệu quá trình); EN 1011-1 / ISO/TR 17671-1 (hệ số k).',
  });

  A(1, {
    ma: '1.5', ten: 'Vật liệu hàn: nhận biết, bảo quản và sấy', gio: 2,
    muc_tieu: ['Đọc được ký hiệu que, dây thông dụng theo AWS', 'Biết vì sao phải sấy, giữ nhiệt que bazơ', 'Kiểm tra được việc bảo quản và cấp phát vật liệu hàn tại xưởng'],
    phan: [
      { h: 'Các loại vật liệu hàn', html: `
        <ul><li><b>Que hàn bọc thuốc</b> (SMAW): lõi thép + thuốc bọc. Ba nhóm thuốc chính: <b>cellulose</b> (ngấu sâu, nhiều hydro, hàn lót ống), <b>rutile</b> (dễ hàn, đẹp, dùng thông dụng), <b>bazơ ít hydro</b> (cơ tính và độ dai tốt, dùng cho kết cấu quan trọng, phải sấy).</li>
        <li><b>Dây đặc</b> (MIG/MAG, SAW) và <b>que bù TIG</b>.</li>
        <li><b>Dây lõi thuốc</b> (FCAW).</li>
        <li><b>Thuốc hàn SAW</b>: nóng chảy (fused) hoặc thiêu kết (agglomerated).</li>
        <li><b>Khí bảo vệ</b>: Ar, CO2, hỗn hợp Ar + CO2, He (phân loại ISO 14175).</li>
        <li><b>Điện cực vonfram</b> (TIG) và <b>đệm sứ</b>.</li></ul>` },
      { h: 'Đọc ký hiệu', html: `<p>Nhập hoặc chọn ký hiệu để xem giải nghĩa:</p>${wg('consumable_decoder')}
        <p>Trên nhãn hộp cần đối chiếu: <b>phân loại</b> (đúng WPS), <b>đường kính</b>, <b>số lô</b>, nhà sản xuất, hạn dùng; với dự án đăng kiểm, vật liệu hàn phải nằm trong danh mục được đăng kiểm phê duyệt.</p>` },
      { h: 'Hydro và việc sấy que', html: `
        <p>Hơi ẩm trong thuốc bọc phân huỷ trong hồ quang thành <b>hydro</b>, khuếch tán vào mối hàn. Hydro cùng với tổ chức cứng ở vùng ảnh hưởng nhiệt và ứng suất kéo gây <b>nứt nguội (nứt hydro)</b> – có thể xuất hiện nhiều giờ sau khi hàn.</p>
        <ul><li>Que <b>bazơ</b> được sấy ở nhiệt độ và thời gian <b>theo hướng dẫn nhà sản xuất</b>, sau đó giữ trong <b>lò giữ nhiệt</b> và mang ra vị trí hàn bằng <b>ống giữ nhiệt</b> (quiver).</li>
        <li>Que để ngoài quá thời gian cho phép phải xử lý theo quy định (sấy lại có giới hạn số lần, hoặc loại bỏ).</li>
        <li>Que <b>hút chân không</b> còn nguyên bao bì thường dùng được không cần sấy trong thời gian ghi trên bao bì sau khi mở.</li>
        <li>Que <b>cellulose</b> cần một lượng ẩm nhất định để làm việc: <b>không sấy</b> như que bazơ.</li>
        <li>Thuốc SAW, dây lõi thuốc cũng phải giữ khô theo hướng dẫn.</li></ul>
        <div class="callout warnc">Dấu hiệu cần loại que: thuốc bọc bong, nứt, ẩm, gỉ lõi, que cong. Que rơi xuống nền ướt: thu hồi.</div>` },
      { h: 'Kho và cấp phát', html: `
        <p>Kho vật liệu hàn cần khô, thông thoáng, có giá kê, xếp theo loại và lô, nhập trước xuất trước. Sổ cấp phát ghi: loại, lô, số lượng, người nhận, vị trí sử dụng – giúp truy xuất khi có sự cố. Giám sát viên kiểm tra lò sấy có nhiệt kế và sổ ghi nhiệt độ.</p>` },
    ],
    ghi_nho: ['E7018: 70 ksi, mọi tư thế, bazơ ít hydro bột sắt.', 'Que bazơ: sấy → lò giữ nhiệt → ống giữ nhiệt; theo hướng dẫn nhà sản xuất.', 'Que cellulose không sấy như que bazơ.'],
    kiem_tra: [
      ['Trong E7018, "70" là:', ['Đường kính', 'Độ bền kéo tối thiểu 70 ksi', 'Nhiệt độ sấy', 'Tư thế'], 1],
      ['Mục đích chính của sấy que bazơ:', ['Que cứng hơn', 'Giảm hydro, tránh nứt nguội', 'Hồ quang dài hơn', 'Giảm khói'], 1],
      ['ER70S-6: chữ S nghĩa là:', ['Thép không gỉ', 'Dây đặc', 'Hàn tàu', 'Dây lõi thuốc'], 1],
      ['E71T-1C: chữ C chỉ:', ['Khí CO2', 'Cellulose', 'Cacbon', 'Đồng'], 0],
    ],
    nguon: 'CSWIP 3.0 Section 7 (VWI-07); AWS A5.1, A5.18, A5.20; ISO 2560, ISO 14341, ISO 17632, ISO 14175; hướng dẫn của nhà sản xuất vật liệu hàn.',
  });

  A(1, {
    ma: '1.6', ten: 'Kiểm tra vật liệu cơ bản: nhận dạng, truy xuất, chứng chỉ', gio: 1.5,
    muc_tieu: ['Đối chiếu mác, số mẻ, kích thước vật liệu với chứng chỉ', 'Nhận biết khuyết tật bề mặt vật liệu', 'Biết xử lý khi vật liệu không truy xuất được'],
    phan: [
      { h: 'Vì sao phải truy xuất vật liệu?', html: `
        <p>Tính chất của mối hàn phụ thuộc vào vật liệu cơ bản. Nếu dùng nhầm mác thép (ví dụ thép thường thay cho thép cường độ cao, hoặc thép không đạt va đập ở nhiệt độ thấp), mối hàn có thể đạt về hình thức nhưng kết cấu vẫn không an toàn. <b>Số mẻ nấu (heat number)</b> trên tấm/ống là "chứng minh thư" nối vật liệu với chứng chỉ thử nghiệm của nhà máy.</p>` },
      { h: 'Chứng chỉ vật liệu (EN 10204)', html: `
        <table><tr><th>Loại</th><th>Nội dung</th><th>Ai xác nhận</th></tr>
        <tr><td>2.1, 2.2</td><td>Tuyên bố phù hợp / báo cáo thử không riêng cho lô hàng</td><td>Nhà sản xuất</td></tr>
        <tr><td>3.1</td><td>Kết quả thử riêng cho lô hàng</td><td>Đại diện kiểm tra của nhà sản xuất, độc lập với bộ phận sản xuất</td></tr>
        <tr><td>3.2</td><td>Như 3.1</td><td>Thêm đại diện bên mua hoặc thanh tra/đăng kiểm được chỉ định</td></tr></table>
        <p>Đối chiếu: <b>tiêu chuẩn và mác</b>, <b>số mẻ</b>, <b>kích thước</b>, kết quả <b>hoá học</b> và <b>cơ tính</b> (kéo, va đập ở đúng nhiệt độ yêu cầu) với yêu cầu của dự án. Thép tàu có các cấp A, B, D, E (thường) và AH/DH/EH (cường độ cao) – khác nhau chủ yếu ở nhiệt độ thử va đập.</p>` },
      { h: 'Bài tập: đối chiếu chứng chỉ', html: wg('cert_check') },
      { h: 'Kiểm tra bề mặt và kích thước', html: `
        <ul><li>Kích thước: chiều dày, chiều rộng, độ phẳng, độ tròn và độ ô-van (ống).</li>
        <li>Khuyết tật bề mặt: <b>tách lớp (lamination)</b> ở mép cắt, rỗ, vết cán, vảy cán, rỗ ăn mòn, vết lõm, vết khía.</li>
        <li>Tách lớp bên trong tấm dày phát hiện bằng siêu âm (UT đầu dò thẳng) khi được yêu cầu.</li></ul>
        <p>Khi cắt tấm thành chi tiết, phải <b>chuyển số mẻ</b> (đóng dấu/ghi) sang từng chi tiết trước khi cắt rời. Vật liệu mất nhận dạng: <b>cách ly, ghi nhận, báo cáo</b>, không dùng cho chi tiết chịu lực tới khi xác minh được.</p>` },
    ],
    ghi_nho: ['Số mẻ nối vật liệu với chứng chỉ – phải chuyển dấu khi cắt.', '3.1 do nhà sản xuất xác nhận độc lập; 3.2 có thêm bên mua/đăng kiểm.', 'Không khớp → cách ly, ghi nhận, báo cáo.'],
    kiem_tra: [
      ['Thông tin dùng để truy xuất tấm thép về chứng chỉ:', ['Màu sơn', 'Số mẻ nấu', 'Tên thợ', 'Ngày hàn'], 1],
      ['Chứng chỉ có thêm xác nhận của đăng kiểm/bên mua là loại:', ['2.2', '3.1', '3.2', '2.1'], 2],
      ['Phát hiện tách lớp ở mép cắt trước khi hàn:', ['Hàn đè lên', 'Ghi nhận, báo cáo trước khi hàn', 'Sơn che', 'Bỏ qua'], 1],
    ],
    nguon: 'CSWIP 3.0 Section 6 (VWI-06); EN 10204; quy phạm đăng kiểm về vật liệu thân tàu (cấp A…EH).',
  });
})();
