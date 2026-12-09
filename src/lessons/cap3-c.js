/* Bài giảng Cấp 3 – mô-đun 3.9 đến 3.12 */
(function () {
  const K = KSLesson, A = b => K.add(3, b);
  const wg = (n, o) => `<div class="wg" data-w="${n}"${o ? ` data-o='${JSON.stringify(o)}'` : ''}></div>`;

  K.JUDGE.metal = {
    intro: 'Biện pháp công nghệ nào phù hợp với vật liệu?', opts: ['Phù hợp', 'Không phù hợp'],
    rows: [
      { q: 'Thép không gỉ austenit 316L: giới hạn nhiệt độ giữa lớp thấp (thường ≤ 150 °C hoặc theo specification), nhiệt đầu vào vừa phải', a: 0, why: 'Hạn chế nhạy hoá (kết tủa cacbit), biến dạng và nứt nóng.' },
      { q: 'Thép không gỉ austenit: gia nhiệt sơ bộ 150 °C để chống nứt nguội', a: 1, why: 'Austenit không có nứt nguội do mactenxit như thép ferit; gia nhiệt không cần và còn bất lợi.' },
      { q: 'Duplex 2205: khống chế nhiệt đầu vào trong một "cửa sổ" (không quá thấp, không quá cao) và kiểm tra ferit', a: 0, why: 'Quá thấp → nhiều ferit; quá cao → pha liên kim (sigma) giảm dai và chống ăn mòn.' },
      { q: 'Nhôm 6082: TIG dòng một chiều điện cực âm (DCEN), không làm sạch lớp ôxit', a: 1, why: 'Nhôm thường hàn TIG xoay chiều (hiệu ứng làm sạch ôxit) hoặc MIG; phải làm sạch ôxit và dầu mỡ, tránh rỗ hydro.' },
      { q: 'Thép tôi ram độ bền cao: giới hạn cả nhiệt đầu vào tối đa và gia nhiệt tối đa theo nhà sản xuất thép', a: 0, why: 'Nhiệt quá cao làm mềm/giảm dai HAZ; quá thấp gây nứt nguội.' },
      { q: 'Thép C–Mn CE 0,48 dày 50 mm, que rutil thường (hydro cao), không gia nhiệt', a: 1, why: 'Nguy cơ nứt nguội: dùng que ít hydro, gia nhiệt theo tính toán, kiểm soát giữa lớp.' },
    ],
  };
  K.JUDGE.heat = {
    intro: 'Quyết định kỹ thuật về nhiệt (giả định WPS đã được đánh giá phù hợp). Chấp nhận hay không?', opts: ['Chấp nhận', 'Không chấp nhận / cần NCR'],
    rows: [
      { q: 'Trong ca, đo được nhiệt độ giữa lớp 270 °C trong khi WPS ghi tối đa 250 °C (dự án có yêu cầu dai va đập)', a: 1, why: 'Vượt giới hạn WPS; với yêu cầu dai, tăng giữa lớp là biến số bổ sung (ASME QW-406.3). NCR, kỹ sư đánh giá.' },
      { q: 'Gia nhiệt 120 °C trong khi WPS yêu cầu tối thiểu 100 °C', a: 0, why: 'Cao hơn tối thiểu, chưa vượt giới hạn giữa lớp tối đa.' },
      { q: 'Lò PWHT mất điện 40 phút giữa thời gian giữ, nhiệt rơi xuống 500 °C rồi gia nhiệt lại và giữ đủ thời gian', a: 1, why: 'Chu trình bị gián đoạn: ghi NCR, kỹ sư quyết định (thường tính lại thời gian giữ, có thể cần thử độ cứng, sự đồng ý của khách hàng/đăng kiểm).' },
      { q: 'PWHT cục bộ ống: dải nung và vùng cách nhiệt đúng quy trình, 2 cặp nhiệt ở đỉnh và đáy đều trong phạm vi', a: 0, why: 'Phù hợp nếu bố trí cặp nhiệt đúng quy trình (ví dụ theo AWS D10.10 / ISO/TR 17663 – đối chiếu).' },
      { q: 'Thợ dùng mỏ cắt khí nung thật nhanh một điểm rồi hàn ngay', a: 1, why: 'Gia nhiệt cục bộ không đều, không kiểm tra được; dùng mỏ nung đúng loại/điện trở, đo nhiệt đúng vị trí (ISO 13916).' },
    ],
  };
  K.ORDER.repairplan = {
    intro: 'Sắp xếp các bước lập và duyệt quy trình hàn sửa chữa (thực hành chung).',
    steps: ['Xác định loại, vị trí, kích thước khuyết tật và nguyên nhân (NCR)', 'Kiểm tra số lần đã sửa tại vị trí, giới hạn của hợp đồng/quy phạm', 'Chọn phương pháp khoét, WPS sửa chữa (dùng WPS sẵn có hoặc đánh giá WPS riêng)', 'Xác định gia nhiệt, PWHT lại (nếu vật liệu/hợp đồng yêu cầu), NDT sau sửa và phạm vi mở rộng', 'Trình khách hàng/đăng kiểm duyệt khi yêu cầu', 'Thực hiện, kiểm tra, cập nhật hồ sơ và thống kê sửa chữa (theo thợ, theo loại lỗi)'],
  };
  K.JUDGE.repair3 = {
    intro: 'Quyết định của trưởng nhóm khi duyệt sửa chữa:', opts: ['Đúng', 'Sai'],
    rows: [
      { q: 'Vị trí đã sửa 2 lần (đúng giới hạn hợp đồng) vẫn còn nứt → cho sửa lần 3 cho kịp tiến độ', a: 1, why: 'Vượt giới hạn: cần quyết định kỹ thuật (thường cắt bỏ cả mối hàn, có sự chấp thuận của khách hàng).' },
      { q: 'Mối hàn đã PWHT bị sửa sâu → yêu cầu PWHT lại theo quy trình', a: 0, why: 'Thường bắt buộc khi vật liệu/tiêu chuẩn yêu cầu PWHT (đối chiếu điều khoản cho phép sửa không PWHT lại nếu có).' },
      { q: 'Tỷ lệ sửa chữa của một thợ 12% trong tuần → mở rộng NDT các mối hàn của thợ đó và đào tạo lại', a: 0, why: 'Phân tích thống kê sửa chữa là công cụ quản lý chất lượng.' },
      { q: 'Sửa khuyết tật rỗ nằm trong giới hạn chấp nhận vì "trông xấu"', a: 1, why: 'Không sửa cái đạt yêu cầu: sửa chữa thêm nhiệt, có thể tạo khuyết tật mới.' },
    ],
  };

  A({
    ma: '3.9', ten: 'Luyện kim hàn: thép C–Mn, độ bền cao, không gỉ, nhôm, khác loại', gio: 5,
    muc_tieu: ['Giải thích biến đổi tổ chức vùng ảnh hưởng nhiệt và hệ quả', 'Chọn biện pháp công nghệ cho vật liệu khó hàn'],
    phan: [
      { h: 'Vùng ảnh hưởng nhiệt thép C–Mn', html: `<table><tr><th>Vùng HAZ</th><th>Nhiệt độ đỉnh (xấp xỉ)</th><th>Đặc điểm</th></tr><tr><td>Hạt thô (CGHAZ)</td><td>~1100 °C đến đường rắn</td><td>Hạt austenit lớn → độ cứng cao khi nguội nhanh, độ dai thấp nhất</td></tr><tr><td>Hạt mịn (FGHAZ)</td><td>~900–1100 °C</td><td>Thường hóa, dai tốt</td></tr><tr><td>Tới hạn từng phần (ICHAZ)</td><td>A1–A3</td><td>Chuyển biến một phần</td></tr><tr><td>Dưới tới hạn</td><td>dưới A1</td><td>Ram/hoá già</td></tr></table>
        <p>Tốc độ nguội (biểu thị bằng t8/5) quyết định tổ chức của vùng hạt thô.</p>${wg('t85_sim')}` },
      { h: 'Vật liệu khác', html: `<table><tr><th>Vật liệu</th><th>Vấn đề chính</th><th>Biện pháp</th></tr><tr><td>Thép độ bền cao tôi ram / TMCP</td><td>Nứt nguội; mềm HAZ nếu nhiệt quá cao</td><td>Que ít hydro, cửa sổ nhiệt đầu vào, giới hạn gia nhiệt tối đa</td></tr><tr><td>Thép không gỉ austenit</td><td>Nứt nóng, nhạy hoá, biến dạng lớn</td><td>Vật liệu hàn có ferit 3–10 FN (thường), giữa lớp thấp, cacbon thấp (L)</td></tr><tr><td>Duplex</td><td>Cân bằng ferit/austenit, pha sigma</td><td>Cửa sổ nhiệt, vật liệu hàn giàu Ni, kiểm ferit, thử ăn mòn nếu yêu cầu</td></tr><tr><td>Nhôm</td><td>Ôxit, rỗ hydro, nứt nóng, mềm HAZ (hợp kim hoá bền)</td><td>Làm sạch, khí bảo vệ tốt, chọn dây (4xxx/5xxx), TIG AC hoặc MIG</td></tr></table>` },
      { h: 'Hàn khác loại: thép C–Mn với thép không gỉ', html: wg('dissimilar_mix') },
      { h: 'Chọn biện pháp', html: wg('judge', { k: 'metal' }) },
    ],
    ghi_nho: ['Vùng hạt thô HAZ là vùng nhạy nhất (cứng, kém dai).', 'Austenit: không cần gia nhiệt, giữ giữa lớp thấp, cần một ít ferit chống nứt nóng.', 'Hàn C–Mn với thép không gỉ: vật liệu hàn giàu hợp kim (309L) hoặc gốc niken, khống chế pha loãng.'],
    kiem_tra: [
      ['Vùng HAZ có độ dai thấp nhất thường là:', ['Vùng hạt thô', 'Vùng hạt mịn', 'Kim loại cơ bản', 'Vùng dưới tới hạn'], 0],
      ['Vật liệu hàn thường dùng cho thép C–Mn với thép 304L:', ['309L', '308L', 'E7018', 'ER4043'], 0],
      ['Lý do cần một ít ferit trong mối hàn austenit:', ['Giảm nguy cơ nứt nóng', 'Tăng độ cứng', 'Để hút từ', 'Giảm giá'], 0],
    ],
    nguon: 'IWE 2.x (vật liệu và tính hàn); CSWIP 3.2 Section "Weldability"; EN 1011-2/-3 (hướng dẫn hàn thép ferit/không gỉ) – diễn giải lại.',
  });

  A({
    ma: '3.10', ten: 'Nhiệt đầu vào, gia nhiệt, PWHT – quyết định kỹ thuật', gio: 3,
    muc_tieu: ['Xác định gia nhiệt theo phương pháp CE/EN 1011-2 ở mức nguyên tắc', 'Quyết định chấp nhận sai lệch chu trình PWHT'],
    phan: [
      { h: 'Gia nhiệt theo CET (EN 1011-2, phương pháp B)', html: wg('cet_preheat') },
      { h: 'Đánh giá biểu đồ PWHT', html: wg('pwht_record') },
      { h: 'Quyết định tại hiện trường', html: wg('judge', { k: 'heat' }) },
    ],
    ghi_nho: ['Gia nhiệt phụ thuộc thành phần (CE/CET), chiều dày kết hợp, hydro, nhiệt đầu vào.', 'Đánh giá PWHT bằng biểu đồ của mọi cặp nhiệt, không chỉ đồng hồ lò.', 'Sai lệch nhiệt → NCR và quyết định kỹ thuật có văn bản.'],
    kiem_tra: [
      ['Tăng hydro khuếch tán (HD) thì nhiệt độ gia nhiệt cần thiết:', ['Tăng', 'Giảm', 'Không đổi', 'Bằng 0'], 0],
      ['Thời gian giữ PWHT được tính khi:', ['Mọi cặp nhiệt đều đạt nhiệt độ giữ tối thiểu', 'Lò bật', 'Cặp nhiệt nóng nhất đạt nhiệt độ', 'Bắt đầu nung'], 0],
    ],
    nguon: 'EN 1011-2 (Phụ lục C, D); ASME VIII-1 UCS-56; ISO 13916; AWS D10.10 – công thức và trị số cần đối chiếu bản hiện hành.',
  });

  A({
    ma: '3.11', ten: 'Ứng suất dư và biến dạng – biện pháp kỹ thuật', gio: 2,
    muc_tieu: ['Đề xuất trình tự hàn và biện pháp chống biến dạng'],
    phan: [
      { h: 'Trình tự hàn tấm có gân', html: wg('weld_sequence') },
      { h: 'Ôn: các dạng biến dạng 3D', html: wg('distortion3d') },
      { h: 'Biện pháp ở cấp quản lý kỹ thuật', html: `<ul><li>Đưa trình tự hàn và dung sai vào quy trình/bản vẽ công nghệ; đo kiểm trước và sau hàn.</li><li>Lượng co dự phòng khi cắt (theo kinh nghiệm của nhà máy, ghi nhận và cập nhật).</li><li>Nắn nóng có quy trình: nhiệt độ tối đa theo vật liệu (thép TMCP, tôi ram có giới hạn riêng), cách làm nguội.</li><li>Giảm ứng suất dư: PWHT, rung (vibratory stress relief – cần được khách hàng chấp nhận), búa (peening) có kiểm soát.</li></ul>` },
    ],
    ghi_nho: ['Butt trước seam, tấm trước gân, giữa ra ngoài, đối xứng.', 'Lượng co dự phòng được kiểm chứng bằng số liệu đo.', 'Nắn nóng phải có quy trình và giới hạn nhiệt độ.'],
    kiem_tra: [
      ['Trong đóng tàu, thường hàn mối giáp ngang (butt) trước mối giáp dọc (seam) vì:', ['Để butt co tự do, giảm ứng suất ở chỗ giao', 'Butt ngắn hơn', 'Seam khó hàn', 'Không có lý do'], 0],
    ],
    nguon: 'CSWIP 3.2 Section "Distortion"; IWE 3.x; thực hành đóng tàu – diễn giải lại.',
  });

  A({
    ma: '3.12', ten: 'Hàn sửa chữa: lập quy trình, phê duyệt', gio: 3,
    muc_tieu: ['Lập và duyệt quy trình hàn sửa chữa; giới hạn số lần sửa'],
    phan: [
      { h: 'Nội dung quy trình sửa chữa', html: `<ul><li>Phạm vi áp dụng (vật liệu, loại khuyết tật, chiều sâu tối đa).</li><li>Phương pháp khoét và kiểm tra sau khoét (MT/PT), biên dạng rãnh.</li><li>WPS sửa chữa và PQR hỗ trợ (khoét một phần có thể thay đổi chiều dày đắp, tư thế…).</li><li>Gia nhiệt (thường cao hơn hàn ban đầu do kẹp cứng), giữ nhiệt sau hàn nếu yêu cầu.</li><li>PWHT lại, NDT sau sửa (phương pháp, thời gian chờ, phạm vi mở rộng).</li><li>Giới hạn số lần sửa, thẩm quyền duyệt, hồ sơ.</li></ul>${wg('order_game', { k: 'repairplan' })}` },
      { h: 'Quyết định duyệt sửa chữa', html: wg('judge', { k: 'repair3' }) },
    ],
    ghi_nho: ['Sửa chữa là một quy trình hàn được kiểm soát, không phải "vá".', 'Giới hạn số lần sửa; vượt thì quyết định kỹ thuật ở cấp cao hơn.', 'Theo dõi tỷ lệ sửa chữa để tìm nguyên nhân hệ thống.'],
    kiem_tra: [
      ['Vị trí đã sửa đủ số lần cho phép mà vẫn không đạt:', ['Quyết định kỹ thuật (thường cắt bỏ), có chấp thuận của khách hàng', 'Sửa tiếp', 'Bỏ qua', 'Sơn phủ'], 0],
    ],
    nguon: 'CSWIP 3.2 Section "Repairs"; ASME VIII/B31.3 và quy phạm đăng kiểm (yêu cầu sửa chữa) – diễn giải lại.',
  });
})();
