/* Bài giảng Cấp 1 – mô-đun 1.7 đến 1.9 */
(function () {
  const A = (cap, b) => KSLesson.add(cap, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  A(1, {
    ma: '1.7', ten: 'Khuyết tật hàn: phân loại, nguyên nhân, nhận biết bằng mắt', gio: 4,
    muc_tieu: ['Gọi đúng tên (Việt – Anh) và số hiệu ISO 6520-1 của các khuyết tật hàn thường gặp', 'Phân biệt khuyết tật bề mặt (thấy bằng mắt) và bên trong (cần NDT)', 'Nêu nguyên nhân chính để ghi vào báo cáo và trao đổi với thợ hàn'],
    phan: [
      { h: 'Khuyết tật, khuyết điểm và "lỗi" khác nhau thế nào?', html: `
        <p><b>Sự không liên tục / bất liên tục</b> (imperfection, discontinuity) là bất kỳ sai lệch nào so với mối hàn lý tưởng. Chỉ khi nó <b>vượt giới hạn chấp nhận</b> của tiêu chuẩn áp dụng thì mới gọi là <b>khuyết tật</b> (defect) và phải sửa. Vì vậy giám sát viên cấp 1 <b>mô tả và đo</b> trước, rồi mới đối chiếu với tiêu chí.</p>
        <p>Tiêu chuẩn phân loại tên gọi: <b>ISO 6520-1</b> (đánh số 1xx nứt, 2xx rỗ – lỗ hổng, 3xx ngậm chất rắn, 4xx không ngấu – không nóng chảy, 5xx sai hình dạng – kích thước, 6xx khuyết tật khác). Tiêu chí chấp nhận thường gặp: ISO 5817 (mức B, C, D), AWS D1.1, ASME, API 1104, quy phạm đăng kiểm – mỗi dự án chỉ định một bộ.</p>
        <div class="cols3"><div><h3>1xx – Nứt</h3>Nguy hiểm nhất, hầu như không bao giờ được chấp nhận.</div><div><h3>2xx–3xx – Thể tích</h3>Rỗ, ngậm xỉ, ngậm vonfram. Thường bên trong, RT phát hiện tốt.</div><div><h3>4xx – Phẳng</h3>Không ngấu, không nóng chảy. Nguy hiểm vì giống vết nứt, UT phát hiện tốt.</div></div>` },
      { h: 'Thư viện khuyết tật trên mặt cắt', html: `<p>Chọn từng khuyết tật để xem hình mặt cắt, tên Anh – Việt, số hiệu và nguyên nhân. Phần "Tự kiểm tra" ra hình ngẫu nhiên để luyện nhận dạng.</p>${wg('defect_gallery')}` },
      { h: 'Nhìn khuyết tật bề mặt trên mẫu 3D', html: `<p>Trên thực tế giám sát viên nhìn từ trên xuống, không thấy mặt cắt. Xoay mẫu dưới đây, tìm 7 khuyết tật bề mặt rồi bấm tên để kiểm tra.</p>${wg('defect_3d')}
        <div class="callout">Mẹo: chiếu đèn xiên (góc thấp) dọc mối hàn để cháy chân, chảy tràn và vết nứt nhỏ đổ bóng rõ hơn. Lau sạch xỉ, bắn toé trước khi kiểm tra.</div>` },
      { h: 'Nguyên nhân → khuyết tật', html: `<p>Hiểu nguyên nhân giúp giám sát viên <b>phòng ngừa</b> trong khi hàn (trước khi khuyết tật xảy ra) và ghi báo cáo có ích cho người sửa.</p>${wg('cause_sim')}
        <table><tr><th>Nhóm nguyên nhân</th><th>Ví dụ</th><th>Khuyết tật điển hình</th></tr>
        <tr><td>Thông số hàn</td><td>Dòng, áp, tốc độ ngoài WPS</td><td>Cháy chân, không ngấu, chảy tràn</td></tr>
        <tr><td>Vật liệu hàn</td><td>Que ẩm, dây gỉ, khí sai loại</td><td>Rỗ, nứt hydro</td></tr>
        <tr><td>Chuẩn bị mép</td><td>Khe hở, mặt cùn, lệch mép sai</td><td>Không ngấu gốc, cháy thủng</td></tr>
        <tr><td>Kỹ năng thợ</td><td>Góc que, không gõ xỉ, ngắt hồ quang đột ngột</td><td>Ngậm xỉ, không ngấu thành, lõm miệng hàn</td></tr>
        <tr><td>Môi trường</td><td>Gió, mưa, bề mặt ướt lạnh</td><td>Rỗ, nứt</td></tr></table>` },
      { h: 'Ghi khuyết tật vào báo cáo', html: `
        <ol><li><b>Vị trí:</b> số mối hàn, khoảng cách từ điểm mốc (datum) theo chiều dài, phía (mặt/gốc).</li>
        <li><b>Loại:</b> tên Việt – Anh và số hiệu ISO 6520-1 (hoặc thuật ngữ của tiêu chuẩn áp dụng).</li>
        <li><b>Kích thước:</b> chiều dài, chiều sâu/chiều cao đo được bằng thước.</li>
        <li><b>Đánh giá:</b> chấp nhận / không chấp nhận theo điều khoản tiêu chí nào.</li>
        <li>Đánh dấu tại chỗ bằng bút sơn theo quy ước của dự án.</li></ol>
        <div class="callout warnc">Không viết "mối hàn xấu" hay "lỗi nhiều". Ghi sự kiện: "Mối W-12, cách mốc A 120–150 mm, cháy chân phía mặt, sâu 0,8 mm, dài 30 mm – vượt giới hạn 0,5 mm của mức C → không chấp nhận".</div>` },
    ],
    ghi_nho: ['Bất liên tục chỉ thành khuyết tật khi vượt tiêu chí chấp nhận.', 'Nứt hầu như không được chấp nhận; khuyết tật phẳng (không ngấu) nguy hiểm hơn khuyết tật thể tích.', 'VT chỉ thấy khuyết tật bề mặt – bên trong cần UT/RT.', 'Ghi vị trí – loại – kích thước – đánh giá theo điều khoản.'],
    kiem_tra: [
      ['Rãnh lõm dọc chân mối hàn trên kim loại cơ bản là:', ['Chảy tràn', 'Cháy chân', 'Lõm gốc', 'Rỗ bề mặt'], 1],
      ['Khuyết tật nào KHÔNG phát hiện được bằng VT trên mối hàn hoàn thiện?', ['Cháy chân', 'Ngậm xỉ bên trong', 'Bắn toé', 'Lệch mép'], 1],
      ['Nguyên nhân thường gặp nhất của rỗ khí khi hàn MAG ngoài trời:', ['Gió làm mất khí bảo vệ', 'Dòng quá cao', 'Tấm quá dày', 'Que quá khô'], 0],
      ['Theo ISO 6520-1, nhóm 4xx là:', ['Nứt', 'Rỗ', 'Không ngấu / không nóng chảy', 'Sai hình dạng'], 2],
      ['Khe hở gốc quá nhỏ, mặt cùn quá lớn dễ gây:', ['Ngấu gốc quá mức', 'Không ngấu gốc', 'Cháy thủng', 'Bắn toé'], 1],
      ['Ghi báo cáo khuyết tật cần tối thiểu:', ['Ý kiến cá nhân', 'Vị trí, loại, kích thước, đánh giá theo tiêu chí', 'Tên thợ và lương', 'Ảnh là đủ'], 1],
    ],
    nguon: 'ISO 6520-1:2007 (phân loại); ISO 5817:2023 (mức chất lượng); CSWIP 3.0/3.1 Section "Welding imperfections" (VWI-06); IWE 3.x "Imperfections".',
  });

  A(1, {
    ma: '1.8', ten: 'Gia nhiệt sơ bộ: đo và ghi nhiệt độ', gio: 1,
    muc_tieu: ['Giải thích vì sao phải gia nhiệt sơ bộ và giữ nhiệt độ giữa lớp', 'Đo đúng vị trí, đúng thời điểm, đúng dụng cụ', 'Ghi biên bản nhiệt độ'],
    phan: [
      { h: 'Vì sao gia nhiệt?', html: `
        <p>Gia nhiệt sơ bộ làm <b>chậm tốc độ nguội</b> của mối hàn và vùng ảnh hưởng nhiệt, giúp hydro kịp thoát ra và giảm độ cứng – qua đó <b>giảm nguy cơ nứt nguội (nứt hydro)</b>. Nó cũng đuổi hơi ẩm trên bề mặt. Thép dày, thép có đương lượng cacbon cao, liên kết bị kìm giữ mạnh và trời lạnh thường cần gia nhiệt cao hơn.</p>
        <p>Ba nhiệt độ cần phân biệt: <b>nhiệt độ gia nhiệt sơ bộ</b> (tối thiểu, trước khi gây hồ quang), <b>nhiệt độ giữa lớp</b> (giữa các đường hàn – có thể có cả tối thiểu và <b>tối đa</b>), và <b>nhiệt độ duy trì</b> (khi hàn bị gián đoạn). Giá trị lấy từ <b>WPS</b>, không tự đặt.</p>` },
      { h: 'Đo ở đâu, khi nào, bằng gì', html: `
        <ul><li><b>Vị trí</b> (ISO 13916): với chiều dày t ≤ 50 mm, đo cách mép rãnh hàn A = 4t nhưng không quá 50 mm; với t > 50 mm, đo cách ít nhất 75 mm (hoặc theo WPS/quy trình). Nên đo ở mặt đối diện mặt nung nếu được.</li>
        <li><b>Thời điểm:</b> đo trên mặt nung thì chờ nhiệt độ cân bằng qua chiều dày – khoảng 2 phút cho mỗi 25 mm chiều dày – rồi mới đo. Nhiệt độ giữa lớp đo trên kim loại hàn hoặc kim loại cơ bản sát mép, ngay trước khi hàn đường tiếp theo.</li>
        <li><b>Dụng cụ:</b> bút chỉ thị nhiệt (chảy khi đạt nhiệt độ ghi trên bút), nhiệt kế tiếp xúc (đầu dò cặp nhiệt), nhiệt kế hồng ngoại (cần chỉnh hệ số phát xạ, dễ sai trên bề mặt sáng bóng). Thiết bị điện tử phải còn hạn hiệu chuẩn.</li></ul>
        <div class="callout">Bút nhiệt: dùng bút có nhiệt độ <b>bằng mức tối thiểu</b> để kiểm gia nhiệt (bút chảy → đã đạt); dùng bút <b>bằng mức tối đa</b> để kiểm nhiệt độ giữa lớp (bút không chảy → chưa vượt). Không vạch bút lên vùng sẽ hàn (gây nhiễm bẩn).</div>
        <p class="mu">Các trị số trên tóm tắt theo ISO 13916:2017; khi lập quy trình phải đối chiếu bản tiêu chuẩn hiện hành và yêu cầu riêng của WPS/dự án.</p>` },
      { h: 'Mô phỏng: nung, đo và ghi biên bản', html: `<p>Bật mỏ gia nhiệt, quan sát nhiệt lan ra hai bên. Chọn vị trí đo, tắt mỏ, chờ rồi bấm "Đo và ghi". Thử đo quá gần rãnh, đo khi đang nung, đo ngay sau khi tắt để thấy sai ở đâu. (Mô hình truyền nhiệt một chiều đơn giản hoá – chỉ để học cách đo.)</p>${wg('preheat_sim')}` },
      { h: 'Ghi biên bản', html: `
        <table><tr><th>Mối hàn</th><th>Yêu cầu (WPS)</th><th>Dụng cụ / số hiệu</th><th>Vị trí đo</th><th>Thời gian</th><th>Nhiệt độ đo</th><th>Kết luận</th><th>Người đo</th></tr>
        <tr><td>W-05</td><td>≥ 100 °C; giữa lớp ≤ 250 °C</td><td>Nhiệt kế TC-03 (hạn 01/2027)</td><td>Cách mép 50 mm, mặt đối diện</td><td>08:42</td><td>115 °C</td><td>Đạt</td><td>…</td></tr></table>
        <p>Nếu không đạt: <b>không cho hàn</b>, yêu cầu nung tiếp, ghi nhận và đo lại. Nếu đang hàn mà nhiệt độ giữa lớp vượt tối đa: dừng, chờ nguội tới mức cho phép.</p>` },
    ],
    ghi_nho: ['Gia nhiệt giảm tốc độ nguội → giảm nứt hydro.', 'Giá trị lấy từ WPS; đo đúng vị trí (ISO 13916: 4t ≤ 50 mm, t > 50 mm thì ≥ 75 mm).', 'Bút nhiệt mức tối thiểu cho gia nhiệt, mức tối đa cho giữa lớp.', 'Chưa đạt → không cho hàn, ghi biên bản.'],
    kiem_tra: [
      ['Mục đích chính của gia nhiệt sơ bộ thép cacbon dày:', ['Làm đẹp mối hàn', 'Giảm nguy cơ nứt nguội (hydro)', 'Tăng tốc độ hàn', 'Giảm khói'], 1],
      ['Tấm dày 20 mm, theo ISO 13916 điểm đo cách mép rãnh:', ['10 mm', '50 mm', '80 mm', '200 mm'], 1],
      ['Kiểm nhiệt độ giữa lớp tối đa 250 °C bằng bút nhiệt, chọn bút:', ['100 °C', '150 °C', '250 °C', '400 °C'], 2],
      ['Đo trên mặt đang nung ngay khi vừa tắt mỏ sẽ:', ['Chính xác nhất', 'Có thể đọc cao hơn nhiệt độ thực qua chiều dày – cần chờ cân bằng', 'Thấp hơn thực tế', 'Không ảnh hưởng'], 1],
      ['Nhiệt độ đo chưa đạt yêu cầu WPS, giám sát viên:', ['Cho hàn rồi ghi sau', 'Không cho hàn, yêu cầu nung tiếp và đo lại', 'Tự hạ yêu cầu', 'Bỏ qua nếu trời nóng'], 1],
    ],
    nguon: 'ISO 13916:2017 (đo nhiệt độ gia nhiệt, giữa lớp, duy trì); CSWIP 3.0 Section "Preheat" (VWI-xx); IWE 2.x "Cold cracking".',
  });

  A(1, {
    ma: '1.9', ten: 'Dụng cụ đo và chiếu sáng khi kiểm tra bằng mắt', gio: 2,
    muc_tieu: ['Dùng thước hàn đo phần nhô, cháy chân, lệch mép', 'Bảo đảm điều kiện quan sát (độ rọi, khoảng cách, góc nhìn)', 'Kiểm tra tình trạng và hạn hiệu chuẩn dụng cụ trước khi dùng'],
    phan: [
      { h: 'Bộ dụng cụ của giám sát viên VT', html: `
        <table><tr><th>Dụng cụ</th><th>Dùng để</th><th>Lưu ý</th></tr>
        <tr><td>Thước hàn đa năng (kiểu cam / Cambridge)</td><td>Góc vát, phần nhô, cạnh và chiều cao tính toán mối hàn góc, cháy chân, lệch mép</td><td>Đọc đúng thang (mm/inch), kiểm tra mòn</td></tr>
        <tr><td>Bộ dưỡng hàn góc</td><td>Kiểm nhanh kích thước cạnh mối hàn góc</td><td>Dưỡng lõm cho mối lồi, dưỡng lồi cho mối lõm</td></tr>
        <tr><td>Thước lá, thước cuộn, thước cặp</td><td>Chiều dài khuyết tật, khe hở, kích thước chi tiết</td><td>Vạch chia rõ</td></tr>
        <tr><td>Thước đo khe hở (lá căn), thước góc</td><td>Khe hở gốc, góc vát</td><td>–</td></tr>
        <tr><td>Đèn pin, gương, kính lúp (2–5×), nội soi</td><td>Chiếu sáng, nhìn chỗ khuất, phóng to</td><td>Đèn xiên làm rõ bề mặt</td></tr>
        <tr><td>Bút nhiệt, nhiệt kế tiếp xúc</td><td>Gia nhiệt, giữa lớp</td><td>Xem mô-đun 1.8</td></tr>
        <tr><td>Ampe kìm, vôn kế, đồng hồ bấm giây</td><td>Kiểm thông số hàn so với WPS</td><td>Hiệu chuẩn</td></tr></table>` },
      { h: 'Thực hành với thước hàn ảo', html: `${wg('gauge_sim')}
        <div class="callout">Đo cháy chân: đặt thân thước áp lên bề mặt tấm, hạ kim vào đáy rãnh. Đo phần nhô: đặt chân thước lên hai bên tấm, hạ kim chạm đỉnh mối hàn. Đo lệch mép: thân thước trên tấm cao, kim xuống tấm thấp. Đo vài điểm, ghi <b>giá trị lớn nhất</b>.</div>` },
      { h: 'Điều kiện quan sát', html: `<p>ISO 17637 yêu cầu độ rọi bề mặt tối thiểu 350 lx (khuyến nghị 500 lx), mắt cách bề mặt không quá 600 mm, góc nhìn không nhỏ hơn 30° so với bề mặt. Chỗ không đạt được thì dùng gương, kính lúp, nội soi (kiểm tra gián tiếp).</p>${wg('view_check')}` },
      { h: 'Hiệu chuẩn và tình trạng dụng cụ', html: `
        <p>Trước mỗi ca kiểm tra: xem tem/nhãn hiệu chuẩn còn hạn, dụng cụ không cong vênh, vạch chia đọc rõ, pin đủ. Dụng cụ hết hạn hoặc hỏng: <b>không dùng</b>, tách riêng và báo bộ phận quản lý thiết bị. Ghi số hiệu dụng cụ vào báo cáo để truy xuất.</p>${wg('cal_check')}` },
    ],
    ghi_nho: ['Đo nhiều điểm, ghi giá trị lớn nhất.', 'Độ rọi ≥ 350 lx (nên 500 lx), mắt ≤ 600 mm, góc ≥ 30° (ISO 17637).', 'Dụng cụ hết hạn / hỏng → không dùng; ghi số hiệu dụng cụ vào báo cáo.'],
    kiem_tra: [
      ['Độ rọi tối thiểu khi kiểm tra VT theo ISO 17637:', ['100 lx', '350 lx', '1000 lx', 'Không quy định'], 1],
      ['Khoảng cách mắt tới bề mặt tối đa khi VT trực tiếp:', ['300 mm', '600 mm', '1 m', '2 m'], 1],
      ['Đo chiều sâu cháy chân bằng thước hàn: thân thước đặt', ['Trên đỉnh mối hàn', 'Áp lên bề mặt tấm cạnh chân mối hàn', 'Trong rãnh', 'Không cần đặt'], 1],
      ['Thước hàn có tem hiệu chuẩn hết hạn:', ['Vẫn dùng nếu còn mới', 'Không dùng, báo quản lý thiết bị', 'Dùng rồi ghi chú', 'Mượn tem khác'], 1],
    ],
    nguon: 'ISO 17637:2016 (kiểm tra bằng mắt mối hàn nóng chảy); CSWIP 3.0 Section "Inspection equipment"; AWS B1.11 (hướng dẫn VT).',
  });
})();
