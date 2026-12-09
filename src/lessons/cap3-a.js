/* Bài giảng Cấp 3 – mô-đun 3.1 đến 3.4 */
(function () {
  const K = KSLesson, A = b => K.add(3, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.JUDGE.lead = {
    intro: 'Bạn là trưởng nhóm giám sát hàn. Cách xử lý nào phù hợp?', opts: ['Phù hợp', 'Không phù hợp'],
    rows: [
      { q: 'Giao giám sát viên Cấp 1 tự đánh giá phim RT và ký chấp nhận', a: 1, why: 'Đánh giá RT thuộc người có chứng chỉ NDT phù hợp (ví dụ ISO 9712 bậc 2). Phân công phải khớp năng lực và chứng chỉ.' },
      { q: 'Đầu ca họp 10 phút: điểm dừng hôm nay, WPS dùng, thợ được phép, rủi ro an toàn', a: 0, why: 'Truyền đạt kế hoạch kiểm tra hằng ngày là việc chính của trưởng nhóm.' },
      { q: 'Giám sát viên báo thợ không đúng WPS, bạn bảo "cứ cho qua, chậm tiến độ"', a: 1, why: 'Trưởng nhóm phải bảo vệ tính độc lập của giám sát; sai lệch phải được ghi nhận, xử lý theo quy trình.' },
      { q: 'Định kỳ đi kiểm tra chéo hiện trường và xem lại báo cáo của giám sát viên cấp dưới', a: 0, why: 'Đánh giá năng lực bằng quan sát và rà soát hồ sơ; ghi lại để đào tạo.' },
      { q: 'Chia một giám sát viên cho 3 phân xưởng cách xa nhau, cùng lúc có điểm dừng', a: 1, why: 'Không đủ nguồn lực cho các điểm H – phải sắp xếp lại lịch hoặc bổ sung người.' },
      { q: 'Lập ma trận năng lực: ai được ký VT, đo nhiệt, chứng kiến thử thợ, kiểm hồ sơ', a: 0, why: 'Ma trận năng lực giúp phân công đúng và chứng minh với khách hàng/đăng kiểm.' },
    ],
  };
  K.ITP.ship = {
    intro: 'Lập ITP cho chế tạo một khối kết cấu thân tàu có giám sát của chủ tàu và đăng kiểm (bài tập; mức thật theo hợp đồng và quy phạm).',
    rows: [
      { st: 'Trước sản xuất', act: 'Duyệt WPS/PQR, danh sách thợ', doc: 'Quy phạm đăng kiểm, specification', a: ['R', 'H'], why: 'Đăng kiểm thường duyệt hồ sơ trước khi bắt đầu (điểm R, có nơi coi là H).' },
      { st: 'Trước sản xuất', act: 'Thử tay nghề thợ mới', doc: 'ISO 9606-1 / quy phạm', a: ['W', 'H'], why: 'Đăng kiểm chứng kiến thử thợ để cấp chứng chỉ.' },
      { st: 'Vật liệu', act: 'Kiểm tra tôn nhập về, chứng chỉ 3.2/3.1', doc: 'EN 10204, quy phạm vật liệu', a: ['R', 'M'], why: 'Xem chứng chỉ; tôn đăng kiểm có dấu và chứng chỉ của đăng kiểm.' },
      { st: 'Chế tạo', act: 'Kiểm tra lắp ghép mối hàn kết cấu chính', doc: 'Bản vẽ, tiêu chuẩn chất lượng đóng tàu', a: ['M', 'W'], why: 'Thường do QC nhà máy làm 100%, chủ tàu/đăng kiểm giám sát theo xác suất hoặc chứng kiến chỗ quan trọng.' },
      { st: 'Chế tạo', act: 'Giám sát hàn (thông số, gia nhiệt)', doc: 'WPS', a: ['M'], why: 'Giám sát ngẫu nhiên; QC nhà máy kiểm tra thường xuyên.' },
      { st: 'Sau hàn', act: 'VT kích thước, bề mặt khối hoàn thiện', doc: 'Tiêu chuẩn chất lượng', a: ['W', 'H'], why: 'Kiểm tra khối trước khi sơn/đấu đà thường là điểm chứng kiến hoặc dừng.' },
      { st: 'Sau hàn', act: 'NDT theo kế hoạch NDT đã duyệt', doc: 'Kế hoạch NDT, quy phạm', a: ['R', 'W'], why: 'Đăng kiểm xem báo cáo, có thể chọn vị trí và chứng kiến một phần.' },
      { st: 'Hoàn thành', act: 'Thử kín / thử áp lực két', doc: 'Quy phạm, quy trình thử', a: ['H', 'W'], why: 'Thử két thường là điểm dừng có đăng kiểm.' },
      { st: 'Hoàn thành', act: 'Hồ sơ hoàn công', doc: 'Danh mục hồ sơ', a: ['R'], why: 'Xem xét hồ sơ.' },
    ],
  };
  K.JUDGE.part3834 = {
    intro: 'Chọn phần ISO 3834 thường được yêu cầu (đối chiếu tiêu chuẩn sản phẩm và hợp đồng).', opts: ['ISO 3834-2 (toàn diện)', 'ISO 3834-3 (tiêu chuẩn)', 'ISO 3834-4 (cơ bản)'],
    rows: [
      { q: 'Kết cấu thép theo EN 1090-2, cấp thi công EXC3', a: 0, why: 'EN 1090-2 gắn EXC3 và EXC4 với ISO 3834-2.' },
      { q: 'Kết cấu thép theo EN 1090-2, cấp thi công EXC2', a: 1, why: 'EXC2 tương ứng ISO 3834-3.' },
      { q: 'Kết cấu thép theo EN 1090-2, cấp thi công EXC1', a: 2, why: 'EXC1 tương ứng ISO 3834-4.' },
      { q: 'Bình chịu áp lực theo bộ tiêu chuẩn châu Âu (EN 13445) do nhà sản xuất có hệ thống chứng nhận', a: 0, why: 'Thiết bị áp lực thường yêu cầu mức toàn diện; xác nhận trong tiêu chuẩn sản phẩm/hợp đồng.' },
      { q: 'Lan can, giá đỡ phụ không chịu lực, không có yêu cầu đặc biệt', a: 2, why: 'Kết cấu đơn giản, rủi ro thấp.' },
    ],
  };
  K.JUDGE.hier = {
    intro: 'Mâu thuẫn giữa tài liệu: theo bên nào? (Thứ tự ưu tiên thật do hợp đồng quy định.)', opts: ['Theo specification/hợp đồng', 'Theo quy phạm/tiêu chuẩn', 'Phát hành TQ hỏi khách hàng'],
    rows: [
      { q: 'Specification yêu cầu RT 20%, tiêu chuẩn áp dụng chỉ yêu cầu 10%', a: 0, why: 'Yêu cầu nghiêm hơn của hợp đồng được áp dụng.' },
      { q: 'Specification cho phép bỏ PWHT, nhưng quy phạm đăng kiểm/luật bắt buộc PWHT với chiều dày này', a: 1, why: 'Không được thấp hơn yêu cầu bắt buộc của quy phạm/luật. Ghi nhận và thông báo cho khách hàng.' },
      { q: 'Bản vẽ ghi mối hàn góc 6 mm, specification bảng chung yêu cầu tối thiểu 8 mm cho chiều dày này', a: 2, why: 'Hai tài liệu hợp đồng mâu thuẫn → TQ để khách hàng/thiết kế quyết định, trừ khi hợp đồng đã quy định thứ tự ưu tiên rõ.' },
      { q: 'Specification không nói gì về nhiệt độ giữa lớp; tiêu chuẩn áp dụng có yêu cầu', a: 1, why: 'Hợp đồng im lặng thì áp dụng tiêu chuẩn được viện dẫn.' },
      { q: 'Specification viện dẫn tiêu chuẩn đã bị thay thế, bản mới có tiêu chí chấp nhận khác', a: 2, why: 'Hỏi rõ phiên bản áp dụng (thường là bản ghi trong hợp đồng).' },
      { q: 'Khách hàng yêu cầu bằng lời: "bỏ qua UT mối hàn này"', a: 2, why: 'Thay đổi yêu cầu phải bằng văn bản (TQ/thay đổi kỹ thuật được duyệt).' },
    ],
  };

  A({
    ma: '3.1', ten: 'Nhiệm vụ giám sát hàn cao cấp; quản lý đội giám sát', gio: 2,
    muc_tieu: ['Phân công, giám sát và đánh giá năng lực giám sát viên cấp dưới'],
    phan: [
      { h: 'Vai trò ở cấp cao', html: `<p>Giám sát hàn cao cấp (tương đương CSWIP 3.2 / AWS SCWI / IWI-C) không chỉ kiểm tra mà <b>tổ chức hoạt động kiểm tra</b>: lập kế hoạch, phân công, duyệt hồ sơ kỹ thuật, xử lý không phù hợp, làm việc với khách hàng và đăng kiểm.</p>
        <table><tr><th>Cấp</th><th>Trọng tâm</th><th>Ví dụ quyết định</th></tr>
        <tr><td>Cấp 1</td><td>Kiểm tra theo chỉ dẫn</td><td>Đo, ghi, báo cáo</td></tr>
        <tr><td>Cấp 2</td><td>Kiểm tra độc lập, đánh giá theo tiêu chuẩn</td><td>Chấp nhận/không chấp nhận mối hàn</td></tr>
        <tr><td>Cấp 3</td><td>Quản lý, duyệt kỹ thuật, giải quyết vấn đề</td><td>Duyệt WPS, ITP, quyết định NCR, trả lời TQ</td></tr></table>
        <p>Liên hệ ISO 14731: điều phối hàn có ba mức kiến thức kỹ thuật (toàn diện, chuyên sâu, cơ bản), tương ứng thường gặp IWE/IWT/IWS. Giám sát cấp 3 thường phối hợp hoặc kiêm nhiệm một phần nhiệm vụ điều phối hàn.</p>` },
      { h: 'Quản lý đội: tình huống', html: wg('judge', { k: 'lead' }) },
    ],
    ghi_nho: ['Phân công theo năng lực và chứng chỉ; có ma trận năng lực.', 'Bảo vệ tính độc lập của giám sát viên.', 'Đánh giá cấp dưới bằng kiểm tra chéo và rà soát báo cáo.'],
    kiem_tra: [
      ['Ai được ký đánh giá phim RT?', ['Người có chứng chỉ RT phù hợp (ví dụ ISO 9712 bậc 2)', 'Mọi giám sát viên hàn', 'Thợ hàn', 'Thủ kho'], 0],
      ['ISO 14731 quy định về:', ['Nhiệm vụ và trách nhiệm điều phối hàn', 'Thử kéo', 'Ký hiệu hàn', 'Khuyết tật hàn'], 0],
    ],
    nguon: 'CSWIP 3.2 Section "Duties of a senior welding inspector"; ISO 14731; AWS B5.1 (SCWI) – diễn giải lại.',
  });

  A({
    ma: '3.2', ten: 'Lập kế hoạch giám sát: ITP, điểm dừng/chứng kiến', gio: 4,
    muc_tieu: ['Lập kế hoạch giám sát và ITP cho một dự án đóng tàu/kết cấu', 'Xác định nguồn lực, hồ sơ và mốc kiểm tra'],
    phan: [
      { h: 'Thành phần một ITP', html: `<ul><li>Hạng mục/giai đoạn và hoạt động kiểm tra theo trình tự chế tạo.</li><li>Tài liệu tham chiếu và tiêu chí chấp nhận (điều khoản cụ thể).</li><li>Tần suất/phạm vi (100%, % ngẫu nhiên, lần đầu).</li><li>Hồ sơ đầu ra (biểu mẫu, báo cáo).</li><li>Mức can thiệp của từng bên: nhà thầu, bên kiểm tra thứ ba, khách hàng, đăng kiểm (H/W/R/M).</li></ul>
        <p>Lập kế hoạch nguồn lực: đếm số điểm H/W theo tiến độ, thời gian di chuyển, số ca; dự phòng cho thử thợ, NDT đột xuất. Thống nhất cách báo trước (thường 24–48 giờ, theo hợp đồng).</p>` },
      { h: 'Bài tập lập ITP', html: wg('itp_builder', { k: 'ship' }) },
    ],
    ghi_nho: ['ITP phải được các bên duyệt trước khi sản xuất.', 'Điểm H: không làm tiếp khi chưa có chấp thuận.', 'Mỗi dòng ITP có tiêu chí chấp nhận và hồ sơ đầu ra.'],
    kiem_tra: [
      ['Điểm W khác điểm H ở chỗ:', ['Công việc vẫn tiếp tục nếu bên kiểm tra đã được báo mà không đến', 'W quan trọng hơn H', 'W không cần báo trước', 'Không khác'], 0],
      ['Một dòng ITP cần có:', ['Hoạt động, tiêu chí chấp nhận, tần suất, hồ sơ, mức can thiệp', 'Chỉ tên hoạt động', 'Chỉ chữ ký', 'Giá tiền'], 0],
    ],
    nguon: 'CSWIP 3.2 Section "Planning"; ISO 3834-2 (kiểm tra trước, trong, sau hàn) – diễn giải lại.',
  });

  A({
    ma: '3.3', ten: 'QA/QC và ISO 3834; ISO 14731', gio: 4,
    muc_tieu: ['Giải thích các yêu cầu ISO 3834 và vai trò điều phối hàn theo ISO 14731', 'Thực hiện xem xét yêu cầu và xem xét kỹ thuật'],
    phan: [
      { h: 'Cấu trúc ISO 3834', html: `<table><tr><th>Phần</th><th>Nội dung</th></tr><tr><td>ISO 3834-1</td><td>Tiêu chí lựa chọn mức yêu cầu chất lượng</td></tr><tr><td>ISO 3834-2</td><td>Yêu cầu chất lượng toàn diện</td></tr><tr><td>ISO 3834-3</td><td>Yêu cầu chất lượng tiêu chuẩn</td></tr><tr><td>ISO 3834-4</td><td>Yêu cầu chất lượng cơ bản</td></tr><tr><td>ISO 3834-5</td><td>Tài liệu cần thiết để chứng minh phù hợp</td></tr><tr><td>ISO/TR 3834-6</td><td>Hướng dẫn áp dụng</td></tr></table>
        <p><b>Các yếu tố chính:</b> xem xét yêu cầu, xem xét kỹ thuật, nhà thầu phụ, nhân sự hàn (thợ, điều phối hàn), nhân sự kiểm tra, thiết bị và bảo dưỡng, kế hoạch sản xuất, WPS và đánh giá quy trình, vật liệu hàn (thử lô nếu yêu cầu, bảo quản), vật liệu cơ bản, PWHT, kiểm tra trước–trong–sau hàn, không phù hợp và khắc phục, hiệu chuẩn, nhận dạng và truy xuất, hồ sơ chất lượng.</p>
        <p><b>Xem xét yêu cầu</b> (contract review): tiêu chuẩn sản phẩm, yêu cầu pháp lý, yêu cầu thêm của khách hàng, năng lực đáp ứng. <b>Xem xét kỹ thuật</b> (technical review): vật liệu, liên kết, tiếp cận, trình tự, WPS, NDT, PWHT, dung sai…</p>` },
      { h: 'Chọn mức yêu cầu', html: wg('judge', { k: 'part3834' }) },
    ],
    ghi_nho: ['ISO 3834 là yêu cầu chất lượng riêng cho hàn, bổ trợ ISO 9001.', 'Ba mức: toàn diện (-2), tiêu chuẩn (-3), cơ bản (-4).', 'EN 1090-2: EXC1 → 3834-4, EXC2 → 3834-3, EXC3/4 → 3834-2.'],
    kiem_tra: [
      ['ISO 3834-2 là mức:', ['Toàn diện', 'Cơ bản', 'Tiêu chuẩn', 'Hướng dẫn'], 0],
      ['Xem xét kỹ thuật (technical review) KHÔNG bao gồm:', ['Giá bán sản phẩm', 'Vật liệu cơ bản', 'Khả năng tiếp cận để hàn và kiểm tra', 'Yêu cầu PWHT'], 0],
    ],
    nguon: 'ISO 3834-1..6; ISO 14731; EN 1090-2 (liên hệ EXC – ISO 3834); IWE 4.x (quản lý chất lượng) – diễn giải lại, đối chiếu bản hiện hành.',
  });

  A({
    ma: '3.4', ten: 'Quy phạm, tiêu chuẩn, specification khách hàng', gio: 4,
    muc_tieu: ['Giải quyết mâu thuẫn giữa specification, quy phạm và tiêu chuẩn', 'Trả lời câu hỏi specification có dẫn điều khoản'],
    phan: [
      { h: 'Thứ bậc tài liệu', html: `<p>Thường gặp (tuỳ hợp đồng): <b>luật / quy định bắt buộc</b> → <b>quy phạm đăng kiểm</b> (nếu tàu/công trình được phân cấp) → <b>hợp đồng và specification</b> → <b>bản vẽ</b> → <b>tiêu chuẩn được viện dẫn</b> → quy trình nội bộ. Hợp đồng thường có điều khoản "thứ tự ưu tiên" (order of precedence) – đọc điều đó trước.</p>
        <ul><li>Yêu cầu nghiêm hơn trong hợp đồng: áp dụng.</li><li>Hợp đồng thấp hơn yêu cầu bắt buộc: không được áp dụng mức thấp hơn.</li><li>Hai tài liệu hợp đồng mâu thuẫn hoặc không rõ: phát hành TQ, không tự diễn giải.</li><li>Trả lời câu hỏi specification luôn ghi: tài liệu, phiên bản, điều khoản.</li></ul>` },
      { h: 'Tình huống mâu thuẫn', html: wg('judge', { k: 'hier' }) },
    ],
    ghi_nho: ['Đọc điều khoản thứ tự ưu tiên của hợp đồng.', 'Không đi dưới mức bắt buộc của luật/quy phạm.', 'Không rõ thì TQ, có văn bản trả lời.'],
    kiem_tra: [
      ['Hai tài liệu hợp đồng mâu thuẫn, hợp đồng không có thứ tự ưu tiên. Bạn nên:', ['Phát hành TQ để khách hàng quyết định', 'Chọn cái dễ hơn', 'Chọn cái khó hơn rồi tính thêm tiền', 'Bỏ qua'], 0],
      ['Khi trả lời câu hỏi specification cần ghi:', ['Tài liệu, phiên bản, điều khoản', 'Chỉ ý kiến cá nhân', 'Tên người hỏi', 'Không cần gì'], 0],
    ],
    nguon: 'CSWIP 3.2 Section "Codes and standards", bài tập câu hỏi specification – diễn giải lại.',
  });
})();
