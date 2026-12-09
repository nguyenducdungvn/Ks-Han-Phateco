/* Bài giảng Cấp 3 – mô-đun 3.5 đến 3.8 */
(function () {
  const K = KSLesson, A = b => K.add(3, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.REVIEW.wps1 = {
    intro: 'Duyệt kỹ thuật WPS dựa trên PQR theo ASME IX (hồ sơ ví dụ, không yêu cầu thử va đập).',
    docs: [
      { name: 'PQR-021 (ví dụ)', rows: [
        ['Vật liệu', 'SA-516 Gr.70 (P-No.1 Gr.2) + cùng loại'],
        ['Chiều dày mẫu T', '25 mm'],
        ['Quá trình', 'SMAW, E7018 (F-No.4, A-No.1)'],
        ['Gia nhiệt / giữa lớp', '100 °C min / 250 °C max'],
        ['PWHT', 'Không'],
        ['Thử kéo', '520 MPa (gãy KL cơ bản); 470 MPa (gãy kim loại mối hàn)', 'ten'],
        ['Uốn cạnh 4 mẫu', '3 mẫu đạt; 1 mẫu có chỉ thị hở 4 mm', 'bend'],
        ['Chứng nhận của nhà sản xuất', '(trống – chưa ký)', 'sig'],
      ] },
      { name: 'WPS-021 (ví dụ)', rows: [
        ['PQR hỗ trợ', 'PQR-012', 'ref'],
        ['Phạm vi chiều dày', '5 – 60 mm', 'thk'],
        ['Vật liệu hàn', 'E7018, E7016 (F-No.4)'],
        ['Tư thế', 'Mọi tư thế'],
        ['Gia nhiệt tối thiểu', '40 °C', 'pre'],
        ['Nhiệt độ giữa lớp tối đa', '300 °C'],
        ['PWHT', '620 °C × 1 h', 'pwht'],
        ['Dòng điện / cực tính', 'DCEP, 90–160 A'],
      ] },
    ],
    issues: {
      ten: 'QW-153: mẫu gãy trong kim loại mối hàn phải ≥ độ bền kéo tối thiểu quy định (485 MPa cho SA-516 Gr.70). 470 MPa không đạt → PQR không đạt.',
      bend: 'QW-163: chỉ thị hở > 3 mm theo mọi hướng trên bề mặt lồi mẫu uốn là không đạt.',
      sig: 'PQR phải được nhà sản xuất/nhà thầu chứng nhận (ký) – hồ sơ chưa hoàn chỉnh.',
      ref: 'Số PQR dẫn chiếu không khớp (PQR-012 ≠ PQR-021): lỗi truy xuất hồ sơ.',
      thk: 'QW-451.1: T = 25 mm (19 ≤ T < 38) → phạm vi kim loại cơ bản 5 mm đến 2T = 50 mm. 60 mm vượt phạm vi.',
      pre: 'QW-406.1: giảm gia nhiệt > 55 °C so với PQR là biến số cơ bản. 100 − 55 = 45 °C; WPS ghi 40 °C → vượt.',
      pwht: 'QW-407.1: PQR không PWHT thì WPS không được có PWHT (biến số cơ bản) – cần PQR có PWHT.',
    },
  };
  K.JUDGE.design = {
    intro: 'Duyệt chi tiết liên kết trên bản vẽ chế tạo: chấp nhận hay đề xuất sửa?', opts: ['Chấp nhận', 'Đề xuất sửa'],
    rows: [
      { q: 'Liên kết chữ T tấm dày 60 mm chịu kéo theo chiều dày, thép không có yêu cầu Z', a: 1, why: 'Nguy cơ tách lớp (lamellar tearing). Đề xuất thép có tính chất theo chiều dày (ví dụ cấp Z25 theo EN 10164) hoặc đổi chi tiết, bơ lớp đệm.' },
      { q: 'Tấm lót (backing) để lại trong mối hàn giáp mối của kết cấu chịu mỏi cao', a: 1, why: 'Tấm lót để lại tạo khe và tập trung ứng suất ở gốc → lớp FAT thấp. Cân nhắc tháo lót và hàn hai phía/làm sạch gốc.' },
      { q: 'Hàn góc gián đoạn ở vùng tiếp xúc nước biển, không sơn được khe', a: 1, why: 'Khe giữa các đoạn hàn là chỗ ăn mòn; dùng hàn liên tục hoặc bịt kín.' },
      { q: 'Lỗ khoét (scallop/cope hole) tại giao của mối giáp tấm và gân, có bo bán kính', a: 0, why: 'Tránh giao cắt mối hàn ba chiều và cho phép hàn liên tục qua mối giáp.' },
      { q: 'Rãnh hàn ở góc chỉ tiếp cận được một phía, bản vẽ ghi hàn hai phía ngấu hoàn toàn', a: 1, why: 'Không thực hiện được – đổi sang hàn một phía có lót hoặc thay đổi trình tự lắp ráp.' },
      { q: 'Kích thước mối hàn góc ghi 1,5 lần mức tính toán "cho chắc"', a: 1, why: 'Hàn thừa làm tăng biến dạng, ứng suất dư, chi phí. Đề nghị thiết kế xác nhận lại.' },
    ],
  };
  K.JUDGE.fract = {
    intro: 'Nhận định nào đúng về kết quả thử phá huỷ?', opts: ['Đúng', 'Sai'],
    rows: [
      { q: 'Bộ 3 mẫu Charpy: 45, 40, 18 J; yêu cầu trung bình 27 J, đơn mẫu tối thiểu 70% trung bình → đạt', a: 1, why: 'Trung bình 34,3 J đạt, nhưng 18 J < 0,7 × 27 = 18,9 J → không đạt (với quy tắc ví dụ này; tiêu chí thật theo tiêu chuẩn áp dụng).' },
      { q: 'Mặt gãy Charpy có tỷ lệ gãy cắt (shear) cao thường đi kèm năng lượng cao', a: 0, why: 'Gãy dẻo hấp thụ nhiều năng lượng.' },
      { q: 'CTOD đo khả năng chống phát triển vết nứt đã có sẵn, dùng trong đánh giá theo cơ học phá huỷ (ví dụ BS 7910)', a: 0, why: 'Đúng: CTOD là thông số dai phá huỷ dùng cho đánh giá khuyết tật (ECA).' },
      { q: 'Kết quả Charpy cao ở +20 °C đảm bảo kết cấu an toàn ở −40 °C', a: 1, why: 'Thép ferit có chuyển tiếp dẻo–giòn: phải thử ở nhiệt độ thiết kế/quy định.' },
      { q: 'Mỏi ở kết cấu hàn hầu như không phụ thuộc độ bền kéo của thép', a: 0, why: 'Đúng với mối hàn nguyên trạng: ứng suất dư và tập trung ứng suất ở chân mối chi phối; đường S–N của mối hàn không tăng theo cấp bền thép.' },
      { q: 'Mài chân mối hàn chỉ có tác dụng thẩm mỹ', a: 1, why: 'Mài chân mối (burr grinding), TIG dressing, HFMI giảm tập trung ứng suất, tăng tuổi thọ mỏi.' },
    ],
  };
  K.REVIEW.ut1 = {
    intro: 'Rà soát báo cáo UT mối hàn giáp mối tấm 40 mm (báo cáo ví dụ, tiêu chuẩn tham chiếu ISO 17640 / ISO 11666).',
    docs: [
      { name: 'Báo cáo UT-118 (ví dụ)', rows: [
        ['Mối hàn / chiều dày', 'BW-12, 40 mm, thép S355'],
        ['Ngày hàn / ngày kiểm tra', '12/05 / 11/05', 'date'],
        ['Quy trình UT', 'UT-PRO-03 rev.1'],
        ['Mức kiểm tra / mức chấp nhận', 'Mức kiểm tra B / (để trống)', 'acc'],
        ['Đầu dò', 'Chỉ dùng 70°, 4 MHz', 'probe'],
        ['Mẫu chuẩn hiệu chuẩn', 'Mẫu V1 (ISO 2400), khối tham chiếu lỗ khoan cạnh'],
        ['Mặt quét', 'Một mặt, một phía mối hàn', 'side'],
        ['Kết quả', 'Chỉ thị 15 mm dài, độ sâu 22 mm – Chấp nhận'],
        ['Người đánh giá', 'Nguyễn A – UT bậc 1 (ISO 9712)', 'lvl'],
      ] },
    ],
    issues: {
      date: 'Ngày kiểm tra trước ngày hàn – sai hồ sơ; ngoài ra nhiều specification yêu cầu thời gian chờ sau hàn (ví dụ 16–48 h) với thép dễ nứt nguội.',
      acc: 'Không ghi mức chấp nhận (ví dụ ISO 11666 mức 2) → không có cơ sở để "Chấp nhận".',
      probe: 'Tấm 40 mm thường cần ít nhất hai góc đầu dò để phát hiện khuyết tật ở các hướng (ví dụ 45° và 60°/70°) theo mức kiểm tra – đối chiếu ISO 17640.',
      side: 'Mức kiểm tra B cho chiều dày này thường yêu cầu quét từ hai phía mối hàn – đối chiếu bảng của ISO 17640.',
      lvl: 'ISO 9712 bậc 1 không được đánh giá kết quả và ký chấp nhận; cần bậc 2.',
    },
  };

  A({
    ma: '3.5', ten: 'Xem xét và duyệt WPS/PQR/WPQ', gio: 6,
    muc_tieu: ['Duyệt kỹ thuật WPS/PQR theo ASME IX, ISO 15614-1, AWS D1.1, IACS UR W28', 'Phát hiện biến số vượt phạm vi, kết quả thử không đạt, sai sót hồ sơ'],
    phan: [
      { h: 'Trình tự duyệt', html: `<ol><li><b>Tính đầy đủ:</b> số hiệu, phiên bản, chữ ký, PQR dẫn chiếu tồn tại và khớp.</li><li><b>PQR đạt:</b> từng kết quả thử so với tiêu chí (kéo, uốn, va đập, độ cứng, macro, NDT) theo tiêu chuẩn đánh giá.</li><li><b>Phạm vi WPS:</b> từng biến số cơ bản (và bổ sung nếu có yêu cầu dai) nằm trong phạm vi PQR cho phép.</li><li><b>Yêu cầu dự án:</b> specification, quy phạm có thêm yêu cầu (ví dụ giới hạn nhiệt đầu vào, độ cứng tối đa, thử va đập ở nhiệt độ thấp).</li><li><b>WPQ:</b> thẻ thợ còn hiệu lực, phạm vi tư thế, chiều dày, đường kính, F-No.</li></ol>
        <table><tr><th>Tiêu chuẩn</th><th>Tài liệu</th><th>Ghi chú</th></tr><tr><td>ASME IX</td><td>WPS/PQR, WPQ</td><td>Biến số QW-250; phạm vi QW-451</td></tr><tr><td>ISO 15614-1</td><td>pWPS → WPQR → WPS</td><td>Mức 1/mức 2; phạm vi theo điều 8</td></tr><tr><td>AWS D1.1</td><td>WPS sơ duyệt hoặc được đánh giá</td><td>WPS sơ duyệt (prequalified) không cần PQR nếu đúng mọi điều kiện</td></tr><tr><td>IACS UR W28</td><td>WPQT trong đóng tàu</td><td>Đăng kiểm chứng kiến, phạm vi theo UR</td></tr></table>` },
      { h: 'Bài tập: duyệt bộ WPS/PQR', html: wg('doc_review', { k: 'wps1' }) },
      { h: 'Ôn lại từ Cấp 2: phán đoán WPS/PQR', html: wg('judge', { k: 'wpspqr' }) },
    ],
    ghi_nho: ['PQR là bằng chứng; WPS là chỉ dẫn – WPS chỉ đúng khi PQR đạt và mọi biến số trong phạm vi.', 'Ghi điều khoản cho từng nhận xét.', 'Yêu cầu dự án có thể chặt hơn tiêu chuẩn.'],
    kiem_tra: [
      ['PQR với T = 25 mm theo ASME IX QW-451.1 cho phạm vi chiều dày kim loại cơ bản:', ['5 – 50 mm', '5 – 60 mm', '1,5 – 25 mm', 'Không giới hạn'], 0],
      ['PQR không PWHT, WPS ghi có PWHT. Theo ASME IX:', ['Không được – PWHT là biến số cơ bản', 'Được, vì PWHT tốt hơn', 'Được nếu khách hàng đồng ý bằng lời', 'Chỉ cần ghi chú'], 0],
    ],
    nguon: 'ASME BPVC IX (QW-153, QW-163, QW-406.1, QW-407.1, QW-451.1); ISO 15614-1; AWS D1.1 Clause 5/6; IACS UR W28 Rev.3 – diễn giải, đối chiếu bản hiện hành.',
  });

  A({
    ma: '3.6', ten: 'Thiết kế liên kết và ký hiệu hàn nâng cao', gio: 3,
    muc_tieu: ['Đánh giá chi tiết liên kết trên bản vẽ chế tạo, đề xuất sửa'],
    phan: [
      { h: 'Điều cần xem trên bản vẽ', html: `<ul><li>Loại liên kết và mức ngấu (ngấu hoàn toàn/một phần) có phù hợp tải trọng không.</li><li>Khả năng tiếp cận để hàn và để NDT.</li><li>Chiều dày theo phương Z, nguy cơ tách lớp.</li><li>Chi tiết chịu mỏi: tấm lót, gân dừng đột ngột, giao cắt mối hàn.</li><li>Ăn mòn: khe, hàn gián đoạn, bịt kín.</li><li>Ký hiệu đầy đủ: kích thước, chiều dài, bước, hàn hiện trường, xử lý bề mặt, quá trình.</li></ul>` },
      { h: 'Rãnh hàn 3D (ôn)', html: wg('groove3d') },
      { h: 'Duyệt chi tiết liên kết', html: wg('judge', { k: 'design' }) },
      { h: 'Đọc ký hiệu (ôn)', html: wg('symbol_quiz') },
    ],
    ghi_nho: ['Thiết kế phải hàn được và kiểm tra được.', 'Tách lớp: chữ T dày chịu kéo theo phương Z.', 'Chi tiết mỏi: tránh tấm lót để lại, kết thúc gân đột ngột.'],
    kiem_tra: [
      ['Biện pháp chống tách lớp ở liên kết chữ T dày:', ['Dùng thép có tính chất theo chiều dày (cấp Z)', 'Tăng kích thước mối hàn góc', 'Hàn nhanh hơn', 'Bỏ gia nhiệt'], 0],
      ['Hàn góc gián đoạn không nên dùng ở:', ['Vùng ăn mòn không bịt kín được', 'Kết cấu khô trong nhà', 'Giá đỡ phụ', 'Tấm che'], 0],
    ],
    nguon: 'CSWIP 3.2 Section "Weld design"; IWE 3.x (thiết kế); EN 10164 (tính chất theo chiều dày) – diễn giải lại.',
  });

  A({
    ma: '3.7', ten: 'Thử phá huỷ nâng cao; bề mặt gãy; mỏi; cơ học phá huỷ', gio: 4,
    muc_tieu: ['Đọc bề mặt gãy (dẻo, giòn, mỏi) và liên hệ nguyên nhân', 'Đánh giá kết quả CTOD/Charpy ở mức nhận định'],
    phan: [
      { h: 'Bề mặt gãy 3D', html: wg('fracture3d') },
      { h: 'Chuyển tiếp dẻo – giòn', html: wg('transition_curve') },
      { h: 'Mỏi kết cấu hàn: đường cong S–N', html: wg('sn_curve') },
      { h: 'Cơ học phá huỷ ở mức nhận định', html: `<p>Charpy cho năng lượng so sánh trên mẫu nhỏ có rãnh khía; CTOD (và K, J) đo độ dai với vết nứt mỏi thật, dùng để tính kích thước khuyết tật cho phép theo đánh giá phù hợp mục đích (ECA, ví dụ BS 7910). Kết quả ECA có thể cho phép tiêu chí chấp nhận khác tiêu chuẩn chất lượng thông thường – chỉ dùng khi hợp đồng/quy phạm cho phép và có tính toán được duyệt.</p>${wg('judge', { k: 'fract' })}` },
    ],
    ghi_nho: ['Dẻo: co thắt, xơ xám; giòn: phẳng, sáng, vân chữ V; mỏi: vân sóng + vùng gãy cuối.', 'Thép ferit phải thử dai ở nhiệt độ quy định.', 'Tuổi thọ mỏi tỷ lệ nghịch với lập phương phạm vi ứng suất.'],
    kiem_tra: [
      ['Vân sóng (beach marks) là dấu hiệu của:', ['Gãy mỏi', 'Gãy dẻo', 'Gãy giòn', 'Nứt nóng'], 0],
      ['Giảm phạm vi ứng suất một nửa, theo đường S–N với m = 3 tuổi thọ tăng khoảng:', ['8 lần', '2 lần', '3 lần', 'Không đổi'], 0],
      ['CTOD dùng cho:', ['Đánh giá khuyết tật theo cơ học phá huỷ (ECA)', 'Đo độ cứng', 'Đo chiều dày', 'Kiểm tra rỗ'], 0],
    ],
    nguon: 'CSWIP 3.2 Section "Mechanical testing / fracture"; IIW Recommendations for fatigue design (dạng S–N); BS 7910 (ECA); ISO 148-1 (Charpy) – diễn giải lại, số liệu minh hoạ.',
  });

  A({
    ma: '3.8', ten: 'Đánh giá báo cáo NDT phức tạp; chọn phương pháp và mức kiểm tra', gio: 4,
    muc_tieu: ['Đánh giá báo cáo NDT, phát hiện thiếu sót kỹ thuật', 'Chọn phương pháp và mức kiểm tra phù hợp vật liệu/chiều dày'],
    phan: [
      { h: 'Chọn phương pháp NDT', html: wg('ndt_select') },
      { h: 'Một báo cáo NDT tốt phải có', html: `<ul><li>Nhận dạng mối hàn, vật liệu, chiều dày, trạng thái bề mặt, thời điểm kiểm tra (sau thời gian chờ nếu có).</li><li>Quy trình, tiêu chuẩn kỹ thuật kiểm tra, <b>mức kiểm tra</b> và <b>mức chấp nhận</b>.</li><li>Thiết bị, đầu dò/nguồn, mẫu chuẩn, độ nhạy (IQI với RT).</li><li>Phạm vi đã kiểm tra, hạn chế (vùng không quét được).</li><li>Kết quả có vị trí, kích thước, đánh giá; người thực hiện và bậc chứng chỉ.</li></ul>
        <p>Liên hệ tiêu chuẩn ISO: phương pháp (ISO 17636 RT, ISO 17640 UT, ISO 17638 MT, ISO 3452-1 PT) ↔ mức chấp nhận (ISO 10675-1, ISO 11666, ISO 23278, ISO 23277) ↔ chất lượng ISO 5817 (xem ISO 17635).</p>` },
      { h: 'Rà soát báo cáo UT', html: wg('doc_review', { k: 'ut1' }) },
      { h: 'Ôn: đọc báo cáo RT', html: wg('rt_report') },
    ],
    ghi_nho: ['Không có mức chấp nhận thì không thể kết luận "đạt".', 'Bậc 1 không đánh giá kết quả.', 'Chọn phương pháp theo loại khuyết tật cần tìm.'],
    kiem_tra: [
      ['Khuyết tật không ngấu thành ở tấm 40 mm phù hợp nhất với:', ['UT / PAUT', 'PT', 'VT', 'MT'], 0],
      ['ISO 17635 dùng để:', ['Liên kết phương pháp NDT, mức kiểm tra và mức chấp nhận với chất lượng mối hàn', 'Thử kéo', 'Đánh giá thợ', 'Hiệu chuẩn máy hàn'], 0],
    ],
    nguon: 'ISO 17635, ISO 17640, ISO 11666, ISO 17636-1, ISO 10675-1, ISO 9712; CSWIP 3.2 Section "NDT reports" – diễn giải lại.',
  });
})();
