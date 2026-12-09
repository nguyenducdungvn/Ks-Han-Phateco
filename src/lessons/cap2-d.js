/* Bài giảng Cấp 2 – mô-đun 2.15 đến 2.19 và TH-2 */
(function () {
  const K = KSLesson, A = b => K.add(2, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.JUDGE.dist = {
    intro: 'Biện pháp nào giúp GIẢM biến dạng, biện pháp nào làm TĂNG biến dạng?', opts: ['Giảm', 'Tăng'],
    rows: [
      { q: 'Vát X (hai phía) thay cho vát V một phía ở tấm 30 mm, hàn xen kẽ hai mặt', a: 0, why: 'Cân bằng lượng kim loại đắp quanh trục trung hoà → giảm biến dạng góc.' },
      { q: 'Tăng góc vát từ 60° lên 75° "cho dễ hàn"', a: 1, why: 'Thể tích kim loại đắp tăng → co ngót và biến dạng tăng. Góc vát phải theo WPS.' },
      { q: 'Hàn lùi từng đoạn (back-step) cho đường hàn dài', a: 0, why: 'Phân bố nhiệt đều hơn, giảm cong dọc.' },
      { q: 'Hàn góc với kích thước chân lớn hơn bản vẽ yêu cầu "cho chắc"', a: 1, why: 'Hàn thừa làm tăng co ngót, biến dạng và chi phí; không làm mối hàn tốt hơn.' },
      { q: 'Đặt sẵn tấm nghiêng ngược chiều biến dạng dự kiến (pre-set)', a: 0, why: 'Biến dạng góc sau hàn đưa chi tiết về đúng vị trí.' },
      { q: 'Dùng ít lớp hàn to, nhiệt đầu vào cao', a: 1, why: 'Nhiệt đầu vào lớn, vùng nung nóng rộng → biến dạng lớn hơn (dù số lớp ít).' },
      { q: 'Kẹp chặt bằng đồ gá, hàn đính đủ dày và đều', a: 0, why: 'Hạn chế chuyển vị, nhưng ứng suất dư lại tăng – cân nhắc với vật liệu dễ nứt.' },
    ],
  };

  K.ORDER.repair = {
    intro: 'Sắp xếp quy trình sửa chữa một vết nứt phát hiện bằng UT trên mối hàn giáp mối (theo thực hành chung).',
    steps: ['Ghi nhận NCR, xác định vị trí – chiều dài – độ sâu khuyết tật', 'Quy trình sửa chữa được duyệt (WPS sửa chữa, số lần sửa cho phép)', 'Khoét bằng mài / thổi hồ quang than, có khoét quá hai đầu vết nứt', 'MT/PT xác nhận đã loại hết khuyết tật, kiểm tra biên dạng rãnh', 'Gia nhiệt sơ bộ và hàn lại theo WPS sửa chữa', 'VT + NDT lại (cùng phương pháp và mở rộng theo yêu cầu), cập nhật sổ theo dõi sửa chữa'],
  };

  K.JUDGE.calib = {
    intro: 'Kiểm tra xác nhận (validation) máy hàn bằng đồng hồ chuẩn đã hiệu chuẩn. Giả định: dung sai chấp nhận ±10% cho dòng và áp (giá trị phổ biến theo ISO 17662/EN 50504 cấp "tiêu chuẩn" – cần đối chiếu bản gốc và quy trình của xưởng).', opts: ['Đạt', 'Không đạt'],
    rows: [
      { q: 'Máy hiển thị 180 A, đồng hồ chuẩn đo 171 A', a: 0, why: 'Sai lệch 5% < 10%.' },
      { q: 'Máy hiển thị 220 A, đồng hồ chuẩn đo 190 A', a: 1, why: 'Sai lệch ≈ 13,6% > 10% → dán nhãn không dùng, sửa và hiệu chuẩn lại; xem xét các mối hàn đã thực hiện.' },
      { q: 'Máy hiển thị 24,0 V, đồng hồ chuẩn đo 25,8 V', a: 0, why: 'Sai lệch ≈ 7,5%.' },
      { q: 'Đồng hồ kẹp dòng dùng để kiểm tra đã hết hạn hiệu chuẩn 2 tháng', a: 1, why: 'Thiết bị chuẩn hết hạn → kết quả kiểm tra không có giá trị.' },
      { q: 'Thước đo mối hàn (gauge) bị cong ở mỏ đo chân, không có số nhận dạng', a: 1, why: 'Dụng cụ đo phải nhận dạng được, còn hạn kiểm tra và không hư hỏng.' },
      { q: 'Nhiệt kế tiếp xúc có tem hiệu chuẩn còn hạn, kiểm tra nhanh với khối chuẩn trước ca đạt', a: 0, why: 'Đúng thực hành.' },
    ],
  };

  K.JUDGE.safe = {
    intro: 'Bạn là giám sát hàn kiêm người kiểm tra giấy phép làm việc nóng. Cho phép bắt đầu hay chưa?', opts: ['Cho phép', 'Chưa cho phép'],
    rows: [
      { q: 'Hàn trong két kín, đo khí: O2 20,9%, khí cháy 0% LEL, có người canh ngoài cửa, quạt thông gió chạy', a: 0, why: 'Đủ điều kiện cơ bản của không gian hạn chế (giá trị theo quy định của chủ đầu tư/luật địa phương).' },
      { q: 'Hàn trong két kín, chưa đo khí vì "sáng nay đã đo rồi"', a: 1, why: 'Đo lại trước mỗi lần vào và theo chu kỳ quy định; điều kiện thay đổi theo thời gian.' },
      { q: 'Cắt bằng khí gần thùng sơn mở nắp, không có bình chữa cháy', a: 1, why: 'Dọn vật liệu cháy trong bán kính quy định, bố trí bình chữa cháy và người canh lửa.' },
      { q: 'Dây kẹp mát nối vào lan can cách vị trí hàn 15 m', a: 1, why: 'Dòng hàn đi lạc qua kết cấu/ổ trục, gây cháy và nguy cơ điện. Kẹp mát gần vị trí hàn.' },
      { q: 'Dùng khí argon để làm sạch mặt sau ống trong không gian hạn chế, có đo O2 liên tục', a: 0, why: 'Argon gây ngạt – đo O2 liên tục là biện pháp bắt buộc.' },
      { q: 'Thợ mài không đeo kính vì đã có mặt nạ hàn đang lật lên', a: 1, why: 'Mặt nạ lật lên không bảo vệ mắt; phải đeo kính bảo hộ khi mài.' },
      { q: 'Chai oxy và axetylen đứng, có xích giữ, có van chống cháy ngược ở đầu mỏ và đầu chai', a: 0, why: 'Đúng thực hành.' },
    ],
  };

  K.JUDGE.read = {
    intro: 'Đọc câu (diễn đạt lại theo ý, không trích nguyên văn tiêu chuẩn) và chọn nghĩa đúng.', opts: ['Hiểu đúng', 'Hiểu sai'],
    rows: [
      { q: '"Welders shall be qualified prior to production welding." → Thợ hàn phải có chứng chỉ trước khi hàn sản phẩm.', a: 0, why: 'shall = bắt buộc; prior to = trước khi.' },
      { q: '"Preheat should be applied when the ambient temperature is below 0 °C." → Bắt buộc phải gia nhiệt khi dưới 0 °C.', a: 1, why: '"should" là khuyến nghị, không phải bắt buộc như "shall". Cần xem tài liệu hợp đồng quy định gì.' },
      { q: '"Imperfections exceeding the limits shall be repaired or the joint rejected." → Khuyết tật vượt giới hạn phải sửa hoặc loại bỏ mối hàn.', a: 0, why: 'exceeding the limits = vượt giới hạn.' },
      { q: '"Unless otherwise specified" → Trừ khi có quy định khác.', a: 0, why: 'Cụm rất hay gặp: tài liệu hợp đồng có thể thay đổi yêu cầu mặc định.' },
      { q: '"The essential variable may be changed without requalification." → Biến số cơ bản được phép thay đổi mà không cần đánh giá lại.', a: 1, why: 'Câu này sai về chuyên môn: thay đổi biến số cơ bản (essential) thì PHẢI đánh giá lại (ASME IX QW-251.2). Đọc kỹ cả nghĩa câu và nghĩa kỹ thuật.' },
      { q: '"Linear indications" → Chỉ thị dạng đường (dài ≥ 3 lần rộng trong nhiều tiêu chuẩn PT/MT).', a: 0, why: 'Ví dụ ASME VIII Div.1 Appendix 6/8 định nghĩa chỉ thị dạng đường có chiều dài > 3 lần chiều rộng – đối chiếu bản gốc.' },
    ],
  };

  K.JUDGE.wpsx = {
    intro: 'Đối chiếu WPS – PQR – thẻ thợ (ASME IX, ví dụ giả định). Thực tế hiện trường có phù hợp không?', opts: ['Phù hợp', 'Sai lệch'],
    rows: [
      { q: 'PQR thử trên tấm 12 mm (P-No.1). WPS ghi phạm vi chiều dày 5–24 mm. Hiện trường hàn tấm 20 mm.', a: 0, why: 'QW-451.1: T = 12 mm (10 < T < 19) → phạm vi 5 mm – 2T = 24 mm.' },
      { q: 'Thẻ thợ: SMAW, thử ở tư thế 1G tấm. Hiện trường: hàn ống tư thế 5G.', a: 1, why: 'QW-461.9: 1G chỉ đủ tư thế bằng (F). Cần thẻ 5G hoặc 6G.' },
      { q: 'WPS chỉ ghi E7018 (F-No.4). Thẻ thợ thử bằng E7018. Hiện trường dùng E7016.', a: 1, why: 'E7016 cùng F-No.4 (QW-432) nên thẻ thợ vẫn hiệu lực (QW-404.15). Tuy nhiên que dùng phải có trong WPS: WPS chỉ ghi E7018 thì hiện trường đang sai WPS → sai lệch.' },
      { q: 'PQR không có thử va đập. Dự án yêu cầu thử va đập −20 °C. WPS dẫn chiếu PQR này.', a: 1, why: 'Khi có yêu cầu độ dai va đập, biến số bổ sung (supplementary essential) áp dụng và PQR phải có thử va đập (QW-403.6, QW-406.1…).' },
      { q: 'WPS: gia nhiệt 100 °C tối thiểu. PQR thử với gia nhiệt 150 °C.', a: 0, why: 'QW-406.1: chỉ là biến số cơ bản khi GIẢM gia nhiệt quá 55 °C so với PQR. 150 − 55 = 95 °C, WPS ghi 100 °C ≥ 95 °C → phù hợp.' },
      { q: 'Thẻ thợ hết hiệu lực vì thợ không hàn bằng quá trình đó hơn 6 tháng, không có ghi nhận liên tục.', a: 1, why: 'QW-322.1(a): không dùng quá trình trong 6 tháng → hết hiệu lực.' },
    ],
  };

  A({
    ma: '2.15', ten: 'Ứng suất dư và biến dạng', gio: 2,
    muc_tieu: ['Giải thích nguyên nhân ứng suất dư và các dạng biến dạng', 'Đề xuất và kiểm tra biện pháp kiểm soát biến dạng trong chế tạo'],
    phan: [
      { h: 'Vì sao có ứng suất dư và biến dạng', html: `<p>Kim loại vùng hàn nóng lên thì giãn nở, bị phần nguội xung quanh cản lại; khi nguội nó co ngót nhiều hơn phần xung quanh. Nếu chi tiết <b>bị giữ chặt</b>, phần co ngót bị cản tạo thành <b>ứng suất dư</b> (có thể đạt tới giới hạn chảy). Nếu chi tiết <b>được tự do</b>, co ngót biến thành <b>biến dạng</b>. Hai đại lượng này "đổi" cho nhau: giữ chặt càng nhiều thì biến dạng ít nhưng ứng suất dư cao.</p>
        <table><tr><th>Dạng biến dạng</th><th>Mô tả</th><th>Yếu tố làm tăng</th></tr>
        <tr><td>Co ngang (transverse)</td><td>Chi tiết ngắn lại theo phương vuông góc đường hàn</td><td>Thể tích kim loại đắp, khe hở lớn</td></tr>
        <tr><td>Co dọc (longitudinal)</td><td>Ngắn lại dọc đường hàn</td><td>Đường hàn dài, nhiệt đầu vào cao</td></tr>
        <tr><td>Biến dạng góc (angular)</td><td>Hai tấm gập lên phía mặt hàn</td><td>Vát V một phía, nhiều lớp, mặt hàn lệch trục trung hoà</td></tr>
        <tr><td>Cong / võng (bowing)</td><td>Dầm cong theo chiều dài</td><td>Mối hàn lệch trục trung hoà của tiết diện</td></tr>
        <tr><td>Oằn (buckling)</td><td>Tấm mỏng gợn sóng</td><td>Tấm mỏng, nhiệt đầu vào cao</td></tr></table>` },
      { h: 'Mô phỏng 3D: biến dạng và cách khắc phục', html: wg('distortion3d') },
      { h: 'Biện pháp kiểm soát', html: `<ul><li><b>Thiết kế:</b> giảm kim loại đắp (góc vát nhỏ nhất cho phép, vát X, không hàn thừa), đặt mối hàn gần trục trung hoà, đối xứng.</li>
        <li><b>Chế tạo:</b> đặt ngược (pre-set), uốn ngược trước (pre-bend), đồ gá kẹp, hàn đính đủ và đều, trình tự hàn cân bằng, hàn lùi, hàn nhảy cóc.</li>
        <li><b>Sau hàn:</b> nắn nóng (giới hạn nhiệt độ theo vật liệu – thép tôi ram, thép TMCP có giới hạn riêng, phải có quy trình), nắn cơ khí, PWHT giảm ứng suất.</li></ul>
        ${wg('judge', { k: 'dist' })}` },
    ],
    ghi_nho: ['Giữ chặt → ít biến dạng nhưng ứng suất dư cao; tự do → biến dạng lớn, ứng suất dư thấp hơn.', 'Ít kim loại đắp, cân bằng quanh trục trung hoà là cách giảm biến dạng hiệu quả nhất.', 'Nắn nóng cần quy trình và giới hạn nhiệt độ theo vật liệu.'],
    kiem_tra: [
      ['Vát X hàn xen kẽ hai mặt chủ yếu giảm:', ['Biến dạng góc', 'Rỗ khí', 'Ngậm xỉ', 'Cháy cạnh'], 0],
      ['Kẹp chặt cứng chi tiết khi hàn sẽ:', ['Giảm biến dạng nhưng tăng ứng suất dư', 'Giảm cả hai', 'Tăng cả hai', 'Không ảnh hưởng'], 0],
      ['Hàn góc lớn hơn yêu cầu bản vẽ thì:', ['Tăng biến dạng và chi phí', 'Luôn tốt hơn', 'Giảm biến dạng', 'Giảm nứt'], 0],
    ],
    nguon: 'CSWIP 3.1 Section "Residual stress and distortion"; IWE 1.13 / 3.x (biến dạng); TWI Job Knowledge (distortion) – diễn giải lại.',
  });

  A({
    ma: '2.16', ten: 'Hàn sửa chữa', gio: 1,
    muc_tieu: ['Kiểm tra việc khoét, NDT xác nhận, hàn lại theo quy trình sửa chữa được duyệt'],
    phan: [
      { h: 'Nguyên tắc', html: `<ul><li>Sửa chữa là <b>quy trình được kiểm soát</b>: có NCR/sổ theo dõi, quy trình sửa chữa (WPS dùng lại hoặc WPS riêng), giới hạn số lần sửa cùng một vị trí (thường 1–2 lần theo hợp đồng – kiểm tra tài liệu dự án).</li>
        <li>Phân biệt <b>sửa mặt ngoài</b> (mài cháy cạnh nhẹ, mài lồi) với <b>sửa khuyết tật trong</b> (khoét, hàn lại).</li>
        <li>Rãnh khoét phải đủ rộng để hàn được (góc thành và bán kính đáy), khoét quá hai đầu vết nứt; nứt thì có thể cần khoan chặn đầu vết nứt.</li>
        <li>Sau khi khoét: MT/PT xác nhận sạch; đo độ sâu còn lại để quyết định hàn một phía hay xuyên.</li>
        <li>Sau hàn sửa: NDT lại với cùng phương pháp, mở rộng kiểm tra nếu quy định (ví dụ thêm mối hàn của cùng thợ).</li></ul>` },
      { h: 'Sắp xếp trình tự sửa chữa', html: wg('order_game', { k: 'repair' }) },
      { h: 'Ôn lại từ Cấp 1: khoét và trình tự', html: `${wg('excavate')}${wg('repair_order')}` },
    ],
    ghi_nho: ['Không hàn sửa khi chưa có quy trình và chưa xác nhận khoét sạch.', 'Ghi lại mỗi lần sửa; vượt số lần cho phép → kỹ sư quyết định (cắt bỏ mối hàn).', 'NDT lại sau sửa bằng cùng phương pháp.'],
    kiem_tra: [
      ['Sau khi khoét vết nứt, bước bắt buộc trước khi hàn lại là:', ['MT/PT xác nhận đã loại hết vết nứt', 'Sơn lót', 'Thử áp lực', 'PWHT'], 0],
      ['Rãnh khoét nên:', ['Đủ rộng, đáy tròn, vượt quá hai đầu khuyết tật', 'Hẹp và sâu nhất có thể', 'Đúng bằng chiều dài khuyết tật', 'Không cần quan tâm hình dạng'], 0],
    ],
    nguon: 'CSWIP 3.1 Section "Weld repairs"; ASME VIII/B31.3 (sửa chữa theo quy trình) – diễn giải lại; quy định dự án.',
  });

  A({
    ma: '2.17', ten: 'Hiệu chuẩn thiết bị hàn và dụng cụ đo', gio: 1,
    muc_tieu: ['Phân biệt hiệu chuẩn (calibration), xác nhận (validation) và kiểm tra (verification)', 'Kiểm tra tình trạng hiệu chuẩn của máy hàn và dụng cụ đo'],
    phan: [
      { h: 'Khái niệm', html: `<table><tr><th>Thuật ngữ</th><th>Ý nghĩa</th><th>Ví dụ</th></tr>
        <tr><td>Calibration – hiệu chuẩn</td><td>So sánh với chuẩn có liên kết đo lường, ghi sai số</td><td>Đồng hồ kẹp dòng gửi phòng hiệu chuẩn, có giấy chứng nhận</td></tr>
        <tr><td>Validation – xác nhận</td><td>Chứng minh máy hàn cho ra đúng giá trị hiển thị trong dung sai</td><td>Đo dòng/áp đầu ra máy hàn bằng đồng hồ chuẩn đã hiệu chuẩn</td></tr>
        <tr><td>Verification – kiểm tra</td><td>Kiểm tra nhanh trước khi dùng</td><td>Thước đo mối hàn kiểm với căn mẫu; nhiệt kế với khối chuẩn</td></tr></table>
        <p>Tiêu chuẩn tham khảo: ISO 17662 (hiệu chuẩn, kiểm tra, xác nhận thiết bị trong hàn), EN IEC 60974-14 / EN 50504 (xác nhận thiết bị hàn hồ quang). Dung sai cụ thể: <b>đối chiếu bản gốc</b> và quy trình của xưởng.</p>` },
      { h: 'Đánh giá kết quả xác nhận', html: wg('judge', { k: 'calib' }) },
      { h: 'Ôn lại từ Cấp 1: kiểm tra tem hiệu chuẩn', html: wg('cal_check') },
    ],
    ghi_nho: ['Thiết bị chuẩn phải còn hạn hiệu chuẩn và liên kết đo lường.', 'Máy hàn không đạt → dán nhãn ngừng sử dụng, xem xét các mối hàn đã làm từ lần xác nhận đạt gần nhất.', 'Dụng cụ đo phải có số nhận dạng và hồ sơ.'],
    kiem_tra: [
      ['Đo dòng đầu ra máy hàn bằng đồng hồ chuẩn để so với hiển thị gọi là:', ['Xác nhận (validation)', 'Thử kéo', 'Thử áp', 'PWHT'], 0],
      ['Phát hiện đồng hồ chuẩn hết hạn hiệu chuẩn thì:', ['Kết quả kiểm tra bằng đồng hồ đó không có giá trị', 'Vẫn dùng được', 'Chỉ cần ghi chú', 'Tăng dung sai lên 20%'], 0],
    ],
    nguon: 'ISO 17662; EN IEC 60974-14; CSWIP 3.1 Section "Calibration of welding equipment" – diễn giải lại, dung sai cần đối chiếu bản gốc.',
  });

  A({
    ma: '2.18', ten: 'An toàn hàn hồ quang', gio: 1,
    muc_tieu: ['Nhận diện mối nguy và yêu cầu biện pháp kiểm soát khi giám sát'],
    phan: [
      { h: 'Mối nguy chính', html: `<table><tr><th>Mối nguy</th><th>Biện pháp</th></tr>
        <tr><td>Điện giật</td><td>Cách điện cáp, kẹp mát gần vị trí hàn, găng khô, thiết bị giảm áp không tải nơi ẩm/kín</td></tr>
        <tr><td>Bức xạ hồ quang (UV/IR)</td><td>Mặt nạ đúng số kính, rèm che cho người xung quanh</td></tr>
        <tr><td>Khói, khí hàn</td><td>Hút cục bộ, thông gió, mặt nạ phòng độc (đặc biệt thép không gỉ – Cr6+, thép mạ kẽm)</td></tr>
        <tr><td>Cháy nổ</td><td>Giấy phép làm việc nóng, dọn vật liệu cháy, người canh lửa, bình chữa cháy</td></tr>
        <tr><td>Không gian hạn chế</td><td>Giấy phép, đo khí (O2, khí cháy, khí độc), người canh, thông gió, cứu hộ</td></tr>
        <tr><td>Khí nén, chai khí</td><td>Chai đứng, xích giữ, van chống cháy ngược, không để chai trong không gian kín</td></tr>
        <tr><td>Tiếng ồn, nhiệt, vật sắc, mài</td><td>Nút tai, kính, găng, che chắn đá mài</td></tr></table>` },
      { h: 'Ôn lại từ Cấp 1: tìm mối nguy', html: wg('hazard_scene') },
      { h: 'Kiểm tra giấy phép làm việc nóng', html: wg('judge', { k: 'safe' }) },
    ],
    ghi_nho: ['Giám sát hàn có quyền và trách nhiệm dừng công việc không an toàn.', 'Không gian hạn chế: đo khí trước khi vào và theo chu kỳ; argon/CO2 gây ngạt.', 'Kẹp mát gần vị trí hàn.'],
    kiem_tra: [
      ['Khí argon dùng làm sạch mặt sau ống trong két kín nguy hiểm vì:', ['Gây ngạt do chiếm chỗ oxy', 'Gây nổ', 'Độc như CO', 'Ăn mòn'], 0],
      ['Kẹp mát đặt xa vị trí hàn có thể gây:', ['Dòng điện đi lạc, cháy, hỏng ổ trục', 'Mối hàn đẹp hơn', 'Giảm khói', 'Không ảnh hưởng'], 0],
    ],
    nguon: 'CSWIP 3.1 Section "Health and safety"; ISO 11611/ISO 6385 (tham khảo); quy định an toàn của chủ đầu tư và pháp luật Việt Nam (đối chiếu khi áp dụng).',
  });

  A({
    ma: '2.19', ten: 'Tiếng Anh chuyên ngành hàn', gio: 4,
    muc_tieu: ['Đọc điều khoản tiêu chuẩn (ISO 5817, ASME IX, AWS D1.1) và quy phạm đăng kiểm bằng tiếng Anh', 'Viết NCR, báo cáo giám sát ngắn bằng tiếng Anh'],
    phan: [
      { h: 'Từ khoá trong tiêu chuẩn', html: `<table><tr><th>Từ</th><th>Nghĩa</th><th>Mức ràng buộc</th></tr>
        <tr><td>shall</td><td>phải</td><td>Bắt buộc</td></tr><tr><td>should</td><td>nên</td><td>Khuyến nghị</td></tr>
        <tr><td>may</td><td>có thể, được phép</td><td>Cho phép</td></tr><tr><td>unless otherwise specified</td><td>trừ khi có quy định khác</td><td>Mặc định có thể bị thay đổi</td></tr>
        <tr><td>subject to agreement / as agreed</td><td>theo thoả thuận</td><td>Cần văn bản thoả thuận</td></tr>
        <tr><td>not permitted</td><td>không cho phép</td><td>Cấm</td></tr></table>` },
      { h: 'Đọc hiểu câu tiêu chuẩn', html: wg('judge', { k: 'read' }) },
      { h: 'Thuật ngữ (thẻ lật, trắc nghiệm)', html: wg('flashcards') },
      { h: 'Viết NCR song ngữ', html: wg('ncr_writer') },
      { h: 'Câu mẫu báo cáo (ôn từ Cấp 1)', html: wg('report_phrase') },
    ],
    ghi_nho: ['shall = bắt buộc, should = khuyến nghị, may = cho phép.', 'NCR viết ngắn: cái gì, ở đâu, so với yêu cầu nào, đề xuất xử lý.', 'Luôn ghi số hiệu điều khoản/tiêu chuẩn khi viện dẫn.'],
    kiem_tra: [
      ['"Shall" trong tiêu chuẩn có nghĩa:', ['Bắt buộc', 'Khuyến nghị', 'Tuỳ chọn', 'Không áp dụng'], 0],
      ['"Lack of sidewall fusion" là:', ['Không ngấu thành', 'Cháy cạnh', 'Rỗ khí', 'Lõm chân'], 0],
      ['Câu NCR tốt nhất:', ['Undercut 1.2 mm deep, 30 mm long at 2 o\'clock, exceeds ISO 5817 level C limit. Repair per approved procedure.', 'Weld is bad.', 'Some defects found.', 'Please check.'], 0],
    ],
    nguon: 'ISO/IEC Directives Part 2 (quy ước shall/should/may); CSWIP 3.1 glossary; AWS A3.0 (thuật ngữ) – câu ví dụ được diễn giải, không trích nguyên văn.',
  });

  A({
    ma: 'TH-2', ten: 'Thực hành: VT tấm + ống, macro, đọc WPS/PQR, đối chiếu thẻ thợ; ôn trắc nghiệm', gio: 30,
    muc_tieu: ['Lập báo cáo VT tấm và ống, đánh giá theo tiêu chuẩn chỉ định', 'Đánh giá mẫu macro; phát hiện sai lệch giữa WPS–PQR–thẻ thợ'],
    phan: [
      { h: 'Cách tổ chức (giả định)', html: `<p>30 giờ thực hành [GĐ]: 10 giờ VT tấm và ống trên mẫu thật của xưởng (bộ mẫu VT – xem BO_MAU_VT_THUC_HANH.md), 4 giờ macro, 8 giờ hồ sơ WPS/PQR/thẻ thợ, 4 giờ viết báo cáo/NCR tiếng Anh, 4 giờ ôn trắc nghiệm. Các bài mô phỏng dưới đây dùng để luyện trước khi làm trên mẫu thật.</p>` },
      { h: 'VT ống 3D: tìm và định vị khuyết tật theo giờ đồng hồ', html: wg('pipe_vt') },
      { h: 'VT tấm: đánh giá và lập báo cáo', html: wg('vt_practice') },
      { h: 'Đánh giá mẫu macro', html: wg('macro_view') },
      { h: 'Đối chiếu WPS – PQR – thẻ thợ', html: wg('judge', { k: 'wpsx' }) },
      { h: 'Ôn trắc nghiệm', html: `<p>Làm đề ôn Cấp 2 ở phần "Ôn tập trắc nghiệm" cuối <a href="#/training/2">trang Cấp 2</a> (ngân hàng 300 câu). Ngưỡng đạt [GĐ]: 70%.</p>` },
    ],
    ghi_nho: ['VT ống: ghi vị trí theo giờ đồng hồ nhìn theo chiều dòng chảy, mốc 12 giờ ở đỉnh.', 'Macro: kiểm ngấu, số lớp, khuyết tật trong, kích thước – so với tiêu chuẩn.', 'Đối chiếu WPS/PQR/thẻ thợ theo từng biến số, có số điều khoản.'],
    kiem_tra: [
      ['Vị trí khuyết tật ở đáy ống nằm ngang (5G) ghi là:', ['6 giờ', '12 giờ', '3 giờ', '9 giờ'], 0],
      ['Thợ có thẻ 6G ống SMAW thì đủ hàn:', ['Mọi tư thế ống và tấm (trong giới hạn đường kính, chiều dày)', 'Chỉ tư thế 6G', 'Chỉ tấm', 'Chỉ tư thế bằng'], 0],
    ],
    nguon: 'ASME IX QW-451, QW-461.9, QW-322; ISO 5817; CSWIP 3.1 practical (VT plate/pipe, macro) – nội dung bài thực hành do PHATECO soạn [GĐ].',
  });
})();
