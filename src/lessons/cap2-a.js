/* Bài giảng Cấp 2 – mô-đun 2.1 đến 2.5 */
(function () {
  const K = KSLesson, A = b => K.add(2, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.JUDGE.itp = {
    intro: 'Bạn là giám sát viên hàn của nhà thầu. Chọn cách xử lý đúng cho từng tình huống với ITP của dự án.', opts: ['Được tiếp tục', 'Phải dừng / không được'],
    rows: [
      { q: 'Điểm <b>H</b> (hold) – kiểm tra lắp ghép mối hàn giáp mối vỏ bồn có đại diện khách hàng. Khách chưa đến, quản đốc muốn hàn luôn cho kịp tiến độ.', a: 1, why: 'Điểm dừng: công việc không được qua bước tiếp khi bên được chỉ định chưa kiểm tra/chấp thuận, hoặc chưa có văn bản miễn (waiver).' },
      { q: 'Điểm <b>W</b> (witness) – chụp RT. Đã gửi thông báo đúng thời hạn trong hợp đồng, khách không đến.', a: 0, why: 'Điểm chứng kiến: đã thông báo đúng hạn thì có thể tiến hành và ghi nhận khách vắng mặt (theo thoả thuận trong ITP/hợp đồng).' },
      { q: 'Điểm <b>W</b> – thử áp lực. Chưa gửi thông báo cho khách.', a: 1, why: 'Chưa thông báo thì chưa đủ điều kiện tiến hành; khách có quyền yêu cầu làm lại.' },
      { q: 'Điểm <b>R</b> (review) – xem chứng chỉ vật liệu trước khi cắt. Hồ sơ đầy đủ, khách sẽ xem sau.', a: 0, why: 'Điểm xem xét hồ sơ: không phải chờ người chứng kiến, nhưng hồ sơ phải sẵn sàng khi khách xem.' },
      { q: 'Điểm <b>H</b> của đăng kiểm – VT mối hàn tôn bao trước khi sơn. Có email đăng kiểm đồng ý miễn kiểm tra (waiver) cho lô này.', a: 0, why: 'Có văn bản miễn của đúng bên giữ điểm dừng → được tiếp tục, lưu email vào hồ sơ.' },
      { q: 'ITP ghi giám sát nội bộ <b>M</b> (monitor) – kiểm tra ngẫu nhiên thông số hàn. Hôm nay chưa kiểm được.', a: 0, why: 'Giám sát định kỳ/ngẫu nhiên không chặn công việc, nhưng phải bảo đảm tần suất đã cam kết.' },
    ],
  };
  K.ORDER.prep = { intro: 'Sắp xếp trình tự kiểm tra trước hàn cho một mối giáp mối.', steps: ['Xác nhận bản vẽ và WPS đúng lần ban hành', 'Kiểm tra vật liệu: mác, số mẻ, chứng chỉ', 'Kiểm tra mép cắt: không nứt, tách lớp, rãnh cắt sâu', 'Đo góc vát, mặt cùn', 'Lắp ghép: khe hở, lệch mép, đệm lót', 'Kiểm tra mối hàn đính', 'Làm sạch vùng hàn (dầu, gỉ, sơn, ẩm)', 'Gia nhiệt và đo nhiệt độ (nếu WPS yêu cầu)', 'Cho phép bắt đầu hàn'] };
  K.JUDGE.fitup = {
    intro: 'WPS: rãnh V 60° ± 5°, mặt cùn 1–2 mm, khe hở 2–4 mm, lệch mép tối đa 1,5 mm (giả định của bài tập). Đánh giá từng mối sau lắp ghép.',
    rows: [
      { q: 'W-21: góc 62°, mặt cùn 1,5 mm, khe hở 3 mm, lệch 0,5 mm', a: 0, why: 'Tất cả trong dung sai.' },
      { q: 'W-22: góc 58°, mặt cùn 3 mm, khe hở 2 mm', a: 1, why: 'Mặt cùn 3 mm > 2 mm → nguy cơ không ngấu gốc.' },
      { q: 'W-23: góc 60°, mặt cùn 1 mm, khe hở 6 mm', a: 1, why: 'Khe hở quá lớn → nguy cơ cháy thủng, ngấu gốc quá mức; không được tự "đắp bù" mép khi chưa có quy trình được duyệt.' },
      { q: 'W-24: góc 70°, mặt cùn 1,5 mm, khe hở 3 mm', a: 1, why: '70° ngoài 60° ± 5° → tốn kim loại đắp, tăng biến dạng; phải được chấp thuận hoặc sửa mép.' },
      { q: 'W-25: thông số đạt, lệch mép 2,5 mm', a: 1, why: 'Lệch mép vượt 1,5 mm → nắn lại trước khi hàn.' },
      { q: 'W-26: thông số đạt, mép cắt plasma có lớp oxit dày và vết nứt nhỏ', a: 1, why: 'Mép cắt phải sạch, không nứt; mài bỏ và kiểm tra (MT/PT) trước khi hàn.' },
    ],
  };
  K.JUDGE.docs = {
    intro: 'Câu hỏi sau nên tra ở tài liệu nào trước tiên?', opts: ['Hợp đồng / specification của khách', 'Tiêu chuẩn / quy phạm được dẫn', 'Bản vẽ', 'WPS', 'ITP'],
    rows: [
      { q: 'Mức chất lượng ISO 5817 nào áp dụng cho dự án?', a: 0, why: 'Tiêu chuẩn đưa ra các mức B, C, D; hợp đồng/specification chọn mức.' },
      { q: 'Mức C cho phép cháy chân sâu bao nhiêu?', a: 1, why: 'Trị số giới hạn nằm trong bảng của ISO 5817.' },
      { q: 'Kích thước mối hàn góc ở mã chi tiết B12?', a: 2, why: 'Kích thước, vị trí mối hàn lấy từ bản vẽ (ký hiệu hàn).' },
      { q: 'Dải dòng điện lớp lót của mối W-30?', a: 3, why: 'Thông số hàn lấy từ WPS được chỉ định cho mối đó.' },
      { q: 'Ai phải chứng kiến thử áp lực, cần báo trước bao lâu?', a: 4, why: 'ITP quy định điểm H/W, bên tham gia; thời hạn thông báo thường trong hợp đồng/ITP.' },
      { q: 'Yêu cầu NDT 100% hay 10% cho mối hàn giáp mối vỏ?', a: 0, why: 'Phạm vi NDT do specification/hợp đồng quy định (có thể dẫn quy phạm làm cơ sở).' },
    ],
  };
  K.JUDGE.iso5817 = {
    intro: 'Mức C theo ISO 5817 (tóm tắt ở hình trên). Đánh giá từng số đo.', opts: ['Chấp nhận', 'Không chấp nhận'],
    rows: [
      { q: 'Cháy chân sâu 0,4 mm, tấm t = 10 mm', a: 0, why: 'Giới hạn C: 0,1t = 1,0 → tối đa 0,5 mm; 0,4 ≤ 0,5.' },
      { q: 'Cháy chân sâu 0,6 mm, tấm t = 20 mm', a: 1, why: '0,1t = 2,0 nhưng tối đa 0,5 mm → 0,6 > 0,5.' },
      { q: 'Phần nhô 3,0 mm, mối hàn rộng b = 16 mm', a: 0, why: '1 + 0,15 × 16 = 3,4 mm ≥ 3,0.' },
      { q: 'Lệch mép 2 mm, tấm t = 10 mm', a: 1, why: '0,15t = 1,5 mm < 2.' },
      { q: 'Nứt dọc dài 3 mm ở chân mối hàn', a: 1, why: 'Nứt không cho phép ở mọi mức.' },
      { q: 'Chảy tràn dài 10 mm ở mối hàn góc', a: 1, why: 'Mức C không cho phép chảy tràn (chỉ mức D cho với giới hạn).' },
    ],
  };

  A({
    ma: '2.1', ten: 'Nhiệm vụ giám sát viên hàn: điểm kiểm soát, ITP, hồ sơ', gio: 2,
    muc_tieu: ['Lập danh mục kiểm tra trước – trong – sau hàn cho một hạng mục', 'Hiểu và vận dụng điểm dừng (H), chứng kiến (W), xem xét (R), giám sát (M) trong ITP', 'Tổ chức hồ sơ giám sát truy xuất được'],
    phan: [
      { h: 'Từ giám sát viên sơ cấp lên giám sát viên', html: `<p>Ở Cấp 2, giám sát viên <b>tự chịu trách nhiệm đánh giá chấp nhận/loại</b> theo tiêu chuẩn được chỉ định, đọc và đối chiếu WPS – PQR – chứng chỉ thợ, chứng kiến thử, đọc báo cáo NDT và thử cơ tính, lập NCR. Giám sát viên Cấp 2 thường là người ký biên bản với khách hàng và đăng kiểm.</p>
        <div class="cols3"><div><h3>Trước hàn</h3>Hồ sơ (bản vẽ, WPS/PQR, chứng chỉ thợ, vật liệu), chuẩn bị mép, lắp ghép, gia nhiệt, thiết bị, điều kiện môi trường.</div><div><h3>Trong hàn</h3>Thông số so với WPS, nhiệt độ giữa lớp, làm sạch, khoét gốc, trình tự hàn, kiểm soát vật liệu hàn, biến dạng.</div><div><h3>Sau hàn</h3>VT, kích thước, NDT theo kế hoạch, PWHT, sửa chữa, hồ sơ hoàn công, bàn giao.</div></div>` },
      { h: 'Kế hoạch kiểm tra và thử nghiệm (ITP)', html: `<p>ITP liệt kê từng hoạt động, tài liệu áp dụng, tiêu chí, hồ sơ tạo ra và vai trò từng bên. Ví dụ rút gọn:</p>
        <table><tr><th>#</th><th>Hoạt động</th><th>Tài liệu / tiêu chí</th><th>Hồ sơ</th><th>Nhà thầu</th><th>Khách</th><th>Đăng kiểm</th></tr>
        <tr><td>1</td><td>Xem xét WPS/PQR, chứng chỉ thợ</td><td>ASME IX / spec</td><td>Danh mục WPS</td><td>H</td><td>R</td><td>R</td></tr>
        <tr><td>2</td><td>Kiểm tra vật liệu đầu vào</td><td>EN 10204 3.1/3.2</td><td>Biên bản nhận vật tư</td><td>H</td><td>R</td><td>W</td></tr>
        <tr><td>3</td><td>Lắp ghép mối hàn chính</td><td>Bản vẽ, WPS</td><td>Biên bản lắp ghép</td><td>H</td><td>W</td><td>–</td></tr>
        <tr><td>4</td><td>Giám sát hàn</td><td>WPS</td><td>Nhật ký hàn</td><td>M</td><td>M</td><td>–</td></tr>
        <tr><td>5</td><td>VT sau hàn</td><td>ISO 17637 / ISO 5817 C</td><td>Báo cáo VT</td><td>H</td><td>W</td><td>W</td></tr>
        <tr><td>6</td><td>NDT</td><td>Spec, ISO 17635</td><td>Báo cáo NDT</td><td>H</td><td>R</td><td>R</td></tr></table>
        <p class="mu">H – điểm dừng; W – chứng kiến; R – xem xét hồ sơ; M – giám sát (ngẫu nhiên/định kỳ). Ký hiệu và quy ước cụ thể theo ITP của từng dự án.</p>${wg('judge', { k: 'itp' })}` },
      { h: 'Trình tự kiểm tra trước hàn', html: wg('order_game', { k: 'prep' }) },
      { h: 'Hồ sơ giám sát', html: `<ul><li>Mỗi mối hàn có <b>mã định danh</b> trên bản đồ mối hàn (weld map) liên kết tới: WPS, mã thợ, ngày hàn, báo cáo VT/NDT, sửa chữa.</li><li>Ghi <b>tại thời điểm kiểm tra</b>, có số hiệu dụng cụ đo, chữ ký, ngày.</li><li>Không phù hợp → <b>NCR</b>: mô tả sự việc, yêu cầu bị vi phạm (điều khoản), đề xuất xử lý, người duyệt, hành động khắc phục, đóng NCR.</li></ul>
        <div class="callout">Nguyên tắc: "Không có hồ sơ = chưa làm". Hồ sơ phải đủ để người thứ ba truy lại được ai hàn, hàn bằng gì, kiểm tra bởi ai, kết quả ra sao.</div>` },
    ],
    ghi_nho: ['H chặn công việc tới khi được kiểm tra/miễn bằng văn bản; W cần thông báo đúng hạn; R là xem hồ sơ; M là giám sát định kỳ.', 'Weld map liên kết mọi hồ sơ của một mối hàn.', 'Không phù hợp → NCR có điều khoản bị vi phạm.'],
    kiem_tra: [
      ['Điểm H trong ITP có nghĩa:', ['Có thể bỏ qua', 'Dừng cho tới khi bên được chỉ định kiểm tra hoặc miễn bằng văn bản', 'Chỉ xem hồ sơ', 'Kiểm tra ngẫu nhiên'], 1],
      ['Đã báo đúng hạn cho điểm W nhưng khách không đến:', ['Phải chờ vô thời hạn', 'Có thể tiến hành theo thoả thuận, ghi nhận vắng mặt', 'Huỷ công việc', 'Báo công an'], 1],
      ['Weld map dùng để:', ['Trang trí bản vẽ', 'Định danh từng mối hàn và liên kết hồ sơ truy xuất', 'Tính giá', 'Chấm công thợ'], 1],
      ['Một NCR tốt phải nêu:', ['Tên người có lỗi', 'Sự việc, yêu cầu/điều khoản bị vi phạm, xử lý và hành động khắc phục', 'Chỉ ảnh', 'Chỉ ý kiến'], 1],
    ],
    nguon: 'CSWIP 3.1 Section "Duties of a welding inspector"; ISO 3834-2 (mục kiểm tra, không phù hợp, nhận dạng và truy xuất); ISO 14731 (nhiệm vụ điều phối hàn).',
  });

  A({
    ma: '2.2', ten: 'Thuật ngữ nâng cao; chuẩn bị mép; cắt nhiệt', gio: 3,
    muc_tieu: ['Nhận biết các dạng rãnh hàn và lý do chọn', 'Kiểm tra góc vát, mặt cùn, khe hở, lệch mép so với WPS/bản vẽ', 'Nhận biết ảnh hưởng của cắt nhiệt tới mép hàn'],
    phan: [
      { h: 'Các dạng rãnh hàn (3D)', html: `${wg('groove3d')}<p>Chọn dạng rãnh là cân bằng giữa: <b>lượng kim loại đắp</b> (chi phí, nhiệt), <b>khả năng tiếp cận</b> (hàn một hay hai phía), <b>biến dạng</b>, <b>chi phí gia công mép</b> và yêu cầu <b>ngấu hoàn toàn</b> (CJP) hay ngấu một phần (PJP).</p>` },
      { h: 'Thông số chuẩn bị mép và ảnh hưởng', html: `${wg('groove2d')}
        <table><tr><th>Sai lệch</th><th>Hậu quả thường gặp</th></tr><tr><td>Góc vát nhỏ</td><td>Không ngấu thành, kẹt xỉ</td></tr><tr><td>Góc vát lớn</td><td>Tốn kim loại đắp, nhiệt cao, biến dạng</td></tr><tr><td>Mặt cùn lớn / khe hở nhỏ</td><td>Không ngấu gốc</td></tr><tr><td>Mặt cùn nhỏ / khe hở lớn</td><td>Cháy thủng, ngấu gốc quá mức</td></tr><tr><td>Lệch mép</td><td>Không ngấu một bên gốc, tập trung ứng suất</td></tr></table>
        ${wg('judge', { k: 'fitup' })}` },
      { h: 'Cắt nhiệt và ảnh hưởng tới mép hàn', html: `<ul><li><b>Cắt khí (oxy – nhiên liệu):</b> thép cacbon, hợp kim thấp; mép có lớp oxit, có thể cứng hoá ở thép có CE cao.</li><li><b>Cắt plasma:</b> nhanh, cắt được thép không gỉ, nhôm; có thể hấp thụ nitơ ở mép (gây rỗ nếu không mài).</li><li><b>Cắt laser:</b> chính xác, vùng ảnh hưởng nhiệt hẹp.</li><li><b>Khoét hồ quang khí – than (arc-air):</b> khoét gốc, khoét khuyết tật; để lại lớp thấm cacbon phải mài bỏ.</li></ul>
        <p>Giám sát viên kiểm tra mép cắt: độ nhám, rãnh cắt (notch), vết nứt, tách lớp (lamination) lộ ra, lớp oxit/xỉ. Thép cứng hoá hoặc có CE cao có thể phải gia nhiệt khi cắt và mài bỏ lớp mép.</p>` },
      { h: 'Trình tự kiểm tra trước hàn', html: wg('order_game', { k: 'prep' }) },
    ],
    ghi_nho: ['Chọn rãnh theo chiều dày, tiếp cận, biến dạng và chi phí.', 'Mặt cùn – khe hở quyết định chất lượng gốc.', 'Mép cắt nhiệt phải sạch, không nứt, không notch; khoét arc-air phải mài lớp thấm cacbon.'],
    kiem_tra: [
      ['Ưu điểm chính của rãnh X so với rãnh V ở tấm dày:', ['Hàn một phía', 'Ít kim loại đắp và cân bằng biến dạng', 'Không cần khoét gốc', 'Rẻ gia công nhất'], 1],
      ['Mặt cùn quá lớn dễ gây:', ['Cháy thủng', 'Không ngấu gốc', 'Bắn toé', 'Rỗ'], 1],
      ['Sau khoét hồ quang khí – than cần:', ['Hàn ngay', 'Mài bỏ lớp thấm cacbon và kiểm tra', 'Sơn lót', 'Ngâm nước'], 1],
      ['Tách lớp lộ ra trên mép cắt tấm dày cần:', ['Hàn đè lên', 'Ghi nhận, báo cáo, đánh giá (có thể UT) trước khi hàn', 'Bỏ qua', 'Mài nhẵn rồi sơn'], 1],
    ],
    nguon: 'ISO 9692-1 (chuẩn bị mép cho hàn hồ quang thép); CSWIP 3.1 Section "Joint design, weld preparation, thermal cutting".',
  });

  A({
    ma: '2.3', ten: 'Ký hiệu hàn trên bản vẽ ISO 2553 và AWS A2.4', gio: 4,
    muc_tieu: ['Đọc ký hiệu hàn theo ISO 2553 (đường chuẩn kép) và AWS A2.4', 'Xác định đúng phía hàn, kích thước, chiều dài, ký hiệu bổ sung', 'Chuyển đổi ký hiệu giữa hai hệ'],
    phan: [
      { h: 'Thành phần của một ký hiệu hàn', html: `<ul><li><b>Mũi tên</b> chỉ vào liên kết; phía mũi tên chạm là <b>phía mũi tên</b> (arrow side), phía đối diện là <b>phía bên kia</b> (other side).</li><li><b>Đường chuẩn</b> nằm ngang. ISO 2553 hệ A dùng thêm <b>nét đứt</b> song song để phân biệt phía; AWS chỉ một đường.</li><li><b>Ký hiệu cơ bản</b>: tam giác (hàn góc), V, nửa V, I, U, J…</li><li><b>Kích thước</b> bên trái ký hiệu, <b>chiều dài / bước</b> bên phải.</li><li><b>Ký hiệu bổ sung</b>: cờ (hàn tại hiện trường), vòng tròn (hàn vòng quanh), đuôi (quá trình, tham chiếu WPS), hình dạng bề mặt (phẳng, lồi, lõm).</li></ul>
        <table><tr><th>Điểm khác</th><th>ISO 2553 (hệ A)</th><th>AWS A2.4</th></tr><tr><td>Phía mũi tên</td><td>Ký hiệu trên nét liền</td><td>Ký hiệu dưới đường chuẩn</td></tr><tr><td>Phía bên kia</td><td>Ký hiệu về phía nét đứt</td><td>Ký hiệu trên đường chuẩn</td></tr><tr><td>Kích thước hàn góc</td><td>a (chiều cao tính toán) hoặc z (cạnh) trước số</td><td>Cạnh (leg) – không có chữ</td></tr><tr><td>Hàn gián đoạn</td><td>n × l (e): số đoạn × dài (khoảng cách)</td><td>dài – bước (tâm đến tâm)</td></tr></table>
        <div class="callout warnc">Bẫy thường gặp: bản vẽ ISO ghi "5" mà không có a/z; mối hàn góc ISO "a5" tương đương cạnh khoảng 7 mm; bản vẽ châu Âu cũ (ISO 2553:1992 hệ E) không có nét đứt. Gặp chỗ không rõ phải hỏi thiết kế bằng văn bản (RFI).</div>` },
      { h: 'Dựng ký hiệu và xem mối hàn thật', html: wg('symbol_builder') },
      { h: 'Luyện đọc phía hàn', html: wg('symbol_quiz') },
    ],
    ghi_nho: ['ISO: nét liền = phía mũi tên, nét đứt = phía bên kia.', 'AWS: dưới đường = phía mũi tên, trên đường = phía bên kia.', 'ISO hàn góc phải có a hoặc z; AWS ghi cạnh.', 'Cờ = hàn hiện trường; vòng tròn = hàn vòng quanh; đuôi = quá trình/WPS.'],
    kiem_tra: [
      ['Trong AWS A2.4, ký hiệu nằm dưới đường chuẩn là:', ['Phía bên kia', 'Phía mũi tên', 'Cả hai phía', 'Hàn hiện trường'], 1],
      ['Theo ISO 2553 hệ A, ký hiệu đặt về phía nét đứt là:', ['Phía mũi tên', 'Phía bên kia', 'Hàn vòng quanh', 'Kiểm tra NDT'], 1],
      ['"a6" trên bản vẽ ISO là:', ['Cạnh 6 mm', 'Chiều cao tính toán 6 mm', '6 đoạn hàn', 'Khe hở 6 mm'], 1],
      ['Lá cờ trên ký hiệu hàn nghĩa là:', ['Hàn vòng quanh', 'Hàn tại hiện trường', 'Hàn hai phía', 'Mài phẳng'], 1],
    ],
    nguon: 'ISO 2553:2019 (ký hiệu hàn); AWS A2.4:2020 (ký hiệu hàn, hàn vảy và NDT); CSWIP 3.1 Section "Weld symbols".',
  });

  A({
    ma: '2.4', ten: 'Quy phạm và tiêu chuẩn; đọc specification', gio: 3,
    muc_tieu: ['Phân biệt hợp đồng – specification – quy phạm – tiêu chuẩn và thứ bậc áp dụng', 'Biết tìm điều khoản tiêu chí chấp nhận trong ISO 5817, AWS D1.1, ASME, quy phạm đăng kiểm'],
    phan: [
      { h: 'Các loại tài liệu', html: `<ul><li><b>Hợp đồng</b>: thoả thuận pháp lý; thường quy định thứ tự ưu tiên khi tài liệu mâu thuẫn.</li><li><b>Specification (spec) của khách</b>: yêu cầu kỹ thuật riêng của dự án, thường khắt khe hơn tiêu chuẩn.</li><li><b>Quy phạm (code)</b>: bộ yêu cầu bắt buộc khi được luật hoặc hợp đồng viện dẫn – vd. ASME BPVC (bồn áp lực), AWS D1.1 (kết cấu thép), API 1104 (đường ống), quy phạm đăng kiểm (DNV, ABS, LR, BV, NK, VR).</li><li><b>Tiêu chuẩn (standard)</b>: tài liệu kỹ thuật được thừa nhận – ISO, EN, TCVN, AWS A5.x… chỉ bắt buộc khi được viện dẫn.</li><li><b>Tài liệu thi công</b>: bản vẽ, WPS, ITP, quy trình NDT.</li></ul>
        <div class="callout">Khi có mâu thuẫn: không tự chọn. Ghi nhận, hỏi bằng văn bản (TQ/RFI) theo thứ tự ưu tiên trong hợp đồng; thông thường yêu cầu khắt khe hơn được áp dụng khi chưa có trả lời.</div>` },
      { h: 'Tra tài liệu đúng chỗ', html: wg('judge', { k: 'docs' }) },
      { h: 'Đọc một điều khoản tiêu chuẩn', html: `<p>Đọc kỹ <b>phạm vi áp dụng</b> (scope), <b>tài liệu viện dẫn</b> (phiên bản có ghi năm hay không), <b>định nghĩa</b>, rồi mới tới bảng tiêu chí. Phân biệt động từ: <b>shall</b> (bắt buộc), <b>should</b> (khuyến nghị), <b>may</b> (cho phép). Chú ý chú thích dưới bảng và điều kiện kèm theo (vd. "ngắn", "chuyển tiếp êm", "cho mỗi 100 mm").</p>
        <table><tr><th>Cần tìm</th><th>Thường nằm ở</th></tr><tr><td>Tiêu chí VT mối hàn thép theo hệ ISO</td><td>ISO 5817, Bảng 1 (theo số hiệu ISO 6520-1)</td></tr><tr><td>Tiêu chí VT kết cấu thép AWS</td><td>AWS D1.1, chương Inspection (bảng tiêu chí chấp nhận VT)</td></tr><tr><td>Phạm vi chứng nhận thợ/quy trình ASME</td><td>ASME IX, các bảng QW-45x, QW-46x, biến số QW-25x</td></tr><tr><td>Yêu cầu hàn thân tàu</td><td>Quy phạm của tổ chức đăng kiểm được chỉ định + IACS UR W28 (quy trình), W32 (thợ)</td></tr></table>` },
    ],
    ghi_nho: ['Tiêu chuẩn chỉ bắt buộc khi được viện dẫn; hợp đồng quy định thứ tự ưu tiên.', 'shall = bắt buộc, should = khuyến nghị, may = cho phép.', 'Mâu thuẫn → hỏi bằng văn bản, không tự chọn.'],
    kiem_tra: [
      ['Một tiêu chuẩn ISO trở nên bắt buộc với dự án khi:', ['Được ban hành', 'Được hợp đồng/spec viện dẫn', 'Giám sát viên thích', 'Luôn luôn'], 1],
      ['Trong tiêu chuẩn tiếng Anh, "should" nghĩa là:', ['Bắt buộc', 'Khuyến nghị', 'Cấm', 'Cho phép tuỳ ý'], 1],
      ['Spec khách yêu cầu mức B nhưng tiêu chuẩn kết cấu dẫn mức C. Nên:', ['Áp dụng C vì nhẹ hơn', 'Áp dụng theo thứ tự ưu tiên trong hợp đồng, thường là yêu cầu khắt khe hơn; hỏi bằng văn bản nếu chưa rõ', 'Tuỳ thợ', 'Bỏ qua'], 1],
    ],
    nguon: 'CSWIP 3.1 Section "Codes and standards"; ISO 5817; AWS D1.1; ASME BPVC Section IX; IACS UR W28, W32.',
  });

  A({
    ma: '2.5', ten: 'Khuyết tật hàn và tiêu chí chấp nhận', gio: 4,
    muc_tieu: ['Áp dụng tiêu chí chấp nhận của tiêu chuẩn được chỉ định để chấp nhận/loại', 'Phân biệt khuyết tật bề mặt và bên trong, nguyên nhân và biện pháp'],
    phan: [
      { h: 'Ôn khuyết tật theo nhóm ISO 6520-1', html: `${wg('defect_gallery')}<p class="mu">Thư viện dùng chung với Cấp 1 – ở Cấp 2 chú ý cột "Chấp nhận" và nguyên nhân để đề xuất biện pháp.</p>` },
      { h: 'Áp dụng ISO 5817 – mức B, C, D', html: `<p>ISO 5817 dùng cho mối hàn nóng chảy thép (trừ hàn chùm tia). Mức <b>B</b> khắt khe nhất, <b>D</b> nhẹ nhất. Phần lớn giới hạn là công thức theo chiều dày t hoặc chiều rộng mối hàn b, kèm trị số tối đa tuyệt đối.</p>${wg('iso5817')}${wg('judge', { k: 'iso5817' })}` },
      { h: 'Khuyết tật bề mặt trên mẫu 3D', html: wg('defect_3d') },
      { h: 'Từ khuyết tật tới biện pháp', html: `${wg('cause_sim')}<p>Giám sát viên Cấp 2 không chỉ loại mối hàn mà còn đề xuất biện pháp ngăn tái diễn: chỉnh thông số trong dải WPS, che gió, sấy lại que, đào tạo lại thợ, sửa đồ gá… và ghi vào NCR.</p>` },
    ],
    ghi_nho: ['Đúng tiêu chuẩn, đúng mức, đúng bản – do hợp đồng chỉ định.', 'Giới hạn ISO 5817 thường có dạng "hệ số × t hoặc b, tối đa …".', 'Nứt: không cho phép ở mọi mức.'],
    kiem_tra: [
      ['Mức chất lượng khắt khe nhất của ISO 5817:', ['D', 'C', 'B', 'A'], 2],
      ['Theo tóm tắt trong bài, mức C cháy chân tối đa (t > 3 mm):', ['0,1t, tối đa 0,5 mm', '0,2t, tối đa 1 mm', '1 mm', 'Không cho phép'], 0],
      ['Mức B có cho phép rỗ bề mặt không?', ['Có, tối đa 3 mm', 'Không', 'Có nếu ít', 'Tuỳ thợ'], 1],
    ],
    nguon: 'ISO 5817:2023 Bảng 1 (giới hạn tóm tắt trong bài cần đối chiếu bản gốc khi áp dụng); ISO 6520-1; CSWIP 3.1 Section "Weld imperfections and acceptance".',
  });
})();
