/* Bài giảng đào tạo thợ hàn – T.1 đến T.6 */
(function () {
  const K = KSLesson, A = b => K.add('T', b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.JUDGE.safeT = {
    intro: 'Bạn là thợ hàn. Làm như vậy có an toàn không?', opts: ['An toàn', 'Không an toàn'],
    rows: [
      { q: 'Mặt nạ hàn kính số 11 cho hàn que 120 A, đeo kính trắng bên trong để gõ xỉ', a: 0, why: 'Kính trắng bảo vệ mắt khi gõ xỉ, mài. Số kính chọn theo dòng hàn (tham khảo bảng của nhà sản xuất / EN 169).' },
      { q: 'Áo bảo hộ bằng sợi tổng hợp, xắn tay áo cho mát', a: 1, why: 'Sợi tổng hợp chảy dính vào da khi gặp tia lửa; da tay hở bị bỏng tia UV. Mặc áo cotton/da chống cháy, cài kín cổ tay.' },
      { q: 'Đứng trên sàn ướt, găng tay ướt, thay que bằng tay trần', a: 1, why: 'Nguy cơ điện giật. Găng khô, đứng trên tấm cách điện, không chạm que khi máy đang có điện.' },
      { q: 'Hàn tôn mạ kẽm trong phòng kín không có hút khói', a: 1, why: 'Khói kẽm gây sốt khói kim loại. Cần hút khói tại chỗ và khẩu trang lọc phù hợp.' },
      { q: 'Trước khi vào két kín, hỏi người giám sát kết quả đo khí và giấy phép', a: 0, why: 'Không vào không gian kín khi chưa có giấy phép và kết quả đo khí đạt.' },
      { q: 'Treo kìm hàn lên chai khí cho tiện', a: 1, why: 'Hồ quang có thể làm hỏng thành chai, gây nổ. Không để kìm, mỏ hàn chạm chai khí.' },
      { q: 'Báo ngay cho tổ trưởng khi thấy cáp hàn bị tróc vỏ', a: 0, why: 'Dừng dùng cáp hỏng, báo để thay.' },
    ],
  };
  K.JUDGE.wpsT = {
    intro: 'Thẻ WPS tại chỗ hàn (ví dụ): SMAW, que E7018 Ø3,2 mm, dòng 90–140 A DCEP; gia nhiệt tối thiểu 50 °C; giữa lớp tối đa 250 °C; tư thế 1G, 2G, 3G (lên); làm sạch xỉ mỗi lớp. Thực tế dưới đây đúng hay sai WPS?', opts: ['Đúng WPS', 'Sai WPS'],
    rows: [
      { q: 'Dùng que E7018 Ø3,2, dòng 125 A, cực dương ở que (DCEP)', a: 0, why: 'Trong phạm vi.' },
      { q: 'Hết que Ø3,2, dùng que Ø4,0 cho nhanh', a: 1, why: 'Đường kính que khác WPS – hỏi giám sát/kỹ sư trước, không tự đổi.' },
      { q: 'Hàn 3G đi từ trên xuống cho nhanh', a: 1, why: 'WPS ghi 3G hàn lên. Hàn xuống là thay đổi kỹ thuật, dễ không ngấu.' },
      { q: 'Sáng sớm tấm 25 °C, không gia nhiệt vì "trời nóng rồi"', a: 1, why: 'Phải đạt tối thiểu 50 °C và đo bằng bút sáp/nhiệt kế.' },
      { q: 'Lớp thứ 3 đo được 180 °C trước khi hàn tiếp', a: 0, why: 'Dưới 250 °C tối đa.' },
      { q: 'Dùng que E6013 vì que E7018 trong ống giữ nhiệt đã hết', a: 1, why: 'Sai loại que. Lấy que E7018 đúng quy định từ kho/lò giữ nhiệt.' },
    ],
  };
  K.JUDGE.selfvt = {
    intro: 'Tự kiểm mối hàn của mình trước khi báo giám sát. Mối hàn có cần sửa không? (Tiêu chí ví dụ: ISO 5817 mức C, chiều dày 10 mm.)', opts: ['Giao được', 'Phải sửa / báo'],
    rows: [
      { q: 'Còn xỉ bám trên bề mặt và bắn toé dày quanh mối hàn', a: 1, why: 'Làm sạch xỉ và bắn toé trước khi giao để kiểm tra được.' },
      { q: 'Mối hàn góc chân 6 mm, bản vẽ yêu cầu 6 mm, mặt hơi lồi, đều', a: 0, why: 'Đạt kích thước, hình dạng tốt.' },
      { q: 'Vết nứt nhỏ ở miệng hàn cuối đường', a: 1, why: 'Nứt không được chấp nhận ở mọi mức – báo giám sát, không tự hàn đè lên.' },
      { q: 'Vết gây hồ quang trên mặt tấm ngoài rãnh hàn', a: 1, why: 'Không gây hồ quang ngoài rãnh. Báo để mài và kiểm tra (có thể cần MT/PT).' },
      { q: 'Cháy cạnh sâu khoảng 0,3 mm, ngắn, mép đều', a: 0, why: 'Với mức C tấm 10 mm, cháy cạnh ngắn ≤ 0,5 mm thường được chấp nhận (đối chiếu bảng ISO 5817).' },
      { q: 'Đường hàn lõm thấp hơn mặt tấm ở một đoạn (thiếu đầy)', a: 1, why: 'Thiếu đầy: hàn bổ sung theo WPS.' },
    ],
  };
  K.JUDGE.smaw = {
    intro: 'Thói quen khi hàn que – đúng hay sai?', opts: ['Đúng', 'Sai'],
    rows: [
      { q: 'Gây hồ quang ngay trong rãnh hàn, phía trước điểm bắt đầu rồi kéo lùi lại', a: 0, why: 'Vết gây hồ quang sẽ bị nóng chảy lại, không để lại khuyết tật trên mặt tấm.' },
      { q: 'Hàn đè lên xỉ lớp trước cho nhanh', a: 1, why: 'Gây ngậm xỉ. Gõ và chải sạch xỉ từng lớp.' },
      { q: 'Khi dừng que, lùi lại một chút để lấp đầy miệng hàn', a: 0, why: 'Giảm lõm và nứt miệng hàn.' },
      { q: 'Que bazơ (E7018) dùng hồ quang dài để dễ nhìn', a: 1, why: 'Que bazơ cần hồ quang ngắn; hồ quang dài gây rỗ khí.' },
      { q: 'Nối que: mài vát điểm dừng, gây hồ quang trước điểm nối rồi lùi về', a: 0, why: 'Kỹ thuật nối que đúng.' },
      { q: 'Đập que vào tấm cho rơi thuốc bọc ở đầu khi khó mồi hồ quang', a: 1, why: 'Làm hỏng thuốc bọc, mất bảo vệ đầu đường hàn. Mồi bằng cách quẹt nhẹ trong rãnh.' },
    ],
  };

  A({
    ma: 'T.1', ten: 'An toàn lao động khi hàn và cắt', gio: 4,
    muc_tieu: ['Nhận biết mối nguy ở chỗ hàn, dùng đúng phương tiện bảo vệ', 'Biết khi nào phải dừng việc và báo cáo'],
    phan: [
      { h: 'Phương tiện bảo vệ cá nhân', html: `<table><tr><th>Bộ phận</th><th>Phương tiện</th><th>Ghi chú</th></tr><tr><td>Mắt, mặt</td><td>Mặt nạ hàn đúng số kính, kính trắng khi gõ xỉ/mài</td><td>Số kính tăng theo dòng hàn</td></tr><tr><td>Thân</td><td>Quần áo cotton/da chống cháy, tạp dề da</td><td>Không sợi tổng hợp, không túi hở</td></tr><tr><td>Tay</td><td>Găng da khô</td><td>Găng TIG mỏng hơn</td></tr><tr><td>Chân</td><td>Giày bảo hộ mũi thép, cổ cao</td><td>Ống quần trùm ngoài giày</td></tr><tr><td>Hô hấp</td><td>Hút khói tại chỗ, khẩu trang lọc</td><td>Bắt buộc với inox, mạ kẽm, không gian kín</td></tr><tr><td>Tai</td><td>Nút tai khi mài, thổi than</td><td></td></tr></table>` },
      { h: 'Tìm mối nguy trong xưởng', html: wg('hazard_scene') },
      { h: 'Tình huống', html: wg('judge', { k: 'safeT' }) },
    ],
    ghi_nho: ['Thấy không an toàn thì dừng và báo.', 'Không gian kín: có giấy phép và đo khí mới vào.', 'Găng khô, cáp tốt, kẹp mát gần chỗ hàn.'],
    kiem_tra: [
      ['Quần áo khi hàn nên làm bằng:', ['Cotton hoặc da chống cháy', 'Sợi tổng hợp', 'Ni lông', 'Bất kỳ'], 0],
      ['Hàn tôn mạ kẽm cần thêm:', ['Hút khói và khẩu trang lọc', 'Dòng điện cao hơn', 'Que to hơn', 'Không cần gì'], 0],
    ],
    nguon: 'Quy định an toàn của xưởng/dự án; tài liệu an toàn hàn (ISO 11611, EN 169 – tham khảo); bài giảng an toàn Cấp 1 – diễn giải lại.',
  });

  A({
    ma: 'T.2', ten: 'Kiến thức chung: liên kết, tư thế, ký hiệu, đọc WPS', gio: 6,
    muc_tieu: ['Gọi đúng tên liên kết và tư thế (ASME/AWS và ISO 6947)', 'Đọc thẻ WPS tại chỗ hàn và làm đúng thông số'],
    phan: [
      { h: 'Các loại liên kết', html: wg('joint3d') },
      { h: 'Tư thế hàn 1F → 6G', html: wg('pos3d') },
      { h: 'Đọc WPS tại chỗ hàn', html: `<p>WPS là "công thức" hàn đã được thử và duyệt. Thợ phải làm đúng: <b>quá trình, loại và cỡ que/dây, dòng – áp – cực tính, tư thế và chiều hàn, gia nhiệt, nhiệt độ giữa lớp, khí và lưu lượng, làm sạch</b>. Không chắc thì hỏi giám sát, không tự đổi.</p>${wg('judge', { k: 'wpsT' })}` },
      { h: 'Ký hiệu hàn trên bản vẽ', html: wg('symbol_quiz') },
    ],
    ghi_nho: ['WPS là bắt buộc, không phải gợi ý.', 'Tư thế: F = hàn góc, G = giáp mối; ISO dùng PA, PB, PC…', 'Thấy bản vẽ không rõ thì hỏi trước khi hàn.'],
    kiem_tra: [
      ['Tư thế 3G là:', ['Giáp mối đứng', 'Hàn góc trần', 'Giáp mối sấp', 'Ống xoay'], 0],
      ['Hết que đúng cỡ trong WPS, thợ nên:', ['Báo giám sát, lấy que đúng', 'Dùng que khác cỡ', 'Dùng que loại khác', 'Tự tăng dòng'], 0],
    ],
    nguon: 'ISO 6947; ASME IX QW-461; AWS A3.0; WPS ví dụ do PHATECO soạn.',
  });

  A({
    ma: 'T.3', ten: 'Chuẩn bị mép, lắp ghép, hàn đính, gia nhiệt', gio: 4,
    muc_tieu: ['Kiểm tra góc vát, mặt gốc, khe hở, lệch mép trước khi hàn', 'Hàn đính đúng cách, gia nhiệt và đo nhiệt độ theo WPS'],
    phan: [
      { h: 'Kích thước rãnh hàn', html: wg('groove2d') },
      { h: 'Trình tự chuẩn bị', html: wg('order_game', { k: 'prep' }) },
      { h: 'Kiểm tra lắp ghép', html: wg('judge', { k: 'fitup' }) },
      { h: 'Gia nhiệt và đo nhiệt độ', html: `<p>Hàn đính cũng phải theo WPS (gia nhiệt, que đúng loại) vì mối đính sẽ nằm trong mối hàn. Đính đủ dài, đủ dày, cách đều; mài vát hai đầu mối đính khi hàn lót đi qua.</p>${wg('preheat_sim')}` },
    ],
    ghi_nho: ['Lắp ghép sai thì không hàn – báo để sửa.', 'Mối đính là một phần mối hàn: làm theo WPS.', 'Đo nhiệt độ đúng vị trí (cách mép rãnh theo quy định).'],
    kiem_tra: [
      ['Khe hở gốc quá lớn khi hàn lót thường gây:', ['Thủng, chảy xệ, lồi chân quá mức', 'Rỗ khí', 'Nứt nóng', 'Không ảnh hưởng'], 0],
      ['Hàn đính cần:', ['Theo WPS: que đúng loại, gia nhiệt nếu yêu cầu', 'Que nào cũng được', 'Không cần làm sạch', 'Đính càng ngắn càng tốt'], 0],
    ],
    nguon: 'ISO 9692-1 (chuẩn bị mép); ISO 13916 (đo nhiệt độ gia nhiệt) – diễn giải lại.',
  });

  A({
    ma: 'T.4', ten: 'Khuyết tật hàn và tự kiểm tra bằng mắt', gio: 6,
    muc_tieu: ['Nhận biết khuyết tật, biết nguyên nhân từ tay nghề và thông số', 'Tự kiểm VT mối hàn của mình trước khi giao'],
    phan: [
      { h: 'Thư viện khuyết tật', html: wg('defect_gallery') },
      { h: 'Thông số sai → khuyết tật nào?', html: wg('cause_sim') },
      { h: 'Khuyết tật 3D', html: wg('defect_3d') },
      { h: 'Tự kiểm trước khi giao', html: wg('judge', { k: 'selfvt' }) },
    ],
    ghi_nho: ['Thợ giỏi tự kiểm trước khi giám sát kiểm.', 'Nứt: báo ngay, không hàn đè.', 'Khuyết tật lặp lại → tìm nguyên nhân ở thông số và tay nghề.'],
    kiem_tra: [
      ['Cháy cạnh thường do:', ['Dòng cao, hồ quang dài, đi nhanh, góc que sai', 'Que khô', 'Gia nhiệt', 'Dòng thấp'], 0],
      ['Ngậm xỉ thường do:', ['Không làm sạch xỉ giữa lớp, dòng thấp', 'Dòng cao', 'Gió', 'Gia nhiệt cao'], 0],
    ],
    nguon: 'ISO 6520-1 (phân loại khuyết tật); ISO 5817 (mức chất lượng) – diễn giải lại.',
  });

  A({
    ma: 'T.5', ten: 'Kỹ thuật cơ bản: tốc độ, chiều dài hồ quang, góc que/mỏ (bậc 0)', gio: 4,
    muc_tieu: ['Giữ tốc độ và vị trí đều', 'Hiểu ảnh hưởng của góc và chiều dài hồ quang tới hình dạng đường hàn'],
    phan: [
      { h: 'Luyện tay hàn ảo', html: wg('weld_practice') },
      { h: 'Góc que theo tư thế (3D)', html: wg('angle3d') },
      { h: 'Thông số và hình dạng mối hàn', html: wg('params_sim') },
    ],
    ghi_nho: ['Tư thế người vững, tựa tay, nhìn mép vũng hàn.', 'Tốc độ đều quan trọng hơn tốc độ nhanh.', 'Hồ quang ngắn và đều; góc que đúng tư thế.'],
    kiem_tra: [
      ['Đi quá nhanh thì đường hàn:', ['Nhỏ, dễ cháy cạnh và thiếu ngấu', 'To, chảy tràn', 'Không đổi', 'Đẹp hơn'], 0],
      ['Hàn đứng lên (3F/3G) đầu que thường:', ['Chúc lên một góc nhỏ', 'Chúc xuống', 'Song song mặt tấm', 'Bất kỳ'], 0],
    ],
    nguon: 'Tài liệu đào tạo thợ hàn (giáo trình kỹ thuật hàn) – góc tham khảo, giảng viên quyết định.',
  });

  A({
    ma: 'T.6', ten: 'Hàn tay SMAW (que hàn)', gio: 5,
    muc_tieu: ['Chọn, sấy, giữ que đúng cách', 'Hàn góc và giáp mối các tư thế, nối que, đổi lớp, làm sạch xỉ'],
    phan: [
      { h: 'Quá trình SMAW', html: wg('process_anim') },
      { h: 'Đọc ký hiệu que', html: wg('consumable_decoder') },
      { h: 'Sấy và giữ que ít hydro', html: wg('judge', { k: 'hydro' }) },
      { h: 'Thói quen tốt khi hàn que', html: wg('judge', { k: 'smaw' }) },
    ],
    ghi_nho: ['Que bazơ: sấy – giữ nhiệt – ống giữ nhiệt; hồ quang ngắn.', 'Gõ sạch xỉ từng lớp, nối que đúng cách.', 'Không gây hồ quang ngoài rãnh.'],
    kiem_tra: [
      ['Que E7018 để ngoài trời qua đêm thì:', ['Phải sấy lại theo quy định hoặc loại bỏ', 'Dùng ngay', 'Tăng dòng để bù', 'Ngâm nước'], 0],
      ['Chiều dài hồ quang que hàn khoảng:', ['Bằng đường kính lõi que', '3 lần đường kính', 'Càng dài càng tốt', 'Chạm vào vũng hàn'], 0],
    ],
    nguon: 'AWS A5.1; ISO 2560; hướng dẫn nhà sản xuất que hàn – diễn giải lại.',
  });
})();
