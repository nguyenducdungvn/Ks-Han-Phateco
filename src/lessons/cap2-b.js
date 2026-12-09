/* Bài giảng Cấp 2 – mô-đun 2.6 đến 2.9 */
(function () {
  const K = KSLesson, A = b => K.add(2, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.ORDER.coupon = { intro: 'Sắp xếp trình tự chứng kiến hàn và thử mẫu chứng nhận quy trình (PQR).', steps: ['Duyệt pWPS và kế hoạch thử', 'Kiểm tra vật liệu mẫu (chứng chỉ, số mẻ), vật liệu hàn', 'Đánh dấu mẫu (stamp) có chứng kiến', 'Chứng kiến hàn, ghi thông số thực tế từng lớp', 'VT và NDT mẫu (nếu tiêu chuẩn yêu cầu)', 'Đánh dấu vị trí cắt mẫu thử, chuyển dấu lên từng mẫu', 'Chứng kiến thử cơ tính tại phòng thí nghiệm', 'Xem xét báo cáo thử, lập PQR, ký xác nhận'] };
  K.JUDGE.wpspqr = {
    intro: 'PQR (ASME IX, giả định): SMAW, P-No.1 với P-No.1, tấm T = 20 mm, E7018 (F-No.4, A-No.1), gia nhiệt 100 °C, nhiệt đầu vào tối đa đo được 1,8 kJ/mm, tư thế 1G, không PWHT, có thử va đập. Các dòng sau là nội dung WPS dựa trên PQR này. Dòng nào nằm trong phạm vi PQR hỗ trợ?', opts: ['Được (trong phạm vi)', 'Không được'],
    rows: [
      { q: 'Kết cấu không yêu cầu va đập: chiều dày kim loại cơ bản 5–40 mm', a: 0, why: 'QW-451.1: T từ 19 mm đến dưới 38 mm → 5 mm (3/16 in) đến 2T = 40 mm.' },
      { q: 'Kết cấu có yêu cầu va đập: chiều dày 6–40 mm', a: 1, why: 'Biến số bổ sung QW-403.6: khi có va đập, chiều dày tối thiểu là T hoặc 16 mm, lấy giá trị nhỏ hơn → 16 mm.' },
      { q: 'Gia nhiệt tối thiểu 50 °C', a: 0, why: 'QW-406.1: giảm gia nhiệt quá 55 °C (100 °F) mới phải chứng nhận lại; 100 → 50 là giảm 50 °C.' },
      { q: 'Gia nhiệt tối thiểu 30 °C', a: 1, why: 'Giảm 70 °C > 55 °C → ngoài phạm vi.' },
      { q: 'Tư thế 3G hướng lên, không yêu cầu va đập', a: 0, why: 'Tư thế không phải biến số cơ bản của quy trình SMAW (khi không có yêu cầu va đập).' },
      { q: 'Nhiệt đầu vào tối đa 2,5 kJ/mm cho kết cấu có yêu cầu va đập', a: 1, why: 'QW-409.1 (bổ sung cơ bản): không được vượt nhiệt đầu vào của PQR khi có va đập.' },
      { q: 'Que E6013 (F-No.2) thay cho E7018', a: 1, why: 'QW-404.4: thay đổi F-No. là biến số cơ bản.' },
      { q: 'Thêm PWHT 620 °C cho kết cấu', a: 1, why: 'QW-407.1: PQR không PWHT không hỗ trợ WPS có PWHT.' },
    ],
  };
  K.JUDGE.en10204 = {
    intro: 'Chọn loại tài liệu kiểm tra EN 10204 phù hợp với mô tả.', opts: ['2.1', '2.2', '3.1', '3.2'],
    rows: [
      { q: 'Nhà sản xuất tuyên bố sản phẩm phù hợp đơn hàng, <b>không</b> kèm kết quả thử', a: 0, why: 'Loại 2.1 – công bố phù hợp.' },
      { q: 'Nhà sản xuất tuyên bố phù hợp, kèm kết quả thử <b>không riêng</b> cho lô giao (kiểm tra không đặc thù)', a: 1, why: 'Loại 2.2 – báo cáo thử.' },
      { q: 'Kết quả thử trên chính lô giao, do đại diện kiểm tra <b>độc lập với sản xuất</b> của nhà sản xuất ký', a: 2, why: 'Loại 3.1.' },
      { q: 'Như 3.1 và <b>thêm</b> chữ ký của đại diện bên mua hoặc thanh tra do quy định chỉ định (vd. đăng kiểm)', a: 3, why: 'Loại 3.2.' },
    ],
  };

  A({
    ma: '2.6', ten: 'Thử phá huỷ: kéo, uốn, va đập, độ cứng, macro', gio: 4,
    muc_tieu: ['Chứng kiến cắt mẫu và thử, đối chiếu kết quả với yêu cầu', 'Đọc báo cáo thử cơ tính của phòng thí nghiệm'],
    phan: [
      { h: 'Vì sao thử phá huỷ?', html: `<p>Thử phá huỷ dùng chủ yếu khi <b>chứng nhận quy trình hàn (PQR/WPQR)</b>, <b>chứng nhận thợ</b> (uốn, gãy, macro) và <b>thử sản xuất</b> (production test coupon). Giám sát viên Cấp 2 chứng kiến: đánh dấu mẫu, vị trí cắt, kích thước mẫu, nhiệt độ thử, cách đọc kết quả, và kiểm tra báo cáo phòng thí nghiệm (phòng có công nhận ISO/IEC 17025 nếu hợp đồng yêu cầu).</p>
        <table><tr><th>Thử</th><th>Đo/đánh giá</th><th>Tiêu chuẩn thử thường gặp</th></tr><tr><td>Kéo ngang</td><td>Độ bền kéo liên kết, vị trí gãy</td><td>ISO 4136, ASME QW-150</td></tr><tr><td>Kéo dọc kim loại hàn</td><td>Giới hạn chảy, độ bền, độ giãn dài của kim loại hàn</td><td>ISO 5178</td></tr><tr><td>Uốn mặt/chân/cạnh</td><td>Độ dẻo, khuyết tật mở ra</td><td>ISO 5173, ASME QW-160</td></tr><tr><td>Va đập Charpy V</td><td>Năng lượng hấp thụ ở nhiệt độ thử</td><td>ISO 148-1, ISO 9016</td></tr><tr><td>Độ cứng Vickers</td><td>Độ cứng các vùng</td><td>ISO 6507-1, ISO 9015-1</td></tr><tr><td>Macro / micro</td><td>Độ ngấu, khuyết tật, số lượt, HAZ</td><td>ISO 17639</td></tr></table>` },
      { h: 'Trình tự chứng kiến mẫu PQR', html: wg('order_game', { k: 'coupon' }) },
      { h: 'Thử kéo', html: wg('tensile_sim') },
      { h: 'Thử uốn', html: `${wg('bend_sim')}<p class="mu">Uốn mặt: mặt mối hàn ở phía lồi; uốn chân: gốc ở phía lồi; uốn cạnh: dùng cho tấm dày (thường ≥ 10 mm theo ASME).</p>` },
      { h: 'Thử va đập Charpy', html: `${wg('charpy_sim')}<p>Lưu ý khi chứng kiến: vị trí khía (kim loại hàn, đường nóng chảy, HAZ + 2 mm…), nhiệt độ thử và thời gian giữ nhiệt mẫu, mẫu kích thước nhỏ (sub-size) có hệ số quy đổi, đánh dấu mẫu khi lấy ra khỏi bể lạnh và đập trong vài giây.</p>` },
      { h: 'Độ cứng', html: wg('hardness_sim') },
      { h: 'Macro', html: wg('macro_view') },
    ],
    ghi_nho: ['Kéo ngang: gãy ở mối hàn phải ≥ Rm tối thiểu; ASME cho phép gãy ở kim loại cơ bản thấp hơn tới 5%.', 'Uốn ASME: không có bất liên tục hở > 3 mm trên mặt lồi.', 'Charpy: kiểm cả trung bình và giá trị đơn lẻ, đúng nhiệt độ và vị trí khía.', 'HAZ thường cứng nhất.'],
    kiem_tra: [
      ['Mẫu kéo 20 × 12 mm, lực lớn nhất 120 kN. Rm =', ['400 MPa', '500 MPa', '600 MPa', '240 MPa'], 1],
      ['Thử uốn chủ yếu đánh giá:', ['Độ cứng', 'Độ dẻo và khuyết tật mở ra trên mặt lồi', 'Thành phần hoá', 'Độ dai ở nhiệt độ thấp'], 1],
      ['Vết đâm HV10 có đường chéo trung bình 0,25 mm. HV ≈', ['148', '297', '371', '742'], 1],
      ['Macro không dùng để:', ['Xem độ ngấu', 'Đếm số lượt hàn', 'Đo năng lượng va đập', 'Phát hiện không ngấu thành'], 2],
    ],
    nguon: 'ASME IX QW-150, QW-160 (QW-163), QW-153; ISO 15614-1 (thử quy trình, giới hạn độ cứng); ISO 4136, 5173, 9016, 9015-1, 17639; CSWIP 3.1 Section "Mechanical testing".',
  });

  A({
    ma: '2.7', ten: 'NDT: nguyên lý RT, UT, MT, PT; đọc báo cáo NDT', gio: 4,
    muc_tieu: ['Đọc và đánh giá báo cáo NDT: phạm vi, kỹ thuật, độ nhạy, kết luận', 'Nêu giới hạn phát hiện của từng phương pháp'],
    phan: [
      { h: 'Ôn nguyên lý qua mô phỏng', html: `<p>Bốn mô phỏng dưới đây dùng chung với Cấp 1. Ở Cấp 2, chú ý <b>giới hạn</b>: MT phụ thuộc hướng; PT chỉ khuyết tật hở; UT phụ thuộc góc tới mặt phản xạ; RT kém với khuyết tật phẳng nằm lệch tia.</p>${wg('mt_sim')}${wg('ut_sim')}${wg('rt_film')}` },
      { h: 'Chọn phương pháp và mức kiểm tra', html: `<p>Hệ ISO: <b>ISO 17635</b> hướng dẫn chọn phương pháp theo vật liệu, chiều dày, loại liên kết; mỗi phương pháp có tiêu chuẩn kỹ thuật và tiêu chuẩn mức chấp nhận tương ứng với mức chất lượng ISO 5817:</p>
        <table><tr><th>Phương pháp</th><th>Kỹ thuật</th><th>Mức chấp nhận</th></tr><tr><td>VT</td><td>ISO 17637</td><td>ISO 5817</td></tr><tr><td>PT</td><td>ISO 3452-1</td><td>ISO 23277</td></tr><tr><td>MT</td><td>ISO 17638</td><td>ISO 23278</td></tr><tr><td>UT</td><td>ISO 17640</td><td>ISO 11666</td></tr><tr><td>RT</td><td>ISO 17636-1/-2</td><td>ISO 10675-1</td></tr></table>
        <p class="mu">Ví dụ tương ứng: ISO 5817 mức C ↔ ISO 10675-1 mức chấp nhận 2 (RT). Kiểm tra bảng tương ứng trong ISO 17635 bản hiện hành.</p>` },
      { h: 'Xem xét một báo cáo RT', html: wg('rt_report') },
      { h: 'Danh mục xem xét báo cáo NDT', html: `<ol><li>Định danh: mối hàn, vị trí, chiều dài/khoảng đã kiểm tra, % theo yêu cầu.</li><li>Quy trình NDT đã duyệt, tiêu chuẩn kỹ thuật, lớp/kỹ thuật.</li><li>Thiết bị, hiệu chuẩn; độ nhạy (IQI, mức chuẩn UT, cường độ từ trường MT, nhiệt độ PT).</li><li>Thời điểm kiểm tra (sau thời gian chờ, sau PWHT nếu yêu cầu).</li><li>Tiêu chí chấp nhận đúng tiêu chuẩn và mức.</li><li>Chỉ thị ghi nhận: vị trí, kích thước, loại; kết luận từng chỉ thị.</li><li>Người thực hiện và đánh giá: tên, cấp chứng chỉ ISO 9712 (hoặc tương đương), chữ ký, ngày.</li></ol>` },
    ],
    ghi_nho: ['Mỗi phương pháp NDT có tiêu chuẩn kỹ thuật và tiêu chuẩn mức chấp nhận riêng, tương ứng mức ISO 5817.', 'Báo cáo phải chứng minh: đúng phạm vi, đúng độ nhạy, đúng tiêu chí, đúng người.', 'Người cấp 1 không đánh giá kết quả.'],
    kiem_tra: [
      ['Mức chấp nhận RT theo ISO 10675-1 tương ứng ISO 5817 mức C:', ['Mức 1', 'Mức 2', 'Mức 3', 'Mức 4'], 1],
      ['IQI trên phim dùng để:', ['Đánh dấu vị trí', 'Chứng minh độ nhạy (chất lượng ảnh)', 'Đo chiều dày', 'Trang trí'], 1],
      ['Người được đánh giá và ký kết quả NDT theo ISO 9712 tối thiểu là:', ['Cấp 1', 'Cấp 2', 'Chỉ cấp 3', 'Không cần chứng chỉ'], 1],
    ],
    nguon: 'ISO 17635:2016; ISO 10675-1; ISO 17636-1; ISO 9712; CSWIP 3.1 Section "NDT".',
  });

  A({
    ma: '2.8', ten: 'WPS/PQR và chứng chỉ thợ hàn', gio: 5,
    muc_tieu: ['Đối chiếu WPS với PQR, kiểm tra biến số và phạm vi chấp nhận', 'Chứng kiến thi thợ hàn và lập hồ sơ theo ASME IX / ISO 9606-1'],
    phan: [
      { h: 'Biến số và phạm vi', html: `<p>ASME IX chia biến số quy trình thành: <b>cơ bản</b> (essential – thay đổi phải có PQR mới), <b>bổ sung cơ bản</b> (supplementary essential – chỉ khi có yêu cầu va đập), <b>không cơ bản</b> (nonessential – sửa WPS, không cần PQR mới). Hệ ISO (ISO 15614-1) dùng khái niệm <b>phạm vi chứng nhận</b> (range of qualification) cho từng biến số.</p>
        <table><tr><th>Nhóm biến số</th><th>Ví dụ ASME IX (SMAW)</th></tr><tr><td>Kim loại cơ bản</td><td>P-No., chiều dày (QW-451), chiều dày tối thiểu khi va đập</td></tr><tr><td>Vật liệu hàn</td><td>F-No., A-No., chiều dày kim loại đắp</td></tr><tr><td>Gia nhiệt</td><td>Giảm quá 55 °C</td></tr><tr><td>PWHT</td><td>Có/không, dải nhiệt độ</td></tr><tr><td>Điện, kỹ thuật</td><td>Nhiệt đầu vào (khi va đập), đường hàn rộng/hẹp…</td></tr></table>${wg('judge', { k: 'wpspqr' })}` },
      { h: 'Chứng nhận thợ hàn', html: `<p>Chứng chỉ thợ có biến số riêng (ASME QW-350, ISO 9606-1): quá trình, loại mối hàn, F-No./nhóm vật liệu hàn, chiều dày, đường kính ống, tư thế, đệm lót, hướng hàn đứng. Ôn lại bài tập phạm vi của Cấp 1:</p>${wg('welder_card')}
        <p>Khi <b>chứng kiến thi thợ</b>: xác minh danh tính, WPS dùng thi, mẫu được đánh dấu trước, tư thế cố định đúng (không xoay mẫu khi thi 5G/6G), thợ không được mài sửa lớp phủ trừ khi quy định cho phép, ghi thông số, chuyển mẫu đi thử (RT hoặc uốn).</p>` },
      { h: 'Trình tự chứng kiến PQR', html: wg('order_game', { k: 'coupon' }) },
    ],
    ghi_nho: ['Biến số cơ bản đổi → PQR mới; bổ sung cơ bản chỉ khi có va đập; không cơ bản → sửa WPS.', 'Chiều dày ASME: T 19–38 mm → 5 mm đến 2T; có va đập → tối thiểu min(T, 16 mm).', 'Giảm gia nhiệt > 55 °C là biến số cơ bản.'],
    kiem_tra: [
      ['Thay đổi biến số cơ bản của WPS (ASME IX) đòi hỏi:', ['Chỉ ghi chú', 'PQR mới', 'Thợ mới', 'Không gì cả'], 1],
      ['Biến số bổ sung cơ bản áp dụng khi:', ['Luôn luôn', 'Có yêu cầu thử va đập', 'Hàn ống', 'Có PWHT'], 1],
      ['PQR T = 20 mm, không va đập. Phạm vi chiều dày WPS (QW-451.1):', ['10–20 mm', '5–40 mm', '1,5–20 mm', 'Không giới hạn'], 1],
    ],
    nguon: 'ASME BPVC Section IX 2025: QW-250 (biến số SMAW), QW-403.6, QW-404.4, QW-406.1, QW-407.1, QW-409.1, QW-451.1; ISO 15614-1:2017+A1; ISO 9606-1:2017.',
  });

  A({
    ma: '2.9', ten: 'Kiểm tra vật liệu, truy xuất, chứng chỉ EN 10204', gio: 2,
    muc_tieu: ['Kiểm tra chứng chỉ 3.1/3.2 với vật liệu thật', 'Duy trì truy xuất khi cắt, chuyển số mẻ'],
    phan: [
      { h: 'Các loại tài liệu kiểm tra EN 10204', html: wg('judge', { k: 'en10204' }) },
      { h: 'Đối chiếu chứng chỉ với vật liệu thật', html: `<p>Kiểm tra: mác/tiêu chuẩn sản xuất, số mẻ (heat) và số lô/tấm, kích thước, thành phần hoá (và CE nếu yêu cầu), cơ tính, va đập đúng nhiệt độ, trạng thái cung cấp (cán thường, thường hoá, TMCP), xử lý nhiệt, kiểm tra siêu âm tấm (nếu yêu cầu), dấu của đăng kiểm/thanh tra khi là 3.2.</p>${wg('cert_check')}` },
      { h: 'Truy xuất khi cắt', html: `${wg('heat_transfer')}<p>Phương pháp chuyển dấu: đóng dấu thép (ít ứng suất), sơn/bút sơn chịu nhiệt, mã vạch/QR trên sơ đồ cắt. Với thép không gỉ và vật liệu nhạy, dùng dấu ít ứng suất, không dùng bút chứa clo, lưu huỳnh.</p>` },
    ],
    ghi_nho: ['2.1 công bố; 2.2 báo cáo thử chung; 3.1 thử trên lô giao, kiểm tra viên độc lập của nhà sản xuất; 3.2 thêm xác nhận của bên mua/thanh tra.', 'Chuyển số mẻ trước khi cắt; mất dấu = mất truy xuất.'],
    kiem_tra: [
      ['Chứng chỉ có chữ ký của đăng kiểm cùng nhà sản xuất là loại:', ['2.2', '3.1', '3.2', '2.1'], 2],
      ['Khi cắt tấm thành nhiều chi tiết cần:', ['Chuyển số mẻ lên từng chi tiết trước khi cắt', 'Ghi vào sổ cá nhân', 'Không cần', 'Chỉ chi tiết lớn'], 0],
    ],
    nguon: 'EN 10204:2004; CSWIP 3.1 Section "Materials inspection".',
  });
})();
