/* Bài giảng Cấp 3 – mô-đun 3.13 đến 3.16 và TH-3 */
(function () {
  const K = KSLesson, A = b => K.add(3, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.ORDER.capa = {
    intro: 'Sắp xếp các bước xử lý một không phù hợp theo cách tiếp cận 8D (rút gọn).',
    steps: ['Lập nhóm, mô tả vấn đề (cái gì, ở đâu, khi nào, bao nhiêu)', 'Khoanh vùng tạm thời: cách ly, dừng công việc liên quan, kiểm tra mở rộng', 'Tìm nguyên nhân gốc (xương cá, 5 lần "tại sao", dữ liệu)', 'Chọn và thực hiện hành động khắc phục', 'Xác nhận hiệu quả (số liệu sau khắc phục)', 'Hành động phòng ngừa: sửa quy trình, đào tạo, áp dụng cho dự án khác; đóng NCR'],
  };
  K.JUDGE.mail = {
    intro: 'Câu nào phù hợp trong email kỹ thuật gửi đăng kiểm/khách hàng?', opts: ['Phù hợp', 'Không phù hợp'],
    rows: [
      { q: '"Please find attached WPS-021 Rev.1 for your review and approval."', a: 0, why: 'Ngắn, rõ, có số hiệu và phiên bản.' },
      { q: '"We think maybe the weld is probably OK."', a: 1, why: 'Mơ hồ. Viết: "The weld was examined by UT in accordance with … and found acceptable to …".' },
      { q: '"With reference to your comment No. 3, the PQR has been revised; see clause QW-451.1."', a: 0, why: 'Dẫn đúng nhận xét và điều khoản.' },
      { q: '"Kindly witness the hydrostatic test of Tank 5 on 12 June at 09:00 (Hold Point H-07)."', a: 0, why: 'Thông báo điểm dừng rõ thời gian, địa điểm, số hiệu ITP.' },
      { q: '"Your inspector is wrong, we will continue welding."', a: 1, why: 'Không chuyên nghiệp; bất đồng thì nêu căn cứ và đề nghị họp/TQ.' },
    ],
  };
  K.REVIEW.th3 = {
    intro: 'Bộ hồ sơ tình huống (toàn bộ là dữ liệu ví dụ): mối hàn ống thép P-No.1 Ø168,3 × 14,3 mm, tư thế cố định nghiêng 45° (6G), dự án yêu cầu ASME IX + B31.3, RT 10%.',
    docs: [
      { name: 'Thẻ thợ W-15 (WPQ, ví dụ)', rows: [
        ['Quá trình', 'GTAW (lót) + SMAW (điền, phủ)'],
        ['Tư thế thử', '5G ống', 'pos'],
        ['Đường kính ngoài mẫu thử', '168,3 mm'],
        ['Chiều dày kim loại đắp', 'GTAW 4 mm; SMAW 10 mm'],
        ['Lần hàn gần nhất với quá trình', 'SMAW: 3 tháng trước; GTAW: 8 tháng trước, không có hồ sơ liên tục', 'cont'],
      ] },
      { name: 'Nhật ký hàn mối W-P07', rows: [
        ['WPS sử dụng', 'WPS-031 Rev.0 (đã duyệt)'],
        ['Gia nhiệt đo được', '20 °C (WPS: không yêu cầu với chiều dày này)'],
        ['Que SMAW', 'E7018, lấy từ ống giữ nhiệt'],
        ['Thợ', 'W-15'],
      ] },
      { name: 'Báo cáo RT-205 (ví dụ)', rows: [
        ['Kỹ thuật', 'Chụp hai thành, hình ảnh một thành (DWSI), 3 phim'],
        ['IQI', 'Không thấy dây IQI yêu cầu trên phim 2', 'iqi'],
        ['Mật độ phim', '2,2 – 3,5'],
        ['Kết quả', 'Rỗ đơn lẻ, chấp nhận theo B31.3'],
        ['Người đánh giá', 'RT bậc 2'],
      ] },
    ],
    issues: {
      pos: 'QW-461.9: thử 5G không bao gồm tư thế cố định nghiêng 45° (6G). Thẻ 6G hoặc thử 2G + 5G mới đủ. Thợ W-15 không đủ phạm vi cho mối hàn này.',
      cont: 'QW-322.1(a): không hàn bằng quá trình đó trong 6 tháng → chứng chỉ hết hiệu lực cho GTAW.',
      iqi: 'Không đạt độ nhạy hình ảnh yêu cầu → phim 2 không hợp lệ, phải chụp lại.',
    },
  };
  K.JUDGE.specq = {
    intro: 'Câu hỏi specification (dạng bài thi cấp 3, specification ví dụ): "Mọi mối hàn giáp mối chịu áp phải RT 10%; nếu phát hiện khuyết tật không chấp nhận, kiểm tra thêm 2 mối của cùng thợ." Trả lời đúng hay sai?', opts: ['Đúng', 'Sai'],
    rows: [
      { q: 'Phát hiện 1 phim không đạt → chỉ cần sửa mối đó, không cần kiểm thêm', a: 1, why: 'Specification yêu cầu kiểm thêm 2 mối của cùng thợ (progressive examination – cách làm giống B31.3 điều 341.3.4).' },
      { q: 'Hai mối kiểm thêm đều đạt → sửa mối lỗi, chụp lại, lô được chấp nhận', a: 0, why: 'Đúng với quy tắc mở rộng kiểm tra.' },
      { q: 'Một trong hai mối kiểm thêm không đạt → chỉ cần sửa thêm mối đó', a: 1, why: 'Với cách làm giống B31.3, tiếp tục mở rộng (thêm mối) hoặc kiểm toàn bộ mối của thợ đó trong lô – đọc điều khoản cụ thể của specification.' },
      { q: 'Mối hàn góc của gối đỡ không chịu áp cũng phải RT 10%', a: 1, why: 'Yêu cầu chỉ áp dụng cho mối giáp mối chịu áp.' },
    ],
  };

  A({
    ma: '3.13', ten: 'Hiệu chuẩn, đo lường, giám sát thông số hàn', gio: 2,
    muc_tieu: ['Thiết lập chương trình hiệu chuẩn/xác nhận thiết bị hàn (ISO 17662)'],
    phan: [
      { h: 'Chương trình hiệu chuẩn – xác nhận', html: `<table><tr><th>Đối tượng</th><th>Hoạt động</th><th>Chu kỳ (ví dụ – tự xác lập)</th></tr><tr><td>Đồng hồ kẹp dòng, đồng hồ áp, nhiệt kế chuẩn</td><td>Hiệu chuẩn có liên kết chuẩn</td><td>12 tháng</td></tr><tr><td>Máy hàn hồ quang</td><td>Xác nhận đồng hồ máy (validation) theo EN IEC 60974-14</td><td>12 tháng hoặc sau sửa chữa</td></tr><tr><td>Lò sấy, lò giữ que</td><td>Kiểm tra nhiệt độ</td><td>6 tháng</td></tr><tr><td>Lò PWHT, bộ ghi nhiệt, cặp nhiệt</td><td>Hiệu chuẩn bộ ghi, kiểm cặp nhiệt</td><td>Theo quy trình PWHT</td></tr><tr><td>Thước hàn, đồng hồ lưu lượng khí</td><td>Kiểm tra (verification)</td><td>Trước khi dùng/định kỳ</td></tr></table>
        <p>ISO 17662 phân loại theo mức ảnh hưởng của thông số tới chất lượng; chu kỳ do tổ chức xác lập và chứng minh. Bảng trên là ví dụ.</p>` },
      { h: 'Giám sát thông số bằng nhật ký lượt hàn', html: wg('param_monitor') },
    ],
    ghi_nho: ['Hiệu chuẩn thiết bị chuẩn; xác nhận máy hàn; kiểm tra dụng cụ trước khi dùng.', 'Ghi thông số từng lượt, tính nhiệt đầu vào khi có yêu cầu dai.', 'Lượt ngoài WPS → NCR và đánh giá kỹ thuật.'],
    kiem_tra: [
      ['Chu kỳ hiệu chuẩn trong ISO 17662:', ['Do tổ chức xác lập theo mức ảnh hưởng và chứng minh được', 'Cố định 1 tháng', 'Không cần', 'Do thợ chọn'], 0],
    ],
    nguon: 'ISO 17662; EN IEC 60974-14; ISO/TR 18491 – diễn giải lại, chu kỳ là ví dụ.',
  });

  A({
    ma: '3.14', ten: 'An toàn và sức khoẻ: đánh giá rủi ro', gio: 1,
    muc_tieu: ['Đánh giá rủi ro công việc hàn, không gian kín, khói hàn'],
    phan: [
      { h: 'Ma trận rủi ro', html: `<p>Rủi ro = khả năng × hậu quả. Thứ bậc kiểm soát: loại bỏ → thay thế → kỹ thuật → hành chính → phương tiện bảo vệ cá nhân.</p>${wg('risk_matrix')}` },
      { h: 'Ôn: kiểm tra giấy phép làm việc nóng', html: wg('judge', { k: 'safe' }) },
    ],
    ghi_nho: ['Biện pháp kỹ thuật (hút khói, VRD, thông gió) ưu tiên hơn phương tiện cá nhân.', 'Rủi ro còn lại cao thì không được làm.'],
    kiem_tra: [
      ['Theo thứ bậc kiểm soát, biện pháp ưu tiên cao hơn là:', ['Hút khói cục bộ', 'Mặt nạ lọc', 'Biển báo', 'Đào tạo'], 0],
    ],
    nguon: 'ISO 45001 (thứ bậc kiểm soát); CSWIP 3.2 Section "Health and safety"; quy định HSE dự án – diễn giải lại.',
  });

  A({
    ma: '3.15', ten: 'Xử lý không phù hợp (NCR), phân tích nguyên nhân', gio: 3,
    muc_tieu: ['Lập NCR, phân tích nguyên nhân gốc, đề xuất khắc phục/phòng ngừa'],
    phan: [
      { h: 'Phân tích xương cá', html: wg('fishbone') },
      { h: 'Trình tự xử lý', html: wg('order_game', { k: 'capa' }) },
      { h: 'Ôn: viết NCR song ngữ', html: wg('ncr_writer') },
    ],
    ghi_nho: ['Sửa (correction) ≠ khắc phục (corrective action) ≠ phòng ngừa.', 'Nguyên nhân gốc thường là hệ thống (quy trình, đào tạo, kiểm soát), không chỉ "thợ ẩu".', 'Đóng NCR khi có bằng chứng hiệu quả.'],
    kiem_tra: [
      ['Mài sửa một mối hàn bị cháy cạnh là:', ['Sửa (correction)', 'Hành động phòng ngừa', 'Phân tích nguyên nhân', 'Đánh giá rủi ro'], 0],
      ['Nứt xuất hiện 48 h sau hàn gợi ý nguyên nhân:', ['Nứt do hydro (nứt nguội)', 'Nứt nóng', 'Rỗ khí', 'Tách lớp do ăn mòn'], 0],
    ],
    nguon: 'ISO 9001 điều 10.2; ISO 3834-2 (không phù hợp); CSWIP 3.2 – diễn giải lại.',
  });

  A({
    ma: '3.16', ten: 'Tiếng Anh chuyên ngành hàn', gio: 4,
    muc_tieu: ['Trao đổi kỹ thuật với đăng kiểm/khách bằng tiếng Anh (email, biên bản họp)', 'Viết TQ (technical query) và trả lời specification bằng tiếng Anh'],
    phan: [
      { h: 'Viết Technical Query', html: wg('tq_writer') },
      { h: 'Email kỹ thuật', html: wg('judge', { k: 'mail' }) },
      { h: 'Cụm từ biên bản họp', html: `<table><tr><th>English</th><th>Tiếng Việt</th></tr><tr><td>Minutes of meeting (MOM)</td><td>Biên bản họp</td></tr><tr><td>Action by / due date</td><td>Người thực hiện / hạn</td></tr><tr><td>It was agreed that…</td><td>Các bên thống nhất rằng…</td></tr><tr><td>Subject to Class approval</td><td>Với điều kiện đăng kiểm chấp thuận</td></tr><tr><td>Open item / closed</td><td>Việc còn mở / đã đóng</td></tr><tr><td>Concession request</td><td>Đề nghị nhân nhượng (chấp nhận sai lệch)</td></tr></table>` },
      { h: 'Thuật ngữ (ôn)', html: wg('flashcards') },
    ],
    ghi_nho: ['TQ: một câu hỏi, có tham chiếu, có đề xuất, có hạn trả lời.', 'Email: số hiệu tài liệu, phiên bản, điều khoản; giọng trung tính.', 'Mọi thay đổi yêu cầu phải bằng văn bản.'],
    kiem_tra: [
      ['"Concession request" là:', ['Đề nghị chấp nhận một sai lệch so với yêu cầu', 'Yêu cầu báo giá', 'Biên bản họp', 'Chứng chỉ vật liệu'], 0],
    ],
    nguon: 'Ví dụ do PHATECO soạn; thuật ngữ theo AWS A3.0 / ISO 17659 – diễn giải lại.',
  });

  A({
    ma: 'TH-3', ten: 'Tình huống: đánh giá hồ sơ WPS/PQR, báo cáo NDT, bản vẽ ký hiệu, câu hỏi specification', gio: 30,
    muc_tieu: ['Đánh giá bộ hồ sơ thật và lập nhận xét có dẫn điều khoản', 'Viết báo cáo tình huống'],
    phan: [
      { h: 'Cách tổ chức (giả định)', html: `<p>30 giờ [GĐ]: 10 giờ duyệt hồ sơ WPS/PQR/WPQ, 6 giờ báo cáo NDT, 4 giờ bản vẽ ký hiệu, 6 giờ câu hỏi specification, 4 giờ viết báo cáo tình huống. Hồ sơ thật của dự án chỉ dùng trong lớp (không đưa lên web); trên app dùng bộ ví dụ dưới đây. Ngưỡng đạt [GĐ]: 70%.</p>` },
      { h: 'Tình huống 1: bộ hồ sơ mối hàn ống', html: wg('doc_review', { k: 'th3' }) },
      { h: 'Tình huống 2: duyệt WPS/PQR', html: wg('doc_review', { k: 'wps1' }) },
      { h: 'Tình huống 3: câu hỏi specification', html: wg('judge', { k: 'specq' }) },
      { h: 'Tình huống 4: báo cáo UT', html: wg('doc_review', { k: 'ut1' }) },
      { h: 'Tình huống 5: ký hiệu hàn', html: wg('symbol_quiz') },
      { h: 'Viết báo cáo tình huống', html: `<p>Mẫu cấu trúc: (1) tóm tắt tình huống; (2) danh sách nhận xét – mỗi nhận xét gồm phát hiện, tài liệu và điều khoản, mức độ (nghiêm trọng / nhẹ / khuyến nghị); (3) kết luận chấp nhận hay không; (4) hành động đề nghị và người chịu trách nhiệm. Ôn đề trắc nghiệm Cấp 3 ở phần "Ôn tập trắc nghiệm" cuối <a href="#/training/3">trang Cấp 3</a>.</p>` },
    ],
    ghi_nho: ['Mỗi nhận xét phải có điều khoản.', 'Phân biệt lỗi hồ sơ (sửa giấy tờ) và lỗi kỹ thuật (ảnh hưởng chất lượng).', 'Kết luận rõ: chấp nhận / không chấp nhận / chấp nhận có điều kiện.'],
    kiem_tra: [
      ['Thợ có thẻ 5G hàn mối ống cố định nghiêng 45° (6G) theo ASME IX:', ['Không đủ phạm vi', 'Đủ', 'Đủ nếu đường kính lớn', 'Đủ nếu dùng GTAW'], 0],
      ['Phim RT không thấy dây IQI yêu cầu:', ['Không hợp lệ, phải chụp lại', 'Vẫn đánh giá được', 'Chỉ cần ghi chú', 'Đổi mức chấp nhận'], 0],
    ],
    nguon: 'ASME IX QW-322, QW-461.9; ASME B31.3 điều 341 (mở rộng kiểm tra); ISO 17640/11666 – hồ sơ là ví dụ do PHATECO soạn [GĐ].',
  });
})();
