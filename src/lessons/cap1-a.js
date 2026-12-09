/* Bài giảng Cấp 1 – mô-đun 1.1 đến 1.3. Nội dung tự biên soạn bằng tiếng Việt, tham khảo khung CSWIP 3.0 / IWE; tiêu chuẩn dẫn theo bản hiện hành. */
(function () {
  const A = (cap, b) => KSLesson.add(cap, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  A(1, {
    ma: '1.1', ten: 'Nhiệm vụ giám sát viên hàn; đạo đức; trước – trong – sau hàn', gio: 2,
    muc_tieu: ['Nêu được vai trò của giám sát viên hàn trong chuỗi chất lượng', 'Liệt kê việc cần kiểm tra ở 3 giai đoạn trước, trong và sau hàn', 'Nêu và áp dụng các nguyên tắc đạo đức nghề nghiệp'],
    phan: [
      { h: 'Giám sát viên hàn là ai?', html: `
        <p>Giám sát viên hàn (welding inspector) là người <b>kiểm tra và xác nhận</b> rằng công việc hàn được làm đúng yêu cầu: đúng bản vẽ, đúng quy trình hàn (WPS), đúng tiêu chuẩn và hợp đồng. Giám sát viên không phải thợ hàn giỏi nhất xưởng; điều quan trọng là <b>quan sát kỹ, đo đúng, ghi chép trung thực và báo cáo kịp thời</b>.</p>
        <p>Ở Cấp 1, giám sát viên chủ yếu làm <b>kiểm tra bằng mắt (VT)</b> có hỗ trợ dụng cụ đo, theo hướng dẫn và tiêu chí được giao. Việc quyết định chấp nhận/loại theo tiêu chuẩn phức tạp, duyệt WPS, đánh giá NDT thuộc các cấp cao hơn.</p>
        <div class="callout">Phát hiện sớm rẻ hơn sửa muộn: một lỗi lắp ghép phát hiện trước khi hàn chỉ mất vài phút chỉnh lại; cùng lỗi đó phát hiện sau khi chụp RT có thể phải khoét, hàn lại, chụp lại và chậm tiến độ cả block.</div>` },
      { h: 'Năng lực và phẩm chất cần có', html: `
        <ul><li><b>Kiến thức:</b> quá trình hàn, vật liệu, khuyết tật, đọc bản vẽ và WPS, dụng cụ đo.</li>
        <li><b>Thể chất:</b> thị lực gần và phân biệt màu đạt yêu cầu (thường kiểm tra định kỳ), đi lại trên công trường, leo giàn giáo, vào két.</li>
        <li><b>Giao tiếp:</b> trao đổi rõ ràng, lịch sự với thợ hàn, quản đốc, khách hàng, đăng kiểm.</li>
        <li><b>Kỷ luật hồ sơ:</b> ghi kịp thời, đầy đủ, ai đọc cũng hiểu và truy được.</li></ul>` },
      { h: 'Ba giai đoạn kiểm tra', html: `
        <div class="cols3"><div><h3>Trước hàn</h3><ul><li>Bản vẽ, ký hiệu hàn, bản sửa đổi mới nhất</li><li>WPS đã duyệt, phù hợp công việc</li><li>Chứng chỉ thợ hàn còn hiệu lực, đúng phạm vi</li><li>Vật liệu: mác, số mẻ, chứng chỉ, tình trạng bề mặt</li><li>Vật liệu hàn: đúng loại, đã sấy, bảo quản đúng</li><li>Chuẩn bị mép, lắp ghép: góc vát, mặt cùn, khe hở, lệch mép, hàn đính</li><li>Thiết bị: máy hàn, dụng cụ đo còn hiệu chuẩn</li><li>Gia nhiệt sơ bộ (nếu WPS yêu cầu)</li></ul></div>
        <div><h3>Trong hàn</h3><ul><li>Quá trình, tư thế đúng WPS</li><li>Dòng, áp, tốc độ hàn trong phạm vi WPS</li><li>Khí bảo vệ, lưu lượng; che chắn gió</li><li>Nhiệt độ giữa các lớp</li><li>Làm sạch xỉ giữa các lớp, khoét gốc (nếu có)</li><li>Trình tự hàn, chống biến dạng</li><li>Que hàn lấy từ lò giữ nhiệt</li></ul></div>
        <div><h3>Sau hàn</h3><ul><li>Kiểm tra bằng mắt toàn bộ mối hàn</li><li>Đo kích thước: cạnh, chiều cao tính toán, phần nhô, chiều rộng</li><li>Phát hiện, định vị, đo khuyết tật bề mặt</li><li>Ghi báo cáo VT</li><li>Yêu cầu NDT theo kế hoạch; theo dõi sửa chữa</li><li>Nhiệt luyện sau hàn (nếu có) – kiểm tra hồ sơ</li><li>Lưu hồ sơ, nhận dạng mối hàn</li></ul></div></div>
        <h3>Thực hành: xếp việc vào đúng giai đoạn</h3>${wg('phase_sort')}` },
      { h: 'Đạo đức nghề nghiệp', html: `
        <ol><li><b>Trung thực:</b> chỉ ký xác nhận điều mình đã trực tiếp kiểm tra/chứng kiến. Không ký thay, không ký trước.</li>
        <li><b>Khách quan:</b> đánh giá theo tiêu chí, không theo quan hệ, áp lực tiến độ hay lợi ích.</li>
        <li><b>Bảo mật:</b> không tiết lộ tài liệu, số liệu của khách hàng cho bên khác.</li>
        <li><b>Đúng thẩm quyền:</b> việc vượt quá năng lực/cấp được giao thì báo cấp trên, không tự quyết.</li>
        <li><b>Báo cáo kịp thời:</b> sai lệch phải báo ngay, không "để mai tính".</li></ol>
        <div class="callout warnc">Tình huống: quản đốc nhờ ký biên bản VT cho 20 mối hàn "chắc chắn đạt" để kịp giao block trong khi bạn mới kiểm tra 12 mối. Cách đúng: chỉ ký cho 12 mối đã kiểm; kiểm tiếp 8 mối còn lại hoặc báo cấp trên để bố trí thêm người.</div>` },
      { h: 'Hồ sơ của giám sát viên', html: `
        <p>Hồ sơ là bằng chứng công việc đã được kiểm soát. Một biên bản tốt cần: nhận dạng mối hàn (mã theo sơ đồ mối hàn), tài liệu áp dụng (bản vẽ, WPS, tiêu chuẩn), kết quả đo, khuyết tật (loại, vị trí, kích thước), kết luận, người kiểm tra, ngày giờ.</p>
        <p>Viết bằng bút mực, sửa bằng gạch một nét và ký tắt bên cạnh, không tẩy xoá. Ảnh chụp hiện trường kèm thước tham chiếu rất có giá trị.</p>` },
    ],
    ghi_nho: ['Giám sát viên kiểm tra theo <b>tiêu chí được giao</b>, không theo cảm nhận.', 'Ba giai đoạn: <b>trước – trong – sau</b> hàn; phát hiện càng sớm càng rẻ.', 'Chỉ ký điều mình đã chứng kiến.'],
    kiem_tra: [
      ['Kiểm tra khe hở gốc thuộc giai đoạn nào?', ['Trước hàn', 'Trong hàn', 'Sau hàn', 'Không cần kiểm'], 0],
      ['Đo nhiệt độ giữa các lớp thuộc giai đoạn nào?', ['Trước hàn', 'Trong hàn', 'Sau hàn', 'Nghiệm thu'], 1],
      ['Được nhờ ký biên bản cho mối hàn mình chưa kiểm tra, bạn nên:', ['Ký vì tin đồng nghiệp', 'Không ký; kiểm tra hoặc báo cấp trên', 'Ký nháy', 'Ký rồi kiểm sau'], 1],
      ['Sửa một chỗ ghi sai trong biên bản đúng cách là:', ['Tẩy xoá sạch', 'Gạch một nét, ghi lại, ký tắt', 'Viết đè', 'Xé trang'], 1],
    ],
    nguon: 'CSWIP 3.0 – Visual Welding Inspector, Section 2 (kho: CSWIP/chuong/VWI-02.md); CSWIP 3.1 WI-01; ISO 17637 (kiểm tra bằng mắt mối hàn nóng chảy).',
  });

  A(1, {
    ma: '1.2', ten: 'An toàn hàn hồ quang, an toàn khi kiểm tra', gio: 1,
    muc_tieu: ['Nhận biết các mối nguy chính trong khu vực hàn', 'Chọn đúng bảo hộ khi vào khu vực hàn để kiểm tra', 'Biết khi nào phải dừng việc vì không an toàn'],
    phan: [
      { h: 'Các mối nguy chính', html: `
        <table><tr><th>Mối nguy</th><th>Hậu quả</th><th>Biện pháp</th></tr>
        <tr><td>Điện giật</td><td>Bỏng, ngừng tim</td><td>Cáp nguyên vẹn, nối đất đúng, găng khô, không đứng trên nền ướt, tắt máy khi thay que lâu</td></tr>
        <tr><td>Bức xạ hồ quang (tử ngoại, hồng ngoại, ánh sáng chói)</td><td>Viêm kết mạc ("đau mắt hàn"), bỏng da</td><td>Mặt nạ đúng cấp lọc, màn che, quần áo che kín</td></tr>
        <tr><td>Khói và khí hàn</td><td>Bệnh hô hấp; sốt khói kim loại (thép mạ kẽm); crom hoá trị 6 (thép không gỉ)</td><td>Hút cục bộ, thông gió, mặt nạ lọc khi cần</td></tr>
        <tr><td>Cháy, nổ</td><td>Cháy vật liệu xung quanh, nổ két chứa nhiên liệu cũ</td><td>Dọn vật dễ cháy, giấy phép làm việc nóng, đo khí, bình chữa cháy, người canh lửa</td></tr>
        <tr><td>Khí nén (chai khí)</td><td>Chai đổ gãy van, rò khí</td><td>Chai đứng, xích chắc, mũ bảo vệ van, đóng van khi không dùng</td></tr>
        <tr><td>Không gian kín (két, hầm)</td><td>Ngạt do thiếu oxy (argon, CO2 chiếm chỗ), khí độc</td><td>Giấy phép, đo khí trước và liên tục, thông gió, người giám sát bên ngoài, phương án cứu hộ</td></tr>
        <tr><td>Tiếng ồn, vật nóng, làm việc trên cao</td><td>Điếc, bỏng, ngã</td><td>Nút tai, găng, dây an toàn, giàn giáo đạt</td></tr></table>` },
      { h: 'Tìm mối nguy trong xưởng', html: wg('hazard_scene') },
      { h: 'Bảo hộ khi giám sát', html: `
        <p>Giám sát viên đứng gần hồ quang nhiều giờ mỗi ngày, cũng cần: mũ, kính bảo hộ có lọc tia cực tím (hoặc mặt nạ cầm tay khi quan sát hồ quang), giày bảo hộ, quần áo dài tay chống cháy, găng khi cầm vật nóng, nút tai ở khu vực mài/khoét.</p>
        <div class="callout warnc">Không bao giờ dùng <b>oxy</b> để thổi bụi quần áo hoặc "làm thoáng" két kín: không khí giàu oxy làm quần áo bắt lửa rất mạnh.</div>
        <p>Giám sát viên có quyền và trách nhiệm <b>yêu cầu dừng việc</b> khi thấy nguy hiểm rõ ràng, rồi báo người phụ trách an toàn.</p>` },
    ],
    ghi_nho: ['Điện, bức xạ, khói, cháy nổ, khí nén, không gian kín là 6 nhóm nguy chính.', 'Không gian kín: giấy phép + đo khí + thông gió + người bên ngoài.', 'Không dùng oxy để thông gió hay thổi bụi.'],
    kiem_tra: [
      ['Argon rò rỉ trong két kín nguy hiểm vì:', ['Gây nổ', 'Chiếm chỗ oxy, gây ngạt', 'Độc như CO', 'Không nguy hiểm'], 1],
      ['Hàn thép mạ kẽm không hút khói có thể gây:', ['Sốt khói kim loại', 'Cận thị', 'Không gì', 'Mù màu'], 0],
      ['Chai khí phải:', ['Đặt nằm', 'Đứng thẳng, cố định chắc', 'Gần nguồn nhiệt', 'Không cần mũ van'], 1],
    ],
    nguon: 'CSWIP 3.0 Section 11 (VWI-11), IWE 4.05 An toàn và sức khoẻ; quy định an toàn của nhà máy/dự án.',
  });

  A(1, {
    ma: '1.3', ten: 'Thuật ngữ, loại liên kết, loại mối hàn, kích thước mối hàn', gio: 3,
    muc_tieu: ['Gọi đúng tên các loại liên kết và mối hàn', 'Đọc được tên các phần của rãnh hàn và mối hàn', 'Đo và phân biệt cạnh z, chiều cao tính toán a của mối hàn góc', 'Nhận biết các tư thế hàn theo AWS/ASME và ISO 6947'],
    phan: [
      { h: 'Liên kết hàn và mối hàn', html: `
        <p><b>Liên kết hàn (joint)</b> là cách bố trí các chi tiết được nối. <b>Mối hàn (weld)</b> là phần kim loại đã nóng chảy rồi đông đặc để nối chúng. Cùng một liên kết chữ T có thể dùng mối hàn góc hoặc mối hàn rãnh ngấu hoàn toàn.</p>
        <p>Năm loại liên kết cơ bản: <b>giáp mối, chữ T, chồng, góc, mép</b>. Bấm từng loại và xoay hình để xem:</p>${wg('joint3d')}
        <p>Hai loại mối hàn chính: <b>mối hàn rãnh / giáp mối (butt/groove weld)</b> nằm trong rãnh giữa hai mép; <b>mối hàn góc (fillet weld)</b> có tiết diện gần tam giác, nằm ở góc giữa hai bề mặt.</p>` },
      { h: 'Các phần của rãnh hàn', html: `
        <ul><li><b>Góc vát (bevel angle):</b> góc vát của một mép. <b>Góc rãnh (included angle)</b> = tổng góc vát hai mép (rãnh V đối xứng).</li>
        <li><b>Mặt cùn (root face):</b> phần mép không vát ở gốc, giúp không cháy thủng.</li>
        <li><b>Khe hở gốc (root gap):</b> khoảng cách hai mép ở gốc, giúp ngấu gốc.</li>
        <li><b>Lệch mép (misalignment):</b> hai bề mặt không thẳng hàng sau lắp ghép.</li></ul>
        <p>Thay đổi thông số và quan sát cảnh báo:</p>${wg('groove2d')}
        <p>Các dạng rãnh thường gặp: <b>I</b> (không vát, tấm mỏng), <b>V</b> (một phía), <b>X</b> (vát hai phía, tấm dày, biến dạng cân bằng hơn), <b>U, J</b> (tấm rất dày, ít kim loại đắp nhưng gia công khó), <b>K, ½V</b> cho liên kết chữ T ngấu hoàn toàn.</p>` },
      { h: 'Các phần của mối hàn', html: `
        <ul><li><b>Chân mối hàn (toe):</b> đường giao giữa bề mặt mối hàn và kim loại cơ bản – nơi tập trung ứng suất, hay có cháy chân.</li>
        <li><b>Gốc (root):</b> phần sâu nhất của mối hàn; <b>lớp lót (root pass)</b> là lớp đầu tiên.</li>
        <li><b>Lớp điền (fill)</b> và <b>lớp phủ (cap)</b>.</li>
        <li><b>Phần nhô (excess weld metal / reinforcement):</b> kim loại cao hơn bề mặt tấm; mặt gốc có <b>ngấu gốc (root penetration)</b>.</li>
        <li><b>Vùng ảnh hưởng nhiệt (HAZ):</b> kim loại cơ bản không chảy nhưng bị đổi tổ chức do nhiệt.</li>
        <li><b>Đệm lót (backing):</b> tấm thép, sứ hoặc khí đỡ kim loại lỏng ở gốc khi hàn một phía.</li>
        <li><b>Hàn đính (tack weld):</b> giữ vị trí chi tiết; nếu được giữ lại trong mối hàn thì phải do thợ có chứng chỉ, theo WPS.</li></ul>` },
      { h: 'Kích thước mối hàn góc', html: `
        <p>Mối hàn góc được chỉ định bằng <b>cạnh z (leg length)</b> hoặc <b>chiều cao tính toán a (throat thickness)</b>. Với mối hàn góc cạnh đều, mặt phẳng: <b>a ≈ 0,7 × z</b> (chính xác 0,707). Trên bản vẽ ISO 2553 có chữ <b>a</b> hoặc <b>z</b> trước con số; nếu thiếu, phải hỏi lại thiết kế.</p>${wg('fillet2d')}
        <div class="callout">Ví dụ: yêu cầu a5. Thợ hàn cạnh z = 7 mm, mặt lõm. Tính theo cạnh a ≈ 4,9 mm, nhưng do lõm, chiều cao thực có thể chỉ 4 mm → <b>thiếu kích thước</b>. Giám sát viên phải đo chiều cao tính toán, không chỉ đo cạnh.</div>` },
      { h: 'Tư thế hàn', html: `
        <p>Tư thế hàn ảnh hưởng tới độ khó, thông số và phạm vi chứng chỉ của thợ. Hai hệ ký hiệu thường gặp: <b>AWS/ASME</b> (1G–6G, 1F–4F) và <b>ISO 6947</b> (PA, PB, PC, PD, PE, PF, PG, H-L045, J-L045). Chọn tư thế và xoay hình:</p>${wg('pos3d')}
        <table><tr><th>AWS/ASME</th><th>ISO 6947</th><th>Tên gọi</th></tr><tr><td>1G, 1F</td><td>PA</td><td>Sấp (bằng)</td></tr><tr><td>2F</td><td>PB</td><td>Góc ngang</td></tr><tr><td>2G</td><td>PC</td><td>Ngang</td></tr><tr><td>3G, 3F</td><td>PF (lên) / PG (xuống)</td><td>Đứng</td></tr><tr><td>4F</td><td>PD</td><td>Góc trần</td></tr><tr><td>4G</td><td>PE</td><td>Trần</td></tr><tr><td>5G (ống)</td><td>PH (lên) / PJ (xuống)</td><td>Ống nằm cố định</td></tr><tr><td>6G (ống)</td><td>H-L045 / J-L045</td><td>Ống nghiêng 45° cố định</td></tr></table>` },
    ],
    ghi_nho: ['5 liên kết: giáp mối, chữ T, chồng, góc, mép.', 'Góc rãnh = tổng hai góc vát; mặt cùn chống cháy thủng; khe hở giúp ngấu gốc.', 'a ≈ 0,7 z với mối hàn góc cạnh đều; mặt lõm làm a thực nhỏ đi.', '1G = PA, 2G = PC, 3G = PF/PG, 4G = PE, 2F = PB, 4F = PD.'],
    kiem_tra: [
      ['Rãnh V đối xứng có góc vát mỗi mép 30°, góc rãnh là:', ['30°', '45°', '60°', '90°'], 2],
      ['Mối hàn góc cạnh đều z = 10 mm, mặt phẳng; chiều cao tính toán ≈', ['5 mm', '7 mm', '10 mm', '14 mm'], 1],
      ['Tư thế ISO "PE" là:', ['Sấp', 'Ngang', 'Trần giáp mối', 'Đứng lên'], 2],
      ['Mặt cùn quá lớn với khe hở nhỏ dễ gây:', ['Cháy thủng', 'Không ngấu gốc', 'Bắn toé', 'Cháy chân'], 1],
      ['Ống nằm ngang cố định, hàn vòng quanh là tư thế:', ['1G', '2G', '5G', '6G'], 2],
    ],
    nguon: 'CSWIP 3.0 Section 1 (VWI-01); ISO/TR 25901-1 (thuật ngữ), ISO 2553 (ký hiệu, a/z), ISO 6947 (tư thế), AWS A3.0 (thuật ngữ AWS).',
  });
})();
